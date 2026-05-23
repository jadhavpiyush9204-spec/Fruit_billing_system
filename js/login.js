import { login, setupDefaultAdmin, isLoggedIn } from "./auth.js";

setupDefaultAdmin();

if (isLoggedIn()) {
  window.location.href = "index.html";
}

const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

loginForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();

  const success = login(username, password);

  if (success) {
    window.location.href = "index.html";
  } else {
    loginError.textContent = "Invalid username or password.";
  }
});