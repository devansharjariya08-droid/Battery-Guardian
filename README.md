# Battery Guardian — Web Dashboard

A clean, password-protected dashboard for monitoring your ESP32 battery management system in real time via Firebase.

---

## File Structure

```
battery-dashboard/
  index.html          ← Landing page
  login.html          ← Password login page
  dashboard.html      ← Main dashboard (protected)
  css/
    landing.css       ← Landing page styles
    login.css         ← Login page styles
    dashboard.css     ← Dashboard styles
  js/
    auth.js           ← Password + session management
    firebase-config.js ← Firebase credentials
    charts.js         ← Chart.js setup (all 6 charts)
    alerts.js         ← Alert threshold logic
    dashboard.js      ← Main Firebase listener + UI updates
```

---

## Setup (2 steps)

### Step 1 — Add your Firebase credentials

Open `js/firebase-config.js` and fill in your project values:

```js
const FIREBASE_CONFIG = {
  apiKey:      "YOUR_API_KEY",
  databaseURL: "https://adaptive-battery-guardian-default-rtdb.firebaseio.com",
  ...
};
```

Get these from: **Firebase Console → Project Settings → Your Apps → Web App**

### Step 2 — Change the dashboard password

Open `js/auth.js` and update:

```js
const DASHBOARD_PASSWORD = "BatteryGuardian2025";
```

---

## Deploy to GitHub Pages (free hosting)

1. Create a new GitHub repository (e.g. `battery-dashboard`)
2. Upload all files keeping the folder structure
3. Go to **Settings → Pages → Source → main branch / root**
4. Your site will be live at: `https://yourusername.github.io/battery-dashboard`

---

## Firebase Database Rules

Your Firebase Realtime Database rules must allow public reads for the dashboard to work.
In Firebase Console → Realtime Database → Rules, set:

```json
{
  "rules": {
    ".read": true,
    ".write": false
  }
}
```

This allows anyone with the URL to read data (dashboard reads it),
but only your ESP32 (with the secret key) can write.

---

## Alert Thresholds

| Parameter     | Warning        | Danger         |
|---------------|----------------|----------------|
| Voltage       | < 10.0V        | > 12.8V or < 9.0V |
| Temperature   | > 40°C         | > 50°C         |
| SoC           | < 20%          | < 10%          |
| Anomaly Score | > 0.5          | > 0.7          |
| Thermal Class | 1 (Warn)       | 2 (Danger)     |
| SoH           | < 80%          | < 60%          |
| PWM Level     | < 50%          | = 0%           |
