
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app-check.js";

const firebaseConfig = {
  apiKey: "AIzaSyDd3HrGRSVeJFX5sUceZpw6ShZ8rGyoptk",
  authDomain: "hanitech-digital-website.firebaseapp.com",
  projectId: "hanitech-digital-website",
  storageBucket: "hanitech-digital-website.firebasestorage.app",
  messagingSenderId: "592182178092",
  appId: "1:592182178092:web:5f0ecc02b33f749b1a7c89"
};

const app = initializeApp(firebaseConfig);

// Firebase App Check - reCAPTCHA Enterprise
export const appCheck = initializeAppCheck(app, {
  provider: new ReCaptchaEnterpriseProvider(
    "6LfOT0kuAAAAAAe-63vyH3b5hzW1NTboeZgsxDhV"
  ),
  isTokenAutoRefreshEnabled: true
});

// Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

import { getToken } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app-check.js";

getToken(appCheck, false)
  .then(result => {
    console.log("App Check Token:", result.token ? "SUCCESS" : "FAILED");
  })
  .catch(error => {
    console.error("App Check Error:", error);
  });
