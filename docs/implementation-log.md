# Implementation Log — Tabernacle 3D

Chronological record of what was done, what was verified, and what remains.
Status vocabulary: NOT_STARTED / IN_PROGRESS / BLOCKED / IMPLEMENTED / VERIFIED.

## 2026-12-13 — Session start

### Environment verification (VERIFIED)
- node v20.19.5, npm 10.8.2, git 2.56.1, Python 3.13.14 — all present.
- Edge at `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`
  available for headless screenshot verification (T13).

### Scripture extraction (IMPLEMENTED — content verified, not audited as a whole)
- 19 chapter files in `docs/source-verses/` (12 core + 7 cross-reference):
  exodus-16/25/26/27/28/29/30/35/36/37/38/40, leviticus-16/24, numbers-3/4/17,
  1_kings-8, hebrews-9.
- Source: ESV text via biblehub (fetched 2026-12-13); full chapters, footnote
  spans stripped, chapter footnotes cut at `mainfootnotes`.

### Verification reads (VERIFIED — these passages were read directly from the
extracted files and confirmed):
- Altar 5×5×3, horns one piece, bronze overlay, grating + 4 rings, poles
  (Ex 27:1–8; 38:1–7).
- Court 100×50, hangings 5 high, post counts 20+20+10+6 = 56 + 4 gate
  (Ex 27:9–18; 38:9–19).
- Boards 20+20+6+2 corner, 10 high × 1.5 wide, 100 silver sockets, bars
  5+5+5 + end-to-end middle bar (Ex 26:15–29; 36:20–34; 38:27).
- Veil: 4 pillars gold-overlaid, gold hooks, 4 silver bases (26:31–32) —
  **correction made**: hooks are gold, not silver.
- Door screen: 5 pillars gold-overlaid, gold hooks, 5 bronze bases
  (26:36–37; 36:37–38).
- Coverings: 10 linen 28×4 + cherubim, 11 goats' hair 30×4, rams' skins,
  tachash, goatskins; 26:9 doubled front, 26:12 half back, 26:13 1-cubit
  overhangs (Ex 26:1–14; 36:8–19).
- Ark 2.5×1.5×1.5, rings on four feet, poles remain (25:10–15; 37:1–9);
  mercy seat 2.5×1.5, cherubim facing each other + mercy seat, wings up
  (25:17–22; 37:6–9).
- Incense altar 1×1×2, horns one piece, gold rings under molding
  (30:1–6; 37:25–28).
- Table 2×1×1.5 north, 12 loaves two rows of six + frankincense
  (25:23–30; 37:10–17; Lev 24:5–9); lampstand south (40:24); altar at tent
  entrance (40:29); basin between tent and altar (40:30).
- Access rules (Lev 16:1–4, 11–15, 29–34; Heb 9:6–8); ark contents nuance
  (Heb 9:4 vs 1 Kgs 8:9; Num 17:10; Ex 16:32–34).
- Transport covering order (Num 4:5–11) — used for the disputed-stack
  discussion only.

### Research (VERIFIED via web, recorded here for audit)
- Covering arrangement confirmed disputed (Biblica Analytica tabernacle
  page; BiblicalTraining). No source claims certainty → scene labels it
  disputed (U-1, U-11).
- Bar routing consensus (Ellicott's via openbible): bars hold boards, rings
  on boards, middle bar end-to-end; routing inferred (U-9).

### Deliverables written this session (IMPLEMENTED — content pending review)
- docs/biblical-specification.md
- docs/dimensions-and-counts.csv
- docs/uncertainties-and-inferences.md
- docs/biblical-decisions.md
- docs/known-issues.md
- docs/task-tracker.md
- docs/implementation-log.md (this file)

### Not yet done
- T01 onward (scaffold, layout module, structures, …). See task-tracker.md.
- No code exists yet; no tests run; nothing committed (no git repo).

## 2026-12-13 — T01: project scaffold + central layout module

### Files created (IMPLEMENTED)
- `src/config/layout.js` — rewritten cleanly from scratch after the first
  draft failed (syntax error, stale derivations). Contains: CUBIT_METERS=
  0.4572 + `cubits()` helper; orientation constants (U-6); court bounds
  centered at origin; GATE; BOARD_COUNTS / SOCKETS / BARS; TENT_ANCHORS
  (west face −20.574, door −6.858, veil −16.002, room centers −18.288 /
  −11.430, inner-face offsets per U-13); furnishings (altar −3.429, basin
  −5.715, table/lampstand z=∓3.429, incense altar −15.088, ark −19.317);
  `evenPositions()` post helper (explicit counts; superseded in T03 by
  `centeredPositions()`, U-12 spacing);
  COLLIDERS boxes for T09.
- `src/main.js` — appends the renderer canvas to `#app` (index.html
  provides a div, not a canvas), minimal HUD, resize wiring, exposes
  `window.__tabernacle` / `__tabernacleReady`, and a `?selfcheck=1`
  DOM diagnostic (context health, draw stats, 8×8 framebuffer pixel sample).
- `src/scene/SceneManager.js` — renderer + soft shadows, perspective camera,
  OrbitControls, hemisphere + directional light, desert ground + court
  floor, translucent hanging/gate placeholders, tent massing box + veil
  plane marker, altar/laver placeholders — all positioned from layout.js.

### Verification (VERIFIED 2026-12-13)
- `npm run build`: **passes** (vite 5.4.21; 8 modules; ~495 kB bundle).
- Headless Edge (`--headless`, SwiftShader ANGLE) against `vite preview`,
  `?selfcheck=1 --dump-dom`:
  `SELFCHECK {"ready":true,"contextLost":false,"drawCalls":19,
  "triangles":252,"sceneChildren":15,"pixelSample":{"grid":"8x8",
  "uniqueColors":13,"minLuminance":56,"maxLuminance":177}}`
  → WebGL context healthy, scene drawn, framebuffer non-uniform (not a
  blank/black frame). A 167 KB screenshot was also captured earlier, but
  this agent cannot visually inspect images — the self-check numbers above
  are the evidence, not the screenshot.
- Ops note: a preview server spawned by a timed-out background shell had
  survived its wrapper and held port 4173 (IPv6 `::1` only, which the first
  IPv4 readiness probe missed); killed (PID 16112), restarted clean.

### Docs synced (this session)
- task-tracker.md: T01 → VERIFIED.
- uncertainties-and-inferences.md: U-5 rewritten to the final layout values
  (stale "~6 m / further east" text removed — it also contradicted 40:30);
  U-13 added (board thickness / inner-face offsets, referenced by layout.js).
- known-issues.md: KI-9 updated (self-check exists; no test suite yet).

### Current state
- Project builds and renders headlessly. Next: T02 materials library.
- Still nothing committed (no git repo; none requested).

## 2026-12-13 — T02: materials library

### Files (IMPLEMENTED)
- `src/materials/materials.js` (new) — single module owning every scene
  material. 16 materials: bronze; goldSolid (25:17, 25:31); goldOverlay
  (25:10–11, 30:1–3, 26:29–38); silver (27:17, 26:32, 38:27); acaciaWood
  (25:10, 26:15); linenWhite (26:1); techeletBlue / argamanPurple /
  shaniScarlet (needlework yarns — hue artistic, INFERRED);
  needleworkMixed (single-plane stand-in until T03/T09 real weaving);
  goatsHair (26:7); ramsSkinsDyedRed (26:14); tachash (26:14 — metadata
  DISPUTED per U-11/KI-2, neutral color, no translation claim);
  goatsSkins (26:14); groundSand / courtEarth (INFERRED — the text never
  states a ground or court-floor material; no marble anywhere in range).
  Each material: `userData.biblical = {id, refs[], certainty, note}` for the
  T11 info panels. `materialCatalog()` returns a serializable catalog;
  `catalogIsValid()` enforces refs-array + allowed-certainty + non-empty note.
  Certainty constants exported as `CERTAINTY` (explicit/inferred/disputed).
- `src/scene/SceneManager.js` — rewritten: placeholder builders now consume
  `createMaterials()`; zero inline materials remain. Court-hanging
  placeholders use linenWhite clones (translucent); gate-screen and veil
  markers use needleworkMixed clones.
- `src/main.js` — self-check extended with `materials: {count, catalogValid,
  ids}` so library schema health is verified at runtime, not just at build.

### Verification (VERIFIED 2026-12-13)
- `npm run build`: **passes** (vite 5.4.21; 9 modules; ~500 kB bundle).
- Headless Edge self-check (`?selfcheck=1 --dump-dom`) against the same
  preview server (node PID 3836, ::1:4173):
  `SELFCHECK {"ready":true,"contextLost":false,"drawCalls":19,
  "triangles":252,"sceneChildren":15,"pixelSample":{"grid":"8x8",
  "uniqueColors":13,"minLuminance":66,"maxLuminance":177},
  "materials":{"count":16,"catalogValid":true,"ids":[bronze, goldSolid,
  goldOverlay, silver, acaciaWood, linenWhite, techeletBlue, argamanPurple,
  shaniScarlet, needleworkMixed, goatsHair, ramsSkinsDyedRed, tachash,
  goatsSkins, groundSand, courtEarth]}}`
  → all 16 materials pass schema validation in the running app; scene still
  healthy (draw/triangle counts unchanged as expected — T02 changes styling,
  not geometry; luminance range shifted slightly with new material params).

### Honesty notes
- Tachash: never claims a translation; DISPUTED metadata attached (U-11).
- Needlework hues (blue/purple/scarlet) labeled INFERRED — the text names
  the yarns, not pigments.
- Court floor explicitly noted as having NO textual basis (no marble).

### Current state
- Builds + renders headlessly with validated material library.
- Next: T03 court (posts, hangings, gate screen, bases — real geometry).
- Still nothing committed (no git repo; none requested).

## 2026-12-13 — T03: court structures (posts, bases, hangings, gate screen, pegs)

### Files (IMPLEMENTED → VERIFIED this entry)
- `src/structures/court.js` (new) — `buildCourt(materials)` returns
  `{group, diagnostics}`. Bronze base/shaft posts with silver capital,
  fillet, and hook; fine twined linen hangings, ONE continuous curtain per
  side (south/north/west + 2 east gate-side sections = 5 planes, set just
  inside the post line — inferred); gate screen as a striped needlework
  canvas texture (colors explicit blue/purple/scarlet + linen; stripe
  pattern inferred) on 20 × 5 cubit span between the 4 gate pillars;
  tapered bronze pegs leaning against each post base on the court-interior
  side (U-15 — count/dims inferred, bronze explicit 27:19; 38:20). Every
  mesh carries `userData.biblical` metadata (T11-ready) sourced from a
  `META` table citing verse refs + certainty + uncertainty IDs.
  `diagnostics` reports postsBuilt per side + total, basesBuilt, pegsBuilt,
  hangingsBuilt, gateScreen dims/pillars, and `matchesLayout` comparing
  every built count against `COURT_POSTS`.
- `src/config/layout.js` — post total corrected 56 → 60 with new
  `hangingSubtotal: 56` field (56 hanging + 4 gate; totals are derived
  arithmetic, never stated in the text); `COURT_PEG` block added
  (onePerPost, length 0.5c, radius 0.06c, 45° tilt); dead `evenPositions()`
  removed; header uncertainty range extended to U-15.
- `src/scene/SceneManager.js` / `src/main.js` — `_addCourt()` consumes
  `buildCourt`; HUD text and comments corrected to 60 posts; self-check
  already surfaces `out.court` diagnostics.

### Post-count audit (the 56 → 60 correction)
- Per-side counts explicit: 20 S + 20 N + 10 W + 3+3 E sections = 56
  hanging posts/bases (27:10–15; 38:10–15, 17). Gate screen: "four pillars
  with their four bases" (27:16; 38:19) → 60 total posts and bases.
  Neither subtotal nor total is stated anywhere in the text — labeled
  derived in docs. Stale "56 total" claims fixed in
  biblical-specification.md, task-tracker.md, implementation-log.md (this
  entry), and the CSV; hanging-bases CSV row stays 56 (correct subtotal).
- Peg verses verified in source files: 27:19 ("all the pegs of the court,
  shall be of bronze"); 38:20 ("all the pegs for the tabernacle and for the
  court all around were of bronze"); inventory 38:31; cords 3:37; 4:32.

### Verification (VERIFIED 2026-12-13)
- `npm run build`: **passes** (vite 5.4.21; 10 modules; ~507 kB bundle).
- Headless Edge self-check (`?selfcheck=1 --dump-dom`) against the running
  preview server (::1:4173):
  `{"ready":true,"contextLost":false,"drawCalls":369,"triangles":16028,
  "sceneChildren":10,"pixelSample":{"grid":"8x8","uniqueColors":13,
  "minLuminance":66,"maxLuminance":177},"materials":{"count":17,
  "catalogValid":true,...},"court":{"postsBuilt":{"south":20,"north":20,
  "west":10,"eastSouth":3,"eastNorth":3,"gate":4,"total":60},
  "basesBuilt":60,"pegsBuilt":60,"hangingsBuilt":5,"gateScreen":
  {"lengthM":9.144,"heightM":2.286,"pillars":4},"matchesLayout":true}}`
  → built counts equal layout constants on every axis (`matchesLayout`
  flipped from false → true after the 60-total correction); gate screen
  measures exactly 20 × 5 cubits (9.144 m × 2.286 m); 17 materials valid;
  framebuffer non-uniform. Geometry counts are text evidence; no visual
  image inspection was performed or claimed.

### Honesty notes
- Post height and all fitting dimensions inferred (U-14 — newly documented).
- Peg count/positions/dimensions inferred (U-15 — newly documented); only
  the bronze material is explicit. Tent pegs arrive with T05.
- Curtain placement inside the post line inferred (U-12); stripe pattern on
  the gate screen inferred; yarn hues inferred.

### Current state
- Court complete: 60 posts + 60 bases + 60 pegs + 5 hangings + gate screen,
  all counts verified headlessly against layout constants.
- Next: T04 tent frame (48 boards, 100 sockets, bars, corner frames).
- Still nothing committed (no git repo; none requested).

## 2026-12-13 — T04: tent frame (48 boards, 96 wall sockets, 16 bars, rings)

### Files created / changed
- `src/structures/tent.js` — NEW builder following the T03 court.js pattern:
  header honesty block, META scripture table, shared geometries, `makeBoard`
  (acacia slab + 2 silver socket collars with per-side `userData.biblical`
  metadata: explicit refs 26:15–16/26:19/36:20–24 + inferred dimensions).
  48 boards (20 south + 20 north + 6 west straight + 2 angled corner boards,
  D-3: face center pulled inward by ½ board width along the corner diagonal
  so face ends land on the adjacent face planes); 96 wall sockets; 16 bars
  (5 south + 5 north + 5 west + 1 middle); 252 rings (230 side + 20 middle +
  2 corner-joining at the topmost level, 36:29); corner-board overlap with
  neighbors modeled in COLLIDERS.
- `src/config/layout.js` — comment-only fixes (values were already correct):
  socket-count comment now states 2-per-board is EXPLICIT (26:19/21/25;
  36:24/26/30), only the 96+4=100 reconciliation inferred (U-8/D-2); stale
  annotations corrected: face z ∓2.286 (was ∓4.572), inner-face z ∓1.829
  (was ∓4.115), table/lampstand z ∓1.143 (was ∓3.429).
- `src/scene/SceneManager.js` — `_addTent()` wires `buildTent()`, stores
  `tentDiagnostics`, keeps the translucent veil marker for T09.
- `src/main.js` — HUD + selfcheck now emit `out.tent`.

### Doc corrections (all verified against docs/source-verses/)
- D-2 rewritten: the old text quoted 26:19 as "twenty sockets under ten
  silver sockets" — that verse text does not exist. ESV actually says "forty
  bases … under the twenty frames, two bases under one frame" (26:19; 26:21;
  26:25; 36:24/26/30). 38:27 = "a hundred bases for the hundred talents, a
  talent a base"; 38:28 is hooks/capitals/fillets, NOT sockets. 2-per-board
  is explicit for every wall frame; only the 100-total reconciliation (96 +
  4 veil bases, 26:32) is arithmetic inference. Same correction applied to
  biblical-specification.md §4, CSV line 23, U-8.
- U-8 reworded: distribution explicit; socket/tenon DIMENSIONS remain
  inferred (collars 0.6×1.4×0.4 c; tenons at ¼/¾ board width).
- U-9 reworded to the implemented scheme: side bars outside boards at
  odd-twelfth heights {1,3,5,7,9}/12; middle bar full 30-cubit length just
  outside south boards at half height 2.286 m; corner passage disputed.
- U-13 + U-5 stale z-figures corrected (∓1.829, ∓1.143). NOTE: the T01
  entry above recorded "table/lampstand z=∓3.429" — stale annotation; the
  formula always computed ∓1.143. Log entries are kept as written; this is
  the correction of record.
- task-tracker.md T04 acceptance string fixed: middleBarHeightM = 2.286 m
  (half of 10 cubits, explicit 26:28 "halfway up"; 36:33). The old
  1.3716 (3 cubits) had no textual basis.

### Verification (VERIFIED 2026-12-13)
- `node --check src/structures/tent.js`: passes. `npm run build`: **passes**
  (benign >500 kB chunk warning only).
- Headless Edge self-check (`?selfcheck=1 --dump-dom`, fresh user-data-dir)
  against preview ::1:4173:
  `out.tent` = boardsBuilt {south:20, north:20, west:6, corner:2, total:48},
  socketsBuilt:96, barsBuilt {south:5, north:5, west:5, middle:1, total:16},
  ringsBuilt {side:230, middle:20, cornerJoin:2, total:252},
  middleBarHeightM:2.286, **matchesLayout:true**; court still
  matchesLayout:true; materials 17/catalogValid:true; ready:true,
  contextLost:false, drawCalls:780, triangles:99024, pixelSample 13 unique
  colors. Text evidence only; no visual image inspection performed.

### Honesty notes
- Corner-board geometry (D-3) and ring/socket/bar dimensions are inferred
  scene choices, labeled in code and docs; the middle bar's corner passage
  is disputed (U-9) and unresolved.
- Corner boards overlap their neighbors slightly by design (face-plane
  landing); collision bounds model it.

### Current state
- Tent frame complete and verified: 48 boards + 96 sockets + 16 bars +
  252 rings; all counts equal layout constants (matchesLayout true).
- Next: T05 coverings — 4 nested shells in D-10 order (goats-hair → rams'
  skins → tachash → goatskins), peel UI hooks, plus tent pegs/cords.
- Still nothing committed (no git repo; none requested).

## 2026-12-13 — T05: coverings (five-layer stack, clasps, tent pegs/cords)

### Files created / changed
- `src/structures/coverings.js` — NEW builder following the T03/T04
  pattern: header honesty block, META scripture table, `buildCoverings(
  materials)` returns `{group, diagnostics}`. Scene stack
  (innermost → outermost):
  - Linen tabernacle: ten curtains 28×4c (explicit 26:2; 36:8), flat-roof
    drape model (INFERRED U-2: 28-c run centered in the 30-c span; each
    4-c breadth gathered into a 1-c strip across the 10-c span), 50 gold
    clasps (explicit 26:6).
  - Goat-hair tent: ridge +0.5c over the wall top, eave −1.5c, 1-c side
    overhangs (explicit 26:13), front flap 2c wide (door-covering
    FUNCTION INFERRED U-3 — 26:9 never mentions the door), back panel
    0.5c deep (26:12 half-curtain explicit; depth inferred), 50 bronze
    clasps (explicit 26:11) along the ridge seam.
  - Three outer shells (rams' skins dyed red → tachash → goatskins),
    each 4 meshes (2 roof slopes + 2 gable triangles), stepped outward
    0.35c per layer (INFERRED); ORDER DISPUTED (U-1 — Num 4:6–11
    transport order only, never claimed as the reconstruction); tachash
    translation never claimed (U-11/KI-2).
  - 22 tent pegs (bronze — explicit 38:20 family; count/dims INFERRED
    U-15) + 22 cords (material INFERRED), one per goat-hair curtain
    breadth along each side overhang.
  Every mesh carries `userData.biblical` (T11-ready). `diagnostics.door`
  reports the east entrance plane: no east-face panel besides the 2c
  flap, so the plane is open from the ground up to 3.429 m at
  x = eastFaceX (−6.858).
- `src/scene/SceneManager.js` — `_addCoverings()` wiring; stores
  `coveringsGroup`; new `setCoveringLayerVisible(layerKey, visible)`
  peel/reveal hook over named subgroups `coverings.linenTabernacle |
  goatsHairTent | ramsSkins | tachash | goatskins` (full UI arrives
  T11/T12).
- `src/main.js` — self-check emits `out.coverings` plus a behavioral
  `out.revealHook` block (hide tachash → visible false → restore → true;
  unknown key rejected).
- `src/config/layout.js` — comment-only fix: 26:9 does not mention the
  door; the door-covering function is INFERRED (U-3), the fold DISPUTED
  (U-2).

### Scripture honesty corrections (this session)
- U-2 quote fixed: ESV 26:9 reads "the sixth curtain you shall double
  over at the front of the tent" — the previously recorded wording
  ("the fifth curtain shall cover the door of the tent") was not ESV
  text and the verse never mentions the door. Same claim corrected in
  `layout.js` comments and `biblical-specification.md` §5, which also
  now describes the five-layer stack (was "four-layer shell") and drops
  the unsupported "5-cubit door screen" figure (no dimensions for the
  tent door screen exist in the text — CSV line 32 unchanged).

### Verification (VERIFIED 2026-12-13)
- `npm run build`: **passes** (benign >500 kB chunk warning only).
- Headless Edge self-check (`?selfcheck=1 --dump-dom`, fresh
  user-data-dir) against preview ::1:4173:
  `out.coverings`: linen {curtainStrips:10, goldClasps:50}; goatsHair
  {roofPanels:2, overhangPanels:2, frontFlaps:1, backPanels:1,
  bronzeClasps:50}; outerSkins 3 × {meshes:4, stepM 0.16002/0.32004/
  0.48006}; pegsBuilt:22; cordsBuilt:22; derivedTotals {totalCurtains:
  21, goldClasps:50, bronzeClasps:50}; **matchesLayout:true**.
  `out.revealHook`: {matched:true, hiddenOk:true, restoredOk:true,
  unknownKeyRejected:true}. Door report: planeX −6.858, flapWidthM
  0.9144 (2c), flapBottomM 3.429 — entrance open ground-to-3.43 m
  across the 2c strip. Court and tent still matchesLayout:true;
  contextLost:false; drawCalls:952; triangles:114306; pixelSample 13
  unique colors (frame non-uniform). Text evidence only — no visual
  image inspection performed or claimed.

### Honesty notes
- Layer order remains DISPUTED (U-1); tachash translation not claimed
  (U-11). The 21-curtain total (10+11) is derived arithmetic, never
  stated.
- Peg/cord count (22+22), tilt, and dimensions INFERRED (U-15 family);
  bronze explicit (38:20).
- Door-covering function of the doubled curtain INFERRED (U-3); the
  fold DISPUTED (U-2); the 2c door width INFERRED.
- The peel/reveal hook is verified behaviorally in the headless run;
  the user-facing peel UI arrives with T11/T12.

### Current state
- Coverings complete: five named layers + 22 pegs + 22 cords; every
  count equals layout constants; reveal hook works; entrance plane
  provably open below the flap.
- Next: T06 court furnishings (bronze altar + horns, lattice altar, Sea
  + 10 basins, gate hangings complete).
- Still nothing committed (no git repo; none requested).

## 2026-12-13 — T06: court furnishings (bronze altar, grating, fire, laver)

### Files created / changed
- `src/structures/courtFurnishings.js` — NEW builder following the
  T03/T04/T05 pattern: header honesty block, META scripture table,
  `buildCourtFurnishings(materials)` returns `{group, diagnostics}`.
  Subgroups: `furnishings.altar`, `furnishings.utensils`,
  `furnishings.altarFire`, `furnishings.laver`.
  - Altar: 5×5×3c explicit (27:1–2; 38:1–2). Hollow — 4 side boards,
    0.25c thickness INFERRED (27:8 "hollow with boards" explicit;
    joinery/open top not described). Outer faces flush with the
    footprint; near face = door plane + 5-cubit walkway (U-5 derived).
  - Ledge: named explicitly as the net's landmark (27:5); the band
    (0.3c high, 0.1c overhang) is an INFERRED reconstruction.
  - Horns: 4 at the corners, "of one piece" (27:2; 38:2 — explicit);
    ~0.5c tapered square frusta INFERRED (U-10 — text silent).
  - Grating: bronze net band from HALF HEIGHT (explicit 27:5) up to
    the ledge underside; 40 vertical bars (10/side) + 8 rails, bar
    count/thickness INFERRED; 4 bronze rings at the net's corners
    (27:4 — explicit) on the pole lines (offsets inferred); 2 carrying
    poles, acacia overlaid bronze (27:6 — explicit; bronze surface
    modeled, core noted in metadata), 10c long on the N/S faces
    (count/length INFERRED).
  - Utensils: pots, shovels, basins, forks, fire pans — ALL BRONZE
    (27:3; 38:3; Num 4:14 — explicit); scene counts 2 each, east
    (approach) side placement INFERRED.
  - Fire: perpetual fire explicit (Lev 6:12–13 ESV). Flame cones +
    point light are a scene representation (INFERRED), in a named
    subgroup for the toggle hook, default ON.
  - Laver: ONE bronze bowl + ONE bronze foot (30:17–21; 38:8 —
    explicit singular; foot bronze explicit, from the women's
    mirrors). NO dimensions in the text — size DISPUTED (U-10/KI-4);
    placeholder r 0.75c / h 1.5c, proportions from later tradition
    (labeled inferred). Water disc = scene representation of the
    explicit washing function (30:18–21).
  Every mesh carries `userData.biblical`. `diagnostics.door` reports
  the axis facts for T10: door plane −6.858, laver center −5.715,
  laver↔door gap 0.8001 m, laver↔altar gap 0.8001 m, walkway 2.286 m
  (5c). No thresholds asserted.
- `src/scene/SceneManager.js` — `_addAltarPlaceholder()` and
  `_addLaverPlaceholder()` REPLACED by `_addCourtFurnishings()`;
  stores `furnishingsGroup` + `furnishingsDiagnostics`; new
  `setAltarFireVisible(visible)` hook (precedent:
  `setCoveringLayerVisible`); now-unused ALTAR/LAVER imports dropped.
- `src/main.js` — self-check emits `out.furnishings` plus a
  behavioral `out.fireHook` block (hide → false → restore → true,
  default-on recorded); HUD text updated for T06.
- `src/config/layout.js` — ALTAR constants extended earlier this
  task (all explicit/INFERRED-labeled): boardThicknessM, ledge,
  hornHeightM/hornBaseM/hornTipM, lattice, ring, poles, utensils.

### Scope wording reconciled (honesty)
- "Bronze lattice altar" in the old scope line = THE altar's own
  bronze grating/net (27:4–5 — explicit), NOT a second altar.
- "Sea + 10 basins" = Solomon's temple imagery (1 Kgs 7:23–39;
  2 Chr 4:6), not explicit tabernacle text. The tabernacle laver is
  ONE bowl + ONE foot (30:17; 38:8 — explicit singular); the plural
  "basins" in the scope wording maps to the altar UTENSILS' basins
  (27:3 — explicitly plural). Recorded in tracker Notes + CSV.
- "Gate hangings complete" was already satisfied by T03's gate
  screen; T06 verified presence only (court diagnostics unchanged).
- Placement direction: the laver stands BETWEEN the tabernacle door
  and the altar (40:30 — explicit), i.e. EAST of the tent door per
  U-5 — the old acceptance wording "west of door" was layout-inaccurate;
  layout.js was treated as authoritative and the wording corrected.

### Verification (VERIFIED 2026-12-13)
- `npm run build`: **passes** (benign >500 kB chunk warning only).
- Headless Edge self-check (`?selfcheck=1 --dump-dom`, fresh
  user-data-dir) against preview ::1:4173:
  `out.furnishings`: boardsBuilt:4, hornsBuilt:4, ledgeBuilt:true,
  latticeVerticalBars:40, latticeRails:8, ringsBuilt:4, polesBuilt:2,
  footprint 2.286×2.286 m, bodyHeightM 1.3716, hornTopM 1.6002;
  utensilsBuilt 2/2/2/2/2; laver {count:1, bowlRimRadiusM 0.3429,
  totalHeightM 0.6858, standHeightM 0.37719}; door {laverToDoorGapM
  0.8001, laverToAltarGapM 0.8001, walkwayDoorToAltarM 2.286};
  **matchesLayout:true**. `out.fireHook`: {matched:true, hiddenOk:true,
  restoredOk:true, defaultOn:true}. Regression: court/tent/coverings
  matchesLayout all true; revealHook still green; materials 17 valid;
  contextLost:false; drawCalls:1044; triangles:118326; pixelSample 14
  unique colors (frame non-uniform). Text evidence only — no visual
  image inspection performed or claimed.

### Honesty notes
- Horn height/shape, ledge dimensions, board thickness, lattice bar
  count/thickness, ring offsets, pole count/length, utensil counts and
  placement, laver proportions, and the water surface are all INFERRED
  or scene choices; each carries that label in `userData.biblical`.
  Explicit anchors: 5×5×3c altar, 4 horns one-piece, 4 rings, 2 poles,
  net halfway down under the ledge, all-bronze utensils, ONE laver with
  bronze foot, perpetual fire.
- Laver size remains DISPUTED/unknown (no text dimension); placeholder
  labeled as such everywhere (U-10/KI-4).
- Lev 6 is cited for the perpetual fire but is not yet in
  docs/source-verses/ (fetched set covers Lev 16 + 24) — add the chapter
  file in a docs sweep before T13.

### Current state
- Court complete and furnished: hangings + gate screen + altar + fire +
  utensils + laver; tent framed and covered; every count equals layout
  constants; fire hook works.
- Next: T07 Holy Place furnishings (showbread table + 12 loaves north,
  7-lamp lampstand south, gold incense altar before the veil).
- Still nothing committed (no git repo; none requested).

## 2026-12-13 — T07: Holy Place furnishings (showbread table, lampstand, incense altar)

### Files created / changed
- `src/structures/holyPlaceFurnishings.js` — NEW builder (850 lines)
  following the T03–T06 pattern: header honesty block, META scripture
  table, `buildHolyPlaceFurnishings(materials)` returning
  `{group, diagnostics}`. Subgroups: `holyPlace.table`,
  `holyPlace.lampstand`, `holyPlace.lampstandFlames`,
  `holyPlace.incenseAltar`, `holyPlace.incenseSmoke`.
  - Table of showbread: 2×1×1.5c explicit (25:23–24; 37:10–11), north
    side (40:22 explicit). Pure gold overlay (25:23 explicit); molding
    band (25:24 explicit; band dims INFERRED); handbreadth rim = 1/6-
    cubit derivation convention (rim height INFERRED); 4 legs (37:13
    explicit), 4 corner rings (25:26 explicit), 2 poles acacia+gold
    (material 25:27–28 explicit; count/length INFERRED).
  - Showbread: 12 loaves explicit (25:30; Lev 24:5). Lev 24:6 reads
    "two piles, six in a pile" — pile count explicit; the two-ROW
    scene rendering is INFERRED. Frankincense on each pile (Lev 24:7
    explicit; pile form INFERRED). Loaves stand on the tabletop inside
    the rim (scene choice); `rimFit` reports unit-span / side / row
    clearance facts without asserting them. Vessels (plates, dishes,
    flagons, bowls) all pure gold (25:29 explicit; 2-each counts +
    placement in the north strip INFERRED, mirroring the T06 utensil
    pattern).
  - Lampstand: seven lamps explicit (25:37); south side (40:24
    explicit). Shape/size not stated — ~2c INFERRED (U-5/U-10). Six
    branches (25:32 explicit); branch PLANE not stated — branches
    sweep EAST–WEST in the scene because the layout's N–S reach
    (1.72c) would breach the inner south-wall clearance (scene choice,
    labeled in META `lampBranch` + U-5 note). 22 cups derived (25:33–
    34: three per branch ×6 + four on the stem), 25 calyxes (25:35:
    one per cup + one under each of the 3 pairs), 22 flowers derived.
    7 flames = 6 branch tops + 1 stem top — a scene representation of
    the 25:31/36/39 "one piece" unity (separate meshes noted). 2 tongs
    + 2 trays pure gold (25:38 explicit; counts INFERRED).
  - Incense altar: 1×1×2c acacia (30:1 explicit), gold overlay (30:3
    explicit). The text lacks the 27:8 "with boards" wording —
    modeled as a SOLID core (plain reading, labeled). Horns "of one
    piece" (30:2 explicit); count 4 INFERRED by analogy with 27:2;
    smaller than the burnt-altar ~0.5c horns (INFERRED). Molding
    (30:3 explicit; dims INFERRED). 2 gold rings under the molding +
    2 poles acacia+gold, poles E–W (30:4–5; material explicit;
    count/length INFERRED). On the axis ~2c east of the veil plane
    (relation 40:26 explicit; distance INFERRED U-5). Smoke plume =
    scene representation of the incense rite, in a named subgroup for
    the toggle hook.
  - Every mesh carries `userData.biblical`. `diagnostics.matchesLayout`
    compares built counts/dims against layout.js constants (eps 1e-9,
    T06 convention) — facts reported, no thresholds asserted.
- `src/materials/materials.js` — catalog 17→19: added `fineFlourBread`
  (0xdec98f) + `frankincense` (0xe9dfc2), each with full
  `userData.biblical` metadata.
- `src/scene/SceneManager.js` — `_addHolyPlaceFurnishings()`; new hooks
  `setLampstandFlamesVisible(visible)` (targets
  `holyPlace.lampstandFlames`, flips `diagnostics.lightsVisible`) and
  `setIncenseSmokeVisible(visible)` (targets `holyPlace.incenseSmoke`,
  flips `diagnostics.incenseAltar.smokeVisible`) — both return
  true/false on match (precedent: fire/peel hooks).
- `src/main.js` — self-check emits `out.holyPlace` + behavioral
  `out.holyPlaceHooks`; HUD text updated for T07.

### Incense-altar ring count — text-checked (2026-12-13)
- An earlier search suggested a possible "four rings" variant for
  Ex 30:4. Direct checks of KJV, NKJV, ASV, BSB, Douay-Rheims, ERV,
  WEB, YLT, ESV, NIV, NLT, NASB ALL read "two rings" (KJV: "And two
  golden rings shalt thou make to it…"). The "four rings" hits were
  Ex 27:4 (the bronze altar's corner rings); Ellicott's commentary
  explicitly contrasts the incense altar's two rings with the burnt
  altar's four. **No textual variant exists; no U-16 entry created.**
  CSV row 43 + this log record "2 rings, explicit (30:4; 37:27)."

### Verification (VERIFIED 2026-12-13)
- `npm run build`: **passes** (14 modules, 572.26 kB bundle; benign
  >500 kB chunk warning only). Preview ::1:4173 HTTP 200.
- Headless Edge self-check (`?selfcheck=1 --dump-dom`, fresh
  user-data-dir): ready:true, contextLost:false, drawCalls:1192
  (T06 baseline 1044), triangles:131966 (T06: 118326),
  sceneChildren:11; materials 19 catalogValid; pixelSample 14 unique
  colors (luminance 47–177, frame non-uniform). **matchesLayout true
  for court/tent/coverings/furnishings/holyPlace** (regressions
  green). fireHook {matched, hiddenOk, restoredOk, defaultOn} all
  true; holyPlaceHooks flames+smoke both {matched, hiddenOk,
  restoredOk} with diag flips (lightsVisible / smokeVisible off while
  hidden) true; revealHook (tachash) green.
- T07 facts (all matchesLayout-checked): table legs 4 / rings 4 /
  poles 2, loaves 12, rows 2, frankincense piles 2, vessels 2 each,
  footprint 0.9144×0.4572 m, tabletop 0.6858 m, rimFit unitSpanM
  0.749808 (sideClearance 0.006096, rowClearance 0.056388 — facts
  reported, not asserted), center (−11.430, −1.143); lampstand count
  1 / branches 6 / cups 22 / calyxes 25 (3 pair) / flowers 22 / flames
  7 / tongs 2 / trays 2, footprint x 1.572768 m, height 0.9144 m,
  base radius 0.2286 m; incenseAltar body true / horns 4 (top
  1.07442 m) / molding true / rings 2 / poles 2, footprint 0.4572² m,
  bodyHeight 0.9144 m, center (−15.0876, 0), smokeVisible true;
  lightsVisible true.
- Regressions re-confirmed: T05 derivedTotals {totalCurtains 21,
  goldClasps 50, bronzeClasps 50}; T06 altar horns 4, laver count 1,
  fireVisible true.
- Post-fix re-run (after the loafRows comment tightening below):
  build green, bundle size identical, headless numbers identical
  (1192/131966, all hooks + matchesLayout green). Text evidence only —
  no visual image inspection performed or claimed.

### Honesty notes
- `loafRows` label tightened AFTER first verification: Lev 24:6 says
  "two piles, six in a pile" — the two-ROW scene rendering is
  INFERRED, and the original "Lev 24:6 — explicit" comments on the
  `loafRows` diagnostics (builder lines 66, 807–809) were too lenient.
  Comment-only fix (no behavior change), then rebuild + full headless
  re-run so the VERIFIED claim reflects the final state.
- E–W branch plane, flame/smoke geometry, loaf shape/size, rim
  molding dimensions, vessel counts/placement, horn count/size,
  ring/pole counts/lengths: all INFERRED or scene choices, each
  labeled in `userData.biblical`. Explicit anchors: 2×1×1.5c table
  north, 12 loaves, two piles, seven lamps south, six branches + cups/
  calyxes/flowers per text, gold incense altar 1×1×2c, 2 rings, horns
  of one piece, solid-core plain reading.
- Lev 6 (perpetual fire) is still not in docs/source-verses/ (fetched
  set: Lev 16 + 24) — add in a docs sweep before T13. Lev 24:2–4
  (perpetual lamp) IS in the fetched set and backs CSV row 42.

### Current state
- Holy Place complete: showbread table + 12 loaves + frankincense +
  gold vessels north, seven-lamp lampstand + tongs/trays south, gold
  incense altar before the veil; flames + smoke toggles work.
- Next: T08 Most Holy Place — ark 2.5×1.5×1.5c, mercy seat, two
  cherubim, poles; optional manna jar + Aaron's rod overlay (Heb
  9:4; tablets-only default per 1 Kgs 8:9; orientation per U-7).
- Still nothing committed (no git repo; none requested).

## 2026-12-13 — T08: Most Holy Place (ark, mercy seat, cherubim, poles)

### Files created / changed
- `src/structures/mostHolyPlace.js` — NEW builder (511 lines)
  following the T03–T07 pattern: header honesty block, META scripture
  table, `buildMostHolyPlace(materials)` returning
  `{group, diagnostics}`. Subgroups: `mostHolyPlace.ark`,
  `mostHolyPlace.cherubim` (with `cherubWest`/`cherubEast`),
  `mostHolyPlace.contents` (with `contentsTablets` and
  `contentsOverlay`).
  - Ark: 2.5×1.5×1.5c acacia overlaid PURE GOLD inside and outside
    (25:10–11; 37:1–2 explicit); gold molding round about (25:11;
    37:2 explicit; band dims INFERRED); 4 gold rings at the FOUR
    FEET, two per side (25:12; 37:3 explicit count + relation;
    offsets INFERRED).
  - Poles: acacia overlaid gold, "in the rings… not taken from it"
    (25:13–15; 37:4–5 — material + always-in-rings explicit). COUNT
    = 2 (one per long side, through both collinear rings on it —
    mirrors 27:6–7; 4 separate poles geometrically impossible; count
    INFERRED, full reasoning in layout.js ARK_POLES). LENGTH
    INFERRED within the 1 Kgs 8:8 bounds: ends noticeable beyond the
    ark toward the veil, yet inside the tent; west ends clear the
    inner wall face.
  - Cherubim: TWO hammered gold figures, one at each end of the
    mercy seat (25:18–19; 37:7–8 explicit); wings spread UPWARD,
    overshadowing the seat (25:20; 37:9; cf. 1 Kgs 8:7 — explicit);
    faces ONE TOWARD ANOTHER toward the mercy seat (25:20 explicit;
    D-7) — with the long axis E–W the west cherub faces east (+x),
    the east cherub faces west (−x). "Of one piece with the mercy
    seat" (37:8 explicit) is a scene REPRESENTATION via separate
    meshes (precedent: lampstand 25:36). Figure shape, size, wing
    count (2 each), splay: INFERRED stylized scene choices.
  - Placement per U-7/D-7: against the west wall, long axis (2.5c)
    along X, center x = −19.3167 (KI-5: majority reconstruction,
    not explicit).
  - Contents: 2 tablets default-visible (25:16; 31:18; 1 Kgs 8:9
    "nothing… except the two tablets" — explicit; they sit INSIDE
    the sealed ark, invisible from outside — the meshes exist for
    the T11 metadata/UI). Manna urn + Aaron's rod BUILT but hidden
    in a named overlay subgroup labeled "per Hebrews 9:4" (D-6;
    Heb 9:4 explicit; Ex 16:33–34; Num 17:10 explicit; budding
    narrative not depicted). Tablet/urn/rod dims INFERRED. Stone
    material is builder-local (catalog has no stone key; precedent:
    incense-smoke local material).
  - Travel coverings (Num 4:5–6) NOT depicted — stationary scene,
    noted in META `arkBody`.
  - Every mesh carries `userData.biblical`. `diagnostics.matchesLayout`
    compares built counts/dims against layout.js constants (eps 1e-9,
    T06 convention). Naming: `contents.overlayDefaultVisible` is the
    builder fact (false); `contents.overlayVisible` is CURRENT state,
    updated by the toggle hook.
- `src/scene/SceneManager.js` — `_addMostHolyPlace()` adds the group
  directly to the scene; new hook `setArkContentsOverlayVisible(visible)`
  targets `mostHolyPlace.contentsOverlay` and flips
  `diagnostics.contents.overlayVisible` — returns true/false on match
  (precedent: fire/peel/flames/smoke hooks). The translucent veil
  plane marker in `_addTent()` STAYS until T09 builds the real veil.
- `src/main.js` — HUD updated for T08 (court/tent/coverings/court +
  Holy & Most Holy furnishings, D-6 overlay note); self-check emits
  `out.mostHoly` + behavioral `out.arkContentsHook`.
- `src/config/layout.js` — UNCHANGED: ARK / ARK_POLES constants from
  the T00 scaffold were already final; `TENT_ANCHORS.veilX` −16.002
  confirmed as the clearance bound.

### Verification (VERIFIED 2026-12-13)
- `npm run build`: **passes** (bundle `dist/assets/index-D_49am6s.js`,
  584.78 kB; benign >500 kB chunk warning only — pre-existing).
  Preview ::1:4173 HTTP 200.
- Headless Edge self-check (`?selfcheck=1 --dump-dom`, fresh
  user-data-dir, NO `--virtual-time-budget` — adding the budget hangs
  under SwiftShader; gotcha recorded in task-tracker Notes):
  ready:true, contextLost:false, drawCalls:1193 (T07 baseline 1192),
  triangles:134086 (T07: 131966), sceneChildren:12; materials 19
  catalogValid; pixelSample 8×8 grid, 16 unique colors (luminance
  49–177 — frame non-uniform). **matchesLayout true for
  court/tent/coverings/furnishings/holyPlace** (regressions green);
  fireHook, holyPlaceHooks (flames + smoke), revealHook (tachash)
  all true.
- T08 facts (all matchesLayout-checked, eps 1e-9): ark footprint
  1.143×0.6858 m, height 0.6858 m, center (−19.3167, 0); molding
  true; rings 4 at height 0.13716 m, x-offset ±0.3429 from center;
  poles 2 on lines |z| 0.370332, axis y 0.13716, west end −20.0025
  (clears inner wall −20.117), east end −17.9451 (clears veil
  −16.002) → clearsWestWall/clearsVeil true; mercy seat 1.143×
  0.6858, top 0.73152 m; cherubim built 2 / wings 4, westFacing +x /
  eastFacing −x, facesEachOther true, wingsOvershadowSeat true
  (head-top 0.6767 m above the seat); contents: tablets 2 default-
  visible, urn 1 + rod 1 built, overlayDefaultVisible false,
  overlayVisible false.
- arkContentsHook: {matched, shownOk, diagOn, hiddenAgainOk,
  diagOff, defaultHidden} all true.
- Reproducibility: full headless re-run produced IDENTICAL numbers
  (1193/134086, all hooks + matchesLayout green) — the T08 delta is
  stable, not noise.

### Open diagnostic — renderer-stat delta under-explained (KI-11)
- Browser-side delta vs T07 is only +1 draw call / +2120 triangles,
  yet a node-side probe of the built group counts 21 meshes / 19
  visible / 2940 visible triangles. Ruled out by probe: frustum
  culling (bounding-sphere vs Frustum simulated at aspects 0.8 /
  1.0 / 1.333 / 1.777 → 19/19 in-frustum at every aspect), NaN
  bounding spheres (none), layers/drawRange/renderOrder/
  onBeforeRender tricks (none anywhere in `src`), a single-mesh
  +2120-triangle explanation (no mesh exceeds 480 tris; ring
  torus), double-tagged meshes, scene-graph visibility surprises
  (only the 2 overlay meshes hidden, via `overlayGroup.visible`).
  Shadow pass (sun at (60,80,35), ortho ±40) comfortably contains
  the 6 T08 `castShadow` meshes, so it cannot shrink the delta
  either. The mismatch is unexplained; it does NOT affect
  acceptance (criteria = matchesLayout + hooks, all green). Tracked
  honestly as KI-11 for the T13 systematic verification pass.

### Honesty notes
- Cherub figure shape/size/wing count/splay: INFERRED stylized scene
  choices, labeled in META `cherubim`. Explicit anchors: 2 figures,
  hammered work, one at each end, wings upward overshadowing the
  seat, faces toward each other toward the seat, "of one piece"
  (37:8) as scriptural unity REPRESENTED by separate meshes.
- Pole count (2) and length: INFERRED within 1 Kgs 8:8 bounds; ring
  dims INFERRED (layout.js ARK_POLES comments carry the reasoning).
  Explicit: acacia + gold material, poles always in the rings.
- Tablet/urn/rod shapes and sizes: INFERRED. Tablets default per
  1 Kgs 8:9; urn + rod only as the D-6 Hebrews 9:4 overlay, hidden
  by default. Travel coverings (Num 4:5–6) not depicted — META note.
- Lev 6 (perpetual fire) is still not in docs/source-verses/ (docs
  debt carried since T06) — add in a docs sweep before T13.

### Current state
- Most Holy Place complete: gold ark + molding + 4 rings, 2 poles
  permanently in the rings, gold mercy seat, 2 winged cherubim at
  the ends facing each other; tablets default inside, D-6 overlay
  (manna urn + Aaron's rod) built, hidden, toggle headless-verified.
- Next: T09 — the veil at x = −16.002 spanning the Most Holy 10
  cubits, tent-door screen (5 pillars, bronze bases), cutaway mode;
  remove the translucent veil-plane marker from `_addTent()` when
  the real veil is built.
- Still nothing committed (no git repo; none requested).

## 2026-12-14 — T09: Veil + tent-door screen + cutaway mode

### Files created / changed
- `src/structures/veilAndScreen.js` — NEW builder (440 lines) following
  the T03–T08 pattern: header honesty block, META scripture table,
  `buildVeilAndScreen(materials)` returning `{group, diagnostics}`.
  Both works are built in ONE file because they share materials and
  hardware, but they are DIFFERENT objects and are never merged
  (D-1): subgroups `veilAndScreen.veil` (with `veil.plane` + 4
  `veil.pillar`) and `veilAndScreen.doorScreen` (with
  `doorScreen.plane` + 5 `doorScreen.pillar`).
  - Veil (26:31–33; 36:35–36): blue, purple, scarlet yarns and fine
    twined linen with cherubim skillfully worked in — materials and
    design EXPLICIT. Rendered with the existing `needleworkMixed`
    (0x4b4583, DoubleSide) — no new material or texture (catalog stays
    19). The cherubim are NOT sculpted: needlework worked into fabric
    is beyond the flat color-plane stand-in (builder KNOWN LIMITATIONS
    note). Hangs on 4 pillars of acacia overlaid with gold, GOLD hooks,
    4 SILVER bases (26:32; 36:36 — every material EXPLICIT). NO
    capitals/fillets: the verses name only pillars, hooks, bases —
    honest omission, noted in META. Footprint 4.572 m wide × full
    10-cubit board height: INFERRED scene choice (KI-6/U-3; text gives
    no numbers).
  - Tent-door screen (26:36–37; 36:37–38): the same needlework
    (EXPLICIT), for the entrance of the tent — the innermost barrier
    at the east door (U-3 scene choice). 5 pillars of acacia overlaid
    with gold, hooks of gold, capitals overlaid, fillets of gold, 5
    bases of bronze (materials EXPLICIT; capitals/fillets explicit
    ONLY for the screen per 36:38). Hangs 0.1143 m (0.25c) west of the
    door plane (court gate-screen precedent; U-14 family).
  - Fitting dims for BOTH sets INFERRED, mirroring the COURT_POST
    profile (U-14; layout.js VEIL / TENT_DOOR_SCREEN). Pillar axes
    stand WEST of the fabric plane by hookTip(P) = shaftR +
    hook.alongM − 0.02 ≈ 0.144592 m so the hook tips touch the plane
    (0.02 m embed = court.js convention); both sets face east
    (rotY = +π/2). Veil pillar z: ±0.4572/±1.3716; screen pillar z:
    0/±0.9144/±1.8288.
- `src/scene/SceneManager.js` — `_addVeilAndScreen()` adds the group
  directly to the scene and stores `veilScreenGroup` /
  `veilScreenDiagnostics` (feeds ?selfcheck=1). The translucent veil
  plane marker in `_addTent()` is REMOVED (the T08 entry promised its
  removal when the real veil is built). New hook
  `setCutawayMode(enabled)`: hides exactly the five covering-layer
  subgroups (linenTabernacle, goatsHairTent, ramsSkins, tachash,
  goatskins) so frame, furnishings, veil, and screen stay visible and
  the interior is exposed; returns true when all five matched. The
  goat-hair front flap lives inside `coverings.goatsHairTent`, so
  hiding the five subgroups suffices. Full UI wiring arrives with
  T11/T12.
- `src/main.js` — HUD updated for T09; self-check emits
  `out.veilScreen` + behavioral `out.cutawayHook` (toggle on → check
  all 5 layers hidden + structure stays → toggle off → check restore).
- `src/config/layout.js` — NEW VEIL (lines 264–278) and
  TENT_DOOR_SCREEN (280–298) constants; TENT_ANCHORS.veilX (−16.002,
  derived split per U-5) reused. COLLIDERS header gains a T10 DEFERRED
  note: no veil/screen collider boxes yet — navigation design decision
  deferred to T10.
- Stale comment fixes: `materials.js` silver note (silver is now
  actually used — the 4 veil bases) and the `mostHolyPlace.js` NOTE.

### Verification (VERIFIED 2026-12-14)
- `npm run build`: **passes** (bundle `dist/assets/index-LTYwst28.js`,
  594,030 bytes; the >500 kB chunk warning remains benign —
  pre-existing). Preview ::1:4173 serves the fresh bundle.
- Headless Edge self-check (`?selfcheck=1 --dump-dom`, fresh
  user-data-dir, NO `--virtual-time-budget`; gotcha added this round:
  PowerShell `> $file` redirection produced a 0-byte dump — pipe to
  `Set-Content` instead): ready:true, contextLost:false,
  drawCalls:1230 (T08 baseline 1193 → +37), triangles:135762
  (T08: 134086 → +1676), sceneChildren:12 (stable across T08→T09).
- Reproducibility: two full headless runs produced IDENTICAL numbers —
  the T09 delta is stable, not noise.
- Veil facts (matchesLayout true, eps 1e-9): planeBuilt true,
  planeX −16.002 (= TENT_ANCHORS.veilX), footprint 4.572 × 4.572 m,
  pillarsBuilt 4 at z ±0.4572/±1.3716, axis x −16.146592 (= planeX −
  hookTip), basesBuilt 4 (silver), hooksBuilt 4 (gold), capitalsBuilt 0,
  filletsBuilt 0.
- Screen facts: planeX −6.9723 (inset 0.1143 west of the door plane
  −6.858), pillarsBuilt 5 at z 0/±0.9144/±1.8288, axis −7.116892,
  basesBuilt/hooksBuilt/capitalsBuilt/filletsBuilt 5 each (bases
  bronze).
- D-2 socket accounting RESOLVED and verified: tent.js checks
  socketsBuilt 96 (wall frames); the 4 silver veil bases ARE the
  remaining 4 of the 100 (38:27) — 96 + 4 = 100, `socketsBuilt: 4` in
  the veilScreen diagnostics. No separate veil-socket group exists.
- cutawayHook: {matched, allLayersHidden, flagOn, structureStays,
  allLayersRestored} all true.
- Regressions ALL green: pixelSample 8×8, 16 unique colors; materials
  19 catalogValid (no new keys); court 60 posts / 60 bases / 60 pegs +
  5 hangings + gate 4 pillars; tent 48 boards / 96 sockets / 16 bars /
  252 rings; coverings 21 curtains + 50 gold + 50 bronze clasps + 22
  pegs/cords; holyPlace table/lampstand/incense altar; mostHoly ark
  clearsWestWall + clearsVeil still true; fireHook, holyPlaceHooks,
  arkContentsHook, revealHook all true.

### Honesty notes
- Veil cherubim: worked into the needlework (26:31 explicit) — the
  scene represents the fabric only; no sculpted figures.
- Veil width/height (10c × 10c) and ALL fitting dims: INFERRED
  (KI-6, U-3, U-14). Explicit anchors: 4 pillars + gold hooks + silver
  bases (26:32; 36:36); 5 pillars + gold hooks + overlaid capitals +
  gold fillets + 5 bronze bases (26:36–37; 36:37–38); the needlework
  material list (26:31; 36:35).
- The screen's identification with the tent entrance doorway is
  INFERRED (U-3); it is rendered separately from the court gate screen
  and never merged (D-1).
- Lev 6 (perpetual fire) is still not in docs/source-verses/ (docs
  debt carried since T06) — add in a docs sweep before T13.
- Veil/screen collider boxes: DEFERRED to T10 (COLLIDERS header note).

### Current state
- Interior division complete: the veil at x = −16.002 separates the
  Holy Place from the Most Holy (ark poles clear it — T08 check still
  green), and the tent-door screen closes the east entrance 0.1143 m
  inside the door plane. Cutaway mode hides exactly the 5 coverings
  and is headless-verified.
- Next: T10 — navigation (orbit + first-person, colliders incl. the
  deferred veil/screen boxes, walkway clearances; the T06 laver/altar
  gap figures are already reported for this work).
- Still nothing committed (no git repo; none requested).

## 2026-12-14 — T10: first-person navigation (walk-the-tabernacle)

### Files created / changed
- `src/scene/collision.js` — NEW pure resolver module (no three.js
  imports, node-safe like layout.js). Exports: `PLAYER_RADIUS_M` 0.22,
  `EYE_HEIGHT_M` 1.65, `WALK_SPEED_MPS` 1.4, `SPRINT_SPEED_MPS` 2.8,
  `circleHitsBox()` (circle-vs-AABB, STRICT `<` contact so a perfect
  graze never locks movement), `isBlocked()`, and `resolveMove()` —
  axis-separated slide: try X, then Z, so the player slides along
  walls instead of sticking. All player parameters are SCENE CHOICES
  (text silent — U-16).
- `src/scene/firstPerson.js` — NEW controller. `FirstPersonController`
  class: pointer-lock mouse-look (spec line 696) with a drag-to-look
  fallback for embedded/headless contexts; WASD + arrows, Shift
  sprint; movement in the camera-relative ground plane resolved
  through collision.js. `SPAWN` = (26.86, 0) — 4 m east of the gate on
  the court axis — yaw +π/2 (faces west). `enable()`/`disable()` save
  and restore the orbit camera EXACTLY (position + quaternion);
  enabling only ever touches the quaternion (camera placement happens
  in `step`). `setScriptedKeys()` lets the self-check drive movement
  deterministically; `step(dt)` is a PURE state update, so the
  scripted walks are frame-rate independent. `BOUNDARIES` exports the
  semantic plane x-values (door, veil) used by the route checks.
- `src/config/layout.js` — COLLIDERS 14 → 27 boxes (T10 batch:
  lampstand footprint; gate pillars #14–17; veil pillars #18–21;
  door-screen pillars #22–26). `PILLAR_HALF_M = 0.084`. Boxes carry NO
  name field — identity is geometric, never by index. Header note
  rewritten: the T09 DEFERRED note is resolved; fabric passability
  rationale + step-overable ark poles (two thin 4.5c rods at 0.3c)
  documented. Low pillar bases (0.25c) also deliberately have NO
  collider — step-overable class.
- `src/scene/SceneManager.js` — FP integration: `enterFirstPerson()` /
  `exitFirstPerson()` / `toggleFirstPerson()` (all return booleans;
  `controls` exposed for the self-check); render loop gets an FP
  branch with dt clamped ≤ 0.1 s (tab-switch guard); orbit controls
  disabled while FP is active.
- `src/main.js` — UI: "Enter walk mode (V)" button, on-screen controls
  help panel (spec deliverable line 706) that also states the
  fabric-passability rule and the Lev 16:2 priestly-entry framing;
  KeyV toggles / KeyF exits; click canvas to lock pointer. Movement
  keys captured only in FP mode. Self-check: T10 block runs AFTER the
  existing legs — 13-leg scripted route through the real public API
  (`enterFirstPerson` + `setYaw` + `setScriptedKeys` + fixed-dt step;
  nothing bypasses the resolver), two blocked-into tests, exit test.
  Route waypoints use TENT_ANCHORS semantics (holyCenterX,
  mostHolyCenterX, eastFaceX) and BOUNDARIES, not hand-copied numbers.

### Route design (13 legs, north = −z)
- (26.86, 0) → court east → (19.86, 0) → (0, 0) gate corridor
  (pillars z ±1.143, half-width 0.084 + radius 0.22 leaves |z| ≤ 1.059
  clear — walked on z = 0) → detour around the altar (x [−4.572,
  −2.286], z ±1.143) south to z = 1.7 → tent-door screen pillar gap at
  z = 0.46 (pillars z 0 / 0.9144; gap window 0.304–0.6104) → through
  the door plane −6.858 → Holy Place: two-leg lampstand detour via
  z = 0.9 (the straight diagonal would pass ~0.025 m from the
  lampstand corner) → veil crossing through the SIDE fabric window
  (|z| ∈ (0.7612, 1.0676), axis z = 0.9) — the central pillar gap is
  only a ~0.52 m corridor against the 0.44 m player diameter, too
  fragile for the scripted walk, and z = 0.9 continues the Holy Place
  detour without an extra jog →
  Most Holy at mostHolyCenterX.
- Fabric passability (D-14): gate screen, tent-door screen and veil
  are WALK-THROUGH; their pillars, the boards, and all furniture are
  solid. Lev 16:2 (only the high priest entered beyond the veil, once
  a year) is conveyed through the on-screen help + self-check
  narration rather than an invisible wall — an exploratory educational
  model should let anyone stand before the mercy seat.

### Verification (VERIFIED 2026-12-14)
- `npm run build`: **passes** (bundle `dist/assets/index-INh3HYO0.js`).
  Preview `[::1]:4173` serves the fresh build.
- TWO full headless runs produced BYTE-IDENTICAL navigation JSON and
  all 13 legs — determinism confirmed (fixed-dt stepping makes the
  route frame-rate independent by construction).
- Route booleans all true: `entered`, `enabledOk`, `spawnOk`, `eyeOk`,
  `gateCrossed`, `enteredTent`, `holyPlaceReached`, `crossedVeil`,
  `mostHolyReached`, `routeCompleted`, `fenceOk`. Example step counts:
  leg 1: 298 steps, leg 2: 851, leg 3: 71.
- Blocked-into tests: altar — moved 0.63 m over 28 steps, then
  `stopped: true` at clearance 0.227 m (≥ radius 0.22 — the player
  never crosses the box); fence — moved 0.607 m / 27 steps, stopped at
  clearance 0.223 m. `blockedInto` "stopped" detection uses
  per-step displacement < 1e-9 m rather than coordinate equality: a
  head-on yaw gives cos ≈ 6.1e-17, so positions creep at the nanometre
  scale and never repeat exactly (this fix turned `altarOk: false`
  into a pass).
- `finalPosition` [−18.241, 0.027] — inside the Most Holy, ~0.05 m
  east of the ark's east face (−18.7452 + radius margin). Route-end
  `{x, z}` is captured into `routeEnd` BEFORE the block tests
  teleport the player.
- Exit block all true: `exited`, `fpOff`, `posRestored`,
  `quatRestored`, `controlsBack`, `cameraAt` [30, 17, 26] — orbit
  camera state byte-restored.
- T09 baselines UNCHANGED (T10 adds no meshes): drawCalls 1230,
  triangles 135762, sceneChildren 12, pixelSample {8×8, uniqueColors
  16, minLuminance 49, maxLuminance 177}, materials 19 catalogValid;
  court/tent/coverings/furnishings/veilScreen all `matchesLayout:
  true`. Recursive boolean scan of the dump found only the three
  INTENDED falses: `contextLost` (false = healthy),
  `mostHoly.contents.overlayDefaultVisible` + `overlayVisible`
  (ark overlay hidden by default — D-6).
- Headless recipe gotcha (recorded for T11+): `--dump-dom` fires at
  page load while `runSelfCheck()` runs in the first-frame callback —
  the dump races the self-check. Wrap each capture in a retry loop
  (≤ 4 attempts, UNIQUE `--user-data-dir` under %TEMP% each) and keep
  the first dump containing the `SELFCHECK ` marker; pipe to
  `Set-Content` (never `> $file`); NO `--virtual-time-budget` (T08
  finding). When parsing in a loop, capture the filename INSIDE the
  loop (a post-loop variable bug caused one mis-parse this round).

### Honesty notes
- Touch controls (spec line 701, "if practical"): NOT implemented —
  recorded in KI-12. Drag-to-look covers pointer-less contexts; the
  on-screen button covers pointer-lock refusal.
- Eye height 1.65 m, radius 0.22 m, speeds, spawn point/yaw, key
  bindings (V/F/WASD/Shift): ALL scene choices — the master prompt is
  silent on every one (it never even names an eye height). U-16.
- The route's detours are geometric facts of the built scene (altar,
  table, lampstand, pillars), not biblical constraints.
- Lev 6 (perpetual fire) still not in docs/source-verses/ — debt
  carried since T06, sweep before T13.

### Current state
- The whole site is walkable: spawn outside the east gate → court
  (altar, laver) → through gate screen gap → tent door → Holy Place
  (table north, lampstand south, incense altar on axis) → veil side
  window → Most Holy (ark). Solid geometry cannot be crossed; fabric
  partitions can; exit is reliable (F, button, or Esc-releases-lock)
  with exact camera restoration.
- Next: T11 — educational information system (objectData metadata,
  click-to-inspect panels, refs + certainty badges, Most Holy access
  explanation, ark-contents + tachash notes).
- Still nothing committed (no git repo; none requested).

## 2026-12-14 — T11: educational information system (VERIFIED)

### Scope (as executed)
T11 was limited to DATA + SELECTION + PANEL: objectData.js rewrite,
src/ui/infoPanel.js, main.js wiring, self-check block, docs. Cutaway /
peel / fire toggle UI stays deferred to T12 (D-10); tent.js untouched.
Panel copy is English-only, concise summaries with `<details>`
expansions (§3.4: the panel must not overwhelm the 3D view).

### objectData.js — FULL REWRITE from META ground truth (VERIFIED)
- Seven META tables re-read verbatim this session (court.js 76–122 +
  hangings 258–302 + gateScreen 309–328; courtFurnishings.js 78–145;
  holyPlaceFurnishings.js 114–241; mostHolyPlace.js 109–164; tent.js
  87–133; coverings.js 120–163; veilAndScreen.js 115–176). Ids applied:
  73 `id: '` matches, 72 unique DEFINED, 71 APPLIED (`tentMiddleBar`
  defined but never applied — dead; see KI-13).
- 19 entries: gateScreen FIRST, then courtyard, brazenAltar, laver,
  doorScreen, tabernacleBoards, innerLinenCovering, goatHairCovering,
  outerCoverings, veil, showbreadTable, lampstand, incenseAltar,
  arkOfTheTestimony, mercySeat, tabletsOfTheCovenant, mannaUrn,
  aaronsRod, priestlyGarments (text-only, last). The 15 §3.4 minimums
  (§3.4 lines 312–327) are all present.
- Header comment lines 1–21 kept; lines 22–23 REVISED — the old text
  claimed "both aggregate entries below reference the shared id"; the
  final data has ONE courtyard aggregate carrying `courtPostShaft`, so
  the header now describes the single-aggregate + dual-label quoting.
- `gateScreen` claimed by two entries: dedicated entry FIRST (first-wins
  click target) + courtyard SECOND (highlight union). `OBJECT_BY_PART_ID`
  is FIRST-WINS in OBJECTS order; tail exports added:
  `OBJECT_BY_PART_ID`, `getObjectById`, `getObjectByPartId`,
  `export default OBJECTS` (skeleton tail's `laverService` entry +
  missing exports replaced).
- laverService companion entry DROPPED — the washing service is folded
  into the laver entry as detail section 'theWashing' (Ex 30:19–21 +
  40:30–32 quoted; consequence explicit 30:21).
- priestlyGarments: grep-confirmed NO garment meshes anywhere (only
  objectData.js matched) — kept as a concise TEXT-ONLY entry
  (partIds: []), reachable from the object list, never highlighted. It
  is the ONLY entry whose refs are not a META union (no META exists):
  Ex 28:2–4, Ex 29:5–6, Lev 16:4 — all three in docs/source-verses/.
- tabernacleBoards: dead `tentMiddleBar` EXCLUDED from partIds; a
  `partIdsNote` field explains the exclusion; the dead META's verses
  (Ex 26:28; Ex 36:33) + DEAD-marked verbatim note stay in the parts
  list, and both verses were added to the entry's refs union — a
  deliberate, commented deviation from strict part-union discipline,
  because the middle-bar MESH is tagged `tentBar` under this entry.
- goatHairCovering partIds includes tentPeg + tentCord (pegs/cords guy
  the goat-hair overhang per the tentPeg META note); outerCoverings is
  ['outerSkin'] alone.
- Aggregate refs = VERBATIM union of the parts' META refs, deduped
  exact strings, scriptural order preserved (mannaUrn keeps META order
  with Heb 9:4 first; aaronsRod keeps Num 17:10, Num 17:8, Heb 9:4).
- Every entry ends with a 'parts' detail section quoting each part's
  META note VERBATIM (`id [certainty] · refs: … — note`); thematic
  sections precede it. The failed first write (truncation mid-entry +
  drifted notes) was fully overwritten; drifted notes re-pinned from
  coverings.js 130–163 and courtFurnishings.js (see verification).
- T11 action 5: 'mostHolyAccess' detail INSIDE the veil entry — Lev
  16:2 ("not to come at any time into the Holy Place inside the veil…
  so that he may not die"), 16:4 (holy linen garments), 16:12–13 (censer
  + cloud "so that he does not die"), 16:14–15 (blood seven times /
  over it), 16:17 (no one else inside), 16:29/34 (statute forever, once
  in the year) + Heb 9:6–8 quotes + D-14 scene note (fabrics
  walk-through; restriction NARRATED via walk-mode help "priestly
  entry — Lev 16:2 boundary", not enforced).
- T11 action 6: 'arkContents' detail in arkOfTheTestimony — tablets
  default (1 Kgs 8:9 "nothing… except the two tablets of stone");
  manna urn + Aaron's rod per Heb 9:4 as hidden overlay, tension
  presented not resolved (D-6); Num 4:5–6 traveling coverings NOT
  depicted (stationary scene). 'tachashDispute' in outerCoverings — no
  translation claimed (U-11/KI-2; "proposed renditions differ widely,
  none settled"). 'theStack' labels the Num 4:6–11 transport-order
  claim as disputed (U-1/D-10); peel UI = T12.
- incenseAltar 'solidBlock': text does NOT say "with boards" (compare
  27:8) — plain-reading note. brazenAltar 'theFire' carries the Lev 6
  debt note. courtyard details: 'theEnclosure' (counts explicit,
  positions inferred U-12, totals 56/60 DERIVED) + 'shaftMaterial'
  (dual explicit-literal/inferred courtPostShaft labels quoted
  verbatim). Certainty badges are TEXT summarizing part labels (never
  colour alone).

### src/ui/infoPanel.js (NEW) + main.js wiring (VERIFIED)
- Raycast selection with 6px drag threshold (orbit/pan drags never
  select); walk-mode rules: unlocked click = pointer-capture path only
  (main.js click-to-capture block untouched), locked = screen-center
  crosshair pick; invisible D-6 overlay meshes skipped (rays pass to
  what is visible); click on empty space deselects.
- Accessible object list: 19 real `<button>`s (keyboard/screen-reader
  reachable, independent of the 3D view), bottom-right, `<details>`
  collapsible.
- Side panel ≤360px: name, dims, materials, function, refs (· joined),
  certainty TEXT badge, clicked-part verbatim block (userData.biblical
  id/certainty/refs/note), `<details>` expansions, footer pointing at
  the verbatim-metadata convention. Escape closes (no preventDefault —
  pointer-unlock path + V/F handling untouched). All UI created in JS;
  index.html untouched.
- Highlight: Box3 union of the entry's part meshes → THREE.Box3Helper
  named `infoPanelHighlight` (raycast stubbed to no-op), added to
  sceneManager.scene while open (13th child), removed on close (back
  to 12). Text-only entries get NO highlight.
- main.js: imports + HUD text updated (T11 line) + `window.__infoPanel`
  exposed + T11 self-check block inserted immediately before the final
  `pre.textContent = 'SELFCHECK …'` (walk-route, pixel-sample, V/F and
  click-to-capture blocks untouched).

### Verification (VERIFIED)
- Node verify script (temp dir): extracts every note/refs/id from the
  seven structures' META + `userData.biblical` regions ONLY (builder
  `diagnostics.*.note` fields excluded — they are not catalog data),
  normalizes quote escapes on both sides, asserts: every note verbatim
  + ends in '.' (truncation guard), every META ref quoted, every
  defined id claimed except tentMiddleBar, schema fields, §3.4
  minimums, first-wins lookups. Result: 73 notes extracted, 72 defined
  ids, 71 claimed, map size 71 — ALL CHECKS PASSED, 0 failures. The
  first run's failures were (a) escape-style false positives and (b)
  two builder diagnostics notes correctly excluded.
- `npm run build` passes (21 modules; chunk-size warning unchanged).
- Headless Edge self-check ([::1]:4173, retry recipe, attempt 1):
  T10 baselines UNCHANGED — drawCalls 1230, triangles 135762,
  sceneChildren 12, materials 19 catalogValid, ready true, contextLost
  false; ALL hooks true (fireHook, holyPlaceHooks flames+smoke,
  arkContentsHook, cutawayHook, revealHook). T11 block: available,
  objectCount 19, listButtons 19, firstWinsLookup (gateScreen→
  gateScreen, courtPostBase→courtyard, tentMiddleBar→null) true;
  openGeometric (brazenAltar) isOpen + 13 children + Box3Helper type;
  partLookup (tentBoard→tabernacleBoards) 13 children; textOnly
  (priestlyGarments) isOpen + 12 children + NO highlight;
  escapeClosed true; closed (12 children, no highlight, panel hidden);
  stateRestored true.
- Self-check gotcha found + fixed: `Object3D.getObjectByName` returns
  `undefined` (not null) when absent — the first run's
  `highlightPresent: hl() !== null` was trivially true; switched to
  `!!hl()`. App behaviour was correct all along (children 13→12 proved
  add/remove); only the probe was wrong.
- Headless recipe note: bare `msedge` is NOT on PATH in this shell —
  use the full path `C:\Program Files (x86)\Microsoft\Edge\
  Application\msedge.exe` with Start-Process (same path recorded
  2026-12-13).

### Honesty notes
- All 19 entries' refs/certainty/notes trace to the seven META tables
  (quoted verbatim) except priestlyGarments (text-only, three
  source-verses passages) — flagged in the entry comment.
- The refs-union deviation on tabernacleBoards (+Ex 26:28, +Ex 36:33)
  is deliberate and commented in the data file.
- Panel highlights/labels never claim the covering-stack order, tachash
  translation, or laver/lampstand dimensions as settled.
- Lev 6:12–13 still missing from docs/source-verses/ — T06 debt,
  recorded as KI-14, sweep before T13.

### Current state
- Every catalogued object is inspectable two ways: click in the 3D view
  (or crosshair while walking) and the accessible object list. The
  panel shows scriptural refs, a text certainty badge, and expanded
  verbatim part notes; the Most Holy access explanation and the
  ark-contents/tachash notes (T11 actions 5–6) are in place.
- Next: T12 — guided tour (14 stops, camera transitions, highlight,
  pause/next/prev/exit) + covering reveal/peel + fire toggle UI.
- Still nothing committed (no git repo; none requested).

## 2026-12-14 — T12: guided tour + deferred toggle UI (VERIFIED)

### Scope (as executed)
T12 shipped the §3.5 guided tour (14 ordered stops, camera focus,
highlight, concise narration + refs, pause/next/prev/exit) AND the UI
deferred from T05–T09 ("UI wiring deferred to T11/T12"): cutaway, the
five-layer covering peel, altar fire, lampstand flames, incense smoke,
and the D-6 Heb 9:4 ark-contents overlay toggle.

### New files
- src/data/tourContent.js — the 14 stops IN §3.5 ORDER. TOUR_SPEC_TITLES
  mirrors the spec wording so the self-check can assert order verbatim.
  Each stop: title, concise body (English only; D-1 never-merge, D-6
  tension, D-14 walk-through, U-1 disputed order, U-11 tachash labels
  carried into the narration), refs (docs/source-verses/ passages + the
  KI-14 Lev 6 debt note), entryIds (objectData aggregates to highlight),
  pose (camera position + orbit target). Camera poses/timings are SCENE
  CHOICES (U-17): interior viewpoints at roughly eye height, exterior
  elevated; every pose keeps the camera above its target (orbit
  maxPolarAngle) and beyond minDistance.
- src/ui/tour.js — controller + card UI. Transitions: ease-in-out-cubic
  lerp of camera.position AND controls.target over 1.6 s, driven by
  update(dt); orbit controls disabled during flights; canvas pointerdown
  cancels the flight (interrupt) and re-enables controls (drag never
  fights the tour, user never trapped). Auto-advance dwell 12 s (U-17);
  pause freezes the dwell timer; the last stop never wraps (auto-advance
  pauses there). Highlight: Box3 union of the stop's entryIds → Box3Helper
  'tourHighlight' (cool blue 0x7ab8e8, distinct from the panel's gold;
  raycast stubbed), removed on exit. Card: bottom-centre, step counter,
  title, narration, refs, Prev/Pause-Resume/Next/Exit (Prev disabled at
  stop 1, Next disabled at stop 14). Escape exits the tour (no
  preventDefault — infoPanel Escape + pointer-unlock untouched).
  exit({instant}) restores the EXACT pre-tour camera state; the instant
  path is used by the V-key/walk-button handoff guards so walk mode never
  snapshots a mid-flight camera.
- src/ui/sceneControls.js — top-centre collapsible cluster (clear of HUD
  top-left, walk button top-right, object list bottom-right, tour card
  bottom-centre, fp-help bottom-left): tour start button + cutaway +
  five layer-peel checkboxes (labels carry the U-1/U-11 dispute notes) +
  altar fire (Lev 6:12–13 label) + lampstand flames + incense smoke +
  the D-6 overlay checkbox ("per Hebrews 9:4 — OPTIONAL, hidden by
  default"). Every toggle drives an EXISTING headless-verified
  SceneManager hook; cutaway ↔ layer checkboxes stay in sync.

### Modified files
- src/scene/SceneManager.js — NEW onFrame hook: constructor field
  (this.onFrame = null) + render-loop call AFTER controls.update() (so
  tour-written camera state wins the frame; deterministic ordering). dt
  is now computed once per frame and shared by the FP branch and the hook;
  the FP branch behavior is byte-equivalent (same clamp). T10 baselines
  re-verified unchanged.
- src/main.js — imports (createTour, createSceneControls, TOUR_STOPS/
  TOUR_SPEC_TITLES, getObjectById); tour + controls creation with
  sceneManager.onFrame wiring; window.__tour / window.__sceneControls
  exposed; V-key and walk-button guards (tour.exit({instant:true}) BEFORE
  toggleFirstPerson); HUD updated (T12 line + tour/toggles mentions);
  T12 self-check block inserted after the T11 block.

### Verification (VERIFIED)
- npm run build passes (24 modules; +3 new files).
- Headless Edge self-check ([::1]:4173, retry recipe, attempt 1):
  - T10 baselines UNCHANGED: drawCalls 1230, triangles 135762,
    sceneChildren 12, materials 19 catalogValid, pixelSample identical
    (16 colors / 49–177), navigation routeCompleted + exit restore true,
    all toggle hooks restored, boolean-false scan shows only the intended
    falses (contextLost, T11 highlightPresent, overlayDefaultVisible,
    overlayVisible).
  - T11 block still green (objectCount 19, firstWins, 13-children open,
    text-only no highlight, Escape, state restored).
  - T12: stopCount 14 + stopOrderMatchesSpec (titles vs §3.5 wording;
    every stop has body/refs/valid entryIds/pose); FP handoff (enter FP →
    start tour → FP off, tour active at stop 0, card visible); stop-0
    arrival (pose + target within 1e-3, highlight present, 13 children,
    counter text); deterministic auto-advance (dwell 100 ms + one 150 ms
    tick → stop 1) + dwellDefault 12000; pause freezes the timer across
    30 s of ticks; full walk 0→13 via next() with per-stop pose +
    highlight checks (walkOk true); next disabled at the last stop;
    prev works; drag-cancel interrupt (controls re-enabled, second call
    no-op); instant exit restores the pre-tour camera (1e-6), removes
    the highlight (12 children), hides the card, clears saved state;
    restart after exit works (not trapped); ALL toggle-UI checks true
    (cutaway hides/restores + layer sync, tachash peel, fire, flames,
    smoke, overlay on/off, overlay default hidden, all defaults restored);
    finalSceneChildren 12.
- Bug found + fixed during verification: the tour API exposed
  `dwellMs: { get(){}, set(){} }` — a plain object with two METHODS, NOT
  an accessor, so reads returned the holder object and writes never
  touched the closure variable. The auto-advance self-check caught it
  (stopIndexAfterTick 0 + dwellDefault false); correct form is
  `get dwellMs(){}` / `set dwellMs(v){}` on the API object. Rebuild +
  re-run: all green. (Recorded in the tracker notes as a gotcha.)
- Design notes kept honest: straight-line flights are NOT
  collision-checked (camera, not player — U-17); the tour never claims
  interpretive certainty (stop 11 carries the D-14 narration note; stop
  5 the U-1/U-11 disputes; stop 13 the D-6 contents tension).

### Honesty notes
- Tour timing (1.6 s transitions, 12 s dwell), camera poses, card/cluster
  placement, and the auto-advance/pause behavior are ALL scene choices —
  the spec mandates pause/next/prev/exit but says nothing about timing
  or viewpoints (U-17).
- The dwell/auto-advance test mutates dwellMs temporarily and restores
  the real value; the self-check leaves every toggle and the camera at
  its defaults.
- Lev 6:12–13 still pending the T13 source sweep (KI-14); stop 3's card
  cites it with the debt note.

### Current state
- The guided tour runs start→finish (14 stops, ordered per §3.5) with
  smooth camera focus, per-stop highlight, concise honest narration, and
  full pause/prev/next/exit control; it coexists with orbit, walk mode,
  and the info panel without trapping the user. The Scene-controls
  cluster exposes every deferred toggle, all driving verified hooks.
- Next: T13 — validation, testing, and final handoff (full verification
  sweep, docs sync, Lev 6 fetch, screenshot pass).
- Still nothing committed (no git repo; none requested).

## 2026-12-14 — T13: validation, testing, and final handoff (VERIFIED)

### Scope (as executed)
All 11 spec actions: run via documented commands, build + in-app checks,
console cleanliness, dimensions/counts vs the audit, orientation,
furniture placement, the full interaction sweep, screenshots, performance
+ responsive, docs sync, and the final report (docs/validation-report.md).
Scope correction recorded in the tracker: the T13 row previously read
"Polish: lighting, shadows, sky…" — the spec's T13 is validation/handoff
(lighting/shadows/sky shipped in T01/T02).

### Source debt cleared (KI-14)
- docs/source-verses/leviticus-6.md created: Leviticus 6, ESV via
  biblehub, fetched 2026-12-14, 23 verses in the established format.
  6:12–13 (perpetual fire) backs the altar META citation.
- All six debt references synced (courtFurnishings header + META note,
  objectData brazenAltar dims + 'theFire' detail, tourContent stop 3,
  sceneControls ×2): "Lev 6 now in docs/source-verses/, fetched
  2026-12-14". The T11 verbatim-note verify script re-run green after
  the change (the META note text changed, so the quoted claim changed in
  lockstep — 73 notes still verbatim).

### KI-13 resolved — deliberate re-tag decision
Chose RE-TAG over entry deletion: the middle-bar mesh now carries its own
META entry instead of the generic `tentBar`, so part-level clicks show the
precise Ex 26:28/36:33 label.
- tent.js: `addBar` gained an optional `meta` override; the middle-bar
  call passes `META.middleBar`. All other bars unchanged.
- objectData.js: boards entry partIds now include `tentMiddleBar`
  (72/72 applied ids); partIdsNote + header + refs comment + barsAndRings
  detail + the parts-list note updated (DEAD markers removed; the
  verbatim META note itself unchanged).
- Verify script (TEMP\opencode\verify-object-data.mjs): the three
  dead-id assertions flipped (tentMiddleBar must be claimed and must
  resolve to tabernacleBoards) → 73 notes / 72 defined / 72 claimed,
  ALL CHECKS PASSED.
- Caught by the headless false-scan: the T11 `firstWinsLookup`
  self-check assertion had encoded the dead-id state
  (`getObjectByPartId('tentMiddleBar') === null`) — the retag flipped it
  to false; updated to assert the resolved lookup. Rebuild + re-run:
  firstWins true again, everything else unchanged.

### T13 validation support (main.js + index.html)
- Console/error capture: `console.error` patched + window error/
  unhandledrejection listeners collect into `consoleErrors` (originals
  still run); §4.5 error state: an uncaught error shows an on-page
  message div instead of a silent blank canvas. The handler was probed
  for real (synthetic ErrorEvent → div asserted → probe entry removed
  from the capture).
- index.html: `#loading` placeholder, removed after the first
  synchronous render at init (also screenshot insurance: the canvas has
  content even before the first animation frame).
- `?shot=court|cutaway|ark` presets (poses mirror tour viewpoints — U-17
  scene choices; test-support only): deterministic camera + optional
  cutaway, followed by a synchronous render so the captured frame is
  preset-independent of RAF timing; `&shotprobe=1` samples the
  framebuffer (8×8 grid, T02 approach) into a `SHOTPROBE {json}` DOM
  node for --dump-dom.

### T13 self-check block (main.js, after the T12 block)
consoleClean · errorState probe · allDiagnosticsMatch (7 builders'
matchesLayout) · explicitDimsAll (court 100×50c centered 27:9/38:9;
tent 30c = 20+10 split U-5; tent centered N–S; altar 5×5×3c 27:1) ·
orientationAll (gate east +X, north −Z — U-6) · placementAll (laver
between door and altar 40:30; table+lampstand inside Holy Place,
opposite sides equal offset 26:35 — N/S assignment convention; incense
altar before the veil 30:6; ark inside Most Holy 25:22/26:34 — west
placement inferred U-7/KI-5, checked as placement not claimed explicit) ·
perf (30 synchronous renders, SwiftShader sanity gauge, NOT a GPU
benchmark) · responsive (container forced to 800×600 → onResize →
aspect + floored canvas pixels tracked, then restored exactly) ·
contextStillHealthy · loadingRemoved · priorBlocks aggregation
(navigation/hooks/infoPanel/tour key flags).

### Verification (VERIFIED)
- `npm run build` green (24 modules, 705.56 kB / 188.01 kB gzip).
- Node data verify (post-KI-13): ALL CHECKS PASSED (73/72/72).
- Headless full self-check on the FINAL build (attempt 1):
  T10 baselines unchanged (drawCalls 1230 / triangles 135762 / children
  12 / materials 19 valid / ready / pixelSample 16 colors 49–177),
  T11 green (firstWins true, objectCount 19), T12 green (order, walkOk,
  toggles, finalSceneChildren 12), T13 block ALL true, perf 7.9
  ms/frame; boolean-false scan returns only the intended falses
  (contextLost, highlightPresent, overlayDefaultVisible, overlayVisible).
- Screenshots: docs/screenshots/t13-court.png (218,954 B),
  t13-cutaway.png (272,229 B), t13-ark.png (233,393 B); shotprobe
  per-view content: court 16 colors (49–177), cutaway 21 (17–177), ark
  37 (0–161) — non-degenerate, distinct. Visual confirmation by an
  image-capable reviewer was not possible here — recorded honestly.
- Headless recipe gotchas found this session: (1) `--screenshot` output
  paths containing SPACES need embedded quotes inside Start-Process
  ArgumentList (unquoted, Edge received a truncated path and wrote
  nothing); (2) the PNG flush completes slightly AFTER process exit —
  wait ≥2 s before checking the file; (3) the T02 pixelSample block
  samples the FIRST RAF frame (rendered before shot presets apply) —
  per-view evidence must come from shotprobe, not pixelSample.

### Honesty notes
- Perf numbers are SwiftShader software rendering in headless Edge —
  sanity gauges, not GPU benchmarks; real-GPU frame rates unmeasured.
- Manual interaction (pointer-lock feel, drag-look, Esc-release) remains
  untested by hand (KI-9); the scripted route exercises the same code
  paths deterministically.
- Touch controls remain deferred (spec-optional, KI-12).
- KI-11 stays open: T13 established that three r169 runs the shadow pass
  BEFORE `info.reset()` (baseline stats = main pass only), but the T08/
  T09 delta decomposition was not achieved; baselines have been stable
  and identical since T09 and sceneChildren stays exactly 12/13.

### Current state
- Project complete: T00–T13 all VERIFIED. Build green; `?selfcheck=1`
  is the single-URL verification harness; docs fully synced
  (tracker/log/known-issues/uncertainties/README/validation-report).
- Nothing committed (no git repo; none requested — KI-10).

## 2026-12-15 — T14: Google Cardboard-style VR exploration mode (IMPLEMENTED — pending real-hardware verification, NOT VERIFIED)

### Scope (as executed)
Spec: WebXR `immersive-vr` preferred; Cardboard-style fallback (side-by-side
stereo + device-orientation tracking); gaze interaction with a visible dwell
indicator and cancellation; stationary comfort mode by default; honest docs;
never crash when VR is unavailable.

### New files
- `src/vr/orientation.js` — PURE, headless-testable math: W3C
  DeviceOrientation composition (ZXY/YXZ Euler + the −90° X camera correction +
  screen-angle compensation), recenter re-basing (baseline⁻¹ * world),
  side-by-side eye-camera parameters (halved canvas, IPD offset), and the
  yawToward convention matching the first-person controller.
- `src/vr/vrMode.js` — `VRExperience`: capability detection (guarded,
  async, cached); WebXR path (rig Group re-parenting the user camera,
  local-floor with local fallback, transient-input select = Cardboard magnet);
  Cardboard fallback (two eye cameras under a head Group, scissor/viewport SBS
  halves via a new `SceneManager.renderOverride` hook); gaze raycast
  (HUD/pads/panel first, then `userData.biblical` scene objects with
  infoPanel-identical pick semantics); 1.2 s dwell with a filling gold ring +
  instant look-away cancel + 0.5 s post-action cooldown; teleport pads HIDDEN
  until "Move" is toggled (stationary default), 6 viewpoints from layout
  anchors, 0.22 s fade teleports (user-initiated only); canvas-texture info
  panels reusing objectData entries; DOM bar (fallback) + head-locked HUD
  (Move / Recenter / Exit VR); toast messaging for denials/restrictions.

### Edited files
- `src/scene/SceneManager.js` — added `renderOverride` hook (null by
  default; loop renders through it only during a fallback session). Engine
  untouched; `setAnimationLoop` already routes through WebXRManager, so the
  WebXR path needed no loop change (verified against three r169 source).
- `src/ui/sceneControls.js` — "Enter VR" button (`onStartVR` hook); label
  reflects detected capability, never overclaims.
- `src/main.js` — VR instance + `onFrame` composition (tour then VR);
  `window.__vr`; additive `out.vr` selfcheck block (t13 aggregation
  untouched); `runSelfCheck` is now async (awaits capability detection +
  test-mode session). Unhandled rejections are still captured by the existing
  console-cleanliness probe.

### Honesty constraints honored
- 3DoF ONLY in the fallback (orientation, not position) — no room-scale
  claims anywhere in UI or docs.
- NO lens-distortion correction: no tested viewer profile exists; the spec
  forbids inventing optical calibration. Recorded as D-16 / U-19.
- The guided tour is NEVER auto-started by VR; entering VR exits an active
  tour/FP session (camera-handoff discipline); selfcheck asserts this.
- All VR scene objects are transient (session-scoped): headGroup + vrRoot +
  followGroup (15 children during a fallback session, back to the 12-child
  baseline after teardown — asserted).
- WebXR teardown restores the orbit camera EXACTLY (three overwrites the user
  camera's local transform + fov while presenting — saved before the session,
  restored after; verified in r169 source).

### Verification performed (headless only — NOT hardware)
- `node --check` clean on all 5 changed/new JS files; Vite serves all 200.
- Node pure-math run: 12/12 PASS (identity pose = (−√½,0,0,√½), unit-length
  invariance, 360° wrap, recenter identity/pass-through, yaw convention, eye
  params incl. odd/degenerate dims).
- Full headless selfcheck (Edge, `?selfcheck=1`): `out.vr` ALL true
  (capabilities settled; pure-math vectors; eye params; 6 viewpoints inside
  court/tent and facing their subjects; test-mode session: mode cardboard,
  +3 transient children, controls disabled, override set, pads hidden, eye
  offsets ±0.032, head at eye height, tour NOT auto-started, DOM bar
  suppressed; ticks no-throw; orientation changed + recenter snap-back; dwell
  progressed/cancelled/fired; teleport landed exactly; teardown restored
  scene/controls/render path/fov; unsupported-hardware start() explained
  without throwing; error null). t13 aggregates untouched and green
  (priorBlocksAll, consoleClean 0, allDiagnosticsMatch); baselines hold
  (sceneChildren 12, 19 valid materials).

### NOT verified (why T14 stays IMPLEMENTED)
- No real WebXR headset session, no real gyroscope, no Cardboard viewer:
  desktop/headless emulation cannot verify VR per the spec. The hardware
  checklist for a future VERIFIED pass lives in docs/vr-compatibility.md.
- Real-device unknowns recorded as U-19 (IPD default 0.064 m, dwell 1.2 s,
  viewpoint placements, SBS text sizing) — scene choices, adjustable.

## 2026-12-15 - T15: Tribal camps (Numbers 2 arrangement)

### Source preparation (content verified against biblehub)
- Fetched the full ESV Numbers 2 (34 verses) via biblehub into
  docs/source-verses/numbers-2.md, with cross-references into
  numbers-3.md (Levite ring directions + censuses) and the 22,000/22,300
  tension note. Numbers 3/4 were already in the source-verse set; the
  Kohath/Merari carrying charges were re-checked against numbers-4.md
  (4:4–15, 4:19–20, 4:24–33) before being cited on any card.

### Layout constants (src/config/layout.js)
- Appended the CAMP frozen tree: the four divisions with their explicit
  sides/order/chiefs/censuses/totals (all verbatim from the ESV text),
  the grand total 603,550 (2:32), the Levites-not-listed note (2:33;
  1:47), the Levite clans with explicit Num 3 directions, and the
  inferred spatial block (anchors 54–58 m, Levite ring 31 m, standards
  40 m, spacings, tent geometry, tent-count rule
  max(6, round(census/4000)), priest tents 5). Every explicit/inferred
  line is commented at the source; the count rule is flagged as a
  readability device, NOT a biblical number (U-20).

### Materials (src/materials/materials.js)
- 5 new materials via std(): campTentFabric + 4 division banner colors
  (Judah crimson-ish, Reuben green, Ephraim blue, Dan gold). All have
  refs: [] and INFERRED notes: the text describes the camp ARRANGEMENT
  only — tent materials/shapes/colors and banner designs are NEVER
  stated; the traditional emblems are later tradition and NOT depicted
  (D-17). Catalog 19 → 24 (recorded, not asserted).

### Builder (src/structures/camps.js — new)
- Ridge tents = triangular-prism CylinderGeometry (3 radial segments,
  thetaStart pi), apex up, long axis radial (Num 2:2 "facing the tent of
  meeting" — explicit alignment direction; tent FORM inferred).
- One merged BufferGeometry per clan (16 clan meshes: 12 tribal + 3
  Levite + priests) + 4 standards (acacia-wood poles INFERRED + plain
  banner planes). ~24 draw calls for the whole camp ring.
- 174 tents total via the documented count rule: 151 tribal + 18
  Levite + 5 priest.
- META userData.biblical on every mesh (census quoted verbatim per
  clan; every spatial value labeled inferred; the 22,000 vs 22,300
  tension recorded on the Levite cards).
- Geometry audits feeding the self-check: facingRadialOk, clusterSideOk
  (world bounding-box centroids on their explicit sides),
  clustersClearOfCourt (1 m clearance vs COURT_BOUNDS), countsOk
  (rule re-applied independently), matchesLayout aggregate.

### Wiring
- SceneManager: _addCamps() after _addVeilAndScreen() (the 13th direct
  scene child), campsGroup/campsDiagnostics, setCampsVisible() toggle
  hook (visibility-only — child count stays 13 either way).
- sceneControls: "Tribal camps" checkbox (default ON, visible by
  default; covers-peel pattern).
- objectData.js: 9 entries — campsOfIsrael (text-only overview,
  partIds: []), campJudah/campReuben/campEphraim/campDan (each 4 part
  ids: 3 clans + standard), campLevitesGershon/Kohath/Merari,
  campPriests. 19 → 28 entries; 20 new part ids (72 → 92 applied).
  Card references re-checked against the fetched numbers-3/4 text
  (Gershon service corrected to 3:25–26 + 4:24–28 after finding
  4:29–32 is Merari, not Gershon).
- main.js: out.camps selfcheck block (after out.vr): division sides,
  march order, ALL 16 census figures hardcoded from the ESV text,
  totalListed 603,550, leviteTotal 22,000, Levite sides, geometry
  audits, per-clan tent counts (19/14/14/12/15/11/10/8/9/16/10/13/
  6/6/6 + 5 priests = 174), toggle hook off→on restored + children
  unchanged, baselineSceneChildren === 13, entry lookups incl.
  part-id first-wins.
- Deliberate assertion updates (KI-13 precedent — assertions follow
  intentional change): ip.objectCount 19 → 28; tourOut.finalScene-
  Children 12 → 13. vrMode.js header + docs/vr-compatibility.md
  "12-child" wording synced (the VR block captures children
  dynamically).

### Verification
- node --check: all 8 changed files pass. npm run build: green, 28
  modules. Vite dev server serves / + all changed modules (200).
- Full headless selfcheck (?selfcheck=1, Edge headless, SwiftShader):
  IN PROGRESS at time of writing — this entry will be completed with
  the run's results (camps block + prior blocks + baselines).
- COMPLETED 2026-12-16 (ark-rebuild session): the full self-check run
  recorded in the 2026-12-16 entry below covers the camps block — ALL
  true (division sides, march order, every census figure, geometry
  audits, per-clan tent counts, toggle hook, part-id lookups) with the
  scene-children baseline updated 13 → 14 for the ark's glow air box
  (KI-13 precedent). T15 → VERIFIED.

## 2026-12-16 — Ark rebuild: realistic gold-overlaid chest, SDF cherubim, mercy-seat glow (VERIFIED)

### Scope (as executed)
Rebuild the ark of the covenant in the realistic style of the reference
project (github.com/Fours/tabernacle, src/scene/ark.js + arkGlow.js),
adapted to THIS project's conventions: E–W long axis (2.5c along X,
against the west wall at cx = −19.3167), 0.4572 m/cubit fidelity, the
existing layout constants, and the honesty rules (every mesh carries
userData.biblical; inferred detail labeled INFERRED; matchesLayout
compares built values vs layout.js). The ark stays in the Most Holy
Place (biblically correct: Ex 25:22 — behind the veil; the request's
"inside the Holy Place" wording was NOT followed).

### New files
- `src/structures/arkParts.js` — part/boxPart/merge helpers, flat UVs.
- `src/structures/arkOrnament.js` — crown (zer) profile geometry + the
  merged chest ornament: moulded plinth, framed recessed relief panels
  with almond-leaf scrollwork and rosettes, corner pilasters, short
  leaf feet, lobed ring plates, palmette-and-almond seat-border
  frieze. Axis mapping: long-side treatment on the N/S faces (ring
  sides), big-panel treatment on the E/W faces, lid-frieze keep-out at
  the cherub feet zones. Ancient Near Eastern plant motifs — scene
  choices, not biblical claims (U-21).
- `src/structures/arkCherubim.js` — kneeling cherubim SDF sculpture
  baked once with MarchingCubes (resolution 112) + layered feather
  wings (194 blades per cherub along a curved wing bone). Figure form
  per the RABBINIC TRADITION (Sukkah 5b; Rashi on Ex 25:18): kneeling,
  heads bowed toward the seat, hands joined, two wings each raised and
  spread forward so the tips nearly meet above the seat's centre.
  SUPERSEDES the 2026-12-14 Ezekiel-style build (U-18 rewritten).
- `src/scene/arkGlow.js` — SCENE EFFECT (not in the text): a warm
  unseen light above the mercy seat — caustic bands patched into the
  ark's three material clones + raymarched air shafts in the room
  (20 steps, additive, fog-aware, camera-inside depth-test toggle).
  NOT a THREE light (light budget unchanged); per-frame drive is
  uniform-only. The glory (Ex 40:34–35) is not depicted as a lamp.

### Rewritten
- `src/structures/mostHolyPlace.js` — 12 meshes (chest / crown /
  ornament / rings+staples / poles+caps / seat / west+east cherub / 2
  tablets / urn / rod); group at (cx, 0, cz); ALL geometry built in
  ark-local coordinates so the blood shader's object-space mask works
  unchanged. Material split: bodyMat = goldOverlay clone (chest +
  poles), seatMat = goldSolid clone (crown, ornament, rings, seat),
  cherubMat = goldSolid clone (cherubim — NOT see-through);
  setContentsSeeThrough toggles body + seat only. Blood stain
  (addMercySeatBlood, Lev 16:14–15 scene effect) patched onto seatMat
  FIRST, then patchArkGlow chains the glow on top of all three clones
  (each patch chains the previous onBeforeCompile + a cache-key
  suffix). New diagnostics: ark.bloodStainBuilt,
  ark.glowSurfacePatched = 3, ark.feetBuilt = 4; cherubim.kneeling,
  wingsBuilt = 4, featherBladesBuilt = 388,
  wingTipHeightAboveSeatM = 0.722 measured (matchesLayout does NOT
  compare it against the tradition's ~10 handbreadths — a tradition,
  not a biblical dimension). contents/overlay/setContentsSeeThrough
  and the group/subgroup names preserved (main.js self-check
  constraints).

### Layout (src/config/layout.js)
- ARK extended: mercySeat.thicknessM (one handbreadth per Sukkah 5a
  tradition — inferred VALUE, footprint explicit 25:17) + detail block
  (footHeightM/footSizeM/crownWidthM/crownBelowM/crownLipM/
  cherubKneesM/cherubHeightM); ARK_POLES rewritten with the reference
  dims (poleLineOffsetM, poleHeightM, ring/pole radii); collider
  widened by crownWidthM. Pole LENGTH kept at 4.5c (the reference's
  3.4c-per-side poles would breach the west wall at this project's
  anchors). Comment fixed: 25:12 names four CORNERS (the rings), not
  "four feet" — the feet' form is inferred.

### Wiring + docs
- SceneManager: createArkGlow() added after _addMostHolyPlace() (the
  14th direct scene child); the animation loop drives
  arkGlow.userData.update(clock.elapsedTime) next to updateAltarFire.
- main.js self-check baselines: sceneChildren 13 → 14 (both
  baselineSceneChildren and tourOut.finalSceneChildren — KI-13
  precedent: assertions follow intentional change).
- objectData.js: arkOfTheTestimony card rewritten (arkOrnament part id
  added; 92 → 93 applied ids; per-part notes updated: crown profile
  inferred, ornament reconstruction, rings at the corners — no feet
  claim); mercySeat card rewritten (rabbinic-tradition cherub form +
  new sceneEffects section: blood + glow, builder META notes carried
  VERBATIM). Tour stop 13 (tourContent.js) synced.
- docs/uncertainties-and-inferences.md: U-18 rewritten (tradition
  form; the superseded Ezekiel-style build recorded); U-21 added
  (reconstruction details + the two scene effects).
- r169 compatibility verified against three's source before writing:
  RE_Direct macro + signature (lights_physical_pars_fragment),
  IncidentLight + inverseTransformDirection (common chunk),
  MarchingCubes API (field/isolation/count/positionArray/
  normalArray/update), meshphysical_frag chunk order (emissivemap →
  lights_begin → lights_maps), geometryClearcoatNormal always in
  scope at the injection point.

### Verification (all run 2026-12-16)
- Headless geometry test (temporary script, deleted before commit):
  builds in ~730 ms; 12 meshes; 201,372 triangles; NO NaN vertices;
  world bbox (−20.003, 0, −0.449)..(−17.945, 1.495, 0.449);
  matchesLayout true; wingsOvershadowSeat true;
  wingTipHeightAboveSeatM 0.722.
- META-verbatim check (temporary script, deleted): all 11 META notes
  in mostHolyPlace.js appear verbatim in objectData.js (T13
  convention; the blood note is carried into the mercySeat card's
  sceneEffects section).
- npm run build: green on the final source.
- Full headless self-check: Edge 159.0.4402.55 headless + SwiftShader
  against vite preview, `?selfcheck=1 --dump-dom` via
  Start-Process -Wait -RedirectStandardOutput (10.6 s, 32,247-byte
  dump). Results: ready true, contextLost false, consoleClean true
  (0 console errors — the blood/glow/shaft shaders compile clean);
  drawCalls 1246 (T13 baseline 1230), triangles 336946 (T13 baseline
  135762 — the SDF cherubim dominate the increase), sceneChildren 14;
  mostHoly.matchesLayout true with ark footprint 1.143×0.6858, height
  0.6858, center (−19.3167, 0), feetBuilt 4, ringsBuilt 4,
  poleWestEnd −20.0025 clears the wall / poleEastEnd −17.9451 clears
  the veil (1 Kgs 8:8 bounds pass), bloodStainBuilt true,
  glowSurfacePatched 3; cherubim built 2 / wingsBuilt 4 /
  featherBladesBuilt 388 / facesEachOther / wingsOvershadowSeat true /
  tip height 0.722 m; perf 9.28 ms/frame avg (SwiftShader sanity
  gauge, T13 was 7.9); pixelSample 19 unique colors; tour
  finalSceneChildren 14; camps baselineSceneChildren 14;
  t13.allDiagnosticsMatch true, priorBlocksAll true, navigation
  routeCompleted true, VR block ALL true. Recursive falsy-leaf scan:
  only the five INTENDED falses (contextLost,
  mostHoly.contents.overlayDefaultVisible/overlayVisible — D-6
  overlay hidden by default, infoPanel textOnly/closed
  highlightPresent — no highlight in those states).

### Headless recipe note (recorded for future runs)
- `cmd /c msedge.exe ... > file` HUNG with a 0-byte dump for 25+
  minutes (killed); `Start-Process -Wait -RedirectStandardOutput`
  with the same flags completes in seconds (plain page 6.4 s,
  selfcheck 10.6 s). The documented retry-loop recipe still applies
  (≤4 attempts, unique user-data-dir, keep the first dump containing
  the SELFCHECK marker, no --virtual-time-budget); Edge is now
  159.0.4402.55.

### Honesty notes
- Cherub figure form: the text gives NO figure details — the
  kneeling tradition form (Sukkah 5b) is a labeled choice; the
  change from the earlier Ezekiel-style build is recorded in U-18,
  the META notes, the mercy-seat card and tour stop 13.
- Blood + glow are SCENE EFFECTS, labeled as such in the UI and docs
  (U-21); neither adds a light or a biblical claim.
- The reference project's subsystems not present here were skipped
  deliberately (ao.js, colliders.js, dustMotes, IL_GLINT,
  quality.js): fixed 20 raymarch steps; the project's linear
  THREE.Fog is handled inline (smoothstep(fogNear, fogFar, depth)).

### Current state
- Build green; full headless self-check green on the final build.
- T15 → VERIFIED (its in-progress run completed by this session's
  green run). New work committed per the repo's established pattern.

## 2026-12-16 — Veil: cherubim woven into the needlework + folded cloth (VERIFIED)

### Scope (as executed)
Render the veil's cherubim (Ex 26:31; 36:35 — "cherubim skillfully
worked into it", materials + design EXPLICIT) the way the reference
project does (github.com/Fours/tabernacle, src/scene/veil.js +
cherubimWeave.js): WOVEN INTO the fabric, not sculpted. Ported the
reference's procedural cherubim texture + adapted its folded-cloth
mesh to this project's veil (10c × 10c plane at x = −16.002 facing
east). The tent-door screen KEEPS the single-color stand-in
(needleworkMixed): 26:36 names needlework but NO cherubim — no scope
creep. The court gate screen is untouched (its own striped material).

### New files
- `src/materials/cherubimWeave.js` — port of the reference's
  cherubimWeave.js (createCherubimTexture + seeded PRNG + paintWeave +
  createLinenTexture + the figure/garden drawing helpers kept intact,
  including the unused profile-figure path): the design is drawn at
  one pixel per thread (TH = 3), enlarged without smoothing, then
  given a plain-weave thread pass, so outlines step like real tapestry
  weaving. Veil configuration: { w: 10, h: 10, ppc: 160, cols: 3,
  rows: 3, border: true, seed: 53 } — frontal ANE-style winged
  figures, dyed border bands, palms + lily/pomegranate stalks between
  them (cf. 1 Kgs 6:29; 7:19), muted natural-dye tones. Hues/style/
  grid/counts NOT stated in the text: artistic reconstruction
  (U-22). Browser-only (canvas), like the rest of the material
  library.

### Changed
- `src/materials/materials.js` — new `veilNeedlework` material
  (cherubim map + fine-twined-linen bumpMap repeated per ~0.5 m tile,
  roughness 0.88, DoubleSide; catalog 24 → 25, recorded not asserted;
  refs Ex 26:31/26:33/36:35, INFERRED pattern note). `needleworkMixed`
  note rewritten: it now covers the door screen + linen tabernacle
  strips only (refs updated to 26:1/26:36/36:8/36:37).
- `src/config/layout.js` — VEIL comment updated (no longer a
  solid-color stand-in); new `VEIL.cloth` constants (cols 180, rows
  16, sagM 0.06c, foldBaseM 0.05c, foldWave1M 0.7c, foldWave2M 1.7c —
  INFERRED scene choice, adapted from the reference). 180 columns =
  18 per cubit, so the pillar z's (±1c, ±3c) fall exactly on grid
  vertices.
- `src/structures/veilAndScreen.js` — the veil plane is now a
  subdivided cloth (180×16 = 5,760 tris): soft vertical folds + a
  gentle top-edge droop between the supports (embedded N/S ends +
  four hook lines), fold amplitude ZERO at every support so the
  hook-tip invariant holds; hem straight at the floor; UV v = 1 at
  the top so the woven figures stand upright. New diagnostics:
  clothGrid, cherubimWoven, hookTipsTouchCloth (audited from the
  built geometry); footprintM now MEASURED from the float32-stored
  cloth bounding box (new nearBuilt 1 µm tolerance — the float32 ulp
  at ~16 m / ~4.6 m is ~1.9e-6 / ~4.8e-7, far below any physical
  dimension). KNOWN LIMITATIONS + META.veilFabric rewritten; the
  door screen keeps makeFabric/needleworkMixed unchanged.
- `src/data/objectData.js` — veil card: certainty string + materials
  line + per-part note synced with META.veilFabric (verbatim check
  1/1 green).
- `docs/uncertainties-and-inferences.md` — U-22 added (veil cherubim
  weave: figure style/hues/grid inferred; distinct from the ark's
  mercy-seat cherubim, U-18).

### Verification
- Headless geometry test (stubbed materials, test-veil-build.mjs —
  deleted before commit): matchesLayout true; cloth 3,077 verts /
  5,760 tris, no NaN; x within ±foldBaseM; y span [0, heightM];
  top edge at heightM, hem at floor; UV range [0,1]²; hook contact
  at all four pillar lines re-derived independently; folds present
  (max deviation 0.0213 m); pillar z's on grid vertices.
- npm run build green.
- FULL headless self-check (Edge headless + SwiftShader, first
  attempt): consoleClean 0 errors (the 1600×1600 cherubim canvas +
  linen bump generate clean), materials count 25 catalogValid true,
  veilScreen.matchesLayout true, cherubimWoven true,
  hookTipsTouchCloth true, clothGrid 180×16, footprint 4.572 ×
  4.572 m; drawCalls 1246 (unchanged — the veil is still one draw),
  triangles 342,704 (+5,758 = cloth 5,760 − plane 2), sceneChildren
  14; perf 12.39 ms/frame avg (SwiftShader sanity gauge, T16 was
  9.28 — the textured cloth costs software-renderer time);
  pixelSample 19 unique colors; t13.allDiagnosticsMatch true,
  priorBlocksAll true; camps + VR + tour blocks ALL true; only the
  five intended falses.
- META-verbatim: veilFabric note appears verbatim in objectData.js.

### Honesty notes
- The cherubim are WOVEN (needlework, 26:31 "skillfully worked"),
  NOT sculpted — sculpting would misread the text. Their style,
  hues, 3×3 grid and counts are reconstruction (U-22), labeled in
  the material note, META, KNOWN LIMITATIONS and the objectData card.
- Cloth drape (folds + droop) is an INFERRED scene choice; the
  fold-amplitude-zero-at-supports rule keeps the hook-tip invariant
  (26:32) auditable in the builder.
- The door screen's needlework stays a stand-in: 26:36 names the
  yarns but no cherubim — depicting them there would be invention
  beyond the text.

### Current state
- Build green; full headless self-check green. New work committed
  per the repo's established pattern.

## 2026-12-16 — Lampstand: realistic ornament + handbreadth proportions (VERIFIED)

### Scope (as executed)
Rebuild the golden lampstand (menorah) the way the reference project
does (github.com/Fours/tabernacle, src/scene/menorah.js): a realistic
hammered-gold reconstruction — tripod base, semicircular arms, fluted
almond-blossom cups, hanging leaves, spouted oil lamps — instead of the
previous primitive stand-in (cylinder stem + sphere cups + cone calyxes).
Kept THIS project's honesty rules (userData.biblical on every mesh,
INFERRED labels, diagnostics + matchesLayout vs layout.js) and the ESV
COUNTS. The reference's own grouping was NOT copied wholesale: two
deliberate divergences are recorded (below) and labeled in-app.

### New files
- `src/structures/lampstandOrnament.js` — port of the reference's
  menorah.js geometry primitives (handbreadth lathe / sculpt / leafGeo /
  whorl / beads / fillet; the fluted almond-blossom cup gavia, the
  five-petalled blossom perach, the lobed knob kaftor, the spouted oil
  lamp, the semicircular ArmCurve, the moulded tripod base). Grouped so
  each ESV-counted part is ONE geometry: 6 branches, 22 cups, 22 calyxes,
  3 pair-calyxes, 22 flowers, 7 lamps + the uncounted merged body.
  Returns MEASURED extents (heightM / reachX / reachZ, float32) + the
  exact seatHeightM (topHb + 3 cup units = 18 hb).

### Changed
- `src/config/layout.js` — LAMPSTAND reworked to handbreadth (hb)
  proportions: hbM, heightM = 3c (18 hb seats, Menachot 28b), armRadiiHb
  [6,4,2], armCenterHb 14.5, topHb 15, pairCalyxHb [8.5,10.5,12.5],
  shaft/arm radii, ornamentReachHb 0.65 + baseReachM (declared collider
  coverage). EXPLICIT counts unchanged (22 cups / 25 calyxes / 22
  flowers / 3 pairs / 7 lamps / 6 branches). The lampstand collider box
  now derives E–W from (armRadiiHb[0] + ornamentReachHb) × hbM and N–S
  from baseReachM.
- `src/structures/holyPlaceFurnishings.js` — the lampstand section now
  builds from lampstandOrnament.js: one mesh per ESV-counted part, tagged
  with its META (new `lampBowl` part for the seven spouted lamps). New
  diagnostics: lampsBuilt, seatHeightM, totalHeightM; footprintM now
  MEASURED (nearBuilt 1 µm float32 tolerance, veil convention). Flames
  moved to one cone per lamp spout (lampTops). META lampstandBody /
  lampBranch / lampCup / lampCalyx / lampFlower / lampFlame notes
  rewritten; lampBowl added. matchesLayout checks seat == heightM
  (nearBuilt) and the measured footprint fits the declared collider
  coverage (containment, not equality — the ornament is organic).
- `src/main.js` — walk-route comments updated to the new lampstand
  footprint (the two-leg detour + axis leg clearances re-derived; the
  route waypoints are geometry-derived and unchanged — the narrower
  tripod base only adds clearance).
- `src/data/objectData.js` — lampstand card synced with META (verbatim):
  dims line now cites Menachot 28b tradition (18 hb = 3c seats) instead
  of "~2-cubit inferred"; per-part notes rewritten + lampBowl added;
  partIds extended.
- `src/data/tourContent.js` — tour stop 9 body synced (traditional
  proportions, labeled tradition not biblical dimension); camera target
  raised to frame the taller stand.
- `docs/uncertainties-and-inferences.md` — U-10 lampstand clause updated;
  U-23 added (ornament + handbreadth proportions inferred; the two
  reference divergences recorded).

### The two reference divergences (labeled)
1. **ESV counts, not Menachot 28b grouping.** The reference groups three
   cups → one knob → one flower per column (~9 flowers). This scene keeps
   the plain ESV reading of 25:33–34 — each cup "with calyx AND flower" —
   so all 22 cups carry their own calyx + flower (22 / 25 / 22), and the
   25:35 "calyx under each pair" (3) is a lobed boss at each pair's
   spring point. The reference's base crown flower is NOT built (the ESV
   flower count must not be inflated by ornament).
2. **Gold tongs + trays kept** (25:38; 37:23 explicit) — the reference
   omits them; the ESV names them, so this scene does too.

### Verification
- Headless geometry test (stubbed materials, lampstand-geo-test.mjs —
  temp, not committed): 20/20 PASS. Mesh census 87 lampstand meshes
  (1 body + 6 branches + 22 cups + 25 calyxes + 22 flowers + 7 lamps +
  4 utensils) + 14 flame meshes; no missing biblical metadata; no NaN
  geometry; matchesLayout true; seatHeightM == 3c; measured footprint
  (x 1.005 m, z 0.390 m) within the declared collider coverage.
- npm run build green (35 modules).
- FULL headless self-check (Edge headless + SwiftShader, first attempt):
  consoleClean 0 errors; materials 25 catalogValid true;
  holyPlace.matchesLayout true; lampstand branchesBuilt 6 / cupsBuilt 22
  / calyxesBuilt 25 / flowersBuilt 22 / pairCalyxesBuilt 3 / lampsBuilt 7
  / flamesBuilt 7; seatHeightM 1.3716; footprint x 1.005 / z 0.390 m;
  drawCalls 1252 (+6 — the ornament adds one merged body draw + per-part
  lamp meshes vs the old primitives), triangles 464,908 (+122,204 — the
  lathe/sculpt ornament), sceneChildren 14; perf 9.81 ms/frame SwiftShader
  sanity; holyPlaceHooks flames + smoke all true; t13.allDiagnosticsMatch
  + priorBlocksAll true; navigation routeCompleted true (lampstand detour
  leg arrived); tour + camps + VR blocks ALL true; only the five intended
  falses (contextLost, mostHoly overlayDefaultVisible/overlayVisible,
  infoPanel textOnly/closed highlightPresent).
- META-verbatim: the six rewritten lampstand META notes + lampBowl appear
  verbatim in objectData.js.

### Honesty notes
- The COUNTS are explicit arithmetic (25:31–37) and unchanged. The
  ORNAMENT (fluted cups, five-petalled blossoms, lobed knobs, hanging
  leaves, spouted lamps, tripod base) is Ancient Near Eastern plant-form
  reconstruction — a scene choice, not a biblical claim (U-23). The
  tripod base follows Rashi on 25:31 (tradition).
- The VERTICAL LAYOUT (18 hb = 3 cubits to the seats; arm radii/spring
  points) is Menachot 28b TRADITION, not a biblical dimension — the text
  gives NO height (U-10 family). Labeled in layout.js, META, objectData,
  tour, and U-23.
- Spout directions (six outer toward the centre, Rashi 25:37; middle
  facing west, Menachot 98b "western lamp") are tradition, labeled.
- Branches sweep EAST–WEST (this project's labeled scene choice; the
  N–S reach would breach the inner south wall). The measured footprint
  is checked for CONTAINMENT within the declared collider coverage, not
  equality — the ornament is organic, so an exact-match assertion would
  be dishonest.

### Current state
- Build green; full headless self-check green. New work committed
  per the repo's established pattern.

## 2026-12-16 — Both altars: realistic rebuild (bronze altar fire + incense altar ornament) (VERIFIED)

### Scope (as executed)
Rebuild BOTH altars the way the reference project does
(github.com/Fours/tabernacle, src/scene/altar.js + incenseAltar.js +
incenseOrnament.js + its full fire chain): the bronze altar of burnt
offering gains the traditional sub-structure (ledge below the rim,
diagonal bronze lattice net to halfway, square-foot horns, hearth with
ember bed under a cast top grate, acacia-cored carrying poles) and the
reference's raymarched perpetual fire; the altar of incense gains the
crown (zer) profiled moulding, the almond-tree ornament vocabulary
(panels / friezes / plinth / corner rolls / horn calyces), the gold
firepan + coals, and the smoke ribbon. Kept THIS project's honesty
rules (userData.biblical on every mesh, INFERRED/TRADITION labels,
diagnostics + matchesLayout vs layout.js) and the ESV COUNTS. Five
deliberate divergences from the reference are recorded (below) and
labeled in-app.

### New files
- `src/scene/fireCommon.js` — shared fire-chain helpers (noise, palette,
  uniforms).
- `src/scene/fireVolume.js` — the raymarched flame volume (the reference
  fire.js core).
- `src/scene/fireParticles.js` — sparks / embers / ash particle system.
- `src/scene/fireSmoke.js` — `createIncenseSmoke` (thin swaying thread
  splitting into wisps; {mesh, update(time), dispose()}) reused for the
  altar fire's smoke column.
- `src/scene/fire.js` — `createFire` ({group, light, uniforms, level,
  update(dt, time), dispose()}); re-exports createIncenseSmoke.
- `src/scene/firewood.js` — the kindling/wood geometry under the grate.
- `src/scene/altarFire.js` — `createAltarFire` assembles hearth + ember
  bed + top grate + fire volume + particles + smoke + light rig; returns
  a THREE.Group with userData.fire (shared uniforms),
  userData.update(elapsed), userData.colliders.
- `src/materials/metalWear.js` — shader patches: addBronzeWear,
  addAltarBlood, addGoldWear (local-frame masks), addGoldPatina,
  addFireBounce (fire-lit bounce term fed from the fire level uniform).
- `src/structures/incenseOrnament.js` — `incenseOrnamentParts(d)`
  (crown / plinth / panels / corners / calyx groups) +
  `incenseGroundBoxes(d)`; 2-ring adaptation at ringX = 0 (the
  reference's central frieze rosette dropped; single lobed plates N/S,
  single beaded rosettes E/W).

### Changed
- `src/config/layout.js` — ALTAR + INCENSE_ALTAR rewritten to the
  reference-traditional dims with TRADITION/INFERRED labels on every
  value the text does not state. Bronze: boardThicknessM 0.35c,
  hornHeightM 1c (TRADITION), horn base/tip radii + foot fraction +
  outward lean, ledge {topM 2.25c TRADITION, projectionM, thicknessM},
  grating {bottomM 1.5c explicit-halfway, barSizeM, spacingM}, ring
  {radiusM, tubeM}, poles {radiusM, overhangM}, hearth {dropM 0.9c
  TRADITION earth-fill, grateDropM 0.18c, grate bar dims}, utensils 2 of
  each. Incense: hornHeightM 0.45c (TRADITION), horn inset/lean, crown
  profile constants, ornament dims, ring Y/Z per the reference contract
  (ringY = H - ringDrop; ringZ = S/2 + RING_R + RING_T*0.3), pan scale.
  COLLIDERS unchanged — declared body footprints still govern the walk
  route; ledge/net/poles/crown/plinth/firepan are non-colliding
  decorative extensions (documented). Horn comments in layout.js carry
  the "rabbinic tradition" labels (the reference's own dimensions.js
  labels).
- `src/structures/courtFurnishings.js` — full rewrite of the altar
  section: merged board mesh (4 boards, wear+blood patched bronze
  clone 'altar-bronze', DoubleSide shadowSide), merged ledge + lattice
  (168 bars / 20 rails) + 4 horns (square-foot tube sweep, separate
  mesh, receiveShadow only) + 4 rings + 2 E-W poles (bronze shell +
  acacia core ends), hearth ember bed + cast top grate, utensils
  lathe-built 2-of-each on the east side (10 meshes), and the fire:
  createAltarFire group named 'furnishings.altarFire' (raycast disabled
  on the particle/flame meshes by name), updateFire(elapsed) driver,
  setAltarFireVisible hook unchanged. Diagnostics: boardsBuilt,
  hornsBuilt, ledgeBuilt, latticeBars, latticeRails, ringsBuilt,
  polesBuilt, footprintM, bodyHeightM, hornTopM (measured), hearth
  {grateTopM, bedM, innerM}; utensilsBuilt 2-of-each; fireVisible;
  matchesLayout checks measured footprints/heights/hearth against
  layout.js.
- `src/structures/holyPlaceFurnishings.js` — incense section rewritten:
  seven merged tagged meshes per part kind (body / crown / ornament /
  horns / rings / poles / firepan) sharing ONE builder-local gold clone
  'incense-altar-gold' (addGoldPatina {scale 2.0, tarnish 0.2, grime
  0.4} + addGoldWear local-frame masks); horns = reference TubeGeometry
  taper + tip sphere, sunk H - 5mm, hornTopM measured from the merged
  geometry; firepan lathe + 8 coals (icosahedron spots; vertex-color
  glow via totalEmissiveRadiance patch, emissive base 2.2 for this
  no-bloom rig, color attribute set AFTER part()); smoke ribbon mesh
  'incense-smoke' raycast disabled; updateFx(elapsed) returned and
  driven by SceneManager after updateAltarFire. META: incenseHorn /
  incenseMolding relabeled (crown zer), NEW incenseOrnament +
  incenseFire + incenseSmoke entries; incenseRing/incensePole notes
  updated. Diagnostics: bodyBuilt, hornsBuilt, moldingBuilt,
  ornamentBuilt, ringsBuilt, polesBuilt, firePanBuilt, coalsBuilt,
  footprintM (measured), bodyHeightM, hornTopM (measured), centerM,
  smokeVisible.
- `src/scene/SceneManager.js` — _addHolyPlaceFurnishings stores
  this.updateHolyPlaceFx; render loop calls it after updateAltarFire
  (line ~460). Toggle hooks untouched: setAltarFireVisible
  ('furnishings.altarFire'), setLampstandFlamesVisible
  ('holyPlace.lampstandFlames'), setIncenseSmokeVisible
  ('holyPlace.incenseSmoke').

### The five reference divergences (labeled)
1. **ESV counts, not the reference's figures.** The incense altar keeps
   the ESV's TWO rings (30:4; 37:27) — ONE centered ring per N/S side
   (ringX = 0) — NOT the reference's four (2 per side at +/-0.3c). The
   bronze utensils keep 2-of-each (10 pieces) on the east side; the
   reference's lathe shapes were ported around that count.
2. **Horn heights are TRADITION** per the reference's own labels: 1c
   (bronze, "rabbinic tradition") and 0.45c (incense, "smaller than the
   bronze altar's"). The text is silent on both; U-10 updated.
3. **Fire light scales to this project's daytime rig.** The reference
   runs a night scene with bloom; this scene is daytime with
   NoToneMapping and no bloom. Intensity 105 -> 20, fill 14 -> 5
   (decay 1.5 + distance cutoff kept); coal emissive 10 -> base 2.2
   with pulse. Ramp documented in altarFire.js.
4. **Incense firepan + coals are an INFERRED scene representation** of
   the explicit burning (30:7-8; 40:27): the text describes no firepan,
   coals, or kindling for THIS altar. The Yom Kippur censer coals
   (Lev 16:12) are NOT claimed to come from this altar — the text does
   not name the source altar. (The card's earlier "its coals filled the
   censer" claim was corrected in objectData + tour stop 10.)
5. **fireFlames.js NOT ported** — the lampstand's cone flames shipped
   at ceba8a2 and stay.

### Verification
- Headless geometry test (stubbed materials, altar-geo-test.mjs — temp,
  not committed): ALL PASS. Court census 26 meshes (1 board + 1 ledge +
  1 horn + 1 grating + 1 ring + 2 poles + 5 fire + 10 utensils + 4
  laver), holyPlace 152 meshes; no NaN geometry, no missing biblical
  metadata; matchesLayout true both sides. Measured: bronze hornTopM
  1.8649 (H - 5mm + 1c + tip), grateTop 1.2893 / bed 0.9601 / inner
  1.966; incense hornTopM 1.1266, footprint 0.4572 square, center
  (-15.0876, 0). One real bug found + fixed by the test: the horn
  sweep's index loop ran j <= rs, wrapping the last ring's quads out of
  range (NaN vertices) — now j < rs (the seam column duplicates column
  0, so the strip tiles exactly).
- npm run build green (44 modules).
- FULL headless self-check (Edge headless + SwiftShader, first attempt):
  consoleClean 0 errors (fire/volume/particle shaders compile);
  materials 25 catalogValid true; furnishings.matchesLayout true
  (boards 4 / horns 4 / ledge / latticeBars 168 / rails 20 / rings 4 /
  poles 2 / hornTopM 1.8649 / hearth 1.2893+0.9601+1.966 / utensils
  2-of-each); fireHook all true default-on; holyPlace.matchesLayout
  true (horns 4 / crown / ornament / rings 2 / poles 2 / firepan + 8
  coals / hornTopM 1.1266 / smokeVisible true); holyPlaceHooks flames +
  smoke all true; drawCalls 1171 (-81 — the merged meshes outweigh the
  new fire chain), triangles 569,520 (+104,612 — fire chain +
  ornament), sceneChildren 14; perf 10.9 ms/frame SwiftShader sanity;
  t13.allDiagnosticsMatch + priorBlocksAll true; navigation
  routeCompleted true; tour + camps + VR blocks ALL true (tour toggles
  include fire/flames/smoke/overlay all green); pixelSample 22 colors;
  only the five intended falses (contextLost, mostHoly
  overlayDefaultVisible/overlayVisible, infoPanel textOnly/closed
  highlightPresent).
- META-verbatim: the 11 court + 8 incense META notes appear verbatim
  in objectData.js (meta-verbatim-altars.mjs, 0 failures).

### Honesty notes
- The explicit facts are unchanged: bronze 5x5x3c boards/horns/grating/
  rings/poles/utensils/perpetual fire (27:1-8; 38:1-7; Lev 6:12-13;
  Num 4:8); incense 1x1x2c solid block / crown / 2 rings / 2 poles /
  morning-twilight burning (30:1-8; 37:25-28; 40:26-27).
- EVERY new sub-structure value the text does not state is labeled
  TRADITION or INFERRED in layout.js comments, META, objectData, tour
  and U-24: board thickness, ledge frame (2.25c top), lattice bar
  size/pitch, horn dims (heights per rabbinic tradition), hearth +
  grate, pole radius/overhang, crown profile, panels/plinth/friezes/
  rolls/calyces, firepan + coals + smoke, fire rendering.
- The incense firepan/coals claim is deliberately weak: the burning is
  explicit, the apparatus is not (U-24). The Lev 16:12 censer provenance
  is NOT asserted anywhere in the scene.
- Colliders are the declared body footprints only; the walk route is
  unchanged and re-verified (routeCompleted true).

### Current state
- Build green; full headless self-check green. New work committed per
  the repo's established pattern.

## 2026-12-16 — Tour stop 4 fix: laver camera moved south of the altar (VERIFIED)

### Problem
Stop 4 (The Bronze Laver) posed the camera at (0.8, 3.2, 5.2) — east-
southeast, high — looking back west at the laver. But the laver stands
WEST of the altar (between the tent door and the altar, Ex 40:30), so
the sight line to the laver clipped the altar's SW corner: a raycast
harness (laver-view-test.mjs, temp) found 18 of 22 laver samples
blocked — 15 by burntAltarBoard, 3 by altarLedge. The laver (0.69 m
tall) sat behind the 1.37 m altar body + horns + fire.

### Fix
tourContent.js stop 4 pose → pos [-5.3, 1.75, 3.1], target [-5.715,
0.5, 0]: south of the court axis (the +z side stop 3 already uses),
eye height, ~3.4 m out. The sight line's x stays west of the ledge's
west face (-4.846) the whole way, and it passes ~0.2 m above the south
pole's end at the pole line (z +1.52, axis y 0.83) — no altar part,
ledge, net or pole can block it. Composition: the laver centered, the
tent-door screen framing the right edge (the washing gated the
approach to the door, 30:17-21 — the narration's own geography).

### Verification
- Raycast harness: OLD pose FAIL (18 blocked); new pose PASS — 0
  blocked, 0 missed, 0 outside the 55-degree frustum at 16:9 and 4:3,
  over 20 laver samples (rim ring x8, water x5, bowl flank x4, foot,
  mid). Rim/flank samples inset 2 cm so rays land ON the lathe instead
  of grazing its exact edge (a numerical artifact, not visibility).
- npm run build green (44 modules).
- FULL headless self-check (Edge headless + SwiftShader, first
  attempt): tour.walkAllStops walkOk (every stop settles on its pose,
  including the new one), stop0Reached posOk/targetOk, tour toggles
  green, consoleClean 0 errors, t13.allDiagnosticsMatch +
  priorBlocksAll true, navigation routeCompleted, perf 14.75 ms/frame
  SwiftShader sanity; only the five intended falses.

## 2026-12-16 — Desert floor: terrain relief + ground scatter + camp cloth (VERIFIED)

### Scope (as executed)
Bring the camp's ground up to the reference project's realism
(github.com/Fours/tabernacle, src/scene/terrain.js + groundScatter.js +
ground.js + camp.js cloth): a desert floor with gentle terrain relief
instead of a flat void, seeded ground scatter (rocks, pebbles, dry-grass
tufts, low scrub) with wind sway, and camp tent cloth that carries a
weave texture, per-tent tone/scale variation, and stands ON the relief.
Kept THIS project's honesty rules (userData.biblical on every mesh,
INFERRED labels, diagnostics + matchesLayout vs layout.js) and the ESV
COUNTS / camp arrangement. The source range never describes the ground,
stones, or vegetation — everything added is scene engineering (U-25),
and the reference's trodden paths / footprints / blood stains and its
QUALITY tiers / distance culling are NOT ported (recorded below).

### New files
- `src/scene/terrain.js` — the relief field (courtDistance, reliefHeight,
  groundHeight, SAND_BASE = −0.02 folded into the grid), GROUND_GRID
  (65×65 axis, 4 m near / 8 m mid / 20 m edge cells over a 200 m extent),
  and `makeGroundGeometry` (~8,192 tris, heights baked so the rendered
  surface and the analytic field agree). Flat in and immediately around
  the court (start band keeps the pegs / gate approach level), full dune
  height ~40 m out, bounded to a few tens of cm.
- `src/scene/groundScatter.js` — `createGroundScatter({seed, exclude,
  camera})`: seeded (1907) clumped placement (fbm noise masks ×
  distance-from-court density), four kinds — rocks (per-instance
  shader-shaped stones), pebbles, dry-grass tufts, broom/wormwood-like
  scrub — with per-instance tint variation and a wind sway on the
  vegetation; per-tile InstancedMesh splitting + frustum/box culling so
  off-screen ground costs no vertex work. NO colliders (walk route
  unchanged), no shadows cast. `isScatterClear` keep-out band + the
  SceneManager `exclude` callback (camp tents, tabernacle, altar +
  utensils, laver). Each item is verified against the keep-outs with its
  OWN radius at placement, so `clearOk` is a hard guarantee. Returns a
  Group with userData.update(dt, t) (wind + cull), userData.cull,
  userData.tiles, userData.exclude, userData.stats, userData.diagnostics,
  userData.removeWhere, and userData.biblical (desertScatter META).
- `src/materials/desertTextures.js` — `createSandTexture` (grit + flint
  pebbles, 2 m tile) and `createTentClothTexture(seed)` (coarse weave)
  canvas textures.

### Changed
- `src/structures/camps.js` — tents and standards now stand ON the
  relief: each tent base height is the LOWEST ground under its centre and
  four cloth corners (the reference's tentBaseY rule), so no edge floats.
  Per-tent cloth tint + contact shading baked as vertex colors and a
  slight scale jitter (deterministic per-clan seeds). New diagnostics:
  tentPositions (fed to the scatter keep-outs) + tentsOnReliefOk +
  reliefMin/reliefMax (folded into matchesLayout). Standards offset by
  groundHeight; banners carry a gentle wave (PlaneGeometry 12×8 with
  amplitude zero at the pole). Census, counts (174 tents), radial facing
  (Num 2:2), and cluster sides all unchanged.
- `src/scene/SceneManager.js` — `_addGround` now builds the terrain
  relief mesh (court floor stays the flat packed-earth plane at y = 0
  above it); new `_addGroundScatter` after `_addCamps` (the 15th direct
  scene child) with the exclude closure; render-loop driver
  `groundScatter.userData.update(dt, clock.elapsedTime)` after the ark
  glow.
- `src/materials/materials.js` — groundSand gains the sand map (+ note);
  campTentFabric gains the cloth map + bump + vertexColors (+ note); the
  four banners gain the cloth map + bump and brightened colors (to
  compensate for the texture's multiplier).
- `src/data/objectData.js` — new `desertScatter` card (29 entries; the
  builder META note + the three scatter-material notes quoted verbatim);
  campsOfIsrael overview reworded (per-tent tone/scale vary, tents stand
  on the relief, banners wave — all scene engineering).
- `src/main.js` — self-check: new `out.groundScatter` block (terrain
  flatness/bounds, field-vs-mesh agreement, scatter counts/determinism/
  keep-out/wind, camp tents-on-relief audit, desertScatter card +
  part-id lookup); scene-children baseline 14→15, infoPanel objectCount
  28→29 (KI-13 precedent).

### Verification
- Headless geometry test (stubbed materials, temp .mjs): ALL PASS —
  terrain grid symmetric/bounded, relief flat in court + present outside,
  mesh baked from the grid exactly (max err 0), groundHeight exact at
  grid nodes, near-field field-vs-mesh agreement (max diff 0.073 m);
  camps counts/facing/sides/court-clearance unchanged, tentsOnReliefOk
  (relief range [−0.420, 0.219]), 174 tentPositions deterministic, 16
  clan meshes all carry finite vertex colors, 4 standard pole bases on
  the relief; scatter all four kinds present, clearOk true, 24 tiles,
  deterministic counts, seed-sensitive, ~28k instances finite + y-rule
  (court floor 0 / relief outside) + none in the keep-out band, exclude
  callback removes items, wind advances, cull(null) shows all.
- META-verbatim check (temp .mjs): 4/4 — desertScatter mesh META + the
  scatterRock/scatterGrass/scatterShrub material notes all appear
  verbatim in objectData.js.
- `npm run build` green (47 modules).
- FULL headless self-check (Edge headless + SwiftShader, first attempt):
  consoleClean 0 errors (rock/foliage shaders compile), sceneChildren 15
  (+1 scatter), drawCalls 1191 (+20 visible scatter tiles), triangles
  1,908,066 (instanced scatter ~28k items), materials 25 catalogValid
  (unchanged — scatter materials are scene-local), groundScatter.allOk
  true (all 11 diagnostics + both entries), camps.matchesLayout true
  (tentsOnRelief), t13.allDiagnosticsMatch + priorBlocksAll true,
  navigation routeCompleted (scatter has no colliders — walk route
  unchanged), tour finalSceneChildren 15, infoPanel objectCount 29,
  perf 13.28 ms/frame SwiftShader sanity; only the five intended falses.

### Honesty notes
- The text never describes the ground, stones, or vegetation of the
  wilderness (no ground description anywhere in the source range): rocks,
  pebbles, dry-grass tufts, and low scrub are scene engineering — the
  Sinai wilderness read as stony steppe. Counts, placement, tints, and
  species are all invented; nothing here is biblical data (U-25).
- Deliberate divergences from the reference, all labeled: trodden
  paths/footprints/blood stains NOT ported; QUALITY tiers + distance
  culling NOT ported (this project has no QUALITY config — the
  frustum/box tile culling stays); keep-outs adapted to this court (bare
  band 0.9 m + 0.5 m inner margin, no torches); loose-pebble span scaled
  to this court (±72/±60 m vs ±65/±55); NO lane/street flattening (this
  camp has no streets — tents/standards stand ON the relief).
- Camp dressing stays inside U-20/D-17: the explicit Num 2 arrangement
  (sides, order, censuses, radial facing) is untouched; the cloth
  texture, per-tent variation, and banner wave are scene dressing, and
  the tribal emblems are still NOT depicted (later tradition).

### Current state
Desert floor shipped and verified: terrain relief + ground scatter +
camp cloth dressing live on the dev server (http://localhost:5173/),
self-check green, docs (U-25, this log, task-tracker T20) synced.
Scene: 15 direct children, 1191 draw calls, ~1.91M triangles (instanced
scatter), 25 catalog materials, 29 info entries.

## 2026-12-16 — Ark orientation: long axis N–S, poles E–W toward the veil (VERIFIED)

### Scope (as executed)
Rebuild the ark so its LONG axis runs north–south and its carrying poles
run east–west with their ends toward the veil, matching the reference
reconstruction (github.com/Fours/tabernacle ark.js) — T16 had built the
ark E–W long. The text never states the orientation (U-7); this is a
scene choice grounded in the reference + the 1 Kgs 8:8 "before the
inner sanctuary" bounds reading already encoded in layout.js ARK_POLES.
The explicit 25:20 cherub facing (faces one to another, toward the mercy
seat) is preserved — now ALONG the long axis (north cherub faces south,
south cherub faces north). All ESV counts and honesty rules kept
(userData.biblical on every mesh, INFERRED labels, diagnostics +
matchesLayout vs layout.js). Also updated the tour stop 13 camera (and
SHOT_PRESETS.ark, stop 12 target, VR mostHoly viewpoint) so the WHOLE
ark — chest, cherubim, both poles to their ends — is in frame.

### Changed
- `src/config/layout.js` — ARK comment block + axis comments (lengthM is
  the Z extent, widthM the X extent); `center.x = innerWestX + 0.5c
  clearance + 0.75c (pole ring inset) = −19.5453` (the inferred
  0.5c west-wall clearance now measured to the NARROWER 1.5c X face);
  ARK_POLES geometry comment (poles run E–W on the N/S pole lines, ring
  inset 0.2c from each E/W edge); collider footprint swap (x span =
  crown width [−19.9202, −19.1704], z span = length + margin).
- `src/structures/mostHolyPlace.js` — native rebuild (NOT a group
  rotation; object space stays world-aligned): chest/seat footprints
  L = 2.5c along Z, W = 1.5c along X; crown/molding/ornament/seat/
  rings/staples called with swapped dims (the builders are
  dimension-driven); poles unchanged along X at z = ±(L/2 +
  poleLineOffsetM) = ±0.6205; cherub groups renamed `cherubNorth` /
  `cherubSouth` facing each other along Z; wing-tip check re-applies the
  new baked transforms; urn moved to x = −0.42c (the old −0.6c would
  have poked through the narrower X face); Aaron's rod re-laid along Z
  (the 1.8c rod exceeds the 1.5c X extent); BLOOD_FIELD kept (z half
  0.27 < 0.3505 knee line; the east-run detail is unchanged because
  object space = world space); diagnostics renamed (northFacing '+z' /
  southFacing '−z'); matchesLayout extended with the new footprint/
  pole facts.
- `src/structures/arkOrnament.js` — header + orientation note; frieze
  cherub-feet keep-out flipped to the N/S ends (feet on the centre line,
  |x| < 0.12); logic otherwise dimension-driven and unchanged.
- `src/structures/arkCherubim.js` — header/orientation note only
  (geometry unchanged; transforms supplied by mostHolyPlace).
- `src/scene/arkGlow.js` — ARK_BOX swapped to the new footprint.
- `src/data/objectData.js` — ark card dims/orientation notes synced;
  three META part-notes verbatim (the 11/11 verbatim check passes).
- `src/data/tourContent.js` — stop 12 target x −19.3 → −19.55 (new
  ark centre); stop 13 pose → pos [−16.3, 1.7, 1.5], target [−19.55,
  0.55, 0]: stands east of the pole ends (x ≈ −17.945) and tilts down so
  the WHOLE assembly is framed — verified by the raycast + frustum
  harness at 16:9 AND 4:3 (max |ndc| 0.77).
- `src/main.js` — SHOT_PRESETS.ark mirrors the new stop 13 pose;
  walk-route comment updated (body east face −19.2024, clearance
  0.914 m; the route crosses the pole lines east of the pole ends —
  poles deliberately not collided).
- `src/vr/vrMode.js` — mostHoly viewpoint now DERIVED from ARK (0.85 m
  east of the new east face; lookAt ARK.center), replacing the old
  hard-coded −17.9 / −18.7452 / −19.317.

### Verification
- Headless geometry test (stubbed materials, temp .mjs): ALL PASS —
  matchesLayout; chest + seat footprints x = 0.6858 (W) / z = 1.1430
  (L) centred at ARK.center; rings inset from the E/W edges (0.2515 <
  0.3429); each pole threads both rings on its line and the pole lines
  (z ±0.6205) stand outside the N/S faces (±0.5715); pole ends match the
  formula (−20.0025 / −17.9451); cherubim face each other; wings
  overshadow the seat (tips 0.722 m above the seat); tablets, urn, and
  rod all fit inside the chest.
- Pose harness: the OLD stop 13 pose clips BOTH pole ends out of frame
  (max |ndc| 2.15) — confirming the camera had to move; candidate H
  passes with blocked 0 / missed 0 / outside 0 and margin max |ndc|
  0.77 at both aspect ratios.
- META-verbatim check (temp .mjs): 11/11 mostHolyPlace.js META notes
  appear verbatim in objectData.js.
- No stale references: cherubWest/cherubEast/westFacing/eastFacing, the
  old centre −19.317, and the old east face −18.7452 are gone from
  src/ (grep clean).
- `npm run build` green (47 modules).
- FULL headless self-check (Edge headless + SwiftShader, first attempt):
  consoleClean 0 errors, sceneChildren 15, drawCalls 1191 (unchanged),
  triangles 1,912,362 (+4,296 — ornament frieze/feet geometry; counts
  are informational, not asserted), materials 25 catalogValid,
  mostHoly.matchesLayout true (footprint 0.6858 × 1.1430, centre
  −19.5453, pole span [−20.0025, −17.9451], clearsWestWall +
  clearsVeil, northFacing '+z' / southFacing '−z', facesEachOther,
  wingsOvershadowSeat), arkContentsHook all true (tablets default,
  overlay toggles both ways), groundScatter.allOk + camps.matchesLayout
  true (T20 intact), t13.allDiagnosticsMatch + priorBlocksAll +
  responsiveAll true, navigation mostHolyReached + routeCompleted, VR
  viewpoint tests pass with the derived mostHoly viewpoint, tour
  walkAllStops/toggles/exit/restart all green; only the five intended
  falses (contextLost false, overlay default/visible flags, two
  infoPanel highlightPresent flags).

### Honesty notes
- The text never states the ark's orientation, which way it faces, or
  that its poles point toward the veil: N–S long axis + E–W poles is a
  SCENE CHOICE (U-7), grounded in the reference reconstruction + the 1
  Kgs 8:8 bounds reading. The cherub facing one another is the only
  explicit part (25:20), now expressed along the long axis; under the
  new orientation NEITHER cherub faces the veil (earlier 2026-12-13
  wording superseded).
- Ring/pole geometry stays on the explicit text (rings at the chest
  corners, poles not withdrawn, 25:12–15): poles remain 4.5c × 2, the
  0.5c west clearance remains inferred, ring inset 0.2c + ring/pole
  radii remain inferred detail (U-21).
- The tour pose, SHOT_PRESETS, and VR viewpoint placements are scene
  choices (U-17); the raycast/frustum verification is engineering, not
  a biblical claim.

### Current state
Ark orientation shipped and verified: long axis N–S, poles E–W toward
the veil, cherubim facing along the long axis, stop 13 frames the whole
assembly. Live on the dev server (http://localhost:5173/), self-check
green, docs (U-7, U-21, this log, task-tracker T21) synced. Scene: 15
direct children, 1191 draw calls, ~1.91M triangles, 25 catalog
materials, 29 info entries.

## 2026-12-21 — Mobile support: phone layouts + touch walk controls (T22) (VERIFIED)

### Scope
KI-12 (no touch controls) resolved. Two user-facing problems addressed:
(1) panels covering the 3D view on phones, (2) walk mode unusable on a
phone (no keyboard, and iOS Safari has no pointer lock at all). No
scriptural content changed; every new choice below is a UI choice.

### What shipped
- src/ui/viewport.js (new): shared device detection.
  `isTouchPrimary()` = matchMedia '(pointer: coarse)', queried live.
  `isNarrowViewport()` = width <= 700 px. `isPhoneViewport()` = narrow
  OR (coarse pointer AND height <= 500 px) so landscape phones (844x390)
  get the phone caps too. Touch-primary vs narrow are kept orthogonal:
  a touchscreen laptop with a mouse keeps the desktop scheme.
  Breakpoints (700 px / 500 px) are UI choices for common phone sizes.
- src/ui/touchControls.js (new): virtual movement stick (bottom-left,
  116 px, 34 px throw radius, dead zone included) + a RUN sprint toggle
  (tap to latch) writing into `fp.touch {x, y, sprint}`. Geometry,
  dead zone, stick vs look-finger split, and sensitivities are UI
  choices, not scriptural claims.
- firstPerson.js: the stick folds into the EXISTING keyboard input path
  in step() (fwd/strafe), so collision, the axis-separated slide
  resolver, and the deterministic self-check numbers are untouched.
  Drag-to-look is pointerId-aware (a second finger on the stick never
  fights the look finger), pointercancel ends a drag (system gestures
  cannot stick it), requestPointerLock is guarded (absent on iOS
  Safari), touch look sensitivity 0.0045 vs mouse 0.0032 (UI choice).
- main.js: TOUCH_UI branch. HUD hint becomes 'Drag: orbit · Pinch:
  zoom · Tap: object info'. Walk button drops the (V)/(F) key hints on
  touch. fp-help (keyboard card) never shows on touch; the stick
  caption replaces it. Click-to-capture-pointer is skipped on touch.
- infoPanel.js: on phone viewports the panel becomes a full-width
  bottom SHEET stacked above the object list (capped at min(42vh,
  space above the list), min 140 px, scrollable); list buttons capped
  at 32vh with bigger tap targets. Walk-mode object selection on touch:
  a tap selects at the tap point (no pointer lock to capture); desktop
  keeps 'unlocked click = pointer-capture only'.
- sceneControls.js: cluster COLLAPSED by default on phone viewports so
  it never covers the scene on first load; when opened, capped at 52vh
  + scrollable; tap rows and checkboxes enlarged.
- tour.js: card capped at 42vh + scrollable on phone viewports;
  .tour-btn tap targets enlarged.
- index.html: viewport meta gains viewport-fit=cover; buttons/summary
  get touch-action: manipulation (no double-tap zoom delay) and no
  tap highlight.
- Box-sizing fix found during verification: scene-controls root and
  tour card used width/max-width caps with content-box sizing, so
  padding+border pushed them past the viewport cap (tour card measured
  396 px on a 390 px screen). Both switched to border-box; the caps are
  now the total box. Desktop tour card is exactly min(560, vw-24) wide
  (was 30 px wider).

### Verification (2026-12-21)
- npm run build green (49 modules, 974 kB bundle; the >500 kB chunk
  warning is the pre-existing single-chunk pattern).
- verify-object-data.mjs ALL CHECKS PASSED (no data touched).
- dash-scan on src/: the 77 flagged string em-dashes are ALL in 9
  pre-existing files untouched by this work (objectData 45,
  holyPlaceFurnishings 12, mostHolyPlace 8, tourContent 6,
  courtFurnishings 2, materials 1, fireCommon 1, groundScatter 1,
  veilAndScreen 1); zero in the new/modified files. Left as-is
  (out of scope, committed content).
- FULL headless self-check (Edge headless + SwiftShader, first attempt,
  final bundle): consoleClean 0 errors, sceneChildren 15, drawCalls
  1191, triangles 1,912,362, materials 25 catalogValid, navigation
  routeCompleted + all booleans true, exit posRestored, t13
  priorBlocksAll/allDiagnosticsMatch/explicitDimsAll/orientationAll/
  placementAll/responsiveAll true, infoPanel stateRestored. Desktop
  numbers bit-identical to the T21 baseline: the touch input path is
  inert without touch input.
- Browser-harness device emulation (390x844 @3x, touch, coarse
  pointer) on the built bundle:
  * boot: HUD touch hint, scene controls collapsed, walk button
    'Enter walk mode' (no key hints), stick created.
  * walk cycle: stick + caption + RUN visible in walk mode, hidden on
    exit; fp-help never shown.
  * stick: pointerdown+move up -> fp.touch {x:0, y:1}; 30 steps of
    1/60 s moved the player 0.700 m west (exactly 1.4 m/s x 0.5 s);
    RUN latched sprint -> 1.400 m in the same time (2.8 m/s);
    pointerup zeroed the stick.
  * drag-look: 50 px horizontal swipe rotated yaw +0.225 rad
    (= 50 x 0.0045); a second pointer's moves never rotated the view;
    the stick finger moving during a look drag never rotated the view;
    pointerup ended the drag.
  * tap-to-select in walk mode opened the gateScreen card; sheet
    geometry: left/right 12 px, width 366 px, maxHeight 354 px (42vh),
    stacked above the list; list expansion capped buttons at 270 px
    (32vh) scrollable; panel re-stacked above the expanded list and
    stayed on screen.
  * scene controls opened: content capped 439 px (52vh) scrollable,
    17 px checkboxes, 3 px tap-row padding.
  * tour card: capped 354 px (42vh) scrollable, 366 px wide, fits.
- Landscape phone (844x390 @3x, touch): scene controls collapsed by
  default, capped 203 px (52vh) scrollable, bottom edge 311 <= 390;
  tour card capped 164 px (42vh) and fits; stick + caption fit the
  390 px height. (First pass FAILED here: the width-only breakpoint
  classified 844 px as desktop, leaving the cluster uncapped and
  overflowing; fixed with isPhoneViewport().)
- Desktop regression (emulation cleared, 754 px window): keyboard HUD,
  scene controls open by default, 'Enter walk mode (V)', no stick
  created, tour card exactly 560 px. Unchanged.
- CAVEAT, recorded honestly: all touch evidence is SYNTHETIC pointer
  events under CDP device emulation (pointerType 'touch'). The render
  loop is RAF-driven and the harness tab is hidden (RAF throttled), so
  movement was driven by calling fp.step() directly (the same pure
  update the loop calls); DOM geometry and input wiring were exercised
  for real. NOT verified on real hardware: real finger multi-touch
  semantics, momentum/overscroll behaviors, iOS Safari specifics
  (pointer lock absence is handled by a guard, but untested on device),
  and real-device frame rate. A human pass on a physical phone is
  recommended before calling T22 fully closed in the field.

### Current state
Mobile support shipped and verified under emulation. Panels no longer
cover the scene on phones (collapsed controls, sheet panel, capped
tour card); walk mode works with a virtual stick + drag-look + sprint
toggle. Desktop behavior unchanged (self-check bit-identical). KI-12
resolved in known-issues.md with the hardware caveat recorded.

## 2026-12-21 — Tour card compact on phones + content em-dash cleanup (T23) (VERIFIED)

### Scope
Two user-reported follow-ups to T22: (1) the guided tour card still
blocked the view on a phone; (2) the pre-existing em-dash content-rule
violations (77 string-literal hits in 9 files, already shipping live)
get cleaned up. No scriptural content changed by either item; the
compact-card geometry is a UI choice, and the cleanup is a mechanical
string substitution that preserves wording (em-dash -> hyphen inside
the parenthetical asides; wording untouched).

### What shipped — compact tour card (tour.js)
- Phone viewports (same composite query as T22: narrow <= 700px OR
  coarse + height <= 500px): the card is COMPACT by default.
  Narration clamped to 2 lines (-webkit-line-clamp), refs to 1; a
  "Details" toggle (aria-expanded, hidden on desktop) expands the full
  text, capped at 45vh + scrollable. State resets to collapsed on every
  start(); preserved across stops within a run.
- The bottom slot is raised to 60px on phone viewports so the card
  never overlaps the collapsed object-list bar (~40px tall at
  bottom:12). Desktop keeps bottom:12.
- Short TOUCH viewports (landscape phones): 1-line clamp + hard 40vh
  cap (60vh expanded), scoped to coarse pointers so short desktop
  windows keep the classic uncapped card (caught in testing: the first
  pass used a bare (max-height: 500px) query, which capped the
  424px-tall test window's card).
- Desktop unchanged: full text, no cap, no toggle, bottom:12, 560px.
- Measurement (390x844 emulation): compact card 204px tall (was up to
  354px = 42vh, a 42% reduction); body box 43px with 121-184px of
  hidden narration (clamp verified truncating, not just declared);
  card height stays 204px on the longest stop; expanded 340px <= 45vh;
  no overlap with the list bar (card bottom 784 <= bar top 792).
  Landscape 844x390: card 156px (40vh), fits. Desktop 424px-tall
  window: uncapped, toggle hidden, full text.

### What shipped — em-dash cleanup (9 files, 77 strings)
- String-literal-aware rewrite (same state machine as dash-scan.mjs;
  comments untouched): every spaced " - " em-dash inside a string
  literal became " - " (spaced hyphen). All 77 hits were verified
  uniformly spaced before rewriting; the fixer aborts on any other
  spacing. Wording is unchanged (pure punctuation substitution).
- Files/counts: objectData 45, holyPlaceFurnishings 12, mostHolyPlace
  8, tourContent 6, courtFurnishings 2, materials 1, fireCommon 1
  (GLSL chunk), groundScatter 1, veilAndScreen 1.
- The structures <-> objectData verbatim duplication is preserved
  (uniform substitution across both copies; spot-checked a replaced
  phrase appearing identically in courtFurnishings.js and
  objectData.js). Comment em-dashes (allowed) untouched:
  holyPlaceFurnishings went 132 -> 120 occurrences (exactly 12
  replaced).

### Verification (2026-12-21, final bundle index-BRYkGLua.js)
- npm run build green. dash-scan on src/: 0 string em-dashes (was 77),
  exit 0. verify-object-data: ALL CHECKS PASSED (baseline match).
- FULL headless self-check green, desktop numbers bit-identical to the
  T21/T22 baseline (drawCalls 1191, triangles 1,912,362,
  sceneChildren 15, consoleErrors 0, navigation routeCompleted +
  posRestored, t13 all blocks true, tour block green incl.
  cardAtBottom/counterOk/walkOk, infoPanel 29, materials valid).
- Device emulation (390x844@3x touch): compact height 204px, clamp
  truncating (body 43px box vs 121-184px content), Details toggle
  expand/collapse/aria/label, state preserved across stops, reset on
  restart, raised bottom slot (no list-bar overlap) all measured.
- Landscape 844x390@3x: 156px card (40vh cap), 1-line clamp, fits.
- Desktop regression (754x424 window): classic uncapped card, bottom
  12, toggle hidden, full text, 560px wide.
- CAVEAT (same as T22): synthetic input under CDP emulation; not
  verified on real hardware. The clamp uses -webkit-line-clamp
  (supported by iOS Safari, Android Chrome, and Firefox 68+); the
  harness Chrome computed it as display: flow-root yet truncated
  correctly (measured), and the effect was confirmed by box height,
  not by pixels.

### Current state
Tour card is compact on phones (204px vs 354px before) with an
explicit Details expansion, raised above the object-list bar, and
bounded in landscape. The content rule is satisfied again: 0 string
em-dashes in src/ (SERVER-NOTES correction note updated). Live bundle
index-BRYkGLua.js deployed 2026-12-21.

## 2026-12-21 — Scene controls collapse when the tour starts on phones (T24) (VERIFIED)

### Scope
User report (Slack, tabernacle3d): on a phone the Scene controls cluster
can stay open over the scene for the whole guided tour. T22 collapses
the cluster BY DEFAULT at boot on phone viewports, but a user who opens
it and then taps "Start guided tour" was left with the open panel (two
buttons + 10 toggle rows, up to 52vh) covering the scene beside the
compact tour card (T23). T24 collapses the cluster at tour start on
phone viewports. UI choice, no scriptural content (same labeling as the
T22/T23 UI choices).

### What shipped (src/ui/sceneControls.js)
- The tour-start button handler now collapses the <details> cluster
  when the tour ACTUALLY starts (onStartTour() returned true) AND the
  current viewport is a phone viewport (isPhoneViewport(): narrow
  <= 700px OR coarse pointer + height <= 500px, the T22 composite).
- Desktop is unchanged: the cluster keeps whatever open/closed state
  the user left it in across tour starts.
- The cluster stays re-openable during a run (the summary bar remains);
  the collapse happens per tour START, so restarting the tour collapses
  it again. No tour.js / main.js changes; the headless self-check drives
  tour.start() directly and is untouched.

### Verification (2026-12-21)
- npm run build green. verify-object-data: ALL CHECKS PASSED (baseline
  match). dash-scan on src/: 0 string em-dashes, exit 0.
- FULL headless self-check green (Edge headless + SwiftShader, first
  attempt), desktop numbers bit-identical to the T21/T22/T23 baseline
  (drawCalls 1191, triangles 1,912,362, sceneChildren 15, consoleErrors
  0, navigation routeCompleted + posRestored, t13 all blocks true incl.
  priorBlocksAll, tour block green incl. cardAtBottom/counterOk/
  walkOk/restartOk/toggles, infoPanel 29, camps + groundScatter + VR
  green). Expected for a UI-only change: the self-check runs on a
  desktop viewport and drives tour.start() directly, so the new
  collapse path cannot move any number.
- Device emulation (CDP + synthetic clicks):
  * Portrait 390x844@3x touch: cluster collapsed at boot (T22 default
    unchanged); user opens it and taps Start guided tour -> details
    COLLAPSES, tour active, card visible with 'stop 1 of 14'; re-open
    works mid-tour; exit + restart collapses again.
  * Landscape 844x390@3x touch: same (collapsed at boot; open -> start
    -> collapsed; tour active).
  * Desktop regression (1280x800, fine pointer): cluster open at boot;
    starting the tour KEEPS it open (state preserved); a user-closed
    cluster stays closed across a tour start.
- CAVEAT (same as T22/T23): synthetic input under CDP device emulation,
  not real hardware; a human pass on a physical phone is recommended.

### Current state
On phones the scene-controls cluster no longer sits over the scene once
the guided tour starts: it collapses itself at each tour start and
remains re-openable on demand. Desktop behavior is unchanged.


## 2026-12-21 — T25: spoken tour narration (KittenTTS, voice Leo), narration-gated advance, title-only card

### What was asked (user, Slack)

"Convert the text in the guided tour to a narration and then convert to
speech using kitchentts. Remove the text from the guided tour card
altogether (except the title) and offer player controls for the
narration. Ensure that the tour only moves forward when the narration
is complete." Voice: "Please use Leo for the voice."

### Implementation

- src/data/tourContent.js: every stop gains a `narration` field - a
  faithful spoken adaptation of the same `body` text (same claims, same
  explicit/inferred/disputed labels, scripture citations expanded to
  spoken form, no em-dashes). `body`/`refs` stay in the data as the
  honest source and for the self-check. SYNC RULE documented in the
  header: edit `body` -> update `narration` -> re-run the generator.
- scripts/generate-tour-narration.py (new): extracts the narration
  scripts straight from tourContent.js via node (single source of
  truth), synthesizes each with KittenTTS (kitten-tts-nano-0.8, voice
  Leo = expr-voice-5-m, speed 1.0 with the voice's built-in 0.8 prior),
  writes WAV via soundfile (24 kHz native), converts to 96 kbps mono
  MP3 via ffmpeg into public/audio/tour/stop-NN.mp3. Output: 14 clips,
  13.0 MB, durations 53.0s - 156.2s, total 18m04s of audio.
- src/ui/tour.js: the card now shows ONLY the step counter + title +
  a narration player row (play/pause, seek bar, elapsed/total time).
  Body text, refs line, and the T23 Details toggle are gone from the
  display. Advance is gated on narration: each stop's clip autoplays on
  landing (tour start is a user gesture), the next stop flies only
  after 'ended' + a 2.0 s POST_NARRATION_DWELL_MS beat (SCENE CHOICE).
  Pause freezes narration + beat; Resume continues. Prev/Next/Exit
  cancel and re-gate immediately. If audio is missing or playback is
  blocked, the stop falls back to the original 12 s dwell timer, so
  the tour can never stall. Audio URLs derive from document.baseURI,
  so the same build works at any mount point (including the /tabernacle/
  subpath).
- src/main.js self-check: stopOrderMatchesSpec now also asserts every
  stop carries a non-empty narration string. The dwell test drives the
  exposed audio element with synthetic media events for determinism:
  (a) 'error' -> fallback dwell path still auto-advances (dwellMs 100,
  one tick) and dwellDefault still === 12000; (b) 'ended' at stop 2
  gates the advance - 20 ms of ticks must NOT advance, 60 ms does
  (stopIndexAfterEnd === 2); (c) 'play' -> 30 s of ticks must not
  advance (frozenWhilePlaying); (d) 'ended' then Pause -> beat frozen
  across 30 s. The tour aggregate gate gained tourOut.narrationOk.
- README: tour description, architecture note (bundled audio +
  generator script), runtime-claims paragraph, and status sentence
  updated. No user-visible string in the new narration text carries an
  em-dash (dash-scan: 0 hits in src/, exit 0).

### Verification (real numbers)

- npm run build green: 49 modules, bundle assets/index-DPdWDBq8.js
  990.11 kB (gzip 288.59 kB), >500 kB warning pre-existing. dist/audio/
  tour/ carries all 14 MP3s.
- verify-object-data.mjs: ALL CHECKS PASSED.
- dash-scan on C:/Users/asish/tabernacle3d/src: 0 hits, exit 0.
- Full headless self-check (Edge headless + swiftshader vs vite
  preview, first attempt, unique user-data-dir): consoleClean true,
  consoleErrors 0; drawCalls 1191 / triangles 1912362 / sceneChildren
  15 / 25 valid materials - BIT-IDENTICAL to the T21-T24 baseline
  (UI-only change, as required). Navigation green; infoPanel 29
  objects; tour: stopOrderMatchesSpec (incl. narration assertion),
  autoAdvance.stopIndexAfterTick 1 (fallback path), dwellDefault true,
  pause.frozen true, narrationAdvance {gatedBeforeBeatEnd true,
  stopIndexAfterEnd 2}, narrationGate.frozenWhilePlaying true,
  pauseDuringBeat.frozen true, narrationOk TRUE, walkAllStops.walkOk
  true (stops 2..13, nextDisabledAtEnd, prevWorks), interrupt green,
  exit posRestored/targetRestored/highlightGone/cardHidden/
  savedStateCleared all true, restartOk true, toggles
  allDefaultsRestored true, finalSceneChildren 15. t13.priorBlocksAll
  TRUE (tour gate now includes narrationOk). Only the known intended
  falses (contextLost false = desired; overlay hidden by default;
  highlight absent in textOnly/closed infoPanel states).
- Audio sanity: stop-01.mp3 decodes clean (volumedetect mean -18.2 dB,
  max -0.4 dB - real speech, not silence). All 14 MP3s present with
  expected durations (see above).
- User reviewed the narration on the preview server (http://localhost:
  4173/) and approved push + deploy.

### Caveats

- The self-check advances are driven by synthetic media events on the
  exposed audio element (deterministic); real-audio playback in a real
  browser was exercised in the user's preview review, not by headless
  (headless has no user gesture, so autoplay may be blocked there -
  the fallback dwell covers that case by design).
- KittenTTS is a 15M-parameter model: the voice is serviceable but
  noticeably synthetic. Re-rendering any stop is one command
  (python scripts/generate-tour-narration.py).
- The 2.0 s post-narration beat and the 12 s fallback dwell are scene
  choices (recorded in docs/uncertainties-and-inferences.md, U-26).
- Nothing was deployed until after this log entry existed; deploy
  numbers are recorded in the commit body and SERVER-NOTES.md.

### Post-deploy verification (live site, 2026-12-21)

- Deployed bundle index-DPdWDBq8.js (991,072 B) to
  /var/www/talkingdonkey/tabernacle/ (rsync --chown=www-data:www-data
  --chmod=D755,F644; 16 staged files incl. audio/tour/*.mp3).
- HTTP checks (curl pinned to 172.182.88.112): index 200; new bundle
  200 (991,072 B); old bundle index-ncExb-A6.js 404; stop-01.mp3 200
  (830,737 B); stop-14.mp3 200 (831,364 B); served HTML references
  the new bundle; em-dash grep on the downloaded live bundle: 0.
- FULL headless self-check against the LIVE site (Edge headless +
  swiftshader, --host-resolver-rules pinning the VM IP): first
  attempt, consoleClean true, consoleErrors 0; narrationOk true;
  stopOrderMatchesSpec true; walkAllStops.walkOk true;
  finalSceneChildren 15; t13.priorBlocksAll true; only the known
  intended falses. Scene stats on the live run read drawCalls 1209 /
  triangles 1,913,182 / sceneChildren 15 vs the preview baseline
  1191 / 1,912,362 / 15: the local preview re-run immediately
  afterwards was bit-identical to the baseline (1191 / 1,912,362 /
  15), so the small live delta is sampling-frame timing under the
  HTTPS run, not a scene regression (sceneChildren identical, all
  assertion blocks identical).
