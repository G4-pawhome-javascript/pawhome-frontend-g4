import { getFavorites, saveFavorites, getPets, cardMarkup, bindPetImageFallbacks } from "./api.js";
import { showDialog, updateFavoriteCount } from "./ui.js";

export function bindFavoriteButtons(root, onChange) {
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
      updateFavoriteCount();
      if (onChange) onChange();
    });
  });
}


export function setupFavorites() {
  var grid = document.getElementById("favorites-grid");
  if (!grid) return;
  var favorites = getFavorites();
  var savedPets = getPets().filter(function (pet) { return favorites.indexOf(pet.id) !== -1; });
  grid.innerHTML = savedPets.map(cardMarkup).join("");
  bindPetImageFallbacks(grid);
  bindFavoriteButtons(grid, setupFavorites);
  var empty = document.getElementById("favorites-empty");
  var clear = document.getElementById("clear-favorites");
  if (empty) empty.classList.toggle("hidden", savedPets.length > 0);
  if (clear) {
    clear.classList.toggle("hidden", savedPets.length === 0);
    clear.onclick = async function () {
      var confirmed = await showDialog("Remove all pets from your favorites?", {
        title: "Clear favorites?",
        confirmText: "Remove all",
        cancelText: "Cancel"
      });
      if (confirmed) {
        saveFavorites([]);
        updateFavoriteCount();
        setupFavorites();
      }
    };
  }
}

