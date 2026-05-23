const ADMIN_USER_KEY = "fruitBillingAdminUser";
const SESSION_KEY = "fruitBillingLoggedIn";

const defaultAdmin = {
  username: "simusoft",
  password: "simusoft@123"
};

export function setupDefaultAdmin() {
  const existingAdmin = localStorage.getItem(ADMIN_USER_KEY);

  if (!existingAdmin) {
    localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(defaultAdmin));
  }
}

export function login(username, password) {
  setupDefaultAdmin();

  const admin = JSON.parse(localStorage.getItem(ADMIN_USER_KEY));

  if (username === admin.username && password === admin.password) {
    sessionStorage.setItem(SESSION_KEY, "true");
    return true;
  }

  return false;
}

export function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  window.location.href = "login.html";
}

export function protectPage() {
  const isLoggedIn = sessionStorage.getItem(SESSION_KEY);

  if (isLoggedIn !== "true") {
    window.location.href = "login.html";
  }
}

export function isLoggedIn() {
  return sessionStorage.getItem(SESSION_KEY) === "true";
}