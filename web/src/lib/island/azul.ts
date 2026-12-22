import * as T from "three";
import {
  box,
  mesh,
  finish,
  surface,
  white,
  teak,
  coal,
  stone,
  sphere,
  leaf,
  hedge,
  ash,
  paving,
  rail,
  pool,
  water,
  chair,
} from "./architecture";
import { palms } from "./astra";
import { table } from "./estates";
import { local, guard, lounge, room, glow, pane, garden } from "./fiveIslands";

const basalt = finish("#66615b"),
  boulder = finish("#b89d82"),
  tiles = finish("#95847b"),
  scarlet = finish("#c51d38"),
  blue = finish("#31bfc6", 0.18, 0.18);
basalt.map = surface((x, y) => {
  // Irregular mortared stone courses on the catch basin.
  const row = Math.floor(y / 16);
  const u = x + Math.round(17 * Math.sin(row * 4));
  const v =
    (u % 8 === 0 || y % 16 === 0 ? 96 : 196) +
    40 * Math.sin(Math.floor(u / 8) * 7 + row * 23) +
    24 * Math.sin(x * 22 + y * 71);
  return [v, v, v];
});
tiles.map = surface((x, y) => {
  const v =
    (y % 9 === 0 || (x + Math.floor(y / 9) * 5) % 14 === 0 ? 112 : 191) +
    34 * Math.cos(Math.floor(x / 14) * 7 + Math.floor(y / 9) * 13);
  return [v, v, v];
});
boulder.map = surface((x, y) => {
  const v = 187 + 28 * Math.sin(x * 16 + y * 45) + 14 * Math.sin(x * 0.23 + y * 0.17);
  return [v, v, v];
});
blue.map = pool.map;
function rock(g: T.Group, x: number, y: number, z: number, r: number) {
  const m = mesh(g, sphere, boulder, x, y, z);
  m.scale.set(r * 1.27, r, r * 0.93);
  m.rotation.set(0.38, x, 0.18);
}
function canopy(g: T.Group, x: number, z: number, w: number, d: number, tilt: number) {
  const roof = local(g, x, 4.13, z);
  roof.rotation.z = tilt;
  box(roof, teak, w, 0.15, d, 0, -0.15, 0);
  box(roof, coal, w + 0.09, 0.13, d + 0.09, 0, 0, 0);
  box(roof, tiles, w, 0.08, d, 0, 0.13, 0);
  for (const side of [-1, 1])
    for (const end of [-1, 1]) {
      const px = side * (w / 2 - 0.94);
      box(g, coal, 0.12, 4.04 + tilt * px, 0.12, x + px, 0, z + end * (d / 2 - 1));
    }
}
function umbrella(g: T.Group, x: number, z: number, red = false) {
  box(g, teak, 0.06, 2.64, 0.06, x, 0, z);
  mesh(g, new T.ConeGeometry(1.62, 0.6, 8), red ? scarlet : ash, x, 2.45, z);
  for (let i = 0; i < 8; i++) {
    const rib = local(g, x, 2.53, z, (i * Math.PI) / 4);
    box(rib, teak, 0.035, 0.038, 1.7, 0, -0.17, 0.78).rotation.x = 0.36;
  }
}

// The aerial sets the relative roof spans. The three elevation drawings
// show the lower apartment, retaining walls, gate and hillside garage.
export function azul(g: T.Group) {
  const deck = local(g, 0, 5, 0);
  box(g, basalt, 29, 5.36, 15, 0, -0.51, -3.6);
  box(deck, paving, 29, 0.19, 15, 0, -0.19, -3.6);
  box(g, white, 9, 0.35, 11, -10.2, 4.65, 2.35);
  box(deck, paving, 9, 0.06, 11, -10.2, 0, 2.35);
  room(local(g, -10.21, 1.45, 6.68), 8.7, 3.2, 5.54, "sleep", white);
  box(g, basalt, 8.8, 2.04, 4.1, -10.18, -0.6, 4.8);
  room(local(deck, -10.1, 0.06, -3.3), 8.64, 3.4, 7.2, "kitchen", white);
  box(deck, pane, 0.06, 3.54, 7.5, -13.91, 0.04, 0.39).castShadow = false;
  lounge(deck, -10.29, 1.8);
  table(deck, -9.78, 0.07, -1.45, 3.4);
  guard(local(deck, -10.2, 0.07, 7.73), 8.87, 0);
  guard(local(deck, -14.59, 0.07, 3.65, Math.PI / 2), 8.15, 0);
  canopy(deck, -10.22, -1.43, 10.03, 17.66, 0.115);

  // Stepped suites, outdoor link and boulders tucked under the eaves.
  box(deck, white, 5.65, 3.29, 5.04, -3.61, 0, -8.56);
  box(deck, white, 5.92, 0.23, 5.68, -3.61, 3.29, -8.52);
  room(local(deck, 2.82, 0, -4.39), 8.28, 3.4, 6.54, "sleep", white);
  canopy(deck, 2.86, -7.59, 9.25, 7.86, -0.047);
  room(local(deck, 10.8, 0, 0.49), 7.36, 3.35, 6.54, "sleep", white);
  room(local(deck, 10.8, 0, -6.08), 7.36, 3.35, 4.92, "sleep", white);
  canopy(deck, 10.99, -4.3, 8.92, 12.53, -0.1);
  box(deck, teak, 6.46, 0.48, 0.26, -2.41, 2.82, -5.85);
  rock(deck, -0.66, 0.02, -2.87, 1.64);
  rock(deck, 7.26, 0.13, -1.91, 2.13);
  rock(deck, 6.61, -0.37, 3.28, 1.97);
  rock(deck, 7.82, -1.14, 5.45, 1.84);
  for (let i = 0; i < 4; i++) {
    const x = -3.63 + i * 1.41;
    chair(deck, x, 2.01);
    box(deck, scarlet, 0.7, 0.06, 0.37, x, 0.51, 1.7).rotation.x = 0.48;
  }
  umbrella(deck, -4.82, 1.29, true);
  umbrella(deck, 3.55, 0.37);
  for (const x of [2.71, 4.27]) chair(deck, x, 0.56);
  mesh(deck, new T.CylinderGeometry(1.16, 1.13, 0.45, 24), scarlet, 10.71, 0.25, 2.45);
  mesh(deck, sphere, coal, 10.71, 0.51, 2.45).scale.set(0.97, 0.16, 0.97);

  // 48 m² upper water surface above a stone-clad overflow reservoir.
  box(g, basalt, 14.08, 4.74, 5.82, 0.35, -1.14, 6.3);
  water(g, 0.35, 6.35, 13.67, 5.34, 3.6, basalt);
  box(g, basalt, 12, 1.27, 4, 0, 3.71, 5.89);
  box(deck, blue, 12, 0.12, 4, 0, -0.06, 5.89);
  box(deck, pool, 12, 1.25, 0.08, 0, -1.19, 7.88);
  box(deck, rail, 12, 1.31, 0.06, 0, -1.24, 7.96);
  for (let i = 0; i < 4; i++) box(deck, rail, 1.74, 0.04, 0.38, 3.49, 0.043 - i * 0.004, 4.14 + i * 0.42);
  box(deck, stone, 1.06, 0.1, 2.14, -5.51, 0.04, 4.93);
  for (let i = 0; i < 4; i++) box(deck, glow, 0.11, 0.11, 0.06, -4.62 + i * 3.08, -0.71, 7.94);

  // Rock garden, footpath and the open timber sala beside the main pavilion.
  const sala = local(g, -17.41, 3.4, -2);
  box(sala, teak, 4.6, 0.24, 4.3, 0, -0.24, 0);
  for (const x of [-1.97, 1.97]) for (const z of [-1.82, 1.82]) box(sala, teak, 0.16, 2.6, 0.16, x, 0, z);
  mesh(sala, new T.ConeGeometry(3.84, 1.61, 4), tiles, 0, 3.3, 0).rotation.y = Math.PI / 4;
  lounge(sala, 0, -1.26);
  for (let i = 0; i < 11; i++) box(g, ash, 0.27, 0.16, 1.52, -17.4 + i * 0.26, 3.27 + i * 0.15, -4.05);
  box(g, basalt, 4.63, 4, 4.37, -17.41, -0.76, -2);
  const trees = local(g, 0, -0.45, 0);
  palms(trees, [
    [-15, 7, 10],
    [-16.4, 6, 8.3],
    [14.96, 3.1, 10.2],
    [16, -6, 7.83],
    [-17, -9, 8.6],
  ]);
  const courtyard = local(deck, 0, -0.14, 0);
  palms(courtyard, [
    [-5.27, 4.88, 3.27],
    [5.92, 2.21, 3.74],
  ]);
  garden(deck, [
    [-1, -2, 1.05],
    [6.13, -0.63, 0.86],
    [6.15, 2.04, 1.12],
    [-5.21, 4.91, 0.49],
  ]);
  // Follow the bend in the road below the retaining wall.
  for (let i = -26; i <= 26; i++) {
    const z = 14.32 - 0.004 * i * i;
    box(g, stone, 1.12, 0.18, 4.65, i, -0.33, z).rotation.y = Math.atan(0.008 * i);
    if (i % 2 === 0) box(g, ash, 2.07, 0.14, 0.21, i, -0.18, z + 2.24).rotation.y = Math.atan(0.008 * i);
  }
  garden(
    g,
    Array.from({ length: 55 }, (_, i) => [
      i - 27,
      17.55 - 0.004 * (i - 27) ** 2,
      0.94 + 0.57 * Math.cos(i * 2),
    ]),
  );
  garden(
    g,
    Array.from({ length: 37 }, (_, i) => [
      i * 0.86 - 13,
      10.61 + 0.43 * Math.sin(i),
      0.9 + 0.51 * Math.cos(i * 3),
    ]),
  );
  const upper = local(g, 0, 4, -13.3);
  garden(
    upper,
    Array.from({ length: 39 }, (_, i) => [i - 20, -1 + Math.sin(i), 1.82 + 0.66 * Math.cos(i * 2)]),
  );
  palms(upper, [
    [-14, -3, 6],
    [-9, -2, 5],
    [2, -4, 8],
    [15, -1, 5],
  ]);
  for (const side of [-1, 1])
    garden(
      g,
      Array.from({ length: 14 }, (_, i) => [
        side * (23.4 + Math.sin(i) * 1.9),
        i * 1.56 - 9,
        2.3 + 0.66 * Math.sin(i),
      ]),
    );
  for (const x of [-3.1, -1.31]) {
    box(deck, pane, 1.7, 2.78, 0.08, x, 0, -5.978).castShadow = false;
    box(deck, teak, 0.12, 2.8, 0.13, x + 0.82, 0, -5.92);
  }
  box(deck, teak, 3.52, 2.78, 0.1, -2.2, 0, -6.014);
  box(g, basalt, 6.59, 3.32, 5.6, -17, -0.29, 8.93);
  box(g, coal, 5.71, 2.59, 0.14, -17, -0.18, 11.76);
  for (let i = 0; i < 12; i++) box(g, teak, 5.61, 0.09, 0.06, -17, 0.02 + i * 0.19, 11.86);
  for (let i = 0; i < 35; i++) {
    const x = -13 + i * 0.88;
    rock(g, x, -0.45, 9.9 + 0.55 * Math.sin(i), 0.47 + 0.61 * Math.cos(i) ** 2);
  }
  for (const side of [-1, 1])
    for (let i = 0; i < 17; i++) {
      const z = 7 - i * 1.1;
      if (side < 0 && z < 1 && z > -5) continue;
      mesh(g, sphere, i % 2 ? hedge : leaf, side * (15 + Math.sin(i)), 0.81, z).scale.set(
        1.86,
        2.43 + 0.67 * Math.sin(i),
        1.69,
      );
    }
}
