
import { db } from "./firebase-config.js";
import {
  addDoc,
  collection,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const nav = document.getElementById("mainNav");
const menu = document.getElementById("menuToggle");
const langBtn = document.getElementById("langToggle");

let language = "en";

function setLanguage(lang) {
  language = lang;
  document.documentElement.lang = lang;
  document.body.classList.toggle("am", lang === "am");

  document.querySelectorAll("[data-en][data-am]").forEach(el => {
    el.innerHTML = el.dataset[lang];
  });

  if (langBtn) {
    langBtn.textContent = lang === "en" ? "አማ" : "EN";
  }

  document.title = lang === "en"
    ? "HaniTech Digital | Your Business Digital Assistant"
    : "HaniTech Digital | የንግድዎ ዲጂታል ረዳት";
}

if (langBtn) {
  langBtn.addEventListener("click", () => {
    setLanguage(language === "en" ? "am" : "en");
  });
}

if (menu && nav) {
  menu.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(open));
    menu.textContent = open ? "✕" : "☰";
  });

  nav.querySelectorAll("a").forEach(a => {
    a.addEventListener("click", () => {
      nav.classList.remove("open");
      menu.setAttribute("aria-expanded", "false");
      menu.textContent = "☰";
    });
  });
}

const year = document.getElementById("year");
if (year) {
  year.textContent = new Date().getFullYear();
}

document.querySelectorAll("[data-select-package]").forEach(link => {
  link.addEventListener("click", () => {
    const packageSelect = document.querySelector(
      '#inquiryForm select[name="package"]'
    );

    if (packageSelect) {
      packageSelect.value = link.dataset.selectPackage;
    }
  });
});

const inquiryForm = document.getElementById("inquiryForm");

if (inquiryForm) {
  inquiryForm.addEventListener("submit", async event => {
    event.preventDefault();

    const button = inquiryForm.querySelector('button[type="submit"]');
    const notice = document.getElementById("formNotice");

    if (!inquiryForm.reportValidity()) return;

    const values = new FormData(inquiryForm);
    const clean = key => (values.get(key) || "").toString().trim();

    // Honeypot: silently reject automated submissions
    const honeypot = clean("website");

    if (honeypot) {
      inquiryForm.reset();
      return;
    }

    const payload = {
      fullName: clean("name"),
      businessName: clean("business"),
      phone: clean("phone"),
      email: clean("email"),
      software: clean("software"),
      package: clean("package"),
      branches: clean("branches") ? Number(clean("branches")) : null,
      users: clean("users") ? Number(clean("users")) : null,
      message: clean("message"),
      status: "pending",
      createdAt: serverTimestamp(),
      source: "website"
    };

    button.disabled = true;

    const original = button.textContent;
    button.textContent = language === "am"
      ? "በመላክ ላይ..."
      : "Sending...";

    notice.textContent = language === "am"
      ? "ጥያቄዎ በመላክ ላይ ነው..."
      : "Submitting your inquiry...";

    try {
      // Save inquiry to Firestore
      await addDoc(collection(db, "inquiries"), payload);

      // Send email notification through Vercel API
      try {
        const emailResponse = await fetch("/api/send-inquiry", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            ...payload,
            website: honeypot
          })
        });

        if (!emailResponse.ok) {
          console.error("Email notification failed");
        }
      } catch (emailError) {
        console.error("Email notification error:", emailError);
      }

      inquiryForm.reset();

      notice.textContent = language === "am"
        ? "ጥያቄዎ ተልኳል! HaniTech Digital በቅርቡ ያገኝዎታል።"
        : "Your inquiry has been submitted successfully. HaniTech Digital will contact you soon.";

      notice.classList.add("success");

    } catch (error) {
      console.error("Inquiry submission failed:", error);

      notice.textContent = language === "am"
        ? "ጥያቄው አልተላከም። እባክዎ ኢንተርኔትዎን ያረጋግጡና እንደገና ይሞክሩ።"
        : "We could not submit your inquiry. Please check your connection and try again.";

      notice.classList.remove("success");

    } finally {
      button.disabled = false;
      button.textContent = original;
    }
  });
}
