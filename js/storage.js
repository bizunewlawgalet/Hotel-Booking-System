/**
 * storage.js — Safe browser Local Storage persistence layer and seed dataset.
 * Prototype persistence only (Web Programming I scope); not a production database.
 */
(function (global) {
  "use strict";

  const STORAGE_KEYS = Object.freeze({
    ROOMS: "hotelRooms",
    BOOKINGS: "hotelBookings",
    CUSTOMERS: "hotelCustomers",
    SESSION: "hotelSession",
    DISPLAY_CURRENCY: "hotelDisplayCurrency",
    THEME: "hotelTheme",
    REVIEWS: "hotelReviews",
    MESSAGES: "hotelContactMessages",
    SEEDED: "hotelPrototypeSeedVersion"
  });

  const SEED_VERSION = "2026.3";

  /** Illustrative sample room & modern house dataset aligned with Appendix A + Villa expansion. */
  const SEED_ROOMS = [
    {
      id: "R101",
      number: "101",
      name: "Standard Queen Room",
      category: "Standard",
      capacity: 2,
      nightlyRate: 1500,
      floor: "1st Floor",
      sizeSqm: 26,
      facilities: ["Wi-Fi", "TV", "Private bathroom", "Work desk"],
      image: "images/rooms/standard-room.jpg",
      gallery: [
        "images/rooms/standard-room.jpg",
        "images/houses/marble-kitchen-residence.jpg",
        "images/houses/executive-study-suite.jpg",
        "images/hotel/hotel-lounge.jpg"
      ],
      description:
        "Thoughtfully designed standard accommodation featuring a crisp queen bed, high-speed Wi-Fi, flat-screen TV, writing desk, and private bathroom.",
      active: true,
      featured: true
    },
    {
      id: "R102",
      number: "102",
      name: "Deluxe City View Room",
      category: "Deluxe",
      capacity: 2,
      nightlyRate: 2500,
      floor: "2nd Floor",
      sizeSqm: 34,
      facilities: ["Wi-Fi", "TV", "Breakfast", "City view", "Air conditioning"],
      image: "images/rooms/deluxe-room.jpg",
      gallery: [
        "images/rooms/deluxe-room.jpg",
        "images/houses/modern-master-villa.jpg",
        "images/houses/marble-kitchen-residence.jpg",
        "images/hotel/hotel-lounge.jpg"
      ],
      description:
        "Elevated comfort featuring panoramic Addis Ababa skyline views, complimentary morning breakfast, plush king bedding, and curated lounge seating.",
      active: true,
      featured: true
    },
    {
      id: "R201",
      number: "201",
      name: "Family Two-Bed Suite",
      category: "Family",
      capacity: 4,
      nightlyRate: 3800,
      floor: "2nd Floor",
      sizeSqm: 48,
      facilities: ["Wi-Fi", "Two beds", "Sitting area", "Mini fridge", "Private bathroom"],
      image: "images/rooms/family-room.svg",
      gallery: [
        "images/rooms/family-room.svg",
        "images/houses/marble-kitchen-residence.jpg",
        "images/houses/courtyard-plunge-house.jpg",
        "images/hotel/hotel-spa.jpg"
      ],
      description:
        "Spacious family retreat equipped with two queen beds, an inviting lounge sitting area, and bright windows tailored for up to four guests.",
      active: true,
      featured: true
    },
    {
      id: "R301",
      number: "301",
      name: "Horizon Executive Suite",
      category: "Suite",
      capacity: 2,
      nightlyRate: 5500,
      floor: "3rd Floor",
      sizeSqm: 62,
      facilities: ["Living area", "Premium view", "Breakfast", "Wi-Fi", "Espresso bar"],
      image: "images/rooms/suite-room.jpg",
      gallery: [
        "images/rooms/suite-room.jpg",
        "images/houses/penthouse-sky-loft.jpg",
        "images/houses/executive-study-suite.jpg",
        "images/houses/rooftop-infinity-terrace.jpg"
      ],
      description:
        "Signature executive suite offering a separate living lounge, dining nook, floor-to-ceiling city horizon views, and complimentary artisan breakfast.",
      active: true,
      featured: true
    },
    {
      id: "V401",
      number: "401",
      name: "Twilight Glass Villa House",
      category: "Villa",
      capacity: 4,
      nightlyRate: 7200,
      floor: "Private Wing",
      sizeSqm: 115,
      facilities: ["Private pool", "Glass terrace", "Breakfast", "Marble kitchen", "Wi-Fi"],
      image: "images/houses/twilight-glass-villa.jpg",
      gallery: [
        "images/houses/twilight-glass-villa.jpg",
        "images/houses/modern-master-villa.jpg",
        "images/houses/marble-kitchen-residence.jpg",
        "images/houses/marble-kitchen-residence.jpg"
      ],
      description:
        "Modern two-story cantilevered glass residence featuring a heated reflection pool, private timber terrace, master oak bedroom, and open dining lounge.",
      active: true,
      featured: true
    },
    {
      id: "V402",
      number: "402",
      name: "Courtyard Plunge Pool House",
      category: "Villa",
      capacity: 3,
      nightlyRate: 6400,
      floor: "Garden Level",
      sizeSqm: 95,
      facilities: ["Plunge pool", "Garden patio", "Firepit lounge", "Wi-Fi", "Breakfast"],
      image: "images/houses/courtyard-plunge-house.jpg",
      gallery: [
        "images/houses/courtyard-plunge-house.jpg",
        "images/houses/glass-atrium-pavilion.jpg",
        "images/houses/glass-atrium-pavilion.jpg",
        "images/houses/marble-kitchen-residence.jpg"
      ],
      description:
        "Minimalist cedar and travertine guest house wrapping around a private turquoise plunge pool, sunlit garden atrium, and evening firepit patio.",
      active: true,
      featured: true
    },
    {
      id: "V403",
      number: "403",
      name: "Skyline Glass Penthouse House",
      category: "Villa",
      capacity: 4,
      nightlyRate: 8900,
      floor: "Penthouse Level",
      sizeSqm: 140,
      facilities: ["Rooftop deck", "Skyline view", "Study loft", "Private bath", "Espresso bar"],
      image: "images/houses/penthouse-sky-loft.jpg",
      gallery: [
        "images/houses/penthouse-sky-loft.jpg",
        "images/houses/rooftop-infinity-terrace.jpg",
        "images/houses/hillside-cantilever-house.jpg",
        "images/houses/executive-study-suite.jpg"
      ],
      description:
        "Double-height modern glass penthouse residence featuring floating timber stairs, executive study, rooftop infinity terrace, and panoramic sunset views.",
      active: true,
      featured: false
    },
    {
      id: "R103",
      number: "103",
      name: "Standard Twin Comfort",
      category: "Standard",
      capacity: 2,
      nightlyRate: 1650,
      floor: "1st Floor",
      sizeSqm: 28,
      facilities: ["Wi-Fi", "TV", "Private bathroom", "Tea & coffee"],
      image: "images/rooms/standard-room.jpg",
      gallery: [
        "images/rooms/standard-room.jpg",
        "images/houses/minimalist-terrace-duplex.jpg",
        "images/houses/marble-kitchen-residence.jpg",
        "images/hotel/hero-hotel.jpg"
      ],
      description:
        "Quiet twin-compatible room layout suited for colleagues or travel companions seeking reliable workspace amenities and restful daylight.",
      active: true,
      featured: false
    },
    {
      id: "R202",
      number: "202",
      name: "Deluxe Terrace King",
      category: "Deluxe",
      capacity: 3,
      nightlyRate: 2950,
      floor: "2nd Floor",
      sizeSqm: 38,
      facilities: ["Wi-Fi", "TV", "Breakfast", "City view", "Sitting area"],
      image: "images/rooms/deluxe-room.jpg",
      gallery: [
        "images/rooms/deluxe-room.jpg",
        "images/houses/minimalist-terrace-duplex.jpg",
        "images/houses/glass-atrium-pavilion.jpg",
        "images/hotel/hotel-spa.jpg"
      ],
      description:
        "Generous deluxe room with space for an extra guest, daily breakfast included, warm brass lighting, and open city-terrace daylight.",
      active: true,
      featured: false
    }
  ];

  /** Sample customer accounts (demo only — never store real passwords in Local Storage). */
  const SEED_CUSTOMERS = [
    {
      id: "CUST-1001",
      fullName: "Sample Guest",
      email: "guest@addishorizon.demo",
      phone: "+251911000101",
      passwordDemo: "demo1234",
      createdAt: "2026-11-15T09:00:00Z"
    },
    {
      id: "CUST-1002",
      fullName: "Selamawit Bekele",
      email: "selam.bekele@example.com",
      phone: "+251922334455",
      passwordDemo: "demo1234",
      createdAt: "2026-11-20T14:30:00Z"
    }
  ];

  /** Sample bookings including Appendix B record HB-2026-0001. */
  const SEED_BOOKINGS = [
    {
      id: "HB-2026-0001",
      roomId: "R102",
      roomNumber: "102",
      roomCategory: "Deluxe",
      roomName: "Deluxe City View Room",
      customerId: "CUST-1001",
      guestName: "Sample Guest",
      guestEmail: "guest@addishorizon.demo",
      guestPhone: "+251911000101",
      checkIn: "2026-12-10",
      checkOut: "2026-12-13",
      nights: 3,
      guests: 2,
      nightlyRate: 2500,
      roomSubtotal: 7500,
      addons: [],
      addonsTotal: 0,
      estimatedTotal: 7500,
      specialRequests: "Sample booking record from documentation Appendix B.",
      status: "Confirmed",
      createdAt: "2026-12-01T10:00:00Z"
    },
    {
      id: "HB-2026-0002",
      roomId: "R201",
      roomNumber: "201",
      roomCategory: "Family",
      roomName: "Family Two-Bed Suite",
      customerId: "CUST-1002",
      guestName: "Selamawit Bekele",
      guestEmail: "selam.bekele@example.com",
      guestPhone: "+251922334455",
      checkIn: "2026-12-18",
      checkOut: "2026-12-20",
      nights: 2,
      guests: 4,
      nightlyRate: 3800,
      roomSubtotal: 7600,
      addons: [{ id: "airport_pickup", label: "Airport Transfer (Bole International)", price: 900 }],
      addonsTotal: 900,
      estimatedTotal: 8500,
      specialRequests: "Airport pickup requested for afternoon arrival.",
      status: "Pending",
      createdAt: "2026-12-01T11:15:00Z"
    },
    {
      id: "HB-2026-0003",
      roomId: "R101",
      roomNumber: "101",
      roomCategory: "Standard",
      roomName: "Standard Queen Room",
      customerId: "CUST-1001",
      guestName: "Sample Guest",
      guestEmail: "guest@addishorizon.demo",
      guestPhone: "+251911000101",
      checkIn: "2026-11-18",
      checkOut: "2026-11-20",
      nights: 2,
      guests: 1,
      nightlyRate: 1500,
      roomSubtotal: 3000,
      addons: [],
      addonsTotal: 0,
      estimatedTotal: 3000,
      specialRequests: "Quiet upper-hall preference.",
      status: "Completed",
      createdAt: "2026-11-10T08:45:00Z"
    }
  ];

  const SEED_REVIEWS = [
    {
      id: "REV-101",
      customerName: "Dawit Tadesse",
      roomCategory: "Deluxe",
      rating: 5,
      comment: "Spotless city view room, warm hospitality, and smooth check-in experience near Bole.",
      date: "2026-11-22"
    },
    {
      id: "REV-102",
      customerName: "Hanna Girma",
      roomCategory: "Family",
      rating: 5,
      comment: "The two-bed family layout gave us plenty of space and the lounge sitting area was wonderful.",
      date: "2026-11-19"
    },
    {
      id: "REV-103",
      customerName: "Samuel Mekonnen",
      roomCategory: "Suite",
      rating: 4,
      comment: "Quiet executive suite with fast Wi-Fi and memorable morning Ethiopian coffee service.",
      date: "2026-11-14"
    }
  ];

  const SEED_MESSAGES = [
    {
      id: "MSG-1001",
      name: "Abebe Kebede",
      email: "abebe.k@example.com",
      subject: "Group Conference Accommodation Inquiry",
      message: "Hello, could you share availability for 4 Deluxe rooms in January 2027?",
      status: "Unread",
      createdAt: "2026-12-01T09:30:00Z"
    }
  ];

  function clone(data) {
    return JSON.parse(JSON.stringify(data));
  }

  /** Safely parse JSON from Local Storage without throwing raw syntax errors. */
  function safeGet(key, fallbackValue) {
    try {
      const raw = global.localStorage.getItem(key);
      if (raw === null) {
        return clone(fallbackValue);
      }
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : clone(fallbackValue);
    } catch (error) {
      console.warn("[HotelStorage] Failed to parse storage key:", key, error);
      return clone(fallbackValue);
    }
  }

  /** Safely serialize and write data to Local Storage. */
  function safeSet(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error("[HotelStorage] Failed to write storage key:", key, error);
      return false;
    }
  }

  /** Populate sample demonstration records only if missing, and upgrade seed rooms non-destructively. */
  function ensureSeeded() {
    if (global.localStorage.getItem(STORAGE_KEYS.ROOMS) === null) {
      safeSet(STORAGE_KEYS.ROOMS, SEED_ROOMS);
    } else if (safeGet(STORAGE_KEYS.SEEDED, "") !== SEED_VERSION) {
      const currentRooms = safeGet(STORAGE_KEYS.ROOMS, SEED_ROOMS);
      if (Array.isArray(currentRooms)) {
        const seedById = new Map(SEED_ROOMS.map((room) => [room.id, room]));
        const mergedRooms = currentRooms.map((room) => {
          const match = seedById.get(room.id);
          if (!match) return room;

          const migrateHouseImage = (image) =>
            typeof image === "string" && image.startsWith("images/houses/")
              ? image.replace(/\.svg$/, ".jpg")
              : image;

          return {
            ...room,
            image: migrateHouseImage(room.image),
            gallery: Array.isArray(room.gallery)
              ? room.gallery.map(migrateHouseImage)
              : clone(match.gallery)
          };
        });
        SEED_ROOMS.forEach((seedRoom) => {
          if (!mergedRooms.some((r) => r.id === seedRoom.id)) {
            mergedRooms.push(clone(seedRoom));
          }
        });
        safeSet(STORAGE_KEYS.ROOMS, mergedRooms);
      }
    }
    if (global.localStorage.getItem(STORAGE_KEYS.CUSTOMERS) === null) {
      safeSet(STORAGE_KEYS.CUSTOMERS, SEED_CUSTOMERS);
    }
    if (global.localStorage.getItem(STORAGE_KEYS.BOOKINGS) === null) {
      safeSet(STORAGE_KEYS.BOOKINGS, SEED_BOOKINGS);
    }
    if (global.localStorage.getItem(STORAGE_KEYS.REVIEWS) === null) {
      safeSet(STORAGE_KEYS.REVIEWS, SEED_REVIEWS);
    }
    if (global.localStorage.getItem(STORAGE_KEYS.MESSAGES) === null) {
      safeSet(STORAGE_KEYS.MESSAGES, SEED_MESSAGES);
    }
    if (safeGet(STORAGE_KEYS.SEEDED, "") !== SEED_VERSION) {
      safeSet(STORAGE_KEYS.SEEDED, SEED_VERSION);
    }
  }

  /** Restore all prototype records back to the original sample dataset. */
  function resetAllData() {
    safeSet(STORAGE_KEYS.ROOMS, SEED_ROOMS);
    safeSet(STORAGE_KEYS.CUSTOMERS, SEED_CUSTOMERS);
    safeSet(STORAGE_KEYS.BOOKINGS, SEED_BOOKINGS);
    safeSet(STORAGE_KEYS.REVIEWS, SEED_REVIEWS);
    safeSet(STORAGE_KEYS.MESSAGES, SEED_MESSAGES);
    safeSet(STORAGE_KEYS.SEEDED, SEED_VERSION);
    global.localStorage.removeItem(STORAGE_KEYS.SESSION);
  }

  /* ---- Rooms CRUD ---- */
  function getRooms() {
    ensureSeeded();
    const list = safeGet(STORAGE_KEYS.ROOMS, SEED_ROOMS);
    return Array.isArray(list) ? list : clone(SEED_ROOMS);
  }

  function saveRooms(rooms) {
    return safeSet(STORAGE_KEYS.ROOMS, rooms);
  }

  function getRoomById(roomId) {
    return getRooms().find((room) => room.id === roomId) || null;
  }

  function upsertRoom(roomData) {
    const rooms = getRooms();
    const index = rooms.findIndex((r) => r.id === roomData.id);
    if (index >= 0) {
      rooms[index] = { ...rooms[index], ...roomData };
    } else {
      rooms.push(roomData);
    }
    saveRooms(rooms);
    return roomData;
  }

  function deleteRoom(roomId) {
    const rooms = getRooms().filter((r) => r.id !== roomId);
    return saveRooms(rooms);
  }

  /* ---- Bookings CRUD ---- */
  function getBookings() {
    ensureSeeded();
    const list = safeGet(STORAGE_KEYS.BOOKINGS, SEED_BOOKINGS);
    return Array.isArray(list) ? list : clone(SEED_BOOKINGS);
  }

  function saveBookings(bookings) {
    return safeSet(STORAGE_KEYS.BOOKINGS, bookings);
  }

  function getBookingById(bookingId) {
    return getBookings().find((b) => b.id === bookingId) || null;
  }

  /** Generate a collision-free demonstration booking reference (HB-YYYY-XXXX). */
  function generateBookingReference() {
    const bookings = getBookings();
    const existingIds = new Set(bookings.map((b) => b.id));
    const year = new Date().getFullYear();
    let seq = bookings.length + 1;
    let candidate = "";
    do {
      candidate = `HB-${year}-${String(seq).padStart(4, "0")}`;
      seq += 1;
    } while (existingIds.has(candidate));
    return candidate;
  }

  function addBooking(bookingRecord) {
    const bookings = getBookings();
    bookings.unshift(bookingRecord);
    saveBookings(bookings);
    return bookingRecord;
  }

  function updateBookingStatus(bookingId, newStatus, note) {
    const bookings = getBookings();
    const index = bookings.findIndex((b) => b.id === bookingId);
    if (index === -1) return null;
    bookings[index].status = newStatus;
    if (newStatus === "Cancelled") {
      bookings[index].cancelledAt = new Date().toISOString();
      if (note) bookings[index].cancellationReason = note;
    }
    saveBookings(bookings);
    return bookings[index];
  }

  /* ---- Customers & Demo Session ---- */
  function getCustomers() {
    ensureSeeded();
    const list = safeGet(STORAGE_KEYS.CUSTOMERS, SEED_CUSTOMERS);
    return Array.isArray(list) ? list : clone(SEED_CUSTOMERS);
  }

  function saveCustomers(customers) {
    return safeSet(STORAGE_KEYS.CUSTOMERS, customers);
  }

  function findCustomerByEmail(email) {
    const normalized = String(email || "").trim().toLowerCase();
    return getCustomers().find((c) => c.email.toLowerCase() === normalized) || null;
  }

  function addCustomer(customer) {
    const customers = getCustomers();
    customers.push(customer);
    saveCustomers(customers);
    return customer;
  }

  function getSession() {
    return safeGet(STORAGE_KEYS.SESSION, null);
  }

  function setSession(customer) {
    const sessionUser = {
      id: customer.id,
      fullName: customer.fullName,
      email: customer.email,
      phone: customer.phone,
      signedInAt: new Date().toISOString()
    };
    safeSet(STORAGE_KEYS.SESSION, sessionUser);
    return sessionUser;
  }

  function clearSession() {
    global.localStorage.removeItem(STORAGE_KEYS.SESSION);
  }

  function getDisplayCurrency() {
    const currency = safeGet(STORAGE_KEYS.DISPLAY_CURRENCY, "ETB");
    return typeof currency === "string" && /^[A-Z]{3}$/.test(currency) ? currency : "ETB";
  }

  function setDisplayCurrency(currency) {
    if (typeof currency !== "string" || !/^[A-Z]{3}$/.test(currency)) return false;
    return safeSet(STORAGE_KEYS.DISPLAY_CURRENCY, currency);
  }

  function getTheme() {
    return safeGet(STORAGE_KEYS.THEME, "light") === "dark" ? "dark" : "light";
  }

  function setTheme(theme) {
    if (theme !== "light" && theme !== "dark") return false;
    return safeSet(STORAGE_KEYS.THEME, theme);
  }

  /* ---- Reviews & Contact Inquiries ---- */
  function getReviews() {
    ensureSeeded();
    const list = safeGet(STORAGE_KEYS.REVIEWS, SEED_REVIEWS);
    return Array.isArray(list) ? list : clone(SEED_REVIEWS);
  }

  function addReview(review) {
    const reviews = getReviews();
    reviews.unshift(review);
    safeSet(STORAGE_KEYS.REVIEWS, reviews);
    return review;
  }

  function getMessages() {
    ensureSeeded();
    const list = safeGet(STORAGE_KEYS.MESSAGES, SEED_MESSAGES);
    return Array.isArray(list) ? list : clone(SEED_MESSAGES);
  }

  function addMessage(message) {
    const messages = getMessages();
    messages.unshift(message);
    safeSet(STORAGE_KEYS.MESSAGES, messages);
    return message;
  }

  function markMessageStatus(messageId, status) {
    const messages = getMessages();
    const target = messages.find((m) => m.id === messageId);
    if (!target) return null;
    target.status = status;
    safeSet(STORAGE_KEYS.MESSAGES, messages);
    return target;
  }

  function exportSnapshot() {
    return {
      exportedAt: new Date().toISOString(),
      prototypeVersion: SEED_VERSION,
      rooms: getRooms(),
      bookings: getBookings(),
      customers: getCustomers().map(({ passwordDemo, ...safe }) => safe),
      reviews: getReviews(),
      contactMessages: getMessages()
    };
  }

  ensureSeeded();

  global.HotelStorage = Object.freeze({
    STORAGE_KEYS,
    getRooms,
    saveRooms,
    getRoomById,
    upsertRoom,
    deleteRoom,
    getBookings,
    saveBookings,
    getBookingById,
    generateBookingReference,
    addBooking,
    updateBookingStatus,
    getCustomers,
    saveCustomers,
    findCustomerByEmail,
    addCustomer,
    getSession,
    setSession,
    clearSession,
    getDisplayCurrency,
    setDisplayCurrency,
    getTheme,
    setTheme,
    getReviews,
    addReview,
    getMessages,
    addMessage,
    markMessageStatus,
    resetAllData,
    exportSnapshot
  });
})(window);
