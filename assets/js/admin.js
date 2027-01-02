import { getPets, getProducts, savePets, saveProducts, KEYS, readJson, writeJson, escapeHtml, petImage, productImage, fallbackPetImage, bindPetImageFallbacks, apiRequest, loadPetsFromBackend } from "./api.js";
import { guardAdmin } from "./auth.js";
import { showDialog } from "./ui.js";

var LOCAL_PET_SAVE_NOTICE = "The pet was saved in this browser because the server is unavailable. It may not appear on other devices.";

function savePetLocally(data) {
  var pets = getPets();
  var pet = {
    id: "local-pet-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8),
    name: data.name,
    species: data.species,
    breed: data.breed,
    age: data.age,
    gender: data.gender || "Unknown",
    size: "Medium",
    image: data.image,
    status: data.status === "Adopted" ? "Adopted" : "Available",
    lastStatus: data.status === "Returned" ? "Returned" : "",
    personality: data.story,
    story: data.story,
    health: "Please ask the rescue team",
    location: data.location
  };
  pets.push(pet);
  savePets(pets);
}

export function setupPetForm() {
  if (!guardAdmin()) return;
  var form = document.getElementById("pet-form");
  if (!form) return;
  var id = new URLSearchParams(window.location.search).get("id");
  var pet = id ? getPets().find(function (item) { return String(item.id) === String(id); }) : null;
  var message = document.getElementById("admin-message");
  var imageInput = form.elements.imageFile;
  var imageName = document.getElementById("pet-image-name");
  var imagePreview = document.getElementById("pet-image-preview");
  var imageChangeButton = document.getElementById("pet-image-change");
  var previewUrl = "";
  var fields = ["id", "name", "species", "breed", "age", "gender", "status", "image", "story", "location"];

  function renderPetImagePreview(source) {
    imagePreview.innerHTML = "";
    if (source) {
      var image = document.createElement("img");
      image.src = source;
      image.alt = "Pet image preview";
      imagePreview.appendChild(image);
      return;
    }
    imagePreview.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-5-5L5 20"/></svg>';
  }

  imageChangeButton.addEventListener("click", function () {
    imageInput.click();
  });
  imageInput.addEventListener("change", function () {
    var file = imageInput.files[0];
    if (!file) return;
    if (file.type.indexOf("image/") !== 0) {
      imageInput.value = "";
      message.textContent = "Choose a valid image file.";
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(file);
    renderPetImagePreview(previewUrl);
    imageName.textContent = file.name;
    imageChangeButton.textContent = "Change";
    message.textContent = "";
  });
  window.addEventListener("pagehide", function () {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  });

  renderPetImagePreview(pet && pet.image ? petImage(pet, 320) : "");
  imageChangeButton.textContent = pet && pet.image ? "Change" : "Choose image";

  if (pet) {
    document.getElementById("pet-form-page-title").textContent = "Edit " + pet.name + ".";
    document.getElementById("pet-submit").textContent = "Save changes";
    fields.forEach(function (field) {
      if (form.elements[field]) form.elements[field].value = pet[field] || "";
    });
    var gender = String(pet.gender || "Unknown").toLowerCase();
    form.elements.gender.value = gender === "male" ? "Male" : gender === "female" ? "Female" : "Unknown";
    form.elements.status.value = pet.status === "Adopted" ? "Adopted" : pet.lastStatus === "Returned" ? "Returned" : "Available";
    form.elements.image.value = pet.image || "";
    imageName.textContent = pet.image ? "Current image saved" : "";
    if (pet.location) {
      var locationField = form.elements.location;
      var hasLocation = Array.prototype.some.call(locationField.options, function (option) {
        return option.value === pet.location;
      });
      if (!hasLocation) {
        var option = document.createElement("option");
        option.value = pet.location;
        option.textContent = pet.location;
        locationField.appendChild(option);
      }
      locationField.value = pet.location;
    }
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    var data = {};
    fields.forEach(function (field) { data[field] = String(form.elements[field].value || "").trim(); });
    var imageFile = form.elements.imageFile.files[0];
    if (imageFile) {
      if (imageFile.type.indexOf("image/") !== 0) {
        message.textContent = "Choose a valid image file.";
        return;
      }
      try {
        data.image = await readImageFile(imageFile);
      } catch (error) {
        message.textContent = "The selected image could not be read.";
        return;
      }
    }
    if (!data.name || !data.breed || !data.age || !data.image || !data.story || !data.location) {
      message.textContent = "Please complete every pet profile field.";
      return;
    }
    var species = { Dogs: "Dog", Cats: "Cat", Birds: "Bird", Rabbits: "Rabbit", Others: "Other" }[data.species] || "Other";
    var ageMatch = data.age.match(/-?\d+/);
    var payload = {
      name: data.name,
      species: species,
      breed: data.breed,
      age: ageMatch ? Number(ageMatch[0]) : null,
      gender: data.gender.toLowerCase(),
      size: "medium",
      description: data.story,
      health_info: "Please ask the rescue team",
      vaccination_status: null,
      image_url: data.image,
      status: data.status === "Adopted" ? "adopted" : "available"
    };
    try {
      if (id) {
        await apiRequest("/api/pets/" + encodeURIComponent(id), { method: "PUT", body: JSON.stringify(payload) });
      } else {
        await apiRequest("/api/pets", { method: "POST", body: JSON.stringify(payload) });
      }
      await loadPetsFromBackend();
      window.location.href = "admin.html";
    } catch (error) {
      if (!id && error instanceof TypeError) {
        try {
          savePetLocally(data);
        } catch (saveError) {
          message.textContent = saveError.message || "The pet profile could not be saved in this browser.";
          return;
        }
        window.location.href = "admin.html?petSaved=local";
        return;
      }
      message.textContent = error.message || "The pet profile could not be saved.";
    }
  });
}

function readImageFile(file) {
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

export function setupAdmin() {
  if (!guardAdmin()) return;
  var categoryDialog = document.getElementById("admin-category-dialog");
  var categoryDialogTitle = document.getElementById("admin-category-dialog-title");
  var categoryDialogClose = document.getElementById("admin-category-dialog-close");
  var categorySections = Array.prototype.slice.call(categoryDialog.querySelectorAll(".admin-category-section"));
  categoryDialogClose.addEventListener("click", function () {
    categoryDialog.close();
  });
  categoryDialog.addEventListener("click", function (event) {
    if (event.target === categoryDialog) categoryDialog.close();
  });
  categoryDialog.addEventListener("close", function () {
    categorySections.forEach(function (section) {
      section.classList.add("hidden");
    });
  });
  document.querySelectorAll("[data-open-category]").forEach(function (button) {
    button.addEventListener("click", function () {
      var section = document.getElementById(button.dataset.openCategory);
      if (!section) return;
      categorySections.forEach(function (item) {
        item.classList.add("hidden");
      });
      section.classList.remove("hidden");
      categoryDialogTitle.textContent = section.querySelector("h2").textContent;
      categoryDialog.showModal();
    });
  });

  var activityDialog = document.getElementById("admin-activity-dialog");
  var activityDialogTitle = document.getElementById("admin-activity-dialog-title");
  var activityDialogContent = document.getElementById("admin-activity-dialog-content");
  var activityDialogClose = document.getElementById("admin-activity-dialog-close");
  activityDialogClose.addEventListener("click", function () {
    activityDialog.close();
  });
  activityDialog.addEventListener("click", function (event) {
    if (event.target === activityDialog) activityDialog.close();
  });
  function bindActivityCards(root) {
    root.querySelectorAll("[data-open-activity]").forEach(function (button) {
      button.addEventListener("click", function () {
        var card = button.closest(".admin-activity-card");
        var content = card.querySelector("[data-activity-content]");
        activityDialogTitle.textContent = button.dataset.activityTitle;
        activityDialogContent.innerHTML = content.innerHTML;
        bindPetImageFallbacks(activityDialogContent);
        activityDialog.showModal();
      });
    });
  }
  function activityCardMarkup(cardClass, preview, content, actions, dialogTitle) {
    return '<article class="admin-activity-card ' + cardClass + '"><button class="admin-activity-trigger" type="button" data-open-activity data-activity-title="' + escapeHtml(dialogTitle) + '">' + preview + '<span class="admin-activity-hint">View details</span></button><template data-activity-content>' + content + '</template>' + (actions ? '<div class="admin-activity-actions">' + actions + '</div>' : '') + '</article>';
  }
  function infoLineMarkup(label, value) {
    return '<p><strong>' + escapeHtml(label) + ':</strong> ' + escapeHtml(value || "Not provided") + '</p>';
  }
  function updateActivityCount(sectionCountId, overviewCountId, count, singular, plural) {
    var label = count + " " + (count === 1 ? singular : plural);
    document.getElementById(sectionCountId).textContent = label;
    document.getElementById(overviewCountId).textContent = label;
  }
  var productForm = document.getElementById("admin-product-form");
  var productImageInput = productForm.elements.productImage;
  var productImageName = document.getElementById("admin-product-image-name");
  var productMessage = document.getElementById("admin-product-message");

  function renderRequests() {
    var root = document.getElementById("admin-request-list");
    var requests = readJson(KEYS.adminRequests, []);
    requests = Array.isArray(requests) ? requests.filter(function (request) {
      return request.type !== "Service reservation";
    }) : [];
    updateActivityCount("admin-request-count", "admin-overview-request-count", requests.length, "request", "requests");
    root.innerHTML = requests.length
      ? requests.map(function (request) {
        var date = new Date(request.createdAt);
        var dateLabel = isNaN(date.getTime()) ? "" : date.toLocaleString();
        var imageMarkup = typeof request.image === "string" && /^data:image\/(jpeg|png|webp);base64,/i.test(request.image)
          ? '<img class="admin-request-image" src="' + escapeHtml(request.image) + '" alt="Photo attached to this request" loading="lazy">'
          : "";
        var message = String(request.message || "");
        var preview = message.length > 120 ? message.slice(0, 117) + "..." : message;
        var phone = String(request.phone || "").trim();
        var phoneLink = phone.replace(/[^\d+]/g, "");
        var details = '<p><strong>Email:</strong> <a href="mailto:' + encodeURIComponent(request.email || "") + '">' + escapeHtml(request.email || "Not provided") + '</a></p>' +
          (phone ? '<p><strong>Phone:</strong> <a href="tel:' + escapeHtml(phoneLink) + '">' + escapeHtml(phone) + '</a></p>' : infoLineMarkup("Phone", "")) +
          infoLineMarkup("Location", request.location) +
          '<p class="admin-request-full-message"><strong>Message:</strong><br>' + escapeHtml(message || "No message provided.") + '</p>' +
          imageMarkup;
        var previewMarkup = '<span class="admin-activity-heading"><span class="pill">' + escapeHtml(request.type || "General request") + '</span><time>' + escapeHtml(dateLabel) + '</time></span><span class="admin-activity-title" role="heading" aria-level="3">' + escapeHtml(request.name || "Customer") + '</span><span class="admin-card-summary">' + escapeHtml(preview || "Customer request") + '</span>';
        var requestActions = '<button class="button button-danger button-small" type="button" data-delete-request>Delete request</button>';
        return activityCardMarkup("admin-request-card", previewMarkup, details, requestActions, (request.type || "Customer request") + " from " + (request.name || "Customer"));
      }).join("")
      : '<p class="admin-requests-empty">No requests yet. Customer messages will appear here.</p>';
    bindActivityCards(root);
    root.querySelectorAll("[data-delete-request]").forEach(function (button, index) {
      button.addEventListener("click", function () {
        deleteHistoryRecord(KEYS.adminRequests, requests[index], "Delete request?", "Delete this request from customer history?", renderRequests);
      });
    });
  }

  function renderCareBookings() {
    var root = document.getElementById("admin-care-list");
    var bookings = readJson(KEYS.adminRequests, []);
    bookings = Array.isArray(bookings) ? bookings.filter(function (request) {
      return request.type === "Service reservation";
    }) : [];
    updateActivityCount("admin-care-count", "admin-overview-care-count", bookings.length, "request", "requests");
    root.innerHTML = bookings.length
      ? bookings.map(function (booking) {
        var appointmentDate = booking.appointmentDate && booking.appointmentTime
          ? new Date(booking.appointmentDate + "T" + booking.appointmentTime)
          : null;
        var appointmentLabel = appointmentDate && !isNaN(appointmentDate.getTime())
          ? appointmentDate.toLocaleString()
          : "Not specified";
        var submittedDate = new Date(booking.createdAt);
        var submittedLabel = isNaN(submittedDate.getTime()) ? "" : submittedDate.toLocaleString();
        var notes = booking.notes || "";
        if (!notes && booking.message) {
          var notesMatch = booking.message.match(/(?:^|\n)Notes: ([\s\S]*)$/);
          notes = notesMatch ? notesMatch[1].trim() : "";
        }
        var status = booking.status === "Approved" ? "Approved" : "Pending";
        var approvalAction = status === "Approved"
          ? '<span class="booking-status booking-status-approved">Approved</span>'
          : '<button class="button button-dark button-small" type="button" data-approve-care-booking>Approve</button>';
        var bookingPhone = String(booking.phone || "").trim();
        var bookingDetails = infoLineMarkup("Service", booking.service || "Service reservation") +
          infoLineMarkup("Email", booking.email) +
          (bookingPhone
            ? '<p><strong>Phone:</strong> <a href="tel:' + escapeHtml(bookingPhone.replace(/[^\d+]/g, "")) + '">' + escapeHtml(bookingPhone) + '</a></p>'
            : infoLineMarkup("Phone", "")) +
          infoLineMarkup("Pet type", booking.petType) +
          infoLineMarkup("Preferred appointment", appointmentLabel) +
          infoLineMarkup("Notes", notes || "None");
        var bookingActions = approvalAction + '<button class="button button-danger button-small" type="button" data-delete-care-booking>Delete</button>';
        var previewMarkup = '<span class="admin-activity-heading"><span class="pill">' + escapeHtml(booking.service || "Service reservation") + '</span><time>' + escapeHtml(submittedLabel) + '</time></span><span class="admin-activity-title" role="heading" aria-level="3">' + escapeHtml(booking.name || "Customer") + '</span><span class="admin-card-summary">' + escapeHtml(appointmentLabel) + ' · ' + escapeHtml(booking.petType || "Pet type not provided") + '</span>';
        return activityCardMarkup("admin-care-card", previewMarkup, bookingDetails, bookingActions, (booking.service || "Service reservation") + " from " + (booking.name || "Customer"));
      }).join("")
      : '<p class="admin-requests-empty">No pet care service requests yet.</p>';
    bindActivityCards(root);
    root.querySelectorAll("[data-approve-care-booking]").forEach(function (button, index) {
      button.addEventListener("click", async function () {
        var confirmed = await showDialog("Approve this service reservation request?", {
          title: "Approve request?",
          confirmText: "Approve",
          cancelText: "Cancel"
        });
        if (!confirmed) return;
        var records = readJson(KEYS.adminRequests, []);
        records = Array.isArray(records) ? records.map(function (record) {
          return record.id === bookings[index].id
            ? Object.assign({}, record, { status: "Approved", approvedAt: new Date().toISOString() })
            : record;
        }) : [];
        writeJson(KEYS.adminRequests, records);
        renderCareBookings();
      });
    });
    root.querySelectorAll("[data-delete-care-booking]").forEach(function (button, index) {
      button.addEventListener("click", function () {
        deleteHistoryRecord(KEYS.adminRequests, bookings[index], "Delete booking request?", "Delete this pet care booking request?", function () {
          renderCareBookings();
          renderRequests();
        });
      });
    });
  }

  function renderAdoptions() {
    var root = document.getElementById("admin-adoption-list");
    var history = readJson(KEYS.adoptions, []);
    history = Array.isArray(history) ? history.slice().reverse() : [];
    updateActivityCount("admin-adoption-count", "admin-overview-adoption-count", history.length, "record", "records");
    root.innerHTML = history.length
      ? history.map(function (record) {
        var returned = Boolean(record.returnedAt);
        var application = record.type === "Adoption application";
        var activityLabel = returned ? "Returned" : application ? "Application" : "Adopted";
        var activityStatusClass = returned ? "status-returned" : application ? "status-pending" : "status-adopted";
        var adoptedDate = new Date(record.createdAt || record.adoptedAt);
        var returnedDate = record.returnedAt ? new Date(record.returnedAt) : null;
        var adoptedLabel = isNaN(adoptedDate.getTime()) ? "" : adoptedDate.toLocaleString();
        var returnedLabel = returnedDate && !isNaN(returnedDate.getTime()) ? returnedDate.toLocaleString() : "";
        var pet = getPets().find(function (item) {
          return String(item.id) === String(record.petId);
        });
        var phone = String(record.phone || "").trim();
        var phoneMarkup = phone
          ? '<p><strong>Phone:</strong> <a href="tel:' + phone.replace(/[^\d+*#,.;]/g, "") + '">' + escapeHtml(phone) + '</a></p>'
          : infoLineMarkup("Phone", "Not provided");
        var petPhotoMarkup = pet
          ? '<figure class="admin-adoption-photo"><img src="' + escapeHtml(petImage(pet, 900, "clip")) + '" data-fallback-image="' + escapeHtml(fallbackPetImage(pet, 900, "clip")) + '" alt="Photo of ' + escapeHtml(pet.name) + '"></figure>'
          : "";
        var adoptionDetails = petPhotoMarkup +
          '<p><strong>Email:</strong> <a href="mailto:' + encodeURIComponent(record.userEmail || "") + '">' + escapeHtml(record.userEmail || "Not provided") + '</a></p>' +
          phoneMarkup +
          infoLineMarkup("Household", record.household) +
          infoLineMarkup("Adoption notes", record.notes || "None") +
          (application ? infoLineMarkup("Application status", record.status || "Pending review") : "") +
          (returned ? '<p class="admin-return-details"><strong>Return recorded:</strong> ' + escapeHtml(returnedLabel) + '<br><strong>Return reason:</strong> ' + escapeHtml(record.returnReason || "Not provided") + '</p>' : '');
        var previewMarkup = '<span class="admin-activity-heading"><span class="pill ' + activityStatusClass + '">' + activityLabel + '</span><time>' + escapeHtml(adoptedLabel) + '</time></span><span class="admin-activity-title" role="heading" aria-level="3">' + escapeHtml(record.petName || "Pet listing") + '</span><span class="admin-adoption-person">' + (application ? "Applicant: " : "Adopter: ") + '<strong>' + escapeHtml(record.userName || record.userEmail || "User") + '</strong></span>';
        var adoptionActions = '<button class="button button-danger button-small" type="button" data-delete-adoption>Delete record</button>';
        return activityCardMarkup("admin-adoption-card", previewMarkup, adoptionDetails, adoptionActions, activityLabel + ": " + (record.petName || "Pet listing"));
      }).join("")
      : '<p class="admin-requests-empty">Adoption and return records will appear here.</p>';
    bindActivityCards(root);
    root.querySelectorAll("[data-delete-adoption]").forEach(function (button, index) {
      button.addEventListener("click", function () {
        deleteHistoryRecord(KEYS.adoptions, history[index], "Delete activity record?", "Delete this adoption or return from the activity history?", renderAdoptions);
      });
    });
  }

  function renderOrders() {
    var root = document.getElementById("admin-order-list");
    var orders = readJson(KEYS.orders, []);
    var products = getProducts();
    orders = Array.isArray(orders) ? orders : [];
    var displayedOrders = orders.slice().reverse();
    updateActivityCount("admin-order-count", "admin-overview-order-count", orders.length, "order", "orders");
    root.innerHTML = orders.length
      ? displayedOrders.map(function (order) {
        var createdAt = new Date(order.createdAt);
        var dateLabel = isNaN(createdAt.getTime()) ? "" : createdAt.toLocaleString();
        var items = Array.isArray(order.items) ? order.items : [];
        var itemMarkup = items.map(function (item) {
          var quantity = Number(item.quantity) || 0;
          var price = Number(item.price) || 0;
          var product = products.find(function (entry) { return String(entry.id) === String(item.id); });
          var image = item.image || product && product.image;
          var imageMarkup = image
            ? '<img src="' + escapeHtml(productImage({ image: image })) + '" alt="">'
            : "";
          return '<li class="admin-order-item"><span class="admin-order-item-product">' + imageMarkup + '<span>' + escapeHtml(item.name) + '</span></span><strong>' + quantity + ' × $' + price.toFixed(2) + '</strong></li>';
        }).join("");
        var total = Number(order.total) || 0;
        var customer = order.email || "Guest checkout";
        var orderDetails = (order.email
          ? '<p><strong>Email:</strong> <a href="mailto:' + encodeURIComponent(order.email) + '">' + escapeHtml(order.email) + '</a></p>'
          : infoLineMarkup("Customer", "Guest checkout")) +
          '<ul class="admin-order-items">' + (itemMarkup || '<li>No item details available.</li>') + '</ul>' +
          '<p class="admin-order-total">Total: $' + total.toFixed(2) + '</p>';
        var previewMarkup = '<span class="admin-activity-heading"><span class="pill">Order ' + escapeHtml(order.id) + '</span><time>' + escapeHtml(dateLabel) + '</time></span><span class="admin-activity-title" role="heading" aria-level="3">' + escapeHtml(customer) + '</span><span class="admin-card-summary">' + items.length + (items.length === 1 ? " item" : " items") + ' · Total $' + total.toFixed(2) + '</span>';
        var orderActions = '<button class="button button-danger button-small" type="button" data-delete-order>Delete order</button>';
        return activityCardMarkup("admin-order-card", previewMarkup, orderDetails, orderActions, "Order " + order.id);
      }).join("")
      : '<p class="admin-requests-empty">No shop orders yet. Completed checkouts will appear here.</p>';
    bindActivityCards(root);
    root.querySelectorAll("[data-delete-order]").forEach(function (button, index) {
      button.addEventListener("click", function () {
        deleteHistoryRecord(KEYS.orders, displayedOrders[index], "Delete order?", "Delete this customer order from order history?", renderOrders);
      });
    });
  }

  async function deleteHistoryRecord(key, recordToDelete, title, confirmationMessage, render) {
    var confirmed = await showDialog(confirmationMessage, {
      title: title,
      confirmText: "Delete",
      cancelText: "Cancel"
    });
    if (!confirmed) return;

    var records = readJson(key, []);
    records = Array.isArray(records) ? records : [];
    var recordIndex = records.findIndex(function (record) {
      return JSON.stringify(record) === JSON.stringify(recordToDelete);
    });
    if (recordIndex === -1) {
      render();
      return;
    }
    records.splice(recordIndex, 1);
    try {
      writeJson(key, records);
    } catch (error) {
      showDialog(error.message || "Could not delete this record. Please try again.", {
        title: "Could not delete record",
        confirmText: "OK",
        hideCancel: true
      });
      return;
    }
    render();
  }

  productImageInput.addEventListener("change", function () {
    productImageName.textContent = productImageInput.files.length ? productImageInput.files[0].name : "";
  });
  productForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    var name = productForm.elements.productName.value.trim();
    var category = productForm.elements.category.value;
    var price = Number(productForm.elements.price.value);
    var description = productForm.elements.description.value.trim();
    var imageFile = productImageInput.files[0];
    if (!name || !category || !description || !Number.isFinite(price) || price <= 0 || !imageFile) {
      productMessage.textContent = "Complete every field and choose a product image.";
      return;
    }
    if (imageFile.type.indexOf("image/") !== 0) {
      productMessage.textContent = "Choose a valid product image.";
      return;
    }
    var image;
    try {
      image = await readImageFile(imageFile);
    } catch (error) {
      productMessage.textContent = "The selected image could not be read. Please choose another image.";
      return;
    }
    var products = readJson(KEYS.products, []);
    products = Array.isArray(products) ? products : [];
    products.push({
      id: "product-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8),
      name: name,
      category: category,
      price: price,
      description: description,
      image: image
    });
    try {
      saveProducts(products);
    } catch (error) {
      productMessage.textContent = "The product could not be saved. Check your browser storage and try again.";
      return;
    }
    productForm.reset();
    productImageName.textContent = "";
    productMessage.textContent = "Product added to the shop.";
  });
  renderOrders();
  renderCareBookings();
  renderRequests();
  renderAdoptions();
  var savedLocally = new URLSearchParams(window.location.search).get("petSaved") === "local";
  if (savedLocally) {
    showDialog(LOCAL_PET_SAVE_NOTICE, {
      title: "Pet saved locally",
      confirmText: "OK",
      hideCancel: true
    });
    window.history.replaceState(null, "", window.location.pathname);
  }
  window.addEventListener("storage", function (event) {
    if (event.key === KEYS.adminRequests) {
      renderRequests();
      renderCareBookings();
    }
    if (event.key === KEYS.adoptions) renderAdoptions();
    if (event.key === KEYS.orders) renderOrders();
  });
}

