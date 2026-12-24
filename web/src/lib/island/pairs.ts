import { garden, local, room, lounge, granite } from "./fiveIslands";
import * as T from "three";
import {
  box,
  finish,
  mesh,
  sphere,
  white,
  stone,
  teak,
  paving,
  rail,
  water,
  chair,
  hedge,
} from "./architecture";
import { palms } from "./astra";
import type { MasterPlot } from "./masterplans";

// Two neighbouring villas sold as separate listings that share one site.
// Local +Z faces the sea; each pool sits on the seaward side of its house.
const grass = finish("#7f9a4a"),
  roofTile = finish("#8d8f8f"),
  clay = finish("#b8673f"),
  solar = finish("#2b3e5f", 0.3, 0.3);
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
// ---------------------------------------------------------------------------
// Samrong Bay, Plai Laem: two hillside villas that step down to their pools,
// as in the drone photo. Beachfront Four-Bedroom (left, seen from the sea) and
// the Three-Level Sea-View villa (right). Levels step back 3.4 m up the slope.
export const SAMRONG_HEADING = 2.82;
const cinema = "plai-laem-beachfront-cinema-swimup-villa",
  threeLevel = "plai-laem-seaview-16m-pool-villa";
const RISE = 3.4;
// One storey of a terraced house: rendered walls, a glazed front, a roof slab.
function level(
  g: T.Group,
  x: number,
  y: number,
  front: number,
  w: number,
  d: number,
  roof: "grey" | "green",
) {
  if (y > 0) box(g, white, w, y, d, x, 0, front - d / 2);
  box(g, granite, w, RISE, d - 4.7, x, y, front - (d + 4.7) / 2);
  const n = w < 12 ? 1 : 3;
  for (let i = 0; i < n; i++) {
    const bay = local(g, x + w * ((i + 0.5) / n - 0.5), y + 0.1, front);
    room(bay, w / n, RISE - 0.1, 4.7, y > 0 ? "sleep" : i === 1 ? "dining" : "living");
  }
  for (const side of [-1, 1]) box(g, teak, 0.14, RISE, 0.14, x + side * (w / 2 - 0.36), y, front + 1.22);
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
    level(g, x + 2, RISE * 2, -21, 20, 8, "grey");
    hip(g, x - 3.5, RISE * 3 + 0.46, -25, 9, 9);
    hip(g, x + 7.5, RISE * 3 + 0.46, -25, 9, 9);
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
const samrongPad = padHeight(SAMRONG_HEADING, [36, 30], [0, -8], RISE / 10);
// The elevation tiles keep a bank several metres high in the bay in front of
// the beach, so let the ground fall away to the sea below the sand.
export const samrongHeight = (dx: number, dz: number, base: number, raw: number) => {
  const s = Math.sin(SAMRONG_HEADING),
    c = Math.cos(SAMRONG_HEADING);
  const u = dx * c - dz * s,
    v = dx * s + dz * c;
  const h = samrongPad(dx, dz, base, raw);
  const sea = smoothstep(v, 22 + 1.4 * Math.cos(u * 0.18), 32) * (1 - smoothstep(Math.abs(u), 90, 130));
  return lerp(h, Math.min(h, -3), sea);
};
export function samrong(g: T.Group) {
  // Ground: lawn on the pool terraces, a garden band, the beach below.
  box(g, grass, 70, 0.04, 14, 0, -0.04, 10);
  const sand = finish("#e7d6b2");
  for (let i = 0; i < 76; i++) {
    const x = i - 37.5;
    box(
      g,
      sand,
      1.01,
      0.16,
      10 + 1.4 * Math.cos(x * 0.18),
      x,
      -0.35,
      21 + 0.7 * Math.cos(x * 0.18),
    ).rotation.x = 0.036;
  }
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
  mesh(left, new T.ConeGeometry(4.25, 1.8, 4), clay, -31, 3.8, 7).rotation.y = Math.PI / 4;
  lounge(left, -31, 6.6);
  for (const [px, pz] of [
    [-33.4, 4.8],
    [-28.6, 4.8],
    [-33.4, 9.2],
    [-28.6, 9.2],
  ])
    box(left, teak, 0.2, 2.9, 0.2, px, 0, pz);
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
  // Broken granite shore and planted verge below the palms in the aerial.
  const shore: number[][] = [];
  for (let i = 0; i < 78; i++) {
    const x = i * 0.88 - 34;
    const z = 18.5 + 1.7 * Math.cos(x * 0.19) + 0.5 * Math.sin(i * 34.2);
    shore.push([x, z - 2.4, 0.7 + 0.32 * Math.cos(i * 7)]);
    for (let j = 0; j < 3; j++) {
      const rock = mesh(
        g,
        sphere,
        (i + j) % 3 ? stone : granite,
        x + 0.48 * Math.sin(i + j * 2),
        -0.32,
        z + j * 1.11 + Math.sin(i * 5 + j),
      );
      rock.scale.set(0.6 + 0.4 * Math.sin(i + j) ** 2, 0.3 + 0.48 * Math.cos(i * 3 + j) ** 2, 0.91);
      rock.rotation.y = i * 0.72;
    }
  }
  garden(g, shore);
  for (const x of [-15.5, 15.5]) {
    for (const y of [RISE, 2 * RISE]) {
      const band = local(g, x, y + 0.4, y === RISE ? -9.2 : -20);
      garden(band, [
        [-10, 0, 0.65],
        [-9, 0, 0.57],
        [9, 0, 0.63],
        [10, 0, 0.58],
      ]);
    }
  }
  // Hedge between the plots and planting along the beach edge.
  box(g, hedge, 0.9, 1.3, 30, 0, 0, -6);
  palms(g, [
    [-26, 13, 6.5],
    [-6, 13.5, 7],
    [5, 12.5, 6],
    [27, 13, 7],
    [-37, 4, 6],
    [36, -2, 6.5],
    [2, -14, 5.5],
  ]);
  garden(g, [
    [-20, 14.5, 1.6],
    [-2, 15, 1.9],
    [10, 14.6, 1.7],
    [22, 15, 1.5],
    [33, 12, 2],
    [-34, 13, 1.8],
  ]);
}
