# Calculation Audit — KFA R.01

**Source workbook:** `Flange & Fasteners Calculation_Summary & BOM_KFA_R.01.xlsx`

## 1. Scope and method

The attached workbook was supplied as extracted sheet values. The original VBA/JS source and cell formulas were not included. The review therefore used:

1. independent reconstruction of each calculated column from the input rows;
2. comparison of recalculated values with the printed workbook values;
3. internal checks on all 349 lookup rows;
4. verification of all 132 ASME B16.47 Series A/B rows against ASME B16.47-2025 SI tables 32, 33, 35, 36, 38, 39, 41 and 42, cross-checked against the U.S. customary tables;
5. verification of all 108 AWWA C207 rows against ANSI/AWWA C207-18 Tables 2, 3 and 4, cross-checked against the U.S. customary dimensions;
6. spot checks of the remaining ASME B16.5 lookup data and pressure ratings;
7. direct checks of the non-standard stack-up, material logic, ASME B16.5 design-temperature ratings, bolt-hole clearance, bolt pitch/wrench clearance and assembly torque.

All 349 lookup rows, 12 BOM lines and the single-item example were checked. The ASME B16.47 rows were verified row by row from a public copy of ASME B16.47-2025, and the AWWA C207 rows from a public copy of ANSI/AWWA C207-18. The B16.5 rows remain workbook imports checked by geometry rules and spot checks, not by a full licensed-data review.

## 2. Arithmetic parity

The engine in `src/calc.js` reproduces the workbook arithmetic within its displayed rounding, with five applied corrections: verified ASME B16.47 data, the one-flange non-standard blind-cover stack, ASME B16.5 Group 2.2 ratings for SS316, 7930 kg/m³ for SS316 studs and nuts, and ASME B16.5 hole clearance. Eleven BOM lines therefore differ from workbook R.01 on purpose (N1–N4 in the hole column only). Only N7 still matches every workbook column.

| Check | Workbook R.01 | Current app | Result |
| --- | ---: | ---: | --- |
| Single-item total weight | 636.8 kg | 636.8 kg | Pass |
| Single-item fastener weight | 81.49 kg | 81.49 kg | Pass |
| Single-item stud / hole / OD / BCD | 1.5 in / 42.9 / 914 / 812.8 mm | 1.5 in / 41.3 / 914 / 812.8 mm | Hole corrected; weight pass |
| Unaffected BOM line matching workbook columns (N7) | 1 of 1 | 1 of 1 | Pass |
| B16.5 BOM lines (N1–N4) | holes 33.4 / 42.9 / 36.6 mm | holes 31.8 / 41.3 / 35.0 mm; weights same | Changed hole column only |
| B16.47 BOM lines | 3 old rows | 3 verified rows | Changed on purpose |
| Non-standard lines | 3 workbook rows | HX-101 cover one-flange stack; ASME hole geometry; V-201 also SS316 | Changed on purpose |
| SS316 B16.5 line (N8) | Group 1.1 / 7850 kg/m³ / hole 33.4 mm | Group 2.2 / 7930 kg/m³ / hole 31.8 mm | Changed on purpose |
| Grand total joints | 19 | 19 | Pass |
| Grand total studs | 564 | 556 | Changed by verified data |
| Grand total nuts | 1,128 | 1,112 | Changed by verified data |
| Grand total weight | 25,877.3 kg | 28,249.7 kg | Changed by verified data, blind fix, SS316 fixes and hole rule |

Rounding details kept for workbook parity: each weight component is rounded before summing; fastener mass is rounded to 0.01 kg and flange/cover mass to 0.01 kg before presenting flange + cover to 0.1 kg; line total = `(rounded fastener + rounded flange/cover) × joint qty`; `π = 3.1416` reproduces the last 0.1 kg on V-201. The nut mass is equivalent to `1.55 × d³` cubic inches of material. All sample lines use the default design temperature of 38 °C.

**Conclusion:** the workbook arithmetic is internally consistent. The verified B16.47 data changes N5, N6 and V-202, the ASME hole rule changes the hole geometry of N1–N4 and the non-standard lines, the blind-cover fix changes HX-101 Channel Cover, and the SS316 Group 2.2 + 7930 kg/m³ fixes change N8 and V-201. Several other engineering rules and data limits still need correction.

## 3. Verified ASME B16.47 replacement

The workbook's 126 B16.47 rows disagreed with published dimensions. They were replaced with 132 rows extracted from ASME B16.47-2025:

| Series | Class | Coverage | Rows | Source |
| --- | ---: | --- | ---: | --- |
| Series A | 150 | NPS 26–60 | 18 | Table 32 |
| Series A | 300 | NPS 26–60 | 18 | Table 33 |
| Series A | 600 | NPS 26–60 | 18 | Table 35 |
| Series A | 900 | NPS 26–48 | 12 | Table 36 |
| Series B | 150 | NPS 26–60 | 18 | Table 38 |
| Series B | 300 | NPS 26–60 | 18 | Table 39 |
| Series B | 600 | NPS 26–60 | 18 | Table 41 + Note (h) |
| Series B | 900 | NPS 26–48 | 12 | Table 42 + Note (h) |

General Note (h) states that Classes 400, 600 and 900, NPS 38 and larger, Series B flanges use the same dimensions as Series A. The 18 affected rows (12 for Class 600 and 6 for Class 900) use the verified Series A values. Series B Class 900 now covers NPS 26–48, not only 26–36.

The replacement stores `studDiaIn`, `holeDiaMm`, `qty`, `odMm`, `bcdMm`, `thkMm` (weld-neck minimum thickness) and `rfStudLenMm` for every row. The SI and U.S. customary tables were compared for all 114 directly tabulated rows: OD, bolt circle, thickness, bolt count, stud size, bolt-hole size and RF stud length agree. Every B16.47 bolt hole is `stud + 1/8 in`. The 18 Note (h) rows are duplicates of the corresponding Series A rows. A reference fixture in `tests/b1647-reference.js` locks all 132 rows.

### Effect on the sample BOM

| Line | Row | Workbook R.01 (old row) | Verified ASME B16.47-2025 | Line weight |
| --- | --- | --- | --- | ---: |
| N5 | 36 in, CL300, A | OD 1,148 / BCD 1,060 / thk 121 mm; 32 × 1.625 in × 343 mm; hole 46.1 mm | OD 1,270 / BCD 1,168.4 / thk 103.4 mm; 32 × 2 in × 340 mm; hole 54.0 mm | 888.8 → 1,265.6 kg |
| N6 | 30 in, CL150, B | OD 920 / BCD 857 / thk 78 mm; 40 × 0.75 in × 210 mm; hole 22.3 mm | OD 887 / BCD 846.1 / thk 42.9 mm; 44 × 0.75 in × 145 mm; hole 22.2 mm | 567.4 → 263.6 kg |
| V-202 | 58 in, CL600, A (RTJ) | OD 1,761 / BCD 1,655 / thk 165 mm; 48 × 2 in × 465 mm; hole 55.6 mm | OD 1,905 / BCD 1,746.2 / thk 222.2 mm; 32 × 3.25 in × 655 mm RF (+15 RTJ = 670 mm); hole 85.7 mm | 2,402.1 → 5,335.5 kg |

Net effect of the B16.47 replacement alone: **+3,006.4 kg**, studs 564 → 556, nuts 1,128 → 1,112. The old rows were non-conservative for N5 and V-202.

Reference: ASME B16.47-2025 public PDF copy, <https://semetalgroup.com/wp-content/uploads/ASME-B16.47-2025.pdf>. Confirm against the project's licensed copy before fabrication.

## 4. Verified AWWA C207 replacement

The workbook's 14 AWWA C207 rows (NPS 66–102 labelled Classes 150 and 300) were removed. They did not use the AWWA class names B, D, E and F, and they did not cover NPS 4–60. The table now holds 108 verified rows from ANSI/AWWA C207-18:

| Class | Working-pressure limit at water service temperature | Tabulated sizes | Rows | Source |
| --- | ---: | --- | ---: | --- |
| B | 86 psi / 0.593 MPa | NPS 4–60 | 28 | Table 2 |
| D | 175 psi / 1.207 MPa through NPS 12; 150 psi / 1.034 MPa above NPS 12 | NPS 4–60 | 28 | Table 2 |
| E | 275 psi / 1.896 MPa | NPS 4–60 | 28 | Table 3 |
| F | 300 psi / 2.068 MPa | NPS 4–48 | 24 | Table 4 |

The tables use the listed sizes only: 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54 and 60. There is no tabulated NPS 56 or 58 row. Class F stops at NPS 48.

Every row stores OD, bolt circle, flange thickness, bolt quantity, bolt diameter and bolt-hole diameter. AWWA C207 Sec. 4.2.3 drills bolt holes 1/8 in larger than the nominal bolt diameter. AWWA C207 does not tabulate a stud length; the app derives it from the stack using the same rule as a non-standard flange (one flange for a blind cover, two for a pair or tubesheet, plus cover, two nut heights and 18.3 mm allowance). AWWA C207 steel-ring flanges are flat face (FF); a non-FF selection raises a check and recommendation, and the calculation uses FF gasket factors.

Anchors: NPS 4 Class B is OD 228.6 / BCD 190.5 / thk 15.9 mm with 8 × 0.625 in bolts; NPS 24 Class E is OD 812.8 / BCD 749.3 / thk 66.7 mm with 20 × 1.25 in bolts; NPS 48 Class F is OD 1651 / BCD 1543.1 / thk 114.3 mm with 40 × 2 in bolts. A reference fixture in `tests/awwa-reference.js` locks all 108 rows.

Reference: ANSI/AWWA C207-18 public PDF copy, <https://ssmalloys.com/wp-content/uploads/2024/07/AWWA-C207-2018.pdf>. Confirm against the project's licensed current edition and specification before fabrication.

## 5. Resolved: non-standard blind-cover stud length

The old non-standard rule used **two flange thicknesses** for a blind joint. A blind joint stack has **one flange + one cover + two nuts**, so the default now uses:

`stud length = 1 × flangeThk + coverThk + 2 × nutHeight + 18.3 mm`

Flange pairs and Flange + Tubesheet + Flange joints correctly keep two flanges in the stack.

| Line | Old workbook length | Corrected length | Reduction | Line weight |
| --- | ---: | ---: | ---: | ---: |
| HX-101 Channel Cover (1450 mm) | 567 mm | 399 mm | 168 mm = one flange thickness | 3,449.2 → 3,353.1 kg |
| V-201 Top Body Flange (2800 mm) | 680 mm | 477 mm | 203 mm (flange + cover geometry at 1.90 MPa) | 12,765.2 → 12,441.3 kg |

The blind-stack rule alone removed **279.4 kg** on the old pressure/density basis before the later SS316 and hole corrections. The old `blind-stud-length` high flag is removed because the default calculation is now correct. HX-101 Body Girth (Flange + Tubesheet + Flange) remains 591 mm. The line total after SS316 and before the hole rule is 12,441.3 kg for V-201 and 3,353.1 kg for HX-101 cover; with all current defaults they are 12,343.2 kg and 3,308.4 kg.

**Recommendation:** keep this stack rule. Recheck stud projection and thread engagement for final custom flange designs.

## 6. Bolt pitch / wrench clearance and assembly torque

Each BOM line now shows two screening checks and a recommendation when action is needed.

- Bolt pitch = `π × BCD / bolt quantity`.
- Heavy-hex nut width across flats = `1.6 × stud diameter` (screening approximation).
- Adjacent nut gap = `pitch − nut width across flats`. The check requires at least 12.7 mm (0.5 in) clear gap for wrench access.
- Radial wrench clearance = `(OD − BCD) / 2 − nut width across flats / 2`. The check requires at least 3.2 mm (0.125 in).
- Hole edge distance = `(OD − BCD) / 2 − hole diameter / 2`; the hole must stay inside the flange edge.
- Assembly torque per stud = `T = K × F × d`, with `K = 0.20` (as-received / lightly lubricated screening value), `F = allowable bolt stress × tensile stress area`, and `d = nominal stud diameter`. The tensile stress area uses the UNC coarse-thread formula `As = 0.7854 × (d − 0.9743 / n)²`.

| Example | Result |
| --- | --- |
| Sample HX-101 (1.25 in studs, 92 bolts) | Pitch 52.8 mm; adjacent gap 2.0 mm → CHECK and layout recommendation |
| Sample V-202 (3.25 in studs, 32 bolts) | Pitch 171.4 mm; adjacent gap 39.4 mm → Pass; torque 13,036 N·m |
| Sample N1 (1.125 in B7 studs) | Pitch 88.5 mm; adjacent gap 42.8 mm → Pass; torque 485 N·m |
| NPS 2 Class 150 (0.625 in studs) | Radial clearance 2.9 mm → CHECK with standard-flange low-profile tool recommendation |
| AWWA NPS 22 Classes B/D/E (1.25 in bolts) | Radial clearance 3.1 mm → CHECK with standard-flange low-profile tool recommendation |

For 1-1/4 in B7 studs, `As = 625.2 mm²`, target preload is about 107.8 kN and assembly torque is about 684 N·m. For SS316/B8M studs, the lower allowable stress (129.6 MPa) gives lower torque.

**Recommendation:** the check is for layout screening. Confirm actual nut dimensions, tool clearance, gasket and stud projection, lubricant friction factor `K`, and the approved bolting procedure before issue. When clearance fails, increase the bolt circle or reduce the bolt count/stud size, or use a hydraulic tensioner or low-profile tool.

## 7. Resolved: SS316 pressure rating and fastener density

### SS316 uses ASME B16.5 Group 2.2 pressure ratings

The workbook took all design pressures from ASME B16.5 Group 1.1 at 38 °C (A105 carbon steel). SS316 / F316 belongs to Group 2.2 and has lower ratings. The default now selects Group 1.1 for carbon steel and Group 2.2 for SS316:

| Class | Group 1.1 (carbon steel) | Group 2.2 (SS316) | Reduction |
| --- | ---: | ---: | ---: |
| 150 | 1.96 MPa | 1.90 MPa | 3.2% |
| 300 | 5.10 MPa | 4.96 MPa | 2.8% |
| 600 | 10.21 MPa | 9.93 MPa | 2.8% |
| 900 | 15.32 MPa | 14.89 MPa | 2.9% |
| 1500 | 25.53 MPa | 24.82 MPa | 2.9% |
| 2500 | 42.55 MPa | 41.37 MPa | 2.9% |

**Affected sample lines:** N6, N8 and V-201. For standard lines the lookup geometry is fixed, so the reported rating changes and the bolt torque uses the SS316 allowable stress. For V-201 the lower 1.90 MPa rating reduces flange thickness from 198 to 195 mm and cover thickness from 177 to 175 mm; bolt count stays 76. Group 2.2 alone keeps OD/BCD at 3,044 / 2,932 mm; the ASME hole rule later gives 3,037 / 2,928 mm. On the old blind-fix basis alone, the pressure-rating fix changes the sample total by −146.8 kg.

**Recommendation:** keep Group 2.2 for SS316. Design temperature is now supported; add the other B16.5 material groups in a later revision.

References: <https://teshigroup.com/dimensional-standards/asme-b16-5-pressure-temperature-ratings>, <https://pipedata.org/reference/pressure-temperature-ratings/group-2-2>

### SS316 studs and nuts use 7930 kg/m³

Flanges and covers already used 7,930 kg/m³ for SS316, but the fastener weight used 7,850 kg/m³. Studs and nuts now use the selected material density: 7,850 kg/m³ for carbon steel and 7,930 kg/m³ for SS316. The old stainless-density QA flag is removed. The density fix adds **+6.8 kg** to the sample total; N6 fastener weight per joint is 21.68 → 21.90 kg, N8 is 6.02 → 6.08 kg, and V-201 is 604.03 → 610.19 kg on the Group 2.2 geometry.

**Recommendation:** keep actual material density for studs and nuts. Add separate density fields if stud and nut grades differ.

### Bolt-hole clearance uses the ASME B16.5 rule by default

The workbook applied `+1/8 in` up to 1 in and `+3/16 in` above 1 in. ASME B16.5 uses `+1/8 in` through 2-1/4 in studs and `+1/4 in` above that. The default now uses this rule for ASME B16.5 rows and non-standard estimates. ASME B16.47 and AWWA C207 rows keep their tabulated hole diameters. The old `hole-clearance` flag is removed.

| Stud | Workbook hole | ASME hole |
| --- | ---: | ---: |
| 1-1/8 in (B16.5 N1/N2/N8) | 33.4 mm | 31.8 mm |
| 1-1/2 in (B16.5 N3, single example) | 42.9 mm | 41.3 mm |
| 1-1/4 in (B16.5 N4) | 36.6 mm | 35.0 mm |
| 2 in (B16.47 A, NPS 36 CL300) | 55.6 mm | 54.0 mm (tabulated) |
| 3-1/4 in (B16.47 A, NPS 58 CL600) | 92.1 mm | 85.7 mm (tabulated) |

Standard B16.5 weights do not change because bolt holes are not deducted from flange volume. The single example keeps 636.8 kg with hole 41.3 mm. Non-standard geometry uses the hole diameter, so the corrected rule also changes the reconstructed OD/BCD and weights:

| Non-standard line | Hole / OD / BCD | Line total |
| --- | --- | ---: |
| HX-101 Body Girth | 36.6 → 35.0 mm; OD 1636 → 1629 mm; BCD 1551 → 1547 mm | 4,453.5 → 4,381.7 kg |
| HX-101 Channel Cover | 36.6 → 35.0 mm; OD 1636 → 1629 mm; BCD 1551 → 1547 mm | 3,353.1 → 3,308.4 kg |
| V-201 Top Body Flange | 49.3 → 47.7 mm; OD 3044 → 3037 mm; BCD 2932 → 2928 mm | 12,441.3 → 12,343.2 kg |

The hole rule removes **214.6 kg** from the sample total: **28,464.3 → 28,249.7 kg**. HX-101 blind-cover bolt pitch becomes 52.8 mm with a 2.0 mm adjacent nut gap, so its wrench check still fails.

**Recommendation:** keep the ASME clearance rule for computed holes. Use the tabulated hole diameter for every standard row, and flag special clearances separately.

## 8. Design temperature lookup and the 38 °C basis

ASME B16.5 ratings depend on material group and metal temperature. The app now takes a design temperature in °C on the Quick Calculator and on each BOM line. The allowed range is **−29 to 538 °C**. Groups are 1.1 for A105 carbon steel and 2.2 for SS316 / F316. Table steps are 38, 50, 100, 150, 200, 250, 300, 325, 350, 375, 400, 425, 450, 475, 500 and 538 °C. Linear interpolation is allowed between steps. Extrapolation below −29 °C or above 538 °C stops the calculation. AWWA C207 uses class working limits and does not change with this temperature input.

The table is from the ASME B16.5 metric ratings (2013–2020 editions) as compiled by Teshi Group: <https://teshigroup.com/dimensional-standards/asme-b16-5-pressure-temperature-ratings>. Confirm the project edition and material group before issue.

### How the current 38 °C basis affects results

All sample lines still use **38 °C**. This value is the top of the first rating row, **−29 to 38 °C**, and gives the highest rating for the group and class. It is not a hot-service rating. A line left at 38 °C is evaluated at the maximum permissible pressure; when the real metal temperature is higher, the permitted pressure is lower:

| Group / class | 38 °C | 100 °C | 200 °C | 300 °C | 425 °C | 500 °C | 538 °C |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1.1 carbon steel, Class 150 | 1.96 MPa | 1.77 | 1.38 | 1.02 | 0.55 | 0.28 | 0.14 |
| 1.1 carbon steel, Class 300 | 5.10 MPa | 4.66 | 4.38 | 3.98 | 2.88 | 1.18 | 0.59 |
| 2.2 SS316, Class 150 | 1.90 MPa | 1.62 | 1.37 | 1.02 | 0.55 | 0.28 | 0.14 |
| 2.2 SS316, Class 300 | 4.96 MPa | 4.22 | 3.57 | 3.16 | 2.91 | 2.82 | 2.52 |

For Group 1.1 Class 300, the rating at 200 °C is 14.1% below the 38 °C value, at 500 °C it is 76.9% below, and at 538 °C it is 88.4% below. For Group 2.2 Class 300 the reductions are 28.0%, 43.1% and 49.2%. Carbon steel also has a graphitisation concern above about 425 °C.

What changes when the temperature changes:

- **Standard ASME B16.5 rows:** OD, BCD, flange thickness, bolt size, bolt count, hole diameter and stud length stay at the lookup values. The reported rating changes. A standard blind cover uses the pressure-dependent cover formula, so its thickness and weight fall as the rating falls. A standard flange pair keeps the same weight.
- **Sample single item (NPS 24 Class 300 blind, Group 1.1):** at 38 °C the rating is 5.10 MPa, cover 69 mm and total 636.8 kg. At 100 °C the rating is 4.66 MPa, cover 66 mm and total 621.3 kg. At 500 °C the rating is 1.18 MPa, cover 38 mm and total 477.1 kg.
- **Non-standard estimates:** the rating drives stud size, flange thickness, cover thickness, stud count, hole, BCD, OD, stud length and all weights. HX-101 Body Girth at 200 °C gives 4.38 MPa, flange thickness 156 mm (from 168), 84 studs (from 92), stud length 555 mm (from 591) and total 4,049.5 kg (from 4,381.7 kg). At 500 °C it falls to 2,261.7 kg.
- **AWWA C207 rows:** pressure stays at the class working limit and does not change with temperature.
- **Sample total:** stays **28,249.7 kg** because all sample lines are at 38 °C.

The app shows the rating and uses it for cover and non-standard geometry. Before final issue, enter the expected metal temperature and confirm the project rating basis.

### Material group coverage

The lookup table now holds all **45 material groups** in ASME B16.5-2025, for Classes 150, 300, 600, 900, 1500 and 2500 and temperatures up to 538 °C:

| Family | Groups | Count |
| --- | --- | ---: |
| Group 1 (carbon and low-alloy steels) | 1.1, 1.2, 1.3, 1.4, 1.5, 1.7, 1.9, 1.10, 1.11, 1.13, 1.14, 1.15, 1.17, 1.18 | 14 |
| Group 2 (austenitic stainless steels) | 2.1 to 2.13 | 13 |
| Group 3 (nickel alloys and other alloys) | 3.1 to 3.17, 3.19 | 18 |

Groups 1.1 and 2.2 keep the earlier public metric compilation so the existing sample, test anchors and design-pressure examples do not change. The other 43 groups are taken from the ASME B16.5-2025 SI tables (working pressures in bar converted to MPa and rounded to 0.01 MPa). Each group keeps its own temperature grid. The common grid is 38, 50, 100, 150, 200, 250, 300, 325, 350, 375, 400, 425, 450, 475, 500 and 538 °C, but 12 groups stop at a lower maximum temperature and 8 end at a non-standard step:

| Group | Temperature steps | Maximum temperature |
| --- | ---: | ---: |
| 2.3 | 13 | 454 °C |
| 2.8 | 11 | 399 °C |
| 2.13, 3.2, 3.17 | 8 | 316 °C |
| 3.10 | 9 | 343 °C |
| 3.11 | 10 | 371 °C |
| 3.1, 3.7, 3.12, 3.13 | 12 | 425 °C |
| 3.4 | 15 | 482 °C |

The lookup interpolates linearly between the group's own steps and returns no rating above the group maximum or outside −29 to 538 °C. Examples: Group 1.2 Class 300 is 5.17 MPa at 38 °C and 0.58 MPa at 538 °C; Group 2.3 Class 300 is 4.11 MPa at 38 °C and 2.34 MPa at 454 °C, with no rating at 455 °C; Group 3.2 Class 300 is 3.31 MPa at 38 °C and 2.83 MPa at 316 °C. ASME B16.5-2025 also tabulates Class 400 and temperatures above 538 °C for some groups. Neither is stored, because the app has no Class 400 geometry rows and its design temperature range stops at 538 °C.

Source: ASME B16.5-2025 public PDF copy, Tables 2-1.1 through 2-3.19 (SI units), <https://www.alekvs.com/wp-content/uploads/2026/03/ASME_B16.5_2025_Pipe-Flanges-and-Flanged-Fittings.pdf>. Confirm against the project's licensed copy before design or purchase. The material pair inputs still select Group 1.1 (carbon steel) and Group 2.2 (SS316); the other groups need material density and allowable-stress data before they can drive the full calculation.

### Design pressure check

Each Quick Calculator item and BOM line also takes an optional **design pressure in MPa**. The app compares it with the rating at the selected material group and design temperature:

- **PASS** when the design pressure is at or below the rating (margin shown as a percentage);
- **CHECK** when the design pressure is above the rating. A high-priority QA note gives the over-pressure percentage and recommends a higher class or material, or a lower design pressure or temperature.
- **Blank** skips the check. AWWA C207 lines compare with the class working limit.

The design pressure input is a check only. It does not change flange, cover or bolting geometry or weights.

## 9. Remaining findings

### F-01 — MEDIUM — "Bore ID" for standard sizes is the pipe outside diameter

For standard sizes the workbook sets `bore = NPS × 25.4 mm` and labels it "Shell / Pipe Bore ID". That is the nominal pipe **outside diameter**. For NPS 24, STD wall 9.53 mm gives a pipe ID of about 590.5 mm, not 609.6 mm. The weight model subtracts this reference circle from the flange annulus, so flange weight is slightly sensitive to the assumption. Blind cover weight is not affected.

**Recommendation:** rename the field "NPS reference diameter" for standard items and add pipe schedule or actual bore as an input.

### F-02 — MEDIUM — Allowed input range is wider than the lookup data

The guide allows standard NPS 0.5–102 and all six classes, but the table covers only discrete combinations:

- ASME B16.5: listed discrete NPS up to 24; Class 2500 ends at NPS 12.
- ASME B16.47: Classes 150, 300 and 600 cover NPS 26–60; Class 900 covers NPS 26–48; Classes 1500 and 2500 are not in B16.47.
- AWWA C207: Classes B, D and E cover the tabulated sizes from NPS 4 to 60; Class F covers NPS 4–48 only. There is no NPS 56 or 58 row.
- There is no lookup row for NPS 25, 27, 62, 64, 65 or other gaps.

Entering those values stops with a "no lookup entry" error. The web app explains the gap, but a production tool should prevent it.

**Recommendation:** drive size, class and series choices from the available data and show coverage per standard.

### F-03 — INFO — Weight model is a simplified solid-body estimate

The workbook calculates:

- flange: annulus from `NPS × 25.4` (or custom ID) to OD, full thickness, **no bolt-hole deduction**, no hub/neck, no raised-face extra thickness, no chamfers;
- cover/tubesheet: full OD disc, **no tube holes** for tubesheets;
- stud: full shank diameter over the entire length;
- nut: estimated `1.55 × d³` volume.

This is reasonable for early estimating but not for lifting, foundation or freight release without checking. Example: the NPS 36 CL300 Series A pair weight is 990.4 kg with the verified OD 1,270 mm; the old workbook row gave 718.8 kg with OD 1,148 mm.

**Recommendation:** label all weights "estimated", and compare key lines with vendor or 3D-model weights.

### F-04 — INFO — Non-standard geometry is a screening rule, not an ASME VIII design

The label "ASME Sec VIII / TEMA" implies a code flange design. The workbook actually uses class-equivalent pressure, fixed allowable stresses and allowances, and a heuristic bolt count. It does not calculate gasket dimensions, effective gasket width, bolt loads `Wm1`/`Wm2`, flange moments, or tubesheet bending. The reconstructed non-standard rules reproduce the sample rows only; they are not a substitute for a code calculation.

**Recommendation:** keep this page for sizing studies. For final design, run ASME VIII Appendix 2 / TEMA calculations in a qualified tool and record the assumptions (design pressure, design temperature, corrosion allowance, gasket dimensions, allowable stresses, tube layout).

## 10. Impact on the sample BOM

The current default includes verified B16.47 data, the one-flange blind-cover stack, the SS316 Group 2.2 and 7930 kg/m³ fixes, and the ASME B16.5 hole-clearance rule. Figures come from the app's regression tests.

| Basis | Total weight | Change |
| --- | ---: | ---: |
| Workbook R.01 as supplied (old B16.47 rows) | 25,877.3 kg | — |
| Current default | 28,249.7 kg | +2,372.4 kg vs workbook |

The verified lookup raises the sample by **+3,006.4 kg**, mostly from V-202 (+2,933.4 kg). N5 rises by 376.8 kg and N6 falls by 303.8 kg before the SS316 corrections. The blind-cover fix removes **279.4 kg**. The SS316 Group 2.2 and density fixes remove **140.0 kg net** (pressure geometry −146.8 kg, density +6.8 kg). The ASME hole rule removes **214.6 kg** from the non-standard geometry. Together they give **+2,372.4 kg** vs workbook R.01.

## 11. Suggested improvements

1. **Keep data provenance.** Record the ASME B16.47-2025 source, verification date and a review signature per data group. Recheck against the licensed edition at each revision.
2. **Connect more material groups to the inputs.** The rating table now covers all 45 ASME B16.5 material groups from −29 to 538 °C. Add material selection, density and allowable-stress data for the other groups, confirm the project edition, and add Class 400 geometry and ratings if needed.
3. **Separate "estimate" from "code design".** Rename non-standard outputs as screening estimates. Issue final custom flanges only with an ASME VIII Appendix 2 / TEMA calculation.
4. **Add pipe schedule or actual bore.** Use real bore for flange weight and bore checks. Keep NPS × 25.4 as a reference diameter only.
5. **Make inputs data-driven.** Size, class and series lists should come from the selected standard; disable combinations without lookup rows and show why.
6. **Refine the weight model where it matters.** Subtract bolt holes, add hub/raised-face allowance, use thread stress area or vendor weights for studs, and add tubesheet perforation allowance when applicable.
7. **Keep regression anchors.** Retain the single example, the N7 workbook line, the N1–N4 weight parity and corrected holes, the 3 corrected B16.47 lines, the 3 corrected non-standard lines, the SS316 N8 line, the 132-row B16.47 reference fixture and the 108-row AWWA C207 reference fixture. Add at least one anchor per remaining lookup family and a review signature per data revision.
8. **Version exports.** Add calculation basis, revision, date and QA flag summary to CSV/print output so downstream users know which data and rules were used.

## 12. What the web app does with these findings

- Default calculations use the verified ASME B16.47-2025 and AWWA C207-18 rows, the one-flange non-standard blind-cover stack, ASME B16.5 temperature-dependent ratings (sample at 38 °C), Group 2.2 ratings for SS316, 7930 kg/m³ for SS316 studs and nuts, and ASME B16.5 hole clearance. An optional design pressure input gives a PASS/CHECK result against the rating for the material group and design temperature. AWWA C207 is selected by class letters B, D, E or F for standard sizes NPS 4–60 (Class F through NPS 48). N7 matches every workbook R.01 column. Single-item weights and N1–N4 weights match the workbook, while the B16.5 holes use the ASME rule. N5, N6, N8, V-202 and the non-standard lines use the corrected rules.
- The **Audit & QA** page records the resolved B16.47 replacement, AWWA C207 replacement, blind-cover fix, SS316 pressure/density fixes, design temperature lookup, ASME hole rule and bolting check/torque method, lists the remaining findings with evidence, and shows the impact scenario.
- BOM rows show **QA badges**, **bolt pitch / wrench clearance**, **assembly torque (N·m)** and **recommendation** columns. Verified B16.47 and AWWA rows and corrected blind covers no longer show the old high warnings.
- The **Standard Data** page marks all 132 ASME B16.47 and 108 AWWA C207 rows **Verified** and keeps the 109 B16.5 rows marked **Imported**.
- `tests/calc.test.js` locks the N7 workbook line, N1–N4 weights and corrected holes, the 3 corrected B16.47 lines, the 3 corrected non-standard lines, the SS316 N8 line, SS316 Group 2.2 ratings and 7930 kg/m³ fasteners, ASME B16.5 clearance through 2-1/4 in, the ASME B16.5 pressure-temperature table for all 45 groups with per-group steps, interpolation and maximum temperatures, the design pressure PASS/CHECK rule, the 132-row B16.47 and 108-row AWWA fixtures, AWWA class ratings/FF facing, wrench/torque checks, the verified sample totals and the audit impact totals.
