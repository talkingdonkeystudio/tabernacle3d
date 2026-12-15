// ============================================================================
// Tent coverings builder (T05) — Exodus 26:1–14; 36:8–19; Numbers 4:6–11.
// ----------------------------------------------------------------------------
// Builds the covering stack over the T04 frame, one named subgroup per layer
// (peel/reveal hooks for T12; layer order is a DISPUTED scene choice, U-1):
//
//   1. linenTabernacle — ten curtains of fine twined linen with blue, purple,
//      and scarlet yarn and Cherubim worked in; each 28 × 4 cubits (26:1–2),
//      coupled two fives by 50 gold clasps on 50 blue loops (26:3–6).
//      Rendered per the layout.js drape model: flat roof at wall-top height,
//      ten 4-cubit breadths as strips running N–S across the 10-cubit span,
//      the 28-cubit run centered in the 30-cubit span (1-cubit inset each
//      end — (30 − 28) / 2, derived). Drape INFERRED (U-2) — the text never
//      states how the excess linen is folded.
//   2. goatsHairTent — eleven curtains of goats' hair, each 30 × 4 (26:7–8),
//      coupled 5 + 6 (26:9) by 50 bronze clasps (26:11); the sixth doubled
//      at the front (26:9 — the door-covering FUNCTION is inferred, U-2/U-3;
//      the fold is disputed); the half curtain that remains over the back
//      (26:12); one-cubit side overhangs (26:13). Scene geometry per
//      layout.js: low ridge over the centerline, roof panels falling to the
//      wall tops, overhang skirts outside the board faces, front flap and
//      back panel — all INFERRED (U-2).
//   3–5. ramsSkins → tachash → goatskins — rams' skins dyed red, tachash
//      (translation DISPUTED, U-11), and goatskins "on top" (26:14; 36:19).
//      ORDER DISPUTED (U-1): the stack follows the Numbers 4:6–11 transport
//      order only; no layer is ever claimed as the correct reconstruction.
//
// Pegs and cords (TENT_PEG / TENT_CORD in layout.js): bronze pegs are
// EXPLICIT (38:20; Num 4:32) but count, positions, and dimensions are not
// stated — the reconstruction mirrors the court-peg pattern (U-15 family):
// one stake per goat-hair curtain breadth along each side overhang, head
// leaning outward, cord from the eave edge to the peg head. Peg material is
// explicit; everything else INFERRED.
//
// Every returned mesh carries userData.biblical {refs, certainty, note}.
// buildCoverings() is headless-safe; diagnostics.matchesLayout must be true.
// ============================================================================

import * as THREE from 'three';
import {
  cubits,
  TENT,
  TENT_ANCHORS,
  LINEN_TABERNACLE,
  GOATS_HAIR_TENT,
  OUTER_SKINS,
  TENT_PEG,
  TENT_CORD,
} from '../config/layout.js';

/**
 * Build the covering-stack group.
 * @param {Object<string, THREE.Material>} materials — from createMaterials()
 * @returns {{ group: THREE.Group, diagnostics: Object }}
 */
export function buildCoverings(materials) {
  const group = new THREE.Group();
  group.name = 'coverings';

  const diagnostics = {
    layers: ['linenTabernacle', 'goatsHairTent', 'ramsSkins', 'tachash', 'goatskins'],
    linen: {
      curtainStrips: 0, // rendered strips (10 — one per curtain's gathered breadth)
      goldClasps: 0, // explicit count (26:6)
    },
    goatsHair: {
      roofPanels: 0,
      overhangPanels: 0,
      frontFlaps: 0,
      backPanels: 0,
      bronzeClasps: 0, // explicit count (26:11)
    },
    outerSkins: [], // per-layer { key, label, meshes, stepM }
    pegsBuilt: 0, // inferred count model (U-15 family)
    cordsBuilt: 0, // inferred (cord material never stated)
    derivedTotals: {
      totalCurtains: LINEN_TABERNACLE.curtains + GOATS_HAIR_TENT.curtains, // 21, derived
      goldClasps: LINEN_TABERNACLE.clasps, // explicit (26:6)
      bronzeClasps: GOATS_HAIR_TENT.clasps, // explicit (26:11)
    },
    layerOrderClaim: 'DISPUTED: stack follows Num 4:6–11 transport order only (U-1)',
    tachashTranslationClaim: 'none: translation disputed (U-11)',
    matchesLayout: false,
  };

  // ------------------------------------------------------------------
  // Shared geometry, all derived from the layout constants (metres).
  // ------------------------------------------------------------------
  const {
    westFaceX,
    eastFaceX,
    northFaceZ,
    southFaceZ,
    centerX,
  } = TENT_ANCHORS;
  const wallTop = TENT.wallHeightM; // 4.572 — board tops; drape springing line
  const halfWidth = TENT.widthM / 2; // 2.286

  // Linen roof: 28-cubit run centered in the 30-cubit span (1-cubit inset
  // each end — (30 − 28) / 2, derived); the ten gathered breadths (1 cubit
  // each in the scene model) span the full 10-cubit width.
  const linenHalfRun = LINEN_TABERNACLE.lengthM / 2; // 6.4008 (28c / 2)
  const linenZMin = northFaceZ; // -2.286
  const linenStripW = TENT.widthM / LINEN_TABERNACLE.curtains; // 0.4572 (1c)

  // Goat-hair envelope (U-2 scene model): ridge over the centerline, roof
  // panels falling to the wall tops, skirts outside the board faces to the
  // eave edge, where the pegs' cords land.
  const goatRidgeY = GOATS_HAIR_TENT.ridgeHeightM; // wallTop + 0.5c
  const goatEaveY = wallTop - GOATS_HAIR_TENT.eaveDropM; // wallTop - 1.5c
  const goatEaveZ = halfWidth + GOATS_HAIR_TENT.sideOverhangM; // ±(5c + 1c)
  const goatHalfRun = GOATS_HAIR_TENT.lengthM / 2; // 6.858 (30c / 2)

  // Outer-skin shells step outward from the goat-hair envelope.
  const skinStep = OUTER_SKINS.layerStepM; // 0.35c per layer (inferred)

  // ------------------------------------------------------------------
  // Per-part biblical metadata (attached to every mesh for the T11 panels).
  // ------------------------------------------------------------------
  const META = {
    linenCurtain: {
      label: 'Linen curtain',
      id: 'linenCurtain',
      refs: ['Ex 26:1–6', 'Ex 36:8–13'],
      certainty: 'explicit',
      note: 'Fine twined linen with blue, purple, and scarlet yarn, Cherubim of the skillful worker (26:1), explicit. Ten curtains, each 28 × 4 cubits (26:2), explicit; coupled two fives (26:3), explicit. The flat-roof drape and the gathering of each 4-cubit breadth into a 1-cubit strip across the 10-cubit span are INFERRED: the text never states how the excess linen is arranged.',
    },
    linenClasp: {
      label: 'Linen clasp',
      id: 'linenClasp',
      refs: ['Ex 26:6', 'Ex 36:13'],
      certainty: 'explicit',
      note: 'Fifty gold clasps coupling the two sets of five so the tabernacle is one (26:6), explicit; the loop material is blue (26:4). Clasp size and exact placement along the coupled seam are INFERRED (the text gives the count and material only).',
    },
    goatHairCurtain: {
      label: 'Goat-hair curtain',
      id: 'goatHairCurtain',
      refs: ['Ex 26:7–11', 'Ex 36:14–18'],
      certainty: 'explicit',
      note: "Goats'-hair tent over the tabernacle: eleven curtains, each 30 × 4 cubits (26:7–8), explicit; coupled five by themselves and six by themselves (26:9), explicit; fifty loops and fifty BRONZE clasps (26:10–11), explicit (loop material not stated). The low-ridge drape, the overhang skirts, the front flap (the sixth curtain's doubled-front door-covering function is INFERRED; the fold is disputed), and the back panel are INFERRED scene choices.",
    },
    goatHairClasp: {
      label: 'Goat-hair clasp',
      id: 'goatHairClasp',
      refs: ['Ex 26:11', 'Ex 36:18'],
      certainty: 'explicit',
      note: 'Fifty bronze clasps putting the two goat-hair sets into one tabernacle (26:11), explicit. Size and placement along the coupled seams are INFERRED.',
    },
    outerSkin: {
      label: 'Outer covering',
      id: 'outerSkin',
      refs: ['Ex 26:14', 'Ex 36:19'],
      certainty: 'explicit-material / disputed-order',
      note: 'The outer coverings (26:14; 36:19): materials explicit, DIMENSIONS never stated, and the ORDER of the layers is disputed. The scene stack ramsSkins → tachash → goatskins follows the Numbers 4:6–11 transport order only; never claimed as the correct reconstruction. Tachash translation disputed: no translation is claimed.',
    },
    peg: {
      label: 'Tent peg',
      id: 'tentPeg',
      refs: ['Ex 38:20', 'Num 4:32'],
      certainty: 'explicit-material',
      note: 'Bronze pegs for the tabernacle: EXPLICIT (38:20; inventoried with the cords at Num 4:32). Count, positions, and dimensions are NOT stated: the scene mirrors the court-peg pattern, one stake per goat-hair curtain breadth along each side overhang, head leaning outward, cord from eave edge to peg head. INFERRED count model; labeled in the UI.',
    },
    cord: {
      label: 'Tent cord',
      id: 'tentCord',
      refs: ['Num 3:37', 'Num 4:32'],
      certainty: 'inferred',
      note: "Cords paired with the tabernacle pegs in the transport lists (Num 3:37; 4:32): the pairing is explicit, the cord MATERIAL is not stated (scene: goats' hair). Dimensions inferred.",
    },
  };

  const tagged = (mesh, key, name) => {
    mesh.name = name;
    mesh.userData.biblical = META[key];
    return mesh;
  };

  // ------------------------------------------------------------------
  // Layer 1 — linen tabernacle (26:1–6; 36:8–13).
  // Flat roof at wall-top height; ten strips (one per curtain, each
  // 4-cubit breadth gathered to 1 cubit across the 10-cubit span — U-2);
  // the two coupled sets meet at the N–S centerline seam, where the 50
  // gold clasps run (26:4–6: loops on the outermost edges, opposite one
  // another).
  // ------------------------------------------------------------------
  const linen = new THREE.Group();
  linen.name = 'coverings.linenTabernacle';

  for (let i = 0; i < LINEN_TABERNACLE.curtains; i++) {
    const strip = new THREE.Mesh(
      new THREE.PlaneGeometry(LINEN_TABERNACLE.lengthM, linenStripW),
      materials.needleworkMixed
    );
    strip.rotation.x = -Math.PI / 2; // face up
    strip.position.set(
      centerX,
      LINEN_TABERNACLE.ridgeHeightM,
      linenZMin + (i + 0.5) * linenStripW
    );
    tagged(strip, 'linenCurtain', `coverings.linenStrip${i + 1}`);
    linen.add(strip);
    diagnostics.linen.curtainStrips++;
  }

  // 50 gold clasps along the coupled seam (z = 0), spread over the 28-cubit
  // run. Placement inferred; count and gold material explicit.
  const claspGeo = new THREE.SphereGeometry(cubits(0.09), 10, 8);
  const seamSpan = LINEN_TABERNACLE.lengthM - 2 * cubits(0.5); // keep off the ends
  for (let i = 0; i < LINEN_TABERNACLE.clasps; i++) {
    const t = LINEN_TABERNACLE.clasps === 1 ? 0.5 : i / (LINEN_TABERNACLE.clasps - 1);
    const clasp = new THREE.Mesh(claspGeo, materials.goldSolid);
    clasp.position.set(
      centerX - linenHalfRun + cubits(0.5) + t * seamSpan,
      LINEN_TABERNACLE.ridgeHeightM + cubits(0.04),
      0
    );
    tagged(clasp, 'linenClasp', `coverings.linenClasp${i + 1}`);
    linen.add(clasp);
    diagnostics.linen.goldClasps++;
  }

  group.add(linen);

  // ------------------------------------------------------------------
  // Layer 2 — goat-hair tent (26:7–13; 36:14–18).
  // Roof panels: ridge (z=0, ridgeHeightM) → wall-top edges (z=±halfWidth,
  // wallTop). Overhang skirts: wall-top edges → eave edge (z=±goatEaveZ,
  // goatEaveY), outside the board faces (26:13 explicit). Front flap at the
  // east door plane (doorOpeningM wide, frontFlapDropM deep, INFERRED).
  // Back panel at the west face (26:12; depth inferred). Bronze clasps
  // along the two coupled seams (26:11).
  // ------------------------------------------------------------------
  const goat = new THREE.Group();
  goat.name = 'coverings.goatsHairTent';

  // Sloped quadrilateral panel between two (x, y, z) edge lines. Point
  // order (p1 west, p2 west edge, p3 east, p4 east edge) with index
  // [0,1,2, 1,3,2] winds the SOUTH panels outward; the mirrored NORTH
  // panels need `flip` so their normals face up/out instead of down/in.
  const quadPanel = (p1, p2, p3, p4, mat, name, key, flip = false) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [...p1, ...p2, ...p3, ...p4],
        3
      )
    );
    geo.setIndex(flip ? [2, 1, 0, 2, 3, 1] : [0, 1, 2, 1, 3, 2]);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    return tagged(mesh, key, name);
  };

  // Triangular panel (single triangle) — used to close the gable ends of
  // the outer-skin shells. Point order chosen so the normal faces outward
  // along the end plane's axis (east gable +X, west gable −X).
  const triPanel = (p1, p2, p3, mat, name, key) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([...p1, ...p2, ...p3], 3)
    );
    geo.setIndex([0, 1, 2]);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    return tagged(mesh, key, name);
  };

  // Roof panels (ridge → wall-top edges), full 30-cubit run.
  for (const zSign of [-1, 1]) {
    const panel = quadPanel(
      [westFaceX, goatRidgeY, 0],
      [westFaceX, wallTop, zSign * halfWidth],
      [eastFaceX, goatRidgeY, 0],
      [eastFaceX, wallTop, zSign * halfWidth],
      materials.goatsHair,
      zSign < 0 ? 'coverings.goatHairRoofNorth' : 'coverings.goatHairRoofSouth',
      'goatHairCurtain',
      zSign < 0 // mirrored winding: north panels face up/out
    );
    goat.add(panel);
    diagnostics.goatsHair.roofPanels++;
  }

  // Overhang skirts (wall-top edge → eave edge), outside the board faces.
  for (const zSign of [-1, 1]) {
    const skirt = quadPanel(
      [westFaceX, wallTop, zSign * halfWidth],
      [westFaceX, goatEaveY, zSign * goatEaveZ],
      [eastFaceX, wallTop, zSign * halfWidth],
      [eastFaceX, goatEaveY, zSign * goatEaveZ],
      materials.goatsHair,
      zSign < 0 ? 'coverings.goatHairSkirtNorth' : 'coverings.goatHairSkirtSouth',
      'goatHairCurtain',
      zSign < 0 // mirrored winding: north skirt faces up/out
    );
    goat.add(skirt);
    diagnostics.goatsHair.overhangPanels++;
  }

  // Front flap at the east door plane (26:9 — the sixth curtain doubled at
  // the front; the door-covering FUNCTION is inferred U-3, the fold is
  // disputed U-2). Scene: a doorOpeningM-wide panel hanging frontFlapDropM
  // from the ridge line, centered on z = 0.
  const flap = new THREE.Mesh(
    new THREE.PlaneGeometry(
      GOATS_HAIR_TENT.doorOpeningM,
      GOATS_HAIR_TENT.frontFlapDropM
    ),
    materials.goatsHair
  );
  flap.rotation.y = Math.PI / 2; // face +X (east, toward the entrance)
  flap.position.set(
    eastFaceX,
    goatRidgeY - GOATS_HAIR_TENT.frontFlapDropM / 2,
    0
  );
  tagged(flap, 'goatHairCurtain', 'coverings.goatHairFrontFlap');
  goat.add(flap);
  diagnostics.goatsHair.frontFlaps++;

  // Back panel at the west face (26:12 — the half curtain that remains
  // hangs over the back; the backOverhangM depth is INFERRED). Spans the
  // full overhang width, hanging below the wall top.
  const back = new THREE.Mesh(
    new THREE.PlaneGeometry(
      2 * goatEaveZ,
      GOATS_HAIR_TENT.backOverhangM
    ),
    materials.goatsHair
  );
  back.rotation.y = -Math.PI / 2; // face -X (west, outward)
  back.position.set(westFaceX, wallTop - GOATS_HAIR_TENT.backOverhangM / 2, 0);
  tagged(back, 'goatHairCurtain', 'coverings.goatHairBackPanel');
  goat.add(back);
  diagnostics.goatsHair.backPanels++;

  // 50 bronze clasps along the coupled seam at the ridge (the two sets —
  // five and six — meet over the centerline in this scene model). Count
  // and bronze material explicit (26:11); placement along the seam is
  // INFERRED.
  const goatSeamSpan = GOATS_HAIR_TENT.lengthM - 2 * cubits(0.5);
  for (let i = 0; i < GOATS_HAIR_TENT.clasps; i++) {
    const t = i / (GOATS_HAIR_TENT.clasps - 1);
    const clasp = new THREE.Mesh(claspGeo, materials.bronze);
    clasp.position.set(
      westFaceX + cubits(0.5) + t * goatSeamSpan,
      goatRidgeY + cubits(0.04),
      0
    );
    tagged(clasp, 'goatHairClasp', `coverings.goatHairClasp${i + 1}`);
    goat.add(clasp);
    diagnostics.goatsHair.bronzeClasps++;
  }

  group.add(goat);

  // ------------------------------------------------------------------
  // Layers 3–5 — the outer skins (26:14; 36:19). Dimensions are NEVER
  // stated; each shell is the goat-hair envelope stepped outward by
  // layerStepM per layer (INFERRED), with the gable ends closed by
  // triangles. ORDER DISPUTED (U-1): the stack ramsSkins → tachash →
  // goatskins follows the Num 4:6–11 transport order only — never claimed
  // as the correct reconstruction. Tachash translation disputed (U-11).
  // ------------------------------------------------------------------
  const LAYER_NAME = {
    ramsSkinsDyedRed: 'ramsSkins',
    tachash: 'tachash',
    goatsSkins: 'goatskins',
  };
  OUTER_SKINS.skins.forEach((skin, idx) => {
    const layerName = LAYER_NAME[skin.key];
    const layer = new THREE.Group();
    layer.name = `coverings.${layerName}`;
    const off = (idx + 1) * skinStep;
    const ridgeY = goatRidgeY + off;
    const eaveZ = goatEaveZ + off;
    const xWest = westFaceX - off;
    const xEast = eastFaceX + off;
    const mat = materials[skin.key];

    // Roof slopes (stepped ridge → stepped eave edges), full run.
    for (const zSign of [-1, 1]) {
      const roof = quadPanel(
        [xWest, ridgeY, 0],
        [xWest, goatEaveY, zSign * eaveZ],
        [xEast, ridgeY, 0],
        [xEast, goatEaveY, zSign * eaveZ],
        mat,
        `coverings.${layerName}.roof${zSign < 0 ? 'North' : 'South'}`,
        'outerSkin',
        zSign < 0
      );
      layer.add(roof);
    }

    // Gable closures: one triangle per end. Vertex order chosen so the
    // normal faces outward (east gable +X, west gable −X).
    const eaveS = [0, goatEaveY, eaveZ];
    const eaveN = [0, goatEaveY, -eaveZ];
    const eastGable = triPanel(
      [xEast, ridgeY, 0],
      [xEast, eaveS[1], eaveS[2]],
      [xEast, eaveN[1], eaveN[2]],
      mat,
      `coverings.${layerName}.gableEast`,
      'outerSkin'
    );
    const westGable = triPanel(
      [xWest, ridgeY, 0],
      [xWest, eaveN[1], eaveN[2]],
      [xWest, eaveS[1], eaveS[2]],
      mat,
      `coverings.${layerName}.gableWest`,
      'outerSkin'
    );
    layer.add(eastGable);
    layer.add(westGable);

    group.add(layer);
    diagnostics.outerSkins.push({
      key: skin.key,
      label: skin.label,
      layer: layerName,
      meshes: layer.children.length,
      stepM: off,
    });
  });

  // ------------------------------------------------------------------
  // Pegs and cords (TENT_PEG / TENT_CORD). Bronze is EXPLICIT (38:20; Num
  // 4:32); count, positions, and dimensions are NOT stated — INFERRED
  // model (U-15 family): one stake per goat-hair curtain along each side
  // overhang (11 per side, 22 total), tip at the ground eaveOffsetM
  // outside the eave edge, head leaning outward/away from the tent, cord
  // from the eave edge to the peg head.
  // ------------------------------------------------------------------
  const pegGeo = new THREE.CylinderGeometry(
    TENT_PEG.radiusM,
    TENT_PEG.radiusM * 0.3,
    TENT_PEG.lengthM,
    8
  );
  const pegHeadY = TENT_PEG.lengthM * Math.cos(TENT_PEG.tiltRad);
  const pegHeadOut =
    TENT_PEG.eaveOffsetM + TENT_PEG.lengthM * Math.sin(TENT_PEG.tiltRad);
  // Cord runs from the eave edge down to the peg head (same geometry on
  // both sides — one cylinder geometry, two orientations).
  const cordDirS = new THREE.Vector3(
    0,
    pegHeadY - goatEaveY,
    pegHeadOut
  ).normalize();
  const cordDirN = new THREE.Vector3(
    0,
    pegHeadY - goatEaveY,
    -pegHeadOut
  ).normalize();
  const UP = new THREE.Vector3(0, 1, 0);
  const cordQuatS = new THREE.Quaternion().setFromUnitVectors(UP, cordDirS);
  const cordQuatN = new THREE.Quaternion().setFromUnitVectors(UP, cordDirN);
  const cordLen = Math.hypot(pegHeadY - goatEaveY, pegHeadOut);
  const cordGeo = new THREE.CylinderGeometry(
    TENT_CORD.radiusM,
    TENT_CORD.radiusM,
    cordLen,
    6
  );
  const cordMidY = (goatEaveY + pegHeadY) / 2;
  const cordMidOut = pegHeadOut / 2;

  const pegsPerSide = GOATS_HAIR_TENT.curtains; // one per curtain — inferred
  for (const zSign of [-1, 1]) {
    for (let i = 0; i < pegsPerSide; i++) {
      const x =
        westFaceX + ((i + 0.5) / pegsPerSide) * GOATS_HAIR_TENT.lengthM;
      const peg = new THREE.Mesh(pegGeo, materials.bronze);
      peg.position.set(
        x,
        (TENT_PEG.lengthM / 2) * Math.cos(TENT_PEG.tiltRad),
        zSign *
          (goatEaveZ +
            TENT_PEG.eaveOffsetM +
            (TENT_PEG.lengthM / 2) * Math.sin(TENT_PEG.tiltRad))
      );
      peg.rotation.x = zSign * TENT_PEG.tiltRad; // head leans outward
      peg.castShadow = true;
      tagged(
        peg,
        'peg',
        `coverings.tentPeg${zSign < 0 ? 'N' : 'S'}${i + 1}`
      );
      goat.add(peg);
      diagnostics.pegsBuilt++;

      const cord = new THREE.Mesh(cordGeo, materials.goatsHair);
      cord.position.set(x, cordMidY, zSign * (goatEaveZ + cordMidOut));
      cord.quaternion.copy(zSign < 0 ? cordQuatN : cordQuatS);
      tagged(
        cord,
        'cord',
        `coverings.tentCord${zSign < 0 ? 'N' : 'S'}${i + 1}`
      );
      goat.add(cord);
      diagnostics.cordsBuilt++;
    }
  }

  // ------------------------------------------------------------------
  // Door-plane report: the goat-hair tent has NO east-face panel besides
  // the front flap, so the entrance plane at eastFaceX stays open from the
  // ground up to the flap's bottom edge (well above head height). Width
  // 2 cubits (U-3 inferred); the flap covers only the upper strip. The
  // ridge clasps and the side pegs/cords sit clear of the door strip.
  // Reported for the T10 collision work — no threshold asserted here.
  // ------------------------------------------------------------------
  diagnostics.door = {
    planeX: eastFaceX,
    flapWidthM: GOATS_HAIR_TENT.doorOpeningM,
    flapBottomM: goatRidgeY - GOATS_HAIR_TENT.frontFlapDropM,
    note: 'entrance plane open below the flap by construction: no east-face panel besides the flap (width 2c, U-3 inferred)',
  };

  // ------------------------------------------------------------------
  // Layout verification: built counts vs layout.js constants. Honest
  // check — every value here is compared against the central module.
  // ------------------------------------------------------------------
  const skinMeshesPerLayer = 4; // 2 roof slopes + 2 gable triangles
  diagnostics.matchesLayout =
    diagnostics.linen.curtainStrips === LINEN_TABERNACLE.curtains &&
    diagnostics.linen.goldClasps === LINEN_TABERNACLE.clasps &&
    diagnostics.goatsHair.roofPanels === 2 &&
    diagnostics.goatsHair.overhangPanels === 2 &&
    diagnostics.goatsHair.frontFlaps === 1 &&
    diagnostics.goatsHair.backPanels === 1 &&
    diagnostics.goatsHair.bronzeClasps === GOATS_HAIR_TENT.clasps &&
    diagnostics.outerSkins.length === OUTER_SKINS.skins.length &&
    diagnostics.outerSkins.every((s) => s.meshes === skinMeshesPerLayer) &&
    diagnostics.pegsBuilt === 2 * GOATS_HAIR_TENT.curtains &&
    diagnostics.cordsBuilt === diagnostics.pegsBuilt &&
    diagnostics.derivedTotals.totalCurtains ===
      LINEN_TABERNACLE.curtains + GOATS_HAIR_TENT.curtains;

  return { group, diagnostics };
}