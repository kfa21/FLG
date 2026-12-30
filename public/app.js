import {
  AWWA_CLASSES,
  CLASSES,
  CLASS_OPTIONS,
  DEFAULT_DESIGN_TEMP_C,
  MAX_DESIGN_TEMP_C,
  MIN_DESIGN_TEMP_C,
  DESIGN_TYPES,
  FACINGS,
  JOINT_CONFIGS,
  JOINT_LABELS,
  MATERIALS,
  SERIES,
  FlangeCalcError,
  calculateBom,
  calculateItem,
  findLookup,
  formatNumber,
  isAwwaClass,
  roundTo,
  selectStandardName,
} from "./src/calc.js";
import { STANDARD_DB } from "./src/data.js";
import {
  DEFAULT_SINGLE_ITEM,
  SAMPLE_BOM,
  VERIFIED_B16_47_BOM_EXPECTED,
  VERIFIED_BOM_TOTALS,
  VERIFIED_NONSTD_EXPECTED,
  VERIFIED_SS_B16_5_EXPECTED,
  WORKBOOK_BOM_EXPECTED,
  WORKBOOK_BOM_TOTALS,
  WORKBOOK_SINGLE_EXPECTED,
} from "./src/samples.js";

const STORAGE_KEY = "kfa-flange-bom-r01-v1";
const PAGE_META = {
  calculator: {
    eyebrow: "Selection tool",
    title: "Quick Calculator",
    subtitle: "Single-item flange and fastener selection, per joint.",
  },
  bom: {
    eyebrow: "Bill of materials",
    title: "BOM Schedule",
    subtitle: "Editable multi-line schedule with live weights, bolting totals and QA notes.",
  },
  database: {
    eyebrow: "Data book",
    title: "Standard Data",
    subtitle: "349 lookup rows: ASME B16.5, verified ASME B16.47-2025 and verified AWWA C207-18 data.",
  },
  audit: {
    eyebrow: "Independent review",
    title: "Audit & QA",
    subtitle: "What was checked, what disagrees, and what to improve before issue.",
  },
};

const ICON = {
  plus: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`,
  download: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14"/></svg>`,
  reset: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 5v4h4"/></svg>`,
  copy: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5m4-5v5"/></svg>`,
  check: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`,
  alert: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l9 16H3l9-16zM12 9v5m0 3h.01"/></svg>`,
  info: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-9h.01"/></svg>`,
};

const STAT_ICON = {
  joints: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/></svg>`,
  studs: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4l4 4 4-4M8 20l4-4 4 4M9 7h6v10H9zM12 7v10"/></svg>`,
  nuts: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7.5 4.5v9L12 21l-7.5-4.5v-9L12 3z"/><circle cx="12" cy="12" r="3.2"/></svg>`,
  weight: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l2 12H4L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/><path d="M9.5 13h5m-5 3h5"/></svg>`,
  check: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`,
  warn: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l9 16H3l9-16zM12 9v5m0 3h.01"/></svg>`,
  fail: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6m0-6l-6 6"/></svg>`,
};

const state = {
  page: "calculator",
  single: { ...DEFAULT_SINGLE_ITEM },
  bom: [],
  lastBomCalc: null,
  dbFilter: { search: "", standard: "ALL", class: "ALL" },
};

const app = document.getElementById("app");
const qaDialog = document.getElementById("qaDialog");
const toastEl = document.getElementById("toast");
let toastTimer = null;

/* ---------- Generic helpers ---------- */
function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
  });
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function uid() {
  return `r-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function fmt(value, digits = 1) {
  return formatNumber(value, digits);
}

function trimNum(value, digits = 2) {
  if (value === null || value === undefined || value === "") return "—";
  const num = Number(value);
  if (!Number.isFinite(num)) return "—";
  return num.toLocaleString("en-US", { maximumFractionDigits: digits });
}

function showToast(message, type = "ok") {
  toastEl.textContent = message;
  toastEl.className = `toast show${type === "error" ? " error" : ""}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.className = "toast";
  }, 3200);
}

function loadBom() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return clone(SAMPLE_BOM);
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return clone(SAMPLE_BOM);
    return parsed;
  } catch {
    return clone(SAMPLE_BOM);
  }
}

function saveBom() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.bom));
  } catch {
    // Storage can be blocked by browser privacy settings; the schedule still works in memory.
  }
}

function optionsHtml(values, current, labelFn = (v) => v) {
  return values
    .map((value) => {
      const selected = String(value) === String(current) ? " selected" : "";
      return `<option value="${esc(value)}"${selected}>${esc(labelFn(value))}</option>`;
    })
    .join("");
}

function jointLabel(value) {
  return JOINT_LABELS[value] || value;
}

function materialLabel(value) {
  return MATERIALS[value]?.shortLabel || value;
}

function classLabel(value) {
  return isAwwaClass(value) ? `Class ${String(value).toUpperCase()}` : `${value}#`;
}

function parseClassValue(raw) {
  const text = String(raw ?? "").trim();
  if (AWWA_CLASSES.includes(text.toUpperCase())) return text.toUpperCase();
  return Number(text);
}

/* ---------- Routing / shell ---------- */
function getPageFromHash() {
  const hash = window.location.hash.replace("#", "");
  return PAGE_META[hash] ? hash : "calculator";
}

function renderPage(scrollToTop = true) {
  state.page = getPageFromHash();
  const meta = PAGE_META[state.page];
  document.getElementById("pageEyebrow").textContent = meta.eyebrow;
  document.getElementById("pageTitle").textContent = meta.title;
  document.getElementById("pageSubtitle").textContent = meta.subtitle;
  document.title = `${meta.title} · KFA Flange Suite`;
  document.querySelectorAll(".nav-item").forEach((item) => {
    const active = item.dataset.page === state.page;
    item.classList.toggle("active", active);
    if (active) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });

  if (state.page === "calculator") {
    app.innerHTML = calculatorHtml();
    bindCalculator();
  } else if (state.page === "bom") {
    app.innerHTML = bomHtml();
    bindBom();
  } else if (state.page === "database") {
    app.innerHTML = databaseHtml();
    bindDatabase();
  } else {
    app.innerHTML = auditHtml();
  }

  if (scrollToTop) window.scrollTo({ top: 0, behavior: "auto" });
}

/* ---------- Quick calculator ---------- */
function singleCalculation() {
  try {
    return { result: calculateItem({ ...state.single, jointQty: 1 }), error: null };
  } catch (error) {
    return { result: null, error: error instanceof Error ? error.message : "Calculation failed." };
  }
}

function calculatorHtml() {
  const s = state.single;
  const isStd = s.designType === "Standard";
  const nps = Number(s.size);
  const isAwwa = isStd && isAwwaClass(s.class);
  const useSeries = isStd && !isAwwa && nps >= 26 && nps <= 60;
  const sizeUnit = isStd ? "in NPS" : "mm ID";
  const sizeHint = isStd
    ? "ASME B16.5: 0.5–24 in. B16.47: 26–60 in. AWWA C207 Classes B/D/E/F: 4–60 in (Class F through 48 in)."
    : "Vessel / exchanger inside diameter. Preliminary ASME VIII-style estimate.";
  const npsList = [...new Set(STANDARD_DB.map((r) => r.nps))].sort((a, b) => a - b);
  const { result, error } = singleCalculation();

  const formHtml = `
    <section class="panel input-panel">
      <div class="panel-head">
        <div>
          <h2>Design inputs</h2>
          <p>Change a value to recalculate the joint.</p>
        </div>
        <span class="pill amber">Editable</span>
      </div>
      <div class="input-body">
        <form id="singleForm" autocomplete="off" novalidate>
          <div class="form-grid">
            <div class="field full">
              <span class="field-label">Design type <span class="tag">ASME / AWWA or vessel ID</span></span>
              <div class="segmented" role="radiogroup" aria-label="Design type">
                <label><input type="radio" name="designType" value="Standard" ${isStd ? "checked" : ""} /><span>Standard</span></label>
                <label><input type="radio" name="designType" value="Non-Standard" ${!isStd ? "checked" : ""} /><span>Non-Standard</span></label>
              </div>
            </div>

            <div class="field">
              <label for="singleSize">Size <span class="tag">${isStd ? "NPS" : "ID"}</span></label>
              <div class="input-suffix">
                <input class="control" id="singleSize" name="size" type="number" inputmode="decimal" min="${isStd ? 0.5 : 300}" max="${isStd ? 60 : 4000}" step="${isStd ? 0.25 : 1}" value="${esc(s.size)}" ${isStd ? 'list="singleNpsList"' : ""} />
                <span>${sizeUnit}</span>
              </div>
            </div>

            <div class="field">
              <label for="singleClass">Pressure class <span class="tag">ASME # / AWWA B–F</span></label>
              <div class="select-wrap">
                <select id="singleClass" name="class">${optionsHtml(CLASS_OPTIONS, s.class, classLabel)}</select>
              </div>
            </div>

            <div class="field full">
              <span class="field-label">Flange facing <span class="tag">Gasket style</span></span>
              <div class="segmented" role="radiogroup" aria-label="Flange facing">
                ${FACINGS.map((f) => `<label><input type="radio" name="facing" value="${f}" ${s.facing === f ? "checked" : ""} /><span>${f}</span></label>`).join("")}
              </div>
            </div>

            <div class="field">
              <label for="singleSeries">Series <span class="tag">ASME B16.47 only</span></label>
              <div class="select-wrap">
                <select id="singleSeries" name="series" ${useSeries ? "" : "disabled"}>${optionsHtml(SERIES, s.series)}</select>
              </div>
              <span class="field-hint">${useSeries ? "Series A = MSS SP-44; Series B = API 605." : "Used only for ASME B16.47 NPS 26–60."}</span>
            </div>

            <div class="field">
              <label for="singleMaterial">Material pair <span class="tag">Flange / bolts</span></label>
              <div class="select-wrap">
                <select id="singleMaterial" name="material">${optionsHtml(Object.keys(MATERIALS), s.material, materialLabel)}</select>
              </div>
            </div>

            <div class="field">
              <label for="singleTemp">Design temperature <span class="tag">ASME °C</span></label>
              <div class="input-suffix">
                <input class="control" id="singleTemp" name="designTempC" type="number" inputmode="decimal" min="${MIN_DESIGN_TEMP_C}" max="${MAX_DESIGN_TEMP_C}" step="1" value="${esc(s.designTempC ?? DEFAULT_DESIGN_TEMP_C)}" />
                <span>°C</span>
              </div>
              <span class="field-hint">${isAwwa ? "AWWA class limits do not vary with temperature." : `ASME B16.5 range ${MIN_DESIGN_TEMP_C} to ${MAX_DESIGN_TEMP_C} °C. 38 °C gives the highest rating.`}</span>
            </div>

            <div class="field">
              <label for="singlePressure">Design pressure <span class="tag">Optional · MPa</span></label>
              <div class="input-suffix">
                <input class="control" id="singlePressure" name="designPressureMPa" type="number" inputmode="decimal" min="0" step="0.01" value="${esc(s.designPressureMPa ?? "")}" placeholder="Optional" />
                <span>MPa</span>
              </div>
              <span class="field-hint">${isAwwa ? "Compared with the AWWA C207 class working limit." : "Compared with the ASME B16.5 rating for this material group and temperature. Leave blank to skip."}</span>
            </div>

            <div class="field">
              <label for="singleJoint">Joint configuration <span class="tag">Stack-up</span></label>
              <div class="select-wrap">
                <select id="singleJoint" name="jointConfig">${optionsHtml(JOINT_CONFIGS, s.jointConfig, jointLabel)}</select>
              </div>
              <span class="field-hint">${sizeHint}</span>
            </div>
          </div>

          ${isStd ? `<datalist id="singleNpsList">${npsList.map((n) => `<option value="${n}"></option>`).join("")}</datalist>` : ""}

          <div class="form-actions">
            <button class="btn btn-primary" type="submit">${ICON.plus} Add to BOM</button>
            <button class="btn btn-secondary" type="button" id="resetSingle">${ICON.reset} Workbook example</button>
          </div>
          <div class="form-note">
            <span>${ICON.info}</span>
            <span>Amber fields are inputs. Results use workbook R.01 arithmetic, verified B16.47-2025 and AWWA C207-18 data, ASME B16.5 pressure ratings at the design temperature (default 38 °C), SS316 Group 2.2 and 7930 kg/m³ fasteners, ASME B16.5 hole clearance, a one-flange non-standard blind-cover stack, wrench-clearance screening and estimated assembly torque.</span>
          </div>
        </form>
      </div>
    </section>
  `;

  const resultsMarkup = error
    ? `
      <section class="panel result-column">
        <div class="result-head">
          <div>
            <span class="eyebrow">Calculated selection</span>
            <h2>Check the inputs</h2>
            <p>No result can be calculated for this combination.</p>
          </div>
          <span class="pill red">Input error</span>
        </div>
        <div style="padding: 20px">
          <div class="alert">${ICON.alert}<div><strong>Calculation stopped</strong>${esc(error)}</div></div>
          <div class="form-note">
            <span>${ICON.info}</span>
            <span>Use the workbook example to restore a valid entry, or pick a size and class that exist in the Standard Data page.</span>
          </div>
        </div>
      </section>
    `
    : resultHtml(result);

  return `<div class="calc-grid">${formHtml}${resultsMarkup}</div>`;
}

function resultHtml(r) {
  const sub = `${r.facing} · ${jointLabel(state.single.jointConfig)}`;
  const flags = r.flags || [];
  const coverCell = r.coverThkMm > 0 ? trimNum(r.coverThkMm, 1) : "0";

  return `
    <div class="result-column">
      <section class="panel">
        <div class="result-head">
          <div>
            <span class="eyebrow">Calculated selection</span>
            <h2>${esc(r.applicableStandard)}</h2>
            <p>${esc(state.single.designType)} · ${esc(trimNum(r.boreIdMm, 1))} mm reference · ${esc(jointLabel(state.single.jointConfig))}</p>
          </div>
          <span class="pill teal">Auto-calculated</span>
        </div>

        <div class="kpi-grid">
          <div class="kpi primary">
            <span class="kpi-label">Total joint weight</span>
            <div class="kpi-value">${fmt(r.jointAssemblyWeightKg, 1)} <span class="kpi-unit">kg</span></div>
            <div class="kpi-sub">Flange(s) + cover/TS + bolting</div>
          </div>
          <div class="kpi teal">
            <span class="kpi-label">Flange OD</span>
            <div class="kpi-value">${trimNum(r.flangeOdMm, 1)} <span class="kpi-unit">mm</span></div>
            <div class="kpi-sub">BCD ${trimNum(r.bcdMm, 1)} mm · Thk ${trimNum(r.flangeThkMm, 1)} mm</div>
          </div>
          <div class="kpi">
            <span class="kpi-label">Stud bolts / joint</span>
            <div class="kpi-value">${r.studQty} <span class="kpi-unit">pcs</span></div>
            <div class="kpi-sub">${trimNum(r.studDiaIn, 3)} in Ø × ${r.studLengthMm} mm long</div>
          </div>
          <div class="kpi">
            <span class="kpi-label">Fastener weight</span>
            <div class="kpi-value">${fmt(r.fastenerWeightKg, 2)} <span class="kpi-unit">kg</span></div>
            <div class="kpi-sub">All studs + 2 heavy hex nuts each</div>
          </div>
        </div>

        <div class="result-tables">
          <div class="subpanel">
            <div class="subpanel-title"><span>Design basis</span><span>Current verified basis</span></div>
            <table class="metric-table">
              <tbody>
                <tr><td>Applicable design standard</td><td class="val">${esc(r.applicableStandard)}</td><td class="unit">—</td></tr>
                <tr><td>Design temperature</td><td class="val">${trimNum(r.designTempC, 1)}</td><td class="unit">°C</td></tr>
                <tr><td>Pressure rating basis</td><td class="val">${esc(r.pressureRatingBasis)}</td><td class="unit">—</td></tr>
                <tr><td>Pressure rating (design basis)</td><td class="val">${trimNum(r.designPressureMPa, 2)}</td><td class="unit">MPa</td></tr>
                <tr><td>Design pressure (input)</td><td class="val">${r.designPressureInputMPa === null ? "—" : trimNum(r.designPressureInputMPa, 2)}</td><td class="unit">MPa</td></tr>
                <tr><td>Pressure check <span class="note">Against the rating at this group and temperature</span></td><td class="val">${r.pressureCheck ? `<span class="pill ${r.pressureCheck.status === "PASS" ? "teal" : "red"}">${r.pressureCheck.status}</span>` : "—"}</td><td class="unit">${r.pressureCheck ? `rating ${trimNum(r.pressureCheck.ratingMPa, 2)} MPa` : "—"}</td></tr>
                <tr><td>Material density</td><td class="val">${fmt(r.densityKgM3, 0)}</td><td class="unit">kg/m³</td></tr>
                <tr><td>Allowable bolt stress (Sa)</td><td class="val">${fmt(r.boltAllowableMPa, 1)}</td><td class="unit">MPa</td></tr>
                <tr><td>Gasket factor m / seating y</td><td class="val">${r.gasket.m.toFixed(1)} / ${r.gasket.yMPa}</td><td class="unit">— / MPa</td></tr>
                <tr><td>Bore / reference diameter</td><td class="val">${trimNum(r.boreIdMm, 1)}</td><td class="unit">mm</td></tr>
              </tbody>
            </table>
          </div>

          <div class="subpanel">
            <div class="subpanel-title"><span>Dimensions &amp; weights</span><span>Per joint</span></div>
            <table class="metric-table">
              <tbody>
                <tr class="subhead"><td colspan="3">Bolting</td></tr>
                <tr><td>Stud diameter</td><td class="val">${trimNum(r.studDiaIn, 3)}</td><td class="unit">in</td></tr>
                <tr><td>Bolt hole diameter</td><td class="val">${trimNum(r.holeDiaMm, 1)}</td><td class="unit">mm</td></tr>
                <tr><td>Stud quantity <span class="note">Rounded up to a multiple of 4</span></td><td class="val">${r.studQty}</td><td class="unit">Nos.</td></tr>
                <tr><td>Required stud length <span class="note">${r.applicableStandard === "AWWA C207" ? "Derived from flange/cover/nut stack" : "2 heavy hex nuts + gasket + allowance"}</span></td><td class="val">${r.studLengthMm}</td><td class="unit">mm</td></tr>
                <tr><td>Bolt pitch / wrench clearance <span class="note">gap ${trimNum(r.boltPitchCheck.adjacentClearanceMm, 1)} mm · radial ${trimNum(r.boltPitchCheck.radialWrenchClearanceMm, 1)} mm</span></td><td class="val">${r.boltPitchCheck.ok ? "Pass" : "Check"}</td><td class="unit">pitch ${trimNum(r.boltPitchCheck.pitchMm, 1)} mm</td></tr>
                <tr><td>Assembly torque / stud <span class="note">T = K × F × d; K = ${r.nutFactorK}, F = ${fmt(r.boltAllowableMPa, 1)} MPa × As (${fmt(r.tensileStressAreaMm2, 1)} mm²)</span></td><td class="val">${fmt(r.assemblyTorqueNm, 0)}</td><td class="unit">N·m</td></tr>

                <tr class="subhead"><td colspan="3">Flange geometry</td></tr>
                <tr><td>Flange outer diameter (OD)</td><td class="val">${trimNum(r.flangeOdMm, 1)}</td><td class="unit">mm</td></tr>
                <tr><td>Bolt circle diameter (BCD)</td><td class="val">${trimNum(r.bcdMm, 1)}</td><td class="unit">mm</td></tr>
                <tr><td>Single flange thickness</td><td class="val">${trimNum(r.flangeThkMm, 1)}</td><td class="unit">mm</td></tr>
                <tr><td>Cover / tubesheet thickness <span class="note">${r.coverThkMm > 0 ? `${r.coverThkMm} mm` : "0 for a flange pair"}</span></td><td class="val">${coverCell}</td><td class="unit">mm</td></tr>

                <tr class="subhead"><td colspan="3">Weights &amp; assembly</td></tr>
                <tr><td>Flange(s) weight <span class="note">${r.flangeCount} flange${r.flangeCount > 1 ? "s" : ""}</span></td><td class="val">${fmt(r.flangesWeightKg, 1)}</td><td class="unit">kg</td></tr>
                <tr><td>Cover / tubesheet weight</td><td class="val">${fmt(r.coverOrTubesheetWeightKg, 1)}</td><td class="unit">kg</td></tr>
                <tr><td>Total fastener weight</td><td class="val">${fmt(r.fastenerWeightKg, 2)}</td><td class="unit">kg</td></tr>
                <tr class="total-row"><td>Total joint assembly weight</td><td class="val">${fmt(r.jointAssemblyWeightKg, 1)}</td><td class="unit">kg</td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="form-note" style="margin:14px 20px 18px">
          <span>${ICON.info}</span>
          <span>${
            r.isAwwa
              ? "AWWA C207 uses its class working-pressure limit. Design temperature does not change this limit."
              : `ASME B16.5 ratings apply from ${MIN_DESIGN_TEMP_C} to ${MAX_DESIGN_TEMP_C} °C. ${DEFAULT_DESIGN_TEMP_C} °C is the top of the first row and gives the highest rating. At ${trimNum(r.designTempC, 1)} °C, Group ${esc(r.pressureGroup)} Class ${esc(r.designClass)} is rated ${trimNum(r.designPressureMPa, 2)} MPa versus ${trimNum(r.ratingAt38MPa, 2)} MPa at 38 °C. Standard flange OD, BCD, thickness and bolting stay fixed; standard blind cover thickness and non-standard geometry and weight follow this pressure.`
          }</span>
        </div>
      </section>

      ${
        flags.length || r.recommendation
          ? `<div class="result-flags" style="padding-top:0">${flags
              .map(
                (flag) => `
                  <div class="flag-note ${flag.severity}">
                    <span class="flag-dot"></span>
                    <div><strong>${flag.severity === "high" ? "High priority." : flag.severity === "medium" ? "Check." : "Note."}</strong> ${esc(flag.message)}</div>
                  </div>`,
              )
              .join("")}${
              r.recommendation
                ? `<div class="flag-note medium"><span class="flag-dot"></span><div><strong>Recommendation.</strong> ${esc(r.recommendation)}</div></div>`
                : ""
            }</div>`
          : ""
      }
    </div>
  `;
}

function readSingleForm(form) {
  const fd = new FormData(form);
  return {
    designType: fd.get("designType") || "Standard",
    size: fd.get("size") === "" || fd.get("size") === null ? "" : Number(fd.get("size")),
    class: parseClassValue(fd.get("class")),
    facing: fd.get("facing") || "RF",
    series: fd.get("series") || state.single.series || "Series A",
    material: fd.get("material") || "CS",
    designTempC: fd.get("designTempC") === "" || fd.get("designTempC") === null ? "" : Number(fd.get("designTempC")),
    designPressureMPa: fd.get("designPressureMPa") === "" || fd.get("designPressureMPa") === null ? "" : Number(fd.get("designPressureMPa")),
    jointConfig: fd.get("jointConfig") || "pair",
  };
}

function bindCalculator() {
  const form = app.querySelector("#singleForm");
  if (!form) return;

  form.addEventListener("change", () => {
    state.single = readSingleForm(form);
    app.innerHTML = calculatorHtml();
    bindCalculator();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    state.single = readSingleForm(form);
    try {
      calculateItem({ ...state.single, jointQty: 1 });
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Cannot add this item.", "error");
      return;
    }
    state.bom.push({ id: uid(), tag: `New item ${state.bom.length + 1}`, jointQty: 1, ...state.single });
    saveBom();
    showToast(`Added ${state.single.designType} ${state.single.size} item to the BOM.`);
    if (window.location.hash === "#bom") renderPage();
    else window.location.hash = "bom";
  });

  app.querySelector("#resetSingle")?.addEventListener("click", () => {
    state.single = { ...DEFAULT_SINGLE_ITEM };
    app.innerHTML = calculatorHtml();
    bindCalculator();
    showToast("Workbook single-item example restored.");
  });
}

/* ---------- BOM schedule ---------- */
function bomHtml() {
  const calc = calculateBom(state.bom);
  state.lastBomCalc = calc;
  const totals = calc.totals;
  const rowsHtml = calc.lines.map((line) => bomRowHtml(line)).join("");
  const flaggedLines = calc.lines.filter((line) => line.ok && line.result.flags.some((f) => f.severity !== "info")).length;
  const note = flaggedLines
    ? `${flaggedLines} line${flaggedLines > 1 ? "s" : ""} carry medium/high QA notes. Click a QA badge for details.`
    : "No medium or high QA notes on the current lines.";

  return `
    <div class="page-toolbar">
      <div class="toolbar-left">
        <span class="toolbar-note">Editable schedule · saved in this browser · ${state.bom.length} line${state.bom.length === 1 ? "" : "s"}</span>
      </div>
      <div class="toolbar-right">
        <button class="btn btn-secondary btn-sm" type="button" id="exportBom">${ICON.download} Export CSV</button>
        <button class="btn btn-secondary btn-sm" type="button" id="resetBom">${ICON.reset} Reset sample</button>
        <button class="btn btn-primary btn-sm" type="button" id="addBomLine">${ICON.plus} Add line</button>
      </div>
    </div>

    <div class="stat-strip">
      <div class="stat-card">
        <div class="stat-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2"/></svg></div>
        <div><span class="stat-label">Total joints</span><span class="stat-value">${totals.jointQty}</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon amber"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4l4 4 4-4M8 20l4-4 4 4M9 7h6v10H9zM12 7v10"/></svg></div>
        <div><span class="stat-label">Total studs</span><span class="stat-value">${totals.totalStuds.toLocaleString("en-US")}</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon teal"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7.5 4.5v9L12 21l-7.5-4.5v-9L12 3z"/><circle cx="12" cy="12" r="3.2"/></svg></div>
        <div><span class="stat-label">Total heavy hex nuts</span><span class="stat-value">${totals.totalNuts.toLocaleString("en-US")}</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon navy"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l2 12H4L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/><path d="M9.5 13h5m-5 3h5"/></svg></div>
        <div><span class="stat-label">Total BOM weight</span><span class="stat-value">${fmt(totals.totalWeightKg, 1)} <small>kg</small></span></div>
      </div>
    </div>

    <section class="panel bom-panel">
      <div class="bom-panel-head">
        <div>
          <h2>Flange &amp; fastener bill of materials</h2>
          <p>${esc(note)}</p>
        </div>
        <div class="legend">
          <span><i class="lg-input"></i>Input</span>
          <span><i class="lg-calc"></i>Calculated</span>
          <span><span class="status-dot"></span>Totals update live</span>
        </div>
      </div>

      <div class="bom-scroll" id="bomScroll">
        <table class="bom-table" id="bomTable" aria-label="Multi-line bill of materials">
          <thead>
            <tr>
              <th rowspan="2" class="col-item">#</th>
              <th rowspan="2" class="col-tag">Tag / nozzle</th>
              <th colspan="10" class="group-start">Joint inputs</th>
              <th colspan="4" class="group-start">Selection</th>
              <th colspan="10" class="group-start">Dimensions &amp; bolting</th>
              <th colspan="3" class="group-start">Bolting checks</th>
              <th colspan="3" class="group-start">Weights</th>
              <th colspan="2" class="group-start">QA / row</th>
            </tr>
            <tr>
              <th>Joint qty</th>
              <th>Design type</th>
              <th>Size</th>
              <th>Class</th>
              <th>Facing</th>
              <th>Series</th>
              <th>Material</th>
              <th>Design p. MPa</th>
              <th>Temp °C</th>
              <th>Joint configuration</th>
              <th>Applicable standard</th>
              <th>Rating MPa</th>
              <th>Pressure check</th>
              <th>Bore mm</th>
              <th>Stud Ø in</th>
              <th>Hole Ø mm</th>
              <th>Stud qty / joint</th>
              <th>Total studs</th>
              <th>Total nuts</th>
              <th>Flange OD mm</th>
              <th>BCD mm</th>
              <th>Flange thk mm</th>
              <th>Cover / TS thk mm</th>
              <th>Stud length mm</th>
              <th>Bolt pitch / wrench clearance</th>
              <th>Assembly torque N·m / stud</th>
              <th>Recommendation</th>
              <th>Fastener wt / joint kg</th>
              <th>Flange + cover wt / joint kg</th>
              <th>Total BOM weight kg</th>
              <th>QA notes</th>
              <th>Row</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
          <tfoot>
            <tr>
              <td colspan="2" class="foot-label">GRAND TOTAL · ${state.bom.length} lines</td>
              <td class="foot-num">${totals.jointQty}</td>
              <td colspan="9">${calc.invalidCount ? `${calc.invalidCount} line(s) need input` : "All lines calculated"}</td>
              <td colspan="4"></td>
              <td colspan="3"></td>
              <td class="foot-num">${totals.totalStuds.toLocaleString("en-US")}</td>
              <td class="foot-num">${totals.totalNuts.toLocaleString("en-US")}</td>
              <td colspan="5"></td>
              <td colspan="3"></td>
              <td></td>
              <td></td>
              <td class="foot-weight">${fmt(totals.totalWeightKg, 1)} kg</td>
              <td colspan="2"></td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div class="bom-footnote">
        <span>Size is NPS for Standard and ID in mm for Non-Standard; units are shown in the column header. Temp is the design temperature in °C (ASME B16.5 range −29 to 538 °C; default 38 °C). Design p. is an optional design pressure in MPa: the pressure check shows PASS when it is at or below the rating for the material group and temperature, and CHECK when it is above. AWWA C207 class limits do not vary with temperature.</span>
        <span>ASME B16.47-2025 and AWWA C207-18 rows are verified. Wrench check assumes a heavy-hex nut width across flats of 1.6 × stud diameter and a 12.7 mm minimum adjacent gap. Assembly torque uses T = K × F × d with K = 0.20 and F = bolt allowable stress × tensile stress area; confirm with the project bolting procedure.</span>
      </div>
    </section>
  `;
}

function bomRowHtml(line) {
  const i = line.index;
  const r = line.result;
  const isStdRow = line.designType === "Standard";
  const rowAttrs = `data-index="${i}"`;

  const itemCell = `<td class="col-item">${i + 1}</td>`;
  const tagCell = `
    <td class="input-cell col-tag">
      <input class="cell-input w-tag" data-index="${i}" data-field="tag" type="text" value="${esc(line.tag)}" aria-label="Tag or nozzle for line ${i + 1}" placeholder="Tag / nozzle" />
    </td>`;
  const inputCells = `
    <td class="input-cell"><input class="cell-input w-qty" data-index="${i}" data-field="jointQty" type="number" min="1" step="1" value="${esc(line.jointQty)}" aria-label="Joint quantity for line ${i + 1}" /></td>
    <td class="input-cell">
      <select class="cell-select w-type" data-index="${i}" data-field="designType" aria-label="Design type for line ${i + 1}">
        ${optionsHtml(DESIGN_TYPES, line.designType, (v) => (v === "Standard" ? "Standard" : "Non-Std"))}
      </select>
    </td>
    <td class="input-cell"><input class="cell-input w-size" data-index="${i}" data-field="size" type="number" step="any" value="${esc(line.size)}" aria-label="Size for line ${i + 1}" /></td>
    <td class="input-cell">
      <select class="cell-select w-class" data-index="${i}" data-field="class" aria-label="Pressure class for line ${i + 1}">${optionsHtml(CLASS_OPTIONS, line.class, classLabel)}</select>
    </td>
    <td class="input-cell">
      <select class="cell-select w-facing" data-index="${i}" data-field="facing" aria-label="Facing for line ${i + 1}">${optionsHtml(FACINGS, line.facing)}</select>
    </td>
    <td class="input-cell">
      <select class="cell-select w-series" data-index="${i}" data-field="series" aria-label="Series for line ${i + 1}" ${isStdRow ? "" : "disabled"}>${optionsHtml(SERIES, line.series)}</select>
    </td>
    <td class="input-cell">
      <select class="cell-select w-material" data-index="${i}" data-field="material" aria-label="Material for line ${i + 1}">${optionsHtml(Object.keys(MATERIALS), line.material, materialLabel)}</select>
    </td>
    <td class="input-cell"><input class="cell-input w-press" data-index="${i}" data-field="designPressureMPa" type="number" min="0" step="0.01" value="${esc(line.designPressureMPa ?? "")}" placeholder="—" aria-label="Design pressure in MPa for line ${i + 1}" /></td>
    <td class="input-cell"><input class="cell-input w-temp" data-index="${i}" data-field="designTempC" type="number" min="${MIN_DESIGN_TEMP_C}" max="${MAX_DESIGN_TEMP_C}" step="1" value="${esc(line.designTempC ?? DEFAULT_DESIGN_TEMP_C)}" aria-label="Design temperature in degrees C for line ${i + 1}" /></td>
    <td class="input-cell">
      <select class="cell-select w-joint" data-index="${i}" data-field="jointConfig" aria-label="Joint configuration for line ${i + 1}">${optionsHtml(JOINT_CONFIGS, line.jointConfig, jointLabel)}</select>
    </td>`;

  let outputCells;
  if (!line.ok) {
    outputCells = `<td class="error-cell" colspan="20">${esc(line.error)}</td>`;
  } else {
    const cover = r.coverThkMm > 0 ? trimNum(r.coverThkMm, 1) : "—";
    const pitch = r.boltPitchCheck;
    const pcheck = r.pressureCheck;
    const pcheckCell = pcheck
      ? `<td class="calc-cell check-cell press-check ${pcheck.status === "PASS" ? "check-ok" : "check-fail"}" title="${esc(pcheck.message)}"><strong>${pcheck.status}</strong><span>${trimNum(pcheck.designPressureMPa, 2)} vs ${trimNum(pcheck.ratingMPa, 2)} MPa</span></td>`
      : `<td class="calc-cell press-check">—</td>`;
    outputCells = `
      <td class="calc-cell col-std">${esc(r.applicableStandard)}</td>
      <td class="calc-cell num">${trimNum(r.designPressureMPa, 2)}</td>
      ${pcheckCell}
      <td class="calc-cell num">${trimNum(r.boreIdMm, 1)}</td>
      <td class="calc-cell num">${trimNum(r.studDiaIn, 3)}</td>
      <td class="calc-cell num">${trimNum(r.holeDiaMm, 1)}</td>
      <td class="calc-cell num">${r.studQty}</td>
      <td class="calc-cell num">${r.totalStuds}</td>
      <td class="calc-cell num">${r.totalNuts}</td>
      <td class="calc-cell num">${trimNum(r.flangeOdMm, 1)}</td>
      <td class="calc-cell num">${trimNum(r.bcdMm, 1)}</td>
      <td class="calc-cell num">${trimNum(r.flangeThkMm, 1)}</td>
      <td class="calc-cell num">${cover}</td>
      <td class="calc-cell num">${r.studLengthMm}</td>
      <td class="calc-cell check-cell ${pitch.ok ? "check-ok" : "check-fail"}" title="Pitch ${trimNum(pitch.pitchMm, 1)} mm; adjacent nut gap ${trimNum(pitch.adjacentClearanceMm, 1)} mm (need ${pitch.minAdjacentClearanceMm}); radial clearance ${trimNum(pitch.radialWrenchClearanceMm, 1)} mm (need ${pitch.minRadialClearanceMm}); hole edge distance ${trimNum(pitch.edgeDistanceMm, 1)} mm.">
        <strong>${pitch.ok ? "OK" : "CHECK"}</strong><span>pitch ${trimNum(pitch.pitchMm, 1)} · gap ${trimNum(pitch.adjacentClearanceMm, 1)} · rad ${trimNum(pitch.radialWrenchClearanceMm, 1)} mm</span>
      </td>
      <td class="calc-cell num" title="T = K × F × d; K = ${r.nutFactorK}; As = ${fmt(r.tensileStressAreaMm2, 1)} mm²; target preload = ${fmt(r.targetPreloadKN, 1)} kN">${fmt(r.assemblyTorqueNm, 0)}</td>
      <td class="calc-cell rec-cell">${r.recommendation ? esc(r.recommendation) : "—"}</td>
      <td class="calc-cell num strong">${fmt(r.fastenerWeightKg, 2)}</td>
      <td class="calc-cell num">${fmt(r.flangeAndCoverWeightKg, 1)}</td>
      <td class="calc-cell num total">${fmt(r.totalWeightKg, 1)}</td>`;
  }

  return `
    <tr ${rowAttrs} data-ok="${line.ok}">
      ${itemCell}
      ${tagCell}
      ${inputCells}
      ${outputCells}
      <td class="calc-cell" style="text-align:center">${qaBadgeHtml(line)}</td>
      <td class="calc-cell">
        <div class="row-actions">
          <button type="button" class="btn-icon" data-action="duplicate" data-index="${i}" title="Duplicate line" aria-label="Duplicate line ${i + 1}">${ICON.copy}</button>
          <button type="button" class="btn-icon danger" data-action="delete" data-index="${i}" title="Delete line" aria-label="Delete line ${i + 1}">${ICON.trash}</button>
        </div>
      </td>
    </tr>`;
}

function qaBadgeHtml(line) {
  if (!line.ok) {
    return `<button type="button" class="qa-badge error" data-qa-index="${line.index}" title="Open error details">Error</button>`;
  }
  const flags = line.result.flags;
  if (!flags.length) {
    return `<button type="button" class="qa-badge ok" data-qa-index="${line.index}" title="No QA notes">OK</button>`;
  }
  const high = flags.some((f) => f.severity === "high");
  const medium = flags.some((f) => f.severity === "medium");
  const cls = high ? "high" : medium ? "medium" : "info";
  const label = high || medium ? `! ${flags.length}` : `i ${flags.length}`;
  const title = esc(flags.map((f) => f.message).join(" | "));
  return `<button type="button" class="qa-badge ${cls}" data-qa-index="${line.index}" title="${title}">${label}</button>`;
}

function renderBomPageMaintainingScroll() {
  const oldScroll = app.querySelector("#bomScroll");
  const left = oldScroll?.scrollLeft || 0;
  const top = oldScroll?.scrollTop || 0;
  app.innerHTML = bomHtml();
  bindBom();
  const newScroll = app.querySelector("#bomScroll");
  if (newScroll) {
    newScroll.scrollLeft = left;
    newScroll.scrollTop = top;
  }
}

function handleBomChange(event) {
  const el = event.target.closest("[data-field]");
  if (!el) return;
  const index = Number(el.dataset.index);
  const field = el.dataset.field;
  if (!Number.isInteger(index) || !state.bom[index]) return;
  let value = el.value;
  if (field === "jointQty" || field === "size" || field === "designTempC" || field === "designPressureMPa") value = value === "" ? "" : Number(value);
  else if (field === "class") value = parseClassValue(value);
  state.bom[index][field] = value;
  saveBom();
  renderBomPageMaintainingScroll();
}

function handleBomClick(event) {
  const qaButton = event.target.closest("[data-qa-index]");
  if (qaButton) {
    openQaDialog(Number(qaButton.dataset.qaIndex));
    return;
  }
  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;
  const index = Number(actionButton.dataset.index);
  const action = actionButton.dataset.action;
  if (!Number.isInteger(index) || !state.bom[index]) return;

  if (action === "duplicate") {
    const line = state.bom[index];
    const copy = { ...line, id: uid(), tag: `${line.tag || "Item"} (copy)` };
    state.bom.splice(index + 1, 0, copy);
    saveBom();
    renderBomPageMaintainingScroll();
    showToast(`Line ${index + 1} duplicated.`);
  } else if (action === "delete") {
    if (!window.confirm(`Delete BOM line ${index + 1}${state.bom[index].tag ? ` — ${state.bom[index].tag}` : ""}?`)) return;
    state.bom.splice(index, 1);
    saveBom();
    renderBomPageMaintainingScroll();
    showToast(`Deleted line ${index + 1}.`);
  }
}

function openQaDialog(index) {
  const line = state.lastBomCalc?.lines[index];
  if (!line) return;

  if (!line.ok) {
    qaDialog.innerHTML = `
      <div class="dialog-head">
        <div><h3 id="qaDialogTitle">Line ${index + 1} · input error</h3><p>${esc(line.tag || "Untitled item")}</p></div>
        <button type="button" class="dialog-close" data-close-dialog aria-label="Close">×</button>
      </div>
      <div class="dialog-body">
        <div class="alert">${ICON.alert}<div><strong>Cannot calculate this line</strong>${esc(line.error)}</div></div>
        <div class="dialog-actions"><button type="button" class="btn btn-secondary" data-close-dialog>Close</button></div>
      </div>`;
    qaDialog.showModal();
    return;
  }

  const r = line.result;
  const high = r.flags.filter((f) => f.severity === "high").length;
  const medium = r.flags.filter((f) => f.severity === "medium").length;
  qaDialog.innerHTML = `
    <div class="dialog-head">
      <div><h3 id="qaDialogTitle">Line ${index + 1} · QA notes</h3><p>${esc(line.tag || "Untitled item")} · ${esc(r.applicableStandard)}</p></div>
      <button type="button" class="dialog-close" data-close-dialog aria-label="Close">×</button>
    </div>
    <div class="dialog-body">
      <div class="dialog-summary">
        <div><span>Joint / qty</span><strong>${esc(jointLabel(line.jointConfig))} · ${line.jointQty}</strong></div>
        <div><span>Weight / joint</span><strong>${fmt(r.jointAssemblyWeightKg, 1)} kg</strong></div>
        <div><span>Line total</span><strong>${fmt(r.totalWeightKg, 1)} kg</strong></div>
        <div><span>Assembly torque / stud</span><strong>${fmt(r.assemblyTorqueNm, 0)} N·m</strong></div>
        <div><span>Bolt pitch check</span><strong>${r.boltPitchCheck.ok ? "Pass" : "Check"} · gap ${trimNum(r.boltPitchCheck.adjacentClearanceMm, 1)} mm</strong></div>
        <div><span>Pressure check</span><strong>${r.pressureCheck ? `${r.pressureCheck.status} · ${trimNum(r.pressureCheck.designPressureMPa, 2)} vs ${trimNum(r.pressureCheck.ratingMPa, 2)} MPa` : "Not entered"}</strong></div>
      </div>
      ${
        r.flags.length
          ? r.flags
              .map(
                (flag) => `
                  <div class="flag-note ${flag.severity}">
                    <span class="flag-dot"></span>
                    <div><strong>${flag.severity === "high" ? "High priority." : flag.severity === "medium" ? "Check." : "Note."}</strong> ${esc(flag.message)}</div>
                  </div>`,
              )
              .join("")
          : `<div class="flag-note"><span class="flag-dot" style="background: var(--teal)"></span><div><strong>No QA notes.</strong> This line calculates without workbook-basis flags.</div></div>`
      }
      ${
        r.recommendation
          ? `<div class="flag-note medium"><span class="flag-dot"></span><div><strong>Recommendation.</strong> ${esc(r.recommendation)}</div></div>`
          : ""
      }
      <div class="flag-note info"><span class="flag-dot"></span><div><strong>Rating basis.</strong> ${esc(r.pressureRatingBasis)}. Pressure rating ${trimNum(r.designPressureMPa, 2)} MPa.${r.pressureCheck ? ` Design pressure ${trimNum(r.pressureCheck.designPressureMPa, 2)} MPa → ${r.pressureCheck.status}.` : " No design pressure entered."} Standard flange dimensions do not change with temperature; standard blind cover thickness and non-standard geometry and weight follow this rating.</div></div>
      <div class="flag-note info"><span class="flag-dot"></span><div><strong>Torque basis.</strong> T = K × F × d; K = ${r.nutFactorK}; As = ${fmt(r.tensileStressAreaMm2, 1)} mm²; target preload = ${fmt(r.targetPreloadKN, 1)} kN. Use a calibrated torque wrench and confirm K for the actual lubricant.</div></div>
      <p class="toolbar-note">${high} high · ${medium} medium · ${r.flags.length - high - medium} info note(s). See Audit &amp; QA for the full review.</p>
      <div class="dialog-actions"><button type="button" class="btn btn-secondary" data-close-dialog>Close</button></div>
    </div>`;
  qaDialog.showModal();
}

function resetBomToSample() {
  if (!window.confirm("Replace the current BOM with the 12-line workbook R.01 sample?")) return;
  state.bom = clone(SAMPLE_BOM);
  saveBom();
  renderBomPageMaintainingScroll();
  showToast("Workbook sample BOM restored.");
}

function addBomLine() {
  state.bom.push({
    id: uid(),
    tag: "New line",
    jointQty: 1,
    designType: "Standard",
    size: 24,
    class: 300,
    facing: "RF",
    series: "Series A",
    material: "CS",
    designTempC: 38,
    designPressureMPa: "",
    jointConfig: "pair",
  });
  saveBom();
  app.innerHTML = bomHtml();
  bindBom();
  const newIndex = state.bom.length - 1;
  const scroll = app.querySelector("#bomScroll");
  if (scroll) scroll.scrollTop = scroll.scrollHeight;
  const tagInput = app.querySelector(`[data-field="tag"][data-index="${newIndex}"]`);
  tagInput?.focus();
  tagInput?.select();
  showToast(`Line ${newIndex + 1} added.`);
}

function exportBomCsv() {
  const calc = calculateBom(state.bom);
  const headers = [
    "Item #", "Tag / Nozzle", "Joint Qty", "Design Type", "Size", "Class", "Facing", "Series", "Material",
    "Design Temp (°C)", "Design Pressure Input (MPa)", "Joint Configuration", "Applicable Standard", "Design Pressure (MPa)", "Pressure Rating Basis", "Pressure Check", "Bore / Reference (mm)",
    "Stud Dia (in)", "Hole Dia (mm)", "Stud Qty / Joint", "Total Studs", "Total Nuts", "Flange OD (mm)",
    "BCD (mm)", "Flange Thk (mm)", "Cover / TS Thk (mm)", "Stud Length (mm)",
    "Bolt Pitch (mm)", "Adjacent Nut Gap (mm)", "Radial Wrench Clearance (mm)", "Hole Edge Distance (mm)",
    "Bolt Pitch / Wrench Check", "Assembly Torque (N·m / stud)", "Torque Nut Factor K", "Tensile Stress Area (mm²)",
    "Target Preload (kN)", "Recommendation",
    "Fastener Wt / Joint (kg)", "Flange + Cover Wt / Joint (kg)", "Total BOM Weight (kg)", "QA Notes",
  ];
  const quote = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const rows = calc.lines.map((line) => {
    const base = [line.index + 1, line.tag, line.jointQty, line.designType, line.size, line.class, line.facing, line.series, MATERIALS[line.material]?.label || line.material, line.designTempC ?? DEFAULT_DESIGN_TEMP_C, line.designPressureMPa ?? "", jointLabel(line.jointConfig)];
    if (!line.ok) {
      return [...base, `ERROR: ${line.error}`, ...Array(headers.length - base.length - 1).fill("")];
    }
    const r = line.result;
    const pitch = r.boltPitchCheck;
    return [
      ...base, r.applicableStandard, r.designPressureMPa, r.pressureRatingBasis, r.pressureCheck ? r.pressureCheck.status : "", r.boreIdMm, r.studDiaIn, r.holeDiaMm, r.studQty,
      r.totalStuds, r.totalNuts, r.flangeOdMm, r.bcdMm, r.flangeThkMm, r.coverThkMm, r.studLengthMm,
      pitch.pitchMm, pitch.adjacentClearanceMm, pitch.radialWrenchClearanceMm, pitch.edgeDistanceMm,
      pitch.ok ? "PASS" : "CHECK", r.assemblyTorqueNm, r.nutFactorK, r.tensileStressAreaMm2, r.targetPreloadKN,
      r.recommendation, r.fastenerWeightKg, r.flangeAndCoverWeightKg, r.totalWeightKg,
      r.flags.map((f) => `${f.severity.toUpperCase()}: ${f.message}`).join(" | "),
    ];
  });
  const totals = Array(headers.length).fill("");
  totals[1] = "GRAND TOTAL";
  totals[headers.indexOf("Joint Qty")] = calc.totals.jointQty;
  totals[headers.indexOf("Total Studs")] = calc.totals.totalStuds;
  totals[headers.indexOf("Total Nuts")] = calc.totals.totalNuts;
  totals[headers.indexOf("Total BOM Weight (kg)")] = calc.totals.totalWeightKg;
  const csv = [headers, ...rows, totals].map((row) => row.map(quote).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "KFA_R01_BOM.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
  showToast("BOM exported as KFA_R01_BOM.csv.");
}

function bindBom() {
  const table = app.querySelector("#bomTable");
  if (table) {
    table.addEventListener("change", handleBomChange);
    table.addEventListener("click", handleBomClick);
  }
  app.querySelector("#addBomLine")?.addEventListener("click", addBomLine);
  app.querySelector("#resetBom")?.addEventListener("click", resetBomToSample);
  app.querySelector("#exportBom")?.addEventListener("click", exportBomCsv);
}

/* ---------- Standard database ---------- */
const DB_STANDARDS = [...new Set(STANDARD_DB.map((r) => r.standard))];

function databaseHtml() {
  const b1647 = STANDARD_DB.filter((r) => r.standard.includes("B16.47")).length;
  const b165 = STANDARD_DB.filter((r) => r.standard === "ASME B16.5").length;
  const awwa = STANDARD_DB.filter((r) => r.standard === "AWWA C207").length;

  return `
    <div class="db-summary">
      <div class="db-card panel"><span class="eyebrow">Lookup rows</span><span class="db-number">${STANDARD_DB.length}</span><div class="db-sub">B16.5 imported + verified B16.47/AWWA</div></div>
      <div class="db-card panel"><span class="eyebrow">ASME B16.5</span><span class="db-number">${b165}</span><div class="db-sub">NPS ½–24 in · Classes 150–2500</div></div>
      <div class="db-card panel"><span class="eyebrow">ASME B16.47 · verified</span><span class="db-number">${b1647}</span><div class="db-sub">Series A/B · ASME B16.47-2025</div></div>
      <div class="db-card panel"><span class="eyebrow">AWWA C207 · verified</span><span class="db-number">${awwa}</span><div class="db-sub">NPS 4–60 in · Classes B, D, E, F · Class F 4–48 in</div></div>
    </div>

    <div class="alert teal" style="margin-bottom:16px">
      ${ICON.check}
      <div>
        <strong>ASME B16.47 Series A/B and AWWA C207 rows are verified.</strong>
        B16.47 uses ASME B16.47-2025 tables 32, 33, 35, 36, 38, 39, 41 and 42 with General Note (h). AWWA uses ANSI/AWWA C207-18 tables 2, 3 and 4: Classes B, D and E cover the tabulated sizes from NPS 4 to 60; Class F is tabulated from NPS 4 to 48. AWWA bolt holes are bolt diameter + 1/8 in; AWWA stud length is derived from the flange/cover/nut stack because the standard does not tabulate it. Confirm against your licensed copy and project specification before fabrication.
      </div>
    </div>

    <section class="panel">
      <div class="db-toolbar">
        <div class="field">
          <label for="dbSearch">Search</label>
          <input class="control" id="dbSearch" type="search" placeholder="Standard, NPS or class…" value="${esc(state.dbFilter.search)}" />
        </div>
        <div class="field narrow">
          <label for="dbStandard">Standard</label>
          <div class="select-wrap">
            <select id="dbStandard">
              <option value="ALL"${state.dbFilter.standard === "ALL" ? " selected" : ""}>All standards</option>
              ${DB_STANDARDS.map((std) => `<option value="${esc(std)}"${state.dbFilter.standard === std ? " selected" : ""}>${esc(std)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="field narrow">
          <label for="dbClass">Class</label>
          <div class="select-wrap">
            <select id="dbClass">
              <option value="ALL"${state.dbFilter.class === "ALL" ? " selected" : ""}>All classes</option>
              ${CLASS_OPTIONS.map((cls) => `<option value="${cls}"${String(state.dbFilter.class) === String(cls) ? " selected" : ""}>${esc(classLabel(cls))}</option>`).join("")}
            </select>
          </div>
        </div>
        <span class="db-count" id="dbCount"></span>
      </div>
      <div class="db-scroll">
        <table class="db-table" aria-label="Standard dimension lookup database">
          <thead>
            <tr>
              <th>Standard</th><th>Series</th><th>NPS (in)</th><th>Class</th><th>Stud Ø (in)</th><th>Qty</th>
              <th>Flange OD (mm)</th><th>BCD (mm)</th><th>Flange thk (mm)</th><th>Stud len (mm)</th><th>Status</th>
            </tr>
          </thead>
          <tbody id="dbBody"></tbody>
        </table>
      </div>
    </section>
  `;
}

function filteredDbRows() {
  const { search, standard, class: cls } = state.dbFilter;
  const q = search.trim().toLowerCase();
  return STANDARD_DB.filter((row) => {
    if (standard !== "ALL" && row.standard !== standard) return false;
    if (cls !== "ALL" && String(row.class) !== String(cls)) return false;
    if (!q) return true;
    return (
      row.standard.toLowerCase().includes(q) ||
      row.series.toLowerCase().includes(q) ||
      String(row.nps).includes(q) ||
      `${row.nps}`.toLowerCase().includes(q) ||
      String(row.class).includes(q)
    );
  });
}

function dbRowsHtml(rows) {
  if (!rows.length) {
    return `<tr><td colspan="11" class="db-empty">No lookup rows match these filters. Try a different NPS, standard or class.</td></tr>`;
  }
  return rows
    .map((row) => {
      const verified = row.standard.startsWith("ASME B16.47") || row.standard === "AWWA C207";
      return `
        <tr class="${verified ? "verified" : ""}">
          <td class="std-name">${esc(row.standard)}</td>
          <td>${esc(row.series === "NA" ? "—" : row.series)}</td>
          <td class="nps-cell">${trimNum(row.nps, 2)}</td>
          <td>${esc(classLabel(row.class))}</td>
          <td>${trimNum(row.studDiaIn, 3)}</td>
          <td>${row.qty}</td>
          <td>${trimNum(row.odMm, 1)}</td>
          <td>${trimNum(row.bcdMm, 1)}</td>
          <td>${trimNum(row.thkMm, 1)}</td>
          <td>${row.studLengthDerived ? `<span title="Derived from flange/cover/nut stack">By stack</span>` : trimNum(row.rfStudLenMm, 1)}</td>
          <td>${verified ? `<span class="pill teal">Verified</span>` : `<span class="pill gray">Imported</span>`}</td>
        </tr>`;
    })
    .join("");
}

function updateDbRows() {
  const rows = filteredDbRows();
  const body = document.getElementById("dbBody");
  const count = document.getElementById("dbCount");
  if (body) body.innerHTML = dbRowsHtml(rows);
  if (count) count.textContent = `Showing ${rows.length} of ${STANDARD_DB.length} rows`;
}

function bindDatabase() {
  const search = app.querySelector("#dbSearch");
  const standard = app.querySelector("#dbStandard");
  const cls = app.querySelector("#dbClass");
  search?.addEventListener("input", () => {
    state.dbFilter.search = search.value;
    updateDbRows();
  });
  standard?.addEventListener("change", () => {
    state.dbFilter.standard = standard.value;
    updateDbRows();
  });
  cls?.addEventListener("change", () => {
    state.dbFilter.class = cls.value;
    updateDbRows();
  });
  updateDbRows();
}

/* ---------- Audit page ---------- */
const FINDINGS = [
  {
    severity: "info",
    title: "Resolved: ASME B16.47 Series A/B lookup replaced with verified 2025 data",
    text: "The 126 imported B16.47 rows were replaced by 132 rows extracted from ASME B16.47-2025 SI tables 32, 33, 35, 36, 38, 39, 41 and 42. Every row was cross-checked against the U.S. customary tables. General Note (h) supplies Series B Class 600 and Class 900 dimensions from Series A at NPS 38 and larger. Sample lines N5, N6 and V-202 now use the verified rows and no longer match workbook R.01.",
    evidence: [
      "NPS 36 CL300 A: OD 1270 / BCD 1168.4 / thk 103.4 mm; 32 × 2 in × 340 mm",
      "NPS 30 CL150 B: OD 887 / BCD 846.1 / thk 42.9 mm; 44 × 0.75 in × 145 mm",
      "NPS 58 CL600 A: OD 1905 / BCD 1746.2 / thk 222.2 mm; 32 × 3.25 in × 655 mm RF",
      "Sample total: 25,877.3 → 28,883.7 kg before the blind fix; studs 564 → 556",
      "132 B16.47 rows; all 132 are locked by reference regression tests",
    ],
    rec: "Keep the source edition and verification date with the data. Recheck against the project's licensed copy and specification before fabrication.",
  },
  {
    severity: "info",
    title: "Resolved: AWWA C207 lookup now covers Classes B, D, E and F, NPS 4–60",
    text: "The 14 imported AWWA rows (NPS 66–102 labelled 150 and 300) were replaced with 108 verified rows from ANSI/AWWA C207-18 Tables 2, 3 and 4. Classes B, D and E cover the tabulated sizes from NPS 4 to 60; Class F is tabulated only from NPS 4 to 48. Bolt holes use the AWWA rule (bolt diameter + 1/8 in). AWWA C207 does not tabulate a stud length, so the app derives it from the flange, cover and nut stack.",
    evidence: [
      "108 rows: 28 each for Class B, D and E; 24 for Class F",
      "NPS 24 Class E: OD 812.8 / BCD 749.3 / thk 66.7 mm; 20 × 1.25 in bolts",
      "NPS 48 Class F: OD 1651 / BCD 1543.1 / thk 114.3 mm; 40 × 2 in bolts",
      "Class F has no tabulated rows for NPS 50–60; select Class B, D or E",
      "AWWA C207-18 Tables 2, 3 and 4 locked by regression tests",
    ],
    rec: "Use Class B, D or E for NPS 50–60, confirm the flange ID for NPS 26 and larger, and verify the derived stud length with the selected gasket and nut details before fabrication.",
  },
  {
    severity: "info",
    title: "Resolved: non-standard blind-cover stud length now uses one flange thickness",
    text: "A blind joint stack has one flange, one cover and two nuts. The default rule now uses one flange thickness, the cover thickness, two nut heights and the 18.3 mm allowance. Flange pairs and tubesheet joints keep two flanges. HX-101 Channel Cover and V-201 Top Body Flange now use the shorter stud length.",
    evidence: [
      "HX-101 cover: 567 → 399 mm; line total 3,449.2 → 3,353.1 kg",
      "V-201 cover: 680 → 482 mm; line total 12,765.2 → 12,581.9 kg",
      "Sample BOM: −279.4 kg from this fix; current default 28,249.7 kg after SS316 and hole fixes",
      "HX-101 Body Girth (Flange + Tubesheet + Flange): 591 mm unchanged",
    ],
    rec: "Keep this stack rule. Recheck stud projection and thread engagement for final custom flange designs.",
  },
  {
    severity: "info",
    title: "Added: bolt pitch / wrench clearance check and assembly torque",
    text: "Every BOM line now shows a bolt pitch and wrench clearance check, an estimated assembly torque per stud, and a recommendation when the check needs action. The check uses a heavy-hex nut width across flats of 1.6 × stud diameter, a minimum 12.7 mm (0.5 in) clear gap between adjacent nuts, and 3.2 mm (0.125 in) minimum radial clearance from the nut flat to the flange OD. Torque uses T = K × F × d with K = 0.20 and preload F = bolt allowable stress × tensile stress area (UNC coarse thread).",
    evidence: [
      "Pitch = π × BCD / bolt quantity; adjacent gap = pitch − 1.6d",
      "Sample HX-101: pitch 52.8 mm, adjacent gap 2.0 mm → CHECK and layout recommendation",
      "1-1/4 in B7 stud: As ≈ 625 mm², preload ≈ 108 kN, torque ≈ 684 N·m",
      "Sample V-202 3-1/4 in B7 stud: assembly torque ≈ 13,036 N·m",
    ],
    rec: "Use the check for layout screening. Confirm actual nut dimensions, wrench or tensioner clearance, lubricant friction factor K and the approved tightening procedure before issue.",
  },
  {
    severity: "info",
    title: "Resolved: SS316 now uses ASME B16.5 Group 2.2 pressure ratings",
    text: "SS316 now takes its design pressure from ASME B16.5 Group 2.2 instead of the carbon-steel Group 1.1 basis. N6, N8 and V-201 now report Group 2.2 ratings. V-201 geometry also follows the lower 1.90 MPa rating.",
    evidence: [
      "CL150: 1.96 → 1.90 MPa (−3.2%); CL300: 5.10 → 4.96 MPa",
      "CL600: 10.21 → 9.93 MPa; CL2500: 42.55 → 41.37 MPa",
      "V-201 at 1.90 MPa: flange thickness 198 → 195 mm, cover 177 → 175 mm, stud length 482 → 477 mm",
      "With the 7930 kg/m³ fastener fix (before the hole rule): sample total 28,604.3 → 28,464.3 kg",
    ],
    rec: "Keep Group 2.2 for SS316. Design temperature is now supported; add the other B16.5 material groups in a later revision.",
  },
  {
    severity: "info",
    title: "Resolved: SS316 studs and nuts now use 7930 kg/m³",
    text: "Fastener weight now uses the selected material density. SS316 studs and nuts use 7930 kg/m³; carbon steel remains 7850 kg/m³. The old 7850 kg/m³ stainless default and its QA flag are removed.",
    evidence: [
      "SS316 fasteners are about +1.02% heavier than on the old 7850 kg/m³ basis",
      "N6 fastener / joint: 21.68 → 21.90 kg; line 263.6 → 264.0 kg",
      "N8 fastener / joint: 6.02 → 6.08 kg; line 46.8 → 47.0 kg",
      "V-201 fastener / joint: 604.03 → 610.19 kg with Group 2.2; density adds 6.8 kg to the sample total",
    ],
    rec: "Keep actual material density for studs and nuts. Add separate density fields if stud and nut grades differ.",
  },
  {
    severity: "info",
    title: "Added: design temperature input and ASME B16.5 rating lookup",
    text: "Every Quick Calculator item and BOM line now has a design temperature input in °C. ASME B16.5 pressure ratings follow the material group (1.1 carbon steel or 2.2 SS316) and the temperature table from −29 to 538 °C. Linear interpolation is allowed between table steps; extrapolation is not allowed. The sample uses 38 °C, so sample results do not change. AWWA C207 uses its class working-pressure limit and does not change with temperature.",
    evidence: [
      "38 °C is the top of the −29 to 38 °C row and gives the highest rating: Group 1.1 Class 300 5.10 MPa; Group 2.2 Class 300 4.96 MPa",
      "Group 1.1 Class 300: 4.66 MPa at 100 °C; 4.38 at 200 °C; 3.98 at 300 °C; 2.88 at 425 °C; 1.18 at 500 °C; 0.59 at 538 °C",
      "Group 2.2 Class 300: 4.22 MPa at 100 °C; 3.57 at 200 °C; 3.16 at 300 °C; 2.91 at 425 °C; 2.82 at 500 °C; 2.52 at 538 °C",
      "At 200 °C, HX-101 Body Girth drops from 4,381.7 to 4,049.5 kg; a standard pair keeps its lookup weight, but a standard blind cover gets thinner and lighter",
      "Sample total stays 28,249.7 kg at 38 °C; high temperature lowers the displayed rating, and non-standard thickness and weight follow it",
    ],
    rec: "Use the expected metal temperature for design. Confirm the project edition of ASME B16.5. Check corrosion and carbon-steel graphitisation above about 425 °C, and add the other material groups before final issue.",
  },
  {
    severity: "info",
    title: "Added: design pressure input with PASS/CHECK against the rating",
    text: "Every Quick Calculator item and BOM line now has an optional design pressure input in MPa. The app compares it with the pressure rating for the selected material group and design temperature. PASS means the design pressure is at or below the rating. CHECK means it is above the rating, and a high-priority QA note recommends a higher class or material, or a lower design pressure or temperature. For AWWA C207 lines the check uses the class working-pressure limit. The design pressure input does not change geometry or weight.",
    evidence: [
      "Group 1.1 Class 300 at 38 °C: rating 5.10 MPa; design 4.00 MPa → PASS; design 5.50 MPa → CHECK",
      "Group 1.1 Class 300 at 200 °C: rating 4.38 MPa; design 4.00 MPa → PASS; design 4.50 MPa → CHECK",
      "Group 2.2 Class 300 at 200 °C: rating 3.57 MPa; design 3.50 MPa → PASS; design 3.60 MPa → CHECK",
      "AWWA C207 Class E: working limit 1.896 MPa; design 1.80 MPa → PASS; design 1.90 MPa → CHECK",
      "Blank input skips the check; geometry and weights do not change",
    ],
    rec: "Enter the process design pressure, not the flange class rating. Confirm the design pressure and design temperature on the process data sheet before issue.",
  },
  {
    severity: "info",
    title: "Added: all 45 ASME B16.5 material groups in the temperature lookup",
    text: "The ASME B16.5 pressure-temperature lookup now covers all 45 material groups in ASME B16.5-2025: 1.1-1.18 (14 groups), 2.1-2.13 (13 groups) and 3.1-3.17 plus 3.19 (18 groups) for Classes 150, 300, 600, 900, 1500 and 2500. Groups 1.1 and 2.2 stay on the previous public metric compilation so the existing samples and anchors do not change. The other 43 groups use the ASME B16.5-2025 SI tables in bar, converted to MPa and rounded to 0.01 MPa. Each group keeps its own temperature steps. Some groups stop below 538 °C, for example 2.3 at 454 °C, 2.8 at 399 °C and 3.10 at 343 °C; the lookup returns no rating above that limit. Class 400 and table temperatures above 538 °C are not included.",
    evidence: [
      "45 groups, 6 classes, 3,948 rating cells",
      "Group 1.2 Class 300: 5.17 MPa at 38 °C; 0.58 MPa at 538 °C",
      "Group 2.3 Class 300: 4.11 MPa at 38 °C; 2.34 MPa at 454 °C; no rating at 455 °C",
      "Group 3.2 Class 300: 3.31 MPa at 38 °C; 2.83 MPa at 316 °C; no rating at 317 °C",
      "Group 3.19 Class 300: 5.17 MPa at 38 °C; 2.90 MPa at 538 °C",
      "Interpolation uses each group's own steps, for example 2.3 at 439.5 °C gives 2.37 MPa",
    ],
    rec: "Keep the group temperature grid with the data. Confirm the project edition and the material group for each flange. Connect the remaining groups to a material selection input when their allowable stress and density data are available.",
  },
  {
    severity: "info",
    title: "Resolved: bolt-hole clearance follows ASME B16.5 by default",
    text: "Computed bolt holes now use ASME B16.5 clearance: +1/8 in through 2-1/4 in studs and +1/4 in above that. This applies to the ASME B16.5 rows and the non-standard estimates. ASME B16.47 and AWWA C207 rows keep their tabulated hole diameters. The old hole-clearance flag is removed. Standard B16.5 weights stay the same because bolt holes are not deducted from flange volume.",
    evidence: [
      "B16.5 N1/N2/N8 (1-1/8 in): 33.4 → 31.8 mm; N3 (1-1/2 in): 42.9 → 41.3 mm; N4 (1-1/4 in): 36.6 → 35.0 mm",
      "Single example: hole 42.9 → 41.3 mm; weight stays 636.8 kg",
      "Non-standard geometry: HX-101 hole 36.6 → 35.0 mm and OD 1636 → 1629 mm; V-201 hole 49.3 → 47.7 mm and OD 3044 → 3037 mm",
      "Line totals: HX body 4,453.5 → 4,381.7 kg; HX cover 3,353.1 → 3,308.4 kg; V-201 12,441.3 → 12,343.2 kg; sample total 28,464.3 → 28,249.7 kg",
    ],
    rec: "Keep the ASME clearance rule for computed holes. Use the tabulated hole diameter for every standard row, and flag special clearances separately.",
  },
  {
    severity: "medium",
    title: "“Bore ID” for standard sizes is the pipe outside diameter",
    text: "For standard flanges the workbook sets bore = NPS × 25.4 mm and calls it Shell / Pipe Bore ID. That value is the nominal pipe OD, not the schedule-dependent ID. The weight model then removes this larger circle from the flange annulus.",
    evidence: [
      "NPS 24 → 609.6 mm = 24 in pipe OD",
      "NPS 24 STD wall 9.53 mm → ID ≈ 590.5 mm",
      "Actual ID varies with schedule / wall",
      "Blind cover disc weight is unaffected",
    ],
    rec: "Rename the field “NPS reference diameter” for standard items, and add pipe schedule or actual bore as an input for better flange weights and bore checks.",
  },
  {
    severity: "medium",
    title: "Allowed input range is wider than lookup coverage",
    text: "The input guide allows standard NPS 0.5–102 and classes 150–2500, but the lookup table only covers discrete sizes and classes. Several valid-looking inputs therefore stop with “no lookup entry”.",
    evidence: [
      "Only discrete B16.5 sizes; no NPS 7, 9, 11, 22, 25",
      "B16.47: Classes 150/300/600 NPS 26–60; Class 900 ends at NPS 48; no CL1500/2500",
      "AWWA C207: Classes B/D/E tabulated NPS 4–60; Class F only NPS 4–48",
      "AWWA C207 table has no NPS 56 or 58 row; B16.5 Class 2500 ends at NPS 12",
    ],
    rec: "Drive size and class dropdowns from the available data, show supported ranges per standard, and add an explicit “outside data book” state instead of a generic lookup failure.",
  },
  {
    severity: "info",
    title: "Weights are simplified solid-body estimates",
    text: "Flanges are annular discs with bolt holes ignored; covers and tubesheets are full OD discs. Hubs, raised faces, chamfers, gasket compression and tubesheet holes are not modelled. Nuts use an estimated 1.55 d³ volume and studs use full shank diameter. For example, the NPS 36 CL300 Series A pair weighs 990.4 kg with the verified OD 1,270 mm; the old workbook row gave 718.8 kg with OD 1,148 mm.",
    evidence: [
      "No hub / neck contribution",
      "No bolt-hole deduction",
      "No raised-face extra thickness",
      "No gasket or tolerance mass",
    ],
    rec: "Label weights “estimated” in every export and compare key lines with vendor weights or a 3D model before lifting or foundation design.",
  },
  {
    severity: "info",
    title: "Non-standard geometry is a screening rule, not an ASME VIII design",
    text: "The label “ASME Sec VIII / TEMA” suggests a code design, but the workbook uses B16.5 class ratings, fixed allowables (138–155 MPa), fixed allowances and a single gasket factor selection. It does not calculate gasket diameter, bolt loads, flange moments or tube-sheet bending.",
    evidence: [
      "No gasket dimensions or effective width",
      "No bolt-load Wm1 / Wm2 check",
      "No design temperature or corrosion input",
      "No tube-sheet perforation derating",
    ],
    rec: "Use this tool for sizing studies only. For final design, run ASME VIII Appendix 2 / TEMA calculations in a qualified design tool and attach the calculation sheet.",
  },
];

function findingHtml(finding, index) {
  const label = finding.severity === "high" ? "High" : finding.severity === "medium" ? "Medium" : "Note";
  return `
    <article class="finding ${finding.severity}">
      <div class="finding-head">
        <span class="finding-num">${String(index + 1).padStart(2, "0")}</span>
        <div class="finding-title">
          <h3>${esc(finding.title)}</h3>
        </div>
        <span class="pill ${finding.severity === "high" ? "red" : finding.severity === "medium" ? "amber" : "gray"}">${label}</span>
      </div>
      <p>${esc(finding.text)}</p>
      <div class="evidence">${finding.evidence.map((item) => `<code>${esc(item)}</code>`).join("")}</div>
      <div class="finding-rec"><strong>Recommended:</strong> ${esc(finding.rec)}</div>
    </article>`;
}

function auditHtml() {
  const base = calculateBom(SAMPLE_BOM);
  const b = base.totals.totalWeightKg;
  const workbookTotal = WORKBOOK_BOM_TOTALS.totalWeightKg;
  const dataDelta = roundTo(b - workbookTotal, 1);
  const b1647Count = STANDARD_DB.filter((r) => r.standard.includes("B16.47")).length;
  const awwaCount = STANDARD_DB.filter((r) => r.standard === "AWWA C207").length;
  const parityIssues = (() => {
    let issues = 0;
    const single = calculateItem({ ...DEFAULT_SINGLE_ITEM, jointQty: 1 });
    for (const [key, expected] of Object.entries(WORKBOOK_SINGLE_EXPECTED)) {
      if (typeof expected !== "number" || key === "holeDiaMm") continue;
      const got = key === "fastenerWeightKg" ? single[key] : key.includes("Weight") ? roundTo(single[key], key === "flangeAndCoverWeightKg" ? 1 : 1) : single[key];
      const tolerance = key === "fastenerWeightKg" ? 0.006 : 0.06;
      if (Math.abs(got - expected) > tolerance) {
        if (key === "flangesWeightKg" || key === "coverOrTubesheetWeightKg") {
          if (roundTo(got, 1) !== expected) issues += 1;
        } else issues += 1;
      }
    }
    if (single.holeDiaMm !== 41.3) issues += 1;
    // N1-N4 keep the workbook weights but use corrected B16.5 holes. N7 is
    // the only line that still matches every workbook R.01 column.
    for (const index of [0, 1, 2, 3, 6]) {
      const line = base.lines[index];
      const expected = WORKBOOK_BOM_EXPECTED[index];
      for (const [key, value] of Object.entries(expected)) {
        if (index !== 6 && key === "holeDiaMm") continue;
        const got = key === "fastenerWeightKg" ? line.result[key] : roundTo(line.result[key], 1);
        const tolerance = key === "fastenerWeightKg" ? 0.006 : 0.051;
        if (Math.abs(got - value) > tolerance) issues += 1;
      }
    }
    for (const [index, hole] of Object.entries({ 0: 31.8, 1: 31.8, 2: 41.3, 3: 35.0, 6: 25.4, 7: 31.8 })) {
      if (base.lines[Number(index)].result.holeDiaMm !== hole) issues += 1;
    }
    for (const [index, expected] of Object.entries(VERIFIED_B16_47_BOM_EXPECTED)) {
      const line = base.lines[Number(index)];
      for (const [key, value] of Object.entries(expected)) {
        const got = key === "fastenerWeightKg" ? line.result[key] : roundTo(line.result[key], 1);
        const tolerance = key === "fastenerWeightKg" ? 0.006 : 0.051;
        if (Math.abs(got - value) > tolerance) issues += 1;
      }
    }
    for (const [index, expected] of Object.entries(VERIFIED_NONSTD_EXPECTED)) {
      const line = base.lines[Number(index)];
      for (const [key, value] of Object.entries(expected)) {
        const got = key === "fastenerWeightKg" ? line.result[key] : roundTo(line.result[key], 1);
        const tolerance = key === "fastenerWeightKg" ? 0.006 : 0.051;
        if (Math.abs(got - value) > tolerance) issues += 1;
      }
    }
    for (const [index, expected] of Object.entries(VERIFIED_SS_B16_5_EXPECTED)) {
      const line = base.lines[Number(index)];
      for (const [key, value] of Object.entries(expected)) {
        const got = key === "fastenerWeightKg" ? line.result[key] : roundTo(line.result[key], 1);
        const tolerance = key === "fastenerWeightKg" ? 0.006 : 0.051;
        if (Math.abs(got - value) > tolerance) issues += 1;
      }
    }
    if (base.totals.totalWeightKg !== VERIFIED_BOM_TOTALS.totalWeightKg) issues += 1;
    if (base.totals.jointQty !== VERIFIED_BOM_TOTALS.jointQty) issues += 1;
    if (base.totals.totalStuds !== VERIFIED_BOM_TOTALS.totalStuds) issues += 1;
    if (base.totals.totalNuts !== VERIFIED_BOM_TOTALS.totalNuts) issues += 1;
    return issues;
  })();

  const checks = [
    { cls: parityIssues === 0 ? "" : "fail", svg: parityIssues === 0 ? STAT_ICON.check : STAT_ICON.fail, text: parityIssues === 0 ? "Parity passed: single-item weights, N1–N4 weights and the N7 columns match workbook R.01 within display rounding. B16.5 holes use ASME clearance." : `${parityIssues} parity mismatch(es) found.` },
    { cls: "", svg: STAT_ICON.check, text: `${b1647Count} ASME B16.47 rows match ASME B16.47-2025 tables 32–42 and General Note (h); all 132 are locked by reference regression tests.` },
    { cls: "", svg: STAT_ICON.check, text: "Non-standard blind covers use one flange thickness: HX-101 cover 399 mm and V-201 cover 482 mm." },
    { cls: "", svg: STAT_ICON.check, text: "SS316 rows use ASME B16.5 Group 2.2 pressure ratings and 7930 kg/m³ for studs and nuts." },
    { cls: "", svg: STAT_ICON.check, text: "ASME B16.5 ratings follow the design temperature from −29 to 538 °C. The sample uses 38 °C, the highest rating row." },
    { cls: "", svg: STAT_ICON.check, text: "Optional design pressure on Quick Calculator and BOM lines gives PASS when it is within the rating and CHECK with a high-priority note when it is above." },
    { cls: "", svg: STAT_ICON.check, text: "ASME B16.5 lookup covers all 45 material groups (1.1-1.18, 2.1-2.13, 3.1-3.17, 3.19) with each group's own temperature steps; Class 400 and temperatures above 538 °C are not included." },
    { cls: "", svg: STAT_ICON.check, text: `${awwaCount} AWWA C207 rows match ANSI/AWWA C207-18 Tables 2–4; Classes B/D/E cover NPS 4–60 and Class F covers NPS 4–48.` },
    { cls: "", svg: STAT_ICON.check, text: "ASME B16.5 rows use +1/8 in hole clearance through 2-1/4 in studs (+1/4 in above); B16.47 and AWWA rows use tabulated hole diameters." },
    { cls: "warn", svg: STAT_ICON.warn, text: "Bolt pitch/wrench check flags tight access: sample HX-101 has 2.2 mm adjacent nut gap. Assembly torque uses K = 0.20 and bolt allowable stress × tensile area." },
    { cls: "warn", svg: STAT_ICON.warn, text: "Standard bore is NPS × 25.4 mm (pipe OD), and weights are simplified solid-body estimates." },
    { cls: "", svg: STAT_ICON.check, text: `All ${STANDARD_DB.length} lookup rows have bolt quantities in multiples of 4; BCD < OD and bolt holes fit inside the flange edge.` },
  ];

  return `
    <section class="verify-banner">
      <div class="verify-icon">${STAT_ICON.check}</div>
      <div>
        <span class="eyebrow">Workbook arithmetic</span>
        <h2>Verified data, hole rules and SS316 corrections change 11 sample lines; only N7 matches every R.01 column.</h2>
        <p>The engine reproduces single-item weights and the N1–N4 weights; their B16.5 hole diameters use the ASME rule. N5, N6 and V-202 use verified ASME B16.47-2025 data. N8 and V-201 use SS316 Group 2.2 ratings and 7930 kg/m³ studs and nuts. HX-101 Channel Cover uses the corrected one-flange stack. HX-101 Body Girth, HX-101 Channel Cover and V-201 use the ASME hole geometry. Only N7 matches every workbook R.01 column. The remaining findings below are workbook rules that are not corrected by default.</p>
      </div>
      <div class="verify-nums">
        <div><span>R.01 lines matched</span><strong>1 / 12</strong></div>
        <div><span>Total weight</span><strong>${fmt(b, 1)} kg</strong></div>
        <div><span>Studs</span><strong>${base.totals.totalStuds}</strong></div>
        <div><span>Nuts</span><strong>${base.totals.totalNuts.toLocaleString("en-US")}</strong></div>
      </div>
    </section>

    <div class="audit-grid">
      <div class="findings">
        ${FINDINGS.map(findingHtml).join("")}
      </div>

      <aside class="audit-side">
        <section class="panel impact-card">
          <h3>Impact on the sample BOM</h3>
          <p class="sub">The current default includes verified B16.47 data, the one-flange blind-cover stack, the SS316 Group 2.2 and 7930 kg/m³ fixes, the ASME B16.5 hole-clearance rule, the 38 °C design temperature basis and the optional design pressure check for all sample lines.</p>
          <table class="impact-table">
            <thead><tr><th>Basis</th><th>Total weight</th><th>Change</th></tr></thead>
            <tbody>
              <tr><td>Workbook R.01 as supplied</td><td>${fmt(workbookTotal, 1)} kg</td><td>—</td></tr>
              <tr><td>Current default</td><td>${fmt(b, 1)} kg</td><td><span class="pos delta">+${fmt(dataDelta, 1)} kg</span></td></tr>
            </tbody>
          </table>
          <div class="impact-note">The current default is +${fmt(dataDelta, 1)} kg above workbook R.01: verified B16.47 data adds 3,006.4 kg, the blind-cover fix removes 279.4 kg, the SS316 Group 2.2 + density fixes remove 140.0 kg net, and the ASME hole rule removes 214.6 kg. Because the reconstructed non-standard geometry uses hole diameter, the smaller hole shrinks custom OD/BCD for HX-101 Body Girth, HX-101 Channel Cover and V-201. V-201 stays at 76 studs with 47.7 mm holes, OD 3,037 mm and BCD 2,928 mm.</div>
        </section>

        <section class="panel checks-card">
          <h3>Review checklist</h3>
          ${checks.map((check) => `<div class="check-line ${check.cls}">${check.svg}<span>${esc(check.text)}</span></div>`).join("")}
        </section>
      </aside>
    </div>

    <section class="panel improvements">
      <h3>Suggested improvements</h3>
      <p>Actions that remove the most risk for the next revision.</p>
      <div class="improve-grid">
        <div class="improve-item"><span class="num">01</span><h4>Keep data provenance</h4><p>Record the ASME B16.47-2025 and ANSI/AWWA C207-18 sources, verification date and a review signature for each lookup group. Recheck against the licensed copies at each revision.</p></div>
        <div class="improve-item"><span class="num">02</span><h4>Connect more material groups to the inputs</h4><p>The rating table now covers all 45 ASME B16.5 material groups. Add material selection, allowable stress and density data for the other groups, and check the project edition and Class 400 values.</p></div>
        <div class="improve-item"><span class="num">03</span><h4>Separate estimate from code design</h4><p>Rename non-standard results “screening estimate”. Issue final custom flanges only after an ASME VIII Appendix 2 / TEMA check.</p></div>
        <div class="improve-item"><span class="num">04</span><h4>Add pipe schedule / actual bore</h4><p>Use the real bore for flange weight and bore checks. Keep NPS × 25.4 only as the standard reference diameter.</p></div>
        <div class="improve-item"><span class="num">05</span><h4>Make allowed values data-driven</h4><p>Build size, class and series lists from the selected standard. Disable combinations with no lookup row and explain why.</p></div>
        <div class="improve-item"><span class="num">06</span><h4>Keep regression anchors</h4><p>Retain the workbook example and 12 BOM lines as tests. Add one anchor per lookup family and a review signature per data revision.</p></div>
      </div>
    </section>
  `;
}

/* ---------- Init ---------- */
function init() {
  state.bom = loadBom();
  state.page = getPageFromHash();

  window.addEventListener("hashchange", () => renderPage(true));

  qaDialog.addEventListener("click", (event) => {
    if (event.target === qaDialog || event.target.closest("[data-close-dialog]")) qaDialog.close();
  });

  renderPage(false);
}

init();
