# Uncertainties and Inferences — Tabernacle 3D

Every item the scene models that the biblical text does not state outright.
The scene UI must surface these labels (explicit / inferred / disputed) per
object, per `biblical-specification.md`.

## U-1 — Covering arrangement and outer skins (DISPUTED)
Ex 26:14 and 36:19 list four outer covering materials: rams' skins dyed red,
tachash (badgers'/sealskins — translation itself disputed), and goatskins;
the goats-hair tent (26:7) sits above the linen tabernacle. The **order and
stacking** of these layers is not stated. Numbers 4:6–11 (transport order:
blue cloth → goatskin → covering of tachash → rams' skins → goatskins top) is
often used to reconstruct stacking, but scholars differ (Biblica Analytica;
BiblicalTraining declines to settle it).
**Scene choice (labeled "inferred" arrangement, "explicit" materials):**
linen cherubim curtain (innermost) → goats-hair tent → rams' skins → tachash →
goatskins (outermost top). Tachash layer labeled "disputed." Peel/reveal UI
exposes each layer; no layer is ever claimed as the correct reconstruction.

## U-2 — Goat-hair drape geometry (partially explicit, arrangement disputed)
Explicit: sixth curtain doubled over at the front of the tent (26:9, ESV:
"the sixth curtain you shall double over at the front of the tent" — the
verse never mentions the door; the door-covering FUNCTION is inferred);
half-curtain overhang at the back (26:12);
one-cubit side overhangs (26:13). Disputed: whether side overhangs hang
outside the boards or fold over the ridge; the exact fold of the doubled
front section. **Scene choice:** overhangs hang outside the boards (inferred);
doubling rendered as a front flap (inferred).

## U-3 — Veil size and door screen placement (inferred)
The veil's dimensions are not stated; it hangs "under the clasps" (26:33).
The gold clasps couple two sets of five 4-cubit linen curtains (26:3–6), so
the curtain set spans 20 cubits from either edge, but where the covering's
edge lies relative to the boards is unstated. **Scene choice (inferred):**
veil spans the full 10-cubit interior width and the full 10-cubit board
height; door screen is the innermost barrier at the east entrance of the
tent. The identification of the 26:36–37 screen with the entrance doorway is
**inferred**; some equate it with the court gate screen (27:16) — the scene
renders both separately and never merges them. **T09 update (2026-12-14,
implemented + verified):** the scene choice is now built — veil plane at
x = −16.002 m, footprint 4.572 × 4.572 m (full 10-cubit width × full
10-cubit board height), 4 pillars on 4 SILVER bases with gold hooks
(26:32; 36:36 materials explicit); door screen 0.1143 m (0.25c) west of
the door plane (−6.858 m), 5 pillars on 5 BRONZE bases (26:37; 36:38
materials explicit). Self-check numbers in implementation-log.md
(2026-12-14).

## U-4 — Tent west margin / interior plan spacing (inferred)
The text fixes the tent at 30×10 and the court at 100×50, but the tent's
position within the court (distances to the gate, walls) is unstated. The
scene uses a ~5-cubit west margin (tent west face ~5 cubits inside the west
wall) — **inferred**, not claimed. **T09 note (2026-12-14):** the veil
(x = −16.002) and door screen are anchored to TENT_ANCHORS — the tent's
own frame — so U-4's margin uncertainty shifts them uniformly with the
whole tent; the interior room divisions (Most Holy 10c west face → veil;
Holy Place 20c veil → door) are measured from the tent's walls and stay
explicit regardless of the court placement.

## U-5 — Altar, basin, lampstand, incense altar positions (explicit + inferred distances)
Explicit: altar "at the entrance of the tent of meeting" (40:29); basin
"between the tent of meeting and the altar" (40:30); table north (40:22);
lampstand south (40:24); incense altar before the veil (40:26). Distances
between them are not stated. **Scene choice (inferred — final values as
implemented in src/config/layout.js):** altar near face 5 cubits east of the
door plane (door x=−6.858 m; near face −4.572 m; center −3.429 m); basin
center midway between door plane and altar near face (x=−5.715 m), keeping
the 40:30 relation (basin between tent and altar); incense altar on the axis
~2 cubits east of the veil plane (x≈−15.088 m); table/lampstand centered in
the Holy Place (x≈−11.430 m) with a 1-cubit gap from the inner wall faces
(z=∓1.143 m: inner faces ∓1.829 ± 1c gap + ½c half-depth). All labeled
inferred in-app. Lampstand shape/size not stated
(inferred seven-branch stand); the branch PLANE is also not
stated — the scene sweeps the branches EAST–WEST because the layout's
north–south reach would breach the inner south-wall clearance (scene
choice, labeled in holyPlaceFurnishings.js META lampBranch). **T09 note
(2026-12-14):** the veil plane this section's incense-altar distance
referenced is now BUILT and verified at x = −16.002 m, so the incense
altar's ~2-cubit-east-of-veil placement (x ≈ −15.088 = veilX + 0.9144)
is measured against a real, self-checked plane — the ~2c distance itself
remains inferred. **T18 note (2026-12-16):** the lampstand's stand-in
proportions (~2-cubit stand) are superseded — the rebuilt scene follows
Menachot 28b tradition (18 handbreadths = 3 cubits to the lamps' seats)
with realistic ornament; see U-23. The lampstand POSITION in this
section (centered in the Holy Place, z = +1.143 m, opposite the table)
is unchanged.

## U-6 — Orientation convention (scene engineering)
Scripture does not prescribe axes. Scene convention: +X = east (gate side),
+Y = up, +Z = south. Facing west from the gate, north is on the viewer's
right. Documented in-app.

## U-7 — Ark orientation in the Most Holy Place (placement inferred;
cherubim facing explicit)
Ex 25–26 do not state which way the ark faces, where it stands, or which way
its long axis runs. The scene places the ark against the **west wall** — the
majority reconstruction (inferred). **T21 scene choice (2026-12-16):** the
LONG axis runs **north–south** while the carrying poles run **east–west** with
their ends toward the veil (1 Kgs 8:8 "before the inner sanctuary" — the
bounded reading in layout.js ARK_POLES); this matches the reference
reconstruction (Fours/tabernacle ark.js) and keeps the explicit ring/pole
geometry (25:12–15): the rings sit on the N/S faces near the E/W corners and
the poles thread them east–west. The cherubim facing is EXPLICIT (25:20:
"their faces one to another; toward the mercy seat shall the faces of the
cherubim be"): with the long axis north–south, the two cherubim stand at the
two N–S ends facing each other along the long axis (the north cherub faces
south, the south cherub faces north); neither cherub faces the veil. (Earlier
wording here had the long axis east–west with the west cherub facing east
toward the veil — superseded by the T21 scene choice; the facing itself was
and remains explicit.) 1 Kings 8:6–9 (Solomon's temple: "nothing there except
the two stone tablets") is cited for the tablets-only default; the manna jar
and Aaron's rod appear only in the Hebrews 9:4 overlay.

## U-8 — Silver socket distribution (explicit) and dimensions (inferred)
The 2-per-frame distribution is EXPLICIT for every wall frame: 40 south
(26:19; 36:24), 40 north (26:21; 36:26), 16 west/corner (26:25; 36:30 —
"under every frame two bases"); tenons explicit (36:22); the 100 total is
explicit (38:27, "a hundred bases for the hundred talents"), completed by
the 4 veil bases (26:32). (Earlier wording here called the distribution
inferred and quoted a non-existent verse text — corrected 2026-12-13.)
**T09 verification (2026-12-14):** the arithmetic is confirmed in the
built scene — tent.js checks 96 wall sockets, veilAndScreen.js builds
exactly the 4 silver veil bases (self-check `socketsBuilt: 4`);
96 + 4 = 100, and no separate veil-socket group exists.
What remains INFERRED: socket/base DIMENSIONS and tenon positions — the
text is silent. Scene choice: silver collars 0.6 × 1.4 × 0.4 cubits
(along × across × height), tenons at ¼/¾ of board width. No extra sockets
are invented.

## U-9 — Bar routing (explicit text, disputed reconstruction)
26:26–28; 36:31–33: 5+5+5 bars plus one middle bar "reaching from end to
end" halfway up — half of 10 cubits = 2.286 m, EXPLICIT. The text does not
say where along the height the 15 side bars sit, nor how the bars (the
middle bar especially) pass the corner frames. **Scene choices (labeled):**
side bars run OUTSIDE the boards at odd-twelfth heights {1,3,5,7,9}/12 ×
wall height (never at half height, so no side bar collides with the
explicit middle bar); the middle bar runs the full 30-cubit length just
outside the SOUTH boards, its ends stopping at the wall span; one ring
mounts at each board center on each bar level. Whether the middle bar
instead wrapped around the corners is disputed and unresolved.

## U-10 - Altar horn height, grating detail, basin/lampstand/incense proportions (inferred)
Horns ~0.5 cubit; grating under the ledge at half height; basin and
lampstand proportions from later tradition (Josephus, MishnahTamid) — all
inferred and labeled in-app. **T18 update (2026-12-16):** the lampstand
portion is rebuilt on Menachot 28b handbreadth proportions (18 hb = 3
cubits to the lamps' seats) — see U-23. **T19 update (2026-12-16):** both
altars are rebuilt (see U-24); the horn heights are now the reference
project's rabbinic-tradition figures — 1 cubit (bronze altar) and 0.45
cubits (incense altar) — superseding the earlier ~0.5-cubit placeholder.
The text is silent on horn height for both altars; the figures are
TRADITION, labeled as such in layout.js comments and the in-app META.

## U-11 — Tachash translation (disputed)
"tachash" rendered "badgers'" (KJV/ESV), "sealskins," or "dolphins" by
different traditions. The scene never claims a translation; the layer is
labeled disputed.

## U-12 — Court hangings spacing (inferred)
Per-side pillar/base counts are explicit (20 S, 20 N, 10 W, 3+3 E sections,
4 gate — Ex 27:10–17; 38:10–19); the 56 hanging subtotal (20+20+10+3+3) and
the 60 total (+4 gate) are derived arithmetic, never stated. Positions are
not stated beyond the gate composition. Scene: posts centered per side span
(`centeredPositions()` in layout.js) — each side divides evenly into
5-cubit segments (100/20, 50/10, 15/3, 20/4), so every post sits 2.5 cubits
in from the span ends; the 4 gate pillars land at z = ±2.5/±7.5.
INFERRED — labeled in the UI.

## U-13 — Board thickness / inner-face offsets (inferred)
The text gives board length and width (10 × 1.5 cubits, 26:16) but says
nothing about thickness. The scene uses 1 cubit (0.4572 m), with inner wall
faces offset inward by that thickness (inner west x=−20.117 m; inner
north/south z=∓1.829 m). Room divisions are measured between outer wall
planes (Most Holy 10 cubits: west face plane → veil; Holy Place 20 cubits:
veil → door), so the room-length figures stay explicit; only furniture
clearances that depend on inner faces inherit this inference. Label:
**inferred**, text silent.

## U-14 — Court post height and all fitting dimensions (inferred)
The text states post counts and the hanging height (5 cubits, 27:9) but says
nothing about post height, base size, shaft radius, capital, fillet, or hook
dimensions. The scene sets posts to the same 5-cubit height as the hangings
(so hangings hang from hooks at their full stated height) and sizes every
fitting proportionally (COURT_POST in layout.js: base r=0.4c × h=0.25c;
shaft r=0.14c; capital r=0.24c × h=0.2c; fillet r=0.17c × h=0.1c; hook
0.22c × 0.12c × 0.14c; hanging inset 0.25c). All INFERRED — labeled in the
UI metadata (court.js META notes reference U-14). **T09 update
(2026-12-14):** the veil and tent-door screen pillars reuse this exact
profile (VEIL / TENT_DOOR_SCREEN in layout.js mirror COURT_POST), so
U-14's inferred dimensions apply to them too; the 0.02 m hook-tip embed
convention and the hookTip offset (shaftR + hook.alongM − 0.02 ≈ 0.144592
m, axis west of the fabric plane so tips touch it) carry over unchanged,
and the screen's 0.25c inset from the door plane follows the hanging-inset
precedent. All still INFERRED.

## U-15 — Court pegs: count, positions, dimensions (inferred; material explicit)
Bronze pegs are EXPLICIT — 27:19 ("all the pegs of the court, shall be of
bronze"); 38:20 ("all the pegs for the tabernacle and for the court all
around were of bronze"); inventoried again at 38:31; pegs appear with cords
in the transport lists (Num 3:37; 4:32). The text gives NO count, positions,
or dimensions for pegs (nor for the tent pegs, which arrive with the tent in
T05). Scene reconstruction: one stake per post (60 court pegs), leaning
against the post base on the court-interior side; length 0.5c, radius
0.06c, tilt 45° (COURT_PEG in layout.js). Count model, positions, and all
dimensions INFERRED — labeled in the UI metadata (court.js META.peg cites
U-15). Whether pegs also fastened cords or the hangings' bottom edges at
intervals along the curtains is not stated and is not modeled.

## U-16 — Walk-mode player parameters and spawn (inferred; text silent)
T10 (2026-12-14) navigation is entirely a modern scene choice — the
master prompt and Scripture say nothing about how a visitor moves
through the scene. Inferred values, all labeled in code comments
(firstPerson.js / main.js headers cite this entry): player collision
radius 0.22 m; eye height 1.65 m (the old tracker draft's "1.7 m" was
never in the spec — the spec only says "cannot pass through solid
boards or furniture"); walk 1.4 m/s, sprint 2.8 m/s; spawn 4 m east of
the gate on the court axis at (26.86, 0) facing west (yaw +π/2); key
bindings W/A/S/D + arrows, Shift sprint, V toggle, F exit, Esc
releases pointer lock. Step-overable-by-design (no colliders): pillar
bases (0.25c high) and the ark poles (two thin rods ~0.3c above the
floor) — a judgment call, not a biblical claim. The self-check route's
detours (altar staircase south, lampstand two-leg, veil side window)
are consequences of the built geometry, not constraints from the text.

## U-17 - Guided-tour camera parameters and flight behavior (inferred; spec silent)
T12 (2026-12-14) guided tour: the 14 STOPS and their order are explicit
(§3.5 of the master prompt), but everything about HOW the tour moves is a
modern scene choice: camera positions/targets per stop (tourContent.js —
interior viewpoints at roughly eye height inside the structure, exterior
elevated; all keep the camera above its orbit target); transition duration
1.6 s ease-in-out-cubic; auto-advance dwell 12 s per stop with pause
freeze; the last stop never wraps (auto-advance pauses there). Flights are
STRAIGHT LINES and are NOT collision-checked — the tour flies a camera,
not a player, so a flight can pass through fabric partitions (consistent
with D-14 walk-through) and even through solid geometry in principle
(no measured case in the shipped poses). User drag during a flight
cancels it (interrupt) and re-enables orbit; exit restores the exact
pre-tour camera state (instant on the V-key/walk-button handoff, animated
on Exit/Escape). All labeled in src/ui/tour.js + src/data/tourContent.js
headers and in the tour card text where it affects interpretation (e.g.
the veil stop's D-14 note).

## U-18 - Cherubim figure geometry (form per rabbinic tradition; inferred)
The text states position, material, and orientation ONLY - two
hammered-GOLD figures at the two ends of the mercy seat, wings spread
upward overshadowing the seat, faces toward one another and toward the
seat (Ex 25:18-20; 37:7-9; 1 Kgs 8:7). Figure size, proportions, and
anatomy are NOT stated - INFERRED. The current build (2026-12-16,
realistic rebuild) follows the RABBINIC TRADITION of winged figures
with childlike faces (Sukkah 5b; Rashi on Ex 25:18): kneeling, heads
bowed toward the mercy seat, hands joined, TWO wings each raised and
spread forward so the tips nearly meet above the seat's centre. The
body is a signed-distance sculpture baked once with marching cubes
(src/structures/arkCherubim.js); the wings are layered feather blades
(194 blades per cherub) along a curved wing bone. Wing-bone tips sit
0.722 m above the seat (measured in the builder diagnostics; the
Sukkah 5b tradition says ~10 handbreadths - a tradition, not a
biblical dimension). Knees stand 2.9/6 handbreadths in from each end
(ARK.detail.cherubKneesM, inferred).

SUPERSEDED (2026-12-14 build): the previous figures followed the
human-like form described in Ezek 1:5-11 (straight legs with cloven
calf-like feet, four wings each - two overshadowing + two covering the
body, human hands). That prophetic vision describes a different
context; the tradition followed now is a labeled choice, and the
change is recorded here and in the META notes of
src/structures/mostHolyPlace.js, the mercy-seat card
(src/data/objectData.js), and tour stop 13 (src/data/tourContent.js).
Full ESV chapter text of the superseded reference:
docs/source-verses/ezekiel-1.md.

The mercy-seat slab is one handbreadth thick per rabbinic tradition
(Sukkah 5a) - the footprint 2.5c x 1.5c is explicit (25:17), the
thickness is NOT stated in the text (inferred value;
ARK.mercySeat.thicknessM). The earlier three-tier cover profile
(recessed neck + full-width slab + inset crown) is superseded by the
slab-in-crown form.

## U-19 - VR mode parameters and viewpoints (inferred; spec silent)
T14 (2026-12-15) VR exploration mode: the SPEC fixes the honesty rules
(3DoF only, no invented lens calibration, stationary default, no forced
motion, tour never auto-started), but every NUMERIC VR parameter is a
modern scene choice with no textual basis: IPD default 0.064 m (typical
adult average; no viewer-specific calibration is offered or claimed);
per-eye FOV 55 deg; gaze dwell 1.2 s + 0.5 s post-action cooldown;
teleport fade 0.22 s per direction; HUD distances (reticle 1.6 m, panel
1.9 m); and the six VIEWPOINT placements (courtyard x=18, altar east +2.6 m,
laver offset (+1.6, +2.0), tent door +1.3 m at the door-screen pillar gap
z=0.46, Holy Place center, Most Holy 0.85 m east of the ark face) - each
chosen clear of solid geometry and facing its labelled subject, and each
asserted inside the court/tent footprint by the selfcheck. Eye height 1.65 m
reuses the walk-mode value (U-16). SBS text sizing (canvas px per meter) is
a readability choice. All constants live in VR_DEFAULTS / VR_VIEWPOINTS in
src/vr/vrMode.js and are adjustable without touching the engine. Real-
device feel (IPD comfort, text size in a viewer, dwell timing) is untested
- see the hardware checklist in docs/vr-compatibility.md.

## U-20 - Camp layout: scale, positions, tent counts, banners (inferred; Num 2 is spatially silent)
T15 (2026-12-15) tribal camps: Numbers 2 is EXPLICIT about the arrangement
(sides — east toward the sunrise / south / west / north; tribal order within
each division — "those to camp next to him"; chiefs; every census number;
division totals 186,400 / 151,450 / 108,100 / 157,600; the grand total
603,550 (2:32); the march order; "facing the tent of meeting on every side"
(2:2)), and Numbers 3 gives the Levite ring directions (Gershon west 3:23,
Kohath south 3:29, Merari north 3:35, priests east 3:38). EVERYTHING
SPATIAL is a scene choice: the text states no distances, no camp
dimensions, no tent shapes/sizes/materials/colors, no tent counts, and no
banner designs. A literal wilderness camp of 603,550 listed men (+ families)
spans kilometers — not renderable at this project's 0.4572 m/cubit fidelity
— so the camp ring is drawn at a SYMBOLICALLY COMPRESSED scale (CAMP.layout
in layout.js: division anchors 54–58 m, Levite ring 31 m, standards 40 m,
spacings 4.6–5.0 m). The tent-count rule max(6, round(census/4000)) is a
readability device, NOT a biblical number (174 tents total). Tent shape
(ridge tent = triangular prism, 3.2 m × 2.34 m × 2.03 m) and the radial
alignment (the alignment DIRECTION is explicit — 2:2 "facing the tent of
meeting"; the tent FORM is not) are inferred. Banner colors are scene
choices; the traditional tribal emblems (lion/man/ox/eagle) are LATER
tradition and are NOT depicted (D-17). WHICH end of each division strip a
given clan occupies (e.g., Judah north vs south end of the east side) is
not stated — the model picks one order and labels it here. Shadows: the
sun's shadow frustum still covers court + tent (±40 m); the Levite ring
casts shadows, the outer tribal clusters mostly fall outside it — a
performance/quality choice, recorded.

## U-21 - Ark realistic-reconstruction details + ark scene effects (inferred)
The 2026-12-16 realistic rebuild of the ark (port of the reference
project Fours/tabernacle's ark.js, adapted to this project; T21 turned the
scene to a north–south long axis with east–west poles — see U-7): the text
names the chest (25:10-11), the crown "molding of gold" (25:11; 37:2), the
rings (25:12; 37:3), the poles (25:13-15; 37:4-5), the mercy seat (25:17;
37:6) and the cherubim (25:18-20) - everything about their SHAPING is
reconstruction. Inferred detail now in
layout.js ARK.detail + ARK_POLES (all labeled INFERRED in the builder
metadata): crown (zer) profile (projection 0.07c, 0.12c below the rim,
0.04c lip above the seat), moulded plinth, framed relief panels with
almond-leaf scrollwork/rosettes, corner pilasters, short leaf feet
(0.14c high, 0.24c footprint), lobed ring plates, palmette-and-almond
seat-border frieze; rings (radius 0.1c, tube 0.024c, centres 0.26c
above the floor, on the N/S faces inset 0.2c from each E/W edge) on short
staples; poles (radius 0.065c) resting in the rings (axis 0.249c),
length/count unchanged (4.5c, 2 - the 1 Kgs 8:8 bounds reading of
U-7/KI-5), running east–west with their ends toward the veil. The
ornament motifs are Ancient Near Eastern plant forms - scene choices,
not biblical claims.

SCENE EFFECTS over the ark (neither in the text, both labeled in the
UI): (1) BLOOD on the mercy seat - the Yom Kippur sprinkling
(Lev 16:14-15, explicit action) rendered as a dried shader stain
between the cherubim's knees (placement/amount not stated); (2) GLOW -
a warm unseen light above the mercy seat (caustic bands on the gold +
raymarched air shafts; src/scene/arkGlow.js), NOT a biblical claim:
the glory (Ex 40:34-35) is not depicted as a lamp. Neither adds a
THREE light or a draw beyond the one additive raymarch box.

## U-22 - Veil cherubim weave: figure style, hues, grid (inferred; text names design only)
The veil's MATERIALS and the fact that cherubim are worked into it are
EXPLICIT (Ex 26:31; 36:35 - "blue, purple, and scarlet yarn and fine
twined linen, with cherubim skillfully worked into it"). Everything
about the PATTERN's appearance is NOT stated: figure style, number,
layout, hues, and border design are all reconstruction - INFERRED.
The 2026-12-16 build (port of the reference project Fours/tabernacle's
cherubimWeave.js, kept intact) renders frontal ancient-Near-Eastern
winged figures in a 3x3 grid with dyed border bands, sacred palms and
lily/pomegranate stalks between them (cf. 1 Kgs 6:29 cherubim + palm
trees; 1 Kgs 7:19 the lily-work), in muted natural-dye tones (indigo
tekhelet, murex purple, kermes scarlet). The figures are WOVEN INTO
the fabric surface (a procedural canvas texture,
src/materials/cherubimWeave.js), NOT sculpted - the text says
"skillfully worked" (needlework), so sculpting would misread it. The
cherubim here are DISTINCT from the ark's mercy-seat cherubim (U-18):
those are hammered gold sculpture, these are textile design. The
tent-door screen keeps the single-color stand-in (26:36 names
needlework but NO cherubim - scope kept honest). The cloth drape
(soft vertical folds + top-edge droop between supports, VEIL.cloth in
layout.js) is also an INFERRED scene choice; fold amplitude is zero
at every support so the hook-tip invariant holds.

## U-23 - Lampstand realistic reconstruction: ornament + handbreadth proportions (inferred; counts explicit)
The lampstand's MATERIAL (pure gold, hammered work, 25:31/36/39; 37:17)
and its explicit COUNTS (25:31-37; 37:17-22) are unchanged: 6 branches
(3+3), 3 cups per branch + 4 stem cups = 22 cups, a calyx under each
pair (3 pairs), 7 lamps. Everything about the ORNAMENT and the
PROPORTIONS is reconstruction. The 2026-12-16 build ports the reference
project Fours/tabernacle's menorah.js geometry into
src/structures/lampstandOrnament.js, adapted to this project's honesty
rules. Two deliberate divergences from the reference are labeled:

1. ESV COUNTS, not the reference's Menachot 28b grouping. The reference
   groups three cups -> one knob -> one flower per column (~9 flowers).
   This scene keeps the PLAIN ESV READING of 25:33-34 - each cup "with
   calyx AND flower" - so every one of the 22 cups carries its own
   calyx + flower mesh (22 cups / 25 calyxes / 22 flowers), and the
   25:35 "calyx under each pair" (3) is rendered as a lobed boss at
   each pair's spring point. The reference's base crown flower is NOT
   built (the ESV flower count must not be inflated by ornament).
2. ORNAMENT MOTIFS are Ancient Near Eastern plant forms (fluted
   almond-blossom cups, five-petalled blossoms, lobed knobs with bead
   rings, hanging leaves, spouted oil lamps, a moulded tripod base on
   leaf-scroll feet) - scene choices/reconstruction, not biblical
   claims. The tripod base follows Rashi on 25:31 (tradition).

The VERTICAL LAYOUT uses handbreadths per the rabbinic tradition
(Menachot 28b: 18 handbreadths = 3 cubits to the lamps' seats; arm
spring points at 8.5/10.5/12.5 hb, arm radii 6/4/2 hb) - a TRADITION,
not a biblical dimension (the text gives NO height; U-10 family). The
spout directions (six outer lamps turn toward the centre, Rashi on
25:37; the middle lamp faces west, Menachot 98b "western lamp") are
also tradition. Branches sweep EAST-WEST (this project's labeled scene
choice; the N-S reach would breach the inner south wall). Gold tongs +
trays ARE kept (25:38; 37:23 explicit - the reference omits them).
Measured footprint/height diagnostics (float32, nearBuilt) are checked
against the declared collider coverage in layout.js
(ornamentReachHb, baseReachM) - containment, not equality, since the
ornament is organic.

## U-24 - Both altars realistic reconstruction: ornament, hearth, firepan (inferred; counts + explicit dims unchanged)
The explicit facts are unchanged: the bronze altar's 5x5x3-cubit
footprint, boards, 4 horns, grating under the ledge, 4 rings, 2 poles,
utensils, perpetual fire (Ex 27:1-8; 38:1-7; Lev 6:12-13; Num 4:8) and
the incense altar's 1x1x2-cubit solid block, 4 horns (count inferred by
analogy 27:2), crown (30:3), 2 rings (30:4; 37:27), 2 poles (30:5),
morning/twilight burning (30:7-8; 40:27). Everything else - ornament
language, sub-structure, fire rendering - is reconstruction. The
2026-12-16 build ports the reference project Fours/tabernacle's
altar.js / incenseAltar.js / incenseOrnament.js geometry and its full
fire chain (src/scene/fireCommon.js, fireVolume.js, fireParticles.js,
fireSmoke.js, fire.js, firewood.js, altarFire.js) plus a new
src/materials/metalWear.js (bronze wear, altar blood, gold wear/patina,
fire bounce), adapted to this project's ESV counts and honesty rules.
Deliberate divergences from the reference, all labeled:

1. ESV COUNTS, not the reference's figures. The incense altar keeps
   the ESV's TWO rings (30:4; 37:27) - ONE centered ring per N/S side
   (ringX = 0) - NOT the reference's four (2 per side at +/-0.3 cubits).
   The bronze altar's utensils keep this scene's 2-of-each count (10
   pieces: pots, shovels, basins, forks, firepans; 27:3 gives no count)
   on the east side, now built with the reference's lathe shapes.
2. HORN HEIGHTS are TRADITION, per the reference's own dimensions.js
   labels: 1 cubit (bronze altar, "rabbinic tradition") and 0.45 cubits
   (incense altar, "smaller than the bronze altar's"). The text is
   silent; U-10 updated accordingly. Horn FORM is the reference's
   square-foot tapered horn rounding into a round, outward-leaning tip.
3. FIRE/LIGHT SCALES to this project's daytime rig. The reference runs
   a night scene with bloom; this scene is daytime with NoToneMapping
   and no bloom. Fire light intensity 105 -> 20, fill 14 -> 5 (decay
   1.5 and distance cutoff kept); coal emissive 10 -> base 2.2 with a
   pulse. Values above 1 clip at display; the ramp is documented in
   altarFire.js.
4. INCENSE FIREPAN + COALS are an inferred scene REPRESENTATION of
   the explicit burning (30:7-8; 40:27): the text does NOT describe a
   firepan, coals, or kindling for THIS altar. The Yom Kippur censer
   coals (Lev 16:12) are NOT claimed to come from this altar - the
   text does not name the source altar. The smoke ribbon (swaying
   thread splitting into wisps) is likewise a representation,
   toggleable ('holyPlace.incenseSmoke').
5. COLLIDERS unchanged: the declared body footprints (layout.js
   COLLIDERS) still govern the walk route; the ledge, net, poles,
   crown, plinth and firepan are non-colliding decorative extensions
   (documented in layout.js comments).
6. fireFlames.js is NOT ported - the lampstand's cone flames shipped
   at ceba8a2 and stay.

Structure notes (all inferred unless marked explicit): bronze altar -
board thickness 0.35c, ledge frame below the rim (top face 2.25c,
tradition), diagonal lattice net from the ledge outer edge to 1.5c
(the halfway position is explicit, 27:5), rings at the net corners on
the pole lines, hearth with ember bed 0.9c below the rim and a cast
top grate 0.18c below the rim, acacia-cored poles showing at the ends.
Incense altar - crown (zer) profiled moulding (astragal/cove/beaded
band/roll), moulded plinth, framed almond-tree panels, friezes with
almond scrolls, bead-and-reel corner rolls, leaf calyces at the horn
feet; the 2-ring adaptation drops the reference's central frieze
rosette and uses single lobed plates (N/S) + single beaded rosettes
(E/W) at ringX = 0. New diagnostics: ledgeBuilt, latticeBars,
latticeRails, measured hornTopM (float32), hearth dims; incense
ornamentBuilt, firePanBuilt, coalsBuilt, measured hornTopM, centerM.
matchesLayout checks measured footprints/heights against layout.js.

## U-25 - Desert floor: terrain relief, ground scatter, camp cloth (inferred; the text is spatially silent on the ground)
The source range never describes the ground, the stones, or the
vegetation of the wilderness - there is no ground description anywhere
in it. Everything the 2026-12-16 desert-floor build adds is scene
engineering (INFERRED): counts, placement, tints, and "species" are
invented; nothing here is biblical data. The build ports the reference
project Fours/tabernacle's ground ecosystem (terrain.js,
groundScatter.js, ground.js, camp.js cloth) adapted to this project's
ESV counts, honesty rules, and daytime rig. Deliberate adaptations,
all labeled:

1. TERRAIN RELIEF (src/scene/terrain.js). A gentle dune field (a few
   tens of cm) that is flat in and immediately around the court (the
   start band keeps the pegs and the gate approach level) and reaches
   full height ~40 m out. The relief is baked into a ground grid
   (src/scene/terrain.js makeGroundGeometry, ~8k tris) so the rendered
   surface and the analytic field (reliefHeight / groundHeight) agree;
   SAND_BASE (-0.02 m) is folded into the grid so groundHeight()
   returns the rendered surface. The court floor stays the flat packed-
   earth plane at y = 0 above it. Grid extent 200 m (4 m cells near,
   8 m mid, 20 m at the edge); the far field's coarse cells deliberately
   alias - nothing stands there.
2. NO LANE/STREET FLATTENING. The reference flattens streets for its
   camp; this camp has no streets. Tents and standards instead stand ON
   the relief: each tent base height is the LOWEST ground under its
   centre and four cloth corners (the reference's tentBaseY), so no edge
   floats (camps.js tentsOnReliefOk audit).
3. GROUND SCATTER (src/scene/groundScatter.js). Seeded, deterministic
   clumped placement (noise masks x distance-from-court density): rocks
   (per-instance shader-shaped stones), pebbles, dry-grass tufts, and
   low scrub (broom/wormwood-like cushions), with per-instance tint
   variation and a wind sway on the vegetation. Per-tile InstancedMesh
   splitting + frustum/box culling so off-screen ground costs no vertex
   work. NO colliders (the walk route is unchanged) and no shadows cast.
   Keep-outs: the bare band round the hangings and pegs, plus the
   tabernacle, the altar + its utensils, the laver, and the camp tents
   (via a SceneManager exclude callback). Each item is verified against
   the keep-outs with its OWN radius at placement (the reference's fixed
   proxy radii can under-size a tuft, which would clip the band), so
   clearOk is a hard guarantee.
4. DROPPED FROM THE REFERENCE (labeled deviations): the trodden paths /
   footprints / blood stains of the reference's ground.js court wear are
   NOT ported; the QUALITY tiers and distance-tier culling are NOT
   ported (this project has no QUALITY config - the frustum/box tile
   culling stays). The loose-pebble span is scaled to this court
   (+/-72/60 m vs the reference's +/-65/55).
5. CAMP CLOTH + STANDARDS (src/structures/camps.js, src/materials/
   desertTextures.js). Tent cloth gains a coarse-weave texture + a faint
   bump; each tent carries a slight tone/scale jitter and contact
   shading baked as vertex colors (deterministic per-clan seeds). The
   standards' banners gain a gentle cloth wave. Banner colors are
   brightened to compensate for the texture's multiplier. All of it is
   scene dressing on top of the explicit Num 2 arrangement (U-20); the
   tribal emblems are still NOT depicted (later tradition, D-17).
6. DAYTIME RIG. No new lights are added; the scatter/foliage materials
   are scene-local (like the fire/glow materials) and carry
   userData.biblical. The scatter self-check block (out.groundScatter)
   asserts terrain flatness/bounds, field-vs-mesh agreement, scatter
   counts/determinism/keep-out/wind, and the camp tents-on-relief audit.
   New objectData entry: desertScatter (one card for all scatter tiles).


## U-26 - Guided tour narration: spoken adaptation, voice, player UI, advance gating (UI choices; the narration text stays faithful to the spec wording)
T25 (2026-12-21) turned the guided tour into a spoken one. The content
rule is unchanged and load-bearing: each stop's `narration` (T25) is a
faithful SPOKEN ADAPTATION of the same `body` text - same claims, same
explicit/inferred/disputed labels, same scripture references (expanded
to spoken form, e.g. "Ex 27:9-19" becomes "Exodus chapter 27 verses 9
through 19"). No new content, no settled-vs-disputed shifts. If `body`
ever changes, `narration` must change with it and the MP3s must be
regenerated (SYNC RULE, recorded in src/data/tourContent.js's header).
The choices below are UI/production choices with no scriptural content:

1. VOICE AND ENGINE. KittenTTS (kitten-tts-nano-0.8, Apache-2.0, runs
   locally, no API), voice Leo (expr-voice-5-m) at speed 1.0 with the
   voice's built-in 0.8 prior; 96 kbps mono MP3, generated once at
   build time (scripts/generate-tour-narration.py) and bundled in
   public/audio/tour/. The voice choice was the user's. The model is
   15M parameters: serviceable but audibly synthetic; re-rendering any
   stop is one command.
2. CARD CONTENT. The tour card shows ONLY the step counter + title +
   narration player (play/pause, seek bar, elapsed/total time), per
   the user's request to remove the text except the title. The body/
   refs text remains in tourContent.js as the honest source and is
   still asserted by the self-check; the T23 Details toggle is retired
   with the text it toggled.
3. ADVANCE GATING (SCENE CHOICE). A stop advances only after its
   narration ends, plus a 2.0 s post-narration beat (POST_NARRATION_
   DWELL_MS) before the next flight begins. The original 12 s dwell
   timer is retained as the FALLBACK whenever audio is missing or
   playback is blocked (headless autoplay, strict browser gesture
   policies), so the tour can never stall. Pause freezes narration and
   beat; Prev/Next/Exit cancel and re-gate immediately.
4. SELF-CHECK DETERMINISM. The advance assertions drive the exposed
   audio element with synthetic media events ('error' -> fallback
   dwell; 'ended' -> beat gating measured at 20 ms vs 60 ms; 'play' ->
   frozen while playing; 'ended'+Pause -> beat frozen), because
   headless has no user gesture and real autoplay there is not
   guaranteed. Real-audio playback was exercised in the user's
   preview-server review, not by headless.
