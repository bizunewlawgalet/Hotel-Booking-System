/**
 * auth-demo.js — Client-side demonstration login and registration handlers.
 * Security awareness: Local Storage authentication is strictly a classroom prototype
 * and must be replaced by server-side authentication and hashed credentials in production.
 */
(function (global) {
  "use strict";

  const App = global.HotelApp;
  const Storage = global.HotelStorage;

  /** Restrict redirect query param to safe relative local filenames. */
  function getSafeRedirectTarget(defaultPage = "my-reservations.html") {
    const params = new URLSearchParams(global.location.search);
    const target = params.get("redirect");
    if (!target) return defaultPage;
    if (/^[a-z0-9_-]+\.html(\?.*)?$/i.test(target)) {
      return target;
    }
    return defaultPage;
  }

  function initLoginPage() {
    const form = document.getElementById("loginForm");
    if (!form) return;

    const emailInput = document.getElementById("loginEmail");
    const passwordInput = document.getElementById("loginPassword");
    const alertBox = document.getElementById("loginAlert");
    const demoBtn = document.getElementById("demoQuickLoginBtn");

    function showAuthAlert(message, type = "danger") {
      alertBox.className = `alert alert-${type}`;
      alertBox.textContent = message;
      alertBox.classList.remove("d-none");
    }

    if (demoBtn) {
      demoBtn.addEventListener("click", () => {
        const sample = Storage.findCustomerByEmail("guest@addishorizon.demo") || Storage.getCustomers()[0];
        if (!sample) return;
        Storage.setSession(sample);
        App.renderNavSession();
        App.showToast(`Signed in as ${sample.fullName} (demo).`, "success");
        global.setTimeout(() => {
          global.location.href = getSafeRedirectTarget();
        }, 450);
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      App.clearFormErrors(form);
      alertBox.classList.add("d-none");

      const email = emailInput.value.trim();
      const password = passwordInput.value;
      let hasError = false;

      if (!App.isValidEmail(email)) {
        App.setFieldError(emailInput, "Please enter a valid email address.");
        hasError = true;
      }

      if (!password || password.length < 4) {
        App.setFieldError(passwordInput, "Please enter your demonstration password (min 4 characters).");
        hasError = true;
      }

      if (hasError) return;

      const customer = Storage.findCustomerByEmail(email);
      if (!customer || customer.passwordDemo !== password) {
        showAuthAlert(
          "No matching demo customer account was found with that email and password. Try the Sample Guest quick sign-in or register a new demo account."
        );
        return;
      }

      Storage.setSession(customer);
      App.renderNavSession();
      App.showToast(`Welcome back, ${customer.fullName}!`, "success");
      global.setTimeout(() => {
        global.location.href = getSafeRedirectTarget();
      }, 450);
    });
  }

  function initRegisterPage() {
    const form = document.getElementById("registerForm");
    if (!form) return;

    const fullNameInput = document.getElementById("regFullName");
    const emailInput = document.getElementById("regEmail");
    const phoneInput = document.getElementById("regPhone");
    const passwordInput = document.getElementById("regPassword");
    const confirmInput = document.getElementById("regConfirmPassword");
    const termsCheckbox = document.getElementById("regPrototypeAgree");
    const alertBox = document.getElementById("registerAlert");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      App.clearFormErrors(form);
      alertBox.classList.add("d-none");

      const fullName = fullNameInput.value.trim();
      const email = emailInput.value.trim();
      const phone = phoneInput.value.trim();
      const password = passwordInput.value;
      const confirmPassword = confirmInput.value;

      let hasError = false;

      if (fullName.length < 2) {
        App.setFieldError(fullNameInput, "Full name must be at least 2 characters.");
        hasError = true;
      }

      if (!App.isValidEmail(email)) {
        App.setFieldError(emailInput, "Please provide a valid email address.");
        hasError = true;
      } else if (Storage.findCustomerByEmail(email)) {
        App.setFieldError(emailInput, "A demo customer account already exists with this email.");
        hasError = true;
      }

      if (!App.isValidPhone(phone)) {
        App.setFieldError(phoneInput, "Enter a valid phone number (e.g., +251 911 000 101).");
        hasError = true;
      }

      if (password.length < 6) {
        App.setFieldError(passwordInput, "Demonstration password must be at least 6 characters.");
        hasError = true;
      }

      if (confirmPassword !== password) {
        App.setFieldError(confirmInput, "Password confirmation does not match.");
        hasError = true;
      }

      if (termsCheckbox && !termsCheckbox.checked) {
        App.setFieldError(
          termsCheckbox,
          "Please acknowledge that this is a classroom prototype using sample data."
        );
        hasError = true;
      }

      if (hasError) {
        alertBox.className = "alert alert-danger";
        alertBox.textContent = "Please correct the highlighted fields below before continuing.";
        alertBox.classList.remove("d-none");
        return;
      }

      const newCustomer = {
        id: `CUST-${Date.now().toString().slice(-6)}`,
        fullName,
        email,
        phone,
        passwordDemo: password,
        createdAt: new Date().toISOString()
      };

      Storage.addCustomer(newCustomer);
      Storage.setSession(newCustomer);
      App.renderNavSession();
      App.showToast("Demo customer account created successfully!", "success");

      global.setTimeout(() => {
        global.location.href = getSafeRedirectTarget();
      }, 500);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initLoginPage();
    initRegisterPage();
  });
})(window);
