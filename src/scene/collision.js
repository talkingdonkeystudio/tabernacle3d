// collision.js — deterministic collision + slide resolver for first-person
// navigation (T10).
//
// MODEL (all scene choices, recorded in docs/uncertainties-and-inferences.md):
//   * The player is a VERTICAL CYLINDER of radius PLAYER_RADIUS_M on the
//     ground plane (y = 0). There is no jumping / crouching / stepping: the
//     walk surface is flat, so every collider box blocks regardless of its
//     heightM (the heights are kept in the data for honesty and future use).
//   * WORLD is the list of axis-aligned boxes from layout.js COLLIDERS
//     (27 boxes: court hangings with the gate gap, tent walls with the open
//     east door, five box furnishings, the lampstand footprint, the 4 gate
//     pillars, the 4 veil pillars, the 5 tent-door screen pillars).
//   * FABRIC IS PASSABLE: the gate screen, tent-door screen, and veil have
//     no colliders of their own (layout.js decision comment) — the walk
//     route crosses their planes freely; only their pillars are solid.
//   * Pillar bases (0.25 c ≈ 0.114 m) and the ark poles are treated as
//     step-overable — no collider, a walking scene choice.
//
// RESOLVER: pure axis-separated slide. A proposed move (dx, dz) is tested
// one axis at a time (X first, then Z) against every box inflated by the
// player radius (circle-vs-AABB closest-point test). A blocked axis keeps
// its old coordinate, so motion slides along surfaces instead of stopping
// dead. Deterministic: no randomness, no dependence on frame timing beyond
// the dt the caller supplies — the self-check drives it with a fixed dt.

import { COLLIDERS } from '../config/layout.js';

// Player radius in metres. SCENE CHOICE (T10): 0.22 m (≈ 0.44 m diameter —
// a slim adult). Chosen by route analysis, not by scripture: the tightest
// intended passage is the gap between two tent-door screen pillars
// (pillar spacing 2 c = 0.9144 m minus two 0.084 m collider half-extents =
// 0.746 m clear). At r = 0.30 m the only court→tent route collapses to a
// ~2 mm corridor (the burnt-offering altar corner vs the outer screen
// pillar); at r = 0.22 m two routes remain with ≥ 0.16 m of corridor.
// Recorded in docs/uncertainties-and-inferences.md — the text says nothing
// about the navigator's width.
export const PLAYER_RADIUS_M = 0.22;

// Eye height in metres. SCENE CHOICE (T10): 1.65 m — a modern average
// adult; the text gives no stature data for the navigator.
export const EYE_HEIGHT_M = 1.65;

// Walk / sprint speeds in m/s. SCENE CHOICE (T10): a brisk walk and a run;
// the text is silent.
export const WALK_SPEED_MPS = 1.4;
export const SPRINT_SPEED_MPS = 2.8;

// Circle (px, pz; radius r) vs axis-aligned box [minX, maxX] × [minZ, maxZ]:
// closest-point distance test. Pure and deterministic.
export function circleHitsBox(px, pz, r, box) {
  const cx = Math.min(Math.max(px, box.minX), box.maxX);
  const cz = Math.min(Math.max(pz, box.minZ), box.maxZ);
  const dx = px - cx;
  const dz = pz - cz;
  return dx * dx + dz * dz < r * r;
}

// True when the player circle at (px, pz) touches any collider box.
export function isBlocked(px, pz, r = PLAYER_RADIUS_M, colliders = COLLIDERS) {
  for (const box of colliders) {
    if (circleHitsBox(px, pz, r, box)) return true;
  }
  return false;
}

// Axis-separated slide resolver. Given the current position and a proposed
// displacement, returns the resolved {x, z} plus which axes were blocked
// (for diagnostics / self-check assertions). Pure function — the caller
// owns the position state.
//
// @returns {{ x: number, z: number, blockedX: boolean, blockedZ: boolean }}
export function resolveMove(x, z, dx, dz, r = PLAYER_RADIUS_M, colliders = COLLIDERS) {
  // X axis first:
  let nx = x;
  let blockedX = false;
  if (dx !== 0) {
    if (isBlocked(x + dx, z, r, colliders)) {
      nx = x;
      blockedX = true;
    } else {
      nx = x + dx;
    }
  }
  // Then Z, tested at the (possibly slid) X:
  let nz = z;
  let blockedZ = false;
  if (dz !== 0) {
    if (isBlocked(nx, z + dz, r, colliders)) {
      nz = z;
      blockedZ = true;
    } else {
      nz = z + dz;
    }
  }
  return { x: nx, z: nz, blockedX, blockedZ };
}