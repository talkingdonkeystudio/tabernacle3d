# Known Issues — Tabernacle 3D

Honest list of unresolved problems, open questions, and deferred work.
Nothing here is claimed to be fixed unless the implementation log says so.

## KI-1 — Covering stack order is unresolved (DISPUTED)
Scripture lists materials (Ex 26:7–14; 36:13–19) but not their stacking.
The scene's order (goats' hair → rams' skins → tachash → goatskins) is an
inference from Numbers 4:6–11 and is carried as disputed metadata on
every layer mesh (`layerOrderClaim` in the T05 diagnostics). The peel
hook (`setCoveringLayerVisible`) exists and is headless-verified, but
the user-facing labeling/peel UI arrives with T11/T12. Do not upgrade
the order to "verified."
**T11 update (2026-12-14):** the outerCoverings catalog entry states the
dispute explicitly (detail 'theStack': transport order only, "never
claimed as the correct reconstruction") and links the peel UI to T12.
The data-side labeling is done; the interactive peel UI remains T12.
**T12 update (2026-12-14):** the interactive UI shipped — Scene controls
cluster (src/ui/sceneControls.js) with cutaway + five per-layer peel
checkboxes driving setCutawayMode()/setCoveringLayerVisible(), all
headless-verified; the tachash checkbox label itself carries the
"translation disputed — U-11" note, and tour stop 5 states the order
dispute in its narration. The ORDER remains disputed — the UI exposes
the layers, it does not resolve them.

## KI-2 — Tachash translation unresolved
"Badgers' / sealskins / dolphins" — the layer is labeled disputed; no
translation claim is made anywhere in the app.

## KI-3 — Tent position within the court is inferred
~5-cubit west margin (U-4) and altar/basin distances (U-5) are modeling
choices, not Scripture. The scene must keep labeling them inferred.

## KI-4 — Basin size placeholder; lampstand rebuilt on tradition
No dimensions exist in the text for either (U-5, U-10). The BASIN
remains a placeholder (Josephus/Mishnah proportions, labeled inferred).
The LAMPSTAND was rebuilt 2026-12-16 (T18): realistic ANE ornament +
Menachot 28b handbreadth proportions (18 hb = 3 cubits to the lamps'
seats) — tradition/reconstruction, labeled inferred, NOT Scripture
(U-23); the ESV counts (22 cups / 25 calyxes / 22 flowers / 3 pairs /
7 lamps) are explicit and unchanged.

## KI-5 — Ark placement inferred (cherubim facing explicit)
West wall placement (U-7). Majority reconstruction, not explicit. Since
T21 (2026-12-16) the LONG axis runs north–south with the carrying poles
east–west toward the veil — a scene choice matching the reference
reconstruction, still not explicit. The cherubim facing is NOT inferred:
25:20 is explicit ("their faces one to another… toward the mercy seat");
with the long axis north–south they stand at the two N–S ends facing each
other along the axis (neither faces the veil).

## KI-6 — Veil size inferred (implemented per scene choice)
No dimension in text (U-3); the scene assumes the full interior width
and the full 10-cubit board height. T09 (2026-12-14) builds and
headless-verifies exactly that choice (4.572 × 4.572 m plane at
x = −16.002, 4 pillars) — the inference is now implemented and
regression-checked, but remains an inference, not Scripture. The
"clasps" location (26:33) constrains it only loosely.

## KI-7 — Socket dimensions inferred (distribution + total now verified)
The 2-per-frame split and the 100 total are explicit (26:19/21/25;
36:24/26/30; 38:27; veil 26:32); only socket/base DIMENSIONS are inferred
(U-8). No extra sockets beyond the stated count. T09 (2026-12-14)
verified the accounting in the built scene: tent.js checks 96 wall
sockets and veilAndScreen.js builds exactly the 4 silver veil bases
(self-check `socketsBuilt: 4`) — 96 + 4 = 100. There is no separate
veil-socket group; the 4 veil bases ARE the last 4 of the hundred.
Dimensions remain inferred.

## KI-8 — Bar routing inferred
Routing through outside rings is a common reconstruction (U-9); the text
does not describe the corner-frame pass-through.

## KI-9 — No automated test suite (partially mitigated)
Runtime verification so far consists of the production build plus headless
Edge runs with `?selfcheck=1` (WebGL context health, draw stats, framebuffer
pixel samples — results recorded in implementation-log.md, 2026-12-13).
There is no automated test suite and no manual browser interaction testing
yet. T13 will add systematic screenshot verification.
**T10 update (2026-12-14):** the self-check now also covers navigation —
a deterministic 13-leg scripted walk (spawn → court → gate → tent → Holy
Place → Most Holy), two blocked-into tests (altar, fence), and an exit
test with exact camera-state restoration. Two full headless runs produced
byte-identical navigation JSON, so the scripted numbers are reproducible.
Still no automated test runner (checks live inside the app's self-check
mode) and no manual pointer-lock/mouse-look testing in a real browser —
the drag-look fallback path and Esc-release behaviour are untested by
hand. T13 should add a manual interaction pass.
**T13 update (2026-12-14):** the systematic verification pass shipped —
console/error capture with a clean-console assertion, a real probe of the
§4.5 error state, aggregate diagnostics/dimension/orientation/placement
checks, per-view screenshot probes (docs/screenshots/), and a performance
sanity gauge — all recorded in docs/validation-report.md. The MANUAL
interaction pass is still outstanding: pointer-lock feel, drag-to-look,
and Esc-release remain untested by hand (the scripted route exercises the
same code paths deterministically, but human UX is not verifiable head-
lessly). Still open.

## KI-10 — No git repository
Project is not under version control; no commits have been made (none were
requested). Initialize only if asked.
**RESOLVED (2026-12-16):** the project is now under git — `main` on
github.com/talkingdonkeystudio/tabernacle3d. The commit-per-task workflow
(commits carry their verification summaries; see docs/implementation-log.md)
was established during the T16–T21 realistic-reconstruction pass.

## KI-11 — T08 renderer-stat delta under-explained
Adding the Most Holy Place moved headless drawCalls 1192→1193 and triangles
131966→134086 (identical across two full runs — stable, not noise), but a
node-side probe of the built group counts 19 visible meshes / 2940 visible
triangles. Ruled out: frustum culling (all 19 in-frustum at aspects
0.8–1.777), NaN bounding spheres, layer/drawRange/renderOrder tricks, a
single-mesh +2120-triangle explanation (max mesh = 480 tris). The browser-
side delta cannot be decomposed from scene-graph facts. Acceptance for T08
(matchesLayout + toggle hooks) is green and unaffected; treat the anomaly
as an open diagnostic question and revisit during T13's systematic
verification.
**T09 update (2026-12-14):** the veil + door screen added drawCalls
1193→1230 (+37) and triangles 134086→135762 (+1676), with sceneChildren
stable at 12 — identical across two full headless runs, so the T09 delta
is equally stable/reproducible and the same under-explanation applies (the
browser-side delta again exceeds what the built meshes account for). The
T08 node-side probe was an ad-hoc script never kept as a file (there is no
test script in package.json); it was deliberately NOT recreated for T09 —
the self-check data above is the working record. Still open; revisit
during T13's systematic verification.
**T10 update (2026-12-14):** drawCalls 1230 / triangles 135762 /
sceneChildren 12 are UNCHANGED from T09 across two byte-identical runs —
expected, since T10 adds no meshes (collision boxes are plain data in
layout.js; the controller moves the existing camera). The anomaly
therefore did not grow with T10; the T08/T09 deltas remain unexplained.
Still open; revisit during T13.
**T13 update (2026-12-14):** revisited as promised. New fact established
from the three r169 source: `WebGLRenderer.render()` runs
`shadowMap.render()` BEFORE `info.reset()` (WebGLRenderer.js ~1216 vs
~1222), so with autoReset on, `renderer.info` counts the MAIN PASS only —
shadow-pass draws are excluded from every baseline here. That scopes the
anomaly (it is not shadow accounting) but does NOT decompose the T08/T09
deltas. Stability record: 1230/135762/12 has been identical across every
run from T09 through T13 (including the UI-heavy T11/T12), and
sceneChildren stays exactly 12 (13 with one highlight open) — there is no
stray scene content. Full decomposition would require instrumenting the
renderer internals; not attempted. Kept open as a diagnostic curiosity,
downgraded in practical impact.

## KI-12 — No touch controls in walk mode (RESOLVED 2026-12-21, T22)
Spec line 701 asks for touch controls "if practical". T10 shipped
keyboard + mouse only (WASD/arrows + Shift sprint, pointer-lock or
drag-to-look). T22 resolved it: phone viewports get a virtual movement
stick + RUN sprint toggle (src/ui/touchControls.js) folded into the
existing first-person input path, pointerId-aware drag-to-look (a stick
finger never fights the look finger; pointercancel ends a drag), and a
guarded requestPointerLock (iOS Safari has none). Walk-mode object
selection on touch is tap-at-point. Panel layouts were made phone-safe
in the same task: scene controls collapsed by default on phone
viewports, info panel becomes a bottom sheet above the object list,
tour card capped + scrollable (see docs/implementation-log.md,
2026-12-21 entry). VERIFIED under CDP device emulation (portrait
390x844 and landscape 844x390, touch, synthetic pointer events):
stick movement matches the configured speeds exactly, look filter
holds under simulated multi-touch, all panel caps measured. CAVEAT:
NOT verified on real hardware — real finger multi-touch semantics, iOS
Safari specifics, and device frame rate remain untested; a human pass
on a physical phone is recommended before treating touch support as
field-proven.

## KI-13 — Dead META id `tentMiddleBar` + part-id accounting
tent.js's META table DEFINES `tentMiddleBar` (Ex 26:28; 36:33 middle
bar) but never applies it to any mesh — the middle-bar mesh is built
inside `addBar` and tagged `tentBar` instead (tent.js line ~292/341).
Accounting as of T11: 73 `id: '` matches across the seven structures,
72 unique ids DEFINED, 71 APPLIED (unique dead id = `tentMiddleBar`).
The T11 catalog therefore claims 71 part ids (all applied ones) and
excludes `tentMiddleBar` via the boards entry's `partIdsNote`; its
verses and verbatim note remain in the entry's parts list, marked DEAD.
Cleanup options for T13: delete the dead META entry, or re-tag the
middle-bar mesh with it (would change part-level click labels — decide
deliberately, not silently).
**RESOLVED (T13, 2026-12-14) — deliberate decision: RE-TAG.** The
middle-bar mesh now carries its own META entry: tent.js `addBar` gained an
optional meta override and the middle-bar call passes `META.middleBar`,
so part-level clicks on the middle bar show the precise Ex 26:28/36:33
label instead of the generic bar note. objectData's boards entry claims
`tentMiddleBar` (72/72 applied ids; DEAD markers removed; the verbatim
META note unchanged). The verify script's dead-id assertions were flipped
and re-run green (73 notes / 72 defined / 72 claimed). The T11
`firstWinsLookup` self-check assertion (which encoded the dead-id state)
was caught by the headless false-scan and updated to the resolved
lookup. Deletion was rejected: it would churn verified T11 accounting
(verify-script counts, partIdsNote, DEAD-marked note) for zero
user-visible benefit, while re-tagging improves the labels.

## KI-14 — Lev 6:12–13 missing from docs/source-verses/
The perpetual-fire reference (Lev 6:12–13) is cited by the altar META
and the T11 brazenAltar entry ('theFire' detail carries the debt note),
but Leviticus 6 was never extracted into docs/source-verses/ (fetched
set: Lev 16 + 24 only). Debt carried since T06; T13 source sweep must
fetch and verify the passage before the final documentation sync.
**RESOLVED (T13, 2026-12-14):** Leviticus 6 fetched (ESV via biblehub,
23 verses, established format) → docs/source-verses/leviticus-6.md;
6:12–13 read: "The fire on the altar shall be kept burning on it; it
shall not go out. … Fire shall be kept burning on the altar
continually; it shall not go out." — the altar META citation is sound.
All six debt references synced (courtFurnishings header + META note,
objectData brazenAltar, tourContent stop 3, sceneControls ×2); the T11
verbatim-note verify script re-run green after the note-text change.
Source debt is now zero: every passage cited anywhere in the app is in
docs/source-verses/.
