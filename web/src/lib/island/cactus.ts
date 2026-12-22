import * as T from "three";
import {
  box,
  mesh,
  finish,
  surface,
  white,
  linen,
  paving,
  rail,
  leaf,
  hedge,
  sphere,
  water,
  chair,
} from "./architecture";
import { pane, local, guard, garden, glow, lounge } from "./fiveIslands";
import { bed } from "./bangRak";
import { coal, pool, teak } from "./architecture";
import { table } from "./estates";

// Cactus Villa, Thong Krut. Traced from listing drone photos 02 and 17. Along
// the contour from west to east: a guest pavilion on a granite outcrop,
// carports, the 25 m infinity pool over a white colonnade with a mosaic
// wall, the six-metre glass living room under an upswept roof, a stepped
// bedroom wing, a cactus rock garden and the separate two-bedroom
// apartment with its own pool. +X runs east along the slope, +Z downhill
// toward the sea. Heights and depths are estimates.
const granite = finish("#a8a29a", 0.9);
granite.map = surface((x, y) => {
  const v = 150 + 40 * Math.sin(x * 0.11 + Math.sin(y * 0.07) * 3) + 20 * Math.sin(x * y * 0.002);
  return [v, v * 0.98, v * 0.95];
});
const mosaic = finish("#7d8a84");
mosaic.map = surface((x, y) => {
  const v =
    (x % 8 === 0 || y % 8 === 0 ? 96 : 128) + 26 * Math.sin(Math.floor(x / 8) * 13 + Math.floor(y / 8) * 7);
  return [v * 0.95, v, v * 0.98];
});
const cactus = finish("#5f8048"),
  agave = finish("#8aa59a"),
  gravel = finish("#cfc5b3"),
  roofline = finish("#f2f1ec");

function storey(g: T.Group, x: number, y: number, z: number, w: number, d: number, h = 3.2, glazed = 0.75) {
  box(g, white, w, 0.3, d, x, y, z);
  box(g, white, w, h, 0.3, x, y, z - d / 2 + 0.15);
  for (const s of [-1, 1]) box(g, white, 0.3, h, d, x + s * (w / 2 - 0.15), y, z);
  const width = w * glazed;
  const n = Math.max(2, Math.round(width / 2.3));
  const front = local(g, x, y + 0.3, z + d / 2 - 0.1);
  box(front, pane, width, h - 0.4, 0.06, 0, 0, 0).castShadow = false;
  for (let i = 0; i <= n; i++) box(front, white, 0.09, h - 0.3, 0.1, width * (i / n - 0.5), 0, 0);
  for (const side of [-1, 1]) {
    box(front, white, (w - width) / 2, h - 0.3, 0.25, (side * (w + width)) / 4, 0, 0);
    box(front, linen, 0.37, h - 0.6, 0.23, side * (width / 2 - 0.24), 0, -0.3);
  }
  box(front, glow, width, 0.06, 0.1, 0, h - 0.47, -0.33);
  if (w > 6) {
    bed(front, 0, -3.2);
    if (w > 13) lounge(front, 4.6, -3.75);
  }
  box(front, white, w, 0.17, d, 0, h - 0.47, -d / 2);
}
// Thin cantilevered roof plate, optionally tilted to rise toward -X.
function plate(g: T.Group, x: number, y: number, z: number, w: number, d: number, tilt = 0) {
  const p = box(g, roofline, w, 0.24, d, x, y, z);
  p.rotation.z = tilt;
}
function balcony(g: T.Group, x: number, y: number, z: number, w: number, depth = 1.8) {
  box(g, white, w, 0.25, depth, x, y, z + depth / 2);
  guard(local(g, x, y + 0.25, z), w, depth - 0.05);
}
function rocks(g: T.Group, x: number, y: number, z: number, n: number, spread: number, seed: number) {
  for (let i = 0; i < n; i++) {
    const a = Math.sin(seed + i * 12.9898) * 43758.5453;
    const r = a - Math.floor(a);
    const m = mesh(
      g,
      sphere,
      granite,
      x + (r - 0.5) * spread,
      y + r * 1.2,
      z + (Math.sin(i * 3.1 + seed) * spread) / 3,
    );
    m.scale.set(1.6 + r * 2.6, 1.1 + r * 1.8, 1.4 + r * 2);
  }
}
function cacti(g: T.Group, x: number, y: number, z: number, n: number, spread: number) {
  for (let i = 0; i < n; i++) {
    const px = x + Math.sin(i * 2.3) * spread,
      pz = z + Math.cos(i * 1.7) * spread * 0.5;
    const h = 1.2 + (i % 4) * 0.7;
    if (i % 3 === 0) {
      const m = mesh(g, sphere, agave, px, y + 0.4, pz);
      m.scale.set(0.9, 0.45, 0.9);
    } else {
      box(g, cactus, 0.32, h, 0.32, px, y, pz);
      if (i % 2) box(g, cactus, 0.26, h * 0.5, 0.26, px + 0.4, y + h * 0.4, pz);
    }
  }
}
export function cactusVilla(g: T.Group) {
  // The slope behind, stepping up to the pool deck and the upper road.
  box(g, granite, 96, 5, 14, 0, 0, -15);
  box(g, granite, 12, 6, 6.5, -30.5, -0.43, -3);
  box(g, hedge, 96, 0.3, 14, 0, 5, -15);
  box(g, gravel, 96, 0.08, 30, 0, -0.04, 0);
  // Main pool level: colonnade below, mosaic wall, 25 m infinity pool.
  const deck = 5;
  box(g, white, 30, 0.4, 2, -9, 0, -6);
  for (let i = 0; i < 7; i++) box(g, white, 0.45, deck - 0.4, 0.45, -23 + i * 4.6, 0, 7.6);
  box(g, white, 30, 0.6, 15, -9, deck - 0.6, 0.5);
  box(g, mosaic, 26, 1.5, 0.3, -11, deck - 1.9, 8.2);
  box(g, paving, 30, 0.08, 15, -9, deck, 0.5);
  water(g, -11, 5.8, 25, 4.4, deck, mosaic);
  box(g, rail, 4, 1, 0.05, 4, deck + 0.08, 8);
  for (let i = 0; i < 4; i++) chair(g, -10 + i * 1.4, 1.9, deck + 0.08);
  // Six-metre glass living room under an upswept roof.
  const living = new T.Group();
  g.add(living);
  living.position.set(-6, deck, -3);
  box(living, white, 18, 6.2, 0.3, 0, 0, -4);
  for (const s of [-1, 1]) box(living, white, 0.3, 6.2, 8, s * 8.85, 0, 0);
  // Full-height glass, white transoms and suspended stair in the double-height salon.
  box(living, pane, 17.4, 6, 0.05, 0, 0.1, 3.91).castShadow = false;
  for (let i = 0; i <= 8; i++) box(living, white, 0.13, 6.16, 0.15, -8.7 + i * 2.175, 0.1, 3.94);
  for (const y of [3.18, 6.05]) box(living, white, 17.5, 0.13, 0.15, 0, y, 3.95);
  for (let i = 0; i < 16; i++) {
    box(living, white, 0.33, 0.11, 1.31, -1.9 + i * 0.31, 0.16 + i * 0.19, -2.5);
    box(living, coal, 0.024, 5.87 - i * 0.19, 0.024, -1.9 + i * 0.31, 0.28 + i * 0.19, -1.87);
  }
  for (let i = 0; i < 5; i++) {
    box(living, teak, 0.035, 2.94, 0.035, -5 + i, 3, 0.36);
    mesh(living, sphere, glow, -5 + i, 3, 0.36).scale.set(0.23, 0.28, 0.23);
  }
  guard(local(living, 5.5, 3.35, 0.18), 6, 0);
  box(g, pool, 25, 0.34, 0.05, -11, 4.78, 8.36);
  garden(
    g,
    Array.from({ length: 26 }, (_, i) => [-24 + i * 1.12, 8.8, 0.65 + 0.35 * Math.cos(i)]),
  );
  box(living, white, 6, 0.25, 4, 5.5, 3.1, -1.8);
  table(living, -3, 0.08, 0.5, 4.5);
  lounge(local(living, 3.6, 0.09, 0.44), 0, 0);
  plate(living, 0, 6.6, 0.3, 21, 11, 0.07);
  // Pool pavilion and carports to the west.
  storey(g, -21.5, deck, 0.8, 5.5, 5, 2.9, 0.4);
  plate(g, -21.5, deck + 3, 1, 7, 7);
  for (const x of [-28, -33.5]) {
    for (const [dx, dz] of [
      [-2.4, -2.4],
      [2.4, -2.4],
      [-2.4, 2.4],
      [2.4, 2.4],
    ])
      box(g, white, 0.3, 2.8, 0.3, x + dx, deck + 0.6, -3 + dz);
    plate(g, x, deck + 3.4, -3, 6, 6.4);
  }
  // Guest pavilion on the granite outcrop at the west end.
  rocks(g, -38, 0, 0, 12, 16, 1);
  box(g, granite, 18, deck + 2.4, 12, -40, 0, -2);
  storey(g, -42, deck + 2.4, -3, 8, 6, 3.4, 0.7);
  plate(g, -42, deck + 6, -3, 10, 8, -0.09);
  // Stepped bedroom wing to the east, lower floors pushed downhill.
  storey(g, 12, 0, 4, 18, 8);
  storey(g, 12, 3.2, 3, 18, 8);
  balcony(g, 12, 3.2, 7, 16);
  storey(g, 14, 6.4, 0, 14, 7.5);
  balcony(g, 14, 6.4, 3.75, 12);
  storey(g, 14, 9.6, -2, 11, 6.5);
  balcony(g, 14, 9.6, 1.25, 10, 2.2);
  plate(g, 14.5, 12.9, -1, 14, 9.5, 0.06);
  plate(g, 12, 6.5, 4.6, 20, 9.6);
  // Second, taller wing volume with its own cantilevered roof.
  storey(g, 26.5, 3.2, 1, 9, 8);
  balcony(g, 26.5, 3.2, 5, 8);
  storey(g, 26.5, 6.4, 0, 9, 7);
  plate(g, 27, 9.8, 0.4, 12, 9.4, -0.05);

  box(g, white, 9, 3.2, 8, 26.5, 0, 2);
  // Cactus and granite rock garden, pergola and boundary wall.
  rocks(g, 36, 0.5, -2, 16, 18, 7);
  box(g, granite, 20, 3.2, 12, 37, 0, -4);
  cacti(g, 36, 3.2, -3, 24, 7);
  cacti(g, -30, 0, 9, 10, 5);
  for (const [dx, dz] of [
    [-1.6, -1.6],
    [1.6, -1.6],
    [-1.6, 1.6],
    [1.6, 1.6],
  ])
    box(g, white, 0.25, 2.8, 0.25, 41 + dx, 3.2, -6 + dz);
  plate(g, 41, 6, -6, 4.4, 4.4);
  box(g, white, 0.4, 2.4, 26, 47.5, 0, 0);
  // Separate two-bedroom apartment with its own pool, lower down.
  storey(g, 38, 0, 9, 14, 7, 3.1, 0.6);
  storey(g, 39, 3.1, 7.6, 10, 5.5, 3, 0.6);
  plate(g, 38, 3.2, 9.6, 15, 8.4);
  plate(g, 39, 6.2, 7.9, 11, 6.4);
  water(g, 35.5, 14.6, 7, 3, 0, white);
  // Planting along the road edge and the hillside behind.
  garden(
    g,
    Array.from({ length: 87 }, (_, i) => [-46 + i * 1.1, 17 + Math.sin(i * 0.33), 0.72 + 0.32 * Math.cos(i)]),
  );
  for (let i = 0; i < 30; i++) {
    const m = mesh(g, sphere, i % 3 ? leaf : hedge, -46 + i * 3.2, 0.9, 17 + (i % 2));
    m.scale.set(0.88, 0.6 + (i % 3) * 0.21, 0.78);
  }
  for (let i = 0; i < 24; i++) {
    const m = mesh(g, sphere, i % 2 ? leaf : hedge, -46 + i * 4, 6.5 + (i % 3), -19 - (i % 2) * 3);
    m.scale.set(2.4, 2.2, 2.2);
  }
}
