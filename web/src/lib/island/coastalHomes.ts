import * as T from "three";
import {
  box,
  beam,
  mesh,
  finish,
  windows,
  water,
  sphere,
  hedge,
  leaf,
  teak,
  coal,
  linen,
  chair,
  paving,
  stone,
  white,
  rail,
  pool,
  surface,
} from "./architecture";
import { local, boards, glow, lounge, pane, granite } from "./fiveIslands";
import { grass, walnut } from "./estates";
import { palms } from "./astra";
import { bed } from "./bangRak";
import { arch, planting } from "./lagoon";

const cream = finish("#eddac0"),
  slate = finish("#504944");

slate.map = surface((x, y) => {
  const n =
    y % 10 === 0
      ? 88
      : 184 +
        42 * Math.sin(14 * Math.floor((x + (y % 17)) / 14) + Math.floor(y / 10)) +
        16 * Math.cos(x * 32 + y);
  return [n, n, n];
});
// A furnished bay with sliding panels pulled back at the centre.
function bay(
  parent: T.Group,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  suite: boolean,
  wall = white,
  turn = 0,
) {
  const g = local(parent, x, y, z, turn);
  box(g, paving, w, 0.25, d, 0, -0.25, 0);
  box(g, wall, w, h, 0.18, 0, 0, -d / 2 + 0.09);
  for (const s of [-1, 1]) {
    box(g, wall, 0.19, h, d * 0.81, s * (w / 2 - 0.1), 0, -d * 0.095);
    box(g, coal, 0.11, h, 0.12, s * (w / 2 - 0.1), 0, d / 2 - 0.1);
    box(g, pane, w * 0.29, h, 0.045, s * w * 0.35, 0, d / 2 - 0.13);
    for (let j = 0; j < 3; j++) box(g, walnut, 0.056, h, 0.085, s * w * (0.19 + 0.145 * j), 0, d / 2 - 0.14);
    box(g, glow, 0.13, 0.54, 0.13, s * (w / 2 - 0.28), 1.46, d * 0.37);
  }
  box(g, boards, w, 0.13, d, 0, h, 0);
  box(g, wall, w + 0.24, 0.23, d + 0.24, 0, h + 0.13, 0);
  if (suite) bed(g, 0, -d / 2 + 1.6);
  else lounge(g, 0, -1.3);
  return g;
}
function hip(g: T.Group, w: number, d: number, h: number) {
  const a = w / 2 + 0.84,
    b = d / 2 + 0.84,
    r = Math.max(0, a - b),
    t = Math.max(0, b - a),
    rise = Math.min(a, b) * 0.53;
  box(g, boards, a * 2, 0.14, b * 2, 0, h - 0.14, 0);
  for (const s of [-1, 1]) {
    box(g, walnut, a * 2, 0.23, 0.12, 0, h - 0.15, s * b);
    box(g, walnut, 0.12, 0.23, b * 2, s * a, h - 0.15, 0);
    for (const q of [-1, 1])
      beam(g, coal, new T.Vector3(q * a, h, s * b), new T.Vector3(q * r, h + rise, s * t), 0.15);
  }
  // Each course projects over the next to give the eaves a shadow line.
  for (let j = 0; j < 14; j++) {
    const k = 1 - j / 14,
      A = r + (a - r) * k,
      B = t + (b - t) * k;
    for (const s of [-1, 1]) {
      const l = (a - r) / 14;
      box(g, slate, 2 * A, 0.115, l * 1.21, 0, h + (rise * (j + 0.5)) / 14, s * (B - l / 2)).rotation.x =
        s * Math.atan(0.53);
      box(g, slate, l * 1.21, 0.115, 2 * B, s * (A - l / 2), h + (rise * (j + 0.5)) / 14, 0).rotation.z =
        -s * Math.atan(0.53);
    }
  }
  box(g, coal, 2 * r + 0.17, 0.16, 2 * t + 0.17, 0, h + rise, 0);
}
// Survey image runs inland for more than three pool lengths. The shaded
// entrance walk and arrival buildings occupy the narrow back of the plot.
export function beachHouse(g: T.Group) {
  box(g, grass, 25.5, 0.56, 88, 0, -0.56, -22);
  box(g, paving, 22, 0.19, 34, 0, -0.05, -6.9);
  const deck = local(g, 0, 0.16, 0);
  water(deck, 0, 7.2, 6.82, 20.4, 0.02);
  box(deck, pool, 6.82, 0.4, 0.094, 0, -0.25, 17.41);
  box(g, granite, 7.12, 0.36, 0.28, 0, -0.28, 17.64);
  for (let j = 0; j < 4; j++) chair(g, -3.05 + j * 1.94, 19.75, 0.01);
  for (let j = 0; j < 6; j++) chair(local(deck, 7.71, 0, 7.38 + j * 1.43, -Math.PI / 2), 0, 0);
  for (const s of [-1, 1]) {
    const a = bay(deck, s * 7.52, 0, -4.46, 6.55, 15.8, 3.36, s > 0);
    hip(a, 6.55, 15.8, 3.72);
    if (s < 0) bed(a, 0, -5.6);
    else lounge(a, 0, 2.65);
    for (const z of [-6, -1, 3])
      windows(local(a, -s * 3.28, 0, z, (-s * Math.PI) / 2), 0, 0.11, 0.027, 3.64, 2.89, 3);
    for (let i = 0; i < 48; i++) planting(g, s * 11.88, -54 + i * 1.52, 0.77 + 0.72 * Math.sin(i) ** 2);
    box(g, cream, 0.24, 1.86, 80, s * 12.63, 0, -20);
    for (let i = 0; i < 13; i++) box(g, glow, 0.16, 0.09, 0.16, s * 3.91, 0.14, -13 + 2.24 * i);
  }
  const rear = local(g, 0, 1.28, -25.68);
  box(g, granite, 21, 1.52, 16, 0, -0.29, -25.68);
  for (const s of [-1, 1]) bay(rear, s * 7.59, 0, -0.31, 5.62, 14.22, 3.96, true);
  bay(rear, 0, 0, 0, 9.42, 14.93, 3.96, false);
  hip(rear, 21.48, 16, 4.32);
  for (let i = 0; i < 8; i++) box(g, stone, 3.34, 0.15 + i * 0.143, 0.42, 0, 0.02, -14.64 - i * 0.418);
  const sala = local(g, -7.51, 0, 9.86);
  box(sala, boards, 6.42, 0.23, 9, 0, -0.1, 0);
  for (const s of [-1, 1])
    for (const t of [-1, 1]) box(sala, walnut, 0.21, 2.94, 0.21, s * 2.91, 0, t * 4.17);
  hip(sala, 6.07, 8.69, 2.93);
  lounge(sala, 0, -2.44);
  box(sala, granite, 1.02, 2.97, 4.22, -2.78, 0, 2.37);
  for (let i = 0; i < 16; i++) {
    const z = 14.76 + i * 0.46;
    box(g, boards, 2.6, 0.13, 0.398, -7.52, 0, z);
    for (const s of [-1, 1]) box(g, glow, 0.09, 0.12, 0.09, -7.52 + s * 1.51, 0.04, z);
  }
  box(g, cream, 25.5, 0.92, 0.25, 0, -0.91, 21.99);
  for (let i = 0; i < 6; i++) box(g, boards, 2.61, 0.17, 0.36, -7.52, -0.13 - i * 0.15, 22.2 + i * 0.35);
  for (const s of [-1, 1]) {
    const gate = bay(g, s * 7.73, 0, -58.42, 6.06, 8.73, 2.85, false);
    hip(gate, 6.06, 8.73, 3.21);
    box(g, granite, 0.37, 1.43, 17, s * 2.41, 0, -44.64);
    water(g, s * 1.91, -44.64, 0.69, 16.92, 0.08);
    for (let j = 0; j < 7; j++) {
      box(g, walnut, 0.13, 2.74, 0.13, s * 1.44, 0, -36.8 - j * 2.61);
      box(g, pool, 0.1, 1.07, 0.76, s * 2.21, 0.18, -36.8 - j * 2.61);
    }
  }
  box(g, paving, 23, 0.22, 4, 0, -0.22, -64);
  box(g, boards, 3.08, 0.21, 20.9, 0, -0.1, -44);
  for (let j = 0; j < 68; j++) box(g, teak, 3.22, 0.16, 0.15, 0, 2.75, -35.12 - j * 0.283);
  const trees: number[][] = [];
  for (let i = 0; i < 12; i++)
    for (const s of [-1, 1]) {
      const x = s * (4.3 + 4.76 * Math.sin(i * 7) ** 2),
        z = -35.71 - i * 1.55;
      if (i % 3 === 0) trees.push([x, z, 6.73 + 1.8 * Math.cos(i)]);
      mesh(g, sphere, hedge, x, 1.32, z).scale.set(2.22, 1.9, 1.85);
    }
  palms(g, [...trees, [-11, 16, 8.25], [10.76, 19, 9], [-11.31, -15, 7.5], [11.42, -16, 9.71]]);
}
function courtyard(g: T.Group) {
  box(g, grass, 19.8, 0.44, 23.76, 0, -0.44, 0);
  box(g, paving, 15.9, 0.21, 15.2, 0, 0, -1.3);
  const a = local(g, 0, 0.23, 0);
  box(a, cream, 13, 7, 5.8, 0, 0, -5.9);
  arch(a, -4.3, 0.08, -2.97, 3.3, 6.12, false, teak);
  arch(a, 0.62, 0.02, -2.97, 5.16, 3.4, false, teak);
  windows(a, 1.51, 3.92, -2.96, 7.9, 2.58, 4, teak);
  box(a, cream, 7.72, 0.62, 1.62, 1.08, 3.42, -2.22);
  for (let i = 0; i < 26; i++) {
    const h = 0.15 + 0.79 * Math.sin(i * 4.33) ** 4;
    for (let j = 0; j < 6; j++)
      mesh(
        a,
        sphere,
        j % 2 ? leaf : hedge,
        -2.54 + i * 0.29 + 0.08 * Math.sin(j * 12),
        4.16 - (h * j) / 5,
        -1.29,
      ).scale.set(0.086, 0.14, 0.066);
    mesh(a, sphere, i % 2 ? leaf : hedge, -2.54 + i * 0.29, 4.09 - h * 0.42, -1.37).scale.set(
      0.2,
      h * 0.38,
      0.14,
    );
  }
  for (const s of [-1, 1]) {
    for (const x of [-4.31, 0.62]) box(a, glow, 0.08, 1.69, 0.12, x + s * (x < 0 ? 1.76 : 2.68), 0.91, -2.85);
    planting(a, s * 3.81, -0.19, 0.81);
    for (let i = 0; i < 5; i++) planting(g, s * (2.4 + i * 0.69), 7.57, 0.57 + 0.46 * Math.sin(i) ** 2);
  }
  const wing = local(a, 6.04, 0, 1.47, -Math.PI / 2);
  for (const y of [0, 3.65]) {
    box(wing, cream, 8.9, 3.65, 4.26, 0, y, 0);
    for (const x of [-2.16, 2.16]) arch(wing, x, y + 0.06, 2.15, 3.62, 3.26, false, teak);
    arch(a, 6.04, y + 0.06, 5.95, 3.61, 3.27, false, teak);
  }
  box(wing, boards, 10, 0.2, 5.8, 0, 7.31, 0.51);
  for (let i = 0; i < 16; i++) box(wing, teak, 0.12, 0.18, 5.9, -4.68 + i * 0.62, 7.16, 0.51);
  for (const x of [-4.32, 0, 4.32]) {
    box(wing, walnut, 0.14, 3.56, 0.14, x, 3.65, 3.02);
    box(wing, glow, 0.14, 1.42, 0.13, x, 0.91, 2.28);
  }
  box(wing, rail, 9, 0.92, 0.08, 0, 3.65, 3.02);
  box(wing, cream, 9, 0.24, 1.1, 0, 3.41, 2.6);
  water(a, -0.74, 3.01, 8.8, 6.82, -0.02);
  for (const x of [-0.28, 1.04]) chair(a, x, -1.61);
  box(a, granite, 3.05, 3.3, 7.5, -6.77, 0, 1);
  arch(local(a, -5.22, 0, 1, Math.PI / 2), 0, 0, 0, 5, 3.02, false, cream, granite);
  box(a, linen, 1, 0.52, 4, -5.18, 0, 1);
  for (let i = 0; i < 13; i++) box(a, walnut, 3.9, 0.17, 0.13, -6.44, 3.31, -2.6 + i * 0.59);
  for (const s of [-1, 1]) {
    box(g, cream, 0.16, 2.05, 23.69, s * 9.8, 0, 0);
    box(g, hedge, 19.58, 1.43, 0.64, 0, 0, s * 11.42);
    for (let i = 0; i < 6; i++) planting(g, s * (4.7 + i * 0.79), 6.94, 0.93);
  }
  box(g, paving, 4.56, 0.08, 2.51, -4, 0, -10.13);
  arch(local(g, -4, 0, -8.83, Math.PI), 0, 0, 0, 3.54, 3.31, false, teak, walnut);
  palms(g, [
    [-7.33, 7.7, 5.72],
    [7.9, 8.28, 6.8],
    [-8.7, -6, 7],
  ]);
}
// Approximate staggered rows from aerial photography, with the central villa facing the camera.
export function lamaiCourt(g: T.Group) {
  box(g, stone, 105, 0.33, 86, 0, -0.36, 0);
  for (let row = -1; row <= 1; row++)
    for (let col = -2; col <= 2; col++)
      courtyard(local(g, col * 20 + row * 1.72, 0, row * 31, row === -1 ? Math.PI : 0));
}
