# Web-Based Hotel Booking and Reservation Management System

**Brand:** Addis Horizon Hotel (Educational Prototype — Addis Ababa, Ethiopia)  
**Course:** Web Programming I  
**Technology Stack:** Semantic HTML5, CSS3 (Flexbox, Grid, Media Queries), ES6+ Vanilla JavaScript, Browser `localStorage`

---

## Project Overview

This front-end web application implements the complete architecture, requirements, sample data, business rules, and test scenarios specified in the *Web-Based Hotel Booking and Reservation Management System* project documentation.

It runs directly in any modern web browser (both via `file://` double-click or any static HTTP server) with zero external frameworks or backend dependencies.

### Implemented Modules

1. **Public Website**
   - `index.html`: Hero showcase, quick date/guest availability search bar, featured rooms, hospitality highlights, and sample reviews.
   - `rooms.html`: Full room directory with search, category filter, guest capacity, max ETB rate, check-in/check-out overlap availability filtering, and sorting.
   - `room-details.html`: Room specifications, included facilities, category reviews, and live availability & cost preview.
   - `facilities.html`, `gallery.html` (filterable with lightbox modal), `about.html`, and `contact.html` (validated inquiry form saved to Local Storage).

2. **Customer Portal & Auth Demonstration**
   - `login.html` & `register.html`: Client-side validation for email, phone, and password fields plus one-click *Sample Guest* demo sign-in.
   - `booking.html`: Active room reservation form enforcing date range rules, capacity checks, overlapping active booking rejection, itemized ETB calculation (`Nightly Rate × Nights` + separate optional services), unique `HB-YYYY-XXXX` reference generation, and printable confirmation voucher.
   - `my-reservations.html`: Customer portal with *Active Reservations*, *All Booking History*, and *Customer Profile* tabs, summary modal, and confirmation-guarded cancellation (`Confirmed` → `Cancelled` without deletion).

3. **Administrator Portal (Demo)**
   - Admin sign-in: `admin/login.html` (demo credentials: `admin@addishorizon.demo` / `admin1234`); all admin pages require a signed-in demo session and provide logout.
   - `admin/dashboard.html`: Live KPI metrics, category breakdown bars, recent bookings, JSON snapshot export, and demo data reset.
   - `admin/rooms.html`: Full CRUD (Add, Edit, Activate/Deactivate, Delete with confirmation).
   - `admin/bookings.html`: Filterable reservation table, status updates (`Confirm`, `Complete`, `Cancel`), voucher preview, and CSV export.
   - `admin/customers.html`: Customer directory with booking totals, guest reviews, and contact inquiry resolution.

---

## Folder Structure

```text
Hotel Booking System/
├── index.html
├── about.html
├── rooms.html
├── room-details.html
├── facilities.html
├── gallery.html
├── contact.html
├── login.html
├── register.html
├── booking.html
├── my-reservations.html
├── admin/
│   ├── dashboard.html
│   ├── rooms.html
│   ├── login.html
│   ├── bookings.html
│   └── customers.html
├── css/
│   ├── style.css
│   ├── responsive.css
│   └── dashboard.css
├── js/
│   ├── storage.js
│   ├── app.js
│   ├── rooms.js
│   ├── auth-demo.js
│   ├── booking.js
│   └── admin.js
├── images/
│   ├── rooms/
│   ├── hotel/
│   └── icons/
└── README.md
```

---

## Business Rules & Security Awareness

- **Date & Availability Integrity:** `checkOut` must be strictly later than `checkIn`; overlapping active bookings (`newStart < oldEnd && newEnd > oldStart`) block duplicate reservations while `Cancelled` and `Completed` records release those dates.
- **Cost Transparency:** Estimated room charges equal `nightlyRate × nights`. Optional add-on services are itemized separately.
- **Currency Display:** Choose from ETB, USD, EUR, GBP, JPY, CAD, AUD, CHF, INR, or SAR. Foreign currency equivalents use illustrative sample rates. The preference is saved as `hotelDisplayCurrency`; stored prices and booking calculations remain in ETB, and no payment is processed.
- **Theme Display:** The public site and admin portal offer a light/dark mode toggle. The selected theme is saved in the current browser as `hotelTheme`.
- **Prototype Scope Disclaimer:** All data is persisted in the current browser's `localStorage` (`hotelRooms`, `hotelBookings`, `hotelCustomers`, `hotelSession`, `hotelDisplayCurrency`, `hotelTheme`, `hotelReviews`, `hotelContactMessages`). Client-side authentication and role views are classroom demonstrations and are not suitable for production security, real payments, or multi-user concurrency.
- **Admin Sign-In Disclaimer:** Admin credentials and session checks are implemented client-side for demonstration only and can be inspected or bypassed; do not use real credentials or rely on this for production access control.
