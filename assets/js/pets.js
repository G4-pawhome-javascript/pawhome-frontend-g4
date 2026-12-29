import { getPets, loadPetsFromBackend, cardMarkup, bindPetImageFallbacks } from "./api.js";
import { bindFavoriteButtons } from "./favorites.js";

var activeCategory = "All";

export function searchTerm() {
  var input = document.getElementById("global-search");
  return (input ? input.value : "").trim().toLowerCase();
}


export function renderFeed() {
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
  bindFavoriteButtons(grid, renderFeed);
  var count = document.getElementById("result-count");
  if (count) count.textContent = "Showing " + filtered.length + " of " + pets.length + " friends";
  var empty = document.getElementById("empty-state");
  if (empty) empty.classList.toggle("hidden", filtered.length > 0);
}


export async function setupHome() {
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

  await loadPetsFromBackend();
  renderFeed();
}

