import { API_LINKS } from "./config.js";

async function request(url, options = {}) {
  if (!url || url.includes("ENTER_API")) {
    console.warn("API link not configured:", url);

    return {
      success: false,
      offline: true,
      message: "API link not configured"
    };
  }

  try {
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json"
      },
      ...options
    });

    const data = await response.json().catch(() => ({}));

    console.log("API URL:", url);
    console.log("API response:", data);

    return {
      success: response.ok,
      status: response.status,
      data
    };
  } catch (error) {
    return {
      success: false,
      message: error.message
    };
  }
}

// API 1
export async function checkMainApi() {
  return request(API_LINKS.HEALTH_API);
}

// API 2
export async function checkSystemStatus() {
  return request(API_LINKS.STATUS_API);
}

// API 3
export async function addFruitToSystem(payload) {
  return request(API_LINKS.ADD_FRUIT_API, {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

// API 4
export async function createBillAndResetSystem(payload) {
  return request(API_LINKS.CREATE_BILL_API, {
    method: "POST",
    body: JSON.stringify(payload)
  });
}