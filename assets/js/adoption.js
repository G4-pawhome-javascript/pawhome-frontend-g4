
import {
  KEYS,
  readJson,
  writeJson,
  getPets,
  savePets,
  getCurrentUser,
  getFavorites,
  saveFavorites,
  isFavorite,
  escapeHtml,
  petImage,
  fallbackPetImage,
  bindPetImageFallbacks,
  cardMarkup
} from "./api.js";

import { bindFavoriteButtons } from "./favorites.js";
import { updateFavoriteCount } from "./ui.js";

export function currentAdoption(pet, user) {
  return user && pet.status === "Adopted" && pet.adoptedBy === user.email;
}

export function renderDetail() {
  var root = document.getElementById("detail-root");
  if (!root) return;

  var id = new URLSearchParams(window.location.search).get("id");

  var pet = getPets().find(function (item) {
    return String(item.id) === id;
  });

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

  root.innerHTML =
    '<a class="detail-back" href="index.html#pets">← Back to the pets</a>' +
    '<div class="detail-layout">' +
      '<div class="detail-photo">' +
        '<img src="' + escapeHtml(petImage(pet, 1100)) + '" data-fallback-image="' + escapeHtml(fallbackPetImage(pet, 1100)) + '" alt="' + escapeHtml(pet.name) + ', a ' + escapeHtml(pet.breed) + ' looking for a home">' +
      '</div>' +
      '<section class="detail-copy">' +
        '<p class="eyebrow">' + (isAvailable ? "READY TO FIND A HOME" : "HAPPILY ADOPTED") + '</p>' +
        '<h1>' + escapeHtml(pet.name) + '</h1>' +
        '<p class="detail-breed">' + escapeHtml(pet.breed) + ' · ' + escapeHtml(pet.species) + '</p>' +
        '<p class="detail-personality">“' + escapeHtml(pet.personality || "") + '.”</p>' +
        '<div class="detail-actions">' +
          adoptionAction +
          '<button class="button button-outline detail-favorite' + (saved ? " is-saved" : "") + '" id="detail-favorite" type="button" aria-pressed="' + saved + '">' +
            (saved ? "♥ Saved to favorites" : "♡ Save to favorites") +
          '</button>' +
        '</div>' +
        '<div class="detail-facts">' +
          '<div class="detail-fact"><span>Species</span><strong>' + escapeHtml(pet.species) + '</strong></div>' +
          '<div class="detail-fact"><span>Age</span><strong>' + escapeHtml(pet.age) + '</strong></div>' +
          '<div class="detail-fact"><span>Breed</span><strong>' + escapeHtml(pet.breed) + '</strong></div>' +
          '<div class="detail-fact"><span>Status</span><strong>' + escapeHtml(pet.status || "Available") + '</strong></div>' +
          '<div class="detail-fact"><span>Health</span><strong>' + escapeHtml(pet.health || "Ask us about their health") + '</strong></div>' +
          '<div class="detail-fact"><span>Location</span><strong>' + escapeHtml(pet.location || "PawHome partner") + '</strong></div>' +
        '</div>' +
        '<div class="detail-story"><h2>A little about ' + escapeHtml(pet.name) + '</h2><p>' + escapeHtml(pet.story || pet.description || "") + '</p></div>' +
        '<div class="detail-location">♡ &nbsp; Meet ' + escapeHtml(pet.name) + ' at <strong>' + escapeHtml(pet.location || "a PawHome partner") + '</strong></div>' +
        '<div id="adoption-panel" class="adoption-panel hidden"></div>' +
      '</section>' +
    '</div>';

  bindPetImageFallbacks(root);

  // Favorite button
  document.getElementById("detail-favorite").addEventListener("click", function () {
    var favorites = getFavorites();
    var index = favorites.indexOf(pet.id);

    if (index < 0) {
      favorites.push(pet.id);
    } else {
      favorites.splice(index, 1);
    }

    saveFavorites(favorites);
    updateFavoriteCount();
    renderDetail();
  });

  // Adoption button
  var adoptButton = document.getElementById("show-adoption-form");

  if (adoptButton) {
    adoptButton.addEventListener("click", function () {
      if (!user) {
        window.location.href = "login.html?next=" + encodeURIComponent("pet-detail.html?id=" + pet.id);
        return;
      }

      var panel = document.getElementById("adoption-panel");
      panel.classList.remove("hidden");

      panel.innerHTML =
        '<h2>Start your story with ' + escapeHtml(pet.name) + '</h2>' +
        '<p>Tell us a little about the home you can offer.</p>' +
        '<form id="adoption-form">' +
          '<label class="form-field">Your household<input name="household" maxlength="160" required placeholder="Who will be part of ' + escapeHtml(pet.name) + '’s family?"></label>' +
          '<label class="form-field">Anything else we should know?<textarea name="notes" rows="3" maxlength="600"></textarea></label>' +
          '<p id="adoption-message" class="form-message" role="alert"></p>' +
          '<button class="button button-dark" type="submit">Send adoption request</button>' +
        '</form>';

      // Submit adoption request to backend
      document.getElementById("adoption-form").addEventListener("submit", async function (event) {
        event.preventDefault();

        var form = document.getElementById("adoption-form");
        var message = document.getElementById("adoption-message");

        var household = form.elements.household.value.trim();
        var notes = form.elements.notes.value.trim();

        if (!household) {
          message.textContent = "Please tell us about your household.";
          return;
        }

        try {
          message.textContent = "Sending your adoption request...";

          var response = await fetch("http://localhost:3000/api/applications", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": "Bearer " + user.token
            },
            body: JSON.stringify({
              pet_id: pet.id,
              message: "Household: " + household + "\nAdditional notes: " + notes
            })
          });

          var result = await response.json();

          if (!response.ok) {
            message.textContent = result.message || "Could not submit your request.";
            return;
          }

          message.textContent = "Your adoption request was submitted successfully!";
          form.reset();

        } catch (error) {
          console.error("Adoption request error:", error);
          message.textContent = "Cannot connect to the server. Please try again.";
        }
      });
    });
  }

  // Return button (existing localStorage feature)
  var returnButton = document.getElementById("show-return-form");

  if (returnButton) {
    returnButton.addEventListener("click", function () {
      var panel = document.getElementById("adoption-panel");
      panel.classList.remove("hidden");

      panel.innerHTML =
        '<h2>Update ' + escapeHtml(pet.name) + '’s adoption record</h2>' +
        '<p>We understand that plans can change. Please share a reason so the rescue team has context.</p>' +
        '<form id="return-form">' +
          '<label class="form-field">Reason for return<textarea name="reason" rows="4" maxlength="800" required></textarea></label>' +
          '<p id="return-message" class="form-message" role="alert"></p>' +
          '<button class="button button-dark" type="submit">Submit return</button>' +
        '</form>';

      document.getElementById("return-form").addEventListener("submit", function (event) {
        event.preventDefault();

        var form = document.getElementById("return-form");
        var reason = form.elements.reason.value.trim();

        if (!reason) {
          document.getElementById("return-message").textContent = "Please share a return reason.";
          return;
        }

        var pets = getPets();

        var current = pets.find(function (item) {
          return String(item.id) === String(pet.id);
        });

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

        var record = history.slice().reverse().find(function (item) {
          return item.petId === pet.id &&
            item.userEmail === user.email &&
            !item.returnedAt;
        });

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
}

// Profile page
export function setupProfile() {
  var user = getCurrentUser();

  if (!user) {
    window.location.replace("login.html?next=profile.html");
    return;
  }

  document.getElementById("profile-title").textContent =
    "Hello, " + user.name.split(" ")[0] + ".";

  document.getElementById("profile-email").textContent = user.email;

  var adoptedGrid = document.getElementById("adopted-grid");
  var pets = getPets();

  var adopted = pets.filter(function (pet) {
    return pet.status === "Adopted" && pet.adoptedBy === user.email;
  });

  adoptedGrid.innerHTML = adopted.map(cardMarkup).join("");

  bindPetImageFallbacks(adoptedGrid);
  bindFavoriteButtons(adoptedGrid, setupProfile);

  document.getElementById("adopted-empty").classList.toggle("hidden", adopted.length > 0);

  var history = readJson(KEYS.adoptions, []);

  var entries = Array.isArray(history)
    ? history.filter(function (item) {
        return item.userEmail === user.email;
      })
    : [];

  var tbody = document.getElementById("adoption-history");

  tbody.innerHTML = entries.length
    ? entries.slice().reverse().map(function (item) {
        return '<tr>' +
          '<td><a href="pet-detail.html?id=' + encodeURIComponent(item.petId) + '">' + escapeHtml(item.petName) + '</a></td>' +
          '<td>' + escapeHtml(new Date(item.adoptedAt).toLocaleDateString()) + '</td>' +
          '<td><span class="pill ' + (item.returnedAt ? "" : "status-adopted") + '">' +
            (item.returnedAt ? "Returned · Available" : "Adopted") +
          '</span></td>' +
          '<td>' + escapeHtml(item.returnReason || "—") + '</td>' +
        '</tr>';
      }).join("")
    : '<tr><td colspan="4">Your adoption history will appear here.</td></tr>';
}
