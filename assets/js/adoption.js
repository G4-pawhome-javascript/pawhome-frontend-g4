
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
  apiRequest,
  cardMarkup
} from "./api.js";

import { bindFavoriteButtons } from "./favorites.js";
import { showDialog, updateFavoriteCount } from "./ui.js";

function readProfileImage(file) {
  return new Promise(function (resolve, reject) {
    var reader = new FileReader();
    reader.addEventListener("load", function () {
      if (typeof reader.result !== "string") {
        reject(new Error("The selected image could not be read."));
        return;
      }
      resolve(reader.result);
    });
    reader.addEventListener("error", function () {
      reject(reader.error || new Error("The selected image could not be read."));
    });
    reader.readAsDataURL(file);
  });
}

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
    '<a class="detail-back" href="adopt.html">← Back to the pets</a>' +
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
    '<dialog id="adoption-panel" class="adoption-panel hidden" aria-labelledby="adoption-panel-title"></dialog>' +
    '</section>' +
    '</div>';
  bindPetImageFallbacks(root);
  var adoptionPanel = document.getElementById("adoption-panel");
  adoptionPanel.addEventListener("click", function (event) {
    if (event.target.closest && event.target.closest("[data-close-adoption]")) adoptionPanel.close();
  });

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
        '<div class="adoption-panel-heading"><div><h2 id="adoption-panel-title">Start your story with ' + escapeHtml(pet.name) + '</h2>' +
        '<p>Tell us a little about the home you can offer.</p></div><button class="adoption-panel-close" type="button" data-close-adoption aria-label="Close adoption request">×</button></div>' +
        '<form id="adoption-form">' +
        '<label class="form-field">Your phone number<input name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="32" required placeholder="+855 12 345 678"></label>' +
        '<label class="form-field">Your household<input name="household" maxlength="160" required placeholder="Who will be part of ' + escapeHtml(pet.name) + '’s family?"></label>' +
        '<label class="form-field">Anything else we should know?<textarea name="notes" rows="3" maxlength="600"></textarea></label>' +
        '<p id="adoption-message" class="form-message" role="status"></p>' +
        '<button class="button button-dark" type="submit">Send adoption request</button>' +
        '</form>';
      panel.showModal();

      document.getElementById("adoption-form").addEventListener("submit", async function (event) {
        event.preventDefault();

        var form = document.getElementById("adoption-form");
        var message = document.getElementById("adoption-message");
        message.classList.remove("form-message-success");

        var phone = form.elements.phone.value.trim();
        var household = form.elements.household.value.trim();
        var notes = form.elements.notes.value.trim();

        if (!phone) {
          message.textContent = "Please enter your phone number.";
          return;
        }
        if (!household) {
          message.textContent = "Please tell us about your household.";
          return;
        }

        var pets = getPets();
        var current = pets.find(function (item) {
          return String(item.id) === String(pet.id);
        });

        if (!current || current.status === "Adopted") {
          message.textContent = "This pet is no longer available to adopt.";
          return;
        }

        var confirmed = await showDialog("Save your adoption request for " + current.name + " on this browser?", {
          title: "Confirm adoption request",
          confirmText: "OK",
          cancelText: "Cancel"
        });
        if (!confirmed) return;

        var history = readJson(KEYS.adoptions, []);
        if (!Array.isArray(history)) history = [];
        history.push({
          id: "application-" + Date.now().toString(36),
          type: "Adoption application",
          petId: current.id,
          petName: current.name,
          userName: user.name || "",
          userEmail: user.email || "",
          phone: phone,
          household: household,
          notes: notes,
          createdAt: new Date().toISOString(),
          status: "Pending review"
        });
        try {
          writeJson(KEYS.adoptions, history);
        } catch (error) {
          console.error("Could not save adoption activity to the Pet dashboard.", error);
          message.textContent = "Your request could not be saved to this browser. Please try again.";
          return;
        }

        message.classList.add("form-message-success");
        message.textContent = "Your request was saved on this browser and added to the Pet dashboard. It was not sent to a server.";
        form.reset();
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
        '<div class="adoption-panel-heading"><div><h2 id="adoption-panel-title">Update ' + escapeHtml(pet.name) + '’s adoption record</h2>' +
        '<p>We understand that plans can change. Please share a reason so the rescue team has context.</p></div><button class="adoption-panel-close" type="button" data-close-adoption aria-label="Close return form">×</button></div>' +
        '<form id="return-form">' +
        '<label class="form-field">Reason for return<textarea name="reason" rows="4" maxlength="800" required></textarea></label>' +
        '<p id="return-message" class="form-message" role="alert"></p>' +
        '<button class="button button-dark" type="submit">Submit return</button>' +
        '</form>';
      panel.showModal();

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
          return String(item.petId) === String(pet.id) &&
            item.userEmail === user.email &&
            item.type !== "Adoption application" &&
            !item.returnedAt;
        });

        var returnedAt = new Date().toISOString();

        if (record) {
          record.returnedAt = returnedAt;
          record.returnReason = reason;
        } else {
          history.push({
            id: "return-" + Date.now() + "-" + String(current.id),
            type: "Adoption return",
            petId: current.id,
            petName: current.name,
            userName: user.name || "",
            userEmail: user.email || "",
            createdAt: returnedAt,
            returnedAt: returnedAt,
            returnReason: reason,
            status: "Returned"
          });
        }

        writeJson(KEYS.adoptions, history);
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
    function profileDisplayName() {
      return user.name.split(" ")[0];
    }
    document.getElementById("profile-title").textContent = "Hello, " + profileDisplayName() + ".";
    document.getElementById("profile-email").textContent = user.email;
    var profileAvatar = document.getElementById("profile-avatar");
    var imageInput = document.getElementById("profile-details-form").elements.avatar;
    var imagePreview = document.getElementById("profile-image-preview");
    var imageName = document.getElementById("profile-image-name");
    var imageChangeButton = document.getElementById("profile-image-change");
    var selectedAvatar = user.avatar || "";
    var imageReadVersion = 0;
    var imagePending = false;
    function displayAvatarSource(avatar) {
      return avatar || (user.role === "Admin/Owner" ? "assets/images/admin-avatar.png" : "");
    }
    function renderProfileAvatar(avatar) {
      profileAvatar.textContent = "";
      var source = displayAvatarSource(avatar);
      if (source) {
        var image = document.createElement("img");
        image.src = source;
        image.alt = "";
        profileAvatar.appendChild(image);
        return;
      }
      profileAvatar.textContent = profileDisplayName().charAt(0).toUpperCase();
    }
    function renderImagePreview(avatar) {
      imagePreview.textContent = "";
      var source = displayAvatarSource(avatar);
      if (source) {
        var image = document.createElement("img");
        image.src = source;
        image.alt = "";
        imagePreview.appendChild(image);
        return;
      }
      imagePreview.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4m0 0L8 8m4-4 4 4"/><path d="M5 14v5h14v-5"/></svg>';
    }
    renderProfileAvatar(selectedAvatar);
    var profileEditDialog = document.getElementById("profile-edit-dialog");
    var profileForm = document.getElementById("profile-details-form");
    var profileMessage = document.getElementById("profile-edit-message");
    function resetProfileForm() {
      imageReadVersion += 1;
      imagePending = false;
      profileForm.elements.name.value = user.name;
      profileForm.elements.nickname.value = user.nickname || "";
      imageInput.value = "";
      selectedAvatar = user.avatar || "";
      imageName.textContent = selectedAvatar ? "Current photo" : "Optional";
      imageChangeButton.textContent = selectedAvatar ? "Change" : "Choose photo";
      profileMessage.textContent = "";
      renderImagePreview(selectedAvatar);
      renderProfileAvatar(selectedAvatar);
    }
    resetProfileForm();
    document.getElementById("profile-edit-trigger").addEventListener("click", function () {
      profileEditDialog.showModal();
    });
    document.getElementById("profile-edit-close").addEventListener("click", function () {
      profileEditDialog.close();
    });
    document.getElementById("profile-edit-cancel").addEventListener("click", function () {
      profileEditDialog.close();
    });
    imageChangeButton.addEventListener("click", function () {
      imageInput.click();
    });
    profileEditDialog.addEventListener("click", function (event) {
      if (event.target === profileEditDialog) profileEditDialog.close();
    });
    profileEditDialog.addEventListener("close", resetProfileForm);
    imageInput.addEventListener("change", async function () {
      var file = imageInput.files[0];
      var readVersion = ++imageReadVersion;
      imagePending = false;
      if (!file) return;
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
        imageInput.value = "";
        profileMessage.textContent = "Choose a JPG, PNG, or WEBP image.";
        return;
      }
      if (file.size > 1024 * 1024) {
        imageInput.value = "";
        profileMessage.textContent = "Choose an image smaller than 1 MB.";
        return;
      }
      imagePending = true;
      try {
        var image = await readProfileImage(file);
        if (readVersion !== imageReadVersion || imageInput.files[0] !== file) return;
        imagePending = false;
        selectedAvatar = image;
        imageName.textContent = file.name;
        imageChangeButton.textContent = "Change";
        profileMessage.textContent = "";
        renderImagePreview(selectedAvatar);
        renderProfileAvatar(selectedAvatar);
      } catch (error) {
        if (readVersion !== imageReadVersion) return;
        imagePending = false;
        console.error("Could not read the selected profile image.", error);
        imageInput.value = "";
        profileMessage.textContent = "The selected image could not be read. Please choose another.";
      }
    });
    profileForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      profileMessage.textContent = "";
      var name = profileForm.elements.name.value.trim();
      var nickname = profileForm.elements.nickname.value.trim();
      if (!name) {
        profileMessage.textContent = "Enter your name.";
        return;
      }
      if (imagePending) {
        profileMessage.textContent = "Please wait for your profile photo to finish loading.";
        return;
      }

      if (user.token && user.user_id) {
        try {
          await apiRequest("/api/users/" + encodeURIComponent(user.user_id), {
            method: "PUT",
            body: JSON.stringify({ full_name: name, phone: user.phone || null })
          });
        } catch (error) {
          profileMessage.textContent = error.message || "Your profile could not be updated.";
          return;
        }
      }

      var users = readJson(KEYS.users, []);
      if (!Array.isArray(users)) {
        profileMessage.textContent = "Account information could not be loaded. Please refresh and try again.";
        return;
      }
      var account = users.find(function (item) { return item.email === user.email; });
      if (!account) {
        profileMessage.textContent = "Your account could not be found. Please log out and sign in again.";
        return;
      }

      var oldName = account.name;
      account.name = name;
      account.nickname = nickname;
      account.avatar = selectedAvatar;
      var changes = [];
      function addReferenceUpdate(key, updateRecord) {
        var records = readJson(key, null);
        if (!Array.isArray(records)) return;
        var changed = false;
        records.forEach(function (record) {
          if (updateRecord(record)) changed = true;
        });
        if (changed) changes.push({ key: key, value: records });
      }
      if (oldName !== name) {
        addReferenceUpdate(KEYS.pets, function (pet) {
          if (pet.adoptedBy !== user.email) return false;
          if (pet.adoptedByName) pet.adoptedByName = name;
          return true;
        });
        addReferenceUpdate(KEYS.adoptions, function (record) {
          if (record.userEmail !== user.email) return false;
          record.userName = name;
          return true;
        });
        addReferenceUpdate(KEYS.adminRequests, function (request) {
          if (request.email !== user.email) return false;
          request.name = name;
          return true;
        });
      }
      changes.push({ key: KEYS.users, value: users });
      changes.push({
        key: KEYS.session,
        value: {
          user_id: user.user_id,
          name: name,
          email: user.email,
          role: account.role || "User",
          token: user.token,
          phone: user.phone || ""
        }
      });

      var previousValues = {};
      var writtenKeys = [];
      try {
        changes.forEach(function (change) {
          previousValues[change.key] = localStorage.getItem(change.key);
          writeJson(change.key, change.value);
          writtenKeys.push(change.key);
        });
      } catch (error) {
        writtenKeys.reverse().forEach(function (key) {
          try {
            if (previousValues[key] === null) localStorage.removeItem(key);
            else localStorage.setItem(key, previousValues[key]);
          } catch (rollbackError) {
            console.error("Could not restore account data after a failed update.", rollbackError);
          }
        });
        profileMessage.textContent = "Your profile could not be saved. Check browser storage and try again.";
        return;
      }
      user.name = name;
      user.nickname = nickname;
      user.avatar = selectedAvatar;
      document.getElementById("profile-title").textContent = "Hello, " + profileDisplayName() + ".";
      profileEditDialog.close();
      await showDialog("Your profile details have been updated.", {
        title: "Profile updated",
        confirmText: "OK",
        hideCancel: true
      });
      window.location.reload();
    });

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
