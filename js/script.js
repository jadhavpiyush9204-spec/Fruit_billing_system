import { protectPage, logout } from "./auth.js";

import {
  saveFruitPrice,
  getFruitPrice,
  saveBill,
  setCurrentFruitCount,
  resetCurrentFruitCount
} from "./storage.js";

import {
  checkMainApi,
  checkSystemStatus,
  createBillAndResetSystem
} from "./api.js";

import { GST_RATE, AUTO_REFRESH_SECONDS } from "./config.js";
import { generateBillId } from "./barcode.js";

import {
  calculateBill,
  buildReceiptHtml,
  downloadBillAsHtml
} from "./receipt.js";

protectPage();

const logoutBtn = document.getElementById("logoutBtn");
const refreshBtn = document.getElementById("refreshBtn");
const billItemsBody = document.getElementById("billItemsBody");
const currentFruitCountText = document.getElementById("currentFruitCount");
const totalItemsText = document.getElementById("totalItemsText");
const subtotalText = document.getElementById("subtotalText");
const summarySubtotalText = document.getElementById("summarySubtotalText");
const gstText = document.getElementById("gstText");
const totalText = document.getElementById("totalText");
const summaryTotalText = document.getElementById("summaryTotalText");
const createBillBtn = document.getElementById("createBillBtn");
const apiStatusText = document.getElementById("apiStatusText");
const receiptArea = document.getElementById("receiptArea");

let billItems = [];
let previousQuantities = {};

logoutBtn.addEventListener("click", logout);
refreshBtn.addEventListener("click", fetchLiveFruitData);

async function initSystem() {
  const mainApi = await checkMainApi();

  if (mainApi.success) {
    apiStatusText.textContent = "API Online";
    apiStatusText.classList.add("online");
  } else {
    apiStatusText.textContent = "API Offline / Not Configured";
    apiStatusText.classList.remove("online");
  }

  await fetchLiveFruitData();

  setInterval(fetchLiveFruitData, AUTO_REFRESH_SECONDS * 1000);
}

function getFruitVisual(fruitName, imageUrl = "") {
  if (imageUrl) {
    return {
      type: "image",
      value: imageUrl
    };
  }

  const fruitMap = {
    apple: "🍎",
    banana: "🍌",
    mango: "🥭",
    orange: "🍊",
    grapes: "🍇",
    watermelon: "🍉",
    pineapple: "🍍",
    strawberry: "🍓",
    cherry: "🍒",
    peach: "🍑",
    pear: "🍐",
    lemon: "🍋",
    coconut: "🥥",
    kiwi: "🥝",
    tomato: "🍅"
  };

  const key = fruitName.toLowerCase();

  return {
    type: "emoji",
    value: fruitMap[key] || "🍏"
  };
}

async function fetchLiveFruitData() {
  const response = await checkSystemStatus();

  if (!response.success || !response.data) {
    console.warn("Status API failed or not configured.");

    if (billItems.length === 0) {
      renderBillItems();
    }

    return;
  }

  const fruitsFromApi = normalizeFruitApiData(response.data);

  billItems = fruitsFromApi.map((fruit) => {
    const oldQuantity = previousQuantities[fruit.name] || 0;
    const newQuantity = Number(fruit.quantity);

    return {
      name: fruit.name,
      quantity: newQuantity,
      price: Number(getFruitPrice(fruit.name)) || 0,
      imageUrl: fruit.imageUrl || "",
      quantityChanged: newQuantity !== oldQuantity
    };
  });

  previousQuantities = {};

  billItems.forEach((item) => {
    previousQuantities[item.name] = item.quantity;
  });

  const totalCount = billItems.reduce((sum, item) => sum + item.quantity, 0);

  setCurrentFruitCount(totalCount);
  currentFruitCountText.textContent = totalCount;
  totalItemsText.textContent = billItems.length;

  renderBillItems();
}

function normalizeFruitApiData(data) {
  /**
   * Best API 2 response:
   *
   * {
   *   "success": true,
   *   "fruits": [
   *     {
   *       "name": "Apple",
   *       "quantity": 5,
   *       "imageUrl": "https://example.com/apple.png"
   *     }
   *   ],
   *   "totalFruitCount": 5
   * }
   */

  if (Array.isArray(data.fruits)) {
    return data.fruits
      .filter((item) => {
        return item.name && Number(item.quantity) > 0;
      })
      .map((item) => {
        return {
          name: item.name,
          quantity: Number(item.quantity),
          imageUrl: item.imageUrl || item.image || ""
        };
      });
  }

  /**
   * Also supports:
   *
   * {
   *   "Apple": 5,
   *   "Banana": 8
   * }
   */

  return Object.entries(data)
    .filter(([key, value]) => {
      return typeof value === "number" && value > 0;
    })
    .map(([name, quantity]) => {
      return {
        name,
        quantity,
        imageUrl: ""
      };
    });
}

function renderBillItems() {
  billItemsBody.innerHTML = "";

  if (billItems.length === 0) {
    billItemsBody.innerHTML = `
      <tr>
        <td colspan="6">No fruit detected from API yet.</td>
      </tr>
    `;

    updateTotals();
    return;
  }

  billItems.forEach((item, index) => {
    const amount = item.quantity * item.price;
    const visual = getFruitVisual(item.name, item.imageUrl);

    const tr = document.createElement("tr");

    if (item.quantityChanged) {
      tr.classList.add("live-scan-row");
    }

    const fruitVisualHtml =
      visual.type === "image"
        ? `<img src="${visual.value}" alt="${item.name}" />`
        : `<span class="fruit-emoji">${visual.value}</span>`;

    tr.innerHTML = `
      <td>
        <div class="fruit-image-box">
          ${fruitVisualHtml}
        </div>
      </td>

      <td>
        <div class="fruit-name-title">${item.name}</div>
        <div class="fruit-name-subtitle">Sensor detected fruit</div>
        <div class="scan-indicator">
          <span class="scan-dot"></span>
          Live scan active
        </div>
      </td>

      <td>
        <span class="quantity-badge ${item.quantityChanged ? "quantity-updated" : ""}">
          ${item.quantity}
        </span>
      </td>

      <td>
        <input
          class="price-input"
          type="number"
          min="0"
          step="0.01"
          value="${item.price}"
          data-price-index="${index}"
        />
      </td>

      <td>₹${amount.toFixed(2)}</td>

      <td>
        <button class="secondary-btn save-price-btn" data-save-index="${index}">
          Save Price
        </button>
      </td>
    `;

    billItemsBody.appendChild(tr);
  });

  document.querySelectorAll("[data-price-index]").forEach((input) => {
    input.addEventListener("input", function () {
      const index = Number(this.dataset.priceIndex);
      billItems[index].price = Number(this.value);
      updateTotals();
      renderOnlyAmounts();
    });
  });

  document.querySelectorAll("[data-save-index]").forEach((button) => {
    button.addEventListener("click", function () {
      const index = Number(this.dataset.saveIndex);
      const item = billItems[index];

      saveFruitPrice(item.name, item.price);
      alert(`${item.name} price saved successfully.`);
    });
  });

  updateTotals();
}

function renderOnlyAmounts() {
  billItemsBody.querySelectorAll("tr").forEach((row, index) => {
    const item = billItems[index];

    if (!item) return;

    const amountCell = row.children[3];
    amountCell.textContent = `₹${(item.quantity * item.price).toFixed(2)}`;
  });
}

function updateTotals() {
  const totals = calculateBill(billItems);

  subtotalText.textContent = totals.subtotal.toFixed(2);
  summarySubtotalText.textContent = totals.subtotal.toFixed(2);
  gstText.textContent = totals.gstAmount.toFixed(2);
  totalText.textContent = totals.total.toFixed(2);
  summaryTotalText.textContent = totals.total.toFixed(2);
}

createBillBtn.addEventListener("click", async function () {
  if (billItems.length === 0) {
    alert("No fruit detected. Please wait for API data.");
    return;
  }

  const hasMissingPrice = billItems.some((item) => Number(item.price) <= 0);

  if (hasMissingPrice) {
    alert("Please enter and save price for all fruits before creating bill.");
    return;
  }

  const totals = calculateBill(billItems);
  const now = new Date();

  const bill = {
    id: generateBillId(),
    items: billItems,
    subtotal: totals.subtotal,
    gstRate: GST_RATE,
    gstAmount: totals.gstAmount,
    total: totals.total,
    date: now.toLocaleDateString("en-IN"),
    time: now.toLocaleTimeString("en-IN")
  };

  const apiResult = await createBillAndResetSystem({
    billId: bill.id,
    items: bill.items,
    subtotal: bill.subtotal,
    gstRate: bill.gstRate,
    gstAmount: bill.gstAmount,
    total: bill.total
  });

  if (!apiResult.success) {
    console.warn("API 4 failed or not configured. Bill saved locally.");
  }

  saveBill(bill);

  resetCurrentFruitCount();
  currentFruitCountText.textContent = "0";
  totalItemsText.textContent = "0";

  receiptArea.classList.remove("hidden");
  receiptArea.innerHTML = buildReceiptHtml(bill);

  document.getElementById("downloadBillBtn").addEventListener("click", function () {
    downloadBillAsHtml(bill);
  });

  billItems = [];
  renderBillItems();

  alert("Bill created successfully. Fruit count reset to zero.");
});

initSystem();