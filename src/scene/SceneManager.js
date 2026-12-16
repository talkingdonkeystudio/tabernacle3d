// SceneManager — renderer, camera, lights, scene assembly.
//
// Current state (see docs/task-tracker.md): T03 court structures, T04 tent
// frame, T05 coverings, T06 court furnishings (altar + laver), T07 Holy Place
// furnishings (showbread table + lampstand + altar of incense), T08 Most
// Holy Place furnishings (ark + mercy seat + cherubim + poles; contents
// overlay hidden by default), the ark's glow over the mercy seat (scene
// effect, src/scene/arkGlow.js), T09 veil + tent-door screen + cutaway mode,
// T10 first-person navigation (walk the court and tent; orbit ↔ FP toggle),
// and T15 tribal camps (Num 2 arrangement — sides/order/censuses explicit,
// layout inferred) are built by src/structures/court.js, tent.js,
// coverings.js, courtFurnishings.js, holyPlaceFurnishings.js,
// mostHolyPlace.js, veilAndScreen.js, and camps.js, with navigation in
// src/scene/firstPerson.js + src/scene/collision.js. T20 adds the desert
// floor: terrain relief (src/scene/terrain.js) + ground scatter (rocks/
// pebbles/grass/scrub, src/scene/groundScatter.js) — scene engineering
// (U-25), no colliders, walk route unchanged.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { COURT, ALTAR, LAVER, TENT, TENT_ANCHORS } from '../config/layout.js';
import { createMaterials } from '../materials/materials.js';
import { buildCourt } from '../structures/court.js';
import { buildTent } from '../structures/tent.js';
import { buildCoverings } from '../structures/coverings.js';
import { buildCourtFurnishings } from '../structures/courtFurnishings.js';
import { buildHolyPlaceFurnishings } from '../structures/holyPlaceFurnishings.js';
import { buildMostHolyPlace } from '../structures/mostHolyPlace.js';
import { createArkGlow } from './arkGlow.js';
import { buildVeilAndScreen } from '../structures/veilAndScreen.js';
import { buildCamps } from '../structures/camps.js';
import { makeGroundGeometry } from './terrain.js';
import { createGroundScatter } from './groundScatter.js';
import { FirstPersonController } from './firstPerson.js';

export class SceneManager {
  constructor(container) {
    this.container = container;

    // Renderer -------------------------------------------------------------
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    // Scene & atmosphere ---------------------------------------------------
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x9db4d0); // desert daylight sky
    this.scene.fog = new THREE.Fog(0x9db4d0, 120, 320);

    // Camera: overview from the southeast (gate side), looking WNW --------
    this.camera = new THREE.PerspectiveCamera(
      55,
      container.clientWidth / container.clientHeight,
      0.1,
      600
    );
    this.camera.position.set(30, 17, 26);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(-8, 1.2, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 1.5;
    this.controls.maxDistance = 200;
    this.controls.maxPolarAngle = Math.PI * 0.495; // keep camera above ground
    this.controls.update();

    // First-person navigation (T10): walk the court and tent on foot. The
    // controller shares this camera; entering FP mode disables the orbit
    // controls (no controller fights the other) and saves/restores the
    // exact orbit camera state around each session. Movement is resolved
    // against layout.js COLLIDERS by src/scene/collision.js; the camera is
    // the only object moved. onExit re-enables orbit after FP disable().
    this.firstPerson = new FirstPersonController(
      this.camera,
      this.renderer.domElement,
      {
        onLockLost: () => this.exitFirstPerson(), // Esc releases the lock
        onExit: () => {
          this.controls.enabled = true;
          this.controls.update();
        },
      }
    );
    this.firstPersonEnabled = false;
    // T12: optional per-frame hook (guided-tour camera transitions). The
    // render loop calls it AFTER controls.update() so tour-written camera
    // state wins the frame; null until src/ui/tour.js is wired in main.js.
    this.onFrame = null;
    // T14: optional render override (VR Cardboard-style side-by-side mode).
    // When set, the loop calls it INSTEAD of the default single-camera
    // render; null = normal rendering. Set/cleared only by src/vr/vrMode.js
    // during a fallback VR session — the engine itself is NOT replaced.
    this.renderOverride = null;

    // Material library (T02) — shared by placeholders and real builders.
    this.materials = createMaterials();

    this._addLights();
    this._addGround();
    this._addCourt();
    this._addTent();
    this._addCoverings();
    this._addCourtFurnishings();
    this._addHolyPlaceFurnishings();
    this._addMostHolyPlace();
    this._addArkGlow();
    this._addVeilAndScreen();
    this._addCamps();
    this._addGroundScatter();
  }

  // ------------------------------------------------------------------------
  // Lights
  // ------------------------------------------------------------------------
  _addLights() {
    const hemi = new THREE.HemisphereLight(0xcfe0f5, 0x8a7a5c, 0.85);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff1d6, 2.0);
    sun.position.set(60, 80, 35); // high SE sun
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const s = 40; // shadow frustum covers court + tent
    sun.shadow.camera.left = -s;
    sun.shadow.camera.right = s;
    sun.shadow.camera.top = s;
    sun.shadow.camera.bottom = -s;
    sun.shadow.camera.near = 20;
    sun.shadow.camera.far = 220;
    sun.shadow.bias = -0.0005;
    this.scene.add(sun);
    this.scene.add(sun.target);
    sun.target.position.set(-8, 0, 0);
  }

  // ------------------------------------------------------------------------
  // Ground & court floor
  // ------------------------------------------------------------------------
  // T20: the sand is the terrain relief mesh (src/scene/terrain.js — gentle
  // dunes away from the court, flat in/around it; the reference's ground
  // relief, adapted, U-25). Heights are baked into the geometry (the mesh
  // sits at y = 0; the SAND_BASE offset is in the field), so groundHeight()
  // meets the rendered surface exactly. The court floor stays the flat
  // packed-earth plane at y = 0 (material inferred — see materials.js).
  _addGround() {
    const ground = new THREE.Mesh(
      makeGroundGeometry(),
      this.materials.groundSand
    );
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Packed-earth court floor (material inferred — the text never states a
    // floor material; see materials.js courtEarth note).
    const courtFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(COURT.lengthM, COURT.widthM),
      this.materials.courtEarth
    );
    courtFloor.rotation.x = -Math.PI / 2;
    courtFloor.position.y = 0;
    courtFloor.receiveShadow = true;
    this.scene.add(courtFloor);
  }

  // ------------------------------------------------------------------------
  // Court structures (T03) — 60 posts (56 hanging + 4 gate; derived total)
  // with bronze bases, silver capitals/hooks/fillets, and inferred bronze
  // pegs (U-15), fine twined linen hangings, and the needlework gate
  // screen (Ex 27:9–19; 38:9–20). Built by src/structures/court.js;
  // diagnostics feed the ?selfcheck=1 report.
  // ------------------------------------------------------------------------
  _addCourt() {
    const { group, diagnostics } = buildCourt(this.materials);
    this.scene.add(group);
    this.courtDiagnostics = diagnostics;
  }

  // ------------------------------------------------------------------------
  // Tent frame (T04) — 48 gold-overlaid acacia boards (20 south + 20 north
  // + 6 west + 2 corner, Ex 26:15–30; 36:20–33) on 96 silver sockets, with
  // 5 + 5 + 5 gold bars and the end-to-end middle bar at half height.
  // Built by src/structures/tent.js; the coverings (T05) wrap this frame.
  // (The T04 placeholder volume box and veil-plane marker were removed in
  // T05/T09 respectively.)
  // ------------------------------------------------------------------------
  _addTent() {
    const { group, diagnostics } = buildTent(this.materials);
    this.scene.add(group);
    this.tentDiagnostics = diagnostics;
  }

  // ------------------------------------------------------------------------
  // Coverings (T05) — the five-layer stack over the T04 frame: linen
  // cherubim tabernacle (Ex 26:1–6), goat-hair tent (26:7–11), then rams'
  // skins dyed red, tachash, and goatskins (26:14; 36:19 — ORDER DISPUTED,
  // U-1). Each layer is a named subgroup; setCoveringLayerVisible() is the
  // peel/reveal hook (full UI arrives with T11/T12). Built by
  // src/structures/coverings.js; diagnostics feed ?selfcheck=1.
  // ------------------------------------------------------------------------
  _addCoverings() {
    const { group, diagnostics } = buildCoverings(this.materials);
    this.scene.add(group);
    this.coveringsGroup = group;
    this.coveringsDiagnostics = diagnostics;
  }

  // Peel/reveal hook: toggle one named covering layer ('linenTabernacle',
  // 'goatsHairTent', 'ramsSkins', 'tachash', 'goatskins'). Returns true
  // when a layer matched — the headless self-check exercises this.
  setCoveringLayerVisible(layerKey, visible) {
    if (!this.coveringsGroup) return false;
    const target = this.coveringsGroup.getObjectByName(
      `coverings.${layerKey}`
    );
    if (!target) return false;
    target.visible = visible;
    return true;
  }

  // ------------------------------------------------------------------------
  // Court furnishings (T06): bronze altar + horns + grating + poles +
  // utensils + perpetual fire, and the one bronze laver (Ex 27:1–8;
  // 30:17–21; 38:1–8; 40:6, 30; Lev 6:12–13).
  // ------------------------------------------------------------------------
  _addCourtFurnishings() {
    const { group, diagnostics, updateFire } = buildCourtFurnishings(
      this.materials
    );
    this.furnishingsGroup = group;
    this.furnishingsDiagnostics = diagnostics;
    // Per-frame altar-fire animation driver (shader time uniform, light
    // flicker, coal glow). Driven from start()'s loop; the builder skips
    // it while the fire is toggled off.
    this.updateAltarFire = updateFire;
    this.scene.add(group);
  }

  // Toggle hook for the altar fire (default ON — Lev 6:12–13: fire kept
  // burning). UI wiring deferred to T11/T12; the headless self-check
  // exercises the hook. Returns true when the fire group matched.
  setAltarFireVisible(visible) {
    if (!this.furnishingsGroup) return false;
    const fire = this.furnishingsGroup.getObjectByName('furnishings.altarFire');
    if (!fire) return false;
    fire.visible = visible;
    this.furnishingsDiagnostics.fireVisible = visible;
    return true;
  }

  // ------------------------------------------------------------------------
  // Holy Place furnishings (T07): table of showbread, the seven-lamp
  // lampstand, and the altar of incense with its toggleable smoke column
  // (Ex 25:23–40; 30:1–10; 37:10–28; 40:22–27; Lev 24:5–9). Built by
  // src/structures/holyPlaceFurnishings.js; diagnostics feed ?selfcheck=1.
  // ------------------------------------------------------------------------
  _addHolyPlaceFurnishings() {
    const { group, diagnostics, updateFx } = buildHolyPlaceFurnishings(this.materials);
    this.holyPlaceGroup = group;
    this.holyPlaceDiagnostics = diagnostics;
    // T19: per-frame incense-altar fx (smoke ribbon time uniform + coal
    // glow pulse). Driven from start()'s loop like the altar fire; the
    // builder skips the smoke while it is toggled off.
    this.updateHolyPlaceFx = updateFx;
    this.scene.add(group);
  }

  // Toggle hooks for the lampstand flames (default ON — 25:37: the lamps
  // are kept burning) and the incense smoke (scene representation, inferred).
  // UI wiring deferred to T11/T12; the headless self-check exercises the
  // hooks. Each returns true when the target group matched.
  setLampstandFlamesVisible(visible) {
    if (!this.holyPlaceGroup) return false;
    const flames = this.holyPlaceGroup.getObjectByName('holyPlace.lampstandFlames');
    if (!flames) return false;
    flames.visible = visible;
    this.holyPlaceDiagnostics.lightsVisible = visible;
    return true;
  }

  setIncenseSmokeVisible(visible) {
    if (!this.holyPlaceGroup) return false;
    const smoke = this.holyPlaceGroup.getObjectByName('holyPlace.incenseSmoke');
    if (!smoke) return false;
    smoke.visible = visible;
    this.holyPlaceDiagnostics.incenseAltar.smokeVisible = visible;
    return true;
  }

  // ------------------------------------------------------------------------
  // Most Holy Place furnishings (T08): ark of the testimony + gold molding,
  // 4 rings + 2 poles, pure-gold mercy seat, two facing cherubim, and the
  // ark's contents — tablets by default, manna urn + Aaron's rod only as a
  // Hebrews 9:4 overlay (hidden by default, D-6). Ex 25:10–22; 37:1–9;
  // 1 Kgs 8:6–9; Heb 9:3–5. Built by src/structures/mostHolyPlace.js;
  // diagnostics feed ?selfcheck=1.
  // ------------------------------------------------------------------------
  _addMostHolyPlace() {
    const { group, diagnostics, setContentsSeeThrough } =
      buildMostHolyPlace(this.materials);
    this.mostHolyGroup = group;
    this.mostHolyDiagnostics = diagnostics;
    this.mostHolySetContentsSeeThrough = setContentsSeeThrough;
    this.scene.add(group);
  }

  // Toggle hook for the ark contents overlay (manna urn + Aaron's rod per
  // Heb 9:4; HIDDEN by default — D-6 presents the 1 Kgs 8:9 vs Heb 9:4
  // tension honestly). Tablets are always present. Enabling the overlay
  // ALSO turns the ark body + mercy seat semi-transparent (the D-6
  // see-through view — a visualization aid) so the contents inside are
  // actually visible. The headless self-check exercises the hook. Returns
  // true when the overlay group matched.
  setArkContentsOverlayVisible(visible) {
    if (!this.mostHolyGroup) return false;
    const overlay = this.mostHolyGroup.getObjectByName('mostHolyPlace.contentsOverlay');
    if (!overlay) return false;
    overlay.visible = visible;
    this.mostHolyDiagnostics.contents.overlayVisible = visible;
    if (this.mostHolySetContentsSeeThrough) {
      this.mostHolySetContentsSeeThrough(visible);
    }
    return true;
  }

  // ------------------------------------------------------------------------
  // The glow over the ark: a warm, UNSEEN light above the mercy seat —
  // caustic bands on the gold (patched into the ark's material clones by
  // mostHolyPlace.js) + raymarched air shafts in the room (this additive
  // box). SCENE EFFECT — not in the text (src/scene/arkGlow.js header).
  // Not a THREE light: the light budget is unchanged and no shader
  // recompiles happen per frame (only uniform updates).
  // ------------------------------------------------------------------------
  _addArkGlow() {
    const glow = createArkGlow();
    this.arkGlow = glow;
    this.scene.add(glow);
  }

  // ------------------------------------------------------------------------
  // Veil + tent-door screen (T09): the veil of blue/purple/scarlet yarns
  // and fine twined linen with Cherubim worked into it, on 4 gold-overlaid
  // pillars with gold hooks and 4 SILVER bases (Ex 26:31–33; 36:35–36;
  // 38:27 — the bases are the 4 veil sockets, D-2/U-8), and the separate
  // screen for the tent entrance with 5 pillars on 5 BRONZE bases, gold
  // hooks, overlaid capitals and fillets (26:36–37; 36:37–38). Two
  // distinct objects — never merged (D-1). Built by
  // src/structures/veilAndScreen.js; diagnostics feed ?selfcheck=1.
  // ------------------------------------------------------------------------
  _addVeilAndScreen() {
    const { group, diagnostics } = buildVeilAndScreen(this.materials);
    this.veilScreenGroup = group;
    this.veilScreenDiagnostics = diagnostics;
    this.scene.add(group);
  }

  // ------------------------------------------------------------------------
  // Tribal camps (T15): the camp arrangement around the court per Numbers 2
  // (ESV) — four divisions on their explicit sides (Judah/Issachar/Zebulun
  // east, Reuben/Simeon/Gad south, Ephraim/Manasseh/Benjamin west,
  // Dan/Asher/Naphtali north), the Levite ring "in the midst of the camps"
  // (2:17; directions Num 3:23/29/35/38), and one division standard per
  // side. EVERYTHING SPATIAL IS INFERRED (compressed scale, tent shapes,
  // counts, banner colors — U-20/D-17); sides, tribal order, and censuses
  // are explicit. Built by src/structures/camps.js; diagnostics feed
  // ?selfcheck=1. This is the 14th direct scene child (the camp ring was the
  // last child added at T15; T20's ground scatter is the 15th).
  // ------------------------------------------------------------------------
  _addCamps() {
    const { group, diagnostics } = buildCamps(this.materials);
    this.campsGroup = group;
    this.campsDiagnostics = diagnostics;
    this.scene.add(group);
  }

  // ------------------------------------------------------------------------
  // Ground scatter (T20): rocks, pebbles, dry-grass tufts, and low scrub on
  // the desert floor (reference: Fours/tabernacle groundScatter.js, adapted —
  // U-25; ALL scene engineering, no biblical data). Seeded + deterministic;
  // no colliders (the walk route is unchanged). Extra keep-outs beyond the
  // fence band: the camp tents (from the camp diagnostics), the tabernacle
  // footprint, the altar + its utensils, and the laver. The 15th direct
  // scene child. Diagnostics feed ?selfcheck=1.
  // ------------------------------------------------------------------------
  _addGroundScatter() {
    const tents = this.campsDiagnostics?.tentPositions ?? [];
    const exclude = (x, z, r) => {
      // Camp tents (cloth + a margin so no stone pokes through a tent wall).
      for (const [tx, tz] of tents) {
        if (Math.hypot(x - tx, z - tz) < 2.4 + r) return true;
      }
      // Tabernacle footprint + coverings margin.
      if (
        x > TENT_ANCHORS.westFaceX - 0.7 && x < TENT_ANCHORS.eastFaceX + 0.7 &&
        Math.abs(z) < TENT.widthM / 2 + 0.7
      ) return true;
      // Bronze altar + its ledge, and the utensils on its east side.
      if (
        x > ALTAR.center.x - ALTAR.lengthM / 2 - 0.6 - r &&
        x < ALTAR.center.x + ALTAR.lengthM / 2 + 3.6 + r &&
        Math.abs(z - ALTAR.center.z) < ALTAR.widthM / 2 + 0.6 + r
      ) return true;
      // The laver + a margin.
      if (Math.hypot(x - LAVER.center.x, z - LAVER.center.z) < LAVER.radiusM + 0.6 + r) return true;
      return false;
    };
    const group = createGroundScatter({ exclude, camera: this.camera });
    this.groundScatter = group;
    this.groundScatterDiagnostics = {
      ...group.userData.diagnostics,
      stats: group.userData.stats,
    };
    this.scene.add(group);
  }

  // Toggle hook for the camp ring (default ON). Returns true when the group
  // matched. The headless self-check exercises the hook.
  setCampsVisible(visible) {
    if (!this.campsGroup) return false;
    this.campsGroup.visible = visible;
    return true;
  }

  // Cutaway mode (T09): hide ONLY the five covering layers so the frame,
  // furnishings, veil, and screen stay visible and the interior is exposed.
  // The covering subgroups are the named children of coveringsGroup
  // (see setCoveringLayerVisible). Returns true when all five matched.
  // Full UI wiring arrives with T11/T12; the headless self-check exercises
  // the hook.
  setCutawayMode(enabled) {
    if (!this.coveringsGroup) return false;
    const layers = [
      'linenTabernacle',
      'goatsHairTent',
      'ramsSkins',
      'tachash',
      'goatskins',
    ];
    let matched = 0;
    for (const key of layers) {
      const target = this.coveringsGroup.getObjectByName(`coverings.${key}`);
      if (target) {
        target.visible = !enabled;
        matched++;
      }
    }
    this.cutawayEnabled = enabled;
    return matched === layers.length;
  }

  // ------------------------------------------------------------------------
  // First-person navigation (T10)
  // ------------------------------------------------------------------------
  // enterFirstPerson(): disables orbit controls, saves the exact orbit
  // camera state, and places the camera at the spawn point outside the
  // east gate facing west. exitFirstPerson(): releases pointer lock,
  // restores the saved orbit camera state, and re-enables orbit controls
  // (via the controller's onExit hook). Both are idempotent. The scripted
  // self-check drives these plus firstPerson.step(dt) directly.
  // ------------------------------------------------------------------------

  enterFirstPerson() {
    if (this.firstPersonEnabled) return false;
    this.firstPersonEnabled = true;
    this.controls.enabled = false; // orbit yields the camera entirely
    this.firstPerson.enable();
    return true;
  }

  exitFirstPerson() {
    if (!this.firstPersonEnabled) return false;
    this.firstPersonEnabled = false;
    // disable() releases the lock, restores the camera, and fires onExit
    // (which re-enables orbit controls):
    this.firstPerson.disable();
    return true;
  }

  toggleFirstPerson() {
    return this.firstPersonEnabled
      ? this.exitFirstPerson()
      : this.enterFirstPerson();
  }

  isFirstPerson() {
    return this.firstPersonEnabled;
  }

  // ------------------------------------------------------------------------
  // Lifecycle
  // ------------------------------------------------------------------------
  start(onFirstFrame) {
    let first = true;
    const clock = new THREE.Clock();
    this.renderer.setAnimationLoop(() => {
      const dt = Math.min(clock.getDelta(), 0.1);
      if (this.firstPersonEnabled) {
        // Interactive walking. dt is clamped so a stalled tab cannot
        // teleport the player through a collider; the deterministic
        // self-check bypasses this loop and calls step(dt) directly with
        // a fixed dt.
        this.firstPerson.step(dt);
      } else {
        this.controls.update();
      }
      // T12: per-frame hook AFTER controls.update() (see constructor). The
      // deterministic self-check bypasses this loop and calls the hook's
      // consumer (tour.update) directly with a fixed dt.
      if (this.onFrame) this.onFrame(dt);
      // T06: altar-fire animation (shader time + flicker + coal glow),
      // driven by elapsed seconds so it stays smooth under frame hitches.
      if (this.updateAltarFire) this.updateAltarFire(clock.elapsedTime);
      // T19: incense-altar fx (smoke ribbon + coal glow), same driver.
      if (this.updateHolyPlaceFx) this.updateHolyPlaceFx(clock.elapsedTime);
      // The ark's glow: caustic time + breathing colour + source drift
      // (uniforms only — no shader recompiles; see src/scene/arkGlow.js).
      if (this.arkGlow) this.arkGlow.userData.update(clock.elapsedTime);
      // T20: ground scatter — wind-sway time + per-tile frustum culling
      // (same driver pattern; see src/scene/groundScatter.js).
      if (this.groundScatter) this.groundScatter.userData.update(dt, clock.elapsedTime);
      // T14: the VR fallback installs a side-by-side render override; the
      // WebXR path renders through three's xr manager inside this same
      // renderer.render() call (xr.isPresenting) — no loop change needed.
      if (this.renderOverride) this.renderOverride();
      else this.renderer.render(this.scene, this.camera);
      if (first) {
        first = false;
        if (onFirstFrame) onFirstFrame();
      }
    });
  }

  onResize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }
}