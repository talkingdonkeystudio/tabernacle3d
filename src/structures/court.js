// ============================================================================
// Court structures (T03) — Exodus 27:9–19; 38:9–20
// ----------------------------------------------------------------------------
// Builds the court enclosure:
//   * 60 posts — 20 south, 20 north, 10 west, 3+3 east flanking the gate,
//     4 at the gate — each with a bronze base and silver capital, hook,
//     fillet (band), and a bronze peg at its foot.
//   * Fine twined linen hangings, 5 cubits high (27:9–15; 38:9–16).
//   * The needlework gate screen, 20 cubits long × 5 high (27:16; 38:18).
//
// Honesty rules applied here (docs/uncertainties-and-inferences.md):
//   * Per-side post COUNTS are explicit; the 56 hanging subtotal
//     (20+20+10+3+3) and the 60 total (+4 gate) are derived arithmetic —
//     no subtotal or total is stated in the text.
//   * Post POSITIONS are not stated: the 5-cubit centered grid (U-12) is
//     inferred and lives in layout.js (COURT_POSTS / GATE.pillarPositionsZ).
//   * Post HEIGHT and every fitting dimension (base, shaft radius, capital,
//     hook, fillet) are NOT stated — inferred (U-14), sized against the
//     explicit 5-cubit hanging height.
//   * South/north shafts read bronze on the literal reading of 27:10 /
//     38:10 ("its twenty pillars and their twenty bases were of bronze") —
//     a reading with a known exegetical difficulty. West (27:12), east
//     sections (27:14–15), and gate (27:16) shafts: material NOT stated —
//     bronze there is inferred by consistency.
//   * Hooks, fillets, and capital overlaying are SILVER — for all court
//     posts (27:17; 38:17) AND the gate posts (38:19). Gold hooks belong
//     only to the veil pillars (26:32; 36:36) and the tent-door screen
//     pillars (26:37; 36:38 — both built in T09).
//   * Gate pillar bases bronze — explicit (38:19).
//   * Pegs: BRONZE is explicit (27:19; 38:20), but the count, positions,
//     and dimensions are NOT stated — one inferred stake per post (U-15).
//   * Hangings hang just inside the post line; inside/outside is not stated
//     (inferred). Each side is rendered as ONE continuous curtain: the text
//     gives length and height, never a panel count.
// ============================================================================

import * as THREE from 'three';
import {
  COURT,
  COURT_BOUNDS,
  COURT_POSTS,
  COURT_POST,
  COURT_PEG,
  GATE,
} from '../config/layout.js';

/**
 * Build the court group.
 * @param {Object<string, THREE.Material>} materials — from createMaterials()
 * @returns {{ group: THREE.Group, diagnostics: Object }}
 */
export function buildCourt(materials) {
  const group = new THREE.Group();
  group.name = 'court';

  const diagnostics = {
    postsBuilt: {
      south: 0,
      north: 0,
      west: 0,
      eastSouth: 0,
      eastNorth: 0,
      gate: 0,
      total: 0,
    },
    basesBuilt: 0, // one bronze base per post
    pegsBuilt: 0, // one inferred bronze peg per post (U-15)
    hangingsBuilt: 0, // linen side curtains (excludes the gate screen)
    gateScreen: null,
    matchesLayout: false, // built counts vs layout constants
  };

  // ------------------------------------------------------------------
  // Per-part biblical metadata (attached to every mesh for the T11 panels)
  // ------------------------------------------------------------------
  const META = {
    base: {
      label: 'Post base',
      id: 'courtPostBase',
      refs: ['Ex 27:17', 'Ex 38:17', 'Ex 38:19'],
      certainty: 'explicit',
      note: 'Bronze base, explicit for all court posts (27:17; 38:17) and the gate posts (38:19). Dimensions inferred.',
    },
    shaftLiteral: {
      label: 'Post shaft (literal reading)',
      id: 'courtPostShaft',
      refs: ['Ex 27:10–11', 'Ex 38:10–11'],
      certainty: 'explicit',
      note: 'South/north shaft: "its twenty pillars and their twenty bases were of bronze", the literal reading of 27:10; 38:10, a reading with a known exegetical difficulty. Dimensions inferred.',
    },
    shaftInferred: {
      label: 'Post shaft (inferred reading)',
      id: 'courtPostShaft',
      refs: [
        'Ex 27:12', 'Ex 27:14–15', 'Ex 27:16',
        'Ex 38:12', 'Ex 38:14–15', 'Ex 38:18',
      ],
      certainty: 'inferred',
      note: 'West/east/gate shaft material is NOT stated in the text; bronze is inferred by consistency with the south/north reading. Dimensions inferred.',
    },
    capital: {
      label: 'Post capital',
      id: 'courtPostCapital',
      refs: ['Ex 38:17', 'Ex 38:19'],
      certainty: 'explicit',
      note: 'Capital overlaid of silver, explicit (38:17; gate posts: 38:19). Dimensions inferred.',
    },
    fillet: {
      label: 'Post fillet',
      id: 'courtPostFillet',
      refs: ['Ex 27:17', 'Ex 38:17'],
      certainty: 'explicit',
      note: 'Fillet (band) of silver, explicit for all court posts (27:17; 38:17). Dimensions inferred.',
    },
    hook: {
      label: 'Post hook',
      id: 'courtPostHook',
      refs: ['Ex 27:17', 'Ex 38:17', 'Ex 38:19'],
      certainty: 'explicit',
      note: 'Hook of SILVER, explicit (27:17; 38:17; gate posts: 38:19). NOT gold: only the veil pillars and the tent-door screen pillars carry GOLD hooks (26:32; 36:36; 26:37; 36:38). Dimensions inferred.',
    },
    peg: {
      label: 'Fastening peg',
      id: 'courtPeg',
      refs: ['Ex 27:19', 'Ex 38:20', 'Ex 38:31', 'Num 3:37', 'Num 4:32'],
      certainty: 'inferred',
      note: 'Pegs of bronze are EXPLICIT (27:19; 38:20; inventoried 38:31; paired with cords in Num 3:37; 4:32). The peg COUNT, POSITIONS, and DIMENSIONS are not stated anywhere: the reconstruction (one stake per post, court-interior side) is inferred.',
    },
  };

  // ------------------------------------------------------------------
  // Shared geometries (built once; all 60 posts reuse them)
  // ------------------------------------------------------------------
  const P = COURT_POST;
  const shaftHeightM =
    P.heightM - P.baseHeightM - P.capitalHeightM;
  const g = {
    base: new THREE.CylinderGeometry(
      P.baseRadiusM, P.baseRadiusM * 1.2, P.baseHeightM, 16
    ),
    shaft: new THREE.CylinderGeometry(
      P.shaftRadiusM, P.shaftRadiusM, shaftHeightM, 12
    ),
    capital: new THREE.CylinderGeometry(
      P.capitalRadiusM, P.shaftRadiusM * 1.4, P.capitalHeightM, 16
    ),
    fillet: new THREE.CylinderGeometry(
      P.filletRadiusM, P.filletRadiusM, P.filletHeightM, 12
    ),
    hook: new THREE.BoxGeometry(P.hook.acrossM, P.hook.heightM, P.hook.alongM),
    // Peg (U-15): tapered stake, top end (head) larger. All dims inferred.
    peg: new THREE.CylinderGeometry(
      COURT_PEG.radiusM, COURT_PEG.radiusM * 0.3, COURT_PEG.lengthM, 8
    ),
  };

  // ------------------------------------------------------------------
  // Posts. Local +Z of each post group faces the court interior, so the
  // hook is always built at +Z and the group is rotated per side:
  //   north posts rotY = 0 (face +Z/south) · south rotY = π (face −Z)
  //   west rotY = π/2 (face +X/east)       · east/gate rotY = −π/2 (face −X)
  // ------------------------------------------------------------------
  function makePost(x, z, rotY, shaftMeta) {
    const post = new THREE.Group();
    post.position.set(x, 0, z);
    post.rotation.y = rotY;

    const add = (geo, mat, y, meta, zOff = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(0, y, zOff);
      m.castShadow = true;
      m.receiveShadow = true;
      m.userData.biblical = meta;
      post.add(m);
      return m;
    };

    add(g.base, materials.bronze, P.baseHeightM / 2, META.base);
    add(g.shaft, materials.bronze, P.baseHeightM + shaftHeightM / 2, shaftMeta);
    add(
      g.fillet, materials.silver,
      P.heightM - P.capitalHeightM - P.filletHeightM / 2,
      META.fillet
    );
    add(
      g.capital, materials.silver,
      P.heightM - P.capitalHeightM / 2,
      META.capital
    );
    // Hook just below the fillet, protruding toward the interior. The small
    // −0.02 m embed keeps the hook box joined to the shaft surface.
    add(
      g.hook, materials.silver,
      P.heightM - P.capitalHeightM - P.filletHeightM - P.hook.heightM / 2,
      META.hook,
      P.shaftRadiusM + P.hook.alongM / 2 - 0.02
    );
    // Peg (U-15 — INFERRED count/position/dimensions; bronze explicit
    // per 27:19; 38:20). One stake per post, leaning against the base on
    // the court-interior side (+Z in this local frame). Tip at ground,
    // head end touching the shaft surface at peg-top height.
    const peg = new THREE.Mesh(g.peg, materials.bronze);
    peg.position.set(
      0,
      (COURT_PEG.lengthM / 2) * Math.cos(COURT_PEG.tiltRad),
      P.shaftRadiusM + (COURT_PEG.lengthM / 2) * Math.sin(COURT_PEG.tiltRad)
    );
    peg.rotation.x = -COURT_PEG.tiltRad; // lean the head toward the post
    peg.castShadow = true;
    peg.userData.biblical = META.peg;
    post.add(peg);
    return post;
  }

  const { minX, maxX, minZ, maxZ } = COURT_BOUNDS;

  // South side (z = maxZ): 20 posts, hooks face north.
  for (const x of COURT_POSTS.southX) {
    group.add(makePost(x, maxZ, Math.PI, META.shaftLiteral));
    diagnostics.postsBuilt.south++;
  }
  // North side (z = minZ): 20 posts, hooks face south.
  for (const x of COURT_POSTS.northX) {
    group.add(makePost(x, minZ, 0, META.shaftLiteral));
    diagnostics.postsBuilt.north++;
  }
  // West side (x = minX): 10 posts, hooks face east.
  for (const z of COURT_POSTS.westZ) {
    group.add(makePost(minX, z, Math.PI / 2, META.shaftInferred));
    diagnostics.postsBuilt.west++;
  }
  // East side, south section (x = maxX): 3 posts between the gate and the
  // southeast corner, hooks face west.
  for (const z of COURT_POSTS.eastSouthSectionZ) {
    group.add(makePost(maxX, z, -Math.PI / 2, META.shaftInferred));
    diagnostics.postsBuilt.eastSouth++;
  }
  // East side, north section: 3 posts, hooks face west.
  for (const z of COURT_POSTS.eastNorthSectionZ) {
    group.add(makePost(maxX, z, -Math.PI / 2, META.shaftInferred));
    diagnostics.postsBuilt.eastNorth++;
  }
  // Gate posts: 4 on the east line within the 20-cubit opening, hooks face
  // west (into the court). Positions inferred (U-12): z = ±2.5, ±7.5 c.
  for (const z of GATE.pillarPositionsZ) {
    group.add(makePost(GATE.x, z, -Math.PI / 2, META.shaftInferred));
    diagnostics.postsBuilt.gate++;
  }

  const p = diagnostics.postsBuilt;
  p.total = p.south + p.north + p.west + p.eastSouth + p.eastNorth + p.gate;
  diagnostics.basesBuilt = p.total; // explicit: one base per post (27:10–17)
  // One peg per post — inferred count model (U-15); bronze explicit
  // (27:19; 38:20). Pegs are built inside makePost, so this tracks 1:1.
  diagnostics.pegsBuilt = COURT_PEG.onePerPost ? p.total : 0;

  // ------------------------------------------------------------------
  // Hangings — fine twined linen, 5 cubits high (27:9–15; 38:9–16).
  // Rendered as one continuous curtain per side, set just inside the post
  // line (inset inferred — the text does not say inside or outside).
  // ------------------------------------------------------------------
  const h = COURT.hangingHeightM;
  const inset = P.hangingInsetM;

  const hanging = (w, x, z, rotY, refs, sideNote) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), materials.linenWhite);
    m.position.set(x, h / 2, z);
    m.rotation.y = rotY;
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.biblical = {
      label: 'Courtyard hanging',
      id: 'courtHanging',
      refs,
      certainty: 'explicit',
      note: `${sideNote} Fine twined linen and the 5-cubit height are explicit (38:16 for all court hangings). Rendered as ONE continuous curtain: the text gives length and height, never a panel count. Set just inside the post line; inside/outside not stated (inferred).`,
    };
    group.add(m);
    diagnostics.hangingsBuilt++;
  };

  hanging(
    COURT.lengthM, (minX + maxX) / 2, maxZ - inset, 0,
    ['Ex 27:9–11', 'Ex 38:9–11'],
    'South hanging, 100 cubits long.'
  );
  hanging(
    COURT.lengthM, (minX + maxX) / 2, minZ + inset, 0,
    ['Ex 27:11', 'Ex 38:11'],
    'North hanging, 100 cubits long.'
  );
  hanging(
    COURT.widthM, minX + inset, (minZ + maxZ) / 2, Math.PI / 2,
    ['Ex 27:12–13', 'Ex 38:12–13'],
    'West hanging, 50 cubits long.'
  );

  // East side: two 15-cubit sections flanking the centered 20-cubit gate
  // opening (27:14–15; 38:14–15). 15+20+15 = 50 = the court width exactly.
  const gateHalf = GATE.screenM / 2;
  hanging(
    maxZ - gateHalf, maxX - inset, (gateHalf + maxZ) / 2, Math.PI / 2,
    ['Ex 27:14–15', 'Ex 38:14–15'],
    'East hanging, south section, 15 cubits long.'
  );
  hanging(
    -gateHalf - minZ, maxX - inset, (minZ - gateHalf) / 2, Math.PI / 2,
    ['Ex 27:14–15', 'Ex 38:14–15'],
    'East hanging, north section, 15 cubits long.'
  );

  // ------------------------------------------------------------------
  // Gate screen — 20 cubits long × 5 high, needlework of blue/purple/
  // scarlet two-fold with fine twined linen (27:16; 38:18). Hangs from the
  // 4 gate posts, whose hooks/capitals/fillets are SILVER (38:19).
  // ------------------------------------------------------------------
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(GATE.screenM, GATE.heightM),
    materials.gateScreenNeedlework
  );
  screen.position.set(GATE.x - inset, GATE.heightM / 2, GATE.z);
  screen.rotation.y = Math.PI / 2; // spans north–south along the east line
  screen.castShadow = true;
  screen.receiveShadow = true;
  screen.userData.biblical = {
    label: 'Gate screen',
    id: 'gateScreen',
    refs: ['Ex 27:16', 'Ex 38:18–19'],
    certainty: 'explicit',
    note: 'Gate screen: 20 cubits long × 5 high of needlework, blue/purple/scarlet two-fold with fine twined linen, explicit. The striped pattern is a reconstruction (inferred). Supported by 4 posts on bronze bases (38:19); hooks/capitals/fillets of silver (38:19), NOT gold (gold hooks belong to the veil pillars and the tent-door screen pillars: 26:32; 36:36; 26:37; 36:38).',
  };
  group.add(screen);
  diagnostics.gateScreen = {
    lengthM: GATE.screenM,
    heightM: GATE.heightM,
    pillars: GATE.pillarPositionsZ.length,
  };

  // ------------------------------------------------------------------
  // Diagnostics: built counts must match the layout constants.
  // ------------------------------------------------------------------
  diagnostics.matchesLayout =
    p.south === COURT_POSTS.south &&
    p.north === COURT_POSTS.north &&
    p.west === COURT_POSTS.west &&
    p.eastSouth === COURT_POSTS.eastEachSideOfGate &&
    p.eastNorth === COURT_POSTS.eastEachSideOfGate &&
    p.gate === COURT_POSTS.gate &&
    p.total === COURT_POSTS.total &&
    diagnostics.pegsBuilt === p.total; // U-15: one peg per post

  return { group, diagnostics };
}
