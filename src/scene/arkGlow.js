// ============================================================================
// arkGlow.js — the glow over the ark (port of the reference project's
// arkGlow.js, adapted to this project).
// ----------------------------------------------------------------------------
// WHAT IT IS (honesty): a warm, UNSEEN light hanging under the ceiling of the
// Most Holy Place above the mercy seat, falling in slow, wavering caustic
// bands, like sunlight through water. This is a SCENE EFFECT — no light
// inside the Most Holy Place is stated in the text (the God-given glory,
// Ex 40:34–35, is not depicted as a lamp; cf. the reference project's note).
// Labeled: scene engineering / inferred — see the builder metadata.
// ----------------------------------------------------------------------------
// Not a THREE light (the light budget stays and no shader recompiles happen
// per frame):
// - Surfaces: patchArkGlowSurface() adds the glow's light per fragment through
//   the material's own RE_Direct (so the gold gets real highlights), patched
//   into the ark's three material clones only. The reference gated this with
//   interiorLight.js's west-of-the-veil mask; this project has no interior
//   light module, and the ark stands entirely west of the veil, so the mask
//   is unnecessary — the patch is on the ark's materials alone.
// - Air: one raymarched draw over the room's box (createArkGlow), whose
//   density is the same light, so the bands on the floor and the ark continue
//   up as shafts converging on the source. The shafts stop at the ark's
//   chest (the box is cut analytically against the ark's volume).
// The pattern is a function of the direction from the source only, so the
// same caustic is projected on every surface and streaks the air along the
// rays.
// ============================================================================

import * as THREE from 'three';
import { ARK, TENT, TENT_ANCHORS } from '../config/layout.js';

const f = (v) => v.toFixed(4);
const ARK_X = ARK.center.x;
const ARK_Z = ARK.center.z;
// The hidden source: ~0.8 m under the 4.572 m ceiling (10 cubits, 26:16).
// Height and position are NOT in the text (scene choice).
const SOURCE_Y = 3.75;

/** Shared uniforms (createArkGlow's update drives time, colour and drift). */
export const ARK_GLOW = {
  uAgOn: { value: 1 },
  uAgPos: { value: new THREE.Vector3(ARK_X, SOURCE_Y, ARK_Z) },
  uAgCol: { value: new THREE.Color() }, // colour × intensity, breathing (set each frame)
  uAgTime: { value: 0 },
  uAgCell: { value: 4.5 }, // caustic tiles per unit of tan(angle from straight down)
  uAgCone: {
    value: new THREE.Vector2(
      Math.cos(THREE.MathUtils.degToRad(40)),
      Math.cos(THREE.MathUtils.degToRad(14)),
    ),
  },
  uAgSpill: { value: 0.04 }, // light outside the cone on surfaces (the room's glow)
  uAgCaustic: { value: 5.0 }, // caustic band contrast over the base light
};
const BASE_COLOR = new THREE.Color().setRGB(1.0, 0.46, 0.14); // linear: firelight
const BASE_INTENSITY = 7.0;

// Caustic: an iterated, time-warped sine field (the well-known tileable water
// caustic, here untiled), bright thin veins on a dark ground, about 0..1.
// `t` is in slow seconds.
export const AG_GLSL = /* glsl */ `
uniform float uAgOn;
uniform vec3 uAgPos;
uniform vec3 uAgCol;
uniform float uAgTime;
uniform float uAgCell;
uniform vec2 uAgCone;
uniform float uAgSpill;
uniform float uAgCaustic;
float agCaustic(vec2 uv, float t) {
  vec2 p = uv * 6.2831853 - 250.0;
  vec2 i = p;
  float c = 1.0;
  for (int n = 0; n < 4; n++) {
    float tt = t * (1.0 - 3.5 / float(n + 1));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    vec2 q = vec2(p.x / max(abs(sin(i.x + tt)), 1e-3), p.y / max(abs(cos(i.y + tt)), 1e-3)) * 0.005;
    c += 1.0 / max(length(q), 1e-3);
  }
  c = min(c / 4.0, 1.6);
  c = 1.17 - pow(c, 1.4);
  return min(pow(abs(c), 8.0), 2.0);
}
// The glow's light at world point p: returns the intensity factor (times
// uAgCol), L the unit direction from p to the source. soft (m²) softens the
// inverse square near the source; base is the light between the bands, sharp
// (>= 1) thins the bands and cell scales them (the air uses broader, thinner
// ones: separate soft shafts rather than an even haze, and no aliasing
// between its march steps).
float agLight(vec3 p, out vec3 L, float spill, float soft, float base, float sharp, float cell) {
  vec3 d = p - uAgPos;
  float r2 = dot(d, d);
  vec3 dir = d * inversesqrt(r2 + 1e-6);
  L = -dir;
  float cone = mix(spill, 1.0, smoothstep(uAgCone.x, uAgCone.y, -dir.y));
  vec2 uv = dir.xz / (abs(dir.y) + 0.35) * (uAgCell * cell);
  float t = uAgTime * 0.32;
  // Two layers drifting apart: the bands cross, merge and part as the
  // "surface" moves.
  float c = agCaustic(uv, t) * 0.65 + agCaustic(uv * 0.63 + vec2(0.37, 0.71), t * 0.8 + 11.0) * 0.5;
  return cone * (base + uAgCaustic * pow(c, sharp)) / (r2 + soft);
}
`;

// Lighting a lit material's fragment, after lights_fragment_maps. Uses
// vAgWorld (the fragment's world position, added by the patch below). The
// reference version multiplied by interiorLight.js's west-of-the-veil weight;
// this project patches only the ark's materials (all west of the veil), so
// the spatial weight is 1 and uAgOn remains the toggle.
export const AG_SURFACE_GLSL = /* glsl */ `
#ifdef RE_Direct
{
  vec3 agL;
  float agI = agLight(vAgWorld, agL, uAgSpill, 0.3, 0.12, 1.0, 1.0);
  IncidentLight agD;
  agD.direction = normalize((viewMatrix * vec4(agL, 0.0)).xyz);
  agD.color = uAgCol * (agI * uAgOn);
  agD.visible = true;
  RE_Direct(agD, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
}
#endif
`;

/**
 * Patch a lit material (MeshStandardMaterial/MeshPhysicalMaterial) with the
 * glow's surface term. Chains with any existing onBeforeCompile (e.g. the
 * mercy-seat blood stain) and shares the shaft's uniform objects. Call AFTER
 * any other onBeforeCompile patch on the same material.
 */
export function patchArkGlow(mat) {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    if (prev) prev(shader, renderer);
    Object.assign(shader.uniforms, ARK_GLOW);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vAgWorld;',
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvAgWorld = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;',
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec3 vAgWorld;\n${AG_GLSL}`,
      )
      // After the standard lights are accumulated (lights_fragment_maps),
      // before fog/output: the glow is an extra direct light.
      .replace(
        '#include <lights_fragment_maps>',
        `#include <lights_fragment_maps>\n${AG_SURFACE_GLSL}`,
      );
  };
  const key = Object.prototype.hasOwnProperty.call(mat, 'customProgramCacheKey')
    ? mat.customProgramCacheKey()
    : '';
  mat.customProgramCacheKey = () => `${key}|ark-glow`;
  mat.needsUpdate = true;
}

// The room's air box (a little inside the walls, ceiling and the veil's
// pillars) and the ark's chest, where the shafts stop.
const ROOM = {
  min: [TENT_ANCHORS.innerWestX + 0.05, 0.02, TENT_ANCHORS.innerNorthZ + 0.05],
  max: [
    TENT_ANCHORS.veilX - 0.35,
    TENT.wallHeightM - 0.05,
    TENT_ANCHORS.innerSouthZ - 0.05,
  ],
};
// The ark's chest box (the shafts stop there). The long axis runs N–S
// (T21): widthM spans X, lengthM spans Z.
const ARK_BOX = {
  min: [
    ARK_X - ARK.widthM / 2 - ARK.detail.crownWidthM,
    0,
    ARK_Z - ARK.lengthM / 2 - ARK.detail.crownWidthM,
  ],
  max: [
    ARK_X + ARK.widthM / 2 + ARK.detail.crownWidthM,
    ARK.heightM + ARK.mercySeat.thicknessM + ARK.detail.crownLipM,
    ARK_Z + ARK.lengthM / 2 + ARK.detail.crownWidthM,
  ],
};
const v3 = (a) => `vec3(${a.map(f).join(', ')})`;

const VERT = /* glsl */ `
varying vec3 vWorld;
#include <fog_pars_vertex>
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`;

// Fog for the additive shaft: fade toward black (adding the fog colour would
// brighten it). This project's fog is linear THREE.Fog; the exp2 branch is
// kept so the module keeps working if the fog model changes.
const FOG_ADDITIVE_GLSL = /* glsl */ `
#include <fog_pars_fragment>
float fogAmount() {
#if defined(USE_FOG)
  #ifdef FOG_EXP2
  return 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
  #else
  return smoothstep(fogNear, fogFar, vFogDepth);
  #endif
#else
  return 0.0;
#endif
}
`;

const FRAG = /* glsl */ `
#define STEPS 20
${AG_GLSL}
uniform float uCamIn;
uniform float uDensity;
uniform float uPhaseG;
uniform vec4 uAir; // the air's band base, sharpness, frequency and softening (m²)
uniform vec2 uHide; // m: the air fades in from the source over this range
varying vec3 vWorld;
${FOG_ADDITIVE_GLSL}
// The shafts' pattern over the directions from the source: three sets of
// soft, wavering bands crossing. Smooth (unlike agCaustic's fine veins, which
// a march through the air turns to grain).
float agAir(vec2 uv, float t) {
  uv *= uAir.z;
  vec2 q = uv + 0.45 * vec2(sin(uv.y * 0.9 + t * 1.1), sin(uv.x * 0.8 - t * 0.9));
  float a = 0.5 + 0.5 * sin(q.x + t * 0.7);
  float b = 0.5 + 0.5 * sin(q.y * 0.87 - t * 0.6 + 1.7);
  float c = 0.5 + 0.5 * sin((q.x - q.y) * 0.71 + t * 0.5 + 0.6);
  return pow((a * b + b * c + c * a) / 3.0, uAir.y);
}
vec2 agBox(vec3 ro, vec3 inv, vec3 bmin, vec3 bmax) {
  vec3 a = (bmin - ro) * inv, b = (bmax - ro) * inv;
  vec3 lo = min(a, b), hi = max(a, b);
  return vec2(max(max(lo.x, lo.y), lo.z), min(min(hi.x, hi.y), hi.z));
}
void main() {
  // Front faces from outside the box, back faces from inside it (the
  // onBeforeRender hook turns the depth test off inside: nothing stands
  // between but the ark, which is cut analytically).
  if ((uCamIn > 0.5) == gl_FrontFacing) discard;
  vec3 ro = cameraPosition;
  vec3 rd = normalize(vWorld - ro);
  vec3 inv = 1.0 / (rd + vec3(1e-6));
  vec2 tr = agBox(ro, inv, ${v3(ROOM.min)}, ${v3(ROOM.max)});
  float a = max(tr.x, 0.0), b = tr.y;
  vec2 ta = agBox(ro, inv, ${v3(ARK_BOX.min)}, ${v3(ARK_BOX.max)});
  if (ta.x < ta.y && ta.y > 0.0) b = min(b, max(ta.x, 0.0));
  if (b <= a) discard;
  float dt = (b - a) / float(STEPS);
  float j = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  float acc = 0.0;
  for (int i = 0; i < STEPS; i++) {
    vec3 p = ro + rd * (a + (float(i) + j) * dt);
    vec3 d = p - uAgPos;
    float r2 = dot(d, d);
    vec3 L = -d * inversesqrt(r2 + 1e-6);
    float cone = smoothstep(uAgCone.x, uAgCone.y, L.y);
    if (cone <= 0.0) continue; // outside the cone: dark air, skip the pattern
    vec2 uv = -L.xz / (abs(L.y) + 0.35);
    float I = cone * (uAir.x + agAir(uv, uAgTime * 0.32)) / (r2 + uAir.w);
    // Henyey-Greenstein: brighter looking up into the light.
    float mu = dot(L, rd);
    float g = uPhaseG;
    float ph = (1.0 - g * g) / pow(max(1.0 + g * g - 2.0 * g * mu, 1e-3), 1.5);
    // Faded right under the source, so it reads as a glow in the air, not
    // a bulb.
    float hide = smoothstep(uHide.x, uHide.y, distance(p, uAgPos));
    acc += I * ph * hide;
  }
  vec3 col = uAgCol * (acc * dt * uDensity * uAgOn);
  gl_FragColor = vec4(col * (1.0 - fogAmount()), 1.0);
}
`;

/**
 * The ark's glow: the air box with its shafts, and the uniforms' per-frame
 * drive. Add to the scene; drive userData.update(time) each frame (the
 * SceneManager's animation loop, like updateAltarFire).
 * @returns {THREE.Group} with userData.update(time), userData.shaft,
 *   userData.uniforms, userData.intensity and dispose.
 */
export function createArkGlow() {
  const group = new THREE.Group();
  group.name = 'ark-glow';
  const size = ROOM.max.map((v, i) => v - ROOM.min[i]);
  const geo = new THREE.BoxGeometry(...size);
  geo.translate(...ROOM.min.map((v, i) => v + size[i] / 2));
  const uniforms = {
    ...ARK_GLOW,
    uCamIn: { value: 0 },
    uDensity: { value: 0.75 },
    uPhaseG: { value: 0.35 },
    uAir: { value: new THREE.Vector4(0.01, 2.6, 30.0, 1.5) },
    uHide: { value: new THREE.Vector2(0.3, 1.4) },
    ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
  };
  const mat = new THREE.ShaderMaterial({
    name: 'ark-glow-air',
    uniforms,
    vertexShader: VERT,
    fragmentShader: FRAG,
    fog: true,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const shaft = new THREE.Mesh(geo, mat);
  shaft.name = 'ark-glow-air';
  shaft.renderOrder = 4;
  shaft.onBeforeRender = (renderer, scene, camera) => {
    const p = camera.position;
    const e = 0.12; // a margin past the near plane
    const inside =
      p.x > ROOM.min[0] - e && p.x < ROOM.max[0] + e &&
      p.y > ROOM.min[1] - e && p.y < ROOM.max[1] + e &&
      p.z > ROOM.min[2] - e && p.z < ROOM.max[2] + e;
    uniforms.uCamIn.value = inside ? 1 : 0;
    mat.depthTest = !inside;
  };
  group.add(shaft);

  group.userData.shaft = shaft;
  group.userData.uniforms = uniforms;
  group.userData.intensity = BASE_INTENSITY;
  group.userData.update = (time) => {
    const t = time % 3600;
    ARK_GLOW.uAgTime.value = t;
    // Breathing slowly, never flickering like the fires.
    const k = 1 + 0.1 * Math.sin(t * 0.55) + 0.05 * Math.sin(t * 1.37 + 1.3);
    ARK_GLOW.uAgCol.value
      .copy(BASE_COLOR)
      .multiplyScalar(group.userData.intensity * k);
    // The source drifts a little, so the whole pattern sways.
    ARK_GLOW.uAgPos.value.set(
      ARK_X + 0.07 * Math.sin(t * 0.21),
      SOURCE_Y + 0.05 * Math.sin(t * 0.17 + 2),
      ARK_Z + 0.07 * Math.cos(t * 0.19),
    );
  };
  group.userData.dispose = () => {
    geo.dispose();
    mat.dispose();
  };
  return group;
}
