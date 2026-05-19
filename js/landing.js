// ============================================================
// landing.js — EV Guardian Battery Module Interactive Effects
// Contains:
//   1. 3D card tilt — mouse-follow tilt on the demo card
//   2. Stat ticker  — animate numbers on load
// ============================================================

// ─────────────────────────────────────────────────────────────
// 1. 3D CARD TILT ON MOUSE MOVE
// The hero card follows mouse position with a subtle 3D tilt.
// ─────────────────────────────────────────────────────────────
(function initCardTilt() {
  const card = document.getElementById("evgHeroCard3d");
  if (!card) return;

  const MAX_TILT = 8; // max degrees of tilt

  document.addEventListener("mousemove", (e) => {
    // Get mouse position as fraction of screen (-0.5 to 0.5)
    const xRatio = (e.clientX / window.innerWidth)  - 0.5;
    const yRatio = (e.clientY / window.innerHeight) - 0.5;

    // Apply tilt — invert Y so moving up tilts card back
    const rotateX = -yRatio * MAX_TILT;
    const rotateY =  xRatio * MAX_TILT;

    card.style.transform = `
      rotateX(${rotateX}deg)
      rotateY(${rotateY}deg)
      translateY(-6px)
    `;
  });

  // Reset on mouse leave
  document.addEventListener("mouseleave", () => {
    card.style.transform = "";
  });
})();

// ─────────────────────────────────────────────────────────────
// 2. STAT NUMBER TICKER
// Animates the stat numbers (2s, 94%, 4) counting up from 0
// on load for a dynamic first impression.
// ─────────────────────────────────────────────────────────────
(function initStatTicker() {
  const stats = [
    { selector: ".evg-bat-stats .evg-stat:nth-child(1) .evg-num", target: 2,  suffix: "s",  decimals: 0 },
    { selector: ".evg-bat-stats .evg-stat:nth-child(3) .evg-num", target: 94, suffix: "%",  decimals: 0 },
    { selector: ".evg-bat-stats .evg-stat:nth-child(5) .evg-num", target: 4,  suffix: "",   decimals: 0 }
  ];

  const duration = 1500; // ms for count-up animation

  // Delay start slightly
  setTimeout(() => {
    stats.forEach(s => {
      const el = document.querySelector(s.selector);
      if (!el) return;

      const start = performance.now();

      function tick(now) {
        const elapsed  = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out expo
        const eased    = 1 - Math.pow(2, -10 * progress);
        const current  = s.decimals > 0
          ? (eased * s.target).toFixed(s.decimals)
          : Math.round(eased * s.target);

        el.textContent = current + s.suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
    });
  }, 300);
})();

// ─────────────────────────────────────────────────────────────
// 3. THEME TOGGLE
// ─────────────────────────────────────────────────────────────
(function initThemeToggle() {
  const toggle = document.getElementById('globalCheckbox');
  if (!toggle) return;

  // Check saved theme or default to light
  const currentTheme = localStorage.getItem('bg_theme') || 'light';
  if (currentTheme === 'dark') {
    document.body.setAttribute('data-theme', 'dark');
    toggle.checked = true;
  } else {
    document.body.setAttribute('data-theme', 'light');
    toggle.checked = false;
  }

  toggle.addEventListener('change', (e) => {
    if (e.target.checked) {
      document.body.setAttribute('data-theme', 'dark');
      localStorage.setItem('bg_theme', 'dark');
    } else {
      document.body.setAttribute('data-theme', 'light');
      localStorage.setItem('bg_theme', 'light');
    }
  });
})();
