import { getPets, savePets, getFavorites, saveFavorites, escapeHtml, petImage, fallbackPetImage, bindPetImageFallbacks } from "./api.js";
import { guardAdmin } from "./auth.js";
import { updateFavoriteCount } from "./ui.js";

export function setupAdmin() {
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
        updateFavoriteCount();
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

