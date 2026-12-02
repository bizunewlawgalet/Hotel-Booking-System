/**
 * admin.js — Administrator demonstration portal controller:
 * Dashboard Overview, Room Management CRUD, Reservation Management, and Customer/Feedback view.
 */
(function (global) {
  "use strict";

  const App = global.HotelApp;
  const Storage = global.HotelStorage;
  const ADMIN_SESSION_KEY = "hotelAdminSession";
  const ADMIN_EMAIL = "admin@addishorizon.demo";
  const ADMIN_PASSWORD = "admin1234";
  const ADMIN_CURRENCY_FLAG_MARKUP = Object.freeze({
    ETB: '<rect width="24" height="4.67" fill="#078930"/><rect y="4.67" width="24" height="4.66" fill="#FCDD09"/><rect y="9.33" width="24" height="4.67" fill="#DA121A"/><circle cx="12" cy="7" r="3.1" fill="#0F47AF"/><path d="m12 4.8.65 1.5 1.62.12-1.24 1.04.4 1.57L12 8.15l-1.43.88.4-1.57-1.24-1.04 1.62-.12z" fill="#FCDD09"/>',
    USD: '<rect width="24" height="14" fill="#fff"/><path d="M0 0h24v1.08H0zm0 2.15h24v1.08H0zm0 4.3h24v1.08H0zm0 4.3h24v1.08H0zm0 2.17h24V14H0z" fill="#B22234"/><path d="M0 0h10.5v7H0z" fill="#3C3B6E"/><g fill="#fff"><circle cx="2" cy="1.5" r=".35"/><circle cx="5" cy="1.5" r=".35"/><circle cx="8" cy="1.5" r=".35"/><circle cx="3.5" cy="3.4" r=".35"/><circle cx="6.5" cy="3.4" r=".35"/><circle cx="2" cy="5.3" r=".35"/><circle cx="5" cy="5.3" r=".35"/><circle cx="8" cy="5.3" r=".35"/></g>',
    EUR: '<rect width="24" height="14" fill="#003399"/><g fill="#FFCC00"><circle cx="12" cy="3.1" r=".65"/><circle cx="14.6" cy="3.8" r=".65"/><circle cx="16.3" cy="5.7" r=".65"/><circle cx="16.3" cy="8.3" r=".65"/><circle cx="14.6" cy="10.2" r=".65"/><circle cx="12" cy="10.9" r=".65"/><circle cx="9.4" cy="10.2" r=".65"/><circle cx="7.7" cy="8.3" r=".65"/><circle cx="7.7" cy="5.7" r=".65"/><circle cx="9.4" cy="3.8" r=".65"/></g>',
    GBP: '<rect width="24" height="14" fill="#012169"/><path d="m0 0 24 14m0-14L0 14" stroke="#fff" stroke-width="3"/><path d="m0 0 24 14m0-14L0 14" stroke="#C8102E" stroke-width="1"/><path d="M12 0v14M0 7h24" stroke="#fff" stroke-width="4"/><path d="M12 0v14M0 7h24" stroke="#C8102E" stroke-width="2"/>',
    JPY: '<rect width="24" height="14" fill="#fff"/><circle cx="12" cy="7" r="4" fill="#BC002D"/>',
    CAD: '<rect width="24" height="14" fill="#fff"/><path d="M0 0h5v14H0zm19 0h5v14h-5z" fill="#D80621"/><path d="m12 2-1.2 2.2-1.4-.7.6 2-2 .2 1.5 1.5-1.1 1.1 2.3-.1-.4 2.7 1.7-1.4 1.7 1.4-.4-2.7 2.3.1-1.1-1.1 1.5-1.5-2-.2.6-2-1.4.7z" fill="#D80621"/>',
    AUD: '<rect width="24" height="14" fill="#012169"/><path d="M0 0 10 6M10 0 0 6" stroke="#fff" stroke-width="1.5"/><path d="M0 0 10 6M10 0 0 6" stroke="#C8102E" stroke-width=".6"/><path d="M5 0v6M0 3h10" stroke="#fff" stroke-width="2"/><path d="M5 0v6M0 3h10" stroke="#C8102E" stroke-width="1"/><g fill="#fff"><circle cx="16" cy="3" r=".65"/><circle cx="20" cy="6" r=".65"/><circle cx="15" cy="10" r=".65"/><circle cx="20" cy="11" r=".65"/></g>',
    CHF: '<rect width="24" height="14" fill="#D52B1E"/><path d="M10 2h4v3h3v4h-3v3h-4V9H7V5h3z" fill="#fff"/>',
    INR: '<rect width="24" height="4.67" fill="#FF9933"/><rect y="4.67" width="24" height="4.66" fill="#fff"/><rect y="9.33" width="24" height="4.67" fill="#138808"/><circle cx="12" cy="7" r="2" fill="none" stroke="#000080" stroke-width=".55"/><circle cx="12" cy="7" r=".45" fill="#000080"/>',
    SAR: '<rect width="24" height="14" fill="#006C35"/><path d="M5 8.5h14" stroke="#fff" stroke-width="1.15" stroke-linecap="round"/><path d="m8 6.3 1.2.7-1.1.7 1.1.7-1.2.7 1.2.7-1.2.7" fill="none" stroke="#fff" stroke-width=".6" stroke-linecap="round" stroke-linejoin="round"/>'
  });

  const IMAGE_PRESETS = [
    { label: "Standard Room Photo", value: "images/rooms/standard-room.jpg" },
    { label: "Deluxe City View Photo", value: "images/rooms/deluxe-room.jpg" },
    { label: "Family Two-Bed Illustration", value: "images/rooms/family-room.svg" },
    { label: "Executive Suite Photo", value: "images/rooms/suite-room.jpg" },
    { label: "Twilight Glass Villa House", value: "images/houses/twilight-glass-villa.jpg" },
    { label: "Courtyard Plunge Pool House", value: "images/houses/courtyard-plunge-house.jpg" },
    { label: "Skyline Penthouse Living Loft", value: "images/houses/penthouse-sky-loft.jpg" },
    { label: "Minimalist Terrace Duplex House", value: "images/houses/minimalist-terrace-duplex.jpg" },
    { label: "Entoto Hillside Cantilever House", value: "images/houses/hillside-cantilever-house.jpg" },
    { label: "Oak & Linen Villa Master Suite", value: "images/houses/modern-master-villa.jpg" }
  ];

  function initAdminLoginPage() {
    const form = document.getElementById("adminLoginForm");
    if (!form) return false;

    const alert = document.getElementById("adminLoginAlert");
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = document.getElementById("adminLoginEmail").value.trim().toLowerCase();
      const password = document.getElementById("adminLoginPassword").value;

      if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
        alert.textContent = "The admin email or password is incorrect.";
        alert.classList.remove("d-none");
        return;
      }

      global.localStorage.setItem(ADMIN_SESSION_KEY, "true");
      global.location.replace("dashboard.html");
    });

    return true;
  }

  function requireAdminSession() {
    if (global.localStorage.getItem(ADMIN_SESSION_KEY) === "true") return true;
    global.location.replace("login.html");
    return false;
  }

  function initAdminLogout() {
    const sidebarFooter = document.querySelector(".admin-sidebar-footer");
    if (!sidebarFooter) return;

    App.addCurrencySelector(sidebarFooter);
    const currencySelect = sidebarFooter.querySelector(".currency-select");
    const currencyIcon = sidebarFooter.querySelector(".currency-control .header-icon");
    if (currencySelect && currencyIcon) {
      const currencyFlag = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      currencyFlag.setAttribute("viewBox", "0 0 24 14");
      currencyFlag.classList.add("currency-flag");
      currencyFlag.setAttribute("aria-hidden", "true");
      const updateCurrencyFlag = () => {
        currencyFlag.innerHTML = ADMIN_CURRENCY_FLAG_MARKUP[currencySelect.value] || "";
      };
      currencyIcon.replaceWith(currencyFlag);
      currencySelect.setAttribute("aria-label", "Display currency. The flag shows its country or region.");
      currencySelect.addEventListener("change", updateCurrencyFlag);
      updateCurrencyFlag();
    }

    App.addThemeToggle(sidebarFooter, "btn btn-outline-light btn-sm");
    const themeButton = sidebarFooter.querySelector(".theme-toggle");
    if (themeButton) {
      themeButton.classList.add("admin-theme-toggle");
      const themeLabel = document.createElement("span");
      themeLabel.className = "admin-theme-label";
      themeLabel.textContent = Storage.getTheme() === "dark" ? "Dark Mode" : "Light Mode";
      themeButton.appendChild(themeLabel);

      const themeSwitch = document.createElement("span");
      themeSwitch.className = "admin-theme-switch";
      themeSwitch.setAttribute("aria-hidden", "true");
      themeButton.appendChild(themeSwitch);
      themeButton.addEventListener("click", () => {
        themeLabel.textContent = Storage.getTheme() === "dark" ? "Dark Mode" : "Light Mode";
      });
    }

    const logoutButton = document.createElement("button");
    logoutButton.type = "button";
    logoutButton.className = "btn btn-outline-light btn-sm admin-logout-button";
    logoutButton.innerHTML = '<span aria-hidden="true">⇥</span> Admin Logout';
    logoutButton.addEventListener("click", () => {
      global.localStorage.removeItem(ADMIN_SESSION_KEY);
      global.location.replace("login.html");
    });
    sidebarFooter.appendChild(logoutButton);
  }

  function initAdminSidebar() {
    const toggle = document.getElementById("adminMobileToggle");
    const sidebar = document.getElementById("adminSidebar");
    if (toggle && sidebar) {
      toggle.addEventListener("click", () => {
        const isOpen = sidebar.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(isOpen));
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && sidebar.classList.contains("is-open")) {
          sidebar.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
        }
      });
    }

    const currentFile = global.location.pathname.split("/").pop() || "dashboard.html";
    document.querySelectorAll(".admin-nav a").forEach((link) => {
      if (link.getAttribute("href") === currentFile) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
      }
    });
  }

  /* ---- 1. Admin Dashboard Overview ---- */
  function initDashboardPage() {
    const root = document.getElementById("adminDashboardPage");
    if (!root) return;

    function renderOverview() {
      const rooms = Storage.getRooms();
      const bookings = Storage.getBookings();
      const customers = Storage.getCustomers();
      const messages = Storage.getMessages();

      const activeRooms = rooms.filter((r) => r.active).length;
      const activeBookings = bookings.filter((b) => b.status === "Confirmed" || b.status === "Pending");
      const cancelledCount = bookings.filter((b) => b.status === "Cancelled").length;
      const estimatedValue = bookings
        .filter((b) => b.status !== "Cancelled")
        .reduce((sum, b) => sum + Number(b.estimatedTotal || 0), 0);

      document.getElementById("kpiTotalRooms").textContent = String(rooms.length);
      document.getElementById("kpiActiveRoomsSub").textContent = `${activeRooms} active, ${
        rooms.length - activeRooms
      } inactive`;
      document.getElementById("kpiActiveBookings").textContent = String(activeBookings.length);
      document.getElementById("kpiTotalBookingsSub").textContent = `${bookings.length} total prototype records`;
      document.getElementById("kpiCancelledBookings").textContent = String(cancelledCount);
      document.getElementById("kpiEstimatedValue").innerHTML = App.formatCurrency(estimatedValue);

      const unreadCount = messages.filter((m) => m.status === "Unread").length;
      const infoStrip = document.getElementById("adminCustomersCountSub");
      if (infoStrip) {
        infoStrip.textContent = `${customers.length} demo customers · ${unreadCount} unread inquiry`;
      }

      // Category Distribution Bars
      const categories = ["Standard", "Deluxe", "Family", "Suite", "Villa"];
      const catChart = document.getElementById("categoryBreakdownChart");
      const maxCount = Math.max(
        1,
        ...categories.map((c) => bookings.filter((b) => b.roomCategory === c && b.status !== "Cancelled").length)
      );

      catChart.innerHTML = categories
        .map((cat) => {
          const catRooms = rooms.filter((r) => r.category === cat).length;
          const catBookings = bookings.filter((b) => b.roomCategory === cat && b.status !== "Cancelled");
          const catRevenue = catBookings.reduce((sum, b) => sum + Number(b.estimatedTotal || 0), 0);
          const pct = Math.round((catBookings.length / maxCount) * 100);
          return `
            <div>
              <div class="bar-row-label">
                <span>${cat} (${catRooms} room${catRooms === 1 ? "" : "s"})</span>
                <span>${catBookings.length} booking${catBookings.length === 1 ? "" : "s"} &middot; ${App.formatCurrency(
            catRevenue
          )}</span>
              </div>
              <div class="bar-track">
                <div class="bar-fill" style="width: ${pct}%;"></div>
              </div>
            </div>
          `;
        })
        .join("");

      // Recent Bookings Table
      const recentBody = document.getElementById("recentBookingsTbody");
      const recent = bookings.slice(0, 6);
      recentBody.innerHTML = recent.length
        ? recent
            .map(
              (b) => `
          <tr>
            <td><strong style="font-family: Consolas, monospace;">${App.escapeHtml(b.id)}</strong></td>
            <td>${App.escapeHtml(b.guestName)}</td>
            <td>${App.escapeHtml(b.roomId)} (${App.escapeHtml(b.roomCategory)})</td>
            <td>${App.formatDisplayDate(b.checkIn)} &rarr; ${App.formatDisplayDate(b.checkOut)}</td>
            <td>${App.formatCurrency(b.estimatedTotal)}</td>
            <td>${App.getStatusBadgeHtml(b.status)}</td>
          </tr>
        `
            )
            .join("")
        : `<tr><td colspan="6" class="text-muted">No demonstration bookings recorded yet.</td></tr>`;
    }

    const exportJsonBtn = document.getElementById("exportSnapshotBtn");
    if (exportJsonBtn) {
      exportJsonBtn.addEventListener("click", () => {
        const snapshot = Storage.exportSnapshot();
        const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `hotel-prototype-snapshot-${App.getTodayIso()}.json`;
        link.click();
        URL.revokeObjectURL(url);
        App.showToast("Exported Local Storage prototype snapshot (JSON).", "success");
      });
    }

    renderOverview();
  }

  /* ---- 2. Admin Manage Rooms CRUD ---- */
  function initAdminRoomsPage() {
    const root = document.getElementById("adminRoomsPage");
    if (!root) return;

    const tbody = document.getElementById("adminRoomsTbody");
    const searchInput = document.getElementById("adminRoomSearch");
    const categoryFilter = document.getElementById("adminRoomCategoryFilter");
    const addBtn = document.getElementById("openAddRoomBtn");
    const categorySummaryEl = document.getElementById("adminCategorySummary");

    const modalBackdrop = document.getElementById("roomEditorModal");
    const modalTitle = document.getElementById("roomEditorTitle");
    const roomForm = document.getElementById("roomEditorForm");
    const closeModalBtns = document.querySelectorAll("[data-close-room-modal]");

    const idEl = document.getElementById("editRoomId");
    const numberEl = document.getElementById("editRoomNumber");
    const nameEl = document.getElementById("editRoomName");
    const categoryEl = document.getElementById("editRoomCategory");
    const capacityEl = document.getElementById("editRoomCapacity");
    const rateEl = document.getElementById("editRoomRate");
    const floorEl = document.getElementById("editRoomFloor");
    const sizeEl = document.getElementById("editRoomSize");
    const imageEl = document.getElementById("editRoomImage");
    const facilitiesEl = document.getElementById("editRoomFacilities");
    const descEl = document.getElementById("editRoomDescription");
    const activeEl = document.getElementById("editRoomActive");
    const featuredEl = document.getElementById("editRoomFeatured");

    let editingMode = "create";

    if (imageEl) {
      imageEl.innerHTML = IMAGE_PRESETS.map(
        (p) => `<option value="${App.escapeHtml(p.value)}">${App.escapeHtml(p.label)}</option>`
      ).join("");
    }

    function openRoomModal(room = null) {
      App.clearFormErrors(roomForm);
      if (room) {
        editingMode = "edit";
        modalTitle.textContent = `Edit Room (${room.id})`;
        idEl.value = room.id;
        idEl.readOnly = true;
        numberEl.value = room.number;
        nameEl.value = room.name;
        categoryEl.value = room.category;
        capacityEl.value = room.capacity;
        rateEl.value = room.nightlyRate;
        floorEl.value = room.floor || "1st Floor";
        sizeEl.value = room.sizeSqm || 30;
        imageEl.value = room.image || IMAGE_PRESETS[0].value;
        facilitiesEl.value = (room.facilities || []).join(", ");
        descEl.value = room.description || "";
        activeEl.checked = Boolean(room.active);
        featuredEl.checked = Boolean(room.featured);
      } else {
        editingMode = "create";
        modalTitle.textContent = "Add New Hotel Room";
        roomForm.reset();
        idEl.readOnly = false;
        activeEl.checked = true;
        imageEl.value = IMAGE_PRESETS[0].value;
      }
      modalBackdrop.classList.add("is-open");
      (editingMode === "create" ? idEl : nameEl).focus();
    }

    function closeRoomModal() {
      modalBackdrop.classList.remove("is-open");
    }

    closeModalBtns.forEach((b) => b.addEventListener("click", closeRoomModal));
    modalBackdrop.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeRoomModal();
    });

    function renderRoomsTable() {
      const rooms = Storage.getRooms();
      const query = searchInput.value.trim().toLowerCase();
      const cat = categoryFilter.value;

      if (categorySummaryEl) {
        const categories = ["Standard", "Deluxe", "Family", "Suite", "Villa"];
        categorySummaryEl.innerHTML = categories
          .map((c) => {
            const count = rooms.filter((r) => r.category === c).length;
            return `<span class="chip"><strong>${c}:</strong> ${count}</span>`;
          })
          .join("");
      }

      const filtered = rooms.filter((r) => {
        if (cat !== "All" && r.category !== cat) return false;
        if (query) {
          const text = `${r.id} ${r.number} ${r.name} ${r.category} ${(r.facilities || []).join(" ")}`.toLowerCase();
          if (!text.includes(query)) return false;
        }
        return true;
      });

      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-muted">No rooms match the current filter.</td></tr>`;
        return;
      }

      tbody.innerHTML = filtered
        .map(
          (room) => `
        <tr>
          <td>
            <div style="display:flex; align-items:center; gap:0.75rem;">
              <img src="${App.resolvePath(App.escapeHtml(room.image))}" alt="${App.escapeHtml(
            room.name
          )}" style="width:54px; height:40px; object-fit:cover; border-radius:6px; flex-shrink:0;">
              <div>
                <strong>${App.escapeHtml(room.id)}</strong>
                <div class="text-small text-muted">Room ${App.escapeHtml(room.number)}</div>
              </div>
            </div>
          </td>
          <td>
            <strong>${App.escapeHtml(room.name)}</strong>
            <div class="text-small text-muted">${App.escapeHtml((room.facilities || []).slice(0, 3).join(", "))}</div>
          </td>
          <td>${App.escapeHtml(room.category)}</td>
          <td>${room.capacity} guest${room.capacity > 1 ? "s" : ""}</td>
          <td><strong>${App.formatCurrency(room.nightlyRate)}</strong></td>
          <td>${App.getStatusBadgeHtml(room.active ? "Available" : "Inactive")}</td>
          <td>
            <div class="table-actions">
              <button type="button" class="btn btn-outline btn-sm" data-edit-room="${App.escapeHtml(
                room.id
              )}">Edit</button>
              <button type="button" class="btn btn-outline btn-sm" data-toggle-room="${App.escapeHtml(room.id)}">${
            room.active ? "Deactivate" : "Activate"
          }</button>
              <button type="button" class="btn btn-danger btn-sm" data-delete-room="${App.escapeHtml(
                room.id
              )}">Delete</button>
            </div>
          </td>
        </tr>
      `
        )
        .join("");

      tbody.querySelectorAll("[data-edit-room]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const room = Storage.getRoomById(btn.dataset.editRoom);
          if (room) openRoomModal(room);
        });
      });

      tbody.querySelectorAll("[data-toggle-room]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const room = Storage.getRoomById(btn.dataset.toggleRoom);
          if (!room) return;
          room.active = !room.active;
          Storage.upsertRoom(room);
          App.showToast(`Room ${room.id} is now ${room.active ? "Active" : "Inactive"}.`, "info");
          renderRoomsTable();
        });
      });

      tbody.querySelectorAll("[data-delete-room]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const roomId = btn.dataset.deleteRoom;
          const activeConflicts = Storage.getBookings().filter(
            (b) => b.roomId === roomId && (b.status === "Confirmed" || b.status === "Pending")
          );

          const msg =
            activeConflicts.length > 0
              ? `Room ${roomId} currently has ${activeConflicts.length} active reservation(s). Deleting it removes the room from the demonstration listing (existing booking logs remain). Continue?`
              : `Delete room ${roomId} from the demonstration listing?`;

          const confirmed = await App.confirmAction({
            title: "Confirm Room Deletion",
            message: msg,
            confirmLabel: "Delete Room",
            danger: true
          });
          if (!confirmed) return;

          Storage.deleteRoom(roomId);
          App.showToast(`Room ${roomId} deleted from Local Storage.`, "warning");
          renderRoomsTable();
        });
      });
    }

    roomForm.addEventListener("submit", (e) => {
      e.preventDefault();
      App.clearFormErrors(roomForm);

      const id = idEl.value.trim().toUpperCase();
      const number = numberEl.value.trim();
      const name = nameEl.value.trim();
      const category = categoryEl.value;
      const capacity = Number(capacityEl.value);
      const nightlyRate = Number(rateEl.value);
      const floor = floorEl.value.trim() || "1st Floor";
      const sizeSqm = Number(sizeEl.value) || 30;
      const image = imageEl.value;
      const facilities = facilitiesEl.value
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const description = descEl.value.trim();

      let hasError = false;
      if (!/^[A-Z0-9-]{2,12}$/.test(id)) {
        App.setFieldError(idEl, "Use 2-12 alphanumeric characters (e.g., R302).");
        hasError = true;
      } else if (editingMode === "create" && Storage.getRoomById(id)) {
        App.setFieldError(idEl, `Room ID ${id} already exists.`);
        hasError = true;
      }

      if (!number) {
        App.setFieldError(numberEl, "Room number is required.");
        hasError = true;
      }

      if (name.length < 3) {
        App.setFieldError(nameEl, "Room title must be at least 3 characters.");
        hasError = true;
      }

      if (!Number.isInteger(capacity) || capacity < 1 || capacity > 12) {
        App.setFieldError(capacityEl, "Capacity must be a whole number between 1 and 12.");
        hasError = true;
      }

      if (!Number.isFinite(nightlyRate) || nightlyRate <= 0) {
        App.setFieldError(rateEl, "Nightly rate must be greater than 0 ETB.");
        hasError = true;
      }

      if (hasError) return;

      Storage.upsertRoom({
        id,
        number,
        name,
        category,
        capacity,
        nightlyRate,
        floor,
        sizeSqm,
        image,
        facilities: facilities.length ? facilities : ["Wi-Fi", "Private bathroom"],
        description: description || `${category} room accommodation at Addis Horizon Hotel.`,
        active: activeEl.checked,
        featured: featuredEl.checked
      });

      closeRoomModal();
      App.showToast(
        editingMode === "create" ? `Room ${id} added successfully.` : `Room ${id} updated successfully.`,
        "success"
      );
      renderRoomsTable();
    });

    addBtn.addEventListener("click", () => openRoomModal(null));
    searchInput.addEventListener("input", renderRoomsTable);
    categoryFilter.addEventListener("change", renderRoomsTable);
    renderRoomsTable();
  }

  /* ---- 3. Admin Manage Bookings ---- */
  function initAdminBookingsPage() {
    const root = document.getElementById("adminBookingsPage");
    if (!root) return;

    const tbody = document.getElementById("adminBookingsTbody");
    const searchInput = document.getElementById("adminBookingSearch");
    const statusFilter = document.getElementById("adminBookingStatusFilter");
    const roomFilter = document.getElementById("adminBookingRoomFilter");
    const summaryStrip = document.getElementById("adminBookingsSummary");
    const exportCsvBtn = document.getElementById("exportBookingsCsvBtn");

    // Populate room filter options
    const rooms = Storage.getRooms();
    roomFilter.innerHTML =
      `<option value="All">All Rooms</option>` +
      rooms.map((r) => `<option value="${App.escapeHtml(r.id)}">${App.escapeHtml(r.id)} - ${App.escapeHtml(r.name)}</option>`).join("");

    function getFilteredBookings() {
      const q = searchInput.value.trim().toLowerCase();
      const st = statusFilter.value;
      const rm = roomFilter.value;
      return Storage.getBookings().filter((b) => {
        if (st !== "All" && b.status !== st) return false;
        if (rm !== "All" && b.roomId !== rm) return false;
        if (q) {
          const text = `${b.id} ${b.guestName} ${b.guestEmail} ${b.roomId} ${b.roomName}`.toLowerCase();
          if (!text.includes(q)) return false;
        }
        return true;
      });
    }

    function renderBookingsTable() {
      const filtered = getFilteredBookings();
      const nonCancelledTotal = filtered
        .filter((b) => b.status !== "Cancelled")
        .reduce((sum, b) => sum + Number(b.estimatedTotal || 0), 0);

      summaryStrip.textContent = `Showing ${filtered.length} booking${
        filtered.length === 1 ? "" : "s"
      } · Active/Completed Estimated Value: ${App.formatCurrency(nonCancelledTotal)}`;

      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-muted">No matching reservations found.</td></tr>`;
        return;
      }

      tbody.innerHTML = filtered
        .map(
          (b) => `
        <tr>
          <td><strong style="font-family: Consolas, monospace;">${App.escapeHtml(b.id)}</strong></td>
          <td>
            <strong>${App.escapeHtml(b.guestName)}</strong>
            <div class="text-small text-muted">${App.escapeHtml(b.guestEmail)}</div>
          </td>
          <td>${App.escapeHtml(b.roomId)} &ndash; ${App.escapeHtml(b.roomCategory)}</td>
          <td>
            ${App.formatDisplayDate(b.checkIn)} &rarr; ${App.formatDisplayDate(b.checkOut)}
            <div class="text-small text-muted">${b.nights} night${b.nights > 1 ? "s" : ""} &middot; ${
            b.guests
          } guest${b.guests > 1 ? "s" : ""}</div>
          </td>
          <td><strong>${App.formatCurrency(b.estimatedTotal)}</strong></td>
          <td>${App.getStatusBadgeHtml(b.status)}</td>
          <td>
            <div class="table-actions">
              <button type="button" class="btn btn-outline btn-sm" data-view-admin-booking="${App.escapeHtml(
                b.id
              )}">View</button>
              ${
                b.status === "Pending"
                  ? `<button type="button" class="btn btn-primary btn-sm" data-status-action="Confirmed" data-booking-id="${App.escapeHtml(
                      b.id
                    )}">Confirm</button>`
                  : ""
              }
              ${
                b.status === "Confirmed"
                  ? `<button type="button" class="btn btn-outline btn-sm" data-status-action="Completed" data-booking-id="${App.escapeHtml(
                      b.id
                    )}">Complete</button>`
                  : ""
              }
              ${
                b.status === "Confirmed" || b.status === "Pending"
                  ? `<button type="button" class="btn btn-danger btn-sm" data-status-action="Cancelled" data-booking-id="${App.escapeHtml(
                      b.id
                    )}">Cancel</button>`
                  : ""
              }
            </div>
          </td>
        </tr>
      `
        )
        .join("");

      tbody.querySelectorAll("[data-view-admin-booking]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const booking = Storage.getBookingById(btn.dataset.viewAdminBooking);
          if (!booking || !global.HotelBooking) return;
          App.showDetailModal({
            title: `Booking Record (${booking.id})`,
            bodyHtml: global.HotelBooking.buildVoucherHtml(booking),
            printButton: true
          });
        });
      });

      tbody.querySelectorAll("[data-status-action]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const bookingId = btn.dataset.bookingId;
          const nextStatus = btn.dataset.statusAction;

          if (nextStatus === "Cancelled") {
            const confirmed = await App.confirmAction({
              title: "Cancel Booking Record",
              message: `Change booking ${bookingId} status to Cancelled? The record remains preserved in history.`,
              confirmLabel: "Cancel Booking",
              danger: true
            });
            if (!confirmed) return;
          }

          Storage.updateBookingStatus(bookingId, nextStatus, `Updated by Admin Demo to ${nextStatus}`);
          App.showToast(`Booking ${bookingId} updated to ${nextStatus}.`, "success");
          renderBookingsTable();
        });
      });
    }

    if (exportCsvBtn) {
      exportCsvBtn.addEventListener("click", () => {
        const rows = getFilteredBookings();
        const csvEscape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
        const header = ["Reference", "Guest", "Email", "Room", "Check-In", "Check-Out", "Nights", "Guests", "Total ETB", "Status"];
        const lines = [
          header.join(","),
          ...rows.map((b) =>
            [
              b.id,
              b.guestName,
              b.guestEmail,
              `${b.roomId} ${b.roomCategory}`,
              b.checkIn,
              b.checkOut,
              b.nights,
              b.guests,
              b.estimatedTotal,
              b.status
            ]
              .map(csvEscape)
              .join(",")
          )
        ];
        const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `hotel-bookings-${App.getTodayIso()}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        App.showToast("Bookings CSV exported.", "success");
      });
    }

    [searchInput, statusFilter, roomFilter].forEach((el) => {
      el.addEventListener("input", renderBookingsTable);
      el.addEventListener("change", renderBookingsTable);
    });

    renderBookingsTable();
  }

  /* ---- 4. Admin Customers, Feedback & Contact Messages ---- */
  function initAdminCustomersPage() {
    const root = document.getElementById("adminCustomersPage");
    if (!root) return;

    const customersBody = document.getElementById("adminCustomersTbody");
    const reviewsList = document.getElementById("adminReviewsList");
    const messagesList = document.getElementById("adminMessagesList");

    function renderAll() {
      const customers = Storage.getCustomers();
      const bookings = Storage.getBookings();
      const reviews = Storage.getReviews();
      const messages = Storage.getMessages();

      customersBody.innerHTML = customers
        .map((c) => {
          const customerBookings = bookings.filter(
            (b) => b.customerId === c.id || b.guestEmail.toLowerCase() === c.email.toLowerCase()
          );
          const totalSpend = customerBookings
            .filter((b) => b.status !== "Cancelled")
            .reduce((sum, b) => sum + Number(b.estimatedTotal || 0), 0);

          return `
          <tr>
            <td><strong>${App.escapeHtml(c.id)}</strong></td>
            <td>${App.escapeHtml(c.fullName)}</td>
            <td>${App.escapeHtml(c.email)}</td>
            <td>${App.escapeHtml(c.phone || "—")}</td>
            <td>${customerBookings.length}</td>
            <td><strong>${App.formatCurrency(totalSpend)}</strong></td>
          </tr>
        `;
        })
        .join("");

      reviewsList.innerHTML = reviews.length
        ? reviews
            .map(
              (r) => `
          <div class="feature-card">
            <div class="flex-between">
              <strong>${App.escapeHtml(r.customerName)}</strong>
              <span class="chip">${App.escapeHtml(r.roomCategory)} &middot; ${r.rating}/5</span>
            </div>
            <p class="text-small text-muted mb-0">${App.formatDisplayDate(r.date)}</p>
            <p class="mb-0">${App.escapeHtml(r.comment)}</p>
          </div>
        `
            )
            .join("")
        : `<p class="text-muted">No guest reviews stored.</p>`;

      messagesList.innerHTML = messages.length
        ? messages
            .map(
              (m) => `
          <div class="feature-card">
            <div class="flex-between">
              <div>
                <strong>${App.escapeHtml(m.subject)}</strong>
                <div class="text-small text-muted">From: ${App.escapeHtml(m.name)} (${App.escapeHtml(m.email)})</div>
              </div>
              <div style="display:flex; gap:0.5rem; align-items:center;">
                ${App.getStatusBadgeHtml(m.status === "Resolved" ? "Completed" : "Pending")}
                ${
                  m.status !== "Resolved"
                    ? `<button type="button" class="btn btn-outline btn-sm" data-resolve-msg="${App.escapeHtml(
                        m.id
                      )}">Mark Resolved</button>`
                    : ""
                }
              </div>
            </div>
            <p class="mb-0">${App.escapeHtml(m.message)}</p>
          </div>
        `
            )
            .join("")
        : `<p class="text-muted">No contact inquiries submitted yet.</p>`;

      messagesList.querySelectorAll("[data-resolve-msg]").forEach((btn) => {
        btn.addEventListener("click", () => {
          Storage.markMessageStatus(btn.dataset.resolveMsg, "Resolved");
          App.showToast("Inquiry marked as resolved.", "success");
          renderAll();
        });
      });
    }

    renderAll();
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (initAdminLoginPage()) return;
    if (!requireAdminSession()) return;
    global.addEventListener("pageshow", requireAdminSession);
    initAdminLogout();
    initAdminSidebar();
    initDashboardPage();
    initAdminRoomsPage();
    initAdminBookingsPage();
    initAdminCustomersPage();
  });
})(window);
