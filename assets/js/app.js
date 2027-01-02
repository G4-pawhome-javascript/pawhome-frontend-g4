import { initializeData, refreshCurrentUserFromBackend } from "./api.js";
import { setupLogin, setupRegister } from "./auth.js";
import { setupHome } from "./pets.js";
import { setupFavorites } from "./favorites.js";
import { renderDetail, setupProfile } from "./adoption.js";
import { setupAdmin, setupPetForm } from "./admin.js";
import { setupShop, setupProductForm } from "./shop.js";
import { setupCare } from "./care.js";
import { setupRequests } from "./requests.js";
import { renderHeader, renderFooter } from "./ui.js";
import { initializeLanguage } from "./i18n.js";

initializeData();
renderFooter();
renderHeader();
initializeLanguage();

async function bootstrap() {
  await refreshCurrentUserFromBackend();
  renderHeader();

  var page = document.body.dataset.page;
  if (page === "home" || page === "pets") setupHome();
  if (page === "favorites") setupFavorites();
  if (page === "detail") renderDetail();
  if (page === "login") setupLogin();
  if (page === "register") setupRegister();
  if (page === "admin") setupAdmin();
  if (page === "pet-form") setupPetForm();
  if (page === "shop") setupShop();
  if (page === "product-form") setupProductForm();
  if (page === "care") setupCare();
  if (page === "profile") setupProfile();
  if (page === "request") setupRequests();
}

bootstrap();
