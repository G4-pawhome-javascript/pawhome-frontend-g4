import { getCurrentUser, KEYS, readJson, writeJson } from "./api.js";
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
  var form = document.getElementById("admin-request-form");
  if (!form) return;
  var message = document.getElementById("request-message");
  var imageInput = document.getElementById("request-image-input");
  var imageButton = document.getElementById("request-image-button");
  var imageName = document.getElementById("request-image-name");
  var imagePreview = document.getElementById("request-image-preview");
  var previewUrl = "";
  var currentUser = getCurrentUser();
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
      return;
    }
    message.textContent = "";
    var acknowledged = await showDialog("Your request has been sent to the PawHome admin for review.", {
      title: "Request submitted",
      confirmText: "OK",
      cancelText: "Cancel"
    });
    if (acknowledged) {
      form.elements.message.value = "";
      imageInput.value = "";
      clearImagePreview();
    }
  });
}
