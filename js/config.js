export const API_LINKS = {
  // API 1: Main link to check API is running or not
  HEALTH_API: "https://fruit-billing-api.onrender.com/",

  // API 2: Check system status and get automatic fruit data
  STATUS_API: "https://fruit-billing-api.onrender.com/status",

  // API 3: Optional. If your hardware already adds fruit automatically,
  // this API is not required from frontend.
  ADD_FRUIT_API: "https://fruit-billing-api.onrender.com/add_item",

  // API 4: Create bill and reset fruit count to zero
  CREATE_BILL_API: "https://fruit-billing-api.onrender.com/create_bill"
};

export const SHOP_DETAILS = {
  name: "Fresh Fruit Billing Store",
  gstin: "GSTID123456789",
  address: "Shop No. 12, Main Market Road, Your City, India",
  phone: "+91 98765 43210"
};

export const GST_RATE = 5;

// App checks API 2 every 3 seconds
export const AUTO_REFRESH_SECONDS = 3;