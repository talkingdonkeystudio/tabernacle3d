// ============================================================================
// metalWear.js — procedural surface wear for the altar metals (port of the
// reference project's src/scene/metalWear.js and, for the two functions that
// live there in the reference, addFireBounce / addGoldPatina from its
// src/materials/materials.js, T19 altar rebuild). All wear is shader noise in
// world or object space: no textures, no extra draws. Each function patches
// `onBeforeCompile`, chaining any earlier patch, and extends the program cache
// key. Material.clone() drops patches, so builder-local clones are patched
// where they are made (ark precedent: the ark inlined only its blood shader).
// ----------------------------------------------------------------------------
// Ported here: patch (internal plumbing), addBronzeWear, addAltarBlood,
// addGoldWear, addFireBounce, addGoldPatina. The reference's addSilverWear,
// addWoodGrain and addBoardGold are NOT ported (no silver furniture, no worn
// wood or board gold in this rebuild).
// NOTE: this project has no interiorLight.js — the reference's interior mask
// (metal threshold 0.7, gold re-colouring, roughness floor) does not exist
// here; the metalness floors are kept so the wear reads the same either way.
// ============================================================================

import * as THREE from 'three';

const NOISE_GLSL = /* glsl */ `
float mwHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float mwNoise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(mwHash(i), mwHash(i + vec3(1, 0, 0)), u.x), mix(mwHash(i + vec3(0, 1, 0)), mwHash(i + vec3(1, 1, 0)), u.x), u.y),
             mix(mix(mwHash(i + vec3(0, 0, 1)), mwHash(i + vec3(1, 0, 1)), u.x), mix(mwHash(i + vec3(0, 1, 1)), mwHash(i + vec3(1, 1, 1)), u.x), u.y), u.z);
}
// Value noise with its analytic gradient (one lookup set instead of four for differences).
vec3 mwNoiseGrad(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  vec3 u = f * f * (3.0 - 2.0 * f), du = 6.0 * f * (1.0 - f);
  float a = mwHash(i), b = mwHash(i + vec3(1, 0, 0)), c = mwHash(i + vec3(0, 1, 0)), d = mwHash(i + vec3(1, 1, 0));
  float e = mwHash(i + vec3(0, 0, 1)), g = mwHash(i + vec3(1, 0, 1)), h = mwHash(i + vec3(0, 1, 1)), k = mwHash(i + vec3(1, 1, 1));
  float k1 = b - a, k2 = c - a, k3 = e - a, k4 = a - b - c + d, k5 = a - c - e + h, k6 = a - b - e + g;
  float k7 = -a + b + c - d + e - g - h + k;
  return du * vec3(k1 + k4 * u.y + k6 * u.z + k7 * u.y * u.z,
                   k2 + k5 * u.z + k4 * u.x + k7 * u.z * u.x,
                   k3 + k6 * u.x + k5 * u.y + k7 * u.x * u.y);
}
// Hammered sheet: gradient (noise units) of two octaves of dimples.
vec3 mwDimpleGrad(vec3 q) {
  return mwNoiseGrad(q) + 1.05 * mwNoiseGrad(q * 2.1 + 7.7);
}
// Tilt the view-space normal by a world-space dimple field (freq 1/m, strength), faded out
// where a dimple gets smaller than a few pixels.
vec3 mwHammer(vec3 n, vec3 p, float freq, float strength) {
  float fade = 1.0 - smoothstep(0.15, 0.45, length(fwidth(p)) * freq);
  if (fade <= 0.0) return n;
  vec3 nW = inverseTransformDirection(n, viewMatrix);
  vec3 g = mwDimpleGrad(p * freq);
  g -= nW * dot(g, nW);
  return normalize(n - (viewMatrix * vec4(g, 0.0)).xyz * strength * fade);
}
// Surface curvature from screen-space derivatives (view space, 1/m): > 0 convex, < 0 concave.
float mwCurvature(vec3 n) {
  vec3 vp = -vViewPosition;
  vec3 dpx = dFdx(vp), dpy = dFdy(vp);
  float kx = dot(dFdx(n), dpx) / max(dot(dpx, dpx), 1e-8);
  float ky = dot(dFdy(n), dpy) / max(dot(dpy, dpy), 1e-8);
  return kx + ky;
}
`;

const f = (v) => Number(v).toFixed(4);

/** Shared plumbing: world and local position varyings, the noise, and one fragment block. */
function patch(mat, key, body, { uniforms = {} } = {}) {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    if (prev) prev(shader, renderer);
    Object.assign(shader.uniforms, uniforms);
    if (!shader.vertexShader.includes('varying vec3 vMwPos;')) {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vMwPos;\nvarying vec3 vMwLocal;\nvarying vec3 vMwAxisX;')
        .replace(
          '#include <worldpos_vertex>',
          `#include <worldpos_vertex>
{
  vec4 mwp = vec4(transformed, 1.0);
  mat3 mwm = mat3(modelMatrix);
  #ifdef USE_INSTANCING
  mwp = instanceMatrix * mwp;
  mwm = mwm * mat3(instanceMatrix);
  #endif
  vMwPos = (modelMatrix * mwp).xyz;
  vMwLocal = transformed;
  vMwAxisX = normalize(mwm * vec3(1.0, 0.0, 0.0));
}`,
        );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <common>',
        `#include <common>\nvarying vec3 vMwPos;\nvarying vec3 vMwLocal;\nvarying vec3 vMwAxisX;\n${NOISE_GLSL}`,
      );
    }
    const decl = Object.keys(uniforms).map((k) => `uniform ${uniforms[k].glsl} ${k};`).join('\n');
    if (decl) shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${decl}`);
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      `#include <normal_fragment_maps>\n{\n${body}\n}`,
    );
  };
  const prevKey = Object.prototype.hasOwnProperty.call(mat, 'customProgramCacheKey') ? mat.customProgramCacheKey() : '';
  mat.customProgramCacheKey = () => `${prevKey}|${key}`;
  mat.needsUpdate = true;
  return mat;
}

/**
 * Worn cast/hammered bronze. soot: { center: Vector3 (world), radius: [inner, outer] m,
 * height: [from, full] m (world y) } blackens the metal round a fire, streaky and strongest at
 * the top. hammer: dimple frequency (1/m, 0 = none), strength: normal tilt.
 */
export function addBronzeWear(mat, { hammer = 28, strength = 0.035, soot = null, verdigris = 0.25 } = {}) {
  const uniforms = {};
  if (soot) uniforms.uMwSoot = { value: new THREE.Vector3(soot.center.x, soot.center.y, soot.center.z), glsl: 'vec3' };
  const body = `
  vec3 p = vMwPos;
  vec3 nW = inverseTransformDirection(normal, viewMatrix);
  float k = mwCurvature(normal);
  float convex = clamp(k * 0.03, 0.0, 1.0), concave = clamp(-k * 0.03, 0.0, 1.0);
  ${hammer > 0 ? `normal = mwHammer(normal, p, ${f(hammer)}, ${f(strength)});` : ''}
  // Hammered roughness: the high spots of each blow burnished, the hollows duller.
  float hn = mwNoise(p * ${f(Math.max(hammer, 10) * 0.7)}) * 0.6 + mwNoise(p * 2.3 + 4.1) * 0.4;
  roughnessFactor += (hn - 0.5) * 0.22;
  // Broad oxidation patches, verdigris in hollows and low down.
  float ox = smoothstep(0.45, 0.8, mwNoise(p * 1.7 + 2.3) * 0.7 + mwNoise(p * 5.1) * 0.3);
  float green = clamp((concave * 0.8 + ox * 0.5) * (0.5 + mwNoise(p * 9.0 + 1.3)) - 0.2, 0.0, 1.0) * ${f(verdigris)};
  diffuseColor.rgb *= mix(vec3(1.0), vec3(0.72, 0.62, 0.5), ox * 0.6);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.24, 0.18), green);
  roughnessFactor += ox * 0.12 + green * 0.3;
  metalnessFactor -= green * 0.4;
  // Edge wear: handled corners and rims rubbed bright and smooth.
  float edge = convex * smoothstep(0.35, 0.65, mwNoise(p * 14.0 + 3.0));
  diffuseColor.rgb *= 1.0 + edge * 0.45;
  roughnessFactor -= edge * 0.18;
  ${soot ? `
  // Soot from the fire: strongest at the top of the walls and on the horns, in streaks.
  {
    float r = length(p.xz - uMwSoot.xz);
    float sr = 1.0 - smoothstep(${f(soot.radius[0])}, ${f(soot.radius[1])}, r);
    float sh = smoothstep(${f(soot.height[0])}, ${f(soot.height[1])}, p.y);
    float streak = mwNoise(vec3(p.x * 9.0, p.y * 1.2, p.z * 9.0)) * 0.6 + mwNoise(p * 3.0 + 8.0) * 0.4;
    float s = clamp(sr * sh * (0.45 + 0.9 * streak) - edge * 0.3, 0.0, 1.0);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.035, 0.03, 0.028), s * 0.72);
    roughnessFactor = mix(roughnessFactor, 0.9, s * 0.8);
    metalnessFactor = mix(metalnessFactor, 0.25, s * 0.7);
  }` : ''}
  roughnessFactor = clamp(roughnessFactor, 0.12, 1.0);
  metalnessFactor = clamp(metalnessFactor, 0.0, 1.0);
  diffuseColor.rgb = max(diffuseColor.rgb, vec3(0.0));
  `;
  const key = `bronzewear-${hammer}-${strength}-${verdigris}-${soot ? `${soot.radius}-${soot.height}` : 0}`;
  return patch(mat, key, body, { uniforms });
}

/**
 * Blood on the bronze altar (Lev 1:5, 3:2: dashed against its sides; 4:25, 30: put on its horns).
 * center: Vector3 (world, at the ground), half: m from centre to a wall, height: m to the rim.
 * Dried dark red-brown on the lower half of the walls (below the middle, where rabbinic
 * tradition puts the "red line"), in splashes and runs down to the ground, and smears on the
 * horns. A world-space mask, so it only touches the altar.
 */
export function addAltarBlood(mat, { center, half, height }) {
  const uniforms = { uMwAltar: { value: new THREE.Vector3(center.x, center.y, center.z), glsl: 'vec3' } };
  const body = `
  vec3 p = vMwPos;
  vec2 rel = p.xz - uMwAltar.xz;
  vec2 q = abs(rel) - vec2(${f(half)});
  float dW = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
  if (dW < 0.35 && dW > -0.25) {
    float y = p.y - uMwAltar.y;
    float along = abs(q.x) > abs(q.y) ? rel.y : rel.x; // runs along the wall
    // Lower walls: a ragged upper edge round the middle height, splashes, and runs.
    float top = ${f(height)} * (0.42 + 0.14 * mwNoise(vec3(along * 3.0, 0.0, 1.7)));
    float splash = smoothstep(0.34, 0.6, mwNoise(p * 7.0 + 2.0) * 0.6 + mwNoise(p * 19.0) * 0.4);
    float run = smoothstep(0.55, 0.75, mwNoise(vec3(along * 26.0, y * 0.9, 3.1)));
    float low = 1.0 - smoothstep(top - 0.12, top, y);
    float wall = low * clamp(splash * 0.9 + run * 0.8 + (1.0 - smoothstep(0.0, 0.25, y)) * 0.6, 0.0, 1.0);
    // Horns: smeared by the priest's finger, mostly toward their tips.
    float corner = 1.0 - smoothstep(0.15, 0.35, -min(q.x, q.y));
    float horn = corner * smoothstep(${f(height - 0.02)}, ${f(height + 0.12)}, y) * smoothstep(0.35, 0.6, mwNoise(p * 16.0 + 5.0));
    float b = clamp(max(wall, horn), 0.0, 1.0);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.06, 0.012, 0.01), b * 0.95);
    metalnessFactor = mix(metalnessFactor, 0.1, b * 0.95);
    roughnessFactor = mix(roughnessFactor, 0.62, b * 0.8);
  }
  `;
  return patch(mat, `altarblood-${half}-${height}`, body, { uniforms });
}

const v3 = (a) => `vec3(${f(a[0])}, ${f(a[1])}, ${f(a[2])})`;

/**
 * Worn, handled gold on a furnishing's own GOLD copy. Every mask is in the mesh's local
 * (geometry) space, in meters, so the options come from the piece's own dimensions.
 * All parts are optional:
 * - boxes: [{ min, max, ground, contact, reach }] solid blocks of the piece. `ground` (0..1):
 *   grime on the block's own faces and the first few mm off them, i.e. the background of any
 *   relief standing on them, so the raised pattern stays bright against a darker ground.
 *   `contact` (0..1) within `reach` (m) of the block, off its own faces: grime in the inner
 *   corners where other parts meet it.
 * - crevice: grime in concave creases from screen-space curvature (beads, leaf ribs).
 * - handling: [{ a, b, r, strength }] capsules (segment a-b, radius r) where hands hold the
 *   piece: dull, smudged gold (rougher, a little darker and greyer, in fingerprint blotches).
 * - dust: { y, height, min: [x, z], max: [x, z], amount, color, spots: [{ min, max, flour,
 *   crumbs }] } fine pale dust (`color`: default flour-tan; grey for ash) on up-facing surfaces
 *   between y and y + height inside the rectangle, thicker toward its edges; within ~7 cm of
 *   each spot rectangle a flour haze (`flour`) and crumb specks (`crumbs`).
 * - low: { height, strength }: darker toward the floor below `height`.
 * - soot: { center, radius: [inner, outer], height: [from, full], strength, color, streak,
 *   inner }: smoke blackening round a burning point (mesh-local), strongest high and close in.
 *   `streak` (m): how far the blackening's lower edge wanders with the streak noise; `inner`
 *   (0..1): how much less the faces turned away from the burning point (and not up) get.
 *   Applied before the dust, which settles on top of it.
 * Dust and soot lower the metalness below the reference's interior metal threshold (0.7), so
 * they read as matter on the gold, not as darker gold (this project has no interior mask; the
 * floor is kept for parity — see header).
 */
export function addGoldWear(mat, opts = {}) {
  const { boxes = [], crevice = 0, handling = [], dust = null, low = null, soot = null } = opts;
  const lines = [];
  lines.push(`
  vec3 q = vMwLocal;
  vec3 nW = inverseTransformDirection(normal, viewMatrix);
  float gw = 0.0; // grime 0..1
  float gn = mwNoise(q * 70.0 + 4.7) * 0.6 + mwNoise(q * 23.0 + 1.9) * 0.4;`);
  if (boxes.length) {
    lines.push(`  {
    float fwq = max(length(fwidth(q)), 1e-5);
    float gnd = 0.0, con = 0.0;`);
    for (const b of boxes) {
      const c = b.min.map((v, i) => (v + b.max[i]) / 2), h = b.min.map((v, i) => (b.max[i] - v) / 2);
      lines.push(`    {
      vec3 bq = abs(q - ${v3(c)}) - ${v3(h)};
      float d = length(max(bq, 0.0)) + min(max(bq.x, max(bq.y, bq.z)), 0.0);
      ${b.ground ? `gnd = max(gnd, ${f(b.ground)} * (1.0 - smoothstep(0.0004, max(0.0028, fwq * 2.0), abs(d))));` : ''}
      ${b.contact ? `con = max(con, ${f(b.contact)} * (1.0 - smoothstep(0.0, ${f(b.reach || 0.03)}, d)) * smoothstep(0.0012, 0.004, d));` : ''}
    }`);
    }
    lines.push(`    gw = max(gw, gnd * (0.55 + 0.6 * gn));
    gw = max(gw, con * (0.6 + 0.5 * gn));
  }`);
  }
  if (crevice) {
    lines.push(`  gw = max(gw, clamp(-mwCurvature(normal) * 0.015, 0.0, 1.0) * ${f(crevice)} * (0.6 + 0.6 * gn));`);
  }
  if (low) {
    lines.push(`  gw = max(gw, (1.0 - smoothstep(0.0, ${f(low.height)}, q.y)) * ${f(low.strength)} * (0.7 + 0.5 * gn));`);
  }
  // Grime: dark brown-black, rougher, slightly less metallic (stays metal for the interior mask).
  lines.push(`  gw = clamp(gw, 0.0, 1.0);
  diffuseColor.rgb *= mix(vec3(1.0), vec3(0.3, 0.22, 0.13), gw);
  roughnessFactor += gw * 0.35;
  metalnessFactor = mix(metalnessFactor, 0.72, gw * 0.6);`);
  if (handling.length) {
    lines.push(`  {
    float hz = 0.0;`);
    for (const z of handling) {
      lines.push(`    {
      vec3 pa = q - ${v3(z.a)}, ba = ${v3(z.b)} - ${v3(z.a)};
      float t = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
      hz = max(hz, ${f(z.strength ?? 1)} * (1.0 - smoothstep(${f(z.r * 0.4)}, ${f(z.r)}, length(pa - ba * t))));
    }`);
    }
    lines.push(`    float fade = 1.0 - smoothstep(0.3, 0.8, length(fwidth(q)) * 140.0);
    float blot = smoothstep(0.35, 0.7, mwNoise(q * 110.0 + 9.1)) * fade + 0.5 * (1.0 - fade);
    float hs = hz * (0.45 + 0.55 * blot);
    vec3 grey = vec3(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)));
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb, grey, 0.35) * 0.55, hs);
    roughnessFactor += hs * 0.55;
  }`);
  }
  if (soot) {
    lines.push(`  {
    vec3 sc = ${v3(soot.center)};
    vec2 rv = q.xz - sc.xz;
    float r = length(rv);
    float sr = 1.0 - smoothstep(${f(soot.radius[0])}, ${f(soot.radius[1])}, r);
    float streak = mwNoise(vec3(q.x * 40.0, q.y * 3.0, q.z * 40.0)) * 0.6 + mwNoise(q * 12.0 + 8.0) * 0.4;
    float sh = smoothstep(${f(soot.height[0])}, ${f(soot.height[1])}, q.y + (streak - 0.5) * ${f(soot.streak ?? 0)});
    // Inner walls and up-facing surfaces catch the smoke; outer walls less.
    float face = max(smoothstep(-0.1, 0.7, -dot(nW.xz, rv / max(r, 1e-4))), smoothstep(0.3, 0.9, nW.y));
    float s = clamp(sr * sh * (0.4 + 0.9 * streak) * (1.0 - ${f(soot.inner ?? 0)} * (1.0 - face)), 0.0, 1.0) * ${f(soot.strength ?? 0.8)};
    diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(soot.color || [0.04, 0.032, 0.026])}, s);
    roughnessFactor = mix(roughnessFactor, 0.85, s * 0.8);
    metalnessFactor = mix(metalnessFactor, 0.35, s * 0.8);
  }`);
  }
  if (dust) {
    const s = dust.spots || [];
    lines.push(`  {
    float up = smoothstep(0.55, 0.9, nW.y) * step(${f(dust.y - 0.002)}, q.y) * step(q.y, ${f(dust.y + (dust.height ?? 0.04))});
    vec2 lo = vec2(${f(dust.min[0])}, ${f(dust.min[1])}), hi = vec2(${f(dust.max[0])}, ${f(dust.max[1])});
    vec2 e2 = min(q.xz - lo, hi - q.xz);
    float inside = step(0.0, min(e2.x, e2.y));
    float edge = 1.0 - smoothstep(0.0, 0.05, min(e2.x, e2.y));
    float fade = 1.0 - smoothstep(0.3, 0.8, length(fwidth(q)) * 250.0);
    float fine = mwNoise(q * 38.0 + 2.2) * 0.6 + mwNoise(q * 9.0) * 0.4;
    float du = up * inside * ${f(dust.amount ?? 0.5)} * (0.35 + 0.65 * edge) * smoothstep(0.25, 0.7, fine);
    float crumb = 0.0;`);
    for (const sp of s) {
      lines.push(`    {
      vec2 sc = vec2(${f((sp.min[0] + sp.max[0]) / 2)}, ${f((sp.min[1] + sp.max[1]) / 2)});
      vec2 sh = vec2(${f((sp.max[0] - sp.min[0]) / 2)}, ${f((sp.max[1] - sp.min[1]) / 2)});
      vec2 sd = abs(q.xz - sc) - sh;
      float r = length(max(sd, 0.0)) + min(max(sd.x, sd.y), 0.0);
      float near = up * inside * (1.0 - smoothstep(0.0, 0.07, r));
      du = max(du, near * ${f(sp.flour ?? 0.55)} * (0.5 + 0.5 * fine));
      float spk = smoothstep(0.7, 0.8, mwNoise(q * 330.0 + 5.3)) * fade;
      crumb = max(crumb, near * spk * ${f(sp.crumbs ?? 1)} * (1.0 - smoothstep(0.0, 0.05, r)));
    }`);
    }
    lines.push(`    du = clamp(du, 0.0, 1.0);
    diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(dust.color || [0.5, 0.45, 0.36])}, du * 0.7);
    roughnessFactor = mix(roughnessFactor, 0.9, du);
    metalnessFactor = mix(metalnessFactor, 0.0, min(du * 1.6, 1.0));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.27, 0.13), crumb);
    roughnessFactor = mix(roughnessFactor, 0.95, crumb);
    metalnessFactor = mix(metalnessFactor, 0.0, crumb);
  }`);
  }
  lines.push(`  roughnessFactor = clamp(roughnessFactor, 0.05, 1.0);
  metalnessFactor = clamp(metalnessFactor, 0.0, 1.0);
  diffuseColor.rgb = max(diffuseColor.rgb, vec3(0.0));`);
  let hash = 0;
  for (const ch of JSON.stringify(opts)) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return patch(mat, `goldwear-${hash}`, lines.join('\n'));
}

/**
 * Fake one-bounce firelight: the sand round a big fire is brightly lit and throws warm light
 * back up onto nearby surfaces that face away from the flames (e.g. the altar's outer walls).
 * Adds irradiance that fades with horizontal distance from `center` (inner..outer meters) and
 * with height, strongest on faces that look down/outward. `level` is a shared uniform
 * ({value}) for flicker (the fire's uLevel). Patches `onBeforeCompile` (chains any existing
 * patch). (Ported from the reference's materials.js.)
 */
export function addFireBounce(mat, { center, inner = 1.2, outer = 4.5, height = 2.5, strength = 3, color = 0xff8a40, level }) {
  const prev = mat.onBeforeCompile;
  const c = new THREE.Color(color).multiplyScalar(strength);
  mat.onBeforeCompile = (shader, renderer) => {
    if (prev) prev(shader, renderer);
    shader.uniforms.uBounceLevel = level;
    shader.uniforms.uBounceCenter = { value: new THREE.Vector3(center.x, center.y, center.z) };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vBouncePos;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvBouncePos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vBouncePos;\nuniform float uBounceLevel;\nuniform vec3 uBounceCenter;')
      .replace(
        '#include <lights_fragment_end>',
        `{
  vec3 nW = inverseTransformDirection(normal, viewMatrix);
  vec2 dxz = vBouncePos.xz - uBounceCenter.xz;
  float d = length(dxz);
  float fall = 1.0 - smoothstep(${inner.toFixed(3)}, ${outer.toFixed(3)}, d);
  fall *= 1.0 - smoothstep(0.0, ${height.toFixed(3)}, vBouncePos.y - uBounceCenter.y);
  // Faces looking down or away from the fire's axis catch the light off the sand.
  float facing = clamp(0.55 - 0.45 * nW.y + 0.35 * dot(nW.xz, d > 0.001 ? dxz / d : vec2(0.0)), 0.0, 1.0);
  irradiance += vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)}) * fall * facing * uBounceLevel;
}
#include <lights_fragment_end>`,
      );
  };
  const key = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
  mat.customProgramCacheKey = () => `${key}|bounce-${inner}-${outer}-${height}-${strength}`;
  return mat;
}

// 3D world-space value noise for the gold patina (no projection axis, so no streaks on any face).
const PATINA_GLSL = /* glsl */ `
float gpHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float gpNoise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(gpHash(i), gpHash(i + vec3(1, 0, 0)), u.x), mix(gpHash(i + vec3(0, 1, 0)), gpHash(i + vec3(1, 1, 0)), u.x), u.y),
             mix(mix(gpHash(i + vec3(0, 0, 1)), gpHash(i + vec3(1, 0, 1)), u.x), mix(gpHash(i + vec3(0, 1, 1)), gpHash(i + vec3(1, 1, 1)), u.x), u.y), u.z);
}
`;

/**
 * Used-gold patina: subtle tarnish and grime on gold, all in world space (no textures, no draws).
 * - Tarnish: low-frequency patches, slightly darker/browner and rougher.
 * - Grime: darker and rougher toward the floor (fading out by `grimeHeight` m), on faces that
 *   look down, and in concave creases (curvature from screen-space derivatives of the normal).
 * - Smudges: faint hazy handling blotches between `smudgeBand` heights (m), mostly roughness.
 * - Micro-scratches: fine streaks in roughness, faded out before they alias.
 * Metalness stays >= 0.75 (the reference's interiorLight.js threshold; kept for parity — this
 * project has no interior mask). Patches `onBeforeCompile` (chains any existing patch).
 * (Ported from the reference's materials.js.)
 * @param {THREE.MeshStandardMaterial} mat
 * @param {{ scale?: number, tarnish?: number, grime?: number, grimeHeight?: number, smudge?: number,
 *   smudgeBand?: number[], scratches?: number, rough?: number, tarnishRough?: number }} o
 */
export function addGoldPatina(mat, {
  scale = 1.1, tarnish = 0.14, grime = 0.4, grimeHeight = 0.55, smudge = 0.15,
  smudgeBand = [0.6, 1.5], scratches = 0.08, rough = 0.32, tarnishRough = 0.15,
} = {}) {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    if (prev) prev(shader, renderer);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGpPos;')
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
{
  vec4 gp = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
  gp = instanceMatrix * gp;
  #endif
  vGpPos = (modelMatrix * gp).xyz;
}`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vGpPos;\n${PATINA_GLSL}`)
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
{
  vec3 p = vGpPos;
  vec3 nW = inverseTransformDirection(normal, viewMatrix);
  // Tarnish: two octaves of broad patches.
  float t = gpNoise(p * ${f(scale)}) * 0.65 + gpNoise(p * ${f(scale * 3.1)} + 7.3) * 0.35;
  float tar = smoothstep(0.3, 0.8, t);
  // Concave creases: d(normal)·d(position) < 0 (view space; rotation-invariant), in 1/m.
  vec3 vp = -vViewPosition;
  vec3 dpx = dFdx(vp), dpy = dFdy(vp);
  float kx = dot(dFdx(normal), dpx) / max(dot(dpx, dpx), 1e-8);
  float ky = dot(dFdy(normal), dpy) / max(dot(dpy, dpy), 1e-8);
  float crease = clamp(-(kx + ky) * 0.02, 0.0, 1.0);
  // Grime: low down, under overhangs, in creases; broken up by noise.
  float low = 1.0 - smoothstep(0.0, ${f(grimeHeight)}, p.y);
  float down = smoothstep(0.1, 0.8, -nW.y);
  float gn = gpNoise(p * 6.0 + 3.1);
  float gr = clamp((low * 0.8 + down * 0.35 + crease * 0.6) * (0.55 + 0.9 * gn) - 0.05, 0.0, 1.0);
  // Handling smudges: hazy blotches at hand height.
  float band = smoothstep(${f(smudgeBand[0] - 0.2)}, ${f(smudgeBand[0])}, p.y) * (1.0 - smoothstep(${f(smudgeBand[1])}, ${f(smudgeBand[1] + 0.25)}, p.y));
  float sm = band * smoothstep(0.62, 0.82, gpNoise(p * 9.0 + 11.7));
  // Micro-scratches: fine streaks, faded where they'd alias.
  float sc = 0.0;
  {
    vec3 sp = p * vec3(90.0, 4.0, 90.0);
    float sv = dot(sp, vec3(0.8, 0.0, -0.6)) + gpNoise(p * 3.0) * 4.0;
    float fw = fwidth(sv);
    sc = smoothstep(0.75, 0.95, gpNoise(vec3(sv, sp.y, dot(sp, vec3(0.6, 0.0, 0.8)) * 0.05))) * (1.0 - smoothstep(0.3, 0.9, fw));
  }
  vec3 tarCol = mix(vec3(1.0), vec3(0.74, 0.62, 0.44), tar * ${f(tarnish / 0.14)});
  vec3 grCol = mix(vec3(1.0), vec3(0.42, 0.33, 0.22), gr * ${f(grime / 0.4)});
  diffuseColor.rgb *= clamp(tarCol * grCol * (1.0 - ${f(smudge)} * sm), 0.0, 1.0);
  roughnessFactor = clamp(roughnessFactor + tar * ${f(tarnishRough)} + gr * ${f(rough)} + sm * 0.25 + sc * ${f(scratches)}, 0.04, 1.0);
  metalnessFactor = max(metalnessFactor - gr * 0.08, min(metalnessFactor, 0.75));
}`,
      );
  };
  const key = Object.prototype.hasOwnProperty.call(mat, 'customProgramCacheKey') ? mat.customProgramCacheKey() : '';
  mat.customProgramCacheKey = () => `${key}|patina-${scale}-${tarnish}-${grime}-${grimeHeight}-${smudge}-${smudgeBand}-${scratches}-${rough}-${tarnishRough}`;
  mat.needsUpdate = true;
  return mat;
}
