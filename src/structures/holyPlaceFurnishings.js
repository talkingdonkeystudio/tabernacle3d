// ============================================================================
// Holy Place furnishings (T07) — table of showbread, golden lampstand (menorah),
// and altar of incense. Exodus 25:23–40; 30:1–10; 37:10–28; 40:22–28;
// Leviticus 24:2–9.
// ----------------------------------------------------------------------------
// Builds:
//   * Table of showbread: 2 × 1 × 1.5 cubits, acacia overlaid with pure gold
//     (25:23–24; 37:10–12 — explicit). Gold molding around it (25:24 —
//     explicit; dims not stated — inferred band). Handbreadth rim (25:25 —
//     explicit; 1/6-cubit width is a derived conversion; rim HEIGHT not
//     stated — inferred). 4 legs (37:13 — explicit; dims inferred), 4 corner
//     gold rings (25:26; 37:13 — explicit), 2 acacia+gold poles (25:27–28;
//     37:15 — explicit material; count/length inferred). 12 loaves in two
//     rows of six (25:30; Lev 24:5–6 — explicit) with pure frankincense on
//     each row (Lev 24:7 — explicit; pile form inferred). Gold vessels —
//     plates, dishes, flagons, bowls (25:29; 37:16 — explicit; counts
//     inferred).
//   * Golden lampstand: hammered work, ONE piece (25:31–36; 37:17 —
//     explicit). Six branches (3 per side — 25:32 — explicit), each with
//     3 almond-blossom cups with calyx + flower (25:33 — explicit), 4 stem
//     cups (25:34 — explicit), 1 calyx under each pair of branches (25:35 —
//     explicit; count of pairs derived), 7 lamps (25:37 — explicit).
//     Branch shape/arc and flame geometry INFERRED (U-6 family). Gold
//     tongs + trays (25:38; 37:23 — explicit; counts inferred).
//   * Altar of incense: 1 × 1 × 2 cubits, solid acacia (30:1 — explicit;
//     no "boards" wording), horns of one piece (30:2; 37:25 — explicit;
//     count inferred by analogy 27:2), gold overlay + molding (30:3;
//     37:26 — explicit), 2 gold rings (30:4; 37:27 — explicit), acacia+gold
//     poles (30:5; 37:28 — explicit material; count inferred). Positioned
//     before the veil (30:6; 40:26 — explicit relation; distance inferred).
//     Incense burned morning/twilight (30:7–8; 40:27 — explicit); smoke
//     column is a scene representation (inferred), toggleable.
// ----------------------------------------------------------------------------
// Honesty rules (project standard):
//   * Every mesh carries userData.biblical metadata (refs + certainty).
//   * Inferred/disputed elements are labeled INFERRED in comments and notes.
//   * No untested claims: diagnostics report facts; matchesLayout compares
//     built values against layout.js constants with no thresholds.
//   * Verification is text/headless only — no visual confirmation claimed.
// ============================================================================

import * as THREE from 'three';
import {
  cubits,
  SHOWBREAD_TABLE,
  LAMPSTAND,
  INCENSE_ALTAR,
  TENT_ANCHORS,
} from '../config/layout.js';

/**
 * Build the Holy Place furnishings group (table + lampstand + incense altar).
 * @param {Object<string, THREE.Material>} materials — from createMaterials()
 * @returns {{ group: THREE.Group, diagnostics: Object }}
 */
export function buildHolyPlaceFurnishings(materials) {
  const group = new THREE.Group();
  group.name = 'holyPlaceFurnishings';

  const diagnostics = {
    table: {
      legsBuilt: 0, // 4 (37:13 — explicit)
      ringsBuilt: 0, // 4 (25:26; 37:13 — explicit)
      polesBuilt: 0, // 2 (25:27–28; count inferred)
      loavesBuilt: 0, // 12 (25:30; Lev 24:5 — explicit)
      loafRows: 0, // 2 (Lev 24:6 says "two piles" — the two-ROW rendering is INFERRED)
      frankincensePiles: 0, // one per pile (Lev 24:7 — explicit); per-row placement INFERRED
      moldingBuilt: false,
      rimBuilt: false,
      footprintM: { x: 0, z: 0 },
      tabletopHeightM: 0,
      rimFit: {
        innerLengthM: 0,
        innerDepthM: 0,
        unitSpanM: 0, // 6 loaves + gap + frankincense pile, per row
        sideClearanceM: 0,
        rowClearanceM: 0,
      },
      utensilsBuilt: { plates: 0, dishes: 0, flagons: 0, bowls: 0 },
      centerM: { x: 0, z: 0 },
    },
    lampstand: {
      count: 1,
      branchesBuilt: 0, // 6 (25:32 — explicit)
      cupsBuilt: 0, // 22 derived (25:31–36)
      calyxesBuilt: 0, // 25 derived (25:33–35)
      flowersBuilt: 0, // 22 derived (25:33–34)
      pairCalyxesBuilt: 0, // 3 (25:35 — explicit; pairs derived)
      flamesBuilt: 0, // 7 (25:37 — explicit)
      utensilsBuilt: { tongs: 0, trays: 0 },
      footprintM: { x: 0, z: 0 }, // max branch reach (E–W) × stem/cup width
      totalHeightM: 0,
      baseRadiusM: 0,
    },
    incenseAltar: {
      bodyBuilt: false, // solid block (30:1 — plain reading, no boards)
      hornsBuilt: 0, // 4 (count INFERRED by analogy 27:2; plural explicit)
      moldingBuilt: false,
      ringsBuilt: 0, // 2 (30:4 — explicit)
      polesBuilt: 0, // 2 (30:5; count inferred)
      footprintM: { x: 0, z: 0 },
      bodyHeightM: 0,
      hornTopM: 0,
      centerM: { x: 0, z: 0 },
      smokeVisible: true,
    },
    lightsVisible: true,
    matchesLayout: false,
  };

  // ------------------------------------------------------------------
  // Per-part biblical metadata (attached to every mesh for the T11 panels)
  // ------------------------------------------------------------------
  const META = {
    tableBody: {
      label: 'Table of showbread',
      id: 'showbreadTable',
      refs: ['Ex 25:23', 'Ex 25:24', 'Ex 37:10', 'Ex 37:11'],
      certainty: 'explicit',
      note: 'Table of showbread: acacia wood overlaid with pure gold, 2 cubits long, 1 cubit broad, 1.5 cubits high (25:23–24; 37:10–11, explicit). Gold molding around it (25:24, explicit; dimensions NOT stated: the band is an inferred reconstruction).',
    },
    tableRim: {
      label: 'Table rim',
      id: 'tableRim',
      refs: ['Ex 25:25', 'Ex 37:12'],
      certainty: 'explicit',
      note: 'Handbreadth rim around the top (25:25, explicit). The handbreadth = 1/6 cubit conversion is a reconstruction convention (derived); the rim HEIGHT is not stated (inferred). A gold molding/cord round about the rim (37:12, explicit; dims not stated, inferred).',
    },
    tableLegs: {
      label: 'Table legs',
      id: 'tableLegs',
      refs: ['Ex 37:13'],
      certainty: 'explicit',
      note: 'Four legs (37:13, explicit). Width/inset not stated, inferred.',
    },
    tableRings: {
      label: 'Table rings',
      id: 'tableRings',
      refs: ['Ex 25:26', 'Ex 25:27', 'Ex 37:13'],
      certainty: 'explicit',
      note: 'Four gold rings at the four corners at the four legs, "close to the frame" (25:26–27; 37:13, explicit). Exact offsets not stated, inferred placement on the pole lines below the top.',
    },
    tablePoles: {
      label: 'Table poles',
      id: 'tablePoles',
      refs: ['Ex 25:28', 'Ex 37:15'],
      certainty: 'explicit',
      note: 'Poles of acacia wood overlaid with gold (25:28; 37:15, explicit material), through the corner rings (25:27, explicit). Pole COUNT (2) and LENGTH inferred.',
    },
    tableUtensils: {
      label: 'Table vessels',
      id: 'tableUtensils',
      refs: ['Ex 25:29', 'Ex 37:16'],
      certainty: 'explicit',
      note: 'Plates, dishes for incense, flagons and bowls for drink offerings: ALL PURE GOLD (25:29; 37:16, explicit). NO counts or positions given: scene counts (2 of each) and placement are inferred.',
    },
    showbread: {
      label: 'Bread of the Presence',
      id: 'showbread',
      refs: ['Ex 25:30', 'Lev 24:5–6'],
      certainty: 'explicit',
      note: 'Bread of the Presence set on the table regularly (25:30, explicit); twelve loaves of fine flour, "two piles, six in a pile" (Lev 24:5–6, explicit). Loaf shape/size NOT stated, inferred.',
    },
    frankincense: {
      label: 'Frankincense',
      id: 'frankincense',
      refs: ['Lev 24:7'],
      certainty: 'explicit',
      note: 'Pure frankincense on each pile, "that it may go with the bread as a memorial portion" (Lev 24:7, explicit). Pile form/placement inferred.',
    },
    lampstandBody: {
      label: 'Lampstand',
      id: 'lampstand',
      refs: ['Ex 25:31', 'Ex 25:36', 'Ex 25:39', 'Ex 37:17'],
      certainty: 'explicit',
      note: 'Lampstand of PURE GOLD, hammered work: base, stem, cups, calyxes, flowers "of one piece with it" (25:31, 36, 39, explicit; a talent of pure gold, 25:39). Fabrication is explicit; modeling as separate meshes is a scene choice, noted here.',
    },
    lampBranch: {
      label: 'Branch',
      id: 'lampBranch',
      refs: ['Ex 25:32'],
      certainty: 'explicit',
      note: 'Six branches, three on one side and three on the other (25:32, explicit). The branch PLANE is not stated: branches sweep EAST–WEST here because the north–south reach (1.72c) would breach the inner south wall (1.5c clearance), scene choice, labeled.',
    },
    lampCup: {
      label: 'Cup',
      id: 'lampCup',
      refs: ['Ex 25:33', 'Ex 25:34', 'Ex 37:19–20'],
      certainty: 'explicit',
      note: '"Three cups made like almond blossoms, each with calyx and flower," per branch (25:33, explicit), and "four cups made like almond blossoms" on the lampstand itself (25:34, explicit). Cup SIZE/shape not stated, inferred.',
    },
    lampCalyx: {
      label: 'Calyx',
      id: 'lampCalyx',
      refs: ['Ex 25:33', 'Ex 25:35'],
      certainty: 'explicit',
      note: 'Cups each "with calyx and flower" (25:33, explicit) and "a calyx of one piece with it under each pair of the six branches" (25:35, explicit; the count of pairs, 3, is derived). Calyx SIZE not stated, inferred.',
    },
    lampFlower: {
      label: 'Flower',
      id: 'lampFlower',
      refs: ['Ex 25:33', 'Ex 25:34'],
      certainty: 'explicit',
      note: 'Flowers with the cups and branches (25:33–34, explicit). Flower SIZE not stated, inferred.',
    },
    lampFlame: {
      label: 'Flame',
      id: 'lampFlame',
      refs: ['Ex 25:37', 'Lev 24:2–4'],
      certainty: 'explicit',
      note: 'Seven lamps (25:37, explicit count), set up "so as to give light on the space in front of it" (25:37, direction inferred); kept burning regularly, evening to morning (Lev 24:2–4, explicit). Flame GEOMETRY and arrangement INFERRED: 6 at branch tops + 1 at the stem top.',
    },
    lampUtensil: {
      label: 'Lampstand utensils',
      id: 'lampUtensil',
      refs: ['Ex 25:38', 'Ex 37:23'],
      certainty: 'explicit',
      note: '"Its tongs and their trays shall be of pure gold" (25:38; 37:23, explicit). Plural in the text; counts (2 + 2) and placement INFERRED.',
    },
    incenseBody: {
      label: 'Altar of incense',
      id: 'incenseAltar',
      refs: ['Ex 30:1', 'Ex 37:25'],
      certainty: 'explicit',
      note: 'Altar of incense: acacia wood, 1 cubit long, 1 cubit broad, 2 cubits high (30:1, explicit). NOTE: unlike the burnt-offering altar, the text does NOT say "with boards" (compare 27:8), a SOLID block is the plain reading; the gold overlay (30:3) is the visible surface.',
    },
    incenseHorn: {
      label: 'Incense altar horn',
      id: 'incenseHorn',
      refs: ['Ex 30:2', 'Ex 37:25'],
      certainty: 'explicit',
      note: 'Horns "of one piece with it" (30:2; 37:25, explicit). Horn COUNT not stated: 4 at the corners inferred by analogy with the burnt-offering altar (27:2). Size inferred (smaller than the 0.5c burnt-altar horns; the altar is only 1c square).',
    },
    incenseMolding: {
      label: 'Incense altar molding',
      id: 'incenseMolding',
      refs: ['Ex 30:3', 'Ex 37:26'],
      certainty: 'explicit',
      note: 'Gold molding (crown) around the altar (30:3; 37:26, explicit). Dimensions not stated, inferred band under the top.',
    },
    incenseRing: {
      label: 'Incense altar ring',
      id: 'incenseRing',
      refs: ['Ex 30:4', 'Ex 37:27'],
      certainty: 'explicit',
      note: 'Two gold rings "under the crown ... on the two opposite sides" (30:4; 37:27, explicit count + relation). Exact offsets not stated, inferred; poles run E–W (mirrors the burnt-offering altar pattern, 27:7).',
    },
    incensePole: {
      label: 'Incense altar pole',
      id: 'incensePole',
      refs: ['Ex 30:5', 'Ex 37:28'],
      certainty: 'explicit',
      note: 'Poles of acacia wood overlaid with gold (30:5; 37:28, explicit material), through the rings (30:5, explicit). Pole COUNT (2) and LENGTH inferred (pair, like 27:6–7).',
    },
    incenseSmoke: {
      label: 'Incense smoke',
      id: 'incenseSmoke',
      refs: ['Ex 30:7–8', 'Ex 40:27'],
      certainty: 'explicit',
      note: 'Aaron burns fragrant incense on it morning and twilight (30:7–8; 40:27, explicit). The visible smoke column is a scene REPRESENTATION (inferred), toggleable in the scene controls.',
    },
  };

  // Attach metadata: tag(mesh, key) copies the META entry onto the mesh.
  const tag = (mesh, key) => {
    mesh.userData.biblical = META[key];
    return mesh;
  };

  // Subgroups (named for the T11 panels and the toggle hooks).
  const tableGroup = new THREE.Group();
  tableGroup.name = 'holyPlace.table';
  const lampstandGroup = new THREE.Group();
  lampstandGroup.name = 'holyPlace.lampstand';
  const flamesGroup = new THREE.Group();
  flamesGroup.name = 'holyPlace.lampstandFlames';
  const incenseGroup = new THREE.Group();
  incenseGroup.name = 'holyPlace.incenseAltar';
  const smokeGroup = new THREE.Group();
  smokeGroup.name = 'holyPlace.incenseSmoke';
  group.add(tableGroup, lampstandGroup, flamesGroup, incenseGroup);
  incenseGroup.add(smokeGroup);

  // ==================================================================
  // TABLE OF SHOWBREAD — 2 × 1 × 1.5c acacia + gold overlay (25:23–24).
  // ==================================================================
  const T = SHOWBREAD_TABLE;
  const tcx = T.center.x; // -11.430 (north side of the Holy Place — 40:22)
  const tcz = T.center.z; // -1.143
  const TL = T.lengthM; // 0.9144 E–W
  const TD = T.depthM; // 0.4572 N–S
  const TH = T.heightM; // 0.6858 (top of slab)

  // Slab: tabletop + 4 legs, all goldOverlay.
  const slabTopY = TH - T.topThicknessM; // underside of the top
  const slabTop = new THREE.Mesh(
    new THREE.BoxGeometry(TL, T.topThicknessM, TD),
    materials.goldOverlay,
  );
  slabTop.position.set(tcx, TH - T.topThicknessM / 2, tcz);
  slabTop.castShadow = true;
  slabTop.receiveShadow = true;
  tableGroup.add(tag(slabTop, 'tableBody'));

  for (const [sx, sz] of [
    [-1, -1], [-1, 1], [1, -1], [1, 1],
  ]) {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(T.legWidthM, slabTopY, T.legWidthM),
      materials.goldOverlay,
    );
    leg.position.set(
      tcx + sx * (TL / 2 - T.legInsetM - T.legWidthM / 2),
      slabTopY / 2,
      tcz + sz * (TD / 2 - T.legInsetM - T.legWidthM / 2),
    );
    leg.castShadow = true;
    tableGroup.add(tag(leg, 'tableLegs'));
    diagnostics.table.legsBuilt += 1;
  }
  diagnostics.table.footprintM = { x: TL, z: TD };
  diagnostics.table.tabletopHeightM = TH;
  diagnostics.table.centerM = { x: tcx, z: tcz };

  // Molding band around the top edge (25:24; 37:11 — explicit; dims inferred).
  const mold = new THREE.Mesh(
    new THREE.BoxGeometry(
      TL + 2 * T.molding.overhangM,
      T.molding.heightM,
      TD + 2 * T.molding.overhangM,
    ),
    materials.goldSolid,
  );
  mold.position.set(tcx, slabTopY - T.molding.heightM / 2, tcz);
  tableGroup.add(tag(mold, 'tableBody'));
  diagnostics.table.moldingBuilt = true;

  // Rim: a handbreadth-wide band on the slab top (25:25 — explicit; height inferred).
  const rimW = T.rimWidthM;
  const rimH = T.rimHeightM;
  const rimX = TL / 2 - rimW / 2;
  const rimZ = TD / 2 - rimW / 2;
  for (const [w, d, x, z] of [
    [TL, rimW, 0, -rimZ], [TL, rimW, 0, rimZ],
    [rimW, TD - 2 * rimW, -rimX, 0], [rimW, TD - 2 * rimW, rimX, 0],
  ]) {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(w, rimH, d), materials.goldOverlay);
    seg.position.set(tcx + x, TH + rimH / 2, tcz + z);
    seg.castShadow = true;
    tableGroup.add(tag(seg, 'tableRim'));
  }
  // Gold cord/molding round about the rim (37:12 — explicit; dims NOT
  // stated — inferred thin band around the rim's outer edge at mid-height).
  const cordT = 0.012; // INFERRED band thickness
  const cordH = rimH * 0.5;
  const cordY = TH + rimH / 2;
  for (const [w, d, x, z] of [
    [TL + 2 * cordT, cordT, 0, -(TD / 2 + cordT / 2)],
    [TL + 2 * cordT, cordT, 0, TD / 2 + cordT / 2],
    [cordT, TD, -(TL / 2 + cordT / 2), 0],
    [cordT, TD, TL / 2 + cordT / 2, 0],
  ]) {
    const cord = new THREE.Mesh(new THREE.BoxGeometry(w, cordH, d), materials.goldSolid);
    cord.position.set(tcx + x, cordY, tcz + z);
    tableGroup.add(tag(cord, 'tableRim'));
  }
  diagnostics.table.rimBuilt = true;

  // 4 corner rings "close to the frame" (25:26; 37:13–14 — explicit),
  // 2 poles E–W through them (25:27–28; 37:15 — explicit material).
  const ringR = T.ring.radiusM;
  const ringTube = T.ring.tubeM;
  const ringY = slabTopY - ringR - ringTube - 0.02;
  const poleZOff = TD / 2 + T.ring.faceOffsetM;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(ringR, ringTube, 10, 24),
        materials.goldSolid,
      );
      ring.rotation.y = Math.PI / 2;
      ring.position.set(
        tcx + sx * (TL / 2 - T.ring.endInsetM),
        ringY,
        tcz + sz * poleZOff,
      );
      tableGroup.add(tag(ring, 'tableRings'));
      diagnostics.table.ringsBuilt += 1;
    }
  }
  for (const sz of [-1, 1]) {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(T.poles.radiusM, T.poles.radiusM, T.poles.lengthM, 10),
      materials.goldOverlay,
    );
    pole.rotation.z = Math.PI / 2;
    pole.position.set(tcx, ringY, tcz + sz * poleZOff);
    pole.castShadow = true;
    tableGroup.add(tag(pole, 'tablePoles'));
    diagnostics.table.polesBuilt += 1;
  }

  // 12 loaves in two rows of six (25:30; Lev 24:5–6 — explicit) with
  // frankincense on each row (Lev 24:7 — explicit). All dims INFERRED.
  // Loaves stand on the tabletop INSIDE the rim (the rim is an edge band);
  // each row's frankincense pile sits in line with the row at its east end.
  // All loaf/pile dims are INFERRED scene choices (U-10 family); the row →
  // pile gap is tuned so six loaves + one pile fit inside the rim — the fit
  // FACTS below are reported, not asserted.
  const loafGeo = new THREE.BoxGeometry(T.loaf.lengthM, T.loaf.heightM, T.loaf.widthM);
  const loafY = TH + T.loaf.heightM / 2;
  const rowSpan = (T.loavesPerRow - 1) * T.loaf.spacingM; // center-to-center span
  const gapM = cubits(0.01); // row → pile gap (INFERRED, tuned for rim fit)
  const pileR = T.frankincenseRadiusM;
  const innerL = TL - 2 * rimW;
  const innerD = TD - 2 * rimW;
  // Unit per row = 6 loaves + gap + pile, CENTERED on the table center:
  const unitSpan = rowSpan + T.loaf.lengthM + gapM + 2 * pileR;
  const firstLoafX = tcx - unitSpan / 2 + T.loaf.lengthM / 2;
  const pileX = tcx + unitSpan / 2 - pileR;
  diagnostics.table.rimFit = {
    innerLengthM: innerL,
    innerDepthM: innerD,
    unitSpanM: unitSpan,
    sideClearanceM: (innerL - unitSpan) / 2,
    rowClearanceM: (innerD - (T.loaf.rowOffsetM + T.loaf.widthM)) / 2,
  };
  for (let r = 0; r < T.loafRows; r += 1) {
    const zRow = tcz + (r === 0 ? -T.loaf.rowOffsetM / 2 : T.loaf.rowOffsetM / 2);
    for (let i = 0; i < T.loavesPerRow; i += 1) {
      const loaf = new THREE.Mesh(loafGeo, materials.fineFlourBread);
      loaf.position.set(firstLoafX + i * T.loaf.spacingM, loafY, zRow);
      loaf.castShadow = true;
      tableGroup.add(tag(loaf, 'showbread'));
      diagnostics.table.loavesBuilt += 1;
    }
    const pile = new THREE.Mesh(
      new THREE.CylinderGeometry(pileR, pileR * 1.4, T.frankincenseHeightM, 12),
      materials.frankincense,
    );
    pile.position.set(pileX, TH + T.frankincenseHeightM / 2, zRow);
    tableGroup.add(tag(pile, 'frankincense'));
    diagnostics.table.frankincensePiles += 1;
  }
  diagnostics.table.loafRows = T.loafRows;

  // Gold vessels — plates, dishes, flagons, bowls (25:29; 37:16 — explicit
  // kinds; ALL PURE GOLD — explicit). No counts or positions given: scene
  // counts (2 each) and placement INFERRED — set on the ground along the
  // table's NORTH side (between table and north wall), mirroring the T06
  // altar-utensil pattern (utensils on the ground beside the furniture) —
  // scene choice, labeled. The tabletop itself is occupied by the bread.
  const vCount = T.utensils;
  const stripZ = (tcz - TD / 2 + TENT_ANCHORS.innerNorthZ) / 2; // mid-strip
  const spotX = [-0.42, -0.14, 0.14, 0.42];
  const addTableUtensil = (mesh, x, z, kind) => {
    mesh.position.set(tcx + x, mesh.geometry.parameters.height / 2, z);
    mesh.castShadow = true;
    tag(mesh, 'tableUtensils');
    tableGroup.add(mesh);
    diagnostics.table.utensilsBuilt[kind] += 1;
  };
  for (let i = 0; i < vCount.plates; i += 1) {
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.06, 0.02, 16),
      materials.goldSolid,
    );
    addTableUtensil(plate, spotX[i], stripZ - 0.09, 'plates');
  }
  for (let i = 0; i < vCount.dishes; i += 1) {
    const dish = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.04, 0.05, 16),
      materials.goldSolid,
    );
    addTableUtensil(dish, spotX[i + 2], stripZ - 0.09, 'dishes');
  }
  for (let i = 0; i < vCount.flagons; i += 1) {
    const flagon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.05, 0.16, 12),
      materials.goldSolid,
    );
    addTableUtensil(flagon, spotX[i], stripZ + 0.09, 'flagons');
  }
  for (let i = 0; i < vCount.bowls; i += 1) {
    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.03, 0.06, 12),
      materials.goldSolid,
    );
    addTableUtensil(bowl, spotX[i + 2], stripZ + 0.09, 'bowls');
  }

  // ==================================================================
  // LAMPSTAND (menorah) — hammered PURE GOLD, ONE piece (25:31, 36, 39;
  // 37:17 — explicit; a talent of gold, 25:39). The separate meshes below
  // are a scene REPRESENTATION of that scriptural unity (noted in
  // META.lampstandBody). Shape/size details INFERRED (U-10 family).
  // Branches sweep EAST–WEST (scene choice: the layout's N–S reach would
  // breach the inner south wall — labeled in layout.js).
  // ==================================================================
  const Ls = LAMPSTAND;
  const lx = Ls.center.x; // -11.430 (south side, opposite the table — 40:24)
  const lz = Ls.center.z; // +1.143
  const eps = 1e-9;
  const near = (a, b) => Math.abs(a - b) <= eps;

  // Base + stem.
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(Ls.baseRadiusM, Ls.baseRadiusM * 1.2, Ls.baseHeightM, 24),
    materials.goldSolid,
  );
  base.position.set(lx, Ls.baseHeightM / 2, lz);
  base.castShadow = true;
  lampstandGroup.add(tag(base, 'lampstandBody'));

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(Ls.stemRadiusM, Ls.stemRadiusM * 1.3, Ls.heightM, 16),
    materials.goldSolid,
  );
  stem.position.set(lx, Ls.heightM / 2, lz);
  stem.castShadow = true;
  lampstandGroup.add(tag(stem, 'lampstandBody'));
  diagnostics.lampstand.footprintM = {
    // E–W governed by the max branch reach; N–S by the base diameter
    // (the widest N–S element). Tube/cup radii excluded — facts reported.
    x: 2 * Ls.branchRadiusFractions[2] * Ls.heightM,
    z: 2 * Ls.baseRadiusM,
  };
  diagnostics.lampstand.totalHeightM = Ls.heightM;
  diagnostics.lampstand.baseRadiusM = Ls.baseRadiusM;

  // Shared cup/calyx/flower geometries — one instance each, reused by both
  // cup loops below (meshes are cheap; geometry is shared). Cup = open bowl
  // (hemisphere, rim up after rotation); calyx cone flares below the cup;
  // flower sphere peeks above the rim. Dims INFERRED (U-10 family).
  const cupGeo = new THREE.SphereGeometry(
    Ls.cupRadiusM,
    12,
    8,
    0,
    Math.PI * 2,
    0,
    Math.PI / 2,
  );
  const calyxGeo = new THREE.ConeGeometry(Ls.cupRadiusM * 0.8, Ls.calyxHeightM, 10);
  const flowerGeo = new THREE.SphereGeometry(Ls.flowerRadiusM, 10, 8);

  // Six branches — three on one side, three on the other (25:32 —
  // explicit). Staggered stem junctions; all six tips meet the stem-top
  // height ("common top height" — arc shape INFERRED). Reach = fraction ×
  // heightM (layout.js — fractions are of heightM; NO extra factor).
  const branchTopY = Ls.heightM;
  const branchTips = [];
  for (const sx of [-1, 1]) {
    for (let i = 0; i < Ls.branches / 2; i += 1) {
      const reach = Ls.branchRadiusFractions[i] * Ls.heightM;
      const jY = Ls.branchJunctionFractions[i] * Ls.heightM;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(lx, jY, lz),
        new THREE.Vector3(lx + sx * reach * 0.45, branchTopY, lz),
        new THREE.Vector3(lx + sx * reach, branchTopY, lz),
      );
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 16, Ls.branchTubeM, 8),
        materials.goldSolid,
      );
      tube.castShadow = true;
      lampstandGroup.add(tag(tube, 'lampBranch'));
      diagnostics.lampstand.branchesBuilt += 1;
      branchTips.push({ x: lx + sx * reach, y: branchTopY, z: lz });

      // Three cups per branch, each "with calyx and flower" (25:33 —
      // explicit). Cup = open bowl (hemisphere, rim up); calyx flares
      // BELOW the cup; flower peeks above the rim. Dims INFERRED.
      for (const f of Ls.cupArcFractions) {
        const p = curve.getPoint(f);
        const cup = new THREE.Mesh(cupGeo, materials.goldSolid);
        cup.rotation.x = Math.PI; // bowl opens upward
        cup.position.copy(p);
        lampstandGroup.add(tag(cup, 'lampCup'));
        diagnostics.lampstand.cupsBuilt += 1;

        const calyx = new THREE.Mesh(calyxGeo, materials.goldSolid);
        calyx.rotation.x = Math.PI; // tip down under the cup
        calyx.position.set(
          p.x,
          p.y - Ls.cupRadiusM - Ls.calyxHeightM / 2,
          p.z,
        );
        lampstandGroup.add(tag(calyx, 'lampCalyx'));
        diagnostics.lampstand.calyxesBuilt += 1;

        const flower = new THREE.Mesh(flowerGeo, materials.goldSolid);
        flower.position.set(p.x, p.y + Ls.flowerRadiusM * 0.5, p.z);
        lampstandGroup.add(tag(flower, 'lampFlower'));
        diagnostics.lampstand.flowersBuilt += 1;
      }
    }
  }

  // Four cups on the lampstand itself (25:34 — explicit), each with calyx
  // + flower (layout.js counts one calyx/flower per cup, 25:33–34). Cups
  // centered on the stem; dims INFERRED.
  for (const f of Ls.stemCupFractions) {
    const y = f * Ls.heightM;
    const cup = new THREE.Mesh(cupGeo, materials.goldSolid);
    cup.rotation.x = Math.PI;
    cup.position.set(lx, y, lz);
    lampstandGroup.add(tag(cup, 'lampCup'));
    diagnostics.lampstand.cupsBuilt += 1;

    const calyx = new THREE.Mesh(calyxGeo, materials.goldSolid);
    calyx.rotation.x = Math.PI;
    calyx.position.set(lx, y - Ls.cupRadiusM - Ls.calyxHeightM / 2, lz);
    lampstandGroup.add(tag(calyx, 'lampCalyx'));
    diagnostics.lampstand.calyxesBuilt += 1;

    const flower = new THREE.Mesh(flowerGeo, materials.goldSolid);
    flower.position.set(lx, y + Ls.flowerRadiusM * 0.5, lz);
    lampstandGroup.add(tag(flower, 'lampFlower'));
    diagnostics.lampstand.flowersBuilt += 1;
  }

  // One calyx under each PAIR of the six branches (25:35 — explicit; the
  // count of pairs, 3, is derived). A wider flare on the stem just below
  // each pair of branch junctions (placement INFERRED); it must flare
  // wider than the stem (0.055c) to read as a distinct element.
  const pairCalyxGeo = new THREE.ConeGeometry(
    cubits(0.08),
    Ls.calyxHeightM,
    12,
  );
  for (let i = 0; i < Ls.pairCalyxes; i += 1) {
    const jY = Ls.branchJunctionFractions[i] * Ls.heightM;
    const calyx = new THREE.Mesh(pairCalyxGeo, materials.goldSolid);
    calyx.rotation.x = Math.PI; // tip down
    calyx.position.set(lx, jY - Ls.calyxHeightM / 2 - 0.01, lz);
    lampstandGroup.add(tag(calyx, 'lampCalyx'));
    diagnostics.lampstand.pairCalyxesBuilt += 1;
    diagnostics.lampstand.calyxesBuilt += 1;
  }

  // Seven lamps, kept burning (25:37; Lev 24:2–4 — explicit count). Flame
  // arrangement INFERRED: 6 at the branch tops + 1 at the stem top.
  // Materials are BUILDER-LOCAL (the material library has no flame keys) —
  // mirrors the T06 altar-fire convention (local MeshBasicMaterial).
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xff7a1a,
    transparent: true,
    opacity: 0.85,
  });
  const flameCoreMat = new THREE.MeshBasicMaterial({
    color: 0xffd23f,
    transparent: true,
    opacity: 0.95,
  });
  const flameGeo = new THREE.ConeGeometry(Ls.flameRadiusM, Ls.flameHeightM, 8);
  const flameCoreGeo = new THREE.ConeGeometry(
    Ls.flameRadiusM * 0.5,
    Ls.flameHeightM * 0.55,
    8,
  );
  const addFlame = (x, y, z) => {
    const outer = new THREE.Mesh(flameGeo, flameMat);
    outer.position.set(x, y + Ls.flameHeightM / 2, z);
    flamesGroup.add(tag(outer, 'lampFlame'));
    const core = new THREE.Mesh(flameCoreGeo, flameCoreMat);
    core.position.set(x, y + (Ls.flameHeightM * 0.55) / 2, z);
    flamesGroup.add(tag(core, 'lampFlame'));
    diagnostics.lampstand.flamesBuilt += 1;
  };
  for (const tip of branchTips) {
    addFlame(tip.x, tip.y, tip.z);
  }
  addFlame(lx, Ls.heightM, lz); // stem top
  const lampLight = new THREE.PointLight(0xff8a3a, 6, 9, 2);
  lampLight.position.set(lx, Ls.heightM, lz);
  lampLight.name = 'holyPlace.lampstandFlamesLight';
  flamesGroup.add(lampLight);
  diagnostics.lightsVisible = true;

  // Gold tongs + trays (25:38; 37:23 — explicit kinds; counts INFERRED):
  // on the ground south of the stand, mirroring the T06 utensil pattern
  // (utensils on the ground beside the furniture) — scene choice, labeled.
  const lu = Ls.utensils;
  for (let i = 0; i < lu.tongs; i += 1) {
    const tong = new THREE.Mesh(
      new THREE.BoxGeometry(0.015, 0.28, 0.03),
      materials.goldSolid,
    );
    tong.rotation.z = 0.15; // leaning, as set down
    tong.position.set(lx + (i === 0 ? -0.15 : 0.15), 0.14, lz + 0.5);
    tong.castShadow = true;
    lampstandGroup.add(tag(tong, 'lampUtensil'));
    diagnostics.lampstand.utensilsBuilt.tongs += 1;
  }
  for (let i = 0; i < lu.trays; i += 1) {
    const tray = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.07, 0.02, 16),
      materials.goldSolid,
    );
    tray.position.set(lx + (i === 0 ? -0.45 : 0.45), 0.01, lz + 0.5);
    tray.castShadow = true;
    lampstandGroup.add(tag(tray, 'lampUtensil'));
    diagnostics.lampstand.utensilsBuilt.trays += 1;
  }

  // ==================================================================
  // ALTAR OF INCENSE — 1 × 1 × 2c SOLID acacia overlaid with gold
  // (30:1, 3; 37:25–26 — explicit). Unlike the burnt-offering altar the
  // text does NOT say "with boards" (compare 27:8) — a solid block is the
  // plain reading; the gold overlay is the visible surface. "In front of
  // the veil" (30:6; 40:26 — explicit relation); distance INFERRED (2
  // cubits east of the veil plane, on the axis — layout.js).
  // ==================================================================
  const Ia = INCENSE_ALTAR;
  const ix = Ia.center.x; // -15.088 (2c east of the veil — inferred)
  const iz = Ia.center.z; // 0 (on the axis)

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(Ia.lengthM, Ia.heightM, Ia.widthM),
    materials.goldOverlay,
  );
  body.position.set(ix, Ia.heightM / 2, iz);
  body.castShadow = true;
  body.receiveShadow = true;
  incenseGroup.add(tag(body, 'incenseBody'));
  diagnostics.incenseAltar.bodyBuilt = true;
  diagnostics.incenseAltar.footprintM = { x: Ia.lengthM, z: Ia.widthM };
  diagnostics.incenseAltar.bodyHeightM = Ia.heightM;
  diagnostics.incenseAltar.centerM = { x: ix, z: iz };

  // Horns at the four corners, "of one piece" (30:2; 37:25 — explicit;
  // count INFERRED by analogy with 27:2). T06 frustum pattern: square
  // side → cylinder radius (÷ √2), rotation.y = π/4, corner inset.
  const hornBaseR = Ia.hornBaseM / Math.SQRT2;
  const hornTipR = Ia.hornTipM / Math.SQRT2;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const horn = new THREE.Mesh(
        new THREE.CylinderGeometry(hornTipR, hornBaseR, Ia.hornHeightM, 4),
        materials.goldOverlay,
      );
      horn.rotation.y = Math.PI / 4;
      horn.position.set(
        ix + sx * (Ia.lengthM / 2 - Ia.hornBaseM / 2),
        Ia.heightM + Ia.hornHeightM / 2,
        iz + sz * (Ia.widthM / 2 - Ia.hornBaseM / 2),
      );
      horn.castShadow = true;
      incenseGroup.add(tag(horn, 'incenseHorn'));
      diagnostics.incenseAltar.hornsBuilt += 1;
    }
  }
  diagnostics.incenseAltar.hornTopM = Ia.heightM + Ia.hornHeightM;

  // Gold molding/crown around the top (30:3; 37:26 — explicit; dims NOT
  // stated — inferred band under the top edge).
  const iaMold = new THREE.Mesh(
    new THREE.BoxGeometry(
      Ia.lengthM + 2 * Ia.molding.overhangM,
      Ia.molding.heightM,
      Ia.widthM + 2 * Ia.molding.overhangM,
    ),
    materials.goldSolid,
  );
  iaMold.position.set(ix, Ia.heightM - Ia.molding.heightM / 2, iz);
  incenseGroup.add(tag(iaMold, 'incenseMolding'));
  diagnostics.incenseAltar.moldingBuilt = true;

  // Two gold rings under the molding on the two OPPOSITE (N/S) faces
  // (30:4; 37:27 — explicit count + relation), two poles E–W through them
  // (30:5; 37:28 — explicit material; count INFERRED, mirrors 27:6–7).
  const iaRingY = Ia.heightM - Ia.molding.heightM - Ia.ring.radiusM - Ia.ring.tubeM - 0.02;
  const iaPoleZOff = Ia.widthM / 2 + Ia.ring.faceOffsetM;
  for (const sz of [-1, 1]) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(Ia.ring.radiusM, Ia.ring.tubeM, 10, 24),
      materials.goldSolid,
    );
    ring.rotation.y = Math.PI / 2; // hole axis E–W, for the pole
    ring.position.set(ix, iaRingY, iz + sz * iaPoleZOff);
    incenseGroup.add(tag(ring, 'incenseRing'));
    diagnostics.incenseAltar.ringsBuilt += 1;
  }
  for (const sz of [-1, 1]) {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(Ia.poles.radiusM, Ia.poles.radiusM, Ia.poles.lengthM, 10),
      materials.goldOverlay,
    );
    pole.rotation.z = Math.PI / 2; // axis E–W
    pole.position.set(ix, iaRingY, iz + sz * iaPoleZOff);
    pole.castShadow = true;
    incenseGroup.add(tag(pole, 'incensePole'));
    diagnostics.incenseAltar.polesBuilt += 1;
  }

  // Incense smoke — scene REPRESENTATION (inferred), toggleable via
  // SceneManager (target name 'holyPlace.incenseSmoke'). Builder-local
  // material (the library has no smoke key); taper/placement are scene
  // choices.
  const smokeMat = new THREE.MeshBasicMaterial({
    color: 0xd9d2c7,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  const smoke = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.16, 1.4, 8),
    smokeMat,
  );
  smoke.position.set(ix, Ia.heightM + Ia.hornHeightM + 0.7, iz);
  smokeGroup.add(tag(smoke, 'incenseSmoke'));
  diagnostics.incenseAltar.smokeVisible = true;

  // ------------------------------------------------------------------
  // Layout verification: built counts/dims vs layout.js constants. Honest
  // check — every value compared against the central module (T06
  // convention); no thresholds asserted.
  // ------------------------------------------------------------------
  const tb = diagnostics.table;
  const lb = diagnostics.lampstand;
  const ib = diagnostics.incenseAltar;
  diagnostics.matchesLayout =
    // Table of showbread (25:23–30; 37:10–16; Lev 24:5–7):
    tb.legsBuilt === 4 && // explicit (37:13)
    tb.ringsBuilt === 4 && // explicit (25:26; 37:13)
    tb.polesBuilt === 2 && // inferred pair (25:27–28)
    tb.loavesBuilt === T.loafRows * T.loavesPerRow && // 12 total explicit (25:30; Lev 24:5); row split INFERRED
    tb.loafRows === T.loafRows && // "two piles" explicit (Lev 24:6); two-ROW rendering INFERRED
    tb.frankincensePiles === T.loafRows && // one per pile explicit (Lev 24:7); per-row INFERRED
    tb.moldingBuilt === true && // explicit (25:24)
    tb.rimBuilt === true && // explicit (25:25)
    near(tb.footprintM.x, T.lengthM) &&
    near(tb.footprintM.z, T.depthM) &&
    near(tb.tabletopHeightM, T.heightM) &&
    near(tb.centerM.x, T.center.x) &&
    near(tb.centerM.z, T.center.z) &&
    tb.utensilsBuilt.plates === T.utensils.plates && // counts inferred (25:29)
    tb.utensilsBuilt.dishes === T.utensils.dishes &&
    tb.utensilsBuilt.flagons === T.utensils.flagons &&
    tb.utensilsBuilt.bowls === T.utensils.bowls &&
    // Lampstand (25:31–39; 37:17–23):
    lb.count === 1 &&
    lb.branchesBuilt === Ls.branches && // 6 — explicit (25:32)
    lb.cupsBuilt === Ls.cupsTotal && // 22 — derived (25:33–34)
    lb.calyxesBuilt === Ls.calyxesTotal && // 25 — derived (25:33–35)
    lb.flowersBuilt === Ls.flowersTotal && // 22 — derived (25:33–34)
    lb.pairCalyxesBuilt === Ls.pairCalyxes && // 3 — explicit (25:35)
    lb.flamesBuilt === Ls.lamps && // 7 — explicit (25:37)
    lb.utensilsBuilt.tongs === Ls.utensils.tongs && // counts inferred (25:38)
    lb.utensilsBuilt.trays === Ls.utensils.trays &&
    near(lb.footprintM.x, 2 * Ls.branchRadiusFractions[2] * Ls.heightM) &&
    near(lb.footprintM.z, 2 * Ls.baseRadiusM) &&
    near(lb.totalHeightM, Ls.heightM) &&
    near(lb.baseRadiusM, Ls.baseRadiusM) &&
    // Altar of incense (30:1–10; 37:25–28):
    ib.bodyBuilt === true && // solid block (30:1 — plain reading)
    ib.hornsBuilt === Ia.hornCount && // 4 — inferred by analogy (27:2)
    ib.moldingBuilt === true && // explicit (30:3)
    ib.ringsBuilt === 2 && // explicit (30:4)
    ib.polesBuilt === 2 && // inferred pair (30:5)
    near(ib.footprintM.x, Ia.lengthM) &&
    near(ib.footprintM.z, Ia.widthM) &&
    near(ib.bodyHeightM, Ia.heightM) &&
    near(ib.hornTopM, Ia.heightM + Ia.hornHeightM) &&
    near(ib.centerM.x, Ia.center.x) &&
    near(ib.centerM.z, Ia.center.z) &&
    ib.smokeVisible === true;

  return { group, diagnostics };
}
