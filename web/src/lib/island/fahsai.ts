import { palms } from "./astra";
import * as T from "three";
import {
  ash,
  stone,
  teak,
  coal,
  glass,
  rail,
  white,
  leaf,
  hedge,
  paving,
  pool,
  deep,
  pink,
  linen,
  finish,
  box,
  windows,
  chair,
  mesh,
  sphere,
} from "./architecture";

// FahSai project summary, pp. 5–6 and 11. Local +Z points north as on the
// printed plan. Heights and footprints are illustrative, in metres.
// The real ridge climbs toward +X; this tilt keeps the site from reading as a
// bowl sunk below the surrounding terrain.
const lift = (x: number, z: number) => 6 + 0.32 * x - 0.18 * z;
const plots = [
  { name: "Prime Panoramic Estate", x: -31, z: -43, y: 6, a: -1.14, w: 38, d: 28 },
  { name: "Lagoon-Facing Estate", x: 1, z: 19, y: -6, a: -1.35, w: 16, d: 33 },
  { name: "Elevated Summit Estate", x: 52, z: -30, y: 17, a: -1.75, w: 33, d: 24 },
  { name: "Plot A · Tennis", x: -62, z: 11, y: -9, a: 0.16, w: 19, d: 37 },
].map((p) => ({ ...p, y: p.y + lift(p.x, p.z) }));
const forest = finish("#294b28"),
  clay = finish("#b95742"),
  court = finish("#779359"),
  grass = finish("#839748");
const { lerp, smoothstep } = T.MathUtils;
function local(p: (typeof plots)[number], x: number, z: number) {
  const c = Math.cos(p.a),
    s = Math.sin(p.a);
  return { u: (x - p.x) * c - (z - p.z) * s, v: (x - p.x) * s + (z - p.z) * c };
}
function margin(p: (typeof plots)[number], u: number, v: number) {
  return Math.max(Math.abs(u) - p.w / 2, Math.abs(v) - p.d / 2);
}
// Control points are [right on the page, down the page, deck-relative height].
// The drives meet at common stations and finish at the villa thresholds.
function drive(width: number, nodes: number[][]) {
  const curve = new T.CatmullRomCurve3(nodes.map(([x, z, y]) => new T.Vector3(x, y + lift(x, z), z)));
  const line = curve.getSpacedPoints(Math.ceil(curve.getLength() / 0.55));
  return { width, line };
}
const roads = [
  drive(4.6, [
    [-79, 31, -11],
    [-49, 44, -12],
    [-14, 60, -15],
    [12, 78, -18],
  ]),
  drive(3.8, [
    [-49, 44, -12],
    [-44, 36, -11],
    [-27, 30, -8],
    [-28, 14, -6],
    [-42, -5, -4],
    [-35, -17, -2],
    [-21, -15, 1],
    [-6, -15, 4.9],
    [15, -14, 8],
    [37, 5, 11],
    [50, 3, 13],
    [60, -5, 15],
    [65, -16, 16.5],
    [63.8, -27, 17],
  ]),
  drive(1.9, [
    [-44, 36, -11],
    [-50, 32, -10],
    [-55, 29, -9],
  ]),
  drive(2.8, [
    [-28, 14, -6],
    [-19, 5, -6.4],
    [-6, -2, -6.3],
    [8, 2, -6.2],
    [15, 9, -6.1],
    [17, 14.5, -6],
  ]),
  drive(2.8, [
    [-6, -15, 4.9],
    [-3, -30, 5.6],
    [-18.5, -37.3, 6],
  ]),
];
// Interpolate along the nearest segment. A level roadbed with feathered
// shoulders prevents the hillside from breaking through the downhill lane.
function roadbed(x: number, z: number, ground: number) {
  let best = Infinity,
    grade = ground;
  for (const { line, width } of roads) {
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1],
        b = line[i];
      const dx = x - a.x,
        dz = z - a.z;
      if (Math.abs(dx) > 12 || Math.abs(dz) > 12) continue;
      const u = b.x - a.x,
        v = b.z - a.z;
      const t = T.MathUtils.clamp((dx * u + dz * v) / (u * u + v * v), 0, 1);
      const edge = Math.hypot(dx - u * t, dz - v * t) - width / 2;
      if (edge < best) {
        best = edge;
        grade = lerp(a.y, b.y, t);
      }
    }
  }
  return lerp(grade - 0.08, ground, smoothstep(best, 1.3, 8));
}
const roadFinish = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.96 });
function accessRoads(g: T.Group) {
  const positions: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const section = [
    [-0.32, -0.65, 0x776753],
    [-0.32, 0.035, 0x958775],
    [-0.12, 0.035, 0xe0cdb1],
    [0, 0, 0xb5a48c],
    [0.19, 0, 0xc7b9a1],
  ];
  for (const [roadIndex, { line, width }] of roads.entries()) {
    const half = width / 2;
    const row = [
      ...section.map(([s, y, c]) => [s - half, y, c]),
      [0, 0.035, 0xd7c6ab],
      ...section
        .slice()
        .reverse()
        .map(([s, y, c]) => [half - s, y, c]),
    ];
    line.forEach((p, i) => {
      const tangent = line[Math.min(line.length - 1, i + 1)].clone().sub(line[Math.max(0, i - 1)]);
      tangent.y = 0;
      tangent.normalize();
      const junction = roads.some(
        ({ line: other }, j) => j !== roadIndex && other.some((q) => q.distanceToSquared(p) < 9),
      );
      row.forEach(([s, y, color], k) => {
        const n = positions.length / 3;
        positions.push(
          p.x + tangent.z * s,
          p.y +
            (junction ? Math.min(0, y) : y) -
            roadIndex * 0.004 -
            (roadIndex === 0 ? 1 - smoothstep(Math.min(i, line.length - 1 - i), 0, 14) : 0),
          p.z - tangent.x * s,
        );
        colors.push(
          ...new T.Color(junction ? 0xc7b9a1 : color)
            .multiplyScalar(0.96 + 0.04 * Math.cos(i * 0.53))
            .toArray(),
        );
        if (i && k) indices.push(n - row.length - 1, n - 1, n, n - row.length - 1, n, n - row.length);
      });
      if (i % 18 === 8 && !junction) {
        const x = p.x + tangent.z * (half + 0.58),
          z = p.z - tangent.x * (half + 0.58);
        box(g, coal, 0.14, 1, 0.14, x, p.y - 0.32, z);
        box(g, linen, 0.13, 0.13, 0.13, x, p.y + 0.68, z);
        box(g, teak, 0.19, 0.045, 0.19, x, p.y + 0.81, z);
      }
    });
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  mesh(g, geometry, roadFinish, 0, 0, 0).name = "Hillside drives";
}

function contour(x: number, z: number) {
  let h = lift(x, z) - 3 - 0.21 * z + 0.085 * x + 10 * Math.exp(-((x - 52) ** 2 + (z + 30) ** 2) / 1100);
  for (const p of plots) {
    const { u, v } = local(p, x, z);
    const grade = p === plots[3] ? -0.22 : -2.6 - 0.19 * v;
    h = lerp(p.y + grade, h, smoothstep(margin(p, u, v), 3, 18));
  }
  return roadbed(x, z, h);
}
export function hillsideHeight(x: number, z: number, base: number, raw: number) {
  const r = Math.hypot(x, z);
  return r > 136 ? raw : lerp(base + contour(x, z), raw, smoothstep(r, 86, 136));
}
function room(g: T.Group, x: number, y: number, z: number, w: number, d: number) {
  box(g, glass, w, 3.6, d, x, y, z);
  const face = z + d / 2;
  for (const side of [-1, 1]) {
    box(g, teak, 1.4, 3.5, 0.14, x + side * w * 0.27, y, face + 0.13);
    for (let k = 0; k < 7; k++)
      box(g, coal, 0.026, 3.5, 0.05, x + side * w * 0.27 - 0.6 + k * 0.2, y, face + 0.21);
  }
  for (let i = 0; i < w; i++) box(g, teak, 0.065, 0.07, 1.66, x - w / 2 + 0.48 + i, y + 3.4, face + 0.8);
  windows(g, x, y, z + d / 2, w, 3.6, Math.round(w / 2));
  for (const side of [-1, 1]) {
    box(g, stone, 0.42, 3.6, d + 0.65, x + (side * w) / 2, y, z);
    for (let i = 0; i < 11; i++)
      box(g, teak, 0.12, 3.6, 0.23, x + side * (w / 2 - 0.18 - i * 0.17), y, z + d / 2 + 0.14);
  }
  box(g, teak, w + 1, 0.12, d + 1.8, x, y + 3.48, z + 0.4);
  box(g, ash, w + 2, 0.34, d + 2.4, x, y + 3.6, z + 0.5);
}
function border(g: T.Group, x: number, y: number, z: number, w: number) {
  box(g, stone, w, 0.42, 0.84, x, y, z);
  for (let i = 0; i < w * 2; i++) {
    if (i % 5 === 0)
      mesh(g, sphere, pink, x - w / 2 + 0.24 + i * 0.5, y + 0.77, z + 0.34).scale.set(0.18, 0.15, 0.18);
    mesh(g, sphere, i % 3 ? leaf : hedge, x - w / 2 + 0.25 + i * 0.5, y + 0.52, z).scale.set(
      0.51,
      0.25 + 0.32 * Math.sin(i * 17) ** 2,
      0.48,
    );
  }
}
function platform(g: T.Group, w: number, d: number) {
  box(g, stone, w - 4, 9, d - 4, 0, -9.5, 0);
  windows(g, 0, -4.3, d / 2 - 1.98, w - 4, 3.8, 12);
  for (let x = 2 - w / 2; x < w / 2; x += 4) box(g, stone, 0.45, 6, 0.58, x, -6, d / 2 - 2);
  box(g, ash, w, 0.61, d, 0, -0.72, 0);
  box(g, paving, w, 0.12, d, 0, -0.12, 0);
}
function lounge(g: T.Group, x: number, z: number, y = 0) {
  box(g, teak, 4, 0.28, 1, x, y, z);
  box(g, linen, 4, 0.24, 1, x, y + 0.28, z);
  box(g, linen, 4, 0.55, 0.23, x, y + 0.48, z - 0.4);
  box(g, teak, 2, 0.39, 0.85, x, y, z + 1.52);
}
function dining(g: T.Group, x: number, y: number, z: number) {
  box(g, teak, 3.6, 0.12, 1.05, x, y + 0.76, z);
  for (const sign of [-1, 1]) {
    box(g, coal, 0.16, 0.76, 0.82, x + sign * 1.36, y, z);
    for (const offset of [-1.26, -0.42, 0.42, 1.26]) {
      const cx = x + offset,
        cz = z + sign * 0.91;
      box(g, teak, 0.55, 0.46, 0.55, cx, y, cz);
      box(g, linen, 0.54, 0.07, 0.54, cx, y + 0.46, cz);
      box(g, teak, 0.54, 0.5, 0.06, cx, y + 0.46, cz + sign * 0.24);
      mesh(g, sphere, white, cx, y + 0.9, z + sign * 0.3).scale.set(0.15, 0.022, 0.15);
    }
  }
}
function rim(g: T.Group, w: number, d: number, x: number, y: number, z: number) {
  for (const sign of [-1, 1]) {
    box(g, ash, w, 0.23, 0.16, x, y, z + (sign * d) / 2);
    box(g, ash, 0.16, 0.23, d, x + (sign * w) / 2, y, z);
  }
}
function prime(g: T.Group) {
  platform(g, 38, 28);
  box(g, pool, 31.8, 0.09, 5.4, -3, 0, 11.2);
  box(g, rail, 5.9, 1, 0.06, 16, 0, 13.94);
  box(g, rail, 0.06, 1, 27, 18.95, 0, 0);
  for (let i = 0; i < 4; i++) box(g, rail, 0.34, 0.03, 5, 12.6 - i * 0.38, 0.09, 11.2);
  rim(g, 25.7, 11.2, 1, 7.98, -6.5);
  dining(g, 8, 0, 1.5);
  border(g, 0, -4.35, 13.45, 33);
  // Detached upper pavilion and the stepping path from the main house.
  const annex = new T.Group();
  annex.position.set(26, -2, -8);
  g.add(annex);
  platform(annex, 10, 9);
  room(annex, 0, 0, -1, 8, 6);
  box(annex, rail, 10, 1, 0.07, 0, 0, 4.45);
  for (let i = 0; i < 6; i++) box(g, stone, 0.4, 2, 2, 19.16 + i * 0.36, -2.3 - i * 0.32, -6);
  box(g, pool, 5.4, 0.09, 22.4, -16.2, 0, -2.7);
  room(g, 2, 0, -6, 28, 11);
  box(g, ash, 31, 0.44, 16, 2, 3.6, -5);
  border(g, 2, 4.04, 2.5, 31);
  room(g, 1, 4.04, -7, 24, 9);
  box(g, grass, 25.4, 0.1, 10.9, 1, 7.98, -6.5);
  box(g, stone, 4, 1.5, 3, -6, 8, -8);
  lounge(g, 0, 1);
  lounge(g, 3, -1.6, 4.04);
  for (const x of [-9, -7, -5, 5, 7, 9]) chair(g, x, 6);
  for (const x of [12, 18]) for (const z of [1, 7]) box(g, teak, 0.19, 3, 0.19, x, 0, z);
  for (let i = 0; i < 24; i++) box(g, teak, 0.15, 0.21, 6.6, 11.8 + i * 0.28, 3, 4);
  lounge(g, 15, 3);
}
function lagoon(g: T.Group) {
  platform(g, 16, 33);
  room(g, 0, 0, -10, 14, 11);
  room(g, 0, 3.94, -9, 13.5, 11);
  box(g, ash, 16, 0.44, 5, 0, 3.5, -2);
  box(g, rail, 15, 1, 0.08, 0, 3.94, 0.4);
  lounge(g, 0, -2.63, 3.94);
  box(g, paving, 14.9, 0.09, 12.7, 0, 7.88, -8.5);
  rim(g, 15.25, 13.05, 0, 7.88, -8.5);
  box(g, deep, 5.8, 0.08, 18, -4.7, 0, 4.5);
  box(g, teak, 0.23, 0.17, 18, -7.66, 0, 4.5);
  for (let i = 0; i < 5; i++) box(g, rail, 5.6, 0.025, 0.28, -4.7, 0.08, 13.3 - i * 0.31);
  mesh(g, sphere, coal, 1.36, 0.21, 1.6).scale.set(0.8, 0.29, 0.8);
  for (let i = 0; i < 3; i++) box(g, teak, 0.66, 0.4, 0.56, 1.12, 0, 5.45 + i * 3);
  const garden = new T.Group();
  garden.position.y = -0.4;
  g.add(garden);
  palms(garden, [
    [6.6, 2, 4],
    [5.5, 6, 3.2],
    [6.4, 11, 4.5],
    [5.4, 14, 3.8],
  ]);
  for (const z of [4, 7, 10]) {
    const seat = new T.Group();
    seat.rotation.y = -Math.PI / 2;
    seat.position.set(1.1, 0, z);
    g.add(seat);
    chair(seat, 0, 0);
  }
  box(g, rail, 0.07, 1, 28, -7.9, 0, 2);
  box(g, leaf, 3.6, 0.09, 18, 6, 0, 6);
  lounge(g, 2, -3);
}
function summit(g: T.Group) {
  platform(g, 33, 24);
  room(g, -3, 0, -5, 23, 11);
  box(g, ash, 32.5, 0.5, 16, 0, 3.6, -3.5);
  border(g, 0, 4.1, 4, 32);
  room(g, -3, 4.1, -6, 19, 9);
  box(g, white, 28, 0.21, 13, 0, 8.04, -5);
  for (const x of [-14, 10, 15]) box(g, coal, 0.13, 4, 0.13, x, 4.1, 0.75);
  box(g, pool, 32.8, 0.1, 4.9, 0, 0, 9.45);
  for (const x of [-8, -6, 5, 7, 9]) chair(g, x, 5);
  lounge(g, 0, 2);
  dining(g, 12, 0, 1);
  for (const x of [9.1, 15.6]) box(g, coal, 0.12, 3.6, 0.12, x, 0, 3.95);
  for (let i = 0; i < 5; i++) box(g, rail, 0.35, 0.035, 4.8, 16.1 - i * 0.37, 0.095, 9.45);
  box(g, stone, 32.9, 1.44, 0.15, 0, -1.4, 11.99);
  for (let i = 0; i < 32; i++) box(g, ash, 0.025, 1.34, 0.02, i - 15.5, -1.36, 12.07);
  border(g, -13, 0, 5.3, 5);
}
function tennis(g: T.Group) {
  box(g, stone, 19, 5, 37, 0, -5, 0);
  box(g, clay, 19, 0.05, 37, 0, 0, 0);
  box(g, court, 13, 0.03, 26, 0, 0.05, 0);
  for (const x of [-5.49, -4.115, 4.115, 5.49, 0]) box(g, white, 0.08, 0.02, x ? 23.77 : 12.8, x, 0.08, 0);
  for (const z of [-11.88, -6.4, 6.4, 11.88])
    box(g, white, Math.abs(z) > 7 ? 11 : 8.25, 0.02, 0.08, 0, 0.08, z);
  for (let i = 0; i < 10; i++) box(g, coal, 12.8, 0.025, 0.025, 0, 0.13 + i * 0.1, 0);
  for (const x of [-6.4, 6.4]) box(g, coal, 0.1, 1.12, 0.1, x, 0, 0);
  for (const sign of [-1, 1]) {
    for (let i = -9; i <= 9; i++) box(g, coal, 0.07, 3.1, 0.07, sign * 9.42, 0, i * 2);
    for (let i = -4; i <= 4; i++) box(g, coal, 0.07, 3.1, 0.07, i * 2, 0, sign * 18.38);
    for (let j = 1; j <= 10; j++) {
      if (sign < 0) box(g, coal, 0.022, 0.024, 36.7, sign * 9.42, j * 0.3, 0);
      box(g, coal, 18.84, 0.024, 0.022, 0, j * 0.3, sign * 18.38);
    }
  }
  box(g, white, 12.8, 0.06, 0.05, 0, 1.06, 0);
}
export function fahsai(g: T.Group) {
  plots.forEach((p, i) => {
    const group = new T.Group();
    group.name = p.name;
    group.position.set(p.x, p.y, p.z);
    group.rotation.y = p.a;
    g.add(group);
    if (i !== 3) {
      const grove = new T.Group();
      grove.position.y = -8;
      group.add(grove);
      const side = p.w / 2 + 2;
      palms(grove, [
        [side, -7, 14],
        [side, -3, 12],
        [side, 5, 11],
        [side, 10, 10],
        [-side, -5, 13],
        [-side, 4, 10],
        [-side, 9, 9],
      ]);
    }
    [prime, lagoon, summit, tennis][i](group);
  });
  accessRoads(g);
  const points = roads.flatMap((r) => r.line);
  let seed = 77;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2200; i++) {
    const x = rand() * 176 - 88,
      z = rand() * 150 - 80;
    if (
      Math.hypot(x, z) > 85 ||
      Math.hypot(x + 13, z + 23) < 7 ||
      plots.some((p) => {
        const { u, v } = local(p, x, z);
        return margin(p, u, v) < 3.3;
      }) ||
      points.some((p) => (x - p.x) ** 2 + (z - p.z) ** 2 < 15)
    )
      continue;
    const h = contour(x, z),
      r = 1.1 + rand() * 2.5;
    for (let j = 0; j < 3; j++) {
      const tree = mesh(
        g,
        sphere,
        (i + j) % 4 === 0 ? hedge : i % 3 ? leaf : forest,
        x + rand() * 2 - 1,
        h + r * (0.22 + j * 0.27),
        z + rand() * 2 - 1,
      );
      tree.rotation.y = rand() * 6;
      tree.scale.set(r, r * 0.9, r * 0.91).multiplyScalar(1 - j * 0.13);
    }
  }
}
