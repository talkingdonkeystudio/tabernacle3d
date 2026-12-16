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
//     Rebuilt on the reference project's realistic geometry
//     (lampstandOrnament.js): tripod base (Rashi 25:31), semicircular
//     arms, per-cup calyx + flower (plain ESV reading of 25:33–34),
//     spouted oil lamps. Vertical layout in handbreadths per Menachot
//     28b tradition (18 hb = 3 cubits — TRADITION; the text gives NO
//     height, U-10 family). Ornament motifs are ANE plant forms
//     (INFERRED). Gold tongs + trays (25:38; 37:23 — explicit; counts
//     inferred).
//   * Altar of incense: 1 × 1 × 2 cubits, solid acacia (30:1 — explicit;
//     no "boards" wording), horns of one piece (30:2; 37:25 — explicit;
//     count inferred by analogy 27:2), gold overlay + crown/molding (30:3;
//     37:26 — explicit), 2 gold rings — ONE centered on each of the two
//     opposite sides (30:4; 37:27 — explicit), acacia+gold poles (30:5;
//     37:28 — explicit material; count inferred). Positioned before the
//     veil (30:6; 40:26 — explicit relation; distance inferred). T19
//     REBUILD on the reference project's geometry (incenseOrnament.js:
//     crown/plinth/almond-tree panels/friezes/corner rolls/horn calyces;
//     gold firepan + coals + smoke ribbon for the incense, 30:7–8; 40:27 —
//     explicit act; the pan/coals/smoke are a scene representation,
//     inferred, toggleable).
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
import { buildLampstandGeometries } from './lampstandOrnament.js';
import { incenseOrnamentParts, incenseGroundBoxes } from './incenseOrnament.js';
import { part, boxPart, merge } from './arkParts.js';
import { createIncenseSmoke } from '../scene/fireSmoke.js';
import { addGoldPatina, addGoldWear } from '../materials/metalWear.js';

/**
 * Build the Holy Place furnishings group (table + lampstand + incense altar).
 * @param {Object<string, THREE.Material>} materials — from createMaterials()
 * @returns {{ group: THREE.Group, diagnostics: Object,
 *   updateFx: (elapsedSeconds: number) => void }} — updateFx drives the
 *   incense altar's smoke ribbon + coal glow; call it every frame (the
 *   SceneManager loop does).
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
      lampsBuilt: 0, // 7 (25:37 — explicit) — spouted oil bowls
      flamesBuilt: 0, // 7 (25:37 — explicit)
      utensilsBuilt: { tongs: 0, trays: 0 },
      footprintM: { x: 0, z: 0 }, // MEASURED: E–W blossom spread × N–S base reach
      seatHeightM: 0, // the lamps' seats (18 hb — Menachot 28b tradition)
      totalHeightM: 0, // MEASURED top of the built geometry
    },
    incenseAltar: {
      bodyBuilt: false, // solid block (30:1 — plain reading, no boards)
      hornsBuilt: 0, // 4 (count INFERRED by analogy 27:2; plural explicit)
      moldingBuilt: false, // crown (zer) around the top (30:3 — explicit)
      ornamentBuilt: false, // reconstruction: panels/friezes/corner rolls/calyces
      ringsBuilt: 0, // 2 (30:4 — explicit)
      polesBuilt: 0, // 2 (30:5; count inferred)
      firePanBuilt: false, // gold firepan on top (scene representation, inferred)
      coalsBuilt: 0, // coals in the pan (scene representation, inferred)
      footprintM: { x: 0, z: 0 }, // MEASURED from the built body geometry
      bodyHeightM: 0,
      hornTopM: 0, // MEASURED from the merged horn geometry (float32)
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
      note: 'Lampstand of PURE GOLD, hammered work: base, stem, cups, calyxes, flowers "of one piece with it" (25:31, 36, 39, explicit; a talent of pure gold, 25:39). The base is a tripod on leaf-scroll feet (Rashi on 25:31 — tradition; the text does not describe the base). Fabrication is explicit; modeling as separate meshes is a scene choice, noted here.',
    },
    lampBranch: {
      label: 'Branch',
      id: 'lampBranch',
      refs: ['Ex 25:32'],
      certainty: 'explicit',
      note: 'Six branches, three on one side and three on the other (25:32, explicit), as semicircular arms rising from the stem (shape INFERRED — the text gives no arm details; the vertical layout follows Menachot 28b, tradition). The branch PLANE is not stated: branches sweep EAST–WEST here because the north–south reach would breach the inner south wall, scene choice, labeled.',
    },
    lampCup: {
      label: 'Cup',
      id: 'lampCup',
      refs: ['Ex 25:33', 'Ex 25:34', 'Ex 37:19–20'],
      certainty: 'explicit',
      note: '"Three cups made like almond blossoms, each with calyx and flower," per branch (25:33, explicit), and "four cups made like almond blossoms" on the lampstand itself (25:34, explicit). The fluted almond-blossom form is an Ancient Near Eastern reconstruction (INFERRED); cup SIZE not stated.',
    },
    lampCalyx: {
      label: 'Calyx',
      id: 'lampCalyx',
      refs: ['Ex 25:33', 'Ex 25:35'],
      certainty: 'explicit',
      note: 'Cups each "with calyx and flower" (25:33, explicit — one calyx per cup here, the plain ESV reading) and "a calyx of one piece with it under each pair of the six branches" (25:35, explicit; the count of pairs, 3, is derived — rendered as a lobed boss at each pair\'s spring point on the stem). Calyx SIZE not stated, inferred.',
    },
    lampFlower: {
      label: 'Flower',
      id: 'lampFlower',
      refs: ['Ex 25:33', 'Ex 25:34'],
      certainty: 'explicit',
      note: 'Flowers with the cups and branches (25:33–34, explicit — one blossom per cup here, the plain ESV reading). The five-petalled almond-blossom form is an Ancient Near Eastern reconstruction (INFERRED); flower SIZE not stated.',
    },
    lampBowl: {
      label: 'Lamp',
      id: 'lampBowl',
      refs: ['Ex 25:37', 'Ex 25:31'],
      certainty: 'explicit',
      note: '"And the seven lamps thereof" (25:37, explicit count) — spouted oil bowls, one atop each column. The bowl shape/spout is INFERRED (the text gives no lamp details); the six outer spouts turn toward the centre (Rashi on 25:37) and the middle lamp faces west (Menachot 98b, the "western lamp") — tradition.',
    },
    lampFlame: {
      label: 'Flame',
      id: 'lampFlame',
      refs: ['Ex 25:37', 'Lev 24:2–4'],
      certainty: 'explicit',
      note: 'Seven lamps (25:37, explicit count), set up "so as to give light on the space in front of it" (25:37, direction inferred); kept burning regularly, evening to morning (Lev 24:2–4, explicit). Flame GEOMETRY and arrangement INFERRED: a cone flame at each lamp\'s spout (one per column).',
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
      note: 'Horns "of one piece with it" (30:2; 37:25, explicit). Horn COUNT not stated: 4 at the corners inferred by analogy with the burnt-offering altar (27:2). Height and shape are NOT stated: 0.45-cubit horns per rabbinic TRADITION (smaller than the bronze altar\'s 1c horns), tapered and leaning outward along the corner diagonal, with a calyx of almond leaves at each foot (dims inferred; U-10).',
    },
    incenseMolding: {
      label: 'Crown (zer)',
      id: 'incenseMolding',
      refs: ['Ex 30:3', 'Ex 37:26'],
      certainty: 'explicit',
      note: 'Gold molding (crown, zer) "round about" the altar (30:3; 37:26, explicit). Its profile and dimensions are NOT stated: a profiled moulding (astragal, cove, beaded band with hanging leaf tips, roll, inner lip) is a traditional reconstruction (dims inferred).',
    },
    incenseOrnament: {
      label: 'Altar ornament',
      id: 'incenseOrnament',
      refs: ['Ex 30:3'],
      certainty: 'inferred',
      note: 'The text describes ONLY the crown (30:3) — no panels, plinth or other ornament. The reconstruction (plant motifs only, per Ex 25:31–36\'s almond language and the ancient Near Eastern vocabulary): framed almond-tree panels, friezes with almond scrolls, a moulded plinth, bead-and-reel corner rolls, and leaf calyces at the horn feet. All sizes and placement inferred; the plinth footing is NOT in the text.',
    },
    incenseRing: {
      label: 'Incense altar ring',
      id: 'incenseRing',
      refs: ['Ex 30:4', 'Ex 37:27'],
      certainty: 'explicit',
      note: 'Two gold rings "under the crown ... on the two opposite sides" (30:4; 37:27, explicit count + relation): ONE centered ring per side (the ESV reading — "two rings of gold ... on two sides of wherein thou shalt put the poles"; 37:27 confirms the pair). Exact offsets not stated, inferred; poles run E–W (mirrors the burnt-offering altar pattern, 27:7).',
    },
    incensePole: {
      label: 'Incense altar pole',
      id: 'incensePole',
      refs: ['Ex 30:5', 'Ex 37:28'],
      certainty: 'explicit',
      note: 'Poles of acacia wood overlaid with gold (30:5; 37:28, explicit material), through the rings (30:5, explicit). Pole COUNT (2) and LENGTH (overhang for carrying) inferred (pair, like 27:6–7).',
    },
    incenseFire: {
      label: 'Firepan and coals',
      id: 'incenseFire',
      refs: ['Ex 30:7–8', 'Ex 40:27'],
      certainty: 'inferred',
      note: 'Aaron burns fragrant incense ON the altar morning and twilight (30:7–8; 40:27 — the burning is explicit), but the text does NOT describe a firepan, coals, or how the incense was kindled on this altar. The gold firepan and its coals are therefore a scene REPRESENTATION (inferred) of the explicit burning; the smoke is toggleable in the scene controls.',
    },
    incenseSmoke: {
      label: 'Incense smoke',
      id: 'incenseSmoke',
      refs: ['Ex 30:7–8', 'Ex 40:27'],
      certainty: 'explicit',
      note: 'Aaron burns fragrant incense on it morning and twilight (30:7–8; 40:27, explicit). The visible smoke — a thin thread rising from the coals, swaying and splitting into wisps — is a scene REPRESENTATION (inferred), toggleable in the scene controls.',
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
  // META.lampstandBody). The geometry is ported from the reference
  // project's realistic build (lampstandOrnament.js): tripod base on
  // leaf-scroll feet (Rashi 25:31), semicircular arms, fluted almond cups
  // each with its OWN calyx + flower (the plain ESV reading of 25:33–34),
  // a lobed calyx boss under each pair of branches (25:35), spouted oil
  // lamps (25:37). The vertical layout is in handbreadths per Menachot
  // 28b tradition (18 hb = 3 cubits — TRADITION; the text gives NO height,
  // U-10 family). Ornament motifs are Ancient Near Eastern plant forms
  // (INFERRED). Branches sweep EAST–WEST (scene choice: the N–S reach
  // would breach the inner south wall — labeled in layout.js).
  // ==================================================================
  const Ls = LAMPSTAND;
  const lx = Ls.center.x; // -11.430 (south side, opposite the table — 40:24)
  const lz = Ls.center.z; // +1.143
  const eps = 1e-9;
  const near = (a, b) => Math.abs(a - b) <= eps;
  // Measured geometry is float32-stored — compare measured values with
  // nearBuilt tolerance (the veil convention, veilAndScreen.js).
  const nearBuilt = (a, b) => Math.abs(a - b) <= 1e-6;

  // One geometry per ESV-counted part (6 branches, 22 cups, 22 calyxes,
  // 3 pair-calyxes, 22 flowers, 7 lamps) + the uncounted body (base +
  // shaft + collars, merged). Local metres; the stand stands at the
  // origin, base on y = 0.
  const lampGeoSet = buildLampstandGeometries(Ls);

  // Each built geometry becomes ONE mesh at the stand's center, tagged
  // with its ESV part metadata.
  const addLampPart = (geometry, key) => {
    const mesh = new THREE.Mesh(geometry, materials.goldSolid);
    mesh.position.set(lx, 0, lz);
    mesh.castShadow = true;
    lampstandGroup.add(tag(mesh, key));
  };

  addLampPart(lampGeoSet.body, 'lampstandBody');

  // Six branches (25:32 — explicit): semicircular arms.
  for (const g of lampGeoSet.branch) {
    addLampPart(g, 'lampBranch');
    diagnostics.lampstand.branchesBuilt += 1;
  }

  // 22 cups (25:33–34), each with its own calyx + flower (the plain ESV
  // reading); 22 flowers, one per cup.
  for (const g of lampGeoSet.cup) {
    addLampPart(g, 'lampCup');
    diagnostics.lampstand.cupsBuilt += 1;
  }
  for (const g of lampGeoSet.calyx) {
    addLampPart(g, 'lampCalyx');
    diagnostics.lampstand.calyxesBuilt += 1;
  }
  for (const g of lampGeoSet.flower) {
    addLampPart(g, 'lampFlower');
    diagnostics.lampstand.flowersBuilt += 1;
  }

  // Three pair-calyxes (25:35 — explicit; the count of pairs, 3, derived):
  // lobed bosses at the arms' spring points on the stem.
  for (const g of lampGeoSet.pairCalyx) {
    addLampPart(g, 'lampCalyx');
    diagnostics.lampstand.pairCalyxesBuilt += 1;
    diagnostics.lampstand.calyxesBuilt += 1;
  }

  // Seven spouted oil lamps (25:37 — explicit count).
  for (const g of lampGeoSet.lamp) {
    addLampPart(g, 'lampBowl');
    diagnostics.lampstand.lampsBuilt += 1;
  }

  // MEASURED facts (float32 geometry): footprint extents + heights. The
  // collider in layout.js declares the coverage; matchesLayout checks the
  // measured footprint fits inside it (containment, not equality — the
  // ornament is organic).
  diagnostics.lampstand.footprintM = {
    x: 2 * lampGeoSet.reachX, // E–W: outer columns' blossom spread
    z: 2 * lampGeoSet.reachZ, // N–S: tripod base paws + leaf feet
  };
  diagnostics.lampstand.seatHeightM = lampGeoSet.seatHeightM; // lamps' seats
  diagnostics.lampstand.totalHeightM = lampGeoSet.heightM; // measured top

  // Seven lamps, kept burning (25:37; Lev 24:2–4 — explicit count). Flame
  // arrangement INFERRED: a cone flame at each lamp's spout (one per
  // column — lampTops are the local spout positions from the ornament
  // module). Materials are BUILDER-LOCAL (the material library has no
  // flame keys) — mirrors the T06 altar-fire convention (local
  // MeshBasicMaterial).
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
  for (const top of lampGeoSet.lampTops) {
    addFlame(lx + top.x, top.y, lz + top.z);
  }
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
  // T19 REBUILD on the reference project's geometry: crown/plinth/
  // almond-tree panels/friezes/corner rolls/horn calyces (the ornament is
  // a reconstruction — the text describes ONLY the crown, 30:3), tapered
  // outward-leaning horns, and a gold firepan + coals + smoke ribbon for
  // the explicit incense (30:7–8; 40:27 — the act is explicit; the
  // pan/coals/smoke are a scene representation, inferred). ONE patched
  // gold material on a builder-local clone (the reference patches its
  // shared GOLD; this project patches only the altar's own copy — ark
  // precedent), merged meshes per part kind (mostHolyPlace precedent).
  // The ESV ring reading is kept: ONE centered ring per side (30:4;
  // 37:27), not the reference's two per side.
  // ==================================================================
  const Ia = INCENSE_ALTAR;
  const ix = Ia.center.x; // -15.088 (2c east of the veil — inferred)
  const iz = Ia.center.z; // 0 (on the axis)
  const S = Ia.lengthM; // 0.4572 (1c square)
  const H = Ia.heightM; // 0.9144 (2c)
  const CW = Ia.crown.widthM, CH = Ia.crown.heightM, LIP = Ia.crown.lipM;
  const RING_R = Ia.ring.radiusM, RING_T = Ia.ring.tubeM, POLE_R = Ia.poles.radiusM;
  const iaRingY = H - Ia.ring.dropM; // rings under the crown (30:4)
  const iaRingZ = S / 2 + RING_R + RING_T * 0.3; // ring/pole axis, just outside the side
  const iaHornX = S / 2 - Ia.hornBaseRadiusM * 0.9; // horn axes from the center
  // Ornament dims (meters, altar-local frame — incenseOrnament.js).
  // ringX = 0: ONE ring centered per side (ESV reading) — the ornament's
  // frieze/plate adaptation (see incenseOrnament.js header).
  const ORN = { S, H, CW, CH, LIP, ringX: 0, ringY: iaRingY, hornX: iaHornX, hornR: Ia.hornBaseRadiusM };

  // Tapered, outward-leaning horn (same shape language as the bronze
  // altar's; reference port): a round tube along a curve, radius lerped
  // base→tip, blunt tip sphere; sunk 5 mm into the top so its open foot
  // is hidden. Horns "of one piece" (30:2; 37:25 — explicit).
  const incenseHorn = (outDir) => {
    const hh = Ia.hornHeightM, out = Ia.hornOutwardM;
    const pts = [[0, 0], [0.05, 0.4], [0.35, 0.75], [1, 1]].map(
      ([o, h]) => new THREE.Vector3(outDir.x * o * out, h * hh, outDir.z * o * out),
    );
    const curve = new THREE.CatmullRomCurve3(pts);
    const ts = 12, rs = 8;
    const tube = new THREE.TubeGeometry(curve, ts, 1, rs, false);
    const p = tube.attributes.position;
    const rBase = Ia.hornBaseRadiusM, rTip = Ia.hornTipRadiusM;
    const c = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i <= ts; i++) {
      curve.getPointAt(i / ts, c);
      const r = THREE.MathUtils.lerp(rBase, rTip, Math.pow(i / ts, 1.4));
      for (let j = 0; j <= rs; j++) {
        const k = i * (rs + 1) + j;
        v.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c);
        p.setXYZ(k, v.x, v.y, v.z);
      }
    }
    return [tube, new THREE.SphereGeometry(rTip, 8, 6).translate(pts[3].x, pts[3].y, pts[3].z)];
  };
  const hornParts = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const dir = new THREE.Vector3(sx, 0, sz).normalize();
      for (const geo of incenseHorn(dir)) {
        hornParts.push(part(geo, { pos: [sx * iaHornX, H - 0.005, sz * iaHornX] }));
      }
    }
  }
  const hornGeo = merge(hornParts);
  hornGeo.computeBoundingBox();
  diagnostics.incenseAltar.hornsBuilt = 4;
  diagnostics.incenseAltar.hornTopM = hornGeo.boundingBox.max.y; // MEASURED (float32)

  // The altar's own gold: a BUILDER-LOCAL clone of materials.goldOverlay.
  // An altar burned on twice a day (30:7–8): soot and resin blacken the
  // top round the firepan and run down the sides in streaks; grime sits
  // on the ground of the relief; the pole ends and the crown's edge are
  // dull and smudged where it is carried and steadied; a little grey ash
  // lies on the top. Masks are in the altar's LOCAL frame — every merged
  // mesh carries its geometry in altar-local coordinates (meshes at the
  // altar's center), so one patched material serves them all.
  const goldMat = materials.goldOverlay.clone();
  goldMat.name = 'incense-altar-gold';
  addGoldPatina(goldMat, { scale: 2.0, tarnish: 0.2, grime: 0.4 }); // reference values
  const gb = incenseGroundBoxes(ORN);
  const yc = H + LIP - 0.008; // the crown's top edge
  const poleEnd = S / 2 + Ia.poles.overhangM;
  const hc = S / 2 + CW; // the crown's outer face
  const inner = hc - CW - 0.004; // inside the crown (the top's clear area)
  addGoldWear(goldMat, {
    boxes: [
      { ...gb.body, ground: 0.3, contact: 0.35, reach: 0.02 },
      { ...gb.crownBand, ground: 0.28 },
      { ...gb.plinthBand, ground: 0.28 },
    ],
    crevice: 0.7,
    handling: [
      ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => (
        { a: [sx * (S / 2 + 0.12), iaRingY, sz * iaRingZ], b: [sx * poleEnd, iaRingY, sz * iaRingZ], r: 0.05 }))),
      ...[-1, 1].flatMap((s) => [
        { a: [s * hc, yc, -0.08], b: [s * hc, yc, 0.08], r: 0.04, strength: 0.7 },
        { a: [-0.08, yc, s * hc], b: [0.08, yc, s * hc], r: 0.04, strength: 0.7 },
      ]),
    ],
    soot: {
      center: [0, H, 0], radius: [0.16, 0.4], height: [H - 0.14, H + 0.01], strength: 0.62,
      streak: 0.12, inner: 0.7,
    },
    dust: {
      y: H - 0.003, height: 0.02, min: [-inner, -inner], max: [inner, inner],
      amount: 0.3, color: [0.36, 0.34, 0.31],
      spots: [{ min: [-0.13, -0.13], max: [0.13, 0.13], flour: 0.4, crumbs: 0 }],
    },
    low: { height: 0.1, strength: 0.25 },
  });

  // Merged meshes per part kind, all on the altar's gold (project
  // convention: merged geometry + per-part tagging; mostHolyPlace
  // precedent).
  const addGold = (geo, name, tagKey, cast) => {
    const mesh = new THREE.Mesh(geo, goldMat);
    mesh.name = name;
    mesh.position.set(ix, 0, iz);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    incenseGroup.add(tag(mesh, tagKey));
    return mesh;
  };
  // Body: the solid block (30:1 — plain reading, no boards). MEASURED
  // from the built geometry for the diagnostics.
  const bodyGeo = merge([boxPart(S, H, S, [0, H / 2, 0])]);
  bodyGeo.computeBoundingBox();
  diagnostics.incenseAltar.bodyBuilt = true;
  diagnostics.incenseAltar.footprintM = {
    x: bodyGeo.boundingBox.max.x - bodyGeo.boundingBox.min.x,
    z: bodyGeo.boundingBox.max.z - bodyGeo.boundingBox.min.z,
  };
  diagnostics.incenseAltar.bodyHeightM = bodyGeo.boundingBox.max.y - bodyGeo.boundingBox.min.y;
  diagnostics.incenseAltar.centerM = { x: ix, z: iz };
  addGold(bodyGeo, 'incense-body', 'incenseBody', true);
  // Crown (zer, 30:3; 37:26 — explicit; profile inferred) + the
  // reconstruction ornament (panels/friezes/plinth/corner rolls/horn
  // calyces — incenseOrnament.js; the text describes ONLY the crown).
  const orn = incenseOrnamentParts(ORN);
  addGold(merge(orn.crown), 'incense-crown', 'incenseMolding', false);
  addGold(merge([...orn.panels, ...orn.plinth, ...orn.corners, ...orn.calyx]), 'incense-ornament', 'incenseOrnament', false);
  diagnostics.incenseAltar.moldingBuilt = true;
  diagnostics.incenseAltar.ornamentBuilt = true;
  // Horns of one piece with the top, at the four corners (30:2; 37:25 —
  // explicit; count INFERRED by analogy with 27:2).
  addGold(hornGeo, 'incense-horns', 'incenseHorn', true);
  // Two gold rings under the crown on the two OPPOSITE (N/S) sides, ONE
  // centered per side (30:4; 37:27 — explicit count + relation; ESV
  // reading), and two poles E–W through them (30:5; 37:28 — explicit
  // material; count INFERRED, mirrors 27:6–7).
  const ringParts = [];
  for (const sz of [-1, 1]) {
    ringParts.push(
      part(new THREE.TorusGeometry(RING_R, RING_T, 8, 20).rotateY(Math.PI / 2), {
        pos: [0, iaRingY, sz * iaRingZ],
      }),
    );
  }
  addGold(merge(ringParts), 'incense-rings', 'incenseRing', false);
  diagnostics.incenseAltar.ringsBuilt = ringParts.length;
  const poleParts = [];
  for (const sz of [-1, 1]) {
    poleParts.push(
      part(new THREE.CylinderGeometry(POLE_R, POLE_R, 2 * poleEnd, 10).rotateZ(Math.PI / 2), {
        pos: [0, iaRingY, sz * iaRingZ],
      }),
    );
  }
  addGold(merge(poleParts), 'incense-poles', 'incensePole', true);
  diagnostics.incenseAltar.polesBuilt = poleParts.length;
  // The gold firepan on top (a shallow dish) holding the coals — NOT in
  // the text: a scene representation (inferred) of the explicit incense
  // (30:7–8; 40:27). Profile ported from the reference (traditional form,
  // inferred); the pan is effect-scale (meters), not cubit-converted.
  const panR = Ia.panRadiusM;
  const panProfile = [[0, 0], [0.7, 0], [0.92, 0.35], [1, 1], [0.94, 1], [0.84, 0.45], [0.65, 0.3], [0, 0.3]];
  const panGeo = new THREE.LatheGeometry(
    panProfile.map(([f, y]) => new THREE.Vector2(f * panR, y * 0.07)),
    28,
  );
  const panMesh = addGold(panGeo, 'incense-firepan', 'incenseFire', true);
  panMesh.position.y = H; // the pan sits ON the top
  diagnostics.incenseAltar.firePanBuilt = true;

  // Coals in the pan — scene representation (inferred; the text does not
  // describe them — Lev 16:12's censer coals come from the BRONZE altar).
  // The vertex colour doubles as a per-vertex glow factor, so each coal
  // is hot in patches (cracks) and dark ash in others. The reference's
  // base emissive intensity 10.0 assumes a bloom pass; this project
  // renders without bloom/tone mapping, so the glow is scaled down (the
  // altar fire's light-scaling precedent) — hot cracks clip to orange-
  // white while each coal's body stays coal-dark.
  const coalMat = new THREE.MeshStandardMaterial({
    name: 'incense-coals',
    color: 0x1c110c,
    roughness: 0.95,
    metalness: 0,
    vertexColors: true,
    emissive: 0xff5a14,
    emissiveIntensity: 2.2,
  });
  coalMat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= vColor.rgb;',
    );
  };
  coalMat.customProgramCacheKey = () => 'incense-coals-v1';
  let coalSeed = 23;
  const coalRnd = () => ((coalSeed = (coalSeed * 16807) % 2147483647) - 1) / 2147483646;
  const coalParts = [];
  const coalSpots = [
    [0, 0, 0.045, 1.0], [0.1, 0.04, 0.038, 0.9], [-0.09, 0.07, 0.04, 0.8], [0.03, -0.11, 0.04, 1.0],
    [-0.12, -0.05, 0.035, 0.6], [0.14, -0.07, 0.03, 0.5], [-0.02, 0.14, 0.03, 0.7], [0.06, 0.1, 0.03, 0.9],
  ];
  for (const [x, z, rad, heat] of coalSpots) {
    const g = new THREE.IcosahedronGeometry(rad, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const f = 0.82 + coalRnd() * 0.36;
      p.setXYZ(i, p.getX(i) * f * 1.15, p.getY(i) * f * 0.8, p.getZ(i) * f * 1.15);
    }
    g.computeVertexNormals();
    const col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      // Hot patches (the glowing cracks) between darker ash.
      const h = heat * Math.pow(coalRnd(), 2.2) * (p.getY(i) > 0 ? 1.5 : 0.5);
      col.set([h, h * h * 0.8, h * h * h * 0.5], i * 3);
    }
    // The color attribute goes on AFTER part() (part normalizes to
    // position/normal/uv only) — reference order.
    const pg = part(g, { pos: [x, 0.03 + rad * 0.7 + (x === 0 && z === 0 ? 0.02 : 0), z] });
    pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    coalParts.push(pg);
  }
  const coalGeo = merge(coalParts);
  const coalMesh = new THREE.Mesh(coalGeo, coalMat);
  coalMesh.name = 'incense-coals';
  coalMesh.position.set(ix, H, iz);
  tag(coalMesh, 'incenseFire');
  incenseGroup.add(coalMesh);
  diagnostics.incenseAltar.coalsBuilt = coalParts.length;

  // Incense smoke — the reference's ribbon thread rising from the coals
  // (scene REPRESENTATION, inferred), toggleable via SceneManager (target
  // name 'holyPlace.incenseSmoke'). The ribbon is a see-through effect —
  // it must not intercept selection rays.
  const smoke = createIncenseSmoke();
  smoke.mesh.position.set(ix, H + 0.14, iz);
  smoke.mesh.raycast = () => {};
  smokeGroup.add(tag(smoke.mesh, 'incenseSmoke'));
  diagnostics.incenseAltar.smokeVisible = true;

  // Per-frame driver (SceneManager render loop): the smoke thread's time
  // uniform + the coals' slow breathing pulse (gentle, never a flicker —
  // reference update, scaled to this project's clipped emissive). Skips
  // the smoke while it is toggled off.
  function updateFx(elapsed) {
    if (smokeGroup.visible) smoke.update(elapsed);
    coalMat.emissiveIntensity =
      2.2 + 0.3 * Math.sin(elapsed * 1.3) * Math.sin(elapsed * 0.37 + 1.1) + 0.08 * Math.sin(elapsed * 3.1);
  }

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
    lb.lampsBuilt === Ls.lamps && // 7 — explicit (25:37)
    lb.flamesBuilt === Ls.lamps && // 7 — explicit (25:37)
    lb.utensilsBuilt.tongs === Ls.utensils.tongs && // counts inferred (25:38)
    lb.utensilsBuilt.trays === Ls.utensils.trays &&
    // The lamps' seats at 18 hb (Menachot 28b tradition — the text gives
    // NO height); measured geometry is float32 (nearBuilt):
    nearBuilt(lb.seatHeightM, Ls.heightM) &&
    // MEASURED footprint fits the declared collider coverage (E–W: outer
    // arm + ornament reach; N–S: base reach) — containment, not equality
    // (the ornament is organic); 1e-6 = float32 storage slack:
    lb.footprintM.x <= 2 * (Ls.armRadiiHb[0] + Ls.ornamentReachHb) * Ls.hbM + 1e-6 &&
    lb.footprintM.z <= 2 * Ls.baseReachM + 1e-6 &&
    // Altar of incense (30:1–10; 37:25–28):
    ib.bodyBuilt === true && // solid block (30:1 — plain reading)
    ib.hornsBuilt === Ia.hornCount && // 4 — inferred by analogy (27:2)
    ib.moldingBuilt === true && // crown explicit (30:3; profile inferred)
    ib.ornamentBuilt === true && // reconstruction (inferred — text: only the crown)
    ib.ringsBuilt === 2 && // explicit (30:4; one centered per side — ESV)
    ib.polesBuilt === 2 && // inferred pair (30:5)
    ib.firePanBuilt === true && // scene representation (inferred)
    ib.coalsBuilt === 8 && // scene representation (inferred)
    // MEASURED body vs the declared constants (float32 geometry slack):
    nearBuilt(ib.footprintM.x, Ia.lengthM) &&
    nearBuilt(ib.footprintM.z, Ia.widthM) &&
    nearBuilt(ib.bodyHeightM, Ia.heightM) &&
    // MEASURED horn top vs the built geometry's own dimensions (0.45c
    // tradition horns, sunk 5 mm into the top, blunt tip sphere — U-10):
    nearBuilt(ib.hornTopM, H - 0.005 + Ia.hornHeightM + Ia.hornTipRadiusM) &&
    near(ib.centerM.x, Ia.center.x) &&
    near(ib.centerM.z, Ia.center.z) &&
    ib.smokeVisible === true;

  return { group, diagnostics, updateFx };
}
