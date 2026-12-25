import { getCurrentUser, getFavorites, KEYS, readJson, escapeHtml } from "./api.js";
import { logout } from "./auth.js";

export function renderHeader(onHomeSearch) {
  var host = document.getElementById("site-header");
  if (!host) return;
  var user = getCurrentUser();
  var favoriteCount = getFavorites().length;
  var cart = readJson(KEYS.cart, []);
  var cartCount = Array.isArray(cart) ? cart.reduce(function (sum, item) { return sum + Number(item.quantity || 0); }, 0) : 0;
  var loginNext = /^(admin|profile)$/.test(document.body.dataset.page) ? "?next=" + encodeURIComponent(document.body.dataset.page + ".html") : "";
  var accountLinks = user
    ? '<a class="nav-account" href="profile.html"><span class="nav-avatar">' + escapeHtml(user.name.charAt(0).toUpperCase()) + '</span><span>' + escapeHtml(user.name.split(" ")[0]) + '</span></a>' + (user.role === "Admin/Owner" ? '<a href="admin.html">Dashboard</a>' : "") + '<button class="nav-logout" type="button" data-logout>Log out</button>'
    : '<a href="login.html' + loginNext + '">Log in</a><a class="button button-dark button-small" href="register.html">Join us <span>→</span></a>';
  host.innerHTML = '<header class="site-header"><nav class="nav-inner" aria-label="Main navigation"><a class="brand" href="index.html"><span class="brand-mark" aria-hidden="true">♡</span><span class="brand-copy"><strong>PawHome</strong><small>Every Paw Deserves a Loving Home.</small></span></a><button class="mobile-menu" type="button" aria-controls="primary-navigation" aria-expanded="false" aria-label="Open navigation menu"><span></span><span></span><span></span></button><label class="nav-search"><span aria-hidden="true">⌕</span><input id="global-search" type="search" placeholder="Find your new best friend..." aria-label="Search pets"></label><div class="nav-links" id="primary-navigation"><a href="index.html">Home</a><a href="index.html#pets">Adopt a Pet</a><a href="shop.html">Pet Shop</a><details class="nav-dropdown"><summary>Pet Care <span aria-hidden="true">⌄</span></summary><div class="nav-dropdown-menu"><a href="pet-care.html#guides">Care Guides</a><a href="pet-care.html#clinics">Hospital Listings</a><a href="pet-care.html#services">Veterinary Services</a><a href="pet-care.html#wellness">Health &amp; Wellness</a></div></details><a href="index.html#about">About Us</a><a class="nav-favorites" href="favorites.html">Favorites <span class="favorite-count" id="favorite-count">' + favoriteCount + '</span></a><a class="nav-cart" href="shop.html" aria-label="Shopping cart">Cart <span class="cart-count" id="nav-cart-count">' + cartCount + '</span></a>' + accountLinks + '</div></nav></header>';

  var currentPage = document.body.dataset.page;
  var links = host.querySelectorAll(".nav-links > a");
  var dropdown = host.querySelector(".nav-dropdown");
  links.forEach(function (link) {
    var href = link.getAttribute("href") || "";
    var matchesPage = false;

    if (currentPage === "home") {
      if (window.location.hash === "#pets") matchesPage = href === "index.html#pets";
      else if (window.location.hash === "#about") matchesPage = href === "index.html#about";
      else matchesPage = href === "index.html";
    }
    if (currentPage === "shop") matchesPage = href === "shop.html" && !link.classList.contains("nav-cart");
    if (currentPage === "favorites") matchesPage = href === "favorites.html";
    if (currentPage === "profile") matchesPage = link.classList.contains("nav-account");
    if (currentPage === "admin") matchesPage = href === "admin.html";

    if (matchesPage) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });
  if (currentPage === "care" && dropdown) {
    dropdown.classList.add("active");
  }

  var logoutButton = host.querySelector("[data-logout]");
  if (logoutButton) logoutButton.addEventListener("click", logout);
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
  var search = document.getElementById("global-search");
  if (search) {
    search.value = new URLSearchParams(window.location.search).get("q") || "";
    search.addEventListener("input", function () {
      if (document.body.dataset.page === "home" && onHomeSearch) onHomeSearch();
    });
    search.addEventListener("keydown", function (event) {
      if (event.key === "Enter" && document.body.dataset.page !== "home") {
        window.location.href = "index.html?q=" + encodeURIComponent(search.value.trim()) + "#pets";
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
  var badges = document.querySelectorAll("#cart-count, #nav-cart-count");
  badges.forEach(function (badge) { badge.textContent = count; });
}


export function renderFooter() {
  var host = document.getElementById("site-footer");
  if (!host) return;
  host.innerHTML = '<footer class="site-footer"><div class="footer-inner"><div class="footer-brand-block"><a class="footer-brand" href="index.html">♡ PawHome</a><p>Every Paw Deserves a Loving Home.</p><p class="footer-contact">Project demo contact: <a href="mailto:hello@pawhome.demo">hello@pawhome.demo</a></p></div><div class="footer-links"><a href="index.html#pets">Adopt a Pet</a><a href="shop.html">Pet Shop</a><a href="pet-care.html">Pet Care</a><a href="index.html#about">About Us</a></div><div class="footer-social"><strong>Find us online</strong><a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer">Instagram <span>(PawHome account coming soon)</span></a><a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer">Facebook <span>(PawHome account coming soon)</span></a></div></div><div class="footer-bottom">© PawHome · Student project demo · Made for the love we give our pets.</div></footer>';
}

