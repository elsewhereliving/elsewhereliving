import * as T from "three";
import {
  ash,
  box,
  coal,
  finish,
  hedge,
  leaf,
  linen,
  mesh,
  oak,
  paving,
  pool,
  rail,
  sphere,
  stone,
  surface,
  teak,
  white,
} from "./architecture";
import { palms } from "./astra";
import { table } from "./estates";

// Proportions estimated from the front and oblique aerials (06, 08, 58, 64).
// +Z is the bay. Heights are relative to the driveway.
const lemon = finish("#ffcb23"),
  lime = finish("#b9cb52"),
  blue = finish("#56bcca");
const granite = finish("#b8a693"),
  road = finish("#565756"),
  shale = finish("#424043");
granite.map = surface((x, y) => {
  const v =
    185 + 35 * Math.sin(x * 37 + y * 14) + 27 * Math.sin(Math.floor(x / 9) * 18 + Math.floor(y / 8) * 31);
  return [v, v, v];
});
const panes = rail.clone();
panes.opacity = 0.25;
panes.side = T.FrontSide;

function glazing(g: T.Group, x: number, y: number, z: number, w: number, h: number, n: number, angle = 0) {
  const frame = new T.Group();
  g.add(frame);
  frame.position.set(x, y, z);
  frame.rotation.y = angle;
  for (let i = 0; i < n; i++) {
    const dx = -w / 2 + (i * w) / n;
    box(frame, panes, w / n, h, 0.04, dx + w / (2 * n), 0, 0).castShadow = false;
    box(frame, ash, 0.034, h, 0.048, dx, 0, 0);
  }
  for (const dy of [0, h - 0.04]) box(frame, white, w, 0.04, 0.08, 0, dy, 0);
}

function bed(g: T.Group, x: number, y: number, z: number, accent: T.Material) {
  box(g, oak, 2.1, 0.33, 2.18, x, y, z);
  box(g, linen, 2.12, 0.25, 2.2, x, y + 0.33, z);
  box(g, accent, 2.14, 0.045, 0.51, x, y + 0.58, z + 0.63);
  box(g, oak, 2.26, 1.06, 0.12, x, y, z - 1.15);
  for (const s of [-1, 1]) {
    box(g, linen, 0.84, 0.2, 0.54, x + s * 0.49, y + 0.58, z - 0.72);
    box(g, white, 0.61, 0.52, 0.62, x + s * 1.51, y, z - 0.82);
  }
}

function lounge(g: T.Group, x: number, y: number, z: number, m: T.Material) {
  for (let i = -2; i <= 2; i++) {
    box(g, m, 1.18, 0.42, 0.95, x + i * 1.2, y, z);
    box(g, m, 1.18, 0.46, 0.27, x + i * 1.2, y + 0.4, z - 0.42);
    if (i % 2 === 0)
      box(g, i === 0 ? blue : linen, 0.53, 0.49, 0.18, x + i * 1.2, y + 0.42, z - 0.13).rotation.x = -0.31;
  }
  for (const side of [-1, 1]) box(g, m, 1.13, 0.42, 1.64, x + side * 2.43, y, z + 1.31);
  box(g, stone, 2.43, 0.36, 1.35, x, y, z + 1.61);
  box(g, white, 2.53, 0.07, 1.45, x, y + 0.36, z + 1.61);
}

function pot(g: T.Group, x: number, y: number, z: number) {
  mesh(g, new T.CylinderGeometry(0.41, 0.28, 0.55, 12), white, x, y + 0.275, z);
  for (let j = 0; j < 13; j++) {
    const a = j * 2.4;
    const frond = mesh(
      g,
      sphere,
      j % 2 ? leaf : hedge,
      x + 0.25 * Math.cos(a),
      y + 1.13 + 0.21 * Math.sin(j),
      z + 0.25 * Math.sin(a),
    );
    frond.rotation.set(0.6 * Math.sin(a), 0, -0.6 * Math.cos(a));
    frond.scale.set(0.105, 0.84, 0.12);
  }
}

// Both the upper deck and its roof turn through a chamfer at the north end.
function slab(g: T.Group, y: number, front: number, depth: number) {
  const path = new T.Shape();
  path.moveTo(-11.6, 7.7);
  path.lineTo(11.6, 7.7);
  path.lineTo(11.6, 1.7 - front);
  path.lineTo(9.9, -front);
  path.lineTo(-11.6, -front);
  path.closePath();
  const geo = new T.ExtrudeGeometry(path, { depth, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  mesh(g, geo, white, 0, y - depth, 0);
}

export function sunrise(g: T.Group) {
  // Drive, recessed foundation and exposed frame under the right-hand terrace.
  box(g, road, 29, 0.22, 5.6, 0, -0.33, 9.2);
  box(g, ash, 7, 0.21, 10, 9.4, -0.3, 1.85);
  box(g, granite, 17.6, 3.35, 12.7, -2, -1, -0.35);
  box(g, teak, 1.3, 2.2, 0.12, -1.9, 0.01, 6.02);
  for (const x of [7.38, 10.97]) for (const z of [-4.9, 3.51]) box(g, white, 0.27, 6.4, 0.27, x, -0.5, z);
  for (let i = 0; i < 14; i++) box(g, stone, 1.45, 0.18 * (i + 1), 0.31, 8, -0.14, 3.1 - i * 0.31);
  box(g, white, 22.7, 0.32, 10.52, 0, 2.08, -1.77);
  box(g, white, 18.42, 0.32, 4, -2.14, 2.08, 4.68);
  box(g, white, 18.4, 3.25, 0.22, -2.14, 2.4, -4.47);
  // Planted retaining wall, interrupted by the lower entrance.
  for (const [x, w] of [
    [-7.34, 8.46],
    [2.72, 6.85],
  ]) {
    box(g, granite, w, 0.94, 1.12, x, -0.2, 6.94);
    for (let i = 0; i < w * 3; i++) {
      const px = x - w / 2 + i / 3;
      mesh(g, sphere, i % 3 ? hedge : leaf, px, 0.82 + 0.24 * Math.sin(i), 6.91).scale.set(
        0.54,
        0.44 + 0.41 * Math.cos(i * 7) ** 2,
        0.51,
      );
    }
  }
  for (let i = 0; i < 55; i++) {
    const x = i * 0.53 - 14.4;
    mesh(g, sphere, i % 3 ? leaf : hedge, x, 0.15, 12.45 + 0.25 * Math.sin(i)).scale.set(
      0.85,
      0.55 + 0.62 * Math.cos(i) ** 2,
      0.76,
    );
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 24; i++) {
      const z = 7 - i * 0.75;
      const y = Math.max(0, -z - 3) * 0.88;
      mesh(g, sphere, i % 4 ? leaf : granite, side * (13.6 + Math.sin(i) * 0.41), y + 0.57, z).scale.set(
        1.1,
        1.46 + 0.31 * Math.cos(i),
        1.17,
      );
    }
  }
  // Two lower suites and the picture-window games room.
  for (const x of [-11.24, -5.75, -0.74, 7]) box(g, white, 0.22, 3.22, 10.85, x, 2.4, 0.88);
  for (const x of [-8.5, -3.25]) {
    const front = x < -6 ? 6.38 : 5.26;
    glazing(g, x, 2.4, front, 4.95, 3.18, 3);
    bed(g, x, 2.4, front - 2.59, x < -6 ? oak : blue);
  }
  glazing(g, -3.25, 2.4, 6.62, 4.95, 1.02, 3);
  box(g, white, 7.72, 0.72, 0.22, 3.13, 2.4, 6.31);
  glazing(g, 3.12, 3.12, 6.31, 7.58, 2.3, 3);
  for (const x of [1.68, 4.54]) for (const z of [2.83, 4.2]) box(g, coal, 0.13, 0.81, 0.13, x, 2.4, z);
  box(g, coal, 3.34, 0.19, 1.87, 3.11, 3.18, 3.5);
  box(g, shale, 3.11, 0.04, 1.66, 3.11, 3.37, 3.5);

  for (let i = 0; i < 10; i++) {
    const row = Math.floor((Math.sqrt(1 + 8 * i) - 1) / 2);
    mesh(
      g,
      sphere,
      [lemon, blue, linen, teak][i % 4],
      3.87 - row * 0.08,
      3.45,
      3.5 + (i - (row * (row + 1)) / 2 - row / 2) * 0.086,
    ).scale.setScalar(0.04);
  }
  // Sea-facing pool and narrow overflow channel between two projecting decks.
  slab(g, 6, 5.64, 0.55);
  box(g, white, 18.6, 0.55, 1.16, -2.3, 5.45, 6.18);
  box(g, paving, 5.33, 0.09, 6.41, -8.93, 5.99, 3.49);
  box(g, granite, 12.54, 0.97, 5.01, 0, 5.07, 3.31);
  box(g, granite, 12.54, 0.82, 0.15, 0, 5.26, 6.02);
  box(g, pool, 12.34, 0.12, 4.65, 0, 6, 3.29);
  box(g, pool, 12.34, 0.46, 0.04, 0, 5.65, 5.62);
  box(g, stone, 12.47, 0.1, 0.63, 0, 5.68, 6.11);
  box(g, white, 12.54, 0.2, 0.16, 0, 5.8, 6.63);
  for (let i = 0; i < 3; i++) box(g, rail, 0.36, 0.04, 3.7, -6 + i * 0.37, 6.115, 3.12);
  for (const x of [-10, -8.25]) {
    box(g, coal, 0.9, 0.26, 2.21, x, 6.08, 3.4);
    box(g, shale, 0.92, 0.14, 2.23, x, 6.34, 3.4);
    box(g, coal, 0.92, 0.15, 1, x, 6.66, 2.61).rotation.x = 0.54;
    box(g, blue, 0.63, 0.09, 0.21, x, 6.5, 3.85);
  }
  glazing(g, -8.95, 6.07, 6.68, 5.22, 1.06, 3);
  glazing(g, 8.05, 6, 5.6, 3.65, 1.08, 2);
  glazing(g, 10.73, 6, 4.77, 2.37, 1.08, 1, Math.PI / 4);
  for (const s of [-1, 1]) glazing(g, s * 11.54, 6.05, 2, 3.84, 1.03, 2, (s * Math.PI) / 2);
  for (const [x, z] of [
    [-11, 5.9],
    [6.86, 4.97],
    [9.79, 4.9],
    [10.62, 4.08],
    [11, 3.21],
  ])
    pot(g, x, 6.06, z);

  // Open glass living pavilion, dining at the stone end and master suite to the right.
  box(g, white, 23.15, 3.46, 0.23, 0, 6, -7.49);
  box(g, granite, 0.31, 3.46, 8.51, -11.43, 6, -3.41);
  box(g, white, 0.2, 3.46, 7.8, 2.81, 6, -3.61);
  box(g, white, 0.22, 3.46, 5.69, 11.43, 6, -4.66);
  for (const x of [-6.12, 2.81, 8.7]) box(g, white, 0.24, 3.46, 0.32, x, 6, 0.14);
  glazing(g, -8.75, 6, 0.12, 5.06, 3.46, 3);
  glazing(g, -1.65, 6, 0.12, 8.74, 3.46, 4);
  glazing(g, 5.76, 6, 0.12, 5.7, 3.46, 3);
  glazing(g, 9.21, 6, 0.12, 0.95, 3.46, 1);
  glazing(g, 10.55, 6, -0.74, 2.49, 3.46, 2, Math.PI / 4);
  lounge(g, -1.92, 6, -2.56, lemon);
  table(g, -8.37, 6, -2.94, 3.51);
  box(g, white, 5.76, 1, 1.06, -4.83, 6, -5.84);
  box(g, ash, 5.95, 0.11, 1.18, -4.83, 7, -5.84);
  bed(g, 5.73, 6, -2.06, lemon);
  box(g, lemon, 1.7, 1.9, 0.07, 8.96, 6.81, -4.15);
  box(g, white, 3.54, 3.46, 0.16, 9.55, 6, -4.3);

  // Kitchen joinery, pendant lights, artwork and small details visible through the glazing.
  for (let i = 0; i < 11; i++) {
    box(g, i < 3 ? oak : ash, 0.78, 2.94, 0.54, -10.6 + i * 0.8, 6, -7.08);
    box(g, coal, 0.03, 0.27, 0.03, -10.32 + i * 0.8, 7.25, -6.8);
  }
  for (let i = 0; i < 4; i++) {
    const x = -6.81 + i * 1.24;
    box(g, oak, 0.44, 0.67, 0.44, x, 6, -4.88);
    box(g, coal, 0.48, 0.06, 0.48, x, 6.67, -4.88);
    box(g, coal, 0.022, 0.92, 0.022, x, 8.54, -5.65);
    mesh(g, sphere, linen, x, 8.49, -5.65).scale.set(0.21, 0.16, 0.21);
  }
  for (const x of [-2.65, -1.28]) {
    box(g, teak, 1.13, 0.12, 0.87, x, 6.43, -0.95);
    box(g, linen, 1.07, 0.035, 0.81, x, 6.55, -0.95);
  }
  for (let i = 0; i < 11; i++) {
    const x = 8.92 + 0.59 * Math.sin(i * 2.2);
    mesh(
      g,
      sphere,
      [lemon, coal, blue, teak][i % 4],
      x,
      7.72 + 0.63 * Math.sin(i * 3.5),
      -4.08 + i * 0.005,
    ).scale.set(0.21, 0.28, 0.02);
  }
  pot(g, 2.14, 6, -0.63);
  // Set-back dining canopy and the lime-coloured roof lounge.
  slab(g, 9.98, 0.26, 0.54);
  box(g, hedge, 7.65, 0.055, 6.45, 6.15, 9.98, -3.64);
  for (const x of [2.75, 9.45]) for (const z of [-6.96, -0.78]) box(g, white, 0.1, 2.39, 0.1, x, 9.98, z);
  box(g, white, 8.64, 0.19, 7.73, 6.15, 12.35, -3.64);
  box(g, shale, 8.5, 0.055, 7.6, 6.15, 12.54, -3.64);
  table(g, 5.76, 10.05, -3.44, 4.8);
  lounge(g, -4.2, 9.98, -4.43, lime);
  box(g, teak, 0.065, 2.47, 0.065, -8.16, 9.98, -4);
  mesh(g, new T.ConeGeometry(1.86, 0.56, 12), linen, -8.16, 12.43, -4);
  for (const s of [-1, 1]) glazing(g, s * 11.5, 9.98, -4.66, 5.48, 1, 3, (s * Math.PI) / 2);
  glazing(g, -0.85, 9.98, 0.19, 21.36, 1.02, 12);
  glazing(g, 10.73, 9.98, -0.62, 2.32, 1.02, 1, Math.PI / 4);
  box(g, white, 23, 0.53, 0.22, 0, 9.98, -7.54);
  pot(g, -9.88, 9.98, -6);

  // Granite outcrops and palms behind the roofline.
  const grove = new T.Group();
  g.add(grove);
  grove.position.y = 4;
  palms(grove, [
    [-12, -9, 8.6],
    [-7, -11, 9.2],
    [1, -12, 10],
    [11, -10, 7.1],
    [13, -8, 6.6],
  ]);
  for (let i = 0; i < 43; i++) {
    const x = 14 * Math.sin(i * 2.4),
      z = -10 - (i % 5) * 0.93;
    mesh(g, sphere, i % 4 === 0 ? granite : i % 2 ? hedge : leaf, x, -0.87 * z - 2.46, z).scale.set(
      1.65,
      1.91,
      1.69,
    );
  }
}
