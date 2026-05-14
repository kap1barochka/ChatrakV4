'use strict';

// ==========================================================
// SHOP.JS — ЛОГИКА МАГАЗИНА
// Здесь находятся карточки товаров, поиск, фильтры, корзина,
// оформление заказа и сохранение заказа в Firebase/localStorage.
// ==========================================================
let cart = [];

const U = window.ChatrakUtils || {};
const tr = U.tr || ((text) => window.chatrakT ? window.chatrakT(text) : text);
const escapeHTML = U.escapeHTML || ((value) => String(value ?? ''));
const debounce = U.debounce || ((fn) => fn);

// ==========================================================
// 1. ОСНОВНАЯ ИНИЦИАЛИЗАЦИЯ СТРАНИЦЫ МАГАЗИНА
// ==========================================================
document.addEventListener('DOMContentLoaded', () => {
    const cards = Array.from(document.querySelectorAll('.store-box'));

    // Комментарий: из HTML-карточки собираем единый объект товара.
    // Так корзина, поиск и модальное окно используют одинаковые данные.
    const getItemFromCard = (card) => {
        if (window.ChatrakI18n && window.ChatrakI18n.getCardItem) {
            const item = window.ChatrakI18n.getCardItem(card);
            item.category = card.getAttribute('data-category') || '';
            return item;
        }

        const name = card.getAttribute('data-name') || 'Unknown Item';
        const priceAttr = card.getAttribute('data-price');
        const imgEl = card.querySelector('img');

        return {
            name,
            sourceName: name,
            price: priceAttr ? Number.parseFloat(priceAttr) : 0,
            desc: card.getAttribute('data-desc') || '',
            img: imgEl ? imgEl.src : '',
            category: card.getAttribute('data-category') || ''
        };
    };

    // Комментарий: клики по карточкам открывают детали, а кнопка покупки добавляет товар в корзину.
    cards.forEach(card => {
        card.addEventListener('click', () => openDetails(getItemFromCard(card)));

        const btn = card.querySelector('.buy-btn');
        if (btn) {
            btn.addEventListener('click', (event) => {
                event.stopPropagation();
                add(getItemFromCard(card));
            });
        }
    });

    initLiveSearch(cards);
    initCategoryFilters(cards);
    initHashNavigation();
    initCartAndCheckoutEvents();
    initFaqModal();
});

// Комментарий: после поиска/фильтра показываем аккуратное сообщение, если товаров нет.
function updateShopEmptyState(cards) {
    const empty = document.getElementById('shop-empty-products');
    if (!empty) return;
    const hasVisibleCards = cards.some(card => card.style.display !== 'none');
    empty.style.display = hasVisibleCards ? 'none' : 'block';
}

// ==========================================================
// 2. ЖИВОЙ ПОИСК ПО ТОВАРАМ
// ==========================================================
function initLiveSearch(cards) {
    const searchInput = document.getElementById('search-input');
    const searchResults = document.getElementById('search-results');
    if (!searchInput || !searchResults) return;

    const clearResults = () => {
        searchResults.innerHTML = '';
        searchResults.style.display = 'none';
    };

    document.addEventListener('click', (event) => {
        if (!searchInput.contains(event.target) && !searchResults.contains(event.target)) clearResults();
    });

    const runSearch = debounce(() => {
        const searchValue = searchInput.value.toLowerCase().trim();
        searchResults.innerHTML = '';

        if (!searchValue) {
            cards.forEach(box => box.style.display = '');
            updateShopEmptyState(cards);
            clearResults();
            return;
        }

        const matchedCards = [];

        cards.forEach(box => {
            const titleEl = box.querySelector('h3');
            const title = titleEl ? titleEl.innerText : '';
            const isMatch = title.toLowerCase().includes(searchValue);
            box.style.display = isMatch ? '' : 'none';
            if (isMatch) matchedCards.push(box);
        });

        updateShopEmptyState(cards);

        // Комментарий: показываем короткий список найденных товаров под полем поиска.
        matchedCards.forEach(box => {
            const titleEl = box.querySelector('h3');
            const imgEl = box.querySelector('img');
            const title = titleEl ? titleEl.innerText : '';
            const imgSrc = imgEl ? imgEl.src : '';

            const itemDiv = document.createElement('button');
            itemDiv.type = 'button';
            itemDiv.className = 'search-result-item';
            itemDiv.innerHTML = `<img src="${imgSrc}" alt="${escapeHTML(title)}"><h4>${escapeHTML(title)}</h4>`;

            itemDiv.addEventListener('click', () => {
                cards.forEach(card => card.style.display = '');
                updateShopEmptyState(cards);
                clearResults();
                searchInput.value = '';
                setTimeout(() => highlightCard(box), 50);
            });

            searchResults.appendChild(itemDiv);
        });

        if (matchedCards.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'search-empty-state';
            empty.textContent = tr('No items found');
            searchResults.appendChild(empty);
        }

        searchResults.style.display = 'flex';
    }, 160);

    searchInput.addEventListener('input', runSearch);
}

function highlightCard(card) {
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    card.classList.add('store-box-highlight');
    setTimeout(() => card.classList.remove('store-box-highlight'), 1800);
}

// ==========================================================
// 3. ФИЛЬТРЫ КАТЕГОРИЙ
// ==========================================================
function initCategoryFilters(cards) {
    const catBoxes = Array.from(document.querySelectorAll('.cat-box'));
    if (!catBoxes.length || !cards.length) return;

    const searchInput = document.getElementById('search-input');
    let activeFilter = (document.querySelector('.cat-box.active') || catBoxes[0]).getAttribute('data-filter') || 'pieces';

    const getSearchValue = () => searchInput ? searchInput.value.toLowerCase().trim() : '';

    function applyFilters() {
        const searchValue = getSearchValue();

        cards.forEach(item => {
            const category = item.getAttribute('data-category') || '';
            const titleEl = item.querySelector('h3');
            const title = titleEl ? titleEl.innerText.toLowerCase() : '';

            const matchesCategory = activeFilter === 'all' || category === activeFilter;
            const matchesSearch = !searchValue || title.includes(searchValue);
            const isVisible = matchesCategory && matchesSearch;

            item.classList.toggle('shop-hidden', !isVisible);
            item.style.display = isVisible ? '' : 'none';
            item.setAttribute('aria-hidden', String(!isVisible));

            if (isVisible) item.style.animation = 'fadeIn 0.35s ease-in-out';
        });

        updateShopEmptyState(cards);
    }

    function setActiveFilter(filterValue, shouldScroll = false) {
        activeFilter = filterValue || 'pieces';

        catBoxes.forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-filter') === activeFilter);
        });

        const mobileSelect = document.getElementById('shop-category-select');
        if (mobileSelect && mobileSelect.value !== activeFilter) {
            mobileSelect.value = activeFilter;
        }

        applyFilters();

        if (shouldScroll) {
            const grid = document.getElementById('item-grid') || document.querySelector('.store-grid');
            if (grid) {
                const top = grid.getBoundingClientRect().top + window.pageYOffset - 90;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        }
    }

    function createMobileSelect() {
        if (document.getElementById('shop-category-select')) return;

        const holder = document.createElement('div');
        holder.className = 'shop-mobile-filter';

        const select = document.createElement('select');
        select.id = 'shop-category-select';
        select.setAttribute('aria-label', 'Shop category');

        catBoxes.forEach(box => {
            const option = document.createElement('option');
            option.value = box.getAttribute('data-filter') || 'pieces';
            const title = box.querySelector('h3') ? box.querySelector('h3').innerText.trim() : option.value;
            option.textContent = title || option.value;
            select.appendChild(option);
        });

        select.value = activeFilter;
        select.addEventListener('change', () => setActiveFilter(select.value, true));

        holder.appendChild(select);

        const container = document.querySelector('.cat-container');
        if (container && container.parentNode) {
            container.parentNode.insertBefore(holder, container);
        }
    }

    catBoxes.forEach(box => {
        box.addEventListener('click', (event) => {
            event.preventDefault();
            setActiveFilter(box.getAttribute('data-filter'), true);
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', applyFilters);
    }

    window.ChatrakShopSetCategory = setActiveFilter;
    createMobileSelect();
    setActiveFilter(activeFilter, false);
}

// ==========================================================
// 4. НАВИГАЦИЯ ПО ХЭШУ (#boards, #pieces и т.д.)
// ==========================================================
function initHashNavigation() {
    const hash = window.location.hash.substring(1);
    if (!hash) return;

    const safeHash = (window.CSS && CSS.escape) ? CSS.escape(hash) : hash.replace(/[^a-zA-Z0-9_-]/g, '');
    const targetBtn = document.querySelector(`.cat-box[data-filter="${safeHash}"]`);
    if (!targetBtn) return;

    if (window.ChatrakShopSetCategory) {
        window.ChatrakShopSetCategory(safeHash, false);
    } else {
        targetBtn.click();
    }
    setTimeout(() => {
        const grid = document.getElementById('item-grid');
        if (!grid) return;
        const offsetPosition = grid.getBoundingClientRect().top + window.pageYOffset - 100;
        window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }, 300);
}

// ==========================================================
// 5. СОБЫТИЯ КОРЗИНЫ, CHECKOUT И FAQ
// ==========================================================
function initCartAndCheckoutEvents() {
    const closeCartBtn = document.getElementById('close-cart');
    const cartOverlay = document.getElementById('cart-overlay');
    const closeCheckout = document.getElementById('close-checkout');
    const checkoutForm = document.getElementById('checkout-form');

    if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCart);
    if (closeCheckout) closeCheckout.addEventListener('click', () => {
        const checkoutModal = document.getElementById('checkout-modal');
        if (checkoutModal) checkoutModal.style.display = 'none';
    });
    if (checkoutForm) checkoutForm.addEventListener('submit', finishOrder);
}

function initFaqModal() {
    const faqBtn = document.getElementById('open-faq-btn');
    const faqModal = document.getElementById('faq-modal');
    const closeFaqBtn = document.getElementById('close-faq-btn');

    if (faqBtn && faqModal) faqBtn.addEventListener('click', () => { faqModal.style.display = 'flex'; });
    if (closeFaqBtn && faqModal) closeFaqBtn.addEventListener('click', () => { faqModal.style.display = 'none'; });
    if (faqModal && U.closeOnBackdrop) U.closeOnBackdrop(faqModal, () => { faqModal.style.display = 'none'; });

    document.querySelectorAll('.accordion').forEach(accordion => {
        const heading = accordion.querySelector('.accordion-heading');
        if (!heading) return;
        heading.addEventListener('click', () => {
            document.querySelectorAll('.accordion').forEach(acc => {
                if (acc !== accordion) acc.classList.remove('active');
            });
            accordion.classList.toggle('active');
        });
    });
}

// ==========================================================
// 6. МОДАЛЬНОЕ ОКНО ДЕТАЛЕЙ ТОВАРА
// ==========================================================
function openDetails(item) {
    const img = document.getElementById('det-img');
    const title = document.getElementById('det-title');
    const desc = document.getElementById('det-desc');
    const prices = document.getElementById('det-prices');

    if (img) img.src = item.img;
    if (title) title.innerText = item.name;
    if (desc) desc.innerText = item.desc;

    const amd = (item.price * 400).toLocaleString();
    const eur = (item.price * 0.92).toFixed(2);
    if (prices) {
        prices.innerHTML = `
            <p class="price-line">USD: $${item.price.toFixed(2)}</p>
            <p class="price-line">EUR: €${eur}</p>
            <p class="price-line">AMD: ֏${amd}</p>
        `;
    }

    const buyTrigger = document.getElementById('det-buy-trigger');
    if (buyTrigger) buyTrigger.onclick = () => { add(item); closeDetails(); };

    const modal = document.getElementById('details-modal');
    if (modal) modal.style.display = 'block';
}

function closeDetails() {
    const modal = document.getElementById('details-modal');
    if (modal) modal.style.display = 'none';
}

// ==========================================================
// 7. КОРЗИНА: ДОБАВЛЕНИЕ, УДАЛЕНИЕ, ОТРИСОВКА
// ==========================================================
function add(item) {
    if (typeof auth !== 'undefined' && auth && !auth.currentUser) {
        const authModal = document.getElementById('auth-modal');
        if (authModal) authModal.style.display = 'flex';
        return;
    }

    cart.push(item);
    updateCartCount();
    renderCart();
}

function updateCartCount() {
    const countEl = document.getElementById('count');
    if (countEl) countEl.innerText = cart.length;
}

function renderCart() {
    const container = document.getElementById('cart-items-container');
    const totalEl = document.getElementById('cart-total');
    if (!container || !totalEl) return;

    container.innerHTML = '';

    if (cart.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'cart-empty-text';
        empty.textContent = tr('Your cart is currently empty.');
        container.appendChild(empty);
        totalEl.innerText = '0.00';
        return;
    }

    const fragment = document.createDocumentFragment();
    let total = 0;

    cart.forEach((item, index) => {
        total += Number(item.price) || 0;

        const row = document.createElement('div');
        row.className = 'cart-item-row';
        row.innerHTML = `
            <img src="${item.img}" alt="${escapeHTML(item.name)}">
            <span>${escapeHTML(item.name)}</span>
            <strong>$${Number(item.price || 0).toFixed(2)}</strong>
            <button type="button" class="cart-remove-btn" aria-label="Remove item" data-index="${index}">
                <i class="fas fa-trash"></i>
            </button>
        `;
        fragment.appendChild(row);
    });

    container.appendChild(fragment);
    totalEl.innerText = total.toFixed(2);

    container.querySelectorAll('.cart-remove-btn').forEach(button => {
        button.addEventListener('click', () => removeItem(Number(button.dataset.index)));
    });
}

function removeItem(index) {
    if (Number.isNaN(index) || index < 0 || index >= cart.length) return;
    cart.splice(index, 1);
    updateCartCount();
    renderCart();
}

function openCart() {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');
    if (sidebar) sidebar.classList.add('active');
    if (overlay) overlay.classList.add('active');
}

function closeCart() {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');
    if (sidebar) sidebar.classList.remove('active');
    if (overlay) overlay.classList.remove('active');
}

// ==========================================================
// 8. CHECKOUT: ПРОВЕРКА ФОРМЫ И ПОДГОТОВКА ЗАКАЗА
// ==========================================================
function startCheck(e) {
    if (e) e.preventDefault();

    if (cart.length === 0) {
        alert(tr('Your basket is empty! Add some items first.'));
        return;
    }

    closeCart();
    renderCheckoutSummary();
    prefillCheckoutUser();

    const checkoutModal = document.getElementById('checkout-modal');
    const fill = document.getElementById('fill');
    if (checkoutModal) {
        checkoutModal.style.display = 'flex';
        if (fill) {
            fill.style.width = '0';
            setTimeout(() => { fill.style.width = '35%'; }, 100);
        }
    }
}

function renderCheckoutSummary() {
    const summary = document.getElementById('checkout-summary');
    const total = document.getElementById('checkout-total');
    if (!summary || !total) return;

    let totalValue = 0;
    summary.innerHTML = cart.map(item => {
        totalValue += Number(item.price) || 0;
        return `<div class="checkout-summary-item"><span>${escapeHTML(item.name)}</span><strong>$${Number(item.price || 0).toFixed(2)}</strong></div>`;
    }).join('');
    total.innerText = totalValue.toFixed(2);
}

function prefillCheckoutUser() {
    if (typeof auth !== 'undefined' && auth && auth.currentUser) {
        const nameField = document.getElementById('order-name');
        const emailField = document.getElementById('order-email');
        if (nameField && auth.currentUser.displayName) nameField.value = auth.currentUser.displayName;
        if (emailField && auth.currentUser.email) emailField.value = auth.currentUser.email;
    }
}

// ==========================================================
// 9. ЗАКАЗ: ГРУППИРОВКА ТОВАРОВ И СОХРАНЕНИЕ
// ==========================================================
function buildOrderItems() {
    const grouped = new Map();

    cart.forEach((item) => {
        const unitPrice = Number(item.price) || 0;
        const sourceName = item.sourceName || item.name || 'Unknown Item';
        const key = `${sourceName}__${unitPrice}`;

        if (!grouped.has(key)) {
            grouped.set(key, {
                name: item.name || sourceName,
                sourceName,
                category: item.category || '',
                unitPrice,
                quantity: 0,
                subtotal: 0,
                image: item.img || ''
            });
        }

        const groupedItem = grouped.get(key);
        groupedItem.quantity += 1;
        groupedItem.subtotal = Number((groupedItem.quantity * unitPrice).toFixed(2));
    });

    return Array.from(grouped.values());
}

function buildOrderRecord(customer) {
    const items = buildOrderItems();
    const totalUSD = Number(items.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2));

    return {
        orderId: `CH-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        status: 'new',
        source: 'shop-checkout',
        language: window.ChatrakI18n ? window.ChatrakI18n.currentLang() : document.documentElement.getAttribute('data-lang') || 'en',
        customer,
        user: (typeof auth !== 'undefined' && auth && auth.currentUser) ? {
            uid: auth.currentUser.uid || null,
            email: auth.currentUser.email || null,
            displayName: auth.currentUser.displayName || null
        } : null,
        items,
        itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
        totalUSD,
        totalEUR: Number((totalUSD * 0.92).toFixed(2)),
        totalAMD: Math.round(totalUSD * 400),
        createdAt: new Date().toISOString()
    };
}

function backupOrderLocally(orderRecord) {
    const previousOrders = U.loadJSON ? U.loadJSON('chatrakOrders', []) : JSON.parse(localStorage.getItem('chatrakOrders') || '[]');
    previousOrders.push(orderRecord);
    if (U.saveJSON) U.saveJSON('chatrakOrders', previousOrders);
    else localStorage.setItem('chatrakOrders', JSON.stringify(previousOrders));
}

async function saveOrderToFirebase(orderRecord) {
    if (typeof firebase === 'undefined' || !firebase.firestore) {
        throw new Error('Firebase Firestore is not loaded.');
    }

    const firestoreRecord = {
        ...orderRecord,
        createdAtClient: orderRecord.createdAt,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    };

    const db = firebase.firestore();
    const ref = await db.collection('orders').add(firestoreRecord);
    return ref.id;
}

async function finishOrder(e) {
    if (e) e.preventDefault();

    if (cart.length === 0) {
        alert(tr('Your basket is empty! Add some items first.'));
        return;
    }

    const name = document.getElementById('order-name').value.trim();
    const email = document.getElementById('order-email').value.trim();
    const phone = document.getElementById('order-phone').value.trim();
    const addr = document.getElementById('order-address').value.trim();
    const note = document.getElementById('order-note').value.trim();

    const utils = window.ChatrakUtils || {};
    const form = document.getElementById('checkout-form');
    if (utils.clearFieldErrors) utils.clearFieldErrors(form);

    let hasError = false;
    const markError = (fieldId, message) => {
        hasError = true;
        const field = document.getElementById(fieldId);
        if (utils.setFieldError) utils.setFieldError(field, tr(message));
    };

    if (!name) markError('order-name', 'Please enter your name.');
    if (!email || (utils.isValidEmail && !utils.isValidEmail(email))) markError('order-email', 'Please enter a valid email address.');
    if (!phone || phone.replace(/[^0-9+]/g, '').length < 6) markError('order-phone', 'Please enter a valid phone number.');
    if (!addr) markError('order-address', 'Please enter your delivery address.');

    if (hasError) {
        alert(tr('Please correct the highlighted fields.'));
        return;
    }

    const submitBtn = form ? form.querySelector('button[type="submit"]') : null;
    const originalBtnText = submitBtn ? submitBtn.innerText : '';
    const fill = document.getElementById('fill');

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = tr('Sending...');
    }
    if (fill) fill.style.width = '100%';

    const orderRecord = buildOrderRecord({ name, email, phone, address: addr, note });

    try {
        const firebaseDocId = await saveOrderToFirebase(orderRecord);
        backupOrderLocally({ ...orderRecord, firebaseDocId });
        alert(tr('Your order request has been successfully submitted. Chatrak team will contact you soon.'));
        resetCheckoutForm(form, fill);
    } catch (error) {
        console.error('Error saving order to Firebase:', error);
        backupOrderLocally({ ...orderRecord, firebaseError: error.message || String(error) });
        alert(tr('Unable to submit the request right now. Please try again.'));
        if (fill) fill.style.width = '35%';
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerText = originalBtnText;
        }
    }
}

function resetCheckoutForm(form, fill) {
    cart = [];
    updateCartCount();
    if (form) form.reset();

    const checkoutModal = document.getElementById('checkout-modal');
    if (checkoutModal) checkoutModal.style.display = 'none';
    if (fill) fill.style.width = '0';

    renderCart();
}

// ==========================================================
// 10. ОБНОВЛЕНИЕ ТЕКСТОВ ПОСЛЕ СМЕНЫ ЯЗЫКА
// ==========================================================
document.addEventListener('chatrak:languagechange', () => {
    renderCart();
    const checkoutModal = document.getElementById('checkout-modal');
    if (checkoutModal && checkoutModal.style.display !== 'none') renderCheckoutSummary();
});

// Комментарий: часть кнопок в HTML использует onclick, поэтому экспортируем нужные функции в window.
window.openCart = openCart;
window.closeCart = closeCart;
window.startCheck = startCheck;
window.closeDetails = closeDetails;
window.openDetails = openDetails;
window.removeItem = removeItem;
