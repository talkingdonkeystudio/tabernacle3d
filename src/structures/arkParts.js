// ============================================================================
// arkParts.js — merge helpers for the realistic ark build (port of the
// reference project's bronzeParts.js helpers, adapted to this project).
// ----------------------------------------------------------------------------
// The ark's gold ornament is built from many small static parts that share a
// material and a draw call: chest, crown, plinth, panels, pilasters, feet,
// rings, seat border, poles. Each part is normalized to non-indexed
// position/normal/uv so they merge with mergeGeometries.
//
// Difference from the reference: this project's gold materials carry NO
// textures, so every part gets a constant UV (the reference also had a
// cubit-mode box projection for its bronze plate texture — not needed here).
// ============================================================================

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const FLAT_UV = [0.5, 0.5]; // constant UV (materials are untextured)

/**
 * Transform `geo` by position/euler (meters) and normalize its attributes to
 * position/normal/uv so it can merge with the other ark parts.
 */
export function part(geo, { pos = [0, 0, 0], rot = [0, 0, 0] } = {}) {
  let g = geo.index ? geo.toNonIndexed() : geo;
  const mat = new THREE.Matrix4().compose(
    new THREE.Vector3(...pos),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
    new THREE.Vector3(1, 1, 1),
  );
  g.applyMatrix4(mat);
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = FLAT_UV[0];
    uv[i * 2 + 1] = FLAT_UV[1];
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  for (const k of Object.keys(g.attributes)) {
    if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  }
  return g;
}

/** Axis-aligned box centered at pos (meters), size w,h,d (meters). */
export const boxPart = (w, h, d, pos, rot) =>
  part(new THREE.BoxGeometry(w, h, d), { pos, rot });

/** Merge parts into one geometry and dispose the inputs. */
export function merge(parts) {
  const g = mergeGeometries(parts);
  parts.forEach((p) => p.dispose());
  return g;
}
