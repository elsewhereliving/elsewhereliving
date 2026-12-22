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
import { table } from "./estates";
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
export function california(root: T.Group) {
  // The front lawn caps the garage. Leave its right-hand bay open to the drive.
  const g = local(root, 0, 4.2, 0);
  box(root, stone, 30, 4.18, 16, 0, -0.34, -4.5);
  box(root, stone, 22, 4.18, 11, -4, -0.34, 9);
  box(root, white, 30, 0.38, 27, 0, 3.58, 1);
  box(root, white, 0.44, 3.98, 11, 14.78, -0.36, 9);
  box(root, paving, 8, 0.36, 11, 11, -0.33, 9);
  box(root, ash, 32, 0.34, 6, 0, -0.34, 17.5);
  for (const x of [7.4, 10.8, 14.2]) box(root, white, 0.1, 0.02, 7, x, 0.035, 10.5);
  for (const x of [9, 12.5]) {
    box(root, glow, 0.22, 0.055, 5, x, 3.51, 10);
    box(root, coal, 1.95, 0.16, 0.28, x, 0.03, 7.6);
  }
  for (const x of [-14, -10, -6, -2, 2, 6]) box(root, glow, 0.26, 0.12, 0.1, x, 2.86, 14.54);
  for (let i = 0; i < 24; i++) {
    const top = 4.2 - i * 0.175,
      z = 6.3 + i * 0.35;
    box(root, stone, 2.5, top + 0.33, 0.35, -16.3, -0.33, z);
    box(root, glow, 2.15, 0.046, 0.04, -16.3, top - 0.09, z + 0.18);
  }
  box(root, white, 2.6, 4.5, 3, -16.3, -0.36, 4.65);
  box(root, paving, 3, 0.34, 6, -17.5, -0.34, 17.5);
  guard(local(g, 0, 0, 14.44), 29.8, 0);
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

// Villa Teal's main pavilion is one continuous room. The sliding doors
// stack at the outer edges, leaving the middle of the terrace open.
function tealSalon(parent: T.Group) {
  const g = local(parent, 1, 5.15, 0.36);
  box(g, white, 14, 0.08, 9.6, 0, -0.07, -4.8);
  box(g, white, 14, 4.51, 0.18, 0, 0, -9.5);
  for (const side of [-1, 1]) {
    box(g, white, 0.19, 4.5, 9.6, side * 6.91, 0, -4.8);
    box(g, pane, 2.4, 3.4, 0.045, side * 5.78, 0, 0.02).castShadow = false;
    box(g, steel, 0.09, 5.28, 0.12, side * 6.96, 0, 0.09);
    box(g, steel, 0.05, 3.42, 0.08, side * 4.58, 0, 0.07);
    box(g, linen, 0.36, 3.4, 0.29, side * 6.61, 0, -0.25);
  }
  box(g, steel, 14, 0.09, 0.13, 0, 3.43, 0.07);
  box(g, pane, 13.96, 1.86, 0.05, 0, 3.48, 0.05).castShadow = false;
  for (let i = -3; i <= 3; i++) box(g, steel, 0.055, 1.85, 0.08, i * 1.75, 3.47, 0.08);
  box(g, white, 14, 0.12, 10, 0, 4.81, -4.48).rotation.x = -0.078;
  box(g, glow, 13.45, 0.055, 0.06, 0, 4.43, -8.98);
  table(g, 3.42, 0.01, -3.51, 4.2);
  box(g, teak, 5.8, 1.02, 0.72, 3.55, 0, -8.96);
  box(g, coal, 5.93, 0.08, 0.85, 3.55, 1.02, -8.96);

  for (const side of [-1, 1]) {
    const couch = local(g, -3.35 + side * 1.82, 0.01, -3.67, (-side * Math.PI) / 2);
    for (let j = -1; j <= 1; j++) {
      box(couch, tealLeather, 1.04, 0.46, 1.02, j * 1.06, 0, 0);
      box(couch, tealLeather, 1.04, 0.52, 0.27, j * 1.06, 0.44, -0.38).rotation.x = -0.13;
      if (j) box(couch, linen, 0.53, 0.47, 0.2, j * 1.16, 0.48, -0.15).rotation.z = j * 0.27;
    }
  }
  box(g, teak, 1.39, 0.4, 2.16, -3.35, 0, -3.67);
  box(g, coal, 2.7, 0.19, 0.54, -3.35, 0.01, -7.11);
  box(g, coal, 0.19, 0.3, 0.13, -3.35, 0.2, -7.11);
  box(g, coal, 2.51, 1.43, 0.09, -3.35, 0.49, -7.11);
}
const tealLeather = finish("#965d3c");

// The angled wing has an eight-metre glass bedroom frontage under
// the open roof terrace, with the dressing area toward the garden.
function kingWing(wing: T.Group) {
  box(wing, graniteBase, 12.32, 0.98, 15, 0, -0.34, 0);
  const suite = local(wing, 0, 0.64, 0);
  box(suite, white, 12.32, 0.14, 15, 0, -0.13, 0);
  box(suite, white, 12.32, 4, 0.19, 0, 0, -7.41);
  box(suite, white, 0.22, 4, 11.8, -6.05, 0, -1.56);
  box(suite, graniteBase, 0.23, 4, 15, 6.05, 0, 0);
  box(suite, pane, 12, 3.97, 0.051, 0, 0.01, 7.4).castShadow = false;
  box(suite, pane, 0.06, 3.98, 3.18, -6.05, 0, 5.87).castShadow = false;
  for (const x of [-6, -4, -2, 0, 2, 4, 6]) box(suite, steel, 0.078, 4, 0.09, x, 0, 7.43);
  box(suite, steel, 12, 0.084, 0.09, 0, 3.13, 7.43);
  for (const x of [-5.69, 1.76, 5.76]) {
    box(suite, linen, 0.44, 3.9, 0.26, x, 0.02, 7.19);
    box(suite, red, 0.07, 3.86, 0.07, x - 0.22, 0.04, 7.04);
  }
  // Raised marble surround with three broad steps to the lower bed area.
  box(suite, white, 12, 0.51, 7.42, 0, 0, -3.71);
  box(suite, white, 3.9, 0.51, 7.35, 4, 0, 3.67);
  for (let i = 0; i < 3; i++) box(suite, ash, 7.97, 0.17 * (3 - i), 0.36, -1.97, 0, 0.18 + i * 0.36);
  box(suite, linen, 2.74, 0.34, 2.61, -2, 0.01, 3.81);
  box(suite, white, 2.8, 0.42, 0.23, -2, 0.14, 2.47);
  for (const x of [-2.66, -1.34]) box(suite, white, 1.15, 0.19, 0.66, x, 0.35, 2.95);
  box(suite, ash, 2.74, 0.055, 0.63, -2, 0.35, 4.52);
  lounge(local(suite, -2, 0.52, -4.39), 0, 0);
  for (let i = 0; i < 5; i++) box(suite, tealLeather, 0.61, 2.98, 0.55, 2.8 + i * 0.63, 0.52, -6.98);
  for (const side of [-1, 1]) {
    box(suite, white, 8, 0.28, 0.51, -2, 3.72, 3.75 + side * 3.15);
    box(suite, glow, 7.55, 0.045, 0.06, -2, 3.82, 3.75 + side * 2.88);
    box(suite, white, 0.48, 0.28, 6.3, -2 + side * 3.78, 3.72, 3.75);
  }
  box(wing, white, 13.5, 0.51, 16.7, 0, 4.64, 0);
  const deck = local(wing, 0, 5.15, 0);
  const side = local(deck, -3.12, 0, -2.76, Math.PI / 2);
  box(side, white, 6.55, 2.86, 0.18, 0, 0, -3.18);
  for (const s of [-1, 1]) box(side, white, 0.18, 2.86, 3.27, s * 3.21, 0, -1.62);
  box(side, teak, 5.96, 1.06, 0.65, 0, 0, -2.74);
  box(side, coal, 5.98, 0.08, 0.78, 0, 1.06, -2.74);
  box(side, white, 3.96, 0.97, 0.73, 0, 0, -0.84);
  box(side, coal, 4.08, 0.08, 0.87, 0, 0.97, -0.84);
  box(side, steel, 7.38, 0.22, 4.32, 0, 2.86, -1.46);
  box(side, glow, 5.91, 0.04, 0.09, 0, 2.78, -0.14);
  box(deck, hedge, 4.12, 0.08, 4.52, -3.17, 0, 3.44);
  for (const s of [-1, 1]) {
    guard(local(deck, 6.61 * s, 0, 0, Math.PI / 2), 16.4, 0);
    guard(deck, 13.25, 8.15 * s);
  }
  parasol(deck, 2.3, 1.4);
  lounge(deck, 2.51, 2.58);
  chair(deck, -4.02, 3.48, 0.08);
  chair(deck, -2.51, 3.48, 0.08);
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
  tealSalon(g);
  row(g, 12.46, 5.15, -1, 8.68, 7.45, ["sleep"]);
  const roof = box(g, steel, 16.3, 0.28, 11.6, 1, 10.1, -4.2);
  roof.rotation.x = -0.078;
  box(g, steel, 9.76, 0.23, 9.47, 13, 8.35, -4.62);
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
  kingWing(wing);
  box(g, white, 5, 0.36, 5, -9, 4.79, -3);
  gardenEdge(g, 24, 1);
  palms(g, [
    [19.4, 6.7, 9],
    [-21, -8, 8],
  ]);
}
