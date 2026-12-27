import { pavilion, gardenWing, poolDeck, garden, local, room, lounge, boards, granite } from "./fiveIslands";
import * as T from "three";
import {
  box,
  finish,
  mesh,
  sphere,
  white,
  stone,
  teak,
  coal,
  glass,
  paving,
  rail,
  windows,
  water,
  chair,
  leaf,
  hedge,
} from "./architecture";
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
// ---------------------------------------------------------------------------
// Five Islands Estate, Taling Ngam: Hillside Villa (left on the masterplan) and
// Stone Pavilion Villa (right), either side of the estate drive, with the Phase 2 land
// below the road. Traced from the developer's masterplan at about 7.3 px per
// metre; the 24 m pools fix the scale. The plan's north arrow points left, so
// the sea (+Z) is due west; the two villas line up with their roofs on the
// satellite image.
export const FIVE_ISLANDS_HEADING = -Math.PI / 2;
// Masterplan pixels to metres, then shifted so the estate is centred.
const FX = (u: number) => (u - 1010) / 7.3 + 22.5,
  FZ = (v: number) => (v - 470) / 7.3 - 7;
const sang = "five-islands-hillside-villa-samui",
  hin = "five-islands-stone-pavilion-villa-samui",
  land = "five-islands-seaview-hillside-land-4villa-estate";
// Single-storey stone wing with a gravel roof and a teak-screened corridor.
function wing(g: T.Group, x: number, z: number, w: number, d: number, h = 3.3) {
  box(g, stone, w, h, d, x, 0, z);
  for (let i = 0; i < d / 1.4; i++)
    box(g, teak, 0.1, h - 0.4, 0.5, x + w / 2 + 0.06, 0.2, z - d / 2 + 0.7 + i * 1.4);
  box(g, white, w + 1, 0.32, d + 0.6, x, h, z);
  box(g, gravel, w - 0.2, 0.05, d - 0.2, x, h + 0.32, z);
}
export const fiveIslandsPlots = [
  plot("Hillside", "Hillside Villa · 270° Five-Islands views", sang, 1, 4),
  plot("Stone Pavilion", "Stone Pavilion Villa · infinity pool", hin, 43, -2.5),
  { ...plot("Land", "Phase 2 land · 4-villa estate plan", land, FX(1000), FZ(780)), radius: 72, rise: 42 },
];
// The long-stay rental is the same house as the hillside villa for sale.
export const fiveIslandsStayPlots = [
  { ...fiveIslandsPlots[0], id: "r-samui-taling-ngam-five-islands-4bed-villa" },
];
export const fiveIslandsHeight = padHeight(FIVE_ISLANDS_HEADING, [76, 52], [0, 0]);
// Phase 2 concept villas on the land for sale: house, pool and carport, as
// drawn on the masterplan, in pale render white.
const concept: [number[], number[], number[]][] = [
  [
    [410, 550, 515, 660],
    [345, 578, 420, 640],
    [545, 610, 615, 680],
  ],
  [
    [715, 720, 860, 835],
    [688, 765, 750, 810],
    [840, 665, 900, 715],
  ],
  [
    [950, 742, 1100, 830],
    [935, 775, 1000, 830],
    [1055, 655, 1100, 700],
  ],
  [
    [1185, 700, 1345, 800],
    [1188, 755, 1255, 805],
    [1250, 590, 1315, 640],
  ],
];
const rect = (r: number[]) => ({
  x: FX((r[0] + r[2]) / 2),
  z: FZ((r[1] + r[3]) / 2),
  w: (r[2] - r[0]) / 7.3,
  d: (r[3] - r[1]) / 7.3,
});
// Estate road from the main gate, curving along the top of the Phase 2 land.
const estateRoad = [
  [365, 450],
  [560, 560],
  [760, 610],
  [1010, 620],
  [1250, 600],
  [1330, 560],
];
export function fiveIslands(root: T.Group) {
  const g = new T.Group();
  g.position.set(22.5, 0, -7);
  root.add(g);
  box(g, grass, 74, 0.04, 64, 0, -0.02, -11);
  box(root, finish("#93a85e"), 150, 0.03, 104, 0, -0.06, 0);
  // Estate drive between the two villas, joining the estate road below them.
  box(g, asphalt, 4, 0.05, 60, 0.5, 0.01, -11);
  for (let i = 1; i < estateRoad.length; i++) {
    const [u0, v0] = estateRoad[i - 1],
      [u1, v1] = estateRoad[i];
    const a = new T.Vector3(FX(u0), 0.03, FZ(v0)),
      b = new T.Vector3(FX(u1), 0.03, FZ(v1));
    const piece = box(root, asphalt, 5, 0.05, a.distanceTo(b) + 2.5, (a.x + b.x) / 2, 0.01, (a.z + b.z) / 2);
    piece.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
  }
  // Estate office by the main gate.
  wing(root, FX(445), FZ(395), 12, 13, 3);
  for (const [house, water_, carport] of concept) {
    const h = rect(house),
      p = rect(water_),
      c = rect(carport);
    box(root, white, h.w, 3.3, h.d * 0.8, h.x, 0, h.z - h.d * 0.1);
    box(root, white, h.w + 0.8, 0.3, h.d * 0.8 + 0.8, h.x, 3.3, h.z - h.d * 0.1);
    windows(root, h.x, 0.05, h.z + h.d * 0.3 + 0.05, h.w - 2, 2.8, Math.round(h.w / 2.4));
    box(root, paving, h.w, 0.08, h.d * 0.2, h.x, 0, h.z + h.d * 0.4);
    water(root, p.x, p.z, p.w, p.d, 0.1);
    box(root, white, c.w, 3, c.d, c.x, 0, c.z);
  }
  // Hillside Villa: pool across the front, living pavilion, a long wing up the left
  // side and a lawned courtyard with the carpark beside the drive.
  const sangG = new T.Group();
  sangG.name = "Hillside Villa";
  g.add(sangG);
  poolDeck(sangG, -21.9, 9.2, 24, 3.9, 15.3, 4.1);
  pavilion(sangG, -19.5, 1.4, 19.9, 11.6);
  box(sangG, teak, 4.8, 0.12, 8, -32, 0, 3.5);
  for (let i = 0; i < 9; i++) box(sangG, teak, 0.12, 0.18, 8, -34.2 + i * 0.55, 3.3, 3.5);
  for (const [px, pz] of [
    [-34.2, 7.3],
    [-29.8, 7.3],
    [-34.2, -0.3],
  ])
    box(sangG, coal, 0.15, 3.3, 0.15, px, 0, pz);
  gardenWing(sangG, -25, -14.5, 7.6, 19.2, 1);
  box(sangG, paving, 9, 0.08, 5, -10.8, 0, -24);
  box(sangG, white, 8.5, 0.6, 0.3, -10.8, 0, -26.6);
  garden(sangG, [
    [-14, -16, 1.3],
    [-10, -12, 1.1],
    [-16, -8, 1.2],
    [-8, -18, 1.5],
    [-12, -20.5, 1],
  ]);
  // V7: reflecting pond returning behind the kitchen wing and garden path.
  water(sangG, -30, -14.5, 2, 19.2, 0.03);
  water(sangG, -25, -25, 11.5, 1.45, 0.03);
  lounge(local(sangG, -32, 0.12, 1), 0, 0);
  for (let i = 0; i < 13; i++) box(sangG, paving, 1.55, 0.1, 1.12, -7.4, 0, -21 + i * 1.26);
  // Stone Pavilion Villa: 24 m pool and deck below the main pavilion, an L-shaped wing
  // running up the east side (bedrooms over two floors, then the kitchen
  // pavilion at the top) and the lawned courtyard on the drive side, as in
  // the developer's floor plans.
  const hinG = new T.Group();
  hinG.name = "Stone Pavilion Villa";
  g.add(hinG);
  poolDeck(hinG, 20.1, 3.4, 24, 3, 8.6, 4.6, true);
  pavilion(hinG, 21.5, -4.3, 17.3, 11.6);
  box(hinG, teak, 3.6, 0.1, 7, 10.6, 0, -1);
  for (let i = 0; i < 7; i++) box(hinG, teak, 0.12, 0.18, 7, 9.1 + i * 0.5, 3.3, -1);
  gardenWing(hinG, 26.9, -20.45, 6.7, 20.7, -1);
  gardenWing(hinG, 27.8, -18.75, 4.8, 12.9, -1, 3.3, 3);
  gardenWing(hinG, 29.9, -34.55, 8.4, 7.5, -1, 0, 3.1, true);
  box(hinG, grass, 15, 0.06, 20, 15.6, 0, -22.3);
  garden(hinG, [
    [11, -16, 1.3],
    [16, -24, 1.2],
    [12, -29, 1.1],
    [19, -14, 1.4],
    [10, -21, 1.2],
    [20, -30, 1.3],
  ]);
  // V8: pond by the kitchen, second pond at the entry and covered walkway.
  water(hinG, 10.95, -13, 6.5, 2.35, 0.03);
  water(hinG, 28, -28.85, 5.6, 2.45, 0.04);
  box(hinG, boards, 2.04, 0.12, 26, 22.42, 0.01, -23);
  box(hinG, paving, 7, 0.1, 6, 10, 0.01, -36.3);
  box(hinG, paving, 1.38, 0.08, 21, 7, 0.01, -23);
  lounge(local(hinG, 10.65, 0.1, -2.9), 0, 0);
  for (const x of [9.1, 12.1]) for (const z of [-4.15, 2.1]) box(hinG, teak, 0.14, 3.3, 0.14, x, 0, z);
  // Tree belts along the plot lines and above the road, as drawn.
  let seed = 11;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const trees: number[][] = [];
  for (let i = 0; i < 12; i++)
    trees.push([-2.5 - rand(), -40 + i * 3.3, 1 + rand()], [3.6 + rand(), -38 + i * 3.1, 1 + rand()]);
  for (let i = 0; i < 10; i++)
    trees.push([-36.5, -36 + i * 5, 1.3 + rand()], [35.5, -38 + i * 5, 1.3 + rand()]);
  garden(g, trees);
  for (const [x, z] of [
    [-22, 18.45],
    [20, 12.3],
  ])
    garden(
      g,
      Array.from({ length: 31 }, (_, i) => [x - 12 + i * 0.8, z, 0.48 + 0.19 * Math.sin(i)]),
    );
  const verge: number[][] = [];
  for (let i = 0; i < 55; i++) verge.push([-74 + rand() * 52, -46 + rand() * 29, 1.3 + rand() * 1.9]);
  garden(root, verge);
  palms(g, [
    [-36, 12, 6],
    [36, 6, 6.5],
    [-3, 11, 5.5],
    [4.5, 2, 6],
  ]);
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
