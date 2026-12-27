import * as T from "three";
import {
  box,
  beam,
  mesh,
  finish,
  surface,
  coal,
  linen,
  paving,
  rail,
  leaf,
  hedge,
  sphere,
  pool,
  chair,
  teak,
} from "./architecture";
import { table } from "./estates";
import { room, plate, grove } from "./droneHomes";
// Villa Boomerang, Bophut. Traced from listing renders 01, 04 and 05; the heading turns the pool
// down the real slope, toward the sea to the north-west: a low
// black hip roof on slim steel columns over a glass pavilion, a white
// board-formed deck with an infinity pool, sunken lounge and timber
// loungers, planted terraces over the bedroom level, and a garage under a
// stone retaining wall. +Z is downhill toward the sea. Sizes are estimates.
const seam = finish("#656970", 0.47, 0.4);
const metal = finish("#393c40", 0.55, 0.3);
metal.side = T.DoubleSide;
const concrete = finish("#d9d6cf");
concrete.map = surface((x, y) => {
  const v = 206 + 14 * Math.sin(x * 0.9) + 8 * Math.sin(y * 7 + x);
  return [v, v, v * 0.98];
});
const gabion = finish("#8f8678");
gabion.map = surface((x, y) => {
  const v = 120 + 70 * Math.abs(Math.sin(x * 1.7 + Math.floor(y / 6) * 2.3) * Math.cos(y * 1.3));
  return [v, v * 0.96, v * 0.9];
});
const timber = finish("#a57a4e");
const asphalt = finish("#3d3e40");
const vine = finish("#4f7a35"),
  hill = finish("#5d7a44");

// Sweep a hipped section along the bend. The soffit, seams and fascia follow
// the same stations so the steelwork meets the eave at both ends.
function canopy(g: T.Group) {
  const pos: number[] = [],
    idx: number[] = [];
  const at = (i: number, j: number) => {
    const x = i / 2 - 16,
      t = j / 2 - 6;
    return new T.Vector3(
      x,
      13.2 + 0.36 * Math.min(16 - Math.abs(x), 6 - Math.abs(t)),
      t - 5.6 + 2 * (x / 16) ** 2,
    );
  };
  for (let i = 0; i <= 64; i++) {
    for (let j = 0; j <= 24; j++) {
      const a = at(i, j),
        k = pos.length / 3;
      pos.push(...a.toArray());
      if (i && j) idx.push(k - 26, k - 25, k, k - 26, k, k - 1);
      if (j && (i === 0 || i === 64)) beam(g, coal, at(i, j - 1), a, 0.16);
      if (i && (j === 0 || j === 24)) beam(g, coal, at(i - 1, j), a, 0.16);
    }
    const stop = Math.min(i, 64 - i, 12);
    const breaks = [...new Set([0, stop, 24 - stop, 24])];
    for (let j = 1; j < breaks.length; j++) beam(g, seam, at(i, breaks[j - 1]), at(i, breaks[j]), 0.065);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  mesh(g, geo, metal, 0, 0, 0);
  const soffit = timber.clone();
  soffit.side = T.BackSide;
  mesh(g, geo, soffit, 0, -0.075, 0);
}

function fringe(g: T.Group, x: number, y: number, z: number, w: number) {
  for (let i = 0; i < w * 4; i++) {
    const h = 0.42 + 0.92 * (0.5 + 0.5 * Math.sin(i * 12.9 + x)) ** 2;
    mesh(g, sphere, i % 3 ? vine : hedge, x + i * 0.25, y + 0.28, z - 0.34).scale.set(
      0.43,
      0.34 + 0.21 * Math.sin(i * 3.4),
      0.45,
    );
    mesh(g, sphere, i % 4 ? vine : leaf, x + i * 0.25, y + 0.24 - h / 2, z + 0.06).scale.set(
      0.18,
      h * 0.64,
      0.15,
    );
  }
}

export function boomerang(g: T.Group) {
  // A garage cut into the planted base with a projecting canopy.
  plate(
    g,
    asphalt,
    [
      [-17, 7],
      [-6, 7],
      [1, 19],
      [-17, 19],
    ],
    -0.23,
    0.23,
  );
  plate(
    g,
    gabion,
    [
      [-17, -12],
      [15, -12],
      [15, 9],
      [-6, 13],
      [-8, 10],
      [-8, 6],
      [-17, 6],
    ],
    -0.45,
    4.49,
  );
  for (const x of [-16.6, -12.4, -8.2]) box(g, concrete, 0.34, 4, 6, x, 0, 9);
  box(g, coal, 8.2, 3.7, 0.1, -12.4, 0, 6.07);
  plate(
    g,
    concrete,
    [
      [-17, -11],
      [16, -11],
      [16, 9],
      [-6, 13],
      [-17, 12],
    ],
    3.69,
    0.81,
  );
  for (let j = 0; j < 11; j++) fringe(g, -17 + j, 4.5, 12 + j / 11, 1);
  for (let i = 0; i < 22; i++) fringe(g, i - 6, 4.5, 12.91 - (i * 4) / 22, 1);
  for (const x of [-6, 1.5, 9]) room(g, x, 4.5, -1, 7.5, 12, 3.47, concrete);
  for (const x of [-15, -9, -2, 5, 12, 16]) box(g, concrete, 0.34, 3.56, 0.36, x, 4.5, 6);
  for (let j = 0; j < 17; j++) box(g, gabion, 3.3, 0.205, 0.41, -12, 4.5 + 0.203 * j, 6 - 0.4 * j);
  // Split the concrete around the conversation pit to leave a true recess.
  plate(
    g,
    concrete,
    [
      [-17, -12],
      [14, -12],
      [19, 9.6],
      [12, 8.8125],
      [12, 3],
      [7, 3],
      [7, 8.25],
      [-11, 8.25],
      [-16, 10],
      [-17, 7],
    ],
    8,
    1,
  );
  plate(
    g,
    concrete,
    [
      [7, 7],
      [12, 7],
      [12, 8.8125],
      [7, 8.25],
    ],
    8,
    1,
  );
  box(g, concrete, 5, 0.22, 4, 9.5, 8, 5);
  for (const z of [3.52, 6.48]) {
    box(g, linen, 4.8, 0.36, 0.94, 9.5, 8.22, z);
    box(g, linen, 4.8, 0.55, 0.2, 9.5, 8.58, z + (z < 5 ? -0.36 : 0.36));
  }
  box(g, linen, 1, 0.4, 2, 11.45, 8.22, 5);
  box(g, linen, 0.22, 0.54, 2, 11.85, 8.62, 5);
  box(g, teak, 1.7, 0.4, 0.8, 9.45, 8.22, 5);
  for (let i = 0; i < 3; i++) box(g, paving, 0.36, 0.19 * (i + 1), 1.8, 7.9 - i * 0.36, 8.22, 5);
  box(g, pool, 15.4, 0.09, 6.23, -1.7, 9, 5.13);
  box(g, rail, 15.4, 0.34, 0.05, -1.7, 8.75, 8.26);
  for (let i = 0; i < 4; i++) box(g, rail, 3, 0.03, 0.35, 4.38, 9.08, 2.22 + i * 0.36);
  for (const x of [-12.45, 14.45]) {
    for (let j = 0; j < 40; j++) box(g, timber, 4.8, 0.04, 0.154, x, 9, 1.62 + j * 0.16);
    for (const s of [-1, 1]) chair(g, x + s * 0.83, 4.92, 9.04);
  }
  for (let j = 0; j < 5; j++) fringe(g, -16 + j, 9, 9.92 - j * 0.35, 1);
  fringe(g, -11, 9, 8.25, 1.5);
  for (let j = 0; j < 12; j++) fringe(g, 7 + j, 9, 8.29 + j * 0.112, 1);
  room(g, -10.75, 9, -4.8, 7.5, 9.4, 4.01, timber);
  const living = room(g, 1, 9, -5.22, 16, 9.4, 4.01, coal, false);
  box(living, teak, 7, 0.94, 0.9, 2, 0, -4);
  box(living, concrete, 5, 0.96, 1.15, 2, 0, -2.46);
  table(g, 11.9, 9, -3.8, 3.6);
  for (const x of [-15, -7, 0, 8.95, 15]) {
    box(g, coal, 0.145, 4.2, 0.145, x, 9, 0.07 + 2 * (x / 16) ** 2);
    box(g, coal, 0.145, 4.2, 0.145, x, 9, -9);
  }
  canopy(g);
  for (let j = 0; j < 17; j++) {
    const x = j - 3;
    const r = 0.65 + 0.6 * Math.sin(j * 4) ** 2;
    mesh(g, sphere, j % 3 ? leaf : hedge, x, r * 0.68, 14.2 - j * 0.18).scale.set(1.16, r, 1.21);
  }
  for (const x of [-16, 14.5]) {
    for (let j = 0; j < 10; j++)
      mesh(g, sphere, j % 2 ? leaf : vine, x + 0.45 * Math.sin(j), 4.84, 6 + j * 0.44).scale.set(
        0.77,
        0.68,
        0.84,
      );
  }
  box(g, hill, 36, 9, 4, 0, 0, -13.9);
  for (let i = 0; i < 10; i++) grove(g, -16 + 3.5 * i, 9, -14, 3.5 + Math.sin(i));
  for (const s of [-1, 1])
    for (let i = 0; i < 6; i++) {
      box(g, hill, 4, 8 - i, 4, 19 * s, 0, -10 + i * 3.6);
      grove(g, 19 * s, 8 - i, -10 + i * 3.6, 3.5);
    }
}
