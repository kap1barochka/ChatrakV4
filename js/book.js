'use strict';

// ==========================================================
// BOOK.JS — БРОНИРОВАНИЕ СТОЛА И РЕГИСТРАЦИЯ НА ТУРНИР
// Код разделён на маленькие функции, чтобы в курсовой было
// понятно: где переключение формы, где проверка, где Firebase.
// ==========================================================
document.addEventListener('DOMContentLoaded', () => {
    const radioTable = document.getElementById('type-table');
    const radioTournament = document.getElementById('type-tournament');
    const tournamentFields = document.getElementById('tournament-fields');
    const title = document.getElementById('booking-title');
    const textarea = document.getElementById('main-textarea');
    const bookingForm = document.getElementById('booking-form');
    const tr = window.ChatrakUtils ? window.ChatrakUtils.tr : ((text) => window.chatrakT ? window.chatrakT(text) : text);

    if (!radioTable || !radioTournament || !tournamentFields || !title || !textarea || !bookingForm) return;

    // Комментарий: Firestore может не загрузиться при проблемах с интернетом/CDN.
    // Поэтому код не ломает страницу, а сохраняет заявку локально как резервную копию.
    const db = (typeof firebase !== 'undefined' && firebase.firestore) ? firebase.firestore() : null;

    // ======================================================
    // 1. ПЕРЕКЛЮЧЕНИЕ ТИПА ЗАЯВКИ
    // ======================================================
    function updateForm() {
        if (radioTournament.checked) {
            tournamentFields.style.display = 'block';
            title.innerHTML = `${tr('Tournament registration')} <span>Grand Master Open</span>`;
            textarea.placeholder = tr('Tell us about your chess background or any special requirements.');
        } else {
            tournamentFields.style.display = 'none';
            title.innerHTML = `${tr('booking')} <span>${tr('reserve a table')}</span>`;
            textarea.placeholder = tr('Preferred date, time, and number of guests. Any special requests?');
        }
    }

    radioTable.addEventListener('change', updateForm);
    radioTournament.addEventListener('change', updateForm);

    // ======================================================
    // 2. СБОР И ПРОВЕРКА ДАННЫХ ФОРМЫ
    // ======================================================
    function collectBookingData() {
        const inputs = bookingForm.querySelectorAll('input.box');
        const isTournament = radioTournament.checked;
        const tournamentSelect = document.querySelector('#tournament-fields select');
        const eloInput = document.querySelectorAll('#tournament-fields input')[0];

        return {
            type: isTournament ? 'Tournament Registration' : 'Table Reservation',
            fullName: inputs[0] ? inputs[0].value.trim() : '',
            email: inputs[1] ? inputs[1].value.trim() : '',
            phone: inputs[2] ? inputs[2].value.trim() : '',
            tournamentTitle: isTournament && tournamentSelect ? tournamentSelect.value : 'N/A',
            elo: isTournament && eloInput ? eloInput.value.trim() : 'N/A',
            message: textarea.value.trim(),
            createdAtClient: new Date().toISOString()
        };
    }

    function validateBookingData(data) {
        const utils = window.ChatrakUtils || {};
        if (utils.clearFieldErrors) utils.clearFieldErrors(bookingForm);

        let hasError = false;
        const inputs = bookingForm.querySelectorAll('input.box');
        const eloInput = document.querySelectorAll('#tournament-fields input')[0];

        const markError = (field, message) => {
            hasError = true;
            if (utils.setFieldError) utils.setFieldError(field, tr(message));
        };

        if (!data.fullName) markError(inputs[0], 'Please enter your name.');
        if (!data.email || (utils.isValidEmail && !utils.isValidEmail(data.email))) markError(inputs[1], 'Please enter a valid email address.');
        if (!data.phone || data.phone.replace(/[^0-9+]/g, '').length < 6) markError(inputs[2], 'Please enter a valid phone number.');
        if (data.type === 'Tournament Registration' && !data.elo) markError(eloInput, 'Please enter your ELO rating.');

        return !hasError;
    }

    // ======================================================
    // 3. СОХРАНЕНИЕ В FIREBASE И ЛОКАЛЬНАЯ КОПИЯ
    // ======================================================
    function backupBookingLocally(record) {
        const key = 'chatrakBookingsBackup';
        const list = window.ChatrakUtils ? window.ChatrakUtils.loadJSON(key, []) : JSON.parse(localStorage.getItem(key) || '[]');
        list.push(record);
        if (window.ChatrakUtils) window.ChatrakUtils.saveJSON(key, list);
        else localStorage.setItem(key, JSON.stringify(list));
    }

    async function saveBooking(record) {
        if (!db) throw new Error('Firebase Firestore is not loaded.');

        return db.collection('bookings').add({
            ...record,
            userId: auth && auth.currentUser ? auth.currentUser.uid : null,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
    }

    function showSuccess(userDisplayName) {
        const successBox = document.getElementById('booking-success');
        if (!successBox) return;

        const lang = window.ChatrakI18n ? window.ChatrakI18n.currentLang() : 'en';
        successBox.innerHTML = `<i class="fas fa-check-circle"></i> ${lang === 'ru'
            ? `Спасибо, ${userDisplayName}! Ваша заявка успешно отправлена.`
            : lang === 'hy'
                ? `Շնորհակալություն, ${userDisplayName}։ Ձեր հայտը հաջողությամբ ուղարկվել է։`
                : `Thank you, ${userDisplayName}! Your request has been successfully submitted.`}`;
        successBox.style.display = 'block';
    }

    // ======================================================
    // 4. ОТПРАВКА ФОРМЫ
    // ======================================================
    bookingForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        if (typeof auth !== 'undefined' && auth && !auth.currentUser) {
            alert(tr('Please Sign In to book a table or register for the tournament!'));
            const authModal = document.getElementById('auth-modal');
            if (authModal) authModal.style.display = 'flex';
            return;
        }

        const bookingData = collectBookingData();
        if (!validateBookingData(bookingData)) {
            alert(tr('Please correct the highlighted fields.'));
            return;
        }

        const submitBtn = bookingForm.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn ? submitBtn.innerText : '';
        if (submitBtn) {
            submitBtn.innerText = tr('Sending...');
            submitBtn.disabled = true;
        }

        try {
            await saveBooking(bookingData);
            backupBookingLocally({ ...bookingData, status: 'saved-to-firebase' });
            const userDisplayName = (auth && auth.currentUser && auth.currentUser.displayName) || bookingData.fullName;
            showSuccess(userDisplayName);
            bookingForm.reset();
            updateForm();
        } catch (error) {
            console.error('Error adding booking:', error);
            backupBookingLocally({ ...bookingData, status: 'local-backup-only', error: error.message || String(error) });
            alert(tr('Unable to submit the request right now. Please try again.'));
        } finally {
            if (submitBtn) {
                submitBtn.innerText = originalBtnText;
                submitBtn.disabled = false;
            }
        }
    });

    // ======================================================
    // 5. АВТОЗАПОЛНЕНИЕ ДАННЫМИ АВТОРИЗОВАННОГО ПОЛЬЗОВАТЕЛЯ
    // ======================================================
    if (typeof auth !== 'undefined' && auth && auth.onAuthStateChanged) {
        auth.onAuthStateChanged((user) => {
            if (!user) return;
            const inputs = bookingForm.querySelectorAll('input.box');
            if (user.displayName && inputs[0]) inputs[0].value = user.displayName;
            if (user.email && inputs[1]) inputs[1].value = user.email;
        });
    }

    // Комментарий: если пришли со страницы News по ссылке ?type=tournament — сразу открываем турнирную форму.
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('type') === 'tournament') {
        radioTournament.checked = true;
    }

    updateForm();
    document.addEventListener('chatrak:languagechange', updateForm);
});
