const PRICE_KEY = "fruitBillingSavedPrices";
const BILLS_KEY = "fruitBillingSavedBills";
const COUNT_KEY = "fruitBillingCurrentFruitCount";

export function getSavedPrices() {
  return JSON.parse(localStorage.getItem(PRICE_KEY)) || {};
}

export function saveFruitPrice(fruitName, price) {
  const prices = getSavedPrices();
  prices[fruitName.toLowerCase()] = Number(price);
  localStorage.setItem(PRICE_KEY, JSON.stringify(prices));
}

export function getFruitPrice(fruitName) {
  const prices = getSavedPrices();
  return prices[fruitName.toLowerCase()] || 0;
}

export function saveBill(bill) {
  const bills = getSavedBills();
  bills.unshift(bill);
  localStorage.setItem(BILLS_KEY, JSON.stringify(bills));
}

export function getSavedBills() {
  return JSON.parse(localStorage.getItem(BILLS_KEY)) || [];
}

export function getBillById(billId) {
  const bills = getSavedBills();
  return bills.find((bill) => bill.id === billId);
}

export function deleteBill(billId) {
  const bills = getSavedBills().filter((bill) => bill.id !== billId);
  localStorage.setItem(BILLS_KEY, JSON.stringify(bills));
}

export function getCurrentFruitCount() {
  return Number(localStorage.getItem(COUNT_KEY)) || 0;
}

export function setCurrentFruitCount(count) {
  localStorage.setItem(COUNT_KEY, String(Number(count)));
}

export function resetCurrentFruitCount() {
  localStorage.setItem(COUNT_KEY, "0");
}