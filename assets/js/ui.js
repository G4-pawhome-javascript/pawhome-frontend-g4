import { getFavorites, KEYS, readJson, escapeHtml } from "./api.js";
import { logout } from "./auth.js";

export function showDialog(message, options) {
  var settings = options || {};
  var existing = document.getElementById("pawhome-dialog");
  if (existing) existing.remove();

  var backdrop = document.createElement("div");
  backdrop.id = "pawhome-dialog";
  backdrop.className = "pawhome-dialog-backdrop";
  backdrop.setAttribute("role", "presentation");
  backdrop.innerHTML = '<section class="pawhome-dialog" role="dialog" aria-modal="true" aria-labelledby="pawhome-dialog-title"><p class="eyebrow">PAWHOME</p><h2 id="pawhome-dialog-title">' + escapeHtml(settings.title || "Please confirm") + '</h2><p class="pawhome-dialog-message"></p><div class="pawhome-dialog-actions"><button type="button" class="button button-outline" data-dialog-cancel>Cancel</button><button type="button" class="button button-dark" data-dialog-ok>OK</button></div></section>';
  backdrop.querySelector(".pawhome-dialog-message").textContent = message;
  document.body.appendChild(backdrop);

  var cancelButton = backdrop.querySelector("[data-dialog-cancel]");
  var okButton = backdrop.querySelector("[data-dialog-ok]");
  okButton.textContent = settings.confirmText || "OK";
  cancelButton.textContent = settings.cancelText || "Cancel";
  cancelButton.hidden = settings.hideCancel === true;
  document.body.style.overflow = "hidden";

  return new Promise(function (resolve) {
    var settled = false;
    function close(result) {
      if (settled) return;
      settled = true;
      backdrop.remove();
      document.body.style.removeProperty("overflow");
      document.removeEventListener("keydown", handleKey);
      resolve(result);
    }
    function handleKey(event) {
      if (event.key === "Escape") close(false);
    }
    cancelButton.addEventListener("click", function () { close(false); });
    okButton.addEventListener("click", function () { close(true); });
    backdrop.addEventListener("click", function (event) {
      if (event.target === backdrop) close(false);
    });
    document.addEventListener("keydown", handleKey);
    window.requestAnimationFrame(function () {
      okButton.focus();
    });
  });
}

window.PawHomeDialog = showDialog;

export function renderHeader() {
  var host = document.getElementById("site-header");
  if (!host) return;
  if (!host.querySelector(".nav-links")) {
    console.error("PawHome navigation was not available when the page initialized.");
    return;
  }

  var currentPage = document.body.dataset.page;
  var links = host.querySelectorAll(".nav-links > a");
  var dropdown = host.querySelector(".nav-dropdown");
  var accountMenu = host.querySelector(".nav-account-menu");
  function updateActiveNavigation() {
    var currentHash = window.location.hash;
    var activeCareLink = false;

    links.forEach(function (link) {
      var href = link.getAttribute("href") || "";
      var matchesPage = false;

      link.classList.remove("active");
      link.removeAttribute("aria-current");

      if (currentPage === "home") {
        if (currentHash === "#about") matchesPage = href === "index.html#about";
        else matchesPage = href === "index.html";
      }
      if (currentPage === "pets") matchesPage = href === "adopt.html";
      if (currentPage === "shop") matchesPage = href === "shop.html";
      if (currentPage === "favorites") matchesPage = href === "favorites.html";
      if (currentPage === "admin") matchesPage = href === "admin.html";
      if (currentPage === "pet-form") matchesPage = href === "admin.html";
      if (currentPage === "login") matchesPage = href.indexOf("login.html") === 0;
      if (currentPage === "register") matchesPage = href === "register.html";
      if (currentPage === "detail") matchesPage = href === "adopt.html";
      if (currentPage === "request") matchesPage = href === "request.html";

      if (matchesPage) {
        link.classList.add("active");
        link.setAttribute("aria-current", href.indexOf("#") >= 0 ? "location" : "page");
      }
    });

    if (dropdown) {
      dropdown.querySelectorAll(".nav-dropdown-menu a").forEach(function (link) {
        var isCurrentCareLink = currentPage === "care" && link.getAttribute("href") === "pet-care.html" + currentHash;
        link.classList.toggle("active", isCurrentCareLink);
        if (isCurrentCareLink) {
          link.setAttribute("aria-current", "location");
          activeCareLink = true;
        } else {
          link.removeAttribute("aria-current");
        }
      });
      dropdown.classList.toggle("active", currentPage === "care" || activeCareLink);
    }
    if (accountMenu) accountMenu.classList.toggle("active", currentPage === "profile" || currentPage === "admin");
  }

  updateActiveNavigation();
  window.addEventListener("hashchange", updateActiveNavigation);

  var logoutButton = host.querySelector("[data-logout]");
  if (logoutButton) logoutButton.addEventListener("click", logout);
  if (accountMenu) {
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") accountMenu.open = false;
    });
  }
  var menuButton = host.querySelector(".mobile-menu");
  var navigation = host.querySelector("#primary-navigation");
  if (menuButton && navigation) {
    menuButton.addEventListener("click", function () {
      var expanded = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!expanded));
      menuButton.setAttribute("aria-label", expanded ? "Open navigation menu" : "Close navigation menu");
      navigation.classList.toggle("is-open", !expanded);
    });
    navigation.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (accountMenu && accountMenu.contains(link)) accountMenu.open = false;
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation menu");
        navigation.classList.remove("is-open");
      });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation menu");
        navigation.classList.remove("is-open");
      }
    });
  }
}


export function updateFavoriteCount() {
  var badge = document.getElementById("favorite-count");
  if (badge) badge.textContent = getFavorites().length;
}


export function updateCartCount() {
  var cart = readJson(KEYS.cart, []);
  var count = Array.isArray(cart) ? cart.reduce(function (sum, item) { return sum + Number(item.quantity || 0); }, 0) : 0;
  var badges = document.querySelectorAll("#cart-count");
  badges.forEach(function (badge) { badge.textContent = count; });
}


export function renderFooter() {
  var host = document.getElementById("site-footer");
  if (!host) return;
  host.innerHTML = '<footer class="site-footer"><div class="footer-inner"><div class="footer-brand-block"><a class="footer-brand" href="index.html">♡ PawHome</a><p>Every Paw Deserves a Loving Home.</p><p class="footer-contact">Project demo contact: <a href="mailto:hello@pawhome.demo">hello@pawhome.demo</a></p></div><div class="footer-links"><a href="adopt.html">Adopt a Pet</a><a href="shop.html">Pet Shop</a><a href="pet-care.html">Pet Care</a><a href="index.html#about">About Us</a></div><div class="footer-social"><strong>Find us online</strong><a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer">Instagram <span>(PawHome account coming soon)</span></a><a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer">Facebook <span>(PawHome account coming soon)</span></a></div></div><div class="footer-bottom">© PawHome · Student project demo · Made for the love we give our pets.</div></footer>';
}

