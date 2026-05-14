# Chatrak — Chess Club & Store Website

Chatrak is a course project website for a chess club and chess product store. The project includes a home page, product shop, booking/tournament registration page, chess game page, news page, and map page.

## Project purpose

The purpose of this project is to demonstrate a complete front-end website with several real user features:

- navigation between pages;
- product catalog with categories and search;
- shopping cart and checkout form;
- booking form for table reservations and tournament registration;
- chess game/puzzle area;
- news section;
- location/map page;
- multilingual interface support;
- Firebase authentication and Firestore saving where available.

## Technologies used

- HTML5
- CSS3
- JavaScript
- Firebase Authentication
- Firebase Firestore
- Swiper slider
- Font Awesome icons
- Responsive design with CSS media queries

## How to run the project

1. Download or unzip the project folder.
2. Open `index.html` in a browser.
3. For the best result, run the project through a local server, for example VS Code Live Server.

Recommended local server method:

```bash
# If Node.js is installed
npx serve .
```

Then open the local address shown in the terminal.

## Main pages

- `index.html` — Home, About, Menu, Reviews, Footer.
- `Shop/Shop.html` — Product store, filters, search, cart, checkout.
- `Book/Book.html` — Booking table and tournament registration.
- `Game/game.html` — Chess game and puzzle area.
- `news/news.html` — News and tournament information.
- `map/map.html` — Map and chess places.

## Important folders

- `css/` — all page styles and responsive fixes.
- `js/` — all JavaScript logic.
- `image/` — main images.
- `pattern/` — product and background assets.
- `fonts/` — local fonts.

## What was improved

- Added `css/common.css` for shared styles and form states.
- Improved mobile responsiveness, especially the Shop page.
- Made product categories easier to use on phones with horizontal scrolling cards.
- Made product cards more compact and convenient on phones.
- Improved search visibility and usability on mobile.
- Added better form validation with visible field errors.
- Improved checkout validation for name, email, phone, and address.
- Improved booking validation for name, email, phone, and ELO field.
- Added safer reusable utilities in `js/utils.js`.
- Added comments in code sections to make the project easier to explain.
- Kept all existing pages, buttons, and core features.

## Notes for the course project

This project is written without a build system, so all scripts and styles are connected directly in HTML files. This makes it easier to review as a course project and simpler to launch on any computer.
