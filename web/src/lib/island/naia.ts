import * as T from "three";
import {
  beam,
  box,
  mesh,
  sphere,
  linen,
  teak,
  white,
  stone,
  coal,
  paving,
  water,
  hedge,
  deep,
  finish,
} from "./architecture";
import { room, local, guard, lounge, pane, boards, glow } from "./fiveIslands";
import { table, shade, grass, sand, walnut, sunbeds, palmPot, parasol } from "./estates";
import { palms } from "./astra";
import { naia, X, Z } from "./projects";
import type { Masterplan } from "./masterplans";

// Floor centres differ from the numbered roof labels on the brochure.
const gardenCentres = [
  [2542, 500],
  [2561, 1024],
  [2854, 529],
  [2880, 1024],
];
function collectionPlan(beach: boolean): Masterplan {
  return {
    plots: naia
      .filter((p) => p.type === (beach ? "beach" : "garden"))
      .map((p) => {
        return {
          n: String(p.n),
          title: (beach ? "Beach" : "Garden") + " villa " + p.n,
          id: beach ? "bang-por-beachfront-5bed-pool-villas" : "bang-por-beachside-4bed-garden-pool-villas",
          x: beach ? X([272, 531, 845, 1098][p.n - 1]) : X(gardenCentres[p.n - 13][1]),
          z: beach ? Z(1390) : Z(gardenCentres[p.n - 13][0]),
          y: 2,
          yaw: 0,
          turn: beach ? (p.n <= 2 ? 0.16 : -0.16) : p.n % 2 ? 0.25 : -0.25,
          radius: beach ? 33 : 14,
          rise: beach ? 32 : 29,
        };
      }),
    footprint: [65, 116],
    height(dx, dz, base, raw) {
      const c = Math.cos(3.08),
        s = Math.sin(3.08),
        u = dx * c - dz * s,
        v = dx * s + dz * c;
      // The coarse grid stays above sea level for about 210 m from the pin.
      // Blend back offshore so it cannot form a second beach across the view.
      const offshore = T.MathUtils.smoothstep(v, 52, 156);
      const shore = 54 + 0.52 * Math.sin(u * 0.18);
      return T.MathUtils.lerp(
        Math.max(-5, base - 0.23 - Math.max(0, v - shore) * 0.145),
        raw > 0 ? raw : -6,
        T.MathUtils.smoothstep(Math.max(Math.abs(u) - 43 - offshore * 126, -v - 61, v - 224), 0, 32),
      );
    },
    note: beach
      ? "Naïa · Select a Beachfront villa (1–4) or switch to Garden. Layout is approximate."
      : "Naïa · Select a Garden villa (13–16) or switch to Beachfront. Layout is approximate.",
  };
}
export const beachPlan = collectionPlan(true),
  gardenPlan = collectionPlan(false);
export function isNaia(plan?: Masterplan): plan is Masterplan {
  return plan === beachPlan || plan === gardenPlan;
}

const roofGreen = finish("#95aa66"),
  cushion = finish("#b66e47"),
  jade = finish("#305644");
function strip(
  g: T.Group,
  m: T.Material,
  u: number,
  v: number,
  a: number,
  b: number,
  w: number,
  y: number,
  h: number,
) {
  const dx = X(b) - X(v),
    dz = Z(a) - Z(u);
  box(g, m, w, h, Math.hypot(dx, dz), X((v + b) / 2), y, Z((u + a) / 2)).rotation.y = Math.atan2(dx, dz);
}
function roof(g: T.Group, w: number, d: number, h: number) {
  box(g, walnut, w + 0.48, 0.13, d + 0.48, 0, h, 0);
  box(g, white, w + 0.45, 0.16, d + 0.45, 0, h + 0.13, 0);
  box(g, roofGreen, w - 0.57, 0.1, d - 0.57, 0, h + 0.29, 0);
}
function kitchen(g: T.Group, w: number, d: number, h: number) {
  const back = -d / 2;
  box(g, teak, w, h, 0.18, 0, 0, back);
  box(g, jade, w - 0.2, 1.26, 0.1, 0, 1, back + 0.13);
  for (const y of [1, 1.61, 2.22]) {
    box(g, boards, w - 0.36, 0.07, 0.34, 0, y, back + 0.23);
    box(g, glow, w - 0.4, 0.03, 0.09, 0, y - 0.04, back + 0.35);
  }
  box(g, teak, w - 0.16, 0.93, 0.78, 0, 0, back + 0.45);
  box(g, jade, w * 0.62, 0.98, 0.88, 0, 0, back + 1.91);
  box(g, linen, w * 0.65, 0.08, 1, 0, 0.98, back + 1.91);
}
function dining(g: T.Group, w: number) {
  table(g, 0, 0, 0, w);
  for (const side of [-1, 1])
    for (const i of [-1, 0, 1]) {
      const x = i * w * 0.31;
      mesh(g, sphere, linen, x, 0.855, 0.32 * side).scale.set(0.16, 0.023, 0.16);
      mesh(g, sphere, jade, x + 0.21, 0.91, 0.22 * side).scale.set(0.052, 0.094, 0.052);
      box(g, cushion, 0.39, 0.26, 0.09, x, 0.68, side * 1.02);
    }
  mesh(g, sphere, sand, 0, 0.93, 0).scale.set(0.125, 0.19, 0.125);
  for (let i = -1; i <= 1; i++) mesh(g, sphere, hedge, 0.12 * i, 1.21, 0).scale.set(0.064, 0.19, 0.056);
}
function hall(g: T.Group, w: number, d: number) {
  const h = 3.55;
  box(g, linen, w, 0.18, d, 0, -0.18, 0);
  box(g, boards, w, 0.13, d, 0, h - 0.13, 0);
  for (const s of [-1, 1]) {
    box(g, pane, 0.05, h, d, (s * w) / 2, 0, 0);
    for (const f of [-0.49, 0, 0.49]) box(g, walnut, 0.14, h, 0.15, (s * w) / 2, 0, d * f);
    box(g, pane, w * 0.21, h, 0.06, s * w * 0.385, 0, d / 2);
    for (const f of [0.28, 0.38, 0.49]) box(g, walnut, 0.065, h, 0.1, s * w * f, 0, d / 2);
  }
  const long = d > w;
  if (long) {
    kitchen(g, w, d, h);
    lounge(local(g, 1.95, 0, -0.38, -Math.PI / 2), 0, 0);
    dining(local(g, 0, 0, d / 2 - 2.1), 3.3);
  } else {
    box(g, sand, w, h, 0.17, 0, 0, -d / 2);
    box(g, walnut, 3.11, 1.92, 0.16, 3.25, 0.72, -d / 2 + 0.17);
    box(g, coal, 2.74, 1.54, 0.11, 3.25, 0.91, -d / 2 + 0.28);
    box(g, teak, 3.62, 0.36, 0.47, 3.25, 0.21, -d / 2 + 0.38);
    kitchen(local(g, -w / 2 + 1.66, 0, 0, Math.PI / 2), d, 3.32, h);
    lounge(local(g, 3.57, 0, 0.84, Math.PI), 0, 0);
    dining(local(g, -0.65, 0, 0, Math.PI / 2), 2.7);
  }
  for (const i of [-1, 0, 1]) {
    const x = long ? i : -0.65,
      z = long ? d / 2 - 2.1 : i * 0.83;
    box(g, coal, 0.023, 1.36, 0.023, x, 2.14, z);
    mesh(g, sphere, boards, x, 2.09, z).scale.set(0.32, 0.35, 0.32);
    mesh(g, sphere, glow, x, 1.9, z).scale.set(0.19, 0.14, 0.19);
  }
}
function sala(g: T.Group, w: number, d: number) {
  shade(g, 0, 0, 0, w, d, walnut);
  box(g, stone, w - 0.24, 2.7, 0.24, 0, 0, -d / 2 + 0.14);
  box(g, teak, w - 0.4, 0.93, 0.82, 0, 0, -d / 2 + 0.6);
  box(g, linen, w - 0.3, 0.08, 0.86, 0, 0.93, -d / 2 + 0.6);
  box(g, coal, 1.06, 0.33, 0.68, -0.62, 1, -d / 2 + 0.58);
  dining(local(g, 0, 0, 0.65), w - 0.85);
  for (let j = 0; j < 8; j++) box(g, walnut, 0.032, 0.02, 0.5, -1 + j * 0.11, 1.34, -d / 2 + 0.59);
  for (const x of [-0.9, 0.9]) {
    box(g, coal, 0.024, 1, 0.024, x, 2.27, 0.6);
    mesh(g, sphere, boards, x, 2.2, 0.6).scale.set(0.27, 0.29, 0.27);
    mesh(g, sphere, glow, x, 2.05, 0.6).scale.set(0.155, 0.14, 0.155);
  }
}
function suite(g: T.Group, w: number, d: number, upper = true) {
  const y = upper ? 3.68 : 0;
  room(local(g, 0, y, d / 2 - 0.72), w, 3.35, d - 0.72, "sleep", sand);
  box(g, boards, w, 0.18, d, 0, y - 0.18, 0);
  if (upper) {
    guard(local(g, 0, y, d / 2 - 0.06), w, 0);
    palmPot(g, w / 2 - 0.61, y, d / 2 - 0.34, 0.66);
    roof(g, w, d, y + 3.35);
  }
}
function beach(g: T.Group, n: number) {
  // The outside homes have tandem bedroom blocks. The inner homes split either side of the entry.
  const outer = n === 1 || n === 4,
    side = n <= 2 ? 1 : -1;
  const centre = [270, 530, 845, 1096][n - 1];
  const home = local(g, X(centre), 0, Z(1390));
  home.scale.x = side;
  const deck = local(home, 0, 0, 0);
  if (n === 1) deck.rotation.y = -0.09;
  if (n === 2) deck.rotation.y = -0.04;
  box(deck, paving, 12.7, 0.19, 15.8, 0, -0.19, 0.1);
  const living = local(deck, -2.14, 0, 0.75);
  hall(living, 7.61, 10.27);
  roof(living, 7.95, 12.1, 3.55);
  sala(local(deck, 4.12, 0, -0.98), 4.05, 6.58);
  palmPot(deck, 5.39, 0, 4.57, 1.5);
  for (const j of [-1, 1]) {
    box(deck, teak, 0.1, 2.6, 0.1, 6.06, 0, j * 2.84);
    box(deck, linen, 0.47, 0.42, 0.51, 5.79, 0, j * 2.84);
  }
  const pool = local(g, X([271, 526, 839, 1086][n - 1]), 0, Z(1142));
  box(pool, paving, outer ? 13.4 : 12.44, 0.19, 9.47, 0, -0.2, -1.1);
  water(pool, 0, 0, outer ? 13 : 12, 5.5, -0.1, deep);
  sunbeds(pool, -side * 2.05, 0, -4.24, 4);
  for (const x of [-3.9, -1.3, 1.3, 3.9]) {
    box(pool, walnut, 1.13, 0.24, 1.14, x, -0.1, 4.08);
    box(pool, cushion, 1.05, 0.16, 1.07, x, 0.14, 4.08);
  }
  parasol(pool, -5.2, 0, 4.05);
  parasol(pool, 5.2, 0, 4.05);
  for (let i = 0; i < 11; i++) box(pool, boards, 0.92, 0.11, 0.65, side * 6.07, -0.01, -3 + i * 0.73);
  // Plot 3 follows the bend in the walk. Trace its two rear wings separately
  // instead of reflecting plot 2 across the straight beachfront centre line.
  const blocks =
    n === 3
      ? [
          [1690, 916, 4.85, 8.86],
          [1684, 804, 5.83, 9.77],
        ]
      : outer
        ? [
            [1586, 315, 9.25, 6.66],
            [1716, 315, 8.38, 5.89],
          ]
        : [
            [1684, 487, 5.02, 8.86],
            [1674, 602, 5.83, 9.77],
          ];
  for (const [i, [u, v, w, d]] of blocks.entries()) {
    const wing = local(g, X(n === 4 ? 1373 - v : v), 0, Z(u));
    box(wing, stone, w, 0.32, d, 0, 3.35, 0);
    if (i === 0) {
      for (const s of [-1, 1]) {
        const half = local(
          wing,
          outer ? (s * w) / 4 : 0,
          0,
          outer ? 0 : (s * d) / 4,
          !outer && s < 0 ? Math.PI : 0,
        );
        suite(half, outer ? w / 2 : w, outer ? d : d / 2, false);
      }
    } else {
      suite(wing, w, d, false);
      if (outer) box(wing, teak, 0.11, 3.16, 3.77, side * 1.92, 0, -0.8);
      else box(wing, teak, 3.75, 3.16, 0.11, side * 0.73, 0, -0.75);
      // Compact exercise area at the rear of the guest wing.
      const gym = local(wing, side * (outer ? 2.94 : 1.46), 0.04, outer ? 0 : 0.94);
      box(gym, coal, 0.74, 0.17, 1.7, 0, 0, 0);
      box(gym, stone, 0.61, 0.03, 1.39, 0, 0.17, 0);
      for (const x of [-0.32, 0.32]) box(gym, coal, 0.06, 1.14, 0.06, x, 0.12, -0.63);
      box(gym, coal, 0.8, 0.16, 0.2, 0, 1.22, -0.63);
    }
    suite(wing, w, d);
  }
  // Open-air baths along the outside fence and timber privacy screens.
  for (const [u, v] of n === 3
    ? [
        [1793, 916],
        [1797, 804],
      ]
    : outer
      ? [
          [1576, 198],
          [1716, 208],
        ]
      : [
          [1802, 489],
          [1794, 600],
        ]) {
    const bath = local(g, X(n === 4 ? 1373 - v : v), 0, Z(u), outer ? 0 : Math.PI / 2);
    box(bath, paving, 1.63, 0.21, 3.32, 0, -0.2, 0);
    mesh(bath, sphere, white, 0, 0.25, 0).scale.set(0.63, 0.38, 1.11);
    mesh(bath, sphere, deep, 0, 0.52, 0).scale.set(0.49, 0.08, 0.87);
  }
  const path = local(home, 0, 0, -6.53);
  for (let j = 0; j < (outer ? 4 : 12); j++) box(path, stone, 0.94, 0.1, 0.46, 0, -0.07, -j * 0.64);
}
// Garden plan pp. 48–49. The stair turns at the back of the slot between
// the wings, then meets the shared upper corridor on the pool side.
function gardenStair(base: T.Group) {
  const left = 1.68,
    right = 4.57,
    mid = (left + right) / 2,
    span = right - left;
  const floor = 3.68,
    rise = floor / 20,
    run = 0.31;
  const rear = -5.84,
    front = rear + 9 * run;
  const slab = (start: number, end: number, level: number) => {
    box(base, walnut, span, 0.21, end - start, mid, level - 0.25, (start + end) / 2);
    box(base, stone, span, 0.04, end - start, mid, level - 0.04, (start + end) / 2);
  };
  slab(-7.16, rear, floor / 2);
  slab(front, -0.74, floor);
  for (const x of [left + 0.09, right - 0.09]) {
    box(base, walnut, 0.18, floor / 2 - 0.25, 0.18, x, 0, -6.99);
    box(base, walnut, 0.18, floor - 0.25, 0.18, x, 0, -0.86);
  }
  guard(local(base, mid, floor / 2, -7.1), span, 0);
  guard(local(base, mid, floor, -0.76), span, 0);
  for (const direction of [-1, 1]) {
    const x = mid + (direction * span) / 4;
    const start = direction < 0 ? front : rear;
    const bottom = direction < 0 ? 0 : floor / 2;

    for (let i = 0; i < 9; i++) {
      box(base, stone, span / 2 - 0.05, rise, run, x, bottom + i * rise, start + direction * (i + 0.5) * run);
    }
    for (const side of [-1, 1]) {
      const edge = x + side * (span / 4 - 0.1);
      const point = (step: number, h: number) =>
        new T.Vector3(edge, bottom + step * rise + h, start + direction * step * run);
      beam(base, walnut, point(0, -0.075), point(9, -0.075), 0.13, 0.22);
      beam(base, teak, point(0, 1), point(9, 1), 0.075);
      for (const i of [0, 3, 6, 9])
        box(base, coal, 0.05, 1, 0.05, edge, bottom + i * rise, start + direction * i * run);
    }
    // Close the drop from the corridor above the foot of the lower flight.
    if (direction < 0) guard(local(base, x, floor, start), span / 2, 0);
    const door = local(base, direction < 0 ? left : right, floor, -2.26, (-direction * Math.PI) / 2);
    box(door, walnut, 1.13, 2.39, 0.09, 0, 0, 0.05);
    box(door, teak, 0.98, 2.31, 0.05, 0, 0, 0.11);
    box(door, coal, 0.045, 0.61, 0.06, 0.36, 0.82, 0.17);
  }
}
function garden(g: T.Group, n: number) {
  // Pages 47–49. The pool house always sits beside the central walk.
  const index = n - 13,
    side = n % 2 ? -1 : 1;
  const [u, v] = gardenCentres[index];
  const base = local(g, X(v), 0, Z(u));
  // The entrance end of plot 15 narrows between the fence and the path.
  const widthScale = n === 15 ? 0.96 : 1;
  base.scale.x = side * widthScale;
  box(base, paving, 21.88, 0.21, 15.5, 0, -0.21, 0);
  const living = local(base, -4.51, 0, -4.33);
  hall(living, 12.44, 5.66);
  box(living, walnut, 12.58, 0.25, 6.55, 0, 3.43, 0.42);
  for (const x of [-3.1, 3.1]) room(local(living, x, 3.68, 2.63), 6.18, 3.35, 5.47, "sleep", sand);
  guard(local(living, 0, 3.68, 3.59), 12.44, 0);
  roof(living, 12.5, 6.25, 7.03);
  const wing = local(base, 7.62, 0, -3.2);
  suite(wing, 6.1, 8, false);
  box(wing, walnut, 6.1, 0.33, 8, 0, 3.35, 0);
  suite(wing, 6.1, 8);
  gardenStair(base);
  water(base, 0.97, 4.82, 11 / widthScale, 4.2, -0.1, deep);
  sala(local(base, -8.11, 0, 4.58, Math.PI), 5.18, 5.22);
  for (const x of [-2.85, 1.01]) sunbeds(base, x, 0, 1.44, 2);
  lounge(local(base, 9.42, 0, 4.88, -Math.PI / 2), 0, 0);
  for (const x of [-10.31, 10.36]) palmPot(base, x, 0, 1.61, 1.13);
  for (const v of [3.54, 5.31]) mesh(base, sphere, linen, -4.98, 0.32, v).scale.set(0.53, 0.4, 0.53);
  for (const x of [-7, -2, 1.11]) palmPot(base, x, 3.68, -1.29, 0.69);
  for (const x of [-10.5, 1.56, 4.79, 10.42]) box(base, walnut, 0.15, 3.5, 0.17, x, 0, -0.99);
  for (let j = 0; j < 9; j++) box(base, teak, 0.095, 3.32, 0.14, 4.36, 0, -0.87 - j * 0.41);
  box(base, stone, 1.84, 0.37, 1.01, 8.16, 0, -7.76);
  mesh(base, sphere, deep, 8.16, 0.38, -7.76).scale.set(0.8, 0.05, 0.39);
}
export function naiaSite(g: T.Group) {
  // Follow the angled road and tapered north fence, keeping the beach edge straight.
  const boundary = [
    [1045, 112],
    [2988, 334],
    [3060, 1235],
    [1052, 1220],
  ];
  const lawn = new T.Shape(boundary.map(([u, v]) => new T.Vector2(X(v), -Z(u))));
  mesh(g, new T.ShapeGeometry(lawn), grass, 0, -0.16, 0).rotation.x = -Math.PI / 2;
  const trees: number[][] = [];
  const edge = (a: number, b: number, c: number, d: number) => {
    strip(g, hedge, a, b, c, d, 0.73, -0.13, 1.13);
    const count = Math.ceil(Math.hypot(X(d) - X(b), Z(c) - Z(a)) / 7);
    for (let i = 0; i < count; i++) {
      const x = X(b + ((d - b) * i) / count),
        z = Z(a + ((c - a) * i) / count);
      if ((a < 2300 && (a < 1052 || i % 2 === 0)) || b === 337 || b === 810)
        trees.push([x, z, 5.3 + Math.sin(i * 3.5)]);
      else mesh(g, sphere, hedge, x, 0.67, z).scale.set(0.72, 0.89, 0.68);
    }
  };
  edge(1045, 112, 2988, 334);
  edge(1052, 1220, 3060, 1235);
  edge(2988, 337, 3024, 743);
  edge(3030, 810, 3060, 1235);
  strip(g, coal, 3005, -250, 3140, 1535, 4.3, -0.21, 0.19);
  for (const [a, b, c, d, w] of [
    [1043, 681, 1852, 716, 2.5],
    [1852, 716, 3029, 774, 2.5],
    [1836, 212, 1848, 1226, 3.05],
    [2115, 243, 2125, 1219, 1.42],
  ]) {
    strip(g, boards, a, b, c, d, w, -0.18, 0.2);
  }
  for (let j = 0; j < 285; j++) {
    const u = 1044 + j * 6.92;
    const v = u < 1852 ? 681 + ((u - 1043) * 35) / 809 : 716 + ((u - 1852) * 58) / 1177;
    box(g, teak, 2.42, 0.03, 0.036, X(v), 0.021, Z(u));
    if (j % 14 === 0 && Math.abs(u - 1848) > 50 && Math.abs(u - 2120) > 35)
      for (const s of [-1, 1]) {
        box(g, walnut, 0.14, 0.69, 0.14, X(v) + s * 1.28, 0, Z(u));
        box(g, glow, 0.15, 0.11, 0.15, X(v) + s * 1.28, 0.69, Z(u));
      }
  }
  for (const v of [739, 807]) box(g, stone, 0.59, 2.6, 1.02, X(v), 0, Z(3024));
  for (const [a, b, c, d] of [
    [1052, 404, 1514, 412],
    [1050, 971, 1514, 976],
    [1871, 452, 2098, 460],
    [1874, 1010, 2109, 1010],
    [2373, 277, 2377, 706],
    [2382, 815, 2397, 1226],
    [2698, 308, 2698, 723],
    [2721, 823, 2721, 1224],
  ])
    edge(a, b, c, d);
  for (const p of naia) {
    const unit = local(g, 0, 0, 0);
    unit.name = p.type + " " + p.n;
    if (p.type === "beach") beach(unit, p.n);
    else if (p.type === "garden") garden(unit, p.n);
    else {
      const sold = local(unit, p.x, 0, p.z);
      box(sold, sand, 9.92, 5.92, 6.75, 0, -0.17, -0.88);
      box(sold, grass, 9.55, 0.12, 6.44, 0, 5.75, -0.88);
      box(sold, pane, 9.4, 2.56, 0.09, 0, 0.1, 2.54);
      box(sold, stone, 10.4, 0.18, 1.31, 0, 2.81, 2.98);
      water(sold, 0, 4.67, 8.27, 2.87, -0.09);
    }
  }
  palms(g, trees);
}
