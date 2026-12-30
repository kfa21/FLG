import { describe, expect, test } from "bun:test";
import {
  ASME_MATERIAL_GROUPS,
  FlangeCalcError,
  PRESSURE_RATINGS_BY_TEMP_MPA,
  PRESSURE_RATINGS_MPA,
  asmePressureRatingMPa,
  assemblyTorqueForStud,
  awwaClassPressureMPa,
  boltHoleDiameterMm,
  calculateBom,
  calculateItem,
  findLookup,
  roundTo,
  selectStandardName,
} from "../src/calc.js";
import { STANDARD_DB } from "../src/data.js";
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
} from "../src/samples.js";
import { B1647_REFERENCE } from "./b1647-reference.js";
import { AWWA_REFERENCE } from "./awwa-reference.js";

const singleInput = { ...DEFAULT_SINGLE_ITEM, jointQty: 1 };

describe("workbook parity: single-item example", () => {
  const result = calculateItem(singleInput);

  test("text and dimension outputs match the workbook", () => {
    expect(result.applicableStandard).toBe(WORKBOOK_SINGLE_EXPECTED.applicableStandard);
    for (const key of [
      "designPressureMPa",
      "densityKgM3",
      "boltAllowableMPa",
      "boreIdMm",
      "studDiaIn",
      "studQty",
      "flangeOdMm",
      "bcdMm",
      "flangeThkMm",
      "coverThkMm",
      "studLengthMm",
    ]) {
      expect(roundTo(result[key], 2)).toBe(WORKBOOK_SINGLE_EXPECTED[key]);
    }
    expect(result.holeDiaMm).toBe(41.3);
    expect(result.flags.some((flag) => flag.code === "hole-clearance")).toBe(false);
  });

  test("weight outputs match at the sheet's displayed precision", () => {
    expect(result.fastenerWeightKg).toBe(WORKBOOK_SINGLE_EXPECTED.fastenerWeightKg);
    expect(roundTo(result.flangesWeightKg, 1)).toBe(WORKBOOK_SINGLE_EXPECTED.flangesWeightKg);
    expect(roundTo(result.coverOrTubesheetWeightKg, 1)).toBe(WORKBOOK_SINGLE_EXPECTED.coverOrTubesheetWeightKg);
    expect(roundTo(result.flangeAndCoverWeightKg, 1)).toBe(555.3);
    expect(roundTo(result.jointAssemblyWeightKg, 1)).toBe(WORKBOOK_SINGLE_EXPECTED.jointAssemblyWeightKg);
  });
});

describe("workbook parity: 12-line BOM", () => {
  const calc = calculateBom(SAMPLE_BOM);
  const UNCHANGED_BY_CORRECTIONS = [6];
  const CORRECTED_BY_B16_5_HOLE = [0, 1, 2, 3];
  const CORRECTED_BY_B16_47 = [4, 5, 11];
  const CORRECTED_NONSTD = [8, 9, 10];
  const CORRECTED_BY_SS316 = [7];

  test("all 12 lines calculate", () => {
    expect(calc.lines).toHaveLength(12);
    expect(calc.invalidCount).toBe(0);
  });

  test("the one unaffected line matches the workbook columns", () => {
    for (const index of UNCHANGED_BY_CORRECTIONS) {
      const line = calc.lines[index];
      const expected = WORKBOOK_BOM_EXPECTED[index];
      expect(line.ok).toBe(true);
      for (const [key, value] of Object.entries(expected)) {
        const actual = line.result[key];
        const tolerance = key === "fastenerWeightKg" ? 0.001 : 0.051;
        expect(Math.abs(actual - value)).toBeLessThanOrEqual(tolerance);
      }
    }
  });

  test("B16.5 hole clearance is corrected by default; N1-N4 weights still match the workbook", () => {
    const holes = { 0: 31.8, 1: 31.8, 2: 41.3, 3: 35.0, 7: 31.8 };
    for (const [index, hole] of Object.entries(holes)) {
      const result = calc.lines[Number(index)].result;
      expect(result.holeDiaMm).toBe(hole);
      expect(result.flags.some((flag) => flag.code === "hole-clearance")).toBe(false);
    }
    for (const index of CORRECTED_BY_B16_5_HOLE) {
      const line = calc.lines[index];
      for (const [key, value] of Object.entries(WORKBOOK_BOM_EXPECTED[index])) {
        if (key === "holeDiaMm") continue;
        const tolerance = key === "fastenerWeightKg" ? 0.001 : 0.051;
        expect(Math.abs(line.result[key] - value)).toBeLessThanOrEqual(tolerance);
      }
    }
    expect(boltHoleDiameterMm(2.25)).toBe(60.4);
    expect(boltHoleDiameterMm(2.5)).toBe(69.9);
  });

  test("the three B16.47 lines now differ from workbook R.01", () => {
    for (const index of CORRECTED_BY_B16_47) {
      const line = calc.lines[index];
      const workbook = WORKBOOK_BOM_EXPECTED[index];
      expect(line.ok).toBe(true);
      expect(line.result.totalWeightKg).not.toBe(workbook.totalWeightKg);
      expect(line.result.totalWeightKg).not.toBeCloseTo(workbook.totalWeightKg, 1);
    }
  });

  test("the corrected non-standard lines differ from workbook R.01", () => {
    for (const index of CORRECTED_NONSTD) {
      const line = calc.lines[index];
      const workbook = WORKBOOK_BOM_EXPECTED[index];
      expect(line.ok).toBe(true);
      expect(line.result.totalWeightKg).not.toBe(workbook.totalWeightKg);
      for (const [key, value] of Object.entries(VERIFIED_NONSTD_EXPECTED[index])) {
        const tolerance = key === "fastenerWeightKg" ? 0.001 : 0.051;
        expect(Math.abs(line.result[key] - value)).toBeLessThanOrEqual(tolerance);
      }
    }
  });

  test("the SS316 B16.5 line now differs from workbook R.01", () => {
    for (const index of CORRECTED_BY_SS316) {
      const line = calc.lines[index];
      const workbook = WORKBOOK_BOM_EXPECTED[index];
      expect(line.ok).toBe(true);
      expect(line.result.designPressureMPa).toBe(41.37);
      expect(line.result.pressureGroup).toBe("2.2");
      expect(line.result.totalWeightKg).not.toBe(workbook.totalWeightKg);
      for (const [key, value] of Object.entries(VERIFIED_SS_B16_5_EXPECTED[index])) {
        const tolerance = key === "fastenerWeightKg" ? 0.001 : 0.051;
        expect(Math.abs(line.result[key] - value)).toBeLessThanOrEqual(tolerance);
      }
    }
  });

  test("the corrected B16.47 sample lines match verified-data expectations", () => {
    for (const [index, expected] of Object.entries(VERIFIED_B16_47_BOM_EXPECTED)) {
      const line = calc.lines[Number(index)];
      expect(line.ok).toBe(true);
      for (const [key, value] of Object.entries(expected)) {
        const tolerance = key === "fastenerWeightKg" ? 0.001 : 0.051;
        expect(Math.abs(line.result[key] - value)).toBeLessThanOrEqual(tolerance);
      }
    }
  });

  test("grand totals use verified data, the blind stack, SS316 and hole corrections", () => {
    expect(calc.totals.jointQty).toBe(VERIFIED_BOM_TOTALS.jointQty);
    expect(calc.totals.totalStuds).toBe(VERIFIED_BOM_TOTALS.totalStuds);
    expect(calc.totals.totalNuts).toBe(VERIFIED_BOM_TOTALS.totalNuts);
    expect(calc.totals.totalWeightKg).toBe(VERIFIED_BOM_TOTALS.totalWeightKg);
    const lineSum = roundTo(calc.lines.reduce((sum, line) => sum + line.result.totalWeightKg, 0), 1);
    expect(lineSum).toBe(VERIFIED_BOM_TOTALS.totalWeightKg);
    expect(roundTo(calc.totals.totalWeightKg - WORKBOOK_BOM_TOTALS.totalWeightKg, 1)).toBe(2372.4);
  });
});

describe("standard lookup database", () => {
  test("contains 349 rows: 109 B16.5, 132 verified B16.47 and 108 verified AWWA", () => {
    expect(STANDARD_DB).toHaveLength(349);
    expect(STANDARD_DB.filter((row) => row.standard === "ASME B16.5")).toHaveLength(109);
    expect(STANDARD_DB.filter((row) => row.standard.startsWith("ASME B16.47"))).toHaveLength(132);
    expect(STANDARD_DB.filter((row) => row.standard === "AWWA C207")).toHaveLength(108);
  });

  test("has valid quantities and radial geometry", () => {
    for (const row of STANDARD_DB) {
      expect(row.qty % 4).toBe(0);
      expect(row.bcdMm).toBeLessThan(row.odMm);
      // A 1-1/4 in clearance hole must fit between the bolt circle and flange edge.
      const largestHole = ((row.studDiaIn + 0.25) * 25.4);
      expect(largestHole).toBeLessThan(row.odMm - row.bcdMm);
    }
  });

  test("standard selection maps to the expected families", () => {
    expect(selectStandardName("Standard", 24, "Series A")).toBe("ASME B16.5");
    expect(selectStandardName("Standard", 36, "Series A")).toBe("ASME B16.47 Series A");
    expect(selectStandardName("Standard", 30, "Series B")).toBe("ASME B16.47 Series B");
    expect(selectStandardName("Standard", 24, "Series A", "B")).toBe("AWWA C207");
    expect(selectStandardName("Standard", 60, "Series A", "E")).toBe("AWWA C207");
    expect(selectStandardName("Standard", 50, "Series A", "F")).toBe("AWWA C207");
    expect(selectStandardName("Standard", 72, "Series A")).toBeNull();
    expect(selectStandardName("Standard", 25, "Series A")).toBeNull();
    expect(selectStandardName("Non-Standard", 1450, "Series A")).toBe("ASME Sec VIII / TEMA");
  });

  test("NPS 36 Class 300 Series A uses the verified ASME B16.47-2025 row", () => {
    const row = findLookup("ASME B16.47 Series A", 36, 300, "Series A");
    expect(row).toMatchObject({
      odMm: 1270,
      bcdMm: 1168.4,
      thkMm: 103.4,
      studDiaIn: 2,
      holeDiaMm: 54,
      qty: 32,
      rfStudLenMm: 340,
    });
  });

  test("Series B Class 900 is now available from NPS 26 through 48", () => {
    expect(findLookup("ASME B16.47 Series B", 38, 900, "Series B")).toMatchObject({
      odMm: 1460,
      bcdMm: 1289,
      thkMm: 190.5,
      studDiaIn: 3.5,
      qty: 20,
      rfStudLenMm: 605,
    });
    expect(findLookup("ASME B16.47 Series B", 48, 900, "Series B")).not.toBeNull();
    expect(findLookup("ASME B16.47 Series B", 50, 900, "Series B")).toBeNull();
  });
});

describe("verified ASME B16.47 lookup rows", () => {
  const b1647Rows = STANDARD_DB.filter((row) => row.standard.startsWith("ASME B16.47"));

  test("the database has exactly the 132 reference rows", () => {
    expect(b1647Rows).toHaveLength(132);
    expect(B1647_REFERENCE).toHaveLength(132);
  });

  test("every row matches the ASME B16.47-2025 dimensions and bolting", () => {
    for (const [series, designClass, nps, stud, hole, qty, od, bcd, thk, rfLength] of B1647_REFERENCE) {
      const row = findLookup(`ASME B16.47 Series ${series}`, nps, designClass, `Series ${series}`);
      expect(row).not.toBeNull();
      expect(row).toMatchObject({
        standard: `ASME B16.47 Series ${series}`,
        series: `Series ${series}`,
        nps,
        class: designClass,
        studDiaIn: stud,
        holeDiaMm: roundTo(hole * 25.4, 1),
        qty,
        odMm: od,
        bcdMm: bcd,
        thkMm: thk,
        rfStudLenMm: rfLength,
      });
    }
  });

  test("series and class coverage matches the published tables", () => {
    const count = (series, cls) => b1647Rows.filter((row) => row.series === series && row.class === cls).length;
    expect(count("Series A", 150)).toBe(18);
    expect(count("Series A", 300)).toBe(18);
    expect(count("Series A", 600)).toBe(18);
    expect(count("Series A", 900)).toBe(12);
    expect(count("Series B", 150)).toBe(18);
    expect(count("Series B", 300)).toBe(18);
    expect(count("Series B", 600)).toBe(18);
    expect(count("Series B", 900)).toBe(12);
  });

  test("Series B Classes 600 and 900 from NPS 38 use Series A dimensions (Note h)", () => {
    for (const [designClass, maxNps] of [[600, 60], [900, 48]]) {
      for (let nps = 38; nps <= maxNps; nps += 2) {
        const a = findLookup("ASME B16.47 Series A", nps, designClass, "Series A");
        const b = findLookup("ASME B16.47 Series B", nps, designClass, "Series B");
        expect(a).not.toBeNull();
        expect(b).not.toBeNull();
        for (const key of ["studDiaIn", "holeDiaMm", "qty", "odMm", "bcdMm", "thkMm", "rfStudLenMm"]) {
          expect(b[key]).toBe(a[key]);
        }
      }
    }
  });

  test("corrected N5, N6 and V-202 rows use verified geometry and bolting", () => {
    const anchors = {
      4: { studDiaIn: 2, holeDiaMm: 54.0, qty: 32, odMm: 1270, bcdMm: 1168.4, thkMm: 103.4, rfStudLenMm: 340 },
      5: { studDiaIn: 0.75, holeDiaMm: 22.2, qty: 44, odMm: 887, bcdMm: 846.1, thkMm: 42.9, rfStudLenMm: 145 },
      11: { studDiaIn: 3.25, holeDiaMm: 85.7, qty: 32, odMm: 1905, bcdMm: 1746.2, thkMm: 222.2, rfStudLenMm: 655 },
    };
    for (const [index, expected] of Object.entries(anchors)) {
      const lookup = calculateItem(SAMPLE_BOM[Number(index)]).lookupRow;
      expect(lookup).toMatchObject(expected);
    }
  });

  test("corrected sample rows no longer carry the old high lookup flag", () => {
    const calc = calculateBom(SAMPLE_BOM);
    for (const index of [4, 5, 11]) {
      const result = calc.lines[index].result;
      expect(result.flags.some((flag) => flag.code === "b1647-lookup")).toBe(false);
    }
    expect(calc.lines[4].result.holeDiaMm).toBe(54.0);
    expect(calc.lines[5].result.holeDiaMm).toBe(22.2);
    expect(calc.lines[11].result.holeDiaMm).toBe(85.7);
  });
});

describe("audit corrections", () => {

  test("non-standard blind cover uses one flange thickness by default", () => {
    const hx = calculateItem(SAMPLE_BOM[9]);
    expect(hx.studLengthMm).toBe(399);
    expect(hx.totalWeightKg).toBe(3308.4);
    expect(hx.flags.some((flag) => flag.code === "blind-stud-length")).toBe(false);

    const v = calculateItem(SAMPLE_BOM[10]);
    expect(v.studLengthMm).toBe(477);
    expect(v.totalWeightKg).toBe(12343.2);
    expect(v.designPressureMPa).toBe(1.9);
    expect(v.flags.some((flag) => flag.code === "blind-stud-length")).toBe(false);

    // Tubesheet and flange-pair joints still use two flanges in the stack.
    expect(calculateItem(SAMPLE_BOM[8]).studLengthMm).toBe(591);
  });

  test("SS316 uses Group 2.2 pressure ratings by default", () => {
    const ss = calculateItem({ ...DEFAULT_SINGLE_ITEM, material: "SS" });
    const cs = calculateItem({ ...DEFAULT_SINGLE_ITEM, material: "CS" });
    expect(ss.pressureGroup).toBe("2.2");
    expect(ss.designPressureMPa).toBe(4.96);
    expect(cs.pressureGroup).toBe("1.1");
    expect(cs.designPressureMPa).toBe(5.1);
    expect(ss.flags.some((flag) => flag.code === "ss-pressure-group")).toBe(false);
  });

  test("SS316 studs and nuts use 7930 kg/m3 by default", () => {
    const ss = calculateItem(SAMPLE_BOM[5]);
    expect(ss.material.densityKgM3).toBe(7930);
    expect(ss.fastenerWeightKg).toBe(21.9);
    expect(ss.flags.some((flag) => flag.code === "ss-fastener-density")).toBe(false);
    // Passing old audit flags must not change the corrected default.
    const same = calculateItem(SAMPLE_BOM[5], { correctFastenerDensity: false, useMaterialPressureGroup: false });
    expect(same.fastenerWeightKg).toBe(21.9);
    expect(same.designPressureMPa).toBe(1.9);
  });

  test("ASME B16.5 bolt clearance is +1/8 in through 2-1/4 in by default", () => {
    const result = calculateItem(SAMPLE_BOM[2]);
    expect(result.holeDiaMm).toBe(41.3);
    expect(result.flags.some((flag) => flag.code === "hole-clearance")).toBe(false);
    expect(boltHoleDiameterMm(1.5)).toBe(41.3);
    expect(boltHoleDiameterMm(2.25)).toBe(60.4);
    expect(boltHoleDiameterMm(2.5)).toBe(69.9);
    // Passing the old audit option must not change the corrected default.
    const same = calculateItem(SAMPLE_BOM[2], { correctHoleClearance: false });
    expect(same.holeDiaMm).toBe(41.3);
  });

  test("audit impact totals shown in the app are stable", () => {
    expect(roundTo(calculateBom(SAMPLE_BOM).totals.totalWeightKg, 1)).toBe(28249.7);
    expect(roundTo(calculateBom(SAMPLE_BOM, { correctHoleClearance: false }).totals.totalWeightKg, 1)).toBe(28249.7);
  });
});

describe("design temperature lookup", () => {
  test("ASME B16.5 Group 1.1 ratings follow the temperature table", () => {
    expect(asmePressureRatingMPa("1.1", 150, 38)).toBe(1.96);
    expect(asmePressureRatingMPa("1.1", 150, -29)).toBe(1.96);
    expect(asmePressureRatingMPa("1.1", 150, 50)).toBe(1.92);
    expect(asmePressureRatingMPa("1.1", 150, 100)).toBe(1.77);
    expect(asmePressureRatingMPa("1.1", 150, 200)).toBe(1.38);
    expect(asmePressureRatingMPa("1.1", 150, 300)).toBe(1.02);
    expect(asmePressureRatingMPa("1.1", 150, 400)).toBe(0.65);
    expect(asmePressureRatingMPa("1.1", 150, 500)).toBe(0.28);
    expect(asmePressureRatingMPa("1.1", 150, 538)).toBe(0.14);
    expect(asmePressureRatingMPa("1.1", 300, 38)).toBe(5.1);
    expect(asmePressureRatingMPa("1.1", 300, 100)).toBe(4.66);
    expect(asmePressureRatingMPa("1.1", 300, 200)).toBe(4.38);
    expect(asmePressureRatingMPa("1.1", 300, 300)).toBe(3.98);
    expect(asmePressureRatingMPa("1.1", 300, 425)).toBe(2.88);
    expect(asmePressureRatingMPa("1.1", 300, 500)).toBe(1.18);
    expect(asmePressureRatingMPa("1.1", 300, 538)).toBe(0.59);
    expect(asmePressureRatingMPa("1.1", 2500, 538)).toBe(4.92);
  });

  test("ASME B16.5 Group 2.2 ratings follow the temperature table", () => {
    expect(asmePressureRatingMPa("2.2", 150, 38)).toBe(1.9);
    expect(asmePressureRatingMPa("2.2", 150, 100)).toBe(1.62);
    expect(asmePressureRatingMPa("2.2", 150, 200)).toBe(1.37);
    expect(asmePressureRatingMPa("2.2", 150, 300)).toBe(1.02);
    expect(asmePressureRatingMPa("2.2", 150, 400)).toBe(0.65);
    expect(asmePressureRatingMPa("2.2", 150, 500)).toBe(0.28);
    expect(asmePressureRatingMPa("2.2", 150, 538)).toBe(0.14);
    expect(asmePressureRatingMPa("2.2", 300, 38)).toBe(4.96);
    expect(asmePressureRatingMPa("2.2", 300, 100)).toBe(4.22);
    expect(asmePressureRatingMPa("2.2", 300, 200)).toBe(3.57);
    expect(asmePressureRatingMPa("2.2", 300, 300)).toBe(3.16);
    expect(asmePressureRatingMPa("2.2", 300, 425)).toBe(2.91);
    expect(asmePressureRatingMPa("2.2", 300, 500)).toBe(2.82);
    expect(asmePressureRatingMPa("2.2", 300, 538)).toBe(2.52);
    expect(asmePressureRatingMPa("2.2", 2500, 538)).toBe(20.89);
  });

  test("temperature lookup interpolates between table steps and does not extrapolate", () => {
    expect(asmePressureRatingMPa("1.1", 300, 75)).toBe(4.84);
    expect(asmePressureRatingMPa("2.2", 300, 75)).toBe(4.52);
    expect(asmePressureRatingMPa("1.1", 300, 600)).toBeUndefined();
    expect(asmePressureRatingMPa("2.2", 300, -40)).toBeUndefined();
  });

  test("default 38 C basis preserves sample ratings and totals", () => {
    const calc = calculateBom(SAMPLE_BOM);
    expect(calc.totals.totalWeightKg).toBe(28249.7);
    for (const line of calc.lines) {
      expect(line.result.designTempC).toBe(38);
      expect(line.result.flags.some((flag) => flag.code === "design-temperature")).toBe(false);
    }
    expect(calc.lines[0].result.designPressureMPa).toBe(5.1);
    expect(calc.lines[7].result.designPressureMPa).toBe(41.37);
    expect(calc.lines[8].result.designPressureMPa).toBe(5.1);
    const { designTempC, ...oldLine } = SAMPLE_BOM[8];
    expect(designTempC).toBe(38);
    expect(calculateItem(oldLine).designPressureMPa).toBe(5.1);
  });

  test("design temperature changes the rating and pressure-driven geometry", () => {
    const hotPair = calculateItem({ ...SAMPLE_BOM[0], designTempC: 200 });
    expect(hotPair.designTempC).toBe(200);
    expect(hotPair.designPressureMPa).toBe(4.38);
    expect(hotPair.ratingAt38MPa).toBe(5.1);
    expect(hotPair.pressureRatingBasis).toBe("ASME B16.5 Group 1.1 at 200 °C");
    expect(hotPair.totalWeightKg).toBe(269.3);
    expect(hotPair.flags.some((flag) => flag.code === "design-temperature")).toBe(true);

    const hotBlind = calculateItem({ ...singleInput, designTempC: 100 });
    expect(hotBlind.designPressureMPa).toBe(4.66);
    expect(hotBlind.coverThkMm).toBe(66);
    expect(hotBlind.totalWeightKg).toBe(621.3);

    const hotCustom = calculateItem({ ...SAMPLE_BOM[8], designTempC: 200 });
    expect(hotCustom.designPressureMPa).toBe(4.38);
    expect(hotCustom.flangeThkMm).toBe(156);
    expect(hotCustom.studQty).toBe(84);
    expect(hotCustom.studLengthMm).toBe(555);
    expect(hotCustom.totalWeightKg).toBe(4049.5);

    const awwa = calculateItem({
      designType: "Standard", size: 24, class: "E", facing: "FF", series: "Series A",
      material: "CS", designTempC: 200, jointConfig: "pair", jointQty: 1,
    });
    expect(awwa.designPressureMPa).toBe(1.896);
    expect(awwa.pressureRatingBasis).toBe("AWWA C207 Class E working limit");
    expect(awwa.flags.some((flag) => flag.code === "design-temperature")).toBe(false);
  });

  test("rejects design temperatures outside the ASME B16.5 range", () => {
    expect(() => calculateItem({ ...singleInput, designTempC: 600 })).toThrow("ASME B16.5 ratings cover -29 to 538 °C");
    expect(() => calculateItem({ ...singleInput, designTempC: -40 })).toThrow("ASME B16.5 ratings cover -29 to 538 °C");
    expect(() => calculateItem({ ...singleInput, designTempC: "hot" })).toThrow("Enter a design temperature");
  });
});

describe("all ASME B16.5 material groups", () => {
  const CLASSES = [150, 300, 600, 900, 1500, 2500];
  const EXPECTED_GROUPS = [
    "1.1", "1.2", "1.3", "1.4", "1.5", "1.7", "1.9", "1.10", "1.11", "1.13", "1.14", "1.15", "1.17", "1.18",
    "2.1", "2.2", "2.3", "2.4", "2.5", "2.6", "2.7", "2.8", "2.9", "2.10", "2.11", "2.12", "2.13",
    "3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "3.7", "3.8", "3.9", "3.10", "3.11", "3.12", "3.13", "3.14", "3.15", "3.16", "3.17", "3.19",
  ];
  const MAX_TEMPS = {
    "2.3": 454, "2.8": 399, "2.13": 316, "3.1": 425, "3.2": 316, "3.4": 482,
    "3.7": 425, "3.10": 343, "3.11": 371, "3.12": 425, "3.13": 425, "3.17": 316,
  };
  const ANCHORS = {
    "1.2": [5.17, 0.58], "1.3": [4.8, 0.58], "1.4": [4.26, 0.59], "1.5": [4.8, 1.12],
    "1.7": [5.17, 1.34], "1.9": [5.17, 1.51], "1.10": [5.17, 1.86], "1.11": [5.17, 1.12],
    "1.13": [5.17, 1.38], "1.14": [5.17, 1.77], "1.15": [5.17, 2.9], "1.17": [5.17, 1.38],
    "1.18": [5.17, 2.9], "2.1": [4.97, 2.44], "2.3": [4.11, 2.34], "2.4": [4.97, 2.75],
    "2.5": [4.97, 2.9], "2.6": [4.97, 2.81], "2.7": [4.97, 2.8], "2.8": [5.17, 3.7],
    "2.9": [4.97, 2.33], "2.10": [4.63, 2.28], "2.11": [4.97, 2.9], "2.12": [4.63, 2.34],
    "2.13": [5.17, 4.39], "3.1": [5.17, 3.68], "3.2": [3.31, 2.83], "3.3": [1.65, 0.71],
    "3.4": [4.11, 1.88], "3.5": [5.17, 1.68], "3.6": [4.97, 2.9], "3.7": [5.17, 3.68],
    "3.8": [5.17, 2.9], "3.9": [5.17, 2.9], "3.10": [5.17, 3.94], "3.11": [5.14, 2.83],
    "3.12": [4.63, 2.98], "3.13": [5.17, 3.63], "3.14": [4.97, 2.9], "3.15": [4.11, 2.52],
    "3.16": [4.97, 2.9], "3.17": [4.11, 2.47], "3.19": [5.17, 2.9],
  };

  test("the table has all 45 ASME B16.5-2025 material groups", () => {
    expect(ASME_MATERIAL_GROUPS).toEqual(EXPECTED_GROUPS);
    expect(Object.keys(PRESSURE_RATINGS_BY_TEMP_MPA)).toHaveLength(45);
    expect(Object.keys(PRESSURE_RATINGS_MPA)).toHaveLength(45);
  });

  test("every group has all six classes, a 38 C row and non-increasing ratings", () => {
    for (const group of EXPECTED_GROUPS) {
      const table = PRESSURE_RATINGS_BY_TEMP_MPA[group];
      const steps = Object.keys(table).map(Number).sort((a, b) => a - b);
      expect(steps[0]).toBe(38);
      expect(steps[steps.length - 1]).toBe(MAX_TEMPS[group] ?? 538);
      for (const temp of steps) {
        for (const cls of CLASSES) {
          expect(typeof table[temp][cls]).toBe("number");
          expect(table[temp][cls]).toBeGreaterThan(0);
        }
      }
      for (const cls of CLASSES) {
        for (let i = 1; i < steps.length; i += 1) {
          // The published bar table rounds to 0.1 bar; allow a 0.01 MPa rounding step.
          expect(table[steps[i]][cls]).toBeLessThanOrEqual(table[steps[i - 1]][cls] + 0.01);
        }
      }
      expect(PRESSURE_RATINGS_MPA[group]).toEqual(table[38]);
    }
  });

  test("new group anchors match the ASME B16.5-2025 SI tables", () => {
    for (const [group, [at38, atMax]] of Object.entries(ANCHORS)) {
      const maxTemp = MAX_TEMPS[group] ?? 538;
      expect(asmePressureRatingMPa(group, 300, 38)).toBe(at38);
      expect(asmePressureRatingMPa(group, 300, maxTemp)).toBe(atMax);
    }
    expect(asmePressureRatingMPa("1.3", 150, 38)).toBe(1.84);
    expect(asmePressureRatingMPa("1.3", 2500, 38)).toBe(40);
    expect(asmePressureRatingMPa("3.2", 150, 38)).toBe(1.27);
    expect(asmePressureRatingMPa("3.2", 2500, 38)).toBe(27.6);
    expect(asmePressureRatingMPa("3.19", 150, 538)).toBe(0.14);
    expect(asmePressureRatingMPa("3.19", 2500, 538)).toBe(24.02);
  });

  test("interpolation uses each group's own temperature steps", () => {
    // Group 2.3 steps are 400, 425, 454 C: 450 C is between 425 and 454.
    expect(asmePressureRatingMPa("2.3", 300, 400)).toBe(2.42);
    expect(asmePressureRatingMPa("2.3", 300, 425)).toBe(2.39);
    expect(asmePressureRatingMPa("2.3", 300, 454)).toBe(2.34);
    expect(asmePressureRatingMPa("2.3", 300, 439.5)).toBe(2.37);
    // Group 3.10 ends at 343 C; 325 to 343 uses its own step.
    expect(asmePressureRatingMPa("3.10", 300, 343)).toBe(3.94);
    expect(asmePressureRatingMPa("3.10", 300, 334)).toBe(4);
    // Group 3.11 ends at 371 C.
    expect(asmePressureRatingMPa("3.11", 300, 325)).toBe(2.93);
    expect(asmePressureRatingMPa("3.11", 300, 350)).toBe(2.86);
    expect(asmePressureRatingMPa("3.11", 300, 371)).toBe(2.83);
  });

  test("no rating outside a group's table, for Class 400 or for an unknown group", () => {
    expect(asmePressureRatingMPa("2.3", 300, 454)).toBe(2.34);
    expect(asmePressureRatingMPa("2.3", 300, 455)).toBeUndefined();
    expect(asmePressureRatingMPa("2.8", 300, 399)).toBe(3.7);
    expect(asmePressureRatingMPa("2.8", 300, 400)).toBeUndefined();
    expect(asmePressureRatingMPa("2.13", 300, 316)).toBe(4.39);
    expect(asmePressureRatingMPa("2.13", 300, 317)).toBeUndefined();
    expect(asmePressureRatingMPa("3.1", 300, 425)).toBe(3.68);
    expect(asmePressureRatingMPa("3.1", 300, 426)).toBeUndefined();
    expect(asmePressureRatingMPa("3.4", 300, 482)).toBe(1.88);
    expect(asmePressureRatingMPa("3.4", 300, 483)).toBeUndefined();
    expect(asmePressureRatingMPa("3.10", 300, 343)).toBe(3.94);
    expect(asmePressureRatingMPa("3.10", 300, 344)).toBeUndefined();
    expect(asmePressureRatingMPa("3.11", 300, 371)).toBe(2.83);
    expect(asmePressureRatingMPa("3.11", 300, 372)).toBeUndefined();
    expect(asmePressureRatingMPa("3.17", 300, 316)).toBe(2.47);
    expect(asmePressureRatingMPa("3.17", 300, 317)).toBeUndefined();
    expect(asmePressureRatingMPa("1.2", 400, 38)).toBeUndefined();
    expect(asmePressureRatingMPa("9.9", 300, 38)).toBeUndefined();
    expect(asmePressureRatingMPa("1.2", 300, 539)).toBeUndefined();
    expect(asmePressureRatingMPa("1.2", 300, -30)).toBeUndefined();
    expect(asmePressureRatingMPa("3.19", 300, -29)).toBe(5.17);
  });
});

describe("design pressure check", () => {
  const base = {
    designType: "Standard",
    size: 24,
    class: 300,
    facing: "FF",
    series: "Series A",
    material: "CS",
    designTempC: 38,
    jointConfig: "blind",
    jointQty: 1,
  };

  test("PASS when the design pressure is at or below the Group 1.1 rating", () => {
    const pass = calculateItem({ ...base, designPressureMPa: 4.0 });
    expect(pass.designPressureInputMPa).toBe(4);
    expect(pass.pressureCheck).toMatchObject({
      status: "PASS",
      designPressureMPa: 4,
      ratingMPa: 5.1,
      marginPct: 21.6,
    });
    expect(pass.flags.some((flag) => flag.code === "design-pressure")).toBe(false);
    const equal = calculateItem({ ...base, designPressureMPa: 5.1 });
    expect(equal.pressureCheck.status).toBe("PASS");
    expect(equal.pressureCheck.marginPct).toBe(0);
  });

  test("CHECK with a high-priority flag when the design pressure is above the rating", () => {
    const check = calculateItem({ ...base, designPressureMPa: 5.5 });
    expect(check.pressureCheck.status).toBe("CHECK");
    expect(check.pressureCheck.marginPct).toBe(-7.8);
    const flag = check.flags.find((f) => f.code === "design-pressure");
    expect(flag).toBeDefined();
    expect(flag.severity).toBe("high");
    expect(flag.message).toContain("exceeds");
    expect(flag.message).toContain("5.5 MPa");
    expect(flag.message).toContain("5.1 MPa");
  });

  test("check follows the design temperature and material group", () => {
    const cs200Pass = calculateItem({ ...base, designTempC: 200, designPressureMPa: 4.0 });
    expect(cs200Pass.pressureCheck).toMatchObject({ status: "PASS", ratingMPa: 4.38 });
    const cs200Check = calculateItem({ ...base, designTempC: 200, designPressureMPa: 4.5 });
    expect(cs200Check.pressureCheck.status).toBe("CHECK");
    const ss200Pass = calculateItem({ ...base, material: "SS", designTempC: 200, designPressureMPa: 3.5 });
    expect(ss200Pass.pressureCheck).toMatchObject({ status: "PASS", ratingMPa: 3.57 });
    const ss200Check = calculateItem({ ...base, material: "SS", designTempC: 200, designPressureMPa: 3.6 });
    expect(ss200Check.pressureCheck).toMatchObject({ status: "CHECK", ratingMPa: 3.57 });
    // Interpolated rating at 75 °C is 4.84 MPa for Group 1.1 Class 300.
    const interp = calculateItem({ ...base, designTempC: 75, designPressureMPa: 4.85 });
    expect(interp.pressureCheck).toMatchObject({ status: "CHECK", ratingMPa: 4.84 });
  });

  test("AWWA lines use the class working limit", () => {
    const awwa = {
      designType: "Standard",
      size: 24,
      class: "E",
      facing: "FF",
      series: "Series A",
      material: "CS",
      jointConfig: "pair",
      jointQty: 1,
    };
    expect(calculateItem({ ...awwa, designPressureMPa: 1.8 }).pressureCheck).toMatchObject({ status: "PASS", ratingMPa: 1.896 });
    const over = calculateItem({ ...awwa, designPressureMPa: 1.9 });
    expect(over.pressureCheck.status).toBe("CHECK");
    expect(over.pressureCheck.basis).toContain("AWWA C207");
  });

  test("blank design pressure skips the check and valid input does not change geometry or weight", () => {
    const blank = calculateItem(base);
    const empty = calculateItem({ ...base, designPressureMPa: "" });
    expect(blank.designPressureInputMPa).toBeNull();
    expect(blank.pressureCheck).toBeNull();
    expect(empty.pressureCheck).toBeNull();
    const pass = calculateItem({ ...base, designPressureMPa: 4.0 });
    expect(pass.totalWeightKg).toBe(blank.totalWeightKg);
    expect(pass.flangeOdMm).toBe(blank.flangeOdMm);
    expect(pass.coverThkMm).toBe(blank.coverThkMm);
    expect(pass.studQty).toBe(blank.studQty);
    const check = calculateItem({ ...base, designPressureMPa: 9.0 });
    expect(check.totalWeightKg).toBe(blank.totalWeightKg);
    expect(check.coverThkMm).toBe(blank.coverThkMm);
  });

  test("rejects invalid design pressure input", () => {
    expect(() => calculateItem({ ...base, designPressureMPa: "high" })).toThrow("Enter a design pressure in MPa.");
    expect(() => calculateItem({ ...base, designPressureMPa: 0 })).toThrow("greater than 0 MPa");
    expect(() => calculateItem({ ...base, designPressureMPa: -2 })).toThrow("greater than 0 MPa");
  });
});

describe("verified AWWA C207 lookup rows", () => {
  const awwaRows = STANDARD_DB.filter((row) => row.standard === "AWWA C207");

  test("the database has the 108 reference rows for Classes B, D, E and F", () => {
    expect(awwaRows).toHaveLength(108);
    expect(AWWA_REFERENCE).toHaveLength(108);
    for (const cls of ["B", "D", "E", "F"]) {
      const expected = cls === "F" ? 24 : 28;
      expect(awwaRows.filter((row) => row.class === cls)).toHaveLength(expected);
    }
  });

  test("every row matches the AWWA C207-18 dimensions and bolting", () => {
    for (const [cls, nps, stud, hole, qty, od, bcd, thk] of AWWA_REFERENCE) {
      const row = findLookup("AWWA C207", nps, cls, "Series A");
      expect(row).not.toBeNull();
      expect(row).toMatchObject({
        standard: "AWWA C207",
        series: "NA",
        class: cls,
        nps,
        studDiaIn: stud,
        holeDiaMm: hole,
        qty,
        odMm: od,
        bcdMm: bcd,
        thkMm: thk,
        rfStudLenMm: null,
        studLengthDerived: true,
      });
    }
  });

  test("coverage matches the published tables", () => {
    for (const cls of ["B", "D", "E"]) {
      expect(findLookup("AWWA C207", 4, cls, "Series A")).not.toBeNull();
      expect(findLookup("AWWA C207", 60, cls, "Series A")).not.toBeNull();
      expect(findLookup("AWWA C207", 58, cls, "Series A")).toBeNull();
    }
    expect(findLookup("AWWA C207", 4, "F", "Series A")).not.toBeNull();
    expect(findLookup("AWWA C207", 48, "F", "Series A")).not.toBeNull();
    for (const nps of [50, 52, 54, 60]) {
      expect(findLookup("AWWA C207", nps, "F", "Series A")).toBeNull();
    }
  });

  test("anchor rows match Tables 2, 3 and 4", () => {
    expect(findLookup("AWWA C207", 4, "B", "Series A")).toMatchObject({ studDiaIn: 0.625, holeDiaMm: 19.1, qty: 8, odMm: 228.6, bcdMm: 190.5, thkMm: 15.9 });
    expect(findLookup("AWWA C207", 24, "E", "Series A")).toMatchObject({ studDiaIn: 1.25, holeDiaMm: 34.9, qty: 20, odMm: 812.8, bcdMm: 749.3, thkMm: 66.7 });
    expect(findLookup("AWWA C207", 48, "F", "Series A")).toMatchObject({ studDiaIn: 2, holeDiaMm: 54, qty: 40, odMm: 1651, bcdMm: 1543.1, thkMm: 114.3 });
    expect(findLookup("AWWA C207", 60, "E", "Series A")).toMatchObject({ studDiaIn: 1.75, holeDiaMm: 47.6, qty: 52, odMm: 1854.2, bcdMm: 1759, thkMm: 98.4 });
  });
});

describe("AWWA C207 calculations", () => {
  const awwaInput = {
    designType: "Standard",
    size: 24,
    class: "E",
    facing: "FF",
    series: "Series A",
    material: "CS",
    jointConfig: "pair",
    jointQty: 1,
  };

  test("AWWA class pressure ratings follow Classes B, D, E and F", () => {
    expect(awwaClassPressureMPa("B", 24)).toBe(0.593);
    expect(awwaClassPressureMPa("D", 12)).toBe(1.207);
    expect(awwaClassPressureMPa("D", 14)).toBe(1.034);
    expect(awwaClassPressureMPa("E", 60)).toBe(1.896);
    expect(awwaClassPressureMPa("F", 48)).toBe(2.068);
  });

  test("NPS 24 Class E uses AWWA C207 geometry and the FF gasket basis", () => {
    const result = calculateItem(awwaInput);
    expect(result.applicableStandard).toBe("AWWA C207");
    expect(result.designClass).toBe("E");
    expect(result.isAwwa).toBe(true);
    expect(result.designPressureMPa).toBe(1.896);
    expect(result.gasket).toMatchObject({ m: 3, yMPa: 69 });
    expect(result).toMatchObject({
      studDiaIn: 1.25,
      holeDiaMm: 34.9,
      studQty: 20,
      flangeOdMm: 812.8,
      bcdMm: 749.3,
      flangeThkMm: 66.7,
      studLengthMm: 215,
      assemblyTorqueNm: 684,
      totalWeightKg: 280,
    });
    expect(result.boltPitchCheck.ok).toBe(true);
    expect(result.recommendation).toBe("");
    expect(result.flags.some((flag) => flag.code === "ss-pressure-group")).toBe(false);
  });

  test("NPS 48 Class F blind cover derives a shorter one-flange stud", () => {
    const blind = calculateItem({ ...awwaInput, size: 48, class: "F", jointConfig: "blind" });
    const pair = calculateItem({ ...awwaInput, size: 48, class: "F", jointConfig: "pair" });
    expect(blind.designPressureMPa).toBe(2.068);
    expect(blind).toMatchObject({
      studDiaIn: 2,
      holeDiaMm: 54,
      studQty: 40,
      flangeOdMm: 1651,
      bcdMm: 1543.1,
      flangeThkMm: 114.3,
      coverThkMm: 86,
      studLengthMm: 320,
      assemblyTorqueNm: 2823,
    });
    expect(pair.studLengthMm).toBe(349);
  });

  test("non-FF facing on AWWA C207 raises a check with a recommendation", () => {
    const result = calculateItem({ ...awwaInput, facing: "RF" });
    expect(result.applicableStandard).toBe("AWWA C207");
    expect(result.gasket.m).toBe(3);
    expect(result.flags.some((flag) => flag.code === "awwa-facing")).toBe(true);
    expect(result.recommendation).toContain("Select FF facing");
  });
});

describe("bolt pitch / wrench clearance and assembly torque", () => {
  test("sample HX-101 blind cover fails the adjacent nut gap check and gives a recommendation", () => {
    const result = calculateItem(SAMPLE_BOM[9]);
    expect(result.boltPitchCheck).toMatchObject({
      ok: false,
      pitchMm: 52.8,
      adjacentClearanceMm: 2,
      radialWrenchClearanceMm: 15.6,
    });
    expect(result.recommendation).toContain("Revise the bolt layout");
    expect(result.flags.some((flag) => flag.code === "wrench-clearance")).toBe(true);
    expect(result.assemblyTorqueNm).toBe(684);
  });

  test("sample standard lines pass the wrench check", () => {
    for (const index of [0, 4, 5, 11]) {
      const result = calculateItem(SAMPLE_BOM[index]);
      expect(result.boltPitchCheck.ok).toBe(true);
      expect(result.recommendation).toBe("");
    }
    expect(calculateItem(SAMPLE_BOM[11]).assemblyTorqueNm).toBe(13036);
  });

  test("tight standard flange gets standard-flange wrench guidance", () => {
    const result = calculateItem({
      designType: "Standard",
      size: 2,
      class: 150,
      facing: "FF",
      series: "Series A",
      material: "CS",
      jointConfig: "pair",
      jointQty: 1,
    });
    expect(result.boltPitchCheck.ok).toBe(false);
    expect(result.recommendation).toContain("Standard flange has tight wrench clearance");
  });

  test("assembly torque follows T = K x F x d and follows the material allowable stress", () => {
    const cs = assemblyTorqueForStud(1.25, 172.4);
    const ss = assemblyTorqueForStud(1.25, 129.6);
    expect(cs.nutFactorK).toBe(0.2);
    expect(cs.tensileStressAreaMm2).toBe(625.2);
    expect(cs.assemblyTorqueNm).toBe(684);
    expect(ss.assemblyTorqueNm).toBeLessThan(cs.assemblyTorqueNm);
    expect(ss.targetPreloadKN).toBeLessThan(cs.targetPreloadKN);
  });
});

describe("input validation", () => {
  test.each([
    [{ designType: "Standard", size: 25 }, "No standard table"],
    [{ designType: "Standard", size: 36, class: 1500, series: "Series A" }, "No ASME B16.47"],
    [{ designType: "Standard", size: 50, class: 900, series: "Series B" }, "No ASME B16.47"],
    [{ designType: "Standard", size: 72, class: 600, series: "Series A" }, "Standard NPS"],
    [{ designType: "Standard", size: 50, class: "F", series: "Series A" }, "Class F is tabulated only"],
    [{ designType: "Standard", size: 58, class: "E", series: "Series A" }, "No AWWA C207"],
    [{ designType: "Non-Standard", size: 1450, class: "E" }, "AWWA classes"],
    [{ designType: "Non-Standard", size: 100, class: 300 }, "Non-standard ID"],
  ])("rejects unsupported combination %o", (patch, messagePart) => {
    const input = {
      designType: "Standard",
      size: 12,
      class: 300,
      facing: "RF",
      series: "Series A",
      material: "CS",
      jointConfig: "pair",
      jointQty: 1,
      ...patch,
    };
    expect(() => calculateItem(input)).toThrow(FlangeCalcError);
    expect(() => calculateItem(input)).toThrow(messagePart);
  });

  test("rejects non-positive or fractional joint quantity", () => {
    expect(() => calculateItem({ ...singleInput, jointQty: 0 })).toThrow("Joint quantity");
    expect(() => calculateItem({ ...singleInput, jointQty: 1.5 })).toThrow("Joint quantity");
  });
});
