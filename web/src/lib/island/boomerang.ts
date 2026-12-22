import * as T from "three";
import {
  box,
  mesh,
  finish,
  surface,
  white,
  coal,
  linen,
  glass,
  paving,
  rail,
  leaf,
  hedge,
  sphere,
  water,
  windows,
} from "./architecture";
import { walnut, table, palmPot } from "./estates";

// Villa Boomerang, Bophut. Traced from listing renders 01, 04 and 05; the heading turns the pool
// down the real slope, toward the sea to the north-west: a low
// black hip roof on slim steel columns over a glass pavilion, a white
// board-formed deck with an infinity pool, sunken lounge and timber
// loungers, planted terraces over the bedroom level, and a garage under a
// stone retaining wall. +Z is downhill toward the sea. Sizes are estimates.
const metal = finish("#2b2c2e", 0.55, 0.3);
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

// Hip roof: a ridge along X, four planes falling to the eaves.
function hipRoof(g: T.Group, w: number, d: number, rise: number, x: number, y: number, z: number) {
  const a = w / 2,
    b = d / 2,
    r = Math.max(0.5, a - b);
  const v = [-a, 0, -b, a, 0, -b, a, 0, b, -a, 0, b, -r, rise, 0, r, rise, 0];
  const idx = [3, 2, 5, 3, 5, 4, 1, 0, 4, 1, 4, 5, 0, 3, 4, 2, 1, 5];
  const indexed = new T.BufferGeometry();
  indexed.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  indexed.setIndex(idx);
  // Unshared vertices keep each roof plane flat-shaded.
  const geo = indexed.toNonIndexed();
  geo.computeVertexNormals();
  mesh(g, geo, metal, x, y, z);
  // Thin black fascia around the eaves.
  for (const s of [-1, 1]) {
    box(g, coal, w, 0.22, 0.12, x, y - 0.2, z + s * b);
    box(g, coal, 0.12, 0.22, d, x + s * a, y - 0.2, z);
  }
}
// Hanging vines spilling over a terrace edge.
function vines(g: T.Group, x: number, y: number, z: number, w: number, drop: number) {
  for (let i = 0; i < w * 2.2; i++) {
    const h = drop * (0.55 + 0.45 * Math.abs(Math.sin(i * 2.7)));
    box(g, vine, 0.42, h, 0.16, x - w / 2 + 0.25 + i / 2.2, y - h, z + 0.12);
  }
  for (let i = 0; i < w; i++) {
    const m = mesh(g, sphere, i % 2 ? leaf : hedge, x - w / 2 + 0.5 + i, y + 0.45, z - 0.5);
    m.scale.set(0.62, 0.5 + 0.2 * Math.sin(i * 3), 0.55);
  }
}
function loungerMat(g: T.Group, x: number, y: number, z: number, angle = 0) {
  const m = box(g, timber, 2.2, 0.12, 3.2, x, y, z);
  m.rotation.y = angle;
}
export function boomerang(parent: T.Group) {
  // Built from the pool deck down; lift it so the garage meets the ground.
  const g = new T.Group();
  g.position.y = 9;
  parent.add(g);
  const top = 0;
  // The slope the house steps down, behind each level.
  box(g, hill, 40, 9, 16, 0, -9, -17);
  box(g, hill, 40, 4.6, 10, 0, -9, -4);
  // Main deck slab and board-formed concrete fascia. As in the aerial renders
  // the east end of the deck swings forward, carrying the sunken lounge.
  box(g, concrete, 22, 1.3, 20, -6, top - 1.3, 0);
  box(g, paving, 22, 0.06, 20, -6, top - 0.02, 0);
  const swing = new T.Group();
  swing.position.set(5, 0, -10);
  swing.rotation.y = -0.38;
  g.add(swing);
  box(swing, concrete, 13, 1.3, 21.5, 6.5, top - 1.3, 10.75);
  box(swing, paving, 13, 0.06, 21.5, 6.5, top - 0.02, 10.75);
  // Glass pavilion: living, dining and kitchen behind sliding walls.
  const back = -9.5,
    front = -1.5;
  box(g, white, 24, 3.7, 0.3, -1, top, back);
  for (const x of [-13, 11]) box(g, white, 0.3, 3.7, front - back, x, top, (back + front) / 2);
  windows(g, -1, top, front, 24, 3.5, 10);
  box(g, walnut, 6, 2.4, 0.5, 4, top, back + 0.4);
  box(g, coal, 4.2, 0.9, 1.1, 4, top, -6.4);
  table(g, -1.5, top, -5.4, 4.2);
  box(g, linen, 4, 0.45, 1, -8, top, -6);
  box(g, linen, 1, 0.45, 2.6, -9.5, top, -5);
  // Covered outdoor dining under the roof's east end.
  table(g, 12.5, top, -4.2, 3.4);
  box(g, coal, 2.6, 0.95, 0.8, 13.5, top, -7.6);
  // Slim steel columns and the low black hip roof.
  for (const x of [-13.6, -6.8, 0, 6.8, 15.6]) {
    box(g, coal, 0.16, 3.9, 0.16, x, top, front + 1.2);
    box(g, coal, 0.16, 3.9, 0.16, x, top, back - 0.6);
  }
  hipRoof(g, 33, 14, 2.8, 0.6, top + 3.95, (back + front) / 2);
  // Infinity pool with a stepped bay, and the sunken lounge beside it.
  water(g, -3, 4.3, 17.5, 4.6, top, concrete);
  water(g, 6.6, 3.2, 3.4, 2.4, top, concrete);
  for (let i = 0; i < 3; i++) box(g, white, 3, 0.18, 0.5, 6.6, top - 0.5 + i * 0.16, 4.7 - i * 0.5);
  box(g, concrete, 17.8, 0.9, 0.35, -3, top - 0.9, 6.75);
  box(swing, white, 5.8, 0.06, 4.2, 6.2, top - 0.5, 14.6);
  box(swing, linen, 5.6, 0.55, 0.9, 6.2, top - 0.5, 12.9);
  box(swing, linen, 0.9, 0.55, 3.2, 8.8, top - 0.5, 14.6);
  // Timber sun mats beside the pool and at the end of the swung deck.
  loungerMat(g, -14, top, 2.2, 0.1);
  for (const x of [5.2, 8.2]) loungerMat(swing, x, top, 18.8, 0);
  // Planted edges with vines falling over the fascia.
  vines(g, -14, top, 9.6, 5, 1.6);
  vines(swing, 6.5, top, 21.1, 12, 2.2);
  const side = new T.Group();
  side.position.set(13, 0, 10.75);
  side.rotation.y = Math.PI / 2;
  swing.add(side);
  vines(side, 0, top, 0.35, 20, 2);
  for (const x of [-15.6, 16.2]) palmPot(g, x, top, -1);
  // Glass rail along the open deck edge.
  box(g, rail, 17.6, 1, 0.05, -3, top, 9.9);
  // Bedroom level below, set back under the deck.
  const low = top - 4.6;
  box(g, concrete, 30, 3.3, 0.3, 0, low, -6);
  box(g, white, 30, 3.3, 14, 0, low, -13);
  windows(g, 0, low, 6.9, 26, 3.1, 12);
  for (const x of [-14.8, 14.8]) box(g, white, 0.3, 3.3, 14, x, low, 0);
  box(g, paving, 30, 0.06, 6, 0, low - 0.02, 10);
  // Lower terrace kinks toward the sea: the "boomerang" plan.
  const wing = new T.Group();
  g.add(wing);
  wing.position.set(9, low, 9);
  wing.rotation.y = -0.38;
  box(wing, concrete, 16, 1.1, 7, 0, -1.1, 3);
  vines(wing, 0, 0, 6.6, 15, 2.6);
  box(wing, rail, 15, 1, 0.05, 0, 0, 6.3);
  vines(g, -8, low, 13, 14, 2.4);
  box(g, concrete, 16, 1.1, 6, -8, low - 1.1, 10);
  // Garage under a planted roof, cut into a stone retaining wall.
  const base = low - 4.4;
  box(g, concrete, 12, 0.6, 9, -12, base + 3.2, 17);
  vines(g, -12, base + 3.8, 21.4, 11, 1.2);
  box(g, coal, 9, 3, 0.2, -12, base, 13);
  for (const [x, c] of [
    [-14, "#3a3b3e"],
    [-10.6, "#9ea3a8"],
  ] as const) {
    box(g, finish(c, 0.3, 0.5), 2, 1.3, 4.4, x, base, 16);
    box(g, glass, 1.8, 0.5, 2.2, x, base + 1.3, 16.2);
  }
  const wall = box(g, gabion, 16, 4.4, 1.4, 5, base, 14.2);
  wall.rotation.y = -0.38;
  // Parking court: a wide wedge of dark paving in front of the garage that
  // opens out toward the estate road.
  const court = new T.Shape([
    new T.Vector2(-19, 13),
    new T.Vector2(-5, 13),
    new T.Vector2(1, 22),
    new T.Vector2(-8, 33),
    new T.Vector2(-30, 35),
    new T.Vector2(-36, 22),
  ]);
  const parking = mesh(g, new T.ShapeGeometry(court), asphalt, 0, base + 0.02, 0);
  parking.rotation.x = Math.PI / 2;
  // Hillside planting behind the house.
  for (let i = 0; i < 26; i++) {
    const m = mesh(g, sphere, i % 3 ? leaf : hedge, -18 + (i % 13) * 3, top + 0.5 + (i % 3), -14 - (i % 2) * 3);
    m.scale.set(1.8, 1.6 + (i % 4) * 0.3, 1.6);
  }
}
