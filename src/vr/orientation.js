// ============================================================================
// orientation.js — T14 pure device-orientation math for the Cardboard-style
// VR fallback. No scene access, no DOM listeners: every function here is
// deterministic and headless-testable (the ?selfcheck=1 report drives the
// known-vector checks).
//
// HONESTY NOTES (docs/vr-compatibility.md):
//   * This is 3DoF tracking: the phone's gyroscope gives ORIENTATION only
//     (alpha/beta/gamma). There is NO positional / room-scale tracking —
//     the viewer stands at fixed viewpoints and teleports between them.
//   * The quaternion formula below is the standard W3C DeviceOrientation
//     composition (ZXY intrinsic Euler + the -90° X correction that turns
//     the device's +Z "look" direction into the camera's -Z + screen-angle
//     compensation). It is the same composition three.js's retired
//     DeviceOrientationControls used.
//   * Compass yaw (alpha) is device-sensor dependent and drifts; Recenter
//     re-bases it. Known limitation — documented, not fixed.
// ============================================================================

import * as THREE from 'three';

const DEG_TO_RAD = Math.PI / 180;

// Module-level temporaries (the pure functions never allocate).
const _zee = new THREE.Vector3(0, 0, 1);
const _euler = new THREE.Euler();
const _qScreen = new THREE.Quaternion();
const _qTmp = new THREE.Quaternion();
// -PI/2 about X: maps the device frame (screen looks +Z) onto the camera
// frame (camera looks -Z).
const _qCamFix = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5));

/**
 * World-frame camera orientation from a DeviceOrientationEvent reading.
 *
 * @param {THREE.Quaternion} target  output quaternion (camera orientation)
 * @param {number} alphaDeg  compass yaw   (event.alpha, degrees)
 * @param {number} betaDeg   front-back tilt (event.beta, degrees)
 * @param {number} gammaDeg  left-right tilt (event.gamma, degrees)
 * @param {number} screenAngleDeg  current screen rotation (degrees, optional)
 * @returns {THREE.Quaternion} target
 */
export function deviceOrientationQuaternion(
  target,
  alphaDeg,
  betaDeg,
  gammaDeg,
  screenAngleDeg = 0
) {
  // YXZ intrinsic: yaw (alpha) about Y, pitch (beta) about X, roll (gamma)
  // about Z — the W3C composition order.
  _euler.set(betaDeg * DEG_TO_RAD, alphaDeg * DEG_TO_RAD, -gammaDeg * DEG_TO_RAD, 'YXZ');
  target.setFromEuler(_euler);
  // Device +Z (out of the screen) → camera -Z (view direction).
  target.multiply(_qCamFix);
  // Compensate the screen rotation so the view stays upright when the
  // OS rotates the page (landscape ↔ portrait).
  target.multiply(_qScreen.setFromAxisAngle(_zee, -screenAngleDeg * DEG_TO_RAD));
  return target;
}

/**
 * Re-basing ("Recenter") quaternion: baseline⁻¹ * world.
 *
 * At the recenter moment world === baseline, so the result is the identity —
 * the head snaps to the viewpoint's nominal facing and subsequent head
 * motion is relative to where the user was looking when they pressed
 * Recenter. Mutating neither input.
 *
 * @param {THREE.Quaternion} target        output
 * @param {THREE.Quaternion} worldQuat     current device orientation (world frame)
 * @param {THREE.Quaternion} baselineQuat  orientation captured at recenter time
 * @returns {THREE.Quaternion} target
 */
export function recenteredQuaternion(target, worldQuat, baselineQuat) {
  _qTmp.copy(baselineQuat).invert();
  target.copy(_qTmp).multiply(worldQuat);
  return target;
}

/**
 * Side-by-side eye camera parameters for the Cardboard fallback.
 *
 * The canvas is split into two equal halves; each eye gets one half. The
 * vertical FOV is shared with the main camera (the per-eye horizontal FOV
 * follows from the halved aspect). IPD default 0.064 m — a typical adult
 * average, a SCENE CHOICE (no viewer-specific calibration is claimed).
 *
 * @param {object} p { canvasWidth, canvasHeight, ipdM }
 * @returns {{ eyeWidth: number, eyeHeight: number, aspect: number, eyeOffsetM: number }}
 */
export function computeEyeCameraParams({ canvasWidth, canvasHeight, ipdM }) {
  const w = Math.max(1, Math.floor(canvasWidth));
  const h = Math.max(1, Math.floor(canvasHeight));
  const eyeWidth = Math.max(1, Math.floor(w / 2));
  return {
    eyeWidth,
    eyeHeight: h,
    aspect: eyeWidth / h,
    eyeOffsetM: ipdM / 2,
  };
}

/**
 * Yaw (radians, three.js YXZ convention) that makes an object's -Z forward
 * point from (fromX, fromZ) toward (toX, toZ). Same convention as the
 * first-person controller: forward = (-sin yaw, 0, -cos yaw), so yaw = PI/2
 * faces west (-X).
 */
export function yawToward(fromX, fromZ, toX, toZ) {
  return Math.atan2(-(toX - fromX), -(toZ - fromZ));
}