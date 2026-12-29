import { DATA } from "./data.js";
import { KEYS, readJson, writeJson, escapeHtml } from "./api.js";

export function setupCare() {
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

  var bookingForm = document.getElementById("booking-form");
  var bookingMessage = document.getElementById("booking-message");
  var today = new Date();
  var localToday = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
  bookingForm.elements.appointmentDate.min = localToday;
  document.querySelectorAll("[data-book-service]").forEach(function (button) {
    button.addEventListener("click", function () {
      bookingForm.elements.service.value = button.dataset.bookService;
      bookingForm.scrollIntoView({ behavior: "smooth", block: "start" });
      bookingForm.elements.service.focus({ preventScroll: true });
    });
  });
  bookingForm.addEventListener("submit", function (event) {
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
      createdAt: new Date().toISOString()
    };
    var requests = readJson(KEYS.adminRequests, []);
    if (!Array.isArray(requests)) requests = [];
    requests.unshift(booking);
    writeJson(KEYS.adminRequests, requests);
    bookingForm.reset();
    bookingForm.elements.appointmentDate.min = localToday;
    bookingMessage.textContent = "Reservation request saved for admin review in this browser. No clinic has been contacted and the appointment is not confirmed.";
  });
}

