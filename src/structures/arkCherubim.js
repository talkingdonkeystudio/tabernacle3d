// ============================================================================
// arkCherubim.js — the two cherubim of the mercy seat (port of the reference
// project's ark.js cherub section).
// ----------------------------------------------------------------------------
// FIGURE FORM (honesty): Exodus 25:18–20 gives the cherubim's MATERIAL (gold,
// hammered work), POSITION (the two ends of the mercy seat), WINGS (above,
// overshadowing the seat) and FACING (one toward another, toward the seat) —
// but NO figure details. This build follows the RABBINIC TRADITION of winged
// figures with childlike faces (Sukkah 5b; Rashi on Ex 25:18): kneeling,
// heads bowed toward the mercy seat, hands joined, wings raised and spread
// forward so the tips nearly meet above the seat's center. The previous build
// followed Ezek 1:5–11 (four wings, straight legs, cloven feet) — that
// prophetic vision describes a different context; the tradition followed here
// is a labeled choice, not a biblical dimension. Size: wing tips ~10
// handbreadths above the seat (Sukkah 5b tradition; layout.js ARK.detail).
//
// Local frame: origin on the mercy seat's top under the figure's center, y up,
// +z the way the figure faces (toward the other cherub), knees on the seat at
// z = 0, shins and feet behind (-z). The builder rotates each figure into the
// scene (north cherub faces +z, south cherub faces -z — the long axis runs
// N–S; T21).
//
// The body is a signed-distance sculpture baked to a mesh once at load
// (marching cubes); the wings are layered feather blades along a curved wing
// bone. Everything merges into ONE geometry per cherub (the builder clones it
// for the second figure). "Of one piece with the mercy seat" (Ex 37:8): the
// separate meshes are a scene REPRESENTATION of that scriptural unity.
// ============================================================================

import * as THREE from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { part, merge } from './arkParts.js';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const sstep = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
function smin(a, b, k) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}
const smax = (a, b, k) => -smin(-a, -b, k);
/** Capsule a-b whose radius tapers from ra to rb. */
function cap(x, y, z, ax, ay, az, bx, by, bz, ra, rb = ra) {
  const px = x - ax, py = y - ay, pz = z - az, dx = bx - ax, dy = by - ay, dz = bz - az;
  const h = clamp01((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz));
  const qx = px - dx * h, qy = py - dy * h, qz = pz - dz * h;
  return Math.sqrt(qx * qx + qy * qy + qz * qz) - (ra + (rb - ra) * h);
}
function ell(x, y, z, cx, cy, cz, rx, ry, rz) {
  const px = (x - cx) / rx, py = (y - cy) / ry, pz = (z - cz) / rz;
  const k0 = Math.sqrt(px * px + py * py + pz * pz);
  const k1 = Math.sqrt((px * px) / (rx * rx) + (py * py) / (ry * ry) + (pz * pz) / (rz * rz));
  return k1 > 0 ? (k0 * (k0 - 1)) / k1 : -Math.min(rx, ry, rz);
}

// Head: a child's proportions (large rounded cranium, full cheeks, small chin and nose), bowed
// toward the mercy seat, the eyes closed. Head-local axes: hx right, hy up, hz forward.
const HEAD = [0, 0.462, 0.014];
const BOW = 0.5; // rad
const CB = Math.cos(BOW), SB = Math.sin(BOW);
function head(x, y, z) {
  const qx = x - HEAD[0], qy = y - HEAD[1], qz = z - HEAD[2];
  const hx = Math.abs(qx);
  const hy = qy * CB + qz * SB;
  const hz = -qy * SB + qz * CB;
  let d = ell(hx, hy, hz, 0, 0.008, -0.006, 0.058, 0.062, 0.064); // cranium
  d = smin(d, ell(hx, hy, hz, 0, -0.024, 0.018, 0.046, 0.042, 0.043), 0.02); // face
  d = smin(d, ell(hx, hy, hz, 0.026, -0.022, 0.034, 0.024, 0.021, 0.022), 0.012); // cheeks
  d = smin(d, ell(hx, hy, hz, 0, -0.049, 0.032, 0.018, 0.014, 0.016), 0.012); // chin
  d = smin(d, ell(hx, hy, hz, 0, -0.008, 0.061, 0.008, 0.013, 0.01), 0.006); // nose
  d = smin(d, ell(hx, hy, hz, 0.057, -0.006, -0.004, 0.008, 0.016, 0.011), 0.006); // ears
  // Eye sockets with closed lids, and a soft mouth line.
  d = smax(d, -ell(hx, hy, hz, 0.021, 0.004, 0.06, 0.012, 0.009, 0.01), 0.008);
  d = smin(d, ell(hx, hy, hz, 0.021, 0.002, 0.052, 0.011, 0.007, 0.008), 0.004);
  d = smax(d, -ell(hx, hy, hz, 0, -0.033, 0.06, 0.011, 0.0025, 0.006), 0.004);
  // Short curly hair: a raised cap behind a hairline over the forehead and down to the ears.
  const mask = sstep(-0.006, 0.006, hy - (0.03 - 0.9 * (0.055 - hz)));
  if (mask > 0) {
    const curls = Math.sin(hx * 290 + 1.3) * Math.sin(hy * 290) * Math.sin(hz * 290 + 0.7);
    d -= mask * (0.006 + 0.0035 * curls);
  }
  return d;
}

function cherubSDF(x, y, z) {
  const ax = Math.abs(x);
  // Legs, kneeling: shins and feet along the seat behind the knees, thighs rising to the hips.
  let d = cap(ax, y, z, 0.05, 0.032, 0, 0.045, 0.03, -0.15, 0.031, 0.027);
  d = smin(d, cap(ax, y, z, 0.045, 0.03, -0.15, 0.04, 0.02, -0.205, 0.024, 0.016), 0.015);
  d = smin(d, cap(ax, y, z, 0.05, 0.045, 0, 0.056, 0.2, -0.05, 0.037, 0.05), 0.02);
  // Tunic skirt from the waist to the knees, with soft vertical folds.
  let skirt = cap(x, y, z, 0, 0.245, -0.05, 0, 0.09, -0.02, 0.074, 0.096);
  skirt += 0.003 * Math.sin(Math.atan2(x, z + 0.03) * 11) * sstep(0.24, 0.12, y);
  d = smin(d, skirt, 0.02);
  // Torso: hips, belly, chest, shoulders; wing roots on the shoulder blades.
  d = smin(d, ell(x, y, z, 0, 0.225, -0.05, 0.085, 0.06, 0.062), 0.03);
  d = smin(d, ell(x, y, z, 0, 0.275, -0.04, 0.074, 0.06, 0.06), 0.03);
  d = smin(d, ell(x, y, z, 0, 0.335, -0.035, 0.086, 0.07, 0.058), 0.03);
  d = smin(d, ell(x, y, z, 0, 0.372, -0.04, 0.098, 0.03, 0.05), 0.025);
  d = smin(d, ell(ax, y, z, 0.05, 0.36, -0.083, 0.042, 0.05, 0.028), 0.02);
  // Neck, arms, and hands joined (palms together) beneath the bowed chin.
  d = smin(d, cap(x, y, z, 0, 0.37, -0.038, 0, 0.42, -0.012, 0.025), 0.02);
  d = smin(d, cap(ax, y, z, 0.088, 0.365, -0.04, 0.084, 0.28, -0.005, 0.024, 0.022), 0.015);
  d = smin(d, cap(ax, y, z, 0.084, 0.28, -0.005, 0.02, 0.33, 0.05, 0.022, 0.017), 0.012);
  d = smin(d, cap(ax, y, z, 0.011, 0.33, 0.052, 0.006, 0.39, 0.075, 0.016, 0.01), 0.01);
  return smin(d, head(x, y, z), 0.02);
}

/** Bake the body SDF to a mesh with marching cubes. Returns a BufferGeometry (position, normal). */
function bakeBody(res = 112) {
  const C = [0, 0.27, -0.055], HALF = 0.29; // sampling cube (m)
  const mc = new MarchingCubes(res, new THREE.MeshBasicMaterial(), false, false, 200000);
  mc.isolation = 0;
  const f = mc.field, n = res, n2 = n * n, vox = (2 * HALF) / n;
  const toW = (i, c) => c + ((i - n / 2) / (n / 2)) * HALF;
  // Evaluate in 4^3 blocks; blocks far from the surface are filled with their center value.
  const B = 4, far = 1.6 * vox * B * 0.87 + 3 * vox;
  for (let bz = 0; bz < n; bz += B) {
    for (let by = 0; by < n; by += B) {
      for (let bx = 0; bx < n; bx += B) {
        const dc = cherubSDF(toW(bx + B / 2 - 0.5, C[0]), toW(by + B / 2 - 0.5, C[1]), toW(bz + B / 2 - 0.5, C[2]));
        const full = Math.abs(dc) < far;
        for (let k = bz; k < Math.min(bz + B, n); k++) {
          for (let j = by; j < Math.min(by + B, n); j++) {
            for (let i = bx; i < Math.min(bx + B, n); i++) {
              let d = full ? cherubSDF(toW(i, C[0]), toW(j, C[1]), toW(k, C[2])) : dc;
              // Close the figure where it meets the mercy seat, and keep the cube's border empty.
              if (i < 2 || j < 2 || k < 2 || i > n - 4 || j > n - 4 || k > n - 4) d = Math.max(d, vox);
              f[i + j * n + k * n2] = -d;
            }
          }
        }
      }
    }
  }
  mc.update();
  const count = mc.count;
  const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const nx = mc.normalArray[i * 3], ny = mc.normalArray[i * 3 + 1], nz = mc.normalArray[i * 3 + 2];
    const l = Math.hypot(nx, ny, nz) || 1;
    for (let a = 0; a < 3; a++) pos[i * 3 + a] = mc.positionArray[i * 3 + a] * HALF + C[a];
    nor.set([nx / l, ny / l, nz / l], i * 3);
  }
  mc.geometry.dispose();
  mc.material.dispose();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return g;
}

// ---- Cherub wings: layered feathers -------------------------------------------------------

/**
 * One feather blade in its own frame: length along +x (0..len), width along z, a raised
 * midrib toward +y, curling slightly toward -y at the tip. A closed thin shell (top + bottom).
 */
function featherGeometry(len, width) {
  const nl = 6, nw = 4, th = 0.0028, rib = 0.0022, curl = 0.08;
  const make = (top) => {
    const pos = [], idx = [];
    for (let i = 0; i <= nl; i++) {
      const t = i / nl;
      const w = width * 0.5 * (0.3 + 0.7 * sstep(0, 0.35, t)) * Math.sqrt(Math.max(0, 1 - t * t * t));
      for (let j = 0; j <= nw; j++) {
        const v = (j / nw) * 2 - 1;
        let y = rib * (1 - Math.abs(v)) - curl * t * t * len;
        if (!top) y -= th * (1 - v * v) * (1 - t * 0.6);
        pos.push(t * len, y, v * w);
      }
    }
    for (let i = 0; i < nl; i++) {
      for (let j = 0; j < nw; j++) {
        const a = i * (nw + 1) + j, b = a + 1, c = a + nw + 1, d = c + 1;
        if (top) idx.push(a, b, c, b, d, c);
        else idx.push(a, c, b, b, c, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g.toNonIndexed();
  };
  return [make(true), make(false)];
}

// Wing bone (leading edge) for the right wing (x > 0); the left mirrors it.
const WING = [
  [0.055, 0.38, -0.095],
  [0.14, 0.47, -0.115],
  [0.21, 0.575, -0.07],
  [0.235, 0.65, 0.03],
  [0.22, 0.705, 0.13],
  [0.19, 0.722, 0.2],
];
// Feather rows from the flight feathers (longest, innermost layer) to the small coverts over
// the bone. len: feather length (m) along the wing; fan: how far the feathers sweep from
// trailing straight back to pointing along the wing toward the tip (or th: a fixed sweep).
const ROWS = [
  { n: 20, u0: 0.02, u1: 1, len: (u) => 0.15 + 0.07 * sstep(0.3, 0.9, u) - 0.03 * sstep(0.1, 0.0, u), w: 0.04, out: 0, fan: 1.15 },
  { n: 16, u0: 0.0, u1: 0.96, len: (u) => 0.085 + 0.04 * sstep(0.3, 0.85, u), w: 0.038, out: 0.0045, fan: 1.05 },
  { n: 13, u0: 0.0, u1: 0.92, len: (u) => 0.045 + 0.015 * u, w: 0.032, out: 0.009, fan: 0.95 },
  // Marginal coverts sheathing the bone from the shoulder to near the tip, on both faces of
  // the wing: short blades lying along the bone toward the tip (th: fixed sweep, rad), so the
  // root reads as feathered rather than as a bare arc.
  { n: 24, u0: 0.0, u1: 0.88, len: (u) => 0.065 - 0.03 * u, w: 0.04, out: 0.011, th: 1.25 },
  { n: 24, u0: 0.02, u1: 0.9, len: (u) => 0.06 - 0.03 * u, w: 0.038, out: -0.011, th: 1.3 },
];

function wingParts(side) {
  const curve = new THREE.CatmullRomCurve3(WING.map(([x, y, z]) => new THREE.Vector3(side * x, y, z)));
  const out = [];
  // Bone: a tapered tube.
  const ts = 28, rs = 8;
  const tube = new THREE.TubeGeometry(curve, ts, 1, rs, false);
  const p = tube.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= ts; i++) {
    curve.getPointAt(i / ts, c);
    const r = THREE.MathUtils.lerp(0.016, 0.006, i / ts);
    for (let j = 0; j <= rs; j++) {
      const k = i * (rs + 1) + j;
      v.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c);
      p.setXYZ(k, v.x, v.y, v.z);
    }
  }
  tube.computeVertexNormals();
  out.push(tube);
  const T = new THREE.Vector3(), D0 = new THREE.Vector3(), D = new THREE.Vector3(), N = new THREE.Vector3();
  const Z = new THREE.Vector3(), P = new THREE.Vector3();
  const base = new THREE.Vector3(side * 0.22, -1, -0.3).normalize(); // down, back, a little out
  const mat = new THREE.Matrix4();
  ROWS.forEach((row, ri) => {
    for (let i = 0; i < row.n; i++) {
      const u = THREE.MathUtils.lerp(row.u0, row.u1, i / (row.n - 1));
      curve.getPointAt(u, P);
      curve.getTangentAt(u, T);
      D0.copy(base).addScaledVector(T, -base.dot(T)).normalize();
      const th = row.th ?? row.fan * Math.pow(u, 1.8) + 0.08;
      D.copy(D0).multiplyScalar(Math.cos(th)).addScaledVector(T, Math.sin(th)).normalize();
      N.crossVectors(T, D0).multiplyScalar(side).normalize();
      // Shingle: each blade tips slightly about its own axis so its tip-ward edge rides over
      // the next feather.
      N.applyAxisAngle(D, side * 0.14).normalize();
      N.addScaledVector(D, -N.dot(D)).normalize();
      Z.crossVectors(D, N);
      const len = row.len(u) * (1 + 0.06 * Math.sin(i * 2.7 + ri));
      const root = P.clone().addScaledVector(N, row.out + 0.002 * (i % 2)).addScaledVector(D, -0.008);
      mat.makeBasis(D, N, Z).setPosition(root);
      for (const g of featherGeometry(len, row.w)) out.push(g.applyMatrix4(mat));
    }
  });
  return out;
}

// ---- Public API ----------------------------------------------------------------------------

/** Wing-bone tip points (cherub-local meters), right then left — the builder's
 *  "wings overshadow the seat" check uses these (the feather blades extend
 *  slightly beyond the bone tips). */
export const WING_TIPS = [
  [WING[WING.length - 1][0], WING[WING.length - 1][1], WING[WING.length - 1][2]],
  [-WING[WING.length - 1][0], WING[WING.length - 1][1], WING[WING.length - 1][2]],
];

/** Feather blades per cherub (both wings) — a diagnostics count. */
export const FEATHER_BLADES_PER_CHERUB = ROWS.reduce((s, row) => s + row.n, 0) * 2;

/**
 * Build ONE cherub figure (body + both wings) merged into a single geometry,
 * in the cherub-local frame (origin on the mercy seat's top under the figure
 * center, y up, +z facing). The builder clones/positions it for the second
 * cherub. Callers own the geometry (dispose when done).
 */
export function cherubGeometry() {
  const parts = [bakeBody(), ...wingParts(1), ...wingParts(-1)];
  return merge(parts.map((g) => part(g)));
}
