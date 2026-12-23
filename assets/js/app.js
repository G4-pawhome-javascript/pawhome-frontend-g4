import { initializeData } from "./api.js";
import { setupLogin, setupRegister } from "./auth.js";
import { setupHome, renderFeed } from "./pets.js";
import { setupFavorites } from "./favorites.js";
import { renderDetail, setupProfile } from "./adoption.js";
import { setupAdmin } from "./admin.js";
import { setupShop } from "./shop.js";
import { setupCare } from "./care.js";
import { renderHeader, renderFooter } from "./ui.js";

initializeData();
renderHeader(function () {
  if (document.body.dataset.page === "home") renderFeed();
});
renderFooter();

var page = document.body.dataset.page;
if (page === "home") setupHome();
if (page === "favorites") setupFavorites();
if (page === "detail") renderDetail();
if (page === "login") setupLogin();
if (page === "register") setupRegister();
if (page === "admin") setupAdmin();
if (page === "shop") setupShop();
if (page === "care") setupCare();
if (page === "profile") setupProfile();
