import * as T from "three";
import {
  box,
  beam,
  finish,
  mesh,
  sphere,
  surface,
  white,
  teak,
  coal,
  linen,
  rail,
  hedge,
  leaf,
  pool,
  paving,
} from "./architecture";
import { table, walnut } from "./estates";
import { bed } from "./bangRak";

const granite = finish("#bf976e"),
  boards = finish("#c9a383"),
  gravel = finish("#b0aba3"),
  sand = finish("#e2ccad");
const glow = finish("#ffe3ad");
glow.emissive.setHex(0xffb956);
glow.emissiveIntensity = 0.8;
const pane = rail.clone();
pane.opacity = 0.16;
pane.side = T.FrontSide;
const noise = (x: number, y: number) => Math.sin(x * 313.7 + y * 103.1) * Math.cos(y * 77 + x * 52.7);
granite.map = surface((x, y) => {
  const row = Math.floor(y / 16);
  const u = x + Math.round(17 * Math.sin(row * 35));
  const tone =
    (u % 32 === 0 || y % 16 === 0 ? 112 : 202) + 34 * noise(Math.floor(u / 32), row) + 48 * noise(x, y);
  return [tone, tone, tone];
});
boards.map = surface((x, y) => {
  const tone =
    y % 10 === 0
      ? 90
      : 205 + 21 * Math.sin(Math.floor(y / 10) * 21) + 14 * Math.cos(y * 5 + x * 0.1) + 9 * noise(x, y);
  return [tone, tone, tone];
});
gravel.map = surface((x, y) => {
  const n = 193 + 65 * noise(x, y);
  return [n, n, n];
});
function local(parent: T.Group, x: number, y: number, z: number, angle = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  g.rotation.y = angle;
  return g;
}
function guard(g: T.Group, w: number, z: number) {
  box(g, rail, w, 1, 0.05, 0, 0, z);
  box(g, walnut, w, 0.045, 0.055, 0, 1, z);
  const count = Math.ceil(w / 1.5);
  for (let i = 0; i <= count; i++) box(g, coal, 0.032, 1, 0.045, w * (i / count - 0.5), 0, z);
}
function lounge(g: T.Group, x: number, z: number) {
  for (let i = -1; i <= 1; i++) {
    box(g, linen, 1.19, 0.44, 1, x + i * 1.2, 0, z);
    box(g, linen, 1.19, 0.45, 0.29, x + i * 1.2, 0.44, z - 0.42);
    if (i) box(g, sand, 0.51, 0.48, 0.22, x + i * 1.28, 0.47, z - 0.14).rotation.z = 0.34 * i;
  }
  box(g, linen, 0.95, 0.44, 1.44, x - 1.33, 0, z + 1.22);
  box(g, walnut, 1.78, 0.36, 0.95, x + 0.23, 0, z + 1.36);
  box(g, teak, 1.86, 0.07, 1, x + 0.23, 0.36, z + 1.36);
}
function dining(g: T.Group, x: number, z: number, h: number) {
  table(g, x, 0, z, 3.88);
  for (const s of [-1, 0, 1]) {
    box(g, coal, 0.025, h - 2, 0.025, x + s, 2, z);
    mesh(g, new T.CylinderGeometry(0.14, 0.35, 0.36, 12), teak, x + s, 2.09, z);
    mesh(g, sphere, glow, x + s, 1.9, z).scale.set(0.24, 0.07, 0.24);
  }
}
// Open centre sliders, with the glass stacked in the outer bays.
function room(
  g: T.Group,
  w: number,
  h: number,
  d: number,
  use: "living" | "dining" | "sleep" | "kitchen",
  skin: T.Material = granite,
  ceiling = true,
) {
  box(g, boards, w, 0.13, d, 0, -0.12, -d / 2);
  box(g, teak, w, h, 0.14, 0, 0, -d + 0.07);
  for (const s of [-1, 1]) {
    box(g, skin, 0.41, h, d, s * (w / 2 - 0.205), 0, -d / 2);
    box(g, linen, 0.29, h - 0.25, 0.21, s * (w / 2 - 0.63), 0.04, -0.22);
    box(g, pane, w * 0.29, h - 0.16, 0.04, s * w * 0.31, 0.05, 0).castShadow = false;
    for (const f of [0.17, 0.315, 0.46]) box(g, walnut, 0.048, h, 0.078, s * w * f, 0, 0.03);
    box(g, glow, 0.07, h - 0.5, 0.08, s * (w / 2 - 0.25), 0.25, -0.07);
  }
  box(g, walnut, w, 0.14, 0.23, 0, h - 0.14, 0);
  box(g, glow, w - 0.86, 0.045, 0.09, 0, h - 0.17, -0.12);
  if (ceiling) box(g, white, w, 0.1, d, 0, h - 0.1, -d / 2);
  if (use === "sleep") bed(g, 0, -d + 1.7);
  else if (use === "living") lounge(g, 0, -3.05);
  else if (use === "dining") dining(g, 0, -2.42, h);
  else {
    box(g, walnut, w - 0.9, 0.91, 0.78, 0, 0, -d + 0.54);
    box(g, linen, w - 0.8, 0.08, 0.87, 0, 0.91, -d + 0.54);
    dining(g, 0, -2.3, h);
  }
}

export function pavilion(parent: T.Group, x: number, z: number, w: number, d: number) {
  const g = local(parent, x, 0, z + d / 2);
  box(g, granite, w, 3.4, d - 4.8, 0, 0, -(d + 4.8) / 2);
  for (const s of [-1, 1]) {
    room(local(g, (s * w) / 4, 0.12, 0), w / 2, 3.28, 4.8, s < 0 ? "dining" : "living");
    box(g, teak, 0.3, 3.3, 0.3, s * (w / 2 - 0.4), 0, 0.6);
  }
  box(g, white, w + 0.6, 0.35, d + 1.6, 0, 3.4, 0.4 - d / 2);
  const top = local(g, 0, 3.75, -1.1);
  box(top, granite, w - 1, 3, d - 5.9, 0, 0, -(d + 3.1) / 2);
  for (const s of [-1, 1]) {
    room(local(top, (s * (w - 1)) / 4, 0, 0), (w - 1) / 2, 3, 4.5, "sleep");
    guard(local(top, s * (w / 2 - 0.5), 0, 1.02, (s * Math.PI) / 2), 2.04, 0);
  }
  guard(top, w - 1, 2.04);
  box(g, white, w + 1.6, 0.42, d + 1.2, 0, 6.75, -d / 2 - 0.2);
  box(g, gravel, w - 0.4, 0.06, d - 0.6, 0, 7.17, -d / 2 - 0.2);
}

// Rotate into the garden so the windows face the internal courtyard.
export function gardenWing(
  parent: T.Group,
  x: number,
  z: number,
  w: number,
  d: number,
  side: number,
  y = 0,
  h = 3.3,
  kitchen = false,
) {
  const g = local(parent, x + (side * w) / 2, y, z, (side * Math.PI) / 2);
  box(g, granite, d, h, w - 4.2, 0, 0, -(w + 4.2) / 2);
  const n = kitchen || side < 0 ? 1 : 2;
  for (let i = 0; i < n; i++)
    room(
      local(g, d * ((i + 0.5) / n - 0.5), 0.09, 0),
      d / n,
      h - 0.09,
      4.2,
      kitchen || (side > 0 && i === 0) ? "kitchen" : "sleep",
    );
  for (let i = 0; i < d / 0.35; i++)
    if (i % 9 < 3) box(g, teak, 0.066, h - 0.2, 0.16, -d / 2 + 0.12 + i * 0.35, 0.1, 0.14);
  if (y > 0) {
    box(g, boards, d, 0.09, 1.57, 0, 0, 0.78);
    guard(g, d, 1.5);
    box(g, white, d + 0.8, 0.32, w + 0.8, 0, h, -w / 2);
  } else {
    box(g, white, d + 0.6, 0.32, w + 1, 0, h, -w / 2);
    box(g, gravel, d - 0.2, 0.05, w - 0.2, 0, h + 0.32, -w / 2);
  }
}

function parasol(g: T.Group, x: number, z: number) {
  box(g, coal, 0.73, 0.11, 0.73, x, 0, z - 0.85);
  box(g, white, 0.072, 2.52, 0.072, x, 0, z - 0.85);
  box(g, white, 0.08, 0.07, 1.25, x, 2.45, z - 0.3);
  mesh(g, new T.ConeGeometry(1.62, 0.41, 8), linen, x, 2.22, z);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    beam(
      g,
      teak,
      new T.Vector3(x, 2.37, z),
      new T.Vector3(x + 1.6 * Math.sin(a), 1.99, z + 1.6 * Math.cos(a)),
      0.028,
    );
  }
}

export function poolDeck(
  parent: T.Group,
  x: number,
  z: number,
  w: number,
  d: number,
  poolZ: number,
  depth: number,
  infinity = false,
) {
  const g = local(parent, x, 0, z);
  box(g, boards, w, 0.12, d, 0, 0, 0);
  const edge = poolZ - z - depth / 2;
  box(g, paving, w, 0.106, edge - d / 2, 0, 0, (edge + d / 2) / 2);
  const nose = infinity ? 2.15 : 1.04;
  const centre = -w / 2 + 6;
  box(g, boards, 6.36, 0.23, edge + nose - d / 2, centre, 0.03, (edge + nose + d / 2) / 2);
  for (let i = 0; i < 4; i++) {
    const px = centre - 2.1 + i * 1.4,
      pz = edge + nose - 1.22;
    box(g, walnut, 0.88, 0.21, 2.04, px, 0.26, pz);
    box(g, coal, 0.86, 0.15, 2, px, 0.47, pz);
    box(g, coal, 0.86, 0.14, 0.84, px, 0.78, pz - 0.66).rotation.x = 0.52;
    box(g, linen, 0.61, 0.09, 0.18, px, 0.63, pz + 0.65);
  }
  parasol(g, centre, edge - 0.78);
  const basin = local(g, 0, 0, poolZ - z);
  box(basin, pool, w, 0.11, depth, 0, 0.11, 0);
  for (const s of [-1, 1]) box(basin, sand, 0.25, 0.24, depth + 0.5, s * (w / 2 + 0.125), 0, 0);
  box(basin, sand, w, 0.24, 0.25, 0, 0, -depth / 2 - 0.125);
  {
    box(basin, pool, w, 0.22, 0.06, 0, 0, depth / 2);
    box(basin, coal, w, 0.07, 0.24, 0, 0, depth / 2 + 0.16);
  }
  for (let i = 0; i < 4; i++)
    box(basin, rail, 0.41, 0.035, depth - 0.12, -w / 2 + 0.22 + i * 0.42, 0.217 - i * 0.004, 0);
}

export function garden(g: T.Group, spots: number[][]) {
  for (const [x, z, r] of spots) {
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4 + x,
        k = 0.32 + 0.11 * Math.cos(i + z);
      mesh(
        g,
        sphere,
        i % 3 ? hedge : leaf,
        x + 0.59 * r * Math.cos(a),
        r * (0.61 + 0.34 * Math.sin(i * 3.7)),
        z + 0.59 * r * Math.sin(a),
      ).scale.set(r * k, r * (k + 0.16), r * k);
    }
    mesh(g, sphere, leaf, x, 0.54 * r, z).scale.set(0.71 * r, 0.75 * r, 0.71 * r);
  }
}

export { local, room, lounge, guard, parasol, boards, granite, glow, pane };
