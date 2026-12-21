// firstPerson.js — walk-the-tabernacle controller (T10).
//
// DESIGN:
//   * PointerLockControls drives mouse-look while the pointer is locked;
//     a drag-to-look fallback (no lock needed) serves embedded / headless
//     contexts. Both write the same yaw/pitch state.
//   * Movement: WASD + arrows, Shift = sprint on keyboard; on touch
//     devices src/ui/touchControls.js writes an analog vector into
//     this.touch (virtual stick + sprint toggle), folded into the SAME
//     camera-relative input path in step() (T22). The controller moves
//     the player in the CAMERA-relative ground plane (flattened view
//     direction), resolved through the pure axis-separated slide resolver
//     in collision.js — the player can never cross a solid box.
//   * Determinism: step(dt) is a pure state update; the self-check drives
//     it with a fixed dt and scripted key state, so its numbers are
//     reproducible regardless of frame timing. (this.touch defaults to
//     zero, so the touch path cannot perturb those numbers.)
//   * Exit: Esc releases the pointer lock (browser behaviour), which
//     returns to orbit mode; the F key and the on-screen "Exit walk mode"
//     button do the same programmatically. Enabling/disabling saves and
//     restores the orbit camera state exactly.
//   * The camera is the ONLY thing moved; orbit controls are disabled while
//     FP mode runs, so no controller fights the other.

import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { EYE_HEIGHT_M, WALK_SPEED_MPS, SPRINT_SPEED_MPS, PLAYER_RADIUS_M, resolveMove } from './collision.js';
import { GATE, TENT_ANCHORS, TENT_DOOR_SCREEN, VEIL } from '../config/layout.js';

// Player spawn: outside the east gate on the court's centre line, facing
// WEST (−X) toward the gate, altar, and tent. SCENE CHOICE — the route the
// T10 acceptance walk takes. Yaw convention (verified against three's
// YXZ euler): camera forward = (−sin yaw, 0, −cos yaw), so yaw = +π/2
// faces −X (west); yaw = 0 faces −Z (north).
export const SPAWN = Object.freeze({
  x: GATE.x + 4.0, // 4 m east of the gate plane — on the approach, OUTSIDE
  // the court enclosure (its east edge is GATE.x); the walk begins by
  // entering through the gate, per the T10 acceptance route.
  z: 0,
  yaw: Math.PI / 2, // forward = (−1, 0, 0) = west, toward the gate
});

export class FirstPersonController {
  /**
   * @param {THREE.PerspectiveCamera} camera the shared perspective camera
   * @param {object} dom domElement for pointer-lock requests (the canvas)
   * @param {object} hooks optional callbacks: { onExit: fn }
   */
  constructor(camera, dom, hooks = {}) {
    this.camera = camera;
    this.dom = dom;
    this.hooks = hooks;

    this.controls = new PointerLockControls(camera, dom);

    // Orbit camera state, saved on enable and restored on exit:
    this.saved = null;

    // FP state:
    this.enabled = false;
    this.yaw = SPAWN.yaw;
    this.pitch = 0;
    this.position = { x: SPAWN.x, z: SPAWN.z };
    this.keys = new Set();
    this.dragging = false;
    this.lastPointer = { x: 0, y: 0 };
    // pointerId owning the drag-look (multi-touch safe, T22): only this
    // pointer's moves rotate the view, so a second finger on the virtual
    // stick (src/ui/touchControls.js) never fights the look finger.
    this.dragPointerId = null;
    // Analog touch input (mobile, T22): written by touchControls.js.
    // x = strafe (+right), y = forward (+stick up), sprint = run toggle.
    // Defaults zero, so keyboard behavior and the deterministic
    // self-check numbers are unchanged.
    this.touch = { x: 0, y: 0, sprint: false };

    // Fixed-look helper used by the scripted self-check (yaw in radians).
    this._euler = new THREE.Euler(0, 0, 0, 'YXZ');
    this._moveVec = new THREE.Vector2(0, 0);

    // Bind bound handlers once so removeEventListener works:
    this._onKeyDown = this._handleKey.bind(this, true);
    this._onKeyUp = this._handleKey.bind(this, false);
    this._onMouseMove = this._handleMouseMove.bind(this);
    this._onPointerDown = this._handlePointerDown.bind(this);
    this._onPointerUp = this._handlePointerUp.bind(this);
    this._onPointerCancel = this._handlePointerCancel.bind(this);
    this._onLockChange = this._handleLockChange.bind(this);

    // Pointer-lock exit via Esc (browser fires unlock automatically):
    this.controls.addEventListener('unlock', this._onLockChange);
  }

  // ------------------------------------------------------------------
  // Enable / disable
  // ------------------------------------------------------------------

  enable() {
    if (this.enabled) return;
    this.enabled = true;

    // Save the exact orbit camera state for restore():
    this.saved = {
      position: this.camera.position.clone(),
      quaternion: this.camera.quaternion.clone(),
    };

    // Reset FP state to spawn:
    this.yaw = SPAWN.yaw;
    this.pitch = 0;
    this.position = { x: SPAWN.x, z: SPAWN.z };
    this.keys.clear();
    // Touch state resets too (T22): a stale deflected stick or sprint
    // toggle from a previous walk session must not carry over.
    this.touch.x = 0;
    this.touch.y = 0;
    this.touch.sprint = false;
    this.dragging = false;
    this.dragPointerId = null;
    this._applyLook();

    // Take the camera out of orbit hands:
    this.controls.enabled = true;

    // Keyboard listeners (window so they work without pointer lock):
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    // Drag-look fallback listeners (also harmless when locked):
    this.dom.addEventListener('pointerdown', this._onPointerDown);
    this.dom.addEventListener('pointercancel', this._onPointerCancel);
    window.addEventListener('pointermove', this._onMouseMove);
    window.addEventListener('pointerup', this._onPointerUp);
  }

  disable() {
    if (!this.enabled) return;
    this.enabled = false;

    // Release pointer lock if held:
    if (this.controls.isLocked) this.controls.unlock();

    // Remove listeners:
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.dom.removeEventListener('pointerdown', this._onPointerDown);
    this.dom.removeEventListener('pointercancel', this._onPointerCancel);
    window.removeEventListener('pointermove', this._onMouseMove);
    window.removeEventListener('pointerup', this._onPointerUp);

    // Restore orbit camera state EXACTLY (position + orientation), then
    // hand control back to the orbit controls:
    if (this.saved) {
      this.camera.position.copy(this.saved.position);
      this.camera.quaternion.copy(this.saved.quaternion);
      this.saved = null;
    }
    this.controls.enabled = false;

    if (this.hooks.onExit) this.hooks.onExit();
  }

  // ------------------------------------------------------------------
  // Pointer lock (click to walk with mouse-look)
  // ------------------------------------------------------------------

  /** Request pointer lock. Returns true when the request was issued. */
  requestLock() {
    if (!this.enabled) return false;
    // Pointer lock does not exist on most touch browsers (iOS Safari has
    // no pointer lock at all) and can throw in sandboxed frames: fail
    // soft instead of throwing, so touch devices simply use the
    // drag-look fallback (T22).
    if (typeof this.dom.requestPointerLock !== 'function') return false;
    try {
      this.controls.lock();
      return true;
    } catch (err) {
      return false;
    }
  }

  _handleLockChange() {
    // Wired to the controls' 'unlock' event. NOTE: three r169 dispatches
    // 'unlock' BEFORE flipping isLocked to false, so we must NOT test
    // isLocked here — the event itself is the signal. Esc (or any browser
    // release) exits walk mode via the onLockLost hook; disable()'s own
    // unlock() call cannot re-enter because it sets enabled=false first.
    if (this.enabled && this.hooks.onLockLost) {
      this.hooks.onLockLost();
    }
  }

  // ------------------------------------------------------------------
  // Look: pointer-lock mouse-look OR drag fallback
  // ------------------------------------------------------------------

  _handleMouseMove(event) {
    if (!this.enabled) return;
    if (this.controls.isLocked) {
      // PointerLockControls already rotates the camera; nothing to do.
      return;
    }
    if (!this.dragging) return;
    // Multi-touch (T22): only the pointer that started the drag looks
    // around. A second finger belongs to the virtual stick (a separate
    // element), but its moves still bubble to window — filter them out
    // here so stick + look never fight over lastPointer.
    if (event.pointerId !== this.dragPointerId) return;
    const dx = event.clientX - this.lastPointer.x;
    const dy = event.clientY - this.lastPointer.y;
    this.lastPointer = { x: event.clientX, y: event.clientY };
    // Drag-look: yaw opposite the drag (natural "grab the world").
    // Touch swipes are shorter than mouse drags on a phone, so touch
    // pointers get a slightly higher sensitivity (UI choice, T22):
    const sensitivity = event.pointerType === 'touch' ? 0.0045 : 0.0032;
    this.yaw -= dx * sensitivity;
    this.pitch -= dy * sensitivity;
    const lim = Math.PI / 2 - 0.01;
    this.pitch = Math.min(lim, Math.max(-lim, this.pitch));
    this._applyLook();
  }

  _handlePointerDown(event) {
    if (!this.enabled) return;
    // One look finger at a time (T22): a second canvas finger is ignored
    // until the first lifts (pointerId tracked for multi-touch safety).
    if (this.dragPointerId !== null) return;
    this.dragging = true;
    this.dragPointerId = event.pointerId;
    this.lastPointer = { x: event.clientX, y: event.clientY };
  }

  _handlePointerUp(event) {
    if (this.dragPointerId === null) return;
    if (event && event.pointerId !== undefined
      && event.pointerId !== this.dragPointerId) return;
    this.dragging = false;
    this.dragPointerId = null;
  }

  // System gestures can cancel a pointer mid-drag (T22): treat exactly
  // like a pointer-up so the look state cannot get stuck.
  _handlePointerCancel(event) {
    this._handlePointerUp(event);
  }

  _applyLook() {
    this._euler.set(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(this._euler);
  }

  /**
   * Set the look direction directly (radians) and apply it. Used by the
   * deterministic self-check walks to face each waypoint; also available
   * for future tour/spectator modes. Resets pitch to level.
   */
  setYaw(yaw) {
    this.yaw = yaw;
    this.pitch = 0;
    this._applyLook();
  }

  // ------------------------------------------------------------------
  // Keys
  // ------------------------------------------------------------------

  _handleKey(down, event) {
    if (!this.enabled) return;
    const code = event.code;
    const move = ['KeyW', 'KeyA', 'KeyS', 'KeyD',
      'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'ShiftLeft', 'ShiftRight'];
    if (!move.includes(code)) return;
    if (down) this.keys.add(code); else this.keys.delete(code);
    // Prevent the page from scrolling under arrows/space:
    if (code.startsWith('Arrow')) event.preventDefault();
  }

  /** Scripted input for the deterministic self-check (code set or empty). */
  setScriptedKeys(codes) {
    this.keys = new Set(codes || []);
  }

  // ------------------------------------------------------------------
  // Simulation step — pure state update, deterministic in dt
  // ------------------------------------------------------------------

  /**
   * Advance the walk by dt seconds. Movement is camera-relative in the
   * ground plane: W = forward along the flattened view direction, S =
   * backward, A/D strafe left/right. Collision is resolved through the
   * pure resolver — the returned position never intersects a solid box.
   *
   * @param {number} dt seconds (fixed by the caller for determinism)
   * @returns {{ x: number, z: number }} the resolved player position
   */
  step(dt) {
    if (!this.enabled) return { ...this.position };

    // Flatten the camera's view direction to the ground plane:
    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);
    dir.y = 0;
    if (dir.lengthSq() < 1e-9) dir.set(0, 0, -1); // degenerate straight-up
    dir.normalize();
    // Right vector = forward × up (three.js right-handed):
    const right = new THREE.Vector3(-dir.z, 0, dir.x);

    // Accumulate input (scripted keys take over when present):
    let fwd = 0;
    let strafe = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) fwd += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) fwd -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) strafe += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) strafe -= 1;
    // Analog touch stick (mobile, T22): folds into the SAME camera-
    // relative vector as the keys; the normalization below keeps the
    // combined magnitude at walk speed. Defaults zero, so the keyboard
    // path (and the deterministic self-check) is bit-identical.
    fwd += this.touch.y;
    strafe += this.touch.x;

    const sprinting = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')
      || this.touch.sprint;
    const speed = sprinting ? SPRINT_SPEED_MPS : WALK_SPEED_MPS;

    this._moveVec.set(0, 0);
    if (fwd !== 0 || strafe !== 0) {
      // Normalize diagonals so they are not faster than axis moves:
      const len = Math.hypot(fwd, strafe);
      const scale = (speed * dt) / len;
      this._moveVec.set(
        (dir.x * fwd + right.x * strafe) * scale,
        (dir.z * fwd + right.z * strafe) * scale
      );
    }

    const resolved = resolveMove(
      this.position.x, this.position.z,
      this._moveVec.x, this._moveVec.y
    );
    this.position.x = resolved.x;
    this.position.z = resolved.z;

    // Place the camera at the player position + eye height:
    this.camera.position.set(this.position.x, EYE_HEIGHT_M, this.position.z);
    return { x: this.position.x, z: this.position.z };
  }
}

// Re-exported for the self-check narration: the boundary X planes the
// scripted walks cross, so assertions can state which side of each was
// reached. Screen axis = inset screen plane − hook tip (mirrors layout.js
// COLLIDERS derivation; layout.js does not export its local hookTip).
export const BOUNDARIES = Object.freeze({
  gateX: GATE.x,
  screenAxisX:
    TENT_ANCHORS.eastFaceX - TENT_DOOR_SCREEN.insetM
    - (TENT_DOOR_SCREEN.shaftRadiusM + TENT_DOOR_SCREEN.hook.alongM - 0.02),
  veilPlaneX: VEIL.planeX,
  playerRadiusM: PLAYER_RADIUS_M,
});