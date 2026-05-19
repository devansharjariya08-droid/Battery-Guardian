// ============================================================
// dashboard.js — Main Data Loop (Premium Redesign)
// ============================================================

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

// Circular Gauge logic (Full Circle)
function setCircularGauge(id, pct) {
  const el = document.getElementById(id);
  if (el) {
    pct = Math.min(100, Math.max(0, pct));
    const circumference = 283; // 2 * pi * 45
    const offset = circumference - (circumference * pct / 100);
    el.style.strokeDashoffset = offset;
  }
}

// Semi-Circle Gauge logic
function setSemiCircleGauge(id, pct) {
  const el = document.getElementById(id);
  if (el) {
    pct = Math.min(100, Math.max(0, pct));
    const circumference = 110; // pi * 35
    const offset = circumference - (circumference * pct / 100);
    el.style.strokeDashoffset = offset;
  }
}

function fmt(value, decimals) {
  if (value === undefined || value === null) return "--";
  return Number(value).toFixed(decimals);
}

function timeLabel() {
  return new Date().toLocaleTimeString("en-GB");
}

function setLiveStatus(connected) {
  const label = document.getElementById("liveLabel");
  if (connected) {
    if (label) label.textContent = "Live";
  } else {
    if (label) label.textContent = "Disconnected";
  }
}

function updateThermalBadge(thermalClass) {
  const badge = document.getElementById("thermalBadge");
  if (!badge) return;

  badge.classList.remove("text-green", "text-yellow", "text-red");

  if (thermalClass === 0) {
    badge.textContent = "Low";
    badge.classList.add("text-green");
  } else if (thermalClass === 1) {
    badge.textContent = "Warning";
    badge.classList.add("text-yellow");
  } else if (thermalClass === 2) {
    badge.textContent = "High";
    badge.classList.add("text-red");
  } else {
    badge.textContent = "--";
  }
}

function updateHealthText(id, value) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove("text-green", "text-yellow", "text-red");
  if (value >= 80) {
    el.textContent = "Excellent";
    el.classList.add("text-green");
  } else if (value >= 60) {
    el.textContent = "Good";
    el.classList.add("text-green");
  } else if (value >= 40) {
    el.textContent = "Fair";
    el.classList.add("text-yellow");
  } else {
    el.textContent = "Poor";
    el.classList.add("text-red");
  }
}

function updateRiskText(id, value) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove("text-blue", "text-yellow", "text-red");
  if (value < 0.2) {
    el.textContent = "Low";
    el.classList.add("text-blue");
  } else if (value < 0.6) {
    el.textContent = "Medium";
    el.classList.add("text-yellow");
  } else {
    el.textContent = "High";
    el.classList.add("text-red");
  }
}

// ============================================================
// UI UPDATE LOGIC (Extracted for both Firebase & Simulation)
// ============================================================
function updateDashboardUI(data) {
  const t = timeLabel();

  // ── Circular Gauges ─────────────────────────────────────
  setText("valSoc", fmt(data.soc, 0));
  setCircularGauge("svgGaugeSoc", data.soc);

  setText("valSoh", fmt(data.ml_soh, 0));
  setSemiCircleGauge("svgGaugeSoh", data.ml_soh);
  updateHealthText("scHealthText", data.ml_soh);

  // ── Vehicle Status Card Metrics ─────────────────────────
  setText("valRange", fmt(data.range_km, 0));
  setText("valTemp", fmt(data.temperature, 1));
  updateHealthText("vsmHealthText", data.soh !== undefined ? data.soh : data.ml_soh);
  updateRiskText("vsmRiskText", data.ml_anomaly);

  // ── Mini Cards ──────────────────────────────────────────
  setText("valVoltageCard", fmt(data.voltage, 1));
  setText("valCurrentCard", fmt(data.current, 1));
  setText("valTempCard", fmt(data.temperature, 1));
  setText("valSocMini", fmt(data.soc, 1));

  // Push to Large Charts
  pushToChart(chartVoltage, t, data.voltage);
  pushToChart(chartCurrent, t, data.current);
  pushToChart(chartTemp, t, data.temperature);
  pushToChart(chartSoc, t, data.soc);

  // ── AI Diagnostics Card ─────────────────────────────────
  setText("valMlAnomaly", fmt(data.ml_anomaly, 3));
  setText("valMlRul", fmt(data.ml_rul, 0));
  updateThermalBadge(data.ml_thermal);

  // Push to AI Trend Charts
  pushToChart(chartAnomaly, t, data.ml_anomaly);
  pushToChart(chartRul, t, data.ml_rul);

  // ── Side Panels ─────────────────────────────────────────
  setText("valCycles", data.cycles !== undefined ? data.cycles : "--");
  setText("valTimestamp", data.timestamp !== undefined ? data.timestamp + "s" : "--");

  // ── Alerts (Backward compatibility with alerts.js) ──────
  checkAlerts(data);
  updateCardStatus("cardVoltage", data, "voltage");
  updateCardStatus("cardCurrent", data, "current");
  updateCardStatus("cardTempCard", data, "temperature");
  updateCardStatus("cardSocMini", data, "soc");

  // ── Raw Data Feed (Fallback View) ───────────────────────
  const rawDataList = document.getElementById("rawDataList");
  if (rawDataList) {
    let rows = "";
    // Build a table row for every key in the data object
    for (const [key, val] of Object.entries(data)) {
      // Format number slightly if it's too long
      const displayVal = typeof val === "number" && !Number.isInteger(val) ? val.toFixed(4) : val;
      rows += `<tr>
        <td class="raw-val-key">${key}</td>
        <td class="raw-val-num">${displayVal}</td>
      </tr>`;
    }
    rawDataList.innerHTML = rows;
  }
}

// ============================================================
// MAIN FIREBASE LISTENER
// ============================================================
let firebaseActive = false; // Flag to prevent simulation from overlapping real data

window.batteryDB.ref(window.batteryDataPath).on("value",
  function (snapshot) {
    const data = snapshot.val();
    if (!data) {
      if (!firebaseActive) setLiveStatus(false);
      return;
    }
    firebaseActive = true;
    setLiveStatus(true);
    updateDashboardUI(data);
  },
  function (error) {
    console.error("[Firebase] Read error:", error);
    if (!firebaseActive) setLiveStatus(false);
  }
);

// ============================================================
// SIMULATION MODE (For testing chart patterns)
// ============================================================
function startSimulation() {
  console.log("Starting Dashboard Simulation...");
  let simTime = 0;

  // Set initial base values
  let s_volt = 12.6, s_curr = 0.0, s_temp = 25.0, s_soc = 95.0;
  let s_anom = 0.05, s_rul = 450, s_soh = 98.0;
  
  // Drive cycle states: 0=idle, 1=accel, 2=cruise, 3=regen braking
  let driveState = 0;
  let stateTimer = 0;

  setInterval(() => {
    // Only run simulation if Firebase isn't providing real data
    if (firebaseActive) return;

    simTime++;
    stateTimer--;
    
    // Change state randomly when timer runs out
    if (stateTimer <= 0) {
       const rand = Math.random();
       if (rand < 0.2) { driveState = 0; stateTimer = 5 + Math.random()*5; } // Idle 5-10s
       else if (rand < 0.5) { driveState = 1; stateTimer = 4 + Math.random()*6; } // Accel 4-10s
       else if (rand < 0.8) { driveState = 2; stateTimer = 10 + Math.random()*10; } // Cruise 10-20s
       else { driveState = 3; stateTimer = 3 + Math.random()*4; } // Regen 3-7s
    }

    setLiveStatus(true);
    document.getElementById("liveLabel").textContent = "Simulation";
    document.getElementById("liveLabel").style.color = "var(--orange)";

    // Apply EV Physics based on state
    let targetCurr = 0;
    if (driveState === 0) targetCurr = 0.5; // Aux power only
    else if (driveState === 1) targetCurr = 15.0 + Math.random()*5; // High discharge (Acceleration)
    else if (driveState === 2) targetCurr = 5.0 + Math.random()*2; // Constant discharge (Cruising)
    else if (driveState === 3) targetCurr = -8.0 - Math.random()*4; // Regen charging (Braking)

    // Smooth transition for current (simulates motor inductance/inertia)
    s_curr += (targetCurr - s_curr) * 0.4;
    
    // Voltage sags based on current (Internal resistance simulation)
    let baseVolt = 11.0 + (s_soc / 100) * 1.8; // Open circuit voltage 11.0V to 12.8V
    s_volt = baseVolt - (s_curr * 0.04) + (Math.random()-0.5)*0.02; // V = OCV - I*R

    // SoC changes based on current (Coulomb counting, slightly accelerated for demo visual)
    s_soc -= (s_curr / 3600) * 20; 
    if (s_soc < 0) s_soc = 0; if (s_soc > 100) s_soc = 100;

    // Temperature rises with high current, cools at idle
    let heatGen = Math.abs(s_curr) * 0.03;
    let cooling = (s_temp - 25.0) * 0.015;
    s_temp += heatGen - cooling + (Math.random()-0.5)*0.1;

    // Anomaly score fluctuates slightly based on temp/current stress
    let stress = (Math.abs(s_curr) > 15 || s_temp > 40) ? 0.25 : 0.05;
    s_anom += (stress - s_anom) * 0.1 + (Math.random()-0.5)*0.02;
    if(s_anom < 0) s_anom = 0; if (s_anom > 1) s_anom = 1;

    const dummyData = {
      voltage: s_volt,
      current: s_curr,
      temperature: s_temp,
      soc: s_soc,
      ml_soh: s_soh,
      ml_anomaly: s_anom,
      ml_rul: s_rul,
      ml_thermal: s_temp > 45 ? 2 : (s_temp > 40 ? 1 : 0),
      range_km: s_soc * 3.5,
      cycles: 12,
      timestamp: simTime,
      soh: s_soh
    };

    updateDashboardUI(dummyData);
  }, 1000); // Update every 1 second
}

// Start simulation automatically (it will pause if real Firebase data comes in)
setTimeout(startSimulation, 1000);

// ============================================================
// SETTINGS MODAL LOGIC
// ============================================================
const modal = document.getElementById("settingsModal");
const btnOpen = document.getElementById("btnSettingsOpen");
const btnClose = document.getElementById("settingsClose");
const btnCancel = document.getElementById("settingsCancel");
const btnSave = document.getElementById("settingsSave");

if (btnOpen && modal) {
  btnOpen.addEventListener("click", (e) => {
    e.preventDefault();
    modal.classList.add("active");
  });

  const closeModal = () => modal.classList.remove("active");

  btnClose.addEventListener("click", closeModal);
  btnCancel.addEventListener("click", closeModal);

  btnSave.addEventListener("click", () => {
    const name = document.getElementById("inputVehicleName").value;
    const vin = document.getElementById("inputVehicleVin").value;
    const photo = document.getElementById("inputVehiclePhoto").value;

    // Update Sidebar
    setText("displaySidebarName", name);
    setText("displaySidebarVin", "VIN: " + vin);
    const sidePhoto = document.getElementById("displaySidebarPhoto");
    if (sidePhoto) sidePhoto.src = photo;

    // Update Main Status Card
    const mainName = document.getElementById("displayMainName");
    if (mainName) mainName.textContent = name;
    const mainPhoto = document.getElementById("displayMainPhoto");
    if (mainPhoto) mainPhoto.src = photo;

    closeModal();
  });
}

// ============================================================
// MOBILE MENU LOGIC
// ============================================================
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileCloseBtn = document.getElementById("mobileCloseBtn");
const sidebarOverlay = document.getElementById("sidebarOverlay");
const dashSidebar = document.getElementById("dashSidebar");

function openMobileMenu() {
  if (!dashSidebar) return;
  dashSidebar.classList.add("mobile-open");
  if (sidebarOverlay) sidebarOverlay.classList.add("active");
}

function closeMobileMenu() {
  if (!dashSidebar) return;
  dashSidebar.classList.remove("mobile-open");
  if (sidebarOverlay) sidebarOverlay.classList.remove("active");
}

if (mobileMenuBtn) mobileMenuBtn.addEventListener("click", openMobileMenu);
if (mobileCloseBtn) mobileCloseBtn.addEventListener("click", closeMobileMenu);
if (sidebarOverlay) sidebarOverlay.addEventListener("click", closeMobileMenu);

// Close menu if a nav link is clicked on mobile
document.querySelectorAll(".dash-sidebar .nav-item").forEach(link => {
  link.addEventListener("click", () => {
    if (window.innerWidth <= 900) closeMobileMenu();
  });
});

// Update display of close button based on screen size
window.addEventListener("resize", () => {
  if (mobileCloseBtn) {
    mobileCloseBtn.style.display = window.innerWidth <= 900 ? "block" : "none";
  }
  if (window.innerWidth > 900) closeMobileMenu();
});
if (mobileCloseBtn && window.innerWidth <= 900) mobileCloseBtn.style.display = "block";
