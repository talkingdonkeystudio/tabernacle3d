// ============================================================================
// Most Holy Place furnishings (T08) — Ark of the Testimony, mercy seat, two
// cherubim, poles + rings, and the ark's contents (tablets by default; manna
// urn + Aaron's rod as a Hebrews 9:4 overlay, hidden by default per D-6).
// Exodus 25:10–22; 37:1–9; Numbers 4:5–6; 16:32–34; 17:8–10; 1 Kings 8:6–9;
// Hebrews 9:3–5.
// ----------------------------------------------------------------------------
// Builds:
//   * Ark: 2.5 × 1.5 × 1.5 cubits, acacia overlaid with pure gold inside and
//     outside (25:10–11; 37:1–2 — explicit), gold molding/crown around it
//     (25:11; 37:2 — explicit; dims inferred). 4 gold rings on the four feet,
//     two per side (25:12; 37:3 — explicit; offsets inferred). 2 poles of
//     acacia overlaid with gold, ALWAYS in the rings (25:13–15; 37:4–5 —
//     explicit material + permanence; count/length INFERRED within the
//     1 Kgs 8:8 bounds — see layout.js ARK_POLES comment).
//   * Mercy seat: 2.5 × 1.5 cubits, PURE gold (25:17; 37:6 — explicit;
//     thickness/profile inferred), lidding the ark. Stepped cover profile
//     (recessed neck + full-width slab + inset crown) so the lid reads as a
//     distinct piece — the profile is an INFERRED scene choice.
//   * Cherubim: TWO, of hammered gold, at the two ENDS of the mercy seat
//     (25:18; 37:7–8 — explicit), wings above overshadowing the mercy seat
//     (25:20; 37:9; 1 Kgs 8:7 — explicit), faces one toward another and
//     toward the mercy seat (25:20; 37:9; D-7 — explicit). "Of one piece
//     with the mercy seat" (37:8) — the separate meshes are a scene
//     REPRESENTATION of that scriptural unity. Figure form follows the
//     human-like description of Ezek 1:5–11: straight legs with cloven
//     calf-like feet (1:7), human hands under the wings (1:8), FOUR wings
//     each (1:6) — two spreading upward to overshadow the seat (25:20 —
//     explicit) and two covering the body (Ezek 1:11). Figure size/
//     proportions are INFERRED scene choices; Ezekiel's four faces (1:10)
//     and the bronze glow (1:7) describe the prophetic vision — the ark's
//     cherubim are explicitly GOLD (25:18) and keep a human-like head
//     (labeled choice).
//   * Contents: two stone tablets by default (25:16; 1 Kgs 8:9 — explicit:
//     "nothing... except the two tablets of stone"); manna urn + Aaron's rod
//     ONLY as a Hebrews 9:4 overlay (Heb 9:4; Ex 16:32–34; Num 17:10),
//     hidden by default (D-6 presents the textual tension honestly).
//   * NOTE: the T04 translucent veil-plane marker was removed in T09 —
//     the real veil is built in src/structures/veilAndScreen.js. Travel
//     coverings (Num 4:5–6: veil of the screen + goatskin + blue cloth,
//     poles in) are NOT depicted — this is the stationary scene (noted in
//     META.arkBody).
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
  ARK,
  ARK_POLES,
  TENT_ANCHORS,
} from '../config/layout.js';

/**
 * Build the Most Holy Place furnishings group (ark + mercy seat + cherubim
 * + poles/rings + contents).
 * @param {Object<string, THREE.Material>} materials — from createMaterials()
 * @returns {{ group: THREE.Group, diagnostics: Object,
 *   setContentsSeeThrough: (on: boolean) => void }} — see-through view
 *   helper (D-6): turns the ark body + mercy seat semi-transparent so the
 *   contents become visible while the Heb 9:4 overlay is enabled.
 */
export function buildMostHolyPlace(materials) {
  const group = new THREE.Group();
  group.name = 'mostHolyPlace';

  const diagnostics = {
    ark: {
      bodyBuilt: false,
      moldingBuilt: false,
      footprintM: { x: 0, z: 0 },
      heightM: 0,
      centerM: { x: 0, z: 0 },
      ringsBuilt: 0, // 4 (25:12; 37:3 — explicit)
      ringHeightM: 0, // ring/pole axis height above the floor
      ringXOffsetM: 0, // |ring x − ark center x| (inset from the ends)
      polesBuilt: 0, // 2 (25:13–15; count INFERRED — see layout.js)
      poleLineZM: 0, // |z| of the pole/ring lines outside the N/S faces
      poleAxisYM: 0,
      poleWestEndM: 0,
      poleEastEndM: 0,
      clearsWestWall: false, // 1 Kgs 8:8 bound (c): west ends clear the wall
      clearsVeil: false, // 1 Kgs 8:8 bound (b): ends stay inside the tent
      mercySeat: {
        built: false,
        lengthM: 0,
        widthM: 0,
        topHeightM: 0,
        tiersBuilt: 0, // 3 — recessed neck + full-width slab + inset crown
      },
    },
    cherubim: {
      count: 2, // (25:18; 37:7 — explicit)
      built: 0,
      wingsBuilt: 0, // 8 — 2 upper + 2 covering per cherub (Ezek 1:6, 11; form inferred)
      upperWingsBuilt: 0, // 4 — the overshadowing pair (25:20 — explicit)
      coveringWingsBuilt: 0, // 4 — the body-covering pair (Ezek 1:11)
      legsBuilt: 0, // 4 — STRAIGHT legs (Ezek 1:7)
      clovenToesBuilt: 0, // 8 — cloven calf-like feet (Ezek 1:7)
      armsBuilt: 0, // 4
      handsBuilt: 0, // 4 — human hands under the wings (Ezek 1:8)
      westFacing: null, // '+x' / '-x' — explicit orientation (25:20; D-7)
      eastFacing: null,
      facesEachOther: false,
      wingsOvershadowSeat: false, // the 4 UPPER wing tips above the seat, over it
      heightAboveSeatM: 0,
    },
    contents: {
      tabletsBuilt: 0, // 2 (25:16; 1 Kgs 8:9 — explicit)
      mannaUrnBuilt: 0, // 1 (Heb 9:4; Ex 16:33–34) — overlay, hidden (D-6)
      aaronsRodBuilt: 0, // 1 (Num 17:10; Heb 9:4) — overlay, hidden (D-6)
      tabletsDefaultVisible: false,
      overlayDefaultVisible: false,
      overlayVisible: false, // current state (toggle hook updates this)
    },
    matchesLayout: false,
  };

  // ------------------------------------------------------------------
  // Per-part biblical metadata (attached to every mesh for the T11 panels)
  // ------------------------------------------------------------------
  const META = {
    arkBody: {
      label: 'Ark body',
      id: 'arkOfTheTestimony',
      refs: ['Ex 25:10', 'Ex 25:11', 'Ex 37:1', 'Ex 37:2'],
      certainty: 'explicit',
      note: 'Ark of acacia wood, 2.5 cubits long, 1.5 broad, 1.5 high, overlaid with PURE GOLD inside and outside (25:10–11; 37:1–2, explicit). The rendering shows the gold surface; the acacia core is interior. When Israel traveled the ark was covered with the veil of the screen, goatskin and blue cloth, poles inserted (Num 4:5–6), NOT depicted here: this is the stationary scene (scene choice).',
    },
    arkMolding: {
      label: 'Gold molding',
      id: 'arkMolding',
      refs: ['Ex 25:11', 'Ex 37:2'],
      certainty: 'explicit',
      note: '"You shall make a molding of gold round about it" (25:11; 37:2, explicit; a crown/frame of gold). Dimensions NOT stated: the band around the top edge is an inferred reconstruction.',
    },
    arkRings: {
      label: 'Carrying rings',
      id: 'arkRings',
      refs: ['Ex 25:12', 'Ex 37:3'],
      certainty: 'explicit',
      note: 'Four gold rings cast for the ark\'s FOUR FEET, two on one side and two on the other (25:12; 37:3, explicit count + relation). Exact offsets not stated, inferred: near the ends at feet-level on the pole lines.',
    },
    arkPoles: {
      label: 'Carrying poles',
      id: 'arkPoles',
      refs: ['Ex 25:13', 'Ex 25:14', 'Ex 25:15', 'Ex 37:4', 'Ex 37:5', '1 Kgs 8:8'],
      certainty: 'explicit',
      note: 'Poles of acacia wood overlaid with gold, put into the rings to carry the ark (25:13–14; 37:4–5, explicit material). "The poles shall be in the rings of the ark; they shall not be taken from it" (25:15, explicit: ALWAYS in the rings; the scene never shows bare rings). COUNT (2: one per long side, through both collinear rings on it; mirrors 27:6–7) and LENGTH are INFERRED within the 1 Kgs 8:8 bounds (ends noticeable beyond the ark toward the veil, yet inside the tent; west ends clear the wall).',
    },
    mercySeat: {
      label: 'Mercy seat',
      id: 'mercySeat',
      refs: ['Ex 25:17', 'Ex 37:6'],
      certainty: 'explicit',
      note: 'Mercy seat of PURE GOLD, 2.5 cubits long and 1.5 broad (25:17; 37:6, explicit), lidding the ark (same footprint as the ark, 25:10 vs 25:17). The stepped cover profile, a recessed neck under a full-width slab, finished with an inset crown, keeps the lid visually distinct from the ark body; thickness and profile are NOT stated in the text (inferred).',
    },
    cherubim: {
      label: 'Cherubim',
      refs: ['Ex 25:18', 'Ex 25:19', 'Ex 25:20', 'Ex 37:7', 'Ex 37:8', 'Ex 37:9', '1 Kgs 8:7', 'Ezek 1:5–11'],
      certainty: 'explicit',
      note: 'TWO cherubim of gold, HAMMERED WORK, at the two ends of the mercy seat, one at each end (25:18; 37:7–8, explicit). "Of one piece with the mercy seat he made the cherubim" (37:8, explicit): the separate meshes are a scene REPRESENTATION of that scriptural unity (as with the lampstand, 25:36). Wings spread out ABOVE, overshadowing the mercy seat (25:20; 37:9; cf. 1 Kgs 8:7, explicit); faces ONE TOWARD ANOTHER, toward the mercy seat (25:20; 37:9, explicit). With the long axis E–W, the west cherub faces east and the east cherub faces west. The figures follow the human-like form described for God\'s living creatures in Ezek 1:5–11: human likeness, straight legs with cloven calf-like feet (1:7), human hands under the wings (1:8), and FOUR wings each (1:6): two spreading upward to overshadow the mercy seat (25:20, explicit) and two covering the body (Ezek 1:11). Ezekiel\'s four faces (human/lion/ox/eagle, 1:10) and the bronze glow (1:7) describe the prophetic vision; the ark\'s cherubim are explicitly GOLD (25:18) with a human-like head, a labeled scene choice. Figure size and proportions are INFERRED.',
    },
    tablets: {
      label: 'Tablets of the covenant',
      id: 'tabletsOfTheCovenant',
      refs: ['Ex 25:16', 'Ex 31:18', '1 Kgs 8:9'],
      certainty: 'explicit',
      note: '"You shall put into the ark the testimony that I shall give you" (25:16, explicit: the two tablets of stone, 31:18). At the dedication "nothing was found in the ark except the two tablets of stone" (1 Kgs 8:9, explicit). Tablet size/shape NOT stated, inferred (two upright slabs). Contents sit INSIDE the sealed ark, hidden by the opaque gold shell by default; the see-through view (ark body + mercy seat semi-transparent while the contents overlay is shown) reveals them.',
    },
    mannaUrn: {
      label: 'Urn of manna',
      id: 'mannaUrn',
      refs: ['Heb 9:4', 'Ex 16:32', 'Ex 16:33', 'Ex 16:34'],
      certainty: 'explicit',
      note: 'A "golden urn holding the manna" is listed among what was IN the ark (Heb 9:4, explicit, first-century description). Exodus: an omer of manna in a jar "before the testimony... to be kept" (16:33–34, explicit). Presented as an OPTIONAL overlay labeled "per Hebrews 9:4", hidden by default; enabling it turns the ark see-through so the contents are visible; shape/size inferred.',
    },
    aaronsRod: {
      label: 'Aaron\'s rod',
      id: 'aaronsRod',
      refs: ['Num 17:10', 'Num 17:8', 'Heb 9:4'],
      certainty: 'explicit',
      note: '"Put back the staff of Aaron before the testimony, to be kept as a sign" (Num 17:10, explicit; the staff that budded, 17:8). Listed among the ark\'s contents in Heb 9:4, explicit. Presented as an OPTIONAL overlay labeled "per Hebrews 9:4", hidden by default; enabling it turns the ark see-through so the contents are visible; the budding is historical narrative, not depicted. Size inferred.',
    },
  };

  // Attach metadata: tag(mesh, key) copies the META entry onto the mesh.
  const tag = (mesh, key) => {
    mesh.userData.biblical = META[key];
    return mesh;
  };

  // Subgroups (named for the T11 panels and the toggle hooks).
  const arkGroup = new THREE.Group();
  arkGroup.name = 'mostHolyPlace.ark';
  const cherubGroup = new THREE.Group();
  cherubGroup.name = 'mostHolyPlace.cherubim';
  const cherubWest = new THREE.Group();
  cherubWest.name = 'mostHolyPlace.cherubWest';
  const cherubEast = new THREE.Group();
  cherubEast.name = 'mostHolyPlace.cherubEast';
  const contentsGroup = new THREE.Group();
  contentsGroup.name = 'mostHolyPlace.contents';
  const tabletsGroup = new THREE.Group();
  tabletsGroup.name = 'mostHolyPlace.contentsTablets';
  const overlayGroup = new THREE.Group();
  overlayGroup.name = 'mostHolyPlace.contentsOverlay';
  group.add(arkGroup, cherubGroup, contentsGroup);
  cherubGroup.add(cherubWest, cherubEast);
  contentsGroup.add(tabletsGroup, overlayGroup);

  // ==================================================================
  // ARK — 2.5 × 1.5 × 1.5c acacia + gold overlay (25:10–11; 37:1–2).
  // ==================================================================
  const A = ARK;
  const P = ARK_POLES;
  const cx = A.center.x; // -19.317 (against the west wall — U-7, inferred)
  const cz = A.center.z; // 0
  const eps = 1e-9;
  const near = (a, b) => Math.abs(a - b) <= eps;

  // Body: the visible surface is the gold overlay (25:11 "inside and out");
  // the acacia core is interior (rendering convention, cf. the showbread
  // table). Dimensions explicit (25:10).
  //
  // D-6 SEE-THROUGH VIEW: bodyMat/seatMat are PRIVATE CLONES of the shared
  // catalog materials (goldOverlay/goldSolid are also used by the poles,
  // molding, rings, cherubim, lampstand...), so the semi-transparent state
  // used while the contents overlay is shown cannot leak onto other gold
  // objects. With the overlay off they are visually identical to the
  // catalog materials.
  const bodyMat = materials.goldOverlay.clone();
  const seatMat = materials.goldSolid.clone();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(A.lengthM, A.heightM, A.widthM),
    bodyMat,
  );
  body.position.set(cx, A.heightM / 2, cz);
  body.castShadow = true;
  body.receiveShadow = true;
  arkGroup.add(tag(body, 'arkBody'));
  diagnostics.ark.bodyBuilt = true;
  diagnostics.ark.footprintM = { x: A.lengthM, z: A.widthM };
  diagnostics.ark.heightM = A.heightM;
  diagnostics.ark.centerM = { x: cx, z: cz };

  // Gold molding/crown around the top edge (25:11; 37:2 — explicit; dims
  // INFERRED: thin band with a small overhang).
  const moldOverhang = cubits(0.03);
  const moldHeight = cubits(0.12);
  const molding = new THREE.Mesh(
    new THREE.BoxGeometry(
      A.lengthM + 2 * moldOverhang,
      moldHeight,
      A.widthM + 2 * moldOverhang,
    ),
    materials.goldSolid,
  );
  molding.position.set(cx, A.heightM - moldHeight / 2, cz);
  arkGroup.add(tag(molding, 'arkMolding'));
  diagnostics.ark.moldingBuilt = true;

  // ------------------------------------------------------------------
  // RINGS + POLES — 4 gold rings on the four feet, 2 per side (25:12;
  // 37:3 — explicit); 2 acacia+gold poles ALWAYS in the rings (25:13–15 —
  // explicit permanence; count/length INFERRED — layout.js ARK_POLES).
  // ------------------------------------------------------------------
  const ringXOff = A.lengthM / 2 - P.ringInsetM; // inset 0.5c from each end
  const poleLineZ = A.widthM / 2 + P.ringClearanceM; // just outside N/S faces
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(P.ringRadiusM, P.ringTubeM, 10, 24),
        materials.goldSolid,
      );
      ring.rotation.y = Math.PI / 2; // hole axis E–W, for the pole
      ring.position.set(
        cx + sx * ringXOff,
        P.ringHeightM,
        cz + sz * poleLineZ,
      );
      arkGroup.add(tag(ring, 'arkRings'));
      diagnostics.ark.ringsBuilt += 1;
    }
  }
  diagnostics.ark.ringHeightM = P.ringHeightM;
  diagnostics.ark.ringXOffsetM = ringXOff;
  diagnostics.ark.poleLineZM = poleLineZ;

  // Poles: one per long (N/S) side, each threading that side's two
  // collinear rings (INFERRED count — geometrically necessary reading;
  // mirrors the burnt-offering altar pattern, 27:6–7). West end stops
  // P.westClearanceM clear of the inner west wall face; length inferred
  // within the 1 Kgs 8:8 bounds (see layout.js).
  const poleWestEnd = TENT_ANCHORS.innerWestX + P.westClearanceM;
  const poleCenterX = poleWestEnd + P.lengthM / 2;
  for (const sz of [-1, 1]) {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(P.radiusM, P.radiusM, P.lengthM, 10),
      materials.goldOverlay, // acacia overlaid with gold — gold is the
      // visible surface (37:4; rendering convention, cf. table/incense poles)
    );
    pole.rotation.z = Math.PI / 2; // axis E–W
    pole.position.set(poleCenterX, P.poleHeightM, cz + sz * poleLineZ);
    pole.castShadow = true;
    arkGroup.add(tag(pole, 'arkPoles'));
    diagnostics.ark.polesBuilt += 1;
  }
  diagnostics.ark.poleAxisYM = P.poleHeightM;
  diagnostics.ark.poleWestEndM = poleWestEnd;
  diagnostics.ark.poleEastEndM = poleWestEnd + P.lengthM;
  // 1 Kgs 8:8 bounds as checkable facts: ends stay inside the tent (never
  // "without"), and the west ends clear the west wall.
  diagnostics.ark.clearsWestWall = poleWestEnd > TENT_ANCHORS.innerWestX;
  diagnostics.ark.clearsVeil = poleWestEnd + P.lengthM < TENT_ANCHORS.veilX;

  // ==================================================================
  // MERCY SEAT — pure gold, 2.5 × 1.5c (25:17; 37:6 — explicit), lidding
  // the ark. Thickness/profile NOT stated — INFERRED. Stepped cover
  // profile so the lid reads as a DISTINCT piece over the ark body +
  // molding: a recessed neck (shadow seam), a full-width main slab (the
  // explicit 25:17 footprint), and an inset crown tier the cherubim
  // figures stand on.
  // ==================================================================
  const seatNeckH = cubits(0.045);
  const seatNeckInset = cubits(0.06);
  const seatSlabH = cubits(0.075);
  const seatCrownH = cubits(0.05);
  const seatCrownInset = cubits(0.09);
  const seatTotalH = seatNeckH + seatSlabH + seatCrownH; // 0.17c
  const seatTopY = A.heightM + seatTotalH;

  // Tier 1 — recessed neck: the visible seam between lid and body.
  const seatNeck = new THREE.Mesh(
    new THREE.BoxGeometry(
      A.mercySeat.lengthM - 2 * seatNeckInset,
      seatNeckH,
      A.mercySeat.widthM - 2 * seatNeckInset,
    ),
    seatMat, // private clone — see the see-through view note at the body
  );
  seatNeck.position.set(cx, A.heightM + seatNeckH / 2, cz);
  seatNeck.castShadow = true;
  arkGroup.add(tag(seatNeck, 'mercySeat'));

  // Tier 2 — main slab: the full explicit footprint (25:17).
  const seatSlab = new THREE.Mesh(
    new THREE.BoxGeometry(A.mercySeat.lengthM, seatSlabH, A.mercySeat.widthM),
    seatMat,
  );
  seatSlab.position.set(cx, A.heightM + seatNeckH + seatSlabH / 2, cz);
  seatSlab.castShadow = true;
  arkGroup.add(tag(seatSlab, 'mercySeat'));

  // Tier 3 — inset crown: stepped finish; the cherubim figures stand on it.
  const seatCrown = new THREE.Mesh(
    new THREE.BoxGeometry(
      A.mercySeat.lengthM - 2 * seatCrownInset,
      seatCrownH,
      A.mercySeat.widthM - 2 * seatCrownInset,
    ),
    seatMat,
  );
  seatCrown.position.set(
    cx,
    A.heightM + seatNeckH + seatSlabH + seatCrownH / 2,
    cz,
  );
  seatCrown.castShadow = true;
  arkGroup.add(tag(seatCrown, 'mercySeat'));

  diagnostics.ark.mercySeat.built = true;
  diagnostics.ark.mercySeat.lengthM = A.mercySeat.lengthM;
  diagnostics.ark.mercySeat.widthM = A.mercySeat.widthM;
  diagnostics.ark.mercySeat.topHeightM = seatTopY;
  diagnostics.ark.mercySeat.tiersBuilt = 3;

  // ==================================================================
  // CHERUBIM — two hammered-gold FIGURES at the two ENDS of the mercy
  // seat (25:18; 37:7–8), wings above overshadowing the seat (25:20;
  // 37:9), faces one toward another toward the seat (25:20; D-7).
  // "Of one piece with the mercy seat" (37:8): the meshes below are a
  // REPRESENTATION of that unity.
  //
  // Figure form follows Ezek 1:5–11 (the human-like description of the
  // living creatures): human likeness, STRAIGHT legs with cloven
  // calf-like feet (1:7), human hands under the wings (1:8), and FOUR
  // wings each (1:6) — two spreading upward to overshadow the seat
  // (25:20 — explicit) and two COVERING THE BODY (Ezek 1:11). Figure
  // size/proportions are INFERRED scene choices; the heads stay
  // human-like (Ezekiel's four faces, 1:10, and the bronze glow, 1:7,
  // describe the vision — the ark cherubim are gold, 25:18).
  // ==================================================================
  const FACING = { west: '+x', east: '-x' }; // explicit (25:20; D-7)

  // ---- figure dimensions (all INFERRED — no biblical dimensions) ----
  const bodyInset = cubits(0.32); // body stands near each END of the seat
  const legH = cubits(0.42); // STRAIGHT legs (Ezek 1:7)
  const legR = cubits(0.045);
  const legZOff = cubits(0.075);
  const toeL = cubits(0.075); // cloven foot: TWO toes per foot (Ezek 1:7)
  const toeW = cubits(0.032);
  const toeH = cubits(0.04);
  const toeGap = cubits(0.016);
  const hipY = seatTopY + legH;
  const pelvisH = cubits(0.09);
  const pelvisX = cubits(0.12);
  const pelvisZ = cubits(0.2);
  const torsoH = cubits(0.28);
  const torsoBotR = cubits(0.07);
  const torsoTopR = cubits(0.095);
  const shoulderY = hipY + pelvisH + torsoH; // ≈ seatTop + 0.79c
  const neckH = cubits(0.05);
  const neckR = cubits(0.035);
  const headR = cubits(0.085);
  const headY = shoulderY + neckH + headR;
  const headTilt = THREE.MathUtils.degToRad(14); // downward gaze "toward the
  // mercy seat" (25:20 — scene choice)
  const armR = cubits(0.032);
  const armLen = cubits(0.3);
  const armFwdOff = cubits(0.055); // hands hang slightly FORWARD of the body
  const armZOff = cubits(0.105);
  const handR = cubits(0.038);

  // ---- wings (Ezek 1:6, 11) ----
  const wingThick = cubits(0.028);
  const upperWingSpan = cubits(0.95); // tips reach near the seat's middle
  const coveringWingSpan = cubits(0.46); // hang down along the body sides
  const upperWingTilt = THREE.MathUtils.degToRad(42); // from horizontal:
  // up + inward over the seat (25:20)
  const upperWingSweep = THREE.MathUtils.degToRad(18); // outward about Y
  const coveringWingTilt = THREE.MathUtils.degToRad(104.5); // hang down + back
  const coveringWingSweep = THREE.MathUtils.degToRad(20);
  const wingAttachBack = cubits(0.055); // wings attach at the BACK
  const upperAttachY = shoulderY - torsoH * 0.2; // upper back
  const coveringAttachY = shoulderY - torsoH * 0.6; // mid back

  // Feathered-blade wing outline: a smooth leading edge plus a SCALLOPED
  // trailing edge (feather tips separated by notches). Built spanwise
  // along +X with the chord along Y. The EAST cherub's wings use a
  // MIRRORED outline so both figures read symmetrically — a rigid
  // rotation cannot mirror a 2D outline.
  const makeWingGeometry = (span, feathers, mirror) => {
    const c = span * 0.42; // chord
    const v2 = (x, y) => new THREE.Vector2(mirror * x, y);
    const s = new THREE.Shape();
    s.moveTo(0, 0.22 * c);
    // Leading edge: root → tip, curving upward.
    s.splineThru([
      v2(0.3 * span, 0.55 * c),
      v2(0.6 * span, 0.68 * c),
      v2(0.85 * span, 0.62 * c),
      v2(0.97 * span, 0.34 * c),
    ]);
    s.lineTo(mirror * span, 0.08 * c); // tip
    // Trailing edge: feather tips with notches between them, back to the
    // root. Feather depth peaks mid-wing.
    const pts = [];
    for (let i = 0; i < feathers; i += 1) {
      const f = 0.87 - (i * 0.7) / Math.max(feathers - 1, 1);
      const depth = 0.3 + 0.2 * Math.sin((Math.PI * (i + 0.5)) / feathers);
      pts.push(v2(f * span, -depth * c));
      if (i < feathers - 1) {
        const fn = 0.87 - ((i + 1) * 0.7) / Math.max(feathers - 1, 1);
        pts.push(v2(((f + fn) / 2) * span, -0.04 * c)); // notch
      }
    }
    pts.push(v2(0.02 * span, -0.05 * c)); // root bottom
    s.splineThru(pts);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: wingThick,
      bevelEnabled: true,
      bevelThickness: wingThick * 0.3,
      bevelSize: wingThick * 0.25,
      bevelSegments: 2,
      curveSegments: 10,
    });
    geo.translate(0, 0, -wingThick / 2); // center the thickness on the plane
    return geo;
  };

  const upperWingTips = []; // { mesh, tipLocal } — overshadow check below

  const buildCherub = (parent, bodyX, facing, facingKey) => {
    const mirror = facing; // +1 west (span +X), −1 east (mirrored, span −X)

    // Legs — STRAIGHT (Ezek 1:7), with cloven calf-like feet (two toes
    // each, Ezek 1:7 "the soles of their feet were as the sole of a calf's
    // foot"). Toes point toward the facing direction.
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(legR, legR * 1.1, legH, 10),
        materials.goldSolid,
      );
      leg.position.set(bodyX, seatTopY + legH / 2, cz + sz * legZOff);
      leg.castShadow = true;
      parent.add(tag(leg, 'cherubim'));
      diagnostics.cherubim.legsBuilt += 1;
      for (const t of [-1, 1]) {
        const toe = new THREE.Mesh(
          new THREE.BoxGeometry(toeL, toeH, toeW),
          materials.goldSolid,
        );
        toe.position.set(
          bodyX + facing * (legR + toeL / 2 - cubits(0.01)),
          seatTopY + toeH / 2,
          cz + sz * legZOff + t * ((toeGap + toeW) / 2),
        );
        toe.castShadow = true;
        parent.add(tag(toe, 'cherubim'));
        diagnostics.cherubim.clovenToesBuilt += 1;
      }
    }

    // Pelvis + torso (tapered toward the shoulders) + neck.
    const pelvis = new THREE.Mesh(
      new THREE.BoxGeometry(pelvisX, pelvisH, pelvisZ),
      materials.goldSolid,
    );
    pelvis.position.set(bodyX, hipY + pelvisH / 2 - cubits(0.02), cz);
    pelvis.castShadow = true;
    parent.add(tag(pelvis, 'cherubim'));

    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(torsoTopR, torsoBotR, torsoH, 14),
      materials.goldSolid,
    );
    torso.position.set(bodyX, hipY + pelvisH + torsoH / 2 - cubits(0.02), cz);
    torso.castShadow = true;
    parent.add(tag(torso, 'cherubim'));

    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(neckR, neckR * 1.2, neckH, 10),
      materials.goldSolid,
    );
    neck.position.set(bodyX, shoulderY + neckH / 2 - cubits(0.02), cz);
    neck.castShadow = true;
    parent.add(tag(neck, 'cherubim'));

    // Head — human-like (Ezek 1:5), tilted slightly DOWN toward the mercy
    // seat (25:20 — scene choice); a small nose keeps the face readable.
    const headGroup = new THREE.Group();
    headGroup.position.set(bodyX + facing * cubits(0.015), headY, cz);
    headGroup.rotation.z = -facing * headTilt;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(headR, 16, 12),
      materials.goldSolid,
    );
    head.castShadow = true;
    headGroup.add(tag(head, 'cherubim'));
    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(cubits(0.02), cubits(0.045), 8),
      materials.goldSolid,
    );
    nose.position.set(facing * headR * 0.92, -cubits(0.01), 0);
    nose.rotation.z = (-facing * Math.PI) / 2; // point along the facing
    nose.castShadow = true;
    headGroup.add(tag(nose, 'cherubim'));
    parent.add(headGroup);

    // Arms + human hands (Ezek 1:8 "under their wings... the hands of
    // men") — hanging slightly forward, beneath the covering wings.
    for (const sz of [-1, 1]) {
      const arm = new THREE.Mesh(
        new THREE.CylinderGeometry(armR, armR * 0.85, armLen, 8),
        materials.goldSolid,
      );
      arm.position.set(
        bodyX + (facing * armFwdOff) / 2,
        shoulderY - cubits(0.02) - (armLen / 2) * Math.cos(THREE.MathUtils.degToRad(11)),
        cz + sz * armZOff,
      );
      // +facing tilt leans the hanging arm's LOWER end slightly forward.
      arm.rotation.set(-sz * THREE.MathUtils.degToRad(4), 0, facing * THREE.MathUtils.degToRad(11));
      arm.castShadow = true;
      parent.add(tag(arm, 'cherubim'));
      diagnostics.cherubim.armsBuilt += 1;

      const hand = new THREE.Mesh(
        new THREE.SphereGeometry(handR, 10, 8),
        materials.goldSolid,
      );
      hand.position.set(
        bodyX + facing * armFwdOff,
        shoulderY - cubits(0.02) - armLen * Math.cos(THREE.MathUtils.degToRad(11)),
        cz + sz * (armZOff + cubits(0.015)),
      );
      hand.castShadow = true;
      parent.add(tag(hand, 'cherubim'));
      diagnostics.cherubim.handsBuilt += 1;
    }

    // FOUR wings each (Ezek 1:6): two UPPER wings spreading up and
    // inward to overshadow the mercy seat (25:20; 37:9 — explicit; tips
    // nearly meet over the seat's middle, cf. Ezek 1:9), and two
    // COVERING wings hanging down along the body sides (Ezek 1:11).
    for (const sz of [-1, 1]) {
      // Upper wing.
      const upperGeo = makeWingGeometry(upperWingSpan, 4, mirror);
      const upper = new THREE.Mesh(upperGeo, materials.goldSolid);
      upper.position.set(
        bodyX - facing * wingAttachBack,
        upperAttachY,
        cz + sz * cubits(0.055),
      );
      // Euler 'XYZ' applies Rz first, then Ry: the tilt points the span
      // up-and-inward (mirrored outline handles the facing). The sweep
      // swings the wing OUTWARD about the vertical — its sign flips with
      // the facing because the mirrored east span points the other way.
      upper.rotation.set(
        0,
        -sz * facing * upperWingSweep,
        facing * upperWingTilt,
      );
      upper.castShadow = true;
      parent.add(tag(upper, 'cherubim'));
      diagnostics.cherubim.wingsBuilt += 1;
      diagnostics.cherubim.upperWingsBuilt += 1;
      upperWingTips.push({
        mesh: upper,
        tipLocal: new THREE.Vector3(
          mirror * upperWingSpan,
          0.08 * upperWingSpan * 0.42,
          0,
        ),
      });

      // Covering wing (Ezek 1:11) — hangs down the body side.
      const coveringGeo = makeWingGeometry(coveringWingSpan, 3, mirror);
      const covering = new THREE.Mesh(coveringGeo, materials.goldSolid);
      covering.position.set(
        bodyX - facing * cubits(0.05),
        coveringAttachY,
        cz + sz * cubits(0.115),
      );
      // Hangs down + back (Rz), swung outward about the vertical (Ry —
      // sign flips with the facing, as for the upper wings).
      covering.rotation.set(
        sz * THREE.MathUtils.degToRad(6),
        sz * facing * coveringWingSweep,
        -facing * coveringWingTilt,
      );
      covering.castShadow = true;
      parent.add(tag(covering, 'cherubim'));
      diagnostics.cherubim.wingsBuilt += 1;
      diagnostics.cherubim.coveringWingsBuilt += 1;
    }

    diagnostics.cherubim.built += 1;
    diagnostics.cherubim[`${facingKey}Facing`] = FACING[facingKey];
  };

  const westEndX = cx - A.lengthM / 2;
  const eastEndX = cx + A.lengthM / 2;
  buildCherub(cherubWest, westEndX + bodyInset, +1, 'west'); // faces east
  buildCherub(cherubEast, eastEndX - bodyInset, -1, 'east'); // faces west

  diagnostics.cherubim.facesEachOther =
    diagnostics.cherubim.westFacing === '+x' &&
    diagnostics.cherubim.eastFacing === '-x';
  diagnostics.cherubim.heightAboveSeatM = headY + headR - seatTopY;

  // ==================================================================
  // CONTENTS — tablets by default (25:16; 1 Kgs 8:9); manna urn + Aaron's
  // rod as a Hebrews 9:4 overlay, HIDDEN by default (D-6). All sizes
  // INFERRED. The contents sit inside the sealed ark — hidden behind the
  // opaque gold shell; enabling the overlay turns the body + mercy seat
  // semi-transparent (the see-through view) so they become visible.
  // ==================================================================
  // Two stone tablets, upright slabs side by side (25:16; 31:18; 1 Kgs
  // 8:9 — explicit existence; size/shape inferred). Builder-local stone
  // material — the 19-key catalog has no stone key (precedent: incense
  // smoke's local material in holyPlaceFurnishings.js).
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x9a958c,
    roughness: 0.92,
    metalness: 0.0,
  });
  const tabW = cubits(0.4); // along Z
  const tabH = cubits(0.55);
  const tabT = cubits(0.06); // along X
  for (const sz of [-1, 1]) {
    const tablet = new THREE.Mesh(
      new THREE.BoxGeometry(tabT, tabH, tabW),
      stoneMat,
    );
    tablet.position.set(cx, tabH / 2, cz + sz * cubits(0.24));
    tabletsGroup.add(tag(tablet, 'tablets'));
    diagnostics.contents.tabletsBuilt += 1;
  }
  diagnostics.contents.tabletsDefaultVisible = tabletsGroup.visible; // true

  // Manna urn — golden vessel (Heb 9:4; Ex 16:33–34). Shape INFERRED
  // (tapered jar). Inside the ark, west of the tablets.
  const urn = new THREE.Mesh(
    new THREE.CylinderGeometry(cubits(0.14), cubits(0.18), cubits(0.3), 12),
    materials.goldSolid,
  );
  urn.position.set(cx - cubits(0.6), cubits(0.15), cz);
  overlayGroup.add(tag(urn, 'mannaUrn'));
  diagnostics.contents.mannaUrnBuilt += 1;

  // Aaron's rod — the budded staff of the house of Levi (Num 17:8, 10;
  // Heb 9:4). Acacia wood (materials.acaciaWood); the budding is
  // historical narrative, not depicted. Lying inside the ark.
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(cubits(0.03), cubits(0.03), cubits(1.8), 8),
    materials.acaciaWood,
  );
  rod.rotation.z = Math.PI / 2; // lying E–W
  rod.position.set(cx + cubits(0.3), cubits(0.05), cz + cubits(0.55));
  overlayGroup.add(tag(rod, 'aaronsRod'));
  diagnostics.contents.aaronsRodBuilt += 1;

  // D-6: the overlay (urn + rod) is HIDDEN by default — toggleable via
  // SceneManager.setArkContentsOverlayVisible().
  overlayGroup.visible = false;
  diagnostics.contents.overlayDefaultVisible = overlayGroup.visible;
  diagnostics.contents.overlayVisible = overlayGroup.visible;

  // D-6 SEE-THROUGH VIEW: while the overlay is enabled, SceneManager calls
  // this to turn the ark body + mercy seat semi-transparent so the contents
  // inside (tablets, urn, rod) are actually visible. SCENE CHOICE: the
  // transparency is a visualization aid — the sealed ark is opaque by
  // default; no biblical claim changes.
  const setContentsSeeThrough = (on) => {
    for (const mat of [bodyMat, seatMat]) {
      mat.transparent = on;
      mat.opacity = on ? 0.3 : 1;
      mat.needsUpdate = true;
    }
  };

  // ------------------------------------------------------------------
  // Wing overshadow check (25:20; 37:9 — explicit): every UPPER wing tip
  // (the overshadowing pair per cherub) must be ABOVE the mercy seat and
  // over its footprint. Computed from the built matrices (localToWorld),
  // no thresholds. The covering wings (Ezek 1:11) hang beside the bodies
  // by design and are not part of this check.
  // ------------------------------------------------------------------
  group.updateMatrixWorld(true);
  const tip = new THREE.Vector3();
  diagnostics.cherubim.wingsOvershadowSeat = upperWingTips.every(({ mesh, tipLocal }) => {
    tip.copy(tipLocal);
    mesh.localToWorld(tip);
    return (
      tip.y > seatTopY &&
      tip.x >= westEndX &&
      tip.x <= eastEndX &&
      Math.abs(tip.z - cz) <= A.mercySeat.widthM / 2
    );
  });

  // ------------------------------------------------------------------
  // Layout verification: built counts/dims vs layout.js constants. Honest
  // check — every value compared against the central module (T06
  // convention); no thresholds asserted.
  // ------------------------------------------------------------------
  const ak = diagnostics.ark;
  const ch = diagnostics.cherubim;
  const ct = diagnostics.contents;
  diagnostics.matchesLayout =
    // Ark (25:10–11; 37:1–2):
    ak.bodyBuilt === true &&
    ak.moldingBuilt === true && // explicit (25:11)
    near(ak.footprintM.x, A.lengthM) &&
    near(ak.footprintM.z, A.widthM) &&
    near(ak.heightM, A.heightM) &&
    near(ak.centerM.x, A.center.x) &&
    near(ak.centerM.z, A.center.z) &&
    // Rings + poles (25:12–15; 37:3–5):
    ak.ringsBuilt === 4 && // explicit (25:12; 37:3)
    ak.polesBuilt === P.count && // INFERRED count (2)
    near(ak.ringHeightM, P.ringHeightM) &&
    near(ak.ringXOffsetM, A.lengthM / 2 - P.ringInsetM) &&
    near(ak.poleLineZM, A.widthM / 2 + P.ringClearanceM) &&
    near(ak.poleAxisYM, P.poleHeightM) &&
    near(ak.poleWestEndM, TENT_ANCHORS.innerWestX + P.westClearanceM) &&
    near(
      ak.poleEastEndM,
      TENT_ANCHORS.innerWestX + P.westClearanceM + P.lengthM,
    ) &&
    ak.clearsWestWall === true && // 1 Kgs 8:8 bound (c)
    ak.clearsVeil === true && // 1 Kgs 8:8 bound (b)
    // Mercy seat (25:17; 37:6):
    ak.mercySeat.built === true &&
    near(ak.mercySeat.lengthM, A.mercySeat.lengthM) &&
    near(ak.mercySeat.widthM, A.mercySeat.widthM) &&
    // Cherubim (25:18–20; 37:7–9; Ezek 1:5–11 form; D-7):
    ch.count === A.cherubim && // 2 — explicit (25:18)
    ch.built === A.cherubim &&
    ch.wingsBuilt === 8 && // 4 per cherub — Ezek 1:6 (form reference)
    ch.upperWingsBuilt === 4 && // the overshadowing pair (25:20)
    ch.coveringWingsBuilt === 4 && // the body-covering pair (Ezek 1:11)
    ch.legsBuilt === 4 && // straight legs (Ezek 1:7)
    ch.clovenToesBuilt === 8 && // cloven feet: 2 toes × 2 feet × 2 (Ezek 1:7)
    ch.armsBuilt === 4 &&
    ch.handsBuilt === 4 && // human hands (Ezek 1:8)
    ch.facesEachOther === true && // explicit orientation (25:20)
    ch.wingsOvershadowSeat === true && // explicit (25:20; 37:9)
    // Contents (25:16; 1 Kgs 8:9; Heb 9:4; Num 17:10; D-6):
    ct.tabletsBuilt === 2 && // explicit (1 Kgs 8:9)
    ct.mannaUrnBuilt === 1 && // overlay per Heb 9:4
    ct.aaronsRodBuilt === 1 && // overlay per Num 17:10; Heb 9:4
    ct.tabletsDefaultVisible === (A.contents.tablets === 'default') &&
    // Overlay is hidden by default BECAUSE both items are optional overlays
    // (D-6): default-visible ⇔ neither item is marked 'optional-overlay'.
    ct.overlayDefaultVisible ===
      (A.contents.mannaUrn !== 'optional-overlay' &&
        A.contents.aaronsRod !== 'optional-overlay');

  return { group, diagnostics, setContentsSeeThrough };
}
