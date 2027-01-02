(function () {
  var host = document.getElementById("site-header");
  if (!host) return;

  host.innerHTML = '<header class="site-header"><nav class="nav-inner" aria-label="Main navigation"><a class="brand" href="index.html"><span class="brand-mark" aria-hidden="true"><img src="assets/images/pawhome-logo-mark.png" alt=""></span><span class="brand-copy"><strong>PawHome</strong><small>Every Paw Deserves a Loving Home.</small></span></a><button class="mobile-menu" type="button" aria-controls="primary-navigation" aria-expanded="false" aria-label="Open navigation menu"><span></span><span></span><span></span></button><div class="nav-links" id="primary-navigation"><a href="index.html">Home</a><a href="adopt.html">Adopt a Pet</a><a href="shop.html">Pet Shop</a><a href="request.html">Send a request</a><details class="nav-dropdown"><summary>Pet Care <span aria-hidden="true">⌄</span></summary><div class="nav-dropdown-menu"><a href="pet-care.html#guides">Care Guides</a><a href="pet-care.html#clinics">Hospital Listings</a><a href="pet-care.html#services">Veterinary Services</a><a href="pet-care.html#wellness">Health &amp; Wellness</a></div></details><a href="index.html#about">About Us</a><div class="nav-account-slot" id="nav-account-slot"><label class="language-switcher"><span class="sr-only">Change language</span><select id="site-language" aria-label="Change language"><option value="en">English</option><option value="km">ខ្មែរ</option></select></label></div></div></nav></header>';

  function readStoredJson(key, fallback) {
    var value;
    try {
      value = localStorage.getItem(key);
    } catch (error) {
      console.error("Could not read PawHome navigation data.", error);
      return fallback;
    }
    if (!value) return fallback;
    try {
      return JSON.parse(value);
    } catch (error) {
      console.error("Could not parse PawHome navigation data.", error);
      return fallback;
    }
  }

  var session = readStoredJson("pawhome-current-user", null);
  if (!session || typeof session.email !== "string") {
    addJoinLink();
    return;
  }

  var users = readStoredJson("pawhome-users", []);
  var account = Array.isArray(users) ? users.find(function (item) { return item.email === session.email; }) : null;
  var name = typeof session.name === "string" && session.name.trim()
    ? session.name
    : account && typeof account.name === "string"
      ? account.name
      : "";
  var nickname = "";
  var role = account && account.role || session.role || "User";
  if (role === "Admin/Owner" || role === "shelter_admin") {
    var requestLink = host.querySelector('.nav-links > a[href="request.html"]');
    if (requestLink) requestLink.remove();
  }
  var avatar = account && typeof account.avatar === "string"
    ? account.avatar
    : typeof session.avatar === "string"
      ? session.avatar
      : "";
  var avatarSource = /^data:image\/(jpeg|png|webp);base64,/i.test(avatar)
    ? avatar
    : role === "Admin/Owner" || role === "shelter_admin"
      ? "assets/images/admin-avatar.png"
      : "";
  var accountLabel = nickname || name.split(" ")[0];
  var accountMenu = document.createElement("details");
  accountMenu.className = "nav-account-menu";
  var accountTrigger = document.createElement("summary");
  accountTrigger.className = "nav-account-trigger";
  var avatarElement = document.createElement("span");
  avatarElement.className = "nav-avatar";
  if (avatarSource) {
    var avatarImage = document.createElement("img");
    avatarImage.src = avatarSource;
    avatarImage.alt = "";
    avatarElement.appendChild(avatarImage);
  } else {
    avatarElement.textContent = accountLabel.charAt(0).toUpperCase();
  }
  var labelElement = document.createElement("span");
  labelElement.textContent = accountLabel;
  var chevron = document.createElement("span");
  chevron.className = "nav-account-chevron";
  chevron.setAttribute("aria-hidden", "true");
  chevron.textContent = "⌄";
  accountTrigger.appendChild(avatarElement);
  accountTrigger.appendChild(labelElement);
  accountTrigger.appendChild(chevron);
  accountMenu.appendChild(accountTrigger);

  var dropdown = document.createElement("div");
  dropdown.className = "nav-account-dropdown";
  dropdown.appendChild(createLink("My account", "profile.html"));
  if (role === "Admin/Owner" || role === "shelter_admin") {
    dropdown.appendChild(createLink("Dashboard", "admin.html"));
  }
  var logoutButton = document.createElement("button");
  logoutButton.className = "nav-logout";
  logoutButton.type = "button";
  logoutButton.setAttribute("data-logout", "");
  logoutButton.textContent = "Log out";
  dropdown.appendChild(logoutButton);
  accountMenu.appendChild(dropdown);
  host.querySelector("#nav-account-slot").appendChild(accountMenu);

  function addJoinLink() {
    var link = document.createElement("a");
    link.className = "button button-dark button-small";
    link.href = "register.html";
    link.appendChild(document.createTextNode("Join us "));
    var arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "→";
    link.appendChild(arrow);
    host.querySelector("#nav-account-slot").appendChild(link);
  }

  function createLink(label, href) {
    var link = document.createElement("a");
    link.href = href;
    link.textContent = label;
    return link;
  }
})();
