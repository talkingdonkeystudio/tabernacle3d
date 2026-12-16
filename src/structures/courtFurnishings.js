// ============================================================================
// Court furnishings (T06; T19 altar rebuild) — the bronze altar of burnt
// offering and the bronze basin (laver). Exodus 27:1–8; 30:17–21; 38:1–8;
// 40:6, 30; Leviticus 6.
// ----------------------------------------------------------------------------
// Builds:
//   * Altar: 5 × 5 × 3 cubits, square (27:1; 38:1 — explicit), hollow "with
//     boards" (27:8; 38:7 — explicit), bronze-overlay (27:2; 38:2 — explicit).
//   * 4 horns at the four corners, "of one piece with it" (27:2; 38:2 —
//     explicit). Height/shape NOT stated: 1-cubit horns per rabbinic
//     TRADITION, square feet flush with the corners rounding into round
//     tapered horns that lean outward (dims inferred; U-10).
//   * Ledge (karkov, 27:5 names it as the net's landmark): a frame below the
//     rim, top face 2.25c up (tradition); dimensions NOT stated — inferred.
//   * Bronze network grating (27:4; 38:4 — explicit): a diagonal lattice
//     hung from the ledge's outer edge down to halfway up the altar (27:5 —
//     position explicit), with 4 bronze rings at its four corners (27:4 —
//     explicit) on the pole lines; bar size/pitch inferred.
//   * 2 carrying poles, acacia overlaid with bronze (27:6 — explicit),
//     through the rings "on the two sides" when carried (27:7 — explicit;
//     pole COUNT inferred: plural + one pair per side). The acacia core
//     shows at the ends.
//   * Hearth + top grate (NOT in the text — inferred scene structure): an
//     ember bed (earth fill 0.9c below the rim — tradition) under a cast
//     bronze grate 0.18c below the rim, for the explicit perpetual fire.
//   * Utensils: pots, shovels, basins, forks, fire pans — ALL BRONZE
//     (27:3; 38:3 — explicit; Num 4:14 lists the same set). Counts and
//     placement NOT stated — inferred scene choices (2 of each, ground at
//     the altar's EAST side). Shapes: lathe profiles from the reference
//     reconstruction (traditional forms, inferred).
//   * Fire: kept burning on the altar (Lev 6:12–13 ESV — perpetual fire is
//     explicit; Lev 6 now in docs/source-verses/, fetched 2026-12-14 in the
//     T13 source sweep). T19: the flame is the reference project's fire
//     chain (src/scene/fire*.js + altarFire.js): a raymarched flame volume
//     rising through the grate over the ember bed, sparks/embers/ash/smoke
//     and a flickering shadow-casting light — driven per frame by the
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
// ----------------------------------------------------------------------------
// T19 port divergences from the reference (documented):
//   * ESV counts win: 4 horns / 4 rings / 2 poles as before; the reference
//     geometry (square-foot horns, ledge, diagonal net, grate + hearth,
//     acacia-cored poles, lathe utensils) is ported around them.
//   * Horn height adopts the reference's traditional 1c (rabbinic tradition)
//     replacing this project's earlier 0.5c inferred value (lampstand
//     precedent, U-10).
//   * The wear/blood/bounce shaders patch a BUILDER-LOCAL bronze clone (the
//     reference patches its shared BRONZE_PLATED) so no other object is
//     affected (ark precedent).
//   * The reference's cubit-mode plate texture on the horns/walls is not
//     ported (this project's materials are untextured; constant UVs).
//   * The ember bed's earth texture (EARTH.map) is replaced by a generated
//     mottle texture (materials are untextured here).
//   * Colliders stay the declared body footprint: the ledge, net and poles
//     are non-colliding decorative extensions (project convention; the T10
//     walk route is unchanged).
// ============================================================================

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { cubits, ALTAR, LAVER, TENT_ANCHORS } from '../config/layout.js';
import { part, boxPart, merge } from './arkParts.js';
import { createAltarFire } from '../scene/altarFire.js';
import { addBronzeWear, addAltarBlood, addFireBounce } from '../materials/metalWear.js';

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
      latticeBars: 0, // diagonal lattice bars (count; bar size/pitch inferred)
      latticeRails: 0, // frame rails + corner posts + stays
      ringsBuilt: 0, // 4 bronze rings at the net's corners (27:4) — explicit
      polesBuilt: 0, // 2 (27:6–7; count inferred from plural + pair-per-side)
      footprintM: { x: 0, z: 0 },
      bodyHeightM: 0,
      hornTopM: 0, // MEASURED from the merged horn geometry (float32)
      hearth: null, // { grateTopM, bedM, innerM } — facts (inferred structure)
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
      note: 'The ledge is named explicitly as the landmark the bronze net is set under (27:5), but its dimensions and shape are NOT stated: the frame below the rim (top face 2.25 cubits up, per tradition) is a traditional reconstruction.',
    },
    altarHorn: {
      label: 'Altar horn',
      id: 'altarHorn',
      refs: ['Ex 27:2', 'Ex 38:2'],
      certainty: 'explicit',
      note: 'Four horns on the four corners, "of one piece with it" (27:2; 38:2, explicit). Height and shape are NOT stated: 1-cubit horns per rabbinic TRADITION, square feet flush with the corners rounding into round tapered horns that lean outward (dims inferred; U-10).',
    },
    altarLattice: {
      label: 'Bronze grating',
      id: 'altarGrating',
      refs: ['Ex 27:4', 'Ex 27:5', 'Ex 38:4'],
      certainty: 'explicit',
      note: 'Bronze grating: "a network of bronze", set under the ledge so the net extends halfway down the altar (27:4–5; 38:4, explicit — the halfway position and the ledge landmark are explicit). Rendered as a diagonal lattice; bar size and pitch are inferred.',
    },
    altarRing: {
      label: 'Altar ring',
      id: 'altarRing',
      refs: ['Ex 27:4', 'Ex 27:7'],
      certainty: 'explicit',
      note: 'Four bronze rings at the net\'s four corners (27:4, explicit). Exact offsets are not stated: rings modeled at the net\'s mid-height on the pole lines so the poles pass through them (27:7); offsets inferred.',
    },
    altarPole: {
      label: 'Altar pole',
      id: 'altarPole',
      refs: ['Ex 27:6', 'Ex 27:7', 'Num 4:8'],
      certainty: 'explicit',
      note: 'Poles of acacia wood overlaid with bronze (27:6, explicit), put through the rings so the poles are on the two sides when carried (27:7, explicit; Num 4:8 confirms carrying). The acacia core shows at the ends. Pole radius, overhang and the count of 2 (one pair per side) are inferred.',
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
      note: 'Fire kindled on the altar and kept burning continuously is explicit (Lev 6:12–13 ESV). The flame is an animated scene representation (inferred): a raymarched flame volume rising through a cast grate over an ember bed, with sparks, embers, ash, smoke and flickering light. The grate and hearth are NOT in the text — inferred structure (toggleable for inspection).',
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
  const t = A.boardThicknessM; // 0.16002 (inferred)

  // ------------------------------------------------------------------
  // The altar is built in its LOCAL frame (origin on the floor at the
  // altar's center, like the reference); each merged mesh is then placed
  // at (cx, 0, cz). The wear shaders mask in world space via modelMatrix.
  // ------------------------------------------------------------------

  // --- Body: 4 bronze-overlaid walls, hollow with an open top -----------
  // (27:1–2, 8; 38:1–2, 7). Boards' OUTER faces flush with the 5 × 5-cubit
  // footprint; N/S boards span the full length, E/W boards fit between them
  // (corner joinery not described — scene choice, noted).
  const boardParts = [
    boxPart(L, H, t, [0, H / 2, -(W - t) / 2]),
    boxPart(L, H, t, [0, H / 2, (W - t) / 2]),
    boxPart(t, H, W - 2 * t, [-(L - t) / 2, H / 2, 0]),
    boxPart(t, H, W - 2 * t, [(L - t) / 2, H / 2, 0]),
  ];
  diagnostics.altar.boardsBuilt = boardParts.length;
  diagnostics.altar.footprintM = { x: L, z: W };
  diagnostics.altar.bodyHeightM = H;

  // --- Horns: tapered, outward-curving, square feet flush with the
  // corners (27:2; 38:2 — "of one piece"; dims TRADITION/inferred, U-10).
  // Ported from the reference: the upper horn is a round tube along a curve;
  // toward the bottom its cross-section morphs into a square whose two outer
  // faces are flush with the altar's outer walls, so the horn grows out of
  // the corner as one cast piece. Own mesh so they don't cast shadows: the
  // real fire is a broad source whose flames rise above the horns, so their
  // shadows would be very soft, not the long hard wedges a point light
  // throws across the courtyard.
  const hornGeometry = (sx, sz) => {
    const hh = A.hornHeightM;
    const out = A.hornOutwardM;
    const outDir = new THREE.Vector3(sx, 0, sz).normalize();
    const pts = [[0, 0], [0.05, 0.4], [0.35, 0.75], [1, 1]].map(
      ([o, h]) => new THREE.Vector3(outDir.x * o * out, h * hh, outDir.z * o * out),
    );
    const curve = new THREE.CatmullRomCurve3(pts);
    const ts = 24, rs = 32; // rs divisible by 8 so ring vertices land on the square's corners
    const rBase = A.hornBaseRadiusM, rTip = A.hornTipRadiusM;
    // Square foot: outer faces on the outer walls (half a wall thickness out
    // from the corner center), side = the horn's base diameter, so it
    // overhangs the rim inward a little.
    const half = rBase, outer = t / 2;
    const sqC = new THREE.Vector3(sx * (outer - half), 0, sz * (outer - half));
    const f = A.hornFootFrac; // fraction of the horn over which the square foot rounds into the horn
    const c = new THREE.Vector3(), tan = new THREE.Vector3(), v = new THREE.Vector3(), sq = new THREE.Vector3();
    const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    const pos = [];
    for (let i = 0; i <= ts; i++) {
      const tt = i / ts;
      curve.getPointAt(tt, c);
      curve.getTangentAt(tt, tan);
      q.setFromUnitVectors(up, tan);
      const r = THREE.MathUtils.lerp(rBase, rTip, Math.pow(tt, 1.4)); // stays stout, then rounds off
      const w = 1 - THREE.MathUtils.smoothstep(tt, 0, f); // 1 = square foot, 0 = round horn
      for (let j = 0; j <= rs; j++) {
        const a = (j / rs) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        v.set(ca * r, 0, sa * r).applyQuaternion(q).add(c);
        if (w > 0) {
          const k = half / Math.max(Math.abs(ca), Math.abs(sa));
          sq.set(sqC.x + ca * k, c.y, sqC.z + sa * k);
          v.lerp(sq, w);
        }
        pos.push(v.x, v.y, v.z);
      }
    }
    const idx = [];
    for (let i = 0; i < ts; i++) {
      // j < rs: the seam column (j = rs) duplicates column 0 geometrically,
      // so the rs quads per ring tile the full turn (j = rs would wrap into
      // the NEXT ring's vertices — and out of range on the last ring).
      for (let j = 0; j < rs; j++) {
        const a = i * (rs + 1) + j, b = a + rs + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    // Weld the normals along the ring seam (first and last vertex of each ring coincide).
    const n = g.attributes.normal;
    for (let i = 0; i <= ts; i++) {
      const a = i * (rs + 1), b = a + rs;
      v.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
      n.setXYZ(a, v.x, v.y, v.z);
      n.setXYZ(b, v.x, v.y, v.z);
    }
    // Bottom cap (the foot overhangs the hollow, so it can be seen from inside).
    const cap = new THREE.PlaneGeometry(2 * half, 2 * half).rotateX(Math.PI / 2).translate(sqC.x, 0, sqC.z);
    return [g, cap, new THREE.SphereGeometry(rTip, 8, 6).translate(pts[3].x, pts[3].y, pts[3].z)];
  };
  const hornParts = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      for (const g of hornGeometry(sx, sz)) {
        hornParts.push(part(g, { pos: [sx * (L - t) / 2, H - 0.005, sz * (W - t) / 2] }));
      }
    }
  }
  const hornGeo = merge(hornParts);
  hornGeo.computeBoundingBox();
  diagnostics.altar.hornsBuilt = 4;
  diagnostics.altar.hornTopM = hornGeo.boundingBox.max.y; // MEASURED (float32)

  // --- Ledge (karkov): a frame around the altar below the rim (27:5 names
  // it; dims TRADITION/inferred).
  const proj = A.ledge.projectionM, lt = A.ledge.thicknessM;
  const ly = A.ledge.topM - lt / 2;
  const oL = L + 2 * proj, oW = W + 2 * proj;
  const ledgeParts = [
    boxPart(oL, lt, proj, [0, ly, -(W + proj) / 2]),
    boxPart(oL, lt, proj, [0, ly, (W + proj) / 2]),
    boxPart(proj, lt, W, [-(L + proj) / 2, ly, 0]),
    boxPart(proj, lt, W, [(L + proj) / 2, ly, 0]),
  ];
  diagnostics.altar.ledgeBuilt = true;

  // --- Bronze network grating: hangs from the ledge's outer edge down to
  // halfway up the altar (27:5 — explicit). Diagonal lattice (bar size/pitch
  // inferred) in a frame of top/bottom rails, corner posts and stays tying
  // the net back to the walls at the bottom corners.
  const gr = A.grating;
  const bar = gr.barSizeM;
  const gHalf = L / 2 + proj - bar / 2; // grating plane distance from the center (square footprint)
  const gTop = A.ledge.topM - lt, gBot = gr.bottomM;
  const gw = 2 * gHalf, gh = gTop - gBot;
  const gRail = bar * 1.8;
  const gratingParts = [];
  let railsBuilt = 0;
  // Frame: top & bottom rails and four corner posts.
  for (const yy of [gTop - gRail / 2, gBot + gRail / 2]) {
    gratingParts.push(boxPart(2 * gHalf + gRail, gRail, gRail, [0, yy, gHalf]));
    gratingParts.push(boxPart(2 * gHalf + gRail, gRail, gRail, [0, yy, -gHalf]));
    gratingParts.push(boxPart(gRail, gRail, 2 * gHalf, [gHalf, yy, 0]));
    gratingParts.push(boxPart(gRail, gRail, 2 * gHalf, [-gHalf, yy, 0]));
    railsBuilt += 4;
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      gratingParts.push(boxPart(gRail, gh, gRail, [sx * gHalf, gBot + gh / 2, sz * gHalf]));
      // Stays tying the net back to the altar wall at the bottom corners.
      gratingParts.push(boxPart(proj, bar, bar, [sx * (L / 2 + proj / 2), gBot + gRail, sz * (W / 2 - t / 2)]));
      gratingParts.push(boxPart(bar, bar, proj, [sx * (L / 2 - t / 2), gBot + gRail, sz * (W / 2 + proj / 2)]));
      railsBuilt += 3;
    }
  }
  // Diagonal lattice on each side (local frame: width along x, normal +z).
  const gratingSide = (w, h, yaw, y0) => {
    const parts = [];
    const add = (len, ang, cu, cv, nOff) => {
      const g = new THREE.BoxGeometry(len, bar, bar);
      g.rotateZ(ang);
      g.translate(cu - w / 2, y0 + cv, gHalf + nOff);
      g.rotateY(yaw);
      parts.push(part(g));
    };
    const r2 = Math.SQRT2;
    for (let c = -h; c <= w; c += gr.spacingM) {
      // y = x - c  (rising)
      const a0 = Math.max(0, c), a1 = Math.min(w, c + h);
      if (a1 - a0 > bar) add((a1 - a0) * r2, Math.PI / 4, (a0 + a1) / 2, (a0 - c + a1 - c) / 2, bar / 2);
    }
    for (let c = 0; c <= w + h; c += gr.spacingM) {
      // y = c - x  (falling)
      const a0 = Math.max(0, c - h), a1 = Math.min(w, c);
      if (a1 - a0 > bar) add((a1 - a0) * r2, -Math.PI / 4, (a0 + a1) / 2, (c - a0 + c - a1) / 2, -bar / 2);
    }
    return parts;
  };
  const innerH = gh - 2 * gRail;
  for (const yaw of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const side = gratingSide(gw - gRail, innerH, yaw, gBot + gRail);
    gratingParts.push(...side);
  }
  diagnostics.altar.latticeRails = railsBuilt;
  diagnostics.altar.latticeBars = gratingParts.length - railsBuilt;

  // --- Rings: 4 bronze at the grating's corners (27:4 — explicit), at the
  // net's mid-height on the pole lines, with two poles (E–W, on the north
  // and south sides) through them (27:6–7). The acacia core shows at both
  // ends of the bronze overlay.
  const ringR = A.ring.radiusM, ringTube = A.ring.tubeM, poleR = A.poles.radiusM;
  const ry = (gBot + gTop) / 2;
  const poleHalf = gHalf + A.poles.overhangM;
  const poleZ = gHalf + ringR; // distance of each pole from the altar's E-W axis
  const ringParts = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      ringParts.push(
        part(new THREE.TorusGeometry(ringR, ringTube, 8, 24).rotateY(Math.PI / 2), {
          pos: [sx * gHalf, ry, sz * poleZ],
        }),
      );
    }
  }
  diagnostics.altar.ringsBuilt = ringParts.length;
  const poleParts = [];
  const coreParts = [];
  for (const sz of [-1, 1]) {
    const shell = new THREE.CylinderGeometry(poleR, poleR, 2 * poleHalf, 14, 1, true).rotateZ(Math.PI / 2);
    poleParts.push(part(shell, { pos: [0, ry, sz * poleZ] }));
    // Acacia core, showing at both ends of the bronze overlay.
    coreParts.push(
      new THREE.CylinderGeometry(poleR * 0.8, poleR * 0.8, 2 * poleHalf + 0.006, 10)
        .rotateZ(Math.PI / 2)
        .translate(0, ry, sz * poleZ),
    );
  }
  diagnostics.altar.polesBuilt = poleParts.length;

  // --- Hearth + grate (NOT in the text — inferred structure for the
  // explicit perpetual fire, Lev 6:12–13). Earth fill 0.9c below the rim
  // (tradition), slightly uneven; the ember bed glows through the grate.
  const hy = H - A.hearth.dropM;
  const inner = L - 2 * t;
  const hearthGeo = new THREE.PlaneGeometry(inner, inner, 14, 14).rotateX(-Math.PI / 2);
  const hp = hearthGeo.attributes.position, huv = hearthGeo.attributes.uv;
  for (let i = 0; i < hp.count; i++) {
    const x = hp.getX(i), z = hp.getZ(i);
    hp.setY(i, hy + 0.012 * Math.sin(x * 23.0) * Math.cos(z * 19.0) + 0.008 * Math.sin((x + z) * 41.0));
    huv.setXY(i, huv.getX(i) * 3, huv.getY(i) * 3);
  }
  hearthGeo.computeVertexNormals();
  // Procedural mottle for the bed (map + emissiveMap): the reference carries
  // an earth texture (EARTH.map); this project's materials are untextured,
  // so the mottling is generated here (deterministic, tileable, no draws).
  const emberMottleTexture = () => {
    const N = 32;
    const data = new Uint8Array(N * N * 4);
    const T2 = Math.PI * 2;
    for (let z = 0; z < N; z++) {
      for (let x = 0; x < N; x++) {
        const v =
          0.55 +
          0.2 * Math.sin((T2 * 2 * x) / N + Math.sin((T2 * 3 * z) / N) * 1.7) +
          0.14 * Math.sin((T2 * 3 * z) / N + Math.sin((T2 * 2 * x) / N + 2.0) * 1.3) +
          0.08 * Math.sin((T2 * (x + z)) / N + 0.7);
        const g = Math.round(THREE.MathUtils.clamp(v, 0, 1) * 255);
        const i = (z * N + x) * 4;
        data[i] = g;
        data[i + 1] = g;
        data[i + 2] = g;
        data[i + 3] = 255;
      }
    }
    const tex = new THREE.DataTexture(data, N, N);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = tex.minFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  };
  const emberTex = emberMottleTexture();
  const hearthMat = new THREE.MeshStandardMaterial({
    name: 'altar-ember-bed',
    map: emberTex,
    color: 0x3a2a20,
    emissive: 0xff4a10,
    emissiveMap: emberTex,
    emissiveIntensity: 1.6,
    roughness: 1,
  });

  // Gradient for the grate's heat glow: uv.x = heat (0 cold .. 1 glowing), sRGB.
  const heatRamp = () => {
    const stops = [[0, 0, 0], [0, 0, 0], [26, 3, 0], [90, 14, 2], [190, 52, 8], [255, 120, 34]];
    const data = new Uint8Array(stops.length * 4);
    stops.forEach((s, i) => data.set([...s, 255], i * 4));
    const t = new THREE.DataTexture(data, stops.length, 1);
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = t.minFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    return t;
  };

  // Heavy cast bronze grate filling the hollow at the top of the altar: a
  // perimeter frame and a lattice of deep square bars (one piece). Heat is
  // baked per vertex: soot/heat tint in the colors, a glow (uv.x into the
  // heat ramp) on the bars' undersides and lower sides, which face the
  // ember bed. (Ported from the reference.)
  const grateGeometry = (innerSide, top) => {
    const b = A.hearth.grateBarM, d = A.hearth.grateDepthM;
    const n = Math.max(2, Math.round(innerSide / A.hearth.gratePitchM));
    const p = Array.from({ length: n + 1 }, (_, i) => THREE.MathUtils.lerp(-innerSide / 2 + b / 2, innerSide / 2 - b / 2, i / n));
    const y = top - d / 2;
    const boxes = [];
    for (const z of p) boxes.push(new THREE.BoxGeometry(innerSide, d, b).translate(0, y, z)); // long bars (E-W)
    for (const x of p) {
      for (let k = 0; k < n; k++) {
        const z0 = p[k] + b / 2, z1 = p[k + 1] - b / 2;
        boxes.push(new THREE.BoxGeometry(b, d * 0.92, z1 - z0).translate(x, y + d * 0.04, (z0 + z1) / 2));
      }
    }
    const g = mergeGeometries(boxes.map((x) => x.toNonIndexed()));
    boxes.forEach((x) => x.dispose());
    const pos = g.attributes.position, nor = g.attributes.normal;
    const uv = new Float32Array(pos.count * 2), col = new Float32Array(pos.count * 3);
    const soot = new THREE.Color(0.16, 0.13, 0.11), tint = new THREE.Color(0.34, 0.24, 0.3), cast = new THREE.Color(0.7, 0.56, 0.42);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), yy = pos.getY(i), z = pos.getZ(i), ny = nor.getY(i);
      const radial = Math.min(1, Math.hypot(x, z) / (innerSide * 0.62));
      const low = THREE.MathUtils.clamp((top - yy) / d, 0, 1); // 0 at the top face, 1 at the bottom
      let heat;
      if (ny > 0.5) heat = 0.28 * (1 - radial) ** 2; // top: barely warm in the middle
      else if (ny < -0.5) heat = 0.95 - 0.35 * radial; // underside, over the coals
      else heat = (0.15 + 0.75 * low * low) * (1 - 0.4 * radial); // sides: hotter low down
      uv[i * 2] = 0.04 + 0.92 * heat;
      uv[i * 2 + 1] = 0.5;
      // Albedo: sooty and heat-tinted toward the middle, browner cast bronze at the frame.
      c.copy(cast).lerp(soot, 0.55 + 0.35 * (1 - radial)).lerp(tint, 0.35 * (1 - radial) * (ny > 0.5 ? 1 : 0.3));
      c.toArray(col, i * 3);
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  };
  const grateTop = H - A.hearth.grateDropM;
  const grateGeo = grateGeometry(inner, grateTop);
  const grateMat = new THREE.MeshStandardMaterial({
    name: 'bronze-grate',
    color: 0x34261a,
    vertexColors: true,
    roughness: 0.8,
    metalness: 0.5,
    emissive: 0xffffff,
    emissiveMap: heatRamp(),
    emissiveIntensity: 2.4,
  });

  // --- The fire (T19: the reference's fire chain). World-space hearth info
  // for the fire: center, grate top (the fire's base), the ember bed's
  // height, the hollow's inner side, and the grate's bars for the flames to
  // cut. The whole fire lives in the named toggle group; the returned
  // updateFire(elapsed) is driven from the SceneManager render loop.
  const gb = A.hearth.grateBarM;
  const gn = Math.max(2, Math.round(inner / A.hearth.gratePitchM));
  const grateInfo = { depth: A.hearth.grateDepthM, bar: gb, pitch: (inner - gb) / gn, origin: -inner / 2 + gb / 2, half: inner / 2 };
  const altarFire = createAltarFire({
    x: cx, y: grateTop, bedY: hy, z: cz, size: inner, grate: grateInfo,
  });
  fireGroup.add(altarFire);
  // Tag the fire's meshes for the part panels; the flame volume and the
  // particle quads are see-through effects — they must not intercept
  // selection rays (mirrors the old sparks.raycast = () => {} convention).
  altarFire.traverse((o) => {
    if (o.isMesh) {
      o.userData.biblical = META.altarFire;
      if (o.name === 'fire-flames' || o.name === 'fire-particles') o.raycast = () => {};
    }
  });
  diagnostics.altar.hearth = { grateTopM: grateTop, bedM: hy, innerM: inner };

  // --- Bronze material: a BUILDER-LOCAL clone (the reference patches its
  // shared material; this project patches only the altar's own copy — ark
  // precedent). Hammered, edge-worn plating, sooted toward the top of the
  // walls and the horns, blood on the lower walls and horns (Lev 1:5, 4:25,
  // 30 — the ritual is explicit; the staining is a scene representation),
  // and the fire's bounce light on the sand-side walls (flicker via the
  // fire's shared uLevel uniform).
  const bronzeMat = materials.bronze.clone();
  bronzeMat.name = 'altar-bronze';
  const altarCenter = new THREE.Vector3(cx, 0, cz);
  addBronzeWear(bronzeMat, {
    strength: 0.02,
    soot: {
      center: altarCenter,
      radius: [L / 2 + 0.2, L / 2 + 0.75],
      height: [H * 0.5, H + 0.05],
    },
  });
  addAltarBlood(bronzeMat, { center: altarCenter, half: L / 2, height: H });
  addFireBounce(bronzeMat, {
    center: altarCenter,
    inner: 1.0,
    outer: 4.0,
    height: 2.4,
    strength: 2.6,
    level: altarFire.userData.fire.uniforms.uLevel,
  });
  // The fire light sits inside the walls' outline: render the walls'
  // light-facing (inner) faces into the shadow map too, so the depth at the
  // wall foot isn't equal to the sand's (that coincidence leaked a thin
  // bright line along the base).
  bronzeMat.shadowSide = THREE.DoubleSide;

  // --- Merged meshes per part kind (project convention: merged geometry,
  // the whole mesh tagged for the T11 panels; mostHolyPlace precedent).
  const addMerged = (geo, mat, name, tagKey, { cast = true, receive = true } = {}) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = name;
    mesh.position.set(cx, 0, cz);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    tag(mesh, tagKey);
    altarGroup.add(mesh);
    return mesh;
  };
  addMerged(merge(boardParts), bronzeMat, 'altar-boards', 'altarBoard');
  addMerged(merge(ledgeParts), bronzeMat, 'altar-ledge', 'altarLedge');
  addMerged(hornGeo, bronzeMat, 'altar-horns', 'altarHorn', { cast: false });
  addMerged(merge(gratingParts), bronzeMat, 'altar-grating', 'altarLattice');
  addMerged(merge(ringParts), bronzeMat, 'altar-rings', 'altarRing');
  addMerged(merge(poleParts), bronzeMat, 'altar-poles', 'altarPole');
  addMerged(merge(coreParts), materials.acaciaWood, 'altar-pole-cores', 'altarPole', { cast: false, receive: false });
  // Hearth + grate: receive only (the walls already shadow everything below
  // the rim; the grate is not a shadow caster — reference).
  const hearthMesh = new THREE.Mesh(hearthGeo, hearthMat);
  hearthMesh.name = 'altar-hearth';
  hearthMesh.position.set(cx, 0, cz);
  hearthMesh.receiveShadow = true;
  tag(hearthMesh, 'altarFire');
  altarGroup.add(hearthMesh);
  const grateMesh = new THREE.Mesh(grateGeo, grateMat);
  grateMesh.name = 'altar-grate';
  grateMesh.position.set(cx, 0, cz);
  grateMesh.receiveShadow = true;
  tag(grateMesh, 'altarFire');
  altarGroup.add(grateMesh);

  // --- Utensils — pots, shovels, basins, forks, fire pans; ALL BRONZE
  // (27:3; 38:3 — explicit). Counts (2 each) and placement INFERRED: set
  // on the ground at the altar's EAST side (the approach side, toward the
  // gate where offerings arrive) — a scene choice, labeled. Shapes: lathe
  // profiles ported from the reference (traditional forms, inferred; the
  // reference places them south of the altar — this project keeps its
  // east-side placement).
  const lathe = (profile, segments = 24) =>
    new THREE.LatheGeometry(
      profile.map(([r, y]) => new THREE.Vector2(cubits(r), cubits(y))),
      segments,
    );
  const eastFaceX = cx + L / 2;
  const addUtensil = (geos, x, z, kind, rotY = 0) => {
    const mesh = new THREE.Mesh(
      merge(geos.map((g) => part(g, { rot: [0, rotY, 0] }))),
      bronzeMat,
    );
    mesh.position.set(x, 0, z);
    mesh.castShadow = true;
    tag(mesh, 'altarUtensil');
    utensilsGroup.add(mesh);
    diagnostics.utensilsBuilt[kind]++;
  };
  // Pots (for receiving ashes — 27:3): bulging pot with a rim, walls thick
  // enough for front-face-only rendering.
  const potProfile = [[0, 0], [0.25, 0], [0.33, 0.15], [0.38, 0.38], [0.3, 0.52], [0.34, 0.57], [0.3, 0.57],
    [0.26, 0.52], [0.33, 0.38], [0.28, 0.15], [0, 0.06]];
  const basinProfile = [[0, 0], [0.2, 0], [0.48, 0.1], [0.55, 0.26], [0.5, 0.26], [0.44, 0.15], [0, 0.07]];
  const panProfile = [[0, 0], [0.34, 0], [0.4, 0.1], [0.36, 0.1], [0.3, 0.03], [0, 0.03]];
  const uSpots = [
    // [kind, x offset from the east face, z, rotY]
    ['pots', 0.55, -0.55, 0], ['pots', 0.55, 0.55, 0],
    ['firepans', 0.85, -0.22, -0.35], ['firepans', 0.85, 0.22, 0.4],
    ['basins', 1.2, -0.35, 0.4], ['basins', 1.2, 0.35, -0.3],
    ['shovels', 1.2, -0.95, 0.35], ['shovels', 1.2, 0.95, -0.55],
    ['forks', 1.85, -0.6, -0.25], ['forks', 1.85, 0.6, 0.3],
  ];
  for (const [kind, dx, z, rotY] of uSpots) {
    const x = eastFaceX + dx;
    if (kind === 'pots') {
      addUtensil([lathe(potProfile)], x, z, kind);
    } else if (kind === 'basins') {
      addUtensil([lathe(basinProfile)], x, z, kind);
    } else if (kind === 'firepans') {
      // Shallow pan with a handle.
      const handle = new THREE.BoxGeometry(cubits(0.08), cubits(0.05), cubits(0.7)).translate(0, cubits(0.1), cubits(-0.7));
      addUtensil([lathe(panProfile), handle], x, z, kind, rotY);
    } else if (kind === 'shovels') {
      // Blade + long handle, lying on the ground.
      const blade = new THREE.BoxGeometry(cubits(0.32), cubits(0.03), cubits(0.45)).translate(0, cubits(0.03), cubits(0.5));
      const shaft = new THREE.CylinderGeometry(cubits(0.035), cubits(0.035), cubits(0.9), 8)
        .rotateX(Math.PI / 2).translate(0, cubits(0.05), cubits(-0.2));
      addUtensil([blade, shaft], x, z, kind, rotY);
    } else if (kind === 'forks') {
      // Handle, cross bar and three tines.
      const shaft = new THREE.CylinderGeometry(cubits(0.035), cubits(0.035), cubits(0.8), 8)
        .rotateX(Math.PI / 2).translate(0, cubits(0.05), cubits(-0.3));
      const cross = new THREE.BoxGeometry(cubits(0.3), cubits(0.04), cubits(0.04)).translate(0, cubits(0.05), cubits(0.1));
      const tines = [-0.12, 0, 0.12].map((dxT) =>
        new THREE.BoxGeometry(cubits(0.035), cubits(0.035), cubits(0.4)).translate(cubits(dxT), cubits(0.05), cubits(0.3)),
      );
      addUtensil([shaft, cross, ...tines], x, z, kind, rotY);
    }
  }

  // Per-frame animation driver — the SceneManager render loop calls this
  // with elapsed seconds. The fire chain is purely time-uniform driven
  // (no per-frame allocation); skips entirely while the fire is toggled off.
  function updateFire(elapsed) {
    if (!fireGroup.visible) return;
    altarFire.userData.update(elapsed);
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
  const nearBuilt = (x, y) => Math.abs(x - y) < 1e-6; // float32 geometry slack
  diagnostics.matchesLayout =
    a.boardsBuilt === 4 &&
    a.hornsBuilt === 4 && // explicit (27:2; 38:2)
    a.ringsBuilt === 4 && // explicit (27:4)
    a.polesBuilt === 2 && // inferred pair-per-side (27:7)
    a.ledgeBuilt === true &&
    a.footprintM.x === L &&
    a.footprintM.z === W &&
    a.bodyHeightM === H &&
    // MEASURED horn top vs the built geometry's own dimensions (1c horns,
    // sunk 5 mm into the rim, blunt tip sphere — U-10/tradition):
    nearBuilt(a.hornTopM, H - 0.005 + A.hornHeightM + A.hornTipRadiusM) &&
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
