/**
 * booking.js — Reservation form validation, cost breakdown calculation,
 * confirmation voucher generation, and Customer Portal (My Reservations & History).
 */
(function (global) {
  "use strict";

  const App = global.HotelApp;
  const Storage = global.HotelStorage;

  /** Optional add-on services shown separately from Estimated Room Charge (Business Rule 2.7). */
  const ADDON_CATALOG = [
    {
      id: "airport_pickup",
      label: "Airport Transfer (Bole International)",
      price: 900
    },
    {
      id: "late_checkout",
      label: "Late Check-Out Package (until 16:00)",
      price: 600
    },
    {
      id: "spa_pass",
      label: "Courtyard Wellness & Spa Day Pass",
      price: 1200
    }
  ];

  /** Build reusable confirmation / voucher markup shared by booking, customer, and admin views. */
  function buildVoucherHtml(booking) {
    const addonsList = (booking.addons || []).length
      ? booking.addons
          .map(
            (a) => `
          <div class="cost-row">
            <span>Optional Service: ${App.escapeHtml(a.label)}</span>
            <span>${App.formatCurrency(a.price)}</span>
          </div>`
          )
          .join("")
      : `<div class="cost-row"><span class="text-muted">Optional Add-on Services</span><span>${App.formatCurrency(
          0
        )}</span></div>`;

    return `
      <div>
        <div class="flex-between mb-2">
          <div>
            <span class="meta-label">Reservation Reference</span>
            <strong style="font-family: Consolas, monospace; font-size: 1.15rem;">${App.escapeHtml(
              booking.id
            )}</strong>
          </div>
          ${App.getStatusBadgeHtml(booking.status)}
        </div>

        <div class="grid-2 mb-2">
          <div>
            <span class="meta-label">Guest Name</span>
            <p class="mb-1"><strong>${App.escapeHtml(booking.guestName)}</strong></p>
            <span class="meta-label">Contact</span>
            <p class="text-small mb-0">${App.escapeHtml(booking.guestEmail)} &middot; ${App.escapeHtml(
      booking.guestPhone
    )}</p>
          </div>
          <div>
            <span class="meta-label">Assigned Room</span>
            <p class="mb-1"><strong>${App.escapeHtml(booking.roomId)} &ndash; ${App.escapeHtml(
      booking.roomCategory
    )} (${App.escapeHtml(booking.roomName)})</strong></p>
            <span class="meta-label">Stay Schedule</span>
            <p class="text-small mb-0">${App.formatDisplayDate(booking.checkIn)} to ${App.formatDisplayDate(
      booking.checkOut
    )} (${booking.nights} night${booking.nights > 1 ? "s" : ""}, ${booking.guests} guest${
      booking.guests > 1 ? "s" : ""
    })</p>
          </div>
        </div>

        ${
          booking.specialRequests
            ? `<p class="text-small text-muted mb-2"><strong>Special Requests:</strong> ${App.escapeHtml(
                booking.specialRequests
              )}</p>`
            : ""
        }

        <div class="cost-breakdown">
          <div class="cost-row">
            <span>Estimated Room Charge (${booking.nights} night${booking.nights > 1 ? "s" : ""} &times; ${App.formatCurrency(
      booking.nightlyRate
    )})</span>
            <strong>${App.formatCurrency(booking.roomSubtotal)}</strong>
          </div>
          ${addonsList}
          <div class="cost-row total">
            <span>Estimated Total (Demo)</span>
            <span>${App.formatCurrency(booking.estimatedTotal)}</span>
          </div>
        </div>
      </div>
    `;
  }

  /* ---- Booking Submission Page ---- */
  function initBookingPage() {
    const form = document.getElementById("bookingForm");
    if (!form) return;

    const roomSelect = document.getElementById("bookingRoomId");
    const checkInEl = document.getElementById("bookingCheckIn");
    const checkOutEl = document.getElementById("bookingCheckOut");
    const guestsEl = document.getElementById("bookingGuests");
    const guestNameEl = document.getElementById("guestName");
    const guestEmailEl = document.getElementById("guestEmail");
    const guestPhoneEl = document.getElementById("guestPhone");
    const requestsEl = document.getElementById("specialRequests");
    const confirmTermsEl = document.getElementById("bookingConfirmTerms");
    const addonsWrap = document.getElementById("addonsContainer");
    const availBanner = document.getElementById("bookingAvailabilityBanner");
    const errorBanner = document.getElementById("bookingFormAlert");
    const summaryCard = document.getElementById("bookingSummaryPanel");
    const formSection = document.getElementById("bookingFormSection");
    const confirmationSection = document.getElementById("bookingConfirmationSection");

    const params = new URLSearchParams(global.location.search);
    const today = App.getTodayIso();
    checkInEl.min = today;
    checkOutEl.min = App.addDaysToIso(today, 1);

    const allRooms = Storage.getRooms();
    const activeRooms = allRooms.filter((r) => r.active);

    if (activeRooms.length === 0) {
      roomSelect.innerHTML = `<option value="">No active rooms available</option>`;
      availBanner.className = "alert alert-warning";
      availBanner.textContent =
        "All rooms are currently marked inactive in Admin Rooms. Enable at least one room to create a booking.";
      return;
    }

    roomSelect.innerHTML = activeRooms
      .map((r) => {
        const optionPrefix = `${r.id} - ${r.name} (${r.category}, Max ${r.capacity}, `;
        return `<option value="${App.escapeHtml(r.id)}" data-etb="${r.nightlyRate}" data-currency-prefix="${App.escapeHtml(
          optionPrefix
        )}" data-currency-suffix="/night">${App.escapeHtml(optionPrefix)}${App.formatCurrencyText(
          r.nightlyRate
        )}/night</option>`;
      })
      .join("");

    // Pre-fill URL parameters
    const requestedRoomId = params.get("roomId");
    if (requestedRoomId) {
      const requestedRoom = allRooms.find((r) => r.id === requestedRoomId);
      if (requestedRoom && !requestedRoom.active) {
        availBanner.className = "alert alert-warning";
        availBanner.textContent = `Room ${requestedRoom.id} is currently inactive and cannot be reserved.`;
        availBanner.classList.remove("d-none");
      } else if (requestedRoom && requestedRoom.active) {
        roomSelect.value = requestedRoom.id;
      }
    }

    checkInEl.value = params.get("checkIn") || App.addDaysToIso(today, 2);
    checkOutEl.value = params.get("checkOut") || App.addDaysToIso(today, 5);
    guestsEl.value = params.get("guests") || "1";

    // Pre-fill logged-in demo customer details if present
    const session = Storage.getSession();
    if (session) {
      guestNameEl.value = session.fullName;
      guestEmailEl.value = session.email;
      guestPhoneEl.value = session.phone || "";
    }

    // Render optional add-on services
    addonsWrap.innerHTML = ADDON_CATALOG.map(
      (addon) => `
      <label class="addon-option" for="addon_${addon.id}">
        <span class="addon-left">
          <input type="checkbox" id="addon_${addon.id}" name="addons" value="${addon.id}">
          <span>${App.escapeHtml(addon.label)}</span>
        </span>
        <strong>+${App.formatCurrency(addon.price)}</strong>
      </label>
    `
    ).join("");

    function getSelectedAddons() {
      const checked = Array.from(form.querySelectorAll('input[name="addons"]:checked')).map((el) => el.value);
      return ADDON_CATALOG.filter((a) => checked.includes(a.id));
    }

    function updateSummaryAndAvailability() {
      const room = Storage.getRoomById(roomSelect.value);
      const checkIn = checkInEl.value;
      const checkOut = checkOutEl.value;
      const guests = Number(guestsEl.value);
      const addons = getSelectedAddons();
      const addonsTotal = addons.reduce((sum, item) => sum + item.price, 0);

      if (!room) {
        summaryCard.innerHTML = `<p class="text-muted">Select an active room to preview booking costs.</p>`;
        return { ready: false };
      }

      guestsEl.max = String(room.capacity);
      const capacityHint = document.getElementById("guestsCapacityHint");
      if (capacityHint) {
        capacityHint.textContent = `Maximum occupancy for ${room.name}: ${room.capacity} guest${
          room.capacity > 1 ? "s" : ""
        }.`;
      }

      const dateCheck = App.validateDateRange(checkIn, checkOut);
      const nights = dateCheck.valid ? dateCheck.nights : 0;
      const roomSubtotal = nights > 0 ? room.nightlyRate * nights : 0;
      const estimatedTotal = roomSubtotal + addonsTotal;

      // Update live availability alert
      if (!dateCheck.valid) {
        availBanner.className = "alert alert-warning";
        availBanner.textContent = dateCheck.message;
        availBanner.classList.remove("d-none");
      } else {
        const availability = App.isRoomAvailable(room, checkIn, checkOut, Storage.getBookings());
        if (!availability.available) {
          availBanner.className = "alert alert-danger";
          availBanner.textContent = `Room unavailable: ${availability.reason}`;
          availBanner.classList.remove("d-none");
        } else {
          availBanner.className = "alert alert-success";
          availBanner.textContent = `Room ${room.id} is available for ${nights} night${nights > 1 ? "s" : ""}.`;
          availBanner.classList.remove("d-none");
        }
      }

      summaryCard.innerHTML = `
        <img src="${App.resolvePath(App.escapeHtml(room.image))}" alt="${App.escapeHtml(
        room.name
      )}" style="width:100%; aspect-ratio:16/10; object-fit:cover; border-radius:8px; margin-bottom:1rem;">
        <div class="flex-between mb-1">
          <span class="room-category-tag">${App.escapeHtml(room.category)}</span>
          <span class="text-small text-muted">Room ${App.escapeHtml(room.number)} &middot; Max ${
        room.capacity
      } guests</span>
        </div>
        <h3 class="mb-1">${App.escapeHtml(room.name)}</h3>
        <p class="text-small text-muted mb-2">${
          dateCheck.valid
            ? `${App.formatDisplayDate(checkIn)} &rarr; ${App.formatDisplayDate(checkOut)} (${nights} night${
                nights > 1 ? "s" : ""
              })`
            : "Select valid check-in and check-out dates"
        }</p>

        <div class="cost-breakdown">
          <div class="cost-row">
            <span>Nightly Rate</span>
            <span>${App.formatCurrency(room.nightlyRate)}</span>
          </div>
          <div class="cost-row">
            <span>Estimated Room Charge (${nights} night${nights === 1 ? "" : "s"})</span>
            <strong>${App.formatCurrency(roomSubtotal)}</strong>
          </div>
          <div class="cost-row">
            <span>Optional Services (shown separately)</span>
            <span>${App.formatCurrency(addonsTotal)}</span>
          </div>
          <div class="cost-row total">
            <span>Estimated Total (Demo)</span>
            <span>${App.formatCurrency(estimatedTotal)}</span>
          </div>
        </div>
        <p class="text-small text-muted mt-2 mb-0">
          Estimated room charge = Nightly rate &times; Nights. No real payment is collected in this prototype.
        </p>
      `;

      return { room, dateCheck, nights, guests, addons, addonsTotal, roomSubtotal, estimatedTotal };
    }

    form.addEventListener("input", updateSummaryAndAvailability);
    form.addEventListener("change", updateSummaryAndAvailability);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      App.clearFormErrors(form);
      errorBanner.classList.add("d-none");

      const room = Storage.getRoomById(roomSelect.value);
      const checkIn = checkInEl.value;
      const checkOut = checkOutEl.value;
      const guests = Number(guestsEl.value);
      const guestName = guestNameEl.value.trim();
      const guestEmail = guestEmailEl.value.trim();
      const guestPhone = guestPhoneEl.value.trim();
      const specialRequests = requestsEl.value.trim();

      const errors = [];

      if (!room || !room.active) {
        App.setFieldError(roomSelect, "Please select an active, available room.");
        errors.push("Selected room is unavailable or inactive.");
      }

      const dateCheck = App.validateDateRange(checkIn, checkOut);
      if (!dateCheck.valid) {
        App.setFieldError(checkOutEl, dateCheck.message);
        errors.push(dateCheck.message);
      }

      if (!Number.isInteger(guests) || guests < 1) {
        App.setFieldError(guestsEl, "Guest count must be a positive whole number.");
        errors.push("Invalid guest count.");
      } else if (room && guests > room.capacity) {
        const capMsg = `Guest count (${guests}) exceeds maximum capacity of ${room.capacity} for ${room.name}.`;
        App.setFieldError(guestsEl, capMsg);
        errors.push(capMsg);
      }

      if (guestName.length < 2) {
        App.setFieldError(guestNameEl, "Please enter the primary guest's full name.");
        errors.push("Guest full name is required.");
      }

      if (!App.isValidEmail(guestEmail)) {
        App.setFieldError(guestEmailEl, "Please enter a valid email address.");
        errors.push("Valid email address is required.");
      }

      if (!App.isValidPhone(guestPhone)) {
        App.setFieldError(guestPhoneEl, "Please enter a valid phone number (7-15 digits).");
        errors.push("Valid phone number is required.");
      }

      if (confirmTermsEl && !confirmTermsEl.checked) {
        App.setFieldError(confirmTermsEl, "Please confirm that you understand this is a prototype booking.");
        errors.push("Prototype confirmation checkbox is required.");
      }

      // Check overlapping reservations if room and dates are valid
      if (room && room.active && dateCheck.valid) {
        const availability = App.isRoomAvailable(room, checkIn, checkOut, Storage.getBookings());
        if (!availability.available) {
          App.setFieldError(checkInEl, "Selected dates conflict with an active reservation.");
          errors.push(availability.reason);
        }
      }

      if (errors.length > 0) {
        errorBanner.textContent = errors[0];
        errorBanner.classList.remove("d-none");
        errorBanner.scrollIntoView({ behavior: "smooth", block: "nearest" });
        return;
      }

      const addons = getSelectedAddons();
      const addonsTotal = addons.reduce((sum, item) => sum + item.price, 0);
      const roomSubtotal = room.nightlyRate * dateCheck.nights;
      const estimatedTotal = roomSubtotal + addonsTotal;
      const currentSession = Storage.getSession();

      const newBooking = {
        id: Storage.generateBookingReference(),
        roomId: room.id,
        roomNumber: room.number,
        roomCategory: room.category,
        roomName: room.name,
        customerId: currentSession ? currentSession.id : "WALKIN-DEMO",
        guestName,
        guestEmail,
        guestPhone,
        checkIn,
        checkOut,
        nights: dateCheck.nights,
        guests,
        nightlyRate: room.nightlyRate,
        roomSubtotal,
        addons,
        addonsTotal,
        estimatedTotal,
        specialRequests,
        status: "Confirmed",
        createdAt: new Date().toISOString()
      };

      Storage.addBooking(newBooking);
      App.showToast(`Reservation ${newBooking.id} confirmed in Local Storage!`, "success");

      // Display Confirmation Voucher
      formSection.classList.add("d-none");
      confirmationSection.classList.remove("d-none");
      confirmationSection.innerHTML = `
        <div class="confirmation-card">
          <div class="text-center">
            <span class="status-badge status-confirmed mb-1">Confirmed (Prototype Demo)</span>
            <h2 class="mb-1">Reservation Confirmation</h2>
            <p class="text-muted">Your demonstration booking record has been saved to this browser's Local Storage.</p>
          </div>

          <div class="booking-ref-box">
            <span class="meta-label">Unique Booking Reference</span>
            <div class="booking-ref-code">${App.escapeHtml(newBooking.id)}</div>
          </div>

          ${buildVoucherHtml(newBooking)}

          <div class="flex-between mt-3 no-print">
            <button type="button" id="printVoucherBtn" class="btn btn-outline">Print Confirmation</button>
            <div style="display:flex; gap:0.65rem; flex-wrap:wrap;">
              <a href="rooms.html" class="btn btn-outline">Book Another Room</a>
              <a href="my-reservations.html" class="btn btn-primary">View My Reservations</a>
            </div>
          </div>
        </div>
      `;

      document.getElementById("printVoucherBtn").addEventListener("click", () => global.print());
      confirmationSection.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    updateSummaryAndAvailability();
  }

  /* ---- Customer Portal: My Reservations, History & Profile ---- */
  function initMyReservationsPage() {
    const portalRoot = document.getElementById("myReservationsPage");
    if (!portalRoot) return;

    const listContainer = document.getElementById("reservationsListContainer");
    const profilePanel = document.getElementById("customerProfilePanel");
    const tabButtons = document.querySelectorAll("[data-portal-tab]");
    const searchInput = document.getElementById("reservationSearchInput");
    const statusFilter = document.getElementById("reservationStatusFilter");
    const scopeSelect = document.getElementById("reservationScopeSelect");
    const filtersToolbar = document.getElementById("reservationsFilterBar");
    const authNotice = document.getElementById("portalAuthNotice");

    let activeTab = "active"; // active | history | profile

    function renderProfileTab() {
      const session = Storage.getSession();
      if (!session) {
        profilePanel.innerHTML = `
          <div class="card">
            <h3>Guest Session Not Active</h3>
            <p class="text-muted">Sign in with a demonstration customer account to filter reservations by your profile, or continue viewing all bookings stored in this browser.</p>
            <div style="display:flex; gap:0.75rem; flex-wrap:wrap;">
              <a href="login.html?redirect=my-reservations.html" class="btn btn-primary">Sign In (Demo)</a>
              <a href="register.html?redirect=my-reservations.html" class="btn btn-outline">Create Demo Account</a>
            </div>
          </div>
        `;
        return;
      }

      const myCount = Storage.getBookings().filter(
        (b) => b.customerId === session.id || b.guestEmail.toLowerCase() === session.email.toLowerCase()
      ).length;

      profilePanel.innerHTML = `
        <div class="card">
          <div class="flex-between mb-2">
            <div>
              <span class="section-eyebrow">Simulated Customer Profile</span>
              <h3 class="mb-0">${App.escapeHtml(session.fullName)}</h3>
            </div>
            <span class="status-badge status-confirmed">Signed In (Demo)</span>
          </div>
          <div class="grid-3 mt-2">
            <div>
              <span class="meta-label">Customer ID</span>
              <strong>${App.escapeHtml(session.id)}</strong>
            </div>
            <div>
              <span class="meta-label">Email Address</span>
              <strong>${App.escapeHtml(session.email)}</strong>
            </div>
            <div>
              <span class="meta-label">Phone Number</span>
              <strong>${App.escapeHtml(session.phone || "Not provided")}</strong>
            </div>
          </div>
          <p class="text-small text-muted mt-3 mb-0">
            Associated reservations in this browser: <strong>${myCount}</strong>. Note: Browser session state is simulated in Local Storage.
          </p>
        </div>
      `;
    }

    function renderReservations() {
      const session = Storage.getSession();
      if (authNotice) {
        if (session) {
          authNotice.className = "alert alert-info mb-3";
          authNotice.innerHTML = `<span>Signed in as <strong>${App.escapeHtml(
            session.fullName
          )}</strong> (${App.escapeHtml(session.email)}).</span>`;
        } else {
          authNotice.className = "alert alert-warning mb-3";
          authNotice.innerHTML = `<span>Viewing all prototype bookings stored in this browser. <a href="login.html?redirect=my-reservations.html"><strong>Sign in</strong></a> to link bookings to your customer profile.</span>`;
        }
      }

      if (activeTab === "profile") {
        listContainer.classList.add("d-none");
        filtersToolbar.classList.add("d-none");
        profilePanel.classList.remove("d-none");
        renderProfileTab();
        return;
      }

      listContainer.classList.remove("d-none");
      filtersToolbar.classList.remove("d-none");
      profilePanel.classList.add("d-none");

      const query = searchInput.value.trim().toLowerCase();
      const statusVal = statusFilter.value;
      const scopeVal = scopeSelect ? scopeSelect.value : "all";

      let bookings = Storage.getBookings();

      if (session && scopeVal === "mine") {
        bookings = bookings.filter(
          (b) => b.customerId === session.id || b.guestEmail.toLowerCase() === session.email.toLowerCase()
        );
      }

      if (activeTab === "active") {
        bookings = bookings.filter((b) => b.status === "Confirmed" || b.status === "Pending");
      }

      if (statusVal !== "All") {
        bookings = bookings.filter((b) => b.status === statusVal);
      }

      if (query) {
        bookings = bookings.filter((b) =>
          [b.id, b.roomId, b.roomName, b.roomCategory, b.guestName, b.guestEmail]
            .join(" ")
            .toLowerCase()
            .includes(query)
        );
      }

      if (bookings.length === 0) {
        listContainer.innerHTML = `
          <div class="empty-state">
            <h3>No Reservations Match Your View</h3>
            <p>You can browse available rooms and submit a new demonstration booking at any time.</p>
            <a href="rooms.html" class="btn btn-primary mt-2">Explore Rooms</a>
          </div>
        `;
        return;
      }

      listContainer.innerHTML = bookings
        .map((b) => {
          const canCancel = b.status === "Confirmed" || b.status === "Pending";
          return `
          <article class="reservation-card">
            <div class="reservation-header">
              <div>
                <span class="meta-label">Booking Reference</span>
                <strong style="font-family: Consolas, monospace; font-size: 1.08rem;">${App.escapeHtml(
                  b.id
                )}</strong>
                <span class="text-small text-muted"> &middot; ${App.escapeHtml(b.guestName)}</span>
              </div>
              <div style="display:flex; align-items:center; gap:0.65rem;">
                ${App.getStatusBadgeHtml(b.status)}
              </div>
            </div>

            <div class="reservation-meta-grid">
              <div>
                <span class="meta-label">Room</span>
                <span class="meta-value">${App.escapeHtml(b.roomId)} &ndash; ${App.escapeHtml(b.roomCategory)}</span>
              </div>
              <div>
                <span class="meta-label">Dates</span>
                <span class="meta-value">${App.formatDisplayDate(b.checkIn)} &rarr; ${App.formatDisplayDate(
            b.checkOut
          )}</span>
              </div>
              <div>
                <span class="meta-label">Duration &amp; Guests</span>
                <span class="meta-value">${b.nights} night${b.nights > 1 ? "s" : ""} &middot; ${b.guests} guest${
            b.guests > 1 ? "s" : ""
          }</span>
              </div>
              <div>
                <span class="meta-label">Estimated Total</span>
                <span class="meta-value" style="color: var(--color-forest);">${App.formatCurrency(
                  b.estimatedTotal
                )}</span>
              </div>
            </div>

            <div class="flex-between">
              <span class="text-small text-muted">
                Room subtotal: ${App.formatCurrency(b.roomSubtotal)}${
            b.addonsTotal > 0 ? ` + Optional services: ${App.formatCurrency(b.addonsTotal)}` : ""
          }
              </span>
              <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
                <button type="button" class="btn btn-outline btn-sm" data-view-booking="${App.escapeHtml(
                  b.id
                )}">View Summary</button>
                ${
                  canCancel
                    ? `<button type="button" class="btn btn-danger btn-sm" data-cancel-booking="${App.escapeHtml(
                        b.id
                      )}">Cancel Booking</button>`
                    : ""
                }
              </div>
            </div>
          </article>
        `;
        })
        .join("");

      listContainer.querySelectorAll("[data-view-booking]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const booking = Storage.getBookingById(btn.dataset.viewBooking);
          if (!booking) return;
          App.showDetailModal({
            title: `Reservation Summary (${booking.id})`,
            bodyHtml: buildVoucherHtml(booking),
            printButton: true
          });
        });
      });

      listContainer.querySelectorAll("[data-cancel-booking]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const bookingId = btn.dataset.cancelBooking;
          const confirmed = await App.confirmAction({
            title: "Cancel Demonstration Booking",
            message: `Are you sure you want to cancel reservation ${bookingId}? Its status will change to Cancelled and the dates will be released.`,
            confirmLabel: "Yes, Cancel Booking",
            cancelLabel: "Keep Booking",
            danger: true
          });
          if (!confirmed) return;

          Storage.updateBookingStatus(bookingId, "Cancelled", "Cancelled via My Reservations portal");
          App.showToast(`Reservation ${bookingId} status updated to Cancelled.`, "warning");
          renderReservations();
        });
      });
    }

    tabButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        tabButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeTab = btn.dataset.portalTab;
        if (activeTab === "active") statusFilter.value = "All";
        renderReservations();
      });
    });

    [searchInput, statusFilter, scopeSelect].forEach((el) => {
      if (!el) return;
      el.addEventListener("input", renderReservations);
      el.addEventListener("change", renderReservations);
    });

    document.addEventListener("hotel:sessionChanged", renderReservations);
    renderReservations();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initBookingPage();
    initMyReservationsPage();
  });

  global.HotelBooking = Object.freeze({
    ADDON_CATALOG,
    buildVoucherHtml
  });
})(window);
