import { getBillById } from "./storage.js";
import { buildReceiptHtml, downloadBillAsHtml } from "./receipt.js";

const receiptArea = document.getElementById("receiptArea");

const params = new URLSearchParams(window.location.search);
const billId = params.get("id");

if (!billId) {
  receiptArea.innerHTML = `
    <div class="glass-card">
      <h2>No Bill ID Found</h2>
      <p>Please scan a valid bill barcode.</p>
    </div>
  `;
} else {
  const bill = getBillById(billId);

  if (!bill) {
    receiptArea.innerHTML = `
      <div class="glass-card">
        <h2>Bill Not Found</h2>
        <p>Bill ID: <strong>${billId}</strong></p>
        <p>This bill may not exist on this device/browser.</p>
      </div>
    `;
  } else {
    receiptArea.innerHTML = buildReceiptHtml(bill);

    document.getElementById("downloadBillBtn").addEventListener("click", function () {
      downloadBillAsHtml(bill);
    });
  }
}