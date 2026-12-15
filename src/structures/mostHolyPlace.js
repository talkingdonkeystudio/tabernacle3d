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
//     thickness inferred), lidding the ark.
//   * Cherubim: TWO, of hammered gold, at the two ENDS of the mercy seat
//     (25:18; 37:7–8 — explicit), wings above overshadowing the mercy seat
//     (25:20; 37:9; 1 Kgs 8:7 — explicit), faces one toward another and
//     toward the mercy seat (25:20; 37:9; D-7 — explicit). "Of one piece
//     with the mercy seat" (37:8) — the separate meshes are a scene
//     REPRESENTATION of that scriptural unity. Figure geometry, wing count
//     and size are INFERRED scene choices (stylized).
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
      },
    },
    cherubim: {
      count: 2, // (25:18; 37:7 — explicit)
      built: 0,
      wingsBuilt: 0, // 4 (2 per cherub — count NOT stated; INFERRED)
      westFacing: null, // '+x' / '-x' — explicit orientation (25:20; D-7)
      eastFacing: null,
      facesEachOther: false,
      wingsOvershadowSeat: false, // all wing tips above the seat, over it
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
      id: 'arkOfTheTestimony',
      refs: ['Ex 25:10', 'Ex 25:11', 'Ex 37:1', 'Ex 37:2'],
      certainty: 'explicit',
      note: 'Ark of acacia wood, 2.5 cubits long, 1.5 broad, 1.5 high, overlaid with PURE GOLD inside and outside (25:10–11; 37:1–2 — explicit). The rendering shows the gold surface; the acacia core is interior. When Israel traveled the ark was covered with the veil of the screen, goatskin and blue cloth, poles inserted (Num 4:5–6) — NOT depicted here: this is the stationary scene (scene choice).',
    },
    arkMolding: {
      id: 'arkMolding',
      refs: ['Ex 25:11', 'Ex 37:2'],
      certainty: 'explicit',
      note: '"You shall make a molding of gold round about it" (25:11; 37:2 — explicit; a crown/frame of gold). Dimensions NOT stated — the band around the top edge is an inferred reconstruction.',
    },
    arkRings: {
      id: 'arkRings',
      refs: ['Ex 25:12', 'Ex 37:3'],
      certainty: 'explicit',
      note: 'Four gold rings cast for the ark\'s FOUR FEET, two on one side and two on the other (25:12; 37:3 — explicit count + relation). Exact offsets not stated — inferred: near the ends at feet-level on the pole lines.',
    },
    arkPoles: {
      id: 'arkPoles',
      refs: ['Ex 25:13', 'Ex 25:14', 'Ex 25:15', 'Ex 37:4', 'Ex 37:5', '1 Kgs 8:8'],
      certainty: 'explicit',
      note: 'Poles of acacia wood overlaid with gold, put into the rings to carry the ark (25:13–14; 37:4–5 — explicit material). "The poles shall be in the rings of the ark; they shall not be taken from it" (25:15 — explicit: ALWAYS in the rings; the scene never shows bare rings). COUNT (2: one per long side, through both collinear rings on it — mirrors 27:6–7) and LENGTH are INFERRED within the 1 Kgs 8:8 bounds (ends noticeable beyond the ark toward the veil, yet inside the tent; west ends clear the wall — see layout.js ARK_POLES).',
    },
    mercySeat: {
      id: 'mercySeat',
      refs: ['Ex 25:17', 'Ex 37:6'],
      certainty: 'explicit',
      note: 'Mercy seat of PURE GOLD, 2.5 cubits long and 1.5 broad (25:17; 37:6 — explicit), lidding the ark (same footprint as the ark — 25:10 vs 25:17). Thickness NOT stated — inferred.',
    },
    cherubim: {
      id: 'cherubim',
      refs: ['Ex 25:18', 'Ex 25:19', 'Ex 25:20', 'Ex 37:7', 'Ex 37:8', 'Ex 37:9', '1 Kgs 8:7'],
      certainty: 'explicit',
      note: 'TWO cherubim of gold, HAMMERED WORK, at the two ends of the mercy seat, one at each end (25:18; 37:7–8 — explicit). "Of one piece with the mercy seat he made the cherubim" (37:8 — explicit): the separate meshes below are a scene REPRESENTATION of that scriptural unity (as with the lampstand, 25:36). Wings spread out ABOVE, overshadowing the mercy seat (25:20; 37:9; cf. 1 Kgs 8:7 — explicit); faces ONE TOWARD ANOTHER, toward the mercy seat (25:20; 37:9 — explicit; D-7). With the long axis E–W, the west cherub faces east and the east cherub faces west. Figure geometry, size, wing count (2 each) and splay are INFERRED scene choices (stylized).',
    },
    tablets: {
      id: 'tabletsOfTheCovenant',
      refs: ['Ex 25:16', 'Ex 31:18', '1 Kgs 8:9'],
      certainty: 'explicit',
      note: '"You shall put into the ark the testimony that I shall give you" (25:16 — explicit: the two tablets of stone, 31:18). At the dedication "nothing was found in the ark except the two tablets of stone" (1 Kgs 8:9 — explicit). Tablet size/shape NOT stated — inferred (two upright slabs). Stone material is builder-local (the catalog has no stone key). Contents sit INSIDE the sealed ark — hidden by the opaque gold shell by default; the D-6 see-through view (ark body + mercy seat semi-transparent while the contents overlay is enabled) reveals them in the scene.',
    },
    mannaUrn: {
      id: 'mannaUrn',
      refs: ['Heb 9:4', 'Ex 16:32', 'Ex 16:33', 'Ex 16:34'],
      certainty: 'explicit',
      note: 'A "golden urn holding the manna" is listed among what was IN the ark (Heb 9:4 — explicit, first-century description). Exodus: an omer of manna in a jar "before the testimony... to be kept" (16:33–34 — explicit). D-6: presented as an OPTIONAL OVERLAY labeled "per Hebrews 9:4", hidden by default; enabling it turns the ark see-through so the contents are visible; shape/size inferred.',
    },
    aaronsRod: {
      id: 'aaronsRod',
      refs: ['Num 17:10', 'Num 17:8', 'Heb 9:4'],
      certainty: 'explicit',
      note: '"Put back the staff of Aaron before the testimony, to be kept as a sign" (Num 17:10 — explicit; the staff that budded, 17:8). Listed among the ark\'s contents in Heb 9:4 — explicit. D-6: presented as an OPTIONAL OVERLAY labeled "per Hebrews 9:4", hidden by default; enabling it turns the ark see-through so the contents are visible; the budding is historical narrative, not depicted. Size inferred.',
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
  // the ark. Thickness NOT stated — INFERRED.
  // ==================================================================
  const seatThickness = cubits(0.1);
  const seatTopY = A.heightM + seatThickness;
  const mercySeat = new THREE.Mesh(
    new THREE.BoxGeometry(A.mercySeat.lengthM, seatThickness, A.mercySeat.widthM),
    seatMat, // private clone — see the see-through view note at the body
  );
  mercySeat.position.set(cx, A.heightM + seatThickness / 2, cz);
  mercySeat.castShadow = true;
  arkGroup.add(tag(mercySeat, 'mercySeat'));
  diagnostics.ark.mercySeat.built = true;
  diagnostics.ark.mercySeat.lengthM = A.mercySeat.lengthM;
  diagnostics.ark.mercySeat.widthM = A.mercySeat.widthM;
  diagnostics.ark.mercySeat.topHeightM = seatTopY;

  // ==================================================================
  // CHERUBIM — two hammered-gold figures at the two ENDS of the mercy
  // seat (25:18; 37:7–8), wings above overshadowing the seat (25:20;
  // 37:9), faces one toward another toward the seat (25:20; D-7).
  // "Of one piece with the mercy seat" (37:8): the meshes below are a
  // REPRESENTATION of that unity. ALL figure geometry is an INFERRED
  // stylized scene choice (no biblical dimensions).
  // ==================================================================
  const FACING = { west: '+x', east: '-x' }; // explicit (25:20; D-7)
  const torsoH = cubits(1.2);
  const torsoR = cubits(0.16);
  const headR = cubits(0.2);
  const headY = seatTopY + cubits(1.28); // slight forward lean suggests the
  // downward gaze "toward the mercy seat" (25:20 — scene choice)
  const headLean = cubits(0.07);
  const bodyInset = cubits(0.3); // body stands near each END of the seat
  const shoulderY = seatTopY + cubits(1.0);
  const shoulderBackOff = cubits(0.12); // wings attach at the back
  const shoulderZOff = cubits(0.12);
  const wingThick = cubits(0.035);
  const wingLen = cubits(1.0);
  const wingChord = cubits(0.3);
  const wingTilt = THREE.MathUtils.degToRad(40); // from vertical, toward the
  // facing direction (inward, over the seat)
  const wingSplay = THREE.MathUtils.degToRad(20); // ± about Y (scene choice)

  const wingTips = []; // { mesh } — overshadow check below

  const buildCherub = (parent, bodyX, facing, facingKey) => {
    // Torso
    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(torsoR, torsoR * 1.15, torsoH, 16),
      materials.goldSolid,
    );
    torso.position.set(bodyX, seatTopY + torsoH / 2, cz);
    torso.castShadow = true;
    parent.add(tag(torso, 'cherubim'));
    // Head (offset slightly toward the facing direction + mercy seat)
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(headR, 16, 12),
      materials.goldSolid,
    );
    head.position.set(bodyX + facing * headLean, headY, cz);
    head.castShadow = true;
    parent.add(tag(head, 'cherubim'));
    // Two wings per cherub — count NOT stated in the text (INFERRED; the
    // temple cherubim of 1 Kgs 6:23–28 have four wings each, but that is
    // Solomon's temple, not this scene).
    for (const s of [-1, 1]) {
      const geo = new THREE.BoxGeometry(wingThick, wingLen, wingChord);
      geo.translate(0, wingLen / 2, 0); // pivot at the shoulder base
      const wing = new THREE.Mesh(geo, materials.goldSolid);
      wing.position.set(
        bodyX - facing * shoulderBackOff,
        shoulderY,
        cz + s * shoulderZOff,
      );
      // Euler 'XYZ': R = Rx·Ry·Rz, so the tilt (about Z) is applied first,
      // then the splay (about Y). tilt = −facing·θ points the tip toward
      // the facing direction (+x for the west cherub, −x for the east).
      wing.rotation.set(0, s * wingSplay, -facing * wingTilt);
      wing.castShadow = true;
      parent.add(tag(wing, 'cherubim'));
      diagnostics.cherubim.wingsBuilt += 1;
      wingTips.push(wing);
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
  // Wing overshadow check (25:20; 37:9 — explicit): every wing tip must
  // be ABOVE the mercy seat and over its footprint. Computed from the
  // built matrices (localToWorld), no thresholds.
  // ------------------------------------------------------------------
  group.updateMatrixWorld(true);
  const tip = new THREE.Vector3();
  diagnostics.cherubim.wingsOvershadowSeat = wingTips.every((wing) => {
    tip.set(0, wingLen, 0); // geometry was translated: tip at local +Y end
    wing.localToWorld(tip);
    return (
      tip.y > seatTopY &&
      tip.x >= westEndX &&
      tip.x <= eastEndX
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
    // Cherubim (25:18–20; 37:7–9; D-7):
    ch.count === A.cherubim && // 2 — explicit (25:18)
    ch.built === A.cherubim &&
    ch.wingsBuilt === 4 && // 2 per cherub — count INFERRED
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
