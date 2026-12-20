import * as T from "three";
import { box, finish, mesh, sphere, leaf } from "./architecture";
import { palms } from "./astra";
import { plans, type Plan } from "./plans";
import { buildPlan } from "./residences";

// The Signature Samui, traced from the developer's master plan (Oct 26).
// Plan pixels (u, v) at 100 dpi, cropped 560 px from the left edge; north is
// up the page, so local +X is east and +Z is south. Scale (≈0.27 m per px)
// is fitted to the listed plot areas. Grades are estimates: the hillside
// rises to the south, away from the sea.
const X = (u: number) => (u - 450) * 0.27,
  Z = (v: number) => (v - 560) * 0.27;
const grade = (z: number) => z * 0.14;
const LOFT = "bophut-hillside-two-bed-garden-loft",
  VILLAS = "bophut-hillside-seaview-villa-collection";
type Kind = "loft" | "villa" | "large" | "club";
// [label, kind, roof centre u, v, pool u, v]
const traced: [string, Kind, number, number, number, number][] = [
  ["Garden Loft 1", "loft", 560, 370, 530, 352],
  ["Garden Loft 2", "loft", 612, 328, 585, 312],
  ["Garden Loft 3", "loft", 625, 272, 597, 262],
  ["Garden Loft 4", "loft", 545, 282, 510, 266],
  ["Garden Loft 5", "loft", 535, 215, 505, 200],
  ["Garden Loft 6", "loft", 610, 186, 572, 180],
  ["Garden Loft 7", "loft", 600, 132, 565, 120],
  ["Garden Loft 8", "loft", 548, 84, 520, 70],
  ["Villa 10", "villa", 600, 462, 568, 437],
  ["Villa 9", "villa", 600, 562, 572, 562],
  ["Villa 8", "villa", 605, 700, 570, 705],
  ["Villa 7", "villa", 645, 835, 605, 822],
  ["Villa 6", "villa", 660, 960, 627, 960],
  ["Villa 5", "villa", 535, 990, 495, 970],
  ["Villa 4", "large", 470, 782, 440, 752],
  ["Villa 3", "villa", 425, 572, 398, 547],
  ["Villa 2", "large", 310, 602, 268, 590],
  ["Villa 1", "villa", 310, 850, 270, 792],
  ["Clubhouse", "club", 355, 985, 312, 975],
];
export const signatureUnits = traced.map(([name, kind, u, v, pu, pv]) => {
  const x = X(u),
    z = Z(v);
  // +Z of each home points towards its pool.
  return { name, kind, x, z, y: grade(z), yaw: Math.atan2(pu - u, pv - v) };
});
// Units on the current price list, in the order their buttons appear.
// The price list numbers the first-phase lofts 11/1–11/3; on the master
// plan these are lofts 1–3, the cluster nearest Villa 10.
const forSale: [string, string, string][] = [
  ["11/1", "Garden Loft 1", LOFT],
  ["11/2", "Garden Loft 2", LOFT],
  ["11/3", "Garden Loft 3", LOFT],
  ["V1", "Villa 1", VILLAS],
  ["V3", "Villa 3", VILLAS],
  ["V5", "Villa 5", VILLAS],
  ["V6", "Villa 6", VILLAS],
  ["V8", "Villa 8", VILLAS],
  ["V10", "Villa 10", VILLAS],
];
export const signatureFeatured = forSale.map(([n, name, id]) => {
  const unit = signatureUnits.find((u) => u.name === name)!;
  const loft = unit.kind === "loft";
  return {
    ...unit,
    n,
    id,
    title: loft ? "Garden Loft " + n + " · Phase 1" : name,
    radius: loft ? 24 : 36,
    rise: loft ? 22 : 30,
    turn: 0.3,
  };
});
const half = { x: 86, z: 156 };
export function signatureHeight(x: number, z: number, base: number, raw: number) {
  const blend = T.MathUtils.smoothstep(Math.max(Math.abs(x) - half.x, Math.abs(z) - half.z), 0, 60);
  let level = grade(z);
  // Level a terrace under each home, easing back into the slope.
  for (const p of signatureUnits) {
    const reach = p.kind === "loft" ? 7 : 13;
    const edge = Math.hypot(x - p.x, z - p.z) - reach;
    if (edge > 4) continue;
    level = T.MathUtils.lerp(p.y, level, T.MathUtils.smoothstep(edge, 0, 4));
  }
  return T.MathUtils.lerp(base + level - 0.45, raw, blend);
}
const asphalt = finish("#6b6b6c"),
  lawn = finish("#4b7746"),
  path = finish("#cfc6b6");
const large: Plan = {
  ...plans[VILLAS],
  main: [19, 9.5, 1],
  pool: [13, 4.6, 0],
  wings: [
    [-6, 6, 1],
    [6, 5, 1],
  ],
};
const club: Plan = {
  ...plans[VILLAS],
  lower: 0,
  main: [17, 9, 1],
  pool: [12, 4.5, 0],
  wings: [],
  features: ["lawn", "parasols"],
};
function road(g: T.Group, nodes: [number, number][], width: number, material: T.Material) {
  const curve = new T.CatmullRomCurve3(nodes.map(([u, v]) => new T.Vector3(X(u), 0, Z(v))));
  const line = curve.getSpacedPoints(Math.ceil(curve.getLength() / 2));
  const vertices: number[] = [],
    idx: number[] = [];
  line.forEach((p, i) => {
    const dir = curve.getTangentAt(i / (line.length - 1));
    for (const side of [-width / 2, width / 2]) {
      const z = p.z + dir.x * side;
      vertices.push(p.x - dir.z * side, grade(z) - 0.3, z);
    }
    const k = i * 2;
    if (i) idx.push(k - 2, k - 1, k, k, k - 1, k + 1);
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  mesh(g, geo, material, 0, 0, 0);
  return line;
}
export function signature(g: T.Group) {
  for (const p of signatureUnits) {
    const home = new T.Group();
    g.add(home);
    home.name = p.name;
    home.position.set(p.x, p.y, p.z);
    home.rotation.y = p.yaw;
    const plan =
      p.kind === "loft" ? plans[LOFT] : p.kind === "large" ? large : p.kind === "club" ? club : plans[VILLAS];
    // Foundation down to the slope below each terrace.
    box(home, lawn, p.kind === "loft" ? 12 : 24, 4, p.kind === "loft" ? 12 : 22, 0, -4.2, 0);
    buildPlan(home, plan);
  }
  const lines = [
    // Public road along the east boundary and across the south.
    road(
      g,
      [
        [655, -20],
        [668, 200],
        [680, 420],
        [700, 700],
        [722, 900],
        [740, 1040],
      ],
      7,
      asphalt,
    ),
    road(
      g,
      [
        [260, 1075],
        [500, 1062],
        [740, 1045],
        [790, 1040],
      ],
      7,
      asphalt,
    ),
    // Private road up to Villas 1, 2 and 4.
    road(
      g,
      [
        [470, 1040],
        [415, 930],
        [385, 840],
        [372, 730],
        [360, 660],
      ],
      5,
      asphalt,
    ),
    // Footpath between the east and west rows.
    road(
      g,
      [
        [500, 385],
        [495, 520],
        [505, 650],
        [520, 800],
        [530, 930],
      ],
      2.2,
      path,
    ),
  ].flat();
  let seed = 911;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1500; i++) {
    const x = rand() * 2 * (half.x + 25) - half.x - 25,
      z = rand() * 2 * (half.z + 20) - half.z - 20;
    if (
      signatureUnits.some((p) => Math.hypot(x - p.x, z - p.z) < (p.kind === "loft" ? 8 : 14)) ||
      lines.some((p) => (x - p.x) ** 2 + (z - p.z) ** 2 < 22)
    )
      continue;
    const r = 1.1 + rand() * 2.2;
    mesh(g, sphere, leaf, x, grade(z) + 1, z).scale.set(r, r * 1.1, r);
    if (i % 7 === 0) {
      const grove = new T.Group();
      g.add(grove);
      grove.position.y = grade(z) - 1;
      palms(grove, [[x, z, 9 + rand() * 5]]);
    }
  }
}
