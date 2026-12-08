# The Tariff Lab

A classroom-ready, dependency-free website for a 60-minute AP Microeconomics Topic 2.9 lesson on international trade and public policy.

## What is included

- Seven chapters following a **Predict → Experiment → Explain** routine.
- Student mode with sequential navigation, automatic local saving, chapter-end feedback, and corrections.
- Teacher mode with unrestricted navigation, answer guides, projection controls, and a standalone reusable simulator.
- A 20-point automatically graded investigation. The first submitted response and first-attempt score are immutable; corrected responses are stored separately.
- A separate 10-point bicycle FRQ for paper graphing and teacher review.
- A printable US Letter report containing scores, first and corrected responses, the completed steel tariff graph, votes, recommendation, and FRQ responses.
- JSON export/import for moving or recovering progress.
- Local illustrations extracted from the instructor-supplied PowerPoint, plus original stakeholder portraits. The market model generates every economics graph as SVG.

## Run locally

The site uses browser modules, so serve the folder rather than opening `index.html` directly.

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

No installation, API key, account, network connection, or build step is required.

## Test

Node 18 or later is sufficient:

```sh
node --test
```

If npm is available, `npm test` runs the same command.

The tests verify every row of the approved validation table, revenue maxima, prohibitive tariffs, and exporting markets. They also check that the areas of the rendered welfare polygons equal the calculated surpluses, tariff revenue, and deadweight loss across 231 market scenarios. Source checks cover relative paths, chapter structure, scoring separation, print styles, and progress recovery controls.

## Mathematical model

Domestic steel supply and demand:

```text
Ps = 750 + 12.5Q       Qs = 0.08(P − 750)
Pd = 2250 − 12.5Q      Qd = 0.08(2250 − P)
```

The domestic equilibrium is `$1,500` and `60` tons. The default world price is `$1,000`.

For an importing country:

```text
Pt = min(Pw + t, Pe)
Mt = max(0, Qd − Qs)
GR = t × Mt
CS = ½(2250 − Pt)Qd
PS = ½(Pt − 750)Qs
TS = CS + PS + GR
DWL = free-trade TS − tariff TS
```

The graph, all shaded regions, displayed quantities, welfare totals, and revenue curve use this one model in `js/model.js`.

| Tariff | Price | Qs | Qd | Imports | Revenue | DWL |
|---:|---:|---:|---:|---:|---:|---:|
| $0 | $1,000 | 20 | 100 | 80 | $0 | $0 |
| $100 | $1,100 | 28 | 92 | 64 | $6,400 | $800 |
| $200 | $1,200 | 36 | 84 | 48 | $9,600 | $3,200 |
| $250 | $1,250 | 40 | 80 | 40 | $10,000 | $5,000 |
| $300 | $1,300 | 44 | 76 | 32 | $9,600 | $7,200 |
| $400 | $1,400 | 52 | 68 | 16 | $6,400 | $12,800 |
| $500 | $1,500 | 60 | 60 | 0 | $0 | $20,000 |

## Classroom use

1. Project Teacher mode for the opening vote and demonstrations.
2. Students enter Student mode on their own devices, complete each chapter, and correct mistakes after feedback.
3. Students draw FRQ parts (a), (c), and (e) on paper and enter all requested calculations/explanations online.
4. On the Results screen, students print or save the report as PDF for Schoology and submit the paper graph separately.

| Class time | Activity |
| --- | --- |
| 0–5 min | Registration and opening vote |
| 5–10 min | Autarky |
| 10–18 min | Imports and exports |
| 18–30 min | Tariff missions |
| 30–40 min | Surplus and deadweight loss |
| 40–44 min | Quotas |
| 44–49 min | Congressional decision |
| 49–58 min | Independent bicycle FRQ |
| 58–60 min | Print or save the report |

Teacher mode includes a standalone simulator and a printable $300 steel tariff graph. Open Chapter 7 and select **Show scoring key** to print the bicycle FRQ and its rubric. The student report leaves space for the teacher’s FRQ grade.

Student progress is stored only in that browser's `localStorage`. Clearing browser data erases it unless the student first exports a JSON backup. Teacher mode is not a secure test environment; a static website cannot prevent students from opening it or inspecting source code.

## GitHub Pages

1. Put the contents of this folder at the repository root (or in a `/docs` folder).
2. Commit and push the files.
3. In repository **Settings → Pages**, choose **Deploy from a branch** and select the relevant root or `/docs` folder.

All paths are relative and `.nojekyll` is included, so no code changes are required. Live classroom site: [The Tariff Lab](https://dobrien-lab.github.io/tariff-lab/).

## Source layout

```text
index.html            Application shell
styles.css            Responsive, accessible, and print styling
js/model.js           Economic equations and validation data
js/app.js             Lesson, simulator, scoring, storage, and reporting
assets/               PowerPoint illustrations and original stakeholder portraits
tests/                Model and source smoke tests
```
