
import { db } from "./firebase-config.js";

import {
  addDoc,
  collection,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

// ==========================================
// HaniTech Digital - Main Website Script
// Cloudflare Pages + Firebase Firestore
// ==========================================

"use strict";

// ==========================================
// 1. DOM ELEMENTS
// ==========================================

const nav = document.getElementById("mainNav");
const menu = document.getElementById("menuToggle");
const langBtn = document.getElementById("langToggle");

const inquiryForm = document.getElementById("inquiryForm");
const formNotice = document.getElementById("formNotice");

const yearElement = document.getElementById("year");

let language = document.documentElement.lang === "am" ? "am" : "en";

// ==========================================
// 2. LANGUAGE TRANSLATION
// ==========================================

const pageTitles = {
  en: "HaniTech Digital | Software, Website & App Development in Ethiopia",
  am: "HaniTech Digital | የንግድዎ ዲጂታል ረዳት"
};

const pageDescriptions = {
  en: "HaniTech Digital provides business, school and pharmacy management systems, POS software, delivery apps, website development and mobile app solutions in Ethiopia.",
  am: "HaniTech Digital የንግድ፣ የትምህርት ቤትና የፋርማሲ ማኔጅመንት ሲስተሞች፣ POS፣ ዌብሳይትና ሞባይል አፕሊኬሽን መፍትሄዎችን ያቀርባል።"
};

function updateMetaDescription(lang) {
  const description = document.querySelector(
    'meta[name="description"]'
  );

  if (description && pageDescriptions[lang]) {
    description.setAttribute("content", pageDescriptions[lang]);
  }
}

function setLanguage(lang) {
  if (lang !== "en" && lang !== "am") return;

  language = lang;

  document.documentElement.lang = lang;
  document.body.classList.toggle("am", lang === "am");

  // Translate elements with bilingual data attributes.
  document.querySelectorAll("[data-en][data-am]").forEach(element => {
    const translatedText = element.dataset[lang];

    if (translatedText !== undefined) {
      // These are trusted, developer-authored translations.
      // innerHTML preserves intentional inline formatting such as <em>.
      element.innerHTML = translatedText;
    }
  });

  // Update language button.
  if (langBtn) {
    langBtn.textContent = lang === "en" ? "አማ" : "EN";

    langBtn.setAttribute(
      "aria-label",
      lang === "en" ? "Switch to Amharic" : "Switch to English"
    );
  }

  // Update page title and description.
  document.title = pageTitles[lang];
  updateMetaDescription(lang);

  // Update Open Graph description if available.
  const ogDescription = document.querySelector(
    'meta[property="og:description"]'
  );

  if (ogDescription && pageDescriptions[lang]) {
    ogDescription.setAttribute("content", pageDescriptions[lang]);
  }

  // Update Twitter description if available.
  const twitterDescription = document.querySelector(
    'meta[name="twitter:description"]'
  );

  if (twitterDescription && pageDescriptions[lang]) {
    twitterDescription.setAttribute("content", pageDescriptions[lang]);
  }

  // Store selected language in the current browser session.
  try {
    sessionStorage.setItem("hanitech-language", lang);
  } catch (error) {
    // Continue if browser storage is unavailable.
  }
}

// Language button event.
if (langBtn) {
  langBtn.addEventListener("click", () => {
    setLanguage(language === "en" ? "am" : "en");
  });
}

// Restore language during the current session.
try {
  const savedLanguage = sessionStorage.getItem("hanitech-language");

  if (savedLanguage === "en" || savedLanguage === "am") {
    language = savedLanguage;
  }
} catch (error) {
  // Use the default language.
}

setLanguage(language);

// ==========================================
// 3. MOBILE NAVIGATION
// ==========================================

function closeMobileMenu() {
  if (!nav || !menu) return;

  nav.classList.remove("open");

  menu.setAttribute("aria-expanded", "false");
  menu.setAttribute("aria-label", "Open navigation menu");
  menu.textContent = "☰";
}

function openMobileMenu() {
  if (!nav || !menu) return;

  nav.classList.add("open");

  menu.setAttribute("aria-expanded", "true");
  menu.setAttribute("aria-label", "Close navigation menu");
  menu.textContent = "✕";
}

if (menu && nav) {
  menu.addEventListener("click", () => {
    const isOpen = nav.classList.contains("open");

    if (isOpen) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  });

  // Close menu when a navigation link is selected.
  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMobileMenu);
  });

  // Close menu with Escape key.
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeMobileMenu();
    }
  });

  // Close menu when clicking outside it.
  document.addEventListener("click", event => {
    const clickedInsideNav = nav.contains(event.target);
    const clickedMenuButton = menu.contains(event.target);

    if (!clickedInsideNav && !clickedMenuButton) {
      closeMobileMenu();
    }
  });
}

// ==========================================
// 4. AUTOMATIC COPYRIGHT YEAR
// ==========================================

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// ==========================================
// 5. PACKAGE SELECTION
// ==========================================

document.querySelectorAll("[data-select-package]").forEach(link => {
  link.addEventListener("click", () => {
    const packageSelect = inquiryForm?.querySelector(
      'select[name="package"]'
    );

    if (!packageSelect) return;

    const selectedPackage = link.dataset.selectPackage;

    const matchingOption = Array.from(packageSelect.options).find(
      option => option.value === selectedPackage
    );

    if (matchingOption) {
      packageSelect.value = selectedPackage;

      packageSelect.dispatchEvent(
        new Event("change", { bubbles: true })
      );
    }
  });
});

// ==========================================
// 6. FORM VALIDATION HELPERS
// ==========================================

function getFieldValue(formData, fieldName) {
  const value = formData.get(fieldName);

  return value === null ? "" : String(value).trim();
}

function showFormMessage(message, type = "error") {
  if (!formNotice) return;

  formNotice.textContent = message;

  formNotice.classList.remove("success", "error");
  formNotice.classList.add(type);

  formNotice.setAttribute("role", "status");
  formNotice.setAttribute("aria-live", "polite");
}

function clearFormMessage() {
  if (!formNotice) return;

  formNotice.textContent = "";
  formNotice.classList.remove("success", "error");
}

function isValidOptionalNumber(value) {
  if (value === "") return true;

  const number = Number(value);

  return Number.isSafeInteger(number) && number >= 0;
}

function getOptionalNumber(value) {
  return value === "" ? null : Number(value);
}

// ==========================================
// 7. INQUIRY FORM SUBMISSION
// ==========================================

if (inquiryForm) {
  inquiryForm.addEventListener("submit", async event => {
    event.preventDefault();

    const submitButton = inquiryForm.querySelector(
      'button[type="submit"], input[type="submit"]'
    );

    if (!submitButton) {
      console.error("Inquiry form submit button was not found.");
      return;
    }

    // Native HTML validation.
    if (!inquiryForm.reportValidity()) return;

    const formData = new FormData(inquiryForm);

    const fullName = getFieldValue(formData, "name");
    const businessName = getFieldValue(formData, "business");
    const phone = getFieldValue(formData, "phone");
    const email = getFieldValue(formData, "email");
    const software = getFieldValue(formData, "software");
    const packageName = getFieldValue(formData, "package");
    const branchesValue = getFieldValue(formData, "branches");
    const usersValue = getFieldValue(formData, "users");
    const message = getFieldValue(formData, "message");

    // ======================================
    // Honeypot spam protection
    // ======================================

    const honeypot = getFieldValue(formData, "website");

    if (honeypot !== "") {
      // Do not reveal honeypot detection to automated bots.
      inquiryForm.reset();
      return;
    }

    // ======================================
    // Validate required fields
    // ======================================

    if (fullName.length < 2) {
      showFormMessage(
        language === "am"
          ? "እባክዎ ሙሉ ስምዎን በትክክል ያስገቡ።"
          : "Please enter your full name."
      );
      return;
    }

    if (businessName.length < 2) {
      showFormMessage(
        language === "am"
          ? "እባክዎ የንግድ ስምዎን ያስገቡ።"
          : "Please enter your business name."
      );
      return;
    }

    if (phone.length < 6 || phone.length > 30) {
      showFormMessage(
        language === "am"
          ? "እባክዎ ትክክለኛ ስልክ ቁጥር ያስገቡ።"
          : "Please enter a valid phone number."
      );
      return;
    }

    if (!software) {
      showFormMessage(
        language === "am"
          ? "እባክዎ የሚፈልጉትን ሶፍትዌር ይምረጡ።"
          : "Please select the software you need."
      );
      return;
    }

    if (!packageName) {
      showFormMessage(
        language === "am"
          ? "እባክዎ ፓኬጅ ይምረጡ።"
          : "Please select a package."
      );
      return;
    }

    if (!isValidOptionalNumber(branchesValue)) {
      showFormMessage(
        language === "am"
          ? "የቅርንጫፍ ብዛት ትክክለኛ አይደለም።"
          : "Please enter a valid number of branches."
      );
      return;
    }

    if (!isValidOptionalNumber(usersValue)) {
      showFormMessage(
        language === "am"
          ? "የተጠቃሚዎች ብዛት ትክክለኛ አይደለም።"
          : "Please enter a valid number of users."
      );
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showFormMessage(
        language === "am"
          ? "እባክዎ ትክክለኛ Email ያስገቡ።"
          : "Please enter a valid email address."
      );
      return;
    }

    // ======================================
    // Prepare Firestore document
    // ======================================

    const payload = {
      fullName,
      businessName,
      phone,
      email: email || null,
      software,
      package: packageName,
      branches: getOptionalNumber(branchesValue),
      users: getOptionalNumber(usersValue),
      message,
      status: "pending",
      source: "website",
      createdAt: serverTimestamp()
    };

    // ======================================
    // Prevent duplicate submissions
    // ======================================

    if (submitButton.disabled) return;

    const originalButtonText =
      submitButton.tagName === "INPUT"
        ? submitButton.value
        : submitButton.textContent;

    submitButton.disabled = true;
    submitButton.setAttribute("aria-busy", "true");

    if (submitButton.tagName === "INPUT") {
      submitButton.value =
        language === "am" ? "በመላክ ላይ..." : "Sending...";
    } else {
      submitButton.textContent =
        language === "am" ? "በመላክ ላይ..." : "Sending...";
    }

    showFormMessage(
      language === "am"
        ? "ጥያቄዎ በመላክ ላይ ነው..."
        : "Submitting your inquiry...",
      "success"
    );

    // ======================================
    // Save inquiry to Firebase Firestore
    // ======================================

    try {
      await addDoc(
        collection(db, "inquiries"),
        payload
      );

      inquiryForm.reset();

      showFormMessage(
        language === "am"
          ? "ጥያቄዎ በተሳካ ሁኔታ ተልኳል! HaniTech Digital በቅርቡ ያገኝዎታል።"
          : "Your inquiry has been submitted successfully. HaniTech Digital will contact you soon.",
        "success"
      );

    } catch (error) {
      console.error("Inquiry submission failed:", error);

      let errorMessage;

      if (error.code === "permission-denied") {
        errorMessage = language === "am"
          ? "ጥያቄው አልተላከም። የFirebase Firestore Rules እና App Check ቅንብርን ያረጋግጡ።"
          : "Submission was denied. Please check Firebase Firestore Rules and App Check configuration.";
      } else if (
        error.code === "unavailable" ||
        error.code === "network-request-failed"
      ) {
        errorMessage = language === "am"
          ? "የኢንተርኔት ችግር አለ። እባክዎ እንደገና ይሞክሩ።"
          : "Network error. Please check your internet connection and try again.";
      } else {
        errorMessage = language === "am"
          ? "ጥያቄዎን መላክ አልተቻለም። እባክዎ በኋላ እንደገና ይሞክሩ።"
          : "We could not submit your inquiry. Please try again later.";
      }

      showFormMessage(errorMessage, "error");

    } finally {
      submitButton.disabled = false;
      submitButton.removeAttribute("aria-busy");

      if (submitButton.tagName === "INPUT") {
        submitButton.value = originalButtonText;
      } else {
        submitButton.textContent = originalButtonText;
      }
    }
  });
}

// ==========================================
// 8. CLEAR FORM ERROR WHEN USER EDITS
// ==========================================

if (inquiryForm) {
  inquiryForm.addEventListener("input", () => {
    if (formNotice?.classList.contains("error")) {
      clearFormMessage();
    }
  });

  inquiryForm.addEventListener("change", () => {
    if (formNotice?.classList.contains("error")) {
      clearFormMessage();
    }
  });
}

// ==========================================
// 9. INITIAL PAGE SETUP
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
  closeMobileMenu();

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
});

// ==========================================
// END OF HaniTech Digital SCRIPT
// ==========================================
