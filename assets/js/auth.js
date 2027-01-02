import {
  KEYS,
  readJson,
  writeJson,
  getCurrentUser,
  apiRequest,
  apiRole
} from "./api.js";

export function safeNextPage() {
  var next = new URLSearchParams(window.location.search).get("next") || "";
  return /^(index|adopt|admin|profile|shop|pet-care|favorites|pet-detail|pet-form|product-form)\.html(?:[?#].*)?$/.test(next) ? next : "index.html";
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
        role: apiRole(data.user.role),
        token: data.token
      });
      var users = readJson(KEYS.users, []);
      if (Array.isArray(users)) {
        var account = users.find(function (item) { return item.email === email; });
        if (account) {
          account.name = data.user.full_name || email;
          account.nickname = "";
          account.role = apiRole(data.user.role);
          writeJson(KEYS.users, users);
        } else {
          users.push({
            name: data.user.full_name || email,
            email: email,
            role: apiRole(data.user.role)
          });
          writeJson(KEYS.users, users);
        }
      }

      window.location.href = safeNextPage();

    } catch (error) {
      console.error("Login error:", error);
      var localUsers = readJson(KEYS.users, []);
      var localAccount = Array.isArray(localUsers)
        ? localUsers.find(function (item) {
            return item.email === email && item.password === password;
          })
        : null;

      if (localAccount) {
        writeJson(KEYS.session, {
          user_id: localAccount.role === "Admin/Owner" ? "demo-admin" : "demo-user",
          name: localAccount.name,
          email: localAccount.email,
          role: localAccount.role,
          token: "demo-local-session"
        });
        window.location.href = safeNextPage();
        return;
      }

      message.textContent = "Cannot connect to the server. Check your credentials or try again.";
    }
  });
}



export function setupRegister() {
  var form = document.getElementById("register-form");
  if (!form) return;
  setupPasswordVisibility(form);
  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    var name = form.elements.name.value.trim();
    var email = form.elements.email.value.trim().toLowerCase();
    var password = form.elements.password.value;
    var confirmPassword = form.elements.confirmPassword.value;
    var message = document.getElementById("register-message");
    if (!name || !email || !password || !confirmPassword) {
      message.textContent = "Please fill in every field.";
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      message.textContent = "Enter a valid email address.";
      return;
    }
    if (password.length < 8) {
      message.textContent = "Choose a password with at least 8 characters.";
      return;
    }
    if (password !== confirmPassword) {
      message.textContent = "Those passwords don’t match yet.";
      return;
    }
    try {
      message.textContent = "Creating your account...";
      await apiRequest("/api/register", {
        method: "POST",
        body: JSON.stringify({ full_name: name, email: email, password: password })
      });
      message.textContent = "Account created. Please log in.";
      window.setTimeout(function () {
        window.location.href = "login.html";
      }, 500);
    } catch (error) {
      message.textContent = error.message;
    }
  });
}


export function logout() {
  localStorage.removeItem(KEYS.session);
  window.location.href = "index.html";
}


export function guardAdmin() {
  var user = getCurrentUser();
  if (!user || (user.role !== "Admin/Owner" && user.role !== "shelter_admin")) {
    window.location.replace("login.html?next=admin.html");
    return false;
  }
  return true;
}

