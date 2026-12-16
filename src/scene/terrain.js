// ============================================================================
// Ground relief (T20) — ported and adapted from the reference project
// (Fours/tabernacle: src/scene/terrain.js).
// ----------------------------------------------------------------------------
// Gentle dunes and swales (a few tens of cm) away from the court. One height
// field: `reliefHeight(x, z)` (a sum of warped sines — the reference's wave
// set, warp, and broad amplitude modulation, verbatim), baked once onto
// GROUND_GRID (a graded grid, dense near the court), and `groundHeight(x, z)`
// is the grid's own diagonal interpolation: use it for anything that stands
// on the sand (camp tents, standards, scatter) so it meets the rendered
// ground exactly. `makeGroundGeometry()` builds the sand mesh from the same
// grid (each cell split along its (x1, z0)-(x0, z1) diagonal, as the
// reference does), so mesh and height field agree to the float.
//
// HONESTY (project standard): the text never describes the ground — no floor
// or terrain description anywhere in the source range. The relief is pure
// scene engineering (INFERRED, U-25): the Sinai wilderness read as gentle
// dunes, flat in and immediately around the court (the pegs and the gate
// approach stand on level ground).
//
// Adaptations from the reference (documented in U-25):
//   * NO lane/street flattening — the reference keeps the relief at 30% along
//     its camp's lanes and streets; this project's camp has no streets, and
//     its tents/standards stand ON the relief (corner-sampled base heights),
//     so the mask is the court-distance ramp alone.
//   * Grid extent 200 m (this project's 400 x 400 m sand plane) instead of
//     the reference's 300 m; coarse cells 20 m past 160 m instead of 28 m.
//   * The rendered sand sits SAND_BASE = -0.02 m below the court floor plane
//     (this project's long-standing clearance, kept so the court floor never
//     z-fights the sand); groundHeight() returns the RENDERED surface
//     height, base included. Inside the court the field is 0, so the sand
//     renders at -0.02 under the 0-height court floor.
// ============================================================================

import * as THREE from 'three';
import { COURT_BOUNDS } from '../config/layout.js';

const HX = COURT_BOUNDS.maxX; // court half-extent east-west (22.86 m)
const HZ = COURT_BOUNDS.maxZ; // court half-extent north-south (11.43 m)

export const TERRAIN = {
  start: 10, // m outside the hangings where the relief begins
  full: 40, // m outside the hangings where it reaches full height
  // Dune waves: [dir x, dir z, wavelength m, amplitude m, phase] — the
  // reference's set verbatim: long crests across the west-north-west wind
  // (the scatter's wind direction), then cross swells and short ripples.
  waves: [
    [0.92, 0.38, 46, 0.2, 0.3],
    [0.6, -0.8, 31, 0.11, 1.9],
    [0.2, 0.98, 67, 0.15, 4.1],
    [-0.85, 0.53, 26, 0.05, 2.6],
    [0.97, -0.24, 29, 0.05, 5.2],
  ],
  warp: 5, // m of domain warp so the crests wander instead of running dead straight
};

/** The rendered sand surface sits this far below the court floor (m). */
export const SAND_BASE = -0.02;

/** Half-extent of the sand plane / scatter field (m); the plane is 400 x 400. */
export const GROUND_EXTENT = 200;

/** Meters covered by one sand texture tile (the uv mapping in makeGroundGeometry). */
export const SAND_TILE = 2;

/** Distance (m) from (x, z) to the courtyard rectangle (0 inside). */
export function courtDistance(x, z) {
  return Math.hypot(Math.max(Math.abs(x) - HX, 0), Math.max(Math.abs(z) - HZ, 0));
}

const smooth = (a, b, v) => {
  const t = Math.min(Math.max((v - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};

/** 0..1: how much relief at (x, z) — 0 in and near the court, full beyond TERRAIN.full. */
function reliefMask(x, z) {
  return smooth(TERRAIN.start, TERRAIN.full, courtDistance(x, z));
}

/** Unmasked dune field (m) — the reference's warped-sine sum, verbatim. */
function dunes(x, z) {
  const W = TERRAIN.warp;
  const wx = x + W * Math.sin(z * 0.043 + 1.7);
  const wz = z + W * Math.sin(x * 0.037 + 0.6);
  // Broad modulation: some stretches flatter, some with fuller dunes.
  const amp = 0.65 + 0.35 * Math.sin(x * 0.011 + 2.0) * Math.sin(z * 0.013 + 1.0);
  let h = 0;
  for (const [ax, az, len, a, ph] of TERRAIN.waves) {
    const t = ((ax * wx + az * wz) * 2 * Math.PI) / len + ph;
    h += a * (Math.sin(t) + 0.25 * Math.sin(2 * t + 0.8)); // asymmetric: steeper lee faces
  }
  return h * amp;
}

/**
 * Analytic relief height (m) at world (x, z): 0 in the court, gentle dunes
 * away from it. Does NOT include the SAND_BASE mesh offset (see
 * groundHeight() for the rendered surface).
 */
export function reliefHeight(x, z) {
  const k = reliefMask(x, z);
  return k > 0 ? k * dunes(x, z) : 0;
}

// The sand grid (makeGroundGeometry builds the mesh from it): reliefHeight
// sampled on a graded grid — 4 m cells out to 80 m from the centre, 8 m to
// 160 m, 20 m to the plane edge (200 m), where the fog has nearly swallowed
// the ground. Heights are baked WITH the SAND_BASE offset, so the grid IS
// the rendered surface and groundHeight() is its exact interpolation.
function gridAxis() {
  const a = [0];
  for (let x = 0; x < GROUND_EXTENT - 1e-6;) {
    x = Math.min(GROUND_EXTENT, x + (x < 80 - 1e-6 ? 4 : x < 160 - 1e-6 ? 8 : 20));
    a.push(x);
  }
  return [...a.slice(1).reverse().map((v) => -v), ...a];
}

export const GROUND_GRID = (() => {
  const xs = gridAxis();
  const n = xs.length;
  const h = new Float32Array(n * n);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) h[j * n + i] = reliefHeight(xs[i], xs[j]) + SAND_BASE;
  }
  return { xs, n, h };
})();

/** Index of the grid cell containing v (binary search; clamped to the grid). */
function cellOf(xs, v) {
  let lo = 0,
    hi = xs.length - 2;
  if (v <= xs[0]) return 0;
  if (v >= xs[hi]) return hi;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (xs[mid] <= v) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/**
 * Height (m) of the RENDERED sand surface at world (x, z): the mesh's own
 * linear interpolation of the grid (diagonal split, as the mesh builds it),
 * SAND_BASE included — so whatever stands on the ground (camp tents,
 * standards, scatter) meets it exactly. Inside the court this is SAND_BASE
 * (the field is 0 there; the court floor sits at 0 above it).
 */
export function groundHeight(x, z) {
  const { xs, n, h } = GROUND_GRID;
  const i = cellOf(xs, x),
    j = cellOf(xs, z);
  const u = Math.min(Math.max((x - xs[i]) / (xs[i + 1] - xs[i]), 0), 1);
  const w = Math.min(Math.max((z - xs[j]) / (xs[j + 1] - xs[j]), 0), 1);
  const h00 = h[j * n + i],
    h10 = h[j * n + i + 1],
    h01 = h[(j + 1) * n + i],
    h11 = h[(j + 1) * n + i + 1];
  return u + w <= 1
    ? h00 + u * (h10 - h00) + w * (h01 - h00)
    : h11 + (1 - u) * (h01 - h11) + (1 - w) * (h10 - h11);
}

/**
 * The sand mesh: GROUND_GRID sampled as a triangulated surface (each cell
 * split along its (x1, z0)-(x0, z1) diagonal — the same split groundHeight()
 * interpolates), laid out in world XZ with +Y up (no rotation needed), uvs in
 * SAND_TILE meters (the sand texture tiles every 2 m of ground).
 */
export function makeGroundGeometry() {
  const { xs, n, h } = GROUND_GRID;
  const count = n * n;
  const pos = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const k = j * n + i;
      pos[k * 3] = xs[i];
      pos[k * 3 + 1] = h[k];
      pos[k * 3 + 2] = xs[j];
      uv[k * 2] = xs[i] / SAND_TILE;
      uv[k * 2 + 1] = xs[j] / SAND_TILE;
    }
  }
  const idx = new Uint32Array((n - 1) * (n - 1) * 6);
  let t = 0;
  for (let j = 0; j < n - 1; j++) {
    for (let i = 0; i < n - 1; i++) {
      const v00 = j * n + i,
        v10 = v00 + 1,
        v01 = v00 + n,
        v11 = v01 + 1;
      // Diagonal (x1, z0)-(x0, z1) = v10-v01; windings give +Y normals.
      idx[t++] = v00; idx[t++] = v01; idx[t++] = v10;
      idx[t++] = v10; idx[t++] = v01; idx[t++] = v11;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeVertexNormals();
  return g;
}
