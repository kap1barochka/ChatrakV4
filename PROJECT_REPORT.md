# Project Report — Chatrak Website

## 1. Introduction

Chatrak is a multi-page website created as a course project. The idea of the project is to combine a chess club website with an online store for chess products. The website includes informational sections, a product catalog, a booking system, a tournament registration option, a chess game section, news, and a map page.

## 2. Project goals

The main goals of the project are:

- to create a complete and understandable front-end website;
- to use HTML, CSS, and JavaScript in a structured way;
- to build several connected pages;
- to add interactive features such as search, filters, cart, modals, and forms;
- to make the website responsive for desktop, tablet, and mobile devices;
- to keep the code readable with comments and logical separation.

## 3. Website structure

The project contains the following main pages:

### Home page — `index.html`

This page introduces the Chatrak brand. It contains the main hero section, about section, product preview, reviews, and footer.

### Shop page — `Shop/Shop.html`

This page contains the product catalog. Users can choose categories, search products, open product details, add products to the cart, and submit an order request.

### Booking page — `Book/Book.html`

This page allows users to book a table or register for a chess tournament. The form changes depending on the selected booking type.

### Game page — `Game/game.html`

This page contains the chess game/puzzle section. It gives the project an interactive entertainment feature.

### News page — `news/news.html`

This page shows chess news, articles, and tournament information.

### Map page — `map/map.html`

This page presents location-related chess places and map information.

## 4. File and folder organization

- `css/` — contains all CSS files.
- `js/` — contains JavaScript logic.
- `image/` — contains main website images.
- `pattern/` — contains product images and design assets.
- `fonts/` — contains local fonts.
- `README.md` — explains how to run and understand the project.
- `PROJECT_REPORT.md` — describes the course project structure and improvements.

## 5. Main JavaScript features

The project uses JavaScript for:

- mobile navigation menu;
- image slider on the home page;
- review system with localStorage;
- authentication modal;
- language switching support;
- shop category filtering;
- live product search;
- cart rendering;
- checkout order creation;
- booking form switching and validation;
- chess game/puzzle logic.

## 6. Optimization and improvements

Several improvements were made to make the project stronger and more professional:

### Code structure

A shared utility file `js/utils.js` is used for repeated functions such as safe JSON reading/writing, HTML escaping, debounce, email validation, and form error rendering.

### CSS structure

A new `css/common.css` file was added for shared UI styles such as empty states, error states, success messages, focus states, and reusable card styling.

### Mobile responsiveness

The Shop page was improved for phone screens. Categories now work as horizontal scrollable cards, and product cards became compact and easier to use. The search input is also available on small screens.

### Forms

Form validation was improved. Instead of only using alerts, the website now highlights incorrect fields and shows clear messages near the inputs.

### Safety

User-generated text, such as reviews and cart/product text, is escaped before being inserted into HTML. This helps avoid broken markup and unsafe HTML injection.

## 7. Responsive design

The website supports desktop, tablet, and mobile screens. The main responsive improvements include:

- flexible header and mobile menu;
- mobile-friendly Shop layout;
- one-column forms on small screens;
- optimized modals for phones;
- responsive product cards;
- better spacing and readable headings.

## 8. Conclusion

The Chatrak project demonstrates a complete front-end website with several real features. The final version keeps all original pages and buttons, while improving code quality, readability, validation, and mobile usability. The project is suitable for presentation as a course work because it includes both visual design and practical JavaScript functionality.
