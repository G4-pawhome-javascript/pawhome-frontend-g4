import { KEYS, readJson, writeJson, getCurrentUser } from "./api.js";

export function safeNextPage() {
  var next = new URLSearchParams(window.location.search).get("next") || "";
  return /^(index|adopt|admin|profile|shop|pet-care|favorites|pet-detail)\.html(?:[?#].*)?$/.test(next) ? next : "index.html";
}

export function setupPasswordVisibility(form) {
  form.querySelectorAll("[data-password-toggle]").forEach(function (button) {
    button.addEventListener("click", function () {
      var input = button.previousElementSibling;
      var isVisible = input.type === "text";
      input.type = isVisible ? "password" : "text";
      button.textContent = isVisible ? "Show" : "Hide";
      button.setAttribute("aria-label", isVisible ? "Show password" : "Hide password");
      button.setAttribute("aria-pressed", String(!isVisible));
    });
  });
}

export function setupLogin() {
  var form = document.getElementById("login-form");
  if (!form) return;
  setupPasswordVisibility(form);
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var email = form.elements.email.value.trim().toLowerCase();
    var password = form.elements.password.value;
    var message = document.getElementById("login-message");
    if (!email || !password) {
      message.textContent = "Enter your email and password to log in.";
      return;
    }
    var users = readJson(KEYS.users, []);
    var user = users.find(function (item) { return item.email === email && item.password === password; });
    if (!user) {
      message.textContent = "That email and password don’t match. Please try again.";
      return;
    }
    writeJson(KEYS.session, { name: user.name, email: user.email, role: user.role || "User" });
    window.location.href = safeNextPage();
  });
}


export function setupRegister() {
  var form = document.getElementById("register-form");
  if (!form) return;
  setupPasswordVisibility(form);
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var name = form.elements.name.value.trim();
    var email = form.elements.email.value.trim().toLowerCase();
    var password = form.elements.password.value;
    var confirmPassword = form.elements.confirmPassword.value;
    var role = form.elements.role.value;
    var message = document.getElementById("register-message");
    if (!name || !email || !password || !confirmPassword) {
      message.textContent = "Please fill in every field.";
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      message.textContent = "Enter a valid email address.";
      return;
    }
    if (password.length < 6) {
      message.textContent = "Choose a password with at least 6 characters.";
      return;
    }
    if (password !== confirmPassword) {
      message.textContent = "Those passwords don’t match yet.";
      return;
    }
    var users = readJson(KEYS.users, []);
    if (users.some(function (item) { return item.email === email; })) {
      message.textContent = "An account with that email already exists. Try logging in.";
      return;
    }
    var newUser = { name: name, email: email, password: password, role: role === "Admin/Owner" ? role : "User" };
    users.push(newUser);
    writeJson(KEYS.users, users);
    writeJson(KEYS.session, { name: newUser.name, email: newUser.email, role: newUser.role });
    window.location.href = newUser.role === "Admin/Owner" ? "admin.html" : "index.html";
  });
}


export function logout() {
  localStorage.removeItem(KEYS.session);
  window.location.href = "index.html";
}


export function guardAdmin() {
  var user = getCurrentUser();
  if (!user || user.role !== "Admin/Owner") {
    window.location.replace("login.html?next=admin.html");
    return false;
  }
  return true;
}

