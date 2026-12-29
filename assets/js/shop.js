import { KEYS, readJson, writeJson, getProducts, getCurrentUser, escapeHtml, productImage } from "./api.js";
import { showDialog, updateCartCount } from "./ui.js";

var activeProductCategory = "All";

export function getCart() {
  var cart = readJson(KEYS.cart, []);
  return Array.isArray(cart) ? cart : [];
}


export function updateCart(productId, change) {
  var cart = getCart();
  var entry = cart.find(function (item) { return item.id === productId; });
  if (!entry && change > 0) cart.push({ id: productId, quantity: change });
  else if (entry) entry.quantity += change;
  cart = cart.filter(function (item) { return item.quantity > 0; });
  writeJson(KEYS.cart, cart);
  renderCart();
}


export function renderProducts() {
  var grid = document.getElementById("product-grid");
  if (!grid) return;
  var products = getProducts().filter(function (product) {
    return activeProductCategory === "All" || product.category === activeProductCategory;
  });
  grid.innerHTML = products.map(function (product) {
    return '<article class="product-card"><div class="product-photo"><img src="' + escapeHtml(productImage(product)) + '" alt="' + escapeHtml(product.name) + '" loading="lazy"></div><div class="product-body"><span class="product-category">' + escapeHtml(product.category) + '</span><h2>' + escapeHtml(product.name) + '</h2><p>' + escapeHtml(product.description) + '</p><div class="product-buy"><strong>$' + product.price.toFixed(2) + '</strong><button class="button button-dark" type="button" data-add-cart="' + escapeHtml(product.id) + '">Add to cart <span>＋</span></button></div></div></article>';
  }).join("");
  grid.querySelectorAll("[data-add-cart]").forEach(function (button) {
    button.addEventListener("click", function () {
      updateCart(button.dataset.addCart, 1);
      openCart();
    });
  });
  var categoryButtons = document.querySelectorAll("[data-product-category]");
  categoryButtons.forEach(function (button) {
    button.classList.toggle("active", button.dataset.productCategory === activeProductCategory);
    button.onclick = function () {
      activeProductCategory = button.dataset.productCategory;
      renderProducts();
    };
  });
}


export function openCart() {
  var drawer = document.getElementById("cart-drawer");
  if (!drawer) return;
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
  document.getElementById("cart-backdrop").classList.remove("hidden");
  document.body.classList.add("cart-open");
}


export function closeCart() {
  var drawer = document.getElementById("cart-drawer");
  if (!drawer) return;
  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
  document.getElementById("cart-backdrop").classList.add("hidden");
  document.body.classList.remove("cart-open");
}


export function renderCart() {
  var itemsRoot = document.getElementById("cart-items");
  if (!itemsRoot) return;
  var cart = getCart();
  var total = 0;
  itemsRoot.innerHTML = cart.map(function (item) {
    var product = getProducts().find(function (entry) { return entry.id === item.id; });
    if (!product) return "";
    total += product.price * item.quantity;
    return '<article class="cart-item"><img src="' + escapeHtml(productImage(product)) + '" alt=""><div class="cart-item-info"><strong>' + escapeHtml(product.name) + '</strong><span>$' + product.price.toFixed(2) + ' each</span><div class="quantity-controls"><button type="button" data-cart-change="-1" data-product-id="' + escapeHtml(product.id) + '" aria-label="Decrease quantity">−</button><span>' + item.quantity + '</span><button type="button" data-cart-change="1" data-product-id="' + escapeHtml(product.id) + '" aria-label="Increase quantity">+</button><button type="button" class="remove-cart-item" data-remove-item="' + escapeHtml(product.id) + '">Remove</button></div></div><strong>$' + (product.price * item.quantity).toFixed(2) + '</strong></article>';
  }).join("");
  if (!cart.length) itemsRoot.innerHTML = '<div class="cart-empty"><span>♡</span><h3>Your cart is taking a little nap.</h3><p>Add something thoughtful for your best friend.</p></div>';
  itemsRoot.querySelectorAll("[data-cart-change]").forEach(function (button) {
    button.addEventListener("click", function () { updateCart(button.dataset.productId, Number(button.dataset.cartChange)); });
  });
  itemsRoot.querySelectorAll("[data-remove-item]").forEach(function (button) {
    button.addEventListener("click", function () {
      writeJson(KEYS.cart, getCart().filter(function (item) { return item.id !== button.dataset.removeItem; }));
      renderCart();
    });
  });
  document.getElementById("cart-subtotal").textContent = "$" + total.toFixed(2);
  document.getElementById("checkout-button").disabled = cart.length === 0;
  updateCartCount();
}


export function renderOrders() {
  var root = document.getElementById("order-list");
  if (!root) return;
  var orders = readJson(KEYS.orders, []);
  if (!Array.isArray(orders) || !orders.length) {
    root.innerHTML = '<p class="section-subtitle">Your demo orders will show up here after checkout.</p>';
    return;
  }
  root.innerHTML = orders.slice().reverse().slice(0, 5).map(function (order) {
    return '<article class="order-row"><div><strong>Order ' + escapeHtml(order.id) + '</strong><span>' + escapeHtml(new Date(order.createdAt).toLocaleDateString()) + ' · ' + order.items.length + ' item(s)</span></div><strong>$' + Number(order.total).toFixed(2) + '</strong></article>';
  }).join("");
}


export function setupShop() {
  renderProducts();
  renderCart();
  renderOrders();
  document.getElementById("open-cart").addEventListener("click", openCart);
  document.getElementById("close-cart").addEventListener("click", closeCart);
  document.getElementById("cart-backdrop").addEventListener("click", closeCart);
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeCart();
  });
  document.getElementById("checkout-button").addEventListener("click", async function () {
    var cart = getCart();
    if (!cart.length) return;
    var confirmed = await showDialog("Place this demo order and clear your cart?", {
      title: "Confirm checkout",
      confirmText: "Place order",
      cancelText: "Cancel"
    });
    if (!confirmed) return;
    var items = cart.map(function (item) {
      var product = getProducts().find(function (entry) { return entry.id === item.id; });
      return product ? { id: product.id, name: product.name, price: product.price, quantity: item.quantity } : null;
    }).filter(Boolean);
    var total = items.reduce(function (sum, item) { return sum + item.price * item.quantity; }, 0);
    var orders = readJson(KEYS.orders, []);
    orders.push({ id: "PH-" + Date.now().toString(36).toUpperCase(), createdAt: new Date().toISOString(), items: items, total: total, email: (getCurrentUser() || {}).email || "" });
    writeJson(KEYS.orders, orders);
    writeJson(KEYS.cart, []);
    renderCart();
    renderOrders();
    closeCart();
    showDialog("Your demo order has been saved. Thanks for shopping with PawHome!", {
      title: "Order saved",
      confirmText: "OK",
      cancelText: "Cancel"
    });
  });
  window.addEventListener("storage", function (event) {
    if (event.key === KEYS.products) renderProducts();
  });
}

