import * as T from "three";
import { box, finish, mesh, sphere, leaf } from "./architecture";
import { palms } from "./astra";
import type { Plan } from "./plans";
import { buildPlan } from "./residences";

// Villa Peninsula, Plai Laem: nine single-level villas traced from the
// developer's site plan. Plan pixels (u, v) on the 1169 × 1595 px plan; the
// beach is at the top of the page, so local -Z faces the sea. Scale (≈0.065 m
// per px) is fitted to the brochure's 300–345 m² plots.
export const PENINSULA_HEADING = 1.25;
const S = 0.065;
const X = (u: number) => (u - 565) * S,
  Z = (v: number) => (v - 805) * S;
const ID = "plai-laem-beachside-seaview-2-3bed-pool-villas";
type Kind = "front3" | "front2" | "second2" | "view2" | "view3";
// [villa, type, house centre u, v, pool centre u, v]. The brochure lists two
// sea-view 2-bed and two two-level 3-bed villas; the stairs drawn in plots 8
// and 9 mark them as the 3-bed type.
const traced: [number, Kind, number, number, number, number][] = [
  [1, "front3", 340, 420, 335, 265],
  [2, "front2", 548, 400, 548, 262],
  [3, "front3", 745, 410, 750, 258],
  [4, "second2", 390, 820, 385, 725],
  [5, "second2", 725, 815, 722, 715],
  [6, "view2", 400, 1080, 390, 985],
  [7, "view2", 735, 1075, 730, 975],
  [8, "view3", 395, 1340, 385, 1245],
  [9, "view3", 750, 1330, 755, 1235],
];
const label: Record<Kind, string> = {
  front3: "3 bed · Beachfront",
  front2: "2 bed · Beachfront",
  second2: "2 bed · Beachfront 2nd row · ฿9.99M",
  view2: "2 bed · Sea view, beach access · ฿12.99M",
  view3: "3 bed, two levels · Sea view, beach access · ฿16.49M",
};
export const peninsulaUnits = traced.map(([n, kind, u, v, pu, pv]) => {
  // The plan's origin is the house front, between the terrace and the pool.
  const x = X((u + pu) / 2),
    z = Z((v + pv) / 2);
  // Every pool faces the beach, straight up the plan.
  return { n, kind, x, z, y: 0, yaw: Math.PI };
});
// Villas 1–3 are sold; buttons mark the six still for sale.
export const peninsulaFeatured = peninsulaUnits
  .filter((p) => p.n > 3)
  .map((p) => ({
    ...p,
    n: String(p.n),
    id: ID,
    title: "Villa " + p.n + " · " + label[p.kind],
    radius: 34,
    rise: 20,
    turn: 0.45,
  }));
const half = { x: (910 - 220) * S * 0.5 + 2, z: (1440 - 170) * S * 0.5 + 2 };
const centre = { x: X(565), z: Z(805) };
export function peninsulaHeight(
  dx: number,
  dz: number,
  base: number,
  raw: number,
) {
  const s = Math.sin(PENINSULA_HEADING),
    c = Math.cos(PENINSULA_HEADING);
  const u = dx * c - dz * s - centre.x,
    v = dx * s + dz * c - centre.z;
  const edge = Math.max(Math.abs(u) - half.x, Math.abs(v) - half.z);
  return T.MathUtils.lerp(
    base - 0.35,
    raw > 0 ? raw : -6,
    T.MathUtils.smoothstep(edge, 0, 12),
  );
}
const asphalt = finish("#77787a"),
  sand = finish("#ead8b4"),
  wall = finish("#e9e4da");
const base: Plan = {
  heading: 0,
  roof: "flat",
  finish: "white",
  lower: 0,
  main: [13, 6.5, 1],
  pool: [7.3, 3, 0],
  wings: [],
  features: ["planted", "frame"],
};
const plansByKind: Record<Kind, Plan> = {
  // Front-row plots are only 13–15 m wide, so their bedrooms sit behind the living room.
  front3: { ...base, main: [12, 9.5, 1] },
  front2: { ...base, main: [11, 8, 1] },
  second2: base,
  view2: base,
  view3: { ...base, wings: [[4.4, 4, 2]] },
};
const flat = (
  g: T.Group,
  material: T.Material,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  y = 0.02,
) =>
  box(
    g,
    material,
    (u1 - u0) * S,
    0.05,
    (v1 - v0) * S,
    X((u0 + u1) / 2),
    y,
    Z((v0 + v1) / 2),
  );
export function peninsula(g: T.Group) {
  for (const p of peninsulaUnits) {
    const home = new T.Group();
    g.add(home);
    home.name = "Villa " + p.n;
    home.position.set(p.x, p.y, p.z);
    home.rotation.y = p.yaw;
    buildPlan(home, plansByKind[p.kind]);
  }
  // Beach along the top of the plan, the east service road and the private
  // road: across behind the front row, then down between the two columns.
  flat(g, sand, 210, 90, 880, 225);
  flat(g, asphalt, 840, 190, 910, 1440, 0.04);
  flat(g, asphalt, 360, 600, 760, 660, 0.04);
  flat(g, asphalt, 520, 600, 600, 1440, 0.04);
  flat(g, asphalt, 425, 890, 700, 940, 0.04);
  flat(g, asphalt, 430, 1150, 700, 1200, 0.04);
  // Low garden walls along each plot boundary.
  const walls: [number, number, number, number][] = [
    [445, 215, 445, 655],
    [650, 215, 650, 655],
    [240, 945, 520, 945],
    [600, 935, 880, 935],
    [250, 1210, 530, 1210],
    [605, 1195, 885, 1195],
    [215, 215, 250, 1440],
  ];
  for (const [u0, v0, u1, v1] of walls) {
    const length = Math.hypot(u1 - u0, v1 - v0) * S;
    box(
      g,
      wall,
      0.25,
      1.2,
      length,
      X((u0 + u1) / 2),
      0,
      Z((v0 + v1) / 2),
    ).rotation.y = Math.atan2(u1 - u0, v1 - v0);
  }
  let seed = 517;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const grove = new T.Group();
  g.add(grove);
  const trees: [number, number, number][] = [];
  for (let i = 0; i < 260; i++) {
    const u = 215 + rand() * 700,
      v = 180 + rand() * 1270;
    const x = X(u),
      z = Z(v);
    const nearHome = peninsulaUnits.some(
      (p) => Math.abs(x - p.x) < 8.5 && Math.abs(z - p.z) < 7,
    );
    const onRoad =
      u > 835 ||
      (u > 515 && u < 605 && v > 590) ||
      (v > 595 && v < 665 && u > 355 && u < 765);
    if (nearHome || onRoad) continue;
    if (i % 5 === 0) trees.push([x, z, 7 + rand() * 4]);
    else {
      const r = 0.5 + rand() * 0.9;
      mesh(g, sphere, leaf, x, 0.4, z).scale.set(r, r, r);
    }
  }
  // Palms along the beach edge.
  for (let u = 230; u < 880; u += 70)
    trees.push([X(u + rand() * 30), Z(200 + rand() * 25), 9 + rand() * 4]);
  palms(grove, trees);
}
