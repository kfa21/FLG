# KFA Flange Suite

Web application built from the attached workbook **“Flange & Fasteners Calculation_Summary & BOM_KFA_R.01.xlsx”**.

It gives you four pages in one screen:

| Page | What it does |
| --- | --- |
| **Quick Calculator** | Single-item flange and fastener selection, per joint. Same inputs and summary fields as workbook section 1–2. |
| **BOM Schedule** | Editable 12-line bill of materials from workbook section 3. Recalculates quantities, dimensions and weights as you edit. Exports CSV. |
| **Standard Data** | Searchable 255-row lookup table. ASME B16.5 and AWWA C207 rows come from the workbook `Std Lookup DB`; all ASME B16.47 Series A/B rows are verified to ASME B16.47-2025. |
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

- the single-item workbook example (dimensions, bolting, weights);
- the 7 BOM lines unaffected by the B16.47 and blind-cover corrections against the workbook columns;
- all 132 verified ASME B16.47 rows against a reference fixture extracted from ASME B16.47-2025 tables 32–42 and General Note (h);
- the corrected sample lines N5, N6, V-202, HX-101 Channel Cover and V-201 Top Body Flange, and the sample totals: 19 joints, 556 studs, 1,112 nuts, 28,604.3 kg;
- database size (109 B16.5 + 132 B16.47 + 14 AWWA), bolt-count multiples and radial geometry;
- audit correction scenarios and input validation.

## Project structure

```text
public/
  index.html      App shell, sidebar, dialog and toast
  styles.css      Responsive industrial UI; yellow inputs / green calculated cells
  app.js          Page rendering, routing, BOM editing, CSV export, QA dialog
src/
  calc.js         Single calculation engine used by UI and tests
  data.js         255 lookup rows: workbook B16.5/AWWA + verified B16.47-2025
  samples.js      Workbook example, BOM inputs, workbook and verified expectations
server.ts         Bun static server on 127.0.0.1
tests/
  calc.test.js    Regression and audit-rule tests
  b1647-reference.js  ASME B16.47-2025 reference values for all 132 rows
AUDIT.md          Detailed calculation review and recommendations
```

## Calculation basis

The default mode uses workbook R.01 arithmetic with verified ASME B16.47 data and one corrected stack rule:

- pressure ratings: ASME B16.5 Group 1.1 at 38 °C (1.96, 5.1, 10.21, 15.32, 25.53, 42.55 MPa);
- material density: 7,850 kg/m³ for A105 carbon steel, 7,930 kg/m³ for SS316;
- allowable bolt stress: 172.4 MPa for B7, 129.6 MPa for B8M Cl.2;
- gasket factors: spiral-wound RF/FF `m = 3.0`, `y = 69 MPa`; RTJ ring `m = 5.5`, `y = 179.3 MPa`;
- standard geometry and RF stud length: verified ASME B16.47-2025 rows for NPS 26–60, workbook rows for B16.5/AWWA; RTJ adds 15 mm;
- bolt-hole diameter: tabulated value for ASME B16.47 rows; workbook rule for other standard rows;
- non-standard blind cover: one flange thickness + cover thickness + two nut heights + 18.3 mm allowance; flange pairs and tubesheet joints use two flange thicknesses;
- weights: annular flange disc + full-OD cover/tubesheet disc + stud shank + two estimated heavy-hex nuts, using `π = 3.1416` and component-wise rounding as in the sheet.

The workbook file available for this project was the extracted sheet content, not the original VBA/JS source. Non-standard rules were reconstructed to reproduce both sample rows (HX-101 and V-201). They are screening estimates, not ASME VIII Appendix 2 flange designs.

## Important use limits

- Read **AUDIT.md** or the in-app **Audit & QA** page before using results.
- The ASME B16.47 Series A/B rows were replaced with values from ASME B16.47-2025 tables 32–42 and General Note (h). Confirm against your licensed copy and project specification before fabrication.
- Because the verified B16.47 rows and the blind-cover stack fix are now the default, five sample lines no longer match workbook R.01: N5, N6, V-202, HX-101 Channel Cover and V-201 Top Body Flange. The sample total is 28,604.3 kg, compared with 25,877.3 kg in the workbook.
- Weights are approximate solid-body estimates, not vendor weights.
- Edits to the BOM are stored in this browser only (`localStorage`). Use **Export CSV** to keep a copy.

## BOM editing

- Input cells are amber; calculated cells are pale green.
- Change a value and press Tab or click out of the field to recalculate.
- **Add line** appends a default NPS 24 Class 300 pair.
- Duplicate / delete buttons are at the right end of each row.
- Click a **QA badge** to see the flags and key values for that line.
- **Reset sample** restores the 12 workbook lines.
