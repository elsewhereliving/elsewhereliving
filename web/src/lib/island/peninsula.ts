import * as T from "three";
import { box, finish, mesh, sphere, leaf } from "./architecture";
import { palms } from "./astra";
import { local, room, boards, guard, garden } from "./fiveIslands";
import { water, chair, white, paving, teak, hedge } from "./architecture";

// Villa Peninsula, Plai Laem: nine villas traced from the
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
    radius: 21,
    rise: 13,
    turn: 0.31,
  }));
const half = { x: (910 - 220) * S * 0.5 + 2, z: (1440 - 170) * S * 0.5 + 2 };
const centre = { x: X(565), z: Z(805) };
export function peninsulaHeight(dx: number, dz: number, base: number, raw: number) {
  const s = Math.sin(PENINSULA_HEADING),
    c = Math.cos(PENINSULA_HEADING);
  const u = dx * c - dz * s - centre.x,
    v = dx * s + dz * c - centre.z;
  const edge = Math.max(Math.abs(u) - half.x, Math.abs(v) - half.z);
  return T.MathUtils.lerp(base - 0.35, raw > 0 ? raw : -6, T.MathUtils.smoothstep(edge, 0, 12));
}
const asphalt = finish("#77787a"),
  sand = finish("#ead8b4"),
  wall = finish("#e9e4da");
// Brochure pp. 9–13. Preserve the original camera anchors while locating the
// facade and water independently from their traced centres.
function peninsulaHome(g: T.Group, kind: Kind, n: number) {
  const [, , u, v, pu, pv] = traced[n - 1];
  const front = kind === "front2" || kind === "front3",
    upstairs = kind === "view3";
  const px = ((u - pu) * S) / 2,
    pz = ((v - pv) * S) / 2;
  const width = front ? 11.1 : 14.4,
    depth = front ? 6.55 : 6.1;
  const facade = local(g, -px, 0.18, -pz + depth / 2);
  const glassRoom = (x: number, y: number, z: number, w: number, d: number, use: "living" | "sleep") => {
    const bay = local(facade, x, y, z);
    room(bay, w, 3.12, d, use, wall);
    box(bay, white, w + 0.45, 0.23, d + 0.8, 0, 3.12, -d / 2 + 0.16);
    box(bay, hedge, w - 0.12, 0.06, d - 0.12, 0, 3.35, -d / 2);
    for (let i = 0; i < Math.floor(w * 2); i++) {
      const length = 0.15 + 0.42 * Math.sin(i * 3.8 + x) ** 2;
      mesh(bay, sphere, leaf, -w / 2 + 0.25 + i * 0.5, 3.4 - length * 0.47, 0.53).scale.set(
        0.3,
        length * 0.63,
        0.17,
      );
    }
  };
  if (front) {
    glassRoom(-3.59, 0, 0, 3.92, depth, "sleep");
    glassRoom(1.96, 0, 0, 7.18, depth, "living");
    const side = n === 2 ? 1 : -1;
    glassRoom(side * 3.68, 0, -depth, 3.73, 6.15, "sleep");
    if (kind === "front3") glassRoom(-side * 3.68, 0, -depth, 3.73, 6.15, "sleep");
    for (let i = 0; i < 7; i++)
      box(facade, paving, 2.14, 0.11, 0.63, Math.sin(i) * 0.49, -0.1, -depth - 0.5 - i * 0.89);
  } else {
    for (const side of [-1, 1]) glassRoom(side * 5.31, 0, 0, 3.78, depth, "sleep");
    glassRoom(0, 0, 0, 6.84, depth, "living");
    if (upstairs) {
      glassRoom(0, 3.4, -0.55, 6.42, 5.15, "sleep");
      box(facade, boards, 7.3, 0.14, 1.75, 0, 3.35, 0.26);
      guard(local(facade, 0, 3.49, 0), 7.3, 1.09);
      for (let i = 0; i < 18; i++)
        box(facade, white, 1.15, 0.13, 0.32, 7.83, 0.11 + i * 0.19, 1.61 - i * 0.3);
    }
  }
  if (upstairs) box(facade, boards, 1.35, 0.14, 2, 7.8, 3.35, -4.52);
  const terraceDepth = front ? 4.6 : kind === "second2" ? 2.85 : upstairs ? 4.86 : 4.15;
  box(facade, boards, width, 0.15, terraceDepth, 0, -0.15, terraceDepth / 2);
  for (const side of [-1, 1]) {
    const x = side * (width / 2 - 0.22);
    box(facade, teak, 0.14, 3.15, 0.14, x, 0, 1.26);
    if (!front) chair(facade, side * 5.13, 1.55, 0.03);
  }
  box(facade, white, width + 0.45, 0.21, 1.65, 0, 3.12, 0.8);
  if (!front && kind !== "second2") box(g, boards, width, 0.12, 5.18, -px, 0.02, pz - 0.68);
  water(g, px, pz, 7.5, 3, 0.15);
  if (front) for (const s of [-1, 1]) chair(g, s * 2.46, pz - 2.92, 0.05);
  garden(g, [
    [-width / 2 + 0.12, pz + 0.1, 0.62],
    [width / 2 - 0.21, pz, 0.68],
  ]);
}
const flat = (g: T.Group, material: T.Material, u0: number, v0: number, u1: number, v1: number, y = 0.02) =>
  box(g, material, (u1 - u0) * S, 0.05, (v1 - v0) * S, X((u0 + u1) / 2), y, Z((v0 + v1) / 2));
export function peninsula(g: T.Group) {
  for (const p of peninsulaUnits) {
    const home = new T.Group();
    g.add(home);
    home.name = "Villa " + p.n;
    home.position.set(p.x, p.y, p.z);
    home.rotation.y = p.yaw;
    peninsulaHome(home, p.kind, p.n);
  }
  // Beach along the top of the plan, the east service road and the private
  // road: across behind the front row, then down between the two columns.
  flat(g, sand, 210, 90, 880, 225);
  flat(g, asphalt, 863, 190, 910, 1440, 0.04);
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
    box(g, wall, 0.25, 1.2, length, X((u0 + u1) / 2), 0, Z((v0 + v1) / 2)).rotation.y = Math.atan2(
      u1 - u0,
      v1 - v0,
    );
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
      (p) => Math.abs(x - p.x) < 8.5 && Math.abs(z - p.z) < (p.n <= 3 ? 15 : 7),
    );
    const onRoad = u > 860 || (u > 515 && u < 605 && v > 590) || (v > 595 && v < 665 && u > 355 && u < 765);
    if (nearHome || onRoad || (v > 665 && (u < 267 || u > 830))) continue;
    if (i % 5 === 0 && v < 530) trees.push([x, z, 7 + rand() * 4]);
    else {
      const r = 0.5 + rand() * 0.9;
      mesh(g, sphere, leaf, x, 0.4, z).scale.set(r, r, r);
    }
  }
  // Palms along the beach edge.
  for (let u = 230; u < 880; u += 70) trees.push([X(u + rand() * 30), Z(200 + rand() * 25), 9 + rand() * 4]);
  palms(grove, trees);
}
