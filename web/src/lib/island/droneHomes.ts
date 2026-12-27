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
import { local, boards, glow, lounge, pane, parasol, granite } from "./fiveIslands";
import { grass, walnut, table } from "./estates";
import { palms } from "./astra";
import { bed } from "./bangRak";
import { planting } from "./lagoon";

const slate = finish("#48576a"),
  rock = finish("#95908b"),
  fog = finish("#c0bdb6"),
  wood = finish("#b68e70"),
  navy = finish("#344461"),
  scarlet = finish("#c83425");
rock.map = surface((u, v) => {
  const x = u + Math.floor(v / 11) * 17;
  const n =
    v % 11 === 0 || x % 24 === 0
      ? 130
      : 207 + 33 * Math.sin(Math.floor(x / 24) * 7 + Math.floor(v / 11) * 34) + 14 * Math.sin(u * v);
  return [n, n, n];
});
fog.map = surface((x, y) => {
  const n =
    y % 6 === 0
      ? 145
      : 198 + 28 * Math.sin(Math.floor(x / 12) * 3 + Math.floor(y / 6) * 21) + 22 * Math.sin(x * y);
  return [n, n, n];
});
type Point = [number, number];
type Mat = T.MeshStandardMaterial;
export function plate(g: T.Group, mat: Mat, pts: Point[], y: number, h: number) {
  const shape = new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z)));
  const geo = new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
  const uv = geo.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 12, uv.getY(i) / 12);
  mesh(g, geo, mat, 0, y, 0).rotation.x = -Math.PI / 2;
}
function round(
  g: T.Group,
  m: Mat,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r: number,
) {
  const pts: Point[] = [];
  for (let j = 0; j < 4; j++)
    for (let i = 0; i <= 10; i++) {
      const a = ((j + i / 10) * Math.PI) / 2;
      pts.push([
        x + ([0, 3].includes(j) ? 1 : -1) * (w / 2 - r) + r * Math.cos(a),
        z + (j < 2 ? 1 : -1) * (d / 2 - r) + r * Math.sin(a),
      ]);
    }
  plate(g, m, pts, y, h);
}
function fence(g: T.Group, x: number, y: number, z: number, w: number) {
  box(g, rail, w, 0.95, 0.04, x, y, z);
  box(g, coal, w, 0.043, 0.053, x, y + 0.95, z);
  for (let j = 0; j <= 4; j++) box(g, coal, 0.038, 0.95, 0.048, x + w * (j / 4 - 0.5), y, z);
}
function steps(g: T.Group, x: number, z: number, y: number, count: number, w = 1.4) {
  for (let i = 0; i < count; i++) box(g, stone, w, 0.18, 0.31, x, y + i * 0.18, z - i * 0.3);
  for (const s of [-1, 1])
    beam(
      g,
      coal,
      new T.Vector3(x + (s * w) / 2, y, z + 0.15),
      new T.Vector3(x + (s * w) / 2, y + count * 0.18, z - count * 0.3 + 0.15),
      0.11,
    );
}
// Full-height glazing with curtains stacked inside the corners and thin jambs.
export function room(
  parent: T.Group,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  m: Mat,
  suite = true,
  turn = 0,
) {
  const a = local(parent, x, y, z, turn);
  box(a, wood, w, 0.21, d, 0, -0.21, 0);
  box(a, m, w, h, 0.18, 0, 0, -d / 2 + 0.09);
  for (const s of [-1, 1]) {
    box(a, m, 0.17, h, d * 0.64, s * (w / 2 - 0.09), 0, -d * 0.18);
    box(a, pane, 0.044, h, d * 0.36, s * (w / 2 - 0.08), 0, d * 0.32);
    box(a, coal, 0.08, h, 0.09, s * (w / 2 - 0.08), 0, d * 0.14);
    for (let i = 0; i < 5; i++)
      box(a, linen, 0.095, h, 0.13, s * (w / 2 - 0.22 - i * 0.086), 0, d / 2 - 0.22 - 0.043 * (i % 2));
    box(a, glow, 0.105, 0.42, 0.07, s * (w * 0.32), 1.4, -d / 2 + 0.24);
  }
  const n = Math.max(3, Math.round(w / 1.73));
  for (let i = 0; i <= n; i++) box(a, coal, 0.054, h, 0.08, (w - 0.16) * (i / n - 0.5), 0, d / 2 - 0.07);
  box(a, pane, w - 0.16, h, 0.04, 0, 0, d / 2 - 0.07);
  box(a, coal, w, 0.08, 0.1, 0, h - 0.08, d / 2 - 0.07);
  box(a, wood, w, 0.11, d, 0, h, 0);
  if (suite) bed(a, 0, -d * 0.5 + 1.66);
  else {
    lounge(a, -w * 0.23, -0.61);
    table(a, w * 0.23, 0, 0.07, Math.min(w * 0.38, 4));
  }
  return a;
}
export function grove(g: T.Group, x: number, y: number, z: number, r: number) {
  box(g, walnut, 0.24, r, 0.24, x, y, z);
  for (let j = 0; j < 10; j++) {
    const a = j * 2.4 + x,
      b = 0.59 * r * Math.sin(j * 32);
    mesh(
      g,
      sphere,
      j % 3 ? leaf : hedge,
      x + b * Math.cos(a),
      y + r * (1 + 0.28 * Math.sin(j + z)),
      z + b * Math.sin(a),
    ).scale.set(0.59 * r, 0.56 * r, 0.57 * r);
  }
}
function hillside(g: T.Group, w: number, d: number, h: number) {
  const trees = [];
  // A continuous slope with a flat cut beneath the occupied lower rooms.
  const surfaceGeo = new T.PlaneGeometry(2 * w + 6, 2 * d + 9, 44, 48);
  surfaceGeo.rotateX(-Math.PI / 2);
  const pos = surfaceGeo.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i);
    const edge = Math.min(w + 3 - Math.abs(x), d + 4.5 - Math.abs(z));
    const rise = h * Math.max(0, (1 - z / d) * 0.5) ** 1.53;
    const cut =
      h > 14 && z > 8 && Math.abs(x) < 6 ? Math.min(1.03, rise) : h < 6 && x < 0 && z > -0.4 ? 0.02 : rise;
    pos.setY(i, -0.37 + (cut + 0.31) * T.MathUtils.smoothstep(edge, 0, 4));
  }
  surfaceGeo.computeVertexNormals();
  mesh(g, surfaceGeo, grass, 0, 0, 0);
  for (let j = 0; j < 27; j++) {
    const z = d * (1 - (2 * j) / 26),
      y = h * (j / 26) ** 1.53;

    for (const s of [-1, 1]) {
      const x = s * (w + 0.43 * Math.sin(7 * j));
      if (j % 3 === 0) trees.push([x, z, y + 4.63 + 1.32 * Math.cos(j)]);
      grove(g, x, -0.22, z, 2 + 0.77 * Math.sin(j * 7));
      if (j % 2 === 0) grove(g, x, y, z, 1.87 + Math.sin(j * 4.7));
      for (let i = 0; i < 3; i++)
        planting(
          local(g, x - s * (0.72 + i * 0.64), y - 0.25, z + 0.37 * i),
          0,
          0,
          0.63 + 0.69 * Math.sin(i + j * 4.55) ** 2,
        );
    }
  }
  for (let i = -5; i <= 5; i++) grove(g, (i * w) / 5, h * 0.72, -d - 1.36, 2.76 + Math.cos(i * 34));
  palms(g, trees);
}
function cabana(g: T.Group, x: number, y: number, z: number) {
  const a = local(g, x, y, z);
  box(a, walnut, 2.65, 0.22, 2.42, 0, 0, 0);
  box(a, linen, 2.58, 0.21, 2.38, 0, 0.22, 0);
  box(a, linen, 2.76, 0.14, 2.53, 0, 2.45, 0);
  for (const s of [-1, 1])
    for (const q of [-1, 1]) {
      box(a, white, 0.055, 2.5, 0.055, s * 1.28, 0, q * 1.16);
      for (const k of [0, 1])
        beam(
          a,
          linen,
          new T.Vector3(s * 1.24, 0.38, q * 1.13),
          new T.Vector3(s * (k ? 0.61 : 1.24), 2.45, q * (k ? 1.13 : 0.56)),
          0.16,
          0.11,
        );
    }
}
// The drone shows three different building lines. The central pool slab is
// above the open terrace, while the right suite sits behind the lower deck.
export function hillsideSpa(g: T.Group) {
  hillside(g, 20, 18, 10.7);
  const dark = slate;
  function suite(x: number, y: number, z: number, w: number, d: number, green: boolean) {
    const a = room(g, x, y, z, w, d, 3.32, dark);
    if (y < 5) box(a, dark, w - 0.1, y + 0.24, d - 0.3, 0, -y - 0.45, 0);
    box(a, coal, w + 0.34, 0.21, d + 0.64, 0, 3.43, 0.17);
    box(a, green ? grass : rock, w - 0.24, 0.16, d - 0.07, 0, 3.64, 0);
    for (const s of [-1, 1]) {
      box(a, rock, 0.34, 4 + y, d + 0.7, s * (w / 2 - 0.1), -y - 0.22, 0.17);
      box(a, rock, 0.36, 4 + y, 0.52, s * (w / 2 - 0.1), -y - 0.22, d / 2 + 0.43);
    }
    box(a, wood, w, 0.21, 1.89, 0, -0.2, d / 2 + 0.87);
    fence(a, 0, 0, d / 2 + 1.78, w);
    for (const s of [-1, 1]) chair(a, s * (w * 0.5 - 0.97), d / 2 + 0.81);
    return a;
  }
  // Downhill garden suites and narrow planted stair bay.
  for (const x of [-7.45, -0.75]) suite(x, 4.76, 10.72, 6.6, 6.54, true);
  box(g, dark, 3.04, 8.4, 6.58, 4.05, 0, 10.72);
  box(g, grass, 2.96, 0.12, 6.42, 4.05, 8.4, 10.72);
  windows(g, 4.06, 4.96, 14.04, 2.31, 3.04, 2);
  box(g, dark, 20.1, 8.65, 10.86, -2.57, 0, -3.71);
  for (let j = 0; j < 18; j++) {
    const x = -10.5 + j * 0.93;
    planting(local(g, x, 0.35, 15.66), 0, 0, 1.44 + 0.74 * Math.sin(j * 5) ** 2);
  }
  box(g, boards, 21, 0.32, 7.1, -3, 8.43, 4.4);
  room(g, -2.92, 8.76, -2.9, 17, 8.6, 4.02, dark, false);
  box(g, rock, 21.3, 0.83, 11, -3, 12.68, -1.57);
  box(g, dark, 21.5, 0.11, 11.2, -3, 12.63, -1.57);
  for (const x of [-12.42, 6.43]) box(g, slate, 0.38, 4.1, 0.38, x, 8.75, 2.98);
  cabana(g, 4.02, 8.76, 5.55);
  for (const x of [-8.4, -7.06]) chair(g, x, 5.68, 8.76);
  suite(-14.72, 8.76, 2.53, 6.54, 7.24, false);
  suite(-14.72, 4.54, 2.52, 6.49, 7.23, false);
  suite(12.37, 8.76, -2.17, 8.48, 7.85, true);
  room(g, 12.37, 4.72, -2.23, 8.3, 7.84, 3.75, dark);
  box(g, boards, 9.58, 0.32, 6.78, 11.49, 4.4, 5.02);
  for (const x of [10.42, 11.91]) chair(g, x, 6.43, 4.72);
  box(g, dark, 9.58, 4.65, 10.41, 11.49, -0.27, -1.38);
  box(g, coal, 2.5, 0.18, 7.4, 6.92, 8.53, 4.03);
  for (let i = 0; i < 19; i++) box(g, slate, 2.5, 0.15, 0.084, 6.92, 8.71, 0.51 + i * 0.39);
  fence(g, 11.49, 4.72, 8.37, 9.58);
  // Continuous spill lip and the pale transverse shallow shelf at the west end.
  const t = local(g, -3, 13.52, -1.42);
  box(t, boards, 22, 0.23, 6, 0, -0.23, -3.8);
  water(t, 0, 2.21, 20, 5.42, 0, rock);
  box(t, pool, 20, 0.45, 0.063, 0, -0.33, 4.94);
  box(t, rail, 3.5, 0.04, 5.32, -8.22, 0.134, 2.22);
  box(t, white, 0.055, 0.018, 5.36, -6.41, 0.146, 2.22);
  const upper = room(t, -4.7, 0.04, -9.46, 12, 6.92, 4.1, rock, false);
  box(upper, coal, 13, 0.26, 8.72, 0, 4.21, 0.57);
  box(upper, rock, 12.45, 0.25, 7.96, 0, 4.47, 0.56);
  const dining = room(t, 6.46, 0.05, -5.34, 7.18, 8.77, 3.4, coal, false);
  windows(local(dining, 3.61, 0, -1.52, Math.PI / 2), 0, 0.045, 0, 5.37, 3.31, 4);
  box(dining, coal, 7.98, 0.29, 9.5, 0, 3.51, 0.12);
  box(dining, rock, 7.73, 0.09, 9.26, 0, 3.8, 0.12);
  box(t, rock, 20, 13.5, 5.44, 0.2, -13.85, -10.05);
  steps(t, 11.41, 0.24, -4.68, 26, 1.58);
  box(t, slate, 0.22, 5.64, 8.1, 12.29, -4.75, -3.34);
  box(t, rock, 4.7, 4.11, 6.79, 12.83, 0, -10.7);
  for (let j = 0; j < 3; j++)
    windows(local(t, 15.21, 0, -8.55 - j * 1.94, Math.PI / 2), 0, 0.6, 0, 0.86, 2.73, 1);
  for (let j = 0; j < 16; j++) box(t, coal, 0.068, 0.98, 0.076, -10 + j * 0.026, 0.09, -0.41 + j * 0.35);
  for (const x of [-8.7, -4.2, 0.97]) {
    box(t, grass, 1.43, 0.16, 1.48, x, 0, -2.69);
    palms(t, [[x, -2.69, 4.8]]);
  }
  for (const x of [-6.6, -2.14]) chair(t, x, -2.19, 0.02);
  const spa = local(g, -14.7, 12.6, 2.38);
  water(spa, 0, -1.63, 5.06, 2.77);
  water(spa, -0.12, 1.54, 3.82, 2.14);
  for (let i = 0; i < 17; i++) {
    const a = (i * 2 * Math.PI) / 17,
      r = 0.32 + 0.17 * Math.sin(i * 3) ** 2;
    mesh(spa, sphere, i % 3 ? rock : slate, 2 * Math.cos(a), 0.16, 1.54 + 1.19 * Math.sin(a)).scale.set(
      r,
      r * 0.74,
      r * 0.87,
    );
  }
  for (const [x, z, c] of [
    [-2.25, 3, scarlet],
    [0.15, 3, navy],
    [2.2, 3, teak],
  ] as const)
    mesh(spa, sphere, c, x, 0.28, z).scale.set(0.81, 0.28, 0.63);
  for (const [x, z, w] of [
    [-7, 17, 17],
    [11, 13, 17],
  ]) {
    box(g, slate, w, 2.09, 0.31, x, -0.3, z);
    for (let i = 0; i < w * 3; i++) {
      const u = x - w / 2 + i / 3,
        h = 0.4 + 1.08 * Math.sin(i * 12.2) ** 2;
      mesh(g, sphere, i % 2 ? hedge : leaf, u, 1.82 - h * 0.43, z + 0.14).scale.set(0.32, h * 0.61, 0.28);
    }
  }
  palms(g, [
    [-4.2, 16, 5.5],
    [7.76, 11.52, 7.63],
    [-15, 11.5, 8],
  ]);
}
// White cantilevers at three offsets. The photograph shows the bend in plan,
// with a thin bronze fascia over a continuous timber soffit.
export function curvedRoof(g: T.Group) {
  hillside(g, 13.4, 12, 5.3);
  const y = 3.55;
  box(g, white, 20.5, 3.65, 9, 1, -0.32, -4.7);
  box(g, paving, 11.8, 0.22, 10.82, -5.24, -0.18, 3.74);
  for (const x of [-10, -5, -0.54]) box(g, stone, 0.48, 3.7, 6.41, x, -0.29, 2.52);
  const deck = local(g, 0, y, 0);
  box(deck, paving, 21.2, 0.4, 12.4, 0, -0.41, -1.46);
  room(deck, 0, 0, -3.97, 9.2, 6.8, 3.56, white, false);
  for (const s of [-1, 1]) {
    const x = s * 7.72;
    room(deck, x, 0, -1.66, 6.24, 9.32, 3.28, white);
    box(deck, rock, 0.38, 3.67, 6.04, s * 4.58, 0, 0.04);
    box(deck, white, 6.56, 0.58, 1.9, x, -0.57, 3.97);
    fence(deck, x, 0, 4.87, 6.46);
    round(deck, white, x, 3.38, -1.91, 7.12, 0.58, 11.92, 1.36);
    if (s < 0) round(deck, walnut, x, 3.94, -1.77, 7.47, 0.16, 12.66, 1.48);
    for (let i = 0; i < 6; i++) planting(g, s * (5.54 + i * 0.84), 6.45, 1.36);
  }
  round(deck, wood, -0.36, 4.05, -2.62, 12.4, 0.17, 10.13, 1.9);
  round(deck, walnut, -0.36, 4.22, -2.62, 12.56, 0.09, 10.29, 1.94);
  for (const x of [-3.9, -2, 0, 2, 3.9]) box(deck, glow, 0.1, 0.025, 0.1, x, 4.04, 1.56);
  box(deck, white, 13.21, 4.11, 4.2, 0, -0.08, -9.15);
  round(deck, white, 0, -1.89, 6.46, 12.31, 1.44, 5.48, 1.49);
  round(deck, rock, 0, -0.46, 6.14, 10.77, 0.52, 4.56, 1.12);
  round(deck, pool, 0, 0.055, 6.14, 10.52, 0.046, 4.38, 1.04);
  for (let j = 0; j < 4; j++) box(deck, rail, 1.74, 0.03, 0.25, -4.24, 0.105, 4.48 + 0.29 * j);
  for (const x of [-1.56, -0.38]) chair(deck, x, 1.52);
  box(deck, navy, 2.85, 0.43, 0.84, 2.97, 0, 1);
  box(deck, navy, 0.88, 0.43, 2.65, 4.02, 0, 2.12);
  for (let i = 0; i < 5; i++)
    box(deck, i % 2 ? linen : navy, 0.51, 0.43, 0.26, 1.85 + 0.49 * i, 0.4, 0.78).rotation.z =
      0.17 * Math.sin(i);
  box(deck, boards, 1.52, 0.28, 0.79, 2.35, 0, 2.43);
  for (const x of [-4, 4]) box(g, stone, 0.38, 1.98, 0.43, x, -0.27, 7.39);
  for (let i = 0; i < 24; i++) planting(g, -6 + i * 0.52, 9.69, 0.72 + 0.6 * Math.sin(i) ** 2);
  palms(g, [
    [-11, 6.59, 6.3],
    [10, 7, 6],
    [11, -8, 10],
  ]);
}
// Folded planes follow the projecting ridge and clipped hips of each detached room.
function folded(g: T.Group, w: number, d: number, h: number, rise: number) {
  const a = w / 2 + 0.64,
    b = d / 2 + 0.74;
  const roof = new T.BufferGeometry();
  const v = [-a, h, b, 0, h + rise, b + 0.36, a, h, b, a, h, -b, 0, h + rise, -b * 0.66, -a, h, -b];
  roof.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  roof.setAttribute("uv", new T.Float32BufferAttribute([0, 1, 0.5, 1, 1, 1, 1, 0, 0.5, 0.19, 0, 0], 2));
  roof.setIndex([0, 1, 4, 0, 4, 5, 1, 2, 3, 1, 3, 4, 5, 4, 3]);
  roof.computeVertexNormals();
  mesh(g, roof, fog, 0, 0, 0);
  for (const s of [-1, 1]) {
    beam(g, white, new T.Vector3(s * a, h, b), new T.Vector3(0, h + rise, b + 0.36), 0.19);
    beam(g, white, new T.Vector3(s * a, h, b), new T.Vector3(s * a, h, -b), 0.16);
    for (let i = 0; i < 14; i++)
      box(g, pane, w / 28, rise * (1 - i / 14), 0.045, (s * w * (i + 0.5)) / 28, h - 0.1, d / 2 - 0.09);
  }
}
export function ridgeEleven(g: T.Group) {
  hillside(g, 19.6, 21, 13.5);
  // In the overhead photograph the sea is to the left. The pool's long
  // infinity edge has two bends and narrows towards the right-hand steps.
  const terrace = local(g, 0, 10.6, 0);
  const poly: Point[] = [
    [-11.8, 2],
    [-9.95, 9.11],
    [1.34, 9.56],
    [9.46, 7.31],
    [10.14, 3.84],
    [1.35, 3.39],
  ];
  plate(terrace, white, poly, -1.02, 1.02);
  plate(
    terrace,
    pool,
    poly.map(([x, z]) => [x * 0.978, 5 + (z - 5) * 0.954]),
    0.005,
    0.052,
  );
  for (let j = 0; j < 4; j++) box(terrace, rail, 1.24, 0.024, 0.28, 8.5, 0.06, 4.19 + 0.31 * j);
  box(terrace, paving, 21, 0.37, 10.1, 0, -0.37, -1.05);
  room(terrace, 0, 0, -3.52, 17.8, 5.75, 3.2, white, false);
  for (let i = 0; i < 6; i++) chair(terrace, -6.94 + i * 1.15, 1.74);
  for (const x of [-10.3, 10.3]) {
    const wing = room(terrace, x, 0, -0.79, 3.82, 7.34, 3.12, white);
    wing.scale.x = 0.98;
    folded(wing, 3.82, 7.34, 3.23, 0.62);
  }
  plate(
    terrace,
    paving,
    [
      [-7.86, 0.31],
      [-7.33, -7.87],
      [9.9, -5.71],
      [10.46, -0.14],
      [1.73, -0.41],
    ],
    3.31,
    0.25,
  );
  for (const x of [-4.7, -3.51, 1.8, 3.01]) {
    const a = local(terrace, x, 3.56, -3.37);
    chair(a, 0, 0);
    box(a, scarlet, 0.78, 0.12, 1.83, 0, 0.29, 0);
    box(a, scarlet, 0.78, 0.12, 0.78, 0, 0.56, -0.59).rotation.x = 0.51;
  }
  for (const x of [-6, -0.48, 5.06]) parasol(local(terrace, x, 3.56, -2.7), 0, 0);
  fence(terrace, 0, 3.56, -0.36, 16.3);
  box(g, white, 20.6, 6.81, 11, 0, 3.37, 0.1);
  for (const x of [-6.5, 0, 6.5]) windows(g, x, 7.26, 5.66, 4.43, 2.44, 3, white);
  const rooms = [
    [-11.62, 2.74, 13.04, 7.27, 6, -0.45],
    [0.32, 1.35, 13.59, 8.58, 6.33, 0.04],
    [10.04, 4.51, 12.41, 6.55, 5.4, 0.21],
    [-15.16, 11.8, -6.17, 6.01, 6.34, 0.39],
    [15.06, 11.6, -3.46, 7.42, 7.91, -0.37],
    [-3.16, 14.56, -12.28, 8.42, 7.68, -0.08],
    [5.13, 14.56, -12.33, 7.94, 7.84, 0.11],
    [2.4, 18.43, -18.11, 8.45, 5.76, 0.18],
  ];
  for (const [x, y, z, w, d, t] of rooms) {
    const a = room(g, x, y, z, w, d, 2.92, white, true, t);
    folded(a, w, d, 3.04, 1.27);
    box(a, stone, w * 0.88, y + 0.14, d * 0.77, 0, -y - 0.36, -d * 0.1);
    box(a, white, w, 0.21, 1.54, 0, -0.21, d / 2 + 0.69);
    fence(a, 0, 0, d / 2 + 1.41, w);
  }
  steps(g, 5.54, 16.81, 1.39, 23, 1.02);
  box(g, stone, 8.9, 0.22, 1.3, 9.51, 5.31, 9.91);
  steps(g, 13.57, 9.31, 5.53, 28, 1.02);
  // Folded white soffits extend over the two ends of the pool deck.
  for (const s of [-1, 1]) {
    const geo = new T.BufferGeometry();
    geo.setAttribute(
      "position",
      new T.Float32BufferAttribute(
        [
          s * 7.36,
          3.41,
          0.06,
          s * 12.69,
          3.51,
          3.85,
          s * 9.42,
          0.11,
          3.66,
          s * 7.36,
          3.41,
          0.06,
          s * 9.42,
          0.11,
          3.66,
          s * 8.9,
          3.3,
          -0.61,
        ],
        3,
      ),
    );
    geo.computeVertexNormals();
    mesh(terrace, geo, white, 0, 0, 0);
  }
  for (let j = 0; j < 37; j++) {
    const x = -10.22 + j * 0.55;
    if (Math.abs(x - 5.54) > 0.74)
      planting(local(g, x, 3.25, 6.32 + 0.51 * Math.sin(j)), 0, 0, 1.1 + 1.56 * Math.sin(j * 3.78) ** 2);
  }
  for (let j = 0; j < 6; j++) grove(g, j * 3.41 - 9, 1.12, 6.52, 1.82 + Math.cos(j * 5) ** 2);
  steps(g, -13.34, 5.71, 6.8, 21);
  box(g, white, 2.8, 0.21, 1.48, -12.68, 10.38, -0.87);
  steps(g, 11.1, -4.62, 10.6, 22);
  for (const [x, y, z, r] of [
    [-9, 4, 8, 2.9],
    [6, 4, 11, 2.5],
    [14, 5, 6, 3],
    [-12, 8, -8, 2.37],
    [12, 9, -9, 3.3],
    [-6, 0.22, 18, 2.45],
    [9, 0.12, 18, 2.4],
  ])
    grove(g, x, y, z, r);
  palms(g, [
    [-6.72, 17, 8.89],
    [8.12, 17, 7.8],
    [-12.19, 8.71, 13],
    [12.48, 8.32, 14],
    [10, -7.82, 17],
    [-9, -8, 18],
  ]);
}

// Laem Set. The front elevation wraps the central boulder, with the
// guest wing below the open dining pavilion and a separate pool deck.
export function cliffCascade(g: T.Group) {
  hillside(g, 14, 16, 10.5);
  const darkWater = pool.clone();
  darkWater.color.set("#376768");
  const graniteFace = finish("#bcb0a2");
  graniteFace.map = surface((x, y) => {
    const c =
      192 +
      31 * Math.sin(x * 7.2 + y * 22.1) +
      19 * Math.cos(x * 0.33 + Math.sin(y * 0.13)) +
      13 * Math.sin(y * 1.2 + x * 0.4);
    return [c, c, c];
  });
  function boulder(x: number, y: number, z: number, w: number, h: number, d: number) {
    const geo = new T.IcosahedronGeometry(1, 2),
      pos = geo.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i),
        v = pos.getY(i),
        t = pos.getZ(i);
      const r = 1 + 0.042 * Math.sin(5 * u + v * 3 + t * 2) + 0.027 * Math.cos(4 * t - 7 * v);
      const shape = (val: number) => r * Math.sign(val) * Math.abs(val) ** 0.71;
      pos.setXYZ(i, shape(u), shape(v), shape(t));
    }
    geo.computeVertexNormals();
    const m = mesh(g, geo, graniteFace, x, y, z);
    m.scale.set(w, h, d);
    m.rotation.set(0.13, Math.sin(x) * 0.37, -0.18);
  }
  boulder(-0.44, 4.1, 3.79, 3.67, 4.06, 3.48);
  boulder(2.65, 2.15, 6.92, 2.65, 2.32, 2.54);
  boulder(-3.32, 2.69, 6.85, 1.75, 1.82, 2.45);
  boulder(5.56, 1.26, 8.43, 1.58, 1.49, 1.76);
  function canopy(a: T.Group, w: number, d: number, tilt: number) {
    const roof = local(a, 0, 3.75, 0);
    roof.rotation.z = tilt;
    box(roof, teak, w + 0.9, 0.16, d + 0.94, 0, 0, 0);
    box(roof, walnut, w + 1.1, 0.14, d + 1.16, 0, 0.16, 0);
    for (let j = 0; j < 12; j++) box(roof, walnut, 0.084, 0.13, d + 1, -w / 2 + (j * w) / 11, -0.12, 0);
    for (const s of [-1, 1])
      box(a, walnut, 0.17, 3.75 + s * w * 0.5 * Math.tan(tilt), 0.17, s * (w / 2 - 0.18), 0, d / 2 - 0.09);
  }
  // Five sleeping bays distributed over three levels, each with a private outlook.
  for (const [x, y, z, w, depth, turn] of [
    [6.04, 3.75, 3.55, 5.4, 5.24, 0.19],
    [6.4, 7.18, 2.22, 5.79, 6.1, 0.14],
    [-6.91, 7.18, -0.28, 6.73, 6.21, -0.21],
    [-6.68, 10.68, -1.5, 7.11, 6.26, -0.12],
    [6.61, 10.68, 0.14, 6.79, 6.67, 0.09],
  ]) {
    const a = room(g, x, y, z, w, depth, 3.17, white, true, turn);
    box(a, white, w + 0.24, 0.24, depth + 0.32, 0, 3.28, 0);
    box(a, walnut, w, 0.22, 1.35, 0, -0.22, depth / 2 + 0.61);
    fence(a, 0, 0, depth / 2 + 1.2, w);
    if (y > 10) canopy(a, w, depth, x < 0 ? 0.093 : -0.11);
    for (const s of [-1, 1])
      box(a, stone, 0.3, y + 0.15, 0.3, s * (w / 2 - 0.14), -y - 0.15, depth / 2 - 0.08);
  }
  const centre = room(g, -0.1, 10.68, -5.18, 6.81, 6.34, 3.39, walnut, false);
  canopy(centre, 6.8, 6.34, 0.08);
  round(g, boards, 0.05, 10.41, 1.18, 8.07, 0.27, 6.65, 1.18);
  fence(g, 0, 10.69, 4.48, 6.51);
  table(g, 0, 10.7, 1.42, 3.31);
  const summit = local(g, -5.41, 14.21, -5.14);
  box(summit, boards, 9.26, 0.28, 7.54, 0, -0.28, 0);
  box(summit, walnut, 9.22, 3.42, 0.18, 0, 0, -3.67);
  canopy(summit, 9.25, 7.6, 0.136);
  lounge(summit, -1.84, -1.25);
  table(summit, 2.37, 0, 0.41, 3.12);
  fence(summit, 0, 0, 3.74, 9.1);
  steps(g, -5.7, 12.36, 1.05, 34, 1.43);
  steps(g, -2.91, 3.54, 7.18, 19, 1.11);
  steps(g, -1.68, -1.23, 10.68, 20, 1.1);
  // Round timber platform, stone-edged plunge basin and a short water curtain.
  const deck = local(g, 0, 1.1, 11.61);
  round(deck, boards, 0, -0.35, 0, 10.81, 0.34, 7.21, 3.28);
  round(deck, rock, -1.24, -0.05, -1.31, 5.86, 0.19, 3.47, 1.64);
  round(deck, darkWater, -1.24, 0.14, -1.31, 5.55, 0.048, 3.17, 1.54);
  for (let i = 0; i < 12; i++)
    box(deck, i % 3 ? rail : darkWater, 0.065, 1.1, 0.054, -1.94 + i * 0.072, 0.18, -2.73);
  box(deck, stone, 0.96, 0.16, 0.74, -1.54, 1.2, -3.02);
  for (const s of [-1, 1]) {
    const a = local(deck, s * 2.38, 0, 1.53, -s * 0.29);
    parasol(a, 0, 0);
    for (const x of [-0.57, 0.57]) {
      chair(a, x, 0);
      box(a, coal, 0.79, 0.1, 1.85, x, 0.31, 0);
      box(a, coal, 0.78, 0.14, 0.81, x, 0.51, -0.61).rotation.x = 0.51;
    }
    for (let j = 0; j < 8; j++)
      box(deck, walnut, 0.17, 1.47, 0.17, s * (0.42 + j * 0.57), -1.75, 2.81 - 0.05 * j);
  }
  for (let j = 0; j < 13; j++)
    planting(local(g, -3.6 + j * 0.61, 0.15, 15.3), 0, 0, 0.68 + 0.48 * Math.sin(j * 3.4) ** 2);
  for (const s of [-1, 1])
    for (let j = 0; j < 7; j++)
      grove(g, s * (8.3 + Math.sin(j * 2.4)), 0.42, 4 + j * 1.48, 2.12 + 1.53 * Math.cos(j * 5) ** 2);
  palms(g, [
    [-10.91, 2, 15],
    [10.93, 4, 13],
    [-8.6, 13, 8],
    [9.7, 11, 9],
    [2, -10, 17],
  ]);
}

// The wide ridge across the main hall and the end-on suite roof are
// perpendicular in the pool elevation. Both have deep timber soffits.
function timberGable(g: T.Group, w: number, d: number, eaves: number, angle: number, open = false) {
  const half = w / 2 + 0.84;
  const rise = half * Math.tan(angle);
  for (const s of [-1, 1]) {
    const roof = local(g, (s * half) / 2, eaves + rise / 2, 0);
    roof.rotation.z = -s * angle;
    const length = half / Math.cos(angle);
    box(roof, teak, length, 0.15, d + 1.84, 0, 0, 0);
    box(roof, fog, length + 0.07, 0.15, d + 1.93, 0, 0.15, 0);
    for (let i = 0; i < 11; i++)
      box(roof, walnut, length, 0.16, 0.105, 0, -0.15, (i / 10 - 0.5) * (d + 1.57));
    for (const q of [-1, 1])
      box(g, walnut, 0.23, eaves + 0.47, 0.23, s * (w / 2 - 0.23), 0, q * (d / 2 - 0.21));
  }
  box(g, walnut, 0.27, 0.21, d + 2, 0, eaves + rise + 0.15, 0);
  if (!open)
    for (const s of [-1, 1]) {
      const geo = new T.BufferGeometry();
      geo.setAttribute(
        "position",
        new T.Float32BufferAttribute(
          [
            -w / 2,
            eaves,
            0,
            w / 2,
            eaves,
            0,
            0,
            eaves + rise,
            0,
            -w / 2,
            eaves,
            0,
            0,
            eaves + rise,
            0,
            -w / 2,
            eaves + 0.45,
            0,
            w / 2,
            eaves,
            0,
            w / 2,
            eaves + 0.45,
            0,
            0,
            eaves + rise,
            0,
          ],
          3,
        ),
      );
      geo.computeVertexNormals();
      mesh(g, geo, pane, 0, 0, (s * d) / 2);
      box(g, walnut, w, 0.21, 0.16, 0, eaves, (s * d) / 2);
    }
}
function courtAndRing(g: T.Group) {
  const field = finish("#22603e"),
    ringMat = finish("#ba774a"),
    red = finish("#95372d");
  const court = local(g, 28, 0.14, -1);
  box(court, grass, 17.8, 0.64, 34, 0, -0.68, 0);
  box(court, field, 11.12, 0.06, 23.91, 0, -0.06, 0);
  for (const s of [-1, 1]) {
    for (const x of [4.115, 5.485]) box(court, white, 0.05, 0.018, 23.77, x * s, 0, 0);
    box(court, white, 10.97, 0.018, 0.06, 0, 0, s * 11.885);
    box(court, white, 8.23, 0.018, 0.05, 0, 0, s * 6.4);
    box(court, coal, 0.082, 1.12, 0.082, s * 6.32, 0, 0);
    const end = local(court, 0, 0, 16.6 * s);
    for (let j = 0; j <= 6; j++) box(end, coal, 0.062, 3.15, 0.062, -8.52 + j * 2.84, 0, 0);
    box(end, rail, 17.06, 3.12, 0.03, 0, 0, 0);
  }
  box(court, white, 0.05, 0.018, 12.8, 0, 0, 0);
  for (let j = 1; j < 13; j++) box(court, coal, 12.63, 0.014, 0.014, 0, j * 0.078, 0);
  for (let j = 0; j < 143; j++) box(court, coal, 0.012, 1, 0.012, j * 0.089 - 6.31, 0, 0);
  box(court, white, 12.66, 0.066, 0.042, 0, 1, 0);
  const hall = local(g, 14.03, 1.42, -18.13);
  box(hall, rock, 10.27, 1.66, 10.35, 0, -1.66, 0);
  timberGable(hall, 9.81, 9.88, 3.62, 0.58, true);
  box(hall, navy, 6.84, 0.81, 6.84, 0, 0, 0);
  box(hall, ringMat, 6.86, 0.08, 6.86, 0, 0.81, 0);
  for (const s of [-1, 1])
    for (const q of [-1, 1]) {
      const pad = s === q ? red : navy;
      box(hall, coal, 0.105, 1.68, 0.105, s * 3.14, 0.83, q * 3.14);
      box(hall, pad, 0.27, 1.19, 0.27, s * 3.11, 1.19, q * 3.11);
    }
  for (let i = 0; i < 4; i++)
    for (const s of [-1, 1]) {
      const rope = [navy, linen, linen, red][i];
      box(hall, rope, 6.29, 0.042, 0.042, 0, 1.22 + i * 0.32, s * 3.14);
      box(hall, rope, 0.042, 0.042, 6.29, s * 3.14, 1.22 + i * 0.32, 0);
    }
  for (let j = 0; j < 5; j++) box(hall, stone, 1.32, 0.18, 0.32, -1.98, j * 0.178, 4.88 - j * 0.32);
  for (let i = 0; i < 22; i++) planting(g, 37.44, i * 1.54 - 17, 1.22);
}
export function tennisEstate(g: T.Group) {
  const base = local(g, -7, 0, 0);
  const orange = finish("#e98a38");
  box(base, rock, 43, 5.86, 35, 0, -0.33, -2.11);
  box(base, grass, 43, 0.14, 35, 0, 5.53, -2.11);
  const deck = local(base, 0, 5.68, 0);
  box(deck, paving, 37, 0.2, 13, 0, -0.19, 6.8);
  const hall = local(deck, -4.7, 0, -4.25);
  room(hall, 0, 0, 0, 18, 9.65, 3.48, rock, false);
  const upper = room(hall, 0, 3.81, 0, 18.3, 9.97, 3.65, walnut, false);
  timberGable(upper, 18.34, 10.15, 3.72, 0.41);
  box(hall, stone, 19.12, 0.31, 12.51, 0, 3.48, 1.05);
  fence(hall, 0, 3.8, 7.23, 18.86);
  for (let j = 0; j < 9; j++) {
    const y = 5.47 + 0.49 * Math.sin(j * 2.42);
    box(hall, coal, 0.022, 1.98 - y + 5.47, 0.022, -1.66 + j * 0.42, y, 2.8);
    mesh(hall, sphere, glow, -1.66 + j * 0.42, y, 2.8).scale.set(0.087, 0.26, 0.087);
  }
  for (const [x, z, a] of [
    [10.12, -2, 0],
    [-14.58, -14.68, -0.38],
    [0.25, -14.7, 0.11],
  ]) {
    const b = local(deck, x, 0, z, a);
    room(b, 0, 0, 0, 6.76, 8, 3.44, rock);
    const suite = room(b, 0, 3.78, 0, 6.75, 8, 3.68, white);
    timberGable(suite, 6.91, 8.3, 3.76, 0.71);
    box(b, paving, 8.37, 0.32, 10.65, 0, 3.46, 1.15);
    fence(b, 0, 3.79, 6.38, 8.25);
    for (const side of [-1, 1]) chair(b, side * 0.74, 5.19, 3.78);
  }
  water(deck, 14.41, -11.7, 3.16, 12);
  box(deck, grass, 15.4, 0.08, 2.3, -3.8, 0.015, 3.41);
  plate(
    deck,
    pool,
    [
      [-14.6, 7.3],
      [10.4, 7.3],
      [10.4, 10.31],
      [13.5, 10.31],
      [13.5, 16.3],
      [6.18, 16.3],
      [6.18, 12.76],
      [-14.6, 12.76],
    ],
    0.02,
    0.14,
  );
  box(deck, stone, 25, 0.56, 5.42, -2.1, -0.55, 10.01);
  box(deck, rock, 7.42, 1.17, 6.06, 9.86, -1.16, 13.34);
  for (let i = 0; i < 9; i++) chair(deck, -9.86 + i * 1.68, 5.73, 0.04);
  const shade = new T.ConeGeometry(1.58, 0.46, 12);
  for (const x of [-8.6, -3.54, 1.45]) {
    box(deck, walnut, 0.056, 2.28, 0.056, x, 0, 4.76);
    mesh(deck, shade, orange, x, 2.21, 4.76);
  }
  for (const s of [-1, 1]) {
    const a = local(deck, 16.51 * s, 0.02, s < 0 ? 4.39 : 12.79);
    box(a, boards, 6.43, 0.22, 5.81, 0, -0.22, 0);
    for (const x of [-2.81, 2.81]) for (const z of [-2.46, 2.46]) box(a, walnut, 0.19, 3.02, 0.19, x, 0, z);
    box(a, walnut, 7.28, 0.19, 6.76, 0, 3, 0);
    for (let k = 0; k < 17; k++) box(a, teak, 0.074, 0.12, 6.51, -3.34 + k * 0.42, 2.88, 0);
    if (s < 0) table(a, 0, 0, 0, 4);
    else lounge(a, 0, -1.41);
  }
  for (let i = 0; i < 30; i++) {
    const x = -20 + i * 1.38;
    grove(base, x, 0, 16.8 + Math.sin(i), 1.45 + 1.12 * Math.sin(i * 5) ** 2);
    planting(local(base, x, 4.51, 15.35), 0, 0, 0.93);
  }
  palms(deck, [
    [-13, 3, 5.86],
    [4.85, 3.54, 6.23],
    [17, 1, 8.36],
    [-20.1, 8, 9],
    [-18.7, -9, 7.8],
  ]);
  for (let i = 0; i < 16; i++) grove(base, -21.6, 3.39, -17 + i * 2, 3.15);
  courtAndRing(g);
}

// Chaweng Hill. The pool, dark waterfall panel and open dining sala share
// a common axis. The entry lane and lift are on the uphill side.
export function sunriseFive(g: T.Group) {
  hillside(g, 13, 15, 8.2);
  const turquoise = finish("#3ba9bc"),
    graphite = finish("#383f45");
  const porcelain = finish("#f7fafb");
  box(g, white, 20, 3.24, 16.2, 0, -0.33, -3.23);
  for (const x of [-6.6, 0, 6.6]) room(g, x, 2.93, 0.83, 6.47, 6.69, 3.05, porcelain);
  for (const x of [-4.53, 4.53]) room(g, x, 6.24, -5.7, 8.97, 6.81, 3.07, porcelain);
  box(g, paving, 20.26, 0.37, 12.38, 0, 5.87, -0.56);
  box(g, porcelain, 20.41, 0.28, 11.92, 0, 9.34, -4.13);
  room(g, -1.18, 9.65, -4.16, 16.81, 9.48, 3.27, porcelain, false);
  box(g, porcelain, 17.56, 0.38, 10.8, -1.16, 13, -4.07);
  box(g, graphite, 17.67, 0.084, 10.91, -1.16, 13.38, -4.07);
  const t = local(g, 0, 9.65, 0);
  box(t, paving, 20.84, 0.36, 10.42, 0, -0.36, 5.13);
  box(t, white, 20.84, 0.51, 0.24, 0, -0.71, 10.21);
  for (const x of [-9.8, -2.4, 5.34, 9.8]) box(t, white, 0.33, 9.5, 0.34, x, -9.85, 9.96);
  water(t, -2.66, 7.67, 12.44, 4.38, 0);
  box(t, pool, 12.44, 0.45, 0.09, -2.66, -0.33, 9.88);
  box(t, rock, 0.84, 2.94, 9.72, -9.41, 0, 5.09);
  box(t, slate, 0.19, 2.68, 3.42, -8.95, 0, 7.63);
  for (let i = 0; i < 24; i++)
    box(t, i % 4 ? rail : turquoise, 0.04, 2.32, 0.033, -8.78, 0.17, 6.18 + i * 0.126);
  box(t, coal, 0.38, 0.084, 3.21, -8.79, 2.46, 7.65);
  box(t, walnut, 0.1, 2.42, 1.46, -8.96, 0, 2.06);
  for (let i = 0; i < 3; i++) {
    const x = -7.53 + i * 1.32;
    chair(t, x, 2.27, 0.02);
    box(t, turquoise, 0.76, 0.11, 1.86, x, 0.28, 2.27);
    box(t, turquoise, 0.77, 0.12, 0.8, x, 0.54, 1.69).rotation.x = 0.51;
  }
  const sala = local(t, 6.93, 0, 6.48);
  for (const x of [-2.74, 2.74])
    for (const z of [-2.81, 2.81]) box(sala, porcelain, 0.23, 3.51, 0.23, x, 0, z);
  box(sala, white, 6.48, 0.17, 6.65, 0, 3.45, 0);
  box(sala, graphite, 6.56, 0.09, 6.73, 0, 3.62, 0);
  table(sala, 0, 0, 0, 4.12);
  for (let i = 0; i < 3; i++) box(sala, coal, 2.52, 0.04, 0.113, 0, 3.16, 0).rotation.y = (i * Math.PI) / 3;
  box(sala, coal, 0.075, 0.32, 0.075, 0, 3.15, 0);
  fence(t, 7.13, 0, 10.08, 6.29);
  const lift = local(g, 8.74, 0, -3.08);
  box(lift, white, 2.81, 13.38, 3.38, 0, 0, 0);
  for (const y of [2.94, 6.25, 9.66]) {
    box(lift, stone, 1.48, 2.06, 0.07, 0, y, 1.72);
    box(lift, coal, 0.023, 2.06, 0.07, 0, y, 1.77);
  }
  box(lift, graphite, 2.92, 0.084, 3.49, 0, 13.38, 0);
  box(g, paving, 20, 0.34, 6, 0, 9.27, -11.58);
  box(g, white, 20, 3.24, 2.4, 0, 6.05, -10.61);
  box(g, walnut, 3.26, 2.48, 0.15, 4.56, 9.64, -8.99);
  for (let i = 0; i < 4; i++)
    windows(local(g, -7.74 + 2.49 * i, 9.65, -8.95, Math.PI), 0, 1.43, 0.03, 1.12, 0.64, 2, white);
  for (let j = 0; j < 10; j++) planting(local(g, -9 + j * 2, 0.31, 11.11), 0, 0, 1.43);
  palms(g, [
    [-11.6, 6, 9],
    [11.8, 4.59, 10.1],
    [10.8, -9.4, 13.33],
    [-11, -8, 14],
  ]);
}
