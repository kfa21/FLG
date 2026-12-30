import { STANDARD_DB } from "./data.js";

export const CLASSES = [150, 300, 600, 900, 1500, 2500];
export const AWWA_CLASSES = ["B", "D", "E", "F"];
export const CLASS_OPTIONS = [...CLASSES, ...AWWA_CLASSES];
export const FACINGS = ["RF", "RTJ", "FF"];
export const SERIES = ["Series A", "Series B"];
export const DESIGN_TYPES = ["Standard", "Non-Standard"];
export const JOINT_CONFIGS = ["pair", "blind", "tubesheet"];

export const JOINT_LABELS = {
  pair: "Flange + Flange (Pair)",
  blind: "Flange + Blind Cover",
  tubesheet: "Flange + Tubesheet + Flange",
};

export const MATERIALS = {
  CS: {
    label: "Carbon Steel (A105 / B7)",
    shortLabel: "Carbon Steel",
    densityKgM3: 7850,
    boltAllowableMPa: 172.4,
    group: "1.1",
  },
  SS: {
    label: "Stainless Steel (SS316 / B8M)",
    shortLabel: "Stainless Steel",
    densityKgM3: 7930,
    boltAllowableMPa: 129.6,
    group: "2.2",
  },
};

// ASME B16.5 pressure-temperature ratings in MPa (-29 to 538 °C).
// Carbon steel uses Group 1.1. SS316 / F316 uses Group 2.2.
// Source: ASME B16.5 metric tables (2013-2020 editions) as compiled by Teshi Group.
// Confirm against the licensed edition before design or purchase.
export const DEFAULT_DESIGN_TEMP_C = 38;
export const MIN_DESIGN_TEMP_C = -29;
export const MAX_DESIGN_TEMP_C = 538;
export const ASME_TEMPERATURE_STEPS_C = [38, 50, 100, 150, 200, 250, 300, 325, 350, 375, 400, 425, 450, 475, 500, 538];

export const PRESSURE_RATINGS_BY_TEMP_MPA = {
  "1.1": {
    38: { 150: 1.96, 300: 5.1, 600: 10.21, 900: 15.32, 1500: 25.53, 2500: 42.55 },
    50: { 150: 1.92, 300: 5.01, 600: 10.02, 900: 15.04, 1500: 25.06, 2500: 41.77 },
    100: { 150: 1.77, 300: 4.66, 600: 9.32, 900: 13.98, 1500: 23.3, 2500: 38.83 },
    150: { 150: 1.58, 300: 4.51, 600: 9.02, 900: 13.52, 1500: 22.54, 2500: 37.56 },
    200: { 150: 1.38, 300: 4.38, 600: 8.76, 900: 13.14, 1500: 21.9, 2500: 36.5 },
    250: { 150: 1.21, 300: 4.19, 600: 8.39, 900: 12.58, 1500: 20.97, 2500: 34.95 },
    300: { 150: 1.02, 300: 3.98, 600: 7.96, 900: 11.95, 1500: 19.91, 2500: 33.18 },
    325: { 150: 0.93, 300: 3.87, 600: 7.74, 900: 11.61, 1500: 19.36, 2500: 32.26 },
    350: { 150: 0.84, 300: 3.76, 600: 7.51, 900: 11.27, 1500: 18.78, 2500: 31.3 },
    375: { 150: 0.74, 300: 3.64, 600: 7.27, 900: 10.91, 1500: 18.18, 2500: 30.31 },
    400: { 150: 0.65, 300: 3.47, 600: 6.94, 900: 10.42, 1500: 17.36, 2500: 28.93 },
    425: { 150: 0.55, 300: 2.88, 600: 5.75, 900: 8.63, 1500: 14.38, 2500: 23.97 },
    450: { 150: 0.46, 300: 2.3, 600: 4.6, 900: 6.9, 1500: 11.5, 2500: 19.17 },
    475: { 150: 0.37, 300: 1.74, 600: 3.49, 900: 5.23, 1500: 8.72, 2500: 14.53 },
    500: { 150: 0.28, 300: 1.18, 600: 2.35, 900: 3.53, 1500: 5.88, 2500: 9.79 },
    538: { 150: 0.14, 300: 0.59, 600: 1.18, 900: 1.77, 1500: 2.95, 2500: 4.92 },
  },
  "2.2": {
    38: { 150: 1.9, 300: 4.96, 600: 9.93, 900: 14.89, 1500: 24.82, 2500: 41.37 },
    50: { 150: 1.84, 300: 4.81, 600: 9.62, 900: 14.43, 1500: 24.06, 2500: 40.09 },
    100: { 150: 1.62, 300: 4.22, 600: 8.44, 900: 12.66, 1500: 21.1, 2500: 35.16 },
    150: { 150: 1.48, 300: 3.85, 600: 7.7, 900: 11.55, 1500: 19.25, 2500: 32.08 },
    200: { 150: 1.37, 300: 3.57, 600: 7.13, 900: 10.7, 1500: 17.83, 2500: 29.72 },
    250: { 150: 1.21, 300: 3.34, 600: 6.68, 900: 10.01, 1500: 16.69, 2500: 27.81 },
    300: { 150: 1.02, 300: 3.16, 600: 6.32, 900: 9.49, 1500: 15.81, 2500: 26.35 },
    325: { 150: 0.93, 300: 3.09, 600: 6.18, 900: 9.27, 1500: 15.44, 2500: 25.74 },
    350: { 150: 0.84, 300: 3.03, 600: 6.07, 900: 9.1, 1500: 15.16, 2500: 25.27 },
    375: { 150: 0.74, 300: 2.99, 600: 5.98, 900: 8.96, 1500: 14.94, 2500: 24.9 },
    400: { 150: 0.65, 300: 2.94, 600: 5.89, 900: 8.83, 1500: 14.72, 2500: 24.53 },
    425: { 150: 0.55, 300: 2.91, 600: 5.83, 900: 8.74, 1500: 14.57, 2500: 24.29 },
    450: { 150: 0.46, 300: 2.88, 600: 5.77, 900: 8.65, 1500: 14.42, 2500: 24.04 },
    475: { 150: 0.37, 300: 2.87, 600: 5.73, 900: 8.6, 1500: 14.34, 2500: 23.89 },
    500: { 150: 0.28, 300: 2.82, 600: 5.65, 900: 8.47, 1500: 14.09, 2500: 23.5 },
    538: { 150: 0.14, 300: 2.52, 600: 5.0, 900: 7.52, 1500: 12.55, 2500: 20.89 },
  },
};

export const PRESSURE_RATINGS_MPA = {
  "1.1": PRESSURE_RATINGS_BY_TEMP_MPA["1.1"][DEFAULT_DESIGN_TEMP_C],
  "2.2": PRESSURE_RATINGS_BY_TEMP_MPA["2.2"][DEFAULT_DESIGN_TEMP_C],
};

/** ASME B16.5 rating in MPa. Linear interpolation between table steps; no extrapolation. */
export function asmePressureRatingMPa(group, designClass, designTempC = DEFAULT_DESIGN_TEMP_C) {
  const table = PRESSURE_RATINGS_BY_TEMP_MPA[group];
  const cls = normalizeClass(designClass);
  if (!table || table[DEFAULT_DESIGN_TEMP_C][cls] === undefined) return undefined;
  const temp = Number(designTempC);
  if (!Number.isFinite(temp) || temp < MIN_DESIGN_TEMP_C || temp > MAX_DESIGN_TEMP_C) return undefined;
  if (temp <= DEFAULT_DESIGN_TEMP_C) return table[DEFAULT_DESIGN_TEMP_C][cls];
  for (let i = 1; i < ASME_TEMPERATURE_STEPS_C.length; i += 1) {
    const t0 = ASME_TEMPERATURE_STEPS_C[i - 1];
    const t1 = ASME_TEMPERATURE_STEPS_C[i];
    if (temp <= t1) {
      const v0 = table[t0][cls];
      const v1 = table[t1][cls];
      if (temp === t1) return v1;
      const interpolated = v0 + ((v1 - v0) * (temp - t0)) / (t1 - t0);
      return Math.round((interpolated + 1e-9) * 100) / 100;
    }
  }
  return undefined;
}

// AWWA C207 working-pressure limits at water-service temperature.
// Class D is 175 psi through NPS 12 and 150 psi above NPS 12.
export const AWWA_PRESSURE_RATINGS = {
  B: { psi: 86, mpa: 0.593 },
  D: { psi: 150, mpa: 1.034, psiThrough12: 175, mpaThrough12: 1.207 },
  E: { psi: 275, mpa: 1.896 },
  F: { psi: 300, mpa: 2.068 },
};

// Gasket factors used by the workbook note: RTJ ring vs spiral-wound RF/FF.
export const GASKET_FACTORS = {
  RTJ: { m: 5.5, yMPa: 179.3, label: "RTJ ring" },
  RF: { m: 3.0, yMPa: 69, label: "Spiral-wound" },
  FF: { m: 3.0, yMPa: 69, label: "Spiral-wound" },
};

// Non-standard geometry constants. The workbook does not include its VBA/JS
// source, so these estimators are reconstructed to reproduce its two sample
// non-standard rows. They are preliminary sizing aids, not code calculations.
const NONSTD = {
  flangeThicknessAllowStressMPa: 138,
  flangeThicknessAllowanceMm: 15,
  coverThicknessAllowStressMPa: 151.5,
  coverThicknessAllowanceMm: 3,
  studLengthAllowanceMm: 18.3,
  boltQtyCoefficient: 8.688e-6,
  boltQtyGasketFactor: 3771,
};
const STD_COVER = { allowStressMPa: 155, allowanceMm: 8.5, minThicknessMm: 25 };
const NUT_VOLUME_FACTOR_IN3 = 1.55; // estimated heavy-hex nut volume = 1.55 d^3
const MM_PER_IN = 25.4;

// Screening checks for bolting access and assembly torque. These are explicit
// assumptions; final tightening must follow the project bolting procedure.
const NUT_ACROSS_FLATS_FACTOR = 1.6; // heavy-hex nut width across flats ≈ 1.6 × stud diameter
const MIN_ADJACENT_WRENCH_GAP_MM = 12.7; // 0.5 in clear gap between adjacent nut flats
const MIN_RADIAL_WRENCH_CLEARANCE_MM = 3.2; // 0.125 in from nut flat to flange OD
const TORQUE_NUT_FACTOR_K = 0.2; // as-received / lightly lubricated screening value

// Coarse-thread (UNC) threads per inch for the stud sizes in this data book.
const UNC_TPI = {
  0.5: 13, 0.625: 11, 0.75: 10, 0.875: 9, 1: 8, 1.125: 7, 1.25: 7,
  1.375: 6, 1.5: 6, 1.625: 5, 1.75: 5, 1.875: 5, 2: 4.5, 2.25: 4.5,
  2.5: 4, 2.75: 4, 3: 4, 3.25: 4, 3.5: 4, 3.75: 4, 4: 4,
};
// pi to 4 decimals; reproduces the workbook weights and is accurate to 0.002%.
const PI = 3.1416;

export class FlangeCalcError extends Error {
  constructor(message) {
    super(message);
    this.name = "FlangeCalcError";
  }
}

export function roundTo(value, digits = 0) {
  const f = 10 ** digits;
  return Math.round((value + Number.EPSILON) * f) / f;
}

export function ceilTo(value, digits = 0) {
  const f = 10 ** digits;
  return Math.ceil((value - 1e-9) * f) / f;
}

export function formatNumber(value, digits = 1) {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return Number(value).toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function isAwwaClass(designClass) {
  return AWWA_CLASSES.includes(String(designClass).trim().toUpperCase());
}

export function normalizeClass(value) {
  const text = String(value ?? "").trim().toUpperCase();
  if (AWWA_CLASSES.includes(text)) return text;
  const num = Number(value);
  return Number.isFinite(num) && text !== "" ? num : value;
}

export function awwaClassPressureMPa(designClass, nps) {
  const cls = String(designClass).trim().toUpperCase();
  if (cls === "B") return AWWA_PRESSURE_RATINGS.B.mpa;
  if (cls === "D") return Number(nps) > 12 ? AWWA_PRESSURE_RATINGS.D.mpa : AWWA_PRESSURE_RATINGS.D.mpaThrough12;
  if (cls === "E") return AWWA_PRESSURE_RATINGS.E.mpa;
  if (cls === "F") return AWWA_PRESSURE_RATINGS.F.mpa;
  return null;
}

export function classPressureMPa(designClass, material = "CS", options = {}, size = null, designTempC = DEFAULT_DESIGN_TEMP_C) {
  const cls = normalizeClass(designClass);
  if (isAwwaClass(cls)) return awwaClassPressureMPa(cls, size);
  const key = material === "SS" ? "2.2" : "1.1";
  return asmePressureRatingMPa(key, cls, designTempC);
}

/**
 * Pick the standard for a standard-design item.
 * AWWA classes B/D/E/F select AWWA C207; numeric ASME classes use the size band.
 * Returns null when the size is in a gap between published tables.
 */
export function selectStandardName(designType, size, series, designClass) {
  if (designType === "Non-Standard") return "ASME Sec VIII / TEMA";
  const nps = Number(size);
  if (!Number.isFinite(nps)) return null;
  if (isAwwaClass(designClass)) return nps >= 4 && nps <= 60 ? "AWWA C207" : null;
  if (nps >= 0.5 && nps <= 24) return "ASME B16.5";
  if (nps >= 26 && nps <= 60) return `ASME B16.47 Series ${series === "Series B" ? "B" : "A"}`;
  return null;
}

export function findLookup(standard, nps, designClass, series) {
  const cls = normalizeClass(designClass);
  return (
    STANDARD_DB.find((row) => {
      if (row.standard !== standard || row.nps !== nps || normalizeClass(row.class) !== cls) return false;
      if (standard.startsWith("ASME B16.47")) {
        return row.series === (series === "Series B" ? "Series B" : "Series A");
      }
      return true;
    }) || null
  );
}

export function availableClassesForStandard(standard, series = "Series A") {
  const order = CLASS_OPTIONS;
  return [
    ...new Set(
      STANDARD_DB.filter(
        (r) => r.standard === standard && (!standard.startsWith("ASME B16.47") || r.series === series),
      ).map((r) => normalizeClass(r.class)),
    ),
  ].sort((a, b) => order.indexOf(a) - order.indexOf(b));
}

export function availableSizesForStandard(standard, series = "Series A") {
  return [
    ...new Set(
      STANDARD_DB.filter(
        (r) => r.standard === standard && (!standard.startsWith("ASME B16.47") || r.series === series),
      ).map((r) => r.nps),
    ),
  ].sort((a, b) => a - b);
}

// ASME B16.5: +1/8 in clearance through 2-1/4 in studs, +1/4 in above.
export function boltHoleDiameterMm(studDiaIn) {
  const clearanceIn = studDiaIn <= 2.25 ? 0.125 : 0.25;
  return ceilTo((studDiaIn + clearanceIn) * MM_PER_IN, 1);
}

function selectNonStdStudDiaIn(boreMm, pressureMPa) {
  // Reconstructed from the workbook anchors (1450 mm / 5.1 MPa -> 1.25 in,
  // 2800 mm / 1.96 MPa -> 1.75 in). Rounded up to the next 1/8 inch.
  const raw = 0.724 + boreMm / 3000 + 0.02 * (pressureMPa - 3);
  const eighths = Math.ceil((Math.max(0.5, raw) - 1e-9) * 8);
  return eighths / 8;
}

function nonStdStudQty(boreMm, pressureMPa, studDiaIn) {
  const raw =
    (NONSTD.boltQtyCoefficient * (boreMm * boreMm * pressureMPa + NONSTD.boltQtyGasketFactor * boreMm)) /
    (studDiaIn * studDiaIn);
  return Math.max(4, Math.ceil(raw / 4) * 4);
}

function nonStdCoverThicknessMm(boreMm, pressureMPa) {
  return Math.max(
    STD_COVER.minThicknessMm,
    Math.round(
      boreMm * Math.sqrt((0.3 * pressureMPa) / NONSTD.coverThicknessAllowStressMPa) +
        NONSTD.coverThicknessAllowanceMm,
    ),
  );
}

function standardCoverThicknessMm(boreMm, pressureMPa) {
  return Math.max(
    STD_COVER.minThicknessMm,
    Math.round(
      boreMm * Math.sqrt((0.3 * pressureMPa) / STD_COVER.allowStressMPa) + STD_COVER.allowanceMm,
    ),
  );
}

function flangeWeightKg(odMm, boreMm, thicknessMm, densityKgM3) {
  const area = (PI / 4) * ((odMm / 1000) ** 2 - (boreMm / 1000) ** 2);
  return area * (thicknessMm / 1000) * densityKgM3;
}

function discWeightKg(odMm, thicknessMm, densityKgM3) {
  const area = (PI / 4) * (odMm / 1000) ** 2;
  return area * (thicknessMm / 1000) * densityKgM3;
}

function fastenerWeightPerJointKg(studQty, studDiaIn, studLengthMm, densityKgM3) {
  const diaM = studDiaIn * 0.0254;
  const studMass = (PI / 4) * diaM * diaM * (studLengthMm / 1000) * densityKgM3;
  const nutMass =
    Math.pow(studDiaIn, 3) * NUT_VOLUME_FACTOR_IN3 * Math.pow(0.0254, 3) * densityKgM3;
  return studQty * (studMass + 2 * nutMass);
}

/**
 * Calculate one joint item (per joint, plus all-joints totals).
 *
 * Default rules:
 *   - ASME B16.5 ratings use the design temperature (default 38 °C) and material group.
 *   - SS316 uses ASME B16.5 Group 2.2 pressure ratings.
 *   - SS316 studs and nuts use 7930 kg/m³ material density.
 *   - Computed bolt holes use ASME B16.5 clearance (+1/8 in through 2-1/4 in studs).
 */
export function tensileStressAreaMm2(studDiaIn) {
  const tpi = UNC_TPI[studDiaIn] || 8;
  const areaIn2 = 0.7854 * (studDiaIn - 0.9743 / tpi) ** 2;
  return roundTo(areaIn2 * 645.16, 1);
}

/**
 * Check bolt pitch and wrench clearance with explicit screening rules:
 * - adjacent heavy-hex nuts need a clear gap of at least 12.7 mm (0.5 in);
 * - the nut flat needs at least 3.2 mm (0.125 in) radial clearance to the OD;
 * - the bolt hole must stay inside the flange edge.
 */
export function boltPitchWrenchCheck({ bcdMm, flangeOdMm, holeDiaMm, studDiaIn, studQty, isStandard = false }) {
  const pitchMm = (Math.PI * bcdMm) / studQty;
  const nutAcrossFlatsMm = NUT_ACROSS_FLATS_FACTOR * studDiaIn * MM_PER_IN;
  const adjacentClearanceMm = pitchMm - nutAcrossFlatsMm;
  const radialWrenchClearanceMm = (flangeOdMm - bcdMm) / 2 - nutAcrossFlatsMm / 2;
  const edgeDistanceMm = (flangeOdMm - bcdMm) / 2 - holeDiaMm / 2;
  const actions = [];
  if (adjacentClearanceMm < MIN_ADJACENT_WRENCH_GAP_MM) {
    actions.push(
      `increase the bolt circle or reduce the bolt count/stud size so the gap between adjacent nut flats is at least ${MIN_ADJACENT_WRENCH_GAP_MM} mm`,
    );
  }
  if (radialWrenchClearanceMm < MIN_RADIAL_WRENCH_CLEARANCE_MM) {
    actions.push(
      `increase the flange OD or reduce the stud size so the nut flat has at least ${MIN_RADIAL_WRENCH_CLEARANCE_MM} mm radial clearance`,
    );
  }
  if (edgeDistanceMm < 0) {
    actions.push("increase the flange OD or move the bolt circle inward so the bolt hole stays inside the flange edge");
  }
  const ok = actions.length === 0;
  const recommendation = ok
    ? ""
    : isStandard
      ? `Standard flange has tight wrench clearance. Use a low-profile box or offset wrench, or a socket, and confirm tool access before issue. If a custom flange revision is possible, ${actions.join("; ")}.`
      : `Revise the bolt layout: ${actions.join("; ")}. If the layout cannot change, use a hydraulic tensioner or low-profile tool and confirm the tightening method.`;
  return {
    ok,
    pitchMm: roundTo(pitchMm, 1),
    nutAcrossFlatsMm: roundTo(nutAcrossFlatsMm, 1),
    adjacentClearanceMm: roundTo(adjacentClearanceMm, 1),
    radialWrenchClearanceMm: roundTo(radialWrenchClearanceMm, 1),
    edgeDistanceMm: roundTo(edgeDistanceMm, 1),
    minAdjacentClearanceMm: MIN_ADJACENT_WRENCH_GAP_MM,
    minRadialClearanceMm: MIN_RADIAL_WRENCH_CLEARANCE_MM,
    message: ok
      ? "Bolt pitch and wrench clearance pass the screening rule."
      : `Bolt pitch ${roundTo(pitchMm, 1)} mm leaves ${roundTo(adjacentClearanceMm, 1)} mm between adjacent nut flats (need ${MIN_ADJACENT_WRENCH_GAP_MM} mm) and ${roundTo(radialWrenchClearanceMm, 1)} mm radial wrench clearance (need ${MIN_RADIAL_WRENCH_CLEARANCE_MM} mm).`,
    warning: !ok,
    recommendation,
  };
}

/** Assembly torque per stud from T = K * F * d, with F = allowable bolt stress * tensile area. */
export function assemblyTorqueForStud(studDiaIn, boltAllowableMPa) {
  const tensileAreaMm2 = tensileStressAreaMm2(studDiaIn);
  const preloadN = boltAllowableMPa * tensileAreaMm2;
  const torqueNm = roundTo(TORQUE_NUT_FACTOR_K * preloadN * ((studDiaIn * MM_PER_IN) / 1000), 0);
  return {
    nutFactorK: TORQUE_NUT_FACTOR_K,
    tensileStressAreaMm2: tensileAreaMm2,
    targetPreloadKN: roundTo(preloadN / 1000, 1),
    assemblyTorqueNm: torqueNm,
  };
}

export function calculateItem(input) {
  const designType = input.designType;
  const size = Number(input.size);
  const designClass = normalizeClass(input.class);
  const facing = input.facing;
  const series = input.series;
  const materialKey = input.material;
  const jointConfig = input.jointConfig;
  const jointQty = Number(input.jointQty ?? 1);
  const rawDesignTemp = input.designTempC;
  const designTempC = rawDesignTemp === undefined || rawDesignTemp === null || rawDesignTemp === "" ? DEFAULT_DESIGN_TEMP_C : Number(rawDesignTemp);
  const rawDesignPressure = input.designPressureMPa;
  const hasDesignPressure = rawDesignPressure !== undefined && rawDesignPressure !== null && rawDesignPressure !== "";
  const designPressureInputMPa = hasDesignPressure ? Number(rawDesignPressure) : null;
  const awwaClass = isAwwaClass(designClass);

  if (!DESIGN_TYPES.includes(designType)) throw new FlangeCalcError("Select a valid design type.");
  if (!Number.isFinite(size)) throw new FlangeCalcError("Enter a flange size.");
  if (!CLASS_OPTIONS.includes(designClass)) throw new FlangeCalcError("Select a valid pressure class.");
  if (awwaClass && designType === "Non-Standard") {
    throw new FlangeCalcError("AWWA classes B, D, E and F apply only to Standard AWWA C207 flanges. Select a numeric ASME class for Non-Standard items.");
  }
  if (!FACINGS.includes(facing)) throw new FlangeCalcError("Select RF, RTJ or FF facing.");
  if (!MATERIALS[materialKey]) throw new FlangeCalcError("Select a valid material pair.");
  if (!JOINT_CONFIGS.includes(jointConfig)) throw new FlangeCalcError("Select a valid joint configuration.");
  if (!Number.isInteger(jointQty) || jointQty < 1) throw new FlangeCalcError("Joint quantity must be a whole number of 1 or more.");
  if (!Number.isFinite(designTempC)) throw new FlangeCalcError("Enter a design temperature in °C.");
  if (designTempC < MIN_DESIGN_TEMP_C || designTempC > MAX_DESIGN_TEMP_C) {
    throw new FlangeCalcError(`ASME B16.5 ratings cover ${MIN_DESIGN_TEMP_C} to ${MAX_DESIGN_TEMP_C} °C. Enter a design temperature in that range.`);
  }
  if (hasDesignPressure) {
    if (!Number.isFinite(designPressureInputMPa)) throw new FlangeCalcError("Enter a design pressure in MPa.");
    if (designPressureInputMPa <= 0) throw new FlangeCalcError("Design pressure must be greater than 0 MPa.");
  }

  if (designType === "Non-Standard") {
    if (size < 300 || size > 4000) throw new FlangeCalcError("Non-standard ID must be between 300 and 4000 mm.");
  } else if (size < 0.5 || size > 60) {
    throw new FlangeCalcError("Standard NPS must be between 0.5 and 60 in for the current lookup data.");
  }
  if (designType === "Standard" && !awwaClass && !["Series A", "Series B"].includes(series)) {
    throw new FlangeCalcError("Select Series A or Series B.");
  }

  const material = MATERIALS[materialKey];
  const isAwwa = designType === "Standard" && awwaClass;
  const pressureGroup = isAwwa ? `AWWA ${designClass}` : materialKey === "SS" ? "2.2" : "1.1";
  const ratingAt38MPa = isAwwa ? null : asmePressureRatingMPa(pressureGroup, designClass, DEFAULT_DESIGN_TEMP_C);
  const designPressureMPa = isAwwa
    ? awwaClassPressureMPa(designClass, size)
    : asmePressureRatingMPa(pressureGroup, designClass, designTempC);
  const pressureRatingBasis = isAwwa
    ? `AWWA C207 Class ${designClass} working limit`
    : `ASME B16.5 Group ${pressureGroup} at ${designTempC} °C`;
  let pressureCheck = null;
  if (hasDesignPressure) {
    const pass = designPressureInputMPa <= designPressureMPa + 1e-9;
    const marginPct = roundTo(((designPressureMPa - designPressureInputMPa) / designPressureMPa) * 100, 1);
    pressureCheck = {
      status: pass ? "PASS" : "CHECK",
      designPressureMPa: designPressureInputMPa,
      ratingMPa: designPressureMPa,
      basis: pressureRatingBasis,
      marginPct,
      message: pass
        ? `Design pressure ${designPressureInputMPa} MPa is within the ${pressureRatingBasis} rating of ${designPressureMPa} MPa (margin ${marginPct}%).`
        : `Design pressure ${designPressureInputMPa} MPa exceeds the ${pressureRatingBasis} rating of ${designPressureMPa} MPa (over by ${Math.abs(marginPct)}%). Select a higher class or material, or lower the design pressure or temperature.`,
    };
  }
  const gasket = isAwwa ? GASKET_FACTORS.FF : GASKET_FACTORS[facing];
  const density = material.densityKgM3;
  const boltAllowableMPa = material.boltAllowableMPa;

  let applicableStandard;
  let boreIdMm;
  let studDiaIn;
  let studQty;
  let flangeOdMm;
  let bcdMm;
  let flangeThkMm;
  let coverThkMm;
  let studLengthMm;
  let holeDiaMm;
  let lookupRow = null;

  if (designType === "Standard") {
    applicableStandard = selectStandardName(designType, size, series, designClass);
    if (!applicableStandard) {
      throw new FlangeCalcError(
        "No standard table for this NPS/class. Supported: ASME B16.5 discrete sizes 0.5–24 in (Classes 150–2500); ASME B16.47 even sizes 26–60 in (Series A/B by class); AWWA C207 sizes 4–60 in, Classes B, D, E and F (Class F through NPS 48).",
      );
    }
    if (applicableStandard === "AWWA C207" && designClass === "F" && size > 48) {
      throw new FlangeCalcError("AWWA C207 Class F is tabulated only for NPS 4–48 in. Select Class B, D or E for NPS 50–60 in.");
    }
    if (
      !applicableStandard.startsWith("ASME B16.47") &&
      applicableStandard !== "AWWA C207" &&
      designType === "Standard" &&
      series === null
    ) {
      throw new FlangeCalcError("Select Series A or Series B.");
    }
    lookupRow = findLookup(applicableStandard, size, designClass, series);
    if (!lookupRow) {
      const classes = availableClassesForStandard(applicableStandard, series);
      const sizes = availableSizesForStandard(applicableStandard, series);
      const seriesPart = applicableStandard.startsWith("ASME B16.47") ? `${series || ""} ` : "";
      throw new FlangeCalcError(
        `No ${applicableStandard} ${seriesPart}entry for NPS ${size}, Class ${designClass}. Available classes: ${classes.join(", ") || "none"}. ${
          sizes.length ? `Available sizes: ${sizes.join(", ")}.` : ""
        }`.replace(/\s+/g, " "),
      );
    }

    applicableStandard = lookupRow.standard;
    boreIdMm = roundTo(size * MM_PER_IN, 1);
    studDiaIn = lookupRow.studDiaIn;
    studQty = lookupRow.qty;
    flangeOdMm = lookupRow.odMm;
    bcdMm = lookupRow.bcdMm;
    flangeThkMm = lookupRow.thkMm;
    coverThkMm =
      jointConfig === "pair"
        ? 0
        : jointConfig === "tubesheet"
          ? roundTo(flangeThkMm + 5, 0)
          : standardCoverThicknessMm(boreIdMm, designPressureMPa);
    if (lookupRow.studLengthDerived) {
      // AWWA C207 does not tabulate a stud length. Use the same stack rule as
      // a non-standard flange: one flange for a blind cover, two otherwise.
      const nutHeightMm = studDiaIn * MM_PER_IN;
      const stackFlangesMm = jointConfig === "blind" ? 1 : 2;
      studLengthMm = Math.round(
        stackFlangesMm * flangeThkMm + coverThkMm + 2 * nutHeightMm + NONSTD.studLengthAllowanceMm,
      );
    } else {
      studLengthMm = lookupRow.rfStudLenMm + (facing === "RTJ" ? 15 : 0);
    }
    // Verified rows store the bolt-hole diameter (B16.47 and AWWA C207).
    // ASME B16.5 rows use the ASME clearance rule.
    holeDiaMm = lookupRow.holeDiaMm ?? boltHoleDiameterMm(studDiaIn);
  } else {
    applicableStandard = "ASME Sec VIII / TEMA";
    boreIdMm = roundTo(size, 1);
    studDiaIn = selectNonStdStudDiaIn(boreIdMm, designPressureMPa);
    holeDiaMm = boltHoleDiameterMm(studDiaIn);
    const holeDia = holeDiaMm;
    studQty = nonStdStudQty(boreIdMm, designPressureMPa, studDiaIn);
    bcdMm = Math.round(boreIdMm + 2.5 * holeDia + 9);
    flangeOdMm = Math.round(bcdMm + 2 * (1.063 * holeDia + 3.6));
    flangeThkMm = Math.round(
      boreIdMm * Math.sqrt((0.3 * designPressureMPa) / NONSTD.flangeThicknessAllowStressMPa) +
        NONSTD.flangeThicknessAllowanceMm,
    );
    if (jointConfig === "pair") {
      coverThkMm = 0;
    } else if (jointConfig === "tubesheet") {
      coverThkMm = flangeThkMm + 5;
    } else {
      coverThkMm = nonStdCoverThicknessMm(boreIdMm, designPressureMPa);
    }
    const nutHeightMm = studDiaIn * MM_PER_IN;
    // A blind joint has one flange + one cover. Flange pairs and tubesheet
    // joints have two flanges in the stack.
    const stackFlangesMm = jointConfig === "blind" ? 1 : 2;
    studLengthMm = Math.round(
      stackFlangesMm * flangeThkMm +
        coverThkMm +
        2 * nutHeightMm +
        NONSTD.studLengthAllowanceMm,
    );
  }

  // The workbook rounds each weight component before adding it. Keep that
  // sequence so the web report reconciles to the printed sheet values.
  const flangeUnitWeightKg = roundTo(flangeWeightKg(flangeOdMm, boreIdMm, flangeThkMm, density), 2);
  const flangeCount = jointConfig === "blind" ? 1 : 2;
  const flangesWeightKg = roundTo(flangeUnitWeightKg * flangeCount, 2);
  const coverOrTubesheetWeightKg =
    jointConfig === "pair" ? 0 : roundTo(discWeightKg(flangeOdMm, coverThkMm, density), 2);
  const flangeAndCoverWeightKg = roundTo(flangesWeightKg + coverOrTubesheetWeightKg, 1);

  const boltingDensityKgM3 = density;
  const fastenerWeightKg = roundTo(
    fastenerWeightPerJointKg(studQty, studDiaIn, studLengthMm, boltingDensityKgM3),
    2,
  );
  // Do not round the per-joint sum to 1 decimal before multiplying by qty:
  // the workbook keeps its 2-decimal fastener + 1-decimal flange/cover value.
  const jointAssemblyWeightKg = roundTo(fastenerWeightKg + flangeAndCoverWeightKg, 2);
  const totalStuds = studQty * jointQty;
  const totalNuts = totalStuds * 2;
  const totalWeightKg = roundTo(jointAssemblyWeightKg * jointQty, 1);

  const flags = [];
  if (pressureCheck && pressureCheck.status === "CHECK") {
    flags.push({
      code: "design-pressure",
      severity: "high",
      message: pressureCheck.message,
    });
  }
  if (!isAwwa && designTempC !== DEFAULT_DESIGN_TEMP_C) {
    const changePct = roundTo(((designPressureMPa - ratingAt38MPa) / ratingAt38MPa) * 100, 1);
    flags.push({
      code: "design-temperature",
      severity: "info",
      message: `Design temperature ${designTempC} °C. ASME B16.5 Group ${pressureGroup} Class ${designClass} rating is ${designPressureMPa} MPa; at the 38 °C basis it is ${ratingAt38MPa} MPa (${changePct > 0 ? "+" : ""}${changePct}%). Standard flange dimensions stay fixed; non-standard thickness and weight follow this pressure.`,
    });
  }
  if (designType === "Standard") {
    flags.push({
      code: "bore-label",
      severity: "info",
      message: "For standard sizes, 'bore' is NPS × 25.4 mm (pipe outside diameter), not a schedule-dependent inside diameter.",
    });
  } else {
    flags.push({
      code: "nonstd-caveat",
      severity: "medium",
      message: "Custom non-standard geometry is a preliminary estimate. Confirm with an ASME VIII Appendix 2 / TEMA flange design and the applicable gasket data.",
    });
  }
  const boltPitchCheck = boltPitchWrenchCheck({
    bcdMm,
    flangeOdMm,
    holeDiaMm,
    studDiaIn,
    studQty,
    isStandard: designType === "Standard",
  });
  const torque = assemblyTorqueForStud(studDiaIn, boltAllowableMPa);
  const recommendations = [];
  if (!boltPitchCheck.ok) {
    recommendations.push(boltPitchCheck.recommendation);
    flags.push({
      code: "wrench-clearance",
      severity: "medium",
      message: boltPitchCheck.message,
    });
  }
  if (isAwwa && facing !== "FF") {
    const rec = "Select FF facing for AWWA C207 flanges, or confirm an approved special facing and gasket.";
    recommendations.push(rec);
    flags.push({
      code: "awwa-facing",
      severity: "medium",
      message: `AWWA C207 steel-ring flanges have flat faces (FF). The calculation uses FF gasket factors. ${rec}`,
    });
  }

  return {
    designType,
    designClass,
    applicableStandard,
    isAwwa,
    designPressureMPa,
    designPressureInputMPa,
    pressureCheck,
    ratingAt38MPa,
    pressureRatingBasis,
    pressureGroup,
    designTempC,
    material,
    densityKgM3: density,
    boltAllowableMPa,
    gasket,
    boreIdMm,
    studDiaIn,
    holeDiaMm,
    studQty,
    flangeOdMm,
    bcdMm,
    flangeThkMm,
    coverThkMm,
    studLengthMm,
    jointQty,
    flangeCount,
    flangeUnitWeightKg,
    flangesWeightKg,
    coverOrTubesheetWeightKg,
    fastenerWeightKg,
    flangeAndCoverWeightKg,
    jointAssemblyWeightKg,
    totalStuds,
    totalNuts,
    totalWeightKg,
    boltPitchCheck,
    nutFactorK: torque.nutFactorK,
    tensileStressAreaMm2: torque.tensileStressAreaMm2,
    targetPreloadKN: torque.targetPreloadKN,
    assemblyTorqueNm: torque.assemblyTorqueNm,
    recommendation: recommendations.join(" "),
    lookupRow,
    flags,
  };
}

export function calculateBom(rows) {
  const lines = rows.map((row, index) => {
    try {
      const result = calculateItem({ ...row, jointQty: row.jointQty });
      return { ...row, index, ok: true, result };
    } catch (error) {
      return {
        ...row,
        index,
        ok: false,
        error: error instanceof Error ? error.message : "Calculation failed.",
      };
    }
  });

  const valid = lines.filter((line) => line.ok);
  const totals = valid.reduce(
    (acc, line) => {
      acc.jointQty += Number(line.jointQty) || 0;
      acc.totalStuds += line.result.totalStuds;
      acc.totalNuts += line.result.totalNuts;
      acc.totalWeightKg += line.result.totalWeightKg;
      acc.fastenerWeightKg += line.result.fastenerWeightKg * (Number(line.jointQty) || 0);
      acc.flangeAndCoverWeightKg += line.result.flangeAndCoverWeightKg * (Number(line.jointQty) || 0);
      return acc;
    },
    { jointQty: 0, totalStuds: 0, totalNuts: 0, totalWeightKg: 0, fastenerWeightKg: 0, flangeAndCoverWeightKg: 0 },
  );

  return { lines, totals, invalidCount: lines.length - valid.length };
}
