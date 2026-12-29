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
7. direct checks of the non-standard stack-up, material logic, bolt pitch/wrench clearance and assembly torque.

All 349 lookup rows, 12 BOM lines and the single-item example were checked. The ASME B16.47 rows were verified row by row from a public copy of ASME B16.47-2025, and the AWWA C207 rows from a public copy of ANSI/AWWA C207-18. The B16.5 rows remain workbook imports checked by geometry rules and spot checks, not by a full licensed-data review.

## 2. Arithmetic parity

The engine in `src/calc.js` reproduces the workbook arithmetic within its displayed rounding, with two applied corrections: verified ASME B16.47 data and the one-flange non-standard blind-cover stack. Five BOM lines therefore differ from workbook R.01 on purpose.

| Check | Workbook R.01 | Current app | Result |
| --- | ---: | ---: | --- |
| Single-item total weight | 636.8 kg | 636.8 kg | Pass |
| Single-item fastener weight | 81.49 kg | 81.49 kg | Pass |
| Single-item stud / hole / OD / BCD | 1.5 in / 42.9 / 914 / 812.8 mm | same | Pass |
| Unaffected BOM lines matching workbook | 7 of 7 | 7 of 7 | Pass |
| B16.47 BOM lines | 3 old rows | 3 verified rows | Changed on purpose |
| Non-standard blind-cover lines | 2 workbook rows | 2 corrected stack rows | Changed on purpose |
| Grand total joints | 19 | 19 | Pass |
| Grand total studs | 564 | 556 | Changed by verified data |
| Grand total nuts | 1,128 | 1,112 | Changed by verified data |
| Grand total weight | 25,877.3 kg | 28,604.3 kg | Changed by verified data and blind fix |

Rounding details kept for workbook parity: each weight component is rounded before summing; fastener mass is rounded to 0.01 kg and flange/cover mass to 0.01 kg before presenting flange + cover to 0.1 kg; line total = `(rounded fastener + rounded flange/cover) × joint qty`; `π = 3.1416` reproduces the last 0.1 kg on V-201. The nut mass is equivalent to `1.55 × d³` cubic inches of material.

**Conclusion:** the workbook arithmetic is internally consistent. The verified B16.47 data changes N5, N6 and V-202, and the blind-cover fix changes HX-101 Channel Cover and V-201 Top Body Flange. Several other engineering rules and data limits still need correction.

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
| V-201 Top Body Flange (2800 mm) | 680 mm | 482 mm | 198 mm = one flange thickness | 12,765.2 → 12,581.9 kg |

The sample BOM falls by **279.4 kg** from this fix alone. The old `blind-stud-length` high flag is removed because the default calculation is now correct. HX-101 Body Girth (Flange + Tubesheet + Flange) remains 591 mm.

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
| Sample HX-101 (1.25 in studs, 92 bolts) | Pitch 53.0 mm; adjacent gap 2.2 mm → CHECK and layout recommendation |
| Sample V-202 (3.25 in studs, 32 bolts) | Pitch 171.4 mm; adjacent gap 39.4 mm → Pass; torque 13,036 N·m |
| Sample N1 (1.125 in B7 studs) | Pitch 88.5 mm; adjacent gap 42.8 mm → Pass; torque 485 N·m |
| NPS 2 Class 150 (0.625 in studs) | Radial clearance 2.9 mm → CHECK with standard-flange low-profile tool recommendation |
| AWWA NPS 22 Classes B/D/E (1.25 in bolts) | Radial clearance 3.1 mm → CHECK with standard-flange low-profile tool recommendation |

For 1-1/4 in B7 studs, `As = 625.2 mm²`, target preload is about 107.8 kN and assembly torque is about 684 N·m. For SS316/B8M studs, the lower allowable stress (129.6 MPa) gives lower torque.

**Recommendation:** the check is for layout screening. Confirm actual nut dimensions, tool clearance, gasket and stud projection, lubricant friction factor `K`, and the approved bolting procedure before issue. When clearance fails, increase the bolt circle or reduce the bolt count/stud size, or use a hydraulic tensioner or low-profile tool.

## 7. Remaining findings

### F-01 — HIGH — SS316 uses the carbon-steel pressure rating group

The workbook takes all design pressures from ASME B16.5 Group 1.1 at 38 °C (A105 carbon steel). SS316 / F316 belongs to Group 2.2 and has lower ratings:

| Class | Workbook / Group 1.1 | Group 2.2 (SS316) | Overstatement |
| --- | ---: | ---: | ---: |
| 150 | 1.96 MPa | 1.90 MPa | 3.2% |
| 300 | 5.10 MPa | 4.96 MPa | 2.8% |
| 600 | 10.21 MPa | 9.93 MPa | 2.8% |
| 900 | 15.32 MPa | 14.89 MPa | 2.9% |
| 1500 | 25.53 MPa | 24.82 MPa | 2.9% |
| 2500 | 42.55 MPa | 41.37 MPa | 2.9% |

**Affected sample lines:** N6, N8 and V-201. For standard lines the lookup geometry is fixed, so only the reported rating changes. For V-201 the rating feeds non-standard geometry: when corrected to 1.90 MPa together with the other fixes, OD reduces from 3,044 to 3,037 mm and flange thickness from 198 to 195 mm (bolt count remains 76).

**Recommendation:** make material group and design temperature explicit inputs and read the rating from the matching B16.5 table.

References: <https://teshigroup.com/dimensional-standards/asme-b16-5-pressure-temperature-ratings>, <https://pipedata.org/reference/pressure-temperature-ratings/group-2-2>

### F-02 — MEDIUM — Stainless fastener weight uses carbon-steel density

Flanges and covers use 7,930 kg/m³ for SS316, but the fastener weight function uses 7,850 kg/m³. The nut mass is geometric, so it also needs the material density. With the verified N6 row, fastener weight per joint rises from 21.68 to 21.90 kg when corrected. This rule alone adds **+6.8 kg** to the sample total from the current default.

**Recommendation:** pass actual stud and nut density into the fastener weight calculation. Keep separate material fields if stud and nut grades differ.

### F-03 — MEDIUM — Bolt-hole clearance rule is wrong above 1 inch

The workbook applies `+1/8 in` up to 1 in and `+3/16 in` above 1 in. For ASME B16.5, holes are `+1/8 in` through 2-1/4 in studs and `+1/4 in` above that. ASME B16.47 tables use `+1/8 in` for every stud size. Verified B16.47 rows now use the tabulated hole diameter; the remaining workbook rows and non-standard estimates still use the old rule.

| Stud | Workbook hole | Published hole |
| --- | ---: | ---: |
| 1-1/8 in (B16.5) | 33.4 mm | 31.8 mm |
| 1-1/2 in (B16.5) | 42.9 mm | 41.3 mm |
| 2 in (B16.47 A, NPS 36 CL300) | 55.6 mm | 54.0 mm |
| 3-1/4 in (B16.47 A, NPS 58 CL600) | 92.1 mm | 85.7 mm |

This does not change the workbook weights because bolt holes are not deducted from flange volume. It does matter for drilling checks. In the optional corrected scenario for non-standard items, the changed hole also slightly changes reconstructed OD/BCD because that geometry estimator uses the hole diameter.

**Recommendation:** use the tabulated hole diameter for every standard row. For estimates, use the B16.5 clearance rule or the B16.47 `+1/8 in` rule as applicable.

### F-04 — MEDIUM — "Bore ID" for standard sizes is the pipe outside diameter

For standard sizes the workbook sets `bore = NPS × 25.4 mm` and labels it "Shell / Pipe Bore ID". That is the nominal pipe **outside diameter**. For NPS 24, STD wall 9.53 mm gives a pipe ID of about 590.5 mm, not 609.6 mm. The weight model subtracts this reference circle from the flange annulus, so flange weight is slightly sensitive to the assumption. Blind cover weight is not affected.

**Recommendation:** rename the field "NPS reference diameter" for standard items and add pipe schedule or actual bore as an input.

### F-05 — MEDIUM — Allowed input range is wider than the lookup data

The guide allows standard NPS 0.5–102 and all six classes, but the table covers only discrete combinations:

- ASME B16.5: listed discrete NPS up to 24; Class 2500 ends at NPS 12.
- ASME B16.47: Classes 150, 300 and 600 cover NPS 26–60; Class 900 covers NPS 26–48; Classes 1500 and 2500 are not in B16.47.
- AWWA C207: Classes B, D and E cover the tabulated sizes from NPS 4 to 60; Class F covers NPS 4–48 only. There is no NPS 56 or 58 row.
- There is no lookup row for NPS 25, 27, 62, 64, 65 or other gaps.

Entering those values stops with a "no lookup entry" error. The web app explains the gap, but a production tool should prevent it.

**Recommendation:** drive size, class and series choices from the available data and show coverage per standard.

### F-06 — INFO — Weight model is a simplified solid-body estimate

The workbook calculates:

- flange: annulus from `NPS × 25.4` (or custom ID) to OD, full thickness, **no bolt-hole deduction**, no hub/neck, no raised-face extra thickness, no chamfers;
- cover/tubesheet: full OD disc, **no tube holes** for tubesheets;
- stud: full shank diameter over the entire length;
- nut: estimated `1.55 × d³` volume.

This is reasonable for early estimating but not for lifting, foundation or freight release without checking. Example: the NPS 36 CL300 Series A pair weight is 990.4 kg with the verified OD 1,270 mm; the old workbook row gave 718.8 kg with OD 1,148 mm.

**Recommendation:** label all weights "estimated", and compare key lines with vendor or 3D-model weights.

### F-07 — INFO — Non-standard geometry is a screening rule, not an ASME VIII design

The label "ASME Sec VIII / TEMA" implies a code flange design. The workbook actually uses class-equivalent pressure, fixed allowable stresses and allowances, and a heuristic bolt count. It does not calculate gasket dimensions, effective gasket width, bolt loads `Wm1`/`Wm2`, flange moments, or tubesheet bending. The reconstructed non-standard rules reproduce the sample rows only; they are not a substitute for a code calculation.

**Recommendation:** keep this page for sizing studies. For final design, run ASME VIII Appendix 2 / TEMA calculations in a qualified tool and record the assumptions (design pressure, design temperature, corrosion allowance, gasket dimensions, allowable stresses, tube layout).

## 8. Impact on the sample BOM

The current default includes verified B16.47 data and the one-flange blind-cover stack. The later steps correct the remaining calculation rules. Changes in the last two rows are measured from the current default. Figures come from the app's regression tests.

| Basis | Total weight | Change |
| --- | ---: | ---: |
| Workbook R.01 as supplied (old B16.47 rows) | 25,877.3 kg | — |
| Verified B16.47 + blind-cover fix (current default) | 28,604.3 kg | +2,727.0 kg vs workbook |
| + SS fastener density | 28,611.1 kg | +6.8 kg vs current default |
| Full corrected basis* | 28,249.7 kg | −354.6 kg vs current default |

\* Also uses Group 2.2 pressure ratings for SS316 and the ASME hole rule for non-standard estimates. Because the reconstructed non-standard geometry uses hole diameter, the hole fix also slightly shrinks custom OD/BCD.

The verified lookup raises the sample by **+3,006.4 kg**, mostly from V-202 (+2,933.4 kg). N5 rises by 376.8 kg and N6 falls by 303.8 kg. The blind-cover fix removes **279.4 kg**. Together they give **+2,727.0 kg** vs workbook R.01. The largest remaining calculation error is the SS316 pressure rating group.

## 9. Suggested improvements

1. **Keep data provenance.** Record the ASME B16.47-2025 source, verification date and a review signature per data group. Recheck against the licensed edition at each revision.
2. **Add material group and design temperature.** Replace one fixed Group 1.1 rating row with a proper B16.5 rating table and user inputs. Include the flange material grade and bolting grade.
3. **Separate "estimate" from "code design".** Rename non-standard outputs as screening estimates. Issue final custom flanges only with an ASME VIII Appendix 2 / TEMA calculation.
4. **Add pipe schedule or actual bore.** Use real bore for flange weight and bore checks. Keep NPS × 25.4 as a reference diameter only.
5. **Make inputs data-driven.** Size, class and series lists should come from the selected standard; disable combinations without lookup rows and show why.
6. **Refine the weight model where it matters.** Subtract bolt holes, add hub/raised-face allowance, use thread stress area or vendor weights for studs, and add tubesheet perforation allowance when applicable.
7. **Keep regression anchors.** Retain the workbook example, the 7 unaffected BOM lines, the 3 corrected B16.47 lines, the 2 corrected blind-cover lines, the 132-row B16.47 reference fixture and the 108-row AWWA C207 reference fixture. Add at least one anchor per remaining lookup family and a review signature per data revision.
8. **Version exports.** Add calculation basis, revision, date and QA flag summary to CSV/print output so downstream users know which data and rules were used.

## 10. What the web app does with these findings

- Default calculations use the verified ASME B16.47-2025 and AWWA C207-18 rows and the one-flange non-standard blind-cover stack. AWWA C207 is selected by class letters B, D, E or F for standard sizes NPS 4–60 (Class F through NPS 48). The single example and the 7 unaffected BOM lines match workbook R.01; N5, N6, V-202, HX-101 Channel Cover and V-201 Top Body Flange use the corrected rules.
- The **Audit & QA** page records the resolved B16.47 replacement, AWWA C207 replacement, blind-cover fix and bolting check/torque method, lists the remaining findings with evidence, and shows the impact scenarios.
- BOM rows show **QA badges**, **bolt pitch / wrench clearance**, **assembly torque (N·m)** and **recommendation** columns. Verified B16.47 and AWWA rows and corrected blind covers no longer show the old high warnings.
- The **Standard Data** page marks all 132 ASME B16.47 and 108 AWWA C207 rows **Verified** and keeps the 109 B16.5 rows marked **Imported**.
- `tests/calc.test.js` locks the 7 unaffected lines, the 3 corrected B16.47 lines, the 2 corrected blind-cover lines, the 132-row B16.47 and 108-row AWWA fixtures, AWWA class ratings/FF facing, wrench/torque checks, the verified sample totals and the audit impact totals.
