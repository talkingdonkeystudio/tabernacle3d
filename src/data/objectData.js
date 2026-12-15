// ============================================================================
// objectData.js — T11 structured catalog: the single source of truth for the
// information panels. One entry per CATALOGUED OBJECT (aggregate). Individual
// part-level refs/certainty/notes live verbatim in the META tables of the seven
// structure modules; each structure tags its meshes with
// userData.biblical = { id, refs, certainty, note, ... },
// and the panel looks up by userData.biblical.id.
//
// Honesty conventions (master prompt §1.2, §4.1–4.3):
//   - refs are copied VERBATIM from the structure META tables;
//   - `certainty` on each entry is a TEXT badge (never colour alone) that
//     summarises the part-level labels; every part keeps its own verbatim
//     label in its `note` inside `detail`;
//   - every reconstructed detail carries its INFERRED flag in the text.
//
// Aggregate → part mapping (72 unique part ids APPLIED across the seven
// structure modules — equal to the 72 DEFINED. T13 resolved the former
// dead id (KI-13, deliberate change): the middle-bar mesh now carries its
// own `tentMiddleBar` META entry instead of the generic `tentBar`).
// `courtPostShaft` is the ONE id
// shared by two different META entries (explicit literal court posts in
// court.js's post() and an inferred set of court posts in the gates'
// inferred() posts): the part-level panel lookup takes the FIRST mesh match's
// label; the single courtyard aggregate below carries the shared id
// deliberately, and its detail section quotes BOTH META labels verbatim.
// ============================================================================

// ----------------------------------------------------------------------------
// Helpers — the same 0.4572 m/cubit scale the structures use. layout.js does
// NOT export these, so they are re-declared here (values identical).
// ----------------------------------------------------------------------------
const CUBIT_METERS = 0.4572;

/** n cubits → metres (string for display text). */
const cubits = (n) => `${n} c (${(n * CUBIT_METERS).toFixed(3)} m)`;

/** metres → metres (string for display text; display only — no conversion). */
const m = (x) => `${Number(x.toFixed(3))} m`;

// The aggregate list. `dims` strings are display text; the geometry lives in
// src/config/layout.js and the builders (single source of truth).
export const OBJECTS = [
  // ================================================================ THE COURT
  // NOTE ON ORDER + SHARED IDS: `gateScreen` is claimed by TWO entries — the
  // dedicated entry FIRST (so clicking the gate screen opens IT) and the
  // courtyard aggregate SECOND (so selecting "The Courtyard" highlights the
  // whole enclosure including the gate). OBJECT_BY_PART_ID is FIRST-WINS in
  // this array order.
  {
    id: 'gateScreen',
    name: 'The Court Gate Screen',
    partIds: ['gateScreen'],
    dims: `${cubits(20)} long × ${cubits(5)} high (Ex 27:16; 38:18 — explicit: 20 cubits long, 5 cubits high in its breadth, 38:18). Four pillars with four bases (Ex 27:16; 38:19 — explicit). Gate plane at the east court edge (x = ${m(22.86)}). Pillar spacing INFERRED — centered per 5-cubit segment (U-12).`,
    materials: 'Needlework of blue, purple, and scarlet yarns and fine twined linen (Ex 27:16; 38:18 — explicit); the striped pattern is a reconstruction (inferred). Pillars on bronze bases, hooks of silver, capital overlaying and fillets of silver (Ex 38:19 — explicit) — NOT gold: gold hooks belong to the veil pillars and the tent-door screen (26:32; 36:36; 26:37; 36:38).',
    function: 'The one entrance to the court — the screen hanging across the 20-cubit east opening (Ex 27:16; 38:18 — explicit). The 15-cubit hangings flank it on each side (27:14–15; 38:14–15). It marks the boundary between the outside world and the consecrated court.',
    refs: ['Ex 27:16', 'Ex 38:18–19'],
    certainty: 'explicit — pattern + pillar spacing inferred (U-12)',
    detail: [
      {
        key: 'twoDistinctScreens',
        title: 'Not the same as the tent-door screen (D-1)',
        body: [
          'This is a DIFFERENT object from the tent entrance screen: 4 pillars on bronze bases with silver hooks (38:19) vs. 5 pillars of gold-overlaid acacia with gold hooks and bronze bases (26:37; 36:38). Some scholars equate the two — disputed, noted but NOT adopted (D-1: never merge).',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part note — verbatim from court.js metadata',
        body: [
          'gateScreen [explicit] · refs: Ex 27:16; Ex 38:18–19 — Gate screen: 20 cubits long × 5 high of needlework — blue/purple/scarlet two-fold with fine twined linen, explicit. The striped pattern is a reconstruction (see material gateScreenNeedlework). Supported by 4 posts on bronze bases (38:19); hooks/capitals/fillets of silver (38:19) — NOT gold (gold hooks belong to the veil pillars and the tent-door screen pillars: 26:32; 36:36; 26:37; 36:38).',
        ],
      },
    ],
  },
  {
    id: 'courtyard',
    name: 'The Courtyard',
    partIds: ['courtPostBase', 'courtPostShaft', 'courtPostCapital', 'courtPostFillet', 'courtPostHook', 'courtPeg', 'courtHanging', 'gateScreen'],
    dims: `Court ${cubits(100)} E–W × ${cubits(50)} N–S (from the hanging lengths, Ex 27:9–15 — explicit), centered on the origin. Hangings ${cubits(5)} high (27:9 — explicit). Post counts explicit (20 S + 20 N + 10 W + 3 + 3 E + 4 gate — 27:10–16; 38:10–19); the 56 subtotal and the 60 total are DERIVED, never stated. Post height and ALL fitting dimensions INFERRED (U-14) — posts set to the 5-cubit hanging height.`,
    materials: 'Posts: shafts bronze on the literal reading (27:10–11 — explicit; the west/east/gate shaft material is NOT stated — inferred by consistency, U-14); bases bronze (27:17; 38:17 — explicit); capitals, fillets, hooks SILVER (27:17; 38:17; gate posts 38:19 — explicit). Hangings: fine twined linen (27:9; 38:16 — explicit). Pegs bronze (27:19; 38:20 — explicit).',
    function: 'The enclosure of the tabernacle precinct — the consecrated space around the tent of meeting, the bronze altar, and the laver (Ex 27:9–19; 38:9–20 — explicit hangings and fittings). It marks the boundary of the holy precinct; the gate screen is its one entrance.',
    refs: [
      'Ex 27:9–11', 'Ex 27:10–11', 'Ex 27:11', 'Ex 27:12', 'Ex 27:12–13',
      'Ex 27:14–15', 'Ex 27:16', 'Ex 27:17', 'Ex 27:19',
      'Ex 38:9–11', 'Ex 38:10–11', 'Ex 38:11', 'Ex 38:12', 'Ex 38:12–13',
      'Ex 38:14–15', 'Ex 38:17', 'Ex 38:18', 'Ex 38:18–19', 'Ex 38:19',
      'Ex 38:20', 'Ex 38:31', 'Num 3:37', 'Num 4:32',
    ],
    certainty: 'explicit (hangings, post fittings, pegs) — inferred: peg count/positions (U-15), west/east/gate shaft reading (U-14), post height (U-14)',
    detail: [
      {
        key: 'theEnclosure',
        title: 'Counts explicit, positions inferred, totals derived',
        body: [
          'Per-side post counts are explicit (27:10–16; 38:10–19): south 20, north 20, west 10, east 3 each side of the gate, gate 4. The hanging subtotal 56 (20+20+10+3+3) and the 60 total are DERIVED arithmetic — never stated in the text. Positions are NOT stated either: every side span divides evenly into 5-cubit segments (100/20, 50/10, 15/3, 20/4), so the scene places one post per segment center (U-12, inferred).',
          'Post height and every fitting dimension are INFERRED (U-14), sized against the one explicit vertical dimension — the 5-cubit hanging height (27:9). The hangings are set just inside the post line; inside/outside is not stated (inferred).',
        ],
      },
      {
        key: 'shaftMaterial',
        title: 'One id, two labels: courtPostShaft (explicit vs inferred)',
        body: [
          'The id `courtPostShaft` is shared by TWO META entries in court.js: (1) the literal reading of the south/north shafts — "its twenty pillars and their twenty bases were of bronze" (Ex 27:10–11; 38:10–11 — explicit, a reading with a known exegetical difficulty); (2) the WEST/EAST/GATE shafts, whose material the text does NOT state — bronze inferred by consistency with the south/north reading (inferred, U-14).',
          'Both labels are attached to the meshes (userData.biblical) and quoted verbatim in the parts list below; the part-level lookup surfaces whichever mesh was clicked (the FIRST applied match for the shared id).',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes — verbatim from court.js metadata',
        body: [
          'courtPostBase [explicit] · refs: Ex 27:17; Ex 38:17; Ex 38:19 — Bronze base — explicit for all court posts (27:17; 38:17) and the gate posts (38:19). Dimensions inferred (U-14).',
          'courtPostShaft (literal) [explicit] · refs: Ex 27:10–11; Ex 38:10–11 — South/north shaft: "its twenty pillars and their twenty bases were of bronze" — the literal reading of 27:10; 38:10, a reading with a known exegetical difficulty. Dimensions inferred (U-14).',
          'courtPostShaft (inferred) [inferred] · refs: Ex 27:12; Ex 27:14–15; Ex 27:16; Ex 38:12; Ex 38:14–15; Ex 38:18 — West/east/gate shaft material is NOT stated in the text; bronze is inferred by consistency with the south/north reading. Dimensions inferred (U-14).',
          'courtPostCapital [explicit] · refs: Ex 38:17; Ex 38:19 — Capital overlaid of silver — explicit (38:17; gate posts: 38:19). Dimensions inferred (U-14).',
          'courtPostFillet [explicit] · refs: Ex 27:17; Ex 38:17 — Fillet (band) of silver — explicit for all court posts (27:17; 38:17). Dimensions inferred (U-14).',
          'courtPostHook [explicit] · refs: Ex 27:17; Ex 38:17; Ex 38:19 — Hook of SILVER — explicit (27:17; 38:17; gate posts: 38:19). NOT gold: only the veil pillars and the tent-door screen pillars carry GOLD hooks (26:32; 36:36; 26:37; 36:38). Dimensions inferred (U-14).',
          'courtPeg [inferred] · refs: Ex 27:19; Ex 38:20; Ex 38:31; Num 3:37; Num 4:32 — Pegs of bronze are EXPLICIT (27:19; 38:20; inventoried 38:31; paired with cords in Num 3:37; 4:32). The peg COUNT, POSITIONS, and DIMENSIONS are not stated anywhere — the reconstruction (one stake per post, court-interior side) is inferred (U-15).',
          'courtHanging [explicit] · refs (per side): south Ex 27:9–11; Ex 38:9–11 · north Ex 27:11; Ex 38:11 · west Ex 27:12–13; Ex 38:12–13 · east sections Ex 27:14–15; Ex 38:14–15 — Fine twined linen and the 5-cubit height are explicit (38:16 for all court hangings). Rendered as ONE continuous curtain: the text gives length and height, never a panel count. Set just inside the post line — inside/outside not stated (inferred).',
          'gateScreen — catalogued as its own entry above (The Court Gate Screen), where the verbatim note lives; the courtyard partIds list it so selecting "The Courtyard" highlights the whole enclosure including the gate.',
        ],
      },
    ],
  },
  // ====================================================== COURT FURNISHINGS
  {
    id: 'brazenAltar',
    name: 'The Bronze Altar of Burnt Offering',
    partIds: ['burntAltarBoard', 'altarLedge', 'altarHorn', 'altarGrating', 'altarRing', 'altarPole', 'altarUtensil', 'altarFire'],
    dims: `${cubits(5)} × ${cubits(5)} square × ${cubits(3)} high (Ex 27:1–2; 38:1–2 — explicit). Board thickness 0.25 c, ledge band, and ~0.5-cubit horns INFERRED (U-10; text silent). Placement: centered on the court axis, ~5 cubits east of the door plane — inferred (U-5).`,
    materials: 'Shittim (acacia) wood overlaid with bronze (Ex 27:1; 38:1 — explicit); grating of bronze (27:4; 38:4 — explicit); rings bronze (27:4 — explicit); poles acacia overlaid with bronze (27:6 — explicit); utensils ALL bronze (27:3; 38:3 — explicit). The fire is an animated scene representation (inferred).',
    function: 'The altar of burnt offering — place of sacrifice on the court axis. Fire kindled on it and kept burning continuously (Lev 6:12–13 — explicit); carried on poles through the rings when Israel traveled (Num 4:8 — explicit).',
    refs: [
      'Ex 27:1', 'Ex 27:2', 'Ex 27:3', 'Ex 27:4', 'Ex 27:5', 'Ex 27:6',
      'Ex 27:7', 'Ex 27:8', 'Ex 38:1', 'Ex 38:2', 'Ex 38:3', 'Ex 38:4',
      'Ex 38:7', 'Lev 6:12–13', 'Num 4:8', 'Num 4:14',
    ],
    certainty: 'explicit — board thickness, ledge, horn dims inferred (U-10)',
    detail: [
      {
        key: 'theFire',
        title: 'The perpetual fire (and a source-traceability debt)',
        body: [
          'Fire kindled on the altar and kept burning continuously is explicit (Lev 6:12–13 ESV — Lev 6 now in docs/source-verses/, fetched 2026-12-14). The flame is an animated scene representation (inferred): shader-driven flame tongues swaying over a bed of glowing coals, with rising sparks and flickering light — toggleable for inspection.',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes — verbatim from courtFurnishings.js metadata',
        body: [
          'burntAltarBoard [explicit] · refs: Ex 27:1; Ex 27:8; Ex 38:1; Ex 38:7 — Altar of burnt offering: acacia wood overlaid with bronze, 5 cubits square and 3 cubits high (27:1–2; 38:1–2, 7 — explicit). "Hollow with boards" is explicit (27:8; 38:7); board THICKNESS and the joinery/open top are not described — inferred.',
          'altarLedge [explicit] · refs: Ex 27:5 — The ledge is named explicitly as the landmark the bronze net is set under (27:5), but its dimensions and shape are NOT stated — the band around the top is an inferred reconstruction.',
          'altarHorn [explicit] · refs: Ex 27:2; Ex 38:2 — Four horns on the four corners, "of one piece with it" (27:2; 38:2 — explicit). Height and shape are NOT stated: ~0.5-cubit tapered horn inferred (U-10).',
          'altarGrating [explicit] · refs: Ex 27:4; Ex 27:5; Ex 38:4 — Bronze grating — "a network of bronze" — set under the ledge so the net extends halfway down the altar (27:4–5; 38:4 — explicit). Band edges and bar count/thickness are inferred; the halfway-down position is explicit (27:5).',
          'altarRing [explicit] · refs: Ex 27:4; Ex 27:7 — Four bronze rings at the net\'s four corners (27:4 — explicit). Exact offsets are not stated: rings modeled on the pole lines at the corners so the poles pass through them (27:7); offsets inferred.',
          'altarPole [explicit] · refs: Ex 27:6; Ex 27:7; Num 4:8 — Poles of acacia wood overlaid with bronze (27:6 — explicit), put through the rings so the poles are on the two sides when carried (27:7 — explicit; Num 4:8 confirms carrying). Pole LENGTH and the count of 2 (one pair per side) are inferred.',
          'altarUtensil [explicit] · refs: Ex 27:3; Ex 38:3; Num 4:14 — Pots for ashes, shovels, basins, forks, and fire pans — "all its utensils of bronze" (27:3; 38:3 — explicit; Num 4:14 lists the same set). NO counts or positions are given — the scene counts (2 of each) and placement are inferred.',
          'altarFire [explicit] · refs: Lev 6:12–13; Ex 27:3 — Fire kindled on the altar and kept burning continuously is explicit (Lev 6:12–13 ESV — Lev 6 now in docs/source-verses/, fetched 2026-12-14). The flame is an animated scene representation (inferred): shader-driven flame tongues swaying over a bed of glowing coals, with rising sparks and flickering light — toggleable for inspection.',
        ],
      },
    ],
  },
  {
    id: 'laver',
    name: 'The Bronze Laver',
    partIds: ['laverBowl', 'laverStand', 'laverWater'],
    dims: `NO dimensions in the text — size DISPUTED/unknown (U-10 / KI-4). Scene placeholder: bowl ~${cubits(0.75)} radius × ${cubits(1.5)} high (inferred placeholder; proportions from later tradition). Placement between the tent and the altar (Ex 40:30 — explicit relation; exact spot inferred).`,
    materials: 'Bronze — the basin AND its foot (Ex 38:8 — explicit), made from the women\'s bronze mirrors that assembled at the door of the tent of meeting (38:8 — explicit). The visible water surface is a scene representation (inferred).',
    function: 'One bronze basin for washing hands and feet — priests ONLY, before entering the tent of meeting or approaching the altar, "so they may not die" (Ex 30:17–21 — explicit). The washing is a preparation for holy service; the consequence is explicit (30:21).',
    refs: ['Ex 30:17–21', 'Ex 30:18', 'Ex 30:18–21', 'Ex 38:8'],
    certainty: 'explicit (function + material) — dimensions DISPUTED/unstated (U-10 / KI-4); water surface inferred',
    detail: [
      {
        key: 'theWashing',
        title: 'The washing service (folded in from the former separate companion entry)',
        body: [
          'Hands AND feet, ALWAYS, before every service: the priests wash "when they go into the tent of meeting, or when they come near the altar to minister... so that they may not die" (Ex 30:19–21 — explicit; repeated at the tabernacle\'s setting up, Ex 40:30–32 — explicit). The laver gates the priest\'s approach: without the washing the consequence is death (30:21 — explicit).',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes — verbatim from courtFurnishings.js metadata',
        body: [
          'laverBowl [explicit] · refs: Ex 30:17–21; Ex 38:8 — ONE bronze basin for washing hands and feet, priests only (30:17–21; 38:8 — explicit, singular). "Sea + ten basins" belongs to Solomon\'s temple (1 Kgs 7:23–39; 2 Chr 4:6), not tabernacle text. NO dimensions given — size DISPUTED (U-10 / KI-4); proportions from later tradition are inferred.',
          'laverStand [explicit] · refs: Ex 30:18; Ex 38:8 — The basin\'s foot/stand is bronze — "the basin of bronze and its foot of bronze" (38:8 — explicit), made from the women\'s bronze mirrors (38:8 — explicit). Stand shape/dimensions inferred.',
          'laverWater [inferred] · refs: Ex 30:18–21 — Water is implied by the basin\'s explicit washing function (30:18–21); the visible water surface is a scene representation (inferred).',
        ],
      },
    ],
  },
  // ============================================================ THE TABERNACLE
  {
    id: 'doorScreen',
    name: 'The Tent Entrance Screen',
    partIds: ['doorScreen', 'doorScreenPillar', 'doorScreenCapital', 'doorScreenFillet', 'doorScreenHook', 'doorScreenBase'],
    dims: `Dimensions NOT stated — scene: ${cubits(10)} wide × ${cubits(10)} high (inferred). Five pillars (Ex 26:37; 36:38 — explicit); fitting dims INFERRED (U-14 family). Hangs 0.25 c west of the door plane (inferred).`,
    materials: 'Needlework of blue, purple, scarlet yarns and fine twined linen, embroidered (Ex 26:36; 36:37 — explicit). Pillars of acacia overlaid with gold (26:37 — explicit); hooks of GOLD (26:37; 36:38 — explicit); capitals overlaid + fillets of gold (36:38 — explicit); FIVE BASES OF BRONZE (26:37; 36:38 — explicit).',
    function: 'The screen for the entrance of the tent — the innermost barrier at the east door (Ex 26:36; 36:37 — explicit). It closes the doorway between the court and the Holy Place.',
    refs: ['Ex 26:36', 'Ex 26:37', 'Ex 36:37', 'Ex 36:38'],
    certainty: 'explicit — dimensions inferred',
    detail: [
      {
        key: 'twoDistinctScreens',
        title: 'Not the same as the court gate screen (D-1)',
        body: [
          '5 pillars of gold-overlaid acacia, gold hooks, and 5 BRONZE bases (26:37; 36:38) vs. the court gate\'s 4 pillars, bronze bases, and SILVER hooks (38:19). Some scholars equate the two — disputed, noted but NOT adopted (D-1: never merge).',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes — verbatim from veilAndScreen.js metadata',
        body: [
          'doorScreen [explicit] · refs: Ex 26:36; Ex 36:37 — Screen for the entrance of the tent, of blue, purple, scarlet yarns and fine twined linen, embroidered with needlework (26:36; 36:37 — explicit). A different object from the court gate screen (D-1 — never merged). Dimensions are not stated; scene choice (inferred).',
          'doorScreenPillar [explicit] · refs: Ex 26:37; Ex 36:38 — Pillar of acacia overlaid with gold (26:37 — explicit). Dimensions inferred (U-14 family).',
          'doorScreenCapital [explicit] · refs: Ex 36:38 — Capital overlaid with gold (36:38 "He overlaid their capitals" — explicit). Explicit ONLY for the screen pillars; the veil pillars get none (text silent). Dimensions inferred (U-14 family).',
          'doorScreenFillet [explicit] · refs: Ex 36:38 — Fillet of gold (36:38 "their fillets were of gold" — explicit). Explicit ONLY for the screen pillars. Dimensions inferred (U-14 family).',
          'doorScreenHook [explicit] · refs: Ex 26:37; Ex 36:38 — Hook of GOLD (26:37 "Their hooks shall be of gold"; 36:38 "its five pillars with their hooks" — explicit). Dimensions inferred (U-14 family).',
          'doorScreenBase [explicit] · refs: Ex 26:37; Ex 36:38 — Base of BRONZE (26:37 "five bases of bronze"; 36:38 — explicit). Bronze, not silver — a key difference from the veil bases (D-1). Dimensions inferred (U-14 family).',
        ],
      },
    ],
  },
  {
    id: 'tabernacleBoards',
    name: 'The Tabernacle Boards (Frame)',
    partIds: ['tentBoard', 'tentBoardCorner', 'tentSocket', 'tentBar', 'tentMiddleBar', 'tentRing'],
    // T13 (KI-13 resolved, 2026-12-14): the middle-bar mesh now carries its
    // OWN `tentMiddleBar` META entry (tent.js addBar takes an optional meta
    // override). It was previously built under the generic `tentBar` tag,
    // leaving the META entry dead. Deliberate change: part-level clicks on
    // the middle bar now show the precise Ex 26:28 / 36:33 label.
    partIdsNote:
      "T13 resolution of KI-13: `tentMiddleBar` is now APPLIED — the middle-bar mesh carries its own META entry (it was previously tagged with the generic `tentBar`). Part-level clicks on the middle bar now show the precise middle-bar label (Ex 26:28; Ex 36:33 — explicit).",
    dims: `Boards ${cubits(10)} high × ${cubits(1.5)} wide (Ex 26:16; 36:21 — explicit); thickness ${cubits(1)} INFERRED (U-13). Counts explicit: 20 south + 20 north + 6 west + 2 corner frames (Ex 26:15–24; 36:20–30). Sockets: 2 per board explicit (tenons explicit, 36:22); 96 wall + 4 veil bases = 100 (38:27 — reconciliation inferred, D-2/U-8). Bars: 5 per side explicit + 1 middle bar "end to end halfway up" (26:26–28; 36:31–33); routing disputed (U-9/D-4).`,
    materials: 'Shittim (acacia) boards overlaid with gold (Ex 26:15–16; 36:20–21 — explicit); silver sockets (26:19; 36:24 — explicit); gold-overlaid bars and rings (26:26–29; 36:31–34 — explicit).',
    function: 'The walls/frame of the tabernacle structure — upright shittim-wood boards on silver sockets, bound by gold-overlaid bars through gold rings. The frame supports the coverings and defines the 30 × 10 × 10-cubit structure.',
    refs: [
      'Ex 26:15–16', 'Ex 26:19', 'Ex 26:21', 'Ex 26:22–24', 'Ex 26:24',
      'Ex 26:25', 'Ex 26:26–27', 'Ex 26:28', 'Ex 26:29', 'Ex 36:20–21',
      'Ex 36:24', 'Ex 36:26', 'Ex 36:28–29', 'Ex 36:29', 'Ex 36:30',
      'Ex 36:31–32', 'Ex 36:33', 'Ex 36:34', 'Ex 38:27',
      // 'Ex 26:28' + 'Ex 36:33': the middle-bar verses — the middle-bar mesh
      // is tagged `tentMiddleBar` under this entry since the T13 KI-13
      // resolution (previously tagged `tentBar`; the META entry was dead).
    ],
    certainty: 'explicit — thickness inferred (U-13); bar routing disputed (U-9/D-4); socket dims inferred (U-8)',
    detail: [
      {
        key: 'cornerFrames',
        title: 'The corner frames (D-3)',
        body: [
          'Two corner boards at the rear westward, "separate beneath, but joined at the top, at the first ring" (26:24; 36:29), each with two sockets (26:25; 36:30). Modeled per D-3 as one angled board per corner; the angle/placement and the joining-ring interpretation are a labeled scene choice (D-3 / U-13).',
        ],
      },
      {
        key: 'barsAndRings',
        title: 'Bars, rings, and the middle bar',
        body: [
          'Bars run OUTSIDE the boards at five odd-twelfth heights (routing scheme inferred/disputed — U-9 / D-4; the text does not say how the bars pass the corners). Rings of gold "for holders for the bars" (26:29; 36:34 — explicit); counts/positions inferred (U-9).',
          'The middle bar runs "from end to end halfway up the frames" (26:28; 36:33) — half of 10 cubits = 2.286 m, explicit position. Its mesh carries its own `tentMiddleBar` part label (T13 resolved KI-13: it was previously tagged with the generic `tentBar`).',
        ],
      },
      {
        key: 'socketCount',
        title: 'The 100-socket reconciliation (D-2)',
        body: [
          '2 sockets per board is EXPLICIT for every wall frame (26:19; 26:21; 26:25; 36:24; 36:26; 36:30): 40 south + 40 north + 16 west + 4 veil bases (26:32) = 100 total (38:27). The 96-wall + 4-veil reconciliation is inferred arithmetic (D-2/U-8) — the text states 100 bases for the sanctuary and the veil.',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes — verbatim from tent.js metadata',
        body: [
          'tentBoard [explicit] · refs: Ex 26:15–16; Ex 26:29; Ex 36:20–21; Ex 36:34 — Shittim (acacia) boards overlaid with gold — explicit (26:15–16; 26:29; 36:20–21, 34). Height 10 cubits and width 1.5 cubits explicit (26:16; 36:21). Thickness NOT stated — 1 cubit inferred (U-13).',
          'tentBoardCorner [explicit] · refs: Ex 26:22–24; Ex 36:28–29; Ex 26:25; Ex 36:30 — Two corner frames at the rear westward, "separate beneath, but joined at the top, at the first ring" (26:24; 36:29), each with two sockets (26:25; 36:30). Modeled per D-3 as one angled board per corner; the angle/placement and the joining-ring interpretation are a labeled scene choice (D-3 / U-13).',
          'tentSocket [explicit] · refs: Ex 26:19; Ex 26:21; Ex 26:25; Ex 36:24; Ex 36:26; Ex 36:30; Ex 38:27 — Silver sockets, two per board — EXPLICIT for south (26:19; 36:24), north (26:21; 36:26) and the west/corner frames (26:25; 36:30); tenons explicit (36:22). Dimensions and tenon positions NOT stated — inferred (U-8). 100-socket total (38:27) = 96 wall + 4 veil pillars (26:32, T09); reconciliation inferred (D-2).',
          'tentBar [explicit] · refs: Ex 26:26–27; Ex 26:29; Ex 36:31–32; Ex 36:34 — Acacia-wood bars overlaid with gold — explicit (26:26–27, 29; 36:31–32, 34); 5 per side explicit. Heights and routing NOT stated — outside-the-boards routing at odd-twelfth heights is an inferred/disputed scene choice (U-9 / D-4).',
          'tentRing [explicit] · refs: Ex 26:29; Ex 36:34; Ex 26:24; Ex 36:29 — Rings of gold "for holders for the bars" — explicit (26:29; 36:34). Counts and positions NOT stated — inferred (U-9). Corner joining ring at the topmost bar level interprets "joined at the top, at the first ring" (26:24; 36:29 — D-3).',
          'tentMiddleBar [explicit] · refs: Ex 26:28; Ex 36:33; Ex 26:29; Ex 36:34 — The middle bar runs "from end to end halfway up the frames" (26:28; 36:33) — half of 10 cubits = 2.286 m, explicit. Gold overlay explicit (26:29; 36:34). Routing just outside the south boards is a disputed reconstruction (U-9): the text does not say how it passes the corners.',
        ],
      },
    ],
  },
  // ---------------------------------------------------------------- coverings
  {
    id: 'innerLinenCovering',
    name: 'The Inner Linen Covering',
    partIds: ['linenCurtain', 'linenClasp'],
    dims: `Ten curtains, each ${cubits(28)} × ${cubits(4)} (Ex 26:2 — explicit); coupled two fives (26:3 — explicit); fifty gold clasps (26:6 — explicit). Drape model INFERRED (U-2): flat roof at wall-top height, 28-cubit E–W run centered in the 30-cubit length; the ten 4-cubit breadths run N–S across the 10-cubit span.`,
    materials: 'Fine twined linen with blue, purple, and scarlet yarn, Cherubim of the skillful worker (Ex 26:1 — explicit). Clasps GOLD (26:6 — explicit); the loop material is blue (26:4 — explicit).',
    function: 'The innermost covering — the "tabernacle of the congregation" itself (Ex 26:1 — explicit). Layer 1 of the covering stack (the order of the outer layers is disputed — see the Outer Coverings entry).',
    refs: ['Ex 26:1–6', 'Ex 26:6', 'Ex 36:8–13', 'Ex 36:13'],
    certainty: 'explicit — drape arrangement inferred (U-2)',
    detail: [
      {
        key: 'drapeModel',
        title: 'The drape is a reconstruction (U-2)',
        body: [
          'The text gives curtain counts and dimensions but never states how the excess linen is arranged over the structure. The flat-roof drape and the gathering of each 4-cubit breadth into a 1-cubit strip across the 10-cubit span are INFERRED (U-2).',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes — verbatim from coverings.js metadata',
        body: [
          'linenCurtain [explicit] · refs: Ex 26:1–6; Ex 36:8–13 — Fine twined linen with blue, purple, and scarlet yarn, Cherubim of the skillful worker (26:1) — explicit. Ten curtains, each 28 × 4 cubits (26:2) — explicit; coupled two fives (26:3) — explicit. The flat-roof drape and the gathering of each 4-cubit breadth into a 1-cubit strip across the 10-cubit span are INFERRED (U-2): the text never states how the excess linen is arranged.',
          'linenClasp [explicit] · refs: Ex 26:6; Ex 36:13 — Fifty gold clasps coupling the two sets of five so the tabernacle is one (26:6) — explicit; the loop material is blue (26:4). Clasp size and exact placement along the coupled seam are INFERRED (the text gives the count and material only).',
        ],
      },
    ],
  },
  {
    id: 'goatHairCovering',
    name: 'The Goat-Hair Covering',
    partIds: ['goatHairCurtain', 'goatHairClasp', 'tentPeg', 'tentCord'],
    dims: `Eleven curtains, each ${cubits(30)} × ${cubits(4)} (Ex 26:8 — explicit); coupled five + six (26:9 — explicit); fifty bronze clasps (26:11 — explicit); 1-cubit side overhangs (26:13 — explicit); half curtain over the back (26:12 — explicit). Ridge/eave/front-flap geometry INFERRED (U-2/U-3). Pegs: one per curtain breadth — inferred count model (U-15); cord material NOT stated (scene: goats\' hair).`,
    materials: "Goats' hair (Ex 26:7 — explicit). Clasps BRONZE (26:11 — explicit). Pegs bronze (38:20 — explicit). Cords: material not stated — scene goats' hair (inferred).",
    function: 'The second covering — a tent of goats\' hair over the tabernacle (Ex 26:7 — explicit). The front flap covers the doorway (function inferred, U-3; fold disputed, U-2). Pegs and cords guy the side overhangs (count inferred, U-15).',
    refs: ['Ex 26:7–11', 'Ex 26:11', 'Ex 36:14–18', 'Ex 36:18', 'Ex 38:20', 'Num 3:37', 'Num 4:32'],
    certainty: 'explicit — drape/pegs inferred (U-2/U-3/U-15); cord material not stated',
    detail: [
      {
        key: 'doorFlap',
        title: 'The front flap (U-3)',
        body: [
          'The sixth curtain is doubled at the front (26:9 — explicit doubling), but the verse never mentions the door: the door-covering FUNCTION is INFERRED (U-3) and the fold DISPUTED (U-2).',
        ],
      },
      {
        key: 'pegsAndCords',
        title: 'Pegs and cords (U-15 family)',
        body: [
          'Bronze pegs are explicit (38:20; inventoried with the cords at Num 4:32), but count/positions/dimensions are NOT stated. The scene mirrors the court-peg pattern: one stake per goat-hair curtain breadth along each side overhang, head leaning outward, cord from eave edge to peg head — INFERRED count model, labeled in the UI.',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes — verbatim from coverings.js metadata',
        body: [
          'goatHairCurtain [explicit] · refs: Ex 26:7–11; Ex 36:14–18 — Goats\'-hair tent over the tabernacle — eleven curtains, each 30 × 4 cubits (26:7–8) — explicit; coupled five by themselves and six by themselves (26:9) — explicit; fifty loops and fifty BRONZE clasps (26:10–11) — explicit (loop material not stated). The low-ridge drape, the overhang skirts, the front flap (the sixth curtain\'s doubled-front door-covering function is INFERRED, U-2/U-3; the fold is disputed), and the back panel are INFERRED scene choices (U-2).',
          'goatHairClasp [explicit] · refs: Ex 26:11; Ex 36:18 — Fifty bronze clasps putting the two goat-hair sets into one tabernacle (26:11) — explicit. Size and placement along the coupled seams are INFERRED.',
          'tentPeg [explicit-material] · refs: Ex 38:20; Num 4:32 — Bronze pegs for the tabernacle — EXPLICIT (38:20; inventoried with the cords at Num 4:32). Count, positions, and dimensions are NOT stated: the scene mirrors the court-peg pattern (U-15 family) — one stake per goat-hair curtain breadth along each side overhang, head leaning outward, cord from eave edge to peg head. INFERRED count model; labeled in the UI.',
          'tentCord [inferred] · refs: Num 3:37; Num 4:32 — Cords paired with the tabernacle pegs in the transport lists (Num 3:37; 4:32) — the pairing is explicit, the cord MATERIAL is not stated (scene: goats\' hair). Dimensions inferred (TENT_CORD in layout.js).',
        ],
      },
    ],
  },
  {
    id: 'outerCoverings',
    name: 'The Outer Coverings',
    partIds: ['outerSkin'],
    dims: `NO dimensions stated for any of the three layers — the scene shells step ${cubits(0.35)} beyond the layer below (inferred).`,
    materials: 'Tanned rams\' skins dyed red; a covering of tachash (translation DISPUTED — U-11 / KI-2); goats\' skins/hair "on top" (Ex 26:14; 36:19 — materials explicit).',
    function: 'The outermost weatherproof layer of the covering stack — it shields the inner coverings and the structure (Ex 26:14; 36:19 — materials explicit).',
    refs: ['Ex 26:14', 'Ex 36:19'],
    certainty: 'explicit-material / disputed-order (U-1 / U-11)',
    detail: [
      {
        key: 'theStack',
        title: 'The stack order is disputed (U-1 / D-10)',
        body: [
          'The text lists the covering materials but never states the stacking order. The scene stack (innermost → outermost: linen tabernacle → goat-hair tent → rams\' skins → tachash → goatskins) follows the Numbers 4:6–11 TRANSPORT order only — never claimed as the correct reconstruction. The peel/cutaway UI for inspecting the layers arrives with T12 (D-10).',
        ],
      },
      {
        key: 'tachashDispute',
        title: 'The disputed tachash (T11 action 6)',
        body: [
          '"tachash" (Ex 26:14; 36:19) is a disputed translation — the proposed renditions differ widely and none is settled; NO translation is claimed here (U-11 / KI-2). The scene renders a neutral outer shell rather than asserting one reading.',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part note — verbatim from coverings.js metadata',
        body: [
          'outerSkin [explicit-material / disputed-order] · refs: Ex 26:14; Ex 36:19 — The outer coverings (26:14; 36:19): materials explicit, DIMENSIONS never stated, and the ORDER of the layers is disputed (U-1). The scene stack ramsSkins → tachash → goatskins follows the Numbers 4:6–11 transport order only — never claimed as the correct reconstruction. Tachash translation disputed (U-11): no translation is claimed.',
        ],
      },
    ],
  },
  {
    id: 'veil',
    name: 'The Inner Veil',
    partIds: ['veil', 'veilPillar', 'veilHook', 'veilBase'],
    dims: `Dimensions NOT stated — scene: ${cubits(10)} wide × ${cubits(10)} high at wall height (inferred, KI-6). Four pillars (Ex 26:32; 36:36 — explicit); fitting dims INFERRED (U-14 family). Plane 10 cubits east of the west face plane (derived split, U-5).`,
    materials: 'Blue, purple, scarlet yarns and fine twined linen, with cherubim skillfully worked into it (Ex 26:31; 36:35 — explicit). Pillars of acacia overlaid with gold (26:32; 36:36 — explicit); hooks of GOLD (26:32; 36:36 — explicit); bases of SILVER (26:32; 36:36 — explicit).',
    function: 'The curtain separating the Holy Place from the Most Holy Place (Ex 26:33 — explicit). Its four silver bases complete the 100 sockets of Ex 38:27 (D-2 reconciliation).',
    refs: ['Ex 26:31', 'Ex 26:32', 'Ex 26:33', 'Ex 36:35', 'Ex 36:36', 'Ex 38:27'],
    certainty: 'explicit — dimensions inferred (KI-6); worked cherubim pattern is an artistic stand-in',
    detail: [
      {
        key: 'mostHolyAccess',
        title: 'Access to the Most Holy Place (T11 action 5 — the access explanation)',
        body: [
          'The veil is the boundary between the Holy Place and the Most Holy Place (Ex 26:33 — explicit). Regular priestly access reaches only as far as the veil: "the priests go regularly into the first section, performing their ritual duties" (Heb 9:6 — quoted from docs/source-verses/hebrews-9.md). Beyond it: "into the second only the high priest goes, and he but once a year, and not without taking blood, which he offers for himself and for the unintentional sins of the people" (Heb 9:7 — explicit).',
          'The Leviticus 16 statute (D-11 quoting set: Lev 16:1–4, 11–15, 29–34): Aaron is told "not to come at any time into the Holy Place inside the veil, before the mercy seat that is on the ark, so that he may not die" (16:2 — quoted). He enters ONLY on the tenth day of the seventh month (16:29 — explicit), in the holy LINEN garments alone (16:4 — explicit), bearing blood: sprinkled "on the front of the mercy seat on the east side" seven times (16:14) and over it (16:15), with a censer of coals + sweet incense brought inside the veil "that the cloud of the incense may cover the mercy seat... so that he does not die" (16:12–13 — quoted). No one else may be in the tent of meeting while he does it (16:17 — explicit). It is "a statute forever... that atonement may be made for the people of Israel once in the year" (16:29, 34 — quoted). The Holy Spirit signals that "the way into the holy places is not yet opened as long as the first section is still standing" (Heb 9:8 — quoted).',
          'SCENE NOTE (D-14, T10): in this EXPLORATORY model the veil — like the court gate screen and the tent-door screen — is walk-through fabric: the text says neither that the fabric blocks a person nor that it does not, so the physical behavior is an undocumented scene choice. The restriction is therefore NARRATED (here + the walk-mode help: "priestly entry — Lev 16:2 boundary"), not enforced by an invisible wall: a visitor may stand before the mercy seat and read why only the high priest could enter.',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes — verbatim from veilAndScreen.js metadata',
        body: [
          'veil [explicit] · refs: Ex 26:31; Ex 26:33; Ex 36:35 — Veil of blue, purple, scarlet yarns and fine twined linen, with cherubim skillfully worked into it (26:31; 36:35 — materials and design explicit); separates the Holy Place from the Most Holy (26:33 — explicit). The cherubim are NOT sculpted and the fabric is a single-color stand-in: the worked pattern is an artistic reconstruction (inferred). Dimensions are not stated in the text; the scene spans the full 10-cubit width at wall height (inferred, KI-6).',
          'veilPillar [explicit] · refs: Ex 26:32; Ex 36:36 — Pillar of acacia overlaid with gold (26:32; 36:36 — explicit). Dimensions inferred (U-14 family). NO capitals or fillets: the text is silent for the veil pillars (honest omission; the screen pillars have them, 36:38).',
          'veilHook [explicit] · refs: Ex 26:32; Ex 36:36 — Hook of GOLD (26:32; 36:36 — explicit). Not silver: silver belongs to the veil BASES and the 100 sockets (26:32; 38:27). Dimensions inferred (U-14 family).',
          'veilBase [explicit] · refs: Ex 26:32; Ex 36:36; Ex 38:27 — Base of SILVER (26:32; 36:36 — explicit). These four bases are the four "sockets of the veil" of 38:27: 96 wall sockets + 4 = 100 (reconciliation inferred, D-2/U-8). Dimensions inferred (U-14 family).',
        ],
      },
    ],
  },
  // ======================================================= HOLY PLACE FURNITURE
  {
    id: 'showbreadTable',
    name: 'The Table of Showbread',
    partIds: ['showbreadTable', 'tableRim', 'tableLegs', 'tableRings', 'tablePoles', 'tableUtensils', 'showbread', 'frankincense'],
    dims: `${cubits(2)} long × ${cubits(1)} broad × ${cubits(1.5)} high (Ex 25:23–24; 37:10–11 — explicit). Handbreadth rim (25:25 — explicit; handbreadth = 1/6 cubit is a derived conversion; rim height inferred). Twelve loaves, two rows of six (Lev 24:5–6 — explicit); loaf size inferred. North side of the Holy Place (Ex 40:22 — explicit).`,
    materials: 'Shittim (acacia) wood overlaid with PURE GOLD (Ex 25:23; 37:10 — explicit); gold molding around it and around the rim (25:24; 37:12 — explicit); rings GOLD (25:26 — explicit); poles acacia overlaid with gold (25:28 — explicit); vessels ALL PURE GOLD (25:29 — explicit).',
    function: 'The table of the Bread of the Presence — "Bread of the Presence" set on it regularly (Ex 25:30 — explicit); twelve loaves in two rows, pure frankincense on each row (Lev 24:5–7 — explicit). Stands NORTH in the Holy Place, opposite the lampstand (Ex 40:22, 24 — explicit).',
    refs: [
      'Ex 25:23', 'Ex 25:24', 'Ex 25:25', 'Ex 25:26', 'Ex 25:27', 'Ex 25:28',
      'Ex 25:29', 'Ex 25:30', 'Ex 37:10', 'Ex 37:11', 'Ex 37:12', 'Ex 37:13',
      'Ex 37:15', 'Ex 37:16', 'Lev 24:5–6', 'Lev 24:7',
    ],
    certainty: 'explicit — loaf/rim/leg/utensil dims inferred',
    detail: [
      {
        key: 'theBread',
        title: 'The bread layout (D-9)',
        body: [
          'Twelve loaves of fine flour, "two piles, six in a pile" / two rows of six (Lev 24:5–6 — explicit), with pure frankincense on each row "that it may go with the bread as a memorial portion" (Lev 24:7 — explicit). Loaf shape/size NOT stated — inferred (rows run E–W along the table\'s long axis). The table stands on the NORTH side (Ex 40:22 — explicit); the lampstand opposite it on the south (40:24 — explicit).',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes — verbatim from holyPlaceFurnishings.js metadata',
        body: [
          'showbreadTable [explicit] · refs: Ex 25:23; Ex 25:24; Ex 37:10; Ex 37:11 — Table of showbread: acacia wood overlaid with pure gold, 2 cubits long, 1 cubit broad, 1.5 cubits high (25:23–24; 37:10–11 — explicit). Gold molding around it (25:24 — explicit; dimensions NOT stated — the band is an inferred reconstruction).',
          'tableRim [explicit] · refs: Ex 25:25; Ex 37:12 — Handbreadth rim around the top (25:25 — explicit). The handbreadth = 1/6 cubit conversion is a reconstruction convention (derived); the rim HEIGHT is not stated (inferred). A gold molding/cord round about the rim (37:12 — explicit; dims not stated — inferred).',
          'tableLegs [explicit] · refs: Ex 37:13 — Four legs (37:13 — explicit). Width/inset not stated — inferred.',
          'tableRings [explicit] · refs: Ex 25:26; Ex 25:27; Ex 37:13 — Four gold rings at the four corners at the four legs, "close to the frame" (25:26–27; 37:13 — explicit). Exact offsets not stated — inferred placement on the pole lines below the top.',
          'tablePoles [explicit] · refs: Ex 25:28; Ex 37:15 — Poles of acacia wood overlaid with gold (25:28; 37:15 — explicit material), through the corner rings (25:27 — explicit). Pole COUNT (2) and LENGTH inferred.',
          'tableUtensils [explicit] · refs: Ex 25:29; Ex 37:16 — Plates, dishes for incense, flagons and bowls for drink offerings — ALL PURE GOLD (25:29; 37:16 — explicit). NO counts or positions given — scene counts (2 of each) and placement are inferred.',
          'showbread [explicit] · refs: Ex 25:30; Lev 24:5–6 — Bread of the Presence set on the table regularly (25:30 — explicit); twelve loaves of fine flour, "two piles, six in a pile" (Lev 24:5–6 — explicit). Loaf shape/size NOT stated — inferred.',
          'frankincense [explicit] · refs: Lev 24:7 — Pure frankincense on each pile, "that it may go with the bread as a memorial portion" (Lev 24:7 — explicit). Pile form/placement inferred.',
        ],
      },
    ],
  },
  {
    id: 'lampstand',
    name: 'The Golden Lampstand',
    partIds: ['lampstand', 'lampBranch', 'lampCup', 'lampCalyx', 'lampFlower', 'lampFlame', 'lampUtensil'],
    dims: `Seven lamps (Ex 25:37 — explicit); six branches, three per side (25:32 — explicit); cups: 3 per branch + 4 on the stem (25:33–34 — explicit; 22 total derived); calyxes under each branch pair (25:35 — explicit; 3 pairs derived). Overall SHAPE/SIZE not stated — ~${cubits(2)} stand height inferred (U-5/U-10 / KI-4). South side, opposite the table (Ex 40:24 — explicit).`,
    materials: 'PURE GOLD, hammered work — base, stem, cups, calyxes, flowers "of one piece with it" (Ex 25:31, 36, 39 — explicit; a talent of pure gold, 25:39). Tongs and trays PURE GOLD (25:38 — explicit).',
    function: 'The golden lampstand (menorah) — light for the Holy Place, kept burning regularly evening to morning (Lev 24:2–4 — explicit). Stands SOUTH in the Holy Place, "opposite the table" (Ex 40:24 — explicit).',
    refs: [
      'Ex 25:31', 'Ex 25:32', 'Ex 25:33', 'Ex 25:34', 'Ex 25:35', 'Ex 25:36',
      'Ex 25:37', 'Ex 25:38', 'Ex 25:39', 'Ex 37:17', 'Ex 37:19–20',
      'Ex 37:23', 'Lev 24:2–4',
    ],
    certainty: 'explicit — shape/size inferred (U-5/U-10 / KI-4)',
    detail: [
      {
        key: 'theSevenLamps',
        title: 'Explicit counts, inferred shape',
        body: [
          'The COUNTS are explicit arithmetic (25:31–36): 6 branches (3+3), 3 cups per branch + 4 on the stem = 22 cups (derived), a calyx under each pair (3 pairs derived), flowers with the cups. The SHAPE/SIZE are not stated: the ~2-cubit seven-branch stand, branch curves, and placement are inferred (U-5/U-10 / KI-4). The branch PLANE sweeps EAST–WEST here because the layout\'s N–S reach would breach the inner south wall — a labeled scene choice.',
          'The seven lamps give light "on the space in front of it" (25:37 — direction inferred) and are kept burning regularly, evening to morning (Lev 24:2–4 — explicit). Flame geometry: 6 at the branch tops + 1 at the stem top (INFERRED arrangement).',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes — verbatim from holyPlaceFurnishings.js metadata',
        body: [
          'lampstand [explicit] · refs: Ex 25:31; Ex 25:36; Ex 25:39; Ex 37:17 — Lampstand of PURE GOLD, hammered work — base, stem, cups, calyxes, flowers "of one piece with it" (25:31, 36, 39 — explicit; a talent of pure gold, 25:39). Fabrication is explicit; modeling as separate meshes is a scene choice, noted here.',
          'lampBranch [explicit] · refs: Ex 25:32 — Six branches, three on one side and three on the other (25:32 — explicit). The branch PLANE is not stated: branches sweep EAST–WEST here because the layout\'s N–S reach (1.72c) would breach the inner south wall (1.5c clearance) — scene choice, labeled.',
          'lampCup [explicit] · refs: Ex 25:33; Ex 25:34; Ex 37:19–20 — "Three cups made like almond blossoms, each with calyx and flower," per branch (25:33 — explicit), and "four cups made like almond blossoms" on the lampstand itself (25:34 — explicit). Cup SIZE/shape not stated — inferred.',
          'lampCalyx [explicit] · refs: Ex 25:33; Ex 25:35 — Cups each "with calyx and flower" (25:33 — explicit) and "a calyx of one piece with it under each pair of the six branches" (25:35 — explicit; the count of pairs, 3, is derived). Calyx SIZE not stated — inferred.',
          'lampFlower [explicit] · refs: Ex 25:33; Ex 25:34 — Flowers with the cups and branches (25:33–34 — explicit). Flower SIZE not stated — inferred.',
          'lampFlame [explicit] · refs: Ex 25:37; Lev 24:2–4 — Seven lamps (25:37 — explicit count), set up "so as to give light on the space in front of it" (25:37 — direction inferred); kept burning regularly, evening to morning (Lev 24:2–4 — explicit). Flame GEOMETRY and arrangement INFERRED: 6 at branch tops + 1 at the stem top.',
          'lampUtensil [explicit] · refs: Ex 25:38; Ex 37:23 — "Its tongs and their trays shall be of pure gold" (25:38; 37:23 — explicit). Plural in the text; counts (2 + 2) and placement INFERRED.',
        ],
      },
    ],
  },
  {
    id: 'incenseAltar',
    name: 'The Altar of Incense',
    partIds: ['incenseAltar', 'incenseHorn', 'incenseMolding', 'incenseRing', 'incensePole', 'incenseSmoke'],
    dims: `${cubits(1)} long × ${cubits(1)} broad × ${cubits(2)} high (Ex 30:1 — explicit). Horns "of one piece" (30:2 — explicit); count 4 inferred by analogy with 27:2. Solid block: the text does NOT say "with boards" (compare 27:8) — plain reading. In front of the veil (30:6; 40:26 — explicit relation; distance inferred).`,
    materials: 'Shittim (acacia) wood overlaid with PURE GOLD (Ex 30:3 — explicit); horns of one piece with it, gold (30:2–3 — explicit); gold molding (30:3 — explicit); rings + poles: poles of acacia overlaid with gold (30:5 — explicit).',
    function: 'The altar of incense — Aaron burns fragrant incense on it morning and twilight (Ex 30:7–8; 40:27 — explicit); it stands BEFORE the veil, in the Holy Place (30:6; 40:26 — explicit). On Yom Kippur its coals fill the censer carried inside the veil (Lev 16:12–13 — explicit).',
    refs: [
      'Ex 30:1', 'Ex 30:2', 'Ex 30:3', 'Ex 30:4', 'Ex 30:5', 'Ex 30:7–8',
      'Ex 37:25', 'Ex 37:26', 'Ex 37:27', 'Ex 37:28', 'Ex 40:27',
    ],
    certainty: 'explicit — horn count + fitting dims inferred',
    detail: [
      {
        key: 'solidBlock',
        title: 'Solid block, not boards (the plain reading)',
        body: [
          'Unlike the burnt-offering altar, the incense-altar text does NOT say "with boards" (compare Ex 27:8; 38:7 for the bronze altar). A SOLID acacia block overlaid with pure gold (30:1, 3 — explicit) is the plain reading; the gold overlay is the visible surface. The scene models it accordingly.',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes — verbatim from holyPlaceFurnishings.js metadata',
        body: [
          'incenseAltar [explicit] · refs: Ex 30:1; Ex 37:25 — Altar of incense: acacia wood, 1 cubit long, 1 cubit broad, 2 cubits high (30:1 — explicit). NOTE: unlike the burnt-offering altar, the text does NOT say "with boards" (compare 27:8) — a SOLID block is the plain reading; the gold overlay (30:3) is the visible surface.',
          'incenseHorn [explicit] · refs: Ex 30:2; Ex 37:25 — Horns "of one piece with it" (30:2; 37:25 — explicit). Horn COUNT not stated — 4 at the corners inferred by analogy with the burnt-offering altar (27:2). Size inferred (smaller than the 0.5c burnt-altar horns — the altar is only 1c square).',
          'incenseMolding [explicit] · refs: Ex 30:3; Ex 37:26 — Gold molding (crown) around the altar (30:3; 37:26 — explicit). Dimensions not stated — inferred band under the top.',
          'incenseRing [explicit] · refs: Ex 30:4; Ex 37:27 — Two gold rings "under the crown ... on the two opposite sides" (30:4; 37:27 — explicit count + relation). Exact offsets not stated — inferred; poles run E–W (mirrors the burnt-offering altar pattern, 27:7).',
          'incensePole [explicit] · refs: Ex 30:5; Ex 37:28 — Poles of acacia wood overlaid with gold (30:5; 37:28 — explicit material), through the rings (30:5 — explicit). Pole COUNT (2) and LENGTH inferred (pair, like 27:6–7).',
          'incenseSmoke [explicit] · refs: Ex 30:7–8; Ex 40:27 — Aaron burns fragrant incense on it morning and twilight (30:7–8; 40:27 — explicit). The visible smoke column is a scene REPRESENTATION (inferred), toggleable via SceneManager.',
        ],
      },
    ],
  },
  // ========================================================= MOST HOLY PLACE
  {
    id: 'arkOfTheTestimony',
    name: 'The Ark of the Testimony',
    partIds: ['arkOfTheTestimony', 'arkMolding', 'arkRings', 'arkPoles'],
    dims: `${cubits(2.5)} long × ${cubits(1.5)} broad × ${cubits(1.5)} high (Ex 25:10–11; 37:1–2 — explicit). Four rings on the four feet (25:12 — explicit); poles of acacia overlaid with gold, ALWAYS in the rings (25:13–15 — explicit); pole count (2) and length inferred within the 1 Kgs 8:8 bounds. Against the west wall of the Most Holy, poles E–W — inferred (U-7).`,
    materials: 'Shittim (acacia) wood overlaid with PURE GOLD inside and outside (Ex 25:11; 37:2 — explicit); molding of gold round about (25:11 — explicit); rings GOLD (25:12 — explicit); poles acacia overlaid with gold (25:13 — explicit).',
    function: 'The ark of the testimony — the sacred chest of the covenant, carried on poles that remain in its rings always (Ex 25:10–15 — explicit). It stands in the Most Holy Place behind the veil.',
    refs: [
      'Ex 25:10', 'Ex 25:11', 'Ex 25:12', 'Ex 25:13', 'Ex 25:14', 'Ex 25:15',
      'Ex 37:1', 'Ex 37:2', 'Ex 37:3', 'Ex 37:4', 'Ex 37:5', '1 Kgs 8:8',
    ],
    certainty: 'explicit — pole count/length + placement inferred (U-7)',
    detail: [
      {
        key: 'arkContents',
        title: 'What was in the ark (T11 action 6 — the Ark contents note)',
        body: [
          'Default view: the two tablets of stone ONLY — "nothing was found in the ark except the two tablets of stone" (1 Kgs 8:9 — explicit; Ex 25:16 — the testimony put in). The scene shows the tablets as a default-visible group inside the ark.',
          'Optional overlay (D-6): a golden urn holding the manna + Aaron\'s staff that budded — "per Hebrews 9:4", which lists all three among the ark\'s contents (Heb 9:4 — explicit; Ex 16:32–34; Num 17:10). BOTH readings are scriptural; the scene presents the tension honestly instead of choosing one silently (D-6). The overlay items are hidden by default and toggled separately (see the Urn of Manna + Aaron\'s Rod entries; the toggle UI arrives with T12).',
          'Travel note: when Israel traveled, the ark was covered (veil of the screen, goatskin, blue cloth) with poles inserted (Num 4:5–6 — explicit) — NOT depicted: this is the stationary scene (scene choice).',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes — verbatim from mostHolyPlace.js metadata',
        body: [
          'arkOfTheTestimony [explicit] · refs: Ex 25:10; Ex 25:11; Ex 37:1; Ex 37:2 — Ark of acacia wood, 2.5 cubits long, 1.5 broad, 1.5 high, overlaid with PURE GOLD inside and outside (25:10–11; 37:1–2 — explicit). The rendering shows the gold surface; the acacia core is interior. When Israel traveled the ark was covered with the veil of the screen, goatskin and blue cloth, poles inserted (Num 4:5–6) — NOT depicted here: this is the stationary scene (scene choice).',
          'arkMolding [explicit] · refs: Ex 25:11; Ex 37:2 — "You shall make a molding of gold round about it" (25:11; 37:2 — explicit; a crown/frame of gold). Dimensions NOT stated — the band around the top edge is an inferred reconstruction.',
          'arkRings [explicit] · refs: Ex 25:12; Ex 37:3 — Four gold rings cast for the ark\'s FOUR FEET, two on one side and two on the other (25:12; 37:3 — explicit count + relation). Exact offsets not stated — inferred: near the ends at feet-level on the pole lines.',
          'arkPoles [explicit] · refs: Ex 25:13; Ex 25:14; Ex 25:15; Ex 37:4; Ex 37:5; 1 Kgs 8:8 — Poles of acacia wood overlaid with gold, put into the rings to carry the ark (25:13–14; 37:4–5 — explicit material). "The poles shall be in the rings of the ark; they shall not be taken from it" (25:15 — explicit: ALWAYS in the rings; the scene never shows bare rings). COUNT (2: one per long side, through both collinear rings on it — mirrors 27:6–7) and LENGTH are INFERRED within the 1 Kgs 8:8 bounds (ends noticeable beyond the ark toward the veil, yet inside the tent; west ends clear the wall — see layout.js ARK_POLES).',
        ],
      },
    ],
  },
  {
    id: 'mercySeat',
    name: 'The Mercy Seat and the Cherubim',
    partIds: ['mercySeat', 'cherubim'],
    dims: `Mercy seat ${cubits(2.5)} × ${cubits(1.5)} (Ex 25:17 — explicit), same footprint as the ark; thickness not stated — inferred. TWO cherubim of hammered gold at the two ends (25:18 — explicit); figure geometry stylized — inferred.`,
    materials: 'PURE GOLD (Ex 25:17 — explicit); cherubim of gold, HAMMERED WORK, "of one piece with the mercy seat" (25:18; 37:8 — explicit).',
    function: 'The mercy seat (kapporet) — the pure-gold lid of the ark, between the two cherubim. God meets with Moses "from above the mercy seat, from between the two cherubim" (Ex 25:22 — explicit). The Yom Kippur blood is sprinkled before/on it (Lev 16:14–15 — explicit).',
    refs: [
      'Ex 25:17', 'Ex 25:18', 'Ex 25:19', 'Ex 25:20', 'Ex 37:6', 'Ex 37:7',
      'Ex 37:8', 'Ex 37:9', '1 Kgs 8:7',
    ],
    certainty: 'explicit — cherub figure geometry stylized (inferred)',
    detail: [
      {
        key: 'cherubimOrientation',
        title: 'Cherubim orientation (D-7)',
        body: [
          'Two cherubim at the mercy seat\'s two ends, wings spread upward and overshadowing the mercy seat, faces toward one another and toward the mercy seat (Ex 25:18–20; 37:7–9 — explicit; cf. 1 Kgs 8:7). With the long axis E–W, the west cherub faces east and the east cherub faces west. The separate meshes are a scene REPRESENTATION of "of one piece with the mercy seat" (37:8); figure geometry/wing count/splay are stylized (inferred).',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes — verbatim from mostHolyPlace.js metadata',
        body: [
          'mercySeat [explicit] · refs: Ex 25:17; Ex 37:6 — Mercy seat of PURE GOLD, 2.5 cubits long and 1.5 broad (25:17; 37:6 — explicit), lidding the ark (same footprint as the ark — 25:10 vs 25:17). Thickness NOT stated — inferred.',
          'cherubim [explicit] · refs: Ex 25:18; Ex 25:19; Ex 25:20; Ex 37:7; Ex 37:8; Ex 37:9; 1 Kgs 8:7 — TWO cherubim of gold, HAMMERED WORK, at the two ends of the mercy seat, one at each end (25:18; 37:7–8 — explicit). "Of one piece with the mercy seat he made the cherubim" (37:8 — explicit): the separate meshes below are a scene REPRESENTATION of that scriptural unity (as with the lampstand, 25:36). Wings spread out ABOVE, overshadowing the mercy seat (25:20; 37:9; cf. 1 Kgs 8:7 — explicit); faces ONE TOWARD ANOTHER, toward the mercy seat (25:20; 37:9 — explicit; D-7). With the long axis E–W, the west cherub faces east and the east cherub faces west. Figure geometry, size, wing count (2 each) and splay are INFERRED scene choices (stylized).',
        ],
      },
    ],
  },
  // ------------------------------------------------------------ ARK CONTENTS
  {
    id: 'tabletsOfTheCovenant',
    name: 'The Tablets of the Covenant',
    partIds: ['tabletsOfTheCovenant'],
    dims: `Size/shape NOT stated — two upright slabs inferred. Stone (Ex 31:18 — explicit).`,
    materials: 'Stone, written by the finger of God (Ex 31:18 — explicit). The builder uses a builder-local stone material (the catalog has no stone key).',
    function: 'The two tablets of the testimony — "the testimony that I shall give you" put INTO the ark (Ex 25:16 — explicit). At the dedication nothing else was in the ark (1 Kgs 8:9 — explicit). Default-visible content of the ark (D-6).',
    refs: ['Ex 25:16', 'Ex 31:18', '1 Kgs 8:9'],
    certainty: 'explicit — size/shape inferred',
    detail: [
      {
        key: 'parts',
        title: 'Per-part note — verbatim from mostHolyPlace.js metadata',
        body: [
          'tabletsOfTheCovenant [explicit] · refs: Ex 25:16; Ex 31:18; 1 Kgs 8:9 — "You shall put into the ark the testimony that I shall give you" (25:16 — explicit: the two tablets of stone, 31:18). At the dedication "nothing was found in the ark except the two tablets of stone" (1 Kgs 8:9 — explicit). Tablet size/shape NOT stated — inferred (two upright slabs). Stone material is builder-local (the catalog has no stone key). Contents sit INSIDE the sealed ark — hidden by the opaque gold shell by default; the D-6 see-through view (ark body + mercy seat semi-transparent while the contents overlay is enabled) reveals them in the scene.',
        ],
      },
    ],
  },
  {
    id: 'mannaUrn',
    name: 'The Urn of Manna',
    partIds: ['mannaUrn'],
    dims: `Shape/size NOT stated — inferred.`,
    materials: 'Gold — a "golden urn" (Heb 9:4 — explicit).',
    function: 'The golden urn holding the manna — listed among what was IN the ark (Heb 9:4 — explicit). Exodus parallel: an omer of manna kept "before the testimony" (Ex 16:32–34 — explicit). OPTIONAL OVERLAY (D-6), labeled "per Hebrews 9:4", hidden by default.',
    refs: ['Heb 9:4', 'Ex 16:32', 'Ex 16:33', 'Ex 16:34'],
    certainty: 'explicit (Heb 9:4 listing) — optional overlay (D-6), hidden by default',
    detail: [
      {
        key: 'parts',
        title: 'Per-part note — verbatim from mostHolyPlace.js metadata',
        body: [
          'mannaUrn [explicit] · refs: Heb 9:4; Ex 16:32; Ex 16:33; Ex 16:34 — A "golden urn holding the manna" is listed among what was IN the ark (Heb 9:4 — explicit, first-century description). Exodus: an omer of manna in a jar "before the testimony... to be kept" (16:33–34 — explicit). D-6: presented as an OPTIONAL OVERLAY labeled "per Hebrews 9:4", hidden by default; enabling it turns the ark see-through so the contents are visible; shape/size inferred.',
        ],
      },
    ],
  },
  {
    id: 'aaronsRod',
    name: 'Aaron\'s Rod',
    partIds: ['aaronsRod'],
    dims: `Size NOT stated — inferred.`,
    materials: 'Aaron\'s staff (the rod that budded — Num 17:8 — explicit); material not further specified in the texts cited.',
    function: 'Aaron\'s rod that budded — "put back the staff of Aaron before the testimony, to be kept as a sign" (Num 17:10 — explicit); listed among the ark\'s contents (Heb 9:4 — explicit). OPTIONAL OVERLAY (D-6), labeled "per Hebrews 9:4", hidden by default; the budding is historical narrative, not depicted.',
    refs: ['Num 17:10', 'Num 17:8', 'Heb 9:4'],
    certainty: 'explicit (kept as a sign — Num 17:10) — optional overlay (D-6), hidden by default',
    detail: [
      {
        key: 'parts',
        title: 'Per-part note — verbatim from mostHolyPlace.js metadata',
        body: [
          'aaronsRod [explicit] · refs: Num 17:10; Num 17:8; Heb 9:4 — "Put back the staff of Aaron before the testimony, to be kept as a sign" (Num 17:10 — explicit; the staff that budded, 17:8). Listed among the ark\'s contents in Heb 9:4 — explicit. D-6: presented as an OPTIONAL OVERLAY labeled "per Hebrews 9:4", hidden by default; enabling it turns the ark see-through so the contents are visible; the budding is historical narrative, not depicted. Size inferred.',
        ],
      },
    ],
  },
  // ------------------------------------------------------------- TEXT-ONLY
  {
    id: 'priestlyGarments',
    name: 'The Priestly Garments (Aaron and his sons)',
    // NOT GEOMETRIC: no structure module builds figures or garments (verified
    // for T11). Text-only entry — reachable from the object list, never
    // highlighted. The ONLY entry whose refs are not a META union (there is
    // no META); all three passages are in docs/source-verses/.
    partIds: [],
    dims: 'NOT SCENE GEOMETRY — the garments are described in Ex 28–29 (explicit) but the scene models structure + furniture, not human figures (honest omission; the T00–T10 scope).',
    materials: 'Gold, blue and purple and scarlet yarns, and fine twined linen (Ex 28:5 — explicit). The six garments for Aaron: a breastpiece, an ephod, a robe, a coat of checker work, a turban, and a sash (Ex 28:4 — explicit); the holy crown "HOLINESS TO THE LORD" on the turban (Ex 28:36 — explicit).',
    function: 'Holy garments for ministry and for consecration (Ex 28:2–4; 29:5–6 — explicit); the high priest wears the holy LINEN garments alone on Yom Kippur, beyond the veil (Lev 16:4 — explicit). Their absence from the scene is a scope choice, not a scriptural point.',
    refs: ['Ex 28:2–4', 'Ex 29:5–6', 'Lev 16:4'],
    certainty: 'explicit — text-only entry (the garments are NOT modeled)',
    detail: [
      {
        key: 'notDepicted',
        title: 'Why the garments are not in the scene (honest omission)',
        body: [
          'The scene models the tabernacle STRUCTURE + FURNITURE, not people — there are no human figures anywhere in T00–T10. The garments are worn by priests; this entry is therefore TEXT-ONLY (partIds: []): the object list offers it for reading, and it can never be highlighted in the 3D view. The garment descriptions ARE explicit in Scripture (Ex 28:2–4; 29:5–6; Lev 16:4 — all in docs/source-verses/).',
        ],
      },
    ],
  },
];

// ----------------------------------------------------------------------------
// Lookup tables (T11 panel wiring).
//
// OBJECT_BY_PART_ID: part id → aggregate entry. FIRST-WINS in OBJECTS order:
// `gateScreen` is claimed deliberately by two entries — the dedicated gate
// entry (listed FIRST, so clicking the gate screen opens it) and the
// courtyard aggregate (listed SECOND, so selecting "The Courtyard" highlights
// the whole enclosure including the gate). `courtPostShaft` is a single id
// carrying two META labels in court.js (explicit literal vs inferred
// west/east/gate reading); both labels are quoted verbatim in the courtyard
// entry's detail.
// ----------------------------------------------------------------------------
export const OBJECT_BY_PART_ID = (() => {
  const map = new Map();
  for (const entry of OBJECTS) {
    for (const id of entry.partIds) {
      if (!map.has(id)) map.set(id, entry);
    }
  }
  return map;
})();

/** Aggregate entry by its own id, or null. */
export const getObjectById = (id) => OBJECTS.find((o) => o.id === id) ?? null;

/** Aggregate entry owning a mesh part id (userData.biblical.id), or null. */
export const getObjectByPartId = (partId) => OBJECT_BY_PART_ID.get(partId) ?? null;

export default OBJECTS;