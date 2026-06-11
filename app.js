const setOptions = [1, 2, 3, 4, 5, 6, "2-3", "3-4", "4-5", "5-6"];
const repOptions = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, "6-8", "8-10", "10-12", "12-15", "15-20", "20-30", "25-30", "10 each leg", "12 each leg", "15 each leg", "30 sec", "45 sec", "60 sec"];
const exerciseOptions = ["Incline Push-ups", "Push-ups", "Bench Dips", "Dumbbell Bench Press", "Dumbbell Chest Press", "Dumbbell Shoulder Press", "Sit-ups", "Squats", "Lunges", "Glute Bridges", "Dumbbell Goblet Squats", "Leg Raises", "Rows", "Dumbbell Rows", "Towel Rows", "Plank", "Walk / Cardio"];
const mealOptions = ["Breakfast", "Snack 1", "Lunch", "Snack 2", "Dinner", "Snack 3", "Custom Meal"];
const bodyOptions = ["Body Check", "Weigh In", "Measurements"];
const macroGoals = { calories: 2600, protein: 150, carbs: 160, fat: 85 };
const macroDefinitions = [
  { key: "calories", name: "Calories", color: "#35b9ff" },
  { key: "protein", name: "Protein", color: "#49e38b" },
  { key: "carbs", name: "Carbs", color: "#ffca54" },
  { key: "fat", name: "Fat", color: "#ff6f61" },
];

const weeklyWorkoutPlan = {
  Monday: [
    ["Incline Push-ups", "3", "12", "#49e38b"],
    ["Push-ups", "3", "8-10", "#35b9ff"],
    ["Bench Dips", "3", "10-12", "#ffca54"],
    ["Dumbbell Bench Press", "3", "10-12", "#35b9ff"],
    ["Dumbbell Chest Press", "3", "10-12", "#ff6f61"],
    ["Dumbbell Shoulder Press", "3", "10-12", "#a78bfa"],
    ["Sit-ups", "3", "25-30", "#49e38b"],
  ],
  Tuesday: [
    ["Squats", "4", "12-15", "#49e38b"],
    ["Lunges", "3", "10 each leg", "#35b9ff"],
    ["Glute Bridges", "3", "15-20", "#ffca54"],
    ["Dumbbell Goblet Squats", "3", "12-15", "#ff6f61"],
    ["Leg Raises", "3", "12-15", "#a78bfa"],
    ["Sit-ups", "3", "25-30", "#49e38b"],
  ],
  Wednesday: [
    ["Rows", "3", "10-12", "#35b9ff"],
    ["Dumbbell Rows", "3", "10-12", "#a78bfa"],
    ["Towel Rows", "3", "8-12", "#49e38b"],
    ["Plank", "3", "30-60 sec", "#ffca54"],
    ["Walk / Cardio", "1", "20-30", "#ff6f61"],
    ["Sit-ups", "3", "25-30", "#49e38b"],
  ],
  Thursday: [
    ["Push-ups", "4", "8-12", "#35b9ff"],
    ["Bench Dips", "3", "10-12", "#ffca54"],
    ["Dumbbell Bench Press", "3", "10-12", "#35b9ff"],
    ["Dumbbell Shoulder Press", "3", "10-12", "#a78bfa"],
    ["Incline Push-ups", "3", "12-15", "#49e38b"],
    ["Sit-ups", "3", "25-30", "#49e38b"],
  ],
  Friday: [
    ["Squats", "4", "12-15", "#49e38b"],
    ["Glute Bridges", "3", "15-20", "#ffca54"],
    ["Leg Raises", "3", "12-15", "#a78bfa"],
    ["Dumbbell Goblet Squats", "3", "12-15", "#ff6f61"],
    ["Sit-ups", "3", "25-30", "#49e38b"],
  ],
};

const plan = [
  { day: "Monday", title: "Push + Sit-ups", tags: ["Bench Press", "Push-ups", "Shoulders", "Sit-ups"], color: "#35b9ff" },
  { day: "Tuesday", title: "Legs + Sit-ups", tags: ["Squats", "Lunges", "Glutes", "Sit-ups"], color: "#49e38b" },
  { day: "Wednesday", title: "Pull + Sit-ups", tags: ["Rows", "Dumbbell Rows", "Towel Rows", "Sit-ups"], color: "#a78bfa" },
  { day: "Thursday", title: "Push Volume + Sit-ups", tags: ["Bench Press", "Dips", "Press", "Sit-ups"], color: "#ff6f61" },
  { day: "Friday", title: "Legs + Sit-ups", tags: ["Goblet Squats", "Bridges", "Raises", "Sit-ups"], color: "#ffca54" },
  { day: "Weekend", title: "Recovery + Sit-ups", tags: ["Walk", "Mobility", "Sit-ups"], color: "#35b9ff" },
];

let logMode = "workout";
let entries = JSON.parse(localStorage.getItem("pulseforgeEntries") || "[]");
let deferredInstallPrompt = null;
const dataVersion = "2026-06-11-full-session-v1";
if (localStorage.getItem("pulseforgeDataVersion") !== dataVersion) {
  localStorage.removeItem("pulseforgeEntries");
  localStorage.removeItem("pulseforgeLastSaved");
  localStorage.setItem("pulseforgeDataVersion", dataVersion);
  entries = [];
}

function toDateValue(date) {
  const copy = new Date(date);
  copy.setMinutes(copy.getMinutes() - copy.getTimezoneOffset());
  return copy.toISOString().slice(0, 10);
}
function getSelectedDate() { return document.querySelector("#entryDate")?.value || toDateValue(new Date()); }
function weekdayName(value = getSelectedDate()) { return new Date(`${value}T12:00:00`).toLocaleDateString(undefined, { weekday: "long" }); }
function friendlyDate(value) { return new Date(`${value}T12:00:00`).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }); }
function weekdayLabel(value) {
  const today = toDateValue(new Date());
  const yesterday = toDateValue(new Date(Date.now() - 86400000));
  const tomorrow = toDateValue(new Date(Date.now() + 86400000));
  if (value === today) return "Today";
  if (value === yesterday) return "Yesterday";
  if (value === tomorrow) return "Tomorrow";
  return weekdayName(value);
}
function optionHtml(values, selected) { return values.map((value) => `<option ${String(value) === String(selected) ? "selected" : ""}>${value}</option>`).join(""); }
function datalistHtml(values) { return values.map((value) => `<option value="${value}"></option>`).join(""); }
function selectedEntries() { return entries.filter((entry) => entry.date === getSelectedDate()); }
function selectedPlan() {
  const day = weekdayName();
  return weeklyWorkoutPlan[day] || [["Sit-ups", "3", "25-30", "#49e38b"], ["Walk / Cardio", "1", "20-30", "#35b9ff"]];
}

function setEntryDate(value) {
  document.querySelector("#entryDate").value = value;
  document.querySelector("#entryWeekday").textContent = weekdayLabel(value);
  renderAll();
}

function saveEntryObject(entry) {
  entries.unshift(entry);
  entries = entries.slice(0, 200);
  localStorage.setItem("pulseforgeEntries", JSON.stringify(entries));
  localStorage.setItem("pulseforgeLastSaved", new Date().toISOString());
  renderAll();
}

function getExerciseStatus(name) {
  const item = selectedEntries().find((entry) => entry.type === "Workout" && entry.name === name);
  return item?.status || "Open";
}

function quickSaveExercise(name, sets, reps, status) {
  saveEntryObject({ type: "Workout", name, meta: `${sets} x ${reps}`, status, date: getSelectedDate() });
}

function renderMoves() {
  const day = weekdayName();
  const moves = selectedPlan();
  const planItem = plan.find((item) => item.day === day);
  document.querySelector("#sessionTitle").textContent = planItem?.title || "Recovery + Sit-ups";
  document.querySelector("#sessionDateLabel").textContent = friendlyDate(getSelectedDate());
  document.querySelector("#sessionCount").textContent = `${moves.length} moves`;
  document.querySelector("#workoutValue").textContent = day;
  document.querySelector("#todayMoves").innerHTML = moves.map(([name, sets, reps, color], index) => {
    const status = getExerciseStatus(name);
    return `
      <article class="movement ${status !== "Open" ? "movement-done" : ""}">
        <span class="move-icon" style="background:${color}">${index + 1}</span>
        <div class="move-copy">
          <strong>${name}</strong>
          <small>${sets} sets x ${reps} reps</small>
        </div>
        <div class="move-actions">
          <span class="badge">${status}</span>
          <button type="button" data-quick-log="${name}" data-sets="${sets}" data-reps="${reps}" data-status="Full">Full</button>
          <button type="button" data-quick-log="${name}" data-sets="${sets}" data-reps="${reps}" data-status="Partial">Partial</button>
        </div>
      </article>`;
  }).join("");
  document.querySelectorAll("[data-quick-log]").forEach((button) => {
    button.addEventListener("click", () => quickSaveExercise(button.dataset.quickLog, button.dataset.sets, button.dataset.reps, button.dataset.status));
  });
}

function nutritionFromEntry(entry) {
  if (entry.nutrition) return entry.nutrition;
  const meta = entry.meta || "";
  return {
    calories: Number(meta.match(/(\d+)\s*cal/i)?.[1] || 0),
    protein: Number(meta.match(/P\s*(\d+)/i)?.[1] || 0),
    carbs: Number(meta.match(/C\s*(\d+)/i)?.[1] || 0),
    fat: Number(meta.match(/F\s*(\d+)/i)?.[1] || 0),
  };
}
function getDailyMacros() {
  return selectedEntries().filter((entry) => entry.type === "Meal").reduce((totals, entry) => {
    const n = nutritionFromEntry(entry);
    totals.calories += Number(n.calories || 0);
    totals.protein += Number(n.protein || 0);
    totals.carbs += Number(n.carbs || 0);
    totals.fat += Number(n.fat || 0);
    return totals;
  }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
}
function getMacroRows() {
  const totals = getDailyMacros();
  return macroDefinitions.map((macro) => ({ ...macro, actual: totals[macro.key], goal: macroGoals[macro.key], pct: Math.round((totals[macro.key] / macroGoals[macro.key]) * 100) }));
}
function renderMacros() {
  const rows = getMacroRows();
  document.querySelector("#heroMetrics").innerHTML = ["calories", "carbs", "protein"].map((key) => {
    const row = rows.find((item) => item.key === key);
    return `<div class="ring" style="--pct:${row.pct};--ring:${row.color}"><span>${row.pct}%</span><small>${row.name}</small></div>`;
  }).join("");
  const html = rows.map((macro) => `<div class="macro"><div><strong>${macro.name}</strong><small>${macro.actual} / ${macro.goal} (${macro.pct}%)</small></div><span class="bar"><i style="--value:${macro.pct}%;--color:${macro.color}"></i></span></div>`).join("");
  document.querySelector("#macroGrid").innerHTML = html;
  document.querySelector("#progressRows").innerHTML = html;
}

function renderPlan() {
  document.querySelector("#planList").innerHTML = plan.map((item) => `<article class="plan-card"><header><div><p class="eyebrow" style="color:${item.color}">${item.day}</p><h2>${item.title}</h2></div><span class="badge">planned</span></header><div class="chips">${item.tags.map((tag) => `<span class="chip">${tag}</span>`).join("")}</div></article>`).join("");
}
function renderTimeline() {
  const list = selectedEntries();
  document.querySelector("#entryCount").textContent = `${list.length} ${list.length === 1 ? "entry" : "entries"}`;
  document.querySelector("#todayLogged").textContent = `${list.length} items`;
  if (!list.length) {
    document.querySelector("#timeline").innerHTML = `<div class="empty-log">No entries yet. Use the session window or fast entry to start tracking.</div>`;
    return;
  }
  document.querySelector("#timeline").innerHTML = list.slice(0, 20).map((entry) => `<article class="timeline-item"><div><small>${friendlyDate(entry.date)} · ${entry.type}</small><strong>${entry.name}</strong><small>${entry.meta}</small></div><span class="badge">${entry.status}</span></article>`).join("");
}
function renderMeasurements() {
  const lastBody = entries.find((entry) => entry.type === "Body");
  if (lastBody?.weight) document.querySelector("#weightValue").textContent = `${lastBody.weight} lb`;
  document.querySelector("#measureGrid").innerHTML = [
    ["Weight", lastBody?.weight || "--", "lb"],
    ["Waist", lastBody?.waist || "--", "in"],
    ["Protein Goal", macroGoals.protein, "g"],
    ["Calorie Goal", macroGoals.calories, "cal"],
  ].map(([label, value, unit]) => `<div><small>${label}</small><strong>${value}</strong><span>${unit}</span></div>`).join("");
}
function renderAll() {
  renderMoves();
  renderMacros();
  renderTimeline();
  renderMeasurements();
  document.querySelector("#storageStatus").textContent = `${entries.length} local ${entries.length === 1 ? "entry" : "entries"} saved on this device`;
}

function setMode(mode) {
  logMode = mode;
  document.querySelectorAll("[data-log-mode]").forEach((button) => button.classList.toggle("segment-active", button.dataset.logMode === mode));
  document.querySelectorAll(".workout-fields").forEach((el) => el.classList.toggle("hidden", mode !== "workout"));
  document.querySelectorAll(".meal-fields").forEach((el) => el.classList.toggle("hidden", mode !== "meal"));
  document.querySelectorAll(".body-fields").forEach((el) => el.classList.toggle("hidden", mode !== "body"));
  const options = mode === "meal" ? mealOptions : mode === "body" ? bodyOptions : exerciseOptions;
  document.querySelector("#entryNameLabel").textContent = mode === "meal" ? "Meal" : mode === "body" ? "Body Entry" : "Exercise";
  document.querySelector("#entryOptions").innerHTML = datalistHtml(options);
  document.querySelector("#entryName").value = options[0];
}

function saveEntry(event) {
  event.preventDefault();
  const name = document.querySelector("#entryName").value || "Entry";
  const date = getSelectedDate();
  if (logMode === "meal") {
    const nutrition = {
      calories: Number(document.querySelector("#caloriesInput").value || 0),
      protein: Number(document.querySelector("#proteinInput").value || 0),
      carbs: Number(document.querySelector("#carbsInput").value || 0),
      fat: Number(document.querySelector("#fatInput").value || 0),
    };
    saveEntryObject({ type: "Meal", name, date, nutrition, meta: `${nutrition.calories} cal | P ${nutrition.protein} C ${nutrition.carbs} F ${nutrition.fat}`, status: `${Math.round((nutrition.calories / macroGoals.calories) * 100)}%` });
    return;
  }
  if (logMode === "body") {
    const weight = document.querySelector("#bodyWeightInput").value;
    const waist = document.querySelector("#waistInput").value;
    saveEntryObject({ type: "Body", name, date, weight, waist, meta: `${weight} lb | Waist ${waist}`, status: "saved" });
    return;
  }
  saveEntryObject({ type: "Workout", name, date, meta: `${document.querySelector("#setsSelect").value} x ${document.querySelector("#repsSelect").value}`, status: document.querySelector("#completionSelect").value });
}

function activateTab(screen) {
  document.querySelectorAll(".screen").forEach((el) => el.classList.toggle("screen-active", el.dataset.screen === screen));
  document.querySelectorAll("[data-tab]").forEach((el) => el.classList.toggle("tab-active", el.dataset.tab === screen));
  if (location.hash.slice(1) !== screen) history.replaceState(null, "", `#${screen}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function exportLocalData() {
  const blob = new Blob([JSON.stringify({ app: "PulseForge", exportedAt: new Date().toISOString(), entries }, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `pulseforge-local-data-${toDateValue(new Date())}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
}
function clearLocalData() {
  if (!window.confirm("Clear workout, meal, and body entries stored on this device?")) return;
  entries = [];
  localStorage.removeItem("pulseforgeEntries");
  localStorage.removeItem("pulseforgeLastSaved");
  renderAll();
}
async function installApp() {
  if (!deferredInstallPrompt) {
    document.querySelector("#installButton").textContent = "Use Share > Add";
    setTimeout(() => document.querySelector("#installButton").textContent = "Install", 2400);
    return;
  }
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
}
function registerOfflineApp() {
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./service-worker.js").catch(() => {});
}
function init() {
  document.querySelector("#setsSelect").innerHTML = optionHtml(setOptions, 3);
  document.querySelector("#repsSelect").innerHTML = optionHtml(repOptions, "10-12");
  setEntryDate(toDateValue(new Date()));
  setMode("workout");
  document.querySelectorAll("[data-tab]").forEach((button) => button.addEventListener("click", () => activateTab(button.dataset.tab)));
  document.querySelectorAll("[data-tab-jump]").forEach((button) => button.addEventListener("click", () => activateTab(button.dataset.tabJump)));
  document.querySelectorAll("[data-log-mode]").forEach((button) => button.addEventListener("click", () => setMode(button.dataset.logMode)));
  document.querySelector("#entryDate").addEventListener("change", (event) => setEntryDate(event.target.value));
  document.querySelectorAll("[data-date-shift]").forEach((button) => button.addEventListener("click", () => setEntryDate(toDateValue(new Date(Date.now() + Number(button.dataset.dateShift) * 86400000)))));
  document.querySelector("#entryForm").addEventListener("submit", saveEntry);
  document.querySelector("#exportButton").addEventListener("click", exportLocalData);
  document.querySelector("#clearButton").addEventListener("click", clearLocalData);
  document.querySelector("#installButton").addEventListener("click", installApp);
  window.addEventListener("beforeinstallprompt", (event) => { event.preventDefault(); deferredInstallPrompt = event; });
  renderPlan();
  renderAll();
  registerOfflineApp();
  const launchScreen = location.hash.replace("#", "");
  if (["today", "log", "progress", "plan"].includes(launchScreen)) activateTab(launchScreen);
}
init();
