import { KEYS, readJson, writeJson, getProducts, getCurrentUser, escapeHtml, productImage } from "./api.js";
import { showDialog, updateCartCount } from "./ui.js";

var activeProductCategory = "All";

function readImageFile(file) {
  return new Promise(function (resolve, reject) {
    var reader = new FileReader();
    reader.onload = function () {
      resolve(typeof reader.result === "string" ? reader.result : "");
    };
    reader.onerror = function () { reject(reader.error || new Error("Could not read image")); };
    reader.readAsDataURL(file);
  });
}

export function setupProductForm() {
  var user = getCurrentUser();
  if (!user || (user.role !== "Admin/Owner" && user.role !== "shelter_admin")) {
    window.location.replace("login.html?next=shop.html");
    return;
  }
  var form = document.getElementById("product-form-page");
  if (!form) return;
  var id = new URLSearchParams(window.location.search).get("id");
  var product = id ? getProducts().find(function (item) { return String(item.id) === String(id); }) : null;
  var message = document.getElementById("product-form-message");
  var imageInput = form.elements.productImage;
  var imageName = document.getElementById("product-image-name");
  var imagePreview = document.getElementById("product-image-preview");
  var imageChangeButton = document.getElementById("product-image-change");
  var previewUrl = "";

  function renderProductImagePreview(source) {
    imagePreview.innerHTML = "";
    if (source) {
      var image = document.createElement("img");
      image.src = source;
      image.alt = "Product image preview";
      imagePreview.appendChild(image);
      return;
    }
    imagePreview.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-5-5L5 20"/></svg>';
  }

  imageChangeButton.addEventListener("click", function () {
    imageInput.click();
  });
  imageInput.addEventListener("change", function () {
    var file = imageInput.files[0];
    if (!file) return;
    if (file.type.indexOf("image/") !== 0) {
      imageInput.value = "";
      message.textContent = "Choose a valid product image.";
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(file);
    renderProductImagePreview(previewUrl);
    imageName.textContent = file.name;
    imageChangeButton.textContent = "Change";
    message.textContent = "";
  });
  window.addEventListener("pagehide", function () {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  });
  if (product) {
    document.getElementById("product-form-page-title").textContent = "Edit " + product.name + ".";
    document.getElementById("product-submit").textContent = "Save changes";
    form.elements.id.value = product.id;
    form.elements.productName.value = product.name || "";
    form.elements.category.value = product.category || "Food";
    form.elements.price.value = product.price || "";
    form.elements.description.value = product.description || "";
    form.elements.existingImage.value = product.image || "";
    if (product.image) imageName.textContent = "Current image saved";
  }
  renderProductImagePreview(product && product.image ? productImage(product) : "");
  imageChangeButton.textContent = product && product.image ? "Change" : "Choose image";

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    var name = form.elements.productName.value.trim();
    var category = form.elements.category.value;
    var price = Number(form.elements.price.value);
    var description = form.elements.description.value.trim();
    var image = form.elements.existingImage.value;
    var file = imageInput.files[0];
    if (file) {
      if (file.type.indexOf("image/") !== 0) {
        message.textContent = "Choose a valid product image.";
        return;
      }
      try { image = await readImageFile(file); }
      catch (error) { message.textContent = "The image could not be read."; return; }
    }
    if (!name || !category || !description || !Number.isFinite(price) || price <= 0 || !image) {
      message.textContent = "Please complete every field and choose an image.";
      return;
    }
    var products = getProducts();
    if (product) {
      products = products.map(function (item) {
        return String(item.id) === String(product.id)
          ? Object.assign({}, item, { name: name, category: category, price: price, description: description, image: image })
          : item;
      });
    } else {
      products = products.concat([{ id: "product-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8), name: name, category: category, price: price, description: description, image: image }]);
    }
    writeJson(KEYS.products, products);
    window.location.href = "shop.html";
  });
}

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
  var user = getCurrentUser();
  var isAdmin = user && (user.role === "Admin/Owner" || user.role === "shelter_admin");
  var products = getProducts().filter(function (product) {
    return activeProductCategory === "All" || product.category === activeProductCategory;
  });
  grid.innerHTML = products.map(function (product) {
    var buyMarkup = isAdmin
      ? '<div class="product-admin-actions"><button class="button button-outline" type="button" data-edit-product="' + escapeHtml(product.id) + '">Edit</button><button class="button button-danger" type="button" data-delete-product="' + escapeHtml(product.id) + '">Delete</button></div>'
      : '<button class="button button-dark" type="button" data-add-cart="' + escapeHtml(product.id) + '">Add to cart <span>＋</span></button>';
    return '<article class="product-card"><div class="product-photo"><img src="' + escapeHtml(productImage(product)) + '" alt="' + escapeHtml(product.name) + '" loading="lazy"></div><div class="product-body"><span class="product-category">' + escapeHtml(product.category) + '</span><h2>' + escapeHtml(product.name) + '</h2><p>' + escapeHtml(product.description) + '</p><div class="product-buy"><strong>$' + product.price.toFixed(2) + '</strong>' + buyMarkup + '</div></div></article>';
  }).join("");
  grid.querySelectorAll("[data-edit-product]").forEach(function (button) {
    button.addEventListener("click", function () {
      window.location.href = "product-form.html?id=" + encodeURIComponent(button.dataset.editProduct);
    });
  });
  grid.querySelectorAll("[data-delete-product]").forEach(function (button) {
    button.addEventListener("click", async function () {
      var product = getProducts().find(function (item) { return String(item.id) === String(button.dataset.deleteProduct); });
      if (!product) return;
      var confirmed = await showDialog("Delete " + product.name + " from the shop?", {
        title: "Delete product?",
        confirmText: "Delete",
        cancelText: "Cancel"
      });
      if (!confirmed) return;
      var products = getProducts().filter(function (item) { return String(item.id) !== String(button.dataset.deleteProduct); });
      writeJson(KEYS.products, products);
      renderProducts();
    });
  });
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
  var user = getCurrentUser();
  var isAdmin = user && (user.role === "Admin/Owner" || user.role === "shelter_admin");
  var openCartButton = document.getElementById("open-cart");
  var cartDrawer = document.getElementById("cart-drawer");
  var cartBackdrop = document.getElementById("cart-backdrop");
  var shopToolbar = document.querySelector(".shop-toolbar");
  if (isAdmin) {
    if (openCartButton) openCartButton.classList.add("hidden");
    if (cartDrawer) cartDrawer.classList.add("hidden");
    if (cartBackdrop) cartBackdrop.classList.add("hidden");
    if (shopToolbar) {
      var addProduct = document.createElement("a");
      addProduct.className = "button button-dark";
      addProduct.href = "product-form.html";
      addProduct.textContent = "Add product";
      shopToolbar.appendChild(addProduct);
    }
  }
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

