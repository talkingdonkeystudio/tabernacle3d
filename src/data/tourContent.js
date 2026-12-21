// ============================================================================
// tourContent.js — T12 guided tour content: the 14 stops of §3.5 of the
// master prompt, IN ORDER. Each stop carries:
//   - title      — card heading (§3.5 stop wording);
//   - body       — concise narration paragraphs (English only; interpretive
//                  claims are labeled inferred/disputed — §3.5: "Avoid
//                  presenting interpretive claims as certain");
//   - narration  — T25: the SPOKEN script of the stop, derived faithfully
//                  from `body` (same content and honesty labels, citations
//                  expanded to spoken form: "Ex 27:9-19" becomes "Exodus
//                  chapter 27 verses 9 through 19"). This is the text
//                  synthesized to audio by scripts/generate-tour-narration.py
//                  (KittenTTS, voice Leo). SYNC RULE: if `body` changes,
//                  update `narration` to match and regenerate the audio.
//   - refs       — scripture references (kept in the data as the written
//                  record; T25 removed them from the tour card display);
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
//   - The narration scripts (T25) carry the SAME explicit/inferred/disputed
//     labels as the body text, in spoken form; no claim is stated more
//     certainly in audio than on the original card.
// ============================================================================

export const TOUR_STOPS = [
  {
    title: '1. The Court and Its Orientation',
    body: [
      'The tabernacle precinct is a court 100 cubits east–west by 50 north–south, enclosed by fine-twined-linen hangings 5 cubits high on bronze-based, silver-fitted posts (Ex 27:9–19; 38:9–20, explicit). The tent of meeting stands at the WEST end, about 5 cubits from the west hanging (the margin is inferred); the gate faces EAST.',
      'This model centers the court on the origin with north at −z. Post positions divide each span evenly into 5-cubit segments, inferred: the text gives counts, never positions.',
    ],
    narration:
      'The tabernacle precinct is a court, 100 cubits east to west by 50 north to south, enclosed by fine twined linen hangings 5 cubits high, on posts with bronze bases and silver fittings. That is explicit, in Exodus chapter 27 verses 9 through 19, and Exodus chapter 38 verses 9 through 20. The tent of meeting stands at the west end, about 5 cubits from the west hanging; that margin is inferred. The gate faces east. This model centers the court on the origin, with north along the negative z axis. Post positions divide each span evenly into 5 cubit segments; that is inferred, because the text gives counts, never positions.',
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
    narration:
      'The court has one entrance, on the east: a screen 20 cubits long and 5 high, of needlework in blue, purple, and scarlet yarns with fine twined linen. That is explicit, in Exodus chapter 27 verse 16 and Exodus chapter 38 verse 18. It stands on 4 pillars with bronze bases and silver hooks, capitals, and fillets, Exodus chapter 38 verse 19, explicit. Note that this gate screen is a different object from the tent door screen seen later: 4 pillars here, 5 there; silver hooks here, gold there. Some scholars equate them, but that is disputed, and this model does not merge them.',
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
    narration:
      'On the court axis stands the altar of burnt offering: 5 cubits square and 3 high, shittim wood overlaid with bronze, explicit in Exodus chapter 27 verses 1 through 2 and Exodus chapter 38 verses 1 through 2. It has four horns, of one piece with it, Exodus chapter 27 verse 2, explicit. Fire was kindled on it and kept burning continuously, Leviticus chapter 6 verses 12 through 13, explicit. It was carried on acacia wood poles overlaid with bronze, through four bronze rings, when Israel traveled, Exodus chapter 27 verses 6 through 7 and Numbers chapter 4 verse 8, explicit. The scene shows the traditional reconstruction: 1 cubit horns per rabbinic tradition, where the text is silent; a ledge and a diagonal bronze net, with the net halfway down, that position explicit in Exodus chapter 27 verses 4 through 5; and a hearth under a cast grate for the fire, an inferred structure.',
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
    narration:
      'Between the tent door and the altar stands one bronze basin with its bronze foot. That relation is explicit, Exodus chapter 40 verse 30, though the exact spot is inferred. The basin was made from the bronze mirrors of the women who assembled at the door of the tent of meeting, Exodus chapter 38 verse 8, explicit. Priests washed hands and feet there before entering the tent or approaching the altar, so that they may not die, Exodus chapter 30 verses 18 through 21, explicit. The basin\'s size is not stated in the text: the scene\'s proportions are a labeled placeholder. That is disputed; the text is silent.',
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
    narration:
      'The tent is covered in layers: an inner tabernacle of fine twined linen with blue, purple, and scarlet yarn, and Cherubim, Exodus chapter 26 verse 1, explicit; a goat hair tent, verse 7, explicit; then tanned rams\' skins dyed red, tachash, and goatskins along the top, chapter 26 verse 14 and chapter 36 verse 19, the materials explicit. The order of the outer layers is disputed: this model stacks them in the Numbers chapter 4 verses 6 through 11 transport order only, never claimed as the correct reconstruction. The translation tachash is disputed; no translation is asserted. Use the Scene controls panel to peel the layers.',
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
    narration:
      'At the east end hangs the screen for the entrance of the tent, Exodus chapter 26 verse 36 and Exodus chapter 36 verse 37, explicit: the same needlework as the veil, blue, purple, and scarlet yarns with fine twined linen, embroidered. It stands on 5 pillars of acacia overlaid with gold, with gold hooks and 5 bases of bronze, chapter 26 verse 37 and chapter 36 verse 38, explicit, again distinct from the court gate screen. Dimensions are not stated; the scene\'s size is inferred.',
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
    narration:
      'Past the entrance screen lies the Holy Place, 20 cubits long, the east room of the 30 cubit tent; the ten and twenty split is a derived scene choice. It holds the table of showbread on the north, the golden lampstand on the south, over against the table, Exodus chapter 40 verses 22 through 24, explicit, and the altar of incense before the veil, verses 26 through 27, explicit. No sunbeam enters: light comes from the seven lamps kept burning evening to morning, Leviticus chapter 24 verses 2 through 4, explicit. The interior lighting of this model is an educational scene choice: keep the interior inspectable.',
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
    narration:
      'The table of showbread: 2 cubits long, 1 broad, 1.5 high, shittim wood overlaid with pure gold, explicit in Exodus chapter 25 verses 23 through 24 and Exodus chapter 37 verses 10 through 11, with the Bread of the Presence set on it regularly, chapter 25 verse 30, explicit. Twelve loaves in two rows: two piles, six in a pile, Leviticus chapter 24 verses 5 through 6, explicit, with pure frankincense on each row as a memorial portion, verse 7, explicit. Loaf shape and rim dimensions are inferred; the text is silent.',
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
    narration:
      'The lampstand, the menorah, is pure gold, hammered work: base, stem, cups, calyxes, and flowers, of one piece with it, a talent of pure gold, Exodus chapter 25 verses 31, 36, and 39, explicit. It has six branches, three per side, and seven lamps, verses 32 and 37, explicit counts. The lamps were kept burning regularly, evening to morning, Leviticus chapter 24 verses 2 through 4, explicit. The overall shape and size are not stated in the text: the scene is a realistic reconstruction, with a tripod base per Rashi on Exodus 25 verse 31, semicircular arms, almond blossom cups each with its own calyx and flower, and spouted oil lamps. The vertical layout follows the Menachot tractate, page 28 b, tradition: 18 handbreadths, about 3 cubits, to the lamps\' seats. That is a tradition, not a biblical dimension.',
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
    narration:
      'Before the veil stands the altar of incense: 1 cubit long, 1 broad, 2 high, shittim wood overlaid with pure gold, horns of one piece with it, Exodus chapter 30 verses 1 through 3, explicit. Aaron burns fragrant incense on it morning and twilight, chapter 30 verses 7 through 8 and chapter 40 verse 27, explicit. Unlike the burnt offering altar, the text does not say with boards: a solid block is the plain reading. The crown is explicit, chapter 30 verse 3; the scene\'s profiled moulding and almond tree panels are a traditional reconstruction, since the text describes no other ornament. On the Day of Atonement a censer of coals from off the altar before the Lord is carried within the veil, Leviticus chapter 16 verses 12 through 13, explicit. The text does not name that altar, and the scene claims no coals on this one.',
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
    narration:
      'The veil of blue, purple, and scarlet yarn and fine twined linen, with Cherubim skillfully worked into it, Exodus chapter 26 verse 31, explicit, separates the Holy Place from the Most Holy Place, verse 33, explicit. It hangs on 4 gold overlaid pillars with gold hooks, on 4 bases of silver, verse 32, explicit. Access was restricted: the high priest entered the room beyond alone, once a year, bearing blood and a censer of coals, so that he does not die, Leviticus chapter 16 verses 2 and 12 through 15, explicit. Hebrews chapter 9 verses 6 through 8 summarizes: priests enter the first section regularly, but into the second only the high priest goes, and he but once a year. In this explorable model the fabrics are walk through; the text says neither that they block nor that they do not, an exploratory model choice. The boundary is narrated here, not enforced by a wall.',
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
    narration:
      'Behind the veil is the Most Holy Place, the 10 cubit western room; the even split is a derived scene choice. It held the ark of the testimony with the mercy seat and the two Cherubim, Exodus chapter 25 verses 10 through 22 and First Kings chapter 8 verses 6 through 9, explicit. It was entered only by the high priest, once a year, Leviticus chapter 16 verses 29 through 34, explicit; see the previous stop. The room\'s furnishings face the covenant: the ark against the west wall is a majority reconstruction, not explicit.',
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
    narration:
      'The ark of the testimony: 2.5 cubits long, 1.5 broad, 1.5 high, shittim wood overlaid with pure gold inside and out, Exodus chapter 25 verses 10 through 11, explicit. It was carried on poles of acacia overlaid with gold that shall not be taken from it, verses 13 through 15, explicit: the poles stay always in the rings. On its lid, the mercy seat, the two Cherubim of hammered gold spread their wings over the mercy seat, faces toward one another and toward the seat, verses 17 through 20, explicit. God promised to meet with Israel from above the mercy seat, from between the two cherubim, verse 22, explicit. The figures follow the rabbinic tradition of winged figures with childlike faces, the Sukkah tractate page 5 b, and Rashi on Exodus 25 verse 18: kneeling, heads bowed toward the mercy seat, hands joined, and two wings each raised and spread forward so the tips nearly meet above the seat\'s centre. The text gives no figure details; the shaping and size are a labeled reconstruction. An earlier version of this model followed Ezekiel chapter 1 verses 5 through 11, a prophetic vision describing a different context. Contents: at the dedication, nothing was found in the ark except the two tablets of stone, First Kings chapter 8 verse 9, explicit; that is the scene\'s default. Hebrews chapter 9 verse 4 also lists the golden urn of manna and Aaron\'s rod that budded, explicit. This model presents the tension without resolving it; toggle the optional overlay in Scene controls.',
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
    narration:
      'The layout encodes graded access. Everyone: the court. Priests: washing at the laver, and service in the Holy Place. Israel: bringing sacrifices to the bronze altar. And the high priest alone, once a year, with blood, into the Most Holy, Exodus chapter 30 verses 17 through 21 and Leviticus chapter 16, explicit. Hebrews chapter 9 verse 8 reads the standing structure as a sign: the way into the holy places is not yet opened as long as the first section is still standing, explicit. This concludes the tour; the camera returns to the overview; every stop remains inspectable via clicks or the object list.',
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