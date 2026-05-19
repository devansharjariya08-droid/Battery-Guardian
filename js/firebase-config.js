// ============================================================
// firebase-config.js — Firebase Initialisation
//
// This file sets up the connection to your Firebase
// Realtime Database. The credentials here are the same
// ones you use in your ESP32 platformio.ini file.
//
// TO UPDATE: Replace the values below with your own project
// credentials from Firebase Console → Project Settings.
// ============================================================

// ── Your Firebase project credentials ─────────────────────
// Get these from: Firebase Console → Project Settings → Your Apps
const FIREBASE_CONFIG = {
  apiKey:      "AIzaSyADqpp7Sq1-UaerMmJfspEb3cuMlulma1w",
  authDomain:  "adaptive-battery-guardian.firebaseapp.com",
  databaseURL: "https://adaptive-battery-guardian-default-rtdb.firebaseio.com",
  projectId:   "adaptive-battery-guardian",
  storageBucket: "adaptive-battery-guardian.firebasestorage.app",
  messagingSenderId: "233993643141",
  appId:       "1:233993643141:web:1ebb798cf27cd9ccac75ec"
};

// ── Initialise Firebase app ────────────────────────────────
// firebase-app-compat.js must be loaded before this file
const app = firebase.initializeApp(FIREBASE_CONFIG);

// ── Get reference to Realtime Database ────────────────────
const db = firebase.database();

// ── Path where ESP32 pushes all data ──────────────────────
// Must match the path in your firebase.h → "/battery/live"
const DATA_PATH = "/battery/live";

// ── Export db and DATA_PATH for use in dashboard.js ───────
// (Not using ES modules — plain globals work fine for a
//  static HTML site without a bundler)
window.batteryDB       = db;
window.batteryDataPath = DATA_PATH;
