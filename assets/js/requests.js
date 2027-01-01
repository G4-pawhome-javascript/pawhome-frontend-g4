import { getCurrentUser, KEYS, readJson, writeJson, escapeHtml } from "./api.js";
import { showDialog } from "./ui.js";

function readRequestImage(file) {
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

export function setupRequests() {
  var currentUser = getCurrentUser();
  var isAdmin = currentUser && (currentUser.role === "Admin/Owner" || currentUser.role === "shelter_admin");
  var userFormPanel = document.getElementById("request-user-form");
  var adminInbox = document.getElementById("request-admin-inbox");

  if (isAdmin) {
    if (userFormPanel) userFormPanel.classList.add("hidden");
    if (adminInbox) adminInbox.classList.remove("hidden");
    document.getElementById("request-page-eyebrow").textContent = "REQUEST INBOX";
    document.getElementById("request-page-title").textContent = "Customer requests.";
    document.getElementById("request-page-subtitle").textContent = "Review requests submitted by PawHome users.";

    function renderAdminRequests() {
      var root = document.getElementById("request-admin-list");
      var count = document.getElementById("request-admin-count");
      var requests = readJson(KEYS.adminRequests, []);
      requests = Array.isArray(requests)
        ? requests.filter(function (request) { return request.type !== "Service reservation"; })
        : [];
      if (count) count.textContent = requests.length + (requests.length === 1 ? " request" : " requests");
      if (!root) return;
      root.innerHTML = requests.length
        ? requests.map(function (request) {
          var date = new Date(request.createdAt);
          var dateLabel = isNaN(date.getTime()) ? "" : date.toLocaleString();
          var phone = String(request.phone || "").trim();
          var phoneLink = phone.replace(/[^\d+]/g, "");
          var contactDetails = [];
          if (phone) contactDetails.push('<span><strong>Phone:</strong> <a href="tel:' + escapeHtml(phoneLink) + '">' + escapeHtml(phone) + '</a></span>');
          if (request.location) contactDetails.push('<span><strong>Location:</strong> ' + escapeHtml(request.location) + '</span>');
          var imageMarkup = typeof request.image === "string" && /^data:image\/(jpeg|png|webp);base64,/i.test(request.image)
            ? '<img class="admin-request-image" src="' + escapeHtml(request.image) + '" alt="Photo attached to this request" loading="lazy">'
            : "";
          return '<article class="admin-request-card"><div class="admin-request-heading"><span class="pill">' + escapeHtml(request.type || "General request") + '</span><time>' + escapeHtml(dateLabel) + '</time></div><h3>' + escapeHtml(request.name || "Customer") + '</h3><a href="mailto:' + encodeURIComponent(request.email || "") + '">' + escapeHtml(request.email || "") + '</a>' + (contactDetails.length ? '<div class="admin-request-contact">' + contactDetails.join("") + '</div>' : "") + '<p>' + escapeHtml(request.message || "") + '</p>' + imageMarkup + '<div class="form-actions"><button class="button button-danger button-small" type="button" data-delete-request="' + escapeHtml(request.id || "") + '">Delete request</button></div></article>';
        }).join("")
        : '<p class="admin-requests-empty">No customer requests yet. Submitted requests will appear here.</p>';
      root.querySelectorAll("[data-delete-request]").forEach(function (button) {
        button.addEventListener("click", async function () {
          var requestId = button.dataset.deleteRequest;
          var confirmed = await showDialog("Delete this customer request?", {
            title: "Delete request?",
            confirmText: "Delete",
            cancelText: "Cancel"
          });
          if (!confirmed) return;
          var stored = readJson(KEYS.adminRequests, []);
          stored = Array.isArray(stored) ? stored.filter(function (request) {
            return String(request.id || "") !== String(requestId);
          }) : [];
          writeJson(KEYS.adminRequests, stored);
          renderAdminRequests();
        });
      });
    }

    renderAdminRequests();
    window.addEventListener("storage", function (event) {
      if (event.key === KEYS.adminRequests) renderAdminRequests();
    });
    return;
  }

  var form = document.getElementById("admin-request-form");
  if (!form) return;
  var message = document.getElementById("request-message");
  var imageInput = document.getElementById("request-image-input");
  var imageButton = document.getElementById("request-image-button");
  var imageName = document.getElementById("request-image-name");
  var imagePreview = document.getElementById("request-image-preview");
  var previewUrl = "";
  if (currentUser) {
    form.elements.name.value = currentUser.name || "";
    form.elements.email.value = currentUser.email || "";
  }

  function clearImagePreview() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = "";
    imagePreview.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-5-5L5 20"/></svg>';
    imageButton.setAttribute("aria-label", "Choose request picture (JPG, PNG or WEBP, up to 1 MB)");
    imageButton.title = "Choose picture";
    imageName.textContent = "";
  }

  imageButton.addEventListener("click", function () {
    imageInput.click();
  });

  imageInput.addEventListener("change", function () {
    var file = imageInput.files[0];
    clearImagePreview();
    message.textContent = "";
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      imageInput.value = "";
      message.textContent = "Choose a JPG, PNG, or WEBP image.";
      return;
    }
    if (file.size > 1024 * 1024) {
      imageInput.value = "";
      message.textContent = "Choose an image smaller than 1 MB.";
      return;
    }
    previewUrl = URL.createObjectURL(file);
    var preview = document.createElement("img");
    preview.src = previewUrl;
    preview.alt = "";
    imagePreview.textContent = "";
    imagePreview.appendChild(preview);
    imageButton.setAttribute("aria-label", "Change selected request picture");
    imageButton.title = "Change picture";
    imageName.textContent = file.name;
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    message.textContent = "";
    var name = form.elements.name.value.trim();
    var email = form.elements.email.value.trim().toLowerCase();
    var text = form.elements.message.value.trim();
    if (!name || !email || !text) {
      message.textContent = "Please complete your name, email, and message.";
      return;
    }
    var image = "";
    var imageFile = imageInput.files[0];
    if (imageFile) {
      if (!/^image\/(jpeg|png|webp)$/.test(imageFile.type) || imageFile.size > 1024 * 1024) {
        message.textContent = "Choose a JPG, PNG, or WEBP image smaller than 1 MB.";
        return;
      }
      try {
        image = await readRequestImage(imageFile);
      } catch (error) {
        console.error("Could not read the request image.", error);
        message.textContent = "The selected image could not be read. Please choose another.";
        return;
      }
    }
    var request = {
      id: "request-" + Date.now().toString(36),
      name: name,
      email: email,
      phone: form.elements.phone.value.trim(),
      location: form.elements.location.value.trim(),
      type: form.elements.type.value,
      message: text,
      createdAt: new Date().toISOString()
    };
    if (image) request.image = image;
    var requests = readJson(KEYS.adminRequests, []);
    if (!Array.isArray(requests)) requests = [];
    requests.unshift(request);
    try {
      writeJson(KEYS.adminRequests, requests);
    } catch (error) {
      message.textContent = "Your request could not be saved. Please try again.";
      message.classList.remove("form-message-success");
      return;
    }
    form.elements.message.value = "";
    form.elements.phone.value = "";
    form.elements.location.value = "";
    form.elements.type.selectedIndex = 0;
    imageInput.value = "";
    clearImagePreview();
    message.textContent = "Request sent successfully. The PawHome admin will review it.";
    message.classList.add("form-message-success");
    message.scrollIntoView({ behavior: "smooth", block: "nearest" });
    await showDialog("Your request was sent successfully. The PawHome admin will review it.", {
      title: "Request submitted",
      confirmText: "OK",
      hideCancel: true
    });
  });
}
