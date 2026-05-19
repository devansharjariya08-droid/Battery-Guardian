// ============================================================
// theme.js — Dashboard Theme Switcher
//
// Manages three themes: light · dark · violet
// Theme preference is saved to localStorage so it persists
// across browser sessions.
//
// Usage: Called by the theme toggle buttons in dashboard.html
//   setTheme("light")
//   setTheme("dark")
//   setTheme("violet")
// ============================================================

// Storage key for persisting theme choice
const THEME_KEY = "bg_theme";

// ── Available themes ───────────────────────────────────────
const THEMES = {
  light:  { label: "Light",  icon: "☀️" },
  dark:   { label: "Dark",   icon: "🌙" },
  violet: { label: "Violet", icon: "💜" }
};

// ── Apply a theme to the page ─────────────────────────────
// Sets data-theme on <body> which triggers CSS variable switch
function setTheme(themeName) {
  if (!THEMES[themeName]) return;

  // Apply to body
  document.body.setAttribute("data-theme", themeName);

  // Save to localStorage for next visit
  localStorage.setItem(THEME_KEY, themeName);

  // Update active state on theme buttons
  document.querySelectorAll(".theme-btn").forEach(btn => {
    btn.classList.toggle("theme-btn--active", btn.dataset.theme === themeName);
  });

  // Update Chart.js chart colours if charts are initialised
  // (charts.js must be loaded first)
  if (typeof updateChartTheme === "function") {
    updateChartTheme(themeName);
  }
}

// ── Load saved theme on page load ─────────────────────────
function loadSavedTheme() {
  const saved = localStorage.getItem(THEME_KEY) || "light";
  setTheme(saved);
}

// ── Run on DOM ready ──────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  loadSavedTheme();

  // Attach click handlers to all theme buttons
  // Buttons are rendered in dashboard.html with data-theme attribute:
  //   <button class="theme-btn" data-theme="light">☀️</button>
  document.querySelectorAll(".theme-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      setTheme(btn.dataset.theme);
    });
  });
});
