// Workbook: "Selection Summary & BOM", section 3 (12 populated lines, R.01).
// These are inputs only. Outputs are recalculated by src/calc.js.
export const SAMPLE_BOM = [
  { id: "r01", tag: "N1 - Shell Inlet", jointQty: 2, designType: "Standard", size: 12, class: 300, facing: "RF", series: "Series A", material: "CS", designTempC: 38, jointConfig: "pair" },
  { id: "r02", tag: "N2 - Shell Outlet", jointQty: 2, designType: "Standard", size: 12, class: 300, facing: "RF", series: "Series A", material: "CS", designTempC: 38, jointConfig: "pair" },
  { id: "r03", tag: "N3 - Channel Inlet", jointQty: 1, designType: "Standard", size: 16, class: 600, facing: "RTJ", series: "Series A", material: "CS", designTempC: 38, jointConfig: "pair" },
  { id: "r04", tag: "N4 - Manway", jointQty: 1, designType: "Standard", size: 24, class: 150, facing: "RF", series: "Series A", material: "CS", designTempC: 38, jointConfig: "blind" },
  { id: "r05", tag: "N5 - Large Header", jointQty: 1, designType: "Standard", size: 36, class: 300, facing: "RF", series: "Series A", material: "CS", designTempC: 38, jointConfig: "pair" },
  { id: "r06", tag: "N6 - Pipe Tie-in", jointQty: 2, designType: "Standard", size: 30, class: 150, facing: "RF", series: "Series B", material: "SS", designTempC: 38, jointConfig: "pair" },
  { id: "r07", tag: "N7 - HP Vent", jointQty: 4, designType: "Standard", size: 2, class: 1500, facing: "RTJ", series: "Series A", material: "CS", designTempC: 38, jointConfig: "blind" },
  { id: "r08", tag: "N8 - HP Drain", jointQty: 2, designType: "Standard", size: 1.5, class: 2500, facing: "RTJ", series: "Series A", material: "SS", designTempC: 38, jointConfig: "blind" },
  { id: "r09", tag: "HX-101 Body Girth", jointQty: 1, designType: "Non-Standard", size: 1450, class: 300, facing: "RF", series: "Series A", material: "CS", designTempC: 38, jointConfig: "tubesheet" },
  { id: "r10", tag: "HX-101 Channel Cover", jointQty: 1, designType: "Non-Standard", size: 1450, class: 300, facing: "RF", series: "Series A", material: "CS", designTempC: 38, jointConfig: "blind" },
  { id: "r11", tag: "V-201 Top Body Flange", jointQty: 1, designType: "Non-Standard", size: 2800, class: 150, facing: "RF", series: "Series A", material: "SS", designTempC: 38, jointConfig: "blind" },
  { id: "r12", tag: "V-202 HP Reactor Girth", jointQty: 1, designType: "Standard", size: 58, class: 600, facing: "RTJ", series: "Series A", material: "CS", designTempC: 38, jointConfig: "pair" },
];

export const DEFAULT_SINGLE_ITEM = {
  designType: "Standard",
  size: 24,
  class: 300,
  facing: "FF",
  series: "Series A",
  material: "CS",
  designTempC: 38,
  designPressureMPa: "",
  jointConfig: "blind",
};

// Values printed in the workbook for the single-item quick selection.
export const WORKBOOK_SINGLE_EXPECTED = {
  applicableStandard: "ASME B16.5",
  designPressureMPa: 5.1,
  densityKgM3: 7850,
  boltAllowableMPa: 172.4,
  boreIdMm: 609.6,
  studDiaIn: 1.5,
  holeDiaMm: 42.9,
  studQty: 24,
  flangeOdMm: 914,
  bcdMm: 812.8,
  flangeThkMm: 69.9,
  coverThkMm: 69,
  studLengthMm: 229,
  fastenerWeightKg: 81.49,
  flangesWeightKg: 199.9,
  coverOrTubesheetWeightKg: 355.4,
  jointAssemblyWeightKg: 636.8,
};

// Values printed in workbook R.01 (rounded to 1 decimal in the sheet).
// Lines 5, 6 and 12 used the old, unverified B16.47 rows. They are kept here
// for comparison; VERIFIED_B16_47_BOM_EXPECTED holds the corrected results.
export const WORKBOOK_BOM_EXPECTED = [
  { studDiaIn: 1.125, holeDiaMm: 33.4, studQty: 16, totalStuds: 32, totalNuts: 64, flangeOdMm: 521, bcdMm: 450.9, flangeThkMm: 50.8, coverThkMm: 0, studLengthMm: 171, fastenerWeightKg: 22.86, flangeAndCoverWeightKg: 111.8, totalWeightKg: 269.3 },
  { studDiaIn: 1.125, holeDiaMm: 33.4, studQty: 16, totalStuds: 32, totalNuts: 64, flangeOdMm: 521, bcdMm: 450.9, flangeThkMm: 50.8, coverThkMm: 0, studLengthMm: 171, fastenerWeightKg: 22.86, flangeAndCoverWeightKg: 111.8, totalWeightKg: 269.3 },
  { studDiaIn: 1.5, holeDiaMm: 42.9, studQty: 20, totalStuds: 20, totalNuts: 40, flangeOdMm: 686, bcdMm: 603.3, flangeThkMm: 76.2, coverThkMm: 0, studLengthMm: 269, fastenerWeightKg: 75.07, flangeAndCoverWeightKg: 287, totalWeightKg: 362.1 },
  { studDiaIn: 1.25, holeDiaMm: 36.6, studQty: 20, totalStuds: 20, totalNuts: 40, flangeOdMm: 813, bcdMm: 749.3, flangeThkMm: 47.7, coverThkMm: 46, studLengthMm: 171, fastenerWeightKg: 36.83, flangeAndCoverWeightKg: 272.6, totalWeightKg: 309.4 },
  { studDiaIn: 1.625, holeDiaMm: 46.1, studQty: 32, totalStuds: 32, totalNuts: 64, flangeOdMm: 1148, bcdMm: 1060, flangeThkMm: 121, coverThkMm: 0, studLengthMm: 343, fastenerWeightKg: 170.04, flangeAndCoverWeightKg: 718.8, totalWeightKg: 888.8 },
  { studDiaIn: 0.75, holeDiaMm: 22.3, studQty: 40, totalStuds: 80, totalNuts: 160, flangeOdMm: 920, bcdMm: 857, flangeThkMm: 78, coverThkMm: 0, studLengthMm: 210, fastenerWeightKg: 25.52, flangeAndCoverWeightKg: 258.2, totalWeightKg: 567.4 },
  { studDiaIn: 0.875, holeDiaMm: 25.4, studQty: 8, totalStuds: 32, totalNuts: 64, flangeOdMm: 216, bcdMm: 165.1, flangeThkMm: 38.1, coverThkMm: 25, studLengthMm: 161, fastenerWeightKg: 6.06, flangeAndCoverWeightKg: 17.5, totalWeightKg: 94.2 },
  { studDiaIn: 1.125, holeDiaMm: 33.4, studQty: 4, totalStuds: 8, totalNuts: 16, flangeOdMm: 203, bcdMm: 146.1, flangeThkMm: 44.5, coverThkMm: 25, studLengthMm: 186, fastenerWeightKg: 6.02, flangeAndCoverWeightKg: 17.4, totalWeightKg: 46.8 },
  { studDiaIn: 1.25, holeDiaMm: 36.6, studQty: 92, totalStuds: 92, totalNuts: 184, flangeOdMm: 1636, bcdMm: 1551, flangeThkMm: 168, coverThkMm: 173, studLengthMm: 591, fastenerWeightKg: 409.58, flangeAndCoverWeightKg: 4043.9, totalWeightKg: 4453.5 },
  { studDiaIn: 1.25, holeDiaMm: 36.6, studQty: 92, totalStuds: 92, totalNuts: 184, flangeOdMm: 1636, bcdMm: 1551, flangeThkMm: 168, coverThkMm: 149, studLengthMm: 567, fastenerWeightKg: 395.86, flangeAndCoverWeightKg: 3053.3, totalWeightKg: 3449.2 },
  { studDiaIn: 1.75, holeDiaMm: 49.3, studQty: 76, totalStuds: 76, totalNuts: 152, flangeOdMm: 3044, bcdMm: 2932, flangeThkMm: 198, coverThkMm: 177, studLengthMm: 680, fastenerWeightKg: 791.97, flangeAndCoverWeightKg: 11973.2, totalWeightKg: 12765.2 },
  { studDiaIn: 2, holeDiaMm: 55.6, studQty: 48, totalStuds: 48, totalNuts: 96, flangeOdMm: 1761, bcdMm: 1655, flangeThkMm: 165, coverThkMm: 0, studLengthMm: 465, fastenerWeightKg: 508.26, flangeAndCoverWeightKg: 1893.8, totalWeightKg: 2402.1 },
];

export const WORKBOOK_BOM_TOTALS = {
  jointQty: 19,
  totalStuds: 564,
  totalNuts: 1128,
  totalWeightKg: 25877.3,
};

// Regression expectations for the three sample lines that use ASME B16.47
// rows replaced from ASME B16.47-2025 (N5, N6 and V-202).
export const VERIFIED_B16_47_BOM_EXPECTED = {
  4: { studDiaIn: 2, holeDiaMm: 54.0, studQty: 32, totalStuds: 32, totalNuts: 64, flangeOdMm: 1270, bcdMm: 1168.4, flangeThkMm: 103.4, coverThkMm: 0, studLengthMm: 340, fastenerWeightKg: 275.2, flangeAndCoverWeightKg: 990.4, totalWeightKg: 1265.6 },
  5: { designPressureMPa: 1.9, studDiaIn: 0.75, holeDiaMm: 22.2, studQty: 44, totalStuds: 88, totalNuts: 176, flangeOdMm: 887, bcdMm: 846.1, flangeThkMm: 42.9, coverThkMm: 0, studLengthMm: 145, fastenerWeightKg: 21.9, flangeAndCoverWeightKg: 110.1, totalWeightKg: 264.0 },
  11: { studDiaIn: 3.25, holeDiaMm: 85.7, studQty: 32, totalStuds: 32, totalNuts: 64, flangeOdMm: 1905, bcdMm: 1746.2, flangeThkMm: 222.2, coverThkMm: 0, studLengthMm: 670, fastenerWeightKg: 1338.84, flangeAndCoverWeightKg: 3996.7, totalWeightKg: 5335.5 },
};

// Regression expectations for the three non-standard lines: one-flange blind
// stack where applicable, SS316 Group 2.2 / 7930 kg/m³ for V-201, and ASME
// B16.5 hole clearance by default for the reconstructed geometry.
export const VERIFIED_NONSTD_EXPECTED = {
  8: { studDiaIn: 1.25, holeDiaMm: 35.0, studQty: 92, flangeOdMm: 1629, bcdMm: 1547, flangeThkMm: 168, coverThkMm: 173, studLengthMm: 591, fastenerWeightKg: 409.58, flangeAndCoverWeightKg: 3972.1, totalWeightKg: 4381.7 },
  9: { studDiaIn: 1.25, holeDiaMm: 35.0, studQty: 92, flangeOdMm: 1629, bcdMm: 1547, flangeThkMm: 168, coverThkMm: 149, studLengthMm: 399, fastenerWeightKg: 299.8, flangeAndCoverWeightKg: 3008.6, totalWeightKg: 3308.4 },
  10: { designPressureMPa: 1.9, studDiaIn: 1.75, holeDiaMm: 47.7, studQty: 76, flangeOdMm: 3037, bcdMm: 2928, flangeThkMm: 195, coverThkMm: 175, studLengthMm: 477, fastenerWeightKg: 610.19, flangeAndCoverWeightKg: 11733.0, totalWeightKg: 12343.2 },
};

// SS316 B16.5 line N8 uses Group 2.2 pressure, 7930 kg/m³ fasteners and the
// ASME B16.5 hole diameter.
export const VERIFIED_SS_B16_5_EXPECTED = {
  7: { designPressureMPa: 41.37, holeDiaMm: 31.8, fastenerWeightKg: 6.08, flangeAndCoverWeightKg: 17.4, totalWeightKg: 47.0 },
};

// Sample BOM totals with verified ASME B16.47 rows, the one-flange
// non-standard blind-cover stack, SS316 Group 2.2 + 7930 kg/m³ fasteners, and
// ASME B16.5 hole clearance by default.
export const VERIFIED_BOM_TOTALS = {
  jointQty: 19,
  totalStuds: 556,
  totalNuts: 1112,
  totalWeightKg: 28249.7,
};
