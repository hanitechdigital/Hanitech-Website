
import { initializeApp, getApp, getApps } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app-check.js";

// ==========================================
// HaniTech Digital Website
// Firebase Configuration
// Firebase SDK 10.12.5
// ==========================================

// Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyDd3HrGRSVeJFX5sUceZpw6ShZ8rGyoptk",
  authDomain: "hanitech-digital-website.firebaseapp.com",
  projectId: "hanitech-digital-website",
  storageBucket: "hanitech-digital-website.firebasestorage.app",
  messagingSenderId: "592182178092",
  appId: "1:592182178092:web:5f0ecc02b33f749b1a7c89"
};

// ==========================================
// 1. INITIALIZE FIREBASE
// ==========================================

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

// ==========================================
// 2. INITIALIZE FIREBASE APP CHECK
// ==========================================

// Prevent duplicate App Check initialization.
let appCheckInstance;

try {
  appCheckInstance = initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(
      "6LfOT0kuAAAAAAe-63vyH3b5hzW1NTboeZgsxDhV"
    ),
    isTokenAutoRefreshEnabled: true
  });
} catch (error) {
  // App Check may already be initialized for this Firebase app.
  console.warn("Firebase App Check initialization:", error);
}

// ==========================================
// 3. INITIALIZE FIREBASE AUTHENTICATION
// ==========================================

export const auth = getAuth(app);

// ==========================================
// 4. INITIALIZE FIRESTORE DATABASE
// ==========================================

export const db = getFirestore(app);

// ==========================================
// 5. EXPORT FIREBASE INSTANCES
// ==========================================

export { app, appCheckInstance };

// ==========================================
// END OF FIREBASE CONFIGURATION
// ==========================================
