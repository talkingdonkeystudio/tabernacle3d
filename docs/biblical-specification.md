# Biblical Specification — The Tabernacle of Moses (ESV)

Status: IMPLEMENTED as a living spec — this document is the authority the 3D
scene is built from. Every item carries:

- **Certainty label** — `explicit` (text states it directly), `inferred`
  (consistent with the text but not stated), `disputed` (scholars differ;
  model choice is labeled in the scene and in `uncertainties-and-inferences.md`).
- **Reference(s)** — verse citations checked against
  `docs/source-verses/*.md` (ESV, fetched 2026-12-13).

1 cubit = 0.4572 m (standard reconstruction; not stated in Scripture). All
dimensions in the scene derive from one constant in `src/config/layout.js`.

---

## 1. The Court (Exodus 27:9–19; 38:9–20)

| Item | Dimension | Certainty | Reference |
|---|---|---|---|
| Court enclosure | 100 cubits long × 50 cubits wide | explicit | 27:9, 38:9 |
| Court hangings | 5 cubits high | explicit | 27:9, 38:9 |
| Hangings' posts | 20 south + 20 north + 10 west + 3+3 east flanking the gate (+4 gate) — per-side counts explicit; 56 hanging subtotal and 60 total derived | counts explicit / subtotals derived | 27:10–15, 38:10–15 |
| Posts' bases | 56 hanging + 4 gate = 60 (derived); bronze | count derived / bronze explicit | 27:17, 38:17, 38:19 |
| Posts' hooks / fillets / capitals | hooks of silver; fillets of silver; capitals overlaid of silver | explicit | 27:10–11, 27:17, 38:17, 38:19 |
| Gate screen | 20 cubits long (spans the gate opening) × 5 high; needlework of blue/purple/scarlet + fine twined linen | explicit | 27:16, 38:18 |
| Gate pillars | count of 4 explicit; shaft material NOT stated (scene infers bronze) | count explicit / material inferred | 27:16, 38:18–19 |
| Gate pillar bases | 4 bronze | explicit | 27:16, 38:19 |
| Gate side hangings | 15 cubits each side section × 3 posts each; hooks/capitals/fillets silver | explicit | 27:14–15, 38:14–15, 38:19 |
| Court pegs | bronze; count, positions, and dimensions NOT stated (scene: one inferred stake per post, U-15) | material explicit / count-dims inferred | 27:19, 38:20, 38:31; Num 3:37, 4:32 |
| Court altar position | "at the entrance of the tent of meeting" | explicit | 40:29 |
| Court gate position | east side | explicit | 27:16 (the "way into" the court) |

Court geometry: the 100×50 rectangle, gate centered on the east side. The
15+20+15 = 50 width of the east screen composition matches the court width
exactly (27:16–17, 38:18–19).

Honesty notes on the court (applied to scene metadata too):

* The **post total is 60** — derived arithmetic (56 hanging: 20+20+10+3+3,
  plus 4 gate); neither the subtotal nor the total is stated anywhere in
  Exodus 27–38. Per-side counts are explicit.
* **Shaft material.** South/north pillars read bronze on the literal reading
  of 27:10 / 38:10 ("its twenty pillars and their twenty bases were of
  bronze"), a reading with a known exegetical difficulty; the west (27:12;
  38:12), east sections (27:14–15; 38:14–15), and gate (27:16; 38:18–19) do
  not state shaft material at all — bronze there is inferred by consistency.
* **Silver, not gold, at the gate.** The gate screen's hooks, capital
  overlaying, and fillets are silver (38:19); all court pillars are filleted
  with silver (27:17; 38:17). Gold hooks belong only to the tent-door screen
  (26:37; 36:37–38). See D-1.
* **Spacing inferred (U-12).** Each side span divides evenly into 5-cubit
  segments (100/20, 50/10, 15/3, 20/4), so the scene places one post per
  segment center — 2.5 cubits in from each span end.
* Court pegs are bronze (27:19; 38:20) — explicit.

## 2. The Bronze Altar (Exodus 27:1–8; 38:1–7)

| Item | Dimension | Certainty | Reference |
|---|---|---|---|
| Altar | 5 × 5 × 3 cubits (L × W × H) | explicit | 27:1, 38:1 |
| Horns | 4 corners, one piece with altar | explicit | 27:2, 38:2 |
| Overlay | bronze | explicit | 27:2, 38:2 |
| Grating (bronze net) | 4 bronze rings at corners; set "under the ledge," net extending halfway down | explicit | 27:3–5, 38:4–5 |
| Poles | acacia, bronze-overlay, through rings, on the two sides | explicit | 27:6–7, 38:6–7 |
| Hollow with boards | yes | explicit | 27:8, 38:7 |
| Utensils | pots, shovels, basins, forks, fire pans — all bronze | explicit | 27:3, 38:3 |

Horn height is not stated; modeled small (≈0.5 cubit) — **inferred**.
Grating ring placement: modeled on the upper edge — **inferred**.

## 3. The Bronze Basin (Exodus 30:17–21; 38:8)

| Item | Dimension | Certainty | Reference |
|---|---|---|---|
| Basin + stand | bronze, from the mirrors of the ministering women | explicit | 30:18–19, 38:8 |
| Size | not given | — | — |
| Position | between tent of meeting and altar, for washing | explicit | 40:30 |

No dimension is stated anywhere; the scene uses a placeholder (modeled as a
bronze bowl on a footed stand) labeled **inferred**.

## 4. The Tent Structure (Exodus 26; 36)

| Item | Dimension | Certainty | Reference |
|---|---|---|---|
| Boards | acacia, 10 high × 1.5 wide, tenon joints | explicit | 26:15–16, 36:20–23 |
| Board count | 20 south + 20 north + 6 west + 2 corner (8 west frames total) | explicit | 26:18–20 (20/20/6 + 2 corner), 36:23–27 |
| Silver sockets | 2 per board: 40 + 40 + 16 + 4 = 100 | 2-per-board EXPLICIT for all wall frames (ESV "bases": 26:19; 26:21; 26:25; 36:24; 36:26; 36:30); 100 total explicit (38:27); 96 wall + 4 veil (26:32) sums to it | 26:19, 26:21, 26:25, 36:24, 36:26, 36:30, 38:27 |
| Bars | 5 + 5 + 5, one "middle bar" running end to end "halfway up" | explicit | 26:26–28, 36:31–33 |
| Bar rings | on boards | explicit | 26:29, 36:34 |
| Inner veil | blue/purple/scarlet/fine linen, cherubim; 4 acacia pillars gold-overlaid; gold hooks; **4 silver bases** | explicit | 26:31–32, 36:35–36 |
| Door screen | blue/purple/scarlet/fine linen needlework; 5 acacia pillars gold-overlaid, gold hooks; 5 bronze bases | explicit | 26:36–37, 36:37–38 |
| Tent length/width | 30 × 10 interior (from curtain lengths and board counts) | explicit (derived) | 26:2 (28×4 curtains + 2×1 cubit overhang), 26:18–20 |

Board widths: each board 1.5 cubits. South side: 20 boards × 1.5 = 30 cubits.
West end: 6 boards × 1.5 = 9, plus 2 corner boards angled = 10 across.

## 5. The Coverings (Exodus 26:7–14; 36:13–19) — arrangement DISPUTED

| Layer | Material | Dimensions | Certainty |
|---|---|---|---|
| 1 (innermost) | Linen curtains with cherubim | 10 × (28 × 4); two sets of five coupled by 50 gold clasps + 50 blue loops | explicit |
| 2 | Goats' hair curtains (tent over tabernacle) | 11 × (30 × 4); two sets coupled by 50 bronze clasps + 50 loops | explicit |
| 3 | Rams' skins, dyed red | — | explicit (material); placement **disputed** |
| 4 | Tachash skins ("badgers'"/sealskins — translation disputed) | — | **disputed** — no claim of certainty in the scene |
| 5 (outermost) | Goat hair (again) | — | explicit (listed in 26:14, 36:19); order vs. tachash disputed |

Drape geometry (explicit dimensions, disputed arrangement):
- Sixth goat-hair curtain doubled over at the front of the tent (26:9):
  the doubling is **explicit**, but the verse never mentions the door —
  the door-covering function (scene: over the door screen of 26:36–37) is
  **inferred**; **disputed** how the doubling is folded.
- Half-curtain overhang at the back (26:12) — **explicit**.
- One-cubit side overhangs (26:13) — **explicit**, whether they hang outside
  the boards or over the ridge is **disputed**.

The scene models the five-layer stack (linen cherubim → goats' hair →
rams' skins → tachash → top goats' hair) with a peel/reveal UI; every layer
is labeled **inferred** arrangement, **explicit** materials, **disputed**
order of the outer skins. See `uncertainties-and-inferences.md` U-1.

## 6. Holy Place Furniture (Exodus 25; 26:31–33; 37; 40:22–26)

| Item | Dimension | Position | Certainty |
|---|---|---|---|
| Table of showbread | 2 × 1 × 1.5 cubits | **north** side, outside the veil | explicit: 25:23–28, 37:10–16; placement 40:22 |
| 12 loaves | two rows of six; frankincense on each row | explicit | Lev 24:5–9 |
| Lampstand (7 lamps) | not dimensioned | **south** side, opposite the table | explicit: 25:31–40; placement 40:24 ("south side"); "opposite" inferred from 40:24 pairing |
| Altar of incense | 1 × 1 × 2 cubits; horns one piece; gold rings under the molding | **before the veil** | explicit: 30:1–6, 37:25–28; placement 40:26 |
| Ark | 2.5 × 1.5 × 1.5 cubits | Most Holy Place | explicit: 25:10–15 |
| Ark poles | acacia + gold, remain in the rings forever | explicit | 25:13–15 |
| Mercy seat | 2.5 × 1.5, pure gold | explicit | 25:17, 37:6 |
| Cherubim | two, hammered gold, one at each end, wings up, facing each other and the mercy seat | explicit | 25:18–20, 37:7–9 |

## 7. Veil (Exodus 26:31–33; 36:35–36)

| Item | Dimension | Certainty |
|---|---|---|
| Material | blue, purple, scarlet, fine twined linen; cherubim of skillful work | explicit |
| Pillars | 4 acacia gold-overlaid, gold hooks, silver bases | explicit |
| Size | "under the clasps" — no explicit dimension | **inferred**: full width across the 10-cubit interior, full height of the 10-cubit boards (see `uncertainties-and-inferences.md` U-3) |

## 8. Access Restrictions (Leviticus 16:1–4, 11–15, 29–34; Hebrews 9:6–8)

- Only the high priest enters the Most Holy Place, once a year (Yom
  Kippur), with blood — Lev 16:2–4, 11–15, 29–34; Heb 9:7. **explicit**.
- Priests serve regularly in the first compartment — Heb 9:6. **explicit**.
- Nadab and Abihu died drawing near before the Lord — Lev 16:1. **explicit**.
- The scene's "access restriction" explanations quote these texts verbatim.

## 9. Ark Contents (Exodus 16:32–34; 25:16, 21–22; Hebrews 9:4; Numbers 17:10; 1 Kings 8:9)

- The tablets (testimony) are the ark's primary contents — Ex 25:16, 21;
  1 Kings 8:9 ("nothing there except the two stone tablets"). **explicit**.
- Hebrews 9:4 additionally lists the golden urn of manna and Aaron's budding
  staff — explicit in Hebrews, but 1 Kings 8:9 conflicts with their presence
  at Solomon's time. The scene defaults to tablets only, with the urn/rod as
  an **optional overlay** labeled "per Hebrews 9:4."

## 10. Orientation Conventions (scene engineering, not Scripture)

- +X = east (gate), +Y = up, +Z = south. Facing west from the gate, north is
  on the viewer's right. Documented in `uncertainties-and-inferences.md` U-6.
- The tent's long axis runs east–west; the tabernacle interior runs 30 cubits
  east–west with the Most Holy Place at the west end (10 cubits), Holy Place
  the remaining 20 — explicit from 26:33 (veil location) and board counts.

## 11. Cross-Reference Chapters (beyond the specified range)

Fetched for auditability and labeled cross-references only: Exodus 16 (manna),
28 (breastpiece/ephod), 29 (consecration), 35 (Sabbath/craftsmen), 37
(furnishings — in range 35–40), Numbers 17 (Aaron's rod), 1 Kings 8:9 (ark
contents). None of these drive geometry except where cited above.
