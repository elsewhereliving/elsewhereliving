import * as T from "three";
import {
  box,
  mesh,
  sphere,
  finish,
  rail,
  teak,
  stone,
  ash,
  linen,
  coal,
  leaf,
  hedge,
  paving,
  chair,
  water,
} from "./architecture";
import { grass, table, guard, room, walnut, pitched } from "./estates";
import { palms } from "./astra";

// Pacific Noma pp.14–22. Trace roof centres in plan space, correcting for
// the offset of the L-shaped roof from the middle of each private garden.
// Local +Z is down the brochure page, and yaw points towards the pool.
export const nomaPlots = [
  [289, 556, 180],
  [411, 556, 180],
  [531, 556, 180],
  [633, 529, -102],
  [611, 416, -102],
  [588, 300, -102],
  [566, 182, -102],
  [297, 419, -90],
  [382, 419, 90],
  [475, 419, 90],
  [301, 296, 180],
  [444, 293, -12],
  [434, 207, 168],
].map(([u, v, angle], i) => ({
  n: i + 1,
  x: (u - 442) * 0.2,
  z: (v - 366) * 0.2,
  yaw: T.MathUtils.degToRad(angle),
}));

const lamp = finish("#ffdf9b");
lamp.emissive.set("#ffbc64");
const pane = rail.clone();
pane.opacity = 0.17;
function living(g: T.Group) {
  box(g, paving, 13.56, 0.16, 6.8, -3.32, -0.11, -3.9);
  box(g, plaster, 13.6, 3.5, 0.2, -3.32, 0, -7.2);
  box(g, plaster, 0.2, 3.5, 6.8, -10, 0, -3.9);
  box(g, plaster, 0.18, 3.5, 6.8, 3.4, 0, -3.9);
  box(g, plaster, 13.65, 0.2, 6.91, -3.32, 3.3, -3.86);
  for (const x of [-9.86, -6.14, 3.22]) {
    box(g, walnut, 0.14, 3.4, 0.14, x, 0, -0.52);
    for (let k = 0; k < 3; k++)
      box(g, pane, 0.71, 3.23, 0.03, x + (x > 0 ? -1 : 1) * (0.38 + k * 0.1), 0.06, -0.56 - k * 0.08);
  }
  box(g, teak, 1, 1, 5.7, -9.36, 0, -3.96);
  box(g, stone, 1.23, 1, 3.58, -7.55, 0, -3.72);
  box(g, walnut, 1.26, 0.08, 3.61, -7.55, 1, -3.72);
  const dining = new T.Group();
  dining.position.set(-4.4, 0.04, -3.67);
  dining.rotation.y = Math.PI / 2;
  g.add(dining);
  table(dining, 0, 0, 0, 3.2);
  for (const z of [-2.6, -3.7, -4.8]) {
    box(g, coal, 0.025, 1, 0.025, -4.4, 2.34, z);
    mesh(g, sphere, lamp, -4.4, 2.31, z).scale.set(0.41, 0.29, 0.41);
  }
  box(g, linen, 1.05, 0.52, 3.5, -0.81, 0.06, -3.2);
  box(g, linen, 0.25, 0.88, 3.55, -1.32, 0.06, -3.2);
  box(g, teak, 1.17, 0.38, 1.9, 1, 0.08, -3.23);
  box(g, coal, 0.12, 1.47, 2.56, 3.23, 0.8, -3.3);
}
const plaster = finish("#e3d0b6"),
  road = finish("#81776c"),
  timber = finish("#bd8b5e");
function villa(g: T.Group) {
  // Lower living room and bedroom, upper suites and projecting office.
  box(g, grass, 22.35, 0.28, 16.5, 0, -0.29, 0);
  box(g, paving, 20.5, 0.17, 10.4, 0, -0.17, -2.05);
  living(g);
  room(g, 6.89, 0, -0.5, 6.61, 6.75, plaster, 3.5);
  for (const [x, w] of [
    [-3.6, 4.6],
    [1.42, 5.2],
    [7.06, 5.8],
  ])
    room(g, x, 3.5, -0.52, w, 6.74, plaster, 3.55);
  room(g, -8.06, 3.5, 3.55, 3.95, 10.87, plaster, 3.55);
  box(g, timber, 16.3, 0.2, 1.89, 2.05, 3.35, 0.26);
  guard(g, 2.05, 3.55, 1.22, 16.25);
  for (const x of [-1.25, 4.07, 10.01]) {
    box(g, teak, 0.16, 3.65, 1.72, x, 3.5, 0.25);
    box(g, stone, 0.82, 0.47, 0.58, x, 3.5, 1.03);
    for (let i = 0; i < 6; i++)
      mesh(
        g,
        sphere,
        i % 2 ? leaf : hedge,
        x + 0.28 * Math.sin(i * 4),
        3.92 + 0.33 * Math.cos(i),
        1.11,
      ).scale.set(0.34, 0.67, 0.42);
  }
  pitched(g, 0, -3.94, 21.35, 8.62);
  pitched(g, -8.06, -1.87, 12.82, 5.26, true);
  // Shaded BBQ and outdoor dining under the office.
  box(g, paving, 5.82, 0.22, 4.1, -7.36, -0.22, 2.72);
  box(g, stone, 1.03, 1, 4.21, -9.55, 0, 1.9);
  box(g, coal, 0.86, 0.07, 1.38, -9.52, 1, 2.61);
  for (let j = 0; j < 12; j++) box(g, walnut, 0.075, 3.4, 0.09, -10.04, 0, 0.05 + j * 0.29);
  for (const x of [-9.94, -6.17]) box(g, teak, 0.15, 3.5, 0.15, x, 0, 3.56);
  box(g, linen, 3.13, 0.42, 0.24, -2.77, 0.44, 0.62);
  const dining = new T.Group();
  dining.position.set(-7.48, 0, 1.76);
  dining.rotation.y = Math.PI / 2;
  g.add(dining);
  table(dining, 0, 0, 0, 2.82);
  water(g, 1.35, 4.98, 11, 4.2);
  box(g, rail, 11, 0.38, 0.065, 1.35, -0.23, 7.13);
  for (const x of [1.1, 2.53, 4.37, 5.8]) chair(g, x, 1.28);
  box(g, linen, 3.13, 0.47, 1.22, -2.77, 0, 1.05);
  box(g, teak, 2.32, 0.38, 0.86, -2.77, 0, 2.18);
  box(g, stone, 3.65, 0.11, 4.83, -9.24, -0.12, 5.85);
  for (const s of [-1, 1]) {
    box(g, plaster, 0.14, 1.52, 16.27, 11.11 * s, -0.3, 0);
    for (let k = 0; k < 23; k++)
      mesh(g, sphere, k % 3 ? leaf : hedge, s * 10.76, 0.83, -7.7 + k * 0.69).scale.set(
        0.48,
        0.51 + 0.42 * Math.cos(k * 3) ** 2,
        0.54,
      );
  }
  palms(g, [
    [8.44, 4.69, 5.4],
    [9.25, 6.74, 4.6],
    [-5.42, 6.82, 5.2],
  ]);
}
export function noma(g: T.Group) {
  const routes = [
    [
      [-64, 2],
      [-43, 2],
      [-43, -24],
      [-11, -39],
      [28, -54],
    ],
    [
      [-43, 2],
      [-43, 54],
    ],
    [
      [-43, -3],
      [16, -3],
      [22, 24],
      [-43, 24],
    ],
    [
      [16, -3],
      [11, -25],
    ],
  ];
  for (const path of routes)
    for (let i = 1; i < path.length; i++) {
      const [a, b] = path[i - 1],
        [x, z] = path[i];
      box(g, road, 4.2, 0.23, Math.hypot(x - a, z - b) + 1.6, (x + a) / 2, -0.37, (z + b) / 2).rotation.y =
        Math.atan2(x - a, z - b);
    }
  for (const s of [-1, 1]) box(g, stone, 1.18, 2.5, 1.1, -57, -0.36, 2 + s * 2.45);
  box(g, walnut, 1.3, 0.36, 6.6, -57, 2.14, 2);
  for (const p of nomaPlots) {
    const home = new T.Group();
    home.name = "Villa " + p.n;
    home.position.set(p.x, 0, p.z);
    home.rotation.y = p.yaw;
    g.add(home);
    villa(home);
  }
  // Keep the loop and villa entrances open between planted plots.
  const trees: number[][] = [];
  for (let i = 0; i < 620; i++) {
    const x = 55 * Math.sin(i * 17.725),
      z = 51 * Math.cos(i * 4.329);
    if (
      nomaPlots.some((p) => {
        const dx = x - p.x,
          dz = z - p.z,
          c = Math.cos(p.yaw),
          s = Math.sin(p.yaw);
        return Math.abs(dx * c - dz * s) < 12.2 && Math.abs(dx * s + dz * c) < 9.3;
      })
    )
      continue;
    if (
      routes.some((path) =>
        path.slice(1).some(([a, b], i) => {
          const u = path[i][0] - a,
            v = path[i][1] - b,
            t = T.MathUtils.clamp(((x - a) * u + (z - b) * v) / (u * u + v * v), 0, 1);
          return Math.hypot(x - a - u * t, z - b - v * t) < 3.8;
        }),
      )
    )
      continue;
    if (i % 3 === 0) trees.push([x, z, 5 + 3 * Math.sin(i) ** 2]);
    mesh(g, sphere, i % 2 ? leaf : hedge, x, 0.87, z).scale.set(1.82, 1.52 + Math.sin(i), 1.77);
  }
  palms(g, trees);
}
