const CODE39 = {
  "0": "101001101101",
  "1": "110100101011",
  "2": "101100101011",
  "3": "110110010101",
  "4": "101001101011",
  "5": "110100110101",
  "6": "101100110101",
  "7": "101001011011",
  "8": "110100101101",
  "9": "101100101101",
  "A": "110101001011",
  "B": "101101001011",
  "C": "110110100101",
  "D": "101011001011",
  "E": "110101100101",
  "F": "101101100101",
  "G": "101010011011",
  "H": "110101001101",
  "I": "101101001101",
  "J": "101011001101",
  "K": "110101010011",
  "L": "101101010011",
  "M": "110110101001",
  "N": "101011010011",
  "O": "110101101001",
  "P": "101101101001",
  "Q": "101010110011",
  "R": "110101011001",
  "S": "101101011001",
  "T": "101011011001",
  "U": "110010101011",
  "V": "100110101011",
  "W": "110011010101",
  "X": "100101101011",
  "Y": "110010110101",
  "Z": "100110110101",
  "-": "100101011011",
  ".": "110010101101",
  " ": "100110101101",
  "$": "100100100101",
  "/": "100100101001",
  "+": "100101001001",
  "%": "101001001001",
  "*": "100101101101"
};

export function generateBillId() {
  const datePart = new Date()
    .toISOString()
    .replace(/[-:.TZ]/g, "")
    .slice(0, 14);

  const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase();

  return `BILL-${datePart}-${randomPart}`;
}

export function getBillViewUrl(billId) {
  const baseUrl = window.location.origin + window.location.pathname.replace(/[^/]+$/, "");
  return `${baseUrl}view-bill.html?id=${encodeURIComponent(billId)}`;
}

export function generateBarcodeSvg(text) {
  const safeText = `*${text.toUpperCase().replace(/[^A-Z0-9-. $/+%]/g, "-")}*`;

  let x = 10;
  const barWidth = 2;
  const height = 70;
  const gap = 2;
  let svgBars = "";

  for (const char of safeText) {
    const pattern = CODE39[char] || CODE39["-"];

    for (const bit of pattern) {
      if (bit === "1") {
        svgBars += `<rect x="${x}" y="10" width="${barWidth}" height="${height}" fill="black"></rect>`;
      }

      x += barWidth;
    }

    x += gap;
  }

  const width = x + 10;

  return `
    <svg width="${width}" height="115" viewBox="0 0 ${width} 115" xmlns="http://www.w3.org/2000/svg">
      ${svgBars}
      <text x="${width / 2}" y="102" text-anchor="middle" font-size="11" font-family="monospace">${text}</text>
    </svg>
  `;
}