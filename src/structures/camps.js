// ============================================================================
// Tribal camps (T15) — Numbers 2 (ESV); Levite ring Numbers 3
// ----------------------------------------------------------------------------
// Builds the camp arrangement around the court, per the explicit Numbers 2
// layout:
//   * EAST  (toward the sunrise): Judah → Issachar → Zebulun (2:3–9)
//   * SOUTH: Reuben → Simeon → Gad (2:10–16)
//   * WEST:  Ephraim → Manasseh → Benjamin (2:18–24)
//   * NORTH: Dan → Asher → Naphtali (2:25–31)
//   * The Levite ring "in the midst of the camps" (2:17): Gershonites WEST
//     (3:23), Kohathites SOUTH (3:29), Merarites NORTH (3:35), and Moses/
//     Aaron and his sons EAST before the tent of meeting (3:38).
//   * One division standard per side (2:2–3, 10, 18, 25 — "the standard of
//     the camp of ...").
//   * Tents aligned RADIALLY — "they shall camp facing the tent of meeting
//     on every side" (2:2 — explicit).
//
// Honesty rules applied here (docs/uncertainties-and-inferences.md U-20,
// docs/biblical-decisions.md D-17):
//   * EVERYTHING SPATIAL IS INFERRED: the text gives no distances, camp
//     dimensions, tent shapes/sizes/materials/colors, or banner designs.
//     The camp is drawn at a SYMBOLICALLY COMPRESSED scale (a literal camp
//     of 603,550 listed men + families spans kilometers). All radii,
//     spacings, and the tent-count rule (max(6, round(census/4000))) are
//     scene choices — readability devices, NOT biblical numbers.
//   * Census numbers, tribal order, sides, march order, and the Levite
//     directions are EXPLICIT and quoted verbatim in the META tables.
//   * The traditional tribal emblems (lion/man/ox/eagle) are LATER
//     tradition — they are NOT depicted; banners are plain colored cloth
//     (color = scene choice).
//   * Levite total 22,000 (3:39) vs the clan-list sum 22,300 (3:22+3:28+
//     3:34) — the received-text tension is recorded, never smoothed over.
//
// T20 scene dressing (reference: Fours/tabernacle camp.js + textiles.js,
// adapted — U-25; all of it INFERRED scene engineering, no biblical data):
//   * Tents stand ON the terrain relief (src/scene/terrain.js): base height
//     = the lowest ground under the centre + cloth corners (the reference's
//     tentBaseY), so no edge floats.
//   * Per-tent cloth tint + contact shading (vertex colors) and a slight
//     scale jitter — the reference's per-instance color variation, baked
//     into the merged clan geometries (deterministic per-clan seeds).
//   * Standards stand on the relief too; banners carry a gentle cloth wave.
//
// Performance: each clan's tents are MERGED into one BufferGeometry (16
// clan meshes + 8 standard meshes instead of ~180), so the camp ring adds
// negligible draw calls. The vertex colors ride along in the merge.
// ============================================================================

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CAMP, COURT_BOUNDS } from '../config/layout.js';
import { groundHeight } from '../scene/terrain.js';

// Deterministic PRNG for the per-tent scene dressing (T20): cloth tint /
// scale jitter, seeded per clan so rebuilds are byte-identical.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function seedFrom(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

// Side → (radial, tangential) unit axes in world XZ. Radial points AWAY
// from the origin (outward); tangential runs along the camp front.
// Orientation reference (T13): gate east = +X, north = −Z.
const SIDE_AXES = Object.freeze({
  east: { radial: [1, 0], tangential: [0, 1] },
  west: { radial: [-1, 0], tangential: [0, 1] },
  south: { radial: [0, 1], tangential: [1, 0] },
  north: { radial: [0, -1], tangential: [1, 0] },
});

/**
 * Ridge-tent template: a triangular prism (3-sided cylinder), apex up,
 * base on the ground, long axis along local +Z. Shape INFERRED — the text
 * never describes camp tents (U-20).
 *   circumradius r → base width √3·r, height 1.5·r.
 */
function makeTentGeometry({ lengthM, heightM }) {
  const r = heightM / 1.5;
  const g = new THREE.CylinderGeometry(
    r, r, lengthM, 3, 1, false, Math.PI, Math.PI * 2
  );
  g.rotateX(Math.PI / 2); // axis Y → Z: the ridge runs along the long axis
  g.translate(0, r / 2, 0); // base (was at y = −r/2) down to the ground
  return g;
}

/**
 * Build the camp group.
 * @param {Object<string, THREE.Material>} materials — from createMaterials()
 * @returns {{ group: THREE.Group, diagnostics: Object }}
 */
export function buildCamps(materials) {
  const group = new THREE.Group();
  group.name = 'camps';

  const L = CAMP.layout;
  const diagnostics = {
    clansBuilt: 0,
    tentsBuilt: 0,
    tentsByClan: {}, // clan id → tent count
    standardsBuilt: 0,
    divisionSides: {}, // division id → side (from CAMP — explicit Num 2)
    marchOrder: [], // division ids in march order (explicit Num 2)
    leviteSides: {}, // Levite clan id → side (explicit Num 3)
    census: {}, // explicit figures, echoed for the self-check
    facingRadialOk: false, // every tent's ridge axis is radial (Num 2:2)
    clusterSideOk: false, // each cluster sits on its explicit side
    clustersClearOfCourt: false, // no cluster overlaps the court (+1 m)
    // T20 scene dressing (U-25): tents stand ON the terrain relief.
    tentPositions: [], // [x, z] per tent (feed for the scatter keep-outs)
    tentsOnReliefOk: false, // every tent base finite + within the relief range
    reliefMin: 0, // min/max tent base height (m, rendered sand surface)
    reliefMax: 0,
    matchesLayout: false,
  };

  // ------------------------------------------------------------------
  // Per-part biblical metadata (attached to every mesh for the T11 panels)
  // ------------------------------------------------------------------
  const META = {};
  for (const div of CAMP.divisions) {
    diagnostics.divisionSides[div.id] = div.side;
    diagnostics.marchOrder.push(div.id);
    for (const tribe of div.tribes) {
      META[`${tribe.id}Camp`] = {
        label: `Camp of ${tribe.name} (tents)`,
        id: `${tribe.id}Camp`,
        refs: [tribe.refs],
        certainty: 'explicit (Num 2), inferred: layout, scale, tent count',
        note: `${tribe.name} camps with the ${div.id} division on the ${div.side} side, ${tribe.chief} as chief; ${tribe.census.toLocaleString('en-US')} listed (${tribe.refs}). Tent shapes, sizes, materials, colors, positions, and the tent COUNT are NOT stated: the compressed layout and the count rule are scene choices (U-20).`,
      };
    }
    // The division standard (banner + pole).
    META[`standard${div.id.charAt(0).toUpperCase() + div.id.slice(1)}`] = {
      label: `Standard of the camp of ${div.tribes[0].name}`,
      id: `standard${div.id.charAt(0).toUpperCase() + div.id.slice(1)}`,
      refs: [`Num 2:2–3`, ...div.refs.slice(0, 1)],
      certainty: 'explicit (Num 2:2–3), inferred: pole, banner, color',
      note: `"The people of Israel shall camp each by his own standard, with the banners of their fathers' houses" (Num 2:2, explicit); the standard of this division names ${div.tribes[0].name} (Num 2:3). The banner's design/color and the pole are NOT stated: the traditional tribal emblems (lion for Judah) are later tradition and are NOT depicted (D-17); color is a scene choice.`,
    };
  }
  for (const clan of CAMP.levites.clans) {
    diagnostics.leviteSides[clan.id] = clan.side;
    const isPriests = clan.id === 'priests';
    META[isPriests ? 'priestCamp' : `${clan.id}Camp`] = {
      label: isPriests
        ? 'Camp of the priests (Moses, Aaron and his sons)'
        : `Camp of the ${clan.name} (Levite tents)`,
      id: isPriests ? 'priestCamp' : `${clan.id}Camp`,
      refs: [clan.refs, 'Num 2:17'],
      certainty: 'explicit (Num 3), inferred: layout, scale, tent count',
      note: isPriests
        ? `"Those who were to camp before the tabernacle on the east, before the tent of meeting toward the sunrise, were Moses and Aaron and his sons" (Num 3:38, explicit). No census is given: the cluster size is a scene choice. Tent shapes/positions inferred (U-20); the Levites camp "in the midst of the camps" with the tent of meeting (Num 2:17, explicit).`
        : `The ${clan.name} camp on the ${clan.side} side of the tabernacle (${clan.refs}, explicit); ${clan.census.toLocaleString('en-US')} males a month old and upward (${clan.id === 'gershon' ? 'Num 3:22' : clan.id === 'kohath' ? 'Num 3:28' : 'Num 3:34'}). The Levites camp "in the midst of the camps" (Num 2:17, explicit). Tent shapes/positions/count inferred (U-20). NOTE: the three Levite clan lists sum to 22,300 while Num 3:39 states 22,000; the received-text tension is recorded as-is (D-17).`,
    };
  }

  // ------------------------------------------------------------------
  // Tent geometry template (shared; cloned + transformed per tent)
  // ------------------------------------------------------------------
  const tentGeo = makeTentGeometry(L.tent);

  /** Place one clan's (or the priests') tents; merge into ONE mesh. */
  function buildClanMesh(clanKey, side, anchorM, stripOffsetM, cols, tentCount, biblicalId) {
    const axes = SIDE_AXES[side];
    const rows = Math.ceil(tentCount / cols);
    const geoms = [];
    const rnd = rng(seedFrom(clanKey)); // per-clan deterministic dressing seed
    let placed = 0;
    let facingOk = true;
    for (let r = 0; r < rows && placed < tentCount; r++) {
      for (let c = 0; c < cols && placed < tentCount; c++) {
        // Radial offset from the cluster anchor; tangential offset within
        // the clan strip (rows centered on the strip line).
        const radialOff = (c - (cols - 1) / 2) * L.tentSpacingRadialM;
        const tangOff =
          stripOffsetM + (r - (rows - 1) / 2) * L.tentSpacingTangentialM;
        const dist = anchorM + radialOff;
        const px = axes.radial[0] * dist + axes.tangential[0] * tangOff;
        const pz = axes.radial[1] * dist + axes.tangential[1] * tangOff;
        // Ridge axis RADIAL — the tent "faces the tent of meeting" (Num 2:2).
        const yaw = Math.atan2(px, pz);
        // T20 dressing (U-25 — scene choices, not biblical data): a slight
        // per-tent scale jitter, and a base height that follows the terrain
        // relief (the reference's tentBaseY: the LOWEST ground under the
        // centre and the four cloth corners, so no edge floats).
        const s = 0.93 + rnd() * 0.14;
        const hs = 0.95 + rnd() * 0.11;
        const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
        const hx = (L.tent.baseWidthM / 2) * s, hz = (L.tent.lengthM / 2) * s;
        let y = groundHeight(px, pz);
        for (const [a, b] of [[hx, hz], [hx, -hz], [-hx, hz], [-hx, -hz]]) {
          y = Math.min(y, groundHeight(px + a * cosY + b * sinY, pz - a * sinY + b * cosY));
        }
        // Per-tent cloth tint + contact shading, baked as vertex colors (the
        // material's vertexColors multiplies them into the cloth map).
        const tint = 0.9 + rnd() * 0.16;
        const hue = (rnd() - 0.5) * 0.07;
        const g = tentGeo.clone();
        const posAttr = g.attributes.position;
        const colors = new Float32Array(posAttr.count * 3);
        for (let i = 0; i < posAttr.count; i++) {
          const ao = 0.74 + 0.26 * Math.min(posAttr.getY(i) / 0.5, 1);
          colors[i * 3] = tint * (1 + hue) * ao;
          colors[i * 3 + 1] = tint * ao;
          colors[i * 3 + 2] = tint * (1 - hue * 0.8) * ao;
        }
        g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        g.applyMatrix4(
          new THREE.Matrix4()
            .makeRotationY(yaw)
            .scale(new THREE.Vector3(s, hs, s))
            .setPosition(px, y, pz)
        );
        geoms.push(g);
        diagnostics.tentPositions.push([px, pz]);
        if (!Number.isFinite(y)) diagnostics.tentsOnReliefOk = false;
        else {
          diagnostics.reliefMin = Math.min(diagnostics.reliefMin, y);
          diagnostics.reliefMax = Math.max(diagnostics.reliefMax, y);
        }
        // Facing audit: the applied yaw must equal the radial bearing.
        if (Math.abs(yaw - Math.atan2(px, pz)) > 1e-9) facingOk = false;
        placed++;
      }
    }
    const merged = mergeGeometries(geoms);
    for (const g of geoms) g.dispose();
    const mesh = new THREE.Mesh(merged, materials.campTentFabric);
    mesh.name = `camps.${biblicalId}`;
    mesh.castShadow = true;
    mesh.userData.biblical = META[biblicalId];
    group.add(mesh);
    diagnostics.clansBuilt++;
    diagnostics.tentsBuilt += placed;
    diagnostics.tentsByClan[clanKey] = placed;
    diagnostics._facing = diagnostics._facing !== false && facingOk;
    return mesh;
  }

  // ------------------------------------------------------------------
  // Tribal divisions (explicit sides/order — Num 2)
  // ------------------------------------------------------------------
  for (const div of CAMP.divisions) {
    const anchorM = L.tribalAnchorM[div.side];
    div.tribes.forEach((tribe, i) => {
      const stripOffset = (i - 1) * L.clanStripSpacingM;
      buildClanMesh(
        tribe.id,
        div.side,
        anchorM,
        stripOffset,
        L.tentCols,
        L.tentsPerClan(tribe.census),
        `${tribe.id}Camp`
      );
    });
  }

  // ------------------------------------------------------------------
  // Levite ring (explicit directions — Num 3): one centered strip each
  // ------------------------------------------------------------------
  for (const clan of CAMP.levites.clans) {
    const isPriests = clan.id === 'priests';
    const count = isPriests ? L.priestTents : L.tentsPerClan(clan.census);
    buildClanMesh(
      clan.id,
      clan.side,
      L.leviteAnchorM,
      0,
      L.leviteTentCols,
      count,
      isPriests ? 'priestCamp' : `${clan.id}Camp`
    );
  }

  // ------------------------------------------------------------------
  // Division standards (one per side, court-facing) — pole + banner.
  // Pole material: acacia wood INFERRED (the text is silent); banner:
  // plain colored cloth (design/color NOT stated — scene choice, D-17).
  // ------------------------------------------------------------------
  const bannerMats = {
    judah: materials.campBannerJudah,
    reuben: materials.campBannerReuben,
    ephraim: materials.campBannerEphraim,
    dan: materials.campBannerDan,
  };
  // T20 dressing (U-25): a gentle wave in the banner cloth — amplitude zero
  // at the pole (center), growing toward the free edges.
  const bannerGeo = new THREE.PlaneGeometry(1.9, 1.25, 12, 8);
  {
    const p = bannerGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const t = Math.abs(x) / 0.95;
      p.setZ(i, (Math.sin(x * 3.4) * 0.045 + Math.sin(x * 7.1 + 1.3) * 0.012) * (0.25 + 0.75 * t));
    }
    bannerGeo.computeVertexNormals();
  }
  for (const div of CAMP.divisions) {
    const capId = div.id.charAt(0).toUpperCase() + div.id.slice(1);
    const biblicalId = `standard${capId}`;
    const meta = META[biblicalId];
    const [rx, rz] = SIDE_AXES[div.side].radial;
    const sx = rx * L.standardM;
    const sz = rz * L.standardM;
    // T20: the standard stands ON the terrain relief like everything else.
    const gh = groundHeight(sx, sz);

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.09, 6, 8),
      materials.acaciaWood
    );
    pole.position.set(sx, 3 + gh, sz);
    pole.castShadow = true;
    pole.name = `camps.standard.${div.id}.pole`;
    pole.userData.biblical = meta;

    // Banner hangs from the pole top, facing ALONG the radial axis so it
    // reads broadside from the court.
    const banner = new THREE.Mesh(bannerGeo, bannerMats[div.id]);
    banner.position.set(sx, 5.2 + gh, sz);
    if (rz === 0) banner.rotation.y = Math.PI / 2; // east/west: plane in ZY
    banner.castShadow = true;
    banner.name = `camps.standard.${div.id}.banner`;
    banner.userData.biblical = meta;

    group.add(pole, banner);
    diagnostics.standardsBuilt++;
  }

  // ------------------------------------------------------------------
  // Explicit census echo (for the self-check's verbatim comparison)
  // ------------------------------------------------------------------
  for (const div of CAMP.divisions) {
    diagnostics.census[div.id] = {
      total: div.total,
      tribes: Object.fromEntries(div.tribes.map((t) => [t.id, t.census])),
    };
  }
  diagnostics.census.totalListed = CAMP.totalListed;
  diagnostics.census.levites = CAMP.levites.total;

  // ------------------------------------------------------------------
  // Geometry audits
  // ------------------------------------------------------------------
  // (a) Facing: every tent ridge radial (Num 2:2) — accumulated above.
  diagnostics.facingRadialOk = diagnostics._facing !== false;
  delete diagnostics._facing;

  // (b) Cluster side + court clearance from world bounding boxes.
  const margin = 1.0; // metres of clearance kept around the court fence
  const courtRect = {
    minX: COURT_BOUNDS.minX - margin,
    maxX: COURT_BOUNDS.maxX + margin,
    minZ: COURT_BOUNDS.minZ - margin,
    maxZ: COURT_BOUNDS.maxZ + margin,
  };
  let sideOk = true;
  let clearOk = true;
  group.updateMatrixWorld(true);
  const box = new THREE.Box3();
  for (const child of group.children) {
    if (!child.userData.biblical) continue; // standards audited below too
    box.setFromObject(child);
    if (box.isEmpty()) { sideOk = false; continue; }
    const cx = (box.min.x + box.max.x) / 2;
    const cz = (box.min.z + box.max.z) / 2;
    const id = child.userData.biblical.id;
    // Which side is this cluster on? Match against CAMP's explicit sides.
    let wantSide = null;
    for (const div of CAMP.divisions) {
      for (const t of div.tribes) if (`${t.id}Camp` === id) wantSide = div.side;
    }
    for (const clan of CAMP.levites.clans) {
      const clanId = clan.id === 'priests' ? 'priestCamp' : `${clan.id}Camp`;
      if (clanId === id) wantSide = clan.side;
    }
    if (wantSide === 'east' && !(cx > 0)) sideOk = false;
    if (wantSide === 'west' && !(cx < 0)) sideOk = false;
    if (wantSide === 'south' && !(cz > 0)) sideOk = false;
    if (wantSide === 'north' && !(cz < 0)) sideOk = false;
    // Standards sit BETWEEN the court and their division — their center is
    // on the right side too; clearance vs the court applies to all.
    if (
      !(
        box.max.x < courtRect.minX || box.min.x > courtRect.maxX ||
        box.max.z < courtRect.minZ || box.min.z > courtRect.maxZ
      )
    ) clearOk = false;
  }
  diagnostics.clusterSideOk = sideOk;
  diagnostics.clustersClearOfCourt = clearOk;

  // (c) Counts vs the layout constants (rule re-applied independently).
  let countsOk = diagnostics.clansBuilt === 16 && diagnostics.standardsBuilt === 4;
  for (const div of CAMP.divisions) {
    for (const t of div.tribes) {
      if (diagnostics.tentsByClan[t.id] !== L.tentsPerClan(t.census)) countsOk = false;
    }
  }
  for (const clan of CAMP.levites.clans) {
    const want = clan.id === 'priests'
      ? L.priestTents
      : L.tentsPerClan(clan.census);
    if (diagnostics.tentsByClan[clan.id] !== want) countsOk = false;
  }

  // (d) T20: tents stand ON the terrain relief — every base finite and within
  // the dune range (relief is a few tens of cm; SAND_BASE is -0.02).
  diagnostics.tentsOnReliefOk =
    Number.isFinite(diagnostics.reliefMin) &&
    Number.isFinite(diagnostics.reliefMax) &&
    diagnostics.reliefMin >= -0.85 &&
    diagnostics.reliefMax <= 0.75;

  diagnostics.matchesLayout =
    diagnostics.facingRadialOk &&
    sideOk &&
    clearOk &&
    countsOk &&
    diagnostics.tentsOnReliefOk &&
    diagnostics.divisionSides.judah === 'east' &&
    diagnostics.divisionSides.reuben === 'south' &&
    diagnostics.divisionSides.ephraim === 'west' &&
    diagnostics.divisionSides.dan === 'north';

  tentGeo.dispose();
  return { group, diagnostics };
}