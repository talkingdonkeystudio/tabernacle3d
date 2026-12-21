# Task Tracker — Tabernacle 3D

Status vocabulary (honest, per master prompt): NOT_STARTED → IN_PROGRESS → BLOCKED → IMPLEMENTED → VERIFIED.
A task is VERIFIED only when its acceptance check has actually run and passed. Never mark ahead of reality.

Last updated: 2026-12-21 (T00–T13 ALL VERIFIED — project complete; T14 VR mode IMPLEMENTED pending real-hardware verification — see docs/vr-compatibility.md; T15 tribal camps VERIFIED 2026-12-16 — green selfcheck run; T16 ark realistic rebuild VERIFIED 2026-12-16; T17 veil cherubim weave VERIFIED 2026-12-16; T18 lampstand realistic ornament VERIFIED 2026-12-16; T19 both altars realistic rebuild VERIFIED 2026-12-16; T20 desert floor realism VERIFIED 2026-12-16; T21 ark orientation N–S VERIFIED 2026-12-16; T22 mobile support VERIFIED 2026-12-21 under device emulation — real-phone pass recommended, see KI-12; T23 compact tour card on phones + content em-dash cleanup VERIFIED 2026-12-21; T24 scene controls collapse on tour start (phones) VERIFIED 2026-12-21 under device emulation)

| Task | Scope | Depends on | Status | Acceptance check |
|---|---|---|---|---|
| T00 | Source extraction + 7 deliverable docs | — | VERIFIED | 19 ESV chapter files exist; verse-count script matches all chapters 100% (run 2026-12-13); all 7 docs present |
| T01 | Scaffold: Vite + Three.js, index.html, layout.js, SceneManager, self-check harness | T00 | VERIFIED | `npm run build` passes; self-check runs headless and reports scene/controls ready |
| T02 | Materials catalog with `userData.biblical` metadata | T01 | VERIFIED | `catalogIsValid()` true for all 17 materials at T02; expanded to 19 in T07 (fineFlourBread + frankincense) and re-verified green 2026-12-13; every mesh material has refs + certainty |
| T03 | Court: 60 posts, 60 bases, 60 pegs, 5 hangings, gate screen | T02 | VERIFIED (2026-12-13) | Self-check: `postsBuilt.total:60`, `basesBuilt:60`, `pegsBuilt:60`, `hangingsBuilt:5`, `gateScreen.pillars:4`, `matchesLayout:true`; build passes; headless Edge run clean |
| T04 | Tent frame: 48 boards, 96 sockets, 16 bars, corner joins | T03 | VERIFIED (2026-12-13) | Build passes; headless self-check: boardsBuilt 20+20+6+2=48, socketsBuilt=96, barsBuilt 5+5+5+1=16, middleBarHeightM=2.286, ringsBuilt=252, matchesLayout=true |
| T05 | Coverings: 5-layer stack (linen → goats' hair → rams' skins → tachash → goatskins), clasps, tent pegs/cords | T04 | VERIFIED (2026-12-13) | Self-check: linen 10 strips + 50 gold clasps; goat-hair 2 roof + 2 overhang + front flap + back + 50 bronze clasps; 3 outer shells × 4 meshes (steps 0.16002/0.32004/0.48006 m); 22 pegs + 22 cords; door plane open below flap (bottom 3.429 m, width 0.9144 m — INFERRED U-3); reveal hook hides/restores + unknown key rejected; matchesLayout:true |
| T06 | Court furnishings: bronze altar (+horns, fire logic), bronze grating, laver + altar utensils, gate hangings complete (verify) | T03 | VERIFIED (2026-12-13) | Self-check: altar 2.286×2.286×1.3716 m (5×5×3c) + 4 corner horns (top 1.6002 m), grating band half-height-up + 4 rings + 2 poles, utensils 2 each (bronze), ONE laver (rim 0.3429 m) midway door↔altar (gaps 0.8001/0.8001 m), fire hook hides/restores + default on; matchesLayout:true; court/tent/coverings regression green. Scope wording reconciled — see Notes |
| T07 | Holy Place furnishings: showbread table + 12 loaves (north), 7-lamp lampstand (south), gold incense altar | T04 | VERIFIED (2026-12-13) | Self-check: table 0.9144×0.4572 m footprint, tabletop 0.6858 m, legs 4/rings 4/poles 2, loaves 12 (2 piles × 6), frankincense piles 2, rimFit reported (not asserted), utensils 2 each; lampstand 6 branches/22 cups/25 calyxes (3 pair)/22 flowers/7 flames/2 tongs/2 trays, height 0.9144 m; incense altar 1×1×2c, horns 4 (top 1.07442 m), molding, rings 2, poles 2; flames+smoke hooks hide/restore + diag flips; matchesLayout:true (court/tent/coverings/furnishings regression green); build passes; headless clean. See Notes |
| T08 | Most Holy Place: Ark, mercy seat, cherubim, poles; optional manna jar / Aaron's rod overlay | T07 | VERIFIED (2026-12-13) | Self-check: ark footprint 1.143×0.6858 m, height 0.6858 m (2.5×1.5×1.5c), center (−19.3167, 0), molding + 4 rings (h 0.13716 m, x-offset ±0.3429 m), 2 poles (line z ±0.370332, axis y 0.13716, west end −20.0025 clears wall / east end −17.9451 clears veil — 1 Kgs 8:8 bounds pass); mercy seat 1.143×0.6858 m, top 0.73152 m; 2 cherubim facing each other (west +x / east −x), 4 wings overshadow seat (25:20); tablets 2 default-visible (1 Kgs 8:9), manna urn + Aaron's rod built but hidden (overlay OFF); arkContentsHook hide→show→hide flips overlayVisible + overlayDefaultVisible stays false; matchesLayout:true (court/tent/coverings/furnishings/holyPlace regressions green); build passes; headless clean. See Notes |
| T09 | Veil + tent-door screen (blue/purple/scarlet, twisted linen, gold-thread embroidery; 5 pillars) | T04, T08 | VERIFIED (2026-12-14) | Self-check: veil plane at x −16.002 (4.572 × 4.572 m footprint), 4 pillars on 4 SILVER bases, 4 gold hooks, 0 capitals/fillets (26:32 names none — honest omission); screen at x −6.9723 (0.1143 m inside door plane −6.858), 5 pillars on 5 BRONZE bases + capitals/fillets; socketsBuilt 4 → 96 wall + 4 veil = 100 (38:27) RESOLVED; cutaway hides exactly the 5 coverings subgroups, all cutawayHook checks true; drawCalls 1230 / triangles 135762 / sceneChildren 12; matchesLayout:true; all regressions green. See Notes |
| T10 | Navigation: orbit + first-person with collision against collider list | T01 | VERIFIED (2026-12-14) | Two byte-identical headless runs: scripted route walks spawn (26.86,0) → court → east gate → tent → door-screen gap → Holy Place (showbread/lampstand detour) → veil side window → Most Holy; all route booleans true (`entered`, `gateCrossed`, `enteredTent`, `holyPlaceReached`, `crossedVeil`, `mostHolyReached`, `routeCompleted`, `fenceOk`); blocked-into-altar test stops after 28 steps, clearance 0.227 m (≥ radius 0.22); blocked-into-fence test stops at clearance 0.223 m; exit block all true (`exited`, `fpOff`, `posRestored`, `quatRestored`, `controlsBack`); T09 baselines unchanged (drawCalls 1230 / triangles 135762 — no new meshes); on-screen help present (spec line 706). See Notes |
| T11 | Info panels + objectData.js (refs, certainty badges, click-to-inspect) | T06–T08 | VERIFIED (2026-12-14) | objectData.js fully rewritten from META ground truth: 19 entries (15 §3.4 minimums + tablets/mannaUrn/aaronsRod Ark-contents entries + text-only priestlyGarments); all 73 panel-relevant META notes verbatim (verify script, 0 failures); 71/71 applied part ids claimed (tentMiddleBar dead, excluded); first-wins lookup (gateScreen→gate entry; courtPostBase→courtyard); infoPanel.js = raycast click w/ 6px drag threshold + 19-button accessible object list + Box3Helper highlight + <details> panel + Escape close; headless: objectCount 19, listButtons 19, open→13 children w/ Box3Helper, text-only entry→12 children no highlight, Escape closes, state restored; T10 baselines unchanged (drawCalls 1230 / triangles 135762 / children 12 / materials 19 valid / all hooks true) |
| T12 | Guided tour (14 steps, camera paths, narration cards) | T11 | VERIFIED (2026-12-14) | 14 stops in §3.5 order (titles asserted against spec wording; every stop: body + refs + valid entryIds + pose); camera transitions ease-in-out 1.6 s driven by tour.update(dt) (SceneManager.onFrame after controls.update; self-check drives fixed dt); highlight per stop via 'tourHighlight' Box3 union (13th child); card UI Prev/Pause/Next/Exit + auto-advance dwell 12 s (scene choice, U-17); drag-cancel interrupt; FP handoff guard (start exits walk mode; V/walk-button exit instantly first); exit restores exact pre-tour camera (pos/target 1e-6), scene back to 12 children; restart works (not trapped); deferred toggle UI shipped (cutaway + 5-layer peel + fire + flames + smoke + Heb 9:4 overlay — all hooks re-driven via checkbox wiring, defaults restored); headless: stopOrderMatchesSpec, walkOk 0→13, nextDisabledAtEnd, prevWorks, autoAdvance, pause frozen, interrupt, exit restore, restartOk, all toggles true; T10/T11 baselines unchanged (drawCalls 1230 / triangles 135762 / children 12 / materials 19 valid / all hooks true / infoPanel green) |
| T13 | Validation, testing, and final handoff (spec actions 1–11; scope wording corrected — see Notes) | T00–T12 | VERIFIED (2026-12-14) | Build passes (24 modules); final headless run on the final build: T10 baselines unchanged (drawCalls 1230 / triangles 135762 / children 12 / materials 19 valid), T11 firstWins + lifecycle green, T12 tour green; new T13 block ALL true — consoleClean (0 console.error/uncaught), errorState probe (on-page div shown for a synthetic error), allDiagnosticsMatch (7 builders), explicitDimsAll (court 100×50c centered; tent 30c = 20c holy + 10c most holy; altar 5×5×3c), orientationAll (gate east +X, north −Z), placementAll (laver between door and altar 40:30; table/lampstand inside Holy Place, opposite 26:35; incense altar before the veil 30:6; ark in Most Holy 25:22), perf 7.9 ms/frame SwiftShader sanity, responsiveAll (resize tracked + restored exactly), priorBlocksAll; KI-13 RESOLVED (middle bar re-tagged `tentMiddleBar`; 72/72 ids claimed; verify script green), KI-14 RESOLVED (Lev 6 fetched ESV + 6 debt refs synced); 3 screenshots captured + per-view pixel probes (court 16 / cutaway 21 / ark 37 unique colors); README.md launch instructions + docs/validation-report.md written. See Notes |
| T14 | Google Cardboard-style VR exploration mode (WebXR preferred; side-by-side + 3DoF device-orientation fallback) | T00–T13 | IMPLEMENTED — pending real-hardware verification (NOT VERIFIED; desktop/headless emulation cannot verify VR per spec) | Two paths in src/vr/vrMode.js: WebXR immersive-vr (local-floor, rig-based teleport, magnet/tap = select) preferred; Cardboard-style fallback = scissor/viewport SBS halves + two eye cameras (IPD 0.064 m default, U-19) + DeviceOrientationEvent 3DoF head tracking (pure math in src/vr/orientation.js, W3C composition); recenter; fullscreen where available (restriction-tolerant); Exit VR (HUD button + DOM bar + session end); gaze dwell 1.2 s with filling-ring indicator + instant look-away cancel; stationary by default (teleport pads hidden until "Move" on; 6 viewpoints); teleport wrapped in 0.22 s fades (no forced motion/shake); tour NEVER auto-started (entering VR exits an active tour/FP instead); canvas-texture info panels reuse userData.biblical + objectData; unsupported hardware → plain-language explanation, never a crash; permission-denial/fullscreen-restriction/session-end/visibility/resize paths handled; exit restores orbit controls + exact camera state; scene stays 12 children outside sessions (all VR objects transient); SceneManager gained a renderOverride hook only (engine untouched). Headless evidence: out.vr selfcheck block (capabilities, pure-math known vectors, eye params, viewpoint sanity, test-mode session: pads hidden / dwell progress+cancel+fire / teleport landing / recenter / teardown restore / unsupported-no-crash / tour-not-auto-started) + node pure-math run ALL PASS. NOT verified: real WebXR headset session, real gyroscope SBS view, Cardboard lens fit (NO lens-distortion correction is implemented or claimed — no tested viewer profile exists, U-19/D-16). Docs: docs/vr-compatibility.md |
| T15 | Tribal camps around the tabernacle (Numbers 2 arrangement: four divisions + Levite ring) | T00–T14 | VERIFIED (2026-12-16 — green selfcheck run; the in-progress verification was completed by the ark-rebuild session's full run, camps block ALL true) | Explicit (Num 2 ESV, docs/source-verses/numbers-2.md): sides — east toward the sunrise Judah/Issachar/Zebulun (2:3–9, total 186,400, FIRST), south Reuben/Simeon/Gad (2:10–16, 151,450, SECOND), west Ephraim/Manasseh/Benjamin (2:18–24, 108,100, THIRD), north Dan/Asher/Naphtali (2:25–31, 157,600, LAST); chiefs + every census verbatim; total 603,550 listed (2:32); Levites NOT listed (2:33) and "in the midst of the camps" (2:17) with directions from Num 3 (Gershon west 3:23, Kohath south 3:29, Merari north 3:35, priests east 3:38); "camp facing the tent of meeting on every side" (2:2) honored — tents aligned radially. INFERRED (U-20): ALL spatial values — symbolically compressed ring (division anchors 54–58 m, Levite ring 31 m, standards 40 m), ridge-tent shape, tent-count rule max(6, round(census/4000)) = readability device (174 tents), banner colors scene choices, tribal emblems NOT depicted (later tradition, D-17). New: src/structures/camps.js (16 merged clan meshes + 4 standards = 8 meshes; the 13th direct scene child), CAMP constants in layout.js, 5 materials (24 valid, +5 inferred refs:[]), 9 objectData entries (19→28: 4 division cards, 3 Levite clan cards, priest card, text-only overview), sceneControls "Tribal camps" checkbox (default ON, setCampsVisible hook), out.camps selfcheck block (census echo hardcoded from the ESV text, geometry audits, toggle hook, part-id lookups). Deliberate assertion updates (KI-13 precedent): ip.objectCount 19→28, finalSceneChildren 12→13; vrMode.js/vr-compatibility.md wording synced. D-17: the 22,000 (3:39) vs 22,300 clan-sum tension recorded verbatim, never resolved. |
| T16 | Ark realistic rebuild: gold-overlaid chest (crown/plinth/panels/pilasters/feet/rings/poles), SDF kneeling cherubim, mercy-seat blood + glow scene effects (reference: Fours/tabernacle ark.js + arkGlow.js, adapted to this project's E–W axis + honesty rules) | T00–T15 | VERIFIED (2026-12-16) | Headless geometry test: 12 meshes, 201,372 tris, no NaN vertices, matchesLayout true, wingsOvershadowSeat true, wingTipHeightAboveSeatM 0.722; META-verbatim 11/11; npm run build green; FULL headless selfcheck (Edge 159 headless + SwiftShader, 10.6 s): consoleClean 0 errors (blood/glow/shaft shaders compile), mostHoly.matchesLayout true, ark footprint 1.143×0.6858 / height 0.6858 / center (−19.3167, 0), feetBuilt 4, poleWestEnd −20.0025 clears wall / poleEastEnd −17.9451 clears veil (1 Kgs 8:8), bloodStainBuilt true, glowSurfacePatched 3, cherubim 2 / wings 4 / featherBlades 388 / facesEachOther / tips overshadow seat, sceneChildren 14, perf 9.28 ms/frame SwiftShader sanity, t13.allDiagnosticsMatch + priorBlocksAll true, camps + VR blocks ALL true; only the five intended falses. Docs: U-18 rewritten (tradition form; Ezekiel-style build superseded, recorded), U-21 added (reconstruction + scene effects); objectData ark/mercySeat cards + tour stop 13 synced; cherub form = rabbinic tradition (Sukkah 5b; Rashi on 25:18), a labeled choice — the text gives no figure details. |
| T17 | Veil cherubim woven into the needlework + folded cloth (reference: Fours/tabernacle veil.js + cherubimWeave.js — cherubim WOVEN into the fabric per Ex 26:31, not sculpted; adapted to this project's 10c×10c veil + honesty rules) | T00–T16 | VERIFIED (2026-12-16) | New src/materials/cherubimWeave.js (port of the reference's procedural woven-cherubim texture: TH=3 thread pixelation + plain-weave pass; veil config {10×10c, ppc 160, 3×3 figures, border, seed 53}); new materials.veilNeedlework (cherubim map + linen bumpMap, catalog 24→25 recorded not asserted, refs Ex 26:31/33/36:35 INFERRED pattern); VEIL.cloth constants in layout.js; veilAndScreen.js veil plane → subdivided folded cloth (180×16 = 5,760 tris, folds + top droop between supports, fold amplitude ZERO at supports so the hook-tip invariant holds, measured footprint + new diagnostics clothGrid/cherubimWoven/hookTipsTouchCloth, nearBuilt 1 µm float32 tolerance). Headless geometry test (stubbed materials): matchesLayout true, no NaN, hook contact re-derived at all 4 pillar lines, folds present, pillar z's on grid vertices. npm run build green. FULL headless selfcheck (Edge headless + SwiftShader, first attempt): consoleClean 0 errors (1600×1600 canvas generates clean), materials 25 catalogValid true, veilScreen.matchesLayout true, cherubimWoven + hookTipsTouchCloth true, clothGrid 180×16, footprint 4.572×4.572, drawCalls 1246 (unchanged — one draw), triangles 342,704 (+5,758), sceneChildren 14, perf 12.39 ms/frame SwiftShader sanity, pixelSample 19 colors, t13.allDiagnosticsMatch + priorBlocksAll true, camps + VR + tour ALL true; only the five intended falses. META-verbatim 1/1. Scope kept honest: door screen keeps needleworkMixed (26:36 names needlework but NO cherubim); court gate screen untouched. Docs: U-22 added (weave style/hues/grid inferred; distinct from ark cherubim U-18); objectData veil card + KNOWN LIMITATIONS + META synced; tour stop 11 already accurate. |
| T18 | Lampstand realistic reconstruction: ornament (tripod base, semicircular arms, fluted almond cups, hanging leaves, spouted oil lamps) + Menachot 28b handbreadth proportions (reference: Fours/tabernacle menorah.js, adapted to this project's ESV counts + honesty rules) | T00–T17 | VERIFIED (2026-12-16) | New src/structures/lampstandOrnament.js (port of the reference's handbreadth geometry primitives — lathe/sculpt/leafGeo/whorl/beads/fillet; gavia cup, perach blossom, kaftor knob, spouted lamp, ArmCurve, tripod base — grouped one geometry per ESV-counted part: 6 branches / 22 cups / 22 calyxes / 3 pair-calyxes / 22 flowers / 7 lamps + merged body; returns MEASURED extents + exact seatHeightM). LAMPSTAND in layout.js reworked to hb proportions (heightM 3c = 18 hb seats, armRadiiHb [6,4,2], ornamentReachHb 0.65, baseReachM); collider box derives E–W from (armRadiiHb[0]+ornamentReachHb)×hbM, N–S from baseReachM. holyPlaceFurnishings.js builds one mesh per counted part (new lampBowl META + part); flames → one cone per lamp spout; footprintM MEASURED (nearBuilt 1 µm); matchesLayout checks seat==heightM + footprint CONTAINMENT within declared coverage (organic ornament — no equality assertion). Headless geometry test (stubbed materials): 20/20 PASS, 87 lampstand meshes + 14 flame meshes, no NaN, no missing metadata, matchesLayout true. npm run build green (35 modules). FULL headless selfcheck (Edge headless + SwiftShader, first attempt): consoleClean 0 errors, materials 25 catalogValid true, holyPlace.matchesLayout true, lampstand 6/22/25/22/3/7/7, seatHeightM 1.3716, footprint x 1.005 / z 0.390 m, drawCalls 1252 (+6), triangles 464,908 (+122,204), sceneChildren 14, perf 9.81 ms/frame SwiftShader sanity, holyPlaceHooks flames+smoke all true, t13.allDiagnosticsMatch + priorBlocksAll true, navigation routeCompleted true, tour + camps + VR ALL true; only the five intended falses. META-verbatim 8/8. Two reference divergences labeled: ESV per-cup calyx+flower counts (not Menachot 28b ~9-flower grouping; base crown flower NOT built) + gold tongs/trays kept (25:38; 37:23 — reference omits). Docs: U-10 lampstand clause + U-23 added; objectData lampstand card + tour stop 9 synced. |
| T19 | Both altars realistic rebuild: bronze altar of burnt offering (ledge + diagonal lattice + hearth/grate + raymarched perpetual fire) and altar of incense (crown zer moulding + almond-tree ornament + firepan/coals/smoke) (reference: Fours/tabernacle altar.js / incenseAltar.js / incenseOrnament.js + full fire chain, adapted to this project's ESV counts + honesty rules) | T00–T18 | VERIFIED (2026-12-16) | New fire chain src/scene/{fireCommon,fireVolume,fireParticles,fireSmoke,fire,firewood,altarFire}.js (port of the reference's raymarched fire: volume + particles + smoke ribbon + ember bed + top grate + hearth + firewood + light rig; createAltarFire returns a Group with userData.fire/update(elapsed)/colliders; createIncenseSmoke returns {mesh,update,dispose}); new src/materials/metalWear.js (addBronzeWear/addAltarBlood/addGoldWear/addGoldPatina/addFireBounce shader patches); new src/structures/incenseOrnament.js (crown/plinth/panels/friezes/corner rolls/horn calyces, grouped per part, 2-ring adaptation at ringX=0). layout.js ALTAR + INCENSE_ALTAR rewritten to the reference-traditional dims (bronze: 0.35c boards, ledge top 2.25c TRADITION, diagonal net ledge→1.5c explicit-halfway, square-foot 1c horns TRADITION, hearth bed 0.9c below rim + grate 0.18c below rim, acacia-cored E–W poles; incense: 0.45c horns TRADITION, ringY/ringZ per reference, hornX inset); COLLIDERS unchanged (declared body footprints; ledge/net/poles/crown non-colliding decorative extensions). courtFurnishings.js rewritten (merged board/horn/lattice/ring meshes; builder-local 'altar-bronze' clone patched with wear+blood+fireBounce; utensils lathe-built 2-of-each on the east side; updateFire driver). holyPlaceFurnishings.js incense section rewritten (seven merged tagged meshes per part kind sharing one 'incense-altar-gold' clone; firepan lathe + 8 coals w/ vertex-color glow patch; smoke ribbon raycast-off; updateFx(elapsed) wired through SceneManager after updateAltarFire). Headless geometry test (stubbed materials): ALL PASS — court census 26 meshes (boards 1 + ledge 1 + horns 1 + grating 1 + rings 1 + poles 2 + fire 5 + utensils 10 + laver 4), holyPlace 152 meshes, no NaN, no missing metadata, matchesLayout true both; hornTopM measured (bronze 1.8649 = H−5mm+1c+tip; incense 1.1266). npm run build green (44 modules). FULL headless selfcheck (Edge headless + SwiftShader, first attempt): consoleClean 0 errors (fire shaders compile), materials 25 catalogValid true, furnishings.matchesLayout true (boards 4 / horns 4 / ledge / latticeBars 168 / rails 20 / rings 4 / poles 2 / hornTopM 1.8649 / hearth grateTop 1.2893 + bed 0.9601 + inner 1.966 / utensils 2-of-each), fireHook all true default-on, holyPlace.matchesLayout true (horns 4 / crown / ornament / rings 2 / poles 2 / firepan + 8 coals / hornTopM 1.1266 / smokeVisible), holyPlaceHooks flames+smoke all true, drawCalls 1171 (−81 — merged meshes outweigh the new fire chain), triangles 569,520 (+104,612 — fire chain + ornament), sceneChildren 14, perf 10.9 ms/frame SwiftShader sanity, t13.allDiagnosticsMatch + priorBlocksAll true, navigation routeCompleted true, tour + camps + VR ALL true; only the five intended falses. META-verbatim 19/19. Reference divergences labeled: ESV counts win (incense 2 rings CENTERED per N/S side, not the reference's 4; utensils 2-of-each kept) + horn heights labeled TRADITION (1c / 0.45c — the reference's own labels) + fire light scaled to this project's daytime no-bloom rig (intensity 105→20, fill 14→5, coal emissive 10→2.2) + incense firepan/coals are an INFERRED scene representation (text describes no firepan/coals/kindling for this altar; Lev 16:12 censer coals NOT claimed to come from it) + fireFlames.js not ported (lampstand cone flames stand). Docs: U-10 horn clause updated + U-24 added; objectData brazenAltar + incenseAltar cards synced; tour stops 3 + 10 synced; dimensions CSV rows updated. |
| T20 | Desert floor realism: terrain relief + ground scatter (rocks/pebbles/dry-grass tufts/low scrub) + camp cloth & terrain dressing (reference: Fours/tabernacle terrain.js / groundScatter.js / ground.js / camp.js, adapted to this project's ESV counts + honesty rules) | T00–T19 | VERIFIED (2026-12-16) | New src/scene/terrain.js (relief field + GROUND_GRID + reliefHeight/groundHeight + makeGroundGeometry ~8,192 tris; SAND_BASE −0.02 baked into the grid so groundHeight() meets the rendered surface; flat in/around the court, full dunes ~40 m out; extent 200 m, 4/8/20 m cells), src/scene/groundScatter.js (seeded 1907 clumped placement — noise masks × distance-from-court density; rocks per-instance shader-shaped + pebbles + grass tufts + broom/wormwood scrub; per-tile InstancedMesh + frustum/box culling; wind sway; NO colliders, no shadows cast; keep-out band + SceneManager exclude callback for tabernacle/altar+laver/camp tents; each item verified with its OWN radius → clearOk a hard guarantee), src/materials/desertTextures.js (sand + tent-cloth canvas textures). camps.js: tents + standards stand ON the relief (tentBaseY lowest-under-centre-and-4-corners rule), per-tent cloth tint/scale jitter + contact shading as vertex colors (deterministic per-clan seeds), tentPositions + tentsOnReliefOk diagnostics, banner wave geometry. SceneManager: terrain ground mesh replaces the flat plane, _addGroundScatter after _addCamps (15th direct scene child), render-loop wind/cull driver. materials.js: groundSand sand map, campTentFabric cloth map + bump + vertexColors, banners brightened + cloth map. objectData: desertScatter card (29 entries) + campsOfIsrael reworded. Headless geometry test (stubbed materials): ALL PASS — terrain grid/mesh/field agree (mesh baked from grid exactly, groundHeight exact at nodes), camps tentsOnReliefOk + 174 tentPositions + deterministic, scatter counts/determinism/keep-out/y-rule/wind all green. META-verbatim 4/4. npm run build green (47 modules). FULL headless selfcheck (Edge headless + SwiftShader, first attempt): consoleClean 0 errors (rock/foliage shaders compile), sceneChildren 15 (+1 scatter), drawCalls 1191 (+20 visible scatter tiles), triangles 1,908,066 (instanced scatter ~28k items), materials 25 catalogValid (unchanged — scatter materials scene-local), groundScatter.allOk true (11 diagnostics: flatInCourt/reliefPresent/reliefBounded/groundMatchesField/scatterCounts/scatterTotal/scatterClearOk/scatterTiles/scatterDeterministic/windDriver/campTentsOnRelief), camps.matchesLayout true (tentsOnRelief), t13.allDiagnosticsMatch + priorBlocksAll true, navigation routeCompleted true (scatter has no colliders — walk route unchanged), tour finalSceneChildren 15, infoPanel objectCount 29; only the five intended falses. Deliberate assertion updates (KI-13 precedent): sceneChildren 14→15, objectCount 28→29. Reference divergences labeled: trodden paths/footprints/blood stains NOT ported, QUALITY tiers + distance culling NOT ported, keep-outs adapted to this court, loose-pebble span scaled, NO lane/street flattening (tents stand on the relief). Docs: U-25 added; objectData desertScatter card + campsOfIsrael synced. |
| T21 | Ark orientation: long axis N–S with the carrying poles E–W toward the veil (reference: Fours/tabernacle ark.js orientation, adapted to this project's ESV counts + honesty rules) + tour stop 13 camera so the whole ark is in frame | T00–T20 | VERIFIED (2026-12-16) | Orientation is a SCENE CHOICE (U-7 — the text never states it), grounded in the reference + the 1 Kgs 8:8 bounds reading; the explicit 25:20 cherub facing preserved along the long axis (north cherub faces +z/south −z, facesEachOther). Native rebuild in mostHolyPlace.js (NOT a group rotation): chest/seat footprints 2.5c along Z × 1.5c along X, ornament builders called with swapped dims, poles E–W at z = ±0.6205 (ringZ = L/2 + poleLineOffsetM), cherub groups renamed cherubNorth/cherubSouth, urn moved to x = −0.42c + rod re-laid along Z (both would overflow the narrower X extent), BLOOD_FIELD + east-run detail kept (object space = world space), centre.x = −19.5453 (0.5c inferred west clearance to the new narrow face). layout.js ARK/ARK_POLES comments + collider footprint swap; arkOrnament.js frieze cherub-feet keep-out flipped to the N/S ends; arkCherubim.js header note; arkGlow.js ARK_BOX swap; objectData.js ark cards synced (META-verbatim 11/11). Tour stop 12 target → −19.55; stop 13 pose → pos [−16.3, 1.7, 1.5] / target [−19.55, 0.55, 0] — east of the pole ends (x ≈ −17.945), tilted down; SHOT_PRESETS.ark mirrors it; vrMode.js mostHoly viewpoint derived from ARK (0.85 m east of the new east face). Verification: headless geometry test ALL PASS (footprints/centring, rings inset 0.2515 < 0.3429, poles thread both rings + clear N/S faces, pole ends match formula, cherub facing, wings overshoot seat 0.722 m, contents fit); pose harness — OLD stop-13 pose clips both pole ends (max \|ndc\| 2.15), new pose blocked 0 / missed 0 / outside 0 with margin max \|ndc\| 0.77 at 16:9 AND 4:3; grep clean of stale cherubWest/East + old coords. npm run build green (47 modules). FULL headless selfcheck (Edge headless + SwiftShader, first attempt): consoleClean 0 errors, sceneChildren 15, drawCalls 1191 (unchanged), triangles 1,912,362 (+4,296 ornament — informational), materials 25 catalogValid, mostHoly.matchesLayout true (footprint 0.6858 × 1.1430, centre −19.5453, poles [−20.0025, −17.9451], clearsWestWall + clearsVeil, cherub north/south facing + facesEachOther + wingsOvershadowSeat), arkContentsHook all true, groundScatter.allOk + camps.matchesLayout true (T20 intact), t13.allDiagnosticsMatch + priorBlocksAll + responsiveAll true, navigation mostHolyReached + routeCompleted, VR viewpoint tests green with the derived viewpoint, tour walkAllStops/toggles/exit/restart green; only the five intended falses. Walk route crosses the pole lines east of the pole ends (poles deliberately not collided). Docs: U-7 rewritten (orientation clause) + U-21 orientation wording; this log + tracker synced. |
| T22 | Mobile support: phone panel layouts + touch walk controls (virtual stick + drag-look + sprint toggle); resolves KI-12 | T00–T21 | VERIFIED (2026-12-21, under device emulation; real-phone pass recommended) | New src/ui/viewport.js (isTouchPrimary/isNarrowViewport/isPhoneViewport: narrow <=700px OR coarse+height<=500px; touch vs narrow orthogonal) + src/ui/touchControls.js (116px stick, 34px throw, dead zone, RUN sprint latch -> fp.touch). firstPerson.js: stick folds into the existing keyboard path in step() (collision/resolver/self-check untouched); pointerId-aware drag-look + pointercancel + guarded requestPointerLock (iOS Safari has none); touch sensitivity 0.0045 vs mouse 0.0032. main.js: TOUCH_UI branch (touch HUD hint, no key hints on walk button, fp-help never on touch, no click-to-capture). infoPanel.js: phone bottom sheet above the list (cap min(42vh, space), min 140px, scrollable); list buttons 32vh cap + bigger targets; walk-mode tap-to-select at the tap point on touch. sceneControls.js: collapsed by default on phone viewports, 52vh cap + scroll when opened, 17px checkboxes. tour.js: 42vh card cap + scroll, bigger buttons. index.html: viewport-fit=cover + touch-action manipulation. Box-sizing fix: scene-controls root + tour card border-box (card was 30px wider than its cap; 396px on a 390px screen). Verification: build green (49 modules); verify-object-data PASSED; dash-scan src/ 77 hits ALL pre-existing untouched files (0 in new/modified); FULL headless self-check green with desktop numbers bit-identical to T21 baseline (drawCalls 1191, triangles 1,912,362, sceneChildren 15, consoleClean 0, navigation routeCompleted, t13 all blocks true); browser-harness CDP emulation 390x844@3x touch: boot state, walk cycle, stick 0.700m/0.5s walk + 1.400m sprint (exact speeds), pointerId look filter (+0.225 rad per 50px), tap-select + sheet geometry (366px wide, 354px cap), list 32vh cap, controls 52vh cap, tour 42vh cap all measured; landscape 844x390@3x: caps apply + everything fits (first pass FAILED width-only breakpoint -> fixed with isPhoneViewport()); desktop regression unchanged (keyboard HUD, controls open, no stick, 560px card). CAVEAT: synthetic pointer events under emulation + fp.step() driven directly (hidden-tab RAF throttle); NOT verified on real hardware (multi-touch semantics, iOS specifics, device frame rate). Docs: this log + tracker + KI-12 + README synced. |
| T23 | Compact tour card on phones (user report: the card still blocked the view) + content em-dash cleanup of the 9 pre-existing violating files | T22 | VERIFIED (2026-12-21, under device emulation; real-phone pass recommended) | tour.js: phone viewports get a COMPACT card by default (narration -webkit-line-clamp 2, refs 1) + a Details toggle (aria-expanded; hidden on desktop) expanding to 45vh + scroll; state resets on start(), preserved across stops; bottom slot raised to 60px on phones (no overlap with the collapsed object-list bar; measured card bottom 784 <= bar top 792); short TOUCH viewports get a 1-line clamp + 40vh cap scoped to coarse pointers (first pass used a bare (max-height: 500px) query, which capped a 424px-tall DESKTOP window's card - caught and fixed). Desktop unchanged (uncapped, bottom 12, no toggle, 560px). Cleanup: string-literal-aware rewrite of 77 spaced em-dashes (state machine identical to dash-scan.mjs; comments untouched; wording unchanged) across objectData 45, holyPlaceFurnishings 12, mostHolyPlace 8, tourContent 6, courtFurnishings 2, materials 1, fireCommon 1 (GLSL), groundScatter 1, veilAndScreen 1; structures<->objectData duplication preserved (spot-checked); comment em-dashes untouched (holyPlaceFurnishings 132->120). Verification: build green; dash-scan 0 hits exit 0 (was 77); verify-object-data ALL CHECKS PASSED; FULL headless self-check green, desktop numbers bit-identical to baseline (drawCalls 1191, triangles 1,912,362, sceneChildren 15, consoleErrors 0, tour cardAtBottom/counterOk/walkOk true, t13 all true); emulation 390x844@3x: compact 204px (was 354px cap, -42%), clamp truncating (body 43px box vs 121-184px content), toggle expand/collapse/aria/label, preserved across stops, reset on restart, raised slot measured; landscape 844x390@3x: 156px (40vh) fits; desktop 754x424: classic uncapped. CAVEAT: synthetic input under emulation, not real hardware; clamp effect measured by box height, not pixels. Docs: this log + tracker + README + SERVER-NOTES synced. |
| T24 | Scene controls collapse when the guided tour starts on phones (user report: an opened cluster sits over the scene for the whole tour) | T22, T23 | VERIFIED (2026-12-21, under device emulation; real-phone pass recommended) | sceneControls.js: the tour-start button handler collapses the <details> cluster when the tour ACTUALLY starts (onStartTour() returned true) on phone viewports (isPhoneViewport(), the T22 composite); desktop keeps the user's open/closed state; the cluster stays re-openable mid-run; collapses again on every restart. No tour.js/main.js changes; the self-check drives tour.start() directly and is untouched. Verification: build green; verify-object-data ALL CHECKS PASSED; dash-scan 0 hits; FULL headless self-check green with desktop numbers bit-identical to baseline (drawCalls 1191, triangles 1,912,362, sceneChildren 15, consoleErrors 0, navigation routeCompleted + posRestored, t13 all blocks true, tour green incl. cardAtBottom/walkOk/restartOk); emulation 390x844@3x touch: collapsed at boot (T22 default), open -> start -> collapsed, tour active + card 'stop 1 of 14', re-open works mid-tour, restart collapses again; landscape 844x390@3x same; desktop 1280x800 fine pointer: stays open across tour start, closed state preserved. CAVEAT: synthetic input under emulation, not real hardware. Docs: this log + tracker synced. |

## Notes
- One task at a time, in dependency order. Keep the app runnable after every task.
- Do not commit unless asked (no git repo exists yet).
- T04 detail (VERIFIED 2026-12-13): boards 48 (20 south + 20 north + 6 west + 2 angled
  corner); sockets 96 (2/board, EXPLICIT 26:19/21/25; 36:24/26/30; +4 veil in T09);
  bars 15 + 1 middle bar at half height 2.286 m (26:28; 36:33); rings 252 derived
  (one per board per bar level + 2 corner joins, U-9); corner boards joined at top at
  first ring (36:29, D-3 interpretation).
- T05 detail (VERIFIED 2026-12-13): stack is linen tabernacle → goat-hair
  tent → rams' skins → tachash → goats' hair — order DISPUTED (U-1), Num
  4:6–11 transport order only. The 26:9 doubled sixth curtain: door-covering
  FUNCTION INFERRED (U-3) — the verse never mentions the door — fold
  DISPUTED (U-2). Tent pegs/cords 22 + 22 (bronze explicit 38:20;
  count/dims INFERRED U-15). Peel hook `setCoveringLayerVisible()` verified
  headlessly; UI in T11/T12.
- T06 scope wording reconciled (2026-12-13): the original scope line said
  "bronze lattice altar" and "sea + 10 basins". Neither matches explicit
  tabernacle text: (1) the bronze grating/net belongs to THE altar itself
  (27:4–5 — one altar, not two); (2) "sea + ten basins" is Solomon's TEMPLE
  imagery (1 Kgs 7:23–39; 2 Chr 4:6) — the tabernacle laver is ONE bronze
  bowl + ONE bronze foot (30:17–21; 38:8 — explicit singular), placed
  between the tent door and the altar (40:30 — explicit relation; exact
  midpoint inferred U-5). The plural "basins" in the scope wording maps to
  the altar UTENSILS' basins (27:3 — explicitly plural). "Gate hangings
  complete" was already satisfied by T03's gate screen; T06 verified
  presence only.
- T06 detail (VERIFIED 2026-12-13): hollow altar = 4 side boards, 0.25c
  thickness INFERRED (joinery/open top not described); horns tapered square
  frusta ~0.5c INFERRED (U-10 — text silent); grating band runs from HALF
  HEIGHT (explicit 27:5) up to the ledge underside, 10 bars/side + thickness
  INFERRED; rings at pole-line corners (offsets inferred); 2 poles 10c long
  (count inferred from plural + one per side); utensils 2 each, placement
  inferred; fire default ON (Lev 6:12–13 perpetual — explicit) with
  `setAltarFireVisible()` hook (UI in T11/T12). NOTE: Lev 6 is not yet in
  docs/source-verses/ (fetched set: Lev 16 + 24) — add in a docs sweep.
  (RESOLVED T13: leviticus-6.md fetched 2026-12-14, KI-14 closed.)
- T07 detail (VERIFIED 2026-12-13): table north (40:22 explicit), 2×1×1.5c
  (25:23–24 explicit); handbreadth rim = 1/6-cubit convention (derived), rim
  height INFERRED; loaves 12 explicit (25:30; Lev 24:5) — Lev 24:6 says "two
  piles, six in a pile", the two-ROW rendering is INFERRED (builder labels
  tightened post-first-verification; build + headless re-run green, identical
  numbers). Lampstand south (40:24 explicit), shape/size INFERRED ~2c
  (U-5/U-10); branches sweep EAST–WEST because the layout's N–S reach (1.72c)
  would breach the 1.5c inner south-wall clearance — scene choice, labeled
  (U-5 note added). 7 flames = 6 branch tops + 1 stem top (scene
  representation of the 25:31/36/39 "one piece" unity). Incense altar on the
  axis ~2c east of the veil (relation explicit 40:26, distance INFERRED U-5);
  solid acacia core (30:1 lacks the 27:8 "with boards" wording — plain
  reading); horns "of one piece" explicit, count 4 INFERRED by analogy
  (27:2); rings 2 EXPLICIT per 30:4/37:27 — direct text check 2026-12-13
  (KJV/NKJV/ASV/ERV/WEB/YLT/BSB/Douay-Rheims all read "two rings"; no
  manuscript variant found) so NO uncertainty entry was added. Materials
  17→19 (fineFlourBread + frankincense). Lev 6 still pending the docs
  sweep. (RESOLVED T13 — see T06 note.)
- T08 detail (VERIFIED 2026-12-13): ark against the WEST wall with long axis
  (2.5c) along X and poles east–west (U-7; cherubim orientation explicit
  25:20 → D-7: west cherub faces east toward the veil, they face each
  other). (Orientation superseded by T21 2026-12-16 — long axis now along
  Z with the cherubim facing along it; poles still east–west, see T21/U-7.)
  4 rings EXPLICIT (25:12; 37:3 — two per side); pole COUNT 2 INFERRED — the
  two rings per side are collinear, so one pole passes through both on its
  side (mirrors the 27:6–7 altar precedent); 4 separate poles would be
  geometrically impossible. Pole length INFERRED within the 1 Kgs 8:8 bounds
  (Solomon's-temple context — bounds only, documented in layout.js ARK_POLES).
  Cherub figures stylized/inferred; "of one piece" with the mercy seat (37:8)
  handled as a scene REPRESENTATION of scriptural unity. Contents: tablets
  default-visible (1 Kgs 8:9); manna urn + Aaron's rod as a Hebrews 9:4
  overlay only (D-6), hidden by default, toggle via setArkContentsOverlayVisible().
  Diagnostics: overlayDefaultVisible = builder fact (false); contents.
  overlayVisible = current state (hook-updated). Tablets use a builder-local
  stone material (19-key catalog has no stone key — precedent: incense smoke).
  Translucent veil plane marker stayed until T09 (removed 2026-12-14 when
  the real veil was built); travel coverings (Num 4:5–6) not depicted —
  META note only. Verification gotcha: --virtual-time-budget
  hangs under SwiftShader with the continuous rAF loop (~900 slow frames);
  the known-good headless invocation omits it (self-check runs on first frame).
- T09 detail (VERIFIED 2026-12-14): veil + screen built in ONE file
  (veilAndScreen.js, 440 lines) but as separate subgroups — never merged
  (D-1). Needlework reuses the existing `needleworkMixed` material
  (catalog stays at 19 — no new keys); cherubim NOT sculpted (needlework
  worked into fabric is beyond the flat-plane stand-in; builder KNOWN
  LIMITATIONS). Veil pillars get NO capitals/fillets — 26:32/36:36 name
  only pillars, hooks, bases (honest omission, META). Screen pillars
  mirror the court.js profile exactly (U-14 dims inferred). Pillar axes
  stand hookTip (≈0.144592 m) west of the fabric plane so hook tips touch
  it; both sets face east. Cutaway hides exactly the 5 coverings subgroups
  (the goat-hair front flap lives inside coverings.goatsHairTent, so 5
  suffice); full UI wiring in T11/T12. Veil/screen collider boxes DEFERRED
  to T10 (COLLIDERS header note). Lev 6 docs debt still open. (RESOLVED
  T13 — see T06 note.)
- T10 detail (VERIFIED 2026-12-14): collision.js = pure axis-separated slide
  resolver (strict-`<` circle-vs-AABB contact, X-first) + player constants
  (radius 0.22 m, eye 1.65 m, walk 1.4 m/s, sprint 2.8 m/s — SCENE CHOICES,
  U-16). firstPerson.js = pointer-lock + drag-look controller; step(dt) pure
  and deterministic so the self-check's fixed-dt scripted walk is frame-rate
  independent. COLLIDERS 14 → 27 boxes (lampstand footprint, gate/veil/
  screen pillars); bases (0.25c) and ark poles are step-overable by design
  (no colliders). FABRIC PASSABILITY: gate screen, tent-door screen and veil
  are walk-through; their pillars/boards/furniture are solid — communicated
  via on-screen help + narration (Lev 16:2 boundary), see D-14. Verification
  gotcha: headless `--dump-dom` races the first-frame self-check; retry loop
  (≤4 attempts, unique --user-data-dir each) checking for the SELFCHECK
  marker. Touch controls NOT implemented — spec line 701 says "if practical";
  recorded honestly in known-issues (KI-12).
- T11 detail (VERIFIED 2026-12-14): objectData.js FULL REWRITE from the
  seven META tables (ground truth). 19 aggregate entries; schema kept
  {id,name,partIds,dims,materials,function,refs,certainty,detail[]};
  helpers CUBIT_METERS/cubits()/m() re-declared (layout.js does not export
  them). Header comment REVISED: the old "both aggregate entries reference
  the shared id" wording is wrong — final data has ONE courtyard aggregate
  carrying courtPostShaft (both META labels quoted verbatim in its detail).
  gateScreen claimed by TWO entries (dedicated FIRST = first-wins click
  target; courtyard SECOND = highlight union). laverService companion entry
  DROPPED — washing service folded into the laver entry ('theWashing'
  detail). priestlyGarments TEXT-ONLY (partIds [] — no garment meshes exist;
  grep-verified) and the only entry whose refs are NOT a META union (Ex
  28:2–4; 29:5–6; Lev 16:4 — all in docs/source-verses/). tabernacleBoards:
  dead tentMiddleBar excluded from partIds + `partIdsNote` field added; its
  verses Ex 26:28/Ex 36:33 + DEAD-marked verbatim note kept in the parts
  list, and both verses added to the entry refs union (the middle-bar MESH
  is tagged tentBar under this entry — a deliberate, commented deviation
  from strict part-union discipline). T11 action 5 = mostHolyAccess detail
  INSIDE the veil entry (Lev 16:2/4/12–13/14–15/17/29/34 + Heb 9:6–8 quotes
  + D-14 scene note); action 6 = arkContents detail in arkOfTheTestimony
  (tablets default 1 Kgs 8:9; manna urn + Aaron's rod per Heb 9:4 hidden
  overlay, tension presented not resolved; Num 4:5–6 travel coverings not
  depicted) + tachashDispute in outerCoverings (no translation claimed,
  U-11/KI-2). Every entry ends with a 'parts' section quoting each part's
  META note VERBATIM (`id [certainty] · refs: … — note`). infoPanel.js:
  raycast selection with 6px drag threshold (orbit drags never select),
  walk-mode rules (unlocked click = capture path only; locked = crosshair
  pick), invisible D-6 overlay meshes skipped, 19 real <button>s in an
  accessible object list, side panel ≤360px with certainty as TEXT badge +
  <details> expansions, Box3Helper union highlight (name infoPanelHighlight,
  raycast no-op) added/removed on open/close, Escape closes without
  preventDefault (pointer-unlock + V/F untouched). Verification: Node
  script extracts every META note/refs/id from the seven structures (META +
  userData.biblical regions only — builder diagnostics notes excluded) and
  asserts verbatim presence + schema + first-wins + coverage → ALL PASSED
  (73 notes, 72 defined ids, 71 claimed). Headless: T10 baselines unchanged
  + infoPanel lifecycle block green (see table). Self-check gotcha:
  Object3D.getObjectByName returns undefined (not null) when absent.
- T12 detail (VERIFIED 2026-12-14): tour content in src/data/tourContent.js
  (14 stops, §3.5 titles verbatim as TOUR_SPEC_TITLES for the order
  assertion; narration cites only docs/source-verses/ passages + the KI-14
  Lev 6 debt note; D-1/D-6/D-14/U-1/U-11 labels carried into the cards).
  Controller src/ui/tour.js: transitions = ease-in-out-cubic lerp of
  camera.position + orbit target over 1.6 s, driven by update(dt) —
  interactive frames via the NEW SceneManager.onFrame hook (called AFTER
  controls.update() so tour-written camera state wins the frame; T10 loop
  behavior otherwise unchanged), self-check drives fixed dt directly (T10
  pattern). Orbit controls disabled during flights; pointerdown cancels
  (interrupt()); exit restores the exact pre-tour state (instant for the
  V/walk-button handoff, animated for Exit/Escape). Highlight = Box3
  union of the stop's entryIds → Box3Helper 'tourHighlight' (cool blue,
  raycast stubbed), removed on exit. Card: bottom-centre, step counter +
  Prev/Pause/Next/Exit; auto-advance dwell 12 s (U-17), pause freezes the
  timer, last stop never wraps. Camera poses + timings = scene choices
  (U-17); flights are straight lines, not collision-checked (camera, not
  player). T12 also shipped the deferred toggle UI (src/ui/sceneControls.
  js, top-centre collapsible cluster): cutaway (T09 hook), 5-layer peel
  (T05 hook, sync with cutaway), altar fire (T06), lampstand flames +
  incense smoke (T07), Heb 9:4 ark-contents overlay (T08, D-6 — hidden by
  default, labeled optional). main.js guards: V/walk-button exit the tour
  instantly BEFORE walk mode snapshots camera state. Verification gotcha
  found + fixed: `dwellMs: { get(){}, set(){} }` is a plain object with
  two METHODS, not an accessor — the auto-advance self-check caught it
  (correct form: `get dwellMs(){}` / `set dwellMs(v){}` on the API object).
- T13 detail (VERIFIED 2026-12-14): SCOPE CORRECTION — the tracker row
  previously read "Polish: lighting, shadows, sky, performance pass...";
  the master prompt's T13 (§Task T13, line 768) is "Validation, testing,
  and final handoff" (lighting/shadows/sky shipped in T01/T02). Executed
  per the spec's 11 actions. (1) Launch: README.md written (npm install /
  dev / build / preview + self-check + controls + docs map). (2) Checks:
  `npm run build` green (24 modules; no lint/test scripts exist — package
 .json has dev/build/preview only; the self-check IS the test harness).
  (3) Console: main.js now captures console.error + uncaught errors/
  rejections (page-load onward); T13 block asserts 0 — and the §4.5
  error-state handler is PROBED for real (synthetic ErrorEvent → on-page
  div asserted, probe entry removed from the capture afterwards). (4–6)
  Dimensions/counts: the seven builders' matchesLayout aggregated (all
  true; per-builder counts live in out.court/tent/coverings/furnishings/
  holyPlace/mostHoly/veilScreen); explicit dimension arithmetic asserted
  (court 100×50c centered 27:9/38:9; tent 30c run split 20+10 by the veil
  (U-5 derived split); altar 5×5×3c 27:1); orientation (gate east +X,
  north −Z — U-6 documentary) and explicit placement relations (laver
  between door and altar 40:30; table+lampstand inside Holy Place,
  opposite sides equal offset 26:35 — N/S assignment convention; incense
  altar before the veil 30:6; ark inside Most Holy 25:22/26:34 — its WEST
  placement inferred U-7/KI-5, checked as placement, not claimed
  explicit). (7) Exterior/cutaway/orbit/FP/panels/tour: covered by the
  per-task blocks, aggregated in t13.priorBlocks (all green). (8)
  Screenshots: docs/screenshots/t13-{court,cutaway,ark}.png via headless
  --screenshot + the ?shot= presets (poses mirror tour viewpoints — U-17
  scene choices); per-view content verified by the ?shotprobe=1 DOM
  sampler (unique colors 16/21/37; luminance ranges incl. 0 in the ark
  interior — non-degenerate). CAVEAT: the T02 pixelSample block samples
  the FIRST RAF frame (rendered before the shot preset applies) — it is
  NOT per-view evidence; shotprobe is. Visual confirmation by a human
  was not possible in this environment (no image input) — recorded
  honestly. (9) Perf: 30 synchronous renders = 7.9 ms/frame average under
  SwiftShader (sanity gauge, NOT a GPU benchmark); responsive: resize
  handler tracked 800×600 (aspect + floored canvas pixels) and restored
  exactly. (10) Docs: tracker/log/known-issues/uncertainties synced;
  KI-13 RESOLVED (deliberate decision — re-tag the middle-bar mesh with
  its own META entry instead of deleting the entry: tent.js addBar gained
  an optional meta override; objectData boards entry claims tentMiddleBar
  (72/72 applied ids); the part-level click label is now the precise Ex
  26:28/36:33 note; verify script assertions flipped + re-run green;
  T11 firstWinsLookup assertion updated — it had asserted the dead-id
  state and the retag flipped it, caught by the false-scan). KI-14
  RESOLVED (Lev 6 fetched ESV via biblehub, 23 verses, docs/source-
  verses/leviticus-6.md; all six debt references synced in
  courtFurnishings/objectData/tourContent/sceneControls; verbatim-note
  verify re-run green). (11) Final report: docs/validation-report.md
  (completed / unverified / blocked lists). Headless recipe gotchas
  found: --screenshot output paths with SPACES need embedded quotes in
  Start-Process ArgumentList; the PNG flush completes slightly AFTER
  process exit (wait ≥2 s before checking); no lint/test tooling exists
  beyond the in-app self-check.