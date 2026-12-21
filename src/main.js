// Application entry — creates the renderer canvas inside #app (index.html
// provides the container div, not a canvas), wires resize handling, and
// shows a minimal HUD. Scene content lives in src/scene/SceneManager.js.

import { SceneManager } from './scene/SceneManager.js';
import {
  ORIENTATION,
  CUBIT_METERS,
  COLLIDERS,
  TENT_ANCHORS,
  COURT_BOUNDS,
  GATE,
  ALTAR,
  LAVER,
  SHOWBREAD_TABLE,
  LAMPSTAND,
  INCENSE_ALTAR,
  VEIL,
  ARK,
} from './config/layout.js';
import { materialCatalog, catalogIsValid } from './materials/materials.js';
import { SPAWN, BOUNDARIES } from './scene/firstPerson.js';
import { WALK_SPEED_MPS, PLAYER_RADIUS_M, EYE_HEIGHT_M } from './scene/collision.js';
import { createInfoPanel } from './ui/infoPanel.js';
import { createTour } from './ui/tour.js';
import { createSceneControls } from './ui/sceneControls.js';
// T22: mobile support — shared responsive/touch detection + the virtual
// walk-mode stick shown on coarse-pointer devices.
import { isTouchPrimary } from './ui/viewport.js';
import { createTouchControls } from './ui/touchControls.js';
import { TOUR_STOPS, TOUR_SPEC_TITLES } from './data/tourContent.js';
import { getObjectByPartId, getObjectById } from './data/objectData.js';
// T20: desert floor — terrain relief + ground scatter (self-check probes).
import { reliefHeight, groundHeight, SAND_BASE } from './scene/terrain.js';
import { createGroundScatter } from './scene/groundScatter.js';
// T14: VR exploration mode (WebXR preferred, Cardboard-style fallback).
import {
  createVRExperience,
  VR_VIEWPOINTS,
  VR_DEFAULTS,
} from './vr/vrMode.js';
import {
  deviceOrientationQuaternion,
  recenteredQuaternion,
  computeEyeCameraParams,
  yawToward,
} from './vr/orientation.js';

// ----------------------------------------------------------------------------
// T13 validation support (spec T13 action 3): console/error capture. Collect
// console.error calls + uncaught errors/rejections so the self-check can
// assert a clean console; originals still run. Plus the §4.5 error state:
// any uncaught error shows a clear on-page message instead of a silent
// blank canvas.
// ----------------------------------------------------------------------------
const consoleErrors = [];
const _origConsoleError = console.error.bind(console);
console.error = (...args) => {
  consoleErrors.push(
    args.map((a) => (a && a.stack ? a.stack : String(a))).join(' ')
  );
  _origConsoleError(...args);
};
window.addEventListener('error', (event) => {
  consoleErrors.push(String(event.message || 'error event'));
  if (document.getElementById('scene-error')) return;
  const div = document.createElement('div');
  div.id = 'scene-error';
  div.style.cssText = [
    'position:fixed', 'top:50%', 'left:50%', 'transform:translate(-50%,-50%)',
    'z-index:99', 'max-width:480px',
    'font:14px/1.5 system-ui, sans-serif', 'color:#f0d8d8',
    'background:rgba(60,12,12,0.95)', 'border:1px solid rgba(240,120,120,0.6)',
    'border-radius:10px', 'padding:14px 18px',
  ].join(';');
  div.textContent =
    'The scene failed to initialize: ' +
    String(event.message || 'unknown error') +
    '. See docs/known-issues.md.';
  document.body.appendChild(div);
});
window.addEventListener('unhandledrejection', (event) => {
  consoleErrors.push('unhandled rejection: ' + String(event.reason));
});

const container = document.getElementById('app');
if (!container) throw new Error('#app container missing from index.html');

const sceneManager = new SceneManager(container);

window.addEventListener('resize', () => sceneManager.onResize());

// ----------------------------------------------------------------------------
// Minimal HUD (text overlay). The T11 info panel + object list live in
// src/ui/infoPanel.js; the guided tour and reveal/cutaway controls arrive
// with T12.
// ----------------------------------------------------------------------------
const hud = document.createElement('div');
hud.style.cssText = [
  'position:fixed', 'top:12px', 'left:12px', 'z-index:10',
  'font:13px/1.5 system-ui, sans-serif', 'color:#e8e2d4',
  'background:rgba(11,14,20,0.72)', 'border:1px solid rgba(232,226,212,0.25)',
  'border-radius:8px', 'padding:10px 14px', 'max-width:340px',
  'pointer-events:none',
].join(';');
// Navigation keys only — the walk-mode movement keys (WASD/arrows, Shift)
// live in fp-help, which appears when walk mode is active.
// T22: touch-primary devices get gesture hints instead of key hints
// (they have no keyboard); the walk-mode stick has its own caption in
// src/ui/touchControls.js.
const TOUCH_UI = isTouchPrimary();
hud.innerHTML = TOUCH_UI
  ? 'Drag: orbit &nbsp;·&nbsp; Pinch: zoom &nbsp;·&nbsp; Tap: object info'
  : `
  Drag: orbit &nbsp;·&nbsp; Wheel: zoom &nbsp;·&nbsp; Right-drag: pan<br/>
  V: walk mode &nbsp;·&nbsp; F: exit walk mode<br/>
  Esc: close panel / exit tour
`;
container.appendChild(hud);

// ----------------------------------------------------------------------------
// T10 walk-mode UI: on-screen controls help (spec deliverable) + enter/exit
// buttons. The HUD above is pointer-events:none, so these live in their own
// fixed elements. All are SCENE CHOICES (text silent on UI): eye height
// 1.65 m, walk 1.4 m/s, sprint 2.8 m/s, spawn 4 m east of the gate on the
// court axis — recorded in docs/uncertainties-and-inferences.md.
// ----------------------------------------------------------------------------
const walkBtn = document.createElement('button');
walkBtn.style.cssText = [
  'position:fixed', 'top:12px', 'right:12px', 'z-index:11',
  'font:13px system-ui, sans-serif', 'color:#e8e2d4',
  'background:rgba(11,14,20,0.85)', 'border:1px solid rgba(232,226,212,0.35)',
  'border-radius:8px', 'padding:8px 14px', 'cursor:pointer',
].join(';');
walkBtn.addEventListener('click', () => {
  // T12: the tour owns the camera in orbit mode — exit it instantly
  // (pre-tour camera restored) BEFORE walk mode snapshots camera state.
  if (window.__tour && window.__tour.isActive()) window.__tour.exit({ instant: true });
  sceneManager.toggleFirstPerson();
});
document.body.appendChild(walkBtn);

const fpHelp = document.createElement('div');
fpHelp.id = 'fp-help';
fpHelp.style.cssText = [
  'position:fixed', 'bottom:12px', 'left:12px', 'z-index:10',
  'font:12px/1.55 system-ui, sans-serif', 'color:#e8e2d4',
  'background:rgba(11,14,20,0.78)', 'border:1px solid rgba(232,226,212,0.25)',
  'border-radius:8px', 'padding:10px 14px', 'max-width:380px',
  'display:none',
].join(';');
fpHelp.innerHTML = `
  <strong>Walk mode</strong><br/>
  W A S D / arrows: walk &nbsp;·&nbsp; Shift: sprint<br/>
  Click the scene: capture mouse-look &nbsp;·&nbsp; Esc: release<br/>
  Drag (no capture): look around<br/>
  F or the button: exit walk mode (camera returns to orbit)<br/>
  <span style="opacity:0.8">The gate screen, tent-door screen and veil can be
  walked through (priestly entry, Lev 16:2 boundary); their pillars, the
  boards, and the furniture are solid. Spawn: 4 m east of the gate, facing
  the court.</span>
`;
document.body.appendChild(fpHelp);

// T22: mobile walk controls — virtual stick + sprint toggle, created only
// on coarse-pointer devices and shown only while walk mode is active
// (setWalkUI below). Look-around on touch is the controller's existing
// drag-look (pointerId-aware); taps select objects (infoPanel.js).
const touchControls = TOUCH_UI
  ? createTouchControls(sceneManager.firstPerson)
  : null;
window.__touchControls = touchControls; // debug/verification handle

// UI sync. Wrapping the instance methods (instead of wiring each caller)
// keeps every state change in sync — including the Esc/pointer-unlock path,
// whose hook calls this.exitFirstPerson() and so resolves the wrapper at
// call time. enterFirstPerson()/exitFirstPerson() stay idempotent.
const _enterFP = sceneManager.enterFirstPerson.bind(sceneManager);
const _exitFP = sceneManager.exitFirstPerson.bind(sceneManager);
function setWalkUI(active) {
  // T22: fp-help is the KEYBOARD help card; touch devices get the stick
  // caption instead (and the card's bottom-left slot belongs to the
  // stick), so it never shows on coarse-pointer devices.
  fpHelp.style.display = active && !TOUCH_UI ? 'block' : 'none';
  // T22: no key hints on touch devices (no keyboard to hint at).
  walkBtn.textContent = active
    ? (TOUCH_UI ? 'Exit walk mode' : 'Exit walk mode (F)')
    : (TOUCH_UI ? 'Enter walk mode' : 'Enter walk mode (V)');
  if (touchControls) touchControls.setVisible(active);
}
sceneManager.enterFirstPerson = () => {
  const changed = _enterFP();
  if (changed) setWalkUI(true);
  return changed;
};
sceneManager.exitFirstPerson = () => {
  const changed = _exitFP();
  if (changed) setWalkUI(false);
  return changed;
};
setWalkUI(false);

// V toggles walk mode; F exits it when active. (The FP controller owns the
// movement keys only — KeyF/KeyV pass through untouched.) T12: while the
// tour is active, V exits it instantly first so FP never snapshots a
// mid-flight camera.
window.addEventListener('keydown', (event) => {
  if (event.code === 'KeyV') {
    if (window.__tour && window.__tour.isActive()) {
      window.__tour.exit({ instant: true });
    }
    sceneManager.toggleFirstPerson();
  } else if (event.code === 'KeyF' && sceneManager.isFirstPerson()) {
    sceneManager.exitFirstPerson();
  }
});

// Click-to-capture mouse-look while walking (enable() deliberately does not
// auto-lock). PointerLockControls' own pointer handling coexists: the
// drag-look fallback no-ops while the pointer is locked.
// T22: skipped on touch-primary devices — there is no pointer lock to
// capture (iOS Safari has none); taps are handled by infoPanel.js and
// look-around is drag-based.
sceneManager.renderer.domElement.addEventListener('click', () => {
  if (TOUCH_UI) return;
  const fp = sceneManager.firstPerson;
  if (sceneManager.isFirstPerson() && fp.enabled && !fp.controls.isLocked) {
    fp.requestLock();
  }
});

// T11: educational information system — raycast selection + accessible
// object list + side panel (src/ui/infoPanel.js). Coexists with the
// click-to-capture listener above: infoPanel skips unlocked walk-mode
// clicks (the capture path owns them) and filters drag-travel with its own
// threshold, so orbiting never triggers selection.
const infoPanel = createInfoPanel(sceneManager);

// T12: guided tour (14 stops, §3.5) + scene-toggle cluster (the UI deferred
// from T05–T09). The tour's camera transitions run through
// sceneManager.onFrame (AFTER controls.update() in the render loop); the
// deterministic self-check drives tour.update(dt) directly instead.
const tour = createTour(sceneManager);
// T14: VR exploration mode (WebXR preferred; Cardboard-style side-by-side
// fallback with 3DoF device-orientation head tracking — no positional
// tracking is claimed). VR NEVER auto-starts the tour; entering VR exits an
// active tour/FP session first (same camera-handoff discipline as walk
// mode). Both per-frame updates compose through the same onFrame hook.
const vr = createVRExperience(sceneManager);
sceneManager.onFrame = (dt) => {
  tour.update(dt);
  vr.update(dt);
};
const sceneControls = createSceneControls(sceneManager, {
  onStartTour: () => tour.start(),
  onStartVR: () => vr.toggle().then(refreshVRBtn),
});

// VR button label reflects the DETECTED capability — it never claims more
// than the device supports (spec: honest capability reporting).
function refreshVRBtn() {
  const btn = sceneControls.vrBtn;
  if (!btn) return;
  if (vr.active) {
    btn.textContent = 'Exit VR';
    return;
  }
  const caps = vr.capabilities();
  if (caps.pending) {
    btn.textContent = 'Enter VR';
  } else if (caps.webxrImmersiveVr) {
    btn.textContent = 'Enter VR (WebXR)';
  } else if (caps.deviceOrientationEvent) {
    btn.textContent = 'Enter VR (fallback)';
  } else {
    btn.textContent = 'VR unavailable here';
  }
  btn.title = caps.summary || '';
}
vr.ready.then(() => refreshVRBtn());

// Expose for headless verification / debugging.
window.__tabernacle = sceneManager;
window.__infoPanel = infoPanel;
window.__tour = tour;
window.__vr = vr;
window.__sceneControls = sceneControls;
window.__tabernacleReady = false;

// T13: one synchronous render at init so the canvas has content even before
// the first animation frame (screenshot insurance + §4.5 loading state).
sceneManager.renderer.render(sceneManager.scene, sceneManager.camera);
const loadingEl = document.getElementById('loading');
if (loadingEl) loadingEl.remove();

// T13 screenshot support: ?shot=<key> applies a deterministic camera state
// (and optional toggles) for headless --screenshot capture. Poses mirror
// tour viewpoints (U-17 scene choices); test-support only, no UI.
const SHOT_PRESETS = {
  court: { pos: [30, 17, 26], target: [-8, 1.2, 0] },
  cutaway: { pos: [7, 7.5, 15], target: [-13.716, 2.2, 0], cutaway: true },
  ark: { pos: [-16.3, 1.7, 1.5], target: [-19.55, 0.55, 0] },
};

sceneManager.start(() => {
  window.__tabernacleReady = true;
  const shotKey = new URLSearchParams(location.search).get('shot');
  const preset = shotKey ? SHOT_PRESETS[shotKey] : null;
  if (preset) {
    sceneManager.camera.position.set(...preset.pos);
    sceneManager.controls.target.set(...preset.target);
    sceneManager.controls.update();
    if (preset.cutaway) sceneManager.setCutawayMode(true);
    // Deterministic single render so the canvas holds the preset view even
    // if no animation frame has run yet (headless --screenshot timing is
    // not frame-controlled).
    sceneManager.renderer.render(sceneManager.scene, sceneManager.camera);
    // Optional content probe (&shotprobe=1): sample the framebuffer in the
    // same tick as the render above (8×8 grid — same approach as the T02
    // pixelSample block) and write results into the DOM for --dump-dom.
    if (new URLSearchParams(location.search).has('shotprobe')) {
      const gl = sceneManager.renderer.getContext();
      const w = gl.drawingBufferWidth;
      const h = gl.drawingBufferHeight;
      const colors = new Set();
      let minLum = 255;
      let maxLum = 0;
      const px = new Uint8Array(4);
      for (let gy = 0; gy < 8; gy++) {
        for (let gx = 0; gx < 8; gx++) {
          const sx = Math.floor(((gx + 0.5) / 8) * w);
          const sy = Math.floor(((gy + 0.5) / 8) * h);
          gl.readPixels(sx, sy, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
          colors.add(px[0] + ',' + px[1] + ',' + px[2]);
          const lum =
            0.2126 * px[0] + 0.7152 * px[1] + 0.0722 * px[2];
          if (lum < minLum) minLum = lum;
          if (lum > maxLum) maxLum = lum;
        }
      }
      const probe = document.createElement('pre');
      probe.id = 'shotprobe';
      probe.textContent =
        'SHOTPROBE ' +
        JSON.stringify({
          shot: shotKey,
          grid: '8x8',
          uniqueColors: colors.size,
          minLuminance: Math.round(minLum),
          maxLuminance: Math.round(maxLum),
        });
      document.body.appendChild(probe);
    }
  }
  window.__shotApplied = preset ? shotKey : null;
  if (new URLSearchParams(location.search).has('selfcheck')) runSelfCheck();
});

// Headless self-check (?selfcheck=1): runs on the first rendered frame and
// writes text results into <pre id="selfcheck"> so `--dump-dom` can capture
// them. Verifies WebGL context health, draw statistics, and samples the
// framebuffer pixels (a blank/failed context would show uniform pixels).
async function runSelfCheck() {
  const pre = document.createElement('pre');
  pre.id = 'selfcheck';
  const out = {
    ready: window.__tabernacleReady,
    contextLost: sceneManager.renderer.getContext().isContextLost(),
    drawCalls: sceneManager.renderer.info.render.calls,
    triangles: sceneManager.renderer.info.render.triangles,
    sceneChildren: sceneManager.scene.children.length,
    pixelSample: null,
  };
  // T02: material library runtime validation (count + refs/certainty schema).
  const catalog = materialCatalog();
  out.materials = {
    count: catalog.length,
    catalogValid: catalogIsValid(catalog),
    ids: catalog.map((e) => e.id),
  };
  // T03: court build diagnostics — built counts vs layout constants.
  out.court = sceneManager.courtDiagnostics ?? null;
  // T04: tent frame build diagnostics — built counts vs layout constants.
  out.tent = sceneManager.tentDiagnostics ?? null;
  // T05: covering layers build diagnostics — built counts vs layout constants.
  out.coverings = sceneManager.coveringsDiagnostics ?? null;
  // T06: court furnishings build diagnostics — altar/laver counts vs layout.
  out.furnishings = sceneManager.furnishingsDiagnostics ?? null;
  // T06: exercise the altar-fire toggle hook behaviorally — hide the fire
  // group, confirm it flips, restore, confirm again; unknown hook rejection
  // is covered by the reveal-hook check below.
  {
    const fire = sceneManager.furnishingsGroup?.getObjectByName(
      'furnishings.altarFire'
    );
    const hidden = sceneManager.setAltarFireVisible(false);
    const afterHide = fire ? fire.visible : null;
    const restored = sceneManager.setAltarFireVisible(true);
    const afterRestore = fire ? fire.visible : null;
    out.fireHook = {
      matched: hidden && restored,
      hiddenOk: afterHide === false,
      restoredOk: afterRestore === true,
      defaultOn: sceneManager.furnishingsDiagnostics?.fireVisible === true,
    };
  }
  // T07: Holy Place furnishings build diagnostics — table/lampstand/incense
  // altar built counts vs layout constants (matchesLayout is honest: facts
  // reported, no thresholds asserted beyond equality with layout.js).
  out.holyPlace = sceneManager.holyPlaceDiagnostics ?? null;
  // T07: exercise the lampstand-flames and incense-smoke toggle hooks
  // behaviorally — hide each group, confirm the visible flag AND its
  // diagnostic flip in step, restore, confirm again (mirrors fireHook).
  {
    const flames = sceneManager.holyPlaceGroup?.getObjectByName(
      'holyPlace.lampstandFlames'
    );
    const smoke = sceneManager.holyPlaceGroup?.getObjectByName(
      'holyPlace.incenseSmoke'
    );
    const flamesHidden = sceneManager.setLampstandFlamesVisible(false);
    const afterFlamesHide = flames ? flames.visible : null;
    const lightsDiagOff =
      sceneManager.holyPlaceDiagnostics?.lightsVisible === false;
    const flamesRestored = sceneManager.setLampstandFlamesVisible(true);
    const afterFlamesRestore = flames ? flames.visible : null;
    const smokeHidden = sceneManager.setIncenseSmokeVisible(false);
    const afterSmokeHide = smoke ? smoke.visible : null;
    const smokeDiagOff =
      sceneManager.holyPlaceDiagnostics?.incenseAltar?.smokeVisible === false;
    const smokeRestored = sceneManager.setIncenseSmokeVisible(true);
    const afterSmokeRestore = smoke ? smoke.visible : null;
    out.holyPlaceHooks = {
      flames: {
        matched: flamesHidden && flamesRestored,
        hiddenOk: afterFlamesHide === false,
        restoredOk: afterFlamesRestore === true,
        lightsDiagOff,
      },
      smoke: {
        matched: smokeHidden && smokeRestored,
        hiddenOk: afterSmokeHide === false,
        restoredOk: afterSmokeRestore === true,
        smokeDiagOff,
      },
    };
  }
  // T08: Most Holy Place build diagnostics — ark/mercy seat/cherubim/poles
  // built counts and dims vs layout.js constants (matchesLayout is honest:
  // facts reported, no thresholds asserted beyond equality with layout.js).
  out.mostHoly = sceneManager.mostHolyDiagnostics ?? null;
  // T08: exercise the ark contents-overlay toggle hook behaviorally — the
  // overlay (manna urn + Aaron's rod, per Heb 9:4) is HIDDEN by default
  // (D-6). Show it, confirm the visible flag AND its diagnostic flip in
  // step, restore (hidden again), confirm (mirrors holyPlaceHooks).
  {
    const overlay = sceneManager.mostHolyGroup?.getObjectByName(
      'mostHolyPlace.contentsOverlay'
    );
    const shown = sceneManager.setArkContentsOverlayVisible(true);
    const afterShow = overlay ? overlay.visible : null;
    const diagOn =
      sceneManager.mostHolyDiagnostics?.contents?.overlayVisible === true;
    const hiddenAgain = sceneManager.setArkContentsOverlayVisible(false);
    const afterHide = overlay ? overlay.visible : null;
    const diagOff =
      sceneManager.mostHolyDiagnostics?.contents?.overlayVisible === false;
    out.arkContentsHook = {
      matched: shown && hiddenAgain,
      shownOk: afterShow === true,
      diagOn,
      hiddenAgainOk: afterHide === false,
      diagOff,
      defaultHidden:
        sceneManager.mostHolyDiagnostics?.contents?.overlayDefaultVisible ===
        false,
    };
  }
  // T09: veil + tent-door screen build diagnostics — plane positions,
  // pillar/base/hook counts, socket reconciliation (96 wall + 4 veil =
  // 100, D-2/U-8) vs layout.js constants. matchesLayout is honest: facts
  // reported, no thresholds asserted beyond equality with layout.js.
  out.veilScreen = sceneManager.veilScreenDiagnostics ?? null;
  // T09: exercise the cutaway-mode hook behaviorally — enable cutaway,
  // confirm ALL five covering layers flip invisible while the veil/screen
  // structure stays visible; disable, confirm all five come back. (The
  // frame/court visibility is implied by their groups never being touched;
  // full UI arrives with T11/T12. Mirrors arkContentsHook.)
  {
    const layerKeys = [
      'linenTabernacle',
      'goatsHairTent',
      'ramsSkins',
      'tachash',
      'goatskins',
    ];
    const layers = layerKeys.map((k) =>
      sceneManager.coveringsGroup?.getObjectByName(`coverings.${k}`)
    );
    const on = sceneManager.setCutawayMode(true);
    const allLayersHidden = layers.every((g) => g?.visible === false);
    const flagOn = sceneManager.cutawayEnabled === true;
    const structureStays = sceneManager.veilScreenGroup?.visible === true;
    const off = sceneManager.setCutawayMode(false);
    const allLayersRestored = layers.every((g) => g?.visible === true);
    out.cutawayHook = {
      matched: on && off,
      allLayersHidden,
      flagOn,
      structureStays,
      allLayersRestored,
    };
  }
  // T05: exercise the peel/reveal hook behaviorally — hide the tachash
  // layer, confirm the group's visible flag flips, restore, confirm again.
  {
    const key = 'tachash';
    const group = sceneManager.coveringsGroup?.getObjectByName(
      `coverings.${key}`
    );
    const hidden = sceneManager.setCoveringLayerVisible(key, false);
    const afterHide = group ? group.visible : null;
    const restored = sceneManager.setCoveringLayerVisible(key, true);
    const afterRestore = group ? group.visible : null;
    out.revealHook = {
      key,
      matched: hidden && restored,
      hiddenOk: afterHide === false,
      restoredOk: afterRestore === true,
      unknownKeyRejected:
        sceneManager.setCoveringLayerVisible('no-such-layer', false) ===
        false,
    };
  }
  // T10: first-person navigation — scripted deterministic walks. The route
  // is driven through the REAL public API (enterFirstPerson + setYaw +
  // setScriptedKeys + fixed-dt step); nothing about the walk bypasses the
  // collision resolver. Geometry facts come from layout.js / BOUNDARIES
  // (not hand-copied); waypoints thread the confirmed gaps (north = -z):
  //   * gate: pillar corridor |z| <= 1.059 (pillars at z +/-1.143, half-width
  //     PILLAR_HALF_M = 0.084, player radius 0.22) — walked on z = 0;
  //   * burnt-offering altar (x [-4.572, -2.286], z +/-1.143) blocks the
  //     straight z = 0 line — staircase detour SOUTH to z = 1.7 (north =
  //     -z), then west to the tent-door screen pillar gap at z = 0.46
  //     (pillars at z = 0 and z = 0.9144);
  //   * Holy Place: showbread table (north, z [-1.3716, -0.9144]) and
  //     lampstand (south, declared footprint x [-11.94, -10.92], z [0.937,
  //     1.349]) — the axis leg (z = 0) passes ~0.72 m clear of the stand
  //     (player radius 0.22) and the z = 0.9 detour leg runs at x <= -12.6,
  //     WEST of the stand's footprint — no overlap either way;
  //   * veil: the central gap |z| <= 0.1532 (pillars at z +/-0.4572) is a
  //     ~0.52 m corridor vs the 0.44 m player diameter — too fragile, so
  //     the walk crosses the veil plane through the SIDE fabric window
  //     |z| in (0.7612, 1.0676) at z = 0.9. FABRIC IS PASSABLE (documented
  //     scene choice, see biblical-decisions.md): crossing the veil plane
  //     is intended behavior, not a wall breach.
  // Block tests are geometric (nearest-box lookup, not hard-coded indices)
  // and run AFTER enterFirstPerson() AND after the scripted route — step()
  // is a no-op while disabled (tests before entering would false-pass), and
  // the stand-in teleports must not precede the route or the gate entry
  // would start from inside the court instead of the true spawn. Each test
  // walks into a real collider until movement stops, then asserts: moved,
  // stopped, and final circle-vs-box clearance >= PLAYER_RADIUS_M (resolver
  // contact is strict `<`, so the resting distance >= radius holds exactly).
  const fp = sceneManager.firstPerson;
  const WALK_DT = 1 / 60; // fixed step => reproducible numbers
  const ARRIVE_TOL_M = 0.06; // "reached the waypoint" radius
  const MAX_LEG_STEPS = 3600; // 60 s worst case per leg
  const near = (a, b, eps) => Math.abs(a - b) <= eps;

  // Walk a leg: face (tx, tz), hold W until within ARRIVE_TOL_M.
  function walkLeg(tx, tz) {
    const yaw = Math.atan2(-(tx - fp.position.x), -(tz - fp.position.z));
    fp.setYaw(yaw);
    fp.setScriptedKeys(['KeyW']);
    let pos = { ...fp.position };
    let steps = 0;
    let arrived = false;
    while (steps < MAX_LEG_STEPS) {
      pos = fp.step(WALK_DT);
      steps++;
      if (Math.hypot(tx - pos.x, tz - pos.z) < ARRIVE_TOL_M) {
        arrived = true;
        break;
      }
    }
    fp.setScriptedKeys([]);
    return {
      to: [tx, tz],
      arrived,
      steps,
      at: [round3(pos.x), round3(pos.z)],
    };
  }
  const round3 = (v) => Math.round(v * 1000) / 1000;

  // Orbit camera state to restore to (captured BEFORE entering FP mode):
  const orbitBefore = {
    pos: sceneManager.camera.position.toArray(),
    quat: sceneManager.camera.quaternion.toArray(),
  };

  // Nearest collider box to (x, z) by box-center distance. COLLIDERS boxes
  // carry no name field, so block tests identify their target geometrically
  // (the caller asserts the bounds), never by hard-coded index.
  function boxNear(x, z) {
    let best = null;
    let bestD2 = Infinity;
    for (const box of COLLIDERS) {
      const cx = (box.minX + box.maxX) / 2;
      const cz = (box.minZ + box.maxZ) / 2;
      const d2 = (cx - x) ** 2 + (cz - z) ** 2;
      if (d2 < bestD2) {
        bestD2 = d2;
        best = box;
      }
    }
    return best;
  }

  // Block test: stand at `from`, face the nearest box's center, hold W and
  // step until movement stops. One step() moves only ~0.023 m, so a single
  // step proves nothing — loop until a proposal is refused (cap 900 steps =
  // 15 s worst case). Uses the REAL colliders; no teleporting inside
  // geometry. Returns the distance moved, whether motion stopped, and the
  // resting circle-vs-AABB clearance (the resolver's contact test is strict
  // `<`, so a resting clearance >= PLAYER_RADIUS_M must hold).
  function blockedInto(from) {
    const box = boxNear(from.x, from.z);
    const cx = (box.minX + box.maxX) / 2;
    const cz = (box.minZ + box.maxZ) / 2;
    fp.position.x = from.x;
    fp.position.z = from.z;
    fp.setYaw(Math.atan2(-(cx - from.x), -(cz - from.z)));
    fp.setScriptedKeys(['KeyW']);
    let pos = { x: from.x, z: from.z };
    let moved = 0;
    let steps = 0;
    let stopped = false;
    while (steps < 900) {
      const prev = pos;
      pos = fp.step(WALK_DT);
      steps++;
      moved = Math.max(moved, Math.hypot(pos.x - from.x, pos.z - from.z));
      // "Stopped" = resolver refused the proposal: per-step displacement
      // collapses from the full ~0.0233 m to float noise. Strict equality
      // is too brittle — facing a wall head-on gives yaw = pi/2, whose
      // cos is 6.1e-17, so the accepted lateral slide drifts z by ~1e-18
      // m/step and positions never repeat exactly. 1e-9 m (1 nm) sits 7
      // orders below real motion and 6 above the noise floor:
      if (Math.hypot(pos.x - prev.x, pos.z - prev.z) < 1e-9) {
        stopped = true; // resolver refused the proposal => movement stopped
        break;
      }
    }
    fp.setScriptedKeys([]);
    // Resting clearance: distance from the player circle's center to the
    // box's closest point (circle-vs-AABB).
    const nx = Math.max(box.minX, Math.min(pos.x, box.maxX));
    const nz = Math.max(box.minZ, Math.min(pos.z, box.maxZ));
    return {
      from: [from.x, from.z],
      to: [round3(pos.x), round3(pos.z)],
      moved: round3(moved),
      steps,
      stopped,
      clearance: round3(Math.hypot(pos.x - nx, pos.z - nz)),
      box: { minX: box.minX, maxX: box.maxX, minZ: box.minZ, maxZ: box.maxZ },
    };
  }
  // Block-test stand-ins — the blockedInto() CALLS run inside try after the
  // scripted route (step() is a no-op while disabled, so the tests must not
  // run before enterFirstPerson(); and they must not run before the route,
  // or the stand-in teleport would start the walk from inside the court):
  //  * Court fence — the north hanging's inner face (maxZ = -11.33)
  //    approached from inside the court: stand at (0, -10.5), walk NORTH
  //    (-z) into it. Identity is geometric: the target box must be the wide
  //    north hanging (x-span 45.72 m, maxZ <= -11.0), not the south hanging
  //    or an end wall.
  const fenceStand = { x: 0, z: -10.5 };
  //  * Bronze altar approached from the EAST on the court axis: stand at
  //    (-1.429, 0) — nearest box is the altar (center distance 2.0 m vs
  //    4.29 m for the laver) — and walk west into its east face
  //    (maxX = -2.286). Identity is geometric: a 2.286 x 2.286 m footprint
  //    (5 x 5 cubits, 27:1).
  const altarStand = { x: -1.429, z: 0 };

  // The scripted route (legs run in order from the spawn):
  const legs = [];
  let routeCompleted = false;
  let enteredTent = false;
  let crossedVeil = false;
  // Precondition for the block tests: the controller must be ENABLED —
  // step() is a no-op while disabled, so they run only after entering:
  const entered = sceneManager.enterFirstPerson();
  const enabledOk = fp.enabled === true;
  const spawn = { x: fp.position.x, z: fp.position.z };
  const spawnOk =
    near(spawn.x, SPAWN.x, 1e-9) && near(spawn.z, SPAWN.z, 1e-9);
  try {
    // 1) Court approach and east-gate entry (crosses BOUNDARIES.gateX =
    //    22.86 on the z = 0 pillar corridor, from the true spawn OUTSIDE):
    legs.push(walkLeg(19.86, 0));
    const gateCrossed = legs[0].arrived && legs[0].at[0] < BOUNDARIES.gateX &&
      spawn.x > BOUNDARIES.gateX;
    // 2) Court axis walk to the altar's east side, then the staircase
    //    detour SOUTH around it (the altar's z +/-1.143 blocks z = 0):
    legs.push(walkLeg(0, 0));
    legs.push(walkLeg(0, 1.7));
    legs.push(walkLeg(-5.0, 1.7));
    // 3) Down to the door-screen pillar gap (z = 0.46; window 0.304-0.6104
    //    between the pillars at z = 0 and z = 0.9144) and THROUGH it into
    //    the tent (passable fabric screen):
    legs.push(walkLeg(-5.0, 0.9));
    legs.push(walkLeg(-6.5, 0.9));
    legs.push(walkLeg(-6.5, 0.46));
    legs.push(walkLeg(-8.0, 0.46));
    enteredTent = fp.position.x < TENT_ANCHORS.eastFaceX;
    // 4) Holy Place inspection point on the axis (showbread table north,
    //    lampstand south — the stand's declared footprint starts at
    //    z = 0.937 and the table ends at z = -0.9144, so the axis leg has
    //    ~0.72 m clearance each side at player radius 0.22):
    legs.push(walkLeg(TENT_ANCHORS.holyCenterX, 0));
    // 5) Two-leg lampstand detour (conservative): go west along the axis to
    //    x = -12.6 (west of the stand's footprint, x >= -11.94), then south
    //    to z = 0.9 — that leg never overlaps the stand's footprint:
    legs.push(walkLeg(-12.6, 0));
    legs.push(walkLeg(-12.6, 0.9));
    // 6) Cross the veil plane through the SIDE fabric window (|z| in
    //    (0.7612, 1.0676) at z = 0.9 — fabric is passable, a documented
    //    scene choice; the central gap is too fragile at 0.52 m wide):
    legs.push(walkLeg(-16.8, 0.9));
    crossedVeil = fp.position.x < BOUNDARIES.veilPlaneX;
    // 7) Most Holy inspection point, east of the ark (body face -19.2024,
    //    clearance 0.914 m), clear of the west wall, and ~0.7 m clear of
    //    the pole ends (x ≈ -17.945, z = ±0.62 — poles not collided):
    legs.push(walkLeg(TENT_ANCHORS.mostHolyCenterX, 0));
    routeCompleted = legs.every((l) => l.arrived);
    // Eye height is only written by step() (enable() sets rotation only),
    // so compare AFTER the walk against the exported constant:
    const eyeOk = near(sceneManager.camera.position.y, EYE_HEIGHT_M, 1e-9);
    const holyPlaceReached = routeCompleted &&
      near(legs[8].at[0], TENT_ANCHORS.holyCenterX, 0.07) &&
      near(legs[8].at[1], 0, 0.07);
    const mostHolyReached = routeCompleted && crossedVeil &&
      near(legs[12].at[0], TENT_ANCHORS.mostHolyCenterX, 0.07) &&
      near(legs[12].at[1], 0, 0.07) &&
      fp.position.x > TENT_ANCHORS.westFaceX;
    // Route endpoint captured BEFORE the block tests teleport the player to
    // their stand-ins:
    const routeEnd = [round3(fp.position.x), round3(fp.position.z)];
    // Block tests (inside FP mode, from the stand-ins above):
    const fenceBlock = blockedInto(fenceStand);
    const altarBlock = blockedInto(altarStand);
    const fenceOk =
      fenceBlock.moved > 0.3 && fenceBlock.stopped &&
      fenceBlock.clearance >= PLAYER_RADIUS_M - 1e-6 &&
      fenceBlock.box.maxZ <= -11.0 &&
      fenceBlock.box.maxX - fenceBlock.box.minX > 30;
    const altarOk =
      altarBlock.moved > 0.3 && altarBlock.stopped &&
      altarBlock.clearance >= PLAYER_RADIUS_M - 1e-6 &&
      near(altarBlock.box.maxX - altarBlock.box.minX, 2.286, 1e-6) &&
      near(altarBlock.box.maxZ - altarBlock.box.minZ, 2.286, 1e-6);
    out.navigation = {
      entered,
      enabledOk,
      spawnOk,
      eyeOk,
      spawn: [round3(spawn.x), round3(spawn.z)],
      speedNote: `walk ${WALK_SPEED_MPS} m/s, radius ${PLAYER_RADIUS_M} m, ` +
        `dt ${WALK_DT.toFixed(4)} s`,
      gateCrossed,
      enteredTent,
      holyPlaceReached,
      crossedVeil,
      mostHolyReached,
      routeCompleted,
      legs,
      blockedTests: { fenceBlock, altarBlock, fenceOk, altarOk },
      finalPosition: routeEnd,
    };
  } catch (err) {
    out.navigation = { error: String(err), legs };
  } finally {
    fp.setScriptedKeys([]);
    // Deterministic exit: orbit camera restored EXACTLY, orbit re-enabled:
    const exited = sceneManager.exitFirstPerson();
    const posRestored =
      near(sceneManager.camera.position.x, orbitBefore.pos[0], 1e-9) &&
      near(sceneManager.camera.position.y, orbitBefore.pos[1], 1e-9) &&
      near(sceneManager.camera.position.z, orbitBefore.pos[2], 1e-9);
    const quatRestored = sceneManager.camera.quaternion.toArray()
      .every((v, i) => near(v, orbitBefore.quat[i], 1e-9));
    const controlsBack = sceneManager.controls.enabled === true;
    out.navigation ??= {};
    out.navigation.exit = {
      exited,
      fpOff: sceneManager.isFirstPerson() === false,
      posRestored,
      quatRestored,
      controlsBack,
      cameraAt: sceneManager.camera.position.toArray().map(round3),
    };
  }
  try {
    // Sampled in the same tick as the render, before the buffer is swapped.
    const gl = sceneManager.renderer.getContext();
    const w = gl.drawingBufferWidth;
    const h = gl.drawingBufferHeight;
    const colors = new Set();
    let minLum = 255;
    let maxLum = 0;
    const px = new Uint8Array(4);
    for (let iy = 0; iy < 8; iy++) {
      for (let ix = 0; ix < 8; ix++) {
        const x = Math.floor(((ix + 0.5) / 8) * w);
        const y = Math.floor(((iy + 0.5) / 8) * h);
        gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        colors.add((px[0] << 16) | (px[1] << 8) | px[2]);
        const lum = 0.2126 * px[0] + 0.7152 * px[1] + 0.0722 * px[2];
        if (lum < minLum) minLum = lum;
        if (lum > maxLum) maxLum = lum;
      }
    }
    out.pixelSample = {
      grid: '8x8',
      uniqueColors: colors.size,
      minLuminance: Math.round(minLum),
      maxLuminance: Math.round(maxLum),
    };
  } catch (err) {
    out.pixelSample = { error: String(err) };
  }
  // T11: info panel wiring — open/close lifecycle, highlight scene-child
  // count (12 → 13 while a geometric entry is open, back to 12 for text-only
  // entries and after close), object list button count, first-wins part
  // lookup, Escape-to-close. Runs last so the T10 baselines above (draw
  // stats, sceneChildren) are untouched; state is restored before exit.
  {
    const ip = window.__infoPanel;
    const childrenBefore = sceneManager.scene.children.length;
    const hl = () => sceneManager.scene.getObjectByName('infoPanelHighlight');
    const results = {
      available: !!ip,
      objectCount: ip ? ip.objectCount : null,
      listButtons: ip
        ? ip.elements.list.querySelectorAll('button').length
        : null,
      firstWinsLookup:
        getObjectByPartId('gateScreen')?.id === 'gateScreen' &&
        getObjectByPartId('courtPostBase')?.id === 'courtyard' &&
        // T13/KI-13 resolution: tentMiddleBar is now APPLIED (the middle
        // bar carries its own META entry) — it must resolve to the boards
        // entry (previously asserted null while the id was dead).
        getObjectByPartId('tentMiddleBar')?.id === 'tabernacleBoards',
    };
    if (ip) {
      ip.openById('brazenAltar');
      results.openGeometric = {
        isOpen: ip.isOpen(),
        currentId: ip.currentId(),
        sceneChildren: sceneManager.scene.children.length,
        highlightIsBox3Helper: hl()?.type === 'Box3Helper',
      };
      ip.openByPartId('tentBoard');
      results.partLookup = {
        currentId: ip.currentId(),
        sceneChildren: sceneManager.scene.children.length,
      };
      ip.openById('priestlyGarments');
      results.textOnly = {
        isOpen: ip.isOpen(),
        currentId: ip.currentId(),
        sceneChildren: sceneManager.scene.children.length,
        // getObjectByName returns undefined (not null) when absent — use !x.
        highlightPresent: !!hl(),
      };
      ip.openById('laver');
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }));
      results.escapeClosed = !ip.isOpen();
      ip.close();
      results.closed = {
        sceneChildren: sceneManager.scene.children.length,
        highlightPresent: !!hl(),
        panelHidden: ip.elements.panel.style.display === 'none',
      };
      results.stateRestored =
        sceneManager.scene.children.length === childrenBefore;
    }
    out.infoPanel = results;
  }
  // T12: guided tour + scene-controls wiring. Runs LAST: drives
  // tour.update(dt) deterministically (fixed dt, the T10 pattern), walks
  // all 14 stops in order, and tests pause / auto-advance / drag-cancel /
  // instant-exit restore / the walk-mode handoff guard / every deferred
  // toggle UI. Everything is restored before the block ends (scene
  // children back to baseline, camera home, all toggles at defaults).
  {
    const t = window.__tour;
    const sc = window.__sceneControls;
    const near3 = (a, b, eps = 1e-3) =>
      Array.isArray(a) && Array.isArray(b) &&
      a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < eps);
    const settle = () => {
      for (let i = 0; i < 120; i++) t.update(1 / 60); // 2 s > 1.6 s flight
    };
    const tourHl = () =>
      sceneManager.scene.getObjectByName(t.highlightName) !== undefined;
    const results = {
      available: !!t && !!sc,
      stopCount: t ? t.stopCount : null,
      stopOrderMatchesSpec:
        !!t &&
        TOUR_STOPS.length === 14 &&
        TOUR_STOPS.every((s, i) => s.title === TOUR_SPEC_TITLES[i]) &&
        TOUR_STOPS.every(
          (s) =>
            s.body.length > 0 &&
            s.refs.length > 0 &&
            // T25: every stop carries a spoken narration script (the card
            // displays audio, not text; the data keeps both).
            typeof s.narration === 'string' && s.narration.length > 0 &&
            Array.isArray(s.entryIds) &&
            s.entryIds.length > 0 &&
            s.entryIds.every((id) => getObjectById(id) !== null) &&
            s.pose.pos.length === 3 &&
            s.pose.target.length === 3
        ),
    };
    if (t && sc) {
      // Isolate highlight counts: make sure the info panel is closed.
      window.__infoPanel.close();
      const poseBefore = {
        pos: sceneManager.camera.position.toArray(),
        target: sceneManager.controls.target.toArray(),
      };
      // Walk-mode handoff guard: FP owns the camera — starting the tour
      // must exit walk mode first, then snapshot the restored orbit state.
      const fpEntered = sceneManager.enterFirstPerson();
      const tourStarted = t.start();
      results.fpHandoff = {
        fpEntered,
        tourStarted,
        fpOffAfterStart: sceneManager.isFirstPerson() === false,
        active: t.isActive(),
        stopIndex: t.stopIndex(),
        cardVisible: t.card.style.display === 'block',
      };
      settle();
      const stop0 = TOUR_STOPS[0].pose;
      const pose0 = t.getCameraPose();
      results.stop0Reached = {
        transitionOver: t.transitionActive() === false,
        posOk: near3(pose0.pos, stop0.pos),
        targetOk: near3(pose0.target, stop0.target),
        highlightPresent: tourHl(),
        sceneChildren: sceneManager.scene.children.length,
        counterOk: t.card.textContent.includes('stop 1 of 14'),
        // Stop 1 is far outside the court → bottom-centre slot.
        cardAtBottom: t.getCardPlacement() === 'bottom',
      };
      // T25: narration-driven advance. The headless run has no user
      // gesture, so real audio may or may not start; every narration
      // branch below is driven by SYNTHETIC media events dispatched on
      // the exposed element (t.audio), so the assertions are
      // deterministic either way.
      // (a) Fallback dwell path (audio unavailable): a synthetic 'error'
      //     forces 'failed', then the original dwell-timer test runs.
      t.audio.dispatchEvent(new Event('error'));
      const realDwell = t.dwellMs;
      t.dwellMs = 100;
      t.update(0.15);
      results.autoAdvance = { stopIndexAfterTick: t.stopIndex() };
      t.dwellMs = realDwell;
      settle(); // arrive at stop 1
      results.dwellDefault = realDwell === 12000;
      // Pause freezes the tour (narration + timers).
      t.pause();
      const frozenStop = t.stopIndex();
      t.update(30); // 30 s of ticks while paused — must NOT advance
      results.pause = {
        paused: t.isPaused(),
        frozen: t.stopIndex() === frozenStop,
      };
      t.resume();
      // (b) The tour advances ONLY when the narration completes: a
      //     synthetic 'ended' arms the post-narration beat, and the
      //     advance waits for that beat to elapse.
      t.audio.dispatchEvent(new Event('ended'));
      const realPost = t.postNarrationDwellMs;
      t.postNarrationDwellMs = 50;
      t.update(0.02); // 20 ms < 50 ms: must NOT advance yet
      const notYet = t.stopIndex();
      t.update(0.04); // 60 ms total > 50 ms: advance to stop 3
      results.narrationAdvance = {
        gatedBeforeBeatEnd: notYet === 1,
        stopIndexAfterEnd: t.stopIndex(),
      };
      t.postNarrationDwellMs = realPost;
      // (c) While the narration plays, 30 s of ticks must NOT advance.
      t.audio.dispatchEvent(new Event('play')); // -> 'playing', beat reset
      t.update(30); // also lands the flight begun by (b)
      results.narrationGate = { frozenWhilePlaying: t.stopIndex() === 2 };
      settle();
      // (d) Pause also freezes the post-narration beat.
      t.audio.dispatchEvent(new Event('ended'));
      t.pause();
      const frozenStop2 = t.stopIndex();
      t.update(30); // beat would elapse; the tour must hold
      results.pauseDuringBeat = { frozen: t.stopIndex() === frozenStop2 };
      t.resume();
      t.prev(); // back to stop 2 (index 1) so the walk below covers 2..13
      settle();
      results.narrationOk =
        results.autoAdvance.stopIndexAfterTick === 1 &&
        results.dwellDefault === true &&
        results.pause.frozen === true &&
        results.narrationAdvance.gatedBeforeBeatEnd === true &&
        results.narrationAdvance.stopIndexAfterEnd === 2 &&
        results.narrationGate.frozenWhilePlaying === true &&
        results.pauseDuringBeat.frozen === true;
      // Walk stops 2..13 with next(); each must settle on its pose.
      let walkOk = true;
      for (let i = 2; i < 14; i++) {
        const moved = t.next();
        settle();
        const stop = TOUR_STOPS[i].pose;
        const pose = t.getCameraPose();
        if (
          !moved ||
          t.stopIndex() !== i ||
          !near3(pose.pos, stop.pos) ||
          !near3(pose.target, stop.target) ||
          !tourHl()
        ) {
          walkOk = false;
        }
        // Adaptive card placement (UI): the stop's own pose decides inside
        // vs outside — recomputed here from TENT_ANCHORS, independently of
        // tour.js's own test. Interior stops (7–13) → 'top', exterior →
        // 'bottom'.
        const inside =
          stop.pos[0] >= TENT_ANCHORS.westFaceX &&
          stop.pos[0] <= TENT_ANCHORS.eastFaceX &&
          stop.pos[2] >= TENT_ANCHORS.northFaceZ &&
          stop.pos[2] <= TENT_ANCHORS.southFaceZ;
        if (t.getCardPlacement() !== (inside ? 'top' : 'bottom')) {
          walkOk = false;
        }
      }
      results.walkAllStops = {
        walkOk,
        finalStopIndex: t.stopIndex(),
        nextDisabledAtEnd: t.next() === false && t.stopIndex() === 13,
        prevWorks: t.prev() === true && t.stopIndex() === 12,
      };
      settle(); // arrive back at stop 12
      // Drag-cancel: begin a transition, interrupt it mid-flight.
      t.next(); // transition to stop 13 begins
      results.interrupt = {
        interrupted: t.interrupt() === true,
        transitionOver: t.transitionActive() === false,
        controlsEnabled: sceneManager.controls.enabled === true,
        idempotentSecondCall: t.interrupt() === false,
      };
      // Instant exit: camera restored to the pre-tour state, scene clean.
      const exitOk = t.exit({ instant: true });
      const poseAfter = t.getCameraPose();
      results.exit = {
        exitOk,
        active: t.isActive() === false,
        posRestored: near3(poseAfter.pos, poseBefore.pos, 1e-6),
        targetRestored: near3(poseAfter.target, poseBefore.target, 1e-6),
        controlsEnabled: sceneManager.controls.enabled === true,
        highlightGone: !tourHl(),
        sceneChildren: sceneManager.scene.children.length,
        cardHidden: t.card.style.display === 'none',
        savedStateCleared: t.getSavedState() === null,
      };
      // Not trapped: the tour can be restarted after exit.
      const restartOk = t.start();
      t.exit({ instant: true });
      results.restartOk =
        restartOk && t.isActive() === false &&
        near3(t.getCameraPose().pos, poseBefore.pos, 1e-6);
      // ------------------------------------------------- toggle UI (T05–T09)
      const layerNames = ['linenTabernacle', 'goatsHairTent', 'ramsSkins', 'tachash', 'goatskins'];
      const layerVisible = (key) =>
        sceneManager.coveringsGroup.getObjectByName(`coverings.${key}`).visible;
      const allLayersVisible = () => layerNames.every(layerVisible);
      const fire = (cb) => {
        cb.dispatchEvent(new Event('change'));
      };
      sc.cutawayCb.checked = true;
      fire(sc.cutawayCb);
      const cutawayHid = !allLayersVisible();
      const layersUnchecked = sc.layerCbs.every(({ cb }) => cb.checked === false);
      sc.cutawayCb.checked = false;
      fire(sc.cutawayCb);
      const cutawayRestored = allLayersVisible();
      const tachashCb = sc.layerCbs.find(({ key }) => key === 'tachash').cb;
      tachashCb.checked = false;
      fire(tachashCb);
      const tachashHidden = layerVisible('tachash') === false;
      tachashCb.checked = true;
      fire(tachashCb);
      const tachashRestored = layerVisible('tachash') === true;
      sc.fireCb.checked = false;
      fire(sc.fireCb);
      const fireOff = sceneManager.furnishingsDiagnostics.fireVisible === false;
      sc.fireCb.checked = true;
      fire(sc.fireCb);
      const fireOn = sceneManager.furnishingsDiagnostics.fireVisible === true;
      sc.flamesCb.checked = false;
      fire(sc.flamesCb);
      const flamesOff = sceneManager.holyPlaceDiagnostics.lightsVisible === false;
      sc.flamesCb.checked = true;
      fire(sc.flamesCb);
      const flamesOn = sceneManager.holyPlaceDiagnostics.lightsVisible === true;
      sc.smokeCb.checked = false;
      fire(sc.smokeCb);
      const smokeOff =
        sceneManager.holyPlaceDiagnostics.incenseAltar.smokeVisible === false;
      sc.smokeCb.checked = true;
      fire(sc.smokeCb);
      const smokeOn =
        sceneManager.holyPlaceDiagnostics.incenseAltar.smokeVisible === true;
      sc.overlayCb.checked = true;
      fire(sc.overlayCb);
      const overlayOn =
        sceneManager.mostHolyDiagnostics.contents.overlayVisible === true;
      sc.overlayCb.checked = false;
      fire(sc.overlayCb);
      const overlayOff =
        sceneManager.mostHolyDiagnostics.contents.overlayVisible === false;
      results.toggles = {
        cutawayHid,
        layersUnchecked,
        cutawayRestored,
        tachashHidden,
        tachashRestored,
        fireOff,
        fireOn,
        flamesOff,
        flamesOn,
        smokeOff,
        smokeOn,
        overlayOn,
        overlayOff,
        overlayDefaultHidden:
          sceneManager.mostHolyDiagnostics.contents.overlayDefaultVisible === false,
        allDefaultsRestored:
          allLayersVisible() &&
          sceneManager.furnishingsDiagnostics.fireVisible === true &&
          sceneManager.holyPlaceDiagnostics.lightsVisible === true &&
          sceneManager.holyPlaceDiagnostics.incenseAltar.smokeVisible === true &&
          sceneManager.mostHolyDiagnostics.contents.overlayVisible === false,
      };
      results.finalSceneChildren = sceneManager.scene.children.length;
    }
    out.tour = results;
  }
  // -------------------------------------------------------------------- T14
  // VR exploration mode. ADDITIVE block (t13 aggregation untouched):
  // capability detection, PURE orientation math (known-vector checks),
  // eye-camera parameters, viewpoint sanity, and a full test-mode
  // fallback session (Cardboard path) driven headlessly — stationary-by-
  // default pads, gaze dwell + look-away cancel, teleport via fade,
  // recenter, unsupported-hardware no-crash path, and teardown restoring
  // scene children / controls / render path exactly. VR must NOT
  // auto-start the tour. NOTE: real-hardware verification (WebXR session
  // on a headset, gyroscope on a phone in a Cardboard viewer) is a
  // separate MANUAL step — desktop emulation cannot verify it
  // (docs/vr-compatibility.md). Hence T14 stays IMPLEMENTED here.
  {
    const v = window.__vr;
    const results = { available: !!v };
    if (v) {
      const near = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;
      const near3 = (a, b, eps = 1e-3) =>
        Array.isArray(a) && Array.isArray(b) &&
        a.length === b.length && a.every((val, i) => Math.abs(val - b[i]) < eps);
      // Quaternion equality up to sign (q and -q are the same rotation).
      const quatNear = (qa, qb, eps = 1e-9) =>
        Math.abs(
          Math.abs(qa.x * qb.x + qa.y * qb.y + qa.z * qb.z + qa.w * qb.w) - 1
        ) < eps;
      // A THREE.Quaternion instance to clone for scratch vectors (main.js
      // does not import three directly).
      const protoQ = sceneManager.camera.quaternion.clone();
      const identityQ = () => protoQ.clone().identity();
      try {
        // --- capability detection settles without throwing ---
        const caps = await v.ready;
        results.capabilities = {
          settled: typeof caps === 'object' && caps !== null,
          webxrApi: caps.webxrApi,
          deviceOrientationEvent: caps.deviceOrientationEvent,
          summaryIsString:
            typeof v.capabilities().summary === 'string' &&
            v.capabilities().summary.length > 0,
        };

        // --- pure orientation math: known vectors ---
        // (alpha, beta, gamma) = (0,0,0) must yield exactly the -90° X
        // camera correction quaternion (-√½, 0, 0, √½).
        const q0 = protoQ.clone();
        deviceOrientationQuaternion(q0, 0, 0, 0, 0);
        const sq = Math.SQRT1_2;
        results.identityPose =
          near(q0.x, -sq) && near(q0.y, 0) && near(q0.z, 0) && near(q0.w, sq);
        // Unit-length invariance across sample angles (no NaN/degenerate).
        let unitOk = true;
        for (const [a, b, g] of [
          [0, 0, 0], [45, 30, -15], [90, -60, 45], [180, 90, 0], [359, -179, 179],
        ]) {
          const q = protoQ.clone();
          deviceOrientationQuaternion(q, a, b, g, 0);
          if (Math.abs(Math.hypot(q.x, q.y, q.z, q.w) - 1) > 1e-9) unitOk = false;
        }
        results.unitLength = unitOk;
        // Recenter = baseline⁻¹ * world: identity when world === baseline,
        // pass-through when the baseline is identity.
        const w = protoQ.clone();
        deviceOrientationQuaternion(w, 30, 20, -15, 0);
        const rq = protoQ.clone();
        recenteredQuaternion(rq, w, w);
        results.recenterIdentity = quatNear(rq, identityQ());
        const rq2 = protoQ.clone();
        recenteredQuaternion(rq2, w, identityQ());
        results.recenterPassThrough = quatNear(rq2, w);

        // --- eye-camera parameters (side-by-side halves + IPD offset) ---
        const ep = computeEyeCameraParams({
          canvasWidth: 1920, canvasHeight: 1080, ipdM: 0.064,
        });
        results.eyeParams =
          ep.eyeWidth === 960 && ep.eyeHeight === 1080 &&
          near(ep.aspect, 960 / 1080, 1e-12) &&
          near(ep.eyeOffsetM, 0.032, 1e-12);
        const epOdd = computeEyeCameraParams({
          canvasWidth: 1921, canvasHeight: 1080, ipdM: 0.064,
        });
        results.eyeParamsOddWidth =
          epOdd.eyeWidth === 960 && epOdd.eyeHeight === 1080;

        // --- yaw convention + viewpoint sanity ---
        results.yawConvention =
          near(yawToward(0, 0, -1, 0), Math.PI / 2, 1e-12) && // west
          near(yawToward(0, 0, 1, 0), -Math.PI / 2, 1e-12) && // east
          near(yawToward(0, 0, 0, -1), 0, 1e-12); // -Z (north)
        let vpOk = VR_VIEWPOINTS.length === 6;
        for (const vp of VR_VIEWPOINTS) {
          // Every viewpoint stands inside the court.
          if (!(
            vp.x > COURT_BOUNDS.minX && vp.x < COURT_BOUNDS.maxX &&
            vp.z > COURT_BOUNDS.minZ && vp.z < COURT_BOUNDS.maxZ
          )) vpOk = false;
          // Each faces its labelled subject: forward = (-sin yaw, -cos yaw).
          const dx = vp.lookAt.x - vp.x;
          const dz = vp.lookAt.z - vp.z;
          const dl = Math.hypot(dx, dz);
          const fwd = (-Math.sin(vp.yaw) * dx + -Math.cos(vp.yaw) * dz) / dl;
          if (!(fwd > 0.999)) vpOk = false;
          // Interior viewpoints sit inside the tent footprint.
          if (vp.x < TENT_ANCHORS.eastFaceX) {
            if (!(
              vp.x > TENT_ANCHORS.westFaceX &&
              vp.z > TENT_ANCHORS.northFaceZ &&
              vp.z < TENT_ANCHORS.southFaceZ
            )) vpOk = false;
          }
        }
        results.viewpoints = vpOk;

        // --- test-mode fallback session (Cardboard path) ---
        const childrenBefore = sceneManager.scene.children.length;
        const fovBefore = sceneManager.camera.fov;
        const tourBefore = window.__tour.isActive();
        const started = await v.startCardboard({ testMode: true });
        const yaw0 = v._yawQuat.clone(); // viewpoint-0 facing, set at start
        const st = v._debugState();
        results.session = {
          started: started === true,
          mode: st.mode,
          sceneChildrenDuring: st.sceneChildren,
          transientAdded: st.sceneChildren - childrenBefore,
          controlsDisabled: st.controlsEnabled === false,
          overrideSet: st.overrideSet === true,
          padsHiddenByDefault: st.padsVisible === false,
          eyeOffsets:
            near(st.eyes.leftX, -0.032, 1e-12) &&
            near(st.eyes.rightX, 0.032, 1e-12),
          headAtEyeHeight: near3(
            st.headPos,
            [VR_VIEWPOINTS[0].x, EYE_HEIGHT_M, VR_VIEWPOINTS[0].z],
            1e-9
          ),
          // VR NEVER auto-starts the tour (spec requirement).
          tourNotAutoStarted:
            window.__tour.isActive() === false && tourBefore === false,
          domBarSuppressedInTestMode: v._barEl === null,
        };

        // Frame ticks run without throwing (gaze raycast + dwell state).
        let ticksOk = true;
        try {
          for (let i = 0; i < 10; i++) v.update(1 / 60);
        } catch {
          ticksOk = false;
        }
        results.session.updateTicksNoThrow = ticksOk;

        // Orientation listener drives the head; recenter snaps back.
        v._onDeviceOrientation({ alpha: 40, beta: 12, gamma: -6 });
        v.update(1 / 60);
        const headQ = v.headGroup.quaternion.clone();
        results.orientation = {
          finite: [headQ.x, headQ.y, headQ.z, headQ.w].every(Number.isFinite),
          changedFromRest: !quatNear(headQ, yaw0, 1e-9),
        };
        v._recenter();
        v.update(1 / 60);
        results.orientation.recentered = quatNear(v.headGroup.quaternion, yaw0, 1e-9);

        // Gaze dwell: progress accumulates on a stable target, look-away
        // cancels instantly, completion fires the action + cooldown.
        const dwellBtn = { kind: 'button', action: 'recenter' };
        v._updateDwell(0.6, dwellBtn);
        const progressed = v._dwellProgress > 0.4 && v._dwellProgress < 0.6;
        v._updateDwell(0.6, null); // look away → instant cancel
        const cancelled = v._dwellProgress === 0 && v._dwellKey === '';
        v._updateDwell(VR_DEFAULTS.dwellS + 0.05, dwellBtn); // completes
        const fired = v._cooldown > 0 && v._dwellProgress === 0;
        results.dwell = { progressed, cancelled, fired };

        // Teleport via fade lands exactly on the target viewpoint.
        const targetVp = VR_VIEWPOINTS[2];
        v._beginTeleport(targetVp);
        for (let i = 0; i < 90; i++) v.update(1 / 60); // 1.5 s > 2 × fadeS
        results.teleport = near3(
          v.headGroup.position.toArray(),
          [targetVp.x, EYE_HEIGHT_M, targetVp.z],
          1e-9
        );

        // Teardown: exact restore of scene / controls / render path.
        const stopped = v.stop('selfcheck');
        const stAfter = v._debugState();
        results.teardown = {
          stopped: stopped === true,
          active: stAfter.active === false,
          sceneChildrenRestored: stAfter.sceneChildren === childrenBefore,
          overrideCleared:
            stAfter.overrideSet === false && sceneManager.renderOverride === null,
          controlsBack: stAfter.controlsEnabled === true,
          headRemoved: v.headGroup === null && v.eyeCameras === null,
          vrRootRemoved: v.vrRoot === null && v.followGroup === null,
          cameraFovUntouched: near(sceneManager.camera.fov, fovBefore, 1e-12),
          idempotentSecondStop: v.stop() === false,
        };

        // Unsupported-hardware path: start() explains, never throws.
        const savedDetect = v._detectPromise;
        v._detectPromise = Promise.resolve({
          webxrApi: false,
          webxrImmersiveVr: false,
          deviceOrientationEvent: false,
          orientationPermissionRequired: false,
          secureContext: true,
          fullscreenApi: false,
        });
        let unsupportedOk = false;
        try {
          unsupportedOk = (await v.start()) === false && v.active === false;
        } catch {
          unsupportedOk = false;
        }
        v._detectPromise = savedDetect;
        results.unsupportedNoCrash = unsupportedOk;

        results.error = null;
      } catch (err) {
        results.error = String(err);
      }
    }
    out.vr = results;
  }
  // -------------------------------------------------------------------- T15
  // Tribal camps (Num 2 ESV): EXPLICIT arrangement (sides, tribal order,
  // chiefs, censuses, march order — hardcoded expectations below are the
  // numbers-2 text, docs/source-verses/numbers-2.md; Levite directions
  // numbers-3.md) vs INFERRED layout (compressed scale, tent counts via the
  // documented rule max(6, round(census/4000)) — U-20). The builder's
  // geometry audits (radial facing per Num 2:2, cluster sides, court
  // clearance) plus the toggle hook (off → on, restored) are exercised; the
  // scene-children baseline is now 15 (T20's ground scatter is the 15th
  // direct scene child — see the T20 note in docs/implementation-log.md).
  {
    const d = sceneManager.campsDiagnostics;
    const results = { available: !!d };
    if (d) {
      results.diagnostics = {
        // --- explicit Num 2 data (hardcoded from the ESV text) ---
        divisionSides:
          d.divisionSides.judah === 'east' &&
          d.divisionSides.reuben === 'south' &&
          d.divisionSides.ephraim === 'west' &&
          d.divisionSides.dan === 'north',
        marchOrder: d.marchOrder.join(',') === 'judah,reuben,ephraim,dan',
        censusJudah:
          d.census.judah.total === 186400 &&
          d.census.judah.tribes.judah === 74600 &&
          d.census.judah.tribes.issachar === 54400 &&
          d.census.judah.tribes.zebulun === 57400,
        censusReuben:
          d.census.reuben.total === 151450 &&
          d.census.reuben.tribes.reuben === 46500 &&
          d.census.reuben.tribes.simeon === 59300 &&
          d.census.reuben.tribes.gad === 45650,
        censusEphraim:
          d.census.ephraim.total === 108100 &&
          d.census.ephraim.tribes.ephraim === 40500 &&
          d.census.ephraim.tribes.manasseh === 32200 &&
          d.census.ephraim.tribes.benjamin === 35400,
        censusDan:
          d.census.dan.total === 157600 &&
          d.census.dan.tribes.dan === 62700 &&
          d.census.dan.tribes.asher === 41500 &&
          d.census.dan.tribes.naphtali === 53400,
        totalListed: d.census.totalListed === 603550, // 2:32
        leviteTotal: d.census.levites === 22000, // 3:39 (clan sums 22,300 — D-17)
        leviteSides:
          d.leviteSides.gershon === 'west' &&
          d.leviteSides.kohath === 'south' &&
          d.leviteSides.merari === 'north' &&
          d.leviteSides.priests === 'east',
        // --- inferred-layout geometry audits (U-20) ---
        facingRadial: d.facingRadialOk === true, // Num 2:2 — explicit
        clusterSideOk: d.clusterSideOk === true,
        clustersClearOfCourt: d.clustersClearOfCourt === true,
        clansBuilt: d.clansBuilt === 16,
        standardsBuilt: d.standardsBuilt === 4,
        // Tent counts = the documented rule max(6, round(census/4000)):
        tentsByClan:
          d.tentsByClan.judah === 19 &&
          d.tentsByClan.issachar === 14 &&
          d.tentsByClan.zebulun === 14 &&
          d.tentsByClan.reuben === 12 &&
          d.tentsByClan.simeon === 15 &&
          d.tentsByClan.gad === 11 &&
          d.tentsByClan.ephraim === 10 &&
          d.tentsByClan.manasseh === 8 &&
          d.tentsByClan.benjamin === 9 &&
          d.tentsByClan.dan === 16 &&
          d.tentsByClan.asher === 10 &&
          d.tentsByClan.naphtali === 13 &&
          d.tentsByClan.gershon === 6 &&
          d.tentsByClan.kohath === 6 &&
          d.tentsByClan.merari === 6 &&
          d.tentsByClan.priests === 5,
        tentsBuilt: d.tentsBuilt === 174,
        matchesLayout: d.matchesLayout === true,
      };
      // --- toggle hook (default ON; off → on, restored) ---
      const childrenBefore = sceneManager.scene.children.length;
      const offOk = sceneManager.setCampsVisible(false);
      const hidden = sceneManager.campsGroup.visible === false;
      const onOk = sceneManager.setCampsVisible(true);
      results.toggle = {
        offOk,
        hidden,
        onOk,
        restored: sceneManager.campsGroup.visible === true,
        childrenUnchanged:
          sceneManager.scene.children.length === childrenBefore,
      };
      results.baselineSceneChildren = childrenBefore === 15;
      // --- info entries (29 total; the t13 block asserts the count) ---
      results.entries = {
        overview: getObjectById('campsOfIsrael') !== null,
        divisions:
          getObjectById('campJudah') !== null &&
          getObjectById('campReuben') !== null &&
          getObjectById('campEphraim') !== null &&
          getObjectById('campDan') !== null,
        levites:
          getObjectById('campLevitesGershon') !== null &&
          getObjectById('campLevitesKohath') !== null &&
          getObjectById('campLevitesMerari') !== null &&
          getObjectById('campPriests') !== null,
        partIdLookup:
          getObjectByPartId('judahCamp')?.id === 'campJudah' &&
          getObjectByPartId('standardDan')?.id === 'campDan' &&
          getObjectByPartId('priestCamp')?.id === 'campPriests' &&
          getObjectByPartId('gershonCamp')?.id === 'campLevitesGershon',
        objectCount: window.__infoPanel
          ? window.__infoPanel.objectCount
          : null,
      };
    }
    out.camps = results;
  }
  // -------------------------------------------------------------------- T20
  // Desert floor: terrain relief (src/scene/terrain.js) + ground scatter
  // (src/scene/groundScatter.js) — ported from the reference project and
  // adapted (U-25); ALL scene engineering (the text has no ground
  // description). The camp tents now stand on the relief (camps
  // tentsOnReliefOk audit); the scatter must be deterministic (same seed →
  // same counts), respect the keep-out band, and drive its wind uniform from
  // the render loop.
  {
    const sm = sceneManager;
    const results = { available: !!(sm.groundScatter && sm.groundScatterDiagnostics) };
    if (results.available) {
      const d = sm.groundScatterDiagnostics;
      // --- terrain field (pure functions; deterministic LCG sample grid) ---
      let s = 12345;
      const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      let reliefMaxAbs = 0;
      let reliefOutsideMax = 0;
      let groundFieldMaxDiff = 0; // near-field only (d <= 90 m: 4-8 m cells)
      for (let i = 0; i < 500; i++) {
        const x = (rnd() * 2 - 1) * 150;
        const z = (rnd() * 2 - 1) * 150;
        const rh = reliefHeight(x, z);
        reliefMaxAbs = Math.max(reliefMaxAbs, Math.abs(rh));
        const dd = Math.hypot(
          Math.max(Math.abs(x) - 22.86, 0),
          Math.max(Math.abs(z) - 11.43, 0)
        );
        if (dd > 15) reliefOutsideMax = Math.max(reliefOutsideMax, Math.abs(rh));
        if (dd <= 90) {
          groundFieldMaxDiff = Math.max(
            groundFieldMaxDiff,
            Math.abs(groundHeight(x, z) - (rh + SAND_BASE))
          );
        }
      }
      results.diagnostics = {
        // Flat in and near the court (the start band keeps the pegs/gate
        // approach level):
        flatInCourt:
          reliefHeight(0, 0) === 0 &&
          reliefHeight(12, 6) === 0 &&
          reliefHeight(23, 11.5) === 0, // just outside the fence line: d < 10
        // Dunes exist beyond the band and stay in the "few tens of cm" range:
        reliefPresent: reliefOutsideMax > 0.05,
        reliefBounded: reliefMaxAbs <= 0.8,
        // The rendered surface (grid interpolation) meets the analytic field
        // to grid precision where things stand (near field; the far field's
        // coarse cells deliberately alias — nothing stands there, U-25):
        groundMatchesField: groundFieldMaxDiff <= 0.12,
        // --- scatter (counts, determinism, keep-out, wind) ---
        scatterCounts:
          d.counts.rocks > 0 &&
          d.counts.pebbles > 0 &&
          d.counts.grass > 0 &&
          d.counts.shrubs > 0,
        scatterTotal:
          d.counts.rocks + d.counts.pebbles + d.counts.grass + d.counts.shrubs > 2000,
        scatterClearOk: d.clearOk === true,
        scatterTiles: d.tilesBuilt > 0,
        // Deterministic rebuild (same seed + same keep-outs → same counts):
        scatterDeterministic: (() => {
          const again = createGroundScatter({
            seed: 1907,
            exclude: sm.groundScatter.userData.exclude,
          });
          const c2 = again.userData.diagnostics.counts;
          return (
            c2.rocks === d.counts.rocks &&
            c2.pebbles === d.counts.pebbles &&
            c2.grass === d.counts.grass &&
            c2.shrubs === d.counts.shrubs
          );
        })(),
        // Wind driver: the render loop's update() advances the shared
        // uniform (and re-culls the tiles against the live camera).
        windDriver: (() => {
          sm.groundScatter.userData.update(1 / 60, 7.5);
          return sm.groundScatter.userData.getWindTime() === 7.5;
        })(),
        // --- camp tents on the relief (camps.js T20 audit) ---
        campTentsOnRelief: (() => {
          const cd = sm.campsDiagnostics;
          return (
            cd.tentsOnReliefOk === true &&
            cd.tentPositions.length === 174 &&
            cd.reliefMax > 0.02 &&
            cd.reliefMin < -0.02
          );
        })(),
      };
      // --- info entry (desertScatter card; 29 total, t13 asserts) ---
      results.entries = {
        card: getObjectById('desertScatter') !== null,
        partIdLookup: getObjectByPartId('desertScatter')?.id === 'desertScatter',
      };
      results.allOk =
        Object.values(results.diagnostics).every(Boolean) &&
        Object.values(results.entries).every(Boolean);
    }
    out.groundScatter = results;
  }
  // -------------------------------------------------------------------- T13
  // Systematic validation sweep (spec T13 actions 3–9): console cleanliness,
  // §4.5 error-state probe, aggregate builder diagnostics (built counts/dims
  // vs layout.js constants — the constants trace to the source audit in
  // docs/biblical-specification.md), explicit dimension arithmetic,
  // orientation, explicit furniture-placement relationships, render
  // performance sanity, and the responsive resize handler.
  {
    const t13 = {};
    // §4.5 error state — probe the uncaught-error handler with a synthetic
    // ErrorEvent: the on-page message div must appear. The probe pushes one
    // entry into consoleErrors; it is removed afterwards so the cleanliness
    // check below reflects only real errors. The handler path is exercised
    // for real (div creation + text), not just code-reviewed.
    const errCountBefore = consoleErrors.length;
    window.dispatchEvent(
      new ErrorEvent('error', { message: 'T13 error-state probe' })
    );
    const errDiv = document.getElementById('scene-error');
    t13.errorState = {
      divShown:
        !!errDiv && errDiv.textContent.includes('T13 error-state probe'),
    };
    if (errDiv) errDiv.remove();
    while (consoleErrors.length > errCountBefore) consoleErrors.pop();

    // Action 3 — console cleanliness: no console.error / uncaught errors or
    // rejections since page load (capture patch at the top of this file).
    t13.consoleErrors = consoleErrors.length;
    t13.consoleClean = consoleErrors.length === 0;

    // Action 4 — object counts + dimensions: aggregate the seven builders'
    // matchesLayout (built counts/dims vs layout constants; per-builder
    // detail is in out.court/tent/coverings/furnishings/holyPlace/
    // mostHoly/veilScreen above).
    const diagPairs = [
      ['court', sceneManager.courtDiagnostics],
      ['tent', sceneManager.tentDiagnostics],
      ['coverings', sceneManager.coveringsDiagnostics],
      ['furnishings', sceneManager.furnishingsDiagnostics],
      ['holyPlace', sceneManager.holyPlaceDiagnostics],
      ['mostHoly', sceneManager.mostHolyDiagnostics],
      ['veilScreen', sceneManager.veilScreenDiagnostics],
    ];
    t13.diagnosticsMatch = Object.fromEntries(
      diagPairs.map(([k, d]) => [k, d ? d.matchesLayout === true : null])
    );
    t13.allDiagnosticsMatch =
      diagPairs.every(([, d]) => d?.matchesLayout === true);

    // Explicit dimension arithmetic (audit-grounded; verse refs in
    // layout.js next to each constant): court 100 × 50 cubits centered on
    // the origin (27:9; 38:9); the 30-cubit tent run split 20 (Holy Place)
    // + 10 (Most Holy) by the veil (derived split — U-5); altar 5 × 5 × 3
    // cubits (27:1); tent centered N–S.
    t13.explicitDims = {
      courtLength100c: near(
        COURT_BOUNDS.maxX - COURT_BOUNDS.minX, CUBIT_METERS * 100, 1e-9
      ),
      courtWidth50c: near(
        COURT_BOUNDS.maxZ - COURT_BOUNDS.minZ, CUBIT_METERS * 50, 1e-9
      ),
      courtCentered:
        near(COURT_BOUNDS.maxX + COURT_BOUNDS.minX, 0, 1e-9) &&
        near(COURT_BOUNDS.maxZ + COURT_BOUNDS.minZ, 0, 1e-9),
      tentLength30c: near(
        TENT_ANCHORS.eastFaceX - TENT_ANCHORS.westFaceX,
        CUBIT_METERS * 30, 1e-9
      ),
      holyPlaceRun20c: near(
        TENT_ANCHORS.eastFaceX - TENT_ANCHORS.veilX, CUBIT_METERS * 20, 1e-9
      ),
      mostHolyRun10c: near(
        TENT_ANCHORS.veilX - TENT_ANCHORS.westFaceX, CUBIT_METERS * 10, 1e-9
      ),
      tentCenteredNS: near(
        TENT_ANCHORS.northFaceZ + TENT_ANCHORS.southFaceZ, 0, 1e-9
      ),
      altar5x5x3c:
        near(ALTAR.lengthM, CUBIT_METERS * 5, 1e-9) &&
        near(ALTAR.widthM, CUBIT_METERS * 5, 1e-9) &&
        near(ALTAR.heightM, CUBIT_METERS * 3, 1e-9),
    };
    t13.explicitDimsAll = Object.values(t13.explicitDims).every(Boolean);

    // Action 5 — orientation (U-6 documentary constants): gate at the EAST
    // edge (+X), north = −Z. The ark's westward placement inside the Most
    // Holy Place is inferred (U-7 / KI-5) — checked below as placement,
    // not claimed as explicit.
    t13.orientation = {
      eastIsPlusX: ORIENTATION.east === '+X',
      southIsPlusZ: ORIENTATION.south === '+Z', // north = −Z follows
      gateAtEastEdge: GATE.x > 0 && near(GATE.x, COURT_BOUNDS.maxX, 1e-9),
    };
    t13.orientationAll = Object.values(t13.orientation).every(Boolean);

    // Action 6 — furniture placement. Explicit relationships (verse refs):
    //  * laver BETWEEN the tabernacle door and the altar (40:30 — explicit;
    //    +X = east, so altar.x > laver.x > door.x);
    //  * table + lampstand INSIDE the Holy Place (26:35; 25:23) on OPPOSITE
    //    sides of the central axis with equal offset ("over against" —
    //    26:35; the north/south assignment is convention, not stated);
    //  * incense altar BEFORE the veil, inside the Holy Place (30:6 —
    //    explicit);
    //  * ark INSIDE the Most Holy Place (25:22; 26:34 — explicit); its
    //    western placement within it is inferred (U-7 / KI-5).
    const laverX = LAVER.center.x;
    const doorX = TENT_ANCHORS.eastFaceX;
    const veilX = VEIL.planeX;
    t13.placement = {
      laverBetweenDoorAndAltar:
        ALTAR.center.x > laverX && laverX > doorX,
      tableLampstandInsideHolyPlace:
        SHOWBREAD_TABLE.center.x > veilX &&
        SHOWBREAD_TABLE.center.x < doorX &&
        LAMPSTAND.center.x > veilX &&
        LAMPSTAND.center.x < doorX,
      tableLampstandOpposite:
        Math.sign(SHOWBREAD_TABLE.center.z) ===
          -Math.sign(LAMPSTAND.center.z) &&
        SHOWBREAD_TABLE.center.z !== 0 &&
        near(
          Math.abs(SHOWBREAD_TABLE.center.z),
          Math.abs(LAMPSTAND.center.z), 1e-9
        ),
      incenseBeforeVeil:
        INCENSE_ALTAR.center.x > veilX && INCENSE_ALTAR.center.x < doorX,
      arkInMostHoly:
        ARK.center.x < veilX && ARK.center.x > TENT_ANCHORS.westFaceX,
    };
    t13.placementAll = Object.values(t13.placement).every(Boolean);

    // Action 9 — performance sanity + responsive behavior. Perf = 30
    // synchronous renders under SwiftShader (software) in headless Edge — a
    // sanity gauge with a generous ceiling, NOT a GPU benchmark (labeled).
    const RENDER_COUNT = 30;
    const perfT0 = performance.now();
    for (let i = 0; i < RENDER_COUNT; i++) {
      sceneManager.renderer.render(sceneManager.scene, sceneManager.camera);
    }
    const avgFrameMs = (performance.now() - perfT0) / RENDER_COUNT;
    t13.perf = {
      renders: RENDER_COUNT,
      avgFrameMs: Math.round(avgFrameMs * 100) / 100,
      note: 'SwiftShader software rendering in headless Edge (sanity gauge, not a GPU benchmark)',
      ok: avgFrameMs < 500,
    };
    // Responsive: the resize handler must track container size (camera
    // aspect + canvas pixels — three r169 setSize floors width × pixelRatio),
    // then restore exactly.
    const appEl = document.getElementById('app');
    const aspectBefore = sceneManager.camera.aspect;
    const pr = sceneManager.renderer.getPixelRatio();
    appEl.style.width = '800px';
    appEl.style.height = '600px';
    sceneManager.onResize();
    const canvas = sceneManager.renderer.domElement;
    const resizeTracked =
      near(sceneManager.camera.aspect, 800 / 600, 1e-9) &&
      canvas.width === Math.floor(800 * pr) &&
      canvas.height === Math.floor(600 * pr);
    appEl.style.width = '';
    appEl.style.height = '';
    sceneManager.onResize();
    t13.responsive = {
      resizeTracked,
      restored: near(sceneManager.camera.aspect, aspectBefore, 1e-9),
    };
    t13.responsiveAll = t13.responsive.resizeTracked && t13.responsive.restored;

    // Final health: context still alive after the render burst; the §4.5
    // loading placeholder was removed after the first synchronous render.
    t13.contextStillHealthy =
      sceneManager.renderer.getContext().isContextLost() === false;
    t13.loadingRemoved = document.getElementById('loading') === null;

    // Action 7 — prior-blocks green summary (aggregation of the per-task
    // blocks above; the individual results live in this same JSON).
    const nav = out.navigation ?? {};
    const ip = out.infoPanel ?? {};
    const tourOut = out.tour ?? {};
    t13.priorBlocks = {
      navigation:
        nav.routeCompleted === true &&
        nav.exit?.posRestored === true &&
        nav.exit?.controlsBack === true,
      hooks:
        out.fireHook?.restoredOk === true &&
        out.holyPlaceHooks?.flames?.restoredOk === true &&
        out.holyPlaceHooks?.smoke?.restoredOk === true &&
        out.arkContentsHook?.matched === true &&
        out.cutawayHook?.allLayersHidden === true &&
        out.cutawayHook?.allLayersRestored === true &&
        out.revealHook?.restoredOk === true &&
        out.revealHook?.unknownKeyRejected === true,
      infoPanel:
        // T15: 19 → 28 — the nine camp entries (4 divisions + 3 Levite
        // clans + priests + the text-only overview card) are a deliberate
        // addition (KI-13 precedent: assertions follow intentional change).
        // T20: 28 → 29 — the desert-scatter card (desertScatter) is a
        // deliberate addition (same precedent).
        ip.objectCount === 29 &&
        ip.escapeClosed === true &&
        ip.stateRestored === true,
      tour:
        tourOut.stopOrderMatchesSpec === true &&
        tourOut.walkAllStops?.walkOk === true &&
        tourOut.exit?.posRestored === true &&
        tourOut.exit?.targetRestored === true &&
        tourOut.restartOk === true &&
        tourOut.toggles?.allDefaultsRestored === true &&
        // T25: narration-driven advance (fallback dwell, advance-on-end,
        // play-gating, pause-freeze) — assertions follow intentional
        // change (KI-13 precedent).
        tourOut.narrationOk === true &&
        // Scene-children baseline history (counts are the totals; the camp
        // ring sits 14th and the ground scatter 15th in the constructor
        // order): T13 12 → T15 camp ring → T16 ark glow → 14 total before
        // T20. T20: 14 → 15 — the ground-scatter group
        // (src/scene/groundScatter.js) is added last in the SceneManager
        // constructor (KI-13 precedent: assertions follow intentional
        // change).
        tourOut.finalSceneChildren === 15,
    };
    t13.priorBlocksAll = Object.values(t13.priorBlocks).every(Boolean);
    out.t13 = t13;
  }
  pre.textContent = 'SELFCHECK ' + JSON.stringify(out);
  document.body.appendChild(pre);
}