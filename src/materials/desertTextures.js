// ============================================================================
// Procedural desert textures (T20) — ported from the reference project
// (Fours/tabernacle: src/scene/ground.js sandTexture + src/scene/textiles.js
// createTentClothTexture), with the seeded() PRNG shared from
// src/materials/cherubimWeave.js (park–Miller 16807, as in the reference).
// ----------------------------------------------------------------------------
// Browser-only (document.createElement('canvas')), like the rest of the
// material library; headless builder tests stub the material.
//
// HONESTY (project standard): the text never describes the ground, the camp
// tents' cloth, or the standards' fabric. These textures are scene
// engineering (INFERRED, U-25): fine desert sand with grit and flint pebbles;
// a light neutral coarse-weave tent cloth whose tone the scene sets per tent.
// ============================================================================

import * as THREE from 'three';
import { seeded } from './cherubimWeave.js';

/** Fine desert sand with grit and small pebbles (procedural, tileable). */
export function createSandTexture() {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#c2a87c';
  g.fillRect(0, 0, S, S);
  const rnd = seeded(97);
  // Soft blotches (wrapping) so the tile itself isn't uniform.
  for (let i = 0; i < 26; i++) {
    const x = rnd() * S, y = rnd() * S, r = 30 + rnd() * 90;
    const col = rnd() < 0.5 ? `rgba(120,95,60,${0.05 + rnd() * 0.06})` : `rgba(235,220,190,${0.05 + rnd() * 0.06})`;
    for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) {
      const grd = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
      grd.addColorStop(0, col);
      grd.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grd;
      g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r);
    }
  }
  // Grains.
  for (let i = 0; i < 22000; i++) {
    const v = rnd();
    g.fillStyle = v < 0.5 ? `rgba(95,75,50,${0.12 + rnd() * 0.25})` : `rgba(250,238,210,${0.1 + rnd() * 0.25})`;
    g.fillRect(rnd() * S, rnd() * S, 1, 1);
  }
  // Grit and small pebbles (grey/brown flint), with a lit top and a dark underside.
  for (let i = 0; i < 260; i++) {
    const x = rnd() * S, y = rnd() * S, r = 0.8 + Math.pow(rnd(), 3) * 4.5;
    const k = 70 + rnd() * 80;
    g.fillStyle = 'rgba(40,30,20,0.35)';
    g.beginPath(); g.ellipse(x + 0.6, y + 0.8, r, r * 0.75, 0, 0, 7); g.fill();
    g.fillStyle = `rgb(${k},${k * 0.9},${k * 0.78})`;
    g.beginPath(); g.ellipse(x, y, r, r * 0.75, rnd() * 3, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,245,225,0.25)';
    g.beginPath(); g.ellipse(x - r * 0.25, y - r * 0.25, r * 0.4, r * 0.3, 0, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/**
 * Tileable coarse-weave cloth for the camp tents and the division standards
 * (the reference's createTentClothTexture, seed-parameterized): a light,
 * neutral weave so the scene's per-tent tone sets the color — two woven
 * strips (~0.75 m) sewn along their length (v = across the strips), with
 * faint lighter warp bands, a seam per strip, and soft weathering stains.
 * The tile represents 1.5 m square at the reference's scale; callers scale
 * the repeat to the surface they map it on.
 */
export function createTentClothTexture(seed = 83) {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  const rnd = seeded(seed);
  g.fillStyle = '#b8b2a8';
  g.fillRect(0, 0, S, S);
  // Two strips; each its own batch tone and a couple of lighter woven bands along it.
  for (let k = 0; k < 2; k++) {
    const y0 = k * (S / 2);
    g.fillStyle = `rgba(${rnd() < 0.5 ? '0,0,0' : '255,250,240'},${0.04 + rnd() * 0.06})`;
    g.fillRect(0, y0, S, S / 2);
    for (let b = 0; b < 2; b++) {
      const by = y0 + 12 + rnd() * (S / 2 - 30);
      g.fillStyle = `rgba(235,228,215,${0.1 + rnd() * 0.1})`;
      g.fillRect(0, by, S, 3 + rnd() * 6);
    }
    // Seam at the strip edge (wraps at y = 0 / S).
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.fillRect(0, y0, S, 2);
    g.fillRect(0, y0 === 0 ? S - 1 : y0 - 1, S, 1);
  }
  // Coarse weave: 2 px warp/weft threads, low contrast.
  for (let y = 0; y < S; y += 2) {
    g.fillStyle = `rgba(0,0,0,${rnd() * 0.08})`;
    g.fillRect(0, y, S, 1);
  }
  for (let x = 0; x < S; x += 2) {
    g.fillStyle = `rgba(${rnd() < 0.5 ? '0,0,0' : '255,250,240'},${rnd() * 0.07})`;
    g.fillRect(x, 0, 1, S);
  }
  // Weathering: soft dark stains (dust, smoke), drawn wrapped so the tile stays seamless.
  for (let i = 0; i < 14; i++) {
    const x = rnd() * S, y = rnd() * S, r = 10 + rnd() * 40, a = 0.05 + rnd() * 0.07;
    for (const ox of [-S, 0, S]) {
      for (const oy of [-S, 0, S]) {
        const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        gr.addColorStop(0, `rgba(40,32,24,${a})`);
        gr.addColorStop(1, 'rgba(40,32,24,0)');
        g.fillStyle = gr;
        g.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r);
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
