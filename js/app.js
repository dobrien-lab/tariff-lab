import { MARKET, demandPrice, marketState, revenueMaximum, revenueSeries, supplyPrice, welfareRegions } from "./model.js";

const STORAGE_KEY = "tariffLabProgressV1";
const APP_VERSION = 1;

const CHAPTERS = [
  { id: 1, title: "A World Without Trade", short: "Autarky", minutes: "5–10" },
  { id: 2, title: "Open the Borders", short: "Trade", minutes: "10–18" },
  { id: 3, title: "The Tariff Lab", short: "Tariffs", minutes: "18–30" },
  { id: 4, title: "Follow the Money", short: "Welfare", minutes: "30–40" },
  { id: 5, title: "The Quota Alternative", short: "Quotas", minutes: "40–44" },
  { id: 6, title: "The Congressional Decision", short: "Decision", minutes: "44–49" },
  { id: 7, title: "AP Exam Challenge", short: "FRQ", minutes: "49–58" },
];

const QUESTIONS = {
  1: [
    { id: "c1_autarky", type: "choice", prompt: "What is autarky?", options: [["no_trade", "Economic self-sufficiency with no international trade"], ["exports_only", "A market that permits exports but not imports"], ["tariff", "A tax on imported goods"]], answer: "no_trade", feedback: "Autarky means economic self-sufficiency: the country has no imports or exports." },
    { id: "c1_price", type: "number", prompt: "What is the domestic equilibrium price per ton?", prefix: "$", suffix: "per ton", answer: 1500, feedback: "Set supply equal to demand. The curves intersect at $1,500." },
    { id: "c1_quantity", type: "number", prompt: "What is the domestic equilibrium quantity?", suffix: "tons", answer: 60, feedback: "At $1,500, both domestic quantity supplied and demanded equal 60 tons." },
  ],
  2: [
    { id: "c2_imports", type: "number", prompt: "At the $1,000 world price, how many tons of steel are imported?", suffix: "tons", answer: 80, feedback: "Imports = Qd − Qs = 100 − 20 = 80 tons." },
    { id: "c2_cs", type: "choice", prompt: "What happens to domestic consumer surplus when the country opens to lower-priced imports?", options: [["increases", "It increases"], ["decreases", "It decreases"], ["same", "It stays the same"]], answer: "increases", feedback: "Consumers pay a lower price and buy more steel, so consumer surplus increases." },
    { id: "c2_exports", type: "number", prompt: "If the world price were $2,000 instead, how many tons would the country export?", suffix: "tons", answer: 80, feedback: "At $2,000, Qs = 100 and Qd = 20. Exports = 100 − 20 = 80 tons." },
    { id: "c2_ts", type: "choice", prompt: "Under the standard small-country model, what happens to total economic surplus when the country opens to trade?", options: [["increases", "It increases"], ["decreases", "It decreases"], ["same", "It stays the same"]], answer: "increases", feedback: "Voluntary trade creates gains from trade, so total economic surplus increases whether the country imports or exports." },
  ],
  3: [
    { id: "c3_price", type: "number", prompt: "With a $300 tariff, what is the domestic price of steel?", prefix: "$", suffix: "per ton", answer: 1300, feedback: "The domestic price is Pw + tariff = $1,000 + $300 = $1,300." },
    { id: "c3_qs", type: "number", prompt: "With a $300 tariff, what is domestic production?", suffix: "tons", answer: 44, feedback: "Qs = 0.08($1,300 − $750) = 44 tons." },
    { id: "c3_qd", type: "number", prompt: "With a $300 tariff, what is domestic consumption?", suffix: "tons", answer: 76, feedback: "Qd = 0.08($2,250 − $1,300) = 76 tons." },
    { id: "c3_imports", type: "number", prompt: "How many tons are imported after the $300 tariff?", suffix: "tons", answer: 32, feedback: "Imports = Qd − Qs = 76 − 44 = 32 tons." },
    { id: "c3_revenue", type: "number", prompt: "How much tariff revenue does the government collect?", prefix: "$", answer: 9600, feedback: "Government revenue = $300 × 32 imported tons = $9,600." },
    { id: "c3_max", type: "number", prompt: "Which tariff maximizes revenue in this fictional market?", prefix: "$", suffix: "per ton", answer: 250, feedback: "The revenue-maximizing tariff is $250: $250 × 40 imports = $10,000." },
  ],
  4: [
    { id: "c4_cs", type: "area", prompt: "Select consumer surplus.", answer: "cs", feedback: "Consumer surplus is below demand and above the tariff-inclusive domestic price." },
    { id: "c4_ps", type: "area", prompt: "Select producer surplus.", answer: "ps", feedback: "Producer surplus is above supply and below the domestic price." },
    { id: "c4_revenue", type: "area", prompt: "Select government tariff revenue.", answer: "revenue", feedback: "Tariff revenue is the rectangle: tariff × imported quantity." },
    { id: "c4_prod_dwl", type: "area", prompt: "Select production deadweight loss.", answer: "dwl-prod", feedback: "This triangle represents high-cost domestic output that replaces lower-cost imports." },
    { id: "c4_cons_dwl", type: "area", prompt: "Select consumption deadweight loss.", answer: "dwl-cons", feedback: "This triangle represents mutually beneficial purchases that no longer occur." },
  ],
  5: [
    { id: "c5_price", type: "choice", prompt: "What happens to the domestic price when a binding import quota is imposed?", options: [["rises", "It rises"], ["falls", "It falls"], ["same", "It remains at the world price"]], answer: "rises", feedback: "A binding quota restricts supply and raises the domestic price above the world price." },
    { id: "c5_revenue", type: "choice", prompt: "Does a quota automatically generate government revenue?", options: [["no", "No"], ["yes", "Yes"]], answer: "no", feedback: "No. The restriction creates quota rents. Government receives them only if it auctions the import licenses competitively." },
  ],
};

const AREA_LABELS = {
  cs: "Consumer surplus",
  ps: "Producer surplus",
  revenue: "Government tariff revenue",
  "dwl-prod": "Production deadweight loss",
  "dwl-cons": "Consumption deadweight loss",
};

function defaultState() {
  return {
    version: APP_VERSION,
    profile: { name: "", period: "" },
    openingVote: "",
    closingVote: "",
    draftAnswers: {},
    chapters: {},
    policy: { choice: "", concepts: [], reasoning: "" },
    frq: { paperA: false, b: "", paperC: false, d: "", e: "", f: "", g: "" },
    completionDate: "",
    updatedAt: "",
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const saved = JSON.parse(raw);
    return {
      ...defaultState(),
      ...saved,
      profile: { ...defaultState().profile, ...(saved.profile || {}) },
      policy: { ...defaultState().policy, ...(saved.policy || {}) },
      frq: { ...defaultState().frq, ...(saved.frq || {}) },
    };
  } catch {
    return defaultState();
  }
}

let state = loadState();
let appMode = null;
let currentView = "home";
let helpOpen = false;
let teacherReveals = new Set();
let activeWelfareTask = "c4_cs";
const simulatorState = new Map();

const app = document.querySelector("#app");
const header = document.querySelector("#app-header");
const modeBadge = document.querySelector("#mode-badge");
const toast = document.querySelector("#toast");

function saveState() {
  state.updatedAt = new Date().toISOString();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function escapeHTML(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function money(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function number(value) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value);
}

function todayLabel() {
  return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric" }).format(new Date());
}

function normalizeNumber(value) {
  const text = String(value ?? "").trim().replace(/^\$\s*/, "").replaceAll(",", "");
  const parsed = /^-?\d+(\.\d+)?$/.test(text) ? Number(text) : NaN;
  return Number.isFinite(parsed) ? parsed : NaN;
}

function isCorrect(question, value) {
  if (question.type === "number") return Math.abs(normalizeNumber(value) - question.answer) < 0.001;
  return String(value) === String(question.answer);
}

function displayAnswer(question, value) {
  if (value === undefined || value === null || value === "") return "—";
  if (question.type === "choice") return question.options.find(([key]) => key === value)?.[1] || value;
  if (question.type === "area") return AREA_LABELS[value] || value;
  return String(value);
}

function chapterQuestions(id) { return QUESTIONS[id] || []; }

function chapterFirstScore(id) {
  const record = state.chapters[id];
  return record?.submitted ? Number(record.firstScore || 0) : 0;
}

function chapterCorrectedScore(id) {
  if (!state.chapters[id]?.submitted) return 0;
  return chapterQuestions(id).filter(q => isCorrect(q, state.draftAnswers[q.id])).length;
}

function totalFirstScore() {
  return [1, 2, 3, 4, 5].reduce((sum, id) => sum + chapterFirstScore(id), 0);
}

function totalCorrectedScore() {
  return [1, 2, 3, 4, 5].reduce((sum, id) => sum + chapterCorrectedScore(id), 0);
}

function nextIncompleteChapter() {
  return CHAPTERS.find(ch => !state.chapters[ch.id]?.submitted)?.id || "results";
}

function isUnlocked(id) {
  if (appMode === "teacher") return true;
  if (id === 1) return true;
  return CHAPTERS.filter(ch => ch.id < id).every(ch => state.chapters[ch.id]?.submitted);
}

function notify(message) {
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => { toast.hidden = true; }, 3000);
}

function scrollTop() {
  window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

function helpPanel() {
  if (!helpOpen) return "";
  return `<aside class="help-panel no-print" aria-label="Lesson guide">
    <strong>60-minute classroom route</strong>
    <ol><li>Predict before revealing the model.</li><li>Experiment with the equation-driven graph.</li><li>Submit each chapter to see feedback, then correct mistakes.</li><li>Complete the bicycle FRQ independently on paper and online.</li></ol>
  </aside>`;
}

function renderNav() {
  const completed = CHAPTERS.filter(ch => state.chapters[ch.id]?.submitted).length;
  const items = CHAPTERS.map(ch => {
    const locked = !isUnlocked(ch.id);
    const active = currentView === ch.id;
    const done = state.chapters[ch.id]?.submitted;
    return `<li><button class="nav-item ${active ? "active" : ""}" type="button" data-go="${ch.id}" ${locked ? "disabled" : ""} aria-current="${active ? "page" : "false"}">
      <span class="nav-number">${done ? "✓" : ch.id}</span>
      <span class="nav-label">${escapeHTML(ch.short)}<br><span class="muted">${ch.minutes} min</span></span>
    </button></li>`;
  }).join("");
  const resultsUnlocked = appMode === "teacher" || state.chapters[7]?.submitted;
  return `<nav class="lesson-nav no-print" aria-label="Lesson chapters">
    <ol>${appMode === "teacher" && currentView !== 7 ? '<li><button class="nav-item" type="button" data-go="teacher"><span class="nav-number">S</span><span class="nav-label">Standalone simulator</span></button></li>' : ""}${items}<li><button class="nav-item ${currentView === "results" ? "active" : ""}" type="button" data-go="results" ${resultsUnlocked ? "" : "disabled"}><span class="nav-number">R</span><span class="nav-label">${appMode === "teacher" ? "Print resources" : "Results<br><span class=muted>58–60 min</span>"}</span></button></li></ol>
    <div class="progress-track" aria-label="${completed} of 7 chapters complete"><span style="width:${completed / 7 * 100}%"></span></div>
  </nav>`;
}

function chapterShell(content) {
  return `<div class="shell lesson-shell">${renderNav()}<div class="lesson-content">${helpPanel()}${content}</div></div>`;
}

function nextButton(target, label) {
  return `<button class="button button-secondary no-print" type="button" data-go="${target}">${label}</button>`;
}

function pointString(points) {
  return points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
}

function marketGraphSVG({ worldPrice = 1000, tariff = 0, showAreas = true, areas: shown = Object.keys(AREA_LABELS), compare = false, graphOnly = false, interactive = false, nameRegions = true, selectedArea = "", hideWorld = false, title = "Domestic steel market" } = {}) {
  const result = marketState({ worldPrice, tariff });
  const free = marketState({ worldPrice, tariff: 0 });
  const x0 = 82, yTop = 30, width = 540, height = 370, yBottom = yTop + height;
  const x = q => x0 + (q / 120) * width;
  const y = p => yBottom - (p / 2400) * height;
  const regionDescriptions = ["upper triangle", "lower left triangle", "center rectangle", "left small triangle", "right small triangle"];
  const areas = showAreas ? Object.entries(welfareRegions(result)).filter(([name]) => shown.includes(name)).map(([name, points]) => {
    const label = nameRegions ? AREA_LABELS[name] : regionDescriptions[Object.keys(AREA_LABELS).indexOf(name)];
    const coords = pointString(points.map(([q, p]) => [x(q), y(p)]));
    return `<polygon ${interactive ? `tabindex="0" role="button" aria-pressed="${selectedArea === name}"` : ""} data-area="${name}" aria-label="${label}" class="welfare-area area-${name} ${selectedArea === name ? "selected" : ""}" points="${coords}"/>`;
  }) : [];

  const qTicks = [0, 20, 40, 60, 80, 100, 120].map(q => `<path class="tick" d="M${x(q)} ${yBottom}v7"/><text class="graph-text" x="${x(q)}" y="${yBottom + 24}" text-anchor="middle">${q}</text>`).join("");
  const pTicks = [0, 500, 1000, 1500, 2000].map(p => `<path class="tick" d="M${x0 - 7} ${y(p)}h7"/><text class="graph-text" x="${x0 - 12}" y="${y(p) + 5}" text-anchor="end">$${number(p)}</text>`).join("");
  const compareGuides = compare && !hideWorld && result.price !== free.price ? `<path class="guide-line" d="M${x(free.qs)} ${y(free.price)}V${yBottom}"/><path class="guide-line" d="M${x(free.qd)} ${y(free.price)}V${yBottom}"/><text class="graph-text" x="${x(free.qs)}" y="${yBottom - 32}" text-anchor="middle">Free-trade Qs</text><text class="graph-text" x="${x(free.qd)}" y="${yBottom - 32}" text-anchor="middle">Free-trade Qd</text>` : "";
  const guide = (q, label, offset = 0) => `<path class="guide-line" d="M${x(q)} ${y(result.price)}V${yBottom}"/><text class="graph-label" x="${x(q)}" y="${yBottom - 8 - offset}" text-anchor="middle">${label}${graphOnly ? "" : ` ${number(q)}`}</text>`;
  const quantityGuides = result.qs === result.qd ? guide(result.qs, "Qe") :
    guide(result.qs, "Qs") + guide(result.qd, "Qd", Math.abs(result.qs - result.qd) < 20 ? 20 : 0);
  const tradeBracket = result.imports > 0 ? `<path d="M${x(result.qs)} ${yBottom + 40}v8H${x(result.qd)}v-8" fill="none" stroke="#12263f" stroke-width="2"/><text class="graph-label" x="${(x(result.qs) + x(result.qd)) / 2}" y="${yBottom + 66}" text-anchor="middle">Imports${graphOnly ? "" : ` ${number(result.imports)}`}</text>` : result.exports > 0 ? `<path d="M${x(result.qd)} ${yBottom + 40}v8H${x(result.qs)}v-8" fill="none" stroke="#12263f" stroke-width="2"/><text class="graph-label" x="${(x(result.qs) + x(result.qd)) / 2}" y="${yBottom + 66}" text-anchor="middle">Exports${graphOnly ? "" : ` ${number(result.exports)}`}</text>` : "";

  const description = hideWorld ? (graphOnly ? "Domestic supply and demand in autarky." : `Autarky equilibrium: ${money(result.price)} per ton and ${number(result.qs)} tons.`) :
    graphOnly ? `Domestic supply and demand, showing ${result.trade === "autarky" ? "no trade" : result.trade}.` :
      `World price ${money(result.worldPrice)}, domestic price ${money(result.price)}, domestic production ${number(result.qs)}, domestic consumption ${number(result.qd)}.`;
  return `<svg class="market-graph" viewBox="0 0 760 510" xmlns="http://www.w3.org/2000/svg" role="${interactive ? "group" : "img"}" aria-labelledby="graph-title graph-desc">
    <title id="graph-title">${escapeHTML(title)}</title>
    <desc id="graph-desc">${description}</desc>
    <rect width="760" height="510" fill="#fff"/>
    ${areas.join("")}
    <path class="axis" d="M${x0} ${yTop}V${yBottom}H${x0 + width + 22}"/>
    ${qTicks}${pTicks}
    <path class="graph-line graph-supply" d="M${x(0)} ${y(supplyPrice(0))}L${x(120)} ${y(supplyPrice(120))}"/>
    <path class="graph-line graph-demand" d="M${x(0)} ${y(demandPrice(0))}L${x(120)} ${y(demandPrice(120))}"/>
    <circle cx="${x(MARKET.equilibriumQuantity)}" cy="${y(MARKET.equilibriumPrice)}" r="5" fill="#12263f"/>
    <text class="graph-label" x="${x(MARKET.equilibriumQuantity)+10}" y="${y(MARKET.equilibriumPrice)-11}">E</text>
    ${hideWorld ? "" : `<path class="graph-world" d="M${x0} ${y(result.worldPrice)}H${x0 + width + 12}"/>`}
    ${result.price !== result.worldPrice ? `<path class="graph-tariff" d="M${x0} ${y(result.price)}H${x0 + width + 12}"/>` : ""}
    ${compareGuides}${quantityGuides}${tradeBracket}
    <text class="graph-label" x="${x(113)}" y="${y(2160)}">S</text>
    <text class="graph-label" x="${x(113)}" y="${y(840)}">D</text>
    ${hideWorld ? "" : `<text class="graph-label" x="${x0 + width + 18}" y="${y(result.worldPrice) + 5}">Pw${graphOnly ? "" : ` ${money(result.worldPrice)}`}</text>`}
    ${result.price !== result.worldPrice ? `<text class="graph-label" x="${x0 + width + 18}" y="${y(result.price) + 5}">${result.imports ? "Pw + t" : "Pe"}${graphOnly ? "" : ` ${money(result.price)}`}</text>` : ""}
    <text class="graph-label" x="18" y="${yTop + 8}">Price ($/ton)</text><text class="graph-label" x="${x0 + width}" y="${yBottom + 93}" text-anchor="end">Quantity (tons)</text>
  </svg>`;
}

function revenueChartSVG(worldPrice = 1000) {
  const peak = revenueMaximum(worldPrice);
  const rows = revenueSeries(worldPrice, 5);
  const x0 = 90, y0 = 35, width = 595, height = 180, bottom = y0 + height;
  const maxRevenue = peak ? Math.ceil(peak.revenue / 200) * 200 : 1000;
  const x = tariff => x0 + tariff / 500 * width;
  const y = revenue => bottom - revenue / maxRevenue * height;
  const path = rows.map((row, i) => `${i ? "L" : "M"}${x(row.tariff).toFixed(1)} ${y(row.revenue).toFixed(1)}`).join(" ");
  const dots = revenueSeries(worldPrice, 50).map(row => `<circle cx="${x(row.tariff)}" cy="${y(row.revenue)}" r="4" fill="#12263f"><title>${money(row.tariff)} tariff: ${money(row.revenue)} revenue</title></circle>`).join("");
  const peakLabel = peak ? `Maximum: ${money(peak.revenue)} at a ${money(peak.tariff)} tariff` : "No tariff revenue without imports";
  return `<svg viewBox="0 0 760 275" role="img" aria-label="${peakLabel}">
    <rect width="760" height="275" fill="#fff"/><path class="axis" d="M${x0} ${y0}V${bottom}H${x0 + width}"/>
    <path d="${path}" fill="none" stroke="#d8622b" stroke-width="4"/>${dots}
    ${[0,100,200,300,400,500].map(t => `<text class="graph-text" x="${x(t)}" y="${bottom + 24}" text-anchor="middle">$${t}</text>`).join("")}
    ${[0,maxRevenue/2,maxRevenue].map(r => `<text class="graph-text" x="${x0 - 10}" y="${y(r) + 5}" text-anchor="end">${money(r)}</text>`).join("")}
    ${peak ? `<circle cx="${x(peak.tariff)}" cy="${y(peak.revenue)}" r="6" fill="#d8622b"/>` : ""}
    <text class="graph-label" x="390" y="20" text-anchor="middle">${peakLabel}</text>
    <text class="graph-label" x="${x0 + width / 2}" y="${bottom + 48}" text-anchor="middle">Tariff per ton</text>
  </svg>`;
}

function simulatorHTML(id, { worldPrice = 1000, tariff = 0, lockWorld = false, lockTariff = false, revealRevenue = true, interactiveAreas = false, selectedArea = "", hideWorld = false, title = "Steel market simulator" } = {}) {
  const key = `${appMode}-${id}`;
  const chapter = {autarky: 1, trade: 2, "tariff-lab": 3, welfare: 4}[id];
  const pending = appMode === "student" && chapter && !state.chapters[chapter]?.submitted;
  const saved = simulatorState.get(key) || { worldPrice, tariff, mode: id === "teacher" ? "free" : "tariff", areas: Object.keys(AREA_LABELS), showAreas: true, compare: false, graphOnly: appMode === "teacher", showRevenue: false };
  simulatorState.set(key, saved);
  return `<section class="simulator" data-simulator="${id}" data-sim-key="${key}" data-default-world="${worldPrice}" data-default-tariff="${tariff}" data-pending="${Boolean(pending)}" data-reveal-revenue="${revealRevenue}" data-interactive-areas="${interactiveAreas || appMode === "teacher"}" data-selected-area="${escapeHTML(selectedArea)}" data-hide-world="${hideWorld}">
    <div class="simulator-head"><div><span class="eyebrow">Equation-driven model</span><h3>${escapeHTML(title)}</h3></div><div class="answer-row no-print"><button class="button button-secondary button-small" type="button" data-sim-action="fullscreen">Fullscreen</button><button class="button button-secondary button-small" type="button" data-sim-action="reset">Reset</button></div></div>
    <div class="assumption-list"><span>Small country</span><span>Homogeneous steel</span><span>No transport cost or externalities</span><span>Competitive market</span></div>
    ${id === "teacher" ? `<fieldset class="toggle-row no-print"><legend>Market policy</legend>${[["autarky","Autarky"],["free","Free trade"],["tariff","Tariff"]].map(([mode,label]) => `<label><input type="radio" name="market-mode" data-sim-mode value="${mode}" ${saved.mode === mode ? "checked" : ""}> ${label}</label>`).join("")}</fieldset>` : ""}
    ${hideWorld && lockTariff ? "" : `<div class="simulator-controls no-print">
      ${hideWorld ? "" : `<div class="control-card"><label class="control-label" for="${id}-world"><span>World price</span><output data-output="world">${money(saved.worldPrice)}</output></label><div class="control-pair"><input id="${id}-world" data-sim-input="world" type="range" min="1000" max="2000" step="50" value="${saved.worldPrice}" ${lockWorld ? "disabled" : ""}><input class="answer-input" data-sim-number="world" type="number" min="1000" max="2000" step="1" value="${saved.worldPrice}" aria-label="Exact world price" ${lockWorld ? "disabled" : ""}></div></div>`}
      <div class="control-card"><label class="control-label" for="${id}-tariff"><span>Import tariff per ton</span><output data-output="tariff">${money(saved.tariff)}</output></label><div class="control-pair"><input id="${id}-tariff" data-sim-input="tariff" type="range" min="0" max="500" step="50" value="${saved.tariff}" ${lockTariff ? "disabled" : ""}><input class="answer-input" data-sim-number="tariff" type="number" min="0" max="500" step="1" value="${saved.tariff}" aria-label="Exact tariff" ${lockTariff ? "disabled" : ""}></div></div>
    </div>`}
    ${!lockTariff ? `<div class="mission-row no-print" aria-label="Tariff mission presets">${[0,100,300,500].map(t => `<button class="mission-button ${saved.tariff === t ? "active" : ""}" type="button" data-tariff-preset="${t}">${t === 0 ? "Free trade" : `${money(t)} tariff`}</button>`).join("")}${pending && id === "tariff-lab" ? `<button class="mission-button" type="button" data-sim-action="trial">Test this tariff’s revenue</button>` : ""}</div>` : ""}
    <div class="toggle-row no-print">${!interactiveAreas || appMode === "teacher" ? `<label><input type="checkbox" data-sim-toggle="areas" ${saved.showAreas ? "checked" : ""}> Welfare areas</label>` : ""}${!hideWorld ? `<label><input type="checkbox" data-sim-toggle="compare" ${saved.compare ? "checked" : ""}> Free-trade comparison</label>` : ""}${!pending ? `<label><input type="checkbox" data-sim-toggle="graphOnly" ${saved.graphOnly ? "checked" : ""}> Graph-only mode</label>` : ""}${revealRevenue ? `<label><input type="checkbox" data-sim-toggle="revenue" ${saved.showRevenue ? "checked" : ""}> Revenue chart</label>` : ""}</div>
    ${appMode === "teacher" ? `<fieldset class="toggle-row no-print"><legend>Shaded regions</legend>${Object.entries(AREA_LABELS).map(([area,label]) => `<label><input type="checkbox" data-sim-area value="${area}" ${saved.areas.includes(area) ? "checked" : ""}> ${label}</label>`).join("")}</fieldset>` : ""}
    <div class="graph-wrap" data-sim-graph></div>
    <div class="metric-grid" data-sim-metrics></div>
    <div class="revenue-chart" data-sim-revenue ${saved.showRevenue && revealRevenue ? "" : "hidden"}></div>
  </section>`;
}

function updateSimulator(root, editingField = null) {
  const sim = simulatorState.get(root.dataset.simKey);
  const hideWorld = root.dataset.hideWorld === "true" || sim.mode === "autarky";
  const pending = root.dataset.pending === "true";
  const scenario = { worldPrice: hideWorld ? MARKET.equilibriumPrice : sim.worldPrice, tariff: sim.mode === "tariff" ? sim.tariff : 0 };
  const result = marketState(scenario);
  const graphOnly = sim.graphOnly || pending;
  const worldOutput = root.querySelector('[data-output="world"]');
  const tariffOutput = root.querySelector('[data-output="tariff"]');
  if (worldOutput) worldOutput.textContent = money(sim.worldPrice);
  if (tariffOutput) tariffOutput.textContent = money(sim.tariff);
  root.querySelectorAll('[data-sim-input="world"], [data-sim-number="world"]').forEach(el => { if (el !== editingField) el.value = sim.worldPrice; });
  root.querySelectorAll('[data-sim-input="tariff"], [data-sim-number="tariff"]').forEach(el => { if (el !== editingField) el.value = sim.tariff; });
  root.querySelectorAll("[data-tariff-preset]").forEach(btn => btn.classList.toggle("active", Number(btn.dataset.tariffPreset) === sim.tariff));
  root.querySelectorAll("[data-sim-mode]").forEach(el => { el.checked = el.value === sim.mode; });
  root.querySelectorAll("[data-sim-area]").forEach(el => { el.checked = sim.areas.includes(el.value); });
  root.querySelectorAll("[data-sim-toggle]").forEach(el => { el.checked = sim[{areas:"showAreas",revenue:"showRevenue"}[el.dataset.simToggle] || el.dataset.simToggle]; });
  if (root.dataset.simulator === "teacher") {
    root.querySelectorAll('[data-sim-input="world"], [data-sim-number="world"]').forEach(el => { el.disabled = hideWorld; });
    root.querySelectorAll('[data-sim-input="tariff"], [data-sim-number="tariff"]').forEach(el => { el.disabled = sim.mode !== "tariff"; });
  }
  root.querySelector("[data-sim-graph]").innerHTML = marketGraphSVG({ ...scenario, showAreas: sim.showAreas, areas: sim.areas, compare: sim.compare, graphOnly, interactive: root.dataset.interactiveAreas === "true", nameRegions: !pending, selectedArea: root.dataset.selectedArea || "", hideWorld });
  const metrics = [
    ["Domestic price", money(result.price)], ["Domestic production", `${number(result.qs)} tons`], ["Domestic consumption", `${number(result.qd)} tons`],
    [result.exports ? "Exports" : "Imports", `${number(result.exports || result.imports)} tons`], ["Tariff revenue", money(result.revenue)], ["Deadweight loss", money(result.deadweightLoss)],
    ["Consumer surplus", money(result.consumerSurplus)], ["Producer surplus", money(result.producerSurplus)], ["Total surplus", money(result.totalSurplus)],
  ];
  const metricRoot = root.querySelector("[data-sim-metrics]");
  const trialRevenue = pending && root.dataset.simulator === "tariff-lab" && sim.experiment ? [["Revenue for this trial", money(result.revenue)]] : [];
  const visibleMetrics = graphOnly ? trialRevenue : metrics;
  metricRoot.hidden = !visibleMetrics.length;
  metricRoot.innerHTML = visibleMetrics.map(([label, value]) => `<div class="metric"><span>${label}</span><strong>${value}</strong></div>`).join("");
  const revenueRoot = root.querySelector("[data-sim-revenue]");
  const revenueAllowed = root.dataset.revealRevenue === "true";
  revenueRoot.hidden = !(revenueAllowed && sim.showRevenue && !graphOnly && !hideWorld);
  if (!revenueRoot.hidden) revenueRoot.innerHTML = `<h3>Tariff revenue curve</h3>${revenueChartSVG(sim.worldPrice)}<p class="small muted">Revenue first rises as the tariff grows, then falls as imports shrink. A prohibitive tariff collects no revenue because imports reach zero.</p>`;
}

function bindSimulators() {
  document.querySelectorAll("[data-simulator]").forEach(root => {
    updateSimulator(root);
    if (root.dataset.simulator === "trade") root.querySelector(".graph-world")?.classList.add("world-line-reveal");
    const sim = simulatorState.get(root.dataset.simKey);
    function setValue(key, value, editingField = null) {
      const bounds = key === "world" ? [1000, 2000] : [0, 500];
      if (editingField && (value === "" || Number(value) < bounds[0] || Number(value) > bounds[1])) return;
      if (value !== "" && Number.isFinite(Number(value))) {
        sim[key === "world" ? "worldPrice" : "tariff"] = Math.min(bounds[1], Math.max(bounds[0], Number(value)));
      }
      sim.experiment = false;
      updateSimulator(root, editingField);
    }
    root.addEventListener("input", event => {
      if (event.target.matches("[data-sim-input]")) setValue(event.target.dataset.simInput, event.target.value);
      if (event.target.matches("[data-sim-number]")) setValue(event.target.dataset.simNumber, event.target.value, event.target);
    });
    root.addEventListener("change", event => {
      if (event.target.matches("[data-sim-number]")) return setValue(event.target.dataset.simNumber, event.target.value);
      if (event.target.matches("[data-sim-mode]")) sim.mode = event.target.value;
      if (event.target.matches("[data-sim-area]")) sim.areas = [...root.querySelectorAll("[data-sim-area]:checked")].map(el => el.value);
      if (event.target.matches("[data-sim-toggle]")) {
        const key = event.target.dataset.simToggle;
        if (key === "areas") sim.showAreas = event.target.checked;
        if (key === "compare") sim.compare = event.target.checked;
        if (key === "graphOnly") sim.graphOnly = event.target.checked;
        if (key === "revenue") sim.showRevenue = event.target.checked;
      }
      updateSimulator(root);
    });
    root.addEventListener("click", event => {
      const preset = event.target.closest("[data-tariff-preset]");
      if (preset) { sim.mode = Number(preset.dataset.tariffPreset) ? "tariff" : root.dataset.simulator === "teacher" ? "free" : "tariff"; setValue("tariff", preset.dataset.tariffPreset); }
      const action = event.target.closest("[data-sim-action]")?.dataset.simAction;
      if (action === "reset") {
        Object.assign(sim, { worldPrice: Number(root.dataset.defaultWorld), tariff: Number(root.dataset.defaultTariff), mode: root.dataset.simulator === "teacher" ? "free" : "tariff", areas: Object.keys(AREA_LABELS), showAreas: true, compare: false, graphOnly: appMode === "teacher", showRevenue: false, experiment: false });
        root.dataset.selectedArea = "";
        updateSimulator(root);
      }
      if (action === "trial") { sim.experiment = true; updateSimulator(root); }
      if (action === "fullscreen") setProjection(root, !root.classList.contains("projection"));
      const area = event.target.closest("[data-area]");
      if (area && root.dataset.interactiveAreas === "true") answerWelfareArea(area.dataset.area, root);
    });
    root.addEventListener("keydown", event => {
      const area = event.target.closest("[data-area]");
      if (event.key === "Escape" && root.classList.contains("projection")) {
        setProjection(root, false);
        root.querySelector('[data-sim-action="fullscreen"]').focus();
      }
      if (area && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); answerWelfareArea(area.dataset.area, root); }
    });
  });
}

function setProjection(root, isProjected) {
  root.classList.toggle("projection", isProjected);
  const button = root.querySelector('[data-sim-action="fullscreen"]');
  button.textContent = isProjected ? "Exit fullscreen" : "Fullscreen";
  button.setAttribute("aria-pressed", String(isProjected));
}

function answerWelfareArea(area, simulatorRoot) {
  const hadFocus = document.activeElement?.dataset.area === area;
  if (appMode === "teacher") {
    simulatorRoot.dataset.selectedArea = area;
    updateSimulator(simulatorRoot);
    notify(AREA_LABELS[area]);
  } else {
    state.draftAnswers[activeWelfareTask] = area;
    saveState();
    simulatorRoot.dataset.selectedArea = area;
    updateSimulator(simulatorRoot);
    renderWelfareTaskbar();
    notify(state.chapters[4]?.submitted ? `${AREA_LABELS[area]} selected.` : "Region recorded.");
  }
  if (hadFocus) simulatorRoot.querySelector(`[data-area="${area}"]`)?.focus();
}

function renderWelfareTaskbar() {
  const root = document.querySelector("[data-welfare-taskbar]");
  if (!root) return;
  root.querySelectorAll("[data-welfare-task]").forEach(button => {
    const id = button.dataset.welfareTask;
    button.classList.toggle("active", activeWelfareTask === id);
    button.setAttribute("aria-pressed", String(activeWelfareTask === id));
    button.classList.toggle("answered", Boolean(state.draftAnswers[id]));
  });
}

function questionInput(question, value) {
  if (question.type === "number") {
    return `<div class="answer-row">${question.prefix ? `<strong>${question.prefix}</strong>` : ""}<input class="answer-input number-input" type="text" inputmode="decimal" data-answer="${question.id}" value="${escapeHTML(value || "")}" aria-label="Answer to ${escapeHTML(question.prompt)}">${question.suffix ? `<span>${escapeHTML(question.suffix)}</span>` : ""}</div>`;
  }
  if (question.type === "choice") {
    return `<div class="radio-list">${question.options.map(([key, label]) => `<label class="radio-option"><input type="radio" name="${question.id}" data-answer="${question.id}" value="${key}" ${value === key ? "checked" : ""}><span>${escapeHTML(label)}</span></label>`).join("")}</div>`;
  }
  return `<div class="callout"><strong>Use the graph above.</strong> Choose this task, then select the matching shaded region.</div>`;
}

function renderQuestion(question, index, chapterId, revealed) {
  const value = appMode === "student" ? (state.draftAnswers[question.id] ?? "") : "";
  const correct = isCorrect(question, value);
  const record = state.chapters[chapterId];
  const original = record?.firstAnswers?.[question.id];
  const originalCorrect = record?.submitted ? isCorrect(question, original) : null;
  return `<article class="question-card ${revealed && correct ? "corrected" : ""}" data-question="${question.id}">
    <div class="question-number">Question ${index + 1} · 1 point</div>
    <div class="question-prompt">${escapeHTML(question.prompt)}</div>
    ${questionInput(question, value)}
    ${revealed ? `<div class="feedback ${appMode === "teacher" || correct ? "good" : "try"}"><strong>${appMode === "teacher" ? "Answer" : correct ? "Correct" : "Check this one"}.</strong> ${escapeHTML(question.feedback)}${record?.submitted && appMode === "student" ? `<div class="small">First response: <strong>${escapeHTML(displayAnswer(question, original))}</strong> (${originalCorrect ? "correct" : "incorrect"})${String(original ?? "") !== String(value ?? "") ? ` · Current response: <strong>${escapeHTML(displayAnswer(question, value))}</strong>` : ""}</div>` : ""}</div>` : ""}
  </article>`;
}

function questionSection(chapterId, intro = "Record every answer, then submit the chapter for feedback.") {
  const questions = chapterQuestions(chapterId);
  const record = state.chapters[chapterId];
  const revealed = appMode === "teacher" ? teacherReveals.has(chapterId) : Boolean(record?.submitted);
  const error = record?.error || "";
  const first = chapterFirstScore(chapterId);
  const corrected = chapterCorrectedScore(chapterId);
  return `<section class="chapter-body">
    <span class="eyebrow">Chapter check · ${questions.length} point${questions.length === 1 ? "" : "s"}</span>
    <p>${escapeHTML(intro)}</p>
    <div class="question-set">${questions.map((q, i) => renderQuestion(q, i, chapterId, revealed)).join("")}</div>
    ${error ? `<p class="error-message" role="alert">${escapeHTML(error)}</p>` : ""}
    <div class="chapter-actions">
      <div>${record?.submitted && appMode === "student" ? `<span class="score-pill">First attempt ${first}/${questions.length}</span> <span class="score-pill">Corrected ${corrected}/${questions.length}</span>` : ""}</div>
      <div class="answer-row"><button class="button button-accent no-print" type="button" data-submit-chapter="${chapterId}">${appMode === "teacher" ? (revealed ? "Hide answer guide" : "Reveal answer guide") : record?.submitted ? "Save corrections" : "Submit chapter"}</button>${record?.submitted && appMode === "student" ? nextButton(chapterId+1, `Continue to chapter ${chapterId+1}`) : ""}</div>
    </div>
  </section>`;
}

function chapterHero(id, subtitle, art, alt, extraClass = "") {
  const chapter = CHAPTERS.find(ch => ch.id === id);
  return `<div class="chapter-hero"><div><span class="eyebrow">Chapter ${id} · ${chapter.minutes} minutes</span><h2>${escapeHTML(chapter.title)}</h2><p class="lede">${escapeHTML(subtitle)}</p></div><div class="chapter-art ${extraClass}"><img src="assets/${art}" alt="${escapeHTML(alt)}"></div></div>`;
}

function renderChapter1() {
  return `<article class="chapter-card">
    ${chapterHero(1, "Before trade, one domestic price balances steel buyers and sellers.", "autarky.png", "Illustration of an economy under a dome with no imports or exports")}
    <div class="chapter-body">
      <div class="story-grid"><div><span class="eyebrow">Predict</span><h3>What happens inside the dome?</h3><p>In autarky, the country is economically self-sufficient. Domestic supply and domestic demand alone determine the market outcome.</p><div class="callout"><strong>Essential idea:</strong> no imports and no exports.</div></div><div><span class="eyebrow">Explain</span><h3>Find equilibrium</h3><p class="formula">P<sub>S</sub> = 750 + 12.5Q<br>P<sub>D</sub> = 2250 − 12.5Q</p><p>At equilibrium, quantity supplied equals quantity demanded.</p></div></div>
      ${simulatorHTML("autarky", { worldPrice: 1500, tariff: 0, lockWorld: true, lockTariff: true, revealRevenue: false, hideWorld: true, title: "Autarky benchmark" })}
      <p><strong>Read the shaded areas:</strong> Consumer surplus lies below demand and above the price. Producer surplus lies above supply and below the price. Toggle welfare areas to see the curves on their own.</p>
    </div>
    ${questionSection(1)}
  </article>`;
}

function renderChapter2() {
  return `<article class="chapter-card">
    ${chapterHero(2, "A world price below autarky turns this country into an importer.", "cargo-ship.png", "Cargo ship carrying imported steel beams")}
    <div class="chapter-body">
      <div class="story-grid"><div><span class="eyebrow">Predict</span><h3>World price: $1,000</h3><p>Foreign suppliers can provide steel at a price below the $1,500 domestic equilibrium. What will happen to domestic production, domestic consumption, and imports?</p></div><div><span class="eyebrow">Flip the graph</span><h3>World price: $2,000</h3><p>A world price above the domestic equilibrium makes domestic producers willing to supply more than domestic consumers buy. The excess becomes exports.</p><img src="assets/oil-exports.png" alt="Illustration of an oil export ship" style="max-width:100%;height:110px;object-fit:contain"></div></div>
      ${simulatorHTML("trade", { worldPrice: 1000, tariff: 0, lockTariff: true, revealRevenue: false, title: "Imports and exports explorer" })}
      <div class="callout green"><strong>Keep the quantities distinct.</strong> Domestic production is Qs. Domestic consumption is Qd. The difference is traded across the border.</div>
    </div>
    ${questionSection(2)}
  </article>`;
}

function renderChapter3() {
  const submitted = appMode === "teacher" || Boolean(state.chapters[3]?.submitted);
  return `<article class="chapter-card">
    ${chapterHero(3, "Congress taxes imported steel. Move the tariff and watch each market outcome change.", "tariff-lobby.png", "Domestic steelworkers lobbying for tariffs and import quotas")}
    <div class="chapter-body">
      <div class="callout"><strong>Predict:</strong> Which changes more when Congress raises the tariff: imports or domestic production? A tariff is a tax on imports and a type of <strong>protectionism</strong>, a policy that restricts trade to favor domestic producers.</div>
      <div class="assumption-list"><span>Mission 1 · $0 baseline</span><span>Mission 2 · $100</span><span>Mission 3 · $300</span><span>Mission 4 · Maximize revenue</span><span>Mission 5 · $500 prohibitive</span></div>
      ${simulatorHTML("tariff-lab", { worldPrice: 1000, tariff: 0, lockWorld: true, revealRevenue: submitted, title: "Reusable tariff simulator" })}
      ${!submitted ? `<p class="callout"><strong>Revenue challenge:</strong> Find the revenue-maximizing tariff before submitting. Try a tariff, then select “Test this tariff’s revenue.” You can open the revenue curve after chapter feedback.</p>` : ""}
      <p><strong>Explain:</strong> Tariff revenue equals the tax per ton times the tons imported. A prohibitive tariff drives imports to zero and leaves the domestic price at autarky.</p>
    </div>
    ${questionSection(3)}
  </article>`;
}

function renderChapter4() {
  const selected = state.draftAnswers[activeWelfareTask] || "";
  const revealed = appMode === "teacher" ? teacherReveals.has(4) : state.chapters[4]?.submitted;
  return `<article class="chapter-card">
    ${chapterHero(4, "A $300 tariff transfers some surplus—and destroys two parts of the gains from trade.", "steel-mill-full.png", "Domestic steel mill producing steel beams")}
    <div class="chapter-body">
      <span class="eyebrow">Graph identification challenge</span><h3>Click the region named in each task</h3>
      <p><strong>Predict:</strong> Who gains when the tariff raises the domestic price? Which part of the loss is a transfer, and which part is lost to everyone?</p>
      <div class="welfare-taskbar" data-welfare-taskbar>${QUESTIONS[4].map((q, i) => `<button class="welfare-task ${activeWelfareTask === q.id ? "active" : ""} ${state.draftAnswers[q.id] ? "answered" : ""}" type="button" data-welfare-task="${q.id}">${i + 1}. ${escapeHTML(q.prompt)}</button>`).join("")}</div>
      ${simulatorHTML("welfare", { worldPrice: 1000, tariff: 300, lockWorld: true, lockTariff: true, revealRevenue: false, interactiveAreas: true, selectedArea: selected, title: "$300 tariff welfare map" })}
      <div class="two-column"><div class="callout"><strong>Production DWL</strong><br>Domestic firms expand into units that cost more to make than the world price.</div><div class="callout"><strong>Consumption DWL</strong><br>Consumers forgo units whose marginal benefit still exceeds the world price.</div></div>
      ${revealed ? `<div class="region-legend"><span><i class="legend-swatch area-cs"></i>Consumer surplus</span><span><i class="legend-swatch area-ps"></i>Producer surplus</span><span><i class="legend-swatch area-revenue"></i>Revenue</span><span><i class="legend-swatch area-dwl-prod"></i>Deadweight loss</span></div>` : ""}
    </div>
    ${questionSection(4, "Complete all five selections on the graph, then submit the chapter.")}
  </article>`;
}

function renderChapter5() {
  return `<article class="chapter-card">
    ${chapterHero(5, "A quota can recreate the same quantities as a tariff—but the money goes somewhere different.", "cargo-ship.png", "Cargo ship whose imported steel can be limited by a quota")}
    <div class="chapter-body">
      <p><strong>Predict:</strong> If Congress caps imports at 32 tons instead of taxing them, what happens to the domestic price? Who would receive the difference between the domestic and world prices?</p>
      <div class="story-grid"><div><span class="eyebrow">Binding quota</span><h3>32 imported tons</h3><p>A quota of 32 tons produces the same $1,300 domestic price, 44 tons of domestic production, and 76 tons of domestic consumption as the $300 tariff in this model.</p></div><div><span class="eyebrow">Follow the rents</span><h3>Who receives the value?</h3><p>The quota creates <strong>quota rents</strong>. They may go to license holders or foreign exporters. Government can capture the rents by auctioning the licenses competitively.</p></div></div>
      <table class="comparison-table"><thead><tr><th>Outcome</th><th>$300 tariff</th><th>32-ton quota</th></tr></thead><tbody><tr><td>Domestic price</td><td>$1,300</td><td>$1,300</td></tr><tr><td>Qs / Qd / imports</td><td>44 / 76 / 32</td><td>44 / 76 / 32</td></tr><tr><td>Government revenue</td><td>$9,600</td><td>Not automatic</td></tr><tr><td>Deadweight loss</td><td>Created</td><td>Created</td></tr></tbody></table>
      <div class="callout">The quota graph itself is not required on the AP exam. Focus on the consequences of the restriction.</div>
    </div>
    ${questionSection(5)}
  </article>`;
}

function renderChapter6() {
  const p = appMode === "student" ? state.policy : defaultState().policy;
  const stakeholders = [
    ["worker", "The steelworker", "A tariff raises the domestic steel price and expands domestic production. That can protect jobs and income in our industry."],
    ["manufacturer", "The manufacturer", "Steel is an input for cars and machinery. A tariff raises our production costs and can make our finished goods less competitive."],
    ["consumer", "The consumer", "The tariff raises prices directly and can also raise the prices of products made with steel. My purchasing power falls."],
    ["economist", "The economist", "Protection benefits producers and raises revenue, but consumer losses exceed those gains. The two deadweight-loss triangles measure the lost total surplus."],
  ];
  const concepts = ["consumer surplus", "producer surplus", "tariff revenue", "imports", "deadweight loss", "economic efficiency", "distributional effects"];
  const error = state.chapters[6]?.error || "";
  return `<article class="chapter-card">
    ${chapterHero(6, "Economic efficiency is not the only political objective. Hear each stakeholder, then advise Congress.", "tariff-lobby.png", "Steelworkers and domestic producers petitioning for trade restrictions")}
    <div class="chapter-body">
      <div class="stakeholder-grid">${stakeholders.map(([portrait, title, quote]) => `<article class="stakeholder-card"><svg class="stakeholder-portrait" viewBox="0 0 160 105" aria-hidden="true"><use href="assets/hearing.svg#${portrait}"></use></svg><div class="stakeholder-top"><h3>${title}</h3></div><blockquote>“${quote}”</blockquote></article>`).join("")}</div>
      <section class="question-set"><div class="question-card"><div class="question-number">Closing vote · not automatically graded</div><div class="question-prompt">Which policy do you recommend?</div><div class="radio-list">${[["free_trade","Maintain free trade"],["tariff","Impose a tariff"],["quota","Establish an import quota"]].map(([key,label]) => `<label class="radio-option"><input type="radio" name="policy-choice" data-policy-choice value="${key}" ${p.choice === key ? "checked" : ""}><span>${label}</span></label>`).join("")}</div></div>
      <div class="question-card"><div class="question-number">Use at least three concepts</div><div class="concept-grid">${concepts.map(c => `<label class="check-option"><input type="checkbox" data-policy-concept value="${c}" ${p.concepts.includes(c) ? "checked" : ""}><span>${c}</span></label>`).join("")}</div></div>
      <div class="question-card"><label class="question-prompt" for="policy-reasoning">Defend your recommendation with economic reasoning and at least one numerical result from the investigation.</label><textarea id="policy-reasoning" data-policy-reasoning placeholder="My recommendation is… Evidence from the steel market shows…">${escapeHTML(p.reasoning)}</textarea><p class="small muted">Your policy choice is not graded. Your teacher evaluates the quality of your economic reasoning.</p></div></section>
      ${error ? `<p class="error-message" role="alert">${escapeHTML(error)}</p>` : ""}
      <div class="chapter-actions"><span>${state.chapters[6]?.submitted ? "Decision recorded." : "Compare this vote with your opening vote."}</span><div class="answer-row"><button class="button button-accent no-print" type="button" data-complete-chapter="6">${state.chapters[6]?.submitted ? "Update recommendation" : "Record recommendation"}</button>${state.chapters[6]?.submitted && appMode === "student" ? nextButton(7,"Continue to chapter 7") : ""}</div></div>
    </div>
  </article>`;
}

function renderChapter7() {
  const f = appMode === "student" ? state.frq : defaultState().frq;
  const complete = state.chapters[7]?.submitted;
  const answerKey = appMode === "teacher" && teacherReveals.has(7);
  const error = state.chapters[7]?.error || "";
  return `<article class="chapter-card">
    <div class="chapter-hero"><div><span class="eyebrow">Chapter 7 · 49–58 minutes</span><h2>AP Exam Challenge</h2><p class="lede">Transfer the model to a new market. The steel simulator is unavailable in this chapter.</p></div><div class="chapter-art light"><div style="padding:1.5rem;color:#12263f"><div style="font-size:5rem">🚲</div><strong>The market for bicycles</strong></div></div></div>
    <div class="chapter-body">
      <div class="callout"><strong>New market:</strong> Domestic equilibrium price = $100. World price = $60. At the world price, Qs = 40 and Qd = 120. A $20 tariff raises Qs to 60 and lowers Qd to 100. Assume linear curves.</div>
      <div class="question-set">
        <article class="question-card"><div class="question-number">Part (a) · 2 points · paper graph</div><div class="question-prompt">Draw a correctly labeled domestic bicycle market showing domestic equilibrium and the world price.</div><label class="check-option"><input type="checkbox" data-frq="paperA" ${f.paperA ? "checked" : ""}> <span>I completed part (a) on paper.</span></label></article>
        <article class="question-card"><label class="question-prompt" for="frq-b">(b) Calculate imports before the tariff. · 1 point</label><div class="answer-row"><input id="frq-b" class="answer-input number-input" data-frq="b" value="${escapeHTML(f.b)}" inputmode="decimal"><span>bicycles</span></div></article>
        <article class="question-card"><div class="question-number">Part (c) · 2 points · paper graph</div><div class="question-prompt">Illustrate the tariff and label the new domestic production and consumption quantities.</div><label class="check-option"><input type="checkbox" data-frq="paperC" ${f.paperC ? "checked" : ""}> <span>I completed part (c) on paper.</span></label></article>
        <article class="question-card"><label class="question-prompt" for="frq-d">(d) Calculate government tariff revenue. · 1 point</label><div class="answer-row"><strong>$</strong><input id="frq-d" class="answer-input number-input" data-frq="d" value="${escapeHTML(f.d)}" inputmode="decimal"></div></article>
        <article class="question-card"><label class="question-prompt" for="frq-e">(e) Shade both deadweight-loss triangles on paper and calculate total deadweight loss. · 2 points</label><div class="answer-row"><strong>$</strong><input id="frq-e" class="answer-input number-input" data-frq="e" value="${escapeHTML(f.e)}" inputmode="decimal"></div></article>
        <article class="question-card"><label class="question-prompt" for="frq-f">(f) Explain why domestic bicycle manufacturers support the tariff. · 1 point</label><textarea id="frq-f" data-frq="f">${escapeHTML(f.f)}</textarea></article>
        <article class="question-card"><label class="question-prompt" for="frq-g">(g) Explain the effect on domestic consumer surplus. · 1 point</label><textarea id="frq-g" data-frq="g">${escapeHTML(f.g)}</textarea></article>
      </div>
      ${answerKey ? `<div class="feedback good"><h3>Teacher scoring key · 10 points</h3><table class="comparison-table"><tr><th>Part</th><th>Answer</th><th>Pts</th></tr><tr><td>a</td><td>Correct S/D, equilibrium, and $60 world-price graph</td><td>2</td></tr><tr><td>b</td><td>120 − 40 = 80 bicycles</td><td>1</td></tr><tr><td>c</td><td>$80 price; Qs = 60; Qd = 100</td><td>2</td></tr><tr><td>d</td><td>$20 × 40 = $800</td><td>1</td></tr><tr><td>e</td><td>Two triangles; $400 total</td><td>2</td></tr><tr><td>f</td><td>Higher price and increased domestic production</td><td>1</td></tr><tr><td>g</td><td>Decreases because price rises and consumption falls</td><td>1</td></tr></table></div>` : ""}
      ${appMode === "teacher" ? `<div class="answer-row no-print"><button class="button button-secondary" type="button" data-teacher-reveal="7">${answerKey ? "Hide scoring key" : "Show scoring key"}</button>${answerKey ? '<button class="button button-secondary" type="button" data-action="print">Print FRQ and key</button>' : ""}</div>` : ""}
      ${error ? `<p class="error-message" role="alert">${escapeHTML(error)}</p>` : ""}
      <div class="chapter-actions no-print"><span>${complete ? "FRQ responses saved for teacher review." : "This FRQ remains separate from the 20-point investigation."}</span>${appMode === "student" ? `<button class="button button-accent" type="button" data-complete-chapter="7">${complete ? "Update FRQ responses" : "Complete FRQ"}</button>` : ""}</div>
    </div>
  </article>`;
}

function reportRows() {
  return [1,2,3,4,5].flatMap(chapterId => chapterQuestions(chapterId).map((q, i) => {
    const record = state.chapters[chapterId];
    const first = record?.firstAnswers?.[q.id];
    const current = state.draftAnswers[q.id];
    return `<tr><td>Ch. ${chapterId}.${i + 1}</td><td>${escapeHTML(q.prompt)}</td><td>${escapeHTML(displayAnswer(q, first))}</td><td>${escapeHTML(displayAnswer(q, current))}</td><td>${isCorrect(q, first) ? "1" : "0"} / 1</td></tr>`;
  })).join("");
}

function renderResults() {
  const completed = CHAPTERS.filter(ch => state.chapters[ch.id]?.submitted).length;
  const date = state.completionDate || todayLabel();
  const policyLabel = { free_trade: "Maintain free trade", tariff: "Impose a tariff", quota: "Establish an import quota" }[state.closingVote] || "Not recorded";
  const openingLabel = state.openingVote === "support" ? "Support the tariff" : state.openingVote === "oppose" ? "Oppose the tariff" : "Not recorded";
  const frq = state.frq;
  return `<section class="report-card">
    <div class="report-head"><div><span class="eyebrow">AP Microeconomics · Topic 2.9</span><h2>The Tariff Lab</h2><p>Student Investigation Report</p></div><div><strong>${escapeHTML(state.profile.name || "Student")}</strong><br>Period ${escapeHTML(state.profile.period || "—")}<br>${escapeHTML(date)}</div></div>
    <div class="score-display"><div class="score-box"><span>First-attempt investigation</span><strong>${totalFirstScore()}/20</strong></div><div class="score-box"><span>Corrected investigation</span><strong>${totalCorrectedScore()}/20</strong></div><div class="score-box"><span>FRQ · teacher review</span><strong>____ /10</strong></div></div>
    <div class="no-print chapter-actions"><div><strong>${completed}/7 chapters complete</strong></div><div class="answer-row"><button class="button button-accent" type="button" data-action="print">Print / Save PDF</button><button class="button button-secondary" type="button" data-action="export">Export progress</button><label class="button button-secondary" for="import-file">Import progress</label><input id="import-file" type="file" accept="application/json" data-import hidden><button class="button button-danger" type="button" data-action="restart">Restart</button></div></div>
    <section class="report-section"><h3>Chapter breakdown</h3><table class="report-table"><thead><tr><th>Chapter</th><th>First</th><th>Corrected</th><th>Status</th></tr></thead><tbody>${[1,2,3,4,5].map(id => `<tr><td>${id}. ${CHAPTERS[id-1].title}</td><td>${chapterFirstScore(id)}/${QUESTIONS[id].length}</td><td>${chapterCorrectedScore(id)}/${QUESTIONS[id].length}</td><td>${state.chapters[id]?.submitted ? "Complete" : "Incomplete"}</td></tr>`).join("")}<tr><td>6. Congressional Decision</td><td colspan="2">Not auto-graded</td><td>${state.chapters[6]?.submitted ? "Complete" : "Incomplete"}</td></tr><tr><td>7. AP Exam Challenge</td><td colspan="2">Teacher score: ____ / 10</td><td>${state.chapters[7]?.submitted ? "Complete" : "Incomplete"}</td></tr></tbody></table></section>
    <section class="report-section"><h3>Completed steel tariff graph</h3><p>$300 tariff · Pw = $1,000 · domestic price = $1,300</p><div class="report-graph graph-wrap">${marketGraphSVG({ worldPrice: 1000, tariff: 300, showAreas: true, compare: true, title: "Completed $300 steel tariff graph" })}</div>${regionLegend()}</section>
    <section class="report-section"><h3>Original and corrected investigation responses</h3><table class="report-table"><thead><tr><th>Item</th><th>Question</th><th>First response</th><th>Corrected response</th><th>First points</th></tr></thead><tbody>${reportRows()}</tbody></table></section>
    <section class="report-section"><h3>Congressional decision</h3><p><strong>Opening vote:</strong> ${openingLabel}<br><strong>Closing recommendation:</strong> ${policyLabel}<br><strong>Concepts cited:</strong> ${escapeHTML(state.policy.concepts.join(", ") || "None recorded")}</p><p>${escapeHTML(state.policy.reasoning || "No written recommendation recorded.")}</p></section>
    <section class="report-section"><h3>AP free-response answers · teacher review</h3><p><strong>(a)</strong> Paper graph completed: ${frq.paperA ? "Yes" : "No"}<br><strong>(b)</strong> Imports: ${escapeHTML(frq.b || "—")}<br><strong>(c)</strong> Tariff added to paper graph: ${frq.paperC ? "Yes" : "No"}<br><strong>(d)</strong> Government revenue: $${escapeHTML(frq.d || "—")}<br><strong>(e)</strong> Total DWL: $${escapeHTML(frq.e || "—")}</p><p><strong>(f)</strong> ${escapeHTML(frq.f || "—")}</p><p><strong>(g)</strong> ${escapeHTML(frq.g || "—")}</p><p class="small muted">The hand-drawn bicycle graph is submitted separately or photographed for Schoology.</p></section>
  </section>`;
}

function renderTeacherResources() {
  return `<section class="report-card"><span class="eyebrow">Teacher resources</span><h2>$300 steel tariff</h2>
    <p>World price $1,000 · Domestic price $1,300 · Production 44 tons · Consumption 76 tons · Imports 32 tons</p>
    <div class="report-graph graph-wrap">${marketGraphSVG({ tariff: 300, showAreas: true, compare: true, title: "Completed steel tariff graph" })}</div>
    ${regionLegend()}
    <p>Tariff revenue: $9,600. Each deadweight-loss triangle is $3,600, for a total of $7,200.</p>
    <div class="answer-row no-print"><button class="button button-accent" type="button" data-action="print">Print steel graph</button>${nextButton(7,"Open bicycle FRQ")}${nextButton("teacher","Return to simulator")}</div>
  </section>`;
}

function regionLegend() {
  return `<div class="region-legend">${Object.entries(AREA_LABELS).filter(([key]) => key !== "dwl-cons").map(([key, label]) => `<span><i class="legend-swatch area-${key}"></i>${key === "dwl-prod" ? "Deadweight loss" : label}</span>`).join("")}</div>`;
}

function renderHome() {
  const hasProgress = Boolean(state.profile.name && state.openingVote);
  header.hidden = true;
  return `<section class="hero"><div class="hero-inner"><div class="hero-copy">
    <div class="hero-kicker"><span class="eyebrow">AP Microeconomics · CED 2.9</span></div>
    <h1>The <span>Tariff Lab</span></h1>
    <p class="lede"><strong>Your mission:</strong> You have been appointed an economic adviser to Congress. Should America protect its steel industry?</p>
    <div class="hero-actions">${hasProgress ? `<button class="button button-accent" type="button" data-action="resume">Resume ${escapeHTML(state.profile.name)}</button>` : '<button class="button button-accent" type="button" data-action="student-setup">Begin investigation</button>'}<button class="button button-secondary" type="button" data-action="teacher">Teacher mode</button><label class="button button-secondary">Import progress<input class="visually-hidden" type="file" accept="application/json" data-import></label>${hasProgress ? '<button class="button button-secondary" type="button" data-action="export">Export progress</button><button class="button button-danger" type="button" data-action="restart">Restart</button>' : ""}</div>
    <p class="hero-note">A seven-chapter, 60-minute investigation: predict, experiment, explain, and defend a policy with evidence.</p>
  </div><div class="pacing-strip" aria-label="Lesson pacing"><span><strong>0–5</strong>Opening vote</span>${CHAPTERS.map(ch => `<span><strong>${ch.minutes}</strong>${escapeHTML(ch.short)}</span>`).join("")}<span><strong>58–60</strong>Submit</span></div></div></section>`;
}

function renderStudentSetup() {
  header.hidden = true;
  return `<div class="shell"><section class="modal-card"><span class="eyebrow">Student mode</span><h2>Join the investigation</h2><p>Your work is saved automatically on this device. No account is required.</p>
    <div class="question-set"><label><strong>Student name</strong><input class="answer-input" data-profile="name" value="${escapeHTML(state.profile.name)}" autocomplete="name"></label><label><strong>Class period</strong><input class="answer-input number-input" data-profile="period" value="${escapeHTML(state.profile.period)}" inputmode="numeric"></label>
    <fieldset class="question-card"><legend class="question-prompt">Opening vote: Would you support a $300 tariff on imported steel?</legend><div class="radio-list"><label class="radio-option"><input type="radio" name="opening-vote" data-opening-vote value="support" ${state.openingVote === "support" ? "checked" : ""}> Support the tariff</label><label class="radio-option"><input type="radio" name="opening-vote" data-opening-vote value="oppose" ${state.openingVote === "oppose" ? "checked" : ""}> Oppose the tariff</label></div></fieldset></div>
    <p class="error-message" data-setup-error></p><div class="chapter-actions"><button class="button button-secondary" type="button" data-action="home">Back</button><button class="button button-accent" type="button" data-action="start-student">Start chapter 1</button></div></section></div>`;
}

function renderTeacherDashboard() {
  return chapterShell(`<section class="chapter-card"><div class="chapter-hero"><div><span class="eyebrow">Teacher mode · classroom demonstration</span><h2>Projection console</h2><p class="lede">Use the simulator independently, hide numerical answers for prediction, or jump directly to any lesson chapter.</p></div><div class="chapter-art"><img src="assets/steel-mill-light.png" alt="Domestic steel mill illustration"></div></div><div class="chapter-body">
    <div class="callout"><strong>Static-site limitation:</strong> teacher mode is a convenience, not a secure testing environment. Students could open it or inspect source code.</div>
    ${simulatorHTML("teacher", { worldPrice: 1000, tariff: 0, revealRevenue: true, title: "Standalone classroom simulator" })}
    <div class="mode-grid"><div class="mode-card"><h3><span class="mode-icon">🎯</span>Run the lesson</h3><p>Navigate freely, reveal chapter answer guides, and project each graph.</p><button class="button" type="button" data-go="1">Open chapter 1</button></div><div class="mode-card"><h3><span class="mode-icon">🖨️</span>Print resources</h3><p>Print the completed steel graph or the bicycle FRQ scoring key.</p><button class="button button-secondary" type="button" data-go="results">Open print resources</button></div></div>
  </div></section>`);
}

function renderCurrent() {
  if (!appMode && currentView === "home") {
    app.innerHTML = renderHome();
  } else if (!appMode && currentView === "setup") {
    app.innerHTML = renderStudentSetup();
  } else {
    header.hidden = false;
    modeBadge.textContent = appMode === "teacher" ? "Teacher mode" : "Student mode";
    if (currentView === "teacher") app.innerHTML = renderTeacherDashboard();
    else if (currentView === "results") app.innerHTML = chapterShell(appMode === "teacher" ? renderTeacherResources() : renderResults());
    else {
      const renderers = { 1: renderChapter1, 2: renderChapter2, 3: renderChapter3, 4: renderChapter4, 5: renderChapter5, 6: renderChapter6, 7: renderChapter7 };
      app.innerHTML = chapterShell(renderers[currentView]?.() || renderChapter1());
    }
  }
  bindPage();
}

function collectChapterAnswers() {
  document.querySelectorAll(`[data-answer]`).forEach(input => {
    if (input.type === "radio" && !input.checked) return;
    state.draftAnswers[input.dataset.answer] = input.value;
  });
}

function submitScoredChapter(chapterId) {
  if (appMode === "teacher") {
    teacherReveals.has(chapterId) ? teacherReveals.delete(chapterId) : teacherReveals.add(chapterId);
    renderCurrent();
    return;
  }
  collectChapterAnswers();
  const questions = chapterQuestions(chapterId);
  const missing = questions.filter(q => !String(state.draftAnswers[q.id] ?? "").trim() || (q.type === "number" && !Number.isFinite(normalizeNumber(state.draftAnswers[q.id]))));
  state.chapters[chapterId] ||= {};
  if (missing.length) {
    state.chapters[chapterId].error = `Answer all ${questions.length} questions before submitting. Use numbers for calculation questions.`;
    renderCurrent();
    document.querySelector(".error-message")?.scrollIntoView({ block: "center" });
    return;
  }
  const record = state.chapters[chapterId];
  delete record.error;
  if (!record.submitted) {
    record.firstAnswers = Object.fromEntries(questions.map(q => [q.id, state.draftAnswers[q.id]]));
    record.firstScore = questions.filter(q => isCorrect(q, record.firstAnswers[q.id])).length;
    record.submitted = true;
    record.submittedAt = new Date().toISOString();
    notify(`Chapter ${chapterId} submitted. First-attempt score recorded.`);
  } else {
    record.correctedAt = new Date().toISOString();
    notify("Corrections saved. Your first-attempt score did not change.");
  }
  saveState();
  renderCurrent();
}

function completeChapter6() {
  if (appMode === "teacher") { teacherReveals.add(6); notify("Teacher mode does not record a political recommendation."); return; }
  const concepts = [...document.querySelectorAll("[data-policy-concept]:checked")].map(el => el.value);
  state.policy.concepts = concepts;
  state.policy.reasoning = document.querySelector("[data-policy-reasoning]")?.value.trim() || "";
  const choice = document.querySelector("[data-policy-choice]:checked")?.value || state.policy.choice;
  state.policy.choice = choice;
  state.closingVote = choice;
  state.chapters[6] ||= {};
  if (!choice || concepts.length < 3 || !state.policy.reasoning || !/\d/.test(state.policy.reasoning)) {
    state.chapters[6].error = "Choose a policy, select at least three economic concepts, and include a numerical result in your written reasoning.";
    renderCurrent();
    return;
  }
  delete state.chapters[6].error;
  state.chapters[6].submitted = true;
  saveState();
  notify("Congressional recommendation saved.");
  renderCurrent();
}

function completeChapter7() {
  if (appMode === "teacher") {
    teacherReveals.has(7) ? teacherReveals.delete(7) : teacherReveals.add(7);
    renderCurrent();
    return;
  }
  document.querySelectorAll("[data-frq]").forEach(el => { state.frq[el.dataset.frq] = el.type === "checkbox" ? el.checked : el.value.trim(); });
  state.chapters[7] ||= {};
  const f = state.frq;
  if (!f.paperA || !f.paperC || ![f.b,f.d,f.e].every(value => Number.isFinite(normalizeNumber(value))) || !f.f || !f.g) {
    state.chapters[7].error = "Complete both paper-graph confirmations and every online FRQ response.";
    renderCurrent();
    return;
  }
  delete state.chapters[7].error;
  state.chapters[7].submitted = true;
  state.completionDate ||= todayLabel();
  saveState();
  notify("FRQ responses saved. Your teacher will score them out of 10.");
  currentView = "results";
  renderCurrent();
  scrollTop();
}

function exportProgress() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `tariff-lab-${(state.profile.name || "student").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

async function importProgress(file) {
  try {
    const imported = JSON.parse(await file.text());
    if (!imported || typeof imported !== "object" || !imported.profile || !imported.chapters) throw new Error("Invalid file");
    if (imported.version !== APP_VERSION || typeof imported.profile.name !== "string" || !imported.profile.name.trim() ||
        !["support", "oppose"].includes(imported.openingVote) || !imported.draftAnswers ||
        !Array.isArray(imported.policy?.concepts) || !imported.frq) throw new Error("Invalid file");
    if (state.profile.name && !confirm("Replace the progress saved on this device with the imported file? Export existing progress first if you need a backup.")) return;
    state = { ...defaultState(), ...imported };
    appMode = "student";
    saveState();
    notify("Progress imported.");
    currentView = nextIncompleteChapter();
    renderCurrent();
  } catch {
    notify("That file is not a valid Tariff Lab progress export.");
  }
}

function bindPage() {
  bindSimulators();
  document.querySelectorAll("[data-go]").forEach(button => button.addEventListener("click", () => {
    const target = button.dataset.go;
    currentView = ["results","teacher"].includes(target) ? target : Number(target);
    renderCurrent();
    scrollTop();
  }));
  document.querySelectorAll("[data-answer]").forEach(input => input.addEventListener("input", () => {
    if (input.type === "radio" && !input.checked) return;
    if (appMode !== "student") return;
    state.draftAnswers[input.dataset.answer] = input.value;
    saveState();
  }));
  document.querySelectorAll("[data-submit-chapter]").forEach(button => button.addEventListener("click", () => submitScoredChapter(Number(button.dataset.submitChapter))));
  document.querySelectorAll("[data-welfare-task]").forEach(button => button.addEventListener("click", () => {
    activeWelfareTask = button.dataset.welfareTask;
    renderWelfareTaskbar();
    const simRoot = document.querySelector('[data-simulator="welfare"]');
    if (simRoot) { simRoot.dataset.selectedArea = state.draftAnswers[activeWelfareTask] || ""; updateSimulator(simRoot); }
  }));
  document.querySelectorAll("[data-policy-choice]").forEach(el => el.addEventListener("change", () => { if (appMode === "student") { state.policy.choice = el.value; saveState(); } }));
  document.querySelectorAll("[data-policy-concept]").forEach(el => el.addEventListener("change", () => { if (appMode === "student") { state.policy.concepts = [...document.querySelectorAll("[data-policy-concept]:checked")].map(x => x.value); saveState(); } }));
  document.querySelector("[data-policy-reasoning]")?.addEventListener("input", event => { if (appMode === "student") { state.policy.reasoning = event.target.value; saveState(); } });
  document.querySelectorAll("[data-complete-chapter]").forEach(button => button.addEventListener("click", () => Number(button.dataset.completeChapter) === 6 ? completeChapter6() : completeChapter7()));
  document.querySelectorAll("[data-frq]").forEach(el => el.addEventListener("input", () => { if (appMode === "student") { state.frq[el.dataset.frq] = el.type === "checkbox" ? el.checked : el.value; saveState(); } }));
  document.querySelector("[data-teacher-reveal]")?.addEventListener("click", () => completeChapter7());
  document.querySelector("[data-import]")?.addEventListener("change", event => { if (event.target.files[0]) importProgress(event.target.files[0]); });
}

document.addEventListener("click", event => {
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (!action) return;
  if (action === "home") { appMode = null; currentView = "home"; renderCurrent(); scrollTop(); }
  if (action === "student-setup") { appMode = null; currentView = "setup"; renderCurrent(); scrollTop(); }
  if (action === "resume") { appMode = "student"; currentView = nextIncompleteChapter(); renderCurrent(); scrollTop(); }
  if (action === "teacher") { appMode = "teacher"; currentView = "teacher"; renderCurrent(); scrollTop(); }
  if (action === "start-student") {
    const name = document.querySelector('[data-profile="name"]')?.value.trim() || "";
    const period = document.querySelector('[data-profile="period"]')?.value.trim() || "";
    const vote = document.querySelector("[data-opening-vote]:checked")?.value || "";
    if (!name || !period || !vote) { document.querySelector("[data-setup-error]").textContent = "Enter your name and class period, then record your opening vote."; return; }
    state.profile = { name, period };
    state.openingVote = vote;
    saveState();
    appMode = "student";
    currentView = 1;
    renderCurrent();
    scrollTop();
  }
  if (action === "toggle-help") { helpOpen = !helpOpen; renderCurrent(); }
  if (action === "print") window.print();
  if (action === "export") exportProgress();
  if (action === "restart") {
    if (confirm("Erase all saved Tariff Lab progress on this device? This cannot be undone unless you exported a backup.")) {
      localStorage.removeItem(STORAGE_KEY);
      state = defaultState();
      simulatorState.clear();
      appMode = null;
      currentView = "home";
      renderCurrent();
      notify("Saved progress erased.");
    }
  }
});

renderCurrent();
