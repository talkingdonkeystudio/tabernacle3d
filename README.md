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
- Scripture: ESV, extracted verbatim into `docs/source-verses/` (20
  chapters: Exodus 16, 25–30, 35–38, 40; Leviticus 6, 16, 24; Numbers 3,
  4, 17; Hebrews 9; 1 Kings 8).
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

## How you explore it

- **Orbit mode (default):** drag to orbit, wheel to zoom, right-drag to
  pan. Click any object — or use the accessible 19-entry object list,
  bottom-right — to open its information panel: name, function,
  dimensions, materials, scriptural references, a text certainty badge,
  and expanded per-part notes quoted verbatim from the builders' metadata.
- **Walk mode:** press `V` (or the Walk button, top-right) to walk the
  scene at eye height with collision against solid objects. WASD/arrows
  to move, Shift to sprint, mouse to look (pointer lock or drag-to-look),
  Escape to release. Fabric partitions (gate screen, door screen, veil)
  are walk-through by design (D-14); pillars, boards, and furniture are
  solid.
- **Guided tour:** a 14-stop narrated tour in the order given by the
  spec (§3.5), from the court's orientation to the ark — smooth camera
  flights, per-stop highlighting, concise narration with references, and
  Prev/Pause/Next/Exit controls. Dragging cancels a flight; exiting
  restores your exact pre-tour camera.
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

Vanilla ES modules — no framework, no external assets, no network calls
at runtime:

```
src/
  config/layout.js        single source of truth: all dimensions/anchors
                          (cubit math), orientation, collider boxes
  structures/*.js         procedural builders (court, furnishings, tent
                          frame, coverings, holy place, most holy place,
                          veil + screen); each returns build diagnostics
                          (counts/dims vs layout constants)
  scene/SceneManager.js   renderer, scene graph, orbit controls, render
                          loop + toggle hooks (cutaway, layers, fire,
                          flames, smoke, overlay, per-frame hook)
  scene/firstPerson.js    walk controller (pointer lock / drag-look)
  scene/collision.js      deterministic circle-vs-AABB slide resolver
  data/objectData.js      19-entry object catalog (refs, certainty,
                          verbatim per-part notes) + part-id lookups
  data/tourContent.js     the 14 tour stops (narration, refs, poses)
  ui/infoPanel.js         click-to-inspect panel + object list
  ui/tour.js              tour controller + card UI
  ui/sceneControls.js     toggle cluster UI
  materials/materials.js  19-material catalog, each with biblical metadata
  main.js                 wiring, HUD, and the self-check harness
```

Verification lives in two places: the in-app self-check (`?selfcheck=1`,
below) and a Node data-verify script that asserts the object catalog's
notes/refs are verbatim against the seven builders' metadata tables.

## Requirements

- Node.js 18+ (Vite 5)
- npm
- A WebGL2-capable browser (any current desktop browser)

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
harness (below). The project is intentionally not under git (none was
requested — see docs/known-issues.md KI-10).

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

All 14 build tasks (T00–T13) are VERIFIED: source extraction, scaffold,
materials, court, tent frame, coverings, court furnishings, Holy Place
furnishings, Most Holy Place, veil + door screen, navigation, info
panels, guided tour + toggles, and the final validation/handoff sweep.
Build green; the closing headless run shows unchanged baselines
(1230 draw calls / 135,762 triangles / 12 scene children / 19 valid
materials) and the full T13 validation block true. Open items (manual
interaction feel, touch controls, the KI-11 renderer-stat curiosity) are
listed honestly in docs/known-issues.md and docs/validation-report.md.

## Documentation map

| File | Purpose |
|---|---|
| `docs/task-tracker.md` | Task statuses T00–T13 + per-task notes |
| `docs/implementation-log.md` | Session-by-session build record |
| `docs/validation-report.md` | **Final T13 validation/handoff report** |
| `docs/biblical-specification.md` | Dimension/placement audit vs Scripture |
| `docs/biblical-decisions.md` | Numbered decisions D-1…D-n |
| `docs/uncertainties-and-inferences.md` | Numbered uncertainties U-1…U-n |
| `docs/known-issues.md` | Open/disputed items KI-1…KI-14 |
| `docs/source-verses/` | ESV chapter extractions (verbatim, 20 chapters) |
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
