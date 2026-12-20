import * as T from "three";
import {
  box,
  mesh,
  finish,
  surface,
  teak,
  oak,
  coal,
  linen,
  white,
  glass,
  rail,
  chair,
  hedge,
  sphere,
  paving,
  pool,
  terrace,
} from "./architecture";
import { walnut, cedar, grass, table, palmPot, lounge } from "./estates";

// Chaweng Hills. Gallery 1 and 12 show the three staggered terraces,
// 2–6 the pool cutout and 10 the stairs. +Z is downhill toward the sea.
const basalt = finish("#838080"),
  canopy = finish("#06b8ae"),
  aqua = finish("#15869c", 0.23, 0.14);
aqua.map = pool.map;
basalt.map = surface((x, y) => {
  const u = x + (Math.floor(y / 23) % 2) * 10;
  const v =
    y % 23 < 2 || u % 20 < 1
      ? 115
      : 172 + 63 * Math.sin(Math.floor(y / 23) * 38 + Math.floor(u / 20) * 83) + 12 * Math.cos(x * y);
  return [v, v, v * 1.03];
});
const warm = new T.MeshStandardMaterial({ color: 0xffe6c2, emissive: 0xffba68, emissiveIntensity: 0.76 });
const pane = rail.clone();
pane.opacity = 0.22;
const gravel = finish("#888583");
gravel.map = surface((x, y) => {
  const v = 173 + 62 * Math.sin(31 * x + 219 * y + x * y);
  return [v, v, v];
});

function roof(g: T.Group, x: number, z: number, y: number, w: number, d: number) {
  box(g, cedar, w, 0.19, d, x, y, z);
  box(g, gravel, w - 0.15, 0.055, d - 0.15, x, y + 0.19, z);
  box(g, teak, w, 0.09, 0.08, x, y + 0.09, z + d / 2);
  for (let i = 0; i < w - 1; i++)
    box(g, warm, 0.082, 0.025, 0.082, x - w / 2 + 0.9 + i, y - 0.015, z + d / 2 - 0.51);
}
function opening(g: T.Group, x: number, y: number, z: number, w: number, h: number) {
  for (const side of [-1, 1]) {
    box(g, coal, 0.075, h, 0.1, x + (side * w) / 2, y, z);
    box(g, linen, 0.35, h, 0.14, x + side * (w / 2 - 0.22), y, z - 0.2);
  }
  box(g, pane, w, h, 0.04, x, y, z);
  box(g, coal, 0.055, h, 0.09, x + 0.25 * w, y, z);
  box(g, coal, w, 0.075, 0.1, x, y + h - 0.075, z);
}
// Open-front bedrooms with deep reveals and furniture visible through the glass.
function suite(parent: T.Group, x: number, y: number, z: number, w: number, d: number, angle = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  g.rotation.y = angle;
  const h = 3.36;
  box(g, white, w, h, 0.25, 0, 0, -d + 0.125);
  box(g, paving, w, 0.12, d, 0, -0.1, -d / 2);
  for (const s of [-1, 1]) {
    box(g, white, 0.19, h, d, s * (w / 2 - 0.095), 0, -d / 2);
    box(g, white, 0.68, h, 0.24, s * (w / 2 - 0.34), 0, 0);
    box(g, teak, 0.22, 1.36, 0.08, s * (w / 2 - 0.34), 0.94, 0.15);
  }
  box(g, white, w, 0.48, 0.32, 0, h - 0.48, 0);
  opening(g, 0, 0, 0.04, w - 1.34, h - 0.48);
  box(g, cedar, w - 0.4, 1.85, 0.18, 0, 0, -d + 0.36);
  box(g, teak, 2.24, 0.38, 2.5, 0, 0, -d + 1.7);
  box(g, linen, 2.18, 0.26, 2.4, 0, 0.38, -d + 1.7);
  box(g, oak, 2.21, 0.08, 0.64, 0, 0.63, -d + 2.47);
  for (const s of [-1, 1]) box(g, linen, 0.92, 0.22, 0.64, s * 0.52, 0.64, -d + 0.98);
  roof(g, 0, -d / 2 + 0.5, h, w + 0.15, d + 1.68);
}
function stairs(g: T.Group, x: number, y: number, z: number, rise: number, w: number, n: number) {
  for (let i = 0; i < n; i++) box(g, white, w, rise * (1 - i / n), 0.33, x, y, z + i * 0.32);
}
export function mansion(g: T.Group) {
  terrace(g, 0, 0, 30, 35);
  box(g, grass, 30, 0.12, 12, 0, 0, 11.5);
  // Garden suite and planted border below the central deck.
  suite(g, 9.8, 0.12, 15.3, 8.7, 6.5);
  for (let i = 0; i < 14; i++) {
    const bush = mesh(g, sphere, hedge, -14.4 + i * 0.67, 0.6, 9.58);
    bush.scale.set(0.46, 0.89 + 0.28 * Math.sin(i * 3), 0.42);
  }
  for (let i = 0; i < 15; i++) {
    const shrub = mesh(g, sphere, hedge, 5.73 + i * 0.55, 3.82, 8.56);
    shrub.scale.set(0.38, 0.32 + 0.09 * Math.sin(i * 2.4), 0.4);
  }
  for (const x of [-3.63, 5.23]) palmPot(g, x, 3.6, 8.33);
  for (const x of [-4, 1]) palmPot(g, x, 0.12, 11.25, 1.55);
  box(g, rail, 3.34, 1, 0.06, -3.87, 3.6, 8.99);
  box(g, basalt, 4.52, 3.24, 0.14, 0.14, 0, 9.02);
  stairs(g, 3.75, 0.12, 9.05, 3.48, 2.8, 18);
  box(g, white, 30, 3.6, 26.5, 0, 0, -4.25);
  box(g, paving, 29.95, 0.08, 26.45, 0, 3.52, -4.25);
  for (const x of [-10, 10]) box(g, white, 9, 0.4, 0.18, x, 3.6, 8.96);
  // Bedroom wing faces inward across the 9 x 4.5 m pool.
  for (const z of [-0.1, 5.66]) suite(g, -8.81, 3.6, z, 5.7, 5.96, Math.PI / 2);
  opening(g, -11.4, 3.6, 8.66, 4.95, 2.78);
  box(g, glass, 5, 2.78, 0.08, -11.4, 3.6, 8.59);
  suite(g, 10.15, 3.6, 6.32, 7.96, 7.1);
  palmPot(g, 13.64, 3.6, 7.32);
  box(g, aqua, 4.5, 0.17, 9, 0.14, 3.6, 4.5);
  box(g, basalt, 4.5, 0.62, 0.16, 0.14, 3.13, 9.02);
  for (let i = 0; i < 4; i++) box(g, rail, 4.4, 0.042, 0.32, 0.14, 3.76, 0.23 + i * 0.36);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const seat = new T.Group();
      seat.position.set(4.09 * s, 3.6, 2.9 + i * 2.5);
      seat.rotation.y = (-s * Math.PI) / 2;
      g.add(seat);
      chair(seat, 0, 0);
      box(g, teak, 0.07, 2.54, 0.07, 5.22 * s, 3.6, 2 + i * 2.86);
      mesh(g, new T.ConeGeometry(1.29, 0.43, 10), canopy, 5.22 * s, 6.13, 2 + i * 2.86);
    }
  }
  // Stone-clad overflow wall and stair to the upper pool.
  box(g, white, 30, 4.1, 15.55, 0, 3.6, -9.73);
  box(g, basalt, 18, 4.1, 2.02, 2.9, 3.6, -0.97);
  stairs(g, -7.12, 3.6, -1.94, 4.1, 1.75, 21);
  box(g, paving, 30, 0.12, 15.52, 0, 7.58, -9.73);
  suite(g, -11.34, 7.7, -3.5, 6.84, 7.23);
  box(g, white, 6.84, 3.62, 5.7, -11.34, 7.7, -13.56);
  // 16 x 6 m upper basin. Three water strips leave an actual dry lounge recess.
  const top = 7.7;
  box(g, basalt, 16.12, 0.43, 6.1, 3, top - 0.33, -3);
  box(g, aqua, 16, 0.16, 2.57, 3, top, -1.285);
  for (const s of [-1, 1]) {
    box(g, aqua, 5.43, 0.16, 3.43, 3 + s * 5.285, top, -4.285);
    box(g, rail, 0.075, 1, 3.35, 3 + s * 2.55, top + 0.13, -4.26);
  }
  box(g, rail, 5.1, 0.96, 0.06, 3, top + 0.13, -2.58);
  lounge(g, 3, top + 0.11, -4.32);
  // Tall living room, timber soffit, rear cabinetry and covered outdoor dining.
  box(g, white, 21.9, 4.64, 0.26, 3.5, top, -17.13);
  for (const side of [-1, 1]) box(g, white, 0.28, 4.64, 7.3, 3.5 + side * 10.81, top, -13.51);
  for (let i = 0; i < 5; i++) opening(g, -5.06 + i * 4.28, top, -9.85, 4.28, 4.18);
  box(g, white, 21.9, 0.47, 0.38, 3.5, top + 4.17, -9.85);
  box(g, cedar, 9, 2.6, 0.5, 6, top, -16.64);
  box(g, coal, 7, 0.89, 1.1, 6, top, -13.8);
  box(g, white, 7.2, 0.09, 1.26, 6, top + 0.89, -13.8);
  table(g, 1, top, -7.95, 4.65);
  lounge(g, 8.3, top, -7.98);
  for (let i = 0; i < 8; i++) {
    box(g, walnut, 1.03, 1.8, 0.22, 2.12 + i * 1.11, top + 2.62, -16.43);
  }
  for (const x of [-3.42, 0.1, 3.45, 6.72]) {
    box(g, coal, 0.044, 1.22, 0.044, x, top + 3.4, -11.42);
    mesh(g, new T.ConeGeometry(0.44, 0.63, 12), cedar, x, top + 3.11, -11.42);
    mesh(g, sphere, warm, x, top + 2.8, -11.42).scale.set(0.16, 0.1, 0.16);
  }
  for (const x of [-7.01, -2.75, 3.26, 13.83]) box(g, oak, 0.17, 4.63, 0.17, x, top, -6.36);
  roof(g, 3.37, -11.61, top + 4.64, 22.95, 11.88);
  for (const x of [-14.85, 14.85]) {
    box(g, white, 0.25, 0.58, 14, x, top, -9);
    box(g, hedge, 0.47, 0.51, 14, x, top + 0.5, -9);
  }
  for (const x of [-6.42, 13.05]) palmPot(g, x, top, -6.91);
}
