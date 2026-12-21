import * as T from "three";
import { box, finish, mesh, sphere, white, stone, teak, coal, glass, paving, rail, windows, water, chair, leaf, hedge } from "./architecture";
import { palms } from "./astra";
import type { MasterPlot } from "./masterplans";

// Two neighbouring villas sold as separate listings that share one site.
// Local +Z faces the sea; each pool sits on the seaward side of its house.
const grass = finish("#7f9a4a"),
  gravel = finish("#a7a39b"),
  roofTile = finish("#8d8f8f"),
  clay = finish("#b8673f"),
  solar = finish("#2b3e5f", 0.3, 0.3),
  asphalt = finish("#8a8680");
const { lerp, smoothstep } = T.MathUtils;

// A pad that is level across the site and eases back into the real terrain.
function padHeight(heading: number, half: [number, number], centre: [number, number], slope = 0) {
  return (dx: number, dz: number, base: number, raw: number) => {
    const s = Math.sin(heading),
      c = Math.cos(heading);
    const u = dx * c - dz * s - centre[0],
      v = dx * s + dz * c - centre[1];
    const edge = Math.max(Math.abs(u) - half[0], Math.abs(v) - half[1]);
    // Behind the houses the ground climbs with the stepped levels.
    const grade = base - 0.35 + slope * T.MathUtils.clamp(-v - 2, 0, half[1] * 2);
    return lerp(grade, raw > 0 ? raw : -6, smoothstep(edge, 0, 14));
  };
}
function plot(n: string, title: string, id: string, x: number, z: number, y = 0): MasterPlot {
  return { n, title, id, x, y, z, yaw: 0, radius: 38, rise: 19, turn: 0.42 };
}
function shrubs(g: T.Group, spots: number[][]) {
  for (const [x, z, r] of spots) mesh(g, sphere, r > 1.6 ? leaf : hedge, x, r * 0.6, z).scale.set(r, r * 0.8, r);
}

// ---------------------------------------------------------------------------
// Five Islands Estate, Taling Ngam: Baan Sang (left on the masterplan) and
// Baan Hin (right), either side of the estate drive. Traced from the
// developer's masterplan at about 7.3 px per metre; the 24 m pools fix the scale.
export const FIVE_ISLANDS_HEADING = -1.23;
const sang = "five-islands-hillside-villa-samui",
  hin = "five-islands-stone-pavilion-villa-samui";
// Two-storey living pavilion: glass and teak below, granite above, deep flat roof.
function pavilion(g: T.Group, x: number, z: number, w: number, d: number) {
  box(g, stone, w, 3.4, d, x, 0, z);
  windows(g, x, 0.05, z + d / 2 + 0.05, w - 1.2, 3.1, Math.round(w / 2.2), teak);
  for (const side of [-1, 1]) box(g, teak, 0.3, 3.3, 0.3, x + side * (w / 2 - 0.4), 0, z + d / 2 + 0.6);
  box(g, white, w + 0.6, 0.35, d + 1.6, x, 3.4, z + 0.4);
  box(g, stone, w - 1, 3, d - 1.4, x, 3.75, z - 0.4);
  windows(g, x, 3.9, z + d / 2 - 0.65, w - 4, 2.6, Math.round(w / 2.6), teak);
  for (const side of [-1, 1]) box(g, rail, 3.4, 1, 0.06, x + side * (w / 2 - 2.2), 3.75, z + d / 2 + 0.75);
  box(g, white, w + 1.6, 0.42, d + 1.2, x, 6.75, z - 0.2);
  box(g, gravel, w - 0.4, 0.06, d - 0.6, x, 7.17, z - 0.2);
}
// Single-storey stone wing with a gravel roof and a teak-screened corridor.
function wing(g: T.Group, x: number, z: number, w: number, d: number, h = 3.3) {
  box(g, stone, w, h, d, x, 0, z);
  for (let i = 0; i < d / 1.4; i++) box(g, teak, 0.1, h - 0.4, 0.5, x + w / 2 + 0.06, 0.2, z - d / 2 + 0.7 + i * 1.4);
  box(g, white, w + 1, 0.32, d + 0.6, x, h, z);
  box(g, gravel, w - 0.2, 0.05, d - 0.2, x, h + 0.32, z);
}
function deck(g: T.Group, x: number, z: number, w: number, d: number) {
  box(g, teak, w, 0.12, d, x, 0, z);
  for (let i = 0; i < 4; i++) chair(g, x - w / 2 + 3 + i * 1.3, z + d / 2 - 1.3, 0.12);
}
export const fiveIslandsPlots = [
  plot("Hillside", "Hillside Villa · 270° Five-Islands views", sang, -21.5, 11),
  plot("Stone Pavilion", "Stone Pavilion Villa · infinity pool", hin, 20.5, 4.5),
];
export const fiveIslandsHeight = padHeight(FIVE_ISLANDS_HEADING, [38, 34], [0, -11]);
export function fiveIslands(g: T.Group) {
  box(g, grass, 74, 0.04, 64, 0, -0.02, -11);
  // Estate drive between the two villas, and the main road below them.
  box(g, asphalt, 4, 0.05, 44, 0.5, 0.01, -19);
  box(g, asphalt, 76, 0.05, 5, 0, 0.01, 20.5);
  // Baan Sang: pool across the front, living pavilion, a long wing up the left
  // side and a lawned courtyard with the carpark beside the drive.
  const sangG = new T.Group();
  sangG.name = "Baan Sang";
  g.add(sangG);
  water(sangG, -21.9, 15.3, 24.6, 4.1, 0.1);
  deck(sangG, -21.9, 9.2, 24.6, 3.9);
  pavilion(sangG, -19.5, 1.4, 19.9, 11.6);
  box(sangG, teak, 4.8, 0.12, 8, -32, 0, 3.5);
  for (let i = 0; i < 9; i++) box(sangG, teak, 0.12, 0.18, 8, -34.2 + i * 0.55, 3.3, 3.5);
  for (const [px, pz] of [[-34.2, 7.3], [-29.8, 7.3], [-34.2, -0.3]]) box(sangG, coal, 0.15, 3.3, 0.15, px, 0, pz);
  wing(sangG, -25, -14.5, 7.6, 19.2);
  water(sangG, -30.2, -12, 1.8, 13, 0.05);
  box(sangG, paving, 9, 0.08, 5, -10.8, 0, -24);
  box(sangG, white, 8.5, 0.6, 0.3, -10.8, 0, -26.6);
  shrubs(sangG, [[-14, -16, 1.3], [-10, -12, 1.1], [-16, -8, 1.2], [-8, -18, 1.5], [-12, -20.5, 1]]);
  // Baan Hin: 24 m pool and deck below the main pavilion, a corridor wing on
  // the drive side, the kitchen pavilion with its pond at the top of the plot.
  const hinG = new T.Group();
  hinG.name = "Baan Hin";
  g.add(hinG);
  water(hinG, 21.2, 8.6, 23.3, 4.6, 0.1);
  deck(hinG, 21.2, 3.4, 23.3, 3);
  pavilion(hinG, 21.5, -4.3, 19.9, 11.6);
  box(hinG, teak, 3.6, 0.1, 7, 9.6, 0, 0);
  for (let i = 0; i < 7; i++) box(hinG, teak, 0.12, 0.18, 7, 8.1 + i * 0.5, 3.3, 0);
  wing(hinG, 7.4, -22, 5.8, 24.6);
  box(hinG, stone, 5.4, 3, 9, 7.4, 3.3, -19);
  box(hinG, white, 6.2, 0.32, 9.8, 7.4, 6.3, -19);
  wing(hinG, 23.2, -34.5, 13.7, 8.4, 3.1);
  water(hinG, 23.5, -27.2, 5, 2.2, 0.05);
  box(hinG, grass, 10.5, 0.06, 15, 15.3, 0, -21);
  shrubs(hinG, [[13, -17, 1.3], [17, -23, 1.2], [14, -27, 1.1], [19, -15, 1.4], [30, -20, 1.6], [31, -26, 1.4]]);
  // Tree belts along the plot lines and above the road, as drawn.
  let seed = 11;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const trees: number[][] = [];
  for (let i = 0; i < 34; i++) trees.push([-36 + i * 2.2, 18 + rand() * 1.2, 1 + rand() * 1.2]);
  for (let i = 0; i < 12; i++) trees.push([-2.5 - rand(), -40 + i * 3.3, 1 + rand()], [3.6 + rand(), -38 + i * 3.1, 1 + rand()]);
  for (let i = 0; i < 10; i++) trees.push([-36.5, -36 + i * 5, 1.3 + rand()], [35.5, -38 + i * 5, 1.3 + rand()]);
  shrubs(g, trees);
  palms(g, [[-36, 12, 6], [36, 6, 6.5], [-3, 11, 5.5], [4.5, 2, 6]]);
}

// ---------------------------------------------------------------------------
// Samrong Bay, Plai Laem: two hillside villas that step down to their pools,
// as in the drone photo. Beachfront Four-Bedroom (left, seen from the sea) and
// the Three-Level Sea-View villa (right). Levels step back 3.4 m up the slope.
export const SAMRONG_HEADING = 2.82;
const cinema = "plai-laem-beachfront-cinema-swimup-villa",
  threeLevel = "plai-laem-seaview-16m-pool-villa";
const RISE = 3.4;
// One storey of a terraced house: rendered walls, a glazed front, a roof slab.
function level(g: T.Group, x: number, y: number, front: number, w: number, d: number, roof: "grey" | "green") {
  box(g, white, w, y + RISE, d, x, 0, front - d / 2);
  windows(g, x, y + 0.1, front + 0.04, w - 2, 2.7, Math.round(w / 2.4));
  box(g, white, w + 0.5, 0.36, d + 1.4, x, y + RISE, front - d / 2 + 0.7);
  if (roof === "green") {
    box(g, grass, w - 0.2, 0.08, d + 1.2, x, y + RISE + 0.36, front - d / 2 + 0.6);
    box(g, rail, w, 1, 0.06, x, y + RISE + 0.36, front + 1.35);
  } else box(g, roofTile, w + 0.3, 0.12, d + 1.2, x, y + RISE + 0.36, front - d / 2 + 0.7);
}
// A low hipped roof, as on the top-level pavilions of the left-hand villa.
function hip(g: T.Group, x: number, y: number, z: number, w: number, d: number) {
  const roof = mesh(g, new T.ConeGeometry(Math.SQRT1_2, 1, 4, 1), roofTile, x, y + 0.75, z);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(w, 1.5, d);
}
function terraced(g: T.Group, x: number, top: "hips" | "solar") {
  // Pool terrace, then three storeys stepping back up the hill.
  box(g, paving, 28, 0.1, 7, x, 0, 3.5);
  level(g, x, 0, 0, 26, 8, "grey");
  box(g, grass, 24, 0.08, 3.4, x, RISE + 0.36, -9.7);
  level(g, x, RISE, -11.4, 24, 7.6, "green");
  if (top === "solar") {
    level(g, x, RISE * 2, -21, 30, 8, "grey");
    for (let i = 0; i < 9; i++)
      box(g, solar, 2.1, 0.1, 3.2, x - 12 + i * 3, RISE * 3 + 0.5, -24).rotation.x = -0.12;
  } else {
    box(g, white, 20, RISE * 3, 8, x + 2, 0, -25);
    windows(g, x + 2, RISE * 2 + 0.1, -20.96, 18, 2.7, 7);
    hip(g, x - 3.5, RISE * 3, -25, 9, 9);
    hip(g, x + 7.5, RISE * 3, -25, 9, 9);
    // Stair up the centre and the garage block at road level.
    for (let i = 0; i < 9; i++) box(g, white, 2.2, RISE * 2 + i * 0.38, 0.6, x + 2, 0, -20.6 + i * 0.6);
    box(g, white, 9, RISE * 3 + 3, 6.5, x + 9, 0, -32);
    box(g, teak, 4.2, 2.6, 0.08, x + 9, RISE * 3 + 0.1, -28.7);
    box(g, white, 9.6, 0.3, 7, x + 9, RISE * 3 + 3, -32);
  }
}
export const samrongPlots = [
  plot("Beachfront", "Beachfront Four-Bedroom Villa · cinema & swim-up bar", cinema, -15.5, 4),
  plot("Three-Level", "Three-Level Sea-View Villa · 16 m pool & jacuzzi", threeLevel, 15.5, 4),
];
export const samrongHeight = padHeight(SAMRONG_HEADING, [36, 30], [0, -8], RISE / 10);
export function samrong(g: T.Group) {
  // Ground: lawn on the pool terraces, a garden band, the beach below.
  box(g, grass, 70, 0.04, 14, 0, -0.04, 10);
  box(g, finish("#e7d6b2"), 76, 0.05, 10, 0, -0.3, 21);
  // Beachfront villa: 15 m pool with a sunken swim-up bar, a long lower roof
  // that runs on past the pool, and a clay-roofed sala at the far end.
  const left = new T.Group();
  left.name = "Beachfront Four-Bedroom Villa";
  g.add(left);
  terraced(left, -15.5, "hips");
  water(left, -13, 8, 15, 4.6, 0.1);
  box(left, stone, 4, 0.9, 1, -21, 0, 10.6);
  for (let i = 0; i < 3; i++) box(left, white, 0.5, 0.75, 0.5, -22.2 + i * 1.2, 0, 11.6);
  level(left, -33, 0, -1, 9, 7, "grey");
  box(left, clay, 5.6, 0.4, 5.6, -31, 2.9, 7);
  for (const [px, pz] of [[-33.4, 4.8], [-28.6, 4.8], [-33.4, 9.2], [-28.6, 9.2]]) box(left, teak, 0.2, 2.9, 0.2, px, 0, pz);
  for (let i = 0; i < 3; i++) chair(left, -6 + i * 1.3, 4.6, 0.1);
  // Three-level villa: 16 m pool with the jacuzzi at its end, solar array on
  // the top roof.
  const right = new T.Group();
  right.name = "Three-Level Sea-View Villa";
  g.add(right);
  terraced(right, 15.5, "solar");
  water(right, 13.5, 8, 16, 4.5, 0.1);
  water(right, 24.2, 8, 2.6, 2.6, 0.35);
  for (let i = 0; i < 4; i++) chair(right, 6.5 + i * 1.3, 4.5, 0.1);
  // Hedge between the plots and planting along the beach edge.
  box(g, hedge, 0.9, 1.3, 30, 0, 0, -6);
  palms(g, [[-26, 13, 6.5], [-6, 13.5, 7], [5, 12.5, 6], [27, 13, 7], [-37, 4, 6], [36, -2, 6.5], [2, -14, 5.5]]);
  shrubs(g, [[-20, 14.5, 1.6], [-2, 15, 1.9], [10, 14.6, 1.7], [22, 15, 1.5], [33, 12, 2], [-34, 13, 1.8]]);
}
