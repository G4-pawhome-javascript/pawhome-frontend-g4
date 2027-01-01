import { getPets, savePets, saveProducts, getFavorites, saveFavorites, KEYS, readJson, writeJson, escapeHtml, petImage, fallbackPetImage, bindPetImageFallbacks, apiRequest, loadPetsFromBackend } from "./api.js";
import { guardAdmin } from "./auth.js";
import { showDialog, updateFavoriteCount } from "./ui.js";

export function setupPetForm() {
  if (!guardAdmin()) return;
  var form = document.getElementById("pet-form");
  if (!form) return;
  var id = new URLSearchParams(window.location.search).get("id");
  var pet = id ? getPets().find(function (item) { return String(item.id) === String(id); }) : null;
  var message = document.getElementById("admin-message");
  var imageInput = form.elements.imageFile;
  var imageName = document.getElementById("pet-image-name");
  var fields = ["id", "name", "species", "breed", "age", "status", "image", "story", "location"];

  imageInput.addEventListener("change", function () {
    imageName.textContent = imageInput.files.length ? imageInput.files[0].name : "";
  });

  if (pet) {
    document.getElementById("pet-form-page-title").textContent = "Edit " + pet.name + ".";
    document.getElementById("pet-submit").textContent = "Save changes";
    fields.forEach(function (field) {
      if (form.elements[field]) form.elements[field].value = pet[field] || "";
    });
    form.elements.status.value = pet.status === "Adopted" ? "Adopted" : pet.lastStatus === "Returned" ? "Returned" : "Available";
    form.elements.image.value = pet.image || "";
    imageName.textContent = pet.image ? "Current image saved · choose a replacement" : "";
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
      gender: "unknown",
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
  var form = document.getElementById("pet-form");
  var formPanel = document.getElementById("pet-form-panel");
  var openPetForm = document.getElementById("open-pet-form");
  var productForm = document.getElementById("admin-product-form");
  var list = document.getElementById("admin-pet-list");
  var cancel = document.getElementById("pet-cancel");
  var message = document.getElementById("admin-message");
  var imageInput = form.elements.imageFile;
  var imageName = document.getElementById("pet-image-name");
  var productImageInput = productForm.elements.productImage;
  var productImageName = document.getElementById("admin-product-image-name");
  var productMessage = document.getElementById("admin-product-message");
  var fields = ["id", "name", "species", "breed", "age", "status", "image", "story", "location"];

  function resetForm(hide) {
    form.querySelectorAll("[data-existing-location]").forEach(function (option) {
      option.remove();
    });
    form.reset();
    form.elements.id.value = "";
    imageName.textContent = "";
    document.getElementById("pet-form-title").textContent = "Add a new friend";
    document.getElementById("pet-submit").textContent = "Add pet";
    cancel.classList.add("hidden");
    message.textContent = "";
    if (hide !== false) formPanel.classList.add("hidden");
  }

  function openAddAnimalForm() {
    resetForm(false);
    formPanel.classList.remove("hidden");
    form.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(function () {
      if (form.elements.name) form.elements.name.focus();
    }, 250);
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
        window.location.href = "pet-form.html?id=" + encodeURIComponent(button.dataset.editPet);
      });
    });
    list.querySelectorAll("[data-delete-pet]").forEach(function (button) {
      button.addEventListener("click", async function () {
        var id = button.dataset.deletePet;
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
          savePets(getPets().filter(function (item) { return item.id !== id; }));
          saveFavorites(getFavorites().filter(function (favorite) { return favorite !== id; }));
          updateFavoriteCount();
          await loadPetsFromBackend();
          renderAdminList();
        } catch (error) {
          showDialog(error.message, { title: "Could not delete pet", confirmText: "OK", hideCancel: true });
        }
      });
    });
  }

  function renderRequests() {
    var root = document.getElementById("admin-request-list");
    var requests = readJson(KEYS.adminRequests, []);
    requests = Array.isArray(requests) ? requests.filter(function (request) {
      return request.type !== "Service reservation";
    }) : [];
    document.getElementById("admin-request-count").textContent = requests.length + (requests.length === 1 ? " request" : " requests");
    root.innerHTML = requests.length
      ? requests.map(function (request) {
        var date = new Date(request.createdAt);
        var dateLabel = isNaN(date.getTime()) ? "" : date.toLocaleString();
        var contactDetails = [];
        if (request.phone) {
          var phone = String(request.phone).trim();
          var phoneLink = phone.replace(/[^\d+]/g, "");
          contactDetails.push('<span><strong>Phone:</strong> <a href="tel:' + escapeHtml(phoneLink) + '">' + escapeHtml(phone) + '</a></span>');
        }
        if (request.location) contactDetails.push('<span><strong>Location:</strong> ' + escapeHtml(request.location) + '</span>');
        var contactMarkup = contactDetails.length ? '<div class="admin-request-contact">' + contactDetails.join("") + '</div>' : "";
        var imageMarkup = typeof request.image === "string" && /^data:image\/(jpeg|png|webp);base64,/i.test(request.image)
          ? '<img class="admin-request-image" src="' + escapeHtml(request.image) + '" alt="Photo attached to this request" loading="lazy">'
          : "";
        return '<article class="admin-request-card"><div class="admin-request-heading"><span class="pill">' + escapeHtml(request.type || "General request") + '</span><div class="admin-record-actions"><time>' + escapeHtml(dateLabel) + '</time><button class="button button-danger button-small" type="button" data-delete-request>Delete</button></div></div><h3>' + escapeHtml(request.name) + '</h3><a href="mailto:' + encodeURIComponent(request.email || "") + '">' + escapeHtml(request.email) + '</a>' + contactMarkup + '<p>' + escapeHtml(request.message) + '</p>' + imageMarkup + '</article>';
      }).join("")
      : '<p class="admin-requests-empty">No requests yet. Customer messages will appear here.</p>';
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
    document.getElementById("admin-care-count").textContent = bookings.length + (bookings.length === 1 ? " request" : " requests");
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
        return '<article class="admin-care-card"><div class="admin-request-heading"><span class="pill">' + escapeHtml(booking.service || "Service reservation") + '</span><div class="admin-record-actions"><time>' + escapeHtml(submittedLabel) + '</time><button class="button button-danger button-small" type="button" data-delete-care-booking>Delete</button></div></div><h3>' + escapeHtml(booking.name) + '</h3><a href="mailto:' + encodeURIComponent(booking.email || "") + '">' + escapeHtml(booking.email) + '</a><div class="admin-care-meta"><div><span>Preferred appointment</span><strong>' + escapeHtml(appointmentLabel) + '</strong></div><div><span>Pet type</span><strong>' + escapeHtml(booking.petType || "Not specified") + '</strong></div></div><p class="admin-care-notes"><strong>Notes:</strong> ' + escapeHtml(notes || "None") + '</p><div class="booking-admin-actions"><span class="booking-status ' + (status === "Approved" ? "booking-status-approved" : "") + '">' + status + '</span>' + approvalAction + '</div></article>';
      }).join("")
      : '<p class="admin-requests-empty">No pet care service requests yet.</p>';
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
    document.getElementById("admin-adoption-count").textContent = history.length + (history.length === 1 ? " record" : " records");
    root.innerHTML = history.length
      ? history.map(function (record) {
        var returned = Boolean(record.returnedAt);
        var adoptedDate = new Date(record.adoptedAt);
        var returnedDate = record.returnedAt ? new Date(record.returnedAt) : null;
        var adoptedLabel = isNaN(adoptedDate.getTime()) ? "" : adoptedDate.toLocaleString();
        var returnedLabel = returnedDate && !isNaN(returnedDate.getTime()) ? returnedDate.toLocaleString() : "";
        return '<article class="admin-adoption-card"><div class="admin-request-heading"><span class="pill ' + (returned ? "status-returned" : "status-adopted") + '">' + (returned ? "Returned" : "Adopted") + '</span><div class="admin-record-actions"><time>' + escapeHtml(adoptedLabel) + '</time><button class="button button-danger button-small" type="button" data-delete-adoption>Delete</button></div></div><h3>' + escapeHtml(record.petName || "Pet listing") + '</h3><p class="admin-adoption-person">Adopter: <strong>' + escapeHtml(record.userName || record.userEmail) + '</strong></p><a href="mailto:' + encodeURIComponent(record.userEmail || "") + '">' + escapeHtml(record.userEmail) + '</a><div class="admin-adoption-details"><p><strong>Household:</strong> ' + escapeHtml(record.household || "Not provided") + '</p><p><strong>Adoption notes:</strong> ' + escapeHtml(record.notes || "None") + '</p>' + (returned ? '<p class="admin-return-details"><strong>Return recorded:</strong> ' + escapeHtml(returnedLabel) + '<br><strong>Return reason:</strong> ' + escapeHtml(record.returnReason || "Not provided") + '</p>' : "") + '</div></article>';
      }).join("")
      : '<p class="admin-requests-empty">Adoption and return records will appear here.</p>';
    root.querySelectorAll("[data-delete-adoption]").forEach(function (button, index) {
      button.addEventListener("click", function () {
        deleteHistoryRecord(KEYS.adoptions, history[index], "Delete activity record?", "Delete this adoption or return from the activity history?", renderAdoptions);
      });
    });
  }

  function renderOrders() {
    var root = document.getElementById("admin-order-list");
    var orders = readJson(KEYS.orders, []);
    orders = Array.isArray(orders) ? orders : [];
    document.getElementById("admin-order-count").textContent = orders.length + (orders.length === 1 ? " order" : " orders");
    root.innerHTML = orders.length
      ? orders.slice().reverse().map(function (order) {
        var createdAt = new Date(order.createdAt);
        var dateLabel = isNaN(createdAt.getTime()) ? "" : createdAt.toLocaleString();
        var items = Array.isArray(order.items) ? order.items : [];
        var itemMarkup = items.map(function (item) {
          var quantity = Number(item.quantity) || 0;
          var price = Number(item.price) || 0;
          return '<li class="admin-order-item"><span>' + escapeHtml(item.name) + '</span><strong>' + quantity + ' × $' + price.toFixed(2) + '</strong></li>';
        }).join("");
        var total = Number(order.total) || 0;
        var customer = order.email || "Guest checkout";
        var customerMarkup = order.email
          ? '<a href="mailto:' + encodeURIComponent(order.email) + '">' + escapeHtml(order.email) + '</a>'
          : '<p class="admin-adoption-person">Guest checkout</p>';
        return '<article class="admin-order-card"><div class="admin-request-heading"><span class="pill">Order ' + escapeHtml(order.id) + '</span><time>' + escapeHtml(dateLabel) + '</time></div><h3>' + escapeHtml(customer) + '</h3>' + customerMarkup + '<ul class="admin-order-items">' + (itemMarkup || '<li>No item details available.</li>') + '</ul><p class="admin-order-total">Total: $' + total.toFixed(2) + '</p></article>';
      }).join("")
      : '<p class="admin-requests-empty">No shop orders yet. Completed checkouts will appear here.</p>';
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
      return;
    }
    render();
  }

  cancel.addEventListener("click", resetForm);
  if (openPetForm) openPetForm.addEventListener("click", openAddAnimalForm);
  imageInput.addEventListener("change", function () {
    imageName.textContent = imageInput.files.length ? imageInput.files[0].name : "";
  });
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
        message.textContent = "The selected image could not be read. Please choose another image.";
        return;
      }
    }
    if (!data.name || !data.breed || !data.age || !data.image || !data.story || !data.location) {
      message.textContent = "Please complete every pet profile field.";
      return;
    }

    var species = { Dogs: "Dog", Cats: "Cat", Birds: "Bird", Rabbits: "Rabbit", Others: "Other" }[data.species] || "Other";
    var ageMatch = data.age.match(/-?\d+/);
    var age = ageMatch ? Number(ageMatch[0]) : null;
    var status = data.status === "Adopted" ? "adopted" : data.status === "Returned" ? "available" : "available";
    var petPayload = {
      name: data.name,
      species: species,
      breed: data.breed,
      age: age,
      gender: "unknown",
      size: "medium",
      description: data.story,
      health_info: "Please ask the rescue team",
      vaccination_status: null,
      image_url: data.image,
      status: status
    };

    try {
      if (data.id) {
        await apiRequest("/api/pets/" + encodeURIComponent(data.id), {
          method: "PUT",
          body: JSON.stringify(petPayload)
        });
      } else {
        await apiRequest("/api/pets", {
          method: "POST",
          body: JSON.stringify(petPayload)
        });
      }
      await loadPetsFromBackend();
    } catch (error) {
      message.textContent = error.message || "The pet profile could not be saved.";
      return;
    }
    resetForm(false);
    renderAdminList();
    message.textContent = "Pet profile saved.";
  });
  renderAdminList();
  renderOrders();
  renderCareBookings();
  renderRequests();
  renderAdoptions();
  window.addEventListener("storage", function (event) {
    if (event.key === KEYS.adminRequests) {
      renderRequests();
      renderCareBookings();
    }
    if (event.key === KEYS.adoptions) renderAdoptions();
    if (event.key === KEYS.orders) renderOrders();
  });
  if (window.location.hash === "#pet-form") openAddAnimalForm();
  window.addEventListener("hashchange", function () {
    if (window.location.hash === "#pet-form") openAddAnimalForm();
    if (window.location.hash.indexOf("#edit-pet-") === 0) {
      var id = decodeURIComponent(window.location.hash.replace("#edit-pet-", ""));
      var editButton = Array.prototype.find.call(list.querySelectorAll("[data-edit-pet]"), function (button) {
        return String(button.dataset.editPet) === String(id);
      });
      if (editButton) editButton.click();
    }
  });
  if (window.location.hash.indexOf("#edit-pet-") === 0) {
    var initialId = decodeURIComponent(window.location.hash.replace("#edit-pet-", ""));
    var initialEditButton = Array.prototype.find.call(list.querySelectorAll("[data-edit-pet]"), function (button) {
      return String(button.dataset.editPet) === String(initialId);
    });
    if (initialEditButton) initialEditButton.click();
  }
}

