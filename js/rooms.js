/**
 * rooms.js — Room discovery, search form handling, availability filtering,
 * shared room card renderer, and room details page controller.
 */
(function (global) {
  "use strict";

  const App = global.HotelApp;
  const Storage = global.HotelStorage;

  /** Build reusable room card HTML with optional date-based availability status. */
  function createRoomCardHtml(room, context = {}) {
    const { checkIn = "", checkOut = "", guests = 1, availability = null } = context;
    const isAvailable = room.active && (!availability || availability.available);

    const statusBadge = !room.active
      ? App.getStatusBadgeHtml("Inactive")
      : availability
      ? App.getStatusBadgeHtml(availability.available ? "Available" : "Unavailable")
      : App.getStatusBadgeHtml("Available");

    const queryParams = new URLSearchParams({ id: room.id });
    if (checkIn) queryParams.set("checkIn", checkIn);
    if (checkOut) queryParams.set("checkOut", checkOut);
    if (guests) queryParams.set("guests", String(guests));

    const bookParams = new URLSearchParams({ roomId: room.id });
    if (checkIn) bookParams.set("checkIn", checkIn);
    if (checkOut) bookParams.set("checkOut", checkOut);
    if (guests) bookParams.set("guests", String(guests));

    const facilitiesHtml = (room.facilities || [])
      .slice(0, 4)
      .map((item) => `<span class="chip">${App.escapeHtml(item)}</span>`)
      .join("");

    const actionButton = isAvailable
      ? `<a href="booking.html?${bookParams.toString()}" class="btn btn-primary btn-sm">Book Now</a>`
      : `<button type="button" class="btn btn-outline btn-sm" disabled title="${App.escapeHtml(
          availability ? availability.reason : "Room unavailable"
        )}">Unavailable</button>`;

    const galleryCount = Array.isArray(room.gallery) && room.gallery.length > 1 ? room.gallery.length : 0;

    return `
      <article class="room-card" data-room-id="${App.escapeHtml(room.id)}">
        <div class="room-card-media">
          <img src="${App.resolvePath(App.escapeHtml(room.image))}" alt="${App.escapeHtml(
      room.name
    )} (${App.escapeHtml(room.category)} category)" loading="lazy">
          <div class="room-badge-row">
            <span class="room-category-tag">${App.escapeHtml(room.category)}</span>
            ${statusBadge}
          </div>
          ${galleryCount ? `<span class="room-photo-pill">${galleryCount} Photos</span>` : ""}
        </div>
        <div class="room-card-body">
          <div class="room-card-top">
            <div>
              <h3 class="room-card-title">${App.escapeHtml(room.name)}</h3>
              <p class="room-card-meta">Room ${App.escapeHtml(room.number)} &middot; Up to ${
      room.capacity
    } guest${room.capacity > 1 ? "s" : ""} &middot; ${room.sizeSqm || 30} m&sup2;</p>
            </div>
            <div class="room-price">
              <span class="room-price-amount">${App.formatCurrency(room.nightlyRate)}</span>
              <span class="room-price-unit">per night</span>
            </div>
          </div>
          <p class="text-small text-muted mb-0">${App.escapeHtml(room.description)}</p>
          <div class="facility-chips">${facilitiesHtml}</div>
          ${
            availability && !availability.available
              ? `<p class="text-small mb-0" style="color: var(--color-danger-text);">${App.escapeHtml(
                  availability.reason
                )}</p>`
              : ""
          }
          <div class="room-card-actions">
            <a href="room-details.html?${queryParams.toString()}" class="btn btn-outline btn-sm">View Details</a>
            ${actionButton}
          </div>
        </div>
      </article>
    `;
  }

  /* ---- Home Page: Featured Rooms + Quick Search ---- */
  function initHomePage() {
    const featuredGrid = document.getElementById("featuredRoomsGrid");
    if (featuredGrid) {
      const rooms = Storage.getRooms()
        .filter((r) => r.active && r.featured)
        .slice(0, 6);
      featuredGrid.innerHTML = rooms.map((r) => createRoomCardHtml(r)).join("");
    }

    const reviewsContainer = document.getElementById("homeReviewsGrid");
    if (reviewsContainer) {
      const reviews = Storage.getReviews().slice(0, 3);
      reviewsContainer.innerHTML = reviews
        .map(
          (rev) => `
          <article class="card">
            <div class="flex-between mb-1">
              <strong>${App.escapeHtml(rev.customerName)}</strong>
              <span class="chip">${"&#9733;".repeat(rev.rating)} (${rev.rating}/5)</span>
            </div>
            <p class="text-small text-muted mb-1">${App.escapeHtml(rev.roomCategory)} Room &middot; ${App.formatDisplayDate(
            rev.date
          )}</p>
            <p class="mb-0">${App.escapeHtml(rev.comment)}</p>
          </article>
        `
        )
        .join("");
    }

    const searchForm = document.getElementById("roomSearchForm");
    if (searchForm) {
      const checkInInput = document.getElementById("checkIn");
      const checkOutInput = document.getElementById("checkOut");
      const guestsInput = document.getElementById("guests");
      const categorySelect = document.getElementById("searchCategory");
      const errorBanner = document.getElementById("homeSearchError");

      const today = App.getTodayIso();
      if (checkInInput) {
        checkInInput.min = today;
        if (!checkInInput.value) checkInInput.value = App.addDaysToIso(today, 2);
      }
      if (checkOutInput) {
        checkOutInput.min = App.addDaysToIso(today, 1);
        if (!checkOutInput.value) checkOutInput.value = App.addDaysToIso(today, 5);
      }

      searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        App.clearFormErrors(searchForm);
        if (errorBanner) errorBanner.classList.add("d-none");

        const checkIn = checkInInput.value;
        const checkOut = checkOutInput.value;
        const guests = Number(guestsInput.value);
        const category = categorySelect ? categorySelect.value : "All";

        const dateCheck = App.validateDateRange(checkIn, checkOut);
        if (!dateCheck.valid) {
          App.setFieldError(checkOutInput, dateCheck.message);
          if (errorBanner) {
            errorBanner.textContent = dateCheck.message;
            errorBanner.classList.remove("d-none");
          }
          return;
        }

        if (!Number.isInteger(guests) || guests < 1) {
          App.setFieldError(guestsInput, "Guests must be at least 1.");
          return;
        }

        const params = new URLSearchParams({
          checkIn,
          checkOut,
          guests: String(guests)
        });
        if (category && category !== "All") {
          params.set("category", category);
        }
        global.location.href = `rooms.html?${params.toString()}`;
      });
    }
  }

  /* ---- Rooms Catalog & Filtering Page ---- */
  function initRoomsPage() {
    const grid = document.getElementById("roomsCatalogGrid");
    if (!grid) return;

    const filterForm = document.getElementById("roomsFilterForm");
    const keywordInput = document.getElementById("filterKeyword");
    const categorySelect = document.getElementById("filterCategory");
    const guestsInput = document.getElementById("filterGuests");
    const maxRateInput = document.getElementById("filterMaxRate");
    const checkInInput = document.getElementById("filterCheckIn");
    const checkOutInput = document.getElementById("filterCheckOut");
    const availableOnlyCheckbox = document.getElementById("filterAvailableOnly");
    const sortSelect = document.getElementById("sortRooms");
    const resultsCount = document.getElementById("resultsCount");
    const validationAlert = document.getElementById("roomsValidationAlert");
    const resetBtn = document.getElementById("resetFiltersBtn");

    // Pre-fill from URL parameters
    const params = new URLSearchParams(global.location.search);
    const today = App.getTodayIso();
    checkInInput.min = today;
    checkOutInput.min = App.addDaysToIso(today, 1);

    if (params.get("checkIn")) checkInInput.value = params.get("checkIn");
    if (params.get("checkOut")) checkOutInput.value = params.get("checkOut");
    if (params.get("guests")) guestsInput.value = params.get("guests");
    if (params.get("category")) categorySelect.value = params.get("category");

    function renderCatalog() {
      App.clearFormErrors(filterForm);
      validationAlert.classList.add("d-none");

      const keyword = keywordInput.value.trim().toLowerCase();
      const category = categorySelect.value;
      const minGuests = Number(guestsInput.value) || 1;
      const maxRate = Number(maxRateInput.value) || Infinity;
      const checkIn = checkInInput.value;
      const checkOut = checkOutInput.value;
      const availableOnly = availableOnlyCheckbox.checked;
      const sortBy = sortSelect.value;

      let activeDateRange = null;
      if (checkIn || checkOut) {
        const dateCheck = App.validateDateRange(checkIn, checkOut);
        if (!dateCheck.valid) {
          App.setFieldError(checkOutInput, dateCheck.message);
          validationAlert.textContent = dateCheck.message;
          validationAlert.classList.remove("d-none");
          grid.innerHTML = "";
          resultsCount.textContent = "Please correct the date range to search availability.";
          return;
        }
        activeDateRange = { checkIn, checkOut, nights: dateCheck.nights };
      }

      const bookings = Storage.getBookings();
      const allRooms = Storage.getRooms();

      let mapped = allRooms.map((room) => {
        const availability = activeDateRange
          ? App.isRoomAvailable(room, activeDateRange.checkIn, activeDateRange.checkOut, bookings)
          : room.active
          ? null
          : { available: false, reason: "Marked inactive in administration." };
        return { room, availability };
      });

      mapped = mapped.filter(({ room, availability }) => {
        if (category !== "All" && room.category !== category) return false;
        if (room.capacity < minGuests) return false;
        if (room.nightlyRate > maxRate) return false;
        if (availableOnly && (!room.active || (availability && !availability.available))) {
          return false;
        }
        if (keyword) {
          const haystack = [
            room.id,
            room.number,
            room.name,
            room.category,
            room.description,
            ...(room.facilities || [])
          ]
            .join(" ")
            .toLowerCase();
          if (!haystack.includes(keyword)) return false;
        }
        return true;
      });

      mapped.sort((a, b) => {
        if (sortBy === "price-asc") return a.room.nightlyRate - b.room.nightlyRate;
        if (sortBy === "price-desc") return b.room.nightlyRate - a.room.nightlyRate;
        if (sortBy === "capacity-desc") return b.room.capacity - a.room.capacity;
        return Number(b.room.featured) - Number(a.room.featured);
      });

      const nightText = activeDateRange
        ? ` for ${activeDateRange.nights} night${activeDateRange.nights > 1 ? "s" : ""} (${App.formatDisplayDate(
            activeDateRange.checkIn
          )} – ${App.formatDisplayDate(activeDateRange.checkOut)})`
        : "";

      resultsCount.textContent = `Showing ${mapped.length} room${
        mapped.length === 1 ? "" : "s"
      }${nightText}`;

      if (mapped.length === 0) {
        grid.innerHTML = `
          <div class="empty-state" style="grid-column: 1 / -1;">
            <h3>No Matching Rooms Found</h3>
            <p>Try widening your price ceiling, adjusting guest count, or choosing different check-in and check-out dates.</p>
          </div>
        `;
        return;
      }

      grid.innerHTML = mapped
        .map(({ room, availability }) =>
          createRoomCardHtml(room, {
            checkIn: activeDateRange ? activeDateRange.checkIn : "",
            checkOut: activeDateRange ? activeDateRange.checkOut : "",
            guests: minGuests,
            availability
          })
        )
        .join("");
    }

    filterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      renderCatalog();
    });

    [categorySelect, guestsInput, maxRateInput, availableOnlyCheckbox, sortSelect].forEach((el) => {
      el.addEventListener("change", renderCatalog);
    });
    keywordInput.addEventListener("input", renderCatalog);

    resetBtn.addEventListener("click", () => {
      filterForm.reset();
      sortSelect.value = "featured";
      renderCatalog();
    });

    renderCatalog();
  }

  /* ---- Room Details Page ---- */
  function initRoomDetailsPage() {
    const root = document.getElementById("roomDetailsContainer");
    if (!root) return;

    const params = new URLSearchParams(global.location.search);
    const roomId = params.get("id") || "R102";
    const room = Storage.getRoomById(roomId);

    if (!room) {
      root.innerHTML = `
        <div class="empty-state">
          <h3>Room Not Found</h3>
          <p>The requested room identifier (${App.escapeHtml(roomId)}) is unavailable or may have been removed.</p>
          <a href="rooms.html" class="btn btn-primary mt-2">Browse All Rooms</a>
        </div>
      `;
      return;
    }

    const today = App.getTodayIso();
    const initialCheckIn = params.get("checkIn") || App.addDaysToIso(today, 2);
    const initialCheckOut = params.get("checkOut") || App.addDaysToIso(today, 5);
    const initialGuests = Math.min(Number(params.get("guests")) || 1, room.capacity);

    const reviews = Storage.getReviews().filter((r) => r.roomCategory === room.category);
    const facilitiesHtml = (room.facilities || [])
      .map((f) => `<span class="chip">&#10003; ${App.escapeHtml(f)}</span>`)
      .join("");
    const galleryImages =
      Array.isArray(room.gallery) && room.gallery.length > 0 ? room.gallery : [room.image];
    const thumbsHtml =
      galleryImages.length > 1
        ? `<div class="details-thumbs" role="group" aria-label="Room photo angles">
            ${galleryImages
              .map(
                (src, idx) => `
              <button type="button" class="details-thumb-btn ${idx === 0 ? "active" : ""}" data-detail-thumb="${App.resolvePath(
                  App.escapeHtml(src)
                )}" aria-label="View photo ${idx + 1} of ${App.escapeHtml(room.name)}">
                <img src="${App.resolvePath(App.escapeHtml(src))}" alt="${App.escapeHtml(room.name)} view ${
                  idx + 1
                }" loading="lazy">
              </button>
            `
              )
              .join("")}
          </div>`
        : "";

    root.innerHTML = `
      <div class="details-layout">
        <div>
          <div class="details-gallery mb-3">
            <img id="roomDetailsMainImg" class="details-main-img" src="${App.resolvePath(
              App.escapeHtml(galleryImages[0])
            )}" alt="${App.escapeHtml(room.name)} interior photograph">
            ${thumbsHtml}
          </div>

          <div class="card mb-3">
            <div class="flex-between mb-2">
              <div>
                <span class="section-eyebrow">${App.escapeHtml(room.category)} Category &middot; Room ${App.escapeHtml(
      room.number
    )}</span>
                <h2 class="mb-0">${App.escapeHtml(room.name)}</h2>
              </div>
              ${App.getStatusBadgeHtml(room.active ? "Available" : "Inactive")}
            </div>

            <p>${App.escapeHtml(room.description)}</p>

            <div class="grid-3 mt-2 mb-2">
              <div class="feature-card">
                <span class="meta-label">Max Occupancy</span>
                <strong>${room.capacity} Guest${room.capacity > 1 ? "s" : ""}</strong>
              </div>
              <div class="feature-card">
                <span class="meta-label">Floor &amp; Area</span>
                <strong>${App.escapeHtml(room.floor || "Main Wing")} &middot; ${room.sizeSqm || 30} m&sup2;</strong>
              </div>
              <div class="feature-card">
                <span class="meta-label">Nightly Rate</span>
                <strong>${App.formatCurrency(room.nightlyRate)}</strong>
              </div>
            </div>

            <h3 class="mt-3 mb-1">Included Room Facilities</h3>
            <div class="facility-chips">${facilitiesHtml}</div>
          </div>

          <div class="card">
            <h3 class="mb-2">Recent Guest Impressions (${App.escapeHtml(room.category)})</h3>
            ${
              reviews.length
                ? reviews
                    .map(
                      (rev) => `
                <div style="padding-block: 0.75rem; border-top: 1px solid var(--color-border);">
                  <div class="flex-between">
                    <strong>${App.escapeHtml(rev.customerName)}</strong>
                    <span class="text-small">${"&#9733;".repeat(rev.rating)} (${rev.rating}/5)</span>
                  </div>
                  <p class="text-small text-muted mb-1">${App.formatDisplayDate(rev.date)}</p>
                  <p class="mb-0">${App.escapeHtml(rev.comment)}</p>
                </div>`
                    )
                    .join("")
                : `<p class="text-muted mb-0">No category reviews logged yet in this browser prototype.</p>`
            }
          </div>
        </div>

        <aside class="booking-sidebar-card" aria-label="Quick availability and booking preview">
          <div class="flex-between mb-2">
            <div>
              <span class="meta-label">Rate per Night</span>
              <span class="room-price-amount" style="font-size: 1.5rem;">${App.formatCurrency(room.nightlyRate)}</span>
            </div>
            <span class="chip">Room ${App.escapeHtml(room.id)}</span>
          </div>

          <form id="detailsQuickCheckForm" novalidate>
            <div class="form-group">
              <label for="detailCheckIn">Check-in Date</label>
              <input type="date" id="detailCheckIn" class="form-control" min="${today}" value="${App.escapeHtml(
      initialCheckIn
    )}" required>
              <span id="detailCheckInErr" class="field-error"></span>
            </div>

            <div class="form-group">
              <label for="detailCheckOut">Check-out Date</label>
              <input type="date" id="detailCheckOut" class="form-control" min="${App.addDaysToIso(
                today,
                1
              )}" value="${App.escapeHtml(initialCheckOut)}" required>
              <span id="detailCheckOutErr" class="field-error"></span>
            </div>

            <div class="form-group">
              <label for="detailGuests">Guests (Max ${room.capacity})</label>
              <input type="number" id="detailGuests" class="form-control" min="1" max="${
                room.capacity
              }" value="${initialGuests}" required>
              <span id="detailGuestsErr" class="field-error"></span>
            </div>

            <div id="detailAvailabilityBox" class="alert alert-info mb-2"></div>

            <div id="detailEstimateBox" class="cost-breakdown mb-2"></div>

            <button type="submit" id="proceedBookBtn" class="btn btn-primary btn-lg" style="width: 100%;">
              Book This Room
            </button>
          </form>

          <p class="text-small text-muted mt-2 mb-0">
            Prototype note: Charges are estimated room totals in ETB; no live payment is processed.
          </p>
        </aside>
      </div>
    `;

    const mainDetailImg = document.getElementById("roomDetailsMainImg");
    const thumbButtons = root.querySelectorAll("[data-detail-thumb]");
    if (mainDetailImg && thumbButtons.length > 0) {
      thumbButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          mainDetailImg.src = btn.dataset.detailThumb;
          thumbButtons.forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
        });
      });
    }

    const form = document.getElementById("detailsQuickCheckForm");
    const checkInEl = document.getElementById("detailCheckIn");
    const checkOutEl = document.getElementById("detailCheckOut");
    const guestsEl = document.getElementById("detailGuests");
    const availBox = document.getElementById("detailAvailabilityBox");
    const estimateBox = document.getElementById("detailEstimateBox");
    const bookBtn = document.getElementById("proceedBookBtn");

    function updatePreview() {
      App.clearFormErrors(form);
      const checkIn = checkInEl.value;
      const checkOut = checkOutEl.value;
      const guests = Number(guestsEl.value);

      const dateCheck = App.validateDateRange(checkIn, checkOut);
      if (!dateCheck.valid) {
        availBox.className = "alert alert-danger mb-2";
        availBox.textContent = dateCheck.message;
        estimateBox.innerHTML = "";
        bookBtn.disabled = true;
        return false;
      }

      if (!Number.isInteger(guests) || guests < 1 || guests > room.capacity) {
        availBox.className = "alert alert-danger mb-2";
        availBox.textContent = `Guest count must be between 1 and ${room.capacity} for this room.`;
        App.setFieldError(guestsEl, `Maximum capacity is ${room.capacity} guests.`);
        bookBtn.disabled = true;
        return false;
      }

      const bookings = Storage.getBookings();
      const status = App.isRoomAvailable(room, checkIn, checkOut, bookings);
      const roomTotal = room.nightlyRate * dateCheck.nights;

      estimateBox.innerHTML = `
        <div class="cost-row">
          <span>${App.formatCurrency(room.nightlyRate)} &times; ${dateCheck.nights} night${
        dateCheck.nights > 1 ? "s" : ""
      }</span>
          <strong>${App.formatCurrency(roomTotal)}</strong>
        </div>
        <div class="cost-row total">
          <span>Estimated Room Charge</span>
          <span>${App.formatCurrency(roomTotal)}</span>
        </div>
      `;

      if (!status.available) {
        availBox.className = "alert alert-danger mb-2";
        availBox.textContent = status.reason;
        bookBtn.disabled = true;
        return false;
      }

      availBox.className = "alert alert-success mb-2";
      availBox.textContent = `Available for ${dateCheck.nights} night${dateCheck.nights > 1 ? "s" : ""}.`;
      bookBtn.disabled = false;
      return true;
    }

    [checkInEl, checkOutEl, guestsEl].forEach((el) => {
      el.addEventListener("change", updatePreview);
      el.addEventListener("input", updatePreview);
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!updatePreview()) return;
      const nextParams = new URLSearchParams({
        roomId: room.id,
        checkIn: checkInEl.value,
        checkOut: checkOutEl.value,
        guests: guestsEl.value
      });
      global.location.href = `booking.html?${nextParams.toString()}`;
    });

    updatePreview();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHomePage();
    initRoomsPage();
    initRoomDetailsPage();
  });

  global.HotelRooms = Object.freeze({
    createRoomCardHtml
  });
})(window);
