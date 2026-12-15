# Validation Report & Final Handoff — Tabernacle of Moses 3D

Date: 2026-12-14 · Task: T13 (spec §Task T13 — Validation, testing, and
final handoff) · Scope: T00–T13 complete.

This report is the T13 deliverable: per-action results, the verification
numbers, and the completed / unverified / blocked lists required by spec
action 11. Nothing below is claimed beyond what was actually run.

## 1. Method

- **Build:** `npm run build` (Vite 5, Three.js r169). No lint or unit-test
  tooling exists in the project (package.json: dev/build/preview only);
  the in-app self-check (`?selfcheck=1`) is the test harness, as designed
  from T01.
- **Runtime verification:** headless Edge (`--headless --disable-gpu
  --use-angle=swiftshader`) against `vite preview` at `[::1]:4173`, using
  the documented retry recipe (≤4 attempts, unique `--user-data-dir`,
  keep first dump containing the marker). Every number in this report
  comes from a real run recorded in docs/implementation-log.md.
- **Data verification:** a Node script extracts every META note/refs/id
  from the seven structure modules and asserts verbatim presence, schema,
  first-wins lookups, and coverage in `src/data/objectData.js`
  (T11 harness, re-run after the T13 KI-13 change).

## 2. Action-by-action results

### Action 1 — Run the project using the documented start command
PASS. `npm run dev` / `npm run build` + `npm run preview` documented in
README.md (written in T13 — launch instructions were a gap before). The
preview server served the production build for every verification run
below.

### Action 2 — Automated checks / build / lint
PASS (build). `npm run build` green on the final code (24 modules,
705.56 kB bundle, 188.01 kB gzip). No lint/test scripts exist to run —
recorded, not silently skipped. The self-check + Node data-verify script
are the automated checks (actions 3–9).

### Action 3 — Console output for errors
PASS. main.js now captures `console.error` calls plus uncaught errors and
unhandled rejections from page load; the T13 block asserts the capture is
EMPTY: `consoleErrors: 0, consoleClean: true`. (SwiftShader emits GL
performance *warnings* in headless runs — environment noise, not app
errors; they are not console.error and do not affect the assertion.)
Additionally, the §4.5 error state was probed for real: a synthetic
ErrorEvent produces the on-page failure div (`errorState.divShown:
true`); the probe entry is removed from the capture afterwards.

### Action 4 — Dimensions and object counts vs the source audit
PASS.
- All seven builders' `matchesLayout` aggregated: court, tent, coverings,
  furnishings, holyPlace, mostHoly, veilScreen — **all true** (built
  counts/dimensions vs layout.js constants; the constants trace to the
  audit in docs/biblical-specification.md; per-builder counts are in the
  self-check JSON and the tracker's per-task rows).
- Explicit dimension arithmetic asserted in the T13 block
  (`explicitDimsAll: true`): court 100 × 50 cubits centered on the origin
  (Ex 27:9; 38:9); tent 30-cubit E–W run split 20 (Holy Place) + 10 (Most
  Holy) by the veil (derived split — U-5); tent centered N–S; altar
  5 × 5 × 3 cubits (Ex 27:1).
- Object counts (60 court posts, 48 boards, 96+4=100 sockets, 252 rings,
  12 loaves, 22 lampstand cups, …) were verified per task (T03–T09 rows)
  and remain green in every run since.

### Action 5 — Courtyard and tent orientation
PASS (`orientationAll: true`). Gate at the east court edge (+X,
`GATE.x === COURT_BOUNDS.maxX > 0`); north = −Z (ORIENTATION documentary
constants, U-6). The ark's westward placement inside the Most Holy Place
is INFERRED (U-7/KI-5) — it is checked as a placement relation below, not
claimed as explicit.

### Action 6 — Furniture placement
PASS (`placementAll: true`). Explicit relationships only:
- laver BETWEEN the tabernacle door and the altar (Ex 40:30 — explicit);
- showbread table + lampstand INSIDE the Holy Place (Ex 26:35; 25:23) on
  OPPOSITE sides of the central axis with equal offset ("over against" —
  the north/south assignment is convention, not stated);
- incense altar BEFORE the veil, inside the Holy Place (Ex 30:6 —
  explicit);
- ark INSIDE the Most Holy Place (Ex 25:22; 26:34 — explicit).

### Action 7 — Exterior / cutaway / orbit / first-person / panels / tour
PASS via the per-task blocks, aggregated in `t13.priorBlocks` (all true):
- orbit + first-person: the 13-leg scripted route (spawn → court → east
  gate → tent → Holy Place → Most Holy), blocked-into tests, exact exit
  restore (T10);
- cutaway + 5-layer peel + fire/flames/smoke/overlay hooks: hide/restore
  behavior + unknown-key rejection (T05–T09 hooks, T12 toggle UI);
- info panels: 19 objects, click/list/Escape lifecycle, highlight
  accounting, first-wins lookups (T11);
- guided tour: 14 stops in §3.5 order, camera transitions, per-stop
  highlight, pause/prev/next/exit, drag-cancel, restart (T12).

### Action 8 — Screenshots / browser views
PASS with an honest caveat. Three headless captures saved:
`docs/screenshots/t13-court.png` (218,954 B), `t13-cutaway.png`
(272,229 B), `t13-ark.png` (233,393 B) via `?shot=` presets (poses mirror
tour viewpoints — U-17 scene choices; a deterministic synchronous render
makes the captured frame preset-independent of RAF timing).
Per-view content verified programmatically with the `?shotprobe=1` DOM
sampler (8×8 framebuffer grid, same approach as the T02 pixelSample):
court 16 unique colors (lum 49–177), cutaway 21 (17–177), ark 37 (0–161)
— all non-degenerate and distinct.
CAVEAT: visual confirmation by a human/agent with image input was not
possible in this environment; the evidence above is what exists. Also
note the T02 `pixelSample` block samples the FIRST rendered frame (before
shot presets apply) — it is baseline evidence, not per-view evidence.

### Action 9 — Performance and responsive behavior
PASS. 30 synchronous renders average **7.9 ms/frame** under SwiftShader
(software) in headless Edge — a sanity gauge with a generous ceiling, NOT
a GPU benchmark (real-GPU frame rates were not measured; recorded under
unverified below). Responsive: the resize handler was exercised for real
— container forced to 800×600, `onResize()` tracked camera aspect (4:3)
and canvas pixels (floored width × pixelRatio, matching three r169
setSize), then restored exactly (`responsiveAll: true`).

### Action 10 — Documentation and task statuses
DONE. task-tracker.md (T13 row + notes; all rows VERIFIED),
implementation-log.md (T13 session entry), known-issues.md (KI-13 and
KI-14 closed; KI-9/KI-11 updated), uncertainties-and-inferences.md
(U-17 tour scene choices, added in T12), README.md (launch instructions +
controls + docs map), this report.

### Action 11 — Final report
This document.

## 3. Verification numbers (final build, headless run, attempt 1)

| Metric | Value | Status |
|---|---|---|
| drawCalls | 1230 | unchanged since T09 |
| triangles | 135762 | unchanged since T09 |
| sceneChildren | 12 (13 with one highlight open) | stable |
| materials | 19, catalogValid | green |
| contextLost | false | healthy |
| pixelSample (default view) | 16 colors, lum 49–177 | matches T02 baseline |
| T11 firstWinsLookup / objectCount | true / 19 | green |
| T12 stop order / walk 0→13 / toggles | true / true / true | green |
| T13 consoleClean / errorState / diagnostics / dims / orientation / placement / responsive / priorBlocks | all true | green |
| T13 perf | 7.9 ms/frame (SwiftShader) | sanity ok |
| Node data verify (T11 script, post-KI-13) | 73 notes / 72 defined ids / 72 claimed — ALL CHECKS PASSED | green |

Boolean-false scan across the whole self-check JSON returns only the
intended falses: `contextLost`, `highlightPresent` (text-only entry must
have NO highlight), `overlayDefaultVisible`, `overlayVisible` (D-6
overlay default hidden).

## 4. Debts resolved in T13

- **KI-14 (Lev 6:12–13 missing from source-verses):** Leviticus 6 fetched
  (ESV via biblehub, 23 verses) → `docs/source-verses/leviticus-6.md`;
  all six debt references synced (courtFurnishings META + note,
  objectData brazenAltar, tourContent stop 3, sceneControls ×2). The
  verbatim-note verify script re-run green.
- **KI-13 (dead META id `tentMiddleBar`):** deliberate decision — RE-TAG
  rather than delete: the middle-bar mesh now carries its own META entry
  (tent.js `addBar` gained an optional meta override), so the part-level
  click label is the precise Ex 26:28/36:33 note. objectData boards entry
  claims `tentMiddleBar` (72/72 applied ids; DEAD markers removed);
  verify-script assertions flipped and re-run green; the T11
  `firstWinsLookup` self-check assertion (which had encoded the dead-id
  state) was caught by the false-scan and updated.

## 5. Completed / unverified / blocked (spec action 11)

### Completed (all VERIFIED)
T00 source extraction · T01 scaffold + self-check harness · T02 materials
(19, validated) · T03 court · T04 tent frame · T05 coverings (5 layers,
dispute-labeled) · T06 court furnishings · T07 Holy Place furnishings ·
T08 Most Holy Place (+ D-6 overlay) · T09 veil + door screen · T10 orbit
+ first-person navigation · T11 info panels + objectData · T12 guided
tour + deferred toggle UI · T13 this validation + handoff.

### Unverified (honest list — not claimed)
1. **Manual browser interaction**: pointer-lock mouse-look feel,
   drag-to-look fallback, Esc-release behavior have no hand testing (the
   scripted route exercises the same code paths deterministically, but
   human feel/UX is untested — KI-9).
2. **Real-GPU performance**: all numbers are SwiftShader software
   rendering; frame rates on actual GPUs were not measured.
3. **Visual confirmation of the screenshots**: captured + pixel-probed,
   but no image-input verification was possible in this environment.
4. **Touch controls**: not implemented (spec-optional, "if practical" —
   KI-12 deferred; drag-to-look mitigates).
5. **KI-11 (renderer-stat delta under-explained)**: remains open as a
   diagnostic curiosity. T13 finding: in three r169 the shadow pass runs
   BEFORE `info.reset()`, so the baseline stats count the main pass only
   (shadow draws excluded) — recorded in known-issues. The T08/T09 delta
   decomposition was not achieved; the baselines have been stable and
   identical across every run since T09, and sceneChildren stays exactly
   12/13, so no stray scene content exists.
6. **Translation breadth**: Scripture labels cite ESV (single translation,
   documented); the one place a translation dispute matters (tachash,
   U-11/KI-2) is labeled disputed everywhere, and the T07 rings check
   (8 translations) is recorded in the tracker.

### Blocked
None. No task or verification step is blocked.

## 6. Handoff summary

The project is complete against the master prompt: 14 tasks (T00–T13) all
VERIFIED; build green; the self-check is a single URL
(`?selfcheck=1`) covering scene health, counts, dimensions, orientation,
placement, navigation, panels, tour, toggles, console cleanliness, error
state, performance sanity, and responsiveness. Every interpretive choice
is labeled (explicit / inferred / disputed) across code comments, UI
labels, and docs with shared D-/U-/KI- numbering; disputes (covering
order U-1, tachash U-11, tent-position margin U-4, ark placement U-7,
bar routing U-9, socket dims U-8, veil size U-3, peg positions U-15, tour
poses U-17, walk parameters U-16) are carried honestly and never resolved
silently. Source debt is zero (all cited passages incl. Lev 6 are in
docs/source-verses/). Work is uncommitted by design (no git repo; none
requested — KI-10). Launch instructions: README.md.
