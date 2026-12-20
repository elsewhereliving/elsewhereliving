import * as T from "three";
import {
  box,
  mesh,
  finish,
  surface,
  white,
  teak,
  linen,
  paving,
  rail,
  leaf,
  hedge,
  sphere,
  water,
  windows,
  chair,
} from "./architecture";
import { palmPot } from "./estates";
import { palms } from "./astra";

// ECO Home Samui, Laem Sor. Traced from listing renders 01, 04, 05 and 10:
// a private road runs inland from the beach with 17 villas either side.
// Each plot has a stone-walled parking court on the road, a two-storey
// white house with a breeze-block upper floor and roof terrace, a slate
// mono-pitch roof, a timber pergola balcony and a long side pool. The
// wellness clubhouse closes the inland end. +Z points to the beach.
// Plot widths and depths are fitted to the listed 284–354 m² plots.
const lattice = finish("#efece5");
lattice.map = surface((x, y) => {
  const hole = x % 32 > 7 && y % 43 > 9;
  const v = hole ? 128 + 18 * Math.sin(x * 0.3) : 238;
  return [v, v, v * 0.98];
});
const slate = finish("#646a73", 0.82);
slate.map = surface((x, y) => {
  const row = Math.floor(y / 10);
  const v = (y % 10 === 0 || (x + row * 9) % 22 === 0 ? 88 : 126) + 10 * Math.sin(row * 7 + Math.floor(x / 22) * 3);
  return [v, v * 1.02, v * 1.1];
});
const rubble = finish("#a39d92");
rubble.map = surface((x, y) => {
  const v = 150 + 70 * Math.abs(Math.sin(x * 0.21 + Math.floor(y / 14) * 1.9) * Math.cos(y * 0.3 + x * 0.05));
  return [v, v * 0.98, v * 0.94];
});
const cobble = finish("#6f7378");
const asphalt = finish("#3a3b3e");
const sand = finish("#d9c49a");
const thatch = finish("#9d8a6e");
const fence = finish("#8a6446");

export const ecoLength = 9; // plots per side
const plotDepth = 11.6;
// Plot centres along the road; the west row is one plot longer.
export const ecoPlots = [
  ...Array.from({ length: ecoLength }, (_, i) => ({ side: -1, z: -46 + i * plotDepth })),
  ...Array.from({ length: ecoLength - 1 }, (_, i) => ({ side: 1, z: -40 + i * plotDepth })),
];
function villa(g: T.Group, side: number, z: number) {
  const u = new T.Group();
  g.add(u);
  u.position.z = z;
  // Mirror the east row so every house faces the road.
  u.scale.x = side;
  const court = 3.2,
    house = 11.5,
    back = 22.5;
  // Walled parking court with a timber gate on the road.
  box(u, cobble, house - court, 0.06, plotDepth - 0.6, (court + house) / 2, 0, 0);
  for (const s of [-1, 1]) box(u, rubble, house - court, 1.9, 0.4, (court + house) / 2, 0, s * (plotDepth / 2 - 0.2));
  box(u, fence, 0.12, 1.9, 4.2, court, 0, -2.6);
  box(u, rubble, 0.4, 1.9, 2.2, court, 0, 3.4);
  // Ground floor: glass living space opening to the pool terrace.
  const w = back - house,
    d = 7.6,
    hz = -1.6;
  box(u, white, w, 0.2, d, house + w / 2, 0, hz);
  windows(u, house + w / 2, 0.2, hz + d / 2, w, 3, 6);
  box(u, white, 0.3, 3.2, d, house + 0.15, 0, hz);
  box(u, white, 0.3, 3.2, d, back - 0.15, 0, hz);
  box(u, white, w, 3.2, 0.3, house + w / 2, 0, hz - d / 2 + 0.15);
  // Upper floor wrapped in breeze-block screens.
  const up = 3.3;
  box(u, white, w, 0.3, d + 0.6, house + w / 2, up - 0.1, hz);
  box(u, lattice, 4.6, 3.2, d + 0.4, house + 2.3, up + 0.2, hz);
  box(u, white, w - 4.6, 3.2, d, house + 4.6 + (w - 4.6) / 2, up + 0.2, hz);
  windows(u, house + 4.6 + (w - 4.6) / 2, up + 0.3, hz + d / 2 + 0.02, w - 5, 2.8, 4);
  // Balcony toward the pool under a timber pergola.
  box(u, white, w - 4, 0.22, 1.8, house + 2 + (w - 4) / 2, up + 0.1, hz + d / 2 + 0.9);
  box(u, rail, w - 4, 1, 0.05, house + 2 + (w - 4) / 2, up + 0.3, hz + d / 2 + 1.75);
  for (let i = 0; i < 9; i++) box(u, teak, 0.12, 0.16, 2.3, house + 2.6 + i * 0.85, up + 3.1, hz + d / 2 + 0.95);
  box(u, teak, w - 4, 0.22, 0.16, house + 2 + (w - 4) / 2, up + 3, hz + d / 2 + 2.05);
  for (const s of [1, 2]) chair(u, house + 4 + s * 1.6, hz + d / 2 + 0.95, up + 0.32);
  // Roof terrace behind a breeze-block parapet, slate roof to the rear.
  const roof = up + 3.4;
  box(u, paving, 5.4, 0.12, d, house + 2.7, roof, hz);
  box(u, lattice, 5.4, 1.5, 0.25, house + 2.7, roof, hz + d / 2);
  box(u, lattice, 0.25, 1.5, d, house + 0.12, roof, hz);
  palmPot(u, house + 1, roof + 0.1, hz + d / 2 - 0.8, 0.8);
  box(u, linen, 2.2, 0.4, 0.8, house + 3, roof + 0.1, hz - 1.5);
  const pitch = new T.Group();
  u.add(pitch);
  pitch.position.set(house + 5.4 + (w - 5.4) / 2, roof + 1.1, hz);
  pitch.rotation.z = -0.21 * side;
  box(pitch, slate, w - 4.8, 0.22, d + 0.8, 0, 0, 0);
  box(u, white, 0.3, 2.3, d, back - 0.15, roof, hz);
  // Long pool along the plot edge, decked to the house.
  water(u, house + w / 2 + 0.5, hz + d / 2 + 2.9, w - 1, 2.4, 0, white);
  box(u, teak, w, 0.08, 1.2, house + w / 2, 0, plotDepth / 2 - 0.9);
  for (let i = 0; i < 3; i++) {
    const m = mesh(u, sphere, i % 2 ? leaf : hedge, back - 1 - i * 2.5, 0.8, hz - d / 2 - 0.9);
    m.scale.set(1.1, 0.9, 0.8);
  }
}
export function ecohome(g: T.Group) {
  const inland = -64,
    beach = 60;
  // Private road from the clubhouse to the beach.
  box(g, asphalt, 6.4, 0.08, beach - inland - 12, 0, -0.02, (beach + inland + 12) / 2);
  for (const p of ecoPlots) villa(g, p.side, p.z);
  // Boundary walls along both rows.
  for (const s of [-1, 1]) box(g, rubble, 0.5, 2, beach - inland - 18, s * 23, 0, (beach + inland + 6) / 2);
  // Wellness clubhouse with onsen pools and a rooftop restaurant.
  const club = new T.Group();
  g.add(club);
  club.position.set(0, 0, inland);
  box(club, paving, 30, 0.1, 16, 0, 0, 0);
  box(club, lattice, 18, 3.3, 9, -3, 0, -2.5);
  windows(club, -3, 0.1, 2.05, 17, 3, 8);
  box(club, white, 19, 0.3, 10, -3, 3.3, -2.5);
  box(club, paving, 19, 0.08, 10, -3, 3.6, -2.5);
  for (const x of [-11, -3, 5]) for (const z of [-6.5, 1.5]) box(club, white, 0.3, 3, 0.3, x, 3.6, z);
  const ridge = new T.Group();
  club.add(ridge);
  ridge.position.set(-3, 6.9, -2.5);
  for (const s of [-1, 1]) {
    const plane = box(ridge, thatch, 20, 0.3, 6.2, 0, 0, s * 2.7);
    plane.rotation.x = s * 0.36;
  }
  for (const [x, z, w2, d2] of [
    [9, 3, 5, 3],
    [12.5, -1.5, 3, 3],
    [9, -5, 4, 2.5],
  ])
    water(club, x, z, w2, d2, 0.1, white);
  for (let i = 0; i < 4; i++) chair(club, 4 + i * 1.3, 6.5, 0.1);
  // Beach end: sand, loungers and palms.
  box(g, sand, 50, 0.05, 22, 0, -0.05, beach + 5);
  for (let i = 0; i < 6; i++) chair(g, -14 + i * 5.5, beach + 4, 0);
  const grove = new T.Group();
  g.add(grove);
  palms(grove, [
    [-18, beach + 1, 10],
    [-6, beach + 2.5, 11],
    [8, beach + 1.5, 9],
    [19, beach + 3, 12],
    [-25, inland + 6, 10],
    [24, inland + 2, 11],
    [-26, 0, 9],
    [26, 18, 10],
  ]);
  for (let i = 0; i < 40; i++) {
    const s = i % 2 ? 1 : -1;
    const m = mesh(g, sphere, i % 3 ? leaf : hedge, s * (25.5 + (i % 4)), 1, inland + 8 + i * 3);
    m.scale.set(1.8, 1.5, 1.8);
  }
}
