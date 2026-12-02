/**
 * app.js — Shared application utilities, date/availability engine, UI shell,
 * accessible modal/toast helpers, and client-side form validation primitives.
 */
(function (global) {
  "use strict";

  const MS_PER_DAY = 1000 * 60 * 60 * 24;
  const DISPLAY_CURRENCIES = [
    { code: "ETB", label: "ETB", etbPerUnit: 1, decimals: 0 },
    { code: "USD", label: "USD", etbPerUnit: 150, decimals: 2 },
    { code: "EUR", label: "EUR", etbPerUnit: 162, decimals: 2 },
    { code: "GBP", label: "GBP", etbPerUnit: 190, decimals: 2 },
    { code: "JPY", label: "JPY", etbPerUnit: 1.05, decimals: 0 },
    { code: "CAD", label: "CAD", etbPerUnit: 110, decimals: 2 },
    { code: "AUD", label: "AUD", etbPerUnit: 100, decimals: 2 },
    { code: "CHF", label: "CHF", etbPerUnit: 170, decimals: 2 },
    { code: "INR", label: "INR", etbPerUnit: 1.8, decimals: 2 },
    { code: "SAR", label: "SAR", etbPerUnit: 40, decimals: 2 }
  ];
  const HEADER_ICON_PATHS = {
    home: '<path class="icon-primary" d="m2.5 10 9.5-7.5 9.5 7.5-1.7 2.1-1.3-1V21h-5.2v-6h-2.6v6H5.5V11l-1.3 1z"></path><path class="icon-line-accent" d="m2.5 10 9.5-7.5 9.5 7.5"></path><path class="icon-accent" d="M10.8 21v-5h2.4v5zM7.5 11.7h2v2h-2zm7 0h2v2h-2z"></path>',
    rooms: '<path class="icon-primary" d="M3 11h18v8H3zM4 7h4a3 3 0 0 1 3 3v1H4z"></path><path class="icon-accent" d="M5 8h3a2 2 0 0 1 2 2H5z"></path><path class="icon-line" d="M3 19v2m18-2v2M3 14h18"></path>',
    facilities: '<path class="icon-primary" d="M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17z"></path><path class="icon-accent" d="M8 6h2v2H8zm6 0h2v2h-2zM8 11h2v2H8zm6 0h2v2h-2zM8 16h2v2H8zm6 0h2v2h-2z"></path><path class="icon-line" d="M3 21h18"></path>',
    gallery: '<rect class="icon-primary" x="3" y="4" width="18" height="16" rx="2"></rect><circle class="icon-accent" cx="8" cy="9" r="2"></circle><path class="icon-accent" d="m4 18 5-5 3 3 3-4 5 6z"></path>',
    about: '<circle class="icon-primary" cx="12" cy="12" r="10"></circle><circle class="icon-accent" cx="12" cy="7" r="1.4"></circle><path class="icon-line-accent" d="M12 11v6"></path>',
    contact: '<path class="icon-primary" d="M7.2 3h3.2l1.5 4.2-2 1.8a15 15 0 0 0 5.1 5.1l1.8-2 4.2 1.5v3.2a2 2 0 0 1-2.2 2A17 17 0 0 1 5.2 5.2 2 2 0 0 1 7.2 3z"></path><path class="icon-line-accent" d="M15.5 4.5a6 6 0 0 1 4 4m-4-7a9 9 0 0 1 7 7"></path>',
    reservations: '<rect class="icon-primary" x="3" y="5" width="18" height="17" rx="2"></rect><path class="icon-accent" d="M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v2H3z"></path><path class="icon-line" d="M8 3v4m8-4v4"></path><path class="icon-accent" d="M7 13h2v2H7zm4 0h2v2h-2zm4 0h2v2h-2zM7 17h2v2H7zm4 0h2v2h-2z"></path>',
    currency: '<circle class="icon-line" cx="12" cy="12" r="9.5"></circle><path class="icon-line-accent" d="M3 12h18M12 2.5a15 15 0 0 1 0 19M12 2.5a15 15 0 0 0 0 19"></path><path class="icon-accent" d="m12 6 1.2 4.2L17 12l-3.8 1.8L12 18l-1.2-4.2L7 12l3.8-1.8z"></path>',
    user: '<circle class="icon-accent" cx="12" cy="8" r="4"></circle><path class="icon-primary" d="M3 21a9 9 0 0 1 18 0z"></path>',
    admin: '<path class="icon-primary" d="m12 2 9 3.5v6c0 5.2-3.6 9.2-9 11.5-5.4-2.3-9-6.3-9-11.5v-6z"></path><path class="icon-line-accent" d="m7.5 12.2 3 3 6-6"></path>'
  };

  function getBasePath() {
    return (document.body && document.body.dataset.basePath) || "";
  }

  function resolvePath(relativePath) {
    if (!relativePath) return "";
    if (/^(https?:|data:|\/)/i.test(relativePath)) return relativePath;
    return `${getBasePath()}${relativePath}`;
  }

  /** Escape untrusted strings before inserting into HTML templates. */
  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getDisplayCurrency() {
    const savedCurrency = global.HotelStorage ? global.HotelStorage.getDisplayCurrency() : "ETB";
    return DISPLAY_CURRENCIES.some((currency) => currency.code === savedCurrency)
      ? savedCurrency
      : "ETB";
  }

  function formatCurrencyText(amount, currency = getDisplayCurrency()) {
    const selected = DISPLAY_CURRENCIES.find((item) => item.code === currency) || DISPLAY_CURRENCIES[0];
    const convertedAmount = amount / selected.etbPerUnit;
    return `${convertedAmount.toLocaleString("en-US", {
      minimumFractionDigits: selected.decimals,
      maximumFractionDigits: selected.decimals
    })} ${selected.code}`;
  }

  function updateCurrencyDisplays() {
    const currency = getDisplayCurrency();
    document.querySelectorAll("[data-etb]").forEach((element) => {
      const amount = Number(element.dataset.etb);
      if (!Number.isFinite(amount)) return;
      const formatted = formatCurrencyText(amount, currency);
      element.textContent =
        element.tagName === "OPTION"
          ? `${element.dataset.currencyPrefix || ""}${formatted}${element.dataset.currencySuffix || ""}`
          : formatted;
    });
  }

  function addCurrencySelector(container) {
    if (!container || container.querySelector(".currency-select")) return;
    const label = document.createElement("label");
    label.className = "currency-control";
    label.appendChild(createHeaderIcon("currency"));
    const select = document.createElement("select");
    select.className = "currency-select";
    select.setAttribute("aria-label", "Display currency. Foreign currency values use sample exchange rates.");
    select.title = "Foreign currency values use illustrative sample exchange rates. No payment is processed.";

    DISPLAY_CURRENCIES.forEach(({ code, label }) => {
      const option = document.createElement("option");
      option.value = code;
      option.textContent = label;
      select.appendChild(option);
    });

    select.value = getDisplayCurrency();
    select.addEventListener("change", () => {
      if (!global.HotelStorage.setDisplayCurrency(select.value)) {
        select.value = getDisplayCurrency();
        showToast("Currency preference could not be saved.", "danger");
        return;
      }
      updateCurrencyDisplays();
    });
    label.appendChild(select);
    container.prepend(label);
  }

  function createHeaderIcon(name) {
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("focusable", "false");
    icon.classList.add("header-icon");
    icon.innerHTML = HEADER_ICON_PATHS[name];
    return icon;
  }

  function addNavigationIcons() {
    const navIcons = {
      "index.html": "home",
      "rooms.html": "rooms",
      "facilities.html": "facilities",
      "gallery.html": "gallery",
      "about.html": "about",
      "contact.html": "contact",
      "my-reservations.html": "reservations"
    };
    document.querySelectorAll(".nav-links a").forEach((link) => {
      const page = (link.getAttribute("href") || "").split("/").pop();
      const iconName = navIcons[page];
      if (iconName && !link.querySelector(".header-icon")) {
        link.prepend(createHeaderIcon(iconName));
      }
    });
  }

  function applyTheme() {
    const theme = global.HotelStorage ? global.HotelStorage.getTheme() : "light";
    document.documentElement.dataset.theme = theme;
    document.querySelectorAll(".theme-toggle").forEach((button) => {
      button.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} mode`);
      button.setAttribute("aria-pressed", String(theme === "dark"));
    });
  }

  function addThemeToggle(container, className = "btn btn-outline btn-sm", afterElement = null) {
    if (!container || container.querySelector(".theme-toggle")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = `${className} theme-toggle`;
    button.innerHTML = `
      <svg class="theme-icon theme-icon-sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="4"></circle>
        <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path>
      </svg>
      <svg class="theme-icon theme-icon-moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M20.3 14.1A8.5 8.5 0 0 1 9.9 3.7 8.6 8.6 0 1 0 20.3 14.1Z"></path>
      </svg>
    `;
    button.addEventListener("click", () => {
      const nextTheme = global.HotelStorage.getTheme() === "dark" ? "light" : "dark";
      if (!global.HotelStorage.setTheme(nextTheme)) {
        showToast("Theme preference could not be saved.", "danger");
        return;
      }
      applyTheme();
    });
    if (afterElement && afterElement.parentElement === container) {
      afterElement.insertAdjacentElement("afterend", button);
    } else {
      container.appendChild(button);
    }
    applyTheme();
  }

  /** Format an ETB amount for the selected display currency. */
  function formatCurrency(amount) {
    const numeric = Number(amount);
    const etbAmount = Number.isFinite(numeric) ? numeric : 0;
    return `<span class="currency-display" data-etb="${etbAmount}">${formatCurrencyText(
      etbAmount
    )}</span>`;
  }

  /** Strictly validate YYYY-MM-DD and return UTC midnight timestamp or null. */
  function parseIsoDateUtc(dateStr) {
    if (typeof dateStr !== "string") return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
    if (!match) return null;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const utcMs = Date.UTC(year, month - 1, day);
    const verify = new Date(utcMs);

    if (
      verify.getUTCFullYear() !== year ||
      verify.getUTCMonth() !== month - 1 ||
      verify.getUTCDate() !== day
    ) {
      return null;
    }
    return utcMs;
  }

  /** Return local calendar date in YYYY-MM-DD format. */
  function getTodayIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  /** Return ISO date offset by N days from today. */
  function addDaysToIso(isoDate, days) {
    const utc = parseIsoDateUtc(isoDate);
    if (utc === null) return "";
    const shifted = new Date(utc + days * MS_PER_DAY);
    const y = shifted.getUTCFullYear();
    const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
    const d = String(shifted.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function formatDisplayDate(isoDate) {
    const utc = parseIsoDateUtc(isoDate);
    if (utc === null) return escapeHtml(isoDate || "—");
    return new Date(utc).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC"
    });
  }

  /** Calculate calendar-day difference between checkIn and checkOut (DST-safe). */
  function calculateNights(checkIn, checkOut) {
    const startUtc = parseIsoDateUtc(checkIn);
    const endUtc = parseIsoDateUtc(checkOut);
    if (startUtc === null || endUtc === null) return 0;
    return Math.round((endUtc - startUtc) / MS_PER_DAY);
  }

  /** Validate check-in and check-out date range according to business rules. */
  function validateDateRange(checkIn, checkOut, options = {}) {
    const { allowPastCheckIn = false } = options;
    const startUtc = parseIsoDateUtc(checkIn);
    const endUtc = parseIsoDateUtc(checkOut);

    if (startUtc === null) {
      return { valid: false, message: "Please select a valid check-in date." };
    }
    if (endUtc === null) {
      return { valid: false, message: "Please select a valid check-out date." };
    }
    if (!allowPastCheckIn) {
      const todayUtc = parseIsoDateUtc(getTodayIso());
      if (startUtc < todayUtc) {
        return { valid: false, message: "Check-in date cannot be in the past." };
      }
    }
    if (endUtc <= startUtc) {
      return {
        valid: false,
        message: "Check-out date must be later than the check-in date."
      };
    }
    return { valid: true, nights: calculateNights(checkIn, checkOut), message: "" };
  }

  /** Overlap check per documentation Section 4.6: newStart < oldEnd && newEnd > oldStart. */
  function datesOverlap(newStart, newEnd, oldStart, oldEnd) {
    const ns = parseIsoDateUtc(newStart);
    const ne = parseIsoDateUtc(newEnd);
    const os = parseIsoDateUtc(oldStart);
    const oe = parseIsoDateUtc(oldEnd);
    if (ns === null || ne === null || os === null || oe === null) return false;
    return ns < oe && ne > os;
  }

  /**
   * Check whether a room is active and free of overlapping active reservations.
   * Cancelled and Completed reservations do not block new bookings.
   */
  function isRoomAvailable(room, checkIn, checkOut, bookings, excludeBookingId) {
    if (!room || !room.active) {
      return {
        available: false,
        conflict: null,
        reason: "Room is currently marked inactive by hotel administration."
      };
    }

    const activeBookings = (bookings || []).filter(
      (b) =>
        b.roomId === room.id &&
        b.id !== excludeBookingId &&
        (b.status === "Confirmed" || b.status === "Pending")
    );

    const conflict = activeBookings.find((b) =>
      datesOverlap(checkIn, checkOut, b.checkIn, b.checkOut)
    );

    if (conflict) {
      return {
        available: false,
        conflict,
        reason: `Already reserved (${formatDisplayDate(conflict.checkIn)} to ${formatDisplayDate(
          conflict.checkOut
        )}, Ref: ${conflict.id}).`
      };
    }

    return { available: true, conflict: null, reason: "Available for selected dates" };
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || "").trim());
  }

  function isValidPhone(phone) {
    const cleaned = String(phone || "").trim();
    const digits = cleaned.replace(/\D/g, "");
    return /^[+\d\s()-]{7,20}$/.test(cleaned) && digits.length >= 7 && digits.length <= 15;
  }

  function getStatusBadgeHtml(status) {
    const normalized = String(status || "Pending").toLowerCase();
    const map = {
      confirmed: "status-confirmed",
      available: "status-available",
      pending: "status-pending",
      cancelled: "status-cancelled",
      unavailable: "status-unavailable",
      completed: "status-completed",
      inactive: "status-inactive"
    };
    const cls = map[normalized] || "status-pending";
    return `<span class="status-badge ${cls}">${escapeHtml(status)}</span>`;
  }

  /* ---- Accessible Field Error Helpers ---- */
  function getErrorSlot(inputEl) {
    if (!inputEl) return null;
    const describedBy = inputEl.getAttribute("aria-describedby");
    if (describedBy) {
      const target = document.getElementById(describedBy);
      if (target) return target;
    }
    const group = inputEl.closest(".form-group");
    return group ? group.querySelector(".field-error") : null;
  }

  function setFieldError(inputEl, message) {
    if (!inputEl) return;
    inputEl.setAttribute("aria-invalid", "true");
    inputEl.classList.add("is-invalid");
    const slot = getErrorSlot(inputEl);
    if (slot) slot.textContent = message;
  }

  function clearFieldError(inputEl) {
    if (!inputEl) return;
    inputEl.removeAttribute("aria-invalid");
    inputEl.classList.remove("is-invalid");
    const slot = getErrorSlot(inputEl);
    if (slot) slot.textContent = "";
  }

  function clearFormErrors(formEl) {
    if (!formEl) return;
    formEl.querySelectorAll(".form-control").forEach(clearFieldError);
  }

  /* ---- Toast Notifications ---- */
  function ensureToastContainer() {
    let container = document.getElementById("appToastContainer");
    if (!container) {
      container = document.createElement("div");
      container.id = "appToastContainer";
      container.className = "toast-container";
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, type = "info") {
    const container = ensureToastContainer();
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.setAttribute("role", "status");
    toast.innerHTML = `
      <span>${escapeHtml(message)}</span>
      <button type="button" class="toast-close" aria-label="Dismiss notification">&times;</button>
    `;

    const closeBtn = toast.querySelector(".toast-close");
    const removeToast = () => toast.remove();
    closeBtn.addEventListener("click", removeToast);
    container.appendChild(toast);

    global.setTimeout(() => {
      if (toast.isConnected) toast.remove();
    }, 4500);
  }

  /* ---- Accessible Modal Dialog ---- */
  function ensureModalRoot() {
    let backdrop = document.getElementById("appModalBackdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "appModalBackdrop";
      backdrop.className = "app-modal-backdrop";
      backdrop.setAttribute("role", "dialog");
      backdrop.setAttribute("aria-modal", "true");
      backdrop.setAttribute("aria-labelledby", "appModalTitle");
      backdrop.innerHTML = `
        <div class="app-modal">
          <div class="app-modal-header">
            <h3 id="appModalTitle">Confirm</h3>
            <button type="button" class="app-modal-close" aria-label="Close modal">&times;</button>
          </div>
          <div id="appModalBody"></div>
          <div id="appModalFooter" class="app-modal-footer"></div>
        </div>
      `;
      document.body.appendChild(backdrop);
    }
    return backdrop;
  }

  function confirmAction({
    title = "Confirm Action",
    message = "Are you sure you want to continue?",
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    danger = false
  }) {
    return new Promise((resolve) => {
      const backdrop = ensureModalRoot();
      const titleEl = backdrop.querySelector("#appModalTitle");
      const bodyEl = backdrop.querySelector("#appModalBody");
      const footerEl = backdrop.querySelector("#appModalFooter");
      const closeBtn = backdrop.querySelector(".app-modal-close");

      titleEl.textContent = title;
      bodyEl.innerHTML = `<p class="mb-0">${escapeHtml(message)}</p>`;
      footerEl.innerHTML = `
        <button type="button" class="btn btn-outline" id="modalCancelBtn">${escapeHtml(cancelLabel)}</button>
        <button type="button" class="btn ${danger ? "btn-danger" : "btn-primary"}" id="modalConfirmBtn">${escapeHtml(
          confirmLabel
        )}</button>
      `;

      const previouslyFocused = document.activeElement;
      backdrop.classList.add("is-open");

      const cleanup = (result) => {
        backdrop.classList.remove("is-open");
        document.removeEventListener("keydown", onKeyDown);
        backdrop.removeEventListener("click", onBackdropClick);
        closeBtn.removeEventListener("click", onCancel);
        if (previouslyFocused && typeof previouslyFocused.focus === "function") {
          previouslyFocused.focus();
        }
        resolve(result);
      };

      const onCancel = () => cleanup(false);
      const onConfirm = () => cleanup(true);
      const onKeyDown = (e) => {
        if (e.key === "Escape") cleanup(false);
      };
      const onBackdropClick = (e) => {
        if (e.target === backdrop) cleanup(false);
      };

      backdrop.querySelector("#modalCancelBtn").addEventListener("click", onCancel);
      const confirmBtn = backdrop.querySelector("#modalConfirmBtn");
      confirmBtn.addEventListener("click", onConfirm);
      closeBtn.addEventListener("click", onCancel);
      document.addEventListener("keydown", onKeyDown);
      backdrop.addEventListener("click", onBackdropClick);
      confirmBtn.focus();
    });
  }

  function showDetailModal({ title, bodyHtml, printButton = false }) {
    const backdrop = ensureModalRoot();
    const titleEl = backdrop.querySelector("#appModalTitle");
    const bodyEl = backdrop.querySelector("#appModalBody");
    const footerEl = backdrop.querySelector("#appModalFooter");
    const closeBtn = backdrop.querySelector(".app-modal-close");

    titleEl.textContent = title;
    bodyEl.innerHTML = bodyHtml;
    footerEl.innerHTML = `
      ${
        printButton
          ? `<button type="button" class="btn btn-outline" id="modalPrintBtn">Print Summary</button>`
          : ""
      }
      <button type="button" class="btn btn-primary" id="modalDoneBtn">Close</button>
    `;

    backdrop.classList.add("is-open");

    const closeModal = () => {
      backdrop.classList.remove("is-open");
      document.removeEventListener("keydown", onKeyDown);
      backdrop.removeEventListener("click", onBackdropClick);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeModal();
    };
    const onBackdropClick = (e) => {
      if (e.target === backdrop) closeModal();
    };

    backdrop.querySelector("#modalDoneBtn").addEventListener("click", closeModal);
    closeBtn.addEventListener("click", closeModal);
    document.addEventListener("keydown", onKeyDown);
    backdrop.addEventListener("click", onBackdropClick);

    const printBtn = backdrop.querySelector("#modalPrintBtn");
    if (printBtn) {
      printBtn.addEventListener("click", () => global.print());
    }
  }

  /* ---- Shared Header & Navigation Shell ---- */
  function initNavigation() {
    const navToggle = document.getElementById("navToggle");
    const siteNav = document.getElementById("siteNav");

    addNavigationIcons();

    if (navToggle && siteNav) {
      navToggle.addEventListener("click", () => {
        const isOpen = siteNav.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", String(isOpen));
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && siteNav.classList.contains("is-open")) {
          siteNav.classList.remove("is-open");
          navToggle.setAttribute("aria-expanded", "false");
          navToggle.focus();
        }
      });
    }

    // Highlight active public navigation item
    const currentFile = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav-links a").forEach((link) => {
      const href = link.getAttribute("href") || "";
      if (href === currentFile || (currentFile === "" && href === "index.html")) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
      }
    });

    applyTheme();
    renderNavSession();
    updateCurrencyDisplays();
    if (!document.getElementById("navSessionActions")) {
      addThemeToggle(document.querySelector(".header-inner"));
    }
  }

  function initHomeScrollLinks() {
    document.querySelectorAll("[data-scroll-next]").forEach((scrollLink) => {
      const target = document.querySelector(scrollLink.getAttribute("href"));
      if (!target) return;

      scrollLink.addEventListener("click", (event) => {
        event.preventDefault();
        global.history.pushState(null, "", `#${target.id}`);
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  function renderNavSession() {
    const navActions = document.getElementById("navSessionActions");
    if (!navActions || !global.HotelStorage) return;

    const session = global.HotelStorage.getSession();
    if (session) {
      const firstName = escapeHtml(session.fullName.split(" ")[0]);
      navActions.innerHTML = `
        <a href="${resolvePath("my-reservations.html")}" class="session-pill" title="Customer Portal">
          <span class="session-dot" aria-hidden="true"></span>
          <span>${firstName}</span>
        </a>
        <a href="${resolvePath("admin/login.html")}" class="btn btn-outline btn-sm">Admin Demo</a>
        <button type="button" id="navSignOutBtn" class="btn btn-outline btn-sm">Sign Out</button>
      `;
      const signOutBtn = document.getElementById("navSignOutBtn");
      signOutBtn.addEventListener("click", () => {
        global.HotelStorage.clearSession();
        showToast("Signed out of demo customer account.", "info");
        renderNavSession();
        document.dispatchEvent(new CustomEvent("hotel:sessionChanged"));
      });
    } else {
      navActions.innerHTML = `
        <a href="${resolvePath("login.html")}" class="btn btn-outline btn-sm">Sign In</a>
        <a href="${resolvePath("register.html")}" class="btn btn-primary btn-sm">Register</a>
        <a href="${resolvePath("admin/login.html")}" class="btn btn-gold btn-sm">Admin</a>
      `;
    }
    addCurrencySelector(navActions);
    navActions.querySelectorAll("a, button").forEach((action) => {
      if (action.classList.contains("theme-toggle") || action.querySelector(".header-icon")) return;
      const label = action.textContent.trim().toLowerCase();
      const iconName = label.indexOf("admin") !== -1 ? "admin" :
        label.indexOf("sign") !== -1 || label.indexOf("guest") !== -1 ||
        label.indexOf("register") !== -1 ? "user" : null;
      if (iconName) action.prepend(createHeaderIcon(iconName));
    });
    addThemeToggle(
      navActions,
      undefined,
      navActions.querySelector('a[href*="admin/login.html"]')
    );
  }

  function initFooterReset() {
    document.querySelectorAll("[data-reset-demo]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const confirmed = await confirmAction({
          title: "Reset Demonstration Data",
          message:
            "This restores sample rooms, bookings (including HB-2026-0001), and guest accounts in your browser Local Storage. Continue?",
          confirmLabel: "Reset Data",
          danger: true
        });
        if (!confirmed) return;
        global.HotelStorage.resetAllData();
        showToast("Sample prototype data restored.", "success");
        global.setTimeout(() => global.location.reload(), 500);
      });
    });
  }

  function initContactPage() {
    const form = document.getElementById("contactForm");
    if (!form) return;

    const nameEl = document.getElementById("contactName");
    const emailEl = document.getElementById("contactEmail");
    const subjectEl = document.getElementById("contactSubject");
    const messageEl = document.getElementById("contactMessage");
    const successBanner = document.getElementById("contactSuccessAlert");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      clearFormErrors(form);
      if (successBanner) successBanner.classList.add("d-none");

      const name = nameEl.value.trim();
      const email = emailEl.value.trim();
      const subject = subjectEl.value.trim();
      const message = messageEl.value.trim();
      let hasError = false;

      if (name.length < 2) {
        setFieldError(nameEl, "Please enter your name.");
        hasError = true;
      }
      if (!isValidEmail(email)) {
        setFieldError(emailEl, "Please enter a valid email address.");
        hasError = true;
      }
      if (subject.length < 3) {
        setFieldError(subjectEl, "Please provide a brief inquiry subject.");
        hasError = true;
      }
      if (message.length < 10) {
        setFieldError(messageEl, "Please enter at least 10 characters in your message.");
        hasError = true;
      }

      if (hasError) return;

      global.HotelStorage.addMessage({
        id: `MSG-${Date.now().toString().slice(-5)}`,
        name,
        email,
        subject,
        message,
        status: "Unread",
        createdAt: new Date().toISOString()
      });

      form.reset();
      if (successBanner) {
        successBanner.classList.remove("d-none");
      }
      showToast("Inquiry saved in Local Storage for Admin review.", "success");
    });
  }

  function initGalleryPage() {
    const grid = document.getElementById("galleryGrid");
    if (!grid) return;

    const filterButtons = document.querySelectorAll("[data-gallery-filter]");
    const items = Array.from(grid.querySelectorAll(".gallery-item"));
    const countBanner = document.getElementById("galleryCountLabel");

    function getVisibleItems() {
      return items.filter((item) => !item.classList.contains("d-none"));
    }

    function updateGalleryCount() {
      if (!countBanner) return;
      const visible = getVisibleItems().length;
      countBanner.textContent = `Showing ${visible} of ${items.length} architectural hotel & modern house visuals`;
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const category = btn.dataset.galleryFilter;
        items.forEach((item) => {
          const match = category === "all" || item.dataset.category === category;
          item.classList.toggle("d-none", !match);
        });
        updateGalleryCount();
      });
    });

    function openGalleryIndex(visibleList, currentIndex) {
      const item = visibleList[currentIndex];
      if (!item) return;
      const img = item.querySelector("img");
      const title = item.querySelector("strong")?.textContent || "Hotel Photo";
      const caption = item.querySelector(".gallery-caption > span")?.innerHTML || "";
      if (!img) return;

      showDetailModal({
        title: `${title} (${currentIndex + 1} / ${visibleList.length})`,
        bodyHtml: `
          <img src="${escapeHtml(img.getAttribute("src"))}" alt="${escapeHtml(
          img.getAttribute("alt")
        )}" style="width:100%; aspect-ratio:4/3; object-fit:cover; border-radius:10px; margin-bottom:0.85rem;">
          <p class="mb-0 text-muted">${caption}</p>
          <div class="lightbox-nav">
            <button type="button" class="btn btn-outline btn-sm" id="galleryPrevBtn">&larr; Previous</button>
            <span class="text-small text-muted">Use arrow keys to browse</span>
            <button type="button" class="btn btn-outline btn-sm" id="galleryNextBtn">Next &rarr;</button>
          </div>
        `
      });
      updateCurrencyDisplays();

      const prevBtn = document.getElementById("galleryPrevBtn");
      const nextBtn = document.getElementById("galleryNextBtn");
      const goPrev = () => openGalleryIndex(visibleList, (currentIndex - 1 + visibleList.length) % visibleList.length);
      const goNext = () => openGalleryIndex(visibleList, (currentIndex + 1) % visibleList.length);

      if (prevBtn) prevBtn.addEventListener("click", goPrev);
      if (nextBtn) nextBtn.addEventListener("click", goNext);

      const modalBackdrop = document.getElementById("appModalBackdrop");
      const onArrow = (ev) => {
        if (!modalBackdrop || !modalBackdrop.classList.contains("is-open")) {
          document.removeEventListener("keydown", onArrow);
          return;
        }
        if (ev.key === "ArrowLeft") {
          ev.preventDefault();
          document.removeEventListener("keydown", onArrow);
          goPrev();
        } else if (ev.key === "ArrowRight") {
          ev.preventDefault();
          document.removeEventListener("keydown", onArrow);
          goNext();
        }
      };
      document.addEventListener("keydown", onArrow);
    }

    items.forEach((item) => {
      const triggerModal = () => {
        const visibleList = getVisibleItems();
        const idx = Math.max(0, visibleList.indexOf(item));
        openGalleryIndex(visibleList, idx);
      };

      item.addEventListener("click", triggerModal);
      item.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerModal();
        }
      });
    });

    updateGalleryCount();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initHomeScrollLinks();
    initFooterReset();
    initContactPage();
    initGalleryPage();
  });

  global.HotelApp = Object.freeze({
    resolvePath,
    escapeHtml,
    formatCurrency,
    formatCurrencyText,
    addCurrencySelector,
    addThemeToggle,
    parseIsoDateUtc,
    getTodayIso,
    addDaysToIso,
    formatDisplayDate,
    calculateNights,
    validateDateRange,
    datesOverlap,
    isRoomAvailable,
    isValidEmail,
    isValidPhone,
    getStatusBadgeHtml,
    setFieldError,
    clearFieldError,
    clearFormErrors,
    showToast,
    confirmAction,
    showDetailModal,
    renderNavSession
  });
})(window);
