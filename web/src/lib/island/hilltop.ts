import * as T from "three";
import {
  box,
  mesh,
  sphere,
  finish,
  white,
  ash,
  teak,
  coal,
  stone,
  linen,
  hedge,
  rail,
  pool,
  water,
  chair,
  paving,
} from "./architecture";
import { local, room, lounge, guard, garden, pane, glow, boards, parasol } from "./fiveIslands";
import { palms } from "./astra";

const red = finish("#b63130"),
  steel = finish("#293137"),
  felt = finish("#367882");
function row(
  g: T.Group,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  uses: ("sleep" | "living" | "dining" | "kitchen")[],
  h = 3.2,
) {
  const step = w / uses.length;
  uses.forEach((use, i) =>
    room(local(g, x + step * (i + 0.5 - uses.length / 2), y, z), step, h, d, use, white),
  );
}
function gardenEdge(g: T.Group, r: number, z: number) {
  garden(
    g,
    Array.from({ length: 32 }, (_, i) => [
      r * (i % 2 ? 1 : -1) + Math.cos(i) * 0.43,
      z - i * 0.69,
      0.72 + 0.41 * Math.cos(i * 3),
    ]),
  );
  palms(g, [
    [-r, z - 3, 6],
    [r, z - 1, 7],
    [-r + 2, z - 14, 9],
    [r - 2, z - 15, 8],
  ]);
}
// STK's lower floor hangs above an exposed steel frame. The pool is inset
// between two terraces, with the sheltered seating on the right in photo 2.
export function wraparound(g: T.Group) {
  for (const x of [-11, -7, -3, 3, 7, 11])
    for (const z of [-6, 1, 5.6]) {
      box(g, steel, 0.3, 4.1, 0.3, x, -0.4, z);
      if (x === -11) box(g, steel, 22, 0.33, 0.31, 0, 1.36, z);
    }
  box(g, graniteBase, 16, 4.2, 6, 0, -0.42, -4.16);
  box(g, white, 24, 0.36, 13, 0, 3.42, -0.5);
  row(g, 0, 3.78, 4.51, 23.8, 8.8, ["sleep", "sleep", "sleep", "sleep"]);
  guard(local(g, 0, 3.76, 5.87), 23.8, 0);
  for (const x of [-11.86, -6, 6, 11.86]) box(g, white, 0.24, 3.25, 1.46, x, 3.78, 5.23);
  box(g, white, 24.6, 0.47, 13.6, 0, 6.98, -0.42);
  box(g, paving, 24.6, 0.08, 13.6, 0, 7.45, -0.42);
  row(g, 0, 7.53, 0.96, 20.7, 7.78, ["dining", "living", "kitchen"], 3.84);
  box(g, white, 22.85, 0.27, 9.39, 0, 11.37, -2.85);
  box(g, steel, 7.7, 0.8, 0.2, 0, 10.57, 1.01);
  for (const x of [-3.74, 3.74]) box(g, steel, 0.29, 3.69, 0.34, x, 7.53, 1.04);
  box(g, white, 9, 1.1, 5.48, 0, 6.39, 4.21);
  water(g, 0, 4.22, 8.81, 5.21, 7.51);
  box(g, pool, 8.82, 0.81, 0.068, 0, 6.83, 6.97);
  for (const s of [-1, 1]) {
    guard(local(g, s * 8.42, 7.53, 6.29), 7.64, 0);
    guard(local(g, s * 12.19, 7.53, 0, Math.PI / 2), 12.6, 0);
    for (let i = 0; i < 3; i++) box(g, red, 0.52, 0.48, 0.24, s * (6.3 + i * 1.44), 7.99, 2.2);
    lounge(local(g, 0, 7.53, 0), s * 8, 2.51);
  }
  box(g, white, 5.74, 0.16, 5.6, 9.38, 10.72, 3.35);
  for (const x of [6.85, 11.93]) box(g, steel, 0.11, 3.23, 0.11, x, 7.53, 5.94);
  parasol(local(g, 0, 7.53, 0), -9.45, 4.77);
  for (let i = 0; i < 12; i++) {
    const m = mesh(g, sphere, stone, -11 + i * 2, 0.08, 3 + Math.sin(i) * 1.4);
    m.scale.set(1.93, 1.84 + Math.cos(i), 1.91);
  }
  garden(
    g,
    Array.from({ length: 33 }, (_, i) => [
      -13 + i * 0.81,
      6.4 + 0.49 * Math.sin(i),
      0.8 + 0.42 * Math.cos(i),
    ]),
  );
  gardenEdge(g, 13.7, 5);
}
const graniteBase = finish("#7d766b");

// Choeng Mon: west return and two recessed gallery levels above a lawn.
export function california(g: T.Group) {
  box(g, hedge, 30, 0.26, 27, 0, -0.27, 1);
  for (let i = 0; i < 3; i++) {
    const y = i * 3.65;
    box(g, white, 26, 0.45, 11.7, 0, y, -3.72);
    row(g, 2, y + 0.45, -0.24, 21.9, 8.7, i ? ["sleep", "sleep", "sleep"] : ["living", "dining", "living"]);
    row(g, -10.95, y + 0.45, -0.24, 4.08, 8.7, ["sleep"]);
    const wing = local(g, -9.02, y + 0.45, 0.02, Math.PI / 2);
    room(wing, 6.8, 3.2, 4, "sleep", white);
    box(g, white, 5.56, 0.45, 6.94, -10.23, y, 0.82);
    if (i) {
      guard(local(g, 2, y + 0.45, 1.99), 21.9, 0);
      guard(local(g, -10.23, y + 0.45, 4.21), 5.5, 0);
      box(g, stone, 1.58, 3.2, 0.36, -4.15, y + 0.45, 0.01);
    }
  }
  box(g, white, 26.85, 0.46, 12.17, 0, 10.95, -3.67);
  box(g, white, 6.21, 0.54, 7.83, -10.29, 10.95, 0.7);
  box(g, ash, 24.88, 0.07, 10.6, 0, 11.41, -3.67);
  box(g, paving, 26, 0.42, 6.84, 0, 0, 5.55);
  water(g, 1.12, 6.18, 18.92, 4.98, 0.41);
  for (let i = 0; i < 5; i++) chair(g, -5 + i * 3.24, 10.92, 0.02);
  for (let i = 0; i < 4; i++) box(g, white, 2.26, 0.1 * (4 - i), 0.41, -10.5, 0, 9.06 + i * 0.41);
  box(g, white, 1.24, 3.1, 0.2, -9.2, 0.4, 4.18);
  box(g, felt, 2.8, 0.16, 1.44, 8.8, 1.3, -4.35);
  for (const s of [-1, 1])
    for (const t of [-1, 1]) box(g, coal, 0.1, 0.85, 0.1, 8.8 + s * 1.2, 0.45, -4.35 + t * 0.57);
  gardenEdge(g, 14, 10);
  palms(g, [
    [-11, 6, 6.7],
    [-12, 7, 7.7],
    [-10, 5.4, 6.1],
  ]);
}

// Villa Teal. A narrow central pier carries the projecting pool, separate
// from the dark stone plinth and the angled, glass-ended garden wing.
export function floatingPool(g: T.Group) {
  box(g, hedge, 49, 0.27, 34, 0, -0.28, 1);
  garden(
    g,
    Array.from({ length: 38 }, (_, i) => [
      -24 + i * 1.3,
      17.5 + 0.59 * Math.sin(i),
      0.83 + 0.43 * Math.cos(i),
    ]),
  );
  box(g, graniteBase, 27, 1.78, 13, 4, -0.34, -2);
  row(g, 4, 1.44, 3.78, 26.6, 10.5, ["sleep", "sleep", "sleep", "sleep"]);
  box(g, ash, 29, 0.42, 17, 4, 4.64, -2);
  box(g, paving, 29, 0.09, 17, 4, 5.06, -2);
  row(g, 1, 5.15, 0.36, 14, 9.6, ["living", "dining"], 4.9);
  row(g, 12.46, 5.15, -1, 8.68, 7.45, ["sleep"]);
  const roof = box(g, steel, 16.3, 0.28, 11.6, 1, 10.1, -4.2);
  roof.rotation.x = -0.078;
  box(g, steel, 9.76, 0.23, 9.47, 13, 8.35, -4.62);
  for (let i = 0; i <= 8; i++) box(g, steel, 0.075, 5.32, 0.09, -6 + i * 1.75, 5.15, 0.49);
  box(g, pane, 14, 0.54, 0.08, 1, 10.05, 0.43);
  box(g, steel, 14, 0.09, 0.1, 1, 8.58, 0.43);
  for (const x of [14.2, 18.34]) for (const z of [-0.92, 3.5]) box(g, steel, 0.09, 3.18, 0.09, x, 5.15, z);
  box(g, pane, 4.12, 3.13, 0.07, 16.27, 5.15, 3.51);
  box(g, pane, 0.06, 3.13, 4.48, 18.36, 5.15, 1.29);
  mesh(g, sphere, white, 16.23, 5.54, 1.28).scale.set(1.25, 0.43, 0.64);
  box(g, steel, 4.7, 0.18, 4.92, 16.3, 8.33, 1.3);
  for (let i = 0; i < 9; i++)
    mesh(g, sphere, stone, -19 + i * 2, 0.1, 7.3 + Math.cos(i)).scale.set(
      1.8,
      1.23 + 0.48 * Math.sin(i),
      1.35,
    );
  box(g, steel, 1.45, 4.21, 6, 7, -0.35, 10);
  box(g, graniteBase, 10.6, 1.21, 12, 7, 3.16, 10.2);
  box(g, white, 10.63, 0.13, 12, 7, 4.37, 10.2);
  box(g, pool, 9.9, 0.79, 11.2, 7, 4.49, 10.49);
  for (const s of [-1, 1]) box(g, rail, 0.07, 0.92, 11.2, 7 + s * 4.99, 4.42, 10.49);
  box(g, rail, 10, 0.93, 0.06, 7, 4.42, 16.13);
  box(g, boards, 2.23, 0.19, 3.4, 7, 5.17, 6.35);
  for (let i = 0; i < 3; i++) chair(g, -3.6 + i * 1.53, 3.07, 5.15);
  guard(local(g, -3.84, 5.15, 6.32), 10.6, 0);
  guard(local(g, 15.36, 5.15, 6.32), 6, 0);
  const wing = local(g, -15, 0, -1.9, -0.37);
  box(wing, graniteBase, 12.32, 1.78, 15, 0, -0.34, 0);
  row(wing, 0, 1.44, 7.45, 12.2, 14.8, ["living", "sleep"]);
  box(wing, white, 13.5, 0.51, 16.7, 0, 4.64, 0);
  row(wing, 0, 5.15, -1.9, 12.3, 5.2, ["kitchen", "living"]);
  box(wing, steel, 13.8, 0.24, 7.1, 0, 8.35, -4.5);
  box(wing, hedge, 5, 0.1, 4.45, -3.5, 5.15, 1.25);
  parasol(local(wing, 0, 5.15, 0), 2.94, 2.3);
  lounge(local(wing, 0, 5.15, 0), 2.43, 3.66);
  guard(local(wing, 0, 5.15, 8.15), 13.25, 0);
  box(g, white, 5, 0.36, 5, -9, 4.79, -3);
  gardenEdge(g, 23, 9);
  palms(g, [
    [19.4, 6.7, 9],
    [-21, -8, 8],
  ]);
}
