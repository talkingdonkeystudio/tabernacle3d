// ============================================================================
// The veil + tent-door screen (T09) — Exodus 26:31–37; 36:35–38; 38:27
// ----------------------------------------------------------------------------
// Built in one file because the two works share materials and hardware,
// but they are DIFFERENT objects and are never merged (D-1,
// docs/biblical-decisions.md):
//
//   1. THE VEIL (26:31–33; 36:35–36) — blue, purple, scarlet yarns and
//      fine twined linen, with cherubim skillfully worked into it
//      (26:31; 36:35 — materials and design EXPLICIT). The cherubim
//      themselves are NOT sculpted: needlework worked into fabric is
//      beyond the flat color-plane stand-in (see KNOWN LIMITATIONS
//      below). It hangs on FOUR pillars of acacia overlaid with gold,
//      GOLD hooks, on FOUR SILVER bases (26:32; 36:36 — every material
//      EXPLICIT). It separates the Holy Place from the Most Holy
//      (26:33 — EXPLICIT).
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
//   * Cherubim "skillfully worked into" the fabric (26:31; 36:35): NOT
//     depicted. Both fabrics render as the single-color stand-in
//     (materials.needleworkMixed); any pattern would be artistic.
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
//     legible in flat geometry. Scene choice.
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
      footprintM: null, // { z, y } — world-plane spans of the fabric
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
      note: 'Veil of blue, purple, scarlet yarns and fine twined linen, with cherubim skillfully worked into it (26:31; 36:35, materials and design explicit); separates the Holy Place from the Most Holy (26:33, explicit). The cherubim are NOT sculpted and the fabric is a single-color stand-in: the worked pattern is an artistic reconstruction (inferred). Dimensions are not stated in the text; the scene spans the full 10-cubit width at wall height (inferred).',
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

  // Fabric planes: both fabrics face east (double-sided material, so
  // facing is cosmetic). PlaneGeometry defaults to the XY plane facing
  // +Z; rotY = π/2 turns it to face +X (east) with its width running
  // north–south (Z). Height is centered on the wall midpoint.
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

  // Fabric plane.
  const veilPlane = makeFabric(V.widthM, V.heightM);
  veilPlane.name = 'veil.plane';
  veilPlane.position.x = V.planeX;
  tag(veilPlane, 'veilFabric');
  veil.add(veilPlane);
  diagnostics.veil.planeBuilt = true;
  diagnostics.veil.planeXm = veilPlane.position.x;
  diagnostics.veil.centerM = { x: V.planeX, y: V.heightM / 2, z: 0 };
  diagnostics.veil.footprintM = { z: V.widthM, y: V.heightM };

  // Pillars + bases + hooks.
  const veilPillarZs = centeredPositions(
    TENT_ANCHORS.innerNorthZ,
    TENT_ANCHORS.innerSouthZ,
    V.pillarCount
  );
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
    // Veil.
    diagnostics.veil.planeBuilt && near(diagnostics.veil.planeXm, V.planeX),
    near(diagnostics.veil.footprintM.z, V.widthM),
    near(diagnostics.veil.footprintM.y, V.heightM),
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