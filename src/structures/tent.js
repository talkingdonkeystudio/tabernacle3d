// ============================================================================
// Tent frame (T04) — Exodus 26:15–30; 36:20–34; 38:27
// ----------------------------------------------------------------------------
// Builds the tabernacle shell structure:
//   * 48 upright boards of shittim (acacia) wood overlaid with gold —
//     20 south, 20 north, 6 west (rear), 2 corner (26:15–24; 36:20–30).
//   * 96 silver sockets for the wall frames — two per board, EXPLICIT for
//     every frame (26:19; 26:21; 26:25; 36:24; 36:26; 36:30). The 4 veil-
//     pillar sockets (26:32) that bring the total to 100 (38:27) are built
//     with the veil in T09.
//   * 16 gold-overlaid acacia bars — 5 south + 5 north + 5 west
//     (26:26–27; 36:31–32) plus one middle bar "from end to end halfway
//     up the frames" (26:28; 36:33) at 2.286 m.
//   * Gold rings for holders of the bars (26:29; 36:34), plus the corner
//     joining ring "at the top, at the first ring" (26:24; 36:29 — D-3).
//
// Honesty rules applied here (docs/uncertainties-and-inferences.md):
//   * Board COUNTS per side are explicit (26:15–24; 36:20–30). The 48
//     total is derived arithmetic — no total is stated in the text.
//   * Board dimensions: 10 cubits high × 1.5 cubits wide — EXPLICIT
//     (26:16; 36:21). Board THICKNESS is not stated: 1 cubit is inferred
//     (U-13 / D-6); the Pulpit Commentary's ½-cubit reading is recorded
//     there as an alternative, NOT adopted.
//   * Sockets: SILVER and 2-per-board are EXPLICIT for all wall frames
//     (26:19/21/25; 36:24/26/30). Socket DIMENSIONS and the tenon
//     positions are NOT stated — inferred (U-8). The tenons themselves
//     are explicit: "each frame had two tenons for fitting together"
//     (36:22). The 100-socket total (38:27) reconciles as 96 wall + 4
//     veil pillars (26:32); that reconciliation is inferred (D-2/U-8).
//   * Corner frames: 2 corner boards are EXPLICIT (26:23; 36:28), each
//     with 2 sockets (26:25; 36:30). "Separate beneath, but joined at
//     the top, at the first ring" (26:24; 36:29) is modeled per D-3 as
//     ONE angled board per corner bridging west wall to side wall, with
//     a joining ring at the topmost bar level; the angle and exact
//     placement are a labeled scene choice (D-3 / U-13).
//   * Bars: counts (5+5+5) and the middle bar's end-to-end run at
//     HALF HEIGHT are explicit (26:26–28; 36:31–33). The height
//     distribution of the 15 side bars and ALL bar/ring routing are NOT
//     stated — inferred/disputed scene choices (U-9 / D-4): bars run
//     OUTSIDE the boards at odd-twelfth heights {1,3,5,7,9}/12 × wall
//     height, and the middle bar runs the full 30-cubit length just
//     outside the SOUTH boards. How bars pass the corners is disputed
//     (U-9) — not resolved here.
//   * Gold overlay of frames, rings, AND bars is EXPLICIT (26:29; 36:34).
//     Ring COUNTS and positions are inferred.
//   * Wall runs: side walls span the full 30 cubits; the 6 straight west
//     boards (9 cubits) are centered in the 10-cubit rear span, leaving
//     ½ cubit at each end for the corner boards; minor intersections at
//     the corners are accepted (COLLIDERS in layout.js already models
//     corner overlap) — scene choice, labeled (D-3).
//   * Position within the court (5-cubit west margin) comes from
//     layout.js TENT_ANCHORS — inferred placement (U-4 / D-1).
// ============================================================================

import * as THREE from 'three';
import {
  cubits,
  centeredPositions,
  TENT,
  BOARD_COUNTS,
  SOCKETS,
  BARS,
  TENT_ANCHORS,
} from '../config/layout.js';

/**
 * Build the tent frame group.
 * @param {Object<string, THREE.Material>} materials — from createMaterials()
 * @returns {{ group: THREE.Group, diagnostics: Object }}
 */
export function buildTent(materials) {
  const group = new THREE.Group();
  group.name = 'tent';

  const diagnostics = {
    boardsBuilt: { south: 0, north: 0, west: 0, corner: 0, total: 0 },
    socketsBuilt: 0, // wall frames only; 4 veil sockets arrive in T09 (26:32)
    barsBuilt: { south: 0, north: 0, west: 0, middle: 0, total: 0 },
    ringsBuilt: { side: 0, middle: 0, cornerJoin: 0, total: 0 },
    middleBarHeightM: null, // must equal BARS.middleHeightM (2.286)
    matchesLayout: false, // built counts vs layout constants
  };

  // ------------------------------------------------------------------
  // Per-part biblical metadata (attached to every mesh for the T11 panels)
  // ------------------------------------------------------------------
  const META = {
    board: {
      label: 'Wall board',
      id: 'tentBoard',
      refs: [
        'Ex 26:15–16', 'Ex 26:29', 'Ex 36:20–21', 'Ex 36:34',
      ],
      certainty: 'explicit',
      note: 'Shittim (acacia) boards overlaid with gold, explicit (26:15–16; 26:29; 36:20–21, 34). Height 10 cubits and width 1.5 cubits explicit (26:16; 36:21). Thickness NOT stated: 1 cubit inferred.',
    },
    boardCorner: {
      label: 'Corner frame',
      id: 'tentBoardCorner',
      refs: [
        'Ex 26:22–24', 'Ex 36:28–29', 'Ex 26:25', 'Ex 36:30',
      ],
      certainty: 'explicit',
      note: 'Two corner frames at the rear westward, "separate beneath, but joined at the top, at the first ring" (26:24; 36:29), each with two sockets (26:25; 36:30). Modeled as one angled board per corner; the angle/placement and the joining-ring interpretation are a labeled scene choice (inferred).',
    },
    socket: {
      label: 'Silver socket',
      id: 'tentSocket',
      refs: [
        'Ex 26:19', 'Ex 26:21', 'Ex 26:25',
        'Ex 36:24', 'Ex 36:26', 'Ex 36:30', 'Ex 38:27',
      ],
      certainty: 'explicit',
      note: 'Silver sockets, two per board: EXPLICIT for south (26:19; 36:24), north (26:21; 36:26) and the west/corner frames (26:25; 36:30); tenons explicit (36:22). Dimensions and tenon positions NOT stated, inferred. 100-socket total (38:27) = 96 wall + 4 veil pillars (26:32); reconciliation inferred.',
    },
    bar: {
      label: 'Bar',
      id: 'tentBar',
      refs: [
        'Ex 26:26–27', 'Ex 26:29', 'Ex 36:31–32', 'Ex 36:34',
      ],
      certainty: 'explicit',
      note: 'Acacia-wood bars overlaid with gold, explicit (26:26–27, 29; 36:31–32, 34); 5 per side explicit. Heights and routing NOT stated: outside-the-boards routing at odd-twelfth heights is an inferred/disputed scene choice.',
    },
    middleBar: {
      label: 'Middle bar',
      id: 'tentMiddleBar',
      refs: ['Ex 26:28', 'Ex 36:33', 'Ex 26:29', 'Ex 36:34'],
      certainty: 'explicit',
      note: 'The middle bar runs "from end to end halfway up the frames" (26:28; 36:33): half of 10 cubits = 2.286 m, explicit. Gold overlay explicit (26:29; 36:34). Routing just outside the south boards is a disputed reconstruction: the text does not say how it passes the corners.',
    },
    ring: {
      label: 'Bar ring',
      id: 'tentRing',
      refs: ['Ex 26:29', 'Ex 36:34', 'Ex 26:24', 'Ex 36:29'],
      certainty: 'explicit',
      note: 'Rings of gold "for holders for the bars", explicit (26:29; 36:34). Counts and positions NOT stated, inferred. Corner joining ring at the topmost bar level interprets "joined at the top, at the first ring" (26:24; 36:29).',
    },
  };

  // ------------------------------------------------------------------
  // Derived constants (all labeled in the header block above)
  // ------------------------------------------------------------------
  const A = TENT_ANCHORS;
  const W = TENT;

  // Socket block (dimensions INFERRED — U-8): a silver collar around the
  // board foot. Deeper across the wall than the board is thick, so it
  // stays visible on both faces; length along the wall keeps the two
  // sockets of one board clear of each other at the ¼/¾ tenon points.
  const SOCKET = Object.freeze({
    alongM: cubits(0.6), // along the wall (board width direction)
    deepM: cubits(1.4), // across the wall (board thickness direction)
    heightM: cubits(0.4),
  });

  // Bar scheme (routing INFERRED/DISPUTED — U-9 / D-4): bars run outside
  // the boards at odd-twelfth heights, never at half height (so no side
  // bar collides with the explicit middle bar).
  const BAR_RADIUS_M = cubits(0.25); // inferred
  const BAR_OFFSET_M = cubits(0.35); // face plane → bar centerline; inferred
  const BAR_HEIGHTS = [1, 3, 5, 7, 9].map(
    (k) => (W.wallHeightM * k) / 12
  ); // [0.381, 1.143, 1.905, 2.667, 3.429] m

  // Ring (dimensions inferred; gold explicit — 26:29; 36:34). Outer radius
  // slightly exceeds BAR_OFFSET_M so each ring reads as mounted on the
  // board face; hole radius exceeds the bar radius so the bar passes
  // through it.
  const RING = Object.freeze({
    radiusM: cubits(0.3),
    tubeM: cubits(0.09),
  });

  // ------------------------------------------------------------------
  // Shared geometries (built once; reused by every instance)
  // ------------------------------------------------------------------
  const g = {
    board: new THREE.BoxGeometry(
      W.boardWidthM, W.wallHeightM, W.boardThicknessM
    ),
    socket: new THREE.BoxGeometry(
      SOCKET.alongM, SOCKET.heightM, SOCKET.deepM
    ),
    // Cylinder axis is +Y by default; rotated per bar run below.
    barLong: new THREE.CylinderGeometry(
      BAR_RADIUS_M, BAR_RADIUS_M, W.lengthM, 10
    ), // east–west runs (south/north/middle)
    barWest: new THREE.CylinderGeometry(
      BAR_RADIUS_M, BAR_RADIUS_M, W.widthM, 10
    ), // north–south run (west side)
    ring: new THREE.TorusGeometry(RING.radiusM, RING.tubeM, 8, 20),
  };

  // ------------------------------------------------------------------
  // Boards. Each board is a Group whose local +Z is the OUTWARD normal of
  // its outer face (the face sits on the anchor plane; the 1-cubit
  // thickness extends INWARD — convention confirmed against COLLIDERS):
  //   south rotY = 0 (+Z out) · north rotY = π (−Z out)
  //   west rotY = −π/2 (−X out) · NW corner −3π/4 · SW corner −π/4
  // Local +X runs along the board width; the two sockets sit at the
  // ¼/¾ tenon points (positions inferred — U-8; tenons explicit — 36:22).
  // ------------------------------------------------------------------
  function makeBoard(px, pz, rotY, boardMeta) {
    const board = new THREE.Group();
    board.position.set(px, 0, pz);
    board.rotation.y = rotY;

    const slab = new THREE.Mesh(g.board, materials.goldOverlay);
    slab.position.set(0, W.wallHeightM / 2, -W.boardThicknessM / 2);
    slab.castShadow = true;
    slab.receiveShadow = true;
    slab.userData.biblical = boardMeta;
    board.add(slab);

    for (const sx of [-W.boardWidthM / 4, W.boardWidthM / 4]) {
      const sock = new THREE.Mesh(g.socket, materials.silver);
      sock.position.set(sx, SOCKET.heightM / 2, -W.boardThicknessM / 2);
      sock.castShadow = true;
      sock.receiveShadow = true;
      sock.userData.biblical = META.socket;
      board.add(sock);
      diagnostics.socketsBuilt++;
    }

    group.add(board);
    return board;
  }

  // South side: 20 boards spanning westFaceX → eastFaceX exactly
  // (20 × 0.6858 m = 13.716 m = 30 cubits). Outer face on southFaceZ.
  const sideX = centeredPositions(A.westFaceX, A.eastFaceX, BOARD_COUNTS.south);
  for (const x of sideX) {
    makeBoard(x, A.southFaceZ, 0, META.board);
    diagnostics.boardsBuilt.south++;
  }
  // North side: 20 boards, same span; outer face on northFaceZ.
  for (const x of sideX) {
    makeBoard(x, A.northFaceZ, Math.PI, META.board);
    diagnostics.boardsBuilt.north++;
  }
  // West (rear) side: 6 straight boards, 9 cubits total, centered in the
  // 10-cubit span — ½ cubit left at each end for the corner boards
  // (scene choice — D-3). Outer face on westFaceX; width runs along Z.
  const westZ = centeredPositions(
    A.northFaceZ + cubits(0.5), A.southFaceZ - cubits(0.5), BOARD_COUNTS.west
  );
  for (const z of westZ) {
    makeBoard(A.westFaceX, z, -Math.PI / 2, META.board);
    diagnostics.boardsBuilt.west++;
  }
  // Corner boards (D-3): one angled board per rear corner. Its outer-face
  // center is pulled inward from the corner point by half a board width
  // along the corner diagonal, so the 45° face runs corner-to-corner with
  // its ends landing exactly on the two adjacent face planes; the small
  // overlap with the neighboring straight boards is accepted (scene
  // choice — D-3 / U-13; COLLIDERS already models corner overlap).
  const d = Math.SQRT1_2; // √2/2 — the 45° direction cosines
  const cornerPull = W.boardWidthM / 2;
  const corners = [
    {
      // NW rear corner: bridges west face ↔ north face. Outward = NW.
      cx: A.westFaceX, cz: A.northFaceZ,
      nx: -d, nz: -d, rotY: (-3 * Math.PI) / 4,
    },
    {
      // SW rear corner: bridges west face ↔ south face. Outward = SW.
      cx: A.westFaceX, cz: A.southFaceZ,
      nx: -d, nz: d, rotY: -Math.PI / 4,
    },
  ];
  const cornerBoards = [];
  for (const c of corners) {
    const fx = c.cx - cornerPull * c.nx; // face center, pulled inward
    const fz = c.cz - cornerPull * c.nz;
    cornerBoards.push({ makeBoard: makeBoard(fx, fz, c.rotY, META.boardCorner), fx, fz, nx: c.nx, nz: c.nz });
    diagnostics.boardsBuilt.corner++;
  }

  const b = diagnostics.boardsBuilt;
  b.total = b.south + b.north + b.west + b.corner;

  // ------------------------------------------------------------------
  // Bars and rings. Routing scheme (INFERRED/DISPUTED — U-9 / D-4): bars
  // run OUTSIDE the boards, offset from each face plane by BAR_OFFSET_M,
  // at the five odd-twelfth heights. Rings mount on the board faces where
  // bars pass ("rings of gold for holders for the bars", 26:29; 36:34),
  // with the bar running through each ring's hole. Ring COUNTS/positions
  // are not stated — one ring per board per bar level is a scene choice.
  // ------------------------------------------------------------------
  const wallMidX = (A.westFaceX + A.eastFaceX) / 2; // 30-cubit span center

  function addBar(px, py, pz, geom, rotZ, key, meta) {
    const bar = new THREE.Mesh(geom, materials.goldOverlay);
    bar.position.set(px, py, pz);
    bar.rotation.z = rotZ;
    bar.castShadow = true;
    // T13 (KI-13 resolution): the middle bar carries its OWN META entry
    // (tentMiddleBar — Ex 26:28; 36:33, explicit); every other bar keeps
    // META.bar (tentBar). Deliberate change, documented in known-issues.md.
    bar.userData.biblical = meta || META.bar;
    group.add(bar);
    diagnostics.barsBuilt[key]++;
  }

  function addRing(px, py, pz, rotX, rotY) {
    const ring = new THREE.Mesh(g.ring, materials.goldOverlay);
    ring.position.set(px, py, pz);
    ring.rotation.set(rotX, rotY, 0);
    ring.castShadow = true;
    ring.userData.biblical = META.ring;
    group.add(ring);
    return ring;
  }

  // South + north bars: east–west, full 30-cubit wall span (26:26–27;
  // 36:31–32 — five per side, explicit). Rings at every board position.
  for (const y of BAR_HEIGHTS) {
    // South wall — outside the south face (+Z outward).
    addBar(wallMidX, y, A.southFaceZ + BAR_OFFSET_M, g.barLong, Math.PI / 2, 'south');
    for (const x of sideX) {
      addRing(x, y, A.southFaceZ + BAR_OFFSET_M, 0, Math.PI / 2);
      diagnostics.ringsBuilt.side++;
    }
    // North wall — outside the north face (−Z outward).
    addBar(wallMidX, y, A.northFaceZ - BAR_OFFSET_M, g.barLong, Math.PI / 2, 'north');
    for (const x of sideX) {
      addRing(x, y, A.northFaceZ - BAR_OFFSET_M, 0, Math.PI / 2);
      diagnostics.ringsBuilt.side++;
    }
  }

  // West bars: north–south, full 10-cubit rear span centered in Z
  // (26:26; 36:31 — five, explicit; span choice labeled — D-3).
  for (const y of BAR_HEIGHTS) {
    addBar(A.westFaceX - BAR_OFFSET_M, y, 0, g.barWest, 0, 'west');
    for (const z of westZ) {
      addRing(A.westFaceX - BAR_OFFSET_M, y, z, 0, 0);
      diagnostics.ringsBuilt.side++;
    }
  }

  // Middle bar (EXPLICIT — 26:28; 36:33): "from end to end halfway up
  // the frames" → full 30-cubit run at half the wall height (2.286 m).
  // Routing just outside the SOUTH boards is a disputed reconstruction
  // (U-9): the text does not say how it passes the corners, so its ends
  // stop at the wall span.
  const midY = BARS.middleHeightM;
  diagnostics.middleBarHeightM = midY;
  addBar(wallMidX, midY, A.southFaceZ + BAR_OFFSET_M, g.barLong, Math.PI / 2, 'middle', META.middleBar);
  for (const x of sideX) {
    addRing(x, midY, A.southFaceZ + BAR_OFFSET_M, 0, Math.PI / 2);
    diagnostics.ringsBuilt.middle++;
  }

  // Corner joining rings (D-3): "joined at the top, at the first ring"
  // (26:24; 36:29). Interpreted as a horizontal tie ring at each rear
  // corner at the TOPMOST bar level; the interpretation is labeled (D-3).
  const topBarY = BAR_HEIGHTS[BAR_HEIGHTS.length - 1]; // 9/12 × wall height
  for (const cz of [A.northFaceZ, A.southFaceZ]) {
    addRing(A.westFaceX, topBarY, cz, Math.PI / 2, 0);
    diagnostics.ringsBuilt.cornerJoin++;
  }

  // Totals (derived arithmetic — no totals stated in the text).
  const bb = diagnostics.barsBuilt;
  bb.total = bb.south + bb.north + bb.west + bb.middle;
  const rg = diagnostics.ringsBuilt;
  rg.total = rg.side + rg.middle + rg.cornerJoin;

  // ------------------------------------------------------------------
  // Layout verification: built counts vs layout.js constants. Honest
  // check — every value here is compared against the central module.
  // ------------------------------------------------------------------
  diagnostics.matchesLayout =
    b.south === BOARD_COUNTS.south &&
    b.north === BOARD_COUNTS.north &&
    b.west === BOARD_COUNTS.west &&
    b.corner === BOARD_COUNTS.cornerFrames &&
    b.total ===
      BOARD_COUNTS.south +
      BOARD_COUNTS.north +
      BOARD_COUNTS.west +
      BOARD_COUNTS.cornerFrames &&
    diagnostics.socketsBuilt === SOCKETS.total - SOCKETS.veil && // 96 wall
    bb.south === BARS.perSide &&
    bb.north === BARS.perSide &&
    bb.west === BARS.perSide &&
    bb.middle === BARS.middle &&
    bb.total === BARS.perSide * 3 + BARS.middle &&
    diagnostics.middleBarHeightM === BARS.middleHeightM;

  return { group, diagnostics };
}
