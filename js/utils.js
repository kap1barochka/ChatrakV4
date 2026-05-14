// ==========================================================
// ОБЩИЕ УТИЛИТЫ ПРОЕКТА CHATRАK
// Этот файл хранит маленькие функции, которые используются
// на разных страницах. Так код не повторяется и его легче
// поддерживать в курсовой работе.
// ==========================================================
(function () {
    'use strict';

    // Безопасно находим один элемент на странице.
    const qs = (selector, parent = document) => parent.querySelector(selector);

    // Безопасно находим список элементов и сразу превращаем его в обычный массив.
    const qsa = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));

    // Единая функция перевода: если i18n загружен — переводим, иначе возвращаем исходный текст.
    const tr = (text) => window.chatrakT ? window.chatrakT(text) : text;

    // Защищает пользовательский текст перед вставкой в HTML, чтобы нельзя было внедрить скрипт.
    function escapeHTML(value) {
        return String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // Безопасное чтение JSON из localStorage. Если данные повреждены — возвращаем запасное значение.
    function loadJSON(key, fallback = []) {
        try {
            const value = localStorage.getItem(key);
            return value ? JSON.parse(value) : fallback;
        } catch (error) {
            console.warn(`Cannot read localStorage key: ${key}`, error);
            return fallback;
        }
    }

    // Безопасная запись JSON в localStorage. Возвращает true/false для контроля ошибки.
    function saveJSON(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.warn(`Cannot save localStorage key: ${key}`, error);
            return false;
        }
    }

    // Простая задержка для живого поиска: функция запускается не на каждую букву, а после паузы.
    function debounce(callback, delay = 150) {
        let timerId;
        return (...args) => {
            clearTimeout(timerId);
            timerId = setTimeout(() => callback(...args), delay);
        };
    }


    // Проверяет email простым и понятным способом для клиентской формы.
    function isValidEmail(value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
    }

    // Удаляет старые ошибки формы перед новой проверкой.
    function clearFieldErrors(form) {
        if (!form) return;
        form.querySelectorAll('.field-error').forEach(error => error.remove());
        form.querySelectorAll('.input-error').forEach(field => field.classList.remove('input-error'));
    }

    // Показывает ошибку прямо под конкретным полем, чтобы пользователь видел, что исправить.
    function setFieldError(field, message) {
        if (!field) return;
        field.classList.add('input-error');
        const error = document.createElement('span');
        error.className = 'field-error';
        error.textContent = message;
        field.insertAdjacentElement('afterend', error);
    }

    // Создаёт DOM-элемент из HTML-строки. Удобно для карточек и списков.
    function createElementFromHTML(html) {
        const template = document.createElement('template');
        template.innerHTML = html.trim();
        return template.content.firstElementChild;
    }

    // Общий обработчик закрытия модалки по клику на затемнённый фон.
    function closeOnBackdrop(modal, closeCallback) {
        if (!modal || typeof closeCallback !== 'function') return;
        modal.addEventListener('mousedown', (event) => {
            if (event.target === modal) closeCallback();
        });
    }

    // Делаем функции доступными глобально, потому что проект без сборщика/Vite/Webpack.
    window.ChatrakUtils = {
        qs,
        qsa,
        tr,
        escapeHTML,
        loadJSON,
        saveJSON,
        debounce,
        createElementFromHTML,
        closeOnBackdrop,
        isValidEmail,
        clearFieldErrors,
        setFieldError
    };
}());
