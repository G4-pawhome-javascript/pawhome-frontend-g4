import { getPets, loadPetsFromBackend, getCurrentUser, getFavorites, cardMarkup, bindPetImageFallbacks, savePets, saveFavorites, apiRequest } from "./api.js";
import { bindFavoriteButtons } from "./favorites.js";
import { showDialog, updateFavoriteCount } from "./ui.js";

var activeCategory = "All";

function removePetLocally(id) {
  savePets(getPets().filter(function (item) { return String(item.id) !== String(id); }));
  saveFavorites(getFavorites().filter(function (favorite) { return String(favorite) !== String(id); }));
  updateFavoriteCount();
  renderFeed();
}

export function renderFeed() {
  var grid = document.getElementById("pet-grid");
  if (!grid) return;
  var pets = getPets();
  var filtered = pets.filter(function (pet) {
    var matchesCategory = activeCategory === "All" || (activeCategory === "Others" ? pet.species === "Others" : pet.species === activeCategory);
    return matchesCategory;
  });
  grid.innerHTML = filtered.map(cardMarkup).join("");
  bindPetImageFallbacks(grid);
  bindFavoriteButtons(grid, renderFeed);
  bindAdminPetActions(grid);
  var count = document.getElementById("result-count");
  if (count) count.textContent = "Showing " + filtered.length + " of " + pets.length + " friends";
  var empty = document.getElementById("empty-state");
  if (empty) empty.classList.toggle("hidden", filtered.length > 0);
}

function bindAdminPetActions(grid) {
  var user = getCurrentUser();
  var isAdmin = user && (user.role === "Admin/Owner" || user.role === "shelter_admin");
  if (!isAdmin) return;

  grid.querySelectorAll("[data-admin-edit-pet]").forEach(function (button) {
    button.addEventListener("click", function () {
      window.location.href = "pet-form.html?id=" + encodeURIComponent(button.dataset.adminEditPet);
    });
  });

  grid.querySelectorAll("[data-admin-delete-pet]").forEach(function (button) {
    button.addEventListener("click", async function () {
      var id = button.dataset.adminDeletePet;
      var pet = getPets().find(function (item) { return String(item.id) === String(id); });
      if (!pet) return;
      var confirmed = await showDialog("Delete " + pet.name + " from the pet listings?", {
        title: "Delete pet?",
        confirmText: "Delete",
        cancelText: "Cancel"
      });
      if (!confirmed) return;
      try {
        await apiRequest("/api/pets/" + encodeURIComponent(id), { method: "DELETE" });
      } catch (error) {
        if (error instanceof TypeError) {
          try {
            removePetLocally(id);
          } catch (saveError) {
            showDialog(saveError.message || "The pet could not be deleted.", {
              title: "Could not delete pet",
              confirmText: "OK",
              hideCancel: true
            });
            return;
          }
          showDialog("The pet was removed in this browser because the server is unavailable. It may still appear on other devices.", {
            title: "Pet removed locally",
            confirmText: "OK",
            hideCancel: true
          });
          return;
        }
        showDialog(error.message || "The pet could not be deleted.", {
          title: "Could not delete pet",
          confirmText: "OK",
          hideCancel: true
        });
        return;
      }
      try {
        removePetLocally(id);
        await loadPetsFromBackend();
        renderFeed();
      } catch (error) {
        showDialog(error.message || "The pet could not be deleted.", {
          title: "Could not delete pet",
          confirmText: "OK",
          hideCancel: true
        });
      }
    });
  });
}


export async function setupHome() {
  var favoriteCount = document.getElementById("favorite-count");
  if (favoriteCount) favoriteCount.textContent = getFavorites().length;

  var addAnimalButton = document.getElementById("pet-section-add-animal");
  var user = getCurrentUser();

  if (addAnimalButton) {
    var isAdmin = user && (user.role === "Admin/Owner" || user.role === "shelter_admin");
    addAnimalButton.classList.toggle("hidden", !isAdmin);

    if (isAdmin) {
      addAnimalButton.addEventListener("click", function () {
        window.location.href = "pet-form.html";
      });
    }
  }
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

  if (reset) {
    reset.addEventListener("click", function () {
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
  }

    // Load pets from the backend first
  await loadPetsFromBackend();

  // Display pets after loading
  renderFeed();
}