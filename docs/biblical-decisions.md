# Biblical Decisions Log — Tabernacle 3D

Each decision: what was decided, why, and the evidence weighed. Cross-check
against `docs/source-verses/` (ESV, biblehub, 2026-12-13).

## D-1 — Two distinct screens (court gate vs. tent door)
**Decision:** render both; never merge.
**Evidence:** 27:16–17 / 38:18–19 (court gate: 4 pillars, bronze bases, 20-long
screen, 15-cubit side sections, hooks of silver with capitals/fillets overlaid
of silver per 38:19); 26:36–37 / 36:37–38 (tent door: 5 pillars gold-overlaid
acacia, gold hooks, 5 bronze bases). The pillar counts, materials, and bases
differ, so they are different objects. Some scholars equate them (disputed) —
noted, not adopted.
**Correction (2026-12-13, verified against ESV):** an earlier wording here gave
the court gate screen hooks "of gold per 38:19". 38:19 actually reads "their
hooks of silver, and the overlaying of their capitals and their fillets of
silver." Gold hooks belong to the tent-door screen only (26:37; 36:37–38).

## D-2 — Silver socket (base) count reconciliation (100)
**Decision:** 2 sockets per board — EXPLICIT for every wall frame; 40 south
+ 40 north + 16 west (8 frames × 2) + 4 veil = 100.
**Evidence (ESV wording is "bases"; corrected 2026-12-13 against the source
texts):** an earlier version of this entry quoted 26:19 as "twenty sockets
under ten silver sockets" — no such text exists. Actually: 26:19 "forty
bases of silver … under the twenty frames, two bases under one frame for its
two tenons, and two bases under the next frame"; 26:21 (north) "their forty
bases of silver, two bases under one frame, and two bases under the next
frame"; 26:25 "eight frames, with their bases of silver, sixteen bases; two
bases under one frame, and two bases under another frame"; parallels
36:24/26/30 ("under every frame two bases", 36:30). Tenons explicit (36:22).
38:27: "a hundred bases for the hundred talents, a talent a base" for "the
bases of the sanctuary and the bases of the veil" — and 38:28 is about
hooks/capitals/fillets, NOT sockets. So the 96 wall bases are explicit and
the 4 veil bases (26:32) complete the stated hundred: the reconciliation is
arithmetic, not invention. "Forty-two" appears nowhere in ESV; no extra
placements invented.
**T09 verification (2026-12-14):** the built scene matches the
arithmetic exactly — tent.js checks 96 wall sockets and
veilAndScreen.js builds exactly the 4 silver veil bases (self-check
`socketsBuilt: 4`); 96 + 4 = 100 per 38:27. The 4 veil bases ARE the
remaining 4 — there is no separate veil-socket group.

## D-3 — Corner frames joined at top by the first ring
**Decision:** 2 corner boards form one angled frame each; joined at the top
by the first ring, separate beneath.
**Evidence:** 26:22–24 (two boards for the corner, "they shall be two in one
frame"), 36:28–30; 26:25 (one row of sockets for the second board of the
corner = 8 west frames total on 16 bases, 26:25, 36:30).

## D-4 — Frame bars: 5+5+5 + one end-to-end middle bar halfway up
**Decision:** model as stated; routing inferred (U-9).
**Evidence:** 26:26–28, 36:31–33; commentary consensus that bars hold boards
together (Ellicott's) — routing through outside rings is the common
reconstruction, labeled inferred.

## D-5 — Furniture placement order and sides
**Decision:** table north, lampstand south (opposite), incense altar before
the veil, altar at tent entrance, basin between tent and altar.
**Evidence:** 40:22–26, 40:29–30 — all explicit. Distances inferred (U-5).

## D-6 — Ark: tablets default; manna jar + Aaron's rod as optional overlay
**Decision:** default contents = two tablets; overlay adds urn of manna and
Aaron's rod, labeled "per Hebrews 9:4."
**Evidence:** Ex 25:16, 21 (tablets); 1 Kings 8:9 (nothing except tablets);
Heb 9:4 (lists all three); Num 17:10 (rod kept as sign). Both readings are
scriptural; the scene presents the tension honestly instead of choosing one
silently.

## D-7 — Cherubim orientation
**Decision:** two cherubim at the mercy seat's ends, wings up and together,
faces toward each other and down toward the mercy seat.
**Evidence:** 25:18–20, 37:7–9 — "facing one another… the cherubim's faces
toward the mercy seat," wings "overshadowing the mercy seat" — explicit.
Ark placement west wall (U-7) is inferred.

## D-8 — Poles never removed
**Decision:** altar and ark poles remain in rings in the scene.
**Evidence:** 25:15 (ark poles "shall remain in the rings… they shall not be
removed"), 27:6–7 (altar poles on the two sides when carried). Explicit.

## D-9 — Showbread layout
**Decision:** 12 loaves, two rows of six, frankincense on each row, on the
north table.
**Evidence:** Lev 24:5–9 — "two rows of… six loaves… put frankincense on
each row" — explicit. Table "north side" 40:22 explicit.

## D-10 — Covering stack (disputed; labeled inferred in UI)
**Decision:** model four outer shells with peel UI; order: goats-hair tent →
rams' skins → tachash → goatskins; tachash labeled disputed.
**Evidence:** 26:7–14, 36:13–19 (materials explicit, order unstated);
Num 4:6–11 (transport order often used); Biblica Analytica and
BiblicalTraining do not settle it — the scene claims no certainty.

## D-11 — Access restriction modeling
**Decision:** in-app explanations quote Lev 16:1–4, 11–15, 29–34 and
Heb 9:6–8; first-person mode restricts Most Holy Place entry except via a
"high priest (Yom Kippur)" narrative gate.
**Evidence:** explicit texts above.
**T10 amendment (2026-12-14):** the "restricts entry" wording is
superseded by D-14 — the shipped walk mode does NOT physically block
Most Holy entry (the veil is passable); the restriction is carried by
the on-screen help + narration instead. The quoting/explanation half of
this decision stands and is T11's to deliver (info panel for the Most
Holy Place must carry the access explanation, spec T11 action 5).

## D-12 — Scripture text and units
**Decision:** ESV via biblehub; 1 cubit = 0.4572 m via one `CUBIT_METERS`
constant; world units = metres.
**Evidence:** cubit length not in Scripture; 0.4572 m is the standard
reconstruction (inferred, documented).

## D-13 — 1 Kings 8:9 in the cross-reference set
**Decision:** include as labeled cross-reference (ark contents tension),
beyond the specified range.
**Evidence:** needed for D-6; auditability requires the source file —
`docs/source-verses/1_kings-8.md` fetched (T08 docs check 2026-12-13).

## D-14 — Fabric partitions are walk-through; the restriction is narrated
**Decision (T10, 2026-12-14):** in walk mode the gate screen, the
tent-door screen, and the veil are PASSABLE fabric; their pillars, the
tabernacle boards, and all furniture are solid (COLLIDERS in
layout.js). Crossing the veil plane is intended behavior and is
communicated by the on-screen help ("priestly entry — Lev 16:2
boundary") and the self-check narration — not by an invisible wall.
Supersedes the "restricts entry" clause of D-11.
**Reasoning:** (1) the text describes fabric hanging from pillars with
hooks — nothing says the fabric itself blocked a person (it says
nothing either way; the physical behavior is undocumented, so this is
a scene choice, cross-referenced in U-16's family); (2) this is an
EXPLORATORY educational model — a visitor should be able to stand
before the mercy seat and read why only the high priest could;
(3) an invisible wall at a fabric boundary would read as a bug next to
visible, walk-through gate/door screens that behave identically.
**Counterweight kept:** the biblical restriction is real (Ex 30:7-10 -
altar access priest-only; Lev 16:2 - beyond the veil once a year) and
is stated explicitly in the UI and in T11's Most Holy access panel;
the ark/poles/lampstand/table remain physically solid so the room's
furnishings still read as real objects.

## D-15 - Cherubim figure form per Ezekiel 1:5-11; three-tier mercy-seat cover
**Decision (2026-12-14):** the ark cherubim are modeled as humanlike
figures (~0.95c tall): straight legs with cloven calf-like feet, human
hands, and FOUR wings each - two upper wings spread upward to
overshadow the mercy seat, two covering wings hanging down the body
sides. The figure FORM is referenced from Ezek 1:5-11 (human likeness
1:5; four wings 1:6; straight legs with calf-like feet 1:7; human hands
under the wings 1:8; two wings spread above + two covering the body
1:11). The four faces (1:10) and the bronze glow (1:7) are NOT applied:
they describe the prophetic vision, while the ark cherubim are
explicitly GOLD (Ex 25:18) with humanlike heads - a labeled scene
choice. The mercy-seat cover uses a three-tier profile (recessed neck +
full-width slab + inset crown; 0.17c total) so the lid reads visibly
distinct from the ark body; the cherubim stand on the crown tier.
**Reasoning:** (1) the text states position/material/orientation only
(Ex 25:18-20; 37:7-9; 1 Kgs 8:7) - figure size, proportions, and
anatomy are INFERRED (U-18); (2) Ezek 1:5-11 is Scripture's most
detailed description of winged humanlike beings, and the user asked for
the cherubim to be modeled more realistically per it; (3) "of one piece
with the mercy seat" (37:8) is represented by separate meshes - a
labeled scene representation, as with the lampstand (25:36); the
mercy-seat FOOTPRINT 2.5c x 1.5c is explicit (25:17), the tiered
profile is inferred.
**Counterweight kept:** every explicit constraint is honored: pure gold
hammered work, one at each end, wings spreading upward and
overshadowing the mercy seat (25:20; 37:9), faces toward one another
and toward the seat (25:20; 37:9). The form reference is cited in the
UI as "Ezek 1:5-11"; inferred values are labeled in the META notes
(src/structures/mostHolyPlace.js) and the mercy-seat card
(src/data/objectData.js). Full ESV chapter text:
docs/source-verses/ezekiel-1.md (fetched 2026-12-14).

## D-16 - VR mode is an exploration aid: 3DoF stationary viewpoints, no optical calibration
T14 (2026-12-15): the VR mode makes NO biblical claims and adds no
scriptural content of its own - it is a viewing aid over the same scene
and the same userData.biblical / objectData content as the desktop mode
(info panels, labels, refs, certainty badges are reused verbatim). Two
decisions follow from the spec's honesty rules: (1) the Cardboard-style
fallback tracks ORIENTATION ONLY (3DoF) - the viewer stands at fixed
viewpoints (U-19) and teleports between them; no positional/room-scale
tracking exists or is claimed; (2) NO lens-distortion correction is
implemented, because no tested viewer profile exists and inventing optical
calibration values would be a false precision claim. Comfort rules are
binding behavior, not preferences: stationary by default (teleport pads
hidden until the user opts in), teleports user-initiated only and fade-
wrapped, the guided tour never auto-starts in VR. The Most Holy Place
viewpoint stands 0.85 m east of the ark - a viewing position choice, not a
statement about priestly access rules (D-14 governs interpretation; the
VR mode narrates nothing).

## D-17 - Camp entries: the Levite census tension is recorded, not resolved; tribal emblems are not depicted
T15 (2026-12-15) tribal camps (Num 2–4). Two honesty decisions:
(1) NUMBERS 3:39 states 22,000 Levites a month old and upward, while the
three clan lists in the same chapter sum to 22,300 (Gershonites 7,500 —
3:22; Kohathites 8,600 — 3:28; Merarites 6,200 — 3:34). Both figures are
quoted VERBATIM where they occur (scene META notes, objectData cards,
selfcheck census echo). No resolution is offered: not harmonization, not
emendation, not a textual-critical claim — the received-text tension is
recorded as-is, per the project's discipline for numeric discrepancies.
(2) NUMBERS 2 names the division STANDARDS ("by his own standard, with the
banners of their fathers' houses" — 2:2; "the standard of the camp of
Judah..." — 2:3) but never describes their designs or colors. The
traditional tribal emblems (lion for Judah, man for Reuben, ox for
Ephraim, eagle for Dan) are LATER tradition (medieval/rabbinic and
art-historical associations, not biblical text) and are therefore NOT
depicted: each standard is a plain colored banner on a pole, and every
card plus the selfcheck note that the color is a scene choice (U-20).
The camp ARRANGEMENT itself (sides, order, chiefs, censuses, march order,
"camp facing the tent of meeting" 2:2, Levites "in the midst" 2:17,
Levite directions Num 3:23/29/35/38) is EXPLICIT and is honored exactly;
everything spatial is labeled inferred (U-20).
