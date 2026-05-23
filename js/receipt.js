import { SHOP_DETAILS, GST_RATE } from "./config.js";
import { generateBarcodeSvg, getBillViewUrl } from "./barcode.js";

export function calculateBill(items) {
  const subtotal = items.reduce((sum, item) => {
    return sum + item.quantity * item.price;
  }, 0);

  const gstAmount = subtotal * (GST_RATE / 100);
  const total = subtotal + gstAmount;

  return {
    subtotal,
    gstAmount,
    total
  };
}

export function buildReceiptHtml(bill) {
  const billUrl = getBillViewUrl(bill.id);
  const barcodeSvg = generateBarcodeSvg(bill.id);

  const rows = bill.items
    .map((item) => {
      const amount = item.quantity * item.price;

      return `
        <tr>
          <td>${item.name}</td>
          <td>${item.quantity}</td>
          <td>₹${item.price.toFixed(2)}</td>
          <td>₹${amount.toFixed(2)}</td>
        </tr>
      `;
    })
    .join("");

  return `
    <div class="receipt">
      <h2>${SHOP_DETAILS.name}</h2>
      <p>${SHOP_DETAILS.address}</p>
      <p>Phone: ${SHOP_DETAILS.phone}</p>
      <p>GSTIN: ${SHOP_DETAILS.gstin}</p>

      <div class="line"></div>

      <p><strong>Bill No:</strong> ${bill.id}</p>
      <p><strong>Date:</strong> ${bill.date}</p>
      <p><strong>Time:</strong> ${bill.time}</p>

      <div class="line"></div>

      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>Rate</th>
            <th>Amt</th>
          </tr>
        </thead>

        <tbody>
          ${rows}
        </tbody>
      </table>

      <div class="line"></div>

      <table>
        <tr>
          <td>Subtotal</td>
          <td>₹${bill.subtotal.toFixed(2)}</td>
        </tr>

        <tr>
          <td>GST Rate</td>
          <td>${GST_RATE}%</td>
        </tr>

        <tr>
          <td>GST Amount</td>
          <td>₹${bill.gstAmount.toFixed(2)}</td>
        </tr>

        <tr class="total-row">
          <td>Total Amount</td>
          <td>₹${bill.total.toFixed(2)}</td>
        </tr>
      </table>

      <div class="line"></div>

      <div class="barcode">
        ${barcodeSvg}
        <p class="scan-text">Scan / enter Bill ID to view bill</p>
        <p class="bill-url">${billUrl}</p>
      </div>

      <p>Thank you for shopping!</p>
    </div>

    <div class="receipt-actions">
      <button onclick="window.print()" class="primary-btn">Print Bill</button>
      <button id="downloadBillBtn" class="secondary-btn">Download Bill</button>
    </div>
  `;
}

export function downloadBillAsHtml(bill) {
  const receiptHtml = buildReceiptHtml(bill);

  const completeHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${bill.id}</title>

      <style>
        body {
          font-family: Courier New, monospace;
          max-width: 430px;
          margin: 20px auto;
        }

        .receipt h2,
        .receipt p {
          text-align: center;
          margin: 4px 0;
        }

        .line {
          border-top: 1px dashed #000;
          margin: 10px 0;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
        }

        th,
        td {
          padding: 5px 2px;
          border-bottom: 1px dashed #ccc;
        }

        .total-row {
          font-weight: bold;
        }

        .barcode {
          text-align: center;
          margin-top: 12px;
        }

        .scan-text,
        .bill-url {
          font-size: 10px;
          word-break: break-all;
        }

        .receipt-actions {
          display: none;
        }
      </style>
    </head>

    <body>
      ${receiptHtml}
    </body>
    </html>
  `;

  const blob = new Blob([completeHtml], { type: "text/html" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `${bill.id}.html`;
  link.click();

  URL.revokeObjectURL(url);
}