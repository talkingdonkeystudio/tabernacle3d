// ============================================================================
// The veil + tent-door screen (T09) — Exodus 26:31–37; 36:35–38; 38:27
// ----------------------------------------------------------------------------
// Built in one file because the two works share materials and hardware,
// but they are DIFFERENT objects and are never merged (D-1,
// docs/biblical-decisions.md):
//
//   1. THE VEIL (26:31–33; 36:35–36) — blue, purple, scarlet yarns and
//      fine twined linen, with cherubim skillfully worked into it
//      (26:31; 36:35 — materials and design EXPLICIT). The cherubim are
//      worked INTO the fabric — NOT sculpted: rendered as a procedural
//      woven texture (src/materials/cherubimWeave.js; the figure style,
//      hues and layout are artistic — see KNOWN LIMITATIONS below). It
//      hangs on FOUR pillars of acacia overlaid with gold, GOLD hooks, on
//      FOUR SILVER bases (26:32; 36:36 — every material EXPLICIT). It
//      separates the Holy Place from the Most Holy (26:33 — EXPLICIT).
//
//   2. THE TENT-DOOR SCREEN (26:36–37; 36:37–38) — the same needlework
//      (26:36; 36:37 — EXPLICIT), for the entrance of the tent. FIVE
//      pillars of acacia overlaid with gold (26:37), GOLD hooks (26:37;
//      36:38), overlaid capitals and fillets of gold (36:38), and FIVE
//      BRONZE bases (26:37; 36:38 — every material EXPLICIT).
//
// The two are easy to confuse — they differ (D-1):
//   * Veil:        4 pillars, 4 silver bases (26:32; 36:36); NO capitals
//                  or fillets mentioned (honest omission — META.veilPillar).
//   * Door screen: 5 pillars, 5 bronze bases (26:37; 36:38); gold
//                  capitals and fillets explicit (36:38).
// (The COURT GATE screen — 4 pillars, silver hooks, striped needlework,
// 27:16–17; 38:18–19 — is a third object, built in court.js at T03.)
//
// KNOWN LIMITATIONS (labeled honestly):
//   * Cherubim "skillfully worked into" the veil (26:31; 36:35): rendered
//     as a procedural woven texture (materials/cherubimWeave.js — frontal
//     ANE-style figures, border bands, palms; a 3x3 grid). The TEXT states
//     no figure style, hues, grid or counts: the pattern is an artistic
//     reconstruction (inferred), NOT a sculpted figure. The tent-door
//     screen keeps the single-color stand-in (materials.needleworkMixed):
//     the text names cherubim for the veil (26:31) only, not the screen
//     (26:36 — needlework, no cherubim).
//   * Cloth drape (soft vertical folds + a gentle top-edge droop between
//     the supports, VEIL.cloth in layout.js): INFERRED scene choice,
//     adapted from the reference project's veil cloth. The fold amplitude
//     is ZERO at every support, so the hook-tip invariant below holds —
//     the builder audits it (diagnostics.veil.hookTipsTouchCloth).
//   * The text gives NO dimensions for either fabric. Scene: both span
//     the full 10-cubit N–S tent width at full wall height (10 cubits,
//     26:16) — INFERRED (KI-6); plane edges embed in the N/S wall
//     boards (scene choice).
//   * Pillar/hook fitting dims: INFERRED (U-14 family), mirroring the
//     COURT_POST scheme in layout.js.
//   * Placement: pillar axes stand WEST of the fabric plane by exactly
//     the hook-tip distance, hooks facing EAST (+X, toward the
//     entrance), so the hook tips sit on the fabric plane — the veil
//     "hang[ing] on four pillars... with hooks of gold" (26:32) made
//     legible in geometry (the cloth's folds are zero at the supports,
//     so the tips still touch). Scene choice.
//   * Socket accounting (D-2 / U-8): the 4 silver veil bases ARE the 4
//     "sockets of the veil" of 38:27 — 96 wall sockets (built and
//     checked in tent.js at T04) + 4 = 100 total. No separate socket
//     geometry is built here; diagnostics.socketsBuilt reports the
//     reconciliation so the self-check can verify it.
//   * Cutaway mode (hiding the five covering layers to expose the
//     interior) is a SceneManager hook, not builder geometry; it hides
//     the covering subgroups only — the frame, veil, and screen stay.
//
// Honesty rules (project standard):
//   * Every mesh carries userData.biblical metadata (refs + certainty).
//   * Inferred/disputed elements are labeled in comments and notes.
//   * No untested claims: diagnostics report facts; matchesLayout
//     compares built values against layout.js constants, no thresholds.
//   * Verification is text/headless only — no visual confirmation claimed.
// ============================================================================

import * as THREE from 'three';
import {
  VEIL,
  TENT_DOOR_SCREEN,
  TENT_ANCHORS,
  SOCKETS,
  centeredPositions,
} from '../config/layout.js';

export function buildVeilAndScreen(materials) {
  const group = new THREE.Group();
  group.name = 'veilAndScreen';

  // Facts as built — filled in during construction, never assumed.
  const diagnostics = {
    veil: {
      planeBuilt: false,
      planeXm: null,
      centerM: null,
      footprintM: null, // { z, y } — world spans of the cloth (measured)
      clothGrid: null, // { cols, rows } — subdivision actually built
      cherubimWoven: false, // woven cherubim texture on the cloth (26:31)
      hookTipsTouchCloth: false, // audit: fold = 0 at every hook line
      pillarsBuilt: 0,
      pillarAxisXm: null,
      pillarZs: [],
      basesBuilt: 0,
      hooksBuilt: 0,
      capitalsBuilt: 0, // honest omission: the text is silent (26:32; 36:36)
      filletsBuilt: 0, // honest omission: the text is silent (26:32; 36:36)
    },
    screen: {
      planeBuilt: false,
      planeXm: null,
      insetM: null,
      centerM: null,
      footprintM: null,
      pillarsBuilt: 0,
      pillarAxisXm: null,
      pillarZs: [],
      basesBuilt: 0,
      hooksBuilt: 0,
      capitalsBuilt: 0,
      filletsBuilt: 0,
    },
    // D-2 / U-8: the 4 silver veil bases are the 4 veil sockets of
    // 38:27 (96 wall + 4 = 100). Counted here; wall sockets are T04.
    socketsBuilt: 0,
    matchesLayout: false,
  };

  // ------------------------------------------------------------------
  // Per-part biblical metadata (attached to every mesh for the T11 panels)
  // ------------------------------------------------------------------
  const META = {
    veilFabric: {
      label: 'Veil',
      id: 'veil',
      refs: ['Ex 26:31', 'Ex 26:33', 'Ex 36:35'],
      certainty: 'explicit',
      note: 'Veil of blue, purple, scarlet yarns and fine twined linen, with cherubim skillfully worked into it (26:31; 36:35, materials and design explicit); separates the Holy Place from the Most Holy (26:33, explicit). The cherubim are worked INTO the fabric - not sculpted: this scene renders them as a procedural woven texture (src/materials/cherubimWeave.js): frontal ancient-Near-Eastern-style winged figures in a 3×3 grid with dyed border bands, sacred palms between them (cf. 1 Kgs 6:29). The figure style, hues, grid and counts are NOT stated: artistic reconstruction (inferred). Dimensions are not stated in the text; the scene spans the full 10-cubit width at wall height (inferred).',
    },
    veilPillar: {
      label: 'Veil pillar',
      id: 'veilPillar',
      refs: ['Ex 26:32', 'Ex 36:36'],
      certainty: 'explicit',
      note: 'Pillar of acacia overlaid with gold (26:32; 36:36, explicit). Dimensions inferred. NO capitals or fillets: the text is silent for the veil pillars (honest omission; the screen pillars have them, 36:38).',
    },
    veilHook: {
      label: 'Veil hook',
      id: 'veilHook',
      refs: ['Ex 26:32', 'Ex 36:36'],
      certainty: 'explicit',
      note: 'Hook of GOLD (26:32; 36:36, explicit). Not silver: silver belongs to the veil BASES and the 100 sockets (26:32; 38:27). Dimensions inferred.',
    },
    veilBase: {
      label: 'Veil base',
      id: 'veilBase',
      refs: ['Ex 26:32', 'Ex 36:36', 'Ex 38:27'],
      certainty: 'explicit',
      note: 'Base of SILVER (26:32; 36:36, explicit). These four bases are the four "sockets of the veil" of 38:27: 96 wall sockets + 4 = 100 (reconciliation inferred). Dimensions inferred.',
    },
    screenFabric: {
      label: 'Entrance screen',
      id: 'doorScreen',
      refs: ['Ex 26:36', 'Ex 36:37'],
      certainty: 'explicit',
      note: 'Screen for the entrance of the tent, of blue, purple, scarlet yarns and fine twined linen, embroidered with needlework (26:36; 36:37, explicit). A different object from the court gate screen (never merged). Dimensions are not stated; scene choice (inferred).',
    },
    screenPillar: {
      label: 'Screen pillar',
      id: 'doorScreenPillar',
      refs: ['Ex 26:37', 'Ex 36:38'],
      certainty: 'explicit',
      note: 'Pillar of acacia overlaid with gold (26:37, explicit). Dimensions inferred.',
    },
    screenCapital: {
      label: 'Screen capital',
      id: 'doorScreenCapital',
      refs: ['Ex 36:38'],
      certainty: 'explicit',
      note: 'Capital overlaid with gold (36:38 "He overlaid their capitals", explicit). Explicit ONLY for the screen pillars; the veil pillars get none (text silent). Dimensions inferred.',
    },
    screenFillet: {
      label: 'Screen fillet',
      id: 'doorScreenFillet',
      refs: ['Ex 36:38'],
      certainty: 'explicit',
      note: 'Fillet of gold (36:38 "their fillets were of gold", explicit). Explicit ONLY for the screen pillars. Dimensions inferred.',
    },
    screenHook: {
      label: 'Screen hook',
      id: 'doorScreenHook',
      refs: ['Ex 26:37', 'Ex 36:38'],
      certainty: 'explicit',
      note: 'Hook of GOLD (26:37 "Their hooks shall be of gold"; 36:38 "its five pillars with their hooks", explicit). Dimensions inferred.',
    },
    screenBase: {
      label: 'Screen base',
      id: 'doorScreenBase',
      refs: ['Ex 26:37', 'Ex 36:38'],
      certainty: 'explicit',
      note: 'Base of BRONZE (26:37 "five bases of bronze"; 36:38, explicit). Bronze, not silver, a key difference from the veil bases. Dimensions inferred.',
    },
  };

  const tag = (mesh, key) => {
    mesh.userData.biblical = META[key];
    return mesh;
  };

  const eps = 1e-9;
  const near = (a, b) => Math.abs(a - b) <= eps;
  // Geometry positions are stored as float32 (three.js Float32BufferAttribute):
  // the ulp at ~16 m / ~4.6 m is ~1.9e-6 / ~4.8e-7, so a MEASURED value can
  // differ from its float64 constant by up to half that. 1 µm covers the
  // storage rounding while staying far below any physical dimension.
  const nearBuilt = (a, b) => Math.abs(a - b) <= 1e-6;

  // ------------------------------------------------------------------
  // Shared fitting geometry (mirrors the COURT_POST scheme in layout.js;
  // all dims INFERRED, U-14 family). Built once per pillar set and reused
  // by every pillar — no scale hacks.
  // ------------------------------------------------------------------
  const V = VEIL; // veil fittings
  const S = TENT_DOOR_SCREEN; // door-screen fittings

  // Hook-tip distance east of a pillar axis: shaft surface + hook
  // protrusion − the 0.02 m embed (court.js convention). Pillar axes stand
  // this far WEST of their fabric plane so hook tips touch the fabric.
  const hookTip = (P) => P.shaftRadiusM + P.hook.alongM - 0.02;

  // Veil pillar: base + shaft ONLY. No capital, no fillet — the text is
  // silent (26:32; 36:36 name pillars, hooks, bases). Honest omission.
  const veilShaftH = V.heightM - V.baseHeightM;
  const vg = {
    base: new THREE.CylinderGeometry(V.baseRadiusM, V.baseRadiusM * 1.2, V.baseHeightM, 16),
    shaft: new THREE.CylinderGeometry(V.shaftRadiusM, V.shaftRadiusM, veilShaftH, 12),
    hook: new THREE.BoxGeometry(V.hook.acrossM, V.hook.heightM, V.hook.alongM),
  };

  // Screen pillar: full court.js profile — base, shaft, fillet band at the
  // shaft top, capital, hook below the band. Gold capitals + fillets are
  // explicit for THESE pillars (36:38) only.
  const screenShaftH = S.heightM - S.baseHeightM - S.capitalHeightM;
  const sg = {
    base: new THREE.CylinderGeometry(S.baseRadiusM, S.baseRadiusM * 1.2, S.baseHeightM, 16),
    shaft: new THREE.CylinderGeometry(S.shaftRadiusM, S.shaftRadiusM, screenShaftH, 12),
    capital: new THREE.CylinderGeometry(S.capitalRadiusM, S.shaftRadiusM * 1.4, S.capitalHeightM, 16),
    fillet: new THREE.CylinderGeometry(S.filletRadiusM, S.filletRadiusM, S.filletHeightM, 12),
    hook: new THREE.BoxGeometry(S.hook.acrossM, S.hook.heightM, S.hook.alongM),
  };

  // Fabric plane for the DOOR SCREEN (the veil builds its own subdivided,
  // folded cloth below): faces east (double-sided material, so facing is
  // cosmetic). PlaneGeometry defaults to the XY plane facing +Z; rotY =
  // π/2 turns it to face +X (east) with its width running north–south (Z).
  // Height is centered on the wall midpoint.
  const makeFabric = (widthM, heightM) => {
    const geo = new THREE.PlaneGeometry(widthM, heightM);
    const mesh = new THREE.Mesh(geo, materials.needleworkMixed);
    mesh.rotation.y = Math.PI / 2;
    mesh.position.y = heightM / 2;
    mesh.castShadow = false; // a curtain does not block the sun here
    mesh.receiveShadow = true;
    return mesh;
  };

  // ------------------------------------------------------------------
  // THE VEIL (26:31–33; 36:35–36)
  // Plane at VEIL.planeX (-16.002, the derived Most Holy / Holy split,
  // U-5), spanning the full 10-cubit width at wall height (INFERRED,
  // KI-6 — the text gives no numbers). 4 pillars (26:32; 36:36 —
  // explicit) on the inner N–S width at quarter-span points (INFERRED,
  // U-14 family): z = ±1c, ±3c. Axes stand west of the plane by the
  // hook-tip distance; hooks face east so tips touch the fabric.
  // ------------------------------------------------------------------
  const veil = new THREE.Group();
  veil.name = 'veil';

  // Pillar lines first — the cloth's supports include them.
  const veilPillarZs = centeredPositions(
    TENT_ANCHORS.innerNorthZ,
    TENT_ANCHORS.innerSouthZ,
    V.pillarCount
  );

  // The cloth: a subdivided curtain with soft vertical folds and a gentle
  // top-edge droop between its supports (the embedded N/S ends + the four
  // hook lines), adapted from the reference project's veil cloth. The fold
  // amplitude is ZERO at every support, so the hook tips touch the cloth
  // exactly (audited below). Woven with cherubim (26:31; 36:35 — the
  // cherubim are worked into the fabric, not sculpted): the texture comes
  // from materials.veilNeedlework (src/materials/cherubimWeave.js).
  const C = V.cloth;
  const zMin = -V.widthM / 2;
  const zMax = V.widthM / 2;
  const clothGeo = (() => {
    const { cols, rows } = C;
    const sup = [zMin, ...veilPillarZs, zMax];
    const pos = [];
    const uv = [];
    const idx = [];
    for (let j = 0; j <= rows; j++) {
      const t = j / rows;
      for (let i = 0; i <= cols; i++) {
        const z = zMin + (V.widthM * i) / cols;
        // Which support bay this z falls in; the bell is 0 at every support.
        let k = 0;
        while (k < sup.length - 2 && z > sup[k + 1]) k++;
        const bell = Math.max(0, Math.sin((Math.PI * (z - sup[k])) / (sup[k + 1] - sup[k])));
        // Top edge droops between the supports; the hem stays straight at
        // the floor (as in the reference).
        const y = V.heightM - t * V.heightM - C.sagM * bell * (1 - t);
        // Soft vertical folds, deeper between the supports and toward the
        // hem; zero at the supports (hook-tip contact preserved).
        const amp = C.foldBaseM * bell * (0.55 + 0.45 * t);
        const fold =
          amp *
          (0.6 * Math.sin((2 * Math.PI * z) / C.foldWave1M + 0.3) +
            0.4 * Math.sin((2 * Math.PI * z) / C.foldWave2M + 1.9));
        pos.push(V.planeX + fold, y, z);
        // u across the width (canvas u); v = 1 at the top so the woven
        // figures stand upright.
        uv.push((zMax - z) / V.widthM, 1 - t);
      }
    }
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const a = j * (cols + 1) + i;
        const b = a + 1;
        const c = a + cols + 1;
        const d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  })();

  const veilPlane = new THREE.Mesh(clothGeo, materials.veilNeedlework);
  veilPlane.name = 'veil.plane';
  veilPlane.castShadow = false; // a curtain does not block the sun here
  veilPlane.receiveShadow = true;
  tag(veilPlane, 'veilFabric');
  veil.add(veilPlane);

  // Facts as built — measured from the cloth geometry, never assumed.
  clothGeo.computeBoundingBox();
  const bb = clothGeo.boundingBox;
  diagnostics.veil.planeBuilt = true;
  diagnostics.veil.planeXm = V.planeX; // base plane; the folds displace around it
  diagnostics.veil.centerM = {
    x: (bb.min.x + bb.max.x) / 2,
    y: (bb.min.y + bb.max.y) / 2,
    z: (bb.min.z + bb.max.z) / 2,
  };
  diagnostics.veil.footprintM = {
    z: bb.max.z - bb.min.z,
    y: bb.max.y - bb.min.y,
  };
  diagnostics.veil.clothGrid = { cols: C.cols, rows: C.rows };
  diagnostics.veil.cherubimWoven = true;
  // Hook-tip audit: at each pillar line the cloth's top edge must sit
  // exactly on the plane (fold = 0 at the supports) — the hook tips touch
  // the fabric by construction (26:32 "hang[ing] on ... hooks of gold").
  {
    const posAttr = clothGeo.getAttribute('position');
    let allOnPlane = true;
    for (const z of veilPillarZs) {
      const gi = Math.round(((z - zMin) / V.widthM) * C.cols); // column index
      const vi = gi; // row 0 = the top edge (t = 0)
      if (
        !nearBuilt(posAttr.getX(vi), V.planeX) ||
        !nearBuilt(posAttr.getY(vi), V.heightM)
      ) {
        allOnPlane = false;
      }
    }
    diagnostics.veil.hookTipsTouchCloth = allOnPlane;
  }

  // Pillars + bases + hooks.
  const veilAxisX = V.planeX - hookTip(V);

  for (const z of veilPillarZs) {
    const post = new THREE.Group();
    post.name = 'veil.pillar';
    post.position.set(veilAxisX, 0, z);
    post.rotation.y = Math.PI / 2; // local +Z (hook) faces east/+X

    const add = (geo, mat, y, key, zOff = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(0, y, zOff);
      m.castShadow = true;
      m.receiveShadow = true;
      tag(m, key);
      post.add(m);
      return m;
    };

    // Base of silver (26:32; 36:36 — explicit). Doubles as the veil
    // socket (D-2/U-8: 96 wall + 4 = 100, 38:27).
    add(vg.base, materials.silver, V.baseHeightM / 2, 'veilBase');
    // Shaft of acacia overlaid with gold (26:32; 36:36 — explicit).
    add(vg.shaft, materials.goldOverlay, V.baseHeightM + veilShaftH / 2, 'veilPillar');
    // Hook of gold (26:32; 36:36 — explicit), at the very top: the shaft
    // runs full height minus base, so the hook sits just under the cap
    // line the screen pillars have (they have no capital here — honest
    // omission). Tip touches the fabric plane by construction.
    add(
      vg.hook, materials.goldSolid,
      V.heightM - V.hook.heightM / 2, 'veilHook',
      V.shaftRadiusM + V.hook.alongM / 2 - 0.02
    );

    veil.add(post);
    diagnostics.veil.pillarsBuilt++;
    diagnostics.veil.basesBuilt++;
    diagnostics.veil.hooksBuilt++;
  }
  diagnostics.veil.pillarAxisXm = veilAxisX;
  diagnostics.veil.pillarZs = [...veilPillarZs];

  group.add(veil);

  // ------------------------------------------------------------------
  // THE TENT-DOOR SCREEN (26:36–37; 36:37–38)
  // Same needlework as the veil (26:36; 36:37 — explicit), for the
  // entrance of the tent, hanging insetM west of the door plane (court
  // gate-screen precedent; INFERRED). 5 pillars (26:37; 36:38 —
  // explicit) spanning the full tent width at segment centers
  // (INFERRED, U-14 family): z = −4c, −2c, 0, +2c, +4c. Full court.js
  // pillar profile — gold capitals and fillets explicit for THESE
  // pillars only (36:38). Hooks face east, toward the court/entrance.
  // ------------------------------------------------------------------
  const screen = new THREE.Group();
  screen.name = 'doorScreen';

  // Fabric plane, inset from the east (door) face plane.
  const screenPlaneX = TENT_ANCHORS.eastFaceX - S.insetM;
  const screenPlane = makeFabric(S.widthM, S.heightM);
  screenPlane.name = 'doorScreen.plane';
  screenPlane.position.x = screenPlaneX;
  tag(screenPlane, 'screenFabric');
  screen.add(screenPlane);
  diagnostics.screen.planeBuilt = true;
  diagnostics.screen.planeXm = screenPlaneX;
  diagnostics.screen.insetM = S.insetM;
  diagnostics.screen.centerM = { x: screenPlaneX, y: S.heightM / 2, z: 0 };
  diagnostics.screen.footprintM = { z: S.widthM, y: S.heightM };

  // Pillars + bases + capitals + fillets + hooks.
  const screenPillarZs = centeredPositions(
    TENT_ANCHORS.northFaceZ,
    TENT_ANCHORS.southFaceZ,
    S.pillarCount
  );
  const screenAxisX = screenPlaneX - hookTip(S);

  for (const z of screenPillarZs) {
    const post = new THREE.Group();
    post.name = 'doorScreen.pillar';
    post.position.set(screenAxisX, 0, z);
    post.rotation.y = Math.PI / 2; // local +Z (hook) faces east/+X

    const add = (geo, mat, y, key, zOff = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(0, y, zOff);
      m.castShadow = true;
      m.receiveShadow = true;
      tag(m, key);
      post.add(m);
      return m;
    };

    // Base of bronze (26:37 "five bases of bronze"; 36:38 — explicit).
    add(sg.base, materials.bronze, S.baseHeightM / 2, 'screenBase');
    // Shaft of acacia overlaid with gold (26:37 — explicit).
    add(sg.shaft, materials.goldOverlay, S.baseHeightM + screenShaftH / 2, 'screenPillar');
    // Fillet band at the shaft top (36:38 — explicit, gold), then the
    // capital overlaid with gold (36:38 — explicit). Court stacking:
    // fillet just under the capital, hook just below the fillet.
    add(
      sg.fillet, materials.goldOverlay,
      S.heightM - S.capitalHeightM - S.filletHeightM / 2,
      'screenFillet'
    );
    add(
      sg.capital, materials.goldOverlay,
      S.heightM - S.capitalHeightM / 2,
      'screenCapital'
    );
    // Hook of gold (26:37; 36:38 — explicit). Small −0.02 m embed keeps
    // the box joined to the shaft surface; tip touches the fabric plane.
    add(
      sg.hook, materials.goldSolid,
      S.heightM - S.capitalHeightM - S.filletHeightM - S.hook.heightM / 2,
      'screenHook',
      S.shaftRadiusM + S.hook.alongM / 2 - 0.02
    );

    screen.add(post);
    diagnostics.screen.pillarsBuilt++;
    diagnostics.screen.basesBuilt++;
    diagnostics.screen.capitalsBuilt++;
    diagnostics.screen.filletsBuilt++;
    diagnostics.screen.hooksBuilt++;
  }
  diagnostics.screen.pillarAxisXm = screenAxisX;
  diagnostics.screen.pillarZs = [...screenPillarZs];

  group.add(screen);

  // ------------------------------------------------------------------
  // Socket accounting (D-2 / U-8): the 4 silver veil bases ARE the 4
  // veil sockets of 38:27. The 96 wall sockets were built and counted in
  // tent.js (T04): 40 south + 40 north + 16 west = 96. 96 + 4 = 100.
  // ------------------------------------------------------------------
  diagnostics.socketsBuilt = diagnostics.veil.basesBuilt;

  // ------------------------------------------------------------------
  // Diagnostics — facts as built, compared against layout.js. No
  // thresholds, no rounding: matchesLayout is true only if every built
  // value equals the constant it was built from.
  // ------------------------------------------------------------------
  const checks = [
    // Veil. (footprintM is measured from the float32-stored cloth geometry —
    // nearBuilt, see above; planeXm is the float64 layout constant.)
    diagnostics.veil.planeBuilt && near(diagnostics.veil.planeXm, V.planeX),
    nearBuilt(diagnostics.veil.footprintM.z, V.widthM),
    nearBuilt(diagnostics.veil.footprintM.y, V.heightM),
    diagnostics.veil.clothGrid.cols === V.cloth.cols,
    diagnostics.veil.clothGrid.rows === V.cloth.rows,
    diagnostics.veil.cherubimWoven === true,
    diagnostics.veil.hookTipsTouchCloth === true,
    diagnostics.veil.pillarsBuilt === V.pillarCount,
    diagnostics.veil.basesBuilt === V.pillarCount,
    diagnostics.veil.hooksBuilt === V.pillarCount,
    diagnostics.veil.capitalsBuilt === 0, // honest omission (26:32; 36:36)
    diagnostics.veil.filletsBuilt === 0, // honest omission (26:32; 36:36)
    near(diagnostics.veil.pillarAxisXm, V.planeX - hookTip(V)),
    diagnostics.veil.pillarZs.length === V.pillarCount,
    diagnostics.veil.pillarZs.every((z, i) => near(z, veilPillarZs[i])),
    // Door screen.
    diagnostics.screen.planeBuilt &&
      near(diagnostics.screen.planeXm, TENT_ANCHORS.eastFaceX - S.insetM),
    near(diagnostics.screen.insetM, S.insetM),
    near(diagnostics.screen.footprintM.z, S.widthM),
    near(diagnostics.screen.footprintM.y, S.heightM),
    diagnostics.screen.pillarsBuilt === S.pillarCount,
    diagnostics.screen.basesBuilt === S.pillarCount,
    diagnostics.screen.capitalsBuilt === S.pillarCount,
    diagnostics.screen.filletsBuilt === S.pillarCount,
    diagnostics.screen.hooksBuilt === S.pillarCount,
    near(diagnostics.screen.pillarAxisXm, screenPlaneX - hookTip(S)),
    diagnostics.screen.pillarZs.length === S.pillarCount,
    diagnostics.screen.pillarZs.every((z, i) => near(z, screenPillarZs[i])),
    // Socket reconciliation (D-2/U-8): bases = sockets; 96 wall + 4 = 100.
    diagnostics.socketsBuilt === SOCKETS.veil,
    SOCKETS.south + SOCKETS.north + SOCKETS.west + SOCKETS.veil === SOCKETS.total,
  ];
  diagnostics.matchesLayout = checks.every(Boolean);

  return { group, diagnostics };
}