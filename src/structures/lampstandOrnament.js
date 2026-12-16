// ============================================================================
// lampstandOrnament.js — geometry for the realistic lampstand (menorah) build
// (port of the reference project Fours/tabernacle src/scene/menorah.js,
// adapted to THIS project's honesty rules + the plain ESV count reading).
// ----------------------------------------------------------------------------
// The reference follows the rabbinic Menachot 28b grouping (three cups -> one
// knob -> one flower per column, ~9 flowers). THIS project keeps the ESV
// plain reading of Ex 25:33–34 — "three cups made like almond blossoms, EACH
// WITH CALIX AND FLOWER" per branch + "four cups... with their calyxes and
// flowers" on the stem — so EVERY cup carries its own calyx + flower
// (22 cups / 25 calyxes / 22 flowers), and the 25:35 "calyx under each pair"
// (3) is rendered as a lobed boss at each pair's spring point on the shaft.
//
// What is ported faithfully from the reference (ornament = reconstruction,
// labeled INFERRED; the text gives NO dimensions or figure details):
//   * the handbreadth lathe/sculpt/leaf/whorl/bead/fillet primitives;
//   * the fluted almond-blossom cup (gavia) with pointed calyx lobes;
//   * the five-petalled almond blossom (perach) with a stamen ring;
//   * the lobed knob (kaftor) with bead ring + hanging leaves — used here for
//     the THREE 25:35 pair-calyxes (the reference uses them per column);
//   * the spouted oil lamp (the seven lamps, 25:37);
//   * the semicircular arm curve (quarter-circle off the shaft, then vertical);
//   * the moulded tripod base on leaf-scroll feet (Rashi on 25:31).
//
// Differences from the reference (deliberate, labeled):
//   * ESV counts, not Menachot 28b: per-cup calyx + flower (see above).
//   * The base's crown flower is NOT built (the reference's flower(2.4)) — the
//     ESV flower count (22, one per cup) must not be inflated by ornament.
//   * Gold tongs + trays ARE kept (25:38; 37:23 explicit) — the reference omits
//     them; this scene does not (built in holyPlaceFurnishings.js).
//   * Orientation: branches sweep EAST–WEST (this project's scene choice; the
//     reference also spreads E–W). The middle lamp's spout faces WEST (toward
//     the veil; Menachot 98b "western lamp"); the six outer spouts turn toward
//     the centre (Ex 25:37, Rashi).
//
// All geometry is returned in LOCAL metres: the menorah stands at the origin,
// its base on y = 0, +Y up. The builder places the group at LAMPSTAND.center.
// ============================================================================

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const sstep = THREE.MathUtils.smoothstep;
const BEAD = new THREE.SphereGeometry(1, 6, 4);

/**
 * Build every lampstand geometry, grouped by ESV part tag. Each counted
 * element is ONE geometry (multi-part elements — a calyx with its hanging
 * leaves, a flower with its petals — are merged per element), so the builder
 * can attach one mesh per ESV-counted part: 6 branches, 22 cups, 22 calyxes,
 * 3 pair-calyxes, 22 flowers, 7 lamps. The body (base + shaft + collars) is
 * merged into a single geometry — it carries no explicit count.
 * @param {Object} Ls — LAMPSTAND from layout.js (hbM + *Hb handbreadth layout).
 * @returns {{ body: BufferGeometry, branch: BufferGeometry[], cup: BufferGeometry[],
 *   calyx: BufferGeometry[], pairCalyx: BufferGeometry[], flower: BufferGeometry[],
 *   lamp: BufferGeometry[], lampTops: Array<{x:number,z:number,y:number}>,
 *   seatHeightM: number, heightM: number, reachX: number, reachZ: number }}
 *   geometries in local metres (base on y = 0, centred on x = z = 0);
 *   lampTops = the seven lamp-seat positions (local x/z + rim y) for the
 *   flames; seatHeightM = the lamps' seat height (topY + 3 cup units);
 *   heightM/reachX/reachZ = MEASURED top + max |x|/|z| extents (facts for
 *   the builder's diagnostics; float32-stored geometry).
 */
export function buildLampstandGeometries(Ls) {
  const H = Ls.hbM; // metres per handbreadth
  const hb = (v) => v * H; // handbreadths -> metres

  // LatheGeometry from [r, y] pairs in handbreadths, shifted up by y0 (hb).
  const lathe = (profile, y0 = 0, segments = 16) =>
    new THREE.LatheGeometry(
      profile.map(([r, y]) => new THREE.Vector2(hb(r), hb(y + y0))),
      segments,
    );

  // Displace a lathe's vertices by f(r, y, theta) -> [rScale, dy] (y in hb,
  // relative to y0). Recomputes normals.
  const sculpt = (g, y0, f) => {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = p.getY(i) / H - y0;
      const [s, dy] = f(Math.hypot(x, z) / H, y, Math.atan2(z, x));
      p.setXYZ(i, x * s, p.getY(i) + hb(dy), z * s);
    }
    g.computeVertexNormals();
    return g;
  };

  // A leaf or petal (hb units): a closed lens-shaped shell rooted at the origin
  // growing along +x, bending in the x-y plane from angle a0 by `curl`
  // (radians; negative curls down). Width runs along z. `fold` drops the edges
  // below a raised midrib; `cup` lifts them (petals).
  const leafGeo = ({ len, wid, thick = 0.03, a0 = 0, curl = 0, fold = 0.2, cup = 0, petal = false, nu = 8, nv = 4 }) => {
    const rows = [];
    let x = 0, y = 0;
    for (let i = 0; i <= nu; i++) {
      const u = i / nu, a = a0 + curl * u;
      if (i > 0) { const am = a0 + curl * (u - 0.5 / nu); x += Math.cos(am) * len / nu; y += Math.sin(am) * len / nu; }
      const w = petal
        ? wid * Math.pow(Math.sin(Math.PI * Math.pow(u, 1.4)), 0.55) // broad, rounded tip
        : wid * Math.sin(Math.PI * Math.pow(u, 0.75)); // almond: widest at 40%, pointed tip
      rows.push({ x, y, nx: -Math.sin(a), ny: Math.cos(a), w, t: thick * Math.sqrt(Math.sin(Math.PI * Math.min(u, 0.97))) + 0.004 });
    }
    const pos = [], idx = [];
    const cols = 2 * nv;
    for (const side of [1, -1]) {
      const o = pos.length / 3;
      for (const r of rows) {
        for (let j = 0; j <= cols; j++) {
          const v = j / nv - 1, av = Math.abs(v);
          const rib = 0.6 * r.t * Math.max(0, 1 - av * 4); // raised midrib
          const lift = -fold * r.w * av + cup * r.w * v * v + side * (r.t * (1 - v * v) * 0.5 + rib * (side > 0 ? 1 : 0.3));
          pos.push(r.x + r.nx * lift, r.y + r.ny * lift, r.w * v);
        }
      }
      for (let i = 0; i < nu; i++) {
        for (let j = 0; j < cols; j++) {
          const a = o + i * (cols + 1) + j, b = a + cols + 1, c = a + 1, d = b + 1;
          if (side > 0) idx.push(a, c, b, c, d, b);
          else idx.push(a, b, c, c, b, d);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };

  // n copies of a leaf template (hb) set radially at radius r, height y (hb).
  const whorl = (tpl, n, r, y, phase = 0, out = []) => {
    for (let k = 0; k < n; k++) {
      const a = phase + (k / n) * Math.PI * 2;
      out.push(tpl.clone().rotateY(-a).translate(r * Math.cos(a), y, r * Math.sin(a)).scale(H, H, H));
    }
    return out;
  };

  // A ring of n beads of radius br at radius r, height y (hb).
  const beads = (n, r, y, br, phase = 0, out = []) => {
    for (let k = 0; k < n; k++) {
      const a = phase + (k / n) * Math.PI * 2;
      out.push(BEAD.clone().scale(br, br, br).translate(r * Math.cos(a), y, r * Math.sin(a)).scale(H, H, H));
    }
    return out;
  };

  // Horizontal round fillet (torus) of radius r, tube t at height y (hb).
  const fillet = (r, t, y) =>
    new THREE.TorusGeometry(hb(r), hb(t), 6, 28).rotateX(Math.PI / 2).translate(0, hb(y), 0);

  // Leaf templates (hb). Cup leaves hang from the calyx and curl down over the
  // cup body; petals rise and open outward, cupped; hub/foot leaves dress the
  // base; knob leaves hang from a boss's lower shoulder.
  const CUP_LEAF = leafGeo({ len: 0.34, wid: 0.11, thick: 0.025, a0: -0.2, curl: -1.3, fold: 0.25 });
  const PETAL = leafGeo({ len: 0.42, wid: 0.2, thick: 0.025, a0: 0.75, curl: -0.6, fold: 0, cup: 0.45, petal: true, nu: 8, nv: 4 });
  const KNOB_LEAF = leafGeo({ len: 0.42, wid: 0.12, a0: -0.15, curl: -1.5, fold: 0.25 });
  const HUB_LEAF = leafGeo({ len: 0.6, wid: 0.17, thick: 0.04, a0: -0.3, curl: -1.1, fold: 0.25 });
  const FOOT_LEAF = leafGeo({ len: 1.0, wid: 0.42, thick: 0.12, a0: 0.05, curl: 1.0, fold: 0.15, nu: 12 });

  // ---- Almond-blossom cup (gavia), SPLIT into body + calyx for the ESV
  // counts (25:33–34: each cup "with calyx and flower"). The body is a narrow
  // foot swelling into a fluted almond form; the calyx is the flared rim drawn
  // up into five pointed lobes, with five small leaves hanging under it.
  const CUP_BODY = [[0.07, 0], [0.13, 0.04], [0.23, 0.13], [0.3, 0.25], [0.3, 0.36], [0.26, 0.44], [0.24, 0.5]];
  const CALYX = [[0.24, 0.5], [0.32, 0.58], [0.43, 0.66], [0.39, 0.67], [0.24, 0.58], [0.16, 0.5]];
  const CUP_H = 0.66; // a cup + calyx stack height (hb)
  // A blossom is seated IN its calyx (receptacle base this far above the cup
  // base, hb) rather than stacked clear above it, so three cup+blossom units
  // fit the ~3 hb between the shaft top and the lamps' seats (Menachot 28b).
  const FLOWER_NEST = 0.45;

  // One cup position at height y0 (hb): pushes the body into `cup`, the calyx
  // (+ its five leaves) into `calyx`. Returns the calyx rim top (hb).
  const cupUnit = (y0, cup, calyx) => {
    // Fluted almond body: vertical flutes below the waist, smooth calyx flare.
    cup.push(sculpt(lathe(CUP_BODY, y0, 32), y0, (r, y, th) => {
      const flute = sstep(y, 0.02, 0.1) * (1 - sstep(y, 0.4, 0.5));
      return [1 + 0.16 * flute * (0.5 - Math.abs(Math.sin(4 * th))), 0];
    }));
    // Calyx rim with five pointed lobes drawn up.
    calyx.push(sculpt(lathe(CALYX, y0, 40), y0, (r, y, th) => {
      const rim = sstep(y, 0.5, 0.66);
      const lobe = Math.pow(0.5 + 0.5 * Math.cos(5 * th), 3);
      return [1 + 0.1 * rim * (lobe - 0.35), 0.1 * rim * lobe];
    }));
    // Five small leaves hang from under the calyx and curl down over the body.
    whorl(CUP_LEAF, 5, 0.23, y0 + 0.5, Math.PI / 5, calyx);
    return y0 + CUP_H;
  };

  // ---- Flower (perach): an open almond blossom, five cupped petals round a
  // receptacle with a ring of stamens. 0.44 hb tall.
  const FLOWER_H = 0.44;
  const RECEPT = [[0.2, 0], [0.24, 0.08], [0.3, 0.2], [0.34, 0.32], [0.33, 0.4], [0.28, 0.44], [0.01, 0.44]];
  const flower = (y0, out) => {
    out.push(lathe(RECEPT, y0, 20));
    whorl(PETAL, 5, 0.22, y0 + 0.12, 0, out);
    beads(10, 0.3, y0 + 0.41, 0.04, 0, out);
  };

  // ---- Knob (kaftor): a lobed, apple-like boss with fillets at both necks, a
  // bead ring, and almond leaves hanging from its lower shoulder. Used here for
  // the THREE 25:35 pair-calyxes at the branches' spring points. Radius R,
  // half height R * KNOB_SQUASH (hb).
  const KNOB_R = 0.42, KNOB_SQUASH = 0.75;
  const KNOB = [[0.45, -1], [0.6, -0.93], [0.85, -0.72], [1, -0.3], [1, 0.1], [0.88, 0.55], [0.66, 0.85], [0.45, 1]];
  const knob = (yc, out, R = KNOB_R, leafPhase = 0) => {
    const h = R * KNOB_SQUASH;
    out.push(sculpt(lathe(KNOB.map(([r, y]) => [r * R, y * h]), yc, 30), yc, (r, y, th) => [1 + 0.06 * Math.cos(10 * th) * (1 - Math.min(1, (y / h) ** 2)), 0]));
    out.push(fillet(0.47 * R, 0.05, yc - h), fillet(0.47 * R, 0.05, yc + h));
    beads(16, R * 1.02, yc - 0.1 * h, 0.045, 0, out);
    whorl(KNOB_LEAF, 6, 0.85 * R, yc - 0.45 * h, leafPhase, out);
  };

  // ---- Oil lamp: a small closed bowl with a filling hole, pinched into a
  // spout along +x. 0.42 hb tall. (The seven lamps, 25:37.)
  const LAMP = [[0.01, 0], [0.28, 0], [0.44, 0.08], [0.5, 0.2], [0.46, 0.32], [0.3, 0.4], [0.17, 0.38], [0.12, 0.3]];
  const SPOUT = 0.75; // spout reach as a fraction of the bowl radius
  const lamp = () => {
    const g = lathe(LAMP, 0, 24);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const c = Math.cos(Math.atan2(z, x));
      const k = Math.pow(Math.max(c, 0), 8);
      p.setX(i, x * (1 + SPOUT * k));
      p.setZ(i, z * (1 - 0.35 * k));
      p.setY(i, p.getY(i) * (1 + 0.15 * k));
    }
    g.computeVertexNormals();
    return g;
  };

  // ---- Arm: quarter circle from the shaft (bottom of the arc) out to
  // x = side*r, then straight up. (The six branches, 25:32.)
  class ArmCurve extends THREE.Curve {
    constructor(r, side, yc, yTop) {
      super();
      this.r = r; this.side = side; this.yc = yc; this.yTop = yTop;
      this.arc = (Math.PI / 2) * r;
      this.len = this.arc + (yTop - yc);
    }
    getPoint(t, out = new THREE.Vector3()) {
      const s = t * this.len;
      if (s <= this.arc) {
        const a = s / this.r;
        return out.set(hb(this.side * this.r * Math.sin(a)), hb(this.yc - this.r * Math.cos(a)), 0);
      }
      return out.set(hb(this.side * this.r), hb(this.yc + (s - this.arc)), 0);
    }
  }

  const Y_AXIS = new THREE.Vector3(0, 1, 0);
  // Beaded collar (bead ring between two fillets) round a tube of radius r,
  // axis `dir`, at p (metres).
  const collar = (r, p, dir, out) => {
    const parts = [fillet(r / H + 0.01, 0.045, -0.08), fillet(r / H + 0.01, 0.045, 0.08)];
    beads(12, r / H + 0.02, 0, 0.045, 0, parts);
    const q = new THREE.Quaternion().setFromUnitVectors(Y_AXIS, dir);
    for (const g of parts) out.push(g.applyQuaternion(q).translate(p.x, p.y, p.z));
  };

  // TubeGeometry along `curve` whose radius runs from r0 to r1 (metres).
  const taperTube = (curve, segs, radial, r0, r1) => {
    const g = new THREE.TubeGeometry(curve, segs, 1, radial, false);
    const p = g.attributes.position, c = new THREE.Vector3();
    for (let i = 0; i <= segs; i++) {
      curve.getPointAt(i / segs, c);
      const r = r0 + (r1 - r0) * (i / segs);
      for (let j = 0; j <= radial; j++) {
        const k = i * (radial + 1) + j;
        p.setXYZ(k, c.x + (p.getX(k) - c.x) * r, c.y + (p.getY(k) - c.y) * r, c.z + (p.getZ(k) - c.z) * r);
      }
    }
    g.computeVertexNormals();
    return g;
  };

  // ---- Tripod base (Rashi on 25:31): a moulded, gadrooned dome with a beaded
  // collar and a ring of leaves, on three tapering legs ending in paws set on
  // scrolled leaf feet. (The reference's base flower is NOT built — the ESV
  // flower count must not be inflated by ornament.)
  const HUB = [[0.01, 0.5], [0.8, 0.52], [0.95, 0.6], [0.97, 0.7], [0.88, 0.78], [0.84, 0.84], [0.86, 0.9], [0.78, 0.98], [0.66, 1.12], [0.5, 1.35], [0.38, 1.6], [0.32, 1.78], [0.4, 1.84], [0.43, 1.92], [0.36, 1.99], [0.3, 2.05], [0.34, 2.12], [0.27, 2.2], [0.24, 2.4]];
  const LEGS = [-90, 30, 150].map((d) => THREE.MathUtils.degToRad(d));
  const base = (out) => {
    out.push(sculpt(lathe(HUB, 0, 48), 0, (r, y, th) => [1 + 0.07 * Math.cos(12 * th) * sstep(y, 0.95, 1.1) * (1 - sstep(y, 1.4, 1.6)), 0]));
    beads(24, 0.87, 0.84, 0.05, 0, out);
    beads(18, 0.44, 1.92, 0.045, 0, out);
    whorl(HUB_LEAF, 6, 0.34, 1.82, LEGS[0] + Math.PI / 6, out);
    for (const a of LEGS) {
      const at = (r, y) => new THREE.Vector3(Math.cos(a) * hb(r), hb(y), Math.sin(a) * hb(r));
      const curve = new THREE.CubicBezierCurve3(at(0.55, 1.15), at(1.3, 1.35), at(1.95, 0.95), at(2.1, 0.32));
      out.push(taperTube(curve, 20, 10, hb(0.2), hb(0.12)));
      // Paw resting on the ground (its flattened bottom touches y = 0).
      const paw = new THREE.SphereGeometry(hb(0.2), 12, 8);
      paw.scale(1.15, 0.7, 1.15).translate(Math.cos(a) * hb(2.12), hb(0.14), Math.sin(a) * hb(2.12));
      out.push(paw);
    }
    whorl(FOOT_LEAF, 3, 1.72, 0.06, LEGS[0], out);
  };

  // ==================================================================
  // ASSEMBLY (ESV counts — one geometry per counted part)
  // ==================================================================
  const bodyParts = []; // lampstandBody: base + shaft + collars (merged; no count)
  const branch = []; // lampBranch: 6 arm tubes (one geometry each)
  const cup = []; // lampCup: 22 (one merged geometry per cup)
  const calyx = []; // lampCalyx: 22 (rim + its five leaves, merged per cup)
  const pairCalyx = []; // lampCalyx: 3 (25:35, under each pair — knob bosses)
  const flowerG = []; // lampFlower: 22 (receptacle + petals + stamens, merged)
  const lampGeos = []; // the seven lamps (25:37) — one bowl geometry each
  const lampTops = []; // seven lamp-seat positions for the flames

  // Tripod base.
  base(bodyParts);

  // Shaft from inside the base neck up to the top height, with a moulded
  // fillet where it meets the base.
  const shaftY0 = 2.0; // hb: shaft root (sunk into the base neck)
  const topY = Ls.topHb; // hb: top of the shaft + every branch
  bodyParts.push(
    new THREE.CylinderGeometry(Ls.shaftRadiusM, Ls.shaftRadiusM, hb(topY - shaftY0), 16, 1, true)
      .translate(0, hb((topY + shaftY0) / 2), 0),
    fillet(Ls.shaftRadiusM / H + 0.06, 0.07, 2.38), // base-junction moulding
  );

  // The shaft's lowest cup (one of the four stem cups, 25:34) with calyx + flower.
  const lowerY = Ls.lowerCupHb - 0.4;
  {
    const cupParts = [], calyxParts = [], flowerParts = [];
    cupUnit(lowerY, cupParts, calyxParts);
    flower(lowerY + FLOWER_NEST, flowerParts); // blossom seated in the calyx
    cup.push(mergeParts(cupParts));
    calyx.push(mergeParts(calyxParts));
    flowerG.push(mergeParts(flowerParts));
  }

  // A calyx (lobed boss) under each PAIR of the six branches (25:35 — explicit;
  // the count of pairs, 3, is derived). These sit at the arms' spring points.
  for (const y of Ls.pairCalyxHb) {
    const knobParts = [];
    knob(y, knobParts, 0.5, Math.PI / 6);
    pairCalyx.push(mergeParts(knobParts));
  }

  // The six branches (25:32): three radii, both sides, as semicircular arms.
  const columns = [0]; // local x of each lamp column (hb); 0 = the shaft
  const p = new THREE.Vector3(), d = new THREE.Vector3();
  for (const r of Ls.armRadiiHb) {
    for (const side of [-1, 1]) {
      const curve = new ArmCurve(r, side, Ls.armCenterHb, topY + 0.05);
      branch.push(new THREE.TubeGeometry(curve, 24 + Math.round(12 * r), Ls.armRadiusM, 12, false));
      // A beaded collar where the arm leaves the shaft.
      const t = 0.68 / curve.len;
      collar(Ls.armRadiusM, curve.getPoint(t, p), curve.getTangent(t, d), bodyParts);
      columns.push(side * r);
    }
  }
  // Collars below the top cups on every column.
  for (const x of columns) {
    collar(x === 0 ? Ls.shaftRadiusM : Ls.armRadiusM, p.set(hb(x), hb(topY - 0.3), 0), Y_AXIS, bodyParts);
  }

  // Three cups (each with its own calyx + flower) at the top of the shaft and
  // of every branch (25:33–34), then the oil lamp (25:37). The shaft's three
  // top cups + its lower cup = the four stem cups (25:34); each arm's three =
  // its branch cups (25:33). 22 cups total. The cup spacing is set so the
  // three units stack from topHb (15 hb) to the lamps' seats at heightM
  // (18 hb — Menachot 28b): 15 + 3 × 1.0 = 18.
  const lampGeo = lamp();
  const cupSpacing = 1.0; // hb between stacked cup bases (blossoms nestle between)
  for (const x of columns) {
    // Build this column's ornament at the origin, then shift it to its x.
    const tx = hb(x);
    let y = topY;
    for (let i = 0; i < 3; i++) {
      const cupParts = [], calyxParts = [], flowerParts = [];
      cupUnit(y, cupParts, calyxParts);
      flower(y + FLOWER_NEST, flowerParts); // blossom seated in the calyx
      for (const arr of [cupParts, calyxParts, flowerParts]) {
        for (const g of arr) g.translate(tx, 0, 0);
      }
      cup.push(mergeParts(cupParts));
      calyx.push(mergeParts(calyxParts));
      flowerG.push(mergeParts(flowerParts));
      y += cupSpacing;
    }
    // The lamp sits atop the topmost cup — its seat at y = topY + 3 units
    // (= heightM, 18 hb). Spouts: the six outer lamps turn toward the centre
    // (Ex 25:37, Rashi); the middle lamp faces west (toward the veil;
    // Menachot 98b, the "western lamp"). -x is west in this scene.
    const spoutDir = x === 0 ? -1 : x > 0 ? -1 : 1;
    lampGeos.push(
      lampGeo.clone().rotateY(spoutDir > 0 ? 0 : Math.PI).translate(tx, hb(y), 0),
    );
    const reach = 0.5 * (1 + SPOUT) - 0.12;
    lampTops.push({ x: hb(x + spoutDir * reach), y: hb(y + 0.38), z: 0 });
  }
  lampGeo.dispose();

  const body = mergeParts(bodyParts);
  const seatHeightM = hb(topY + 3 * cupSpacing); // the lamps' seat height (exact)

  // MEASURED extents (facts for the builder's diagnostics — the geometry is
  // float32-stored, so the builder compares these with nearBuilt tolerance).
  let heightM = 0, reachX = 0, reachZ = 0;
  const measure = (g) => {
    g.computeBoundingBox();
    const bb = g.boundingBox;
    heightM = Math.max(heightM, bb.max.y);
    reachX = Math.max(reachX, Math.abs(bb.min.x), Math.abs(bb.max.x));
    reachZ = Math.max(reachZ, Math.abs(bb.min.z), Math.abs(bb.max.z));
  };
  for (const g of [body, ...branch, ...cup, ...calyx, ...pairCalyx, ...flowerG, ...lampGeos]) {
    measure(g);
  }

  return {
    body,
    branch,
    cup,
    calyx,
    pairCalyx,
    flower: flowerG,
    lamp: lampGeos,
    lampTops,
    seatHeightM,
    heightM,
    reachX,
    reachZ,
  };
}

/**
 * Merge an array of local geometries into one (disposes the inputs). Each
 * input is normalised to position/normal/uv (a flat UV is supplied where a
 * geometry — e.g. the leaf shells — has none) so the attribute sets match;
 * the gold materials are untextured, so a constant UV is harmless.
 */
export function mergeParts(geos) {
  const norm = geos.map((g) => {
    let x = g.index ? g.toNonIndexed() : g;
    if (!x.attributes.normal) x.computeVertexNormals();
    if (!x.attributes.uv) {
      const uv = new Float32Array(x.attributes.position.count * 2).fill(0.5);
      x.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    }
    for (const k of Object.keys(x.attributes)) {
      if (!['position', 'normal', 'uv'].includes(k)) x.deleteAttribute(k);
    }
    return x;
  });
  const merged = mergeGeometries(norm);
  geos.forEach((g) => g.dispose());
  return merged;
}