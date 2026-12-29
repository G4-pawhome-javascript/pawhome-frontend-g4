import { getPets, loadPetsFromBackend, getCurrentUser, getFavorites, cardMarkup, bindPetImageFallbacks } from "./api.js";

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

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    var email = form.elements.email.value.trim().toLowerCase();
    var password = form.elements.password.value;
    var message = document.getElementById("login-message");

    if (!email || !password) {
      message.textContent = "Enter your email and password to log in.";
      return;
    }

    try {
      message.textContent = "Logging in...";

      const response = await fetch("http://localhost:3000/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email,
          password: password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        message.textContent = data.message || "Login failed.";
        return;
      }

      writeJson(KEYS.session, {
        user_id: data.user.user_id,
        name: data.user.full_name || email,
        email: email,
        role: data.user.role,
        token: data.token
      });

      window.location.href = safeNextPage();

    } catch (error) {
      console.error("Login error:", error);
      message.textContent = "Cannot connect to the server. Please try again.";
    }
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

