// ============================================================================
// Court furnishings (T06) — the bronze altar of burnt offering and the bronze
// basin (laver). Exodus 27:1–8; 30:17–21; 38:1–8; 40:6, 30; Leviticus 6.
// ----------------------------------------------------------------------------
// Builds:
//   * Altar: 5 × 5 × 3 cubits, square (27:1; 38:1 — explicit), hollow "with
//     boards" (27:8; 38:7 — explicit), bronze-overlay (27:2; 38:2 — explicit).
//   * 4 horns at the four corners, "of one piece with it" (27:2; 38:2 —
//     explicit). Height/shape NOT stated — inferred (U-10).
//   * Ledge ("set under the ledge of the altar", 27:5): the landmark is
//     explicit; its dimensions/shape are NOT stated — inferred band.
//   * Bronze grating/net with 4 bronze rings at its four corners (27:4;
//     38:4 — explicit), set under the ledge so the net extends halfway down
//     the altar (27:5 — position explicit; bar count/thickness inferred).
//   * 2 carrying poles, acacia overlaid with bronze (27:6 — explicit),
//     through the rings "on the two sides" when carried (27:7 — explicit;
//     pole COUNT inferred: plural + one pair per side).
//   * Utensils: pots, shovels, basins, forks, fire pans — ALL BRONZE
//     (27:3; 38:3 — explicit; Num 4:14 lists the same set). Counts and
//     placement NOT stated — inferred scene choices.
//   * Fire: kept burning on the altar (Lev 6:12–13 ESV — perpetual fire is
//     explicit; Lev 6 now in docs/source-verses/, fetched 2026-12-14 in the
//     T13 source sweep). The flame is an ANIMATED scene representation
//     (inferred): shader-driven flame tongues swaying over a bed of glowing
//     coals, rising sparks, flickering light — driven per frame by the
//     SceneManager render loop via the returned updateFire(elapsed).
//   * Basin (laver): ONE bronze bowl + ONE bronze foot (30:17–21; 38:8 —
//     explicit, singular; the foot is bronze, explicit). FOR WASHING hands
//     and feet, priests only (30:18–21 — explicit). Placement "between the
//     tabernacle and the altar" (40:30 — explicit relation); exact spot
//     inferred (midway, U-5). NO DIMENSIONS in the text — size DISPUTED
//     (U-10 / KI-4); placeholder proportions from later tradition, labeled
//     inferred. The "sea + ten basins" imagery belongs to Solomon's TEMPLE
//     (1 Kgs 7:23–39; 2 Chr 4:6), NOT to explicit tabernacle text — the
//     plural "basins" in the T06 scope wording maps to the altar utensils
//     (27:3, explicitly plural), not to a second laver.
//   * Gate hangings: already complete in T03 (court.js gate screen); T06
//     verifies presence, rebuilds nothing.
// ============================================================================

import * as THREE from 'three';
import { cubits, ALTAR, LAVER, TENT_ANCHORS } from '../config/layout.js';

/**
 * Build the court furnishings group (altar + laver + utensils + fire).
 * @param {Object<string, THREE.Material>} materials — from createMaterials()
 * @returns {{ group: THREE.Group, diagnostics: Object,
 *   updateFire: (elapsedSeconds: number) => void }} — updateFire drives the
 *   altar-fire animation; call it every frame (the SceneManager loop does).
 */
export function buildCourtFurnishings(materials) {
  const group = new THREE.Group();
  group.name = 'courtFurnishings';

  const diagnostics = {
    altar: {
      boardsBuilt: 0, // hollow "with boards" (27:8) — 4 sides; joinery inferred
      hornsBuilt: 0, // 4 at the corners (27:2; 38:2) — explicit
      ledgeBuilt: false,
      latticeVerticalBars: 0,
      latticeRails: 0,
      ringsBuilt: 0, // 4 bronze rings at the net's corners (27:4) — explicit
      polesBuilt: 0, // 2 (27:6–7; count inferred from plural + pair-per-side)
      footprintM: { x: 0, z: 0 },
      bodyHeightM: 0,
      hornTopM: 0,
    },
    utensilsBuilt: { pots: 0, shovels: 0, basins: 0, forks: 0, firepans: 0 },
    laver: {
      count: 0, // ONE (30:17; 38:8 — explicit singular)
      bowlRimRadiusM: 0,
      totalHeightM: 0,
      standHeightM: 0,
    },
    fireVisible: true,
    door: null, // clearance report for T10 collision work (no thresholds)
    matchesLayout: false,
  };

  // ------------------------------------------------------------------
  // Per-part biblical metadata (attached to every mesh for the T11 panels)
  // ------------------------------------------------------------------
  const META = {
    altarBoard: {
      label: 'Altar body',
      id: 'burntAltarBoard',
      refs: ['Ex 27:1', 'Ex 27:8', 'Ex 38:1', 'Ex 38:7'],
      certainty: 'explicit',
      note: 'Altar of burnt offering: acacia wood overlaid with bronze, 5 cubits square and 3 cubits high (27:1–2; 38:1–2, 7, explicit). "Hollow with boards" is explicit (27:8; 38:7); board THICKNESS and the joinery/open top are not described, inferred.',
    },
    altarLedge: {
      label: 'Altar ledge',
      id: 'altarLedge',
      refs: ['Ex 27:5'],
      certainty: 'explicit',
      note: 'The ledge is named explicitly as the landmark the bronze net is set under (27:5), but its dimensions and shape are NOT stated: the band around the top is an inferred reconstruction.',
    },
    altarHorn: {
      label: 'Altar horn',
      id: 'altarHorn',
      refs: ['Ex 27:2', 'Ex 38:2'],
      certainty: 'explicit',
      note: 'Four horns on the four corners, "of one piece with it" (27:2; 38:2, explicit). Height and shape are NOT stated: ~0.5-cubit tapered horn inferred.',
    },
    altarLattice: {
      label: 'Bronze grating',
      id: 'altarGrating',
      refs: ['Ex 27:4', 'Ex 27:5', 'Ex 38:4'],
      certainty: 'explicit',
      note: 'Bronze grating: "a network of bronze", set under the ledge so the net extends halfway down the altar (27:4–5; 38:4, explicit). Band edges and bar count/thickness are inferred; the halfway-down position is explicit (27:5).',
    },
    altarRing: {
      label: 'Altar ring',
      id: 'altarRing',
      refs: ['Ex 27:4', 'Ex 27:7'],
      certainty: 'explicit',
      note: 'Four bronze rings at the net\'s four corners (27:4, explicit). Exact offsets are not stated: rings modeled on the pole lines at the corners so the poles pass through them (27:7); offsets inferred.',
    },
    altarPole: {
      label: 'Altar pole',
      id: 'altarPole',
      refs: ['Ex 27:6', 'Ex 27:7', 'Num 4:8'],
      certainty: 'explicit',
      note: 'Poles of acacia wood overlaid with bronze (27:6, explicit), put through the rings so the poles are on the two sides when carried (27:7, explicit; Num 4:8 confirms carrying). Pole LENGTH and the count of 2 (one pair per side) are inferred.',
    },
    altarUtensil: {
      label: 'Altar utensils',
      id: 'altarUtensil',
      refs: ['Ex 27:3', 'Ex 38:3', 'Num 4:14'],
      certainty: 'explicit',
      note: 'Pots for ashes, shovels, basins, forks, and fire pans: "all its utensils of bronze" (27:3; 38:3, explicit; Num 4:14 lists the same set). NO counts or positions are given: the scene counts (2 of each) and placement are inferred.',
    },
    altarFire: {
      label: 'Perpetual fire',
      id: 'altarFire',
      refs: ['Lev 6:12–13', 'Ex 27:3'],
      certainty: 'explicit',
      note: 'Fire kindled on the altar and kept burning continuously is explicit (Lev 6:12–13 ESV). The flame is an animated scene representation (inferred): flame tongues swaying over a bed of glowing coals, with rising sparks and flickering light, toggleable for inspection.',
    },
    laverBowl: {
      label: 'Laver basin',
      id: 'laverBowl',
      refs: ['Ex 30:17–21', 'Ex 38:8'],
      certainty: 'explicit',
      note: 'ONE bronze basin for washing hands and feet, priests only (30:17–21; 38:8, explicit, singular). "Sea + ten basins" belongs to Solomon\'s temple (1 Kgs 7:23–39; 2 Chr 4:6), not tabernacle text. NO dimensions given: size DISPUTED (the text is silent); proportions from later tradition are inferred.',
    },
    laverStand: {
      label: 'Laver stand',
      id: 'laverStand',
      refs: ['Ex 30:18', 'Ex 38:8'],
      certainty: 'explicit',
      note: 'The basin\'s foot/stand is bronze: "the basin of bronze and its foot of bronze" (38:8, explicit), made from the women\'s bronze mirrors (38:8, explicit). Stand shape/dimensions inferred.',
    },
    laverWater: {
      label: 'Water in the laver',
      id: 'laverWater',
      refs: ['Ex 30:18–21'],
      certainty: 'inferred',
      note: 'Water is implied by the basin\'s explicit washing function (30:18–21); the visible water surface is a scene representation (inferred).',
    },
  };

  const tag = (mesh, key) => {
    mesh.userData.biblical = META[key];
    return mesh;
  };

  // Subgroups (named for the reveal/toggle hooks and T11 panels).
  const altarGroup = new THREE.Group();
  altarGroup.name = 'furnishings.altar';
  const utensilsGroup = new THREE.Group();
  utensilsGroup.name = 'furnishings.utensils';
  const fireGroup = new THREE.Group();
  fireGroup.name = 'furnishings.altarFire';
  const laverGroup = new THREE.Group();
  laverGroup.name = 'furnishings.laver';
  group.add(altarGroup, utensilsGroup, fireGroup, laverGroup);

  const A = ALTAR;
  const cx = A.center.x;
  const cz = A.center.z;
  const L = A.lengthM; // 2.286 (E–W)
  const W = A.widthM; // 2.286 (N–S)
  const H = A.heightM; // 1.3716
  const t = A.boardThicknessM; // 0.1143 (inferred)

  // ------------------------------------------------------------------
  // Altar body — hollow, 4 boards, bronze overlay (27:1–2, 8; 38:1–2, 7).
  // Boards' OUTER faces flush with the 5 × 5-cubit footprint; the interior
  // is hollow with an open top (joinery not described — inferred).
  // ------------------------------------------------------------------
  const addBoard = (w, h, d, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), materials.bronze);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    tag(m, 'altarBoard');
    altarGroup.add(m);
    diagnostics.altar.boardsBuilt++;
  };
  // East and west boards span the full N–S width; north and south boards
  // fit between them (corner overlap avoided — scene choice, noted).
  addBoard(t, H, W, cx - L / 2 + t / 2, H / 2, cz);
  addBoard(t, H, W, cx + L / 2 - t / 2, H / 2, cz);
  addBoard(L - 2 * t, H, t, cx, H / 2, cz - W / 2 + t / 2);
  addBoard(L - 2 * t, H, t, cx, H / 2, cz + W / 2 - t / 2);

  diagnostics.altar.footprintM = { x: L, z: W };
  diagnostics.altar.bodyHeightM = H;

  // ------------------------------------------------------------------
  // Ledge — band around the top (27:5 names it; dimensions inferred).
  // ------------------------------------------------------------------
  const ledgeBottomY = H - A.ledge.heightM;
  const ov = A.ledge.overhangM;
  const addLedgeRail = (w, d, x, z) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(w, A.ledge.heightM, d),
      materials.bronze
    );
    m.position.set(x, H - A.ledge.heightM / 2, z);
    m.castShadow = true;
    tag(m, 'altarLedge');
    altarGroup.add(m);
  };
  addLedgeRail(L + 2 * ov, ov, cx, cz - W / 2 - ov / 2); // north
  addLedgeRail(L + 2 * ov, ov, cx, cz + W / 2 + ov / 2); // south
  addLedgeRail(ov, W + 2 * ov, cx - L / 2 - ov / 2, cz); // west
  addLedgeRail(ov, W + 2 * ov, cx + L / 2 + ov / 2, cz); // east
  diagnostics.altar.ledgeBuilt = true;

  // ------------------------------------------------------------------
  // Horns — 4 at the corners, "of one piece" (27:2; 38:2). Tapered square
  // frusta; height/shape inferred (U-10). Base centers inset so each horn
  // sits on the corner boards; bases flush with the outer edges.
  // ------------------------------------------------------------------
  const hornBaseR = A.hornBaseM / Math.SQRT2; // square side → cylinder radius
  const hornTipR = A.hornTipM / Math.SQRT2;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const horn = new THREE.Mesh(
        new THREE.CylinderGeometry(hornTipR, hornBaseR, A.hornHeightM, 4),
        materials.bronze
      );
      horn.rotation.y = Math.PI / 4; // align square faces with the axes
      horn.position.set(
        cx + sx * (L / 2 - A.hornBaseM / 2),
        H + A.hornHeightM / 2,
        cz + sz * (W / 2 - A.hornBaseM / 2)
      );
      horn.castShadow = true;
      tag(horn, 'altarHorn');
      altarGroup.add(horn);
      diagnostics.altar.hornsBuilt++;
    }
  }
  diagnostics.altar.hornTopM = H + A.hornHeightM;

  // ------------------------------------------------------------------
  // Grating/net — bronze lattice band from HALF HEIGHT (explicit, 27:5:
  // "the net extends halfway down the altar") up to the ledge underside.
  // Vertical bars + top/bottom rails on all four faces. Bar count per side
  // and thickness inferred (layout constants).
  // ------------------------------------------------------------------
  const lat = A.lattice;
  const barR = lat.barRadiusM;
  const bandBottomY = H / 2; // explicit: halfway down
  const bandTopY = ledgeBottomY;
  const bandMidY = (bandBottomY + bandTopY) / 2;
  const bandH = bandTopY - bandBottomY;

  const addVerticalBar = (x, z) => {
    const bar = new THREE.Mesh(
      new THREE.CylinderGeometry(barR, barR, bandH, 6),
      materials.bronze
    );
    bar.position.set(x, bandMidY, z);
    bar.castShadow = true;
    tag(bar, 'altarLattice');
    altarGroup.add(bar);
    diagnostics.altar.latticeVerticalBars++;
  };
  const addRail = (w, d, x, z, y) => {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(w, lat.bandHeightM, d),
      materials.bronze
    );
    rail.position.set(x, y, z);
    rail.castShadow = true;
    tag(rail, 'altarLattice');
    altarGroup.add(rail);
    diagnostics.altar.latticeRails++;
  };

  // Bar centerlines just outside each board face; nets sit UNDER the ledge
  // overhang (ledge overhang > bar offset — scene geometry, noted).
  const barLineX = L / 2 + barR; // east/west face centerline offset
  const barLineZ = W / 2 + barR; // north/south face centerline offset
  const innerMinX = cx - L / 2 + barR;
  const innerMaxX = cx + L / 2 - barR;
  const innerMinZ = cz - W / 2 + barR;
  const innerMaxZ = cz + W / 2 - barR;
  // Import-free even spacing: replicate centeredPositions logic inline to
  // keep this module independent of post-count conventions.
  const evenly = (min, max, count) =>
    Array.from({ length: count }, (_, i) => min + ((i + 0.5) * (max - min)) / count);

  for (const x of evenly(innerMinX, innerMaxX, lat.barsPerSide)) {
    addVerticalBar(x, cz - barLineZ); // north face
    addVerticalBar(x, cz + barLineZ); // south face
  }
  for (const z of evenly(innerMinZ, innerMaxZ, lat.barsPerSide)) {
    addVerticalBar(cx - barLineX, z); // west face
    addVerticalBar(cx + barLineX, z); // east face
  }

  const railLenNS = L + 4 * barR; // spans past corner bars
  const railLenEW = W + 4 * barR;
  const railTopY = bandTopY - lat.bandHeightM / 2;
  const railBotY = bandBottomY + lat.bandHeightM / 2;
  for (const y of [railTopY, railBotY]) {
    addRail(railLenNS, 2 * barR, cx, cz - barLineZ, y);
    addRail(railLenNS, 2 * barR, cx, cz + barLineZ, y);
    addRail(2 * barR, railLenEW, cx - barLineX, cz, y);
    addRail(2 * barR, railLenEW, cx + barLineX, cz, y);
  }

  // ------------------------------------------------------------------
  // Rings — 4 bronze at the net's corners (27:4 — explicit). Modeled on
  // the POLE LINES (offset out from the net face) so the carrying poles
  // pass through them (27:7); ring plane normal along X (east–west).
  // Offsets/radius inferred; the count and corner placement are explicit.
  // ------------------------------------------------------------------
  const ringY = bandTopY - A.ring.radiusM - A.ring.tubeM; // hang under ledge
  const poleZOff = W / 2 + A.poles.faceOffsetM; // pole line from center
  const ringXOff = barLineX; // at the net's corner x positions
  const addRing = (x, z) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(A.ring.radiusM, A.ring.tubeM, 10, 24),
      materials.bronze
    );
    ring.rotation.y = Math.PI / 2; // hole axis along X (poles run E–W)
    ring.position.set(x, ringY, z);
    ring.castShadow = true;
    tag(ring, 'altarRing');
    altarGroup.add(ring);
    diagnostics.altar.ringsBuilt++;
  };
  addRing(cx - ringXOff, cz - poleZOff);
  addRing(cx + ringXOff, cz - poleZOff);
  addRing(cx - ringXOff, cz + poleZOff);
  addRing(cx + ringXOff, cz + poleZOff);

  // ------------------------------------------------------------------
  // Poles — acacia overlaid with bronze (27:6 — explicit; bronze is the
  // visible overlay surface). 2 poles, one per side, through that side's
  // two corner rings (27:7; count inferred). Length inferred (10 cubits:
  // extends 2.5 cubits past each altar end for carrying).
  // ------------------------------------------------------------------
  const addPole = (z) => {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(A.poles.radiusM, A.poles.radiusM, A.poles.lengthM, 10),
      materials.bronze
    );
    pole.rotation.z = Math.PI / 2; // axis along X (east–west)
    pole.position.set(cx, ringY, z);
    pole.castShadow = true;
    tag(pole, 'altarPole');
    altarGroup.add(pole);
    diagnostics.altar.polesBuilt++;
  };
  addPole(cz - poleZOff); // north side
  addPole(cz + poleZOff); // south side

  // ------------------------------------------------------------------
  // Utensils — pots, shovels, basins, forks, fire pans; ALL BRONZE
  // (27:3; 38:3 — explicit). Counts (2 each) and placement INFERRED: set
  // on the ground at the altar's EAST side (the approach side, toward the
  // gate where offerings arrive) — a scene choice, labeled.
  // ------------------------------------------------------------------
  const uCount = ALTAR.utensils;
  const eastFaceX = cx + L / 2;
  const utensilSpot = (i, zSpan) => ({
    x: eastFaceX + 0.45 + (i % 3) * 0.38,
    z: zSpan * (i % 2 === 0 ? -1 : 1) * (0.55 + Math.floor(i / 3) * 0.5),
  });

  const addUtensil = (mesh, x, z, kind, rotY = 0) => {
    mesh.position.set(x, mesh.position.y, z);
    mesh.rotation.y = rotY;
    mesh.castShadow = true;
    tag(mesh, 'altarUtensil');
    utensilsGroup.add(mesh);
    diagnostics.utensilsBuilt[kind]++;
  };

  // Pots (for receiving ashes — 27:3).
  for (let i = 0; i < uCount.pots; i++) {
    const s = utensilSpot(i, 1.0);
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.12, 0.24, 14),
      materials.bronze
    );
    pot.position.y = 0.12;
    addUtensil(pot, s.x, s.z, 'pots');
  }
  // Shovels (27:3): shaft + flat blade, laid on the ground (placement
  // inferred).
  for (let i = 0; i < uCount.shovels; i++) {
    const s = utensilSpot(i + 1, 0.8);
    const shovel = new THREE.Group();
    const shaft = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.03, 0.05),
      materials.bronze
    );
    shaft.position.set(0.36, 0.03, 0);
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.015, 0.2),
      materials.bronze
    );
    blade.position.set(-0.09, 0.02, 0);
    shovel.add(shaft, blade);
    shovel.position.set(s.x, 0, s.z);
    shovel.rotation.y = 0.6 + i * 1.9;
    shovel.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.userData.biblical = META.altarUtensil;
      }
    });
    utensilsGroup.add(shovel);
    diagnostics.utensilsBuilt.shovels++;
  }
  // Basins (altar utensil basins — 27:3; the PLURAL "basins" of the scope
  // wording, distinct from the single laver of 30:17).
  for (let i = 0; i < uCount.basins; i++) {
    const s = utensilSpot(i + 2, 1.2);
    const basin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.11, 0.07, 14),
      materials.bronze
    );
    basin.position.y = 0.035;
    addUtensil(basin, s.x, s.z, 'basins');
  }
  // Forks (fleshhooks — 27:3; Num 4:14): shaft + crosspiece, laid down.
  for (let i = 0; i < uCount.forks; i++) {
    const s = utensilSpot(i + 3, 0.6);
    const fork = new THREE.Group();
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.55, 8),
      materials.bronze
    );
    shaft.rotation.z = Math.PI / 2;
    shaft.position.set(0.275, 0.03, 0);
    const cross = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.02, 0.14),
      materials.bronze
    );
    cross.position.set(0.05, 0.03, 0);
    fork.add(shaft, cross);
    fork.position.set(s.x, 0, s.z);
    fork.rotation.y = -0.4 + i * 2.3;
    fork.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.userData.biblical = META.altarUtensil;
      }
    });
    utensilsGroup.add(fork);
    diagnostics.utensilsBuilt.forks++;
  }
  // Fire pans (27:3; Num 4:14): small bronze bowls.
  for (let i = 0; i < uCount.firepans; i++) {
    const s = utensilSpot(i + 4, 1.4);
    const pan = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.09, 0.09, 14),
      materials.bronze
    );
    pan.position.y = 0.045;
    addUtensil(pan, s.x, s.z, 'firepans');
  }

  // ------------------------------------------------------------------
  // Fire — kept burning on the altar (Lev 6:12–13 ESV — explicit). The
  // flame is an ANIMATED scene REPRESENTATION (inferred): a bed of glowing
  // coals in the altar's open top, shader-driven flame tongues that sway
  // and lick (simplex-noise vertex displacement + height color ramp),
  // rising sparks (GPU-animated points — no per-frame CPU work), and a
  // flickering point light. Everything lives in the named subgroup so
  // SceneManager.setAltarFireVisible() toggles them; the returned
  // updateFire(elapsed) is driven from the SceneManager render loop.
  // ------------------------------------------------------------------

  // Deterministic PRNG (mulberry32) — the coal/spark scatter is stable
  // across reloads and self-check runs.
  const rng = (() => {
    let s = 0x9e3779b9;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  })();

  const fireBaseY = H + 0.02; // flames/sparks rise from the coal bed

  // --- Coal bed: dark base disc + emissive coal chunks (grounds the fire
  // on the altar top instead of leaving cones suspended in the air) -------
  const coalBaseMat = new THREE.MeshStandardMaterial({
    color: 0x14100c,
    emissive: 0x30100a,
    emissiveIntensity: 0.5,
    roughness: 0.95,
  });
  const coalMat = new THREE.MeshStandardMaterial({
    color: 0x1c120c,
    emissive: 0xff3d00,
    emissiveIntensity: 0.9,
    roughness: 0.9,
  });
  const coalBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.8, 0.84, 0.06, 24),
    coalBaseMat
  );
  coalBase.position.set(cx, H - 0.01, cz);
  tag(coalBase, 'altarFire');
  fireGroup.add(coalBase);
  for (let i = 0; i < 14; i++) {
    const coal = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.05 + rng() * 0.06, 0),
      coalMat
    );
    const rad = 0.68 * Math.sqrt(rng());
    const ang = rng() * Math.PI * 2;
    coal.position.set(
      cx + Math.cos(ang) * rad,
      H + 0.03 + rng() * 0.05,
      cz + Math.sin(ang) * rad
    );
    coal.rotation.set(rng() * Math.PI, rng() * Math.PI, rng() * Math.PI);
    tag(coal, 'altarFire');
    fireGroup.add(coal);
  }

  // --- Flame tongues: lathed teardrop profiles, animated in the shader ---
  // Ashima 3D simplex noise (MIT — Ian McEwan, Asha Arts), vertex stage.
  const SNOISE_GLSL = `
    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
    vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
    float snoise(vec3 v) {
      const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
      const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
      vec3 i = floor(v + dot(v, C.yyy));
      vec3 x0 = v - i + dot(i, C.xxx);
      vec3 g = step(x0.yzx, x0.xyz);
      vec3 l = 1.0 - g;
      vec3 i1 = min(g.xyz, l.zxy);
      vec3 i2 = max(g.xyz, l.zxy);
      vec3 x1 = x0 - i1 + C.xxx;
      vec3 x2 = x0 - i2 + C.yyy;
      vec3 x3 = x0 - D.yyy;
      i = mod289(i);
      vec4 p = permute(permute(permute(
          i.z + vec4(0.0, i1.z, i2.z, 1.0))
        + i.y + vec4(0.0, i1.y, i2.y, 1.0))
        + i.x + vec4(0.0, i1.x, i2.x, 1.0));
      float n_ = 0.142857142857;
      vec3 ns = n_ * D.wyz - D.xzx;
      vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
      vec4 x_ = floor(j * ns.z);
      vec4 y_ = floor(j - 7.0 * x_);
      vec4 x = x_ * ns.x + ns.yyyy;
      vec4 y = y_ * ns.x + ns.yyyy;
      vec4 h = 1.0 - abs(x) - abs(y);
      vec4 b0 = vec4(x.xy, y.xy);
      vec4 b1 = vec4(x.zw, y.zw);
      vec4 s0 = floor(b0) * 2.0 + 1.0;
      vec4 s1 = floor(b1) * 2.0 + 1.0;
      vec4 sh = -step(h, vec4(0.0));
      vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
      vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
      vec3 p0 = vec3(a0.xy, h.x);
      vec3 p1 = vec3(a0.zw, h.y);
      vec3 p2 = vec3(a1.xy, h.z);
      vec3 p3 = vec3(a1.zw, h.w);
      vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
      p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
      vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
      m = m * m;
      return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
    }
  `;

  const FLAME_VERT = `
    uniform float uTime;
    uniform float uSeed;
    uniform float uHeight;
    varying float vH;
    varying vec3 vNormalV;
    varying vec3 vViewDir;
    ${SNOISE_GLSL}
    void main() {
      vH = clamp(position.y / uHeight, 0.0, 1.0);
      vec3 p = position;
      float t = uTime * 2.1 + uSeed * 19.0;
      // Lateral sway grows toward the tip (quadratic): licking motion.
      float sway = uHeight * 0.16 * vH * vH;
      p.x += snoise(vec3(p.x * 2.3, p.y * 1.6 - t * 0.8, uSeed)) * sway;
      p.z += snoise(vec3(p.z * 2.3 + 41.3, p.y * 1.6 - t * 0.8, uSeed + 7.7)) * sway;
      // Tip curl + slow breathing width.
      p.y += snoise(vec3(p.x * 3.1, p.y * 2.2 - t, uSeed + 3.3)) * uHeight * 0.05 * vH;
      float breathe = 1.0 + 0.09 * sin(t * 1.4 + uSeed * 6.0);
      p.xz *= mix(1.0, breathe, vH);
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      vNormalV = normalize(normalMatrix * normal);
      vViewDir = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }
  `;

  const FLAME_FRAG = `
    uniform float uTime;
    uniform float uSeed;
    varying float vH;
    varying vec3 vNormalV;
    varying vec3 vViewDir;
    void main() {
      // Height ramp: white-hot base → yellow-orange → deep red tip.
      vec3 col = mix(vec3(1.0, 0.93, 0.55), vec3(1.0, 0.55, 0.08),
                     smoothstep(0.0, 0.5, vH));
      col = mix(col, vec3(0.8, 0.12, 0.02), smoothstep(0.5, 1.0, vH));
      // Flicker modulation.
      col *= 0.9 + 0.1 * sin(uTime * 12.0 + uSeed * 40.0 + vH * 8.0);
      // Soft silhouette: faces seen at a grazing angle fade out.
      float facing = abs(dot(normalize(vNormalV), normalize(vViewDir)));
      float a = 0.55 + 0.45 * (1.0 - smoothstep(0.5, 1.0, vH));
      a *= smoothstep(0.0, 0.5, facing);
      a *= 0.85 + 0.15 * sin(uTime * 10.0 + uSeed * 23.0);
      gl_FragColor = vec4(col, a * 0.92);
    }
  `;

  // Teardrop flame profile (unit height), lathed and scaled per tongue.
  const FLAME_PROFILE = [
    [0.02, 0.0], [0.155, 0.06], [0.195, 0.18], [0.165, 0.38],
    [0.11, 0.58], [0.055, 0.76], [0.015, 0.92], [0.002, 1.0],
  ];
  const makeFlameGeometry = (rScale, hScale) =>
    new THREE.LatheGeometry(
      FLAME_PROFILE.map(([r, y]) => new THREE.Vector2(r * rScale, y * hScale)),
      20
    );

  // One central tongue + four offset ones (positions echo the old static
  // layout; heights/scales are scene choices). Each tongue gets its own
  // material clone (own uniforms: seed + height).
  const flameSpots = [
    { x: 0, z: 0, r: 1.0, h: 0.95 },
    { x: 0.35, z: 0.2, r: 0.62, h: 0.6 },
    { x: -0.3, z: 0.25, r: 0.58, h: 0.55 },
    { x: 0.15, z: -0.35, r: 0.66, h: 0.65 },
    { x: -0.25, z: -0.2, r: 0.5, h: 0.5 },
  ];
  const flameMaterials = [];
  flameSpots.forEach((s, i) => {
    const mat = new THREE.ShaderMaterial({
      vertexShader: FLAME_VERT,
      fragmentShader: FLAME_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uSeed: { value: i * 0.618 + 0.13 },
        uHeight: { value: s.h },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const flame = new THREE.Mesh(makeFlameGeometry(s.r, s.h), mat);
    flame.position.set(cx + s.x, fireBaseY, cz + s.z);
    tag(flame, 'altarFire');
    fireGroup.add(flame);
    flameMaterials.push(mat);
  });

  // --- Rising sparks: GPU-animated points (age = fract(time·speed+seed),
  // so the vertex shader does all the work — no per-frame CPU updates) ----
  const SPARK_COUNT = 90;
  const sparkPos = new Float32Array(SPARK_COUNT * 3);
  const sparkSeed = new Float32Array(SPARK_COUNT);
  const sparkSpeed = new Float32Array(SPARK_COUNT);
  const sparkSize = new Float32Array(SPARK_COUNT);
  for (let i = 0; i < SPARK_COUNT; i++) {
    const rad = 0.5 * Math.sqrt(rng());
    const ang = rng() * Math.PI * 2;
    sparkPos[i * 3] = Math.cos(ang) * rad;
    sparkPos[i * 3 + 1] = 0;
    sparkPos[i * 3 + 2] = Math.sin(ang) * rad;
    sparkSeed[i] = rng();
    sparkSpeed[i] = 0.25 + rng() * 0.3; // life cycles per second
    sparkSize[i] = 0.05 + rng() * 0.07; // world-ish units
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  sparkGeo.setAttribute('aSeed', new THREE.BufferAttribute(sparkSeed, 1));
  sparkGeo.setAttribute('aSpeed', new THREE.BufferAttribute(sparkSpeed, 1));
  sparkGeo.setAttribute('aSize', new THREE.BufferAttribute(sparkSize, 1));
  const sparkMat = new THREE.ShaderMaterial({
    vertexShader: `
      uniform float uTime;
      uniform float uScale;
      attribute float aSeed;
      attribute float aSpeed;
      attribute float aSize;
      varying float vAge;
      void main() {
        float age = fract(uTime * aSpeed + aSeed);
        vAge = age;
        vec3 p = position;
        p.y += age * (1.05 + aSeed * 0.85);
        float swirl = age * 6.28318 + aSeed * 40.0;
        p.x += sin(swirl) * 0.11 * age;
        p.z += cos(swirl * 0.9 + aSeed * 13.0) * 0.11 * age;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float px = aSize * (1.0 - age * 0.6) * uScale / max(1.0, -mv.z);
        gl_PointSize = clamp(px, 1.5, 60.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying float vAge;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float glow = smoothstep(0.5, 0.05, d);
        vec3 col = mix(vec3(1.0, 0.85, 0.35), vec3(1.0, 0.3, 0.05), vAge);
        float a = glow * smoothstep(0.0, 0.08, vAge) * (1.0 - vAge);
        gl_FragColor = vec4(col, a * 0.9);
      }
    `,
    uniforms: { uTime: { value: 0 }, uScale: { value: 700 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  sparks.position.set(cx, fireBaseY, cz);
  sparks.raycast = () => {}; // never intercept selection rays
  fireGroup.add(sparks);

  // --- Flickering light (animated in updateFire below) --------------------
  const fireLight = new THREE.PointLight(0xff8a3a, 6, 9, 2);
  fireLight.position.set(cx, H + 0.5, cz);
  fireLight.name = 'furnishings.altarFireLight';
  fireGroup.add(fireLight);

  // Per-frame animation driver — the SceneManager render loop calls this
  // with elapsed seconds. Cheap: uniform writes + a few trig terms, no
  // per-frame allocation. Skips entirely while the fire is toggled off.
  function updateFire(elapsed) {
    if (!fireGroup.visible) return;
    const t = elapsed;
    for (const m of flameMaterials) m.uniforms.uTime.value = t;
    sparkMat.uniforms.uTime.value = t;
    // Perspective point-size scale (viewport-dependent; cheap to refresh —
    // also picks up window resizes / DPR changes).
    sparkMat.uniforms.uScale.value =
      (window.innerHeight || 800) *
      Math.min(window.devicePixelRatio || 1, 2) *
      0.9;
    // Light flicker — layered incommensurate sines stand in for noise.
    const flick =
      0.55 * Math.sin(t * 9.3) +
      0.3 * Math.sin(t * 15.7 + 1.3) +
      0.15 * Math.sin(t * 23.1 + 4.2);
    fireLight.intensity = 6.5 + 2.4 * flick;
    fireLight.position.x = cx + 0.05 * Math.sin(t * 7.1);
    fireLight.position.z = cz + 0.05 * Math.cos(t * 8.3);
    // Coal glow breathes with the flicker.
    coalMat.emissiveIntensity =
      0.85 +
      0.3 *
        (0.5 + 0.5 * Math.sin(t * 3.7 + 1.0)) *
        (0.6 + 0.4 * (flick * 0.5 + 0.5));
  }

  // ------------------------------------------------------------------
  // Basin (laver) — ONE bronze bowl + ONE bronze foot (30:17–21; 38:8 —
  // explicit, singular). Dimensions NOT given — DISPUTED (U-10 / KI-4);
  // placeholder proportions from later tradition, labeled inferred.
  // Placement: on the court axis between the tent door and the altar
  // (40:30 — explicit relation); exact midpoint inferred (U-5).
  // ------------------------------------------------------------------
  const lavR = LAVER.radiusM; // 0.3429 (placeholder)
  const lavH = LAVER.heightM; // 0.6858 (placeholder)
  const standH = lavH * 0.55;
  const bowlH = lavH - standH;
  const standMat = materials.bronze;

  // Foot (bronze — explicit, 38:8) + tapered stem.
  const foot = new THREE.Mesh(
    new THREE.CylinderGeometry(lavR * 0.72, lavR * 0.82, lavH * 0.1, 16),
    standMat
  );
  foot.position.set(LAVER.center.x, lavH * 0.05, LAVER.center.z);
  foot.castShadow = true;
  foot.receiveShadow = true;
  tag(foot, 'laverStand');
  laverGroup.add(foot);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(lavR * 0.32, lavR * 0.5, standH - lavH * 0.1, 12),
    standMat
  );
  stem.position.set(
    LAVER.center.x,
    lavH * 0.1 + (standH - lavH * 0.1) / 2,
    LAVER.center.z
  );
  stem.castShadow = true;
  tag(stem, 'laverStand');
  laverGroup.add(stem);

  // Bowl — lathe profile, double-sided clone so the interior renders.
  const bowlMat = materials.bronze.clone();
  bowlMat.side = THREE.DoubleSide;
  const profile = [
    new THREE.Vector2(lavR * 0.1, 0),
    new THREE.Vector2(lavR * 0.48, bowlH * 0.06),
    new THREE.Vector2(lavR * 0.82, bowlH * 0.5),
    new THREE.Vector2(lavR, bowlH),
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(profile, 24), bowlMat);
  bowl.position.set(LAVER.center.x, standH, LAVER.center.z);
  bowl.castShadow = true;
  tag(bowl, 'laverBowl');
  laverGroup.add(bowl);

  // Water surface — implied by the washing function (30:18–21); the
  // visible surface is a scene representation (inferred).
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x1e5f74,
    roughness: 0.1,
    metalness: 0,
    transparent: true,
    opacity: 0.8,
  });
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(lavR - 0.03, 24),
    waterMat
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(LAVER.center.x, standH + bowlH - 0.05, LAVER.center.z);
  tag(water, 'laverWater');
  laverGroup.add(water);

  diagnostics.laver.count = 1;
  diagnostics.laver.bowlRimRadiusM = lavR;
  diagnostics.laver.totalHeightM = lavH;
  diagnostics.laver.standHeightM = standH;

  // ------------------------------------------------------------------
  // Door clearance report (for T10 collision work). NO thresholds asserted
  // — geometry facts only. Note the axis relation: the laver stands
  // BETWEEN the tabernacle door and the altar (40:30 — explicit), i.e.
  // EAST of the tent door and WEST of the altar / court gate.
  // ------------------------------------------------------------------
  const doorPlaneX = TENT_ANCHORS.eastFaceX; // -6.858
  const altarNearFaceX = cx - L / 2; // -4.572 = door plane + 5-cubit walkway
  const laverWestEdge = LAVER.center.x - lavR;
  const laverEastEdge = LAVER.center.x + lavR;
  diagnostics.door = {
    doorPlaneX,
    laverCenterX: LAVER.center.x,
    laverRadiusM: lavR,
    altarNearFaceX,
    laverToDoorGapM: laverWestEdge - doorPlaneX,
    laverToAltarGapM: altarNearFaceX - laverEastEdge,
    walkwayDoorToAltarM: altarNearFaceX - doorPlaneX, // 5 cubits — derived
    note: 'Laver on the court axis between the tabernacle door and the altar (40:30, explicit relation; exact midpoint inferred, U-5). Gaps reported for T10 collision work; no threshold asserted.',
  };

  // ------------------------------------------------------------------
  // Layout verification: built counts/dims vs layout.js constants. Honest
  // check — every value compared against the central module.
  // ------------------------------------------------------------------
  const a = diagnostics.altar;
  const u = diagnostics.utensilsBuilt;
  const lv = diagnostics.laver;
  const eps = 1e-9;
  diagnostics.matchesLayout =
    a.boardsBuilt === 4 &&
    a.hornsBuilt === 4 && // explicit (27:2; 38:2)
    a.ringsBuilt === 4 && // explicit (27:4)
    a.polesBuilt === 2 && // inferred pair-per-side (27:7)
    a.ledgeBuilt === true &&
    a.footprintM.x === L &&
    a.footprintM.z === W &&
    a.bodyHeightM === H &&
    Math.abs(a.hornTopM - (H + A.hornHeightM)) < eps &&
    u.pots === ALTAR.utensils.pots &&
    u.shovels === ALTAR.utensils.shovels &&
    u.basins === ALTAR.utensils.basins &&
    u.forks === ALTAR.utensils.forks &&
    u.firepans === ALTAR.utensils.firepans &&
    lv.count === 1 && // explicit singular (30:17; 38:8)
    lv.bowlRimRadiusM === LAVER.radiusM &&
    Math.abs(lv.totalHeightM - LAVER.heightM) < eps &&
    // Altar near face = door plane + 5-cubit walkway (U-5, derived):
    Math.abs(altarNearFaceX - (doorPlaneX + cubits(5))) < eps;

  return { group, diagnostics, updateFire };
}
