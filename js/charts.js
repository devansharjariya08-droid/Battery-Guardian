// ============================================================
// charts.js — Chart.js Line Chart Setup
// ============================================================

const MAX_POINTS = 60;

// ── Large Chart Options (with axes) ───────────────────────
function makeLargeChartOptions(yMin, yMax, yLabel) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 300 },
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: ctx => ` ${ctx.parsed.y.toFixed(2)} ${yLabel}`
        }
      }
    },
    scales: {
      x: {
        grid:  { color: "rgba(0, 0, 0, 0.05)" }, // Dim vertical lines
        ticks: { color: "var(--text-muted)", font: { family: 'Inter', size: 10 }, maxTicksLimit: 6 }
      },
      y: {
        suggestedMin: yMin,
        suggestedMax: yMax,
        grid:  { color: "rgba(0, 0, 0, 0.05)" }, // Dim horizontal lines
        ticks: { color: "var(--text-muted)", font: { family: 'Inter', size: 10 } }
      }
    }
  };
}

// ── Mini Chart Options (Sparklines, no axes) ────────────────
function makeMiniChartOptions(yMin, yMax) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 300 },
    layout: { padding: 0 },
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false }
    },
    scales: {
      x: { display: false },
      y: {
        display: false,
        min: yMin,
        max: yMax
      }
    }
  };
}

// ── Helper: create a Chart.js dataset config ──────────────
function makeDataset(color, isMini = false) {
  return {
    data: [],
    borderColor:     color + "80",   // Dimmed line (50% opacity)
    backgroundColor: color + "10",   // Very dim fill
    borderWidth:     isMini ? 2 : 2,
    pointRadius:     0,
    pointHoverRadius: isMini ? 0 : 6,
    tension:         0.4,           // smooth curve
    fill:            true
  };
}

// ── Shared chart data structure ────────────────────────────
function makeChartData(color, isMini = false) {
  return {
    labels:   [],
    datasets: [ makeDataset(color, isMini) ]
  };
}

// ── Colour palette for each chart ─────────────────────────
const C_GREEN  = "#10b981";   // voltage
const C_RED    = "#ef4444";   // temperature
const C_BLUE   = "#3b82f6";   // SoC
const C_ORANGE = "#f59e0b";   // anomaly
const C_PURPLE = "#8b5cf6";   // RUL
const C_TEAL   = "#0ea5e9";   // current

// ── Initialise all 6 charts ────────────────────────────────

const chartVoltage = new Chart(
  document.getElementById("chartVoltage"),
  {
    type: "line",
    data: makeChartData(C_GREEN, false),
    options: makeLargeChartOptions(8.5, 13.0, "V")
  }
);

const chartCurrent = new Chart(
  document.getElementById("chartCurrent"),
  {
    type: "line",
    data: makeChartData(C_BLUE, false),
    options: makeLargeChartOptions(0, 6, "A")
  }
);

const chartTemp = new Chart(
  document.getElementById("chartTemp"),
  {
    type: "line",
    data: makeChartData(C_RED, false),
    options: makeLargeChartOptions(0, 80, "°C")
  }
);

const chartSoc = new Chart(
  document.getElementById("chartSoc"),
  {
    type: "line",
    data: makeChartData(C_GREEN, false),
    options: makeLargeChartOptions(0, 100, "%")
  }
);

const chartAnomaly = new Chart(
  document.getElementById("chartAnomaly"),
  {
    type: "line",
    data: makeChartData(C_ORANGE, false),
    options: makeLargeChartOptions(0, 1, "")
  }
);

const chartRul = new Chart(
  document.getElementById("chartRul"),
  {
    type: "line",
    data: makeChartData(C_PURPLE, false),
    options: makeLargeChartOptions(0, 200, "cyc")
  }
);

// ── pushToChart() ──────────────────────────────────────────
function pushToChart(chart, label, value) {
  const data   = chart.data.datasets[0].data;
  const labels = chart.data.labels;

  data.push(value);
  labels.push(label);

  if (data.length > MAX_POINTS) {
    data.shift();
    labels.shift();
  }

  chart.update("none"); 
}

// ── updateChartTheme() ─────────────────────────────────────
function updateChartTheme(themeName) {
  const themeColors = {
    light:  { grid: "rgba(0,0,0,0.05)", tick: "var(--text-muted)" },
    dark:   { grid: "rgba(255,255,255,0.08)", tick: "#8a93a6" },
    violet: { grid: "rgba(124,58,237,0.08)",  tick: "#928ab8" }
  };

  const lineColors = {
    light:  ["#10b981","#3b82f6","#8b5cf6","#10b981","#f59e0b","#8b5cf6"],
    dark:   ["#10b981","#3b82f6","#8b5cf6","#10b981","#f59e0b","#8b5cf6"],
    violet: ["#10b981","#3b82f6","#8b5cf6","#10b981","#f59e0b","#8b5cf6"]
  };

  const colors = themeColors[themeName] || themeColors.light;
  const lines  = lineColors[themeName]  || lineColors.light;

  const allCharts = [
    chartVoltage, chartCurrent, chartTemp, chartSoc, chartAnomaly, chartRul
  ];

  allCharts.forEach((chart, i) => {
    if (!chart) return;

    if (chart.options.scales.x.display !== false) {
      chart.options.scales.x.grid.color  = colors.grid;
      chart.options.scales.x.ticks.color = colors.tick;
      chart.options.scales.y.grid.color  = colors.grid;
      chart.options.scales.y.ticks.color = colors.tick;
    }

    chart.data.datasets[0].borderColor     = lines[i] + "80";
    chart.data.datasets[0].backgroundColor = lines[i] + "10";

    chart.update("none");
  });
}
