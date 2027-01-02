import { SEED_PETS } from "../../data/pets.js";
import { DATA } from "./data.js";

export var KEYS = {
  pets: "pawhome-pets",
  favorites: "pawhome-favorites",
  users: "pawhome-users",
  session: "pawhome-current-user",
  adoptions: "pawhome-adoptions",
  cart: "pawhome-cart",
  products: "pawhome-products",
  orders: "pawhome-orders",
  vetRequests: "pawhome-vet-requests",
  adminRequests: "pawhome-admin-requests"
};

export var API_BASE = "http://localhost:3000";

export function apiRole(role) {
  if (role === "shelter_admin") return "Admin/Owner";
  if (role === "adopter") return "User";
  return role === "Admin/Owner" || role === "User" ? role : "User";
}

export function backendRole(role) {
  return role === "Admin/Owner" ? "shelter_admin" : "adopter";
}

export async function apiRequest(path, options) {
  var settings = Object.assign({}, options || {});
  settings.headers = Object.assign({ "Content-Type": "application/json" }, settings.headers || {});
  var session = readJson(KEYS.session, null);
  if (session && session.token && !settings.headers.Authorization) {
    settings.headers.Authorization = "Bearer " + session.token;
  }
  var response = await fetch(API_BASE + path, settings);
  var result = await response.json().catch(function () { return {}; });
  if (!response.ok) {
    var error = new Error(result.message || "The server request failed.");
    error.status = response.status;
    throw error;
  }
  return result;
}
var LEGACY_IMAGE_FIXES = {
  maple: { oldImage: "photo-1508814437936-f0c7d18a9217", newImage: "photo-1551717743-49959800b1f6" },
  wren: { oldImages: ["photo-1501706362039-c6e13d5c8f73", "photo-1552728089-57bdde30beb3", "photo-1452570053594-1b985d6ea890"], newImage: "photo-1541971126-d98efa910469" },
  thumper: { oldImage: "photo-1605591515005-9a9f6534a85f", newImage: "photo-1585110396000-c9ffd4e4b308" },
  hazel: { oldImage: "photo-1457140072488-5b7a4c4a4b86", newImage: "photo-1425082661705-1834bfd09dca" }
};

export function readJson(key, fallback) {
  try {
    var value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.error("Could not read PawHome data from localStorage.", error);
    return fallback;
  }
}


export function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error("Could not save PawHome data to localStorage.", error);
    if (window.PawHomeDialog) {
      window.PawHomeDialog("Your changes could not be saved in this browser. Please check your available storage and try again.", {
        title: "Could not save",
        confirmText: "OK",
        cancelText: "Cancel"
      });
    } else {
      console.error("PawHome dialog is unavailable.");
    }
    throw error;
  }
}


export function initializeData() {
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


export function getPets() {
  var pets = readJson(KEYS.pets, SEED_PETS);
  return Array.isArray(pets) && pets.length > 0 ? pets : SEED_PETS;
}


export async function loadPetsFromBackend() {
  try {
    var response = await fetch("http://localhost:3000/api/pets");
    var result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Could not load pets.");
    }

    var pets = Array.isArray(result.data) ? result.data.map(function (pet) {
      var speciesMap = {
        Dog: "Dogs",
        Cat: "Cats",
        Bird: "Birds",
        Rabbit: "Rabbits"
      };

      return {
        id: pet.pet_id,
        name: pet.name,
        species: speciesMap[pet.species] || "Others",
        breed: pet.breed || "",
        age: pet.age,
        gender: pet.gender ? String(pet.gender).charAt(0).toUpperCase() + String(pet.gender).slice(1).toLowerCase() : "",
        size: pet.size || "",
        image: pet.image_url || "",
        status: pet.status === "adopted" ? "Adopted" : "Available",
        personality: pet.description || "",
        story: pet.description || "",
        location: "",
        health_info: pet.health_info || "",
        vaccination_status: pet.vaccination_status || ""
      };
    }) : [];

    if (pets.length === 0) {
      var seededPets = SEED_PETS.map(function (pet) {
        return Object.assign({ status: "Available" }, pet);
      });
      savePets(seededPets);
      return seededPets;
    }

    savePets(pets);
    return pets;

  } catch (error) {
    console.error("Could not load pets from backend:", error);
    return getPets();
  }
}

export function savePets(pets) {
  writeJson(KEYS.pets, pets);
}

export function getProducts() {
  var products = readJson(KEYS.products, []);
  return DATA.products.concat(Array.isArray(products) ? products : []);
}


export function saveProducts(products) {
  writeJson(KEYS.products, products);
}


export function getCurrentUser() {
  var user = readJson(KEYS.session, null);
  if (!user || typeof user.email !== "string") return null;
  var users = readJson(KEYS.users, []);
  if (!Array.isArray(users)) return user;
  var account = users.find(function (item) { return item.email === user.email; });
  if (!account) return user;
  return Object.assign({}, user, {
    name: typeof user.name === "string" && user.name.trim() ? user.name : account.name,
    nickname: typeof account.nickname === "string" ? account.nickname : "",
    avatar: typeof account.avatar === "string" ? account.avatar : ""
  });
}

export async function refreshCurrentUserFromBackend() {
  var session = readJson(KEYS.session, null);
  if (!session || !session.token || !session.user_id) return session;

  try {
    var response = await fetch(API_BASE + "/api/users/" + encodeURIComponent(session.user_id), {
      headers: {
        "Authorization": "Bearer " + session.token
      }
    });
    var result = await response.json().catch(function () { return {}; });
    if (!response.ok || !result.data) return session;

    var profile = result.data;
    var refreshedSession = {
      user_id: profile.user_id,
      name: profile.full_name || session.name,
      email: profile.email || session.email,
      role: apiRole(profile.role),
      token: session.token,
      phone: profile.phone || ""
    };
    writeJson(KEYS.session, refreshedSession);

    var users = readJson(KEYS.users, []);
    if (Array.isArray(users)) {
      var account = users.find(function (item) { return item.email === refreshedSession.email; });
      if (account) {
        account.name = refreshedSession.name;
        account.nickname = "";
        account.role = refreshedSession.role;
      } else {
        users.push({
          name: refreshedSession.name,
          email: refreshedSession.email,
          role: refreshedSession.role
        });
      }
      writeJson(KEYS.users, users);
    }

    return refreshedSession;
  } catch (error) {
    console.error("Could not refresh the current PawHome user.", error);
    return session;
  }
}


export function getFavorites() {
  var favorites = readJson(KEYS.favorites, []);
  return Array.isArray(favorites) ? favorites : [];
}


export function saveFavorites(favorites) {
  writeJson(KEYS.favorites, favorites);
}


export function isFavorite(id) {
  return getFavorites().indexOf(id) !== -1;
}


export function escapeHtml(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, function (character) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
  });
}


export function fallbackPetImage(pet, width, fit) {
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
  return "https://images.unsplash.com/" + fallback + "?auto=format&fit=" + (fit || "crop") + "&w=" + (width || 760) + "&q=82";
}


export function petImage(pet, width, fit) {
  var image = String(pet.image || "");
  if (!image) return fallbackPetImage(pet, width, fit);
  if (/^data:image\//i.test(image)) return image;
  if (/^https?:\/\//i.test(image)) return image;
  return "https://images.unsplash.com/" + image + "?auto=format&fit=" + (fit || "crop") + "&w=" + (width || 760) + "&q=82";
}


export function bindPetImageFallbacks(root) {
  root.querySelectorAll("img[data-fallback-image]").forEach(function (image) {
    image.addEventListener("error", function () {
      var fallback = image.dataset.fallbackImage;
      if (!fallback || image.src === fallback) return;
      image.dataset.fallbackImage = "";
      image.src = fallback;
    });
  });
}


export function productImage(product) {
  var image = String(product.image || "");
  if (/^data:image\//i.test(image)) return image;
  return /^https?:\/\//i.test(image) ? image : "https://images.unsplash.com/" + image + "?auto=format&fit=crop&w=720&q=82";
}


export function cardMarkup(pet) {
  var saved = isFavorite(pet.id);
  var adopted = pet.status === "Adopted";
  var user = getCurrentUser();
  var isAdmin = user && (user.role === "Admin/Owner" || user.role === "shelter_admin");
  var favoriteButton = isAdmin
    ? ""
    : '<button class="card-favorite' + (saved ? " is-saved" : "") + '" type="button" data-favorite="' + escapeHtml(pet.id) + '" aria-label="' + (saved ? "Remove " + escapeHtml(pet.name) + " from favorites" : "Save " + escapeHtml(pet.name) + " to favorites") + '" aria-pressed="' + saved + '">' + (saved ? "♥" : "♡") + '</button>';
  var adminActions = isAdmin
    ? '<div class="card-admin-actions"><button type="button" class="button button-outline" data-admin-edit-pet="' + escapeHtml(pet.id) + '">Edit pet</button><button type="button" class="button button-danger" data-admin-delete-pet="' + escapeHtml(pet.id) + '">Delete pet</button></div>'
    : "";
  var cardFooter = isAdmin
    ? '<div class="card-footer"><a class="details-link" href="pet-detail.html?id=' + encodeURIComponent(pet.id) + '">Meet ' + escapeHtml(pet.name) + ' ↗</a></div>'
    : '<div class="card-footer"><a class="details-link" href="pet-detail.html?id=' + encodeURIComponent(pet.id) + '">Meet ' + escapeHtml(pet.name) + ' ↗</a><button type="button" class="save-link' + (saved ? " is-saved" : "") + '" data-favorite="' + escapeHtml(pet.id) + '" aria-pressed="' + saved + '"><span>' + (saved ? "♥" : "♡") + '</span> ' + (saved ? "Saved" : "Save favorite") + '</button></div>';
  return '<article class="pet-card"><a class="card-photo" href="pet-detail.html?id=' + encodeURIComponent(pet.id) + '" aria-label="Meet ' + escapeHtml(pet.name) + '"><img src="' + escapeHtml(petImage(pet)) + '" data-fallback-image="' + escapeHtml(fallbackPetImage(pet)) + '" alt="' + escapeHtml(pet.name) + ', a ' + escapeHtml(pet.breed) + '" loading="lazy"><span class="adopt-badge' + (adopted ? " adopted" : "") + '">' + (adopted ? "Adopted" : "Ready to meet you") + '</span></a>' + favoriteButton + '<div class="card-body"><div class="card-title-row"><h3>' + escapeHtml(pet.name) + '</h3><span class="card-age">' + escapeHtml(pet.age) + '</span></div><p class="card-meta">' + escapeHtml(pet.breed) + ' · ' + escapeHtml(pet.gender || "") + '</p><p class="card-personality">' + escapeHtml(pet.personality || pet.story || "") + '</p>' + cardFooter + adminActions + '</div></article>';
}

