// ============================================================================
// Most Holy Place furnishings (T08) — the ark of the covenant (realistic
// reconstruction), mercy seat, two cherubim, poles + rings, the ark's
// contents, the blood of the sprinkling, and the glow over the ark.
// Exodus 25:10–22; 37:1–9; Numbers 4:5–6; 16:32–34; 17:8–10; Leviticus
// 16:14–15; 1 Kings 8:6–9; Hebrews 9:3–5.
// ----------------------------------------------------------------------------
// Builds (port of the reference project's realistic ark, adapted to this
// project's orientation — a scene choice, U-7: the LONG axis runs
// north–south, the poles run E–W with their ends toward the veil (1 Kgs
// 8:8), the rings sit on the N/S faces near the E/W corners):
//   * Ark: 2.5 × 1.5 × 1.5 cubits (25:10–11; 37:1–2 — explicit), acacia
//     overlaid with pure gold inside and outside; a gold crown/cornice
//     (zer, 25:11; 37:2 — explicit; profile inferred) round the top, a
//     moulded plinth, framed relief panels with scrollwork, corner
//     pilasters, leaf feet, ring plates and a seat-border frieze — all of
//     that ORNAMENT is reconstruction, NOT in the text (arkOrnament.js,
//     labeled INFERRED). 4 gold rings on the four corners (25:12; 37:3 —
//     explicit; offsets inferred), 2 acacia+gold poles ALWAYS in the rings
//     (25:13–15; 37:4–5 — explicit material + permanence; count/length
//     INFERRED within the 1 Kgs 8:8 bounds — layout.js ARK_POLES).
//   * Mercy seat: 2.5 × 1.5 cubits, PURE gold (25:17; 37:6 — explicit), a
//     slab one handbreadth thick (rabbinic tradition, Sukkah 5a — inferred
//     value) resting inside the crown.
//   * Cherubim: TWO, hammered gold (25:18; 37:7–8 — explicit), at the two
//     ENDS of the mercy seat, kneeling, heads bowed toward the seat, hands
//     joined, wings raised and spread forward so the tips nearly meet above
//     the seat's centre (25:20; 37:9; 1 Kgs 8:7 — explicit: wings above,
//     overshadowing; faces one toward another toward the seat). FIGURE
//     FORM follows the rabbinic tradition of winged figures with childlike
//     faces (Sukkah 5b; Rashi on 25:18) — a labeled tradition, not a
//     biblical dimension (arkCherubim.js: SDF-sculpted body baked with
//     marching cubes + layered feathered wings).
//   * Blood (scene effect, Lev 16:14–15 context): the Day of Atonement's
//     sprinkled blood, dried on the mercy seat between the cherubim's
//     knees — a shader stain on the seat material, not a mesh.
//   * Glow (scene effect, NOT in the text): a warm unseen light over the
//     mercy seat — caustic bands on the gold + raymarched air shafts
//     (src/scene/arkGlow.js, patched into the ark's material clones here).
//   * Contents: two stone tablets by default (25:16; 1 Kgs 8:9 — explicit);
//     manna urn + Aaron's rod ONLY as a Hebrews 9:4 overlay (Heb 9:4;
//     Ex 16:32–34; Num 17:10), hidden by default (D-6).
//   * NOTE: the T04 translucent veil-plane marker was removed in T09 —
//     the real veil is built in src/structures/veilAndScreen.js. Travel
//     coverings (Num 4:5–6: veil of the screen + goatskin + blue cloth,
//     poles in) are NOT depicted — this is the stationary scene (noted in
//     META.arkBody).
// ----------------------------------------------------------------------------
// GEOMETRY COORDINATES: every ark part is built in ARK-LOCAL coordinates
// (origin on the floor under the ark's centre, x east, z south) and the
// group is positioned at ARK.center — so the blood shader's object-space
// mask and the glow's world-space light work unchanged.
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
import { part, boxPart, merge } from './arkParts.js';
import { arkCrownGeometry, arkOrnamentParts } from './arkOrnament.js';
import {
  cherubGeometry,
  WING_TIPS,
  FEATHER_BLADES_PER_CHERUB,
} from './arkCherubim.js';
import { patchArkGlow } from '../scene/arkGlow.js';

/**
 * Build the Most Holy Place furnishings group (ark + mercy seat + cherubim
 * + poles/rings + contents + blood/glow patches).
 * @param {Object<string, THREE.Material>} materials — from createMaterials()
 * @returns {{ group: THREE.Group, diagnostics: Object,
 *   setContentsSeeThrough: (on: boolean) => void }} — see-through view
 *   helper (D-6): turns the ark body + seat semi-transparent so the
 *   contents become visible while the Heb 9:4 overlay is enabled.
 */
export function buildMostHolyPlace(materials) {
  const group = new THREE.Group();
  group.name = 'mostHolyPlace';

  const diagnostics = {
    ark: {
      bodyBuilt: false,
      crownBuilt: false, // explicit (25:11; 37:2)
      ornamentBuilt: false, // inferred reconstruction (plinth/panels/pilasters/feet/frieze)
      feetBuilt: 0, // 4 — the chest stands on feet (form inferred; the rings' corners, 25:12)
      ringsBuilt: 0, // 4 (25:12; 37:3 — explicit)
      polesBuilt: 0, // 2 (25:13–15; count INFERRED — see layout.js)
      footprintM: { x: 0, z: 0 },
      heightM: 0, // chest rim height (feet included)
      centerM: { x: 0, z: 0 },
      ringHeightM: 0, // ring/pole axis height above the floor
      ringXOffsetM: 0, // |ring x − ark center x| (inset from the E/W edges)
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
        thicknessM: 0, // one handbreadth — rabbinic tradition (inferred value)
        topHeightM: 0,
      },
      bloodStainBuilt: false, // shader stain (Lev 16:14–15 context; scene effect)
      glowSurfacePatched: 0, // 3 material clones carry the glow's surface term
    },
    cherubim: {
      count: 2, // (25:18; 37:7 — explicit)
      built: 0,
      wingsBuilt: 0, // 4 — TWO per cherub (form: rabbinic tradition, Sukkah 5b)
      featherBladesBuilt: 0, // 2 × FEATHER_BLADES_PER_CHERUB (inferred detail)
      kneeling: false, // form label (Sukkah 5b tradition), not a dimension
      northFacing: null, // '+z' / '-z' — explicit orientation (25:20; D-7)
      southFacing: null,
      facesEachOther: false,
      wingsOvershadowSeat: false, // both wing-bone tips of each cherub above the seat, over it
      wingTipHeightAboveSeatM: 0, // measured from the built geometry (tradition: ~10 hb)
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
      label: 'Gold crown (molding)',
      id: 'arkMolding',
      refs: ['Ex 25:11', 'Ex 37:2'],
      certainty: 'explicit',
      note: '"You shall make a molding of gold round about it" (25:11; 37:2, explicit — the crown/cornice, Hebrew zer). Its PROFILE and dimensions are NOT stated: the moulded crown (astragal, cove, band, roll, inner lip) is an inferred reconstruction.',
    },
    arkOrnament: {
      label: 'Gold ornament (reconstruction)',
      id: 'arkOrnament',
      refs: ['Ex 25:12'],
      certainty: 'inferred',
      note: 'INFERRED RECONSTRUCTION — the text names only the crown (25:11). Everything else on the chest is reconstruction detail, NOT in the text: a moulded plinth, framed recessed panels with almond-leaf scrollwork and rosettes, corner pilasters, short leaf feet (the rings sit at the chest\'s four corners, 25:12; 37:3 — the feet\'s form/height are inferred), lobed plates behind the rings, and a palmette-and-almond frieze around the mercy seat. Ancient Near Eastern plant motifs; sizes are scene choices.',
    },
    arkRings: {
      label: 'Carrying rings',
      id: 'arkRings',
      refs: ['Ex 25:12', 'Ex 37:3'],
      certainty: 'explicit',
      note: 'Four gold rings cast for the ark, two on one side and two on the other, at its four corners (25:12; 37:3, explicit count + relation). Exact offsets not stated, inferred: near the corners on the pole lines just outside the N/S faces, on short staples.',
    },
    arkPoles: {
      label: 'Carrying poles',
      id: 'arkPoles',
      refs: ['Ex 25:13', 'Ex 25:14', 'Ex 25:15', 'Ex 37:4', 'Ex 37:5', '1 Kgs 8:8'],
      certainty: 'explicit',
      note: 'Poles of acacia wood overlaid with gold, put into the rings to carry the ark (25:13–14; 37:4–5, explicit material). "The poles shall be in the rings of the ark; they shall not be taken from it" (25:15, explicit: ALWAYS in the rings; the scene never shows bare rings). COUNT (2: one per ring-bearing side, through both collinear rings on it; mirrors 27:6–7) and LENGTH are INFERRED within the 1 Kgs 8:8 bounds (ends noticeable beyond the ark toward the veil, yet inside the tent; west ends clear the wall).',
    },
    mercySeat: {
      label: 'Mercy seat',
      id: 'mercySeat',
      refs: ['Ex 25:17', 'Ex 37:6'],
      certainty: 'explicit',
      note: 'Mercy seat (kapporet) of PURE GOLD, 2.5 cubits long and 1.5 broad (25:17; 37:6, explicit), lidding the ark (same footprint as the ark, 25:10 vs 25:17). Thickness one handbreadth per rabbinic tradition (Sukkah 5a) — NOT stated in the text (inferred value). The palmette frieze around its border is inferred reconstruction (arkOrnament).',
    },
    cherubim: {
      label: 'Cherubim',
      refs: ['Ex 25:18', 'Ex 25:19', 'Ex 25:20', 'Ex 37:7', 'Ex 37:8', 'Ex 37:9', '1 Kgs 8:7'],
      certainty: 'explicit',
      note: 'TWO cherubim of HAMMERED GOLD at the two ENDS of the mercy seat (25:18; 37:7–8, explicit). "Of one piece with the mercy seat he made the cherubim" (37:8, explicit): the separate meshes are a scene REPRESENTATION of that scriptural unity (as with the lampstand, 25:36). Wings spread out ABOVE, overshadowing the mercy seat (25:20; 37:9; cf. 1 Kgs 8:7, explicit); faces ONE TOWARD ANOTHER, toward the mercy seat (25:20; 37:9, explicit): with the long axis N–S, the north cherub faces south and the south cherub faces north. FIGURE FORM follows the RABBINIC TRADITION of winged figures with childlike faces (Sukkah 5b; Rashi on 25:18): kneeling, heads bowed toward the seat, hands joined, wings raised and spread forward so the tips nearly meet above the seat\'s centre; wing tips ~10 handbreadths above the seat (tradition, not a biblical dimension). The text gives NO figure details — the shaping (kneeling SDF-sculpted body, layered feather wings) is INFERRED. NOTE: an earlier build in this project followed Ezek 1:5–11 (four wings, straight legs, cloven feet); that prophetic vision describes a different context — the tradition followed here is a labeled choice.',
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
    mercySeatBlood: {
      label: 'Blood on the mercy seat',
      id: 'mercySeatBlood',
      refs: ['Lev 16:14', 'Lev 16:15'],
      certainty: 'inferred',
      note: 'SCENE EFFECT (not in the ark\'s description): the Day of Atonement\'s sprinkled blood — "and thou shalt sprinkle of the blood with thy finger toward the mercy seat... toward the mercy seat shalt thou sprinkle" (Lev 16:14–15, explicit action) — rendered as a dried stain on the seat between the cherubim\'s knees. Placement, amount and appearance are NOT stated (inferred scene choice); it is a shader stain on the seat material, not a mesh.',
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
  const cherubNorth = new THREE.Group();
  cherubNorth.name = 'mostHolyPlace.cherubNorth';
  const cherubSouth = new THREE.Group();
  cherubSouth.name = 'mostHolyPlace.cherubSouth';
  const contentsGroup = new THREE.Group();
  contentsGroup.name = 'mostHolyPlace.contents';
  const tabletsGroup = new THREE.Group();
  tabletsGroup.name = 'mostHolyPlace.contentsTablets';
  const overlayGroup = new THREE.Group();
  overlayGroup.name = 'mostHolyPlace.contentsOverlay';
  group.add(arkGroup, cherubGroup, contentsGroup);
  cherubGroup.add(cherubNorth, cherubSouth);
  contentsGroup.add(tabletsGroup, overlayGroup);

  // ==================================================================
  // Dimensions — ark-local metres (group sits at ARK.center on the floor).
  // ==================================================================
  const A = ARK;
  const P = ARK_POLES;
  const D = A.detail;
  const cx = A.center.x; // -19.5453 (against the west wall — U-7, inferred)
  const cz = A.center.z; // 0
  group.position.set(cx, 0, cz);
  const eps = 1e-9;
  const near = (a, b) => Math.abs(a - b) <= eps;

  const L = A.lengthM; // along Z (north–south long axis, scene choice U-7)
  const W = A.widthM; // along X
  const H = A.heightM; // chest rim, feet included
  const KT = A.mercySeat.thicknessM; // mercy seat slab (1 handbreadth)
  const FH = D.footHeightM;
  const FS = D.footSizeM;
  const CW = D.crownWidthM; // crown projection beyond the faces
  const C_BELOW = D.crownBelowM; // crown reaches this far below the rim
  const C_LIP = D.crownLipM; // and stands this far above the mercy seat
  const SEAT_TOP = H + KT;
  const RING_R = P.ringRadiusM;
  const RING_T = P.ringTubeM;
  const ringX = W / 2 - P.ringInsetM; // ring x-offset from the centre (inset from the E/W edges)
  const ringZ = L / 2 + P.poleLineOffsetM; // pole/ring line, just outside the N/S faces

  // D-6 SEE-THROUGH VIEW: bodyMat/seatMat/cherubMat are PRIVATE CLONES of
  // the shared catalog materials (goldOverlay/goldSolid are also used by the
  // lampstand, table, veil pillars...), so the semi-transparent state used
  // while the contents overlay is shown cannot leak onto other gold objects.
  // With the overlay off they are visually identical to the catalog
  // materials. The cherubim are NOT see-through (they sit ON the seat).
  const bodyMat = materials.goldOverlay.clone();
  bodyMat.name = 'ark.goldOverlay';
  const seatMat = materials.goldSolid.clone();
  seatMat.name = 'ark.goldSolid';
  const cherubMat = materials.goldSolid.clone();
  cherubMat.name = 'ark.cherubGold';

  // ------------------------------------------------------------------
  // ARK BODY — the chest box (gold-overlaid acacia; the visible surface is
  // the gold overlay, 25:11 "inside and out"; the acacia core is interior —
  // rendering convention, cf. the showbread table).
  // ------------------------------------------------------------------
  const chest = new THREE.Mesh(
    boxPart(W, H - FH, L, [0, (H + FH) / 2, 0]),
    bodyMat,
  );
  chest.castShadow = true;
  chest.receiveShadow = true;
  arkGroup.add(tag(chest, 'arkBody'));
  diagnostics.ark.bodyBuilt = true;
  diagnostics.ark.footprintM = { x: W, z: L };
  diagnostics.ark.heightM = H;
  diagnostics.ark.centerM = { x: cx, z: cz };

  // ------------------------------------------------------------------
  // CROWN (zer) — "a molding of gold round about it" (25:11; 37:2 —
  // explicit; profile/dims inferred). Its own mesh so the EXPLICIT element
  // keeps its own metadata. The builders are dimension-driven: lengthM is
  // the chest's X extent, widthM its Z extent (hx = lengthM/2, hz =
  // widthM/2) — with the long axis N–S the ark's WIDTH goes in along X and
  // its LENGTH along Z.
  // ------------------------------------------------------------------
  const crown = new THREE.Mesh(
    arkCrownGeometry({ lengthM: W, widthM: L, H, SEAT_TOP, CW, C_BELOW, C_LIP }),
    seatMat,
  );
  crown.castShadow = true;
  crown.receiveShadow = true;
  arkGroup.add(tag(crown, 'arkMolding'));
  diagnostics.ark.crownBuilt = true;

  // ------------------------------------------------------------------
  // ORNAMENT — plinth, panels, pilasters, feet, ring plates, seat-border
  // frieze (arkOrnament.js). INFERRED reconstruction — the text names only
  // the crown (25:11). One merged mesh, one INFERRED tag.
  // ------------------------------------------------------------------
  const ornament = new THREE.Mesh(
    merge(
      arkOrnamentParts({
        lengthM: W, // the chest's X extent (see the crown note above)
        widthM: L, // the chest's Z extent
        H,
        FH,
        FS,
        SEAT_TOP,
        CW,
        C_BELOW,
        C_LIP,
        ringX,
        ringY: P.ringHeightM,
      }),
    ),
    seatMat,
  );
  ornament.castShadow = true;
  ornament.receiveShadow = true;
  arkGroup.add(tag(ornament, 'arkOrnament'));
  diagnostics.ark.ornamentBuilt = true;
  diagnostics.ark.feetBuilt = 4; // the ornament builder's four corner feet

  // ------------------------------------------------------------------
  // RINGS + STAPLES — 4 gold rings at the chest's corners (25:12; 37:3 —
  // explicit; offsets/dims inferred), each on a short staple at the N/S
  // face near the E/W corner; the ring tube embeds slightly in the face.
  // The ring holes run E–W (the poles' direction).
  // ------------------------------------------------------------------
  const ringParts = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      ringParts.push(
        part(
          new THREE.TorusGeometry(RING_R, RING_T, 8, 22).rotateY(Math.PI / 2),
          { pos: [sx * ringX, P.ringHeightM, sz * ringZ] },
        ),
      );
      ringParts.push(
        boxPart(
          RING_T * 2.2,
          RING_T * 3,
          RING_T * 2.4,
          [sx * ringX, P.ringHeightM + RING_R * 0.55, sz * (L / 2 + RING_T)],
        ),
      );
    }
  }
  const rings = new THREE.Mesh(merge(ringParts), seatMat);
  rings.castShadow = true;
  arkGroup.add(tag(rings, 'arkRings'));
  diagnostics.ark.ringsBuilt = 4;
  diagnostics.ark.ringHeightM = P.ringHeightM;
  diagnostics.ark.ringXOffsetM = ringX;
  diagnostics.ark.poleLineZM = ringZ;

  // ------------------------------------------------------------------
  // POLES — 2 acacia+gold poles, one per ring-bearing (N/S) side, each
  // threading that side's two collinear rings (INFERRED count —
  // geometrically necessary reading; mirrors the burnt-offering altar
  // pattern, 27:6–7). ALWAYS in the rings (25:15 — explicit). The poles run
  // E–W, ends toward the veil (1 Kgs 8:8). West end stops P.westClearanceM
  // clear of the inner west wall face; length inferred within the
  // 1 Kgs 8:8 bounds (layout.js). Poles REST in the rings: axis height =
  // ringHeight − (ringRadius − ringTube) + poleRadius (P.poleHeightM).
  // ------------------------------------------------------------------
  const poleWestEnd = TENT_ANCHORS.innerWestX + P.westClearanceM; // world x
  const poleCenterX = poleWestEnd + P.lengthM / 2; // world x
  const poleCenterLocal = poleCenterX - cx;
  const poleEastEnd = poleWestEnd + P.lengthM; // world x
  const poleParts = [];
  for (const sz of [-1, 1]) {
    poleParts.push(
      part(
        new THREE.CylinderGeometry(P.radiusM, P.radiusM, P.lengthM, 12).rotateZ(Math.PI / 2),
        { pos: [poleCenterLocal, P.poleHeightM, sz * ringZ] },
      ),
    );
    for (const x of [poleEastEnd - cx, poleWestEnd - cx]) {
      // End caps, slightly fatter than the pole, set in from each end.
      poleParts.push(
        part(
          new THREE.CylinderGeometry(P.radiusM * 1.15, P.radiusM * 1.15, cubits(0.08), 12).rotateZ(Math.PI / 2),
          { pos: [x - Math.sign(x) * cubits(0.04), P.poleHeightM, sz * ringZ] },
        ),
      );
    }
  }
  const poles = new THREE.Mesh(merge(poleParts), bodyMat);
  poles.castShadow = true;
  arkGroup.add(tag(poles, 'arkPoles'));
  diagnostics.ark.polesBuilt = 2;
  diagnostics.ark.poleAxisYM = P.poleHeightM;
  diagnostics.ark.poleWestEndM = poleWestEnd;
  diagnostics.ark.poleEastEndM = poleEastEnd;
  // 1 Kgs 8:8 bounds as checkable facts: ends stay inside the tent (never
  // "without"), and the west ends clear the west wall.
  diagnostics.ark.clearsWestWall = poleWestEnd > TENT_ANCHORS.innerWestX;
  diagnostics.ark.clearsVeil = poleEastEnd < TENT_ANCHORS.veilX;

  // ------------------------------------------------------------------
  // MERCY SEAT — pure gold slab, 2.5 × 1.5c (25:17; 37:6 — explicit), one
  // handbreadth thick (Sukkah 5a tradition — inferred value), resting
  // inside the crown and lidding the ark. Same footprint as the chest:
  // lengthM (2.5c) along Z, widthM (1.5c) along X.
  // ------------------------------------------------------------------
  const seat = new THREE.Mesh(
    boxPart(A.mercySeat.widthM, KT, A.mercySeat.lengthM, [0, H + KT / 2, 0]),
    seatMat,
  );
  seat.castShadow = true;
  seat.receiveShadow = true;
  arkGroup.add(tag(seat, 'mercySeat'));
  diagnostics.ark.mercySeat.built = true;
  diagnostics.ark.mercySeat.lengthM = A.mercySeat.lengthM;
  diagnostics.ark.mercySeat.widthM = A.mercySeat.widthM;
  diagnostics.ark.mercySeat.thicknessM = KT;
  diagnostics.ark.mercySeat.topHeightM = SEAT_TOP;

  // ------------------------------------------------------------------
  // CHERUBIM — two hammered-gold kneeling figures at the two ENDS of the
  // mercy seat (25:18; 37:7–8), wings above overshadowing the seat
  // (25:20; 37:9; 1 Kgs 8:7), faces one toward another toward the seat
  // (25:20; D-7). "Of one piece with the mercy seat" (37:8): the meshes
  // are a REPRESENTATION of that unity. Form: rabbinic tradition
  // (Sukkah 5b; Rashi on 25:18) — see arkCherubim.js.
  // ------------------------------------------------------------------
  const FACING = { north: '+z', south: '-z' }; // explicit (25:20; D-7)
  const cherub = cherubGeometry(); // local frame: +z faces, knees at z = 0
  const zc = L / 2 - D.cherubKneesM; // knees this far in from each end
  // North cherub: faces +z (south, toward the seat/other cherub) → no
  // rotation. South cherub: faces -z (north) → rotate π about Y. The
  // transform is BAKED into the geometry (ark-local coordinates); the
  // wing-tip check below re-applies the same matrices.
  const northXform = new THREE.Matrix4()
    .makeRotationY(0)
    .setPosition(0, SEAT_TOP, -zc);
  const southXform = new THREE.Matrix4()
    .makeRotationY(Math.PI)
    .setPosition(0, SEAT_TOP, zc);
  const northGeo = cherub.clone().applyMatrix4(northXform);
  const southGeo = cherub.clone().applyMatrix4(southXform);
  cherub.dispose();

  const northMesh = new THREE.Mesh(northGeo, cherubMat);
  northMesh.castShadow = true;
  cherubNorth.add(tag(northMesh, 'cherubim'));
  const southMesh = new THREE.Mesh(southGeo, cherubMat);
  southMesh.castShadow = true;
  cherubSouth.add(tag(southMesh, 'cherubim'));
  diagnostics.cherubim.built = 2;
  diagnostics.cherubim.wingsBuilt = 4; // two per cherub (form: tradition)
  diagnostics.cherubim.featherBladesBuilt = 2 * FEATHER_BLADES_PER_CHERUB;
  diagnostics.cherubim.kneeling = true; // form label (Sukkah 5b tradition)
  diagnostics.cherubim.northFacing = FACING.north;
  diagnostics.cherubim.southFacing = FACING.south;
  diagnostics.cherubim.facesEachOther =
    diagnostics.cherubim.northFacing === '+z' &&
    diagnostics.cherubim.southFacing === '-z';

  // ==================================================================
  // CONTENTS — tablets by default (25:16; 1 Kgs 8:9); manna urn + Aaron's
  // rod as a Hebrews 9:4 overlay, HIDDEN by default (D-6). All sizes
  // INFERRED. Ark-local coordinates (the group sits at ARK.center).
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
    tablet.position.set(0, tabH / 2, sz * cubits(0.24));
    tabletsGroup.add(tag(tablet, 'tablets'));
    diagnostics.contents.tabletsBuilt += 1;
  }
  diagnostics.contents.tabletsDefaultVisible = tabletsGroup.visible; // true

  // Manna urn — golden vessel (Heb 9:4; Ex 16:33–34). Shape INFERRED
  // (tapered jar). Inside the ark, west of the tablets (the chest's X
  // extent is now the 1.5c breadth, so the urn sits close to the west
  // face — inferred placement).
  const urn = new THREE.Mesh(
    new THREE.CylinderGeometry(cubits(0.14), cubits(0.18), cubits(0.3), 12),
    materials.goldSolid,
  );
  urn.position.set(-cubits(0.42), cubits(0.15), 0);
  overlayGroup.add(tag(urn, 'mannaUrn'));
  diagnostics.contents.mannaUrnBuilt += 1;

  // Aaron's rod — the budded staff of the house of Levi (Num 17:8, 10;
  // Heb 9:4). Acacia wood (materials.acaciaWood); the budding is
  // historical narrative, not depicted. Lying inside the ark along the
  // long (N–S) axis — the 1.8c rod no longer fits along the 1.5c X
  // extent — east of the tablets (inferred placement).
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(cubits(0.03), cubits(0.03), cubits(1.8), 8),
    materials.acaciaWood,
  );
  rod.rotation.x = Math.PI / 2; // lying N–S
  rod.position.set(cubits(0.3), cubits(0.05), 0);
  overlayGroup.add(tag(rod, 'aaronsRod'));
  diagnostics.contents.aaronsRodBuilt += 1;

  // D-6: the overlay (urn + rod) is HIDDEN by default — toggleable via
  // SceneManager.setArkContentsOverlayVisible().
  overlayGroup.visible = false;
  diagnostics.contents.overlayDefaultVisible = overlayGroup.visible;
  diagnostics.contents.overlayVisible = overlayGroup.visible;

  // ==================================================================
  // BLOOD ON THE MERCY SEAT — the Day of Atonement's sprinkled blood
  // (Lev 16:14–15 context), dried on the lid between the cherubim's
  // knees: a main splotch in the centre and drops/radial flecks round
  // it, more to the east (the side it was sprinkled from). A shader
  // stain on the seat material (object space = ark-local, seeded, no
  // texture, no draw), limited to up-facing fragments at the lid's
  // height inside its plain field, so the cherubim, frieze and crown
  // stay clean. SCENE EFFECT — placement/amount not in the text.
  // ==================================================================
  const BLOOD_FIELD = [0.24, 0.27]; // half-extent (m) of the plain lid the stain may touch (x, z)

  /** Seeded drops: [x, z, radius, elongation] in m; elongated ones point away from the centre. */
  const bloodDrops = () => {
    let s = 0x5eed1614;
    const rnd = () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const out = [];
    const place = (n, dMin, dMax, rMin, rMax, eMin, eMax) => {
      for (let i = 0; i < n;) {
        // Two thirds aimed east (+x) within +-70 degrees, the rest anywhere.
        const a = rnd() < 0.67 ? (rnd() - 0.5) * 2.4 : rnd() * Math.PI * 2;
        const d = dMin + (dMax - dMin) * Math.pow(rnd(), 0.8);
        const x = Math.cos(a) * d;
        const z = Math.sin(a) * d;
        const r = rMin + (rMax - rMin) * rnd() * rnd();
        const e = eMin + (eMax - eMin) * rnd();
        if (Math.abs(x) + r * e > BLOOD_FIELD[0] - 0.01 || Math.abs(z) + r * e > BLOOD_FIELD[1] - 0.01) continue;
        out.push([x, z, r, e]);
        i++;
      }
    };
    place(22, 0.105, 0.23, 0.0015, 0.009, 1, 1.35); // round drops, 3 mm to ~2 cm across
    place(6, 0.11, 0.18, 0.0025, 0.005, 3, 5.5); // flecks flung outward
    return out;
  };

  const addMercySeatBlood = (mat) => {
    const f = (v) => v.toFixed(5);
    const drops = bloodDrops();
    const list = drops.map((d) => `vec4(${d.map(f).join(', ')})`).join(',\n    ');
    const body = `
{
  vec3 bq = vMsLocal;
  float bUp = inverseTransformDirection(normal, viewMatrix).y;
  if (bUp > 0.8 && abs(bq.y - ${f(SEAT_TOP)}) < 0.0015 && abs(bq.x) < ${f(BLOOD_FIELD[0])} && abs(bq.z) < ${f(BLOOD_FIELD[1])}) {
    vec2 p = bq.xz;
    // Main splotch: lobed outline warped by noise, ~22 cm across.
    vec2 w = p + (vec2(msNoise(vec3(p * 22.0, 1.3)), msNoise(vec3(p * 22.0, 7.9))) - 0.5) * 0.035
               + (vec2(msNoise(vec3(p * 70.0, 3.1)), msNoise(vec3(p * 70.0, 5.4))) - 0.5) * 0.008;
    float a = atan(w.y, w.x);
    float rad = 0.1 + 0.014 * sin(3.0 * a + 1.3) + 0.009 * sin(5.0 * a + 0.4) + 0.006 * sin(7.0 * a + 2.2)
              + 0.012 * smoothstep(0.6, 1.0, cos(a - 0.35)); // a run toward the east
    float dMain = length(w) - rad;
    float d = dMain;
    const vec4 drops[${drops.length}] = vec4[](
    ${list});
    for (int i = 0; i < ${drops.length}; i++) {
      vec4 dr = drops[i];
      vec2 dir = normalize(dr.xy);
      vec2 o = p - dr.xy;
      vec2 uv = vec2(dot(o, dir), dot(o, vec2(-dir.y, dir.x)));
      uv.x /= dr.w * (1.0 + 0.35 * sign(uv.x)); // flecks: blunt head inward, tail outward
      d = min(d, (length(uv) - dr.z));
    }
    float aa = max(fwidth(d), 2e-4);
    float cov = 1.0 - smoothstep(-aa, aa, d);
    if (cov > 0.0) {
      // Thickness: deep in the splotch, broken by pooling noise; the drops are thin.
      float pool = msNoise(vec3(p * 45.0, 9.2)) * 0.6 + msNoise(vec3(p * 140.0, 2.7)) * 0.4;
      float thick = clamp(-dMain / 0.035, 0.0, 1.0) * (0.55 + 0.6 * pool);
      float rim = 1.0 - smoothstep(0.0, max(0.0025, aa * 1.5), -d); // dried, darker edge
      vec3 col = mix(vec3(0.36, 0.07, 0.034), vec3(0.2, 0.034, 0.018), clamp(thick, 0.0, 1.0));
      col = mix(col, vec3(0.09, 0.015, 0.008), rim * 0.7);
      diffuseColor.rgb = mix(diffuseColor.rgb, col, cov);
      // Under a dielectric's 4% reflection the stain would read as a black
      // hole in the dim room; a modest metalness gives it a dark red-brown
      // sheen instead (still well below the gold's 1.0).
      metalnessFactor = mix(metalnessFactor, mix(0.4, 0.48, clamp(thick, 0.0, 1.0)), cov);
      roughnessFactor = mix(roughnessFactor, mix(0.62, 0.32, clamp(thick, 0.0, 1.0)), cov);
    }
  }
}`;
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (shader, renderer) => {
      if (prev) prev(shader, renderer);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vMsLocal;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMsLocal = transformed;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
varying vec3 vMsLocal;
float msHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float msNoise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(msHash(i), msHash(i + vec3(1, 0, 0)), u.x), mix(msHash(i + vec3(0, 1, 0)), msHash(i + vec3(1, 1, 0)), u.x), u.y),
             mix(mix(msHash(i + vec3(0, 0, 1)), msHash(i + vec3(1, 0, 1)), u.x), mix(msHash(i + vec3(0, 1, 1)), msHash(i + vec3(1, 1, 1)), u.x), u.y), u.z);
}`)
        // Before the lighting accumulation (lights_fragment_begin).
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${body}`);
    };
    const key = Object.prototype.hasOwnProperty.call(mat, 'customProgramCacheKey') ? mat.customProgramCacheKey() : '';
    mat.customProgramCacheKey = () => `${key}|mercy-blood`;
    mat.needsUpdate = true;
  };

  // ==================================================================
  // GLOW over the ark — a warm unseen light above the mercy seat: caustic
  // bands on the gold + air shafts (src/scene/arkGlow.js). SCENE EFFECT —
  // NOT in the text (the glory, Ex 40:34–35, is not depicted as a lamp).
  // The surface term is patched into the ark's three material clones (the
  // air shafts are a separate scene object added by the SceneManager).
  // ==================================================================
  addMercySeatBlood(seatMat); // chains first...
  patchArkGlow(bodyMat); // ...then the glow chains on top (seatMat included)
  patchArkGlow(seatMat);
  patchArkGlow(cherubMat);
  diagnostics.ark.bloodStainBuilt = true;
  diagnostics.ark.glowSurfacePatched = 3;
  // The stain's metadata rides on the seat mesh (the stain covers ONLY the
  // seat's plain field, between the cherubim's knees).
  seat.userData.biblical = {
    ...META.mercySeat,
    note: `${META.mercySeat.note} ${META.mercySeatBlood.note}`,
  };

  // D-6 SEE-THROUGH VIEW: while the overlay is enabled, SceneManager calls
  // this to turn the ark body + seat semi-transparent so the contents
  // inside (tablets, urn, rod) are actually visible. SCENE CHOICE: the
  // transparency is a visualization aid — the sealed ark is opaque by
  // default; no biblical claim changes. The cherubim stay opaque (they sit
  // ON the seat, not in it).
  const setContentsSeeThrough = (on) => {
    for (const mat of [bodyMat, seatMat]) {
      mat.transparent = on;
      mat.opacity = on ? 0.3 : 1;
      mat.needsUpdate = true;
    }
  };

  // ------------------------------------------------------------------
  // Wing overshadow check (25:20; 37:9 — explicit): both wing-bone tips
  // of each cherub must be ABOVE the mercy seat and over its footprint
  // (the feather blades extend slightly beyond the bone tips; the tips
  // nearly meet above the seat's centre). The cherub transforms are
  // baked into the geometry, so the tips are placed with the same
  // matrices + the group's world position. No thresholds.
  // ------------------------------------------------------------------
  const northEndZ = cz - L / 2;
  const southEndZ = cz + L / 2;
  const tip = new THREE.Vector3();
  const tipWorld = (xform, [tx, ty, tz]) =>
    tip.set(tx, ty, tz).applyMatrix4(xform).add(group.position);
  const tipOverSeat = (xform) =>
    WING_TIPS.every((t) => {
      tipWorld(xform, t);
      return (
        tip.y > SEAT_TOP &&
        tip.z >= northEndZ &&
        tip.z <= southEndZ &&
        Math.abs(tip.x - cx) <= W / 2
      );
    });
  diagnostics.cherubim.wingsOvershadowSeat =
    tipOverSeat(northXform) && tipOverSeat(southXform);
  // Measured fact: the wing-bone tip's height above the seat (the
  // Sukkah 5b tradition says ~10 handbreadths — a tradition, not a
  // biblical dimension; the built sculpture reports its own height).
  tipWorld(northXform, WING_TIPS[0]);
  diagnostics.cherubim.wingTipHeightAboveSeatM = tip.y - SEAT_TOP;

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
    ak.crownBuilt === true && // explicit (25:11)
    ak.ornamentBuilt === true && // inferred reconstruction
    ak.feetBuilt === 4 &&
    near(ak.footprintM.x, A.widthM) &&
    near(ak.footprintM.z, A.lengthM) &&
    near(ak.heightM, A.heightM) &&
    near(ak.centerM.x, A.center.x) &&
    near(ak.centerM.z, A.center.z) &&
    // Rings + poles (25:12–15; 37:3–5):
    ak.ringsBuilt === 4 && // explicit (25:12; 37:3)
    ak.polesBuilt === P.count && // INFERRED count (2)
    near(ak.ringHeightM, P.ringHeightM) &&
    near(ak.ringXOffsetM, W / 2 - P.ringInsetM) &&
    near(ak.poleLineZM, L / 2 + P.poleLineOffsetM) &&
    near(ak.poleAxisYM, P.poleHeightM) &&
    near(ak.poleWestEndM, TENT_ANCHORS.innerWestX + P.westClearanceM) &&
    near(
      ak.poleEastEndM,
      TENT_ANCHORS.innerWestX + P.westClearanceM + P.lengthM,
    ) &&
    ak.clearsWestWall === true && // 1 Kgs 8:8 bound (c)
    ak.clearsVeil === true && // 1 Kgs 8:8 bound (b)
    // Mercy seat (25:17; 37:6; thickness: Sukkah 5a tradition):
    ak.mercySeat.built === true &&
    near(ak.mercySeat.lengthM, A.mercySeat.lengthM) &&
    near(ak.mercySeat.widthM, A.mercySeat.widthM) &&
    near(ak.mercySeat.thicknessM, A.mercySeat.thicknessM) &&
    near(ak.mercySeat.topHeightM, H + KT) &&
    // Cherubim (25:18–20; 37:7–9; form: rabbinic tradition; D-7):
    ch.count === A.cherubim && // 2 — explicit (25:18)
    ch.built === A.cherubim &&
    ch.wingsBuilt === 4 && // two per cherub — the form's wings (Sukkah 5b tradition)
    ch.kneeling === true && // form label (tradition), not a dimension
    ch.facesEachOther === true && // explicit orientation (25:20)
    ch.wingsOvershadowSeat === true && // explicit (25:20; 37:9)
    // Scene effects (labeled; no layout constants to compare):
    ak.bloodStainBuilt === true &&
    ak.glowSurfacePatched === 3 &&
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
