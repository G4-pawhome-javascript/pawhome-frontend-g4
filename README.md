# PawHome

A responsive, multi-page pet adoption and care demo built with semantic HTML, CSS, and vanilla JavaScript. No build step, dependencies, or backend are required.

## Run locally

Open `index.html` in a browser, or serve this folder using a static file server. Browser storage is shared between pages when using the same origin; a local server is recommended for consistent behavior.

## Pages

- `index.html` — searchable, category-filtered masonry pet feed
- `pet-detail.html?id=pepper` — pet profiles, adoption requests, and returns
- `favorites.html` and `profile.html` — saved pets and adoption history
- `login.html` and `register.html` — demo authentication and account roles
- `admin.html` — protected pet-listing management
- `shop.html` — product catalog, shopping cart, and demo checkout
- `pet-care.html` — care guides, clinic partners, services, and vet requests

Pet seeds are in `data/pets.js`; product and care content is in `assets/js/data.js`. Shared styling and page behavior are in `assets/css/styles.css` and `assets/js/app.js`.

## Demo accounts

- Admin/Owner: `admin@pawhome.demo`
- User: `user@pawhome.demo`
- Password for both: `PawHome123!`

All accounts, passwords, favorites, pet listings, adoptions, orders, and vet requests are stored only in browser `localStorage`. This is a frontend demonstration, not secure authentication, a real payment service, or a production database.
