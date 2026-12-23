import { DATA } from "./data.js";
import { KEYS, readJson, writeJson, escapeHtml, getCurrentUser } from "./api.js";

export function setupCare() {
  var guides = document.getElementById("guide-grid");
  guides.innerHTML = DATA.articles.map(function (article) {
    return '<article class="guide-card"><img src="' + escapeHtml("https://images.unsplash.com/" + article.image + "?auto=format&fit=crop&w=700&q=82") + '" alt="" loading="lazy"><div><span class="product-category">' + escapeHtml(article.type) + ' · ' + escapeHtml(article.read) + '</span><h3>' + escapeHtml(article.title) + '</h3><p>' + escapeHtml(article.text) + '</p></div></article>';
  }).join("");
  document.getElementById("clinic-grid").innerHTML = DATA.clinics.map(function (clinic) {
    return '<article class="clinic-card panel"><span class="clinic-icon">✚</span><h3>' + escapeHtml(clinic.name) + '</h3><p>' + escapeHtml(clinic.address) + '</p><p>' + escapeHtml(clinic.hours) + '</p><a href="tel:' + escapeHtml(clinic.phone.replace(/[^\d+]/g, "")) + '">' + escapeHtml(clinic.phone) + '</a></article>';
  }).join("");
  document.getElementById("service-grid").innerHTML = DATA.services.map(function (service) {
    return '<article class="service-card"><span>' + escapeHtml(service.icon) + '</span><h3>' + escapeHtml(service.name) + '</h3><p>' + escapeHtml(service.text) + '</p></article>';
  }).join("");

  var form = document.getElementById("vet-form");
  var message = document.getElementById("vet-message");
  var user = getCurrentUser();
  var requests = readJson(KEYS.vetRequests, []);
  if (!Array.isArray(requests)) requests = [];
  var ownRequests = requests.filter(function (request) {
    return user ? request.email === user.email : !request.email;
  });
  document.getElementById("vet-submissions").innerHTML = ownRequests.length
    ? '<p class="request-confirmation">You have ' + ownRequests.length + ' request(s) saved in this browser.</p>'
    : "";
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var request = {
      id: "vet-" + Date.now(),
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim().toLowerCase(),
      petType: form.elements.petType.value,
      requestType: form.elements.requestType.value,
      message: form.elements.message.value.trim(),
      createdAt: new Date().toISOString()
    };
    if (!request.name || !request.email || !request.message) {
      message.textContent = "Please complete your name, email, and message.";
      return;
    }
    requests.push(request);
    writeJson(KEYS.vetRequests, requests);
    form.reset();
    message.textContent = "Demo request saved in this browser only. No clinic has been contacted.";
    document.getElementById("vet-submissions").innerHTML = '<p class="request-confirmation">You have ' + requests.filter(function (item) { return item.email === request.email; }).length + ' request(s) saved in this browser.</p>';
  });
}

