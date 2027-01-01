import { DATA } from "./data.js";
import { KEYS, readJson, writeJson, escapeHtml, getCurrentUser } from "./api.js";
import { showDialog } from "./ui.js";

export function setupCare() {
  var currentUser = getCurrentUser();
  var isAdmin = currentUser && (currentUser.role === "Admin/Owner" || currentUser.role === "shelter_admin");
  var bookingForm = document.getElementById("booking-form");
  var bookingMessage = document.getElementById("booking-message");
  var adminInbox = document.getElementById("booking-admin-inbox");
  var userStatus = document.getElementById("booking-user-status");
  var contactSection = document.getElementById("service-booking");

  function getBookings() {
    var requests = readJson(KEYS.adminRequests, []);
    return Array.isArray(requests)
      ? requests.filter(function (request) { return request.type === "Service reservation"; })
      : [];
  }

  function appointmentLabel(booking) {
    var date = booking.appointmentDate && booking.appointmentTime
      ? new Date(booking.appointmentDate + "T" + booking.appointmentTime)
      : null;
    return date && !isNaN(date.getTime()) ? date.toLocaleString() : "Not specified";
  }

  function renderAdminInbox() {
    if (!adminInbox) return;
    var bookings = getBookings();
    adminInbox.innerHTML = '<div class="panel-heading"><div><p class="eyebrow">SERVICE REQUESTS</p><h2>Reservation inbox</h2></div><span class="pill">' + bookings.length + (bookings.length === 1 ? " request" : " requests") + '</span></div>' +
      (bookings.length
        ? '<div class="booking-admin-list">' + bookings.map(function (booking) {
          var status = booking.status === "Approved" ? "Approved" : "Pending";
          var actions = status === "Approved"
            ? '<span class="booking-status booking-status-approved">Approved</span>'
            : '<button class="button button-dark button-small" type="button" data-approve-booking="' + escapeHtml(booking.id || "") + '">Approve request</button>';
          return '<article class="booking-admin-card"><div class="booking-card-heading"><span class="pill">' + escapeHtml(booking.service || "Service") + '</span><span class="booking-status ' + (status === "Approved" ? "booking-status-approved" : "") + '">' + status + '</span></div><h3>' + escapeHtml(booking.name || "Customer") + '</h3><a href="mailto:' + encodeURIComponent(booking.email || "") + '">' + escapeHtml(booking.email || "") + '</a><p><strong>Pet:</strong> ' + escapeHtml(booking.petType || "Not specified") + '</p><p><strong>Preferred appointment:</strong> ' + escapeHtml(appointmentLabel(booking)) + '</p><p><strong>Notes:</strong> ' + escapeHtml(booking.notes || "None") + '</p><div class="booking-admin-actions">' + actions + '<button class="button button-danger button-small" type="button" data-delete-booking="' + escapeHtml(booking.id || "") + '">Delete</button></div></article>';
        }).join("") + '</div>'
        : '<p class="admin-requests-empty">No service reservation requests yet.</p>');
    adminInbox.querySelectorAll("[data-approve-booking]").forEach(function (button) {
      button.addEventListener("click", async function () {
        var confirmed = await showDialog("Approve this service reservation request?", {
          title: "Approve request?",
          confirmText: "Approve",
          cancelText: "Cancel"
        });
        if (!confirmed) return;
        var all = readJson(KEYS.adminRequests, []);
        all = Array.isArray(all) ? all.map(function (request) {
          return request.id === button.dataset.approveBooking
            ? Object.assign({}, request, { status: "Approved", approvedAt: new Date().toISOString() })
            : request;
        }) : [];
        writeJson(KEYS.adminRequests, all);
        renderAdminInbox();
      });
    });
    adminInbox.querySelectorAll("[data-delete-booking]").forEach(function (button) {
      button.addEventListener("click", async function () {
        var confirmed = await showDialog("Delete this service reservation request?", {
          title: "Delete request?",
          confirmText: "Delete",
          cancelText: "Cancel"
        });
        if (!confirmed) return;
        var all = readJson(KEYS.adminRequests, []);
        all = Array.isArray(all) ? all.filter(function (request) {
          return request.id !== button.dataset.deleteBooking;
        }) : [];
        writeJson(KEYS.adminRequests, all);
        renderAdminInbox();
      });
    });
  }

  function renderUserStatus() {
    if (!userStatus || !currentUser) return;
    var bookings = getBookings().filter(function (booking) {
      return String(booking.email || "").toLowerCase() === String(currentUser.email || "").toLowerCase();
    });
    if (!bookings.length) {
      userStatus.classList.add("hidden");
      return;
    }
    userStatus.classList.remove("hidden");
    userStatus.innerHTML = '<div class="panel-heading"><div><p class="eyebrow">YOUR RESERVATIONS</p><h2>Request status</h2></div></div><div class="booking-status-list">' +
      bookings.map(function (booking) {
        var approved = booking.status === "Approved";
        return '<article class="booking-status-card ' + (approved ? "is-approved" : "") + '"><span class="booking-status ' + (approved ? "booking-status-approved" : "") + '">' + (approved ? "Approved" : "Pending review") + '</span><h3>' + escapeHtml(booking.service || "Service reservation") + '</h3><p><strong>Preferred appointment:</strong> ' + escapeHtml(appointmentLabel(booking)) + '</p><p>' + (approved ? "Your reservation request has been approved by PawHome." : "Your request was sent successfully and is waiting for admin review.") + '</p></article>';
      }).join("") + '</div>';
  }

  if (isAdmin) {
    if (bookingForm) bookingForm.classList.add("hidden");
    if (adminInbox) adminInbox.classList.remove("hidden");
    if (contactSection) contactSection.classList.add("admin-booking-view");
    document.getElementById("booking-section-eyebrow").textContent = "ADMIN RESERVATIONS";
    document.getElementById("booking-section-title").textContent = "Manage service requests";
    document.getElementById("booking-section-description").textContent = "Review user requests and approve reservations.";
    renderAdminInbox();
  } else {
    if (bookingForm) bookingForm.classList.remove("hidden");
    if (adminInbox) adminInbox.classList.add("hidden");
    renderUserStatus();
  }
  window.addEventListener("storage", function (event) {
    if (event.key === KEYS.adminRequests) {
      if (isAdmin) renderAdminInbox();
      else renderUserStatus();
    }
  });
  var guides = document.getElementById("guide-grid");
  guides.innerHTML = DATA.articles.map(function (article) {
    return '<article class="guide-card"><img src="' + escapeHtml("https://images.unsplash.com/" + article.image + "?auto=format&fit=crop&w=700&q=82") + '" alt="" loading="lazy"><div><span class="product-category">' + escapeHtml(article.type) + ' · ' + escapeHtml(article.read) + '</span><h3>' + escapeHtml(article.title) + '</h3><p>' + escapeHtml(article.text) + '</p></div></article>';
  }).join("");
  document.getElementById("clinic-grid").innerHTML = DATA.clinics.map(function (clinic) {
    return '<article class="clinic-card panel"><span class="clinic-icon">✚</span><h3>' + escapeHtml(clinic.name) + '</h3><p>' + escapeHtml(clinic.address) + '</p><p>' + escapeHtml(clinic.hours) + '</p><a href="tel:' + escapeHtml(clinic.phone.replace(/[^\d+]/g, "")) + '">' + escapeHtml(clinic.phone) + '</a></article>';
  }).join("");
  document.getElementById("service-grid").innerHTML = DATA.services.map(function (service) {
    return '<article class="service-card"><span>' + escapeHtml(service.icon) + '</span><h3>' + escapeHtml(service.name) + '</h3><p>' + escapeHtml(service.text) + '</p><button class="button button-outline button-small" type="button" data-book-service="' + escapeHtml(service.name) + '">Book this service <span aria-hidden="true">→</span></button></article>';
  }).join("");

  var today = new Date();
  var localToday = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
  bookingForm.elements.appointmentDate.min = localToday;
  if (currentUser) {
    if (bookingForm.elements.name && currentUser.name) bookingForm.elements.name.value = currentUser.name;
    if (bookingForm.elements.email && currentUser.email) bookingForm.elements.email.value = currentUser.email;
  }
  document.querySelectorAll("[data-book-service]").forEach(function (button) {
    button.addEventListener("click", function () {
      bookingForm.elements.service.value = button.dataset.bookService;
      bookingForm.scrollIntoView({ behavior: "smooth", block: "start" });
      bookingForm.elements.service.focus({ preventScroll: true });
    });
  });
  bookingForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    var booking = {
      id: "reservation-" + Date.now().toString(36),
      name: bookingForm.elements.name.value.trim(),
      email: bookingForm.elements.email.value.trim().toLowerCase(),
      petType: bookingForm.elements.petType.value,
      type: "Service reservation",
      service: bookingForm.elements.service.value,
      appointmentDate: bookingForm.elements.appointmentDate.value,
      appointmentTime: bookingForm.elements.appointmentTime.value,
      notes: bookingForm.elements.message.value.trim(),
      message: [
        "Service: " + bookingForm.elements.service.value,
        "Pet type: " + bookingForm.elements.petType.value,
        "Requested day: " + bookingForm.elements.appointmentDate.value,
        "Requested time: " + bookingForm.elements.appointmentTime.value,
        bookingForm.elements.message.value.trim() ? "Notes: " + bookingForm.elements.message.value.trim() : ""
      ].filter(Boolean).join("\n"),
      createdAt: new Date().toISOString(),
      status: "Pending"
    };
    var requests = readJson(KEYS.adminRequests, []);
    if (!Array.isArray(requests)) requests = [];
    requests.unshift(booking);
    writeJson(KEYS.adminRequests, requests);
    bookingForm.reset();
    bookingForm.elements.appointmentDate.min = localToday;
    if (currentUser) {
      if (bookingForm.elements.name && currentUser.name) bookingForm.elements.name.value = currentUser.name;
      if (bookingForm.elements.email && currentUser.email) bookingForm.elements.email.value = currentUser.email;
    }
    bookingMessage.textContent = "Request sent successfully. Your reservation is waiting for admin approval.";
    bookingMessage.classList.add("form-message-success");
    renderUserStatus();
    await showDialog("Your service reservation request was sent successfully. We will show you when it is approved.", {
      title: "Request submitted",
      confirmText: "OK",
      hideCancel: true
    });
  });
}

