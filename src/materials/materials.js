// ============================================================================
// Material library — Tabernacle 3D (T02)
// ----------------------------------------------------------------------------
// One module owning every scene material. Each material carries biblical
// metadata for the info panels (T11):
//   refs      — verse citations backing the material's presence/use
//   certainty — 'explicit' | 'inferred' | 'disputed'
//   note      — short caveat (what the text does NOT say)
//
// Honesty rules applied here:
//   * Colors are artistic reconstructions — the text names materials, never
//     pigment values. Noted per material.
//   * The tachash layer never claims a translation (U-11 / KI-2) and gets a
//     neutral artistic color; its metadata says DISPUTED.
//   * Ground materials are inferred: no court-floor material is stated in
//     the text (no marble — the word appears nowhere in the source range).
// ============================================================================

import * as THREE from 'three';
import { createCherubimTexture, createLinenTexture } from './cherubimWeave.js';
import { createSandTexture, createTentClothTexture } from './desertTextures.js';
import { VEIL, CUBIT_METERS } from '../config/layout.js';

export const CERTAINTY = Object.freeze({
  EXPLICIT: 'explicit',
  INFERRED: 'inferred',
  DISPUTED: 'disputed',
});

const ALLOWED_CERTAINTY = new Set(Object.values(CERTAINTY));

/** Build a MeshStandardMaterial with biblical metadata attached. */
function std(opts, biblical) {
  const m = new THREE.MeshStandardMaterial(opts);
  m.name = biblical.id;
  m.userData.biblical = biblical;
  return m;
}

/**
 * Create the full material set. Call once; share the result across the scene.
 * @returns {Object<string, THREE.MeshStandardMaterial>}
 */
export function createMaterials() {
  // ---------------------------------------------------------------- Metals
  const bronze = std(
    { color: 0xcd7f32, metalness: 0.85, roughness: 0.4 },
    {
      id: 'bronze',
      refs: ['Ex 27:1–8', 'Ex 38:1–7', 'Ex 30:17–21', 'Ex 38:8', 'Ex 27:16–17', 'Ex 38:20'],
      certainty: CERTAINTY.EXPLICIT,
      note: 'Bronze: burnt-offering altar, grating/pots/poles, basin, court-post bases, gate-screen bases, and (on the literal reading of 27:10; 38:10) the south/north court-post shafts. Color is artistic.',
    }
  );

  const goldSolid = std(
    { color: 0xe6b84c, metalness: 1.0, roughness: 0.25 },
    {
      id: 'goldSolid',
      refs: ['Ex 25:17', 'Ex 25:31', 'Ex 37:17'],
      certainty: CERTAINTY.EXPLICIT,
      note: 'Solid/molten or hammered pure gold: mercy seat and cherubim (beaten from one piece, 25:18–20), lampstand (25:31). Color is artistic.',
    }
  );

  const goldOverlay = std(
    { color: 0xddb14e, metalness: 0.95, roughness: 0.32 },
    {
      id: 'goldOverlay',
      refs: ['Ex 25:10–11', 'Ex 25:23–24', 'Ex 30:1–3', 'Ex 26:29', 'Ex 26:30–32', 'Ex 26:36', 'Ex 36:30', 'Ex 36:38'],
      certainty: CERTAINTY.EXPLICIT,
      note: 'Gold overlaid on acacia wood: ark, showbread table, incense altar, tent boards and pillars, veil pillars, door-screen pillars. Color is artistic.',
    }
  );

  const silver = std(
    { color: 0xc9c9c9, metalness: 0.9, roughness: 0.35 },
    {
      id: 'silver',
      refs: ['Ex 27:17', 'Ex 26:32', 'Ex 38:27'],
      certainty: CERTAINTY.EXPLICIT,
      note: 'Silver: court-post capitals/hooks/bands (27:17), veil pillar bases (26:32; the veil HOOKS are gold, 26:32), the 100 sockets (38:27). Color is artistic.',
    }
  );

  // ------------------------------------------------------------------ Wood
  const acaciaWood = std(
    { color: 0x8a6d4b, metalness: 0.0, roughness: 0.9 },
    {
      id: 'acaciaWood',
      refs: ['Ex 25:10', 'Ex 25:13', 'Ex 26:15', 'Ex 26:26', 'Ex 26:32', 'Ex 26:36', 'Ex 36:21'],
      certainty: CERTAINTY.EXPLICIT,
      note: 'Shittim (acacia) wood: ark core, poles, boards, bars, pillars, door-screen pillars. Bare-wood tone is artistic; most pieces are gold-overlaid in the scene.',
    }
  );

  // ------------------------------------------------- Holy Place provisions
  const fineFlourBread = std(
    { color: 0xdec98f, metalness: 0.0, roughness: 0.85 },
    {
      id: 'fineFlourBread',
      refs: ['Ex 25:30', 'Lev 24:5'],
      certainty: CERTAINTY.EXPLICIT,
      note: 'Bread of the Presence: twelve loaves of FINE FLOUR (Lev 24:5, explicit). Loaf size/shape not stated (builder dims INFERRED); wheat-tone color is artistic.',
    }
  );

  const frankincense = std(
    { color: 0xe9dfc2, metalness: 0.0, roughness: 0.6 },
    {
      id: 'frankincense',
      refs: ['Lev 24:7', 'Ex 30:34'],
      certainty: CERTAINTY.EXPLICIT,
      note: 'Pure frankincense set on each bread row (Lev 24:7, explicit); also an ingredient of the holy incense (Ex 30:34). Pile form not stated; pale-resin tone is artistic.',
    }
  );

  // ---------------------------------------------------------------- Fabric
  const linenWhite = std(
    { color: 0xf1ead6, metalness: 0.0, roughness: 0.95, side: THREE.DoubleSide },
    {
      id: 'linenWhite',
      refs: ['Ex 26:1', 'Ex 27:9', 'Ex 38:18–19'],
      certainty: CERTAINTY.EXPLICIT,
      note: 'Fine twined linen, white: inner tabernacle curtains and the base fabric of court hangings and screens.',
    }
  );

  const techeletBlue = std(
    { color: 0x2e5fae, metalness: 0.0, roughness: 0.9, side: THREE.DoubleSide },
    {
      id: 'techeletBlue',
      refs: ['Ex 26:31', 'Ex 27:16', 'Ex 36:37'],
      certainty: CERTAINTY.INFERRED,
      note: '"Blue" yarn (Heb tekelet) for needlework. The exact dye hue is not stated: artistic reconstruction.',
    }
  );

  const argamanPurple = std(
    { color: 0x6e2a62, metalness: 0.0, roughness: 0.9, side: THREE.DoubleSide },
    {
      id: 'argamanPurple',
      refs: ['Ex 26:31', 'Ex 27:16', 'Ex 36:37'],
      certainty: CERTAINTY.INFERRED,
      note: '"Purple" yarn (Heb argaman) for needlework. Exact hue not stated: artistic reconstruction.',
    }
  );

  const shaniScarlet = std(
    { color: 0xa6342b, metalness: 0.0, roughness: 0.9, side: THREE.DoubleSide },
    {
      id: 'shaniScarlet',
      refs: ['Ex 26:31', 'Ex 27:16', 'Ex 36:37'],
      certainty: CERTAINTY.INFERRED,
      note: '"Scarlet" yarn for needlework. Exact hue not stated: artistic reconstruction.',
    }
  );

  const needleworkMixed = std(
    { color: 0x4b4583, metalness: 0.0, roughness: 0.88, side: THREE.DoubleSide },
    {
      id: 'needleworkMixed',
      refs: ['Ex 26:1', 'Ex 26:36', 'Ex 36:8', 'Ex 36:37'],
      certainty: CERTAINTY.INFERRED,
      note: 'Single-plane stand-in for needlework surfaces: the tent-door screen (26:36–37; 36:37) and the linen tabernacle strips (26:1–6; 36:8–13). The veil now carries its own woven cherubim texture (veilNeedlework); the court gate screen has its own striped material (gateScreenNeedlework, T03). Any pattern would be artistic.',
    }
  );

  // The veil (26:31; 36:35): blue/purple/scarlet yarns and fine twined linen
  // with CHERUBIM SKILLFULLY WORKED INTO it — rendered as a procedural woven
  // texture (src/materials/cherubimWeave.js, ported from the reference
  // project): frontal ancient-Near-Eastern winged figures in a 3x3 grid with
  // dyed border bands, sacred palms between them (cf. 1 Kgs 6:29). The
  // figures are woven into the fabric surface, NOT sculpted. The text names
  // the yarns and the worked design; the figure style, hues, grid and counts
  // are NOT stated: artistic reconstruction (inferred).
  const veilNeedlework = (() => {
    const cherubim = createCherubimTexture({
      w: VEIL.widthM / CUBIT_METERS, // 10 cubits across (KI-6 scene size)
      h: VEIL.heightM / CUBIT_METERS, // 10 cubits down (wall height, 26:16)
      ppc: 160,
      cols: 3,
      rows: 3,
      border: true,
      seed: 53,
    });
    const weave = createLinenTexture(); // bump only: fine twined linen relief
    weave.repeat.set(VEIL.widthM / 0.5, VEIL.heightM / 0.5); // ~0.5 m tiles
    return std(
      {
        map: cherubim,
        bumpMap: weave,
        bumpScale: 0.6,
        metalness: 0.0,
        roughness: 0.88,
        side: THREE.DoubleSide,
      },
      {
        id: 'veilNeedlework',
        refs: ['Ex 26:31', 'Ex 26:33', 'Ex 36:35'],
        certainty: CERTAINTY.INFERRED,
        note: 'Veil needlework: blue, purple, scarlet yarns and fine twined linen with cherubim skillfully worked into it (26:31; 36:35 — yarns and worked design explicit); separates the Holy Place from the Most Holy (26:33, explicit). Rendered as a procedural woven texture (src/materials/cherubimWeave.js): frontal ancient-Near-Eastern-style winged figures in a 3x3 grid with border bands and palms between them (cf. 1 Kgs 6:29). The figure style, hues, grid and counts are NOT stated: artistic reconstruction (inferred). The cherubim are woven into the fabric, NOT sculpted.',
      }
    );
  })();

  // Court gate screen (T03): 20 cubits long × 5 high of needlework — blue,
  // purple, and scarlet two-fold with fine twined linen (27:16; 38:18).
  // The COLORS and the base fabric are explicit; the text states NO pattern,
  // so the stripes below are an artistic reconstruction (labeled inferred).
  const gateScreenNeedlework = (() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128; // 4:1 — matches the 20c × 5c screen
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f1ead6'; // fine twined linen ground
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const stripe = 32; // 16 stripes = 4 color groups across the width
    const hues = ['#2e5fae', '#6e2a62', '#a6342b']; // blue, purple, scarlet
    for (let x = 0; x < canvas.width; x += stripe * 4) {
      hues.forEach((hex, i) => {
        ctx.fillStyle = hex;
        ctx.fillRect(x + i * stripe, 0, stripe, canvas.height);
      });
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return std(
      { map: tex, metalness: 0.0, roughness: 0.9, side: THREE.DoubleSide },
      {
        id: 'gateScreenNeedlework',
        refs: ['Ex 27:16', 'Ex 38:18'],
        certainty: CERTAINTY.INFERRED,
        note: 'Court gate screen: the blue/purple/scarlet two-fold + fine twined linen are EXPLICIT (27:16; 38:18); the striped pattern and the exact hues are NOT stated: artistic reconstruction.',
      }
    );
  })();

  const goatsHair = std(
    { color: 0x4c443b, metalness: 0.0, roughness: 1.0, side: THREE.DoubleSide },
    {
      id: 'goatsHair',
      refs: ['Ex 26:7', 'Ex 36:14'],
      certainty: CERTAINTY.EXPLICIT,
      note: "Goats' hair tent (11 curtains, 30×4). Hair color is not stated: dark tone is artistic.",
    }
  );

  // ----------------------------------------------------------------- Skins
  const ramsSkinsDyedRed = std(
    { color: 0x8e3b30, metalness: 0.0, roughness: 0.95, side: THREE.DoubleSide },
    {
      id: 'ramsSkinsDyedRed',
      refs: ['Ex 26:14', 'Ex 36:19'],
      certainty: CERTAINTY.EXPLICIT,
      note: "Rams' skins dyed red: the dyeing is explicit; the exact red is artistic. Layer order disputed (U-1).",
    }
  );

  const tachash = std(
    { color: 0xa08c6a, metalness: 0.0, roughness: 0.95, side: THREE.DoubleSide },
    {
      id: 'tachash',
      refs: ['Ex 26:14', 'Ex 36:19'],
      certainty: CERTAINTY.DISPUTED,
      note: 'Tachash: translation disputed (badgers’/sealskins/dolphins, U-11/KI-2). Neutral artistic color; NO translation claim is made.',
    }
  );

  const goatsSkins = std(
    { color: 0x6b5844, metalness: 0.0, roughness: 0.95, side: THREE.DoubleSide },
    {
      id: 'goatsSkins',
      refs: ['Ex 26:14', 'Ex 36:19'],
      certainty: CERTAINTY.EXPLICIT,
      note: 'Goatskins covering (outermost in the inferred stack). Color artistic; layer order disputed (U-1).',
    }
  );

  // ---------------------------------------------------------------- Ground
  // T20: the sand carries a procedural grit/pebble texture (2 m tile, uv-scaled
  // by the terrain mesh); the tone lives in the texture, so the material color
  // is white. Terrain relief + scatter are scene engineering (U-25).
  const sandTex = createSandTexture();
  const groundSand = std(
    { color: 0xffffff, metalness: 0.0, roughness: 1.0, map: sandTex },
    {
      id: 'groundSand',
      refs: [],
      certainty: CERTAINTY.INFERRED,
      note: 'Desert setting (Sinai wilderness). No ground description in the text: pure scene engineering. The procedural sand texture (grit + flint pebbles, 2 m tile) carries the tone; the gentle terrain relief outside the court is scene dressing (U-25).',
    }
  );

  const courtEarth = std(
    { color: 0xd8c69c, metalness: 0.0, roughness: 1.0 },
    {
      id: 'courtEarth',
      refs: [],
      certainty: CERTAINTY.INFERRED,
      note: 'Court floor: the text never states a floor material (no marble anywhere in the source range). Packed-earth look is inferred.',
    }
  );

  // ------------------------------------------------------------ Tribal camps
  // (T15 — Num 2 describes the camp ARRANGEMENT only: sides, tribes, order,
  // censuses. Tent material/shape/color and banner designs are NEVER stated;
  // everything below is scene engineering. See docs/uncertainties-and-
  // inferences.md U-20 and docs/biblical-decisions.md D-17. T20: the cloth
  // gains the reference's coarse-weave texture + per-tent tone/scale variation
  // (vertex colors) and the standards gain a gentle wave — scene dressing,
  // U-25.)
  // Tent cloth: ~1.5 m tile on the tent surface (uv repeat below); the weave
  // also drives a faint bump. vertexColors carries the per-tent tint +
  // contact shading baked in camps.js.
  const tentClothTex = createTentClothTexture(83);
  tentClothTex.repeat.set(4.7, 2.1);
  const campTentFabric = std(
    {
      color: 0xd9cdb2,
      metalness: 0.0,
      roughness: 1.0,
      map: tentClothTex,
      bumpMap: tentClothTex,
      bumpScale: 0.008,
      vertexColors: true,
    },
    {
      id: 'campTentFabric',
      refs: [],
      certainty: CERTAINTY.INFERRED,
      note: 'Camp tents (Num 2 describes the arrangement only): the text never states tent material, shape, or color: a neutral tent-cloth look is scene engineering. The coarse woven-cloth texture, the per-tent tone/scale variation, and the terrain-following placement are scene dressing (U-20/U-25).',
    }
  );

  const bannerNote =
    'Division standard banner: Num 2:2 names standards/banners but never describes their design or color. The traditional tribal emblems (lion/man/ox/eagle) are LATER tradition and are NOT depicted; the color is a scene choice.';
  // Banner cloth: same weave at ~0.9 m tile; colors brightened to compensate
  // for the texture's ~0.7 multiplier (still scene choices).
  const bannerClothTex = createTentClothTexture(137);
  bannerClothTex.repeat.set(2.1, 1.4);
  const bannerOpts = {
    metalness: 0.0,
    roughness: 0.9,
    side: THREE.DoubleSide,
    map: bannerClothTex,
    bumpMap: bannerClothTex,
    bumpScale: 0.006,
  };
  const campBannerJudah = std(
    { ...bannerOpts, color: 0xc94d4d },
    { id: 'campBannerJudah', refs: [], certainty: CERTAINTY.INFERRED, note: bannerNote }
  );
  const campBannerReuben = std(
    { ...bannerOpts, color: 0x7ca060 },
    { id: 'campBannerReuben', refs: [], certainty: CERTAINTY.INFERRED, note: bannerNote }
  );
  const campBannerEphraim = std(
    { ...bannerOpts, color: 0x5f8ab0 },
    { id: 'campBannerEphraim', refs: [], certainty: CERTAINTY.INFERRED, note: bannerNote }
  );
  const campBannerDan = std(
    { ...bannerOpts, color: 0xe0b24f },
    { id: 'campBannerDan', refs: [], certainty: CERTAINTY.INFERRED, note: bannerNote }
  );

  return {
    bronze,
    goldSolid,
    goldOverlay,
    silver,
    acaciaWood,
    fineFlourBread,
    frankincense,
    linenWhite,
    techeletBlue,
    argamanPurple,
    shaniScarlet,
    needleworkMixed,
    veilNeedlework,
    gateScreenNeedlework,
    goatsHair,
    ramsSkinsDyedRed,
    tachash,
    goatsSkins,
    groundSand,
    courtEarth,
    campTentFabric,
    campBannerJudah,
    campBannerReuben,
    campBannerEphraim,
    campBannerDan,
  };
}

/**
 * Serializable catalog of the library (no THREE instances) — consumed by the
 * self-check and by the T11 info panels.
 */
export function materialCatalog() {
  const materials = createMaterials();
  return Object.values(materials).map((m) => ({
    id: m.name,
    refs: m.userData.biblical.refs,
    certainty: m.userData.biblical.certainty,
    note: m.userData.biblical.note,
  }));
}

/** True when every catalog entry carries refs (or an explicit 'scene
 *  engineering' note) and a valid certainty label. */
export function catalogIsValid(catalog = materialCatalog()) {
  return catalog.every(
    (entry) =>
      Array.isArray(entry.refs) &&
      ALLOWED_CERTAINTY.has(entry.certainty) &&
      typeof entry.note === 'string' &&
      entry.note.length > 0
  );
}