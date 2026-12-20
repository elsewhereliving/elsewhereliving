import * as T from "three";
import {
  box,
  finish,
  mesh,
  sphere,
  ash,
  white,
  stone,
  teak,
  coal,
  rail,
  linen,
  leaf,
  planter,
  chair,
  water,
  pool,
} from "./architecture";
import { deck, guard, room, table, lounge, shade } from "./estates";
import { palms } from "./astra";

// Local axes follow the supplied Ariya Season plan. Scale and grades are
// estimates. The plot immediately before A5 is inferred from A10–A5.
const X = (u: number) => (u - 950) * 0.26,
  Z = (v: number) => (v - 1050) * 0.26;
const grade = (z: number) => z * 0.22;
const plots = [
  ["A5", 1284, 1557],
  ["A6", 1233, 1524],
  ["B15", 855, 683],
  ["B19", 845, 567],
  ["A7", 1182, 1483],
  ["A8", 1134, 1446],
  ["A9", 1090, 1395],
  ["A10", 1045, 1344],
  ["A11", 1000, 1286],
  ["B17", 997, 619],
  ["B18", 922, 594],
  ["B16", 742, 627],
  ["B12", 934, 708],
  ["B11", 1011, 738],
  ["B10", 687, 729],
  ["B9", 775, 756],
  ["B8", 856, 790],
  ["B7", 940, 816],
  ["B6", 1020, 844],
  ["B3", 752, 871],
  ["B2", 668, 835],
] as const;
export const ariyaPlots = plots.map(([n, u, v]) => {
  const z = Z(v),
    a = n.startsWith("A");
  return { n, x: X(u), z, y: grade(z), yaw: Math.PI - (n === "B16" ? 0.69 : n === "B10" ? 0.5 : 0.31), a };
});
// Villas currently for sale, in the order their buttons appear.
export const featured = ["A5", "A6", "B7", "B10", "B15", "B19"].map((n) => ariyaPlots.find((p) => p.n === n)!);
export const ariyaID = (label: string) => "bangpor-3bed-seaview-pool-villa-type-" + label[0].toLowerCase();
export function ariyaHeight(x: number, z: number, base: number, raw: number) {
  const blend = T.MathUtils.smoothstep(Math.max(Math.abs(x) - 144, Math.abs(z) - 203), 0, 94);
  let level = grade(z);
  // Cut the uphill part of each terrace, keeping the pool edge elevated.
  for (const p of ariyaPlots) {
    const dx = x - p.x,
      dz = z - p.z;
    if (Math.abs(dx) > 16 || Math.abs(dz) > 16 || level <= p.y) continue;
    const c = Math.cos(p.yaw),
      s = Math.sin(p.yaw);
    const edge = Math.max(
      Math.abs(dx * c - dz * s) - (p.a ? 5.2 : 8),
      Math.abs(dx * s + dz * c) - (p.a ? 11.5 : 8),
    );
    level = T.MathUtils.lerp(p.y, level, T.MathUtils.smoothstep(edge, 0, 2.4));
  }
  return T.MathUtils.lerp(base + level - 0.45, raw, blend);
}
const shingle = finish("#8d8883"),
  asphalt = finish("#69696a"),
  lawn = finish("#487344");
function gable(g: T.Group, x: number, y: number, z: number, w: number, d: number, angle: number) {
  const length = w / 2 / Math.cos(angle);
  for (const s of [-1, 1]) {
    const roof = box(g, shingle, length, 0.19, d, x + (s * w) / 4, y + (w / 4) * Math.tan(angle), z);
    roof.rotation.z = -s * angle;
    for (let i = 0; i < 11; i++) {
      const strip = box(
        g,
        coal,
        0.042,
        0.056,
        d,
        x + ((s * w) / 2) * (i / 11),
        y + 0.18 + (((1 - i / 11) * w) / 2) * Math.tan(angle),
        z,
      );
      strip.rotation.z = -s * angle;
    }
  }
}
function villa(g: T.Group, a: boolean) {
  const w = a ? 10.4 : 16,
    d = a ? 23 : 16;
  box(g, stone, w - 1, 5, d - 1, 0, -6.5, 0);
  deck(g, 0, 0, 0, w, d);
  room(g, 0, 0, -0.7, w - 0.65, d / 2 - 1, white, 3.32);
  box(g, ash, w + 0.4, 0.16, d / 2, 0, 3.32, -d / 4);
  const roof = new T.Group();
  g.add(roof);
  roof.position.set(0, 3.44, -d / 4);
  roof.rotation.y = Math.PI / 2;
  gable(roof, 0, 0, 0, d / 2 + 0.42, w + 0.52, 0.37);
  if (a) {
    room(g, 2.34, -3.62, 11.02, 5.18, 10.84, white, 3.58);
    box(g, teak, 5.5, 0.12, 10.9, 2.41, 0.01, 5.8);
    water(g, -2.84, 4.78, 4.2, 10.25);
    guard(g, 2.42, 0.13, 11.18, 5.5);
    for (const x of [-0.3, 5.12]) box(g, rail, 0.05, 1, 10.45, x, 0.12, 5.92);
    table(g, 2.48, 0.14, 7.48, 2.15);
    planter(g, 4.7, 4.6, 3, true);
    for (const x of [1, 2.2]) chair(g, x, 3.65, 0.14);
    box(g, teak, 5.36, 0.09, 3.18, 2.41, 3.19, 1);
    box(g, pool, 4.2, 0.41, 0.09, -2.84, -0.31, 9.94);
    shade(g, 2.41, 0, 1, 5.28, 3.12, coal);
  } else {
    room(g, -4.94, -3.61, 7.82, 5.83, 9.65, white, 3.59);
    water(g, 3.04, 5.43, 9.26, 4.5);
    box(g, pool, 9.26, 0.43, 0.09, 3.04, -0.32, 7.72);
    box(g, white, 9.55, 1.7, 0.3, 3.04, -2.02, 7.67);
    for (const x of [-7.47, -2.53]) for (const z of [2.74, 7.64]) box(g, coal, 0.13, 2.86, 0.13, x, 0, z);
    gable(g, -5, 2.85, 5.21, 6, 6, 0.64);
    lounge(g, -5, 0, 5.18);
    guard(g, -5, 0, 7.95, 5.84);
    for (const x of [-7.9, 7.9]) box(g, rail, 0.06, 1, 7.8, x, 0, 3.86);
    box(g, linen, 3, 0.51, 0.85, 1.5, 0, 0.52);
    for (const x of [4.1, 5.5]) chair(g, x, 1.62);
    planter(g, 7.32, 1.4, 2.6, true);
    for (const side of [-1, 1]) {
      box(g, coal, 5, 0.115, 0.12, -5, 2.82, 5.21 + side * 2.52);
      box(g, teak, 0.11, 1.72, 0.12, -5, 2.86, 5.21 + side * 2.52);
    }
  }
}
export function ariya(g: T.Group) {
  for (const p of ariyaPlots) {
    const unit = new T.Group();
    g.add(unit);
    unit.name = p.n;
    unit.position.set(p.x, p.y, p.z);
    unit.rotation.y = p.yaw;
    villa(unit, p.a);
  }
  // Smaller plots below the A row have obscured numbers on the plan.
  const lower = [
    [940, 1424],
    [999, 1462],
    [969, 1537],
    [1051, 1525],
    [1127, 1583],
    [1037, 1593],
    [1110, 1652],
    [1215, 1656],
    [1183, 1731],
  ];
  for (const [u, v] of lower) {
    const home = new T.Group();
    g.add(home);
    home.position.set(X(u), grade(Z(v)), Z(v));
    home.rotation.y = Math.PI - 0.5;
    box(home, stone, 11, 3, 12, 0, -3, 0);
    room(home, 0, 0, 1, 10, 7, white);
    gable(home, 0, 3.6, -2.5, 11, 8, 0.38);
    water(home, 0, 3.96, 8.6, 3.4);
  }
  // Continuous roads, using the same fall as the estate terrain.
  const paths = [
    [
      [390, 595],
      [658, 535],
      [710, 503],
      [815, 294],
      [925, 192],
    ],
    [
      [707, 505],
      [754, 455],
      [943, 511],
      [1058, 565],
      [1060, 672],
      [1113, 737],
      [1081, 799],
      [1054, 904],
      [855, 938],
      [756, 960],
      [642, 1020],
      [650, 1120],
      [773, 1282],
      [739, 1365],
      [516, 1294],
    ],
    [
      [705, 505],
      [749, 577],
      [1030, 673],
      [1060, 672],
    ],
    [
      [807, 598],
      [781, 682],
      [673, 659],
      [626, 694],
      [634, 760],
      [759, 802],
      [1038, 881],
    ],
    [
      [765, 680],
      [1046, 777],
    ],
    [
      [753, 965],
      [745, 1077],
      [905, 1253],
      [922, 1315],
      [1108, 1518],
      [1283, 1634],
      [1338, 1395],
      [1426, 1095],
    ],
    [
      [868, 934],
      [914, 1178],
      [920, 1307],
      [890, 1473],
      [1097, 1681],
      [1191, 1948],
    ],
    [
      [917, 1185],
      [1040, 1192],
      [1377, 1260],
    ],
    [
      [1026, 1195],
      [1259, 1435],
      [1320, 1471],
    ],
  ];
  const roadPoints: T.Vector3[] = [];
  for (const nodes of paths) {
    const curve = new T.CatmullRomCurve3(nodes.map(([u, v]) => new T.Vector3(X(u), 0, Z(v))));
    const line = curve.getSpacedPoints(Math.ceil(curve.getLength() / 2));
    roadPoints.push(...line);
    const vertices: number[] = [],
      idx: number[] = [];
    line.forEach((p, i) => {
      const dir = curve.getTangentAt(i / (line.length - 1));
      for (const side of [-2.25, 2.25]) {
        const z = p.z + dir.x * side;
        vertices.push(p.x - dir.z * side, grade(z) - 0.31, z);
      }
      const k = i * 2;
      if (i) idx.push(k - 2, k - 1, k, k, k - 1, k + 1);
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    mesh(g, geo, asphalt, 0, 0, 0);
  }
  // Entry lobby, upper restaurant, wellness area and poolside pavilions.
  for (const [u, v, w, d, a] of [
    [789, 489, 13, 12, -0.3],
    [917, 337, 13, 9, 0.7],
    [946, 418, 16, 13, 0.7],
    [813, 1007, 19, 21, 0.26],
    [838, 1118, 13, 16, 0.3],
    [948, 1127, 6, 16, 0.55],
    [968, 983, 6, 9, 0.1],
    [1053, 984, 6, 9, -0.19],
  ]) {
    const unit = new T.Group();
    g.add(unit);
    unit.position.set(X(u), grade(Z(v)), Z(v));
    unit.rotation.y = a;
    box(unit, stone, w, 6, d, 0, -4, 0);
    room(unit, 0, 2, d / 2, w, d, ash);
    gable(unit, 0, 5.65, 0, w + 1, d + 1, 0.4);
  }
  water(g, X(1008), Z(995), 12, 19, grade(Z(995)) + 2);
  box(g, stone, 12, 8, 19, X(1008), grade(Z(995)) - 6, Z(995));
  const park = new T.Group();
  g.add(park);
  park.rotation.x = -Math.atan(0.22);
  park.position.set(X(842), grade(Z(422)) - 0.36, Z(422));
  box(park, asphalt, 23, 0.11, 18, 0, 0, 0);
  for (let i = -4; i <= 4; i++)
    for (const s of [-1, 1]) box(park, white, 0.085, 0.018, 5, i * 2.6, 0.11, s * 6);
  let seed = 312;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2300; i++) {
    const x = rand() * 272 - 136,
      z = rand() * 390 - 195;
    if (
      lower.some(([u, v]) => Math.abs(x - X(u)) < 8 && Math.abs(z - Z(v)) < 8) ||
      ariyaPlots.some((p) => Math.abs(x - p.x) < 12 && Math.abs(z - p.z) < 13) ||
      roadPoints.some((p) => (x - p.x) ** 2 + (z - p.z) ** 2 < 19)
    )
      continue;
    if ((z < -150 && Math.abs(x + 15) < 30) || (Math.abs(z) < 29 && Math.abs(x + 10) < 41)) continue;
    const r = 1.15 + rand() * 2.28;
    mesh(g, sphere, i % 3 ? leaf : lawn, x, grade(z) + 1, z).scale.set(r, r * 1.1, r);
    if (i % 8 === 0) {
      const grove = new T.Group();
      g.add(grove);
      grove.position.y = grade(z) - 1;
      palms(grove, [[x, z, 9 + rand() * 4]]);
    }
  }
}
