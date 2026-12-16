// ============================================================================
// Central layout module — Tabernacle 3D
// ----------------------------------------------------------------------------
// Every dimension, position, and orientation constant in the scene derives
// from this file. World units are metres. Scripture is the authority: see
// docs/biblical-specification.md for verse references and certainty labels,
// and docs/uncertainties-and-inferences.md (U-1...U-15) for every value that
// is not stated in the text.
//
// Orientation convention (U-6 — scene engineering choice, not Scripture):
//   +X = east   (the entrance faces east; the court gate is on the east side)
//   +Y = up
//   +Z = south  (north is -Z; standing at the gate looking west,
//                north is on the viewer's right)
//
// The court is centered on the world origin. The tabernacle sits west of
// center with its door facing east toward the gate.
// ============================================================================

/** One cubit in metres. Standard reconstruction; not stated in Scripture. */
export const CUBIT_METERS = 0.4572;

/** Convert cubits to metres. All layout math goes through this. */
export const cubits = (n) => n * CUBIT_METERS;

/** Orientation constants (U-6). Purely documentary; used in HUD text. */
export const ORIENTATION = Object.freeze({
  east: '+X',
  up: '+Y',
  south: '+Z',
  note: 'Gate faces east (+X). North is -Z. Facing west from the gate, north is on the right.',
});

/**
 * Place `count` points at the centers of `count` equal segments of
 * [min, max]: min + (i + 0.5) * (max - min) / count.
 *
 * Used for court posts (U-12 — INFERRED): every side span divides evenly
 * into 5-cubit segments (100/20, 50/10, 15/3, 20/4), so one post per
 * segment center puts each post 2.5 cubits in from the span ends. The
 * text states counts, never positions.
 */
export function centeredPositions(min, max, count) {
  const step = (max - min) / count;
  return Array.from({ length: count }, (_, i) => min + (i + 0.5) * step);
}

// ----------------------------------------------------------------------------
// The Court (Ex 27:9–19; 38:9–20)
// ----------------------------------------------------------------------------

// Enclosure 100 cubits (E–W) × 50 cubits (N–S); hangings 5 cubits high.
// Explicit: 27:9; 38:9.
export const COURT = Object.freeze({
  lengthM: cubits(100), // 45.72 m east–west
  widthM: cubits(50), // 22.86 m north–south
  hangingHeightM: cubits(5), // 2.286 m
});

// Court centered on the origin:
export const COURT_BOUNDS = Object.freeze({
  minX: -COURT.lengthM / 2, // west edge  (-22.86)
  maxX: COURT.lengthM / 2, // east edge, the gate side (+22.86)
  minZ: -COURT.widthM / 2, // north edge (-11.43)
  maxZ: COURT.widthM / 2, // south edge (+11.43)
});

// Court gate screen: 20 cubits long (spanning the 20-cubit gate opening) ×
// 5 high, needlework of blue/purple/scarlet + fine twined linen (27:16;
// 38:18). Four pillars with four bases (27:16); per 38:19 the bases are
// bronze and the hooks, capital overlaying, and fillets are silver. Side
// hangings 15 cubits each way (27:14–15; 38:14–15). Counts explicit;
// pillar spacing INFERRED (U-12) — centered per 5-cubit segment.
// Pillar positions for the 4 gate-screen pillars; also consumed by the T10
// collision boxes below (court.js builds the pillars at these Z positions).
const GATE_PILLAR_Z = centeredPositions(-cubits(10), cubits(10), 4); // ±2.5, ±7.5 c

export const GATE = Object.freeze({
  screenM: cubits(20), // opening / screen length
  heightM: COURT.hangingHeightM, // 5 cubits (27:16)
  sideSectionM: cubits(15), // each side section (27:14–15)
  x: COURT_BOUNDS.maxX, // gate plane = east court edge
  z: 0, // centered on the east side
  pillarPositionsZ: Object.freeze(GATE_PILLAR_Z), // inferred, U-12
});

// Per-side post counts are explicit (27:10–17; 38:10–19): south 20, north 20,
// west 10, east 3 each side of the gate, gate 4. The hanging subtotal is 56
// (20+20+10+3+3); adding the 4 gate pillars gives 60 total — the total is
// DERIVED arithmetic and is never stated in the text. Positions are NOT
// stated either: every side span divides evenly into 5-cubit segments
// (100/20, 50/10, 15/3, 20/4), so the scene places one post per segment
// center (U-12, inferred).
export const COURT_POSTS = Object.freeze({
  south: 20,
  north: 20,
  west: 10,
  eastEachSideOfGate: 3,
  gate: 4,
  hangingSubtotal: 56, // DERIVED: 20+20+10+3+3 — no subtotal stated in the text
  total: 60, // DERIVED: 56 hanging + 4 gate — no total stated in the text
  // Side spans for the east flanking hangings (15 cubits each, 27:14–15):
  eastSideSectionM: cubits(15),
  // Centered per-side post positions in metres (INFERRED — U-12):
  southX: Object.freeze(centeredPositions(COURT_BOUNDS.minX, COURT_BOUNDS.maxX, 20)),
  northX: Object.freeze(centeredPositions(COURT_BOUNDS.minX, COURT_BOUNDS.maxX, 20)),
  westZ: Object.freeze(centeredPositions(COURT_BOUNDS.minZ, COURT_BOUNDS.maxZ, 10)),
  eastSouthSectionZ: Object.freeze(
    centeredPositions(GATE.screenM / 2, COURT_BOUNDS.maxZ, 3)
  ), // +12.5, +17.5, +22.5 c
  eastNorthSectionZ: Object.freeze(
    centeredPositions(COURT_BOUNDS.minZ, -GATE.screenM / 2, 3)
  ), // −22.5, −17.5, −12.5 c
});

// Post height and fitting dimensions. The text describes the posts' counts,
// bases (bronze), hooks/fillets (silver), and capital overlaying (silver),
// but is SILENT on post thickness and on the size of every fitting — and on
// post height. Every number below is INFERRED (U-14), sized to read
// plausibly against the one explicit vertical dimension, the 5-cubit
// hanging height (27:9). Posts are set to that same height so the hangings
// hang from hooks at their full stated height.
export const COURT_POST = Object.freeze({
  heightM: COURT.hangingHeightM, // 5 cubits total, base to capital (inferred)
  baseRadiusM: cubits(0.4), // bronze base — radius/height inferred
  baseHeightM: cubits(0.25),
  shaftRadiusM: cubits(0.14),
  capitalRadiusM: cubits(0.24), // silver capital — inferred
  capitalHeightM: cubits(0.2),
  filletRadiusM: cubits(0.17), // silver fillet/band — inferred
  filletHeightM: cubits(0.1),
  // Silver hook (box), protruding toward the court interior:
  hook: Object.freeze({
    alongM: cubits(0.22), // protrusion inward from the shaft surface
    acrossM: cubits(0.12), // width
    heightM: cubits(0.14),
  }),
  // Hangings hang just inside the post line. The text does not say whether
  // the curtains are inside or outside the posts — this offset is inferred.
  hangingInsetM: cubits(0.25),
});

// Pegs: BRONZE IS EXPLICIT — 27:19 ("all the pegs of the court, shall be of
// bronze"); 38:20 ("all the pegs for the tabernacle and for the court all
// around were of bronze"); inventory also at 38:31; pegs paired with cords
// (Num 3:37; 4:32). COUNT, POSITIONS, and DIMENSIONS are NOT stated
// anywhere — the reconstruction (one stake per post, court-interior side)
// is inferred (U-15).
export const COURT_PEG = Object.freeze({
  onePerPost: true, // inferred count model (U-15) — the text gives no count
  lengthM: cubits(0.5), // inferred
  radiusM: cubits(0.06), // inferred (stake radius; top end slightly tapered)
  tiltRad: Math.PI / 4, // inferred: stake leans against the post base
});

// ----------------------------------------------------------------------------
// The Tent / Tabernacle structure (Ex 26; 36)
// ----------------------------------------------------------------------------
// Tent: 30 cubits long (E–W) × 10 cubits wide (N–S); walls of upright boards
// 10 cubits high × 1.5 cubits wide (26:15–22; 36:20–28). Explicit.
// Position within the court is NOT stated: ~5-cubit west margin is an
// inference (U-4 / KI-3).

export const TENT = Object.freeze({
  lengthM: cubits(30), // 13.716 m, east–west along the court's long axis
  widthM: cubits(10), // 4.572 m, north–south
  wallHeightM: cubits(10), // 4.572 m (board height, 26:16)
  // Board cross-section:
  boardWidthM: cubits(1.5), // 0.6858 m (26:16) — explicit
  boardThicknessM: cubits(1), // 0.4572 m — INFERRED, text is silent (see U-13)
});

// Board and frame counts. Explicit: 26:15–24; 36:20–30.
export const BOARD_COUNTS = Object.freeze({
  south: 20,
  north: 20,
  west: 6, // 26:18–20
  cornerFrames: 2, // 26:22–24; joined at top by the first ring (D-3)
  totalFrames: 8, // 6 straight + 2 corner
});

// Silver sockets: 2 per board is EXPLICIT for every wall frame (26:19;
// 26:21; 26:25; 36:24; 36:26; 36:30): 40 south + 40 north + 16 west +
// 4 veil pillars (26:32, built in T09) = 100 total (38:27). The
// 100-total reconciliation (96 wall + 4 veil) is inferred (U-8 / D-2).
export const SOCKETS = Object.freeze({
  total: 100,
  perBoard: 2,
  south: 40,
  north: 40,
  west: 16, // 8 frames × 2
  veil: 4, // 26:32
});

// Horizontal bars: 5 south + 5 north + 5 west + 1 middle bar "end to end"
// halfway up (26:26–28; 36:31–33). Explicit counts; routing inferred (U-9).
export const BARS = Object.freeze({
  perSide: 5,
  middle: 1,
  middleHeightM: TENT.wallHeightM / 2, // "halfway up" — explicit position
});

// ----------------------------------------------------------------------------
// Tent anchors (world coordinates, metres)
// ----------------------------------------------------------------------------
// Derivation (inferred placement, U-4):
//   court west edge  x = -22.86
//   + 5-cubit margin x = -20.574  = tent west (back) face
//   + 30 cubits      x = -6.858   = tent east face (door)
// Rooms along the axis (26:33; derived split, CSV rows 31–32): Most Holy
// Place 10 cubits (west), Holy Place 20 cubits (east), divided by the veil.
// Room lengths are measured wall-plane to wall-plane (the veil plane sits
// 10 cubits from the west face plane).

export const TENT_ANCHORS = Object.freeze({
  westFaceX: COURT_BOUNDS.minX + cubits(5), // -20.574 (inferred margin, U-4)
  eastFaceX: COURT_BOUNDS.minX + cubits(5) + TENT.lengthM, // -6.858 (door plane)
  northFaceZ: -TENT.widthM / 2, // -2.286 (tent centered N-S, inferred)
  southFaceZ: TENT.widthM / 2, // +2.286
  centerX: (COURT_BOUNDS.minX + cubits(5) + TENT.lengthM / 2), // -13.716
  centerY: 0,
  centerZ: 0,

  // Inner faces of the walls (board thickness inferred):
  innerWestX: COURT_BOUNDS.minX + cubits(5) + TENT.boardThicknessM, // -20.117
  innerNorthZ: -TENT.widthM / 2 + TENT.boardThicknessM, // -1.829
  innerSouthZ: TENT.widthM / 2 - TENT.boardThicknessM, // +1.829

  // Veil plane: 10 cubits east of the west face plane (Most Holy = 10 c):
  veilX: COURT_BOUNDS.minX + cubits(5) + cubits(10), // -16.002

  // Room centers along the axis:
  mostHolyCenterX: COURT_BOUNDS.minX + cubits(5) + cubits(5), // -18.288
  holyCenterX: COURT_BOUNDS.minX + cubits(5) + cubits(20), // -11.430
});

// ----------------------------------------------------------------------------
// Veil + tent-door screen (Ex 26:31–37; 36:35–38) — T09
// ----------------------------------------------------------------------------
// VEIL: blue/purple/scarlet yarns and fine twined linen, with Cherubim
// skillfully worked into it (26:31; 36:35 — materials + design EXPLICIT;
// the cherubim are rendered as a procedural woven texture, see
// materials/cherubimWeave.js + materials.veilNeedlework — the pattern's
// figure style/hues/layout are artistic, INFERRED). Hung on 4 pillars of
// acacia overlaid with gold, hooks of gold, on 4 bases of silver
// (26:32; 36:36 — every material EXPLICIT). The veil separates the Holy
// Place from the Most Holy (26:33 — explicit); its plane sits 10 cubits
// east of the west face plane (derived split, U-5).
//
// Dimensions: the text gives NO numbers for either fabric. Scene: the veil
// spans the full Most Holy breadth (10 cubits N–S) at full wall height
// (10 cubits, 26:16) — INFERRED (KI-6); the plane edges embed in the N/S
// wall boards (scene choice). Pillars stand on the veil line with hooks
// protruding EAST (+X, toward the Holy Place/entrance); the fabric plane
// sits at the hook-tip line. Pillar axes span the inner N–S width (4
// pillars at ¼-span points — U-14 family).
//
// TENT-DOOR SCREEN: same needlework as the veil (26:36; 36:37 — EXPLICIT),
// for the entrance of the tent (26:36; 36:37), the innermost barrier at
// the east door (U-3 scene choice). 5 pillars of acacia overlaid with
// gold (26:37 — EXPLICIT), hooks of gold, capitals overlaid, fillets of
// gold, 5 bases of bronze (26:37; 36:38 — EXPLICIT materials). Capitals/
// fillets are explicit ONLY for the screen pillars (36:38) — the veil
// pillars get none (text is silent; the honest omission is noted in the
// builder). All fitting dims INFERRED, mirroring the COURT_POST scheme
// (U-14); the screen hangs hangingInsetM west of the door plane (court
// gate-screen precedent).
export const VEIL = Object.freeze({
  planeX: TENT_ANCHORS.veilX, // -16.002 (derived split, U-5)
  widthM: TENT.widthM, // 10 cubits N–S — INFERRED (KI-6; text gives no numbers)
  heightM: TENT.wallHeightM, // 10 cubits — INFERRED scene choice (26:16 wall height)
  pillarCount: 4, // 26:32; 36:36 — explicit
  // Fitting dims INFERRED (U-14 family; mirror COURT_POST):
  baseRadiusM: cubits(0.4),
  baseHeightM: cubits(0.25),
  shaftRadiusM: cubits(0.14),
  hook: Object.freeze({
    alongM: cubits(0.22), // eastward protrusion from the shaft surface
    acrossM: cubits(0.12),
    heightM: cubits(0.14),
  }),
  // Cloth drape: soft vertical folds + a gentle top-edge droop between its
  // supports (the embedded N/S ends and the four hooks) — INFERRED scene
  // choice, adapted from the reference project's veil cloth. The fold
  // amplitude is ZERO at every support, so the hook tips still touch the
  // cloth exactly (the project's hook-tip invariant). 180 columns = 18 per
  // cubit: the pillar z's (±1c, ±3c from center) fall exactly on grid
  // vertices, which the builder audits.
  cloth: Object.freeze({
    cols: 180, // grid divisions across the width
    rows: 16, // grid divisions down the height
    sagM: cubits(0.06), // top-edge droop between supports (~2.7 cm)
    foldBaseM: cubits(0.05), // deepest fold amplitude (~2.3 cm)
    foldWave1M: cubits(0.7), // primary fold wavelength
    foldWave2M: cubits(1.7), // secondary fold wavelength
  }),
});

export const TENT_DOOR_SCREEN = Object.freeze({
  insetM: COURT_POST.hangingInsetM, // 0.25c west of the door plane — INFERRED
  widthM: TENT.widthM, // 10 cubits N–S — INFERRED (text gives no numbers)
  heightM: TENT.wallHeightM, // 10 cubits — INFERRED scene choice (wall height)
  pillarCount: 5, // 26:37; 36:38 — explicit
  // Fitting dims INFERRED (U-14 family; mirror COURT_POST):
  baseRadiusM: cubits(0.4),
  baseHeightM: cubits(0.25),
  shaftRadiusM: cubits(0.14),
  capitalRadiusM: cubits(0.24), // gold overlay — 36:38 explicit
  capitalHeightM: cubits(0.2),
  filletRadiusM: cubits(0.17), // gold — 36:38 explicit
  filletHeightM: cubits(0.1),
  hook: Object.freeze({
    alongM: cubits(0.22), // eastward protrusion (toward the entrance)
    acrossM: cubits(0.12),
    heightM: cubits(0.14),
  }),
});

// ----------------------------------------------------------------------------
// The Coverings (Ex 26:1–14; 36:8–19) — arrangement DISPUTED (U-1 / U-2)
// ----------------------------------------------------------------------------
// LAYER STACK (scene choice — U-1): the text lists the materials but never
// states the stacking order. Scene stack, innermost → outermost:
//   linenTabernacle → goatsHairTent → ramsSkins → tachash → goatskins.
// Materials are explicit (26:1; 26:7; 26:14); the order is inferred/disputed.

// Layer 1 — the tabernacle curtain: ten of fine twined linen with blue,
// purple, and scarlet yarn and Cherubim of the worker's hand (26:1).
// Each 28 cubits long × 4 broad (26:2) — EXPLICIT. Coupled two fives
// (26:3) — explicit. Fifty blue loops per set edge + fifty gold clasps
// (26:4–6) — explicit. The linen length 28 + the two 1-cubit side
// overhangs (26:13, applied to the goat-hair curtains) reconciles to the
// 30-cubit tent length — derived arithmetic, never stated as a total.
// Drape model (INFERRED — U-2): flat roof at wall-top height spanning
// 28 cubits E–W (centered in the 30-cubit run, ½-cubit inset each end);
// the ten 4-cubit widths run N–S across the 10-cubit span.
export const LINEN_TABERNACLE = Object.freeze({
  curtains: 10, // explicit (26:1)
  setsOf: 5, // coupled two fives (26:3) — explicit
  lengthM: cubits(28), // E–W curtain length (26:2) — explicit
  widthM: cubits(4), // curtain breadth (26:2) — explicit
  loopsPerSetEdge: 50, // blue loops on each set's outermost edge (26:4–5)
  clasps: 50, // gold clasps coupling the sets (26:6) — explicit
  claspMaterial: 'gold', // explicit (26:6)
  ridgeHeightM: TENT.wallHeightM, // flat-roof model — INFERRED (U-2)
});

// Layer 2 — the goat-hair tent over the tabernacle (26:7): eleven
// curtains, each 30 × 4 (26:8) — EXPLICIT. Coupled five by themselves
// and six by themselves (26:9) — explicit; the sixth doubled over at the
// front of the tent (26:9) — the doubling is EXPLICIT, but the verse never
// mentions the door: the door-covering FUNCTION is INFERRED (U-3), the
// fold DISPUTED (U-2). Fifty loops + fifty BRONZE clasps (26:10–11) —
// explicit; the loop material is not stated (inferred: goats' hair).
// The half curtain that remains hangs over the BACK (26:12) — explicit;
// the 1-cubit overhangs on each SIDE (26:13) — explicit. HOW the excess
// is arranged (ridge drape, bundling, front fold) is disputed (U-2);
// the scene renders a low ridge tent: ridge over the centerline, panels
// falling to the wall tops, side overhang panels outside the board faces,
// a front flap at the door, and a back panel — all INFERRED scene choices.
export const GOATS_HAIR_TENT = Object.freeze({
  curtains: 11, // explicit (26:7)
  setA: 5, // coupled five by themselves (26:9) — explicit
  setB: 6, // coupled six by themselves (26:9) — explicit
  lengthM: cubits(30), // E–W curtain length (26:8) — explicit
  widthM: cubits(4), // curtain breadth (26:8) — explicit
  loopsPerSetEdge: 50, // (26:10) — explicit count; material not stated
  clasps: 50, // bronze clasps (26:11) — explicit
  claspMaterial: 'bronze', // explicit (26:11)
  sideOverhangM: cubits(1), // one cubit each side (26:13) — explicit
  ridgeHeightM: TENT.wallHeightM + cubits(0.5), // low ridge — INFERRED (U-2)
  eaveDropM: cubits(1.5), // eave below the wall top — INFERRED (U-2)
  frontFlapDropM: cubits(3), // door-covering flap depth — INFERRED (U-2)
  backOverhangM: cubits(0.5), // back panel depth (26:12) — INFERRED depth
  doorOpeningM: cubits(2), // doorway the front flap covers — INFERRED (U-3)
});

// Layers 3–5 — the outer coverings (26:14; 36:19): tanned rams' skins
// dyed red, a covering of tachash (translation DISPUTED — U-11/KI-2), and
// goat hair/skins "on top" (26:14; without "on top" in 36:19). NO
// dimensions are stated for any of the three; the scene renders each as a
// shell over the goat-hair tent sized from the goat-hair envelope plus a
// small inferred step, and the ORDER of these layers is disputed (U-1).
export const OUTER_SKINS = Object.freeze({
  layerStepM: cubits(0.35), // each outer shell step beyond the one below — INFERRED
  skins: Object.freeze([
    {
      key: 'ramsSkinsDyedRed',
      label: "Rams' skins, dyed red",
      refs: ['Ex 26:14', 'Ex 36:19'],
      certainty: 'explicit-material / disputed-order', // U-1
    },
    {
      key: 'tachash',
      label: 'Tachash covering',
      refs: ['Ex 26:14', 'Ex 36:19'],
      certainty: 'disputed', // translation disputed (U-11 / KI-2); order disputed (U-1)
    },
    {
      key: 'goatsSkins',
      label: 'Goatskins covering (on top)',
      refs: ['Ex 26:14', 'Ex 36:19', 'Num 4:6–11'],
      certainty: 'explicit-material / disputed-order', // U-1
    },
  ]),
});

// Pegs and cords for the TABERNACLE coverings (as opposed to the court
// pegs above). BRONZE IS EXPLICIT for both court and tabernacle pegs —
// 38:20 ("all the pegs for the tabernacle and for the court all around
// were of brass"); the tabernacle pegs are inventoried among the
// sanctuary service items (Num 4:32). COUNT, POSITIONS, and DIMENSIONS
// are NOT stated anywhere; cords are paired with pegs in the transport
// lists (Num 3:37; 4:32) but the tent's cord material is not stated.
// The reconstruction mirrors the court-peg pattern (U-15 family): one
// stake per goat-hair curtain breadth along each side overhang, head
// leaning outward, cord from the eave edge to the peg head.
export const TENT_PEG = Object.freeze({
  material: 'bronze', // explicit (38:20; Num 4:32)
  onePerCurtainBreadth: true, // inferred count model — text gives no count
  breadthM: cubits(4), // the goat-hair curtain breadth (26:8) — explicit
  lengthM: cubits(0.5), // inferred (mirrors COURT_PEG)
  radiusM: cubits(0.06), // inferred (mirrors COURT_PEG)
  tiltRad: Math.PI / 4, // inferred: head leans outward, away from the tent
  eaveOffsetM: cubits(0.75), // peg tip stands this far outside the eave edge
});

export const TENT_CORD = Object.freeze({
  material: 'goatsHair', // inferred — cord material never stated (U-15 family)
  radiusM: cubits(0.02), // inferred
});

// ----------------------------------------------------------------------------
// Furnishings — anchors and sizes
// ----------------------------------------------------------------------------
// Sizes marked explicit come straight from the spec; placements/distances
// not stated in the text are inferred (U-5, U-7, KI-3, KI-4, KI-5).

// Bronze altar of burnt offering: 5×5×3 cubits, square (27:1; 38:1).
// Explicit size. Placement: centered on the court axis, near face 5 cubits
// east of the tent door — inferred (U-5).
// T19 REBUILD: the sub-structure dimensions follow the reference project's
// traditional reconstruction (square-foot horns, ledge below the rim,
// diagonal net to halfway, hearth + grate); every value the text does not
// state stays labeled INFERRED/TRADITION. The collider is the declared body
// footprint only — the ledge, net and poles are non-colliding decorative
// extensions (project convention; the walk route is unchanged).
export const ALTAR = Object.freeze({
  lengthM: cubits(5), // 2.286 (E–W) — explicit (27:1; 38:1)
  widthM: cubits(5), // 2.286 (N–S) — explicit
  heightM: cubits(3), // 1.3716 — explicit
  // Hollow "with boards" (27:8; 38:7 — explicit): 4 side boards; open top
  // and joinery not described. Board thickness INFERRED (acacia boards +
  // bronze overlay, 0.35c — reconstruction value).
  boardThicknessM: cubits(0.35),
  // Horns: 4 at the four corners, "of one piece with it" (27:2; 38:2 —
  // explicit). Height/shape NOT stated: 1-cubit horns per rabbinic
  // TRADITION (as adopted for the lampstand's height, U-10), a square foot
  // flush with the corner rounding into a round tapered horn that leans
  // outward along the corner diagonal (all dims INFERRED).
  hornHeightM: cubits(1), // TRADITION (rabbinic) — text silent (U-10)
  hornBaseRadiusM: cubits(0.3), // INFERRED — stout base ("read as horns, not spikes")
  hornTipRadiusM: cubits(0.09), // INFERRED — blunt, rounded tip
  hornFootFrac: 0.22, // INFERRED — fraction of the horn over which the square foot rounds into the horn
  hornOutwardM: cubits(0.22), // INFERRED — tip lean along the corner diagonal
  // Ledge (karkov): named explicitly as the landmark the net is set under
  // (27:5); its dimensions/shape are NOT stated — TRADITIONAL frame below
  // the rim, top face 2.25c up (tradition: below the rim).
  ledge: Object.freeze({
    topM: cubits(2.25), // TRADITION — top face height (text silent)
    projectionM: cubits(0.6), // INFERRED — how far it projects from the walls
    thicknessM: cubits(0.12), // INFERRED
  }),
  // Grating/net: bronze network with 4 rings at its corners (27:4; 38:4 —
  // explicit), hung from the ledge's outer edge down to HALFWAY up the
  // altar (27:5 — position explicit). Diagonal lattice; bar size/pitch
  // INFERRED.
  grating: Object.freeze({
    bottomM: cubits(1.5), // explicit: halfway down (27:5)
    barSizeM: cubits(0.04), // INFERRED — lattice bar thickness
    spacingM: cubits(0.3), // INFERRED — diagonal pitch
  }),
  // Rings: 4 bronze, at the net's four corners (27:4 — explicit), at the
  // net's mid-height on the pole lines so the poles pass through (27:7;
  // exact placement INFERRED). Ring radius INFERRED.
  ring: Object.freeze({
    radiusM: cubits(0.25), // INFERRED — centerline radius
    tubeM: cubits(0.05), // INFERRED
  }),
  // Poles: acacia wood overlaid with bronze (27:6 — explicit), through the
  // rings "on the two sides" when carried (27:7 — explicit; modeled on the
  // north/south sides running east–west; the acacia core shows at the ends).
  // Count 2 inferred; radius + overhang past the outer ring centers
  // INFERRED (length follows from the ring positions).
  poles: Object.freeze({
    radiusM: cubits(0.09), // INFERRED
    overhangM: cubits(1.5), // INFERRED — each end past the outer ring centers
  }),
  // Hearth + top grate: NOT in the text — inferred scene structure for the
  // explicit perpetual fire (Lev 6:12–13): an ember bed (earth fill, 0.9c
  // below the rim — tradition: filled with earth) under a cast bronze grate
  // whose top stands 0.18c below the rim. Bar dims INFERRED.
  hearth: Object.freeze({
    dropM: cubits(0.9), // ember bed below the rim — TRADITION (earth fill)
    grateDropM: cubits(0.18), // grate top below the rim — INFERRED
    grateBarM: cubits(0.2), // INFERRED — bar width
    grateDepthM: cubits(0.24), // INFERRED — bar depth
    gratePitchM: cubits(0.62), // INFERRED — bar spacing (center to center)
  }),
  // Utensils: pots, shovels, basins, forks, fire pans — ALL BRONZE
  // (27:3; 38:3 — explicit). No counts given — scene counts INFERRED
  // (2 of each, on the ground at the altar's EAST side — scene choice).
  utensils: Object.freeze({
    pots: 2,
    shovels: 2,
    basins: 2,
    forks: 2,
    firepans: 2,
  }),
  center: { x: TENT_ANCHORS.eastFaceX + cubits(5) + cubits(2.5), z: 0 }, // -3.429
  // (= door plane -6.858 + 5-cubit walkway + half the altar's 5-cubit depth)
});

// Bronze basin (laver): EXISTS explicitly (30:17–21; 38:8) but NO dimensions
// in the text — size DISPUTED/unknown. Placeholder below (U-5 / KI-4),
// proportions from later tradition, labeled inferred in the UI.
// Placement: between the tent and the altar (40:30) — explicit relation;
// exact spot inferred: midway between door plane and altar near face.
export const LAVER = Object.freeze({
  radiusM: cubits(0.75), // PLACEHOLDER (disputed; no text dimension)
  heightM: cubits(1.5), // PLACEHOLDER
  center: {
    x: (TENT_ANCHORS.eastFaceX + (ALTAR.center.x - ALTAR.lengthM / 2)) / 2, // -5.715
    z: 0,
  },
});

// Table of showbread: 2 × 1 × 1.5 cubits (25:23–25; 37:10–12). Explicit.
// Side: NORTH (40:22) — explicit. Distance from wall inferred (U-5 family):
// 1-cubit clearance from the inner north wall.
export const SHOWBREAD_TABLE = Object.freeze({
  lengthM: cubits(2), // along the wall (E–W)
  depthM: cubits(1), // N–S
  heightM: cubits(1.5), // tabletop surface height
  center: {
    x: TENT_ANCHORS.holyCenterX, // centered in the Holy Place (inferred)
    z: TENT_ANCHORS.innerNorthZ + cubits(1) + cubits(0.5), // -1.143 (1-cubit gap + half depth)
  },
  loaves: 12, // two rows/piles of six (25:30; Lev 24:5–9) — explicit
  loafRows: 2, // "two rows" (Lev 24:6) — explicit
  loavesPerRow: 6, // "six loaves in a row" (Lev 24:6) — explicit
  // Handbreadth rim (25:25): the rim is EXPLICIT and its width is the
  // handbreadth (explicit); the handbreadth = 1/6 cubit conversion is a
  // reconstruction convention (derived), and the rim HEIGHT is not stated
  // (inferred).
  rimWidthM: cubits(1 / 6), // handbreadth (25:25) — derived conversion
  rimHeightM: cubits(0.1), // INFERRED — text silent
  // Legs: "its four legs" (37:13) — explicit; width/inset not stated.
  legWidthM: cubits(0.15), // INFERRED
  legInsetM: cubits(0.12), // INFERRED — leg center inset from each corner
  topThicknessM: cubits(0.12), // INFERRED — tabletop slab thickness
  // Gold molding around the table (25:24) and around the rim (25:25):
  // named explicitly; dimensions NOT stated — INFERRED bands.
  molding: Object.freeze({
    heightM: cubits(0.12),
    overhangM: cubits(0.04),
  }),
  // Rings: four of gold at the four corners at the four legs (25:26;
  // 37:13 — explicit). Exact offsets not stated — INFERRED placement on the
  // pole lines below the top.
  ring: Object.freeze({
    radiusM: cubits(0.09),
    tubeM: cubits(0.03),
    faceOffsetM: cubits(0.15), // pole line outside the N/S faces
    endInsetM: cubits(0.3), // ring/pole x inset from each end
  }),
  // Poles: acacia overlaid with gold (25:28; 37:15 — explicit), through the
  // corner rings (25:27). Count (2, one per long side) and length INFERRED.
  poles: Object.freeze({
    lengthM: cubits(3),
    radiusM: cubits(0.06),
  }),
  // Loaf geometry NOT stated — INFERRED (U-10). Rows run E–W along the
  // table's long axis; loaf size/spacing/pile size tuned so six loaves +
  // one frankincense pile per row fit inside the rim (fit facts reported
  // by the builder — the numbers themselves remain scene choices).
  loaf: Object.freeze({
    lengthM: cubits(0.21), // was 0.24 — tuned for rim fit (INFERRED)
    widthM: cubits(0.2),
    heightM: cubits(0.13),
    spacingM: cubits(0.26), // was 0.27 — tuned for rim fit (INFERRED)
    rowOffsetM: cubits(0.22), // was 0.23 — row outer edge clears rim inner edge
  }),
  // Frankincense on each row (Lev 24:7 — explicit); pile size/placement
  // INFERRED (radius tuned for rim fit).
  frankincenseRadiusM: cubits(0.06), // was 0.08 — tuned for rim fit
  frankincenseHeightM: cubits(0.1),
  // Table vessels: plates, dishes, flagons, bowls of PURE GOLD (25:29;
  // 37:16 — explicit). No counts given — scene counts INFERRED.
  utensils: Object.freeze({
    plates: 2,
    dishes: 2,
    flagons: 2,
    bowls: 2,
  }),
});

// Lampstand (menorah): 7 lamps (25:37) — explicit; SHAPE/SIZE not stated.
// Counts below are EXPLICIT arithmetic (25:31–36). The SHAPE follows the
// reference project's realistic reconstruction (Fours/tabernacle
// menorah.js): a tripod base (Rashi on 25:31), semicircular arms, fluted
// almond-blossom cups each with its OWN calyx + flower (the plain ESV
// reading of 25:33–34 — each cup "with calyx and flower"), a calyx under
// each pair of branches (25:35), and spouted oil lamps. The VERTICAL
// LAYOUT and handbreadth unit follow the rabbinic tradition (Menachot
// 28b: 18 handbreadths = 3 cubits) — a TRADITION, not a biblical
// dimension (U-10 family; the text gives NO height). Ornament motifs are
// Ancient Near Eastern plant forms — scene choices, not biblical claims.
// Side: SOUTH (40:24) — explicit; "opposite the table" (40:24) — the
// facing relation is explicit, the exact geometry inferred. Branches
// sweep EAST–WEST (scene choice: the N–S reach would breach the inner
// south wall — labeled in the builder).
export const LAMPSTAND = Object.freeze({
  // --- Handbreadth unit + vertical layout (Menachot 28b tradition; the
  // text gives NO dimensions — INFERRED/tradition, U-10 family). All *Hb
  // values are in handbreadths (1 hb = 1/6 cubit); the builder converts
  // with hbM. Ported from the reference project's MENORAH constants.
  hbM: cubits(1 / 6), // one handbreadth in metres (0.0762)
  heightM: cubits(3), // 18 hb: the lamps' seats (Menachot 28b)
  lowerCupHb: 5, // the shaft's lowest cup — one of the four stem cups (25:34)
  pairCalyxHb: [8.5, 10.5, 12.5], // a calyx under each pair of branches
  // (25:35 — explicit; count of pairs, 3, derived); these heights are the
  // arms' spring points on the shaft (Menachot 28b layout).
  armRadiiHb: [6, 4, 2], // semicircular arms, outermost to innermost
  armCenterHb: 14.5, // height of the arms' arc centres; arms rise vertically above it
  topHb: 15, // top of the shaft + every branch — the lamp stacks begin here
  // 15 hb + 3 cup units (1 hb each) = 18 hb seats (heightM), by construction.
  shaftRadiusM: cubits(0.04), // shaft radius (not in text; ~0.24 hb)
  armRadiusM: cubits(0.033), // arm tube radius (not in text; ~0.2 hb)
  // Footprint coverage for the collider + diagnostics (the builder MEASURES
  // the built extents and checks they fit inside these declared reaches):
  ornamentReachHb: 0.65, // max radial spread of the outer columns' blossom
  // petals + leaves from the column axis (INFERRED ornament; measured
  // ~0.59 hb in the builder) — E–W coverage = outer arm radius + this.
  baseReachM: cubits(0.45), // N–S coverage: the tripod legs' paws + leaf feet
  // reach ~2.6 hb (measured in the builder; declared 2.7 hb).
  // --- EXPLICIT counts (25:31–36; 37:17–22) — unchanged:
  lamps: 7, // explicit (25:37; 37:23)
  branches: 6, // "six branches... three on one side, three on the other" (25:32)
  cupsPerBranch: 3, // 25:33 — explicit per branch
  stemCups: 4, // "on the lampstand itself... four cups" (25:34) — explicit
  pairCalyxes: 3, // "a calyx... under each pair of the six branches" (25:35) —
  // derived count: 6 branches = 3 pairs
  cupsTotal: 22, // derived: 3 × 6 + 4 = 22
  calyxesTotal: 25, // derived: 22 (one per cup, 25:33–34) + 3 (25:35)
  flowersTotal: 22, // derived: one per cup (25:33–34)
  // Lamps: 7 spouted oil bowls (25:37 — explicit count; Lev 24:2–4 — kept
  // burning regularly, explicit), one atop each column. Flame geometry/
  // arrangement INFERRED: a cone flame at each lamp's spout, giving light
  // "on the space in front" (25:37 — direction inferred); the six outer
  // spouts turn toward the centre (Rashi 25:37), the middle lamp faces west
  // (Menachot 98b, the "western lamp").
  flameRadiusM: cubits(0.035),
  flameHeightM: cubits(0.12),
  // Tongs and trays: PURE GOLD (25:38; 37:23 — explicit). Plural in the
  // text; counts (2 + 2) and placement inferred. (The reference project
  // omits them; the ESV names them, so this scene keeps them.)
  utensils: Object.freeze({ tongs: 2, trays: 2 }),
  center: {
    x: TENT_ANCHORS.holyCenterX, // opposite the table (inferred)
    z: TENT_ANCHORS.innerSouthZ - cubits(1) - cubits(0.5), // +1.143
  },
});

// Altar of incense: 1 × 1 × 2 cubits, square (30:1–2; 37:25 — explicit).
// Horns "of one piece with it" (30:2; 37:25 — explicit); horn COUNT not
// stated — 4 at the corners inferred by analogy with the burnt-offering
// altar (27:2). Gold overlay: top, sides around, horns (30:3; 37:26 —
// explicit); gold molding (crown) around it (30:3 — explicit; dims not
// stated).
// Two gold rings under the molding on two opposite sides (30:4; 37:27 —
// explicit); poles of acacia overlaid with gold (30:5; 37:28 — explicit;
// count inferred: a pair, like 27:6–7).
// Placement: "in front of the veil" (30:6; 40:26) — explicit relation;
// distance inferred: 2 cubits east of the veil plane, on the axis.
// T19 REBUILD: the crown/plinth/ornament dims follow the reference
// project's traditional reconstruction; the ESV ring reading is kept — ONE
// ring centered on each of the two opposite sides (30:4; 37:27 "two rings
// ... on two opposite sides"), not the reference's two per side.
export const INCENSE_ALTAR = Object.freeze({
  lengthM: cubits(1),
  widthM: cubits(1),
  heightM: cubits(2),
  // SOLID acacia core overlaid with pure gold (30:1, 3 — explicit). NOTE:
  // unlike the burnt-offering altar, the text does NOT say "with boards"
  // (27:8) — a solid block is the plain reading; the gold overlay is the
  // visible surface (goldOverlay material = gold on acacia).
  // Horns: plural + "of one piece" explicit (30:2; 37:25); count/shape
  // INFERRED by analogy with 27:2 (4 corner horns). Tapered,
  // outward-leaning (same language as the bronze altar's); smaller than
  // its horns — the altar is only 1c square (dims INFERRED, U-10).
  hornCount: 4, // INFERRED (plural explicit; count by analogy, 27:2)
  hornHeightM: cubits(0.45), // TRADITION — text silent (smaller than the
  // bronze altar's 1c horns, per rabbinic tradition)
  hornBaseRadiusM: cubits(0.075), // INFERRED
  hornTipRadiusM: cubits(0.025), // INFERRED — blunt, rounded tip
  hornOutwardM: cubits(0.05), // INFERRED — tip lean along the corner diagonal
  // Crown (zer) around the top (30:3; 37:26 — explicit; dims NOT stated —
  // INFERRED profiled moulding: astragal, cove, band, roll, inner lip).
  crown: Object.freeze({
    widthM: cubits(0.07), // INFERRED — projection from the faces
    heightM: cubits(0.1), // INFERRED
    lipM: cubits(0.035), // INFERRED — raised lip above the top
  }),
  // Plinth footing at the base: NOT in the text — INFERRED moulded base
  // (its reach from the sides).
  plinthM: cubits(0.04),
  // Rings: 2 gold under the crown on two OPPOSITE sides (30:4; 37:27 —
  // explicit count + relation): ONE centered ring per side (ESV reading —
  // "two rings of gold ... on two sides of wherein thou shalt put the
  // poles"; 37:27 confirms the pair). Exact dims/offsets INFERRED; poles
  // run E–W through them (mirrors the burnt-offering altar, 27:7).
  ring: Object.freeze({
    radiusM: cubits(0.07), // INFERRED — centerline radius
    tubeM: cubits(0.018), // INFERRED
    dropM: cubits(0.2), // INFERRED — ring center below the top
  }),
  // Poles: acacia overlaid with gold (30:5; 37:28 — explicit); count 2 and
  // length INFERRED (overhang past each end for carrying).
  poles: Object.freeze({
    radiusM: cubits(0.042), // INFERRED
    overhangM: cubits(0.55), // INFERRED — each end past the body
  }),
  // Gold firepan on top holding the coals: NOT in the text — INFERRED
  // scene representation of the incense burned on it (30:7–8 — explicit
  // act; the pan/coals/smoke are the representation).
  panRadiusM: cubits(0.27),
  // Incense: Aaron burns fragrant incense on it morning and twilight
  // (30:7–8; 40:27 — explicit). The visible incense smoke is a scene
  // representation (inferred).
  center: {
    x: TENT_ANCHORS.veilX + cubits(2), // -15.088 (inferred distance)
    z: 0,
  },
});

// Ark of the Testimony: 2.5 × 1.5 × 1.5 cubits (25:10–11; 37:1–2). Explicit.
// Rings on four feet; poles stay in the rings always (25:13–15). Explicit.
// Placement: against the WEST wall of the Most Holy Place — INFERRED,
// majority reconstruction (U-7 / KI-5); distance from wall inferred: 0.5
// cubit. ORIENTATION: the text does not state it — a SCENE CHOICE (U-7):
// the LONG axis runs north–south, while the carrying poles run east–west
// with their ends toward the veil (1 Kgs 8:8 "before the inner sanctuary" —
// the bounded reading below; matches the reference reconstruction). The
// cherubim FACING is explicit (25:20 "their faces one to another; toward the
// mercy seat shall the faces of the cherubim be"): with the long axis
// north–south, the two cherubim stand at the two N–S ends facing each other
// along the long axis (the north cherub faces south, the south cherub
// faces north); no cherub faces the veil.
export const ARK = Object.freeze({
  lengthM: cubits(2.5), // 1.143 — along Z (north–south long axis, scene choice U-7)
  widthM: cubits(1.5), // 0.686 — along X
  heightM: cubits(1.5), // 0.686 — top rim of the chest, feet included
  center: {
    // 0.5c inferred wall gap + the chest's half-breadth along X (0.75c):
    x: TENT_ANCHORS.innerWestX + cubits(0.5) + cubits(0.75), // -19.5453
    z: 0,
  },
  mercySeat: {
    lengthM: cubits(2.5), // 25:17 — explicit
    widthM: cubits(1.5), // 25:17 — explicit
    thicknessM: cubits(1 / 6), // one handbreadth — rabbinic tradition
    // (Sukkah 5a), NOT stated in the text (inferred conversion + value).
  },
  cherubim: 2, // facing each other and the mercy seat, wings up (25:18–20)
  contents: {
    tablets: 'default', // Ex 25:16; 1 Kgs 8:9 — nothing but the tablets
    mannaUrn: 'optional-overlay', // Heb 9:4; Ex 16:32–34 — overlay only
    aaronsRod: 'optional-overlay', // Num 17:10 — overlay only
  },
  // Realistic reconstruction detail — NONE of these dimensions is stated in
  // the text (all INFERRED, U-7 family; the text names the chest, the crown
  // "molding of gold" 25:11, the rings 25:12, the poles 25:13–15, the mercy
  // seat 25:17, and the cherubim 25:18–20 — nothing about their shaping).
  // The cherub FIGURE form follows the rabbinic tradition of winged figures
  // with childlike faces (Sukkah 5b; Rashi on 25:18) — kneeling, heads bowed
  // toward the seat — a labeled tradition, not a biblical dimension.
  detail: Object.freeze({
    footHeightM: cubits(0.14), // short feet under the corners (the rings'
    // corners are explicit, 25:12; 37:3 — the feet' form/height inferred)
    footSizeM: cubits(0.24), // foot footprint (inferred)
    crownWidthM: cubits(0.07), // the crown (zer, 25:11 "molding of gold" —
    // explicit) projects this far from the faces (dims inferred)
    crownBelowM: cubits(0.12), // the crown reaches this far below the rim
    crownLipM: cubits(0.04), // and stands this far above the mercy seat
    cherubKneesM: cubits(2.9 / 6), // knees this far in from each end of the
    // mercy seat to the figures (inferred; tradition places the figures at
    // the seat's ends)
    cherubHeightM: cubits(10 / 6), // wing tips ~10 handbreadths above the
    // mercy seat (Sukkah 5b tradition; the built geometry reports its own
    // measured tip height in the builder diagnostics)
  }),
});

// Ark poles + rings: "And thou shalt make rings of gold... and set them in
// the four corners of the ark... two rings shall be on the one side of it
// and two rings on the other side of it. And thou shalt make staves [poles]
// of shittim wood, and overlay them with gold" (25:12–13 — explicit: 4 gold
// rings on the four corners, poles of acacia overlaid with gold). "The
// staves shall be in the rings of the ark: they shall not be taken away
// from it" (25:15 — explicit: poles ALWAYS in the rings; this stationary
// reconstruction therefore never shows bare rings). "And he brought out the
// staves... so that the staves were seen without [from] the sanctuary: and
// they are there unto this day" (1 Kgs 8:8 — explicit: the poles were long
// enough that their ends were seen from the Holy Place before the inner
// sanctuary, yet not from outside).
//
// HOW THE 1 KGS 8:8 CONSTRAINT IS USED (honest reading):
// In Solomon's temple the Holy Place wrapped around the inner sanctuary on
// three sides, so "seen from the Holy Place" was literal. In the tabernacle
// the Most Holy Place is sealed by the veil (26:33–34), so no pole end can
// literally be seen from the Holy Place. The verse is therefore applied
// only as BOUNDS on inferred length: (a) the ends extend noticeably east
// beyond the ark (toward the veil — "before the inner sanctuary"), (b) the
// ends stay inside the tent (never visible "without"), and (c) the west
// ends must clear the west wall. The exact values below are INFERRED
// within those bounds (U-7 / KI-5).
//
// Geometry (all inferred unless noted; the chest's long axis runs N–S, so
// its N/S faces are the 1.5c-wide faces and its E/W faces the 2.5c ones):
//   Rings: two per N/S side near the E/W corners, inset 0.2c from each E/W
//     edge → ring x = ARK.center.x ± (widthM/2 − ringInsetM), ring line at
//     z = ARK.center.z ± (lengthM/2 + poleLineOffsetM). Each ring hangs on
//     a short staple at the face; the ring tube embeds slightly in the face.
//   Pole line: just outside each N/S face at ringRadius + ringTube × 0.3
//     (poleLineOffsetM). Poles run E–W (ends toward the veil, 1 Kgs 8:8)
//     through the two collinear rings on each side, RESTING in them: pole
//     axis height = ringHeight − (ringRadius − ringTube) + poleRadius
//     (poleHeightM).
//   Pole length 4.5c: west end stops 0.25c clear of the west wall's inner
//     face, so the east end reaches x ≈ -17.945 — beyond the ark's east
//     face by ~1.26m (long enough to be seen "from the Holy Place before
//     the inner sanctuary" in the bounded sense above; clear of the veil
//     plane at -16.002) — while the whole assembly stays inside the tent.
//   Pole count: not stated. Because the two rings on each side are collinear
//     (both on the same pole line just outside that face), a pole must pass
//     THROUGH both rings on its side. The natural reading is therefore 2
//     poles — one per ring-bearing (N/S) side — each threading that side's
//     two rings. Mirrors the burnt-offering altar pattern (27:6–7: rings on
//     the two sides, poles through them). 4 separate poles would be
//     geometrically impossible (two overlapping collinear poles per side).
//     Count INFERRED.
const ARK_RING_RADIUS_M = cubits(0.1);
const ARK_RING_TUBE_M = cubits(0.024);
const ARK_RING_HEIGHT_M = cubits(0.26);
const ARK_POLE_RADIUS_M = cubits(0.065);

export const ARK_POLES = Object.freeze({
  count: 2, // INFERRED (one pole per long side, through both rings on it)
  lengthM: cubits(4.5), // INFERRED within the 1 Kgs 8:8 bounds above
  radiusM: ARK_POLE_RADIUS_M, // INFERRED (acacia overlaid with gold)
  ringRadiusM: ARK_RING_RADIUS_M, // INFERRED (gold rings on the feet)
  ringTubeM: ARK_RING_TUBE_M, // INFERRED
  ringInsetM: cubits(0.2), // ring x-inset from each E/W edge of the N/S face (INFERRED)
  ringHeightM: ARK_RING_HEIGHT_M, // ring centers above the floor (INFERRED)
  poleLineOffsetM: ARK_RING_RADIUS_M + ARK_RING_TUBE_M * 0.3, // pole line just outside the N/S faces
  poleHeightM:
    ARK_RING_HEIGHT_M -
    (ARK_RING_RADIUS_M - ARK_RING_TUBE_M) +
    ARK_POLE_RADIUS_M, // the pole rests in the rings
  westClearanceM: cubits(0.25), // west pole end clears the inner wall face
});

// ----------------------------------------------------------------------------
// Collision bounds (consumed by first-person navigation, T10)
// ----------------------------------------------------------------------------
// Axis-aligned boxes {minX, maxX, minZ, maxZ, heightM} in metres. The tent
// walls leave the east door open; the court hangings leave the gate open.
// Heights are for collision volume only (visual geometry lives elsewhere).
//
// T10 NAVIGATION DECISION — FABRIC IS PASSABLE: the court gate screen, the
// tent-door screen, and the veil are woven fabric hangings (27:16; 38:18;
// 26:31–33; 36:35–36), so they get NO blocking collider of their own — the
// navigator walks THROUGH the fabric but never through the pillars, boards,
// or furniture. Rationale: in the biblical layout these partitions mark
// priestly-entry boundaries (Lev 16:2 — only the high priest entered beyond
// the veil, and only once a year); the on-screen help and the self-check
// narration communicate that, rather than an invisible wall. Recorded as a
// navigation inference in docs/uncertainties-and-inferences.md (it says
// nothing about how the physical fabric behaved).
//
// Added in T10 (14 boxes → 27 total): the lampstand footprint, the 4 court
// gate-screen pillars, the 4 veil pillars, and the 5 tent-door screen
// pillars. Ark poles (ARK_POLES, two thin 4.5c rods at ~0.25c above the
// floor) are deliberately NOT collided: at ankle height under the rings they
// read as step-overable, same class as the pillar bases below.

function wallBox(minX, maxX, minZ, maxZ, heightM) {
  return { minX, maxX, minZ, maxZ, heightM };
}

// T10 pillar-axis derivation. The builders stand each pillar axis one
// hook-tip distance WEST of its fabric plane so the hook tips (facing east,
// +X, toward the entrance) touch the fabric. Hook CENTER = shaftRadiusM +
// hook.alongM/2 − 0.02 (the 0.02 m is the embed convention), so the TIP is
// shaftRadiusM + hook.alongM − 0.02. layout.js must not import from
// structures, so the tip distance is replicated here — keep in sync with
// hookTip() in src/structures/veilAndScreen.js (line ~197) and the matching
// offset in src/structures/court.js:
function hookTip(P) {
  return P.shaftRadiusM + P.hook.alongM - 0.02;
}

// Pillar colliders are SHAFT boxes, not fabric: shaft radius (0.14c =
// 0.064 m) plus a 0.02 m touch-padding so the player cannot graze through a
// visible surface. The 0.25-cubit bronze bases (0.114 m tall) are treated as
// step-overable — a walking scene choice (no visible body is added in
// first-person mode); recorded in the docs, not a biblical claim.
const PILLAR_HALF_M = COURT_POST.shaftRadiusM + 0.02; // ≈ 0.084 m

// Axis-aligned box around a pillar axis at (x, z), full pillar height:
function pillarBox(x, z, heightM) {
  return wallBox(
    x - PILLAR_HALF_M, x + PILLAR_HALF_M,
    z - PILLAR_HALF_M, z + PILLAR_HALF_M,
    heightM
  );
}

export const COLLIDERS = Object.freeze([
  // Court hangings (5 cubits high), gate gap on the east side:
  wallBox(COURT_BOUNDS.minX, COURT_BOUNDS.maxX, COURT_BOUNDS.minZ - 0.1, COURT_BOUNDS.minZ + 0.1, COURT.hangingHeightM), // north
  wallBox(COURT_BOUNDS.minX, COURT_BOUNDS.maxX, COURT_BOUNDS.maxZ - 0.1, COURT_BOUNDS.maxZ + 0.1, COURT.hangingHeightM), // south
  wallBox(COURT_BOUNDS.minX - 0.1, COURT_BOUNDS.minX + 0.1, COURT_BOUNDS.minZ, COURT_BOUNDS.maxZ, COURT.hangingHeightM), // west
  // East side: two segments flanking the 20-cubit gate opening:
  wallBox(COURT_BOUNDS.maxX - 0.1, COURT_BOUNDS.maxX + 0.1, COURT_BOUNDS.minZ, GATE.z - GATE.screenM / 2, COURT.hangingHeightM),
  wallBox(COURT_BOUNDS.maxX - 0.1, COURT_BOUNDS.maxX + 0.1, GATE.z + GATE.screenM / 2, COURT_BOUNDS.maxZ, COURT.hangingHeightM),

  // Tent walls (board thickness, wall height), door open on the east face:
  wallBox(TENT_ANCHORS.westFaceX, TENT_ANCHORS.westFaceX + TENT.boardThicknessM, TENT_ANCHORS.northFaceZ, TENT_ANCHORS.southFaceZ, TENT.wallHeightM), // west
  wallBox(TENT_ANCHORS.westFaceX, TENT_ANCHORS.eastFaceX, TENT_ANCHORS.northFaceZ, TENT_ANCHORS.northFaceZ + TENT.boardThicknessM, TENT.wallHeightM), // north
  wallBox(TENT_ANCHORS.westFaceX, TENT_ANCHORS.eastFaceX, TENT_ANCHORS.southFaceZ - TENT.boardThicknessM, TENT_ANCHORS.southFaceZ, TENT.wallHeightM), // south

  // Furniture (footprints; heights for volume):
  wallBox(ALTAR.center.x - ALTAR.lengthM / 2, ALTAR.center.x + ALTAR.lengthM / 2, ALTAR.center.z - ALTAR.widthM / 2, ALTAR.center.z + ALTAR.widthM / 2, ALTAR.heightM),
  wallBox(LAVER.center.x - LAVER.radiusM, LAVER.center.x + LAVER.radiusM, LAVER.center.z - LAVER.radiusM, LAVER.center.z + LAVER.radiusM, LAVER.heightM),
  wallBox(SHOWBREAD_TABLE.center.x - SHOWBREAD_TABLE.lengthM / 2, SHOWBREAD_TABLE.center.x + SHOWBREAD_TABLE.lengthM / 2, SHOWBREAD_TABLE.center.z - SHOWBREAD_TABLE.depthM / 2, SHOWBREAD_TABLE.center.z + SHOWBREAD_TABLE.depthM / 2, SHOWBREAD_TABLE.heightM),
  // The ark footprint includes the crown's (zer) projection beyond the chest
  // faces (25:11; the projection width is inferred — ARK.detail). The long
  // axis runs N–S (scene choice U-7): widthM spans X, lengthM spans Z.
  wallBox(
    ARK.center.x - ARK.widthM / 2 - ARK.detail.crownWidthM,
    ARK.center.x + ARK.widthM / 2 + ARK.detail.crownWidthM,
    ARK.center.z - ARK.lengthM / 2 - ARK.detail.crownWidthM,
    ARK.center.z + ARK.lengthM / 2 + ARK.detail.crownWidthM,
    ARK.heightM
  ),
  wallBox(INCENSE_ALTAR.center.x - INCENSE_ALTAR.lengthM / 2, INCENSE_ALTAR.center.x + INCENSE_ALTAR.lengthM / 2, INCENSE_ALTAR.center.z - INCENSE_ALTAR.widthM / 2, INCENSE_ALTAR.center.z + INCENSE_ALTAR.widthM / 2, INCENSE_ALTAR.heightM),

  // T10 — the lampstand footprint (solid gold stand, 25:31–37; 37:17–22).
  // The E–W extent mirrors the builder's matchesLayout check in
  // holyPlaceFurnishings.js: 2 × (outermost arm radius + the ornament's max
  // radial spread — the blossom petals reach past the arm tubes); the N–S
  // extent is the tripod base's declared reach (2 × baseReachM). The builder
  // MEASURES the built geometry and checks it fits inside this box:
  wallBox(
    LAMPSTAND.center.x - (LAMPSTAND.armRadiiHb[0] + LAMPSTAND.ornamentReachHb) * LAMPSTAND.hbM,
    LAMPSTAND.center.x + (LAMPSTAND.armRadiiHb[0] + LAMPSTAND.ornamentReachHb) * LAMPSTAND.hbM,
    LAMPSTAND.center.z - LAMPSTAND.baseReachM,
    LAMPSTAND.center.z + LAMPSTAND.baseReachM,
    LAMPSTAND.heightM
  ),

  // T10 — court gate-screen pillars (4, Ex 27:16; 38:19), built by court.js
  // at GATE.x over GATE.pillarPositionsZ. The screen FABRIC between them is
  // passable (decision above); the pillars are solid:
  ...GATE.pillarPositionsZ.map((z) => pillarBox(GATE.x, z, COURT_POST.heightM)),

  // T10 — veil pillars (4, Ex 26:32; 36:36), axes one hook-tip west of the
  // veil plane at the quarter-span Z positions (mirrors veilAndScreen.js):
  ...centeredPositions(
    TENT_ANCHORS.innerNorthZ,
    TENT_ANCHORS.innerSouthZ,
    VEIL.pillarCount
  ).map((z) => pillarBox(VEIL.planeX - hookTip(VEIL), z, VEIL.heightM)),

  // T10 — tent-door screen pillars (5, Ex 26:37; 36:38), axes one hook-tip
  // west of the inset screen plane (mirrors veilAndScreen.js):
  ...centeredPositions(
    TENT_ANCHORS.northFaceZ,
    TENT_ANCHORS.southFaceZ,
    TENT_DOOR_SCREEN.pillarCount
  ).map((z) => pillarBox(
    TENT_ANCHORS.eastFaceX - TENT_DOOR_SCREEN.insetM - hookTip(TENT_DOOR_SCREEN),
    z,
    TENT_DOOR_SCREEN.heightM
  )),
]);
// ============================================================================
// CAMP ARRANGEMENT (T15) — Numbers 2 (ESV) + Numbers 3 for the Levite ring
// ----------------------------------------------------------------------------
// EXPLICIT (Num 2 — docs/source-verses/numbers-2.md):
//   * The four divisions and their SIDES — east toward the sunrise: Judah,
//     then Issachar, then Zebulun (2:3–9); south: Reuben, Simeon, Gad
//     (2:10–16); west: Ephraim, Manasseh, Benjamin (2:18–24); north: Dan,
//     Asher, Naphtali (2:25–31).
//   * Every census number, the division totals (186,400 / 151,450 / 108,100 /
//     157,600), the grand total 603,550 (2:32), and the march order
//     (first / second / the tabernacle with the Levites / third / last).
//   * "They shall camp facing the tent of meeting on every side" (2:2) —
//     the tents are aligned radially toward the center for that reason.
//   * The Levites camp "in the midst of the camps" (2:17) and were NOT
//     listed (2:33; 1:47). Levite ring directions (Num 3): Gershonites WEST
//     (3:23), Kohathites SOUTH (3:29), Merarites NORTH (3:35), Moses/Aaron
//     and his sons EAST before the tent of meeting (3:38). Levite total
//     22,000 (3:39) — the clan lists (3:22 = 7,500; 3:28 = 8,600;
//     3:34 = 6,200) sum to 22,300; the received-text tension is recorded
//     as-is (docs/biblical-decisions.md D-17), never smoothed over.
//
// INFERRED — EVERYTHING SPATIAL (docs/uncertainties-and-inferences.md U-20):
//   the text gives no distances, no camp dimensions, no tent shapes, sizes,
//   materials, or colors, and no banner designs. A literal wilderness camp
//   of 603,550 listed men (+ families) spans kilometers — not renderable at
//   this project's 0.4572 m/cubit fidelity — so the camp is drawn at a
//   SYMBOLICALLY COMPRESSED scale around the court. Every radius, spacing,
//   and count below is a scene choice; the tent-count rule
//   (max(6, round(census / 4000))) is a readability device, NOT a biblical
//   number. Banner colors are scene choices; the traditional tribal emblems
//   (lion/man/ox/eagle) are LATER tradition and are NOT depicted.
// ============================================================================

export const CAMP = Object.freeze({
  // ------------------------------------------------- explicit: Num 2 data
  divisions: Object.freeze([
    {
      id: 'judah',
      side: 'east', // toward the sunrise (2:3)
      march: 'first', // 2:9
      total: 186400, // 2:9
      refs: ['Num 2:3–9'],
      tribes: Object.freeze([
        { id: 'judah', name: 'Judah', chief: 'Nahshon the son of Amminadab', census: 74600, refs: 'Num 2:3–4' },
        { id: 'issachar', name: 'Issachar', chief: 'Nethanel the son of Zuar', census: 54400, refs: 'Num 2:5–6' },
        { id: 'zebulun', name: 'Zebulun', chief: 'Eliab the son of Helon', census: 57400, refs: 'Num 2:7–8' },
      ]),
    },
    {
      id: 'reuben',
      side: 'south', // 2:10
      march: 'second', // 2:16
      total: 151450, // 2:16
      refs: ['Num 2:10–16'],
      tribes: Object.freeze([
        { id: 'reuben', name: 'Reuben', chief: 'Elizur the son of Shedeur', census: 46500, refs: 'Num 2:10–11' },
        { id: 'simeon', name: 'Simeon', chief: 'Shelumiel the son of Zurishaddai', census: 59300, refs: 'Num 2:12–13' },
        { id: 'gad', name: 'Gad', chief: 'Eliasaph the son of Reuel', census: 45650, refs: 'Num 2:14–15' },
      ]),
    },
    {
      id: 'ephraim',
      side: 'west', // 2:18
      march: 'third', // 2:24
      total: 108100, // 2:24
      refs: ['Num 2:18–24'],
      tribes: Object.freeze([
        { id: 'ephraim', name: 'Ephraim', chief: 'Elishama the son of Ammihud', census: 40500, refs: 'Num 2:18–19' },
        { id: 'manasseh', name: 'Manasseh', chief: 'Gamaliel the son of Pedahzur', census: 32200, refs: 'Num 2:20–21' },
        { id: 'benjamin', name: 'Benjamin', chief: 'Abidan the son of Gideoni', census: 35400, refs: 'Num 2:22–23' },
      ]),
    },
    {
      id: 'dan',
      side: 'north', // 2:25
      march: 'last', // 2:31
      total: 157600, // 2:31
      refs: ['Num 2:25–31'],
      tribes: Object.freeze([
        { id: 'dan', name: 'Dan', chief: 'Ahiezer the son of Ammishaddai', census: 62700, refs: 'Num 2:25–26' },
        { id: 'asher', name: 'Asher', chief: 'Pagiel the son of Ochran', census: 41500, refs: 'Num 2:27–28' },
        { id: 'naphtali', name: 'Naphtali', chief: 'Ahira the son of Enan', census: 53400, refs: 'Num 2:29–30' },
      ]),
    },
  ]),
  totalListed: 603550, // 2:32
  levitesNotListed: ['Num 1:47', 'Num 2:33'],
  facing: 'Num 2:2: "facing the tent of meeting on every side" (explicit)',

  // --------------------------------------------- explicit: Levite ring (Num 3)
  levites: Object.freeze({
    total: 22000, // 3:39 (clan sums 22,300 — tension recorded, D-17)
    clans: Object.freeze([
      { id: 'gershon', name: 'Gershonites', side: 'west', census: 7500, refs: 'Num 3:22–25' },
      { id: 'kohath', name: 'Kohathites', side: 'south', census: 8600, refs: 'Num 3:27–30' },
      { id: 'merari', name: 'Merarites', side: 'north', census: 6200, refs: 'Num 3:33–36' },
      // No census — a fixed small cluster (scene choice):
      { id: 'priests', name: 'Moses, Aaron and his sons (priests)', side: 'east', census: null, refs: 'Num 3:38' },
    ]),
  }),

  // ------------------------------- inferred spatial layout (U-20, all below)
  layout: Object.freeze({
    // Cluster-center distance from the origin per side (symbolic compression:
    // a real camp spans kilometers; these radii keep it renderable).
    tribalAnchorM: Object.freeze({ east: 58, south: 54, west: 58, north: 54 }),
    leviteAnchorM: 31, // Levite + priest ring (closest to the court)
    standardM: 40, // one division standard per side, court-facing
    clanStripSpacingM: 26, // tangential spacing between a division's 3 clans
    tentCols: 4, // radial columns per tribal-clan grid
    leviteTentCols: 3, // radial columns per Levite/priest cluster
    tentSpacingRadialM: 5.0,
    tentSpacingTangentialM: 4.6,
    // Tent shape (INFERRED — the text never describes camp tents): ridge
    // tent = triangular prism, long axis RADIAL (Num 2:2 facing).
    tent: Object.freeze({ lengthM: 3.2, heightM: 2.03, baseWidthM: 2.344 }),
    // Tent-count rule — a readability device, NOT a biblical number:
    tentsPerClan: (census) => Math.max(6, Math.round(census / 4000)),
    priestTents: 5, // no census in the text — fixed small cluster
  }),
});
