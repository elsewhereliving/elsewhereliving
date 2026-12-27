import * as T from "three";
import {
  box,
  beam,
  mesh,
  finish,
  windows,
  water,
  sphere,
  hedge,
  leaf,
  teak,
  coal,
  linen,
  chair,
  paving,
  glass,
  stone,
  pink,
  surface,
} from "./architecture";
import { local, boards, glow, lounge, pane } from "./fiveIslands";
import { grass, walnut } from "./estates";
import { palms } from "./astra";

const clay = finish("#b24e38"),
  sand = finish("#d8ab7b"),
  plaster = finish("#f5e4ca"),
  brook = finish("#477b71", 0.22, 0.3);
brook.map = surface((x, y) => {
  const c = 193 + 33 * Math.sin(y * 0.72 + Math.cos(x * 0.13)) + 23 * Math.sin(x * 0.43 + y * 0.82);
  return [c, c, c];
});
const grain = surface((x, y) => {
  const n = 237 + 17 * Math.sin(x * 12 + y * 33) * Math.cos(y * 75 + x * 18);
  return [n, n, n];
});
for (const mat of [clay, sand, plaster]) mat.map = grain;
const V = T.Vector3;
// Recessed glazing and a raised timber surround. The two curves meet at the keystone.
export function arch(
  g: T.Group,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  pointed = true,
  trim = walnut,
  fill = glass,
) {
  const a = local(g, x, y, z),
    shape = new T.Shape();
  const r = w / 2,
    spring = h - Math.min(r * (pointed ? 1.5 : 1), h * 0.6);
  shape.moveTo(-r, 0);
  shape.lineTo(-r, spring);
  for (const s of [-1, 1]) {
    const points = [];
    for (let j = 0; j <= 12; j++) {
      const t = j / 12;
      const u = pointed ? 1 - t * t : Math.cos((t * Math.PI) / 2);
      const v = pointed ? 1.45 * t - 0.45 * t * t : Math.sin((t * Math.PI) / 2);
      points.push(new V(s * r * u, spring + (h - spring) * v, 0.03));
    }
    box(a, trim, 0.085, spring, 0.11, s * r, 0, 0.03);
    for (let j = 1; j <= 12; j++) beam(a, trim, points[j - 1], points[j], 0.09, 0.105);
    for (const p of s < 0 ? points : points.reverse()) shape.lineTo(p.x, p.y);
  }
  shape.lineTo(r, 0);
  shape.closePath();
  const geo = new T.ShapeGeometry(shape);
  const uv = geo.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / w + 0.5, uv.getY(i) / h);
  mesh(a, geo, fill, 0, 0, 0);
  if (w > 1.5) box(a, trim, 0.056, h, 0.08, 0, 0, 0.015);
}
export function planting(g: T.Group, x: number, z: number, r = 0.65) {
  for (let j = 0; j < 7; j++) {
    const t = j * 2.4 + x + z;
    const m = mesh(
      g,
      sphere,
      j % 2 ? leaf : hedge,
      x + r * 0.42 * Math.sin(t),
      r * 0.49,
      z + r * 0.42 * Math.cos(t),
    );
    m.scale.set(0.154 * r, r * (0.59 + 0.29 * Math.cos(3 * t + x)), r * 0.047);
    m.rotation.order = "YXZ";
    m.rotation.y = t;
    m.rotation.x = 0.35 + 0.47 * Math.sin(j) ** 2;
  }
  if (Math.cos(x + z) > 0)
    for (let i = 0; i < 4; i++)
      mesh(
        g,
        sphere,
        i % 2 ? pink : linen,
        x + 0.3 * r * Math.sin(i * 4),
        0.86 * r,
        z + 0.31 * r * Math.cos(i * 4),
      ).scale.setScalar(0.09 * r);
}
// Front edge at z=0, rear rooms along -Z. Floor plates follow the supplied L1 / L2 plans.
function riad(g: T.Group, two: boolean, wall: typeof sand) {
  const w = two ? 5.15 : 5.8,
    d = two ? 13.1 : 10.9,
    b = two ? 6.1 : 7;
  box(g, paving, w, 0.23, d, 0, -0.06, -d / 2);
  box(g, wall, w, 3.28, d - b, 0, 0.16, -(b + d) / 2);
  box(g, wall, w, 0.31, b, 0, 3.13, -b / 2);
  for (const s of [-1, 1]) {
    box(g, wall, 0.2, 3.2, b, s * (w / 2 - 0.1), 0.17, -b / 2);
    box(g, wall, 0.17, 0.74, d, s * (w / 2 - 0.09), 3.43, -d / 2);
    const side = local(g, (s * w) / 2, 0, -4, (s * Math.PI) / 2);
    arch(side, 0, 0.29, 0.015, 1.12, 2.55, true, coal);
    arch(side, 4 * s, 0.32, 0.015, 0.94, 2.4, true, coal);
    planting(g, s * (w / 2 + 0.36), -1.05, 0.95);
    planting(g, s * (w / 2 - 0.18), 0.29, 0.54);
  }
  box(g, wall, w, 0.56, 0.16, 0, 3.42, -d + 0.08);
  const inside = local(g, 0, 0.17, -4.7);
  lounge(inside, 0, 0);
  box(g, boards, w - 0.44, 0.65, 0.53, 0, 0.17, -b + 0.3);
  box(g, linen, w - 0.42, 0.07, 0.55, 0, 0.82, -b + 0.3);
  for (let j = -2; j <= 2; j++) box(g, coal, 0.055, 2.93, 0.08, (j * (w - 0.42)) / 4, 0.17, -1.12);
  box(g, pane, w - 0.4, 2.94, 0.035, 0, 0.17, -1.12);
  for (const x of [-1.9, 1.9]) box(g, glow, 0.11, 0.44, 0.12, x, 1.68, -1);
  if (!two) {
    box(g, wall, w, 0.78, 0.2, 0, 3.14, -0.1);
    for (const s of [-1, 1]) {
      for (const z of [-0.18, -5.7, -d + 0.18]) box(g, wall, 0.33, 0.85, 0.34, s * 2.73, 3.43, z);
      const screen = local(g, s * 2.04, 0.17, -0.13);
      for (const u of [-0.57, 0.57]) box(screen, walnut, 0.08, 2.96, 0.13, u, 0, 0);
      for (let j = 0; j < 10; j++)
        for (let k = 0; k < 4; k++)
          for (const sign of [-1, 1]) {
            const x = (k - 2) * 0.285,
              y = j * 0.293;
            beam(
              screen,
              teak,
              new V(x, y + (sign < 0 ? 0.293 : 0), 0),
              new V(x + 0.285, y + (sign > 0 ? 0.293 : 0), 0),
              0.036,
              0.04,
            );
          }
    }
    for (let j = 0; j < 6; j++) box(g, walnut, 0.14, 0.15, 0.72, j * 0.86 - 2.15, 3.46, 0.18);
    return;
  }
  const upper = local(g, 0, 3.44, -5.86);
  box(upper, clay, w, 3.02, d - 5.86, 0, 0, -(d - 5.86) / 2);
  box(upper, clay, w + 0.46, 0.18, d - 5.36, 0, 3, -(d - 5.86) / 2);
  windows(upper, 0, 0.04, 0.04, 4.17, 2.55, 3);
  for (const s of [-1, 1]) {
    windows(local(upper, (s * w) / 2, 0, -3.8, (s * Math.PI) / 2), 0, 0.25, 0.04, 2.38, 2.32, 2);
    chair(upper, s * 0.62, 2.19, 0.02);
    for (let j = 0; j < 24; j++) {
      const y = 0.17 + j * 0.123,
        cut = 1.79 * Math.sqrt(Math.max(0, 1 - Math.max(0, (y - 1.04) / 2.02)));
      box(g, teak, w / 2 - cut, 0.074, 0.1, (s * (cut + w / 2)) / 2, y, -0.055);
    }
    for (let j = 0; j < 8; j++) box(g, teak, w, 0.041, 0.055, 0, 3.49 + j * 0.128, -0.055);
  }
  for (let j = 0; j < 19; j++) box(g, clay, 1.02, (j + 1) * 0.181, 0.307, -3.06, 0, -0.54 - j * 0.3);
  box(g, clay, 1.04, 3.44, 1.24, -3.06, 0, -6.7);
  box(g, walnut, 0.05, 2.48, 1, -2.59, 3.44, -6.72);
}
// Front and rear midpoints traced in source masterplan pixels.
const singles = [
  [1176, 637, 1148, 577],
  [1089, 566, 1153, 534],
  [1069, 506, 1133, 473],
  [1082, 431, 1146, 400],
  [1058, 373, 1123, 340],
  [1165, 340, 1197, 400],
  [1221, 437, 1158, 471],
  [1240, 502, 1177, 533],
  [1271, 558, 1206, 590],
  [1304, 599, 1350, 645],
  [1264, 638, 1310, 687],
  [1221, 682, 1267, 733],
  [1178, 726, 1226, 777],
  [1024, 841, 1088, 860],
  [994, 771, 1059, 790],
  [965, 698, 1030, 718],
  [936, 625, 1001, 645],
  [1028, 561, 961, 545],
];
const doubles = [
  [1053, 585, 1030, 674],
  [1019, 494, 932, 469],
  [1025, 432, 938, 407],
  [1017, 370, 940, 325],
  [1001, 293, 942, 229],
  [1064, 287, 1029, 207],
  [1116, 290, 1115, 200],
  [1173, 292, 1195, 204],
  [1231, 294, 1278, 219],
  [1253, 379, 1313, 306],
  [1276, 440, 1339, 377],
  [1302, 509, 1364, 446],
  [1332, 549, 1422, 569],
  [1137, 730, 1116, 817],
  [1098, 650, 1077, 739],
  [883, 492, 885, 402],
  [824, 516, 815, 427],
  [775, 538, 739, 455],
];
const X = (x: number) => (x - 1090) * 0.15,
  Z = (z: number) => (z - 580) * 0.15;
function canal(g: T.Group) {
  const curve = new T.CatmullRomCurve3(
    [
      [1046, 474],
      [1058, 425],
      [1035, 358],
      [1056, 320],
      [1110, 312],
      [1199, 314],
      [1230, 380],
      [1251, 434],
      [1268, 502],
      [1302, 561],
      [1252, 607],
      [1209, 642],
      [1176, 699],
      [1152, 689],
      [1136, 645],
      [1108, 606],
      [1046, 559],
    ].map(([x, z]) => new V(X(x), 0, Z(z))),
    true,
  );
  const pts = curve.getSpacedPoints(360);
  for (let i = 0; i < 360; i++) {
    const p = pts[i].clone().lerp(pts[i + 1], 0.5),
      v = pts[i + 1].clone().sub(pts[i]);
    const a = local(g, p.x, 0, p.z, Math.atan2(v.x, v.z));
    box(a, brook, 1.94, 0.055, v.length() + 0.13, 0, -0.045, 0);
    for (const s of [-1, 1]) {
      box(a, paving, 1, 0.05, v.length() + 0.28, s * 1.65, -0.026, 0);
      mesh(a, sphere, stone, s * 0.99, 0.028, 0).scale.set(
        0.17,
        0.08 + 0.047 * Math.sin(i * 16),
        0.23 + 0.08 * Math.sin(i * 5),
      );
      if ((i + s) % 3 === 0) planting(a, s * 1.06, 0, 0.24 + 0.16 * Math.sin(i) ** 2);
    }
  }
  for (const [x, z, t] of [
    [1046, 474, 0],
    [1209, 642, 0.78],
  ]) {
    const a = local(g, X(x), 0, Z(z), t);
    const pt = (i: number, y: number, s: number) => new V(i * 0.2, y + 0.32 * (1 - (i * i) / 64), s * 0.76);
    for (let i = -8; i <= 8; i++) {
      box(a, boards, 0.203, 0.112, 1.65, i * 0.2, pt(i, 0, 0).y, 0).rotation.z = -i * 0.05;
      for (const s of [-1, 1]) {
        if (i % 4 === 0) beam(a, walnut, pt(i, 0, s), pt(i, 0.94, s), 0.085);
        if (i < 8)
          for (const h of [0.52, 0.87])
            beam(
              a,
              sand,
              pt(i, h - 0.08 * Math.abs(Math.sin(i * 0.785)), s),
              pt(i + 1, h - 0.08 * Math.abs(Math.sin((i + 1) * 0.785)), s),
              0.035,
            );
      }
    }
  }
}
export function casaBlanca(g: T.Group) {
  const outline = [
    [711, 430],
    [916, 363],
    [894, 181],
    [1294, 181],
    [1355, 378],
    [1460, 577],
    [1275, 727],
    [1120, 941],
    [1080, 1120],
    [963, 1065],
  ];
  const shape = new T.Shape(outline.map(([x, z]) => new T.Vector2(X(x), -Z(z))));
  mesh(g, new T.ExtrudeGeometry(shape, { depth: 0.42, bevelEnabled: false }), grass, 0, -0.43, 0).rotation.x =
    -Math.PI / 2;
  const trees: number[][] = [];
  for (const rows of [singles, doubles])
    rows.forEach(([x, z, u, v], i) => {
      const a = local(g, X(x), 0, Z(z), Math.atan2(x - u, z - v));
      riad(a, rows === doubles, i < 9 && rows === singles ? sand : plaster);
      if (i >= 9 || rows === doubles)
        trees.push([
          X(u) + 3.72 * Math.cos(a.rotation.y),
          Z(v) - 3.72 * Math.sin(a.rotation.y),
          7 + 2 * Math.sin(i * 32),
        ]);
    });
  for (const [x, z] of [
    [1027, 449],
    [1072, 466],
    [1107, 413],
    [1202, 418],
    [1143, 315],
    [994, 583],
    [1127, 674],
    [1223, 601],
    [1267, 478],
    [1074, 533],
    [1028, 391],
    [1170, 385],
    [1179, 659],
  ])
    trees.push([X(x), Z(z), 7.8 + 1.4 * Math.sin(x)]);
  canal(g);
  const court = local(g, X(917), 0, Z(707), 0.39);
  box(court, paving, 16, 0.41, 47, 0, -0.35, 11);
  const shade = new T.ConeGeometry(1.45, 0.52, 12),
    rim = new T.CylinderGeometry(1.45, 1.45, 0.075, 12);
  for (const [z, w, d] of [
    [0, 6, 18.6],
    [20, 6, 11.8],
    [33, 4, 4],
  ]) {
    water(court, 0, z, w, d, 0.035);
    for (let i = 0; i < Math.floor(d / 3.5); i++)
      for (const s of [-1, 1]) {
        const a = local(court, s * (w / 2 + 1.84), 0.06, z - d / 2 + 2 + i * 3.57, (-s * Math.PI) / 2);
        for (const x of [-0.65, 0.65]) chair(a, x, 0);
        box(a, walnut, 0.063, 2.33, 0.063, 0, 0, -0.76);
        mesh(a, shade, linen, 0, 2.45, -0.76);
        mesh(a, rim, clay, 0, 2.19, -0.76);
      }
  }
  const lobby = local(court, 0, 0.065, 39, Math.PI);
  box(lobby, plaster, 18, 7, 6, 0, 0, -1);
  box(lobby, clay, 18.3, 0.34, 6.32, 0, 7, -1);
  for (const s of [-1, 1]) {
    box(lobby, plaster, 5.1, 4.36, 6, s * 6.43, 0, 4.98);
    box(lobby, clay, 5.35, 0.33, 6.22, s * 6.43, 4.32, 4.98);
    arch(lobby, s * 6.43, 0.04, 8, 3.5, 3.92, false);
    for (let j = 0; j < 3; j++) arch(lobby, s * (2.18 + j * 2.42), 4.56, 2.02, 1.35, 2.14, false);
    for (let i = 0; i < 3; i++) {
      const side = local(lobby, s * 3.86, 0, 3.2 + i * 1.78, (-s * Math.PI) / 2);
      arch(side, 0, 0, 0, 1.46, 3.57, false, walnut);
      box(side, glow, 0.14, 0.62, 0.18, 0.79, 1.55, 0.09);
    }
    planting(lobby, s * 3.18, 3.52, 1.25);
    planting(lobby, s * 3.61, 7.8, 1.12);
    box(lobby, glow, 0.18, 0.82, 0.2, s * 3.22, 1.52, 2.12);
  }
  arch(lobby, 0, 0, 2.03, 5, 4.39, false, walnut, walnut);
  arch(lobby, 0, 0, 2.12, 2.56, 3.24, false, teak, sand);
  for (const s of [-1, 1]) {
    box(lobby, walnut, 0.06, 0.44, 0.06, s * 1.26, 1.08, 2.86);
    box(lobby, glow, 0.35, 0.26, 0.32, s * 1.26, 1.51, 2.86);
  }
  box(lobby, clay, 3.44, 1, 0.94, 0, 0, 2.8);
  box(lobby, linen, 3.6, 0.09, 1, 0, 1, 2.8);
  for (let i = 0; i < 10; i++) palms(court, [[-8.41, i * 4.5 - 9, 7 + Math.sin(i) * 1.6]]);
  for (let i = 0; i < outline.length; i++) {
    const [x, z] = outline[i],
      [u, v] = outline[(i + 1) % outline.length];
    const n = Math.ceil((Math.hypot(x - u, z - v) * 0.15) / 1.22);
    for (let j = 0; j < n; j++) {
      const px = X(x + ((u - x) * j) / n),
        pz = Z(z + ((v - z) * j) / n);
      if (j % 5 === 0) trees.push([px, pz, 6 + 3 * Math.sin(i + j) ** 2]);
      mesh(g, sphere, j % 3 ? hedge : leaf, px, 0.6, pz).scale.set(
        1.2,
        0.74 + 0.9 * Math.sin(i + j * 14) ** 2,
        1.12,
      );
    }
  }
  palms(g, trees);
}
