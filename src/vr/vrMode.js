// ============================================================================
// vrMode.js — T14 VR exploration mode.
//
// TWO IMPLEMENTATION PATHS (spec: prefer WebXR, Cardboard-style fallback):
//   1. WebXR "immersive-vr" — when navigator.xr reports support. three.js
//      renders the stereo pair + head tracking natively (renderer.xr); this
//      module only adds the rig, the gaze UI, and session lifecycle.
//   2. Cardboard-style fallback — side-by-side stereoscopic rendering
//      (scissor/viewport halves + two eye cameras) with 3DoF head tracking
//      from DeviceOrientationEvent (src/vr/orientation.js). Works in any
//      browser with a gyroscope; NO positional tracking is claimed.
//
// HONESTY / COMFORT CONSTRAINTS (docs/vr-compatibility.md + U-19):
//   * 3DoF ONLY in the fallback: orientation, not position. The viewer
//     stands at fixed viewpoints and teleports between them. No room-scale.
//   * NO lens-distortion correction: no tested viewer profile exists, and
//     the spec forbids inventing optical calibration values.
//   * Stationary by default: teleport pads are HIDDEN until the user turns
//     "Move" on (gaze HUD button, or the DOM bar in fallback mode).
//   * No forced camera movement: teleports are user-initiated only and are
//     wrapped in a short fade (no jump-cut, no acceleration, no shake).
//   * The guided tour is NEVER auto-started; entering VR exits an active
//     tour/FP session first (the same camera-handoff discipline as walk
//     mode). Exiting VR restores orbit controls + the exact camera state.
//   * All VR scene objects are TRANSIENT (vrRoot / headGroup / rig /
//     followGroup exist only during a session) — the non-VR scene keeps
//     its scene-children baseline that the T13 self-check asserts (13
//     since T15 added the camp ring; the VR block captures it dynamically).
//   * Gaze selection has a visible dwell indicator (a filling gold ring)
//     and a clear cancellation: looking away resets the dwell instantly.
//
// The module never throws on unsupported hardware: every capability probe
// is guarded and the user gets a plain-language explanation instead.
// ============================================================================

import * as THREE from 'three';
import { EYE_HEIGHT_M } from '../scene/collision.js';
import { TENT_ANCHORS, ALTAR, LAVER, ARK } from '../config/layout.js';
import { getObjectByPartId } from '../data/objectData.js';
import {
  deviceOrientationQuaternion,
  recenteredQuaternion,
  computeEyeCameraParams,
  yawToward,
} from './orientation.js';

// ----------------------------------------------------------------------------
// Scene choices (recorded in docs/uncertainties-and-inferences.md, U-19).
// ----------------------------------------------------------------------------
export const VR_DEFAULTS = Object.freeze({
  ipdM: 0.064, // 64 mm interpupillary distance — typical adult average.
  // SCENE CHOICE: no viewer-specific calibration; adjustable constant.
  fovDeg: 55, // per-eye vertical FOV — matches the main camera (scene choice).
  dwellS: 1.2, // gaze dwell to confirm a target (seconds).
  cooldownS: 0.5, // re-trigger lockout after an action fires.
  fadeS: 0.22, // teleport fade half-duration (seconds, each direction).
  gazeDistM: 1.6, // reticle / HUD distance from the head.
  panelDistM: 1.9, // info-panel distance from the head when opened.
  rayFarM: 80, // gaze ray length cap.
});

// ----------------------------------------------------------------------------
// Viewpoints (floor-anchored; eye height applied per mode). Positions are
// SCENE CHOICES placed clear of solid geometry (checked against layout.js
// anchors); the self-check asserts they sit inside the court/tent footprint.
// yaw is derived: each viewpoint looks at its labelled subject.
// ----------------------------------------------------------------------------
export const VR_VIEWPOINTS = Object.freeze(
  [
    {
      id: 'court',
      label: 'Courtyard: gate & altar',
      x: 18.0,
      z: 0,
      lookAt: { x: TENT_ANCHORS.centerX, z: 0 },
    },
    {
      id: 'altar',
      label: 'Bronze altar: east side',
      x: ALTAR.center.x + 2.6,
      z: 0,
      lookAt: { x: ALTAR.center.x, z: 0 },
    },
    {
      id: 'laver',
      label: 'Bronze laver',
      x: LAVER.center.x + 1.6,
      z: 2.0,
      lookAt: { x: LAVER.center.x, z: 0 },
    },
    {
      id: 'tentDoor',
      label: 'Tent entrance',
      x: TENT_ANCHORS.eastFaceX + 1.3,
      z: 0.46, // the door-screen pillar gap (T10 route window 0.304–0.6104)
      lookAt: { x: TENT_ANCHORS.eastFaceX - 2, z: 0.46 },
    },
    {
      id: 'holyPlace',
      label: 'Holy Place',
      x: TENT_ANCHORS.holyCenterX,
      z: 0,
      lookAt: { x: TENT_ANCHORS.veilX, z: 0 },
    },
    {
      id: 'mostHoly',
      label: 'Most Holy Place: the ark',
      x: ARK.center.x + ARK.widthM / 2 + 0.85, // 0.85 m east of the ark's east face
      z: 0,
      lookAt: { x: ARK.center.x, z: 0 }, // the ark / mercy seat centre
    },
  ].map((vp) =>
    Object.freeze({
      ...vp,
      yaw: yawToward(vp.x, vp.z, vp.lookAt.x, vp.lookAt.z),
    })
  )
);

// ----------------------------------------------------------------------------
// Canvas-text helpers (VR-readable text: large fonts, high contrast).
// ----------------------------------------------------------------------------
function makeTextSurface(planeWidthM, planeHeightM, pxWidth, pxHeight) {
  const canvas = document.createElement('canvas');
  canvas.width = pxWidth;
  canvas.height = pxHeight;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthTest: false, // HUD elements draw over the scene
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(planeWidthM, planeHeightM),
    material
  );
  mesh.renderOrder = 990;
  return { mesh, canvas, ctx, texture };
}

function wrapText(ctx, text, maxWidth) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function paintPanel(surf, entry) {
  const { ctx, canvas, texture } = surf;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  // Backdrop + border
  ctx.fillStyle = 'rgba(11,14,20,0.94)';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(240,192,96,0.8)';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, W - 6, H - 6);

  let y = 64;
  // Title
  ctx.fillStyle = '#f5edd8';
  ctx.font = 'bold 46px system-ui, sans-serif';
  const titleLines = wrapText(ctx, entry.name, W - 80).slice(0, 2);
  for (const line of titleLines) {
    ctx.fillText(line, 40, y);
    y += 54;
  }
  // Certainty badge
  ctx.fillStyle = '#f0c060';
  ctx.font = '27px system-ui, sans-serif';
  ctx.fillText(String(entry.certainty || ''), 40, y);
  y += 44;
  // Body: function + first detail paragraph (truncated for readability)
  ctx.fillStyle = '#e8e2d4';
  ctx.font = '29px system-ui, sans-serif';
  const bodyParts = [entry.function, ...(entry.detail?.[0]?.body ?? [])];
  let body = bodyParts.filter(Boolean).join(' ');
  if (body.length > 520) body = `${body.slice(0, 517)}…`;
  for (const line of wrapText(ctx, body, W - 80)) {
    if (y > H - 120) break; // keep the refs line visible
    ctx.fillText(line, 40, y);
    y += 40;
  }
  // Refs footer
  ctx.fillStyle = 'rgba(232,226,212,0.75)';
  ctx.font = '25px system-ui, sans-serif';
  const refs = (entry.refs ?? []).join(' · ');
  const refLines = wrapText(ctx, refs, W - 80);
  ctx.fillText(refLines[0] ?? '', 40, H - 44);
  texture.needsUpdate = true;
}

function paintLabel(surf, text) {
  const { ctx, canvas, texture } = surf;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (text) {
    ctx.font = 'bold 48px system-ui, sans-serif';
    const tw = Math.min(ctx.measureText(text).width, canvas.width - 24);
    ctx.fillStyle = 'rgba(11,14,20,0.85)';
    ctx.fillRect((canvas.width - tw) / 2 - 12, 10, tw + 24, canvas.height - 20);
    ctx.fillStyle = '#f5edd8';
    ctx.textAlign = 'center';
    ctx.fillText(text, canvas.width / 2, canvas.height - 32, canvas.width - 24);
    ctx.textAlign = 'left';
  }
  texture.needsUpdate = true;
}

function paintButton(surf, text, accent = 'rgba(122,184,232,0.9)') {
  const { ctx, canvas, texture } = surf;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(11,14,20,0.88)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, canvas.width - 6, canvas.height - 6);
  ctx.fillStyle = '#f5edd8';
  ctx.font = 'bold 56px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 20, canvas.width - 24);
  ctx.textAlign = 'left';
  texture.needsUpdate = true;
}

// Stable dwell keys: _raycastGaze builds fresh target objects every frame,
// so dwell identity is compared by KEY (object label / pad id / action),
// never by object identity — otherwise the dwell would reset every frame.
function targetKey(t) {
  if (!t) return '';
  if (t.kind === 'object') return `obj:${t.label}`;
  if (t.kind === 'pad') return `pad:${t.viewpoint.id}`;
  return `btn:${t.action}`;
}

function targetLabelText(t, padsVisible) {
  if (!t) return '';
  if (t.kind === 'object') return t.label;
  if (t.kind === 'pad') return `Go to: ${t.viewpoint.label}`;
  if (t.action === 'move') {
    return padsVisible ? 'Hide teleport pads' : 'Show teleport pads';
  }
  if (t.action === 'recenter') return 'Recenter view';
  if (t.action === 'closePanel') return 'Close panel';
  return 'Exit VR';
}

// ----------------------------------------------------------------------------
// The VR experience.
// ----------------------------------------------------------------------------
export class VRExperience {
  /** @param {import('../scene/SceneManager.js').SceneManager} sceneManager */
  constructor(sceneManager) {
    this.sm = sceneManager;
    this.active = false;
    this.mode = null; // 'webxr' | 'cardboard'
    this._testMode = false;

    // Capability detection (async, cached; kicked off at construction so the
    // button can answer immediately). Never throws.
    this._caps = null;
    this._detectPromise = this._detect();

    // Gaze/dwell state
    this._dwellTarget = null;
    this._dwellKey = '';
    this._dwellProgress = 0;
    this._dwellBucket = -1;
    this._cooldown = 0;
    this._labelText = '';

    // Fade state (teleport comfort)
    this._fade = { active: false, t: 0, phase: null, pending: null };

    // Cardboard orientation state
    this._latest = null; // latest deviceorientation reading
    this._worldQuat = new THREE.Quaternion();
    this._baselineQuat = new THREE.Quaternion(); // identity
    this._recenteredQuat = new THREE.Quaternion();
    this._recenterPending = false;
    this._yawQuat = new THREE.Quaternion();
    this._activeViewpoint = VR_VIEWPOINTS[0];

    // Scratch
    this._sizeV2 = new THREE.Vector2();
    this._raycaster = new THREE.Raycaster();
    this._gazeDir = new THREE.Vector3();
    this._upAxis = new THREE.Vector3(0, 1, 0);
    this._lastEyeSize = { w: 0, h: 0 };

    // Session-scoped object refs (null outside a session)
    this.vrRoot = null;
    this.headGroup = null;
    this.rig = null;
    this.eyeCameras = null;
    this.followGroup = null;
    this.xrController = null;
    this._savedCam = null;
    this._referenceY = 0;

    // DOM
    this._toastEl = null;
    this._toastTimer = 0;
    this._barEl = null;
    this._barMoveBtn = null;

    // Bound listeners (stable identities for add/removeEventListener)
    this._onDeviceOrientation = (event) => {
      if (event.alpha === null && event.beta === null && event.gamma === null) {
        return; // some browsers fire empty events until a sensor is read
      }
      const screenAngle =
        (window.screen && window.screen.orientation && window.screen.orientation.angle) ||
        window.orientation ||
        0;
      this._latest = {
        alpha: event.alpha || 0,
        beta: event.beta || 0,
        gamma: event.gamma || 0,
        screenAngle,
      };
      if (this._recenterPending) {
        this._recenterPending = false;
        deviceOrientationQuaternion(
          this._baselineQuat,
          this._latest.alpha,
          this._latest.beta,
          this._latest.gamma,
          this._latest.screenAngle
        );
      }
    };
    this._onVisibility = () => {
      // Returning to the tab: drop the stale reading so the head does not
      // snap to an old orientation for a frame (the loop's dt clamp already
      // prevents movement spikes; this keeps orientation consistent).
      if (document.visibilityState === 'visible') this._latest = null;
    };
    this._onXRSelect = () => {
      // Cardboard magnet / screen tap (transient input): confirm the current
      // gaze target immediately once the dwell has barely begun; otherwise
      // the dwell keeps its normal timing.
      if (this.active && this._dwellTarget && this._dwellProgress > 0.12) {
        this._executeTarget(this._dwellTarget);
        this._resetDwell();
        this._cooldown = VR_DEFAULTS.cooldownS;
      }
    };
  }

  // ---------------------------------------------------------------- detect
  async _detect() {
    const caps = {
      webxrApi: false,
      webxrImmersiveVr: null, // null = not yet known (pending / N/A)
      deviceOrientationEvent: false,
      orientationPermissionRequired: false,
      secureContext: window.isSecureContext !== false,
      fullscreenApi: !!(
        document.documentElement && document.documentElement.requestFullscreen
      ),
    };
    try {
      caps.webxrApi = !!(
        navigator.xr && typeof navigator.xr.isSessionSupported === 'function'
      );
    } catch {
      caps.webxrApi = false;
    }
    caps.deviceOrientationEvent =
      typeof window.DeviceOrientationEvent !== 'undefined';
    caps.orientationPermissionRequired =
      caps.deviceOrientationEvent &&
      typeof window.DeviceOrientationEvent.requestPermission === 'function';
    if (caps.webxrApi) {
      try {
        caps.webxrImmersiveVr = await navigator.xr.isSessionSupported(
          'immersive-vr'
        );
      } catch {
        caps.webxrImmersiveVr = false;
      }
    }
    this._caps = caps;
    return caps;
  }

  /** Promise resolving to the capability snapshot once detection settles. */
  get ready() {
    return this._detectPromise;
  }

  /** Synchronous capability snapshot for the UI + self-check. */
  capabilities() {
    const c = this._caps;
    if (!c) {
      return { pending: true, summary: 'Checking VR capabilities…' };
    }
    let summary;
    if (c.webxrImmersiveVr === true) {
      summary = 'WebXR immersive-vr is available on this device.';
    } else if (c.webxrApi) {
      summary =
        'WebXR is present but immersive-vr is not supported here, ' +
        'the Cardboard-style fallback (if the device has a gyroscope) ' +
        'will be used instead.';
    } else if (c.deviceOrientationEvent) {
      summary =
        'No WebXR on this browser: the Cardboard-style fallback is ' +
        'available (orientation-only head tracking, 3DoF).';
    } else {
      summary =
        'VR is not available here: this browser has neither WebXR nor ' +
        'DeviceOrientation support.';
    }
    if (!c.secureContext) {
      summary +=
        ' Note: head tracking requires a secure (HTTPS) context on most ' +
        'mobile browsers.';
    }
    return { ...c, summary };
  }

  // ---------------------------------------------------------------- start
  /** Button handler: enter VR (preferred path first), or exit if active. */
  async toggle() {
    if (this.active) {
      this.stop('VR session ended.');
      return false;
    }
    return this.start();
  }

  async start() {
    if (this.active) return true;
    const caps = await this._detectPromise;

    // Camera-handoff discipline (mirrors walk mode): the tour and FP never
    // share the camera with VR. The tour is NOT auto-started by VR — an
    // already-running tour is exited instantly instead.
    if (window.__tour && window.__tour.isActive && window.__tour.isActive()) {
      window.__tour.exit({ instant: true });
    }
    if (this.sm.isFirstPerson()) this.sm.exitFirstPerson();

    // 1) Preferred: WebXR immersive-vr.
    if (caps.webxrImmersiveVr === true) {
      const ok = await this._startWebXR();
      if (ok) return true;
      this._toast('WebXR session failed, trying the Cardboard-style fallback.');
    }

    // 2) Cardboard-style fallback.
    if (caps.deviceOrientationEvent) {
      return this.startCardboard();
    }

    this._toast(this.capabilities().summary);
    return false;
  }

  /**
   * Cardboard-style fallback entry. Async only because iOS may require a
   * permission prompt; `testMode` (self-check) skips fullscreen + prompts.
   */
  async startCardboard({ testMode = false } = {}) {
    if (this.active) return true;
    const caps = await this._detectPromise;
    if (!caps.deviceOrientationEvent) {
      if (!testMode) this._toast(this.capabilities().summary);
      return false;
    }
    if (caps.orientationPermissionRequired && !testMode) {
      try {
        const res = await window.DeviceOrientationEvent.requestPermission();
        if (res !== 'granted') {
          this._toast(
            'Motion & orientation access was denied. Enable it for this ' +
              'site in your browser settings, then try VR again.'
          );
          return false;
        }
      } catch (err) {
        this._toast(
          'Motion & orientation access could not be requested ' +
            `(${String(err)}). Try opening the page directly over HTTPS.`
        );
        return false;
      }
    }
    return this._startCardboardSync({ testMode });
  }

  _startCardboardSync({ testMode = false } = {}) {
    this._testMode = testMode;
    this.mode = 'cardboard';
    this.active = true;
    this.sm.controls.enabled = false;

    // Head rig at the initial viewpoint (comfortable start: inside the
    // court near the gate, looking west at the altar and the tent).
    const vp = VR_VIEWPOINTS[0];
    this._activeViewpoint = vp;
    this._yawQuat.setFromAxisAngle(this._upAxis, vp.yaw);
    this.headGroup = new THREE.Group();
    this.headGroup.name = 'vr.head';
    this.headGroup.position.set(vp.x, EYE_HEIGHT_M, vp.z);
    this.headGroup.quaternion.copy(this._yawQuat);
    this.sm.scene.add(this.headGroup);

    // Eye cameras (children of the head; the main camera is NOT touched).
    // Aspect is set on the first _renderSBS() from the real canvas size.
    this.eyeCameras = {
      left: new THREE.PerspectiveCamera(VR_DEFAULTS.fovDeg, 1, 0.1, 600),
      right: new THREE.PerspectiveCamera(VR_DEFAULTS.fovDeg, 1, 0.1, 600),
    };
    this.eyeCameras.left.position.x = -VR_DEFAULTS.ipdM / 2;
    this.eyeCameras.right.position.x = VR_DEFAULTS.ipdM / 2;
    this.headGroup.add(this.eyeCameras.left, this.eyeCameras.right);
    this._lastEyeSize = { w: 0, h: 0 }; // force aspect refresh on frame 1

    this._buildVRRoot();
    this._buildFollowGroup();

    window.addEventListener('deviceorientation', this._onDeviceOrientation);
    document.addEventListener('visibilitychange', this._onVisibility);

    // Side-by-side render override (SceneManager loop hook — the engine is
    // NOT replaced; the default single-camera path is untouched).
    this.sm.renderOverride = () => this._renderSBS();

    if (!testMode) {
      this._buildDomBar();
      // Fullscreen where available — restrictions are handled, not fatal.
      try {
        const p = document.documentElement.requestFullscreen?.();
        if (p && typeof p.catch === 'function') {
          p.catch(() =>
            this._toast('Fullscreen was blocked, continuing in windowed mode.')
          );
        }
      } catch {
        /* fullscreen unavailable — fine */
      }
      this._toast(
        'VR fallback active: look at the ring to select; look away to ' +
          'cancel. "Move" reveals teleport pads.'
      );
    }
    return true;
  }

  // ---------------------------------------------------------------- WebXR
  async _startWebXR() {
    try {
      const session = await navigator.xr.requestSession('immersive-vr', {
        optionalFeatures: ['local-floor'],
      });

      // Save the orbit camera state FIRST: while presenting, three.js
      // overwrites the user camera's local transform + fov + zoom every
      // frame (WebXRManager.updateUserCamera), so the saved values must be
      // restored explicitly at teardown.
      const cam = this.sm.camera;
      this._savedCam = {
        pos: cam.position.clone(),
        quat: cam.quaternion.clone(),
        fov: cam.fov,
        zoom: cam.zoom,
      };

      // Rig: three composes the XR head pose with the rig's world matrix,
      // so moving/rotating the rig = teleport/turn (standard pattern).
      this.rig = new THREE.Group();
      this.rig.name = 'vr.rig';
      this.rig.add(cam); // camera has no parent outside VR (verified)
      this.sm.scene.add(this.rig);

      // Reference space: prefer local-floor (feet on the floor); fall back
      // to local (head origin) with the eye height baked into the rig.
      let referenceY = 0;
      this.sm.renderer.xr.enabled = true;
      try {
        await this.sm.renderer.xr.setSession(session);
      } catch {
        try {
          this.sm.renderer.xr.setReferenceSpaceType('local');
          await this.sm.renderer.xr.setSession(session);
          referenceY = EYE_HEIGHT_M;
        } catch {
          // Neither reference space worked — clean up and fall through.
          this.sm.renderer.xr.enabled = false;
          this.rig.remove(cam);
          this.sm.scene.remove(this.rig);
          this.rig = null;
          this._savedCam = null;
          try {
            session.end();
          } catch {
            /* already ended */
          }
          return false;
        }
      }

      const vp = VR_VIEWPOINTS[0];
      this._activeViewpoint = vp;
      this.rig.position.set(vp.x, referenceY, vp.z);
      this.rig.rotation.y = vp.yaw;
      this._referenceY = referenceY;

      this.sm.controls.enabled = false;

      // Cardboard magnet / screen tap = transient-input select.
      this.xrController = this.sm.renderer.xr.getController(0);
      this.xrController.addEventListener('select', this._onXRSelect);
      this.sm.scene.add(this.xrController);

      this._buildVRRoot();
      this._buildFollowGroup();

      session.addEventListener('end', () => {
        if (this.active && this.mode === 'webxr') {
          this._finalize('VR session ended.');
        }
      });

      this.mode = 'webxr';
      this.active = true;
      this._toast(
        'VR active. Look at the ring to select; look away to cancel.'
      );
      return true;
    } catch {
      // requestSession denied/failed — caller falls back or explains.
      return false;
    }
  }

  // ---------------------------------------------------------------- VR root
  _buildVRRoot() {
    const scene = this.sm.scene;
    this.vrRoot = new THREE.Group();
    this.vrRoot.name = 'vr.root';
    scene.add(this.vrRoot);

    // ---- Teleport pads (HIDDEN by default = stationary comfort mode) ----
    this.padsGroup = new THREE.Group();
    this.padsGroup.name = 'vr.pads';
    this.padsGroup.visible = false;
    this.vrRoot.add(this.padsGroup);
    for (const vp of VR_VIEWPOINTS) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.3, 0.44, 48),
        new THREE.MeshBasicMaterial({
          color: 0x58c8b8,
          transparent: true,
          opacity: 0.55,
          side: THREE.DoubleSide,
          depthTest: false,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(vp.x, 0.02, vp.z);
      ring.renderOrder = 985;
      ring.userData.vrTarget = { kind: 'pad', viewpoint: vp };
      this.padsGroup.add(ring);

      const label = makeTextSurface(0.95, 0.2, 640, 132);
      paintButton(label, vp.label, 'rgba(88,200,184,0.9)');
      label.mesh.position.set(vp.x, 1.5, vp.z);
      label.mesh.rotation.y = vp.yaw; // face the arriving viewer
      label.mesh.renderOrder = 986;
      label.mesh.userData.vrTarget = { kind: 'pad', viewpoint: vp };
      this.padsGroup.add(label.mesh);
    }

    // ---- HUD (head-locked, via the follow group): reticle, label, buttons
    this.hudGroup = new THREE.Group();
    this.hudGroup.name = 'vr.hud';

    // Reticle: base ring + dwell progress ring (gold, fills clockwise).
    this.reticleBase = new THREE.Mesh(
      new THREE.RingGeometry(0.01, 0.014, 32),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.6,
        depthTest: false,
      })
    );
    this.reticleBase.renderOrder = 991;
    this.reticleBase.position.z = -VR_DEFAULTS.gazeDistM;
    this.hudGroup.add(this.reticleBase);

    this.reticleProgress = new THREE.Mesh(
      new THREE.RingGeometry(0.018, 0.026, 32, 1, 0, 0.0001),
      new THREE.MeshBasicMaterial({
        color: 0xf0c060,
        transparent: true,
        opacity: 0.95,
        depthTest: false,
      })
    );
    this.reticleProgress.renderOrder = 992;
    this.reticleProgress.position.z = -VR_DEFAULTS.gazeDistM + 0.001;
    this.hudGroup.add(this.reticleProgress);

    // Target label under the reticle.
    this.labelSurface = makeTextSurface(0.72, 0.104, 768, 110);
    this.labelSurface.mesh.position.set(0, -0.085, -VR_DEFAULTS.gazeDistM);
    this.labelSurface.mesh.renderOrder = 991;
    this.hudGroup.add(this.labelSurface.mesh);

    // HUD button row: [Move] [Recenter] [Exit VR].
    this.hudButtons = {};
    const buttonDefs = [
      { key: 'move', text: 'Move: off', x: -0.4 },
      { key: 'recenter', text: 'Recenter', x: 0 },
      { key: 'exit', text: 'Exit VR', x: 0.4 },
    ];
    for (const def of buttonDefs) {
      const surf = makeTextSurface(0.36, 0.14, 512, 200);
      paintButton(surf, def.text);
      surf.mesh.position.set(def.x, -0.4, -VR_DEFAULTS.gazeDistM);
      surf.mesh.renderOrder = 992;
      surf.mesh.userData.vrTarget = { kind: 'button', action: def.key };
      this.hudGroup.add(surf.mesh);
      this.hudButtons[def.key] = surf;
    }
    // Recenter is meaningless with absolute headset tracking — hide it in
    // WebXR (the rig already re-orients per session start).
    if (this.mode === 'webxr' && this.hudButtons.recenter) {
      this.hudButtons.recenter.mesh.visible = false;
    }

    // Teleport comfort fade (head-locked full-view black quad).
    this.fadeQuad = new THREE.Mesh(
      new THREE.PlaneGeometry(4, 4),
      new THREE.MeshBasicMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 0,
        depthTest: false,
        depthWrite: false,
      })
    );
    this.fadeQuad.renderOrder = 1000;
    this.fadeQuad.position.z = -0.6;
    this.fadeQuad.visible = false;
    this.hudGroup.add(this.fadeQuad);

    // ---- Info panel (world-anchored where it is opened) ----
    this.panelGroup = new THREE.Group();
    this.panelGroup.name = 'vr.panel';
    this.panelGroup.visible = false;
    this.panelSurface = makeTextSurface(1.35, 0.896, 1024, 680);
    this.panelSurface.mesh.renderOrder = 993;
    this.panelGroup.add(this.panelSurface.mesh);
    this.closeSurface = makeTextSurface(0.34, 0.13, 512, 196);
    paintButton(this.closeSurface, '✕ Close', 'rgba(224,120,120,0.9)');
    this.closeSurface.mesh.position.set(0, -0.56, 0.01);
    this.closeSurface.mesh.renderOrder = 994;
    this.closeSurface.mesh.userData.vrTarget = {
      kind: 'button',
      action: 'closePanel',
    };
    this.panelGroup.add(this.closeSurface.mesh);
    this.vrRoot.add(this.panelGroup);

    // Compute world matrices now: the first gaze raycast may run before
    // the renderer's own updateMatrixWorld pass.
    this.vrRoot.updateMatrixWorld(true);
  }

  _buildFollowGroup() {
    // The follow group copies the ACTIVE head pose every frame (XR camera
    // in WebXR — children of the user camera would NOT render there; the
    // head group in cardboard). HUD + fade are its children.
    this.followGroup = new THREE.Group();
    this.followGroup.name = 'vr.follow';
    this.followGroup.add(this.hudGroup);
    this.sm.scene.add(this.followGroup);
  }

  // ---------------------------------------------------------------- update
  update(dt) {
    if (!this.active) return;
    // Session vanished (headset removed, browser ended it, ...)?
    if (this.mode === 'webxr' && !this.sm.renderer.xr.isPresenting) {
      this._finalize('VR session ended.');
      return;
    }
    this._cooldown = Math.max(0, this._cooldown - dt);
    if (this.mode === 'cardboard') this._updateHeadOrientation();
    this._updateFollowPose();
    this._updateFade(dt);
    if (this._fade.active) {
      // No selection during a teleport fade (comfort).
      this._resetDwell();
      return;
    }
    const target = this._raycastGaze();
    this._updateDwell(dt, target);
  }

  _updateHeadOrientation() {
    if (this._latest) {
      deviceOrientationQuaternion(
        this._worldQuat,
        this._latest.alpha,
        this._latest.beta,
        this._latest.gamma,
        this._latest.screenAngle
      );
      recenteredQuaternion(
        this._recenteredQuat,
        this._worldQuat,
        this._baselineQuat
      );
    } else {
      this._recenteredQuat.identity();
    }
    // Head = viewpoint facing ∘ recentered device orientation.
    this.headGroup.quaternion.copy(this._yawQuat).multiply(this._recenteredQuat);
  }

  _updateFollowPose() {
    const src =
      this.mode === 'webxr' && this.sm.renderer.xr.isPresenting
        ? this.sm.renderer.xr.getCamera()
        : this.headGroup;
    src.updateWorldMatrix(true, false);
    this.followGroup.position.setFromMatrixPosition(src.matrixWorld);
    this.followGroup.quaternion.setFromRotationMatrix(src.matrixWorld);
    // The gaze raycast below runs BEFORE the renderer's updateMatrixWorld,
    // so the head-locked HUD's world matrices must be refreshed here.
    this.followGroup.updateMatrixWorld(true);
  }

  _updateFade(dt) {
    const f = this._fade;
    if (!f.active) return;
    f.t += dt / VR_DEFAULTS.fadeS;
    if (f.phase === 'out') {
      this.fadeQuad.material.opacity = Math.min(1, f.t);
      if (f.t >= 1) {
        this._applyTeleport(f.pending);
        f.phase = 'in';
        f.t = 0;
      }
    } else {
      this.fadeQuad.material.opacity = Math.max(0, 1 - f.t);
      if (f.t >= 1) {
        f.active = false;
        f.phase = null;
        f.pending = null;
        this.fadeQuad.material.opacity = 0;
        this.fadeQuad.visible = false;
      }
    }
  }

  _beginTeleport(vp) {
    if (this._fade.active) return;
    this._fade = { active: true, t: 0, phase: 'out', pending: vp };
    this.fadeQuad.visible = true;
  }

  _applyTeleport(vp) {
    this._activeViewpoint = vp;
    this._yawQuat.setFromAxisAngle(this._upAxis, vp.yaw);
    if (this.mode === 'cardboard') {
      this.headGroup.position.set(vp.x, EYE_HEIGHT_M, vp.z);
    } else if (this.rig) {
      this.rig.position.set(vp.x, this._referenceY, vp.z);
      this.rig.rotation.y = vp.yaw;
    }
  }

  // ---------------------------------------------------------------- gaze
  _visibleChain(obj) {
    let o = obj;
    while (o) {
      if (o.visible === false) return false;
      o = o.parent;
    }
    return true;
  }

  _raycastGaze() {
    this._gazeDir.set(0, 0, -1).applyQuaternion(this.followGroup.quaternion);
    this._raycaster.set(this.followGroup.position, this._gazeDir);
    this._raycaster.far = VR_DEFAULTS.rayFarM;

    // 1) VR UI (HUD buttons, teleport pads, info panel). The HUD lives
    //    under followGroup (head-locked), the world UI under vrRoot. The
    //    nearest VISIBLE hit wins (three's Raycaster does not skip
    //    invisible objects; _visibleChain filters them here).
    let uiTarget = null;
    let uiDist = Infinity;
    const uiHits = this._raycaster.intersectObjects(
      [this.vrRoot, this.followGroup],
      true
    );
    for (const hit of uiHits) {
      if (!this._visibleChain(hit.object)) continue;
      let o = hit.object;
      while (o && !o.userData.vrTarget) o = o.parent;
      if (o) {
        uiTarget = o.userData.vrTarget;
        uiDist = hit.distance;
      }
      break; // first visible UI hit decides
    }

    // 2) Scene objects with educational metadata (userData.biblical) —
    //    same semantics as the desktop infoPanel pick: walk the hits in
    //    order, first visible mesh with a biblical ancestor wins; hits
    //    without metadata (ground, sky) are transparent to the search.
    //    Transient VR objects are excluded so the HUD never occludes.
    let objTarget = null;
    let objDist = Infinity;
    const transient = new Set([
      this.vrRoot,
      this.followGroup,
      this.headGroup,
      this.rig,
    ]);
    const roots = this.sm.scene.children.filter((c) => !transient.has(c));
    const objHits = this._raycaster.intersectObjects(roots, true);
    for (const hit of objHits) {
      if (!this._visibleChain(hit.object)) continue;
      let o = hit.object;
      while (o) {
        const biblical = o.userData && o.userData.biblical;
        if (biblical) {
          objTarget = {
            kind: 'object',
            entry: getObjectByPartId(biblical.id),
            label: biblical.label || biblical.id,
          };
          objDist = hit.distance;
          break;
        }
        o = o.parent;
      }
      if (objTarget) break;
    }

    if (uiTarget && uiDist <= objDist) return uiTarget;
    return objTarget;
  }

  _updateDwell(dt, target) {
    const label = targetLabelText(
      target,
      this.padsGroup ? this.padsGroup.visible : false
    );
    if (this._labelText !== label) {
      this._labelText = label;
      paintLabel(this.labelSurface, label);
    }

    const key = targetKey(target);
    if (key !== this._dwellKey) {
      // Look-away / target change: the dwell resets instantly (the clear
      // cancellation mechanism the spec requires).
      this._dwellKey = key;
      this._dwellTarget = target;
      this._dwellProgress = 0;
      this._setProgressRing(0);
    }
    if (!target) return;
    if (this._cooldown > 0) return; // post-action lockout

    this._dwellProgress += dt / VR_DEFAULTS.dwellS;
    this._setProgressRing(Math.min(1, this._dwellProgress));
    if (this._dwellProgress >= 1) {
      this._executeTarget(target);
      this._dwellKey = ''; // force re-acquire after the action
      this._dwellTarget = null;
      this._dwellProgress = 0;
      this._setProgressRing(0);
      this._cooldown = VR_DEFAULTS.cooldownS;
    }
  }

  _setProgressRing(progress) {
    // Rebuild the ring only when the 1/24-bucket changes (allocation cap).
    const bucket = Math.round(progress * 24);
    if (bucket === this._dwellBucket) return;
    this._dwellBucket = bucket;
    const theta = bucket === 0 ? 0.0001 : (bucket / 24) * Math.PI * 2;
    this.reticleProgress.geometry.dispose();
    this.reticleProgress.geometry = new THREE.RingGeometry(
      0.018,
      0.026,
      32,
      1,
      Math.PI / 2,
      theta
    );
  }

  _resetDwell() {
    this._dwellKey = '';
    this._dwellTarget = null;
    this._dwellProgress = 0;
    if (this.reticleProgress) this._setProgressRing(0);
  }

  _executeTarget(target) {
    switch (target.kind) {
      case 'object':
        if (target.entry) this._openInfoPanel(target.entry);
        break;
      case 'pad':
        this._beginTeleport(target.viewpoint);
        break;
      case 'button':
        if (target.action === 'exit') this.stop('VR session ended.');
        else if (target.action === 'move') this._toggleMove();
        else if (target.action === 'recenter') this._recenter();
        else if (target.action === 'closePanel') this._closeInfoPanel();
        break;
    }
  }

  // ---------------------------------------------------------------- actions
  _openInfoPanel(entry) {
    paintPanel(this.panelSurface, entry);
    // World-anchor 1.9 m in front of the head, facing the head.
    const headPos = this.followGroup.position;
    this._gazeDir.set(0, 0, -1).applyQuaternion(this.followGroup.quaternion);
    const pos = headPos.clone().addScaledVector(this._gazeDir, VR_DEFAULTS.panelDistM);
    pos.y = Math.max(1.0, headPos.y - 0.1);
    this.panelGroup.position.copy(pos);
    this.panelGroup.lookAt(headPos.x, pos.y, headPos.z);
    this.panelGroup.visible = true;
    this._resetDwell();
  }

  _closeInfoPanel() {
    this.panelGroup.visible = false;
    this._resetDwell();
  }

  _toggleMove() {
    this.padsGroup.visible = !this.padsGroup.visible;
    paintButton(
      this.hudButtons.move,
      this.padsGroup.visible ? 'Move: on' : 'Move: off',
      this.padsGroup.visible
        ? 'rgba(88,200,184,0.9)'
        : 'rgba(122,184,232,0.9)'
    );
    if (this._barMoveBtn) {
      this._barMoveBtn.textContent = this.padsGroup.visible
        ? 'Move: on'
        : 'Move: off';
    }
    this._resetDwell();
  }

  _recenter() {
    if (this._latest) {
      this._baselineQuat.copy(this._worldQuat);
      this._recenterPending = false;
    } else {
      // No sensor reading yet: rebase when the first one arrives.
      this._recenterPending = true;
      this._baselineQuat.identity();
    }
    this._resetDwell();
    this._toast('View recentred to the current head direction.');
  }

  // ------------------------------------------------------- side-by-side render
  _renderSBS() {
    const renderer = this.sm.renderer;
    const size = renderer.getSize(this._sizeV2);
    if (size.x < 2 || size.y < 2) return;
    const params = computeEyeCameraParams({
      canvasWidth: size.x,
      canvasHeight: size.y,
      ipdM: VR_DEFAULTS.ipdM,
    });
    // Aspect follows resizes (spec: window resizing handled).
    if (this._lastEyeSize.w !== size.x || this._lastEyeSize.h !== size.y) {
      this._lastEyeSize = { w: size.x, h: size.y };
      this.eyeCameras.left.aspect = params.aspect;
      this.eyeCameras.right.aspect = params.aspect;
      this.eyeCameras.left.updateProjectionMatrix();
      this.eyeCameras.right.updateProjectionMatrix();
    }
    const eyeW = params.eyeWidth;
    const eyeH = params.eyeHeight;
    renderer.setScissorTest(true);
    // Left eye — left half.
    renderer.setViewport(0, 0, eyeW, eyeH);
    renderer.setScissor(0, 0, eyeW, eyeH);
    renderer.render(this.sm.scene, this.eyeCameras.left);
    // Right eye — right half.
    renderer.setViewport(eyeW, 0, size.x - eyeW, eyeH);
    renderer.setScissor(eyeW, 0, size.x - eyeW, eyeH);
    renderer.render(this.sm.scene, this.eyeCameras.right);
    // Restore full-canvas state for the non-VR path.
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, size.x, size.y);
  }

  // ---------------------------------------------------------------- DOM
  _buildDomBar() {
    if (this._barEl) return;
    const bar = document.createElement('div');
    bar.style.cssText = [
      'position:fixed', 'bottom:18px', 'left:50%', 'transform:translateX(-50%)',
      'z-index:60', 'display:flex', 'gap:10px', 'align-items:center',
      'font:14px system-ui, sans-serif',
    ].join(';');
    const mk = (text, onClick) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = text;
      b.style.cssText = [
        'font:15px system-ui, sans-serif', 'color:#e8e2d4',
        'background:rgba(11,14,20,0.92)',
        'border:1px solid rgba(232,226,212,0.4)',
        'border-radius:8px', 'padding:12px 18px', 'min-height:44px',
        'cursor:pointer',
      ].join(';');
      b.addEventListener('click', onClick);
      return b;
    };
    this._barMoveBtn = mk('Move: off', () => this._toggleMove());
    bar.appendChild(this._barMoveBtn);
    bar.appendChild(mk('Recenter', () => this._recenter()));
    bar.appendChild(mk('Exit VR', () => this.stop('VR session ended.')));
    document.body.appendChild(bar);
    this._barEl = bar;
  }

  _toast(msg) {
    if (!this._toastEl) {
      const el = document.createElement('div');
      el.style.cssText = [
        'position:fixed', 'top:64px', 'left:50%', 'transform:translateX(-50%)',
        'z-index:70', 'max-width:520px',
        'font:13.5px/1.5 system-ui, sans-serif', 'color:#e8e2d4',
        'background:rgba(11,14,20,0.94)',
        'border:1px solid rgba(240,192,96,0.5)',
        'border-radius:8px', 'padding:10px 14px', 'display:none',
      ].join(';');
      document.body.appendChild(el);
      this._toastEl = el;
    }
    this._toastEl.textContent = msg;
    this._toastEl.style.display = 'block';
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      if (this._toastEl) this._toastEl.style.display = 'none';
    }, 6000);
  }

  // ---------------------------------------------------------------- stop
  stop(note) {
    if (!this.active) return false;
    if (this.mode === 'webxr') {
      // session.end() fires the 'end' listener → _finalize there.
      const session = this.sm.renderer.xr.getSession
        ? this.sm.renderer.xr.getSession()
        : null;
      if (session) {
        try {
          session.end();
          return true;
        } catch {
          this._finalize(note);
          return true;
        }
      }
      this._finalize(note);
      return true;
    }
    this._finalize(note);
    return true;
  }

  _finalize(note) {
    if (!this.active) return; // idempotent
    this.active = false;
    const mode = this.mode;
    this.mode = null;

    if (mode === 'webxr') {
      // Restore the orbit camera EXACTLY (three overwrote local transform +
      // fov + zoom while presenting — see _startWebXR).
      if (this._savedCam) {
        const cam = this.sm.camera;
        cam.position.copy(this._savedCam.pos);
        cam.quaternion.copy(this._savedCam.quat);
        cam.fov = this._savedCam.fov;
        cam.zoom = this._savedCam.zoom;
        cam.updateProjectionMatrix();
        this._savedCam = null;
      }
      if (this.xrController) {
        this.xrController.removeEventListener('select', this._onXRSelect);
        this.sm.scene.remove(this.xrController);
        this.xrController = null;
      }
      if (this.rig) {
        this.rig.remove(this.sm.camera); // camera returns to no-parent state
        this.sm.scene.remove(this.rig);
        this.rig = null;
      }
      this.sm.renderer.xr.enabled = false; // exact pre-VR render path
    } else if (mode === 'cardboard') {
      window.removeEventListener(
        'deviceorientation',
        this._onDeviceOrientation
      );
      document.removeEventListener('visibilitychange', this._onVisibility);
      this.sm.renderOverride = null;
      const renderer = this.sm.renderer;
      renderer.setScissorTest(false);
      const size = renderer.getSize(this._sizeV2);
      renderer.setViewport(0, 0, size.x, size.y);
      if (this.headGroup) {
        this.sm.scene.remove(this.headGroup);
        this.headGroup = null;
        this.eyeCameras = null;
      }
      if (!this._testMode && document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
      if (this._barEl) {
        this._barEl.remove();
        this._barEl = null;
        this._barMoveBtn = null;
      }
    }

    // Common teardown: transient VR scene objects + controls restore.
    if (this.followGroup) {
      this.sm.scene.remove(this.followGroup);
      this.followGroup = null;
    }
    if (this.vrRoot) {
      this.sm.scene.remove(this.vrRoot);
      this.vrRoot = null;
    }
    this.padsGroup = null;
    this.hudGroup = null;
    this.panelGroup = null;
    this.reticleProgress = null;
    this.labelSurface = null;
    this._resetDwell();
    this._labelText = '';
    this._latest = null;
    this._recenterPending = false;
    this._fade = { active: false, t: 0, phase: null, pending: null };
    this._testMode = false;
    this.sm.controls.enabled = true;
    this.sm.controls.update();
    if (note) this._toast(note);
  }

  // ---------------------------------------------------------------- debug
  /** State snapshot for the headless self-check (no side effects). */
  _debugState() {
    return {
      active: this.active,
      mode: this.mode,
      sceneChildren: this.sm.scene.children.length,
      overrideSet: !!this.sm.renderOverride,
      controlsEnabled: this.sm.controls.enabled,
      viewpointCount: VR_VIEWPOINTS.length,
      eyes: this.eyeCameras
        ? {
            leftX: this.eyeCameras.left.position.x,
            rightX: this.eyeCameras.right.position.x,
            leftAspect: this.eyeCameras.left.aspect,
          }
        : null,
      headPos: this.headGroup
        ? this.headGroup.position.toArray().map((v) => Number(v.toFixed(3)))
        : null,
      cameraFov: this.sm.camera.fov,
      padsVisible: this.padsGroup ? this.padsGroup.visible : null,
    };
  }
}

/** Factory used by main.js. */
export function createVRExperience(sceneManager) {
  return new VRExperience(sceneManager);
}