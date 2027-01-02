import { DATA } from "./data.js";
import { KEYS, readJson, writeJson, escapeHtml, getCurrentUser } from "./api.js";

export function setupCare() {
  var currentUser = getCurrentUser();
  var bookingForm = document.getElementById("booking-form");
  var bookingDialog = document.getElementById("booking-dialog");
  if (!bookingForm || !bookingDialog) return;
  var bookingCloseButton = document.getElementById("booking-dialog-close");
  var bookingCancelButton = document.getElementById("booking-form-cancel");
  var bookingSubmitButton = bookingForm.querySelector('[type="submit"]');
  var bookingMessage = document.getElementById("booking-message");
  var bookingSubmitted = false;
  var guides = document.getElementById("guide-grid");
  guides.innerHTML = DATA.articles.map(function (article) {
    return '<article class="guide-card"><img src="' + escapeHtml("https://images.unsplash.com/" + article.image + "?auto=format&fit=crop&w=700&q=82") + '" alt="" loading="lazy"><div><span class="product-category">' + escapeHtml(article.type) + ' · ' + escapeHtml(article.read) + '</span><h3>' + escapeHtml(article.title) + '</h3><p>' + escapeHtml(article.text) + '</p></div></article>';
  }).join("");
  document.getElementById("clinic-grid").innerHTML = DATA.clinics.map(function (clinic) {
    return '<article class="clinic-card panel"><span class="clinic-icon">✚</span><h3>' + escapeHtml(clinic.name) + '</h3><p>' + escapeHtml(clinic.address) + '</p><p>' + escapeHtml(clinic.hours) + '</p><a href="tel:' + escapeHtml(clinic.phone.replace(/[^\d+]/g, "")) + '">' + escapeHtml(clinic.phone) + '</a></article>';
  }).join("");
  var serviceGrid = document.getElementById("service-grid");
  serviceGrid.innerHTML = DATA.services.map(function (service) {
    return '<article class="service-card" role="button" tabindex="0" aria-label="Book ' + escapeHtml(service.name) + '" data-book-service="' + escapeHtml(service.name) + '"><span class="service-card-icon">' + escapeHtml(service.icon) + '</span><h3>' + escapeHtml(service.name) + '</h3><p>' + escapeHtml(service.text) + '</p><span class="button button-outline button-small service-book-link">Book this service <span aria-hidden="true">→</span></span></article>';
  }).join("");

  var today = new Date();
  var localToday = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
  bookingForm.elements.appointmentDate.min = localToday;
  if (currentUser) {
    if (bookingForm.elements.name && currentUser.name) bookingForm.elements.name.value = currentUser.name;
    if (bookingForm.elements.email && currentUser.email) bookingForm.elements.email.value = currentUser.email;
    if (bookingForm.elements.phone && currentUser.phone) bookingForm.elements.phone.value = currentUser.phone;
  }
  function openBookingDialog() {
    bookingMessage.textContent = "";
    bookingMessage.classList.remove("form-message-success");
    bookingSubmitted = false;
    bookingSubmitButton.disabled = false;
    bookingSubmitButton.innerHTML = 'Request reservation <span aria-hidden="true">→</span>';
    bookingDialog.showModal();
  }
  function revealBookingForm() {
    openBookingDialog();
  }
  function focusFirstMissingField() {
    var firstMissingField = ["name", "phone", "email", "appointmentDate", "appointmentTime"].find(function (field) {
      return !bookingForm.elements[field].value;
    });
    (bookingForm.elements[firstMissingField] || bookingForm.elements.service).focus({ preventScroll: true });
  }
  function startBooking(card) {
    bookingForm.elements.service.value = card.dataset.bookService;
    revealBookingForm();
    focusFirstMissingField();
  }
  bookingCloseButton.addEventListener("click", function () {
    bookingDialog.close();
  });
  bookingCancelButton.addEventListener("click", function () {
    bookingDialog.close();
  });
  function allowBookingEdits() {
    if (!bookingSubmitted) return;
    bookingSubmitted = false;
    bookingMessage.textContent = "";
    bookingMessage.classList.remove("form-message-success");
    bookingSubmitButton.disabled = false;
    bookingSubmitButton.innerHTML = 'Request reservation <span aria-hidden="true">→</span>';
  }
  bookingForm.addEventListener("input", allowBookingEdits);
  bookingForm.addEventListener("change", allowBookingEdits);
  bookingDialog.addEventListener("click", function (event) {
    if (event.target === bookingDialog) bookingDialog.close();
  });
  document.querySelectorAll("[data-open-booking]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      revealBookingForm();
      bookingForm.elements.service.focus({ preventScroll: true });
    });
  });
  serviceGrid.querySelectorAll("[data-book-service]").forEach(function (card) {
    card.addEventListener("click", function () {
      startBooking(card);
    });
    card.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        startBooking(card);
      }
    });
  });
  bookingForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    var booking = {
      id: "reservation-" + Date.now().toString(36),
      name: bookingForm.elements.name.value.trim(),
      email: bookingForm.elements.email.value.trim().toLowerCase(),
      phone: bookingForm.elements.phone.value.trim(),
      petType: bookingForm.elements.petType.value,
      type: "Service reservation",
      service: bookingForm.elements.service.value,
      appointmentDate: bookingForm.elements.appointmentDate.value,
      appointmentTime: bookingForm.elements.appointmentTime.value,
      notes: bookingForm.elements.message.value.trim(),
      message: [
        "Service: " + bookingForm.elements.service.value,
        "Phone: " + bookingForm.elements.phone.value.trim(),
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
    bookingMessage.textContent = "Your reservation request was sent successfully.";
    bookingMessage.classList.add("form-message-success");
    bookingSubmitted = true;
    bookingSubmitButton.disabled = true;
    bookingSubmitButton.textContent = "Request sent";
  });
}

