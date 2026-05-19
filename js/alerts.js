// ============================================================
// alerts.js — Alert Threshold Monitoring
//
// Checks every incoming data snapshot against defined
// thresholds and updates the alerts panel in dashboard.html.
//
// Alert Levels:
//   warn   = yellow — attention needed
//   danger = red    — immediate action required
//
// Thresholds come directly from your Dashboard_Requirement.pdf
// ============================================================

// ── Alert threshold definitions ────────────────────────────
// Each entry: { key, label, warnIf, dangerIf, unit }
//   warnIf   = function(value) returning true if warning
//   dangerIf = function(value) returning true if danger
const ALERT_RULES = [

  // Voltage alerts
  {
    key:      "voltage",
    label:    "Voltage",
    unit:     "V",
    dangerIf: v => v > 12.8,         // overvoltage
    warnIf:   v => v < 10.0 && v > 9.0
  },
  {
    key:      "voltage",
    label:    "Low Battery",
    unit:     "V",
    dangerIf: v => v < 9.0 && v > 1.0,  // critically low (>1V to ignore disconnected)
    warnIf:   () => false
  },

  // Temperature alerts
  {
    key:      "temperature",
    label:    "Temperature",
    unit:     "°C",
    warnIf:   t => t > 40 && t <= 50,
    dangerIf: t => t > 50
  },

  // State of Charge alerts
  {
    key:      "soc",
    label:    "SoC",
    unit:     "%",
    warnIf:   s => s < 20 && s >= 10,
    dangerIf: s => s < 10
  },

  // Anomaly score alerts
  {
    key:      "ml_anomaly",
    label:    "Anomaly Score",
    unit:     "",
    warnIf:   a => a > 0.5 && a <= 0.7,
    dangerIf: a => a > 0.7
  },

  // Thermal class alerts
  {
    key:      "ml_thermal",
    label:    "Thermal Risk",
    unit:     "",
    warnIf:   t => t === 1,
    dangerIf: t => t === 2
  },

  // SoH alerts
  {
    key:      "soh",
    label:    "SoH",
    unit:     "%",
    warnIf:   s => s < 80 && s >= 60,
    dangerIf: s => s < 60
  },

  // PWM alerts (throttled charging)
  {
    key:      "pwm_pct",
    label:    "PWM Level",
    unit:     "%",
    warnIf:   p => p < 50 && p > 0,
    dangerIf: p => p === 0
  }
];

// ── DOM references ─────────────────────────────────────────
const alertsPanel = document.getElementById("alertsPanel");
const alertsList  = document.getElementById("alertsList");

// ── checkAlerts() ──────────────────────────────────────────
// Called by dashboard.js with the latest Firebase data object.
// Evaluates all rules and updates the alerts panel.
//
// Parameter:
//   data — plain object with all Firebase keys as properties
function checkAlerts(data) {
  const activeAlerts = [];

  // Check every rule against the incoming data
  ALERT_RULES.forEach(rule => {
    const value = data[rule.key];
    if (value === undefined || value === null) return; // skip if key missing

    let level = null;
    if (rule.dangerIf(value)) level = "danger";
    else if (rule.warnIf(value))  level = "warn";

    if (level) {
      activeAlerts.push({
        label: rule.label,
        value: value,
        unit:  rule.unit,
        level: level
      });
    }
  });

  // ── Update alerts panel visibility ──────────────────────
  if (activeAlerts.length > 0) {
    // Show panel
    alertsPanel.classList.add("alerts-panel--visible");

    // Build alert tags HTML
    alertsList.innerHTML = activeAlerts.map(alert => `
      <span class="alert-tag alert-tag--${alert.level}">
        ${alert.level === "danger" ? "🔴" : "🟡"}
        ${alert.label}: ${typeof alert.value === "number" ? alert.value.toFixed(alert.unit === "" ? 2 : 1) : alert.value}${alert.unit}
      </span>
    `).join("");

  } else {
    // No alerts — hide panel
    alertsPanel.classList.remove("alerts-panel--visible");
    alertsList.innerHTML = "";
  }
}

// ── updateCardStatus() ─────────────────────────────────────
// Applies warning/danger CSS class to metric cards
// so they visually change colour when threshold is crossed.
//
// Parameters:
//   cardId — the id of the card div (e.g. "cardVoltage")
//   data   — the full data object
//   key    — which Firebase key this card shows
function updateCardStatus(cardId, data, key) {
  const card = document.getElementById(cardId);
  if (!card) return;

  const value = data[key];
  if (value === undefined) return;

  // Find the matching rule for this key
  const rule = ALERT_RULES.find(r => r.key === key);
  if (!rule) return;

  // Remove existing status classes first
  card.classList.remove("metric-card--warn", "metric-card--danger");

  // Apply correct class
  if (rule.dangerIf(value))     card.classList.add("metric-card--danger");
  else if (rule.warnIf(value))  card.classList.add("metric-card--warn");
}
