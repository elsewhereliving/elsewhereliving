import * as T from "three";
import {
  beam,
  box,
  mesh,
  chair,
  finish,
  glass,
  pool,
  stone,
  paving,
  sphere,
  hedge,
  leaf,
  teak,
} from "./architecture";
import { walnut, table, parasol } from "./estates";
import { palms } from "./astra";

// Digitised from listing render 32. Coordinates refer to the 640 px plan.
// The western end is the cliff, the eastern loop connects to reception.
const scale = 0.61;
const px = (u: number) => (u - 320) * scale,
  pz = (v: number) => (v - 310) * scale;
const levels = (x: number) => Math.max(-10, x * 0.081);
const paths = [
  [
    [79, 106],
    [103, 123],
    [128, 163],
    [103, 193],
    [102, 216],
    [133, 291],
    [153, 339],
    [201, 394],
    [240, 449],
    [329, 469],
    [372, 452],
    [405, 428],
    [437, 381],
    [458, 391],
    [507, 475],
    [536, 485],
    [572, 471],
    [588, 520],
    [570, 545],
    [519, 569],
    [373, 528],
    [358, 500],
    [360, 466],
  ],
  [
    [75, 123],
    [73, 212],
    [82, 269],
    [106, 342],
    [152, 339],
  ],
  [
    [442, 385],
    [396, 392],
    [363, 415],
  ],
  [
    [377, 514],
    [423, 494],
    [484, 521],
    [535, 511],
    [575, 515],
  ],
  [
    [587, 516],
    [602, 468],
    [597, 436],
  ],
  [
    [106, 123],
    [147, 108],
    [183, 158],
    [172, 192],
    [134, 196],
  ],
];
const spine = paths.flatMap((line) =>
  line.slice(1).map(([u, v], i) => {
    const x = px(line[i][0]),
      z = pz(line[i][1]),
      dx = px(u) - x,
      dz = pz(v) - z;
    return { x, z, dx, dz, len: dx * dx + dz * dz };
  }),
);
function distance(x: number, z: number) {
  let d = Infinity;
  for (const s of spine) {
    const a = x - s.x,
      b = z - s.z,
      t = Math.min(1, Math.max(0, (a * s.dx + b * s.dz) / s.len));
    d = Math.min(d, (a - t * s.dx) ** 2 + (b - t * s.dz) ** 2);
  }
  return Math.sqrt(d);
}
// Grade only the ribbon of buildings, leaving the surrounding cliff intact.
export function resortHeight(x: number, z: number, base: number, terrain: number) {
  if (x < -212 || x > 224 || z < -206 || z > 200) return terrain;
  const edge = Math.min(distance(x, z) - 25, Math.hypot(x - px(99), z - pz(127)) - 42);
  return T.MathUtils.lerp(base + levels(x) - 0.45, terrain, T.MathUtils.smoothstep(edge, 0, 32));
}
const canvas = finish("#e3c29a"),
  shade = finish("#aa8464"),
  green = finish("#294d32"),
  olive = finish("#708444"),
  sandstone = finish("#aa9271");
const tents = [
  [55, 155],
  [55, 181],
  [54, 206],
  [56, 231],
  [62, 257],
  [68, 282],
  [76, 309],
  [82, 334],
  [89, 173],
  [88, 198],
  [95, 223],
  [106, 248],
  [107, 276],
  [114, 303],
  [120, 330],
  [155, 359],
  [169, 380],
  [183, 402],
  [197, 424],
  [210, 446],
  [224, 467],
  [179, 343],
  [195, 362],
  [212, 382],
  [230, 403],
  [249, 423],
  [273, 438],
  [301, 446],
  [330, 447],
  [356, 445],
  [383, 429],
  [406, 410],
  [266, 476],
  [291, 481],
  [316, 486],
  [342, 492],
  [385, 470],
  [409, 452],
  [428, 432],
  [443, 411],
  [475, 391],
  [487, 413],
  [500, 438],
  [517, 459],
  [547, 465],
  [573, 460],
  [474, 461],
  [466, 494],
  [487, 505],
  [511, 509],
  [536, 503],
  [556, 494],
  [454, 531],
  [480, 543],
  [507, 551],
  [540, 540],
  [565, 536],
  [609, 445],
  [611, 466],
  [611, 487],
  [610, 508],
];
function roof(g: T.Group, w: number, d: number, y: number, h: number) {
  const points: number[] = [];
  // Gently bellied canvas panels sweep up to the ridge.
  for (let i = 0; i <= 5; i++) {
    const f = i / 5,
      a = w * 0.5 * (1 - f) + w * 0.14 * f,
      b = d * 0.5 * (1 - f),
      v = y + h * (0.6 * f + 0.4 * f * f);
    points.push(-a, v, -b, a, v, -b, a, v, b, -a, v, b);
  }
  const indices: number[] = [];
  for (let j = 0; j < 5; j++)
    for (let k = 0; k < 4; k++) {
      const a = j * 4 + k,
        b = j * 4 + ((k + 1) % 4);
      indices.push(a, a + 4, b, b, a + 4, b + 4);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  mesh(g, geo, canvas, 0, 0, 0);
  for (const s of [-1, 1])
    for (const t of [-1, 1])
      beam(
        g,
        shade,
        new T.Vector3((s * w) / 2, y, (t * d) / 2),
        new T.Vector3(s * w * 0.14, y + h, 0),
        0.065,
      );
}
export function kelingking(g: T.Group) {
  function group(u: number, v: number, angle = 0) {
    const a = new T.Group();
    a.position.set(px(u), levels(px(u)), pz(v));
    a.rotation.y = angle;
    g.add(a);
    return a;
  }
  for (const line of paths) {
    const p = new T.CatmullRomCurve3(line.map(([u, v]) => new T.Vector3(px(u), 0, pz(v))));
    const samples = p.getSpacedPoints(Math.ceil(p.getLength() / 2));
    for (let i = 1; i < samples.length; i++) {
      const a = samples[i - 1],
        b = samples[i];
      box(
        g,
        sandstone,
        2.45,
        0.36,
        a.distanceTo(b) + 0.4,
        (a.x + b.x) / 2,
        levels((a.x + b.x) / 2) - 0.48,
        (a.z + b.z) / 2,
      ).rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
    }
  }
  for (const [i, [u, v]] of tents.entries()) {
    const yaw = i < 15 ? -1.43 : i < 32 ? -0.84 : i < 40 ? -0.22 : i < 52 ? 0.48 : 0.15;
    const a = group(u, v, yaw);
    a.name = "Suite " + (i + 1);
    box(a, stone, 7.8, 1.9, 6.7, 0, -1.55, -0.65);
    box(a, walnut, 9.5, 0.36, 10, 0, 0.3, 0.8);
    box(a, teak, 9.5, 0.08, 2.85, 0, 0.66, 4.35);
    box(a, glass, 8, 3.16, 6.4, 0, 0.66, 0);
    for (const s of [-1, 1]) {
      box(a, shade, 0.21, 3.15, 6.5, s * 4, 0.67, 0);
      for (const t of [-1, 1]) box(a, walnut, 0.2, 6, 0.2, s * 4.34, -2.15, t * 3.6);
      box(a, walnut, 0.17, 3.15, 0.24, s * 1.33, 0.66, 3.24);
      box(a, walnut, 0.09, 1, 2.5, s * 4.65, 0.72, 4.4);
      box(a, walnut, 0.18, 3, 0.18, s * 4.37, -2.3, 5.5);
    }
    for (let j = -4; j <= 4; j++) box(a, walnut, 0.065, 1, 0.075, j * 1.14, 0.7, 5.7);
    box(a, walnut, 9.5, 0.1, 0.12, 0, 1.67, 5.7);
    chair(a, -2, 4.4, 0.74);
    chair(a, -0.95, 4.4, 0.74);
    roof(a, 11.45, 9.9, 3.8, 2.62);
  }
  // Cliff terrace and infinity edge wrap around the headland.
  const deck = group(80, 110);
  const outline = new T.Shape();
  outline.moveTo(-25, 23);
  outline.lineTo(-22, -8);
  outline.quadraticCurveTo(-15, -31, 6, -23);
  outline.lineTo(36, 5);
  outline.lineTo(26, -15);
  outline.lineTo(7, -20);
  outline.closePath();
  mesh(
    deck,
    new T.ExtrudeGeometry(outline, { depth: 3, bevelEnabled: false }).rotateX(-Math.PI / 2),
    paving,
    0,
    -2.85,
    0,
  );
  const rim = new T.CatmullRomCurve3(
    [
      [-20, 21],
      [-18, 0],
      [-13, -14],
      [-2, -19],
      [10, -15],
      [29, -4],
    ].map(([x, z]) => new T.Vector3(x, 0, z)),
  );
  // Pool bar and timber canopy on the centre of the terrace.
  box(deck, walnut, 9, 1.05, 2, 3, 0.16, 3);
  box(deck, stone, 9.5, 0.14, 2.4, 3, 1.21, 3);
  for (const x of [-1, 7]) for (const z of [1, 6]) box(deck, walnut, 0.23, 3.4, 0.23, x, 0.16, z);
  for (let j = 0; j < 6; j++) box(deck, teak, 0.52, 0.78, 0.52, -0.6 + 1.42 * j, 0.16, 0.8);
  const shelter = new T.Group();
  shelter.position.z = 3.5;
  shelter.position.x = 3;
  deck.add(shelter);
  roof(shelter, 12, 8, 3.48, 2.2);
  const strip: number[] = [],
    indices: number[] = [];
  for (let i = 0; i <= 64; i++) {
    const a = rim.getPointAt(i / 64),
      t = rim.getTangentAt(i / 64);
    if (i > 0) {
      const prev = rim.getPointAt((i - 1) / 64);
      const normal = rim.getTangentAt((i - 1) / 64);
      for (const edge of [-3.8, 3.8]) {
        const start = new T.Vector3(prev.x - normal.z * edge, 0.23, prev.z + normal.x * edge);
        const end = new T.Vector3(a.x - t.z * edge, 0.23, a.z + t.x * edge);
        beam(deck, paving, start, end, 0.24);
      }
    }
    for (const width of [-3.8, 3.8]) strip.push(a.x - t.z * width, 0.29, a.z + t.x * width);
    const k = i * 2;
    if (i) indices.push(k - 2, k, k - 1, k - 1, k, k + 1);
    if (i % 4 === 0 && i > 0 && i < 64) {
      const x = a.x - t.z * 6.6,
        z = a.z + t.x * 6.6;
      const seat = new T.Group();
      seat.position.set(x, 0.18, z);
      seat.rotation.y = Math.atan2(t.z, -t.x);
      deck.add(seat);
      chair(seat, 0, 0, 0);
      if (i % 12 === 0) parasol(deck, x - t.z * 2, 0.17, z + t.x * 2);
    }
  }
  const water = new T.BufferGeometry();
  water.setAttribute("position", new T.Float32BufferAttribute(strip, 3));
  water.setIndex(indices);
  water.computeVertexNormals();
  water.setAttribute(
    "uv",
    new T.Float32BufferAttribute(
      strip.flatMap((n, i) => (i % 3 === 1 ? [] : [n / 17])),
      2,
    ),
  );
  mesh(deck, water, pool, 0, 0, 0);
  // Two-level dining lodge and the smaller arrival pavilion.
  for (const [u, v, w, d, yaw] of [
    [150, 162, 29, 17, -1],
    [424, 505, 17, 14, -0.24],
    [368, 405, 13, 10, 0.69],
  ]) {
    const a = group(u, v, yaw);
    const h = w > 25 ? 8 : 4;
    box(a, stone, w, 3, d, 0, -2.8, 0);
    box(a, glass, w - 2, h, d - 2, 0, 0.1, 0);
    for (let j = 0; j < h; j += 4) {
      box(a, teak, w + 3, 0.3, d + 5, 0, j, 1);
      for (let k = -3; k <= 3; k++) box(a, walnut, 0.23, 4, 0.24, (k * w) / 6, j, d / 2 + 2.6);
      for (const x of [-w * 0.28, 0, w * 0.28]) table(a, x, j + 0.31, d / 2 + 1.45, 3);
    }
    roof(a, w + 6, d + 7, h, 4.1);
    if (h === 8) roof(a, w * 0.7, d * 0.76, h + 2.15, 3);
  }
  let seed = 783;
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const materials = [leaf, green, olive, hedge];
  for (let i = 0; i < 4200; i++) {
    const x = random() * 390 - 198,
      z = random() * 348 - 169;
    const gap = distance(x, z);
    if (gap < 3 || gap > 25 || Math.hypot(x - px(89), z - pz(114)) < 36) continue;
    if (tents.some(([u, v]) => Math.hypot(x - px(u), z - pz(v)) < 8)) continue;
    if (
      [
        [150, 162, 19],
        [424, 505, 13],
        [368, 405, 10],
      ].some(([u, v, r]) => Math.hypot(x - px(u), z - pz(v)) < r)
    )
      continue;
    const h = 2 + random() * 5;
    box(g, walnut, 0.21, h, 0.21, x, levels(x) - 1, z);
    for (let j = 0; j < 4; j++) {
      const a = i + j * 2.4,
        r = j === 0 ? 0 : h * 0.28;
      mesh(
        g,
        sphere,
        materials[(i + j) % 4],
        x + r * Math.cos(a),
        levels(x) + h * (j === 0 ? 0.81 : 0.5),
        z + r * Math.sin(a),
      ).scale.set(h * 0.38, h * 0.39, h * 0.36);
    }
  }
  palms(deck, [
    [-6, 14, 7],
    [12, 12, 6],
    [15, 10, 8],
    [24, 7, 7],
    [20, 9, 6],
  ]);
}
