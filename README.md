# KFA Flange Suite

Web application built from the attached workbook **“Flange & Fasteners Calculation_Summary & BOM_KFA_R.01.xlsx”**.

It gives you four pages in one screen:

| Page | What it does |
| --- | --- |
| **Quick Calculator** | Single-item flange and fastener selection, per joint. Same inputs and summary fields as workbook section 1–2. |
| **BOM Schedule** | Editable 12-line bill of materials from workbook section 3. Recalculates quantities, dimensions and weights as you edit. Exports CSV. |
| **Standard Data** | Searchable 349-row lookup table. ASME B16.5 rows come from the workbook `Std Lookup DB`; ASME B16.47 Series A/B rows are verified to ASME B16.47-2025, and AWWA C207 Classes B, D, E and F rows are verified to AWWA C207-18 (NPS 4–60, Class F through NPS 48). |
| **Audit & QA** | Independent review of the workbook calculations, data errors, sample impact and suggested improvements. |

## Live site

GitHub Pages: <https://kfa21.github.io/FLG/>

The `.github/workflows/pages.yml` workflow assembles `public/` and `src/` into `_site` and deploys it on every push to `main`.

## Run

No packages are needed. The project uses only Bun and browser-native JavaScript.

```bash
bun run start
```

Open **http://127.0.0.1:4173**.

To use another port:

```bash
PORT=8080 bun run start
```

On this Freebuff desktop, if `bun` is not on `PATH`, use:

```bash
"$FREEBUFF_BUN" run server.ts
```

## Test

```bash
bun test
```

The tests check:

- the single-item workbook example (dimensions, bolting, weights, and the corrected ASME hole);
- the N7 BOM line against all workbook columns, and N1–N4 weights against the workbook with corrected ASME hole diameters;
- the ASME B16.5 pressure-temperature table for all 45 material groups (1.1-1.18, 2.1-2.13, 3.1-3.17, 3.19), per-group temperature steps, interpolation, group-specific maximum temperatures and range limits, and the effect of design temperature on ratings and geometry;
- the optional design pressure check: PASS at or below the rating, CHECK with a high-priority note above it, material group and temperature dependence, AWWA class limits, input validation, and no change to geometry or weight;
- all 132 verified ASME B16.47 rows against a reference fixture extracted from ASME B16.47-2025 tables 32–42 and General Note (h);
- all 108 verified AWWA C207 rows against a reference fixture extracted from ANSI/AWWA C207-18 Tables 2, 3 and 4, plus AWWA class ratings and FF facing checks;
- the corrected sample lines N5, N6, N8, V-202 and the non-standard HX-101 Body Girth, HX-101 Channel Cover and V-201 Top Body Flange, and the sample totals: 19 joints, 556 studs, 1,112 nuts, 28,249.7 kg;
- database size (109 B16.5 + 132 B16.47 + 108 AWWA), bolt-count multiples and radial geometry;
- bolt pitch / wrench clearance checks, assembly torque and recommendations;
- audit correction scenarios and input validation.

## Project structure

```text
public/
  index.html      App shell, sidebar, dialog and toast
  styles.css      Responsive industrial UI; yellow inputs / green calculated cells
  app.js          Page rendering, routing, BOM editing, CSV export, QA dialog
src/
  calc.js         Single calculation engine used by UI and tests
  data.js         349 lookup rows: workbook B16.5 + verified B16.47-2025 and AWWA C207-18
  samples.js      Workbook example, BOM inputs, workbook and verified expectations
server.ts         Bun static server on 127.0.0.1
tests/
  calc.test.js    Regression and audit-rule tests
  b1647-reference.js  ASME B16.47-2025 reference values for all 132 rows
  awwa-reference.js   ANSI/AWWA C207-18 reference values for all 108 rows
AUDIT.md          Detailed calculation review and recommendations
```

## Calculation basis

The default mode uses workbook R.01 arithmetic with verified ASME B16.47 data, ASME B16.5 hole clearance and corrected non-standard rules:

- pressure ratings: ASME B16.5 at the design temperature from −29 to 538 °C, default 38 °C, with linear interpolation between table steps. The lookup covers all 45 ASME B16.5-2025 material groups: 1.1–1.18, 2.1–2.13, 3.1–3.17 and 3.19, for Classes 150, 300, 600, 900, 1500 and 2500. Groups 1.1 and 2.2 keep the earlier public metric compilation for the existing anchors; the other 43 groups use the ASME B16.5-2025 SI tables (bar converted to MPa, rounded to 0.01 MPa). Each group keeps its own temperature steps. Some groups stop below 538 °C (for example 2.3 at 454 °C, 2.8 at 399 °C, 3.10 at 343 °C); above that limit the lookup returns no rating. Class 400 and temperatures above 538 °C are not included. At 38 °C Group 1.1 carbon steel gives 1.96, 5.10, 10.21, 15.32, 25.53, 42.55 MPa and Group 2.2 SS316 gives 1.90, 4.96, 9.93, 14.89, 24.82, 41.37 MPa for Classes 150–2500. At 100 °C these fall to 1.77, 4.66, 9.32, 13.98, 23.30, 38.83 MPa and 1.62, 4.22, 8.44, 12.66, 21.10, 35.16 MPa. AWWA C207 working limits: Class B 0.593 MPa, Class D 1.207 MPa through NPS 12 and 1.034 MPa above NPS 12, Class E 1.896 MPa, Class F 2.068 MPa; AWWA limits do not vary with this temperature input;
- design temperature effect: 38 °C is the top of the −29 to 38 °C row and gives the highest ASME rating. Above 38 °C the rating falls. Standard flange OD, BCD, thickness and bolting stay fixed; standard blind cover thickness and non-standard geometry and weight follow the lower pressure. All sample lines stay at 38 °C;
- design pressure check: enter an optional design pressure in MPa on the Quick Calculator or a BOM line. The app compares it with the rating for the material group and design temperature. PASS means the design pressure is at or below the rating. CHECK means it is above the rating and adds a high-priority QA note. AWWA lines compare with the class working limit. A blank input skips the check. The design pressure input does not change geometry or weight;
- material density: 7,850 kg/m³ for A105 carbon steel and 7,930 kg/m³ for SS316, used for flanges, covers, studs and nuts;
- allowable bolt stress: 172.4 MPa for B7, 129.6 MPa for B8M Cl.2;
- gasket factors: spiral-wound RF/FF `m = 3.0`, `y = 69 MPa`; RTJ ring `m = 5.5`, `y = 179.3 MPa`;
- standard geometry: verified ASME B16.47-2025 rows for NPS 26–60, verified AWWA C207-18 rows for Classes B/D/E NPS 4–60 and Class F NPS 4–48, workbook rows for B16.5; RTJ adds 15 mm on ASME rows;
- AWWA C207 stud length: derived from the flange/cover/nut stack because the standard does not tabulate it;
- bolt-hole diameter: tabulated value for ASME B16.47 and AWWA C207 rows; ASME B16.5 clearance `+1/8 in` through 2-1/4 in studs and `+1/4 in` above that for B16.5 rows and non-standard estimates;
- non-standard blind cover: one flange thickness + cover thickness + two nut heights + 18.3 mm allowance; flange pairs and tubesheet joints use two flange thicknesses;
- weights: annular flange disc + full-OD cover/tubesheet disc + stud shank + two estimated heavy-hex nuts, using `π = 3.1416` and component-wise rounding as in the sheet;
- bolt pitch / wrench clearance: pitch = `π × BCD / bolt qty`; heavy-hex nut width across flats = `1.6 × stud diameter`; check adjacent nut gap ≥ 12.7 mm and radial nut-to-OD clearance ≥ 3.2 mm. The BOM shows a recommendation when the check needs action;
- assembly torque: `T = K × F × d` with `K = 0.20` and `F = bolt allowable stress × tensile stress area` (UNC coarse thread). This is a screening estimate; confirm actual nut factor, tooling and tightening procedure.

The workbook file available for this project was the extracted sheet content, not the original VBA/JS source. Non-standard rules were reconstructed to reproduce both sample rows (HX-101 and V-201). They are screening estimates, not ASME VIII Appendix 2 flange designs.

## Important use limits

- Read **AUDIT.md** or the in-app **Audit & QA** page before using results.
- The ASME B16.47 Series A/B rows were replaced with values from ASME B16.47-2025 tables 32–42 and General Note (h). Confirm against your licensed copy and project specification before fabrication.
- Because verified B16.47 data, the blind-cover stack fix, SS316 Group 2.2 / 7930 kg/m³ and ASME B16.5 hole clearance are now the default, eleven sample lines differ from workbook R.01 in at least one column. N1–N4 differ in the hole column only and keep the workbook weights. N5, N6, N8, V-202 and the non-standard lines change weights; only N7 matches every workbook column. The sample total is 28,249.7 kg, compared with 25,877.3 kg in the workbook.
- The design pressure input is only a check against the selected rating. It does not resize the flange or cover. For non-standard items, change the pressure class, material or temperature to change the geometry.
- The material pair inputs still select Group 1.1 for carbon steel and Group 2.2 for SS316. The other 43 ASME B16.5 groups are in the lookup table (`src/pressure-ratings.js`) and the exported lookup function, but they do not yet have material density and allowable-stress data or a selector in the UI. The added groups come from the ASME B16.5-2025 SI tables; confirm the project edition. Class 400 ratings are not stored.
- The sample stays at the default 38 °C rating basis. This is the highest ASME B16.5 rating row, not a typical hot-service rating. At 200 °C, Group 1.1 Class 300 falls from 5.10 to 4.38 MPa and Group 2.2 Class 300 falls from 4.96 to 3.57 MPa. At 500 °C the Class 300 values are 1.18 and 2.82 MPa. Check the expected metal temperature before use. The temperature table covers only Groups 1.1 and 2.2 and comes from a public compilation of ASME B16.5 metric tables (2013–2020 editions); confirm the project edition. Carbon steel has a graphitisation concern above about 425 °C.
- AWWA C207 uses the tabulated NPS values from 4 to 60 only. Class F stops at NPS 48. AWWA C207-18 was used because it is the publicly verified edition; confirm against the project's licensed current edition.
- AWWA flange ID is not stored in the lookup row; the app uses NPS × 25.4 mm as the reference bore for weights. Confirm the ordered flange ID for NPS 26 and larger.
- Wrench clearance uses an approximate nut width across flats (`1.6 × stud diameter`) and screening thresholds. Confirm actual nut dimensions and tool access. Assembly torque is a screening value based on `K = 0.20` and bolt allowable stress; it is not a tightening procedure.
- Weights are approximate solid-body estimates, not vendor weights.
- Edits to the BOM are stored in this browser only (`localStorage`). Use **Export CSV** to keep a copy.

## BOM editing

- Input cells are amber; calculated cells are pale green.
- Change a value and press Tab or click out of the field to recalculate.
- **Add line** appends a default NPS 24 Class 300 pair.
- Duplicate / delete buttons are at the right end of each row.
- Click a **QA badge** to see the flags, bolt-pitch check, torque basis and recommendations for that line.
- The BOM has **Design p. MPa** input and **Pressure check** (PASS/CHECK) columns, plus **Bolt pitch / wrench clearance**, **Assembly torque N·m / stud** and **Recommendation** columns.
- **Reset sample** restores the 12 workbook lines.
