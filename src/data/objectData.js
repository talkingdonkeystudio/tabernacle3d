// ============================================================================
// objectData.js — structured catalog: the single source of truth for the
// information panels. One entry per CATALOGUED OBJECT (aggregate). Individual
// part-level refs/certainty/notes live verbatim in the META tables of the
// structure modules; each structure tags its meshes with
// userData.biblical = { label, id, refs, certainty, note, ... },
// and the panel looks up by userData.biblical.id.
//
// Honesty conventions:
//   - refs are copied VERBATIM from the structure META tables;
//   - `certainty` on each entry is a TEXT badge (never colour alone) that
//     summarises the part-level labels; every part keeps its own verbatim
//     label in its `note` inside `detail`;
//   - every reconstructed detail carries its INFERRED flag in the text.
//
// Aggregate → part mapping: 94 unique part ids APPLIED across the structure
// modules (73 from T02–T13 + 20 camp ids from T15: <tribe>Camp ×12,
// standardJudah/Reuben/Ephraim/Dan ×4, gershonCamp/kohathCamp/merariCamp/
// priestCamp ×4 + 1 desert-scatter id from T20: desertScatter, shared by
// every scatter tile; every defined id is applied; the middle-bar mesh carries its
// own `tentMiddleBar` entry rather than the generic `tentBar`, so part-level
// clicks on the middle bar show the precise Ex 26:28 / 36:33 label).
// `courtPostShaft` is the ONE id
// shared by two different META entries (the literal south/north reading and
// the inferred west/east/gate reading): the part-level panel lookup takes
// the FIRST mesh match's label; the single courtyard aggregate below carries
// the shared id deliberately, and its detail section quotes BOTH labels.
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
// the central layout constants and the structure builders.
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
    dims: `${cubits(20)} long × ${cubits(5)} high (Ex 27:16; 38:18, explicit: 20 cubits long, 5 cubits high in its breadth, 38:18). Four pillars with four bases (Ex 27:16; 38:19, explicit). Gate plane at the east court edge (x = ${m(22.86)}). Pillar spacing INFERRED: centered per 5-cubit segment.`,
    materials: 'Needlework of blue, purple, and scarlet yarns and fine twined linen (Ex 27:16; 38:18, explicit); the striped pattern is a reconstruction (inferred). Pillars on bronze bases, hooks of silver, capital overlaying and fillets of silver (Ex 38:19, explicit), NOT gold: gold hooks belong to the veil pillars and the tent-door screen (26:32; 36:36; 26:37; 36:38).',
    function: 'The one entrance to the court, the screen hanging across the 20-cubit east opening (Ex 27:16; 38:18, explicit). The 15-cubit hangings flank it on each side (27:14–15; 38:14–15). It marks the boundary between the outside world and the consecrated court.',
    refs: ['Ex 27:16', 'Ex 38:18–19'],
    certainty: 'explicit; pattern + pillar spacing inferred',
    detail: [
      {
        key: 'twoDistinctScreens',
        title: 'Not the same as the tent-door screen',
        body: [
          'This is a DIFFERENT object from the tent entrance screen: 4 pillars on bronze bases with silver hooks (38:19) vs. 5 pillars of gold-overlaid acacia with gold hooks and bronze bases (26:37; 36:38). Some scholars equate the two, disputed; this model does NOT merge them.',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes',
        body: [
          'Gate screen [explicit] · refs: Ex 27:16; Ex 38:18–19. Gate screen: 20 cubits long × 5 high of needlework, blue/purple/scarlet two-fold with fine twined linen, explicit. The striped pattern is a reconstruction (inferred). Supported by 4 posts on bronze bases (38:19); hooks/capitals/fillets of silver (38:19), NOT gold (gold hooks belong to the veil pillars and the tent-door screen pillars: 26:32; 36:36; 26:37; 36:38).',
        ],
      },
    ],
  },
  {
    id: 'courtyard',
    name: 'The Courtyard',
    partIds: ['courtPostBase', 'courtPostShaft', 'courtPostCapital', 'courtPostFillet', 'courtPostHook', 'courtPeg', 'courtHanging', 'gateScreen'],
    dims: `Court ${cubits(100)} E–W × ${cubits(50)} N–S (from the hanging lengths, Ex 27:9–15, explicit), centered on the origin. Hangings ${cubits(5)} high (27:9, explicit). Post counts explicit (20 S + 20 N + 10 W + 3 + 3 E + 4 gate, 27:10–16; 38:10–19); the 56 subtotal and the 60 total are DERIVED, never stated. Post height and ALL fitting dimensions INFERRED: posts set to the 5-cubit hanging height.`,
    materials: 'Posts: shafts bronze on the literal reading (27:10–11, explicit; the west/east/gate shaft material is NOT stated, inferred by consistency); bases bronze (27:17; 38:17, explicit); capitals, fillets, hooks SILVER (27:17; 38:17; gate posts 38:19, explicit). Hangings: fine twined linen (27:9; 38:16, explicit). Pegs bronze (27:19; 38:20, explicit).',
    function: 'The enclosure of the tabernacle precinct, the consecrated space around the tent of meeting, the bronze altar, and the laver (Ex 27:9–19; 38:9–20, explicit hangings and fittings). It marks the boundary of the holy precinct; the gate screen is its one entrance.',
    refs: [
      'Ex 27:9–11', 'Ex 27:10–11', 'Ex 27:11', 'Ex 27:12', 'Ex 27:12–13',
      'Ex 27:14–15', 'Ex 27:16', 'Ex 27:17', 'Ex 27:19',
      'Ex 38:9–11', 'Ex 38:10–11', 'Ex 38:11', 'Ex 38:12', 'Ex 38:12–13',
      'Ex 38:14–15', 'Ex 38:17', 'Ex 38:18', 'Ex 38:18–19', 'Ex 38:19',
      'Ex 38:20', 'Ex 38:31', 'Num 3:37', 'Num 4:32',
    ],
    certainty: 'explicit (hangings, post fittings, pegs), inferred: peg count/positions, west/east/gate shaft reading, post height',
    detail: [
      {
        key: 'theEnclosure',
        title: 'Counts explicit, positions inferred, totals derived',
        body: [
          'Per-side post counts are explicit (27:10–16; 38:10–19): south 20, north 20, west 10, east 3 each side of the gate, gate 4. The hanging subtotal 56 (20+20+10+3+3) and the 60 total are DERIVED arithmetic; never stated in the text. Positions are NOT stated either: every side span divides evenly into 5-cubit segments (100/20, 50/10, 15/3, 20/4), so the scene places one post per segment center (inferred).',
          'Post height and every fitting dimension are INFERRED, sized against the one explicit vertical dimension, the 5-cubit hanging height (27:9). The hangings are set just inside the post line; inside/outside is not stated (inferred).',
        ],
      },
      {
        key: 'shaftMaterial',
        title: 'One shaft label, two readings (explicit vs inferred)',
        body: [
          'The courtyard shaft carries TWO labels: (1) the literal reading of the south/north shafts: "its twenty pillars and their twenty bases were of bronze" (Ex 27:10–11; 38:10–11, explicit, a reading with a known exegetical difficulty); (2) the WEST/EAST/GATE shafts, whose material the text does NOT state: bronze inferred by consistency with the south/north reading (inferred).',
          'Both labels are attached to the meshes and quoted verbatim in the parts list below; the part-level view surfaces whichever part was clicked.',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes',
        body: [
          'Post base [explicit] · refs: Ex 27:17; Ex 38:17; Ex 38:19. Bronze base, explicit for all court posts (27:17; 38:17) and the gate posts (38:19). Dimensions inferred.',
          'Post shaft (literal reading) [explicit] · refs: Ex 27:10–11; Ex 38:10–11. South/north shaft: "its twenty pillars and their twenty bases were of bronze", the literal reading of 27:10; 38:10, a reading with a known exegetical difficulty. Dimensions inferred.',
          'Post shaft (inferred reading) [inferred] · refs: Ex 27:12; Ex 27:14–15; Ex 27:16; Ex 38:12; Ex 38:14–15; Ex 38:18. West/east/gate shaft material is NOT stated in the text; bronze is inferred by consistency with the south/north reading. Dimensions inferred.',
          'Post capital [explicit] · refs: Ex 38:17; Ex 38:19. Capital overlaid of silver, explicit (38:17; gate posts: 38:19). Dimensions inferred.',
          'Post fillet [explicit] · refs: Ex 27:17; Ex 38:17. Fillet (band) of silver, explicit for all court posts (27:17; 38:17). Dimensions inferred.',
          'Post hook [explicit] · refs: Ex 27:17; Ex 38:17; Ex 38:19. Hook of SILVER, explicit (27:17; 38:17; gate posts: 38:19). NOT gold: only the veil pillars and the tent-door screen pillars carry GOLD hooks (26:32; 36:36; 26:37; 36:38). Dimensions inferred.',
          'Fastening peg [inferred] · refs: Ex 27:19; Ex 38:20; Ex 38:31; Num 3:37; Num 4:32. Pegs of bronze are EXPLICIT (27:19; 38:20; inventoried 38:31; paired with cords in Num 3:37; 4:32). The peg COUNT, POSITIONS, and DIMENSIONS are not stated anywhere: the reconstruction (one stake per post, court-interior side) is inferred.',
          'Courtyard hanging [explicit] · refs (per side): south Ex 27:9–11; Ex 38:9–11 · north Ex 27:11; Ex 38:11 · west Ex 27:12–13; Ex 38:12–13 · east sections Ex 27:14–15; Ex 38:14–15. Fine twined linen and the 5-cubit height are explicit (38:16 for all court hangings). Rendered as ONE continuous curtain: the text gives length and height, never a panel count. Set just inside the post line; inside/outside not stated (inferred).',
          'Gate screen: catalogued as its own entry above (The Court Gate Screen), where the verbatim note lives; the courtyard partIds list it so selecting "The Courtyard" highlights the whole enclosure including the gate.',
        ],
      },
    ],
  },
  // ====================================================== COURT FURNISHINGS
  {
    id: 'brazenAltar',
    name: 'The Bronze Altar of Burnt Offering',
    partIds: ['burntAltarBoard', 'altarLedge', 'altarHorn', 'altarGrating', 'altarRing', 'altarPole', 'altarUtensil', 'altarFire'],
    dims: `${cubits(5)} × ${cubits(5)} square × ${cubits(3)} high (Ex 27:1–2; 38:1–2, explicit). Horns 1 cubit per rabbinic TRADITION (text silent; U-10), square feet rounding into round tapered horns that lean outward. Board thickness 0.35 c, ledge below the rim (top face 2.25 c - tradition), net bars, hearth + grate INFERRED (text silent; U-24). Placement: centered on the court axis, ~5 cubits east of the door plane, inferred.`,
    materials: 'Shittim (acacia) wood overlaid with bronze (Ex 27:1; 38:1, explicit); grating of bronze (27:4; 38:4, explicit); rings bronze (27:4, explicit); poles acacia overlaid with bronze (27:6, explicit - the acacia core shows at the ends); utensils ALL bronze (27:3; 38:3, explicit). The fire (raymarched flames, embers, smoke, light) and the grate + hearth are an animated scene representation (inferred).',
    function: 'The altar of burnt offering: place of sacrifice on the court axis. Fire kindled on it and kept burning continuously (Lev 6:12–13, explicit); carried on poles through the rings when Israel traveled (Num 4:8, explicit).',
    refs: [
      'Ex 27:1', 'Ex 27:2', 'Ex 27:3', 'Ex 27:4', 'Ex 27:5', 'Ex 27:6',
      'Ex 27:7', 'Ex 27:8', 'Ex 38:1', 'Ex 38:2', 'Ex 38:3', 'Ex 38:4',
      'Ex 38:7', 'Lev 6:12–13', 'Num 4:8', 'Num 4:14',
    ],
    certainty: 'explicit; horn height tradition, board thickness, ledge, hearth/grate inferred',
    detail: [
      {
        key: 'theFire',
        title: 'The perpetual fire',
        body: [
          'Fire kindled on the altar and kept burning continuously is explicit (Lev 6:12–13 ESV). The flame is an animated scene representation (inferred): a raymarched flame volume rising through a cast bronze grate over an ember bed, with sparks, embers, ash, smoke and flickering light, toggleable for inspection. The grate and hearth are NOT in the text - inferred structure (U-24).',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes',
        body: [
          'Altar body [explicit] · refs: Ex 27:1; Ex 27:8; Ex 38:1; Ex 38:7. Altar of burnt offering: acacia wood overlaid with bronze, 5 cubits square and 3 cubits high (27:1–2; 38:1–2, 7, explicit). "Hollow with boards" is explicit (27:8; 38:7); board THICKNESS and the joinery/open top are not described, inferred.',
          'Altar ledge [explicit] · refs: Ex 27:5. The ledge is named explicitly as the landmark the bronze net is set under (27:5), but its dimensions and shape are NOT stated: the frame below the rim (top face 2.25 cubits up, per tradition) is a traditional reconstruction.',
          'Altar horn [explicit] · refs: Ex 27:2; Ex 38:2. Four horns on the four corners, "of one piece with it" (27:2; 38:2, explicit). Height and shape are NOT stated: 1-cubit horns per rabbinic TRADITION, square feet flush with the corners rounding into round tapered horns that lean outward (dims inferred; U-10).',
          'Bronze grating [explicit] · refs: Ex 27:4; Ex 27:5; Ex 38:4. Bronze grating: "a network of bronze", set under the ledge so the net extends halfway down the altar (27:4–5; 38:4, explicit - the halfway position and the ledge landmark are explicit). Rendered as a diagonal lattice; bar size and pitch are inferred.',
          'Altar ring [explicit] · refs: Ex 27:4; Ex 27:7. Four bronze rings at the net\'s four corners (27:4, explicit). Exact offsets are not stated: rings modeled at the net\'s mid-height on the pole lines so the poles pass through them (27:7); offsets inferred.',
          'Altar pole [explicit] · refs: Ex 27:6; Ex 27:7; Num 4:8. Poles of acacia wood overlaid with bronze (27:6, explicit), put through the rings so the poles are on the two sides when carried (27:7, explicit; Num 4:8 confirms carrying). The acacia core shows at the ends. Pole radius, overhang and the count of 2 (one pair per side) are inferred.',
          'Altar utensils [explicit] · refs: Ex 27:3; Ex 38:3; Num 4:14. Pots for ashes, shovels, basins, forks, and fire pans: "all its utensils of bronze" (27:3; 38:3, explicit; Num 4:14 lists the same set). NO counts or positions are given: the scene counts (2 of each) and placement are inferred.',
          'Perpetual fire [explicit] · refs: Lev 6:12–13; Ex 27:3. Fire kindled on the altar and kept burning continuously is explicit (Lev 6:12–13 ESV). The flame is an animated scene representation (inferred): a raymarched flame volume rising through a cast grate over an ember bed, with sparks, embers, ash, smoke and flickering light. The grate and hearth are NOT in the text - inferred structure (toggleable for inspection).',
        ],
      },
    ],
  },
  {
    id: 'laver',
    name: 'The Bronze Laver',
    partIds: ['laverBowl', 'laverStand', 'laverWater'],
    dims: `NO dimensions in the text: size DISPUTED/unknown. Scene placeholder: bowl ~${cubits(0.75)} radius × ${cubits(1.5)} high (inferred placeholder; proportions from later tradition). Placement between the tent and the altar (Ex 40:30, explicit relation; exact spot inferred).`,
    materials: 'Bronze: the basin AND its foot (Ex 38:8, explicit), made from the women\'s bronze mirrors that assembled at the door of the tent of meeting (38:8, explicit). The visible water surface is a scene representation (inferred).',
    function: 'One bronze basin for washing hands and feet: priests ONLY, before entering the tent of meeting or approaching the altar, "so they may not die" (Ex 30:17–21, explicit). The washing is a preparation for holy service; the consequence is explicit (30:21).',
    refs: ['Ex 30:17–21', 'Ex 30:18', 'Ex 30:18–21', 'Ex 38:8'],
    certainty: 'explicit (function + material); dimensions DISPUTED/unstated; water surface inferred',
    detail: [
      {
        key: 'theWashing',
        title: 'The washing service',
        body: [
          'Hands AND feet, ALWAYS, before every service: the priests wash "when they go into the tent of meeting, or when they come near the altar to minister... so that they may not die" (Ex 30:19–21, explicit; repeated at the tabernacle\'s setting up, Ex 40:30–32, explicit). The laver gates the priest\'s approach: without the washing the consequence is death (30:21, explicit).',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes',
        body: [
          'Laver basin [explicit] · refs: Ex 30:17–21; Ex 38:8. ONE bronze basin for washing hands and feet, priests only (30:17–21; 38:8, explicit, singular). "Sea + ten basins" belongs to Solomon\'s temple (1 Kgs 7:23–39; 2 Chr 4:6), not tabernacle text. NO dimensions given: size DISPUTED (the text is silent); proportions from later tradition are inferred.',
          'Laver stand [explicit] · refs: Ex 30:18; Ex 38:8. The basin\'s foot/stand is bronze: "the basin of bronze and its foot of bronze" (38:8, explicit), made from the women\'s bronze mirrors (38:8, explicit). Stand shape/dimensions inferred.',
          'Water in the laver [inferred] · refs: Ex 30:18–21. Water is implied by the basin\'s explicit washing function (30:18–21); the visible water surface is a scene representation (inferred).',
        ],
      },
    ],
  },
  // ============================================================ THE TABERNACLE
  {
    id: 'doorScreen',
    name: 'The Tent Entrance Screen',
    partIds: ['doorScreen', 'doorScreenPillar', 'doorScreenCapital', 'doorScreenFillet', 'doorScreenHook', 'doorScreenBase'],
    dims: `Dimensions NOT stated; scene: ${cubits(10)} wide × ${cubits(10)} high (inferred). Five pillars (Ex 26:37; 36:38, explicit); fitting dims INFERRED. Hangs 0.25 c west of the door plane (inferred).`,
    materials: 'Needlework of blue, purple, scarlet yarns and fine twined linen, embroidered (Ex 26:36; 36:37, explicit). Pillars of acacia overlaid with gold (26:37, explicit); hooks of GOLD (26:37; 36:38, explicit); capitals overlaid + fillets of gold (36:38, explicit); FIVE BASES OF BRONZE (26:37; 36:38, explicit).',
    function: 'The screen for the entrance of the tent, the innermost barrier at the east door (Ex 26:36; 36:37, explicit). It closes the doorway between the court and the Holy Place.',
    refs: ['Ex 26:36', 'Ex 26:37', 'Ex 36:37', 'Ex 36:38'],
    certainty: 'explicit; dimensions inferred',
    detail: [
      {
        key: 'twoDistinctScreens',
        title: 'Not the same as the court gate screen',
        body: [
          '5 pillars of gold-overlaid acacia, gold hooks, and 5 BRONZE bases (26:37; 36:38) vs. the court gate\'s 4 pillars, bronze bases, and SILVER hooks (38:19). Some scholars equate the two, disputed; this model does NOT merge them.',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes',
        body: [
          'Entrance screen [explicit] · refs: Ex 26:36; Ex 36:37. Screen for the entrance of the tent, of blue, purple, scarlet yarns and fine twined linen, embroidered with needlework (26:36; 36:37, explicit). A different object from the court gate screen (never merged). Dimensions are not stated; scene choice (inferred).',
          'Screen pillar [explicit] · refs: Ex 26:37; Ex 36:38. Pillar of acacia overlaid with gold (26:37, explicit). Dimensions inferred.',
          'Screen capital [explicit] · refs: Ex 36:38. Capital overlaid with gold (36:38 "He overlaid their capitals", explicit). Explicit ONLY for the screen pillars; the veil pillars get none (text silent). Dimensions inferred.',
          'Screen fillet [explicit] · refs: Ex 36:38. Fillet of gold (36:38 "their fillets were of gold", explicit). Explicit ONLY for the screen pillars. Dimensions inferred.',
          'Screen hook [explicit] · refs: Ex 26:37; Ex 36:38. Hook of GOLD (26:37 "Their hooks shall be of gold"; 36:38 "its five pillars with their hooks", explicit). Dimensions inferred.',
          'Screen base [explicit] · refs: Ex 26:37; Ex 36:38. Base of BRONZE (26:37 "five bases of bronze"; 36:38, explicit). Bronze, not silver, a key difference from the veil bases. Dimensions inferred.',
        ],
      },
    ],
  },
  {
    id: 'tabernacleBoards',
    name: 'The Tabernacle Boards (Frame)',
    partIds: ['tentBoard', 'tentBoardCorner', 'tentSocket', 'tentBar', 'tentMiddleBar', 'tentRing'],
    // The middle-bar mesh carries its OWN `tentMiddleBar` label (not the
    // generic `tentBar`), so part-level clicks on the middle bar show the
    // precise Ex 26:28 / 36:33 note below.
    dims: `Boards ${cubits(10)} high × ${cubits(1.5)} wide (Ex 26:16; 36:21, explicit); thickness ${cubits(1)} INFERRED. Counts explicit: 20 south + 20 north + 6 west + 2 corner frames (Ex 26:15–24; 36:20–30). Sockets: 2 per board explicit (tenons explicit, 36:22); 96 wall + 4 veil bases = 100 (38:27, reconciliation inferred). Bars: 5 per side explicit + 1 middle bar "end to end halfway up" (26:26–28; 36:31–33); routing disputed.`,
    materials: 'Shittim (acacia) boards overlaid with gold (Ex 26:15–16; 36:20–21, explicit); silver sockets (26:19; 36:24, explicit); gold-overlaid bars and rings (26:26–29; 36:31–34, explicit).',
    function: 'The walls/frame of the tabernacle structure, upright shittim-wood boards on silver sockets, bound by gold-overlaid bars through gold rings. The frame supports the coverings and defines the 30 × 10 × 10-cubit structure.',
    refs: [
      'Ex 26:15–16', 'Ex 26:19', 'Ex 26:21', 'Ex 26:22–24', 'Ex 26:24',
      'Ex 26:25', 'Ex 26:26–27', 'Ex 26:28', 'Ex 26:29', 'Ex 36:20–21',
      'Ex 36:24', 'Ex 36:26', 'Ex 36:28–29', 'Ex 36:29', 'Ex 36:30',
      'Ex 36:31–32', 'Ex 36:33', 'Ex 36:34', 'Ex 38:27',
      // 'Ex 26:28' + 'Ex 36:33': the middle-bar verses — the middle-bar mesh
      // carries its own `tentMiddleBar` label under this entry.
    ],
    certainty: 'explicit; thickness inferred; bar routing disputed; socket dims inferred',
    detail: [
      {
        key: 'cornerFrames',
        title: 'The corner frames',
        body: [
          'Two corner boards at the rear westward, "separate beneath, but joined at the top, at the first ring" (26:24; 36:29), each with two sockets (26:25; 36:30). Modeled as one angled board per corner; the angle/placement and the joining-ring interpretation are a labeled scene choice (inferred).',
        ],
      },
      {
        key: 'barsAndRings',
        title: 'Bars, rings, and the middle bar',
        body: [
          'Bars run OUTSIDE the boards at five odd-twelfth heights (routing scheme inferred/disputed: the text does not say how the bars pass the corners). Rings of gold "for holders for the bars" (26:29; 36:34, explicit); counts/positions inferred.',
          'The middle bar runs "from end to end halfway up the frames" (26:28; 36:33): half of 10 cubits = 2.286 m, explicit position. Its part label is the precise middle-bar note below.',
        ],
      },
      {
        key: 'socketCount',
        title: 'The 100-socket reconciliation',
        body: [
          '2 sockets per board is EXPLICIT for every wall frame (26:19; 26:21; 26:25; 36:24; 36:26; 36:30): 40 south + 40 north + 16 west + 4 veil bases (26:32) = 100 total (38:27). The 96-wall + 4-veil reconciliation is inferred arithmetic: the text states 100 bases for the sanctuary and the veil.',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes',
        body: [
          'Wall board [explicit] · refs: Ex 26:15–16; Ex 26:29; Ex 36:20–21; Ex 36:34. Shittim (acacia) boards overlaid with gold, explicit (26:15–16; 26:29; 36:20–21, 34). Height 10 cubits and width 1.5 cubits explicit (26:16; 36:21). Thickness NOT stated: 1 cubit inferred.',
          'Corner frame [explicit] · refs: Ex 26:22–24; Ex 36:28–29; Ex 26:25; Ex 36:30. Two corner frames at the rear westward, "separate beneath, but joined at the top, at the first ring" (26:24; 36:29), each with two sockets (26:25; 36:30). Modeled as one angled board per corner; the angle/placement and the joining-ring interpretation are a labeled scene choice (inferred).',
          'Silver socket [explicit] · refs: Ex 26:19; Ex 26:21; Ex 26:25; Ex 36:24; Ex 36:26; Ex 36:30; Ex 38:27. Silver sockets, two per board: EXPLICIT for south (26:19; 36:24), north (26:21; 36:26) and the west/corner frames (26:25; 36:30); tenons explicit (36:22). Dimensions and tenon positions NOT stated, inferred. 100-socket total (38:27) = 96 wall + 4 veil pillars (26:32); reconciliation inferred.',
          'Bar [explicit] · refs: Ex 26:26–27; Ex 26:29; Ex 36:31–32; Ex 36:34. Acacia-wood bars overlaid with gold, explicit (26:26–27, 29; 36:31–32, 34); 5 per side explicit. Heights and routing NOT stated: outside-the-boards routing at odd-twelfth heights is an inferred/disputed scene choice.',
          'Bar ring [explicit] · refs: Ex 26:29; Ex 36:34; Ex 26:24; Ex 36:29. Rings of gold "for holders for the bars", explicit (26:29; 36:34). Counts and positions NOT stated, inferred. Corner joining ring at the topmost bar level interprets "joined at the top, at the first ring" (26:24; 36:29).',
          'Middle bar [explicit] · refs: Ex 26:28; Ex 36:33; Ex 26:29; Ex 36:34. The middle bar runs "from end to end halfway up the frames" (26:28; 36:33): half of 10 cubits = 2.286 m, explicit. Gold overlay explicit (26:29; 36:34). Routing just outside the south boards is a disputed reconstruction: the text does not say how it passes the corners.',
        ],
      },
    ],
  },
  // ---------------------------------------------------------------- coverings
  {
    id: 'innerLinenCovering',
    name: 'The Inner Linen Covering',
    partIds: ['linenCurtain', 'linenClasp'],
    dims: `Ten curtains, each ${cubits(28)} × ${cubits(4)} (Ex 26:2, explicit); coupled two fives (26:3, explicit); fifty gold clasps (26:6, explicit). Drape model INFERRED: flat roof at wall-top height, 28-cubit E–W run centered in the 30-cubit length; the ten 4-cubit breadths run N–S across the 10-cubit span.`,
    materials: 'Fine twined linen with blue, purple, and scarlet yarn, Cherubim of the skillful worker (Ex 26:1, explicit). Clasps GOLD (26:6, explicit); the loop material is blue (26:4, explicit).',
    function: 'The innermost covering, the "tabernacle of the congregation" itself (Ex 26:1, explicit). Layer 1 of the covering stack (the order of the outer layers is disputed; see the Outer Coverings entry).',
    refs: ['Ex 26:1–6', 'Ex 26:6', 'Ex 36:8–13', 'Ex 36:13'],
    certainty: 'explicit; drape arrangement inferred',
    detail: [
      {
        key: 'drapeModel',
        title: 'The drape is a reconstruction',
        body: [
          'The text gives curtain counts and dimensions but never states how the excess linen is arranged over the structure. The flat-roof drape and the gathering of each 4-cubit breadth into a 1-cubit strip across the 10-cubit span are INFERRED.',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes',
        body: [
          'Linen curtain [explicit] · refs: Ex 26:1–6; Ex 36:8–13. Fine twined linen with blue, purple, and scarlet yarn, Cherubim of the skillful worker (26:1), explicit. Ten curtains, each 28 × 4 cubits (26:2), explicit; coupled two fives (26:3), explicit. The flat-roof drape and the gathering of each 4-cubit breadth into a 1-cubit strip across the 10-cubit span are INFERRED: the text never states how the excess linen is arranged.',
          'Linen clasp [explicit] · refs: Ex 26:6; Ex 36:13. Fifty gold clasps coupling the two sets of five so the tabernacle is one (26:6), explicit; the loop material is blue (26:4). Clasp size and exact placement along the coupled seam are INFERRED (the text gives the count and material only).',
        ],
      },
    ],
  },
  {
    id: 'goatHairCovering',
    name: 'The Goat-Hair Covering',
    partIds: ['goatHairCurtain', 'goatHairClasp', 'tentPeg', 'tentCord'],
    dims: `Eleven curtains, each ${cubits(30)} × ${cubits(4)} (Ex 26:8, explicit); coupled five + six (26:9, explicit); fifty bronze clasps (26:11, explicit); 1-cubit side overhangs (26:13, explicit); half curtain over the back (26:12, explicit). Ridge/eave/front-flap geometry INFERRED. Pegs: one per curtain breadth, inferred count model; cord material NOT stated (scene: goats' hair).`,
    materials: "Goats' hair (Ex 26:7, explicit). Clasps BRONZE (26:11, explicit). Pegs bronze (38:20, explicit). Cords: material not stated; scene goats' hair (inferred).",
    function: 'The second covering, a tent of goats\' hair over the tabernacle (Ex 26:7, explicit). The front flap covers the doorway (function inferred; fold disputed). Pegs and cords guy the side overhangs (count inferred).',
    refs: ['Ex 26:7–11', 'Ex 26:11', 'Ex 36:14–18', 'Ex 36:18', 'Ex 38:20', 'Num 3:37', 'Num 4:32'],
    certainty: 'explicit; drape/pegs inferred; cord material not stated',
    detail: [
      {
        key: 'doorFlap',
        title: 'The front flap',
        body: [
          'The sixth curtain is doubled at the front (26:9, explicit doubling), but the verse never mentions the door: the door-covering FUNCTION is INFERRED and the fold DISPUTED.',
        ],
      },
      {
        key: 'pegsAndCords',
        title: 'Pegs and cords',
        body: [
          'Bronze pegs are explicit (38:20; inventoried with the cords at Num 4:32), but count/positions/dimensions are NOT stated. The scene mirrors the court-peg pattern: one stake per goat-hair curtain breadth along each side overhang, head leaning outward, cord from eave edge to peg head, INFERRED count model, labeled in the UI.',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes',
        body: [
          'Goat-hair curtain [explicit] · refs: Ex 26:7–11; Ex 36:14–18. Goats\'-hair tent over the tabernacle: eleven curtains, each 30 × 4 cubits (26:7–8), explicit; coupled five by themselves and six by themselves (26:9), explicit; fifty loops and fifty BRONZE clasps (26:10–11), explicit (loop material not stated). The low-ridge drape, the overhang skirts, the front flap (the sixth curtain\'s doubled-front door-covering function is INFERRED; the fold is disputed), and the back panel are INFERRED scene choices.',
          'Goat-hair clasp [explicit] · refs: Ex 26:11; Ex 36:18. Fifty bronze clasps putting the two goat-hair sets into one tabernacle (26:11), explicit. Size and placement along the coupled seams are INFERRED.',
          'Tent peg [explicit-material] · refs: Ex 38:20; Num 4:32. Bronze pegs for the tabernacle: EXPLICIT (38:20; inventoried with the cords at Num 4:32). Count, positions, and dimensions are NOT stated: the scene mirrors the court-peg pattern, one stake per goat-hair curtain breadth along each side overhang, head leaning outward, cord from eave edge to peg head. INFERRED count model; labeled in the UI.',
          'Tent cord [inferred] · refs: Num 3:37; Num 4:32. Cords paired with the tabernacle pegs in the transport lists (Num 3:37; 4:32): the pairing is explicit, the cord MATERIAL is not stated (scene: goats\' hair). Dimensions inferred.',
        ],
      },
    ],
  },
  {
    id: 'outerCoverings',
    name: 'The Outer Coverings',
    partIds: ['outerSkin'],
    dims: `NO dimensions stated for any of the three layers: the scene shells step ${cubits(0.35)} beyond the layer below (inferred).`,
    materials: 'Tanned rams\' skins dyed red; a covering of tachash (translation DISPUTED); goats\' skins/hair "on top" (Ex 26:14; 36:19, materials explicit).',
    function: 'The outermost weatherproof layer of the covering stack, it shields the inner coverings and the structure (Ex 26:14; 36:19, materials explicit).',
    refs: ['Ex 26:14', 'Ex 36:19'],
    certainty: 'explicit-material / disputed-order',
    detail: [
      {
        key: 'theStack',
        title: 'The stack order is disputed',
        body: [
          'The text lists the covering materials but never states the stacking order. The scene stack (innermost → outermost: linen tabernacle → goat-hair tent → rams\' skins → tachash → goatskins) follows the Numbers 4:6–11 TRANSPORT order only; never claimed as the correct reconstruction. Use the scene controls to peel the covering layers for inspection.',
        ],
      },
      {
        key: 'tachashDispute',
        title: 'The disputed tachash',
        body: [
          '"tachash" (Ex 26:14; 36:19) is a disputed translation: the proposed renditions differ widely and none is settled; NO translation is claimed here. The scene renders a neutral outer shell rather than asserting one reading.',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes',
        body: [
          'Outer covering [explicit-material / disputed-order] · refs: Ex 26:14; Ex 36:19. The outer coverings (26:14; 36:19): materials explicit, DIMENSIONS never stated, and the ORDER of the layers is disputed. The scene stack ramsSkins → tachash → goatskins follows the Numbers 4:6–11 transport order only; never claimed as the correct reconstruction. Tachash translation disputed: no translation is claimed.',
        ],
      },
    ],
  },
  {
    id: 'veil',
    name: 'The Inner Veil',
    partIds: ['veil', 'veilPillar', 'veilHook', 'veilBase'],
    dims: `Dimensions NOT stated; scene: ${cubits(10)} wide × ${cubits(10)} high at wall height (inferred). Four pillars (Ex 26:32; 36:36, explicit); fitting dims INFERRED. Plane 10 cubits east of the west face plane (derived split).`,
    materials: 'Blue, purple, scarlet yarns and fine twined linen, with cherubim skillfully worked into it (Ex 26:31; 36:35, explicit) - rendered here as a woven texture; the figure style and hues are artistic (inferred). Pillars of acacia overlaid with gold (26:32; 36:36, explicit); hooks of GOLD (26:32; 36:36, explicit); bases of SILVER (26:32; 36:36, explicit).',
    function: 'The curtain separating the Holy Place from the Most Holy Place (Ex 26:33, explicit). Its four silver bases complete the 100 sockets of Ex 38:27 (reconciliation).',
    refs: ['Ex 26:31', 'Ex 26:32', 'Ex 26:33', 'Ex 36:35', 'Ex 36:36', 'Ex 38:27'],
    certainty: 'explicit; dimensions inferred; the woven cherubim pattern is an artistic reconstruction',
    detail: [
      {
        key: 'mostHolyAccess',
        title: 'Access to the Most Holy Place',
        body: [
          'The veil is the boundary between the Holy Place and the Most Holy Place (Ex 26:33, explicit). Regular priestly access reaches only as far as the veil: "the priests go regularly into the first section, performing their ritual duties" (Heb 9:6, explicit). Beyond it: "into the second only the high priest goes, and he but once a year, and not without taking blood, which he offers for himself and for the unintentional sins of the people" (Heb 9:7, explicit).',
          'The Leviticus 16 statute: Aaron is told "not to come at any time into the Holy Place inside the veil, before the mercy seat that is on the ark, so that he may not die" (16:2, explicit). He enters ONLY on the tenth day of the seventh month (16:29, explicit), in the holy LINEN garments alone (16:4, explicit), bearing blood: sprinkled "on the front of the mercy seat on the east side" seven times (16:14) and over it (16:15), with a censer of coals + sweet incense brought inside the veil "that the cloud of the incense may cover the mercy seat... so that he does not die" (16:12–13, explicit). No one else may be in the tent of meeting while he does it (16:17, explicit). It is "a statute forever... that atonement may be made for the people of Israel once in the year" (16:29, 34, explicit). The Holy Spirit signals that "the way into the holy places is not yet opened as long as the first section is still standing" (Heb 9:8, explicit).',
          'SCENE NOTE: in this EXPLORATORY model the veil, like the court gate screen and the tent-door screen, is walk-through fabric: the text says neither that the fabric blocks a person nor that it does not, so the physical behavior is an undocumented scene choice. The restriction is therefore NARRATED (here + the walk-mode help: "priestly entry, Lev 16:2 boundary"), not enforced by an invisible wall: a visitor may stand before the mercy seat and read why only the high priest could enter.',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes',
        body: [
          'Veil [explicit] · refs: Ex 26:31; Ex 26:33; Ex 36:35. Veil of blue, purple, scarlet yarns and fine twined linen, with cherubim skillfully worked into it (26:31; 36:35, materials and design explicit); separates the Holy Place from the Most Holy (26:33, explicit). The cherubim are worked INTO the fabric - not sculpted: this scene renders them as a procedural woven texture (src/materials/cherubimWeave.js): frontal ancient-Near-Eastern-style winged figures in a 3×3 grid with dyed border bands, sacred palms between them (cf. 1 Kgs 6:29). The figure style, hues, grid and counts are NOT stated: artistic reconstruction (inferred). Dimensions are not stated in the text; the scene spans the full 10-cubit width at wall height (inferred).',
          'Veil pillar [explicit] · refs: Ex 26:32; Ex 36:36. Pillar of acacia overlaid with gold (26:32; 36:36, explicit). Dimensions inferred. NO capitals or fillets: the text is silent for the veil pillars (honest omission; the screen pillars have them, 36:38).',
          'Veil hook [explicit] · refs: Ex 26:32; Ex 36:36. Hook of GOLD (26:32; 36:36, explicit). Not silver: silver belongs to the veil BASES and the 100 sockets (26:32; 38:27). Dimensions inferred.',
          'Veil base [explicit] · refs: Ex 26:32; Ex 36:36; Ex 38:27. Base of SILVER (26:32; 36:36, explicit). These four bases are the four "sockets of the veil" of 38:27: 96 wall sockets + 4 = 100 (reconciliation inferred). Dimensions inferred.',
        ],
      },
    ],
  },
  // ======================================================= HOLY PLACE FURNITURE
  {
    id: 'showbreadTable',
    name: 'The Table of Showbread',
    partIds: ['showbreadTable', 'tableRim', 'tableLegs', 'tableRings', 'tablePoles', 'tableUtensils', 'showbread', 'frankincense'],
    dims: `${cubits(2)} long × ${cubits(1)} broad × ${cubits(1.5)} high (Ex 25:23–24; 37:10–11, explicit). Handbreadth rim (25:25, explicit; handbreadth = 1/6 cubit is a derived conversion; rim height inferred). Twelve loaves, two rows of six (Lev 24:5–6, explicit); loaf size inferred. North side of the Holy Place (Ex 40:22, explicit).`,
    materials: 'Shittim (acacia) wood overlaid with PURE GOLD (Ex 25:23; 37:10, explicit); gold molding around it and around the rim (25:24; 37:12, explicit); rings GOLD (25:26, explicit); poles acacia overlaid with gold (25:28, explicit); vessels ALL PURE GOLD (25:29, explicit).',
    function: 'The table of the Bread of the Presence: "Bread of the Presence" set on it regularly (Ex 25:30, explicit); twelve loaves in two rows, pure frankincense on each row (Lev 24:5–7, explicit). Stands NORTH in the Holy Place, opposite the lampstand (Ex 40:22, 24, explicit).',
    refs: [
      'Ex 25:23', 'Ex 25:24', 'Ex 25:25', 'Ex 25:26', 'Ex 25:27', 'Ex 25:28',
      'Ex 25:29', 'Ex 25:30', 'Ex 37:10', 'Ex 37:11', 'Ex 37:12', 'Ex 37:13',
      'Ex 37:15', 'Ex 37:16', 'Lev 24:5–6', 'Lev 24:7',
    ],
    certainty: 'explicit; loaf/rim/leg/utensil dims inferred',
    detail: [
      {
        key: 'theBread',
        title: 'The bread layout',
        body: [
          'Twelve loaves of fine flour, "two piles, six in a pile" / two rows of six (Lev 24:5–6, explicit), with pure frankincense on each row "that it may go with the bread as a memorial portion" (Lev 24:7, explicit). Loaf shape/size NOT stated, inferred (rows run E–W along the table\'s long axis). The table stands on the NORTH side (Ex 40:22, explicit); the lampstand opposite it on the south (40:24, explicit).',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes',
        body: [
          'Table of showbread [explicit] · refs: Ex 25:23; Ex 25:24; Ex 37:10; Ex 37:11. Table of showbread: acacia wood overlaid with pure gold, 2 cubits long, 1 cubit broad, 1.5 cubits high (25:23–24; 37:10–11, explicit). Gold molding around it (25:24, explicit; dimensions NOT stated: the band is an inferred reconstruction).',
          'Table rim [explicit] · refs: Ex 25:25; Ex 37:12. Handbreadth rim around the top (25:25, explicit). The handbreadth = 1/6 cubit conversion is a reconstruction convention (derived); the rim HEIGHT is not stated (inferred). A gold molding/cord round about the rim (37:12, explicit; dims not stated, inferred).',
          'Table legs [explicit] · refs: Ex 37:13. Four legs (37:13, explicit). Width/inset not stated, inferred.',
          'Table rings [explicit] · refs: Ex 25:26; Ex 25:27; Ex 37:13. Four gold rings at the four corners at the four legs, "close to the frame" (25:26–27; 37:13, explicit). Exact offsets not stated, inferred placement on the pole lines below the top.',
          'Table poles [explicit] · refs: Ex 25:28; Ex 37:15. Poles of acacia wood overlaid with gold (25:28; 37:15, explicit material), through the corner rings (25:27, explicit). Pole COUNT (2) and LENGTH inferred.',
          'Table vessels [explicit] · refs: Ex 25:29; Ex 37:16. Plates, dishes for incense, flagons and bowls for drink offerings: ALL PURE GOLD (25:29; 37:16, explicit). NO counts or positions given: scene counts (2 of each) and placement are inferred.',
          'Bread of the Presence [explicit] · refs: Ex 25:30; Lev 24:5–6. Bread of the Presence set on the table regularly (25:30, explicit); twelve loaves of fine flour, "two piles, six in a pile" (Lev 24:5–6, explicit). Loaf shape/size NOT stated, inferred.',
          'Frankincense [explicit] · refs: Lev 24:7. Pure frankincense on each pile, "that it may go with the bread as a memorial portion" (Lev 24:7, explicit). Pile form/placement inferred.',
        ],
      },
    ],
  },
  {
    id: 'lampstand',
    name: 'The Golden Lampstand',
    partIds: ['lampstand', 'lampBranch', 'lampCup', 'lampCalyx', 'lampFlower', 'lampBowl', 'lampFlame', 'lampUtensil'],
    dims: `Seven lamps (Ex 25:37, explicit); six branches, three per side (25:32, explicit); cups: 3 per branch + 4 on the stem (25:33–34, explicit; 22 total derived); calyxes under each branch pair (25:35, explicit; 3 pairs derived). Overall SHAPE/SIZE not stated in the text: the vertical layout follows Menachot 28b TRADITION - 18 handbreadths (3 cubits, ~${cubits(3)}) to the lamps' seats - a tradition, not a biblical dimension. South side, opposite the table (Ex 40:24, explicit).`,
    materials: 'PURE GOLD, hammered work: base, stem, cups, calyxes, flowers "of one piece with it" (Ex 25:31, 36, 39, explicit; a talent of pure gold, 25:39). Tongs and trays PURE GOLD (25:38, explicit).',
    function: 'The golden lampstand (menorah), light for the Holy Place, kept burning regularly evening to morning (Lev 24:2–4, explicit). Stands SOUTH in the Holy Place, "opposite the table" (Ex 40:24, explicit).',
    refs: [
      'Ex 25:31', 'Ex 25:32', 'Ex 25:33', 'Ex 25:34', 'Ex 25:35', 'Ex 25:36',
      'Ex 25:37', 'Ex 25:38', 'Ex 25:39', 'Ex 37:17', 'Ex 37:19–20',
      'Ex 37:23', 'Lev 24:2–4',
    ],
    certainty: 'explicit; seat height from tradition (Menachot 28b); shape/size inferred',
    detail: [
      {
        key: 'theSevenLamps',
        title: 'Explicit counts, traditional proportions, inferred shape',
        body: [
          'The COUNTS are explicit arithmetic (25:31–36): 6 branches (3+3), 3 cups per branch + 4 on the stem = 22 cups (derived), a calyx under each pair (3 pairs derived), flowers with the cups - each cup "with calyx and flower," the plain ESV reading (one calyx + one flower per cup). The SHAPE/SIZE are not stated: the geometry is a realistic reconstruction (tripod base on leaf-scroll feet, Rashi on 25:31; semicircular arms; fluted almond-blossom cups; spouted oil lamps), with ornament motifs as Ancient Near Eastern plant forms - INFERRED. The vertical layout follows Menachot 28b TRADITION: 18 handbreadths (3 cubits) to the lamps\' seats - a tradition, not a biblical dimension. The branch PLANE sweeps EAST–WEST here because the north–south reach would breach the inner south wall, a labeled scene choice.',
          'The seven lamps give light "on the space in front of it" (25:37, direction inferred) and are kept burning regularly, evening to morning (Lev 24:2–4, explicit). Flame geometry: a cone flame at each lamp\'s spout (INFERRED arrangement); the six outer spouts turn toward the centre (Rashi on 25:37) and the middle lamp faces west (Menachot 98b, the "western lamp") - tradition.',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes',
        body: [
          'Lampstand [explicit] · refs: Ex 25:31; Ex 25:36; Ex 25:39; Ex 37:17. Lampstand of PURE GOLD, hammered work: base, stem, cups, calyxes, flowers "of one piece with it" (25:31, 36, 39, explicit; a talent of pure gold, 25:39). The base is a tripod on leaf-scroll feet (Rashi on 25:31 - tradition; the text does not describe the base). Fabrication is explicit; modeling as separate meshes is a scene choice, noted here.',
          'Branch [explicit] · refs: Ex 25:32. Six branches, three on one side and three on the other (25:32, explicit), as semicircular arms rising from the stem (shape INFERRED - the text gives no arm details; the vertical layout follows Menachot 28b, tradition). The branch PLANE is not stated: branches sweep EAST–WEST here because the north–south reach would breach the inner south wall, scene choice, labeled.',
          'Cup [explicit] · refs: Ex 25:33; Ex 25:34; Ex 37:19–20. "Three cups made like almond blossoms, each with calyx and flower," per branch (25:33, explicit), and "four cups made like almond blossoms" on the lampstand itself (25:34, explicit). The fluted almond-blossom form is an Ancient Near Eastern reconstruction (INFERRED); cup SIZE not stated.',
          'Calyx [explicit] · refs: Ex 25:33; Ex 25:35. Cups each "with calyx and flower" (25:33, explicit - one calyx per cup here, the plain ESV reading) and "a calyx of one piece with it under each pair of the six branches" (25:35, explicit; the count of pairs, 3, is derived - rendered as a lobed boss at each pair\'s spring point on the stem). Calyx SIZE not stated, inferred.',
          'Flower [explicit] · refs: Ex 25:33; Ex 25:34. Flowers with the cups and branches (25:33–34, explicit - one blossom per cup here, the plain ESV reading). The five-petalled almond-blossom form is an Ancient Near Eastern reconstruction (INFERRED); flower SIZE not stated.',
          'Lamp [explicit] · refs: Ex 25:37; Ex 25:31. "And the seven lamps thereof" (25:37, explicit count) - spouted oil bowls, one atop each column. The bowl shape/spout is INFERRED (the text gives no lamp details); the six outer spouts turn toward the centre (Rashi on 25:37) and the middle lamp faces west (Menachot 98b, the "western lamp") - tradition.',
          'Flame [explicit] · refs: Ex 25:37; Lev 24:2–4. Seven lamps (25:37, explicit count), set up "so as to give light on the space in front of it" (25:37, direction inferred); kept burning regularly, evening to morning (Lev 24:2–4, explicit). Flame GEOMETRY and arrangement INFERRED: a cone flame at each lamp\'s spout (one per column).',
          'Lampstand utensils [explicit] · refs: Ex 25:38; Ex 37:23. "Its tongs and their trays shall be of pure gold" (25:38; 37:23, explicit). Plural in the text; counts (2 + 2) and placement INFERRED.',
        ],
      },
    ],
  },
  {
    id: 'incenseAltar',
    name: 'The Altar of Incense',
    partIds: ['incenseAltar', 'incenseHorn', 'incenseMolding', 'incenseOrnament', 'incenseRing', 'incensePole', 'incenseFire', 'incenseSmoke'],
    dims: `${cubits(1)} long × ${cubits(1)} broad × ${cubits(2)} high (Ex 30:1, explicit). Horns "of one piece" (30:2, explicit); count 4 inferred by analogy with 27:2; height 0.45 cubit per rabbinic TRADITION (text silent; U-10). Solid block: the text does NOT say "with boards" (compare 27:8). Plain reading. The crown (30:3) is explicit - its profiled moulding is a traditional reconstruction; the panels/plinth/ornament are inferred (the text describes only the crown; U-24). In front of the veil (30:6; 40:26, explicit relation; distance inferred).`,
    materials: 'Shittim (acacia) wood overlaid with PURE GOLD (Ex 30:3, explicit); horns of one piece with it, gold (30:2–3, explicit); gold crown/molding (30:3, explicit - profile inferred); rings gold (30:4, explicit); poles acacia overlaid with gold (30:5, explicit). The firepan, coals and smoke are a scene representation (inferred).',
    function: 'The altar of incense: Aaron burns fragrant incense on it morning and twilight (Ex 30:7–8; 40:27, explicit); it stands BEFORE the veil, in the Holy Place (30:6; 40:26, explicit). On Yom Kippur a censer of coals "from off the altar before the LORD" is carried within the veil (Lev 16:12–13, explicit) - the text does not name that altar; the scene claims no coals on this one.',
    refs: [
      'Ex 30:1', 'Ex 30:2', 'Ex 30:3', 'Ex 30:4', 'Ex 30:5', 'Ex 30:7–8',
      'Ex 37:25', 'Ex 37:26', 'Ex 37:27', 'Ex 37:28', 'Ex 40:27',
    ],
    certainty: 'explicit; horn count + crown profile + ornament + firepan inferred',
    detail: [
      {
        key: 'solidBlock',
        title: 'Solid block, not boards (the plain reading)',
        body: [
          'Unlike the burnt-offering altar, the incense-altar text does NOT say "with boards" (compare Ex 27:8; 38:7 for the bronze altar). A SOLID acacia block overlaid with pure gold (30:1, 3, explicit) is the plain reading; the gold overlay is the visible surface. The scene models it accordingly.',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes',
        body: [
          'Altar of incense [explicit] · refs: Ex 30:1; Ex 37:25. Altar of incense: acacia wood, 1 cubit long, 1 cubit broad, 2 cubits high (30:1, explicit). NOTE: unlike the burnt-offering altar, the text does NOT say "with boards" (compare 27:8), a SOLID block is the plain reading; the gold overlay (30:3) is the visible surface.',
          'Incense altar horn [explicit] · refs: Ex 30:2; Ex 37:25. Horns "of one piece with it" (30:2; 37:25, explicit). Horn COUNT not stated: 4 at the corners inferred by analogy with the burnt-offering altar (27:2). Height and shape are NOT stated: 0.45-cubit horns per rabbinic TRADITION (smaller than the bronze altar\'s 1c horns), tapered and leaning outward along the corner diagonal, with a calyx of almond leaves at each foot (dims inferred; U-10).',
          'Crown (zer) [explicit] · refs: Ex 30:3; Ex 37:26. Gold molding (crown, zer) "round about" the altar (30:3; 37:26, explicit). Its profile and dimensions are NOT stated: a profiled moulding (astragal, cove, beaded band with hanging leaf tips, roll, inner lip) is a traditional reconstruction (dims inferred).',
          'Altar ornament [inferred] · refs: Ex 30:3. The text describes ONLY the crown (30:3) - no panels, plinth or other ornament. The reconstruction (plant motifs only, per Ex 25:31–36\'s almond language and the ancient Near Eastern vocabulary): framed almond-tree panels, friezes with almond scrolls, a moulded plinth, bead-and-reel corner rolls, and leaf calyces at the horn feet. All sizes and placement inferred; the plinth footing is NOT in the text.',
          'Incense altar ring [explicit] · refs: Ex 30:4; Ex 37:27. Two gold rings "under the crown ... on the two opposite sides" (30:4; 37:27, explicit count + relation): ONE centered ring per side (the ESV reading - "two rings of gold ... on two sides of wherein thou shalt put the poles"; 37:27 confirms the pair). Exact offsets not stated, inferred; poles run E–W (mirrors the burnt-offering altar pattern, 27:7).',
          'Incense altar pole [explicit] · refs: Ex 30:5; Ex 37:28. Poles of acacia wood overlaid with gold (30:5; 37:28, explicit material), through the rings (30:5, explicit). Pole COUNT (2) and LENGTH (overhang for carrying) inferred (pair, like 27:6–7).',
          'Firepan and coals [inferred] · refs: Ex 30:7–8; Ex 40:27. Aaron burns fragrant incense ON the altar morning and twilight (30:7–8; 40:27 - the burning is explicit), but the text does NOT describe a firepan, coals, or how the incense was kindled on this altar. The gold firepan and its coals are therefore a scene REPRESENTATION (inferred) of the explicit burning; the smoke is toggleable in the scene controls.',
          'Incense smoke [explicit] · refs: Ex 30:7–8; Ex 40:27. Aaron burns fragrant incense on it morning and twilight (30:7–8; 40:27, explicit). The visible smoke - a thin thread rising from the coals, swaying and splitting into wisps - is a scene REPRESENTATION (inferred), toggleable in the scene controls.',
        ],
      },
    ],
  },
  // ========================================================= MOST HOLY PLACE
  {
    id: 'arkOfTheTestimony',
    name: 'The Ark of the Testimony',
    partIds: ['arkOfTheTestimony', 'arkMolding', 'arkOrnament', 'arkRings', 'arkPoles'],
    dims: `${cubits(2.5)} long × ${cubits(1.5)} broad × ${cubits(1.5)} high (Ex 25:10–11; 37:1–2, explicit). Four rings at its four corners (25:12; 37:3, explicit); poles of acacia overlaid with gold, ALWAYS in the rings (25:13–15, explicit); pole count (2) and length inferred within the 1 Kgs 8:8 bounds. Against the west wall of the Most Holy, inferred; the long axis N–S is a SCENE CHOICE (the text does not state the orientation), the poles E–W with their ends toward the veil (1 Kgs 8:8), inferred. The gold crown's projection, the chest's ornament (plinth/panels/pilasters/feet) and the rings' offsets are inferred reconstruction.`,
    materials: 'Shittim (acacia) wood overlaid with PURE GOLD inside and outside (Ex 25:11; 37:2, explicit); molding of gold round about (25:11, explicit); rings GOLD (25:12, explicit); poles acacia overlaid with gold (25:13, explicit).',
    function: 'The ark of the testimony, the sacred chest of the covenant, carried on poles that remain in its rings always (Ex 25:10–15, explicit). It stands in the Most Holy Place behind the veil.',
    refs: [
      'Ex 25:10', 'Ex 25:11', 'Ex 25:12', 'Ex 25:13', 'Ex 25:14', 'Ex 25:15',
      'Ex 37:1', 'Ex 37:2', 'Ex 37:3', 'Ex 37:4', 'Ex 37:5', '1 Kgs 8:8',
    ],
    certainty: 'explicit; pole count/length, placement + chest ornament inferred',
    detail: [
      {
        key: 'arkContents',
        title: 'What was in the ark',
        body: [
          'Default view: the two tablets of stone ONLY: "nothing was found in the ark except the two tablets of stone" (1 Kgs 8:9, explicit; Ex 25:16, the testimony put in). The scene shows the tablets as a default-visible group inside the ark.',
          'Optional overlay: a golden urn holding the manna + Aaron\'s staff that budded, "per Hebrews 9:4", which lists all three among the ark\'s contents (Heb 9:4, explicit; Ex 16:32–34; Num 17:10). BOTH readings are scriptural; the scene presents the tension honestly instead of choosing one silently. The overlay items are hidden by default and toggled separately in the scene controls (see the Urn of Manna + Aaron\'s Rod entries).',
          'Travel note: when Israel traveled, the ark was covered (veil of the screen, goatskin, blue cloth) with poles inserted (Num 4:5–6, explicit), NOT depicted: this is the stationary scene (scene choice).',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes',
        body: [
          'Ark body [explicit] · refs: Ex 25:10; Ex 25:11; Ex 37:1; Ex 37:2. Ark of acacia wood, 2.5 cubits long, 1.5 broad, 1.5 high, overlaid with PURE GOLD inside and outside (25:10–11; 37:1–2, explicit). The rendering shows the gold surface; the acacia core is interior. When Israel traveled the ark was covered with the veil of the screen, goatskin and blue cloth, poles inserted (Num 4:5–6), NOT depicted here: this is the stationary scene (scene choice).',
          'Gold crown (molding) [explicit] · refs: Ex 25:11; Ex 37:2. "You shall make a molding of gold round about it" (25:11; 37:2, explicit - the crown/cornice, Hebrew zer). Its PROFILE and dimensions are NOT stated: the moulded crown (astragal, cove, band, roll, inner lip) is an inferred reconstruction.',
          'Gold ornament (reconstruction) [inferred] · refs: Ex 25:12. INFERRED RECONSTRUCTION - the text names only the crown (25:11). Everything else on the chest is reconstruction detail, NOT in the text: a moulded plinth, framed recessed panels with almond-leaf scrollwork and rosettes, corner pilasters, short leaf feet (the rings sit at the chest\'s four corners, 25:12; 37:3 - the feet\'s form/height are inferred), lobed plates behind the rings, and a palmette-and-almond frieze around the mercy seat. Ancient Near Eastern plant motifs; sizes are scene choices.',
          'Carrying rings [explicit] · refs: Ex 25:12; Ex 37:3. Four gold rings cast for the ark, two on one side and two on the other, at its four corners (25:12; 37:3, explicit count + relation). Exact offsets not stated, inferred: near the corners on the pole lines just outside the N/S faces, on short staples.',
          'Carrying poles [explicit] · refs: Ex 25:13; Ex 25:14; Ex 25:15; Ex 37:4; Ex 37:5; 1 Kgs 8:8. Poles of acacia wood overlaid with gold, put into the rings to carry the ark (25:13–14; 37:4–5, explicit material). "The poles shall be in the rings of the ark; they shall not be taken from it" (25:15, explicit: ALWAYS in the rings; the scene never shows bare rings). COUNT (2: one per ring-bearing side, through both collinear rings on it; mirrors 27:6–7) and LENGTH are INFERRED within the 1 Kgs 8:8 bounds (ends noticeable beyond the ark toward the veil, yet inside the tent; west ends clear the wall).',
        ],
      },
    ],
  },
  {
    id: 'mercySeat',
    name: 'The Mercy Seat and the Cherubim',
    partIds: ['mercySeat', 'cherubim'],
    dims: `Mercy seat ${cubits(2.5)} × ${cubits(1.5)} (Ex 25:17, explicit), same footprint as the ark; thickness one handbreadth per rabbinic tradition (Sukkah 5a), not stated in the text (inferred value). TWO cherubim of hammered gold at the two ends (25:18, explicit): kneeling figures with childlike faces, heads bowed toward the seat, hands joined, TWO wings each raised and spread forward so the tips nearly meet above the seat's centre (figure form per the rabbinic tradition, Sukkah 5b; Rashi on 25:18); wing tips ~10 handbreadths above the seat (tradition); shaping inferred.`,
    materials: 'PURE GOLD (Ex 25:17, explicit); cherubim of gold, HAMMERED WORK, "of one piece with the mercy seat" (25:18; 37:8, explicit).',
    function: 'The mercy seat (kapporet), the pure-gold lid of the ark, between the two cherubim. God meets with Moses "from above the mercy seat, from between the two cherubim" (Ex 25:22, explicit). The Yom Kippur blood is sprinkled toward/on it (Lev 16:14–15, explicit).',
    refs: [
      'Ex 25:17', 'Ex 25:18', 'Ex 25:19', 'Ex 25:20', 'Ex 37:6', 'Ex 37:7',
      'Ex 37:8', 'Ex 37:9', '1 Kgs 8:7', 'Lev 16:14', 'Lev 16:15',
    ],
    certainty: 'explicit; cherub figure form per rabbinic tradition (Sukkah 5b); shaping/sizes inferred',
    detail: [
      {
        key: 'cherubimOrientation',
        title: 'Cherubim: orientation and figure form',
        body: [
          'Two cherubim at the mercy seat\'s two ends, wings spread upward and overshadowing the mercy seat, faces toward one another and toward the mercy seat (Ex 25:18–20; 37:7–9, explicit; cf. 1 Kgs 8:7). With the long axis N–S (scene choice - the text does not state the orientation), the north cherub faces south and the south cherub faces north.',
          'The figures follow the RABBINIC TRADITION of winged figures with childlike faces (Sukkah 5b; Rashi on Ex 25:18): kneeling, heads bowed toward the mercy seat, hands joined, wings raised and spread forward so the tips nearly meet above the seat\'s centre; wing tips ~10 handbreadths above the seat (tradition, not a biblical dimension). The text gives NO figure details - the shaping (a signed-distance-sculpted body baked with marching cubes, layered feather wings) is INFERRED. NOTE: an earlier build in this project followed Ezek 1:5–11 (four wings, straight legs, cloven feet); that prophetic vision describes a different context - the tradition followed here is a labeled choice. The separate meshes represent "of one piece with the mercy seat" (37:8).',
        ],
      },
      {
        key: 'sceneEffects',
        title: 'Scene effects over the ark (not in the text)',
        body: [
          'Blood on the mercy seat · refs: Lev 16:14; Lev 16:15. SCENE EFFECT (not in the ark\'s description): the Day of Atonement\'s sprinkled blood - "and thou shalt sprinkle of the blood with thy finger toward the mercy seat... toward the mercy seat shalt thou sprinkle" (Lev 16:14–15, explicit action) - rendered as a dried stain on the seat between the cherubim\'s knees. Placement, amount and appearance are NOT stated (inferred scene choice); it is a shader stain on the seat material, not a mesh.',
          'Glow over the ark [inferred scene effect] · no refs. A warm, unseen light hanging above the mercy seat, falling in slow wavering caustic bands on the gold and as shafts in the air (like sunlight through water). NOT in the text: the God-given glory (Ex 40:34–35) is not depicted as a lamp; the effect is scene engineering (a raymarched air volume + a per-fragment light term on the ark\'s materials), labeled as such.',
        ],
      },
      {
        key: 'parts',
        title: 'Per-part notes',
        body: [
          'Mercy seat [explicit] · refs: Ex 25:17; Ex 37:6. Mercy seat (kapporet) of PURE GOLD, 2.5 cubits long and 1.5 broad (25:17; 37:6, explicit), lidding the ark (same footprint as the ark, 25:10 vs 25:17). Thickness one handbreadth per rabbinic tradition (Sukkah 5a) - NOT stated in the text (inferred value). The palmette frieze around its border is inferred reconstruction (arkOrnament).',
          'Cherubim [explicit] · refs: Ex 25:18; Ex 25:19; Ex 25:20; Ex 37:7; Ex 37:8; Ex 37:9; 1 Kgs 8:7. TWO cherubim of HAMMERED GOLD at the two ENDS of the mercy seat (25:18; 37:7–8, explicit). "Of one piece with the mercy seat he made the cherubim" (37:8, explicit): the separate meshes are a scene REPRESENTATION of that scriptural unity (as with the lampstand, 25:36). Wings spread out ABOVE, overshadowing the mercy seat (25:20; 37:9; cf. 1 Kgs 8:7, explicit); faces ONE TOWARD ANOTHER, toward the mercy seat (25:20; 37:9, explicit): with the long axis N–S, the north cherub faces south and the south cherub faces north. FIGURE FORM follows the RABBINIC TRADITION of winged figures with childlike faces (Sukkah 5b; Rashi on 25:18): kneeling, heads bowed toward the seat, hands joined, wings raised and spread forward so the tips nearly meet above the seat\'s centre; wing tips ~10 handbreadths above the seat (tradition, not a biblical dimension). The text gives NO figure details - the shaping (kneeling SDF-sculpted body, layered feather wings) is INFERRED. NOTE: an earlier build in this project followed Ezek 1:5–11 (four wings, straight legs, cloven feet); that prophetic vision describes a different context - the tradition followed here is a labeled choice.',
        ],
      },
    ],
  },
  // ------------------------------------------------------------ ARK CONTENTS
  {
    id: 'tabletsOfTheCovenant',
    name: 'The Tablets of the Covenant',
    partIds: ['tabletsOfTheCovenant'],
    dims: `Size/shape NOT stated: two upright slabs inferred. Stone (Ex 31:18, explicit).`,
    materials: 'Stone, written by the finger of God (Ex 31:18, explicit).',
    function: 'The two tablets of the testimony: "the testimony that I shall give you" put INTO the ark (Ex 25:16, explicit). At the dedication nothing else was in the ark (1 Kgs 8:9, explicit). Default-visible content of the ark.',
    refs: ['Ex 25:16', 'Ex 31:18', '1 Kgs 8:9'],
    certainty: 'explicit; size/shape inferred',
    detail: [
      {
        key: 'parts',
        title: 'Per-part notes',
        body: [
          'Tablets of the covenant [explicit] · refs: Ex 25:16; Ex 31:18; 1 Kgs 8:9. "You shall put into the ark the testimony that I shall give you" (25:16, explicit: the two tablets of stone, 31:18). At the dedication "nothing was found in the ark except the two tablets of stone" (1 Kgs 8:9, explicit). Tablet size/shape NOT stated, inferred (two upright slabs). Contents sit INSIDE the sealed ark, hidden by the opaque gold shell by default; the see-through view (ark body + mercy seat semi-transparent while the contents overlay is shown) reveals them.',
        ],
      },
    ],
  },
  {
    id: 'mannaUrn',
    name: 'The Urn of Manna',
    partIds: ['mannaUrn'],
    dims: `Shape/size NOT stated, inferred.`,
    materials: 'Gold: a "golden urn" (Heb 9:4, explicit).',
    function: 'The golden urn holding the manna, listed among what was IN the ark (Heb 9:4, explicit). Exodus parallel: an omer of manna kept "before the testimony" (Ex 16:32–34, explicit). OPTIONAL overlay, labeled "per Hebrews 9:4", hidden by default.',
    refs: ['Heb 9:4', 'Ex 16:32', 'Ex 16:33', 'Ex 16:34'],
    certainty: 'explicit (Heb 9:4 listing); optional overlay, hidden by default',
    detail: [
      {
        key: 'parts',
        title: 'Per-part notes',
        body: [
          'Urn of manna [explicit] · refs: Heb 9:4; Ex 16:32; Ex 16:33; Ex 16:34. A "golden urn holding the manna" is listed among what was IN the ark (Heb 9:4, explicit, first-century description). Exodus: an omer of manna in a jar "before the testimony... to be kept" (16:33–34, explicit). Presented as an OPTIONAL overlay labeled "per Hebrews 9:4", hidden by default; enabling it turns the ark see-through so the contents are visible; shape/size inferred.',
        ],
      },
    ],
  },
  {
    id: 'aaronsRod',
    name: 'Aaron\'s Rod',
    partIds: ['aaronsRod'],
    dims: `Size NOT stated, inferred.`,
    materials: 'Aaron\'s staff (the rod that budded, Num 17:8, explicit); material not further specified in the texts cited.',
    function: 'Aaron\'s rod that budded: "put back the staff of Aaron before the testimony, to be kept as a sign" (Num 17:10, explicit); listed among the ark\'s contents (Heb 9:4, explicit). OPTIONAL overlay, labeled "per Hebrews 9:4", hidden by default; the budding is historical narrative, not depicted.',
    refs: ['Num 17:10', 'Num 17:8', 'Heb 9:4'],
    certainty: 'explicit (kept as a sign, Num 17:10); optional overlay, hidden by default',
    detail: [
      {
        key: 'parts',
        title: 'Per-part notes',
        body: [
          'Aaron\'s rod [explicit] · refs: Num 17:10; Num 17:8; Heb 9:4. "Put back the staff of Aaron before the testimony, to be kept as a sign" (Num 17:10, explicit; the staff that budded, 17:8). Listed among the ark\'s contents in Heb 9:4, explicit. Presented as an OPTIONAL overlay labeled "per Hebrews 9:4", hidden by default; enabling it turns the ark see-through so the contents are visible; the budding is historical narrative, not depicted. Size inferred.',
        ],
      },
    ],
  },
  // ------------------------------------------------------------- TEXT-ONLY
  {
    id: 'priestlyGarments',
    name: 'The Priestly Garments (Aaron and his sons)',
    // NOT GEOMETRIC: no structure module builds figures or garments.
    // Text-only entry — reachable from the object list, never highlighted.
    // The ONLY entry whose refs are not a META union (there is no META);
    // all three passages are quoted in full in the source-verse set.
    partIds: [],
    dims: 'NOT SCENE GEOMETRY: the garments are described in Ex 28–29 (explicit) but the scene models structure + furniture, not human figures (honest omission, a scope choice).',
    materials: 'Gold, blue and purple and scarlet yarns, and fine twined linen (Ex 28:5, explicit). The six garments for Aaron: a breastpiece, an ephod, a robe, a coat of checker work, a turban, and a sash (Ex 28:4, explicit); the holy crown "HOLINESS TO THE LORD" on the turban (Ex 28:36, explicit).',
    function: 'Holy garments for ministry and for consecration (Ex 28:2–4; 29:5–6, explicit); the high priest wears the holy LINEN garments alone on Yom Kippur, beyond the veil (Lev 16:4, explicit). Their absence from the scene is a scope choice, not a scriptural point.',
    refs: ['Ex 28:2–4', 'Ex 29:5–6', 'Lev 16:4'],
    certainty: 'explicit; text-only entry (the garments are NOT modeled)',
    detail: [
      {
        key: 'notDepicted',
        title: 'Why the garments are not in the scene (honest omission)',
        body: [
          'The scene models the tabernacle STRUCTURE + FURNITURE, not people; there are no human figures anywhere in the scene. The garments are worn by priests; this entry is therefore TEXT-ONLY: the object list offers it for reading, and it can never be highlighted in the 3D view. The garment descriptions ARE explicit in Scripture (Ex 28:2–4; 29:5–6; Lev 16:4).',
        ],
      },
    ],
  },

  // ============================================================ THE CAMPS
  // T15 (Num 2 ESV; Levite ring Num 3). The ARRANGEMENT is explicit: sides,
  // tribal order, chiefs, censuses, march order, "facing the tent of meeting
  // on every side" (2:2). EVERYTHING SPATIAL is inferred — the text gives no
  // distances, dimensions, tent shapes/materials/colors, or banner designs,
  // and a literal camp of 603,550 listed men spans kilometers (U-20). The
  // drawn ring is a symbolically compressed scene choice; the tent-count rule
  // (max(6, round(census/4000))) is a readability device, NOT a biblical
  // number. Part ids: <tribe>Camp ×12, standardJudah/Reuben/Ephraim/Dan ×4,
  // gershonCamp/kohathCamp/merariCamp/priestCamp ×4 = 20 ids (T15).
  {
    id: 'campsOfIsrael',
    name: 'The Camps of Israel (Num 2)',
    // TEXT-ONLY overview entry: reachable from the object list, never
    // highlighted (the geometric camp entries below carry the highlights).
    partIds: [],
    dims: 'NOT A SINGLE GEOMETRY: an overview card. The camp ring drawn around the court is a symbolically compressed reconstruction: the text states NO distances or camp dimensions (U-20). Explicit figures: 603,550 listed in the camps (2:32); the Levites were NOT listed (2:33; 1:47) but totaled 22,000 males a month old and upward (3:39: the clan lists 3:22/3:28/3:34 sum to 22,300; the received-text tension is recorded as-is, D-17).',
    materials: 'The text describes the camp ARRANGEMENT only (Num 2), never tent materials, shapes, colors, or banner designs. Everything drawn is scene engineering (U-20).',
    function: 'The whole nation camped around the tabernacle in an ordered, mission-shaped arrangement: four divisions on four sides (east toward the sunrise: Judah/Issachar/Zebulun; south: Reuben/Simeon/Gad; west: Ephraim/Manasseh/Benjamin; north: Dan/Asher/Naphtali), each "by his own standard, with the banners of their fathers\' houses", "facing the tent of meeting on every side" (2:2, explicit). The tabernacle and the camp of the Levites went "in the midst of the camps" (2:17, explicit); the Levites guarded the sanctuary so no wrath would come upon the congregation (3:38; 4:19–20).',
    refs: ['Num 2:1–34', 'Num 3:22–38', 'Num 4:19–20'],
    certainty: 'explicit (Num 2–3: sides, order, chiefs, censuses, march order), inferred: the entire spatial layout (U-20)',
    detail: [
      {
        key: 'arrangement',
        title: 'The explicit arrangement (Num 2)',
        body: [
          'East toward the sunrise: the camp of Judah (74,600, Nahshon son of Amminadab), next Issachar (54,400, Nethanel son of Zuar), then Zebulun (57,400, Eliab son of Helon); total 186,400; they set out FIRST (2:3–9). South: Reuben (46,500, Elizur son of Shedeur), Simeon (59,300, Shelumiel son of Zurishaddai), Gad (45,650, Eliasaph son of Reuel); total 151,450; SECOND (2:10–16). West: Ephraim (40,500, Elishama son of Ammihud), Manasseh (32,200, Gamaliel son of Pedahzur), Benjamin (35,400, Abidan son of Gideoni); total 108,100; THIRD (2:18–24). North: Dan (62,700, Ahiezer son of Ammishaddai), Asher (41,500, Pagiel son of Ochran), Naphtali (53,400, Ahira son of Enan); total 157,600; LAST (2:25–31).',
          'The tent of meeting set out with the camp of the Levites in the midst of the camps: "as they camp, so shall they set out, each in position, standard by standard" (2:17). All who were listed in the camps: 603,550 (2:32); the Levites were not listed among them (2:33; 1:47).',
        ],
      },
      {
        key: 'leviteRing',
        title: 'The Levite ring (Num 3, explicit directions)',
        body: [
          'Gershonites WEST behind the tabernacle (3:23; 7,500 per 3:22); Kohathites SOUTH (3:29; 8,600 per 3:28); Merarites NORTH (3:35; 6,200 per 3:34); Moses, Aaron and his sons (the priests) EAST before the tent of meeting toward the sunrise, guarding the sanctuary itself (3:38). The Levites were given to Aaron and his sons to guard the whole congregation before the tent of meeting (3:7–9), and they were not to die when coming near the most holy things only as appointed (4:19), the camp ring places the whole nation around that guarded center.',
          'Census tension recorded, not resolved: Num 3:39 states 22,000 Levites a month old and upward, while the three clan lists sum to 22,300 (7,500 + 8,600 + 6,200). Both numbers are quoted verbatim where they occur (D-17).',
        ],
      },
      {
        key: 'whatIsInferred',
        title: 'What this model adds (inferred, U-20)',
        body: [
          'The text never states: distances between the camps and the tabernacle, camp dimensions, tent shapes/sizes/materials/colors, the number of tents, or the standards\' designs/colors. The scene therefore draws a SYMBOLICALLY COMPRESSED ring (a literal wilderness camp spans kilometers), with each clan shown as a cluster of ridge tents sharing one inferred shape whose COUNT follows one documented readability rule (max(6, round(census/4000))), a scene device, not a biblical number. T20 dressing (all scene engineering, U-25): the cloth carries a coarse-weave texture, per-tent tone/scale vary slightly, tents stand on the gentle terrain relief, and the standards\' banners wave gently. Tents are aligned radially because "they shall camp facing the tent of meeting on every side" (2:2) IS explicit. Banner colors and the absence of tribal emblems are scene choices (the lion/man/ox/eagle associations are later tradition, D-17).',
        ],
      },
    ],
  },
  {
    id: 'campJudah',
    name: 'Camp of Judah: East Division',
    partIds: ['judahCamp', 'issacharCamp', 'zebulunCamp', 'standardJudah'],
    dims: 'East side toward the sunrise (Num 2:3, explicit). Judah 74,600 (Nahshon the son of Amminadab, 2:3–4), Issachar 54,400 (Nethanel the son of Zuar, 2:5–6), Zebulun 57,400 (Eliab the son of Helon, 2:7–8); division total 186,400 (2:9). Cluster positions and tent counts are NOT stated: compressed-layout scene choices (U-20); the count rule max(6, round(census/4000)) is a readability device.',
    materials: 'Tent material/shape/color: NEVER stated (Num 2 describes the arrangement only), neutral tent cloth is scene engineering. The standard: "each by his own standard, with the banners of their fathers\' houses" (2:2, explicit); design/color NOT stated: the traditional LION emblem is later tradition and is NOT depicted (D-17); the pole is inferred.',
    function: 'The first division to camp and to march (2:9, explicit): Judah leads, with Issachar and Zebulun "next to him" under the same standard. The east division faces the sunrise across the court, with the tabernacle and the Levite ring at the center of all four camps (2:17).',
    refs: ['Num 2:2–9', 'Num 2:17', 'Num 2:32'],
    certainty: 'explicit (side, order, chiefs, census, Num 2), inferred: layout, scale, tent counts, banner (U-20/D-17)',
    detail: [
      {
        key: 'census',
        title: 'The listed companies (Num 2:3–9, explicit)',
        body: [
          '"Those to camp on the east side toward the sunrise shall be of the standard of the camp of Judah by their companies" (2:3). Judah 74,600; Issachar 54,400; Zebulun 57,400; "All those listed of the camp of Judah, by their companies, were 186,400. They shall set out first on the march" (2:9).',
        ],
      },
      {
        key: 'layout',
        title: 'What the model adds (inferred, U-20)',
        body: [
          'The three clans are drawn as strips along the east side (order Judah → Issachar → Zebulun preserved: "those to camp next to him", 2:5/2:7; WHICH end of the strip is north is a scene choice). Tents are ridge tents aligned radially inward: "They shall camp facing the tent of meeting on every side" (2:2, explicit); their shape, size, material, color, and count are not stated (inferred).',
        ],
      },
    ],
  },
  {
    id: 'campReuben',
    name: 'Camp of Reuben: South Division',
    partIds: ['reubenCamp', 'simeonCamp', 'gadCamp', 'standardReuben'],
    dims: 'South side (Num 2:10, explicit). Reuben 46,500 (Elizur the son of Shedeur, 2:10–11), Simeon 59,300 (Shelumiel the son of Zurishaddai, 2:12–13), Gad 45,650 (Eliasaph the son of Reuel, 2:14–15); division total 151,450 (2:16). Positions/counts: compressed-layout scene choices (U-20).',
    materials: 'Same honesty notes as the other divisions: tent materials/colors NOT stated (scene engineering); the banner design/color NOT stated (2:2 names standards only), the traditional MAN emblem is later tradition and is NOT depicted (D-17).',
    function: 'The second division to march (2:16, explicit). Reuben camps south with Simeon and Gad under one standard, "by their companies" (2:10).',
    refs: ['Num 2:10–16', 'Num 2:17'],
    certainty: 'explicit (side, order, chiefs, census, Num 2), inferred: layout, scale, tent counts, banner (U-20/D-17)',
    detail: [
      {
        key: 'census',
        title: 'The listed companies (Num 2:10–16, explicit)',
        body: [
          '"On the south side shall be the standard of the camp of Reuben by their companies" (2:10). Reuben 46,500; Simeon 59,300; Gad 45,650; total 151,450; "They shall set out second" (2:16).',
        ],
      },
      {
        key: 'layout',
        title: 'What the model adds (inferred, U-20)',
        body: [
          'Clan strips along the south side in the explicit order Reuben → Simeon → Gad; radial tent alignment follows 2:2 ("facing the tent of meeting"). All spatial values are scene choices.',
        ],
      },
    ],
  },
  {
    id: 'campEphraim',
    name: 'Camp of Ephraim: West Division',
    partIds: ['ephraimCamp', 'manassehCamp', 'benjaminCamp', 'standardEphraim'],
    dims: 'West side (Num 2:18, explicit). Ephraim 40,500 (Elishama the son of Ammihud, 2:18–19), Manasseh 32,200 (Gamaliel the son of Pedahzur, 2:20–21), Benjamin 35,400 (Abidan the son of Gideoni, 2:22–23); division total 108,100 (2:24). Positions/counts: compressed-layout scene choices (U-20).',
    materials: 'Same honesty notes as the other divisions: tent materials/colors NOT stated; the banner design/color NOT stated: the traditional YOUNG OX emblem is later tradition and is NOT depicted (D-17).',
    function: 'The third division to march (2:24, explicit). The division carries the name of Ephraim (Joseph\'s younger son) though it includes half-tribe Manasseh and Benjamin: the text names it "the standard of the camp of Ephraim" (2:18).',
    refs: ['Num 2:18–24', 'Num 2:17'],
    certainty: 'explicit (side, order, chiefs, census, Num 2), inferred: layout, scale, tent counts, banner (U-20/D-17)',
    detail: [
      {
        key: 'census',
        title: 'The listed companies (Num 2:18–24, explicit)',
        body: [
          '"On the west side shall be the standard of the camp of Ephraim by their companies" (2:18). Ephraim 40,500; Manasseh 32,200; Benjamin 35,400; total 108,100; "They shall set out third on the march" (2:24).',
        ],
      },
      {
        key: 'layout',
        title: 'What the model adds (inferred, U-20)',
        body: [
          'Clan strips along the west side in the explicit order Ephraim → Manasseh → Benjamin; radial tent alignment follows 2:2. All spatial values are scene choices.',
        ],
      },
    ],
  },
  {
    id: 'campDan',
    name: 'Camp of Dan: North Division',
    partIds: ['danCamp', 'asherCamp', 'naphtaliCamp', 'standardDan'],
    dims: 'North side (Num 2:25, explicit). Dan 62,700 (Ahiezer the son of Ammishaddai, 2:25–26), Asher 41,500 (Pagiel the son of Ochran, 2:27–28), Naphtali 53,400 (Ahira the son of Enan, 2:29–30); division total 157,600 (2:31). Positions/counts: compressed-layout scene choices (U-20).',
    materials: 'Same honesty notes as the other divisions: tent materials/colors NOT stated; the banner design/color NOT stated: the traditional EAGLE emblem is later tradition and is NOT depicted (D-17).',
    function: 'The rear division: it set out LAST, "standard by standard" (2:31, explicit), closing the ordered march around the tabernacle and the Levite ring.',
    refs: ['Num 2:25–31', 'Num 2:17'],
    certainty: 'explicit (side, order, chiefs, census, Num 2), inferred: layout, scale, tent counts, banner (U-20/D-17)',
    detail: [
      {
        key: 'census',
        title: 'The listed companies (Num 2:25–31, explicit)',
        body: [
          '"On the north side shall be the standard of the camp of Dan by their companies" (2:25). Dan 62,700; Asher 41,500; Naphtali 53,400; total 157,600; "They shall set out last, standard by standard" (2:31).',
        ],
      },
      {
        key: 'layout',
        title: 'What the model adds (inferred, U-20)',
        body: [
          'Clan strips along the north side in the explicit order Dan → Asher → Naphtali; radial tent alignment follows 2:2. All spatial values are scene choices.',
        ],
      },
    ],
  },
  {
    id: 'campLevitesGershon',
    name: 'Camp of the Gershonites (Levites)',
    partIds: ['gershonCamp'],
    dims: 'West side, behind the tabernacle (Num 3:23, explicit: "The clans of the Gershonites were to camp behind the tabernacle on the west"). 7,500 males a month old and upward (3:22). Eliasaph the son of Lael, chief (3:24). Position/scale/tent count: inferred (U-20).',
    materials: 'Camp-tent materials are never described anywhere in Num 2–3; scene engineering (U-20), same cloth as the tribal camps.',
    function: 'The Gershonites\' guard duty covered the tabernacle, the tent with its covering, the screen for the entrance of the tent of meeting, the hangings of the court, the screen for the court door, and their cords (3:25–26, explicit; service details 4:24–28), under the direction of Ithamar (4:28). They camped WEST as part of the Levite ring "in the midst of the camps" (2:17).',
    refs: ['Num 3:22–26', 'Num 2:17', 'Num 4:24–28'],
    certainty: 'explicit (Num 3: direction, census, charge), inferred: layout, scale, tent count (U-20)',
    detail: [
      {
        key: 'numbers',
        title: 'Census, and the 22,000 / 22,300 tension (recorded, not resolved)',
        body: [
          'Gershonites 7,500 (3:22); Kohathites 8,600 (3:28); Merarites 6,200 (3:34); the three lists sum to 22,300, while Num 3:39 states the total as 22,000. Both figures are quoted verbatim where they occur; the tension in the received text is recorded as-is and NOT smoothed over (D-17).',
        ],
      },
    ],
  },
  {
    id: 'campLevitesKohath',
    name: 'Camp of the Kohathites (Levites)',
    partIds: ['kohathCamp'],
    dims: 'South side of the tabernacle (Num 3:29, explicit). 8,600 males a month old and upward, keeping guard over the sanctuary (3:28). Elizaphan the son of Uzziel, chief (3:30). Position/scale/tent count: inferred (U-20).',
    materials: 'Camp-tent materials are never described; scene engineering (U-20).',
    function: 'The Kohathites carried the most holy things: the ark, table, lampstand, altars, and sanctuary vessels, after Aaron and his sons had covered them (4:4–15; they "must not touch the holy things, lest they die", 4:15). They camped SOUTH in the Levite ring (3:29; 2:17).',
    refs: ['Num 3:27–32', 'Num 2:17', 'Num 4:4–15'],
    certainty: 'explicit (Num 3: direction, census, charge), inferred: layout, scale, tent count (U-20)',
    detail: [
      {
        key: 'charge',
        title: 'Guarding the most holy things (Num 4:15, 19–20)',
        body: [
          'The Kohathite charge is the most guarded of the three: the priests cover the sanctuary furnishings before the Kohathites carry them, "but they must not touch the holy things, lest they die" (4:15, explicit). The same protection governs the whole ring: Aaron and his sons appoint each Kohathite "to his task and to his burden", with the instruction not to go in "to look on the holy things... lest they die" (4:19–20; full text in docs/source-verses/numbers-4.md). The camp ring itself is protective order made visible: the tabernacle at the center, the Levites around it, the tribes around them.',
        ],
      },
    ],
  },
  {
    id: 'campLevitesMerari',
    name: 'Camp of the Merarites (Levites)',
    partIds: ['merariCamp'],
    dims: 'North side of the tabernacle (Num 3:35, explicit). 6,200 males a month old and upward (3:34). Zuriel the son of Abihail, chief (3:35). Position/scale/tent count: inferred (U-20).',
    materials: 'Camp-tent materials are never described; scene engineering (U-20).',
    function: 'The Merarites carried the tabernacle\'s frames, bars, pillars, bases, and court pillars with their pegs and cords (3:36; 4:31–32) under Ithamar\'s direction (4:33). They camped NORTH in the Levite ring (3:35; 2:17).',
    refs: ['Num 3:33–37', 'Num 2:17', 'Num 4:31–33'],
    certainty: 'explicit (Num 3: direction, census, charge), inferred: layout, scale, tent count (U-20)',
    detail: [
      {
        key: 'charge',
        title: 'The structural charge (Num 3:36; 4:31–33)',
        body: [
          'The Merarites carried the structural skeleton: frames, bars, pillars, bases, and the court\'s pillars with pegs and cords (4:31–32, explicit), the largest loads of the three Levite clans, under the direction of Ithamar the son of Aaron the priest (4:33, explicit).',
        ],
      },
    ],
  },
  {
    id: 'campPriests',
    name: 'Camp of the Priests (Aaron and his sons)',
    partIds: ['priestCamp'],
    dims: 'East side, before the tent of meeting toward the sunrise (Num 3:38, explicit: "Those who were to camp before the tabernacle on the east, before the tent of meeting toward the sunrise, were Moses and Aaron and his sons"). NO census is given: the cluster size (5 tents) is a scene choice (U-20).',
    materials: 'Camp-tent materials are never described; scene engineering (U-20).',
    function: 'Moses, Aaron and his sons camped between the court gate and the east division, "guarding the sanctuary itself, to protect the people of Israel. And any outsider who came near was to be put to death" (3:38, explicit). They were also to cover the sanctuary furnishings before the Kohathites carried them (4:4–15).',
    refs: ['Num 3:38', 'Num 2:17', 'Num 4:4–15'],
    certainty: 'explicit (Num 3:38: direction, charge), inferred: layout, scale, tent count (U-20)',
    detail: [
      {
        key: 'position',
        title: 'Why the priest camp faces the gate (Num 3:38)',
        body: [
          'The priestly camp sits on the east axis, the same axis as the court gate (Ex 27:16) and the approach to the altar: "before the tent of meeting toward the sunrise". In the drawn layout it stands between the court and the camp of Judah (the east division), which is a scene arrangement; the TEXT states only that the priests camped before the tabernacle on the east (3:38).',
        ],
      },
    ],
  },
  // ====================================================== THE DESERT FLOOR
  // T20: the ground itself — terrain relief + scatter. Part id 'desertScatter'
  // is shared by every scatter tile (one card for all of it).
  {
    id: 'desertScatter',
    name: 'The Desert Floor (Wilderness Scatter)',
    partIds: ['desertScatter'],
    dims: 'Scatter covers the ground from the court out to ~170 m (dense within ~55 m of the court, thin by ~130 m, gone by ~170 m where the fog swallows the ground); the terrain itself is a flat 400 x 400 m sand plane with gentle dunes (a few tens of cm) beginning ~10 m outside the hangings and reaching full height at 40 m. All distances, counts, and sizes are scene choices.',
    materials: 'The text never describes the ground, stones, or vegetation of the wilderness (no ground description anywhere in the source range): rocks, pebbles, dry-grass tufts, and low scrub are scene engineering - the Sinai wilderness read as stony steppe. Counts, placement, tints, and species are all invented; nothing here is biblical data (U-25).',
    function: 'Sets the camp on a real desert floor instead of a void: stony steppe around the tabernacle, wind-stirred dry grass, gentle dunes away from the court. Purely scenic - no biblical function; the court floor (packed earth) and the camps themselves have their own entries.',
    refs: [],
    certainty: 'inferred (scene engineering)',
    detail: [
      {
        key: 'honesty',
        title: 'What the text says (and does not)',
        body: [
          'The text never describes the ground, stones, or vegetation of the wilderness (no ground description anywhere in the source range): rocks, pebbles, dry-grass tufts, and low scrub are scene engineering - the Sinai wilderness read as stony steppe. Counts, placement, tints, and species are all invented; nothing here is biblical data (U-25).',
        ],
      },
      {
        key: 'model',
        title: 'What the model adds (inferred, U-25)',
        body: [
          'Ported from the reference project\'s ground scatter (Fours/tabernacle groundScatter.js): seeded clumped placement (noise masks x distance-from-court density), four kinds - rocks (per-instance shader-shaped stones), pebbles, dry-grass tufts, and low scrub (broom/wormwood-like cushions) - with per-instance tint variation, wind sway on the vegetation, and per-tile instancing so off-screen ground costs no vertex work. Keep-outs: the bare band round the hangings and pegs, the tabernacle, the altar + its utensils, the laver, and the camp tents. No colliders - the walk route is unchanged. The reference\'s trodden paths/footprints/blood stains and its quality tiers/distance culling are NOT ported (U-25).',
        ],
      },
      {
        key: 'kinds',
        title: 'The scatter kinds (scene-local material metadata)',
        // The three material-level META notes of src/scene/groundScatter.js,
        // quoted verbatim (the rocks and the pebbles share one material).
        body: [
          'Desert stones (flint/limestone tints, per-instance shapes from the rock shader): no stone description in the text; scene engineering (U-25).',
          'Dry grass tufts with wind sway: no vegetation description in the text; scene engineering (U-25).',
          'Low desert scrub (broom/wormwood-like cushions): no vegetation description in the text; scene engineering (U-25).',
        ],
      },
    ],
  },
];

// ----------------------------------------------------------------------------
// Lookup tables (panel wiring).
//
// OBJECT_BY_PART_ID: part id → aggregate entry. FIRST-WINS in OBJECTS order:
// `gateScreen` is claimed deliberately by two entries — the dedicated gate
// entry (listed FIRST, so clicking the gate screen opens it) and the
// courtyard aggregate (listed SECOND, so selecting "The Courtyard" highlights
// the whole enclosure including the gate). `courtPostShaft` is a single id
// carrying two labels (explicit literal vs inferred west/east/gate reading);
// both labels are quoted verbatim in the courtyard entry's detail.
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