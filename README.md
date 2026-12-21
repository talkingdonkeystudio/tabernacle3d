Live Demo: https://talkingdonkeystudio.com/tabernacle/

# Tabernacle of Moses — 3D Reconstruction

An explorable, biblically grounded 3D reconstruction of the Tabernacle of
Moses — the *mishkan*, "tabernacle of the congregation" that Israel built
in the wilderness as commanded in Exodus 25–40 — rendered in the browser
with Vite + Three.js and no external assets: every board, curtain, and
furnishing is generated procedurally from Scripture-derived dimensions.

The project's defining trait is **honesty about certainty**. Every object,
dimension, and placement carries one of three labels — **explicit**
(stated in the text), **inferred** (a labeled reconstruction choice), or
**disputed** (the text or scholarship does not settle it) — in the 3D
metadata, the information panels, and the docs alike. Interpretive claims
are never presented as certain, and genuine disputes (the covering-stack
order, the "tachash" translation, and others) are surfaced as disputes,
not resolved silently.

- Authoritative specification: the local `tabernacle_master_prompt.txt`.
- Scripture: ESV, extracted verbatim into `docs/source-verses/` (22
  chapters: Exodus 16, 25–30, 35–38, 40; Leviticus 6, 16, 24; Numbers 2,
  3, 4, 17; Ezekiel 1; Hebrews 9; 1 Kings 8).
- Scale: one cubit = 0.4572 m (standard reconstruction — itself labeled
  inferred; Scripture states cubit counts, never metres).

## What's in the scene

Built to the explicit dimensions of the text (court 100 × 50 cubits,
tabernacle 30 × 10, altar 5 × 5 × 3, and so on — all audited in
`docs/biblical-specification.md`):

- **The Court** (Ex 27:9–19; 38:9–20): 100 × 50-cubit enclosure of fine
  twined linen hangings on 60 bronze-based, silver-fitted posts, with the
  20-cubit east gate screen of blue/purple/scarlet needlework.
- **Court furnishings**: the bronze altar of burnt offering with four
  horns and a kept-burning fire (Lev 6:12–13, toggleable), its grating,
  poles and utensils, and the single bronze laver for washing (Ex 30:17–21;
  38:8) placed between the tent door and the altar (Ex 40:30).
- **The Tabernacle frame**: 48 shittim-wood boards overlaid with gold on
  100 silver sockets, bound by gold-overlaid bars through gold rings —
  including the explicit middle bar "halfway up the frames" (Ex 26:28).
- **Five covering layers** (Ex 26:7–14; 36:13–19): linen tabernacle,
  goats' hair, rams' skins, "tachash", goatskins — peel them off layer by
  layer with the scene controls. The stacking ORDER is a disputed
  reconstruction (Num 4:6–11 transport order only — U-1) and is labeled
  as such everywhere, including the UI.
- **The Holy Place** (Ex 26:33; 25:23–30; 25:31–40; 30:1–7): the
  showbread table with its 12 loaves (north), the seven-lamp lampstand
  (south), and the gold incense altar before the veil — with toggleable
  flames and smoke.
- **The veil and door screen** (Ex 26:31–37; 36:35–38): needlework
  partitions on pillars — the veil on silver bases, the door screen on
  bronze (a deliberate distinction, D-1).
- **The Most Holy Place** (Ex 26:34; 25:10–22; 37:1–9): the Ark of the
  Covenant with mercy seat, facing cherubim with wings overshadowing the
  seat (Ex 25:20), gold-overlaid poles always in their rings (Ex 25:15),
  and the two tablets (1 Kgs 8:9). The jar of manna and Aaron's rod
  (Heb 9:4) exist as an OPTIONAL overlay, hidden by default and labeled
  as a presented tension, not a resolution (D-6).
- **The camp of Israel and the desert floor** (Num 2–4): the explicit
  tribal arrangement — four divisions on four sides, facing the tent of
  meeting, each under its own standard (Num 2:2; D-17) — rendered as
  174 tents on a seeded desert terrain of relief, rocks, pebbles, dry
  grass, and low scrub. The text gives the arrangement only; tent
  shapes, materials, vegetation, and the ground itself are scene
  dressing, labeled as such (U-20, U-25).

## How you explore it

- **Orbit mode (default):** drag to orbit, wheel to zoom, right-drag to
  pan. Click any object — or use the accessible 29-entry object list,
  bottom-right — to open its information panel: name, function,
  dimensions, materials, scriptural references, a text certainty badge,
  and expanded per-part notes quoted verbatim from the builders' metadata.
- **Walk mode:** press `V` (or the Walk button, top-right) to walk the
  scene at eye height with collision against solid objects. WASD/arrows
  to move, Shift to sprint, mouse to look (pointer lock or drag-to-look),
  Escape to release. Fabric partitions (gate screen, door screen, veil)
  are walk-through by design (D-14); pillars, boards, and furniture are
  solid.
- **On a phone (T22):** walk mode gets a virtual movement stick
  (bottom-left) with a RUN sprint toggle, and drag-anywhere-to-look;
  tap an object to open its card. Panels adapt: the scene-controls
  cluster starts collapsed, the info panel becomes a bottom sheet above
  the object list, and the tour card is capped and scrollable. Verified
  under device emulation, not yet on real hardware (KI-12).
- **Guided tour:** a 14-stop narrated tour in the order given by the
  spec (§3.5), from the court's orientation to the ark — smooth camera
  flights, per-stop highlighting, and a SPOKEN narration for each stop
  (T25: synthesized locally with KittenTTS, voice Leo, bundled as MP3s
  in `public/audio/tour/`). The card shows the title plus a narration
  player (play/pause, seek bar, elapsed/total time) instead of text;
  the tour advances ONLY when a stop's narration has finished. Prev/
  Next move manually, Pause freezes the narration, dragging cancels a
  flight, and exiting restores your exact pre-tour camera. If audio is
  unavailable the tour falls back to a timed dwell so it never stalls.
- **Scene controls** (top-centre, collapsible): cutaway mode, per-layer
  covering peel, altar fire, lampstand flames, incense smoke, and the
  Heb 9:4 ark-contents overlay.

## Honesty system (how labels work)

- **explicit** — stated in the text (e.g., "5 cubits square" altar,
  Ex 27:1);
- **inferred** — a reconstruction choice with no textual basis, labeled
  in code comments, UI metadata, and docs (e.g., socket dimensions,
  post positions, tour camera poses);
- **disputed** — the text or scholarship does not settle it (e.g., the
  covering order U-1, the tachash translation U-11); always presented as
  open, never resolved silently.
- Numbered cross-references are shared across code, UI, and docs:
  `D-n` decisions (`docs/biblical-decisions.md`), `U-n` uncertainties
  (`docs/uncertainties-and-inferences.md`), `KI-n` known issues
  (`docs/known-issues.md`). Every cited passage exists verbatim in
  `docs/source-verses/`.

## Architecture

Vanilla ES modules — no framework, no external assets, no third-party
calls at runtime. The one bundled asset set is the T25 tour narration
(14 MP3s in `public/audio/tour/`, synthesized locally with KittenTTS
and served same-origin):

```
src/
  config/layout.js        single source of truth: all dimensions/anchors
                          (cubit math), orientation, collider boxes
  structures/*.js         procedural builders (court, camps, furnishings,
                          tent frame, coverings, holy place, most holy
                          place, veil + screen; ark / lampstand / incense
                          ornament + cherubim sub-builders); each returns
                          build diagnostics (counts/dims vs layout
                          constants)
  scene/SceneManager.js   renderer, scene graph, orbit controls, render
                          loop + toggle hooks (cutaway, layers, fire,
                          flames, smoke, overlay, per-frame hook)
  scene/terrain.js        desert relief field + ground mesh (T20)
  scene/groundScatter.js  seeded rocks/pebbles/grass/scrub — instanced,
                          culled, wind sway (T20)
  scene/fire*.js          raymarched fire chain (volume, particles,
                          smoke, embers) + the altar fire rig (T19)
  scene/arkGlow.js        mercy-seat blood + glow surface effects (T16)
  scene/firstPerson.js    walk controller (pointer lock / drag-look /
                          touch stick input)
  scene/collision.js      deterministic circle-vs-AABB slide resolver
  data/objectData.js      29-entry object catalog (refs, certainty,
                          verbatim per-part notes) + part-id lookups
  data/tourContent.js     the 14 tour stops (body + spoken narration
                           scripts, refs, poses); the narration audio is
                           public/audio/tour/stop-NN.mp3 (T25),
                           regenerated by
                           scripts/generate-tour-narration.py (KittenTTS)
  ui/viewport.js          phone/touch viewport detection (T22)
  ui/touchControls.js     virtual movement stick + sprint toggle (T22)
  ui/infoPanel.js         click-to-inspect panel + object list
  ui/tour.js              tour controller + card UI
  ui/sceneControls.js     toggle cluster UI
  materials/materials.js  25-material catalog, each with biblical metadata
  materials/*.js          shader patches + canvas textures (metal wear,
                          desert sand/cloth, cherubim weave)
  vr/vrMode.js            VR exploration — WebXR + Cardboard-style 3DoF
                          fallback (T14; docs/vr-compatibility.md)
  main.js                 wiring, HUD, and the self-check harness
```

Verification lives in two layers: the in-app self-check (`?selfcheck=1`,
below) — the permanent harness, in-repo — plus per-task throwaway Node
harnesses (stubbed-material geometry builds and META-verbatim checks)
run from a temp directory; every run's results are recorded in
docs/implementation-log.md.

## Requirements

- Node.js 18+ (Vite 5)
- npm
- A WebGL2-capable browser (any current desktop browser; phone browsers
  supported since T22 — touch walk controls + phone layouts)

## Launch

```sh
npm install        # once
npm run dev        # dev server  → http://localhost:5173
```

Production build + local preview:

```sh
npm run build      # outputs dist/
npm run preview    # serves dist/ → http://localhost:4173
```

There is no lint or unit-test script; the in-app self-check is the test
harness (below). The project is under git: `main` on
[github.com/talkingdonkeystudio/tabernacle3d](https://github.com/talkingdonkeystudio/tabernacle3d)
— each task ships as a commit + push carrying its verification summary
(docs/implementation-log.md).

## Self-check (headless verification)

Append `?selfcheck=1` to run the full verification sweep on the first
rendered frame and write a `SELFCHECK {json}` result into the DOM:

```
http://localhost:4173/?selfcheck=1
```

It covers WebGL context health, draw statistics, the material catalog,
per-builder build diagnostics (counts/dimensions vs layout constants),
every toggle hook, the first-person navigation route, the info-panel
lifecycle, the guided tour, and the T13 validation block (console
cleanliness, explicit dimensions/orientation/placement, performance
sanity, responsive resize). Headless capture recipe and results are
recorded in docs/implementation-log.md; the final report is
docs/validation-report.md.

## Screenshot support (test-only)

`?shot=court|cutaway|ark` applies a deterministic camera state (poses
mirror guided-tour viewpoints — scene choices, U-17). Add `&shotprobe=1`
to sample the rendered framebuffer and emit a `SHOTPROBE {json}` DOM node.
Used for docs/screenshots/t13-*.png.

## Status

T00–T13 (the original build: source extraction through the final
validation/handoff sweep) and T15–T22 are VERIFIED. T14 (VR mode) is
IMPLEMENTED pending real-hardware verification (docs/vr-compatibility.md).
T15 added the tribal camps; T16–T21 are the realistic-reconstruction
pass (ark, veil weave, lampstand, altars + fire, desert floor, ark
orientation — credited below); T22 added mobile support (phone panel
layouts + touch walk controls, KI-12 resolved — verified under device
emulation, real-phone pass recommended); T23 made the tour card
compact on phones and cleaned the last em-dash content violations
(src/ scans clean); T24 collapsed the scene controls at tour start on
phones; T25 replaced the tour card's text with spoken narration
(KittenTTS, voice Leo, bundled MP3s) and made the tour advance only
when a stop's narration completes. Build green; the latest
headless run shows 1191 draw calls / 1,912,362 triangles / 15 scene
children / 25 valid materials / 29 info entries, with every validation
block true (only the intended falses). Open items (manual interaction
feel, the KI-11 renderer-stat curiosity, VR hardware verification) are
listed honestly in docs/known-issues.md and docs/task-tracker.md.

## Documentation map

| File | Purpose |
|---|---|
| `docs/task-tracker.md` | Task statuses T00–T22 + per-task notes |
| `docs/implementation-log.md` | Session-by-session build record |
| `docs/validation-report.md` | **Final T13 validation/handoff report** |
| `docs/biblical-specification.md` | Dimension/placement audit vs Scripture |
| `docs/biblical-decisions.md` | Numbered decisions D-1…D-n |
| `docs/uncertainties-and-inferences.md` | Numbered uncertainties U-1…U-n |
| `docs/known-issues.md` | Open/disputed items KI-1…KI-14 |
| `docs/source-verses/` | ESV chapter extractions (verbatim, 22 chapters) |
| `docs/screenshots/` | T13 headless captures |

## Credits

The realistic-reconstruction pass (2026-12-16, T16–T21) adapts geometry,
materials, and effects from the [Fours/tabernacle](https://github.com/Fours/tabernacle)
project (MIT license) — a walkable 3D reconstruction of the Tabernacle:

- the Ark of the Covenant — chest, crown, ornament, rings, poles,
  cherubim — plus its mercy-seat blood and glow effects (T16; the
  north–south orientation of T21),
- the woven cherubim veil (T17),
- the lampstand's Ancient Near Eastern ornament and handbreadth
  proportions (T18),
- the bronze and incense altars and the raymarched fire chain
  (volume + particles + smoke + embers), with the metal-wear shader
  patches (T19),
- the desert floor — terrain relief, ground scatter (rocks, pebbles,
  dry grass, scrub), and camp tent cloth dressing (T20).

Everything was ported and adapted to THIS project's ESV counts,
coordinate conventions, and honesty/labeling rules rather than copied
verbatim; deliberate divergences from the reference are recorded per
task in `docs/implementation-log.md`.
