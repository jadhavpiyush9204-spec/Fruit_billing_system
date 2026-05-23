import { protectPage, logout } from "./auth.js";
import { getSavedBills, deleteBill } from "./storage.js";
import { buildReceiptHtml, downloadBillAsHtml } from "./receipt.js";
import { getBillViewUrl } from "./barcode.js";

protectPage();

const logoutBtn = document.getElementById("logoutBtn");
const savedBillsList = document.getElementById("savedBillsList");
const receiptArea = document.getElementById("receiptArea");

logoutBtn.addEventListener("click", logout);

function renderSavedBills() {
  const bills = getSavedBills();

  if (bills.length === 0) {
    savedBillsList.innerHTML = "<p>No bills saved yet.</p>";
    return;
  }

  savedBillsList.innerHTML = "";

  bills.forEach((bill) => {
    const billUrl = getBillViewUrl(bill.id);

    const div = document.createElement("div");
    div.className = "bill-history-item";

    div.innerHTML = `
      <h3>${bill.id}</h3>
      <p><strong>Date:</strong> ${bill.date} ${bill.time}</p>
      <p><strong>Total:</strong> ₹${bill.total.toFixed(2)}</p>
      <p><strong>Bill Link:</strong> <a href="${billUrl}" target="_blank">${billUrl}</a></p>

      <div class="bill-history-actions">
        <button class="primary-btn view-btn" data-id="${bill.id}">View / Print</button>
        <button class="secondary-btn download-btn" data-id="${bill.id}">Download</button>
        <button class="danger-btn delete-btn" data-id="${bill.id}">Delete</button>
      </div>
    `;

    savedBillsList.appendChild(div);
  });

  document.querySelectorAll(".view-btn").forEach((button) => {
    button.addEventListener("click", function () {
      const bill = bills.find((item) => item.id === this.dataset.id);

      receiptArea.classList.remove("hidden");
      receiptArea.innerHTML = buildReceiptHtml(bill);

      document.getElementById("downloadBillBtn").addEventListener("click", function () {
        downloadBillAsHtml(bill);
      });

      receiptArea.scrollIntoView({
        behavior: "smooth"
      });
    });
  });

  document.querySelectorAll(".download-btn").forEach((button) => {
    button.addEventListener("click", function () {
      const bill = bills.find((item) => item.id === this.dataset.id);
      downloadBillAsHtml(bill);
    });
  });

  document.querySelectorAll(".delete-btn").forEach((button) => {
    button.addEventListener("click", function () {
      if (confirm("Delete this saved bill?")) {
        deleteBill(this.dataset.id);
        renderSavedBills();
      }
    });
  });
}

renderSavedBills();