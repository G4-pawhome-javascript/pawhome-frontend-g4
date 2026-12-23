(function () {
  "use strict";

  var SEED_PETS = window.PAWHOME_PETS || [];
  var DATA = window.PAWHOME_DATA || { products: [], articles: [], clinics: [], services: [] };
  var KEYS = {
    pets: "pawhome-pets",
    favorites: "pawhome-favorites",
    users: "pawhome-users",
    session: "pawhome-current-user",
    adoptions: "pawhome-adoptions",
    cart: "pawhome-cart",
    orders: "pawhome-orders",
    vetRequests: "pawhome-vet-requests"
  };
  var LEGACY_IMAGE_FIXES = {
    maple: { oldImage: "photo-1508814437936-f0c7d18a9217", newImage: "photo-1551717743-49959800b1f6" },
    wren: { oldImages: ["photo-1501706362039-c6e13d5c8f73", "photo-1552728089-57bdde30beb3", "photo-1452570053594-1b985d6ea890"], newImage: "photo-1541971126-d98efa910469" },
    thumper: { oldImage: "photo-1605591515005-9a9f6534a85f", newImage: "photo-1585110396000-c9ffd4e4b308" },
    hazel: { oldImage: "photo-1457140072488-5b7a4c4a4b86", newImage: "photo-1425082661705-1834bfd09dca" }
  };
  var activeCategory = "All";
  var activeProductCategory = "All";

  function readJson(key, fallback) {
    try {
      var value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      console.error("Could not read PawHome data from localStorage.", error);
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("Could not save PawHome data to localStorage.", error);
      window.alert("Your changes could not be saved in this browser. Please check your available storage and try again.");
      throw error;
    }
  }

  function initializeData() {
    if (localStorage.getItem(KEYS.pets) === null) {
      writeJson(KEYS.pets, SEED_PETS.map(function (pet) {
        return Object.assign({ status: "Available" }, pet);
      }));
    }
    if (localStorage.getItem(KEYS.users) === null) {
      writeJson(KEYS.users, [
        { name: "PawHome Admin", email: "admin@pawhome.demo", password: "PawHome123!", role: "Admin/Owner" },
        { name: "PawHome Friend", email: "user@pawhome.demo", password: "PawHome123!", role: "User" }
      ]);
    }
    var pets = readJson(KEYS.pets, []);
    var repairedImages = false;
    if (Array.isArray(pets)) {
      pets.forEach(function (pet) {
        var image = String(pet.image || "");
        var fix = LEGACY_IMAGE_FIXES[pet.id];
        var oldImages = fix ? fix.oldImages || [fix.oldImage] : [];
        oldImages.forEach(function (oldImage) {
          if (oldImage && image.indexOf(oldImage) !== -1) image = image.replace(oldImage, fix.newImage);
        });
        if (fix && image !== String(pet.image || "")) {
          pet.image = image;
          repairedImages = true;
        }
      });
      if (repairedImages) writeJson(KEYS.pets, pets);
    }
  }

  function getPets() {
    var pets = readJson(KEYS.pets, SEED_PETS);
    return Array.isArray(pets) ? pets : SEED_PETS;
  }

  function savePets(pets) {
    writeJson(KEYS.pets, pets);
  }

  function getCurrentUser() {
    var user = readJson(KEYS.session, null);
    return user && typeof user.email === "string" ? user : null;
  }

  function getFavorites() {
    var favorites = readJson(KEYS.favorites, []);
    return Array.isArray(favorites) ? favorites : [];
  }

  function saveFavorites(favorites) {
    writeJson(KEYS.favorites, favorites);
    updateFavoriteCount();
  }

  function isFavorite(id) {
    return getFavorites().indexOf(id) !== -1;
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }

  function fallbackPetImage(pet, width) {
    var fallbackImages = {
      Dogs: ["photo-1552053831-71594a27632d", "photo-1543466835-00a7907e9de1"],
      Cats: ["photo-1514888286974-6c03e2ca1dba", "photo-1573865526739-10659fec78a5", "photo-1518791841217-8f162f1e1131"],
      Birds: ["photo-1552728089-57bdde30beb3", "photo-1444464666168-49d633b86797"],
      Rabbits: ["photo-1585110396000-c9ffd4e4b308", "photo-1591561582301-7ce6588cc286"],
      Others: ["photo-1548767797-d8c844163c4c", "photo-1425082661705-1834bfd09dca"]
    };
    var sources = fallbackImages[pet.species] || fallbackImages.Others;
    var image = String(pet.image || "");
    var fallback = sources.find(function (source) { return image.indexOf(source) === -1; }) || "photo-1450778869180-41d0601e046e";
    return "https://images.unsplash.com/" + fallback + "?auto=format&fit=crop&w=" + (width || 760) + "&q=82";
  }

  function petImage(pet, width) {
    var image = String(pet.image || "");
    if (!image) return fallbackPetImage(pet, width);
    if (/^https?:\/\//i.test(image)) return image;
    return "https://images.unsplash.com/" + image + "?auto=format&fit=crop&w=" + (width || 760) + "&q=82";
  }

  function bindPetImageFallbacks(root) {
    root.querySelectorAll("img[data-fallback-image]").forEach(function (image) {
      image.addEventListener("error", function () {
        var fallback = image.dataset.fallbackImage;
        if (!fallback || image.src === fallback) return;
        image.dataset.fallbackImage = "";
        image.src = fallback;
      });
    });
  }

  function productImage(product) {
    var image = String(product.image || "");
    return /^https?:\/\//i.test(image) ? image : "https://images.unsplash.com/" + image + "?auto=format&fit=crop&w=720&q=82";
  }

  function safeNextPage() {
    var next = new URLSearchParams(window.location.search).get("next") || "";
    return /^(index|admin|profile|shop|pet-care|favorites|pet-detail)\.html(?:[?#].*)?$/.test(next) ? next : "index.html";
  }

  function renderHeader() {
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
    host.innerHTML = '<header class="site-header"><nav class="nav-inner" aria-label="Main navigation"><a class="brand" href="index.html"><span class="brand-mark">♡</span><span>PawHome</span></a><label class="nav-search"><span aria-hidden="true">⌕</span><input id="global-search" type="search" placeholder="Find your new best friend..." aria-label="Search pets"></label><div class="nav-links"><a href="index.html">Home</a><a href="shop.html">Shop</a><a href="pet-care.html">Care</a><a class="nav-favorites" href="favorites.html">Favorites <span class="favorite-count" id="favorite-count">' + favoriteCount + '</span></a><a class="nav-cart" href="shop.html" aria-label="Shopping cart">Cart <span class="cart-count" id="nav-cart-count">' + cartCount + '</span></a>' + accountLinks + '</div></nav></header>';

    var logoutButton = host.querySelector("[data-logout]");
    if (logoutButton) logoutButton.addEventListener("click", logout);
    var search = document.getElementById("global-search");
    if (search) {
      search.value = new URLSearchParams(window.location.search).get("q") || "";
      search.addEventListener("input", function () {
        if (document.body.dataset.page === "home") renderFeed();
      });
      search.addEventListener("keydown", function (event) {
        if (event.key === "Enter" && document.body.dataset.page !== "home") {
          window.location.href = "index.html?q=" + encodeURIComponent(search.value.trim()) + "#pets";
        }
      });
    }
  }

  function updateFavoriteCount() {
    var badge = document.getElementById("favorite-count");
    if (badge) badge.textContent = getFavorites().length;
  }

  function updateCartCount() {
    var cart = readJson(KEYS.cart, []);
    var count = Array.isArray(cart) ? cart.reduce(function (sum, item) { return sum + Number(item.quantity || 0); }, 0) : 0;
    var badges = document.querySelectorAll("#cart-count, #nav-cart-count");
    badges.forEach(function (badge) { badge.textContent = count; });
  }

  function renderFooter() {
    var host = document.getElementById("site-footer");
    if (!host) return;
    host.innerHTML = '<footer class="site-footer"><div class="footer-inner"><a class="footer-brand" href="index.html">♡ PawHome</a><span>Made for the love we give our pets.</span><div class="footer-links"><a href="index.html">Explore</a><a href="shop.html">Shop</a><a href="pet-care.html">Pet care</a><a href="favorites.html">Favorites</a></div></div></footer>';
  }

  function cardMarkup(pet) {
    var saved = isFavorite(pet.id);
    var adopted = pet.status === "Adopted";
    return '<article class="pet-card"><a class="card-photo" href="pet-detail.html?id=' + encodeURIComponent(pet.id) + '" aria-label="Meet ' + escapeHtml(pet.name) + '"><img src="' + escapeHtml(petImage(pet)) + '" data-fallback-image="' + escapeHtml(fallbackPetImage(pet)) + '" alt="' + escapeHtml(pet.name) + ', a ' + escapeHtml(pet.breed) + '" loading="lazy"><span class="adopt-badge' + (adopted ? " adopted" : "") + '">' + (adopted ? "Adopted" : "Ready to meet you") + '</span></a><button class="card-favorite' + (saved ? " is-saved" : "") + '" type="button" data-favorite="' + escapeHtml(pet.id) + '" aria-label="' + (saved ? "Remove " + escapeHtml(pet.name) + " from favorites" : "Save " + escapeHtml(pet.name) + " to favorites") + '" aria-pressed="' + saved + '">' + (saved ? "♥" : "♡") + '</button><div class="card-body"><div class="card-title-row"><h3>' + escapeHtml(pet.name) + '</h3><span class="card-age">' + escapeHtml(pet.age) + '</span></div><p class="card-meta">' + escapeHtml(pet.breed) + ' · ' + escapeHtml(pet.gender || "") + '</p><p class="card-personality">' + escapeHtml(pet.personality || pet.story || "") + '</p><div class="card-footer"><a class="details-link" href="pet-detail.html?id=' + encodeURIComponent(pet.id) + '">Meet ' + escapeHtml(pet.name) + ' ↗</a><button type="button" class="save-link' + (saved ? " is-saved" : "") + '" data-favorite="' + escapeHtml(pet.id) + '" aria-pressed="' + saved + '"><span>' + (saved ? "♥" : "♡") + '</span> ' + (saved ? "Saved" : "Save favorite") + '</button></div></div></article>';
  }

  function bindFavoriteButtons(root) {
    root.querySelectorAll("[data-favorite]").forEach(function (button) {
      button.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        var favorites = getFavorites();
        var id = button.dataset.favorite;
        var index = favorites.indexOf(id);
        if (index < 0) favorites.push(id);
        else favorites.splice(index, 1);
        saveFavorites(favorites);
        renderCurrentPage();
      });
    });
  }

  function searchTerm() {
    var input = document.getElementById("global-search");
    return (input ? input.value : "").trim().toLowerCase();
  }

  function renderFeed() {
    var grid = document.getElementById("pet-grid");
    if (!grid) return;
    var pets = getPets();
    var query = searchTerm();
    var filtered = pets.filter(function (pet) {
      var matchesCategory = activeCategory === "All" || (activeCategory === "Others" ? pet.species === "Others" : pet.species === activeCategory);
      var content = [pet.name, pet.breed, pet.personality, pet.story, pet.species, pet.location].join(" ").toLowerCase();
      return matchesCategory && (!query || content.indexOf(query) !== -1);
    });
    grid.innerHTML = filtered.map(cardMarkup).join("");
    bindPetImageFallbacks(grid);
    bindFavoriteButtons(grid);
    var count = document.getElementById("result-count");
    if (count) count.textContent = "Showing " + filtered.length + " of " + pets.length + " friends";
    var empty = document.getElementById("empty-state");
    if (empty) empty.classList.toggle("hidden", filtered.length > 0);
  }

  function setupHome() {
    var chips = document.querySelectorAll(".category-chip[data-category]");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        activeCategory = chip.dataset.category;
        chips.forEach(function (item) {
          var selected = item === chip;
          item.classList.toggle("active", selected);
          item.setAttribute("aria-pressed", String(selected));
        });
        renderFeed();
      });
    });
    var reset = document.getElementById("reset-filters");
    if (reset) reset.addEventListener("click", function () {
      activeCategory = "All";
      chips.forEach(function (chip) {
        var selected = chip.dataset.category === "All";
        chip.classList.toggle("active", selected);
        chip.setAttribute("aria-pressed", String(selected));
      });
      var search = document.getElementById("global-search");
      if (search) search.value = "";
      renderFeed();
    });
    renderFeed();
  }

  function setupFavorites() {
    var grid = document.getElementById("favorites-grid");
    if (!grid) return;
    var favorites = getFavorites();
    var savedPets = getPets().filter(function (pet) { return favorites.indexOf(pet.id) !== -1; });
    grid.innerHTML = savedPets.map(cardMarkup).join("");
    bindPetImageFallbacks(grid);
    bindFavoriteButtons(grid);
    var empty = document.getElementById("favorites-empty");
    var clear = document.getElementById("clear-favorites");
    if (empty) empty.classList.toggle("hidden", savedPets.length > 0);
    if (clear) {
      clear.classList.toggle("hidden", savedPets.length === 0);
      clear.onclick = function () {
        if (window.confirm("Remove all pets from your favorites?")) {
          saveFavorites([]);
          setupFavorites();
        }
      };
    }
  }

  function currentAdoption(pet, user) {
    return user && pet.status === "Adopted" && pet.adoptedBy === user.email;
  }

  function renderDetail() {
    var root = document.getElementById("detail-root");
    if (!root) return;
    var id = new URLSearchParams(window.location.search).get("id");
    var pet = getPets().find(function (item) { return item.id === id; });
    if (!pet) {
      root.innerHTML = '<div class="detail-not-found"><p class="eyebrow">OH, NOSE</p><h1>We can’t find that friend.</h1><p class="section-subtitle">They may have found their forever home already.</p><a class="button button-dark" href="index.html">Back to the pets <span>→</span></a></div>';
      return;
    }
    document.title = "Meet " + pet.name + " | PawHome";
    var user = getCurrentUser();
    var saved = isFavorite(pet.id);
    var adoptedByUser = currentAdoption(pet, user);
    var isAvailable = pet.status !== "Adopted";
    var adoptionAction = adoptedByUser
      ? '<button class="button button-outline" type="button" id="show-return-form">Return ' + escapeHtml(pet.name) + '</button>'
      : isAvailable
        ? '<button class="button button-dark" type="button" id="show-adoption-form">Adopt this pet <span>→</span></button>'
        : '<span class="pill status-adopted">Already adopted</span>';
    root.innerHTML = '<a class="detail-back" href="index.html#pets">← Back to the pets</a><div class="detail-layout"><div class="detail-photo"><img src="' + escapeHtml(petImage(pet, 1100)) + '" data-fallback-image="' + escapeHtml(fallbackPetImage(pet, 1100)) + '" alt="' + escapeHtml(pet.name) + ', a ' + escapeHtml(pet.breed) + ' looking for a home"></div><section class="detail-copy"><p class="eyebrow">' + (isAvailable ? "READY TO FIND A HOME" : "HAPPILY ADOPTED") + '</p><h1>' + escapeHtml(pet.name) + '</h1><p class="detail-breed">' + escapeHtml(pet.breed) + ' · ' + escapeHtml(pet.species) + '</p><p class="detail-personality">“' + escapeHtml(pet.personality || "") + '.”</p><div class="detail-actions">' + adoptionAction + '<button class="button button-outline detail-favorite' + (saved ? " is-saved" : "") + '" id="detail-favorite" type="button" aria-pressed="' + saved + '">' + (saved ? "♥ Saved to favorites" : "♡ Save to favorites") + '</button></div><div class="detail-facts"><div class="detail-fact"><span>Species</span><strong>' + escapeHtml(pet.species) + '</strong></div><div class="detail-fact"><span>Age</span><strong>' + escapeHtml(pet.age) + '</strong></div><div class="detail-fact"><span>Breed</span><strong>' + escapeHtml(pet.breed) + '</strong></div><div class="detail-fact"><span>Status</span><strong>' + escapeHtml(pet.status || "Available") + '</strong></div><div class="detail-fact"><span>Health</span><strong>' + escapeHtml(pet.health || "Ask us about their health") + '</strong></div><div class="detail-fact"><span>Location</span><strong>' + escapeHtml(pet.location || "PawHome partner") + '</strong></div></div><div class="detail-story"><h2>A little about ' + escapeHtml(pet.name) + '</h2><p>' + escapeHtml(pet.story || pet.description || "") + '</p></div><div class="detail-location">♡ &nbsp; Meet ' + escapeHtml(pet.name) + ' at <strong>' + escapeHtml(pet.location || "a PawHome partner") + '</strong></div><div id="adoption-panel" class="adoption-panel hidden"></div></section></div>';
    bindPetImageFallbacks(root);
    document.getElementById("detail-favorite").addEventListener("click", function () {
      var favorites = getFavorites();
      var index = favorites.indexOf(pet.id);
      if (index < 0) favorites.push(pet.id);
      else favorites.splice(index, 1);
      saveFavorites(favorites);
      renderDetail();
    });

    var adoptButton = document.getElementById("show-adoption-form");
    if (adoptButton) adoptButton.addEventListener("click", function () {
      if (!user) {
        window.location.href = "login.html?next=" + encodeURIComponent("pet-detail.html?id=" + pet.id);
        return;
      }
      var panel = document.getElementById("adoption-panel");
      panel.classList.remove("hidden");
      panel.innerHTML = '<h2>Start your story with ' + escapeHtml(pet.name) + '</h2><p>Tell us a little about the home you can offer.</p><form id="adoption-form"><label class="form-field">Your household<input name="household" maxlength="160" required placeholder="Who will be part of ' + escapeHtml(pet.name) + '’s family?"></label><label class="form-field">Anything else we should know?<textarea name="notes" rows="3" maxlength="600"></textarea></label><p id="adoption-message" class="form-message" role="alert"></p><button class="button button-dark" type="submit">Send adoption request</button></form>';
      document.getElementById("adoption-form").addEventListener("submit", function (event) {
        event.preventDefault();
        var pets = getPets();
        var current = pets.find(function (item) { return item.id === pet.id; });
        if (!current || current.status === "Adopted") {
          document.getElementById("adoption-message").textContent = "This pet is no longer available to adopt.";
          return;
        }
        var record = {
          id: "adoption-" + Date.now(),
          petId: current.id,
          petName: current.name,
          userEmail: user.email,
          adoptedAt: new Date().toISOString(),
          household: document.getElementById("adoption-form").elements.household.value.trim(),
          notes: document.getElementById("adoption-form").elements.notes.value.trim(),
          returnedAt: null,
          returnReason: ""
        };
        current.status = "Adopted";
        current.adoptedBy = user.email;
        current.adoptedByName = user.name;
        current.lastStatus = "";
        savePets(pets);
        var history = readJson(KEYS.adoptions, []);
        history.push(record);
        writeJson(KEYS.adoptions, history);
        renderDetail();
        window.alert("Adoption request saved. " + current.name + " is now listed in your PawHome profile.");
      });
    });

    var returnButton = document.getElementById("show-return-form");
    if (returnButton) returnButton.addEventListener("click", function () {
      var panel = document.getElementById("adoption-panel");
      panel.classList.remove("hidden");
      panel.innerHTML = '<h2>Update ' + escapeHtml(pet.name) + '’s adoption record</h2><p>We understand that plans can change. Please share a reason so the rescue team has context.</p><form id="return-form"><label class="form-field">Reason for return<textarea name="reason" rows="4" maxlength="800" required></textarea></label><p id="return-message" class="form-message" role="alert"></p><button class="button button-dark" type="submit">Submit return</button></form>';
      document.getElementById("return-form").addEventListener("submit", function (event) {
        event.preventDefault();
        var form = document.getElementById("return-form");
        var reason = form.elements.reason.value.trim();
        if (!reason) {
          document.getElementById("return-message").textContent = "Please share a return reason.";
          return;
        }
        var pets = getPets();
        var current = pets.find(function (item) { return item.id === pet.id; });
        if (!current || !currentAdoption(current, user)) {
          document.getElementById("return-message").textContent = "This pet is not currently adopted by your account.";
          return;
        }
        current.status = "Available";
        current.lastStatus = "Returned";
        delete current.adoptedBy;
        delete current.adoptedByName;
        savePets(pets);
        var history = readJson(KEYS.adoptions, []);
        var record = history.slice().reverse().find(function (item) { return item.petId === pet.id && item.userEmail === user.email && !item.returnedAt; });
        if (record) {
          record.returnedAt = new Date().toISOString();
          record.returnReason = reason;
          writeJson(KEYS.adoptions, history);
        }
        renderDetail();
        window.alert(pet.name + " is available for adoption again.");
      });
    });
  }

  function setupLogin() {
    var form = document.getElementById("login-form");
    if (!form) return;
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

  function setupRegister() {
    var form = document.getElementById("register-form");
    if (!form) return;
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

  function logout() {
    localStorage.removeItem(KEYS.session);
    window.location.href = "index.html";
  }

  function guardAdmin() {
    var user = getCurrentUser();
    if (!user || user.role !== "Admin/Owner") {
      window.location.replace("login.html?next=admin.html");
      return false;
    }
    return true;
  }

  function setupAdmin() {
    if (!guardAdmin()) return;
    var form = document.getElementById("pet-form");
    var list = document.getElementById("admin-pet-list");
    var cancel = document.getElementById("pet-cancel");
    var message = document.getElementById("admin-message");
    var fields = ["id", "name", "species", "breed", "age", "status", "image", "story", "location"];

    function resetForm() {
      form.reset();
      form.elements.id.value = "";
      document.getElementById("pet-form-title").textContent = "Add a new friend";
      document.getElementById("pet-submit").textContent = "Add pet";
      cancel.classList.add("hidden");
      message.textContent = "";
    }

    function renderAdminList() {
      var pets = getPets();
      document.getElementById("admin-pet-count").textContent = pets.length + " pets";
      list.innerHTML = pets.map(function (pet) {
        var status = pet.status === "Adopted" ? "Adopted" : pet.lastStatus === "Returned" ? "Available · Returned" : (pet.status || "Available");
        return '<article class="admin-pet-row"><img src="' + escapeHtml(petImage(pet, 180)) + '" data-fallback-image="' + escapeHtml(fallbackPetImage(pet, 180)) + '" alt=""><div class="admin-pet-info"><strong>' + escapeHtml(pet.name) + '</strong><span>' + escapeHtml(pet.species) + ' · ' + escapeHtml(pet.breed) + '</span><span class="pill ' + (pet.status === "Adopted" ? "status-adopted" : "") + '">' + escapeHtml(status) + '</span></div><div class="admin-row-actions"><button class="button button-outline" type="button" data-edit-pet="' + escapeHtml(pet.id) + '">Edit</button><button class="button button-danger" type="button" data-delete-pet="' + escapeHtml(pet.id) + '">Delete</button></div></article>';
      }).join("");
      bindPetImageFallbacks(list);
      list.querySelectorAll("[data-edit-pet]").forEach(function (button) {
        button.addEventListener("click", function () {
          var pet = getPets().find(function (item) { return item.id === button.dataset.editPet; });
          if (!pet) return;
          fields.forEach(function (field) {
            form.elements[field].value = pet[field] || "";
          });
          if (pet.image && !/^https?:\/\//i.test(pet.image)) {
            form.elements.image.value = "https://images.unsplash.com/" + pet.image;
          }
          document.getElementById("pet-form-title").textContent = "Edit " + pet.name;
          document.getElementById("pet-submit").textContent = "Save changes";
          cancel.classList.remove("hidden");
          message.textContent = "";
          form.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });
      list.querySelectorAll("[data-delete-pet]").forEach(function (button) {
        button.addEventListener("click", function () {
          var id = button.dataset.deletePet;
          var pet = getPets().find(function (item) { return item.id === id; });
          if (!pet || !window.confirm("Delete " + pet.name + " from the pet listings?")) return;
          savePets(getPets().filter(function (item) { return item.id !== id; }));
          saveFavorites(getFavorites().filter(function (favorite) { return favorite !== id; }));
          renderAdminList();
        });
      });
    }

    cancel.addEventListener("click", resetForm);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var data = {};
      fields.forEach(function (field) { data[field] = String(form.elements[field].value || "").trim(); });
      if (!data.name || !data.breed || !data.age || !data.image || !data.story || !data.location) {
        message.textContent = "Please complete every pet profile field.";
        return;
      }
      try {
        var imageUrl = new URL(data.image);
        if (imageUrl.protocol !== "https:" && imageUrl.protocol !== "http:") throw new Error("Image URL must use HTTP or HTTPS.");
      } catch (error) {
        message.textContent = "Enter a valid image URL starting with http:// or https://.";
        return;
      }
      var pets = getPets();
      if (data.id) {
        var existing = pets.find(function (pet) { return pet.id === data.id; });
        if (!existing) {
          message.textContent = "This pet profile no longer exists. Refresh and try again.";
          return;
        }
        Object.assign(existing, data, { image: data.image, status: data.status });
      } else {
        var id = "pet-" + Date.now().toString(36);
        pets.unshift({
          id: id, name: data.name, species: data.species, breed: data.breed, age: data.age,
          gender: "Not specified", size: "Ask us", image: data.image, personality: data.story.slice(0, 100),
          story: data.story, health: "Please ask the rescue team", location: data.location, status: data.status
        });
      }
      savePets(pets);
      resetForm();
      renderAdminList();
      message.textContent = "Pet profile saved.";
    });
    renderAdminList();
  }

  function getCart() {
    var cart = readJson(KEYS.cart, []);
    return Array.isArray(cart) ? cart : [];
  }

  function updateCart(productId, change) {
    var cart = getCart();
    var entry = cart.find(function (item) { return item.id === productId; });
    if (!entry && change > 0) cart.push({ id: productId, quantity: change });
    else if (entry) entry.quantity += change;
    cart = cart.filter(function (item) { return item.quantity > 0; });
    writeJson(KEYS.cart, cart);
    renderCart();
  }

  function renderProducts() {
    var grid = document.getElementById("product-grid");
    if (!grid) return;
    var products = DATA.products.filter(function (product) {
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

  function openCart() {
    var drawer = document.getElementById("cart-drawer");
    if (!drawer) return;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    document.getElementById("cart-backdrop").classList.remove("hidden");
    document.body.classList.add("cart-open");
  }

  function closeCart() {
    var drawer = document.getElementById("cart-drawer");
    if (!drawer) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    document.getElementById("cart-backdrop").classList.add("hidden");
    document.body.classList.remove("cart-open");
  }

  function renderCart() {
    var itemsRoot = document.getElementById("cart-items");
    if (!itemsRoot) return;
    var cart = getCart();
    var total = 0;
    itemsRoot.innerHTML = cart.map(function (item) {
      var product = DATA.products.find(function (entry) { return entry.id === item.id; });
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

  function renderOrders() {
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

  function setupShop() {
    renderProducts();
    renderCart();
    renderOrders();
    document.getElementById("open-cart").addEventListener("click", openCart);
    document.getElementById("close-cart").addEventListener("click", closeCart);
    document.getElementById("cart-backdrop").addEventListener("click", closeCart);
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeCart();
    });
    document.getElementById("checkout-button").addEventListener("click", function () {
      var cart = getCart();
      if (!cart.length) return;
      var items = cart.map(function (item) {
        var product = DATA.products.find(function (entry) { return entry.id === item.id; });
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
      window.alert("Your demo order has been saved. Thanks for shopping with PawHome!");
    });
  }

  function setupCare() {
    var guides = document.getElementById("guide-grid");
    guides.innerHTML = DATA.articles.map(function (article) {
      return '<article class="guide-card"><img src="' + escapeHtml("https://images.unsplash.com/" + article.image + "?auto=format&fit=crop&w=700&q=82") + '" alt="" loading="lazy"><div><span class="product-category">' + escapeHtml(article.type) + ' · ' + escapeHtml(article.read) + '</span><h3>' + escapeHtml(article.title) + '</h3><p>' + escapeHtml(article.text) + '</p></div></article>';
    }).join("");
    document.getElementById("clinic-grid").innerHTML = DATA.clinics.map(function (clinic) {
      return '<article class="clinic-card panel"><span class="clinic-icon">✚</span><h3>' + escapeHtml(clinic.name) + '</h3><p>' + escapeHtml(clinic.address) + '</p><p>' + escapeHtml(clinic.hours) + '</p><a href="tel:' + escapeHtml(clinic.phone.replace(/[^\d+]/g, "")) + '">' + escapeHtml(clinic.phone) + '</a></article>';
    }).join("");
    document.getElementById("service-grid").innerHTML = DATA.services.map(function (service) {
      return '<article class="service-card"><span>' + escapeHtml(service.icon) + '</span><h3>' + escapeHtml(service.name) + '</h3><p>' + escapeHtml(service.text) + '</p></article>';
    }).join("");

    var form = document.getElementById("vet-form");
    var message = document.getElementById("vet-message");
    var user = getCurrentUser();
    var requests = readJson(KEYS.vetRequests, []);
    if (!Array.isArray(requests)) requests = [];
    var ownRequests = requests.filter(function (request) {
      return user ? request.email === user.email : !request.email;
    });
    document.getElementById("vet-submissions").innerHTML = ownRequests.length
      ? '<p class="request-confirmation">You have ' + ownRequests.length + ' request(s) saved in this browser.</p>'
      : "";
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var request = {
        id: "vet-" + Date.now(),
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim().toLowerCase(),
        petType: form.elements.petType.value,
        requestType: form.elements.requestType.value,
        message: form.elements.message.value.trim(),
        createdAt: new Date().toISOString()
      };
      if (!request.name || !request.email || !request.message) {
        message.textContent = "Please complete your name, email, and message.";
        return;
      }
      requests.push(request);
      writeJson(KEYS.vetRequests, requests);
      form.reset();
      message.textContent = "Your request has been saved. A partner clinic will follow up.";
      document.getElementById("vet-submissions").innerHTML = '<p class="request-confirmation">You have ' + requests.filter(function (item) { return item.email === request.email; }).length + ' request(s) saved in this browser.</p>';
    });
  }

  function setupProfile() {
    var user = getCurrentUser();
    if (!user) {
      window.location.replace("login.html?next=profile.html");
      return;
    }
    document.getElementById("profile-title").textContent = "Hello, " + user.name.split(" ")[0] + ".";
    document.getElementById("profile-email").textContent = user.email;
    var adoptedGrid = document.getElementById("adopted-grid");
    var pets = getPets();
    var adopted = pets.filter(function (pet) { return pet.status === "Adopted" && pet.adoptedBy === user.email; });
    adoptedGrid.innerHTML = adopted.map(cardMarkup).join("");
    bindPetImageFallbacks(adoptedGrid);
    bindFavoriteButtons(adoptedGrid);
    document.getElementById("adopted-empty").classList.toggle("hidden", adopted.length > 0);
    var history = readJson(KEYS.adoptions, []);
    var entries = Array.isArray(history) ? history.filter(function (item) { return item.userEmail === user.email; }) : [];
    var tbody = document.getElementById("adoption-history");
    tbody.innerHTML = entries.length ? entries.slice().reverse().map(function (item) {
      return '<tr><td><a href="pet-detail.html?id=' + encodeURIComponent(item.petId) + '">' + escapeHtml(item.petName) + '</a></td><td>' + escapeHtml(new Date(item.adoptedAt).toLocaleDateString()) + '</td><td><span class="pill ' + (item.returnedAt ? "" : "status-adopted") + '">' + (item.returnedAt ? "Returned · Available" : "Adopted") + '</span></td><td>' + escapeHtml(item.returnReason || "—") + '</td></tr>';
    }).join("") : '<tr><td colspan="4">Your adoption history will appear here.</td></tr>';
  }

  function renderCurrentPage() {
    var page = document.body.dataset.page;
    if (page === "home") renderFeed();
    if (page === "favorites") setupFavorites();
    if (page === "detail") renderDetail();
    if (page === "profile") setupProfile();
  }

  initializeData();
  renderHeader();
  renderFooter();
  var page = document.body.dataset.page;
  if (page === "home") setupHome();
  if (page === "favorites") setupFavorites();
  if (page === "detail") renderDetail();
  if (page === "login") setupLogin();
  if (page === "register") setupRegister();
  if (page === "admin") setupAdmin();
  if (page === "shop") setupShop();
  if (page === "care") setupCare();
  if (page === "profile") setupProfile();
})();
