// ============================================================================
// tourContent.js — T12 guided tour content: the 14 stops of §3.5 of the
// master prompt, IN ORDER. Each stop carries:
//   - title      — card heading (§3.5 stop wording);
//   - body       — concise narration paragraphs (English only; interpretive
//                  claims are labeled inferred/disputed — §3.5: "Avoid
//                  presenting interpretive claims as certain");
//   - refs       — scripture references shown on the card;
//   - entryIds   — objectData.js aggregate ids to HIGHLIGHT for this stop;
//   - pose       — camera position + orbit target for the stop's viewpoint.
//
// HONESTY NOTES:
//   - The camera POSES are scene choices: the text says nothing about where
//     a viewer should stand or how to fly a camera. Interior viewpoints sit
//     inside the structure at roughly eye height; exterior viewpoints are
//     elevated. All poses keep the camera above its target (orbit
//     maxPolarAngle) and beyond minDistance.
//   - Transitions between stops are straight lines: they can pass through
//     fabric partitions (walk-through per D-14) and are NOT collision-
//     checked (the tour flies a camera, not a player). Labeled here and in
//     docs/uncertainties-and-inferences.md.
//   - Narration quotes/paraphrases only passages present in
//     docs/source-verses/ (the Lev 6:12–13 citation used to be a debt —
//     KI-14 — closed in T13: Lev 6 was extracted 2026-12-14, so every
//     cited passage now exists in docs/source-verses/).
// ============================================================================

export const TOUR_STOPS = [
  {
    title: '1. The Court and Its Orientation',
    body: [
      'The tabernacle precinct is a court 100 cubits east–west by 50 north–south, enclosed by fine-twined-linen hangings 5 cubits high on bronze-based, silver-fitted posts (Ex 27:9–19; 38:9–20, explicit). The tent of meeting stands at the WEST end, about 5 cubits from the west hanging (the margin is inferred); the gate faces EAST.',
      'This model centers the court on the origin with north at −z. Post positions divide each span evenly into 5-cubit segments, inferred: the text gives counts, never positions.',
    ],
    refs: ['Ex 27:9–19', 'Ex 38:9–20'],
    entryIds: ['courtyard'],
    pose: { pos: [36, 26, 32], target: [-4, 1, 0] },
  },
  {
    title: '2. The East Entrance and Court Screen',
    body: [
      'The court has ONE entrance on the east: a screen 20 cubits long and 5 high of needlework in blue, purple, and scarlet yarns with fine twined linen (Ex 27:16; 38:18, explicit), on 4 pillars with bronze bases and silver hooks, capitals, and fillets (38:19, explicit).',
      'Note: this gate screen is a DIFFERENT object from the tent-door screen seen later: 4 pillars here, 5 there; silver hooks here, gold there (some scholars equate them, disputed; this model does not merge them).',
    ],
    refs: ['Ex 27:16', 'Ex 38:18–19'],
    entryIds: ['gateScreen'],
    pose: { pos: [33, 6, 9], target: [22.86, 1.8, 0] },
  },
  {
    title: '3. The Bronze Altar of Burnt Offering',
    body: [
      'On the court axis stands the altar of burnt offering: 5 cubits square and 3 high, shittim wood overlaid with bronze (Ex 27:1–2; 38:1–2, explicit), with four horns "of one piece with it" (27:2, explicit). Fire was kindled on it and kept burning continuously (Lev 6:12–13, explicit).',
      'It was carried on acacia-wood poles overlaid with bronze, through four bronze rings, when Israel traveled (Ex 27:6–7; Num 4:8, explicit). The scene shows the traditional reconstruction: 1-cubit horns per rabbinic tradition (the text is silent), a ledge and diagonal bronze net with the net halfway down (27:4–5 - the position explicit), and a hearth under a cast grate for the fire (inferred structure).',
    ],
    refs: ['Ex 27:1–8', 'Ex 38:1–7', 'Lev 6:12–13', 'Num 4:8'],
    entryIds: ['brazenAltar'],
    pose: { pos: [3.5, 5, 7.5], target: [-3.429, 1, 0] },
  },
  {
    title: '4. The Bronze Laver',
    body: [
      'Between the tent door and the altar (Ex 40:30, explicit relation; exact spot inferred) stands ONE bronze basin with its bronze foot, made from the bronze mirrors of the women who assembled at the door of the tent of meeting (Ex 38:8, explicit).',
      'Priests washed hands and feet there before entering the tent or approaching the altar: "so that they may not die" (Ex 30:18–21, explicit). The basin\'s size is NOT stated in the text: the scene\'s proportions are a labeled placeholder (disputed; the text is silent).',
    ],
    refs: ['Ex 30:17–21', 'Ex 38:8', 'Ex 40:30'],
    entryIds: ['laver'],
    // Camera south of the axis (the laver stands WEST of the altar, between
    // it and the door — 40:30 — so an east-side view is blocked by the altar
    // body/ledge). Verified by raycast: every sample on the laver (rim ring,
    // water, bowl flank, foot) is unblocked from this pose and inside the
    // 55-degree frustum at 16:9 and 4:3; the tent door screen frames the
    // right edge (the washing gated the approach to the door, 30:17–21).
    pose: { pos: [-5.3, 1.75, 3.1], target: [-5.715, 0.5, 0] },
  },
  {
    title: '5. The Tabernacle Exterior and Coverings',
    body: [
      'The tent is covered in layers: an inner tabernacle of fine twined linen with blue, purple, and scarlet yarn and Cherubim (Ex 26:1, explicit), a goat-hair tent (26:7, explicit), then tanned rams\' skins dyed red, tachash, and goatskins "along the top" (26:14; 36:19, materials explicit).',
      'The ORDER of the outer layers is DISPUTED: this model stacks them in the Numbers 4:6–11 transport order only; never claimed as the correct reconstruction. The "tachash" translation is disputed; no translation is asserted. Use the Scene controls panel to peel the layers.',
    ],
    refs: ['Ex 26:1–14', 'Ex 36:8–19', 'Num 4:6–11'],
    entryIds: ['goatHairCovering', 'outerCoverings'],
    pose: { pos: [7, 7.5, 15], target: [-13.716, 2.2, 0] },
  },
  {
    title: '6. The Tent Entrance',
    body: [
      'At the east end hangs the screen for the entrance of the tent (Ex 26:36; 36:37, explicit): the same needlework as the veil: blue, purple, scarlet yarns with fine twined linen, embroidered.',
      'It stands on 5 pillars of acacia overlaid with gold, with gold hooks and 5 bases of BRONZE (26:37; 36:38, explicit), again distinct from the court gate screen. Dimensions are not stated; the scene\'s size is inferred.',
    ],
    refs: ['Ex 26:36–37', 'Ex 36:37–38'],
    entryIds: ['doorScreen'],
    pose: { pos: [1.5, 3.8, 6], target: [-6.97, 2.2, 0] },
  },
  {
    title: '7. The Holy Place',
    body: [
      'Past the entrance screen lies the Holy Place, 20 cubits long, the east room of the 30-cubit tent (the 10/20 split is a derived scene choice). It holds the table of showbread on the NORTH, the golden lampstand on the SOUTH "over against" the table (Ex 40:22–24, explicit), and the altar of incense before the veil (40:26–27, explicit).',
      'No sunbeam enters: light comes from the seven lamps kept burning evening to morning (Lev 24:2–4, explicit). The interior lighting of this model is an educational scene choice: keep the interior inspectable.',
    ],
    refs: ['Ex 40:22–27', 'Ex 25:37', 'Lev 24:2–4'],
    entryIds: ['showbreadTable', 'lampstand', 'incenseAltar'],
    pose: { pos: [-8.2, 1.9, 0.9], target: [-14.6, 1.3, 0] },
  },
  {
    title: '8. The Table of Showbread',
    body: [
      'The table of showbread: 2 cubits long, 1 broad, 1.5 high, shittim wood overlaid with PURE GOLD (Ex 25:23–24; 37:10–11, explicit), with the "Bread of the Presence" set on it regularly (25:30, explicit).',
      'Twelve loaves in two rows: "two piles, six in a pile" (Lev 24:5–6, explicit), with pure frankincense on each row as a memorial portion (24:7, explicit). Loaf shape and rim dimensions are inferred (the text is silent).',
    ],
    refs: ['Ex 25:23–30', 'Ex 37:10–16', 'Lev 24:5–9'],
    entryIds: ['showbreadTable'],
    pose: { pos: [-9.7, 1.8, 0.7], target: [-11.43, 0.75, -1.143] },
  },
  {
    title: '9. The Golden Lampstand',
    body: [
      'The lampstand (menorah) is PURE GOLD, hammered work: base, stem, cups, calyxes, and flowers "of one piece with it," a talent of pure gold (Ex 25:31, 36, 39, explicit): six branches (three per side) and seven lamps (25:32, 37, explicit counts).',
      'The lamps were kept burning regularly, evening to morning (Lev 24:2–4, explicit). The overall shape and size are NOT stated in the text: the scene is a realistic reconstruction (tripod base - Rashi on 25:31; semicircular arms; almond-blossom cups each with its own calyx and flower; spouted oil lamps), with the vertical layout following Menachot 28b tradition - 18 handbreadths (about 3 cubits) to the lamps\' seats - a tradition, not a biblical dimension.',
    ],
    refs: ['Ex 25:31–40', 'Ex 37:17–24', 'Lev 24:2–4'],
    entryIds: ['lampstand'],
    pose: { pos: [-9.7, 1.8, -0.7], target: [-11.43, 1.05, 1.143] },
  },
  {
    title: '10. The Altar of Incense',
    body: [
      'Before the veil stands the altar of incense: 1 cubit long, 1 broad, 2 high, shittim wood overlaid with PURE GOLD, horns "of one piece with it" (Ex 30:1–3, explicit). Aaron burns fragrant incense on it morning and twilight (30:7–8; 40:27, explicit).',
      'Unlike the burnt-offering altar, the text does NOT say "with boards": a solid block is the plain reading. The crown is explicit (30:3); the scene\'s profiled moulding and almond-tree panels are a traditional reconstruction - the text describes no other ornament. On the Day of Atonement a censer of coals "from off the altar before the LORD" is carried within the veil (Lev 16:12–13, explicit); the text does not name that altar, and the scene claims no coals on this one.',
    ],
    refs: ['Ex 30:1–10', 'Ex 37:25–28', 'Ex 40:26–27', 'Lev 16:12–13'],
    entryIds: ['incenseAltar'],
    pose: { pos: [-12.7, 1.9, 1.3], target: [-15.088, 0.95, 0] },
  },
  {
    title: '11. The Veil and Restricted Access',
    body: [
      'The veil of blue, purple, and scarlet yarn and fine twined linen, with Cherubim skillfully worked into it (Ex 26:31, explicit), separates the Holy Place from the Most Holy Place (26:33, explicit). It hangs on 4 gold-overlaid pillars with gold hooks on 4 bases of SILVER (26:32, explicit).',
      'Access was restricted: the high priest entered the room beyond ALONE, once a year, bearing blood and a censer of coals, "so that he does not die" (Lev 16:2, 12–15, explicit); Hebrews 9:6–8 summarizes: priests enter the first section regularly, but "into the second only the high priest goes, and he but once a year."',
      'In this explorable model the fabrics are walk-through (the text says neither that they block nor that they do not, an exploratory-model choice): the boundary is NARRATED here, not enforced by a wall.',
    ],
    refs: ['Ex 26:31–33', 'Ex 36:35–36', 'Lev 16:2, 12–15', 'Heb 9:6–8'],
    entryIds: ['veil'],
    pose: { pos: [-12.9, 2.1, 0], target: [-16.002, 1.5, 0] },
  },
  {
    title: '12. The Most Holy Place',
    body: [
      'Behind the veil is the Most Holy Place, the 10-cubit western room (the even split is a derived scene choice). It held the ark of the testimony with the mercy seat and the two Cherubim (Ex 25:10–22; 1 Kgs 8:6–9, explicit).',
      'It was entered only by the high priest, once a year (Lev 16:29–34, explicit; see stop 11). The room\'s furnishings face the covenant: the ark against the west wall is a majority reconstruction, not explicit.',
    ],
    refs: ['Ex 25:10–22', 'Ex 26:33–34', 'Lev 16:29–34', '1 Kgs 8:6–9'],
    entryIds: ['arkOfTheTestimony', 'mercySeat'],
    pose: { pos: [-16.9, 1.9, 1.3], target: [-19.55, 0.7, 0] },
  },
  {
    title: '13. The Ark and the Mercy Seat',
    body: [
      'The ark of the testimony: 2.5 cubits long, 1.5 broad, 1.5 high, shittim wood overlaid with PURE GOLD inside and out (Ex 25:10–11, explicit), carried on poles of acacia overlaid with gold that "shall not be taken from it" (25:13–15, explicit: always in the rings).',
      'On its lid, the mercy seat, the two Cherubim of hammered gold spread their wings "over the mercy seat," faces toward one another and toward the seat (25:17–20, explicit). God promised to meet with Israel "from above the mercy seat, from between the two cherubim" (25:22, explicit).',
      'The figures follow the rabbinic tradition of winged figures with childlike faces (Sukkah 5b; Rashi on 25:18): kneeling, heads bowed toward the mercy seat, hands joined, and two wings each raised and spread forward so the tips nearly meet above the seat\'s centre (the text gives no figure details; the shaping and size are a labeled reconstruction - an earlier version of this model followed Ezekiel 1:5–11, a prophetic vision describing a different context).',
      'Contents: at the dedication "nothing was found in the ark except the two tablets of stone" (1 Kgs 8:9, explicit; the scene\'s default). Hebrews 9:4 ALSO lists the golden urn of manna and Aaron\'s rod that budded (Heb 9:4, explicit); this model presents the tension without resolving it; toggle the optional overlay in Scene controls.',
    ],
    refs: ['Ex 25:10–22', 'Ex 37:1–9', '1 Kgs 8:6–9', 'Heb 9:4', 'Num 17:10'],
    entryIds: ['arkOfTheTestimony', 'mercySeat', 'tabletsOfTheCovenant'],
    // T21: the ark's long axis runs N–S and its poles reach E–W toward the
    // veil (ends x ≈ -17.945) — the viewpoint stands east of the pole ends
    // and tilts down so the WHOLE assembly (chest, cherubim, both poles) is
    // in frame; verified by raycast + frustum test (both 16:9 and 4:3).
    pose: { pos: [-16.3, 1.7, 1.5], target: [-19.55, 0.55, 0] },
  },
  {
    title: '14. Biblical Access: Concluding Overview',
    body: [
      'The layout encodes graded access: everyone: the court; priests: washing at the laver, service in the Holy Place; Israel: bringing sacrifices to the bronze altar; and the high priest ALONE, once a year, with blood, into the Most Holy (Ex 30:17–21; Lev 16, explicit).',
      'Hebrews 9:8 reads the standing structure as a sign: "the way into the holy places is not yet opened as long as the first section is still standing" (Heb 9:8, explicit). This concludes the tour; the camera returns to the overview; every stop remains inspectable via clicks or the object list.',
    ],
    refs: ['Ex 30:17–21', 'Lev 16:1–34', 'Heb 9:1–14'],
    entryIds: ['tabernacleBoards', 'veil'],
    pose: { pos: [31, 21, 29], target: [-9, 1.4, 0] },
  },
];

// §3.5 required stop order — kept as a separate frozen list so the
// self-check can assert the content array matches the spec wording.
export const TOUR_SPEC_TITLES = Object.freeze([
  '1. The Court and Its Orientation',
  '2. The East Entrance and Court Screen',
  '3. The Bronze Altar of Burnt Offering',
  '4. The Bronze Laver',
  '5. The Tabernacle Exterior and Coverings',
  '6. The Tent Entrance',
  '7. The Holy Place',
  '8. The Table of Showbread',
  '9. The Golden Lampstand',
  '10. The Altar of Incense',
  '11. The Veil and Restricted Access',
  '12. The Most Holy Place',
  '13. The Ark and the Mercy Seat',
  '14. Biblical Access: Concluding Overview',
]);
