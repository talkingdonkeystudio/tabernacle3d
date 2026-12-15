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
**Counterweight kept:** the biblical restriction is real (Ex 30:7–10 —
altar access priest-only; Lev 16:2 — beyond the veil once a year) and
is stated explicitly in the UI and in T11's Most Holy access panel;
the ark/poles/lampstand/table remain physically solid so the room's
furnishings still read as real objects.
