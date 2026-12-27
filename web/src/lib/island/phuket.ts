import { palms } from "./astra";
import * as T from "three";
import {
  box,
  mesh,
  finish,
  white,
  stone,
  teak,
  coal,
  linen,
  hedge,
  leaf,
  sphere,
  glass,
  paving,
  water,
  chair,
} from "./architecture";
import { local, boards, granite, glow, pane, lounge } from "./fiveIslands";
import { table, grass, walnut } from "./estates";
import { bed } from "./bangRak";
import { projects, sites, type Point } from "./phuketPlans";
const asphalt = finish("#646665"),
  bronze = finish("#58463c"),
  roof = finish("#e5e2db"),
  sage = finish("#709353");
type G = T.Group;
type Mat = T.MeshStandardMaterial;
type Lot = (typeof sites)[number]["lots"][number];
function strip(g: G, m: Mat, [x, z]: Point, [u, v]: Point, width: number, y: number, h: number) {
  const length = Math.hypot(x - u, z - v);
  if (length > 0.01)
    box(g, m, length, h, width, (x + u) / 2, y, (z + v) / 2).rotation.y = Math.atan2(z - v, u - x);
}
function ground(g: G, points: Point[], m: Mat, y: number) {
  const geo = new T.ShapeGeometry(new T.Shape(points.map(([x, z]) => new T.Vector2(x, -z))));
  const uv = geo.attributes.uv;
  for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) / 9, uv.getY(j) / 9);
  mesh(g, geo, m, 0, y, 0).rotation.x = -Math.PI / 2;
}
function tree(g: G, x: number, z: number, h: number) {
  box(g, walnut, 0.15, h, 0.15, x, 0, z);
  for (let j = 0; j < 8; j++) {
    const a = j * 2.4 + x,
      r = h * 0.21;
    mesh(
      g,
      sphere,
      [sage, leaf, hedge][j % 3],
      x + r * Math.sin(a),
      h * (0.85 + 0.1 * Math.sin(j * 4)),
      z + r * Math.cos(a),
    ).scale.set(r * 1.14, r * 1.24, r * 1.21);
  }
}
function rosette(g: G, x: number, z: number) {
  for (let k = 0; k < 11; k++) {
    const a = k * 2.4 + x,
      tilt = 0.34 + k * 0.092;
    const m = mesh(
      g,
      sphere,
      [leaf, hedge, sage][k % 3],
      x + 0.32 * Math.sin(a),
      0.21 + 0.55 * Math.cos(tilt),
      z + 0.32 * Math.cos(a),
    );
    m.scale.set(0.145, 0.66, 0.055);
    m.rotation.set(tilt, a, 0.15, "YXZ");
  }
}
function border(g: G, x: number, z: number, length: number) {
  for (let j = 0; j < length * 1.6; j++) {
    const a = j * 2.3;
    mesh(g, sphere, j % 2 ? hedge : sage, x + 0.16 * Math.cos(a), 0.34, z + j * 0.625).scale.set(
      0.51,
      0.52 + 0.22 * Math.sin(a),
      0.55,
    );
  }
}
// Sloping warm soffit and independent fascia. The glazing stops beneath
// the high edge and a row of lights follows the soffit.
function lid(g: G, w: number, d: number, h: number, slope = 0, top = roof) {
  const cap = local(g, 0, h, 0);
  cap.rotation.x = -Math.atan(slope);
  box(cap, boards, w + 0.96, 0.115, d + 0.95, 0, 0, 0);
  box(cap, top, w + 1.04, 0.2, d + 1.03, 0, 0.11, 0);
  box(cap, bronze, w + 1.05, 0.055, d + 1.05, 0, 0.075, 0);
  for (let x = 0.55; x < w; x += 1.42) box(cap, glow, 0.075, 0.03, 0.075, x - w / 2, -0.02, d / 2 + 0.22);
}
function bay(
  p: G,
  x: number,
  z: number,
  yaw: number,
  w: number,
  d: number,
  h: number,
  kind: "hall" | "suite" | "upper",
  slope = 0,
  cap = true,
  frame = coal,
) {
  const g = local(p, x, 0, z, yaw),
    b = d / 2,
    f = h + b * slope,
    back = h - b * slope;
  box(g, paving, w, 0.19, d, 0, -0.19, 0);
  box(g, white, w, back, 0.19, 0, 0, -b + 0.09);
  for (const s of [-1, 1]) {
    const xx = s * (w / 2 - 0.1);
    box(g, white, 0.18, back, d * 0.65, xx, 0, -d * 0.175);
    if (slope)
      for (let k = 0; k < 18; k++)
        box(
          g,
          white,
          0.18,
          (((k + 0.5) * d * 0.65) / 18) * slope,
          (d * 0.65) / 18 + 0.005,
          xx,
          back,
          -b + ((k + 0.5) * d * 0.65) / 18,
        );
    box(g, pane, 0.05, h, d * 0.35, xx, 0, d * 0.325);
    box(g, frame, 0.1, f, 0.1, xx, 0, b - 0.05);
    box(g, frame, 0.1, h, 0.1, xx, 0, d * 0.15);
    for (let j = 0; j < 5; j++)
      box(g, linen, 0.114, f - 0.07, 0.15, xx - s * (0.13 + 0.1 * j), 0, b - 0.25 - 0.07 * (j % 2));
  }
  const n = Math.max(3, Math.round(w / 1.65));
  for (let k = 0; k <= n; k++) box(g, frame, 0.063, f, 0.11, (w - 0.2) * (k / n - 0.5), 0, b - 0.056);
  for (const y of [0, f - 0.07, ...(f > 4 ? [3.12] : [])]) box(g, frame, w, 0.075, 0.12, 0, y, b - 0.06);
  for (const s of [-1, 1]) box(g, pane, w * 0.35, f, 0.045, s * w * 0.32, 0, b - 0.06);
  if (f > 4) box(g, glass, w - 0.1, f - 3.2, 0.04, 0, 3.2, b - 0.088);
  if (kind === "hall" || kind === "upper") {
    box(g, boards, w * 0.4, h * 0.8, 0.09, -w * 0.25, 0.03, -b + 0.22);
    for (let j = 0; j < 15; j++) box(g, walnut, 0.042, h * 0.8, 0.05, -w * 0.44 + j * 0.075, 0.03, -b + 0.28);
    box(g, coal, 1.95, 1.1, 0.075, -w * 0.22, 1.06, -b + 0.3);
    box(g, teak, 3.42, 0.36, 0.44, -w * 0.235, 0.18, -b + 0.41);
  }
  if (kind === "hall") {
    lounge(g, -w * 0.25, -0.94);
    table(g, w * 0.2, 0, 0.54, Math.min(3, w * 0.34));
    box(g, boards, w * 0.47, 0.92, 0.84, w * 0.22, 0, -b + 0.61);
    box(g, white, w * 0.47, 0.08, 0.91, w * 0.22, 0.92, -b + 0.61);
    for (let j = -1; j <= 1; j++) {
      box(g, coal, 0.024, h - 2.06, 0.024, w * 0.2 + j * 0.77, 2.08, 0.54);
      mesh(g, sphere, glow, w * 0.2 + j * 0.77, 2.05, 0.54).scale.set(0.17, 0.17, 0.17);
    }
  } else if (kind === "suite") {
    box(g, boards, w - 0.33, 1.49, 0.14, 0, 0, -b + 0.21);
    bed(g, 0, -b + 1.56);
  } else lounge(g, 0, -0.9);
  if (cap) lid(g, w, d, h, slope, slope >= 0.23 ? boards : roof);
  return g;
}
function carport(g: G, x: number, z: number, w: number, d: number) {
  box(g, granite, w, 0.12, d, x, -0.17, z);
  for (const s of [-1, 1])
    for (const a of [-1, 1])
      box(g, white, 0.21, 3.05, 0.21, x + s * (w / 2 - 0.19), 0, z + a * (d / 2 - 0.22));
  box(g, boards, w, 0.13, d, x, 3, z);
  box(g, white, w + 0.15, 0.19, d + 0.1, x, 3.13, z);
  for (let j = 0; j < 14; j++)
    box(g, bronze, 0.08, 2.97, 0.15, x - w / 2 + 0.24, 0, z - d / 2 + 0.22 + (j * (d - 0.44)) / 13);
  for (let j = 1; j < 3; j++) box(g, stone, 0.09, 0.02, d * 0.8, x - w / 2 + (j * w) / 3, -0.05, z);
}
function sala(g: G, x: number, z: number, w: number, d: number) {
  const v = local(g, x, 0, z);
  box(v, boards, w, 0.18, d, 0, -0.16, 0);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) box(v, white, 0.19, 3.24, 0.19, a * (w / 2 - 0.13), 0, b * (d / 2 - 0.13));
  lid(v, w, d, 3.2);
  table(v, 0, 0.02, 0, 2.44);
}
// +Z points towards the access road. Side gates and mirrored lots use
// the same courtyard axes as the floor drawings.
export function house(g: G, i: number, n: number) {
  const ch = i === 0,
    ct = i === 1 && !longCourt(i, n),
    kk = i === 2,
    mk = i === 3;
  const wide = kk && [6, 10, 16, 17, 18, 19, 20, 21, 22, 23, 27].includes(n);
  const four = ct && [1, 7, 12, 13, 14, 15, 16].includes(n);
  const [w, d] = dimensions(i, n),
    a = w / 2,
    b = d / 2;
  box(g, paving, w - 2, 0.17, d - 2, 0, -0.18, 0);
  const frame = ch ? coal : bronze;
  if (ct || wide) {
    const hallW = ct ? 7.96 : 9.1;
    bay(
      g,
      -a + 3.8,
      -b + 1.4 + hallW / 2,
      Math.PI / 2,
      hallW,
      5.8,
      4.36,
      "hall",
      ct ? 0.065 : 0.24,
      true,
      frame,
    );
    if (wide) {
      // B1 has a rear suite perpendicular to the main living bay.
      bay(g, -0.54, -b + 3.32, 0, 5.21, 4.65, 3.18, "suite");
      box(g, white, 5.8, 3.11, 2.27, -a + 3.8, 0, 1.57);
      box(g, boards, 0.15, 3.15, 2.3, -a + 6.71, 0, 1.57);
    }
    const side = ct ? 3.35 : 3.1;
    const count = four ? 3 : 2;
    const unit = (w - 8.2) / count;
    for (let j = 0; j < count; j++)
      bay(g, -a + 7.25 + unit * (j + 0.5), b - 3.96, Math.PI, unit, 5.65, side, "suite");
    bay(g, -a + 3.8, b - 7.1, Math.PI / 2, 3.22, 5.7, 3.18, "suite");
    carport(g, -a + 3.66, b - 2.78, 5.7, 5.48);
    const len = ct ? (four ? 12 : 10) : 9.1,
      z = -b + (ct ? 5.5 : 7.9);
    water(g, a - 1.52 - len / 2, z, len, 4, -0.085);
    for (let k = 0; k < 2; k++)
      chair(local(g, ct ? -2.4 : -2, 0, z + (k - 0.5) * 1.18, Math.PI / 2), 0, 0, 0.02);
    box(g, grass, w - 8, 0.13, ct ? 3 : 4.6, 3, -0.11, -b + (ct ? 1.65 : 2.5));
    tree(g, a - 2, -b + 1.36, 4.5);
    border(local(g, 0, 0, -b + 0.58, Math.PI / 2), 0, wide ? 2.7 : -a + 7.4, wide ? 6.8 : w - 9);
    palms(g, [
      [wide ? 4.7 : -2.8, -b + 1.65, 5.4],
      [a - 1, b - 1.32, 4.72],
    ]);
    if (!wide) tree(g, -a + 7.99, -b + 1.7, 3.5);
    const garden = local(g, 0, 0, -b + 1.12);
    for (let j = 0; j < 7; j++) rosette(garden, a - 2 - j * 1.48, 0);
    rosette(g, -a + 6.99, 1.03);
    rosette(g, -a + 7.4, 1.48);
    border(g, a - 0.52, -b + 0.6, d - 1.2);
  } else {
    const hall = ch ? 11 : mk ? 12 : kk ? 9.4 : 10.1,
      h = ch ? 3.72 : mk ? 4.18 : 4.32;
    const hx = -a + 4.1;
    const split = longCourt(i, n) && [1, 7].includes(n);
    bay(
      g,
      hx,
      split ? 1.75 : 0,
      Math.PI / 2,
      split ? hall - 3.5 : hall,
      6.1,
      h,
      "hall",
      ch ? 0 : mk ? 0.16 : 0.26,
      !ch,
      frame,
    );
    const rear = hall / 2 + 2.65;
    for (const s of [-1, 1])
      bay(g, (s * (w - 2.3)) / 4, -rear, 0, (w - 2.3) / 2, 5.16, 3.4, "suite", 0, !ch, frame);
    if (ch) {
      for (const s of [-1, 1]) box(g, white, 0.22, 3.7, 0.22, hx + s * 2.8, 0, 10.48);
      const upper = local(g, 0, 3.72, 0);
      bay(upper, hx, 0, Math.PI / 2, hall, 6.1, 3.45, "upper", 0, true, coal);
      for (const s of [-1, 1]) {
        bay(upper, s * 3.66, -rear, 0, 7.32, 5.16, 3.45, "suite", 0, true, coal);
        for (let k = 0; k < 11; k++) box(upper, teak, 0.09, 3.44, 0.14, s * (5 + 0.15 * k), 0, -rear + 2.68);
      }
      bay(upper, hx, 8.12, Math.PI / 2, 5.15, 6.1, 3.45, "suite", 0, true, coal);
      box(g, coal, 6.42, 0.31, 16.5, hx, 3.44, 2.69);
      box(g, white, 14.9, 0.33, 5.48, 0, 3.4, -rear);
    } else bay(g, 2.81, hall / 2 + 2.42, Math.PI, kk ? 5.39 : 6.52, 4.71, 3.25, "suite");
    const px = ch ? 4.51 : mk ? 2.18 : 4.15;
    water(g, px, 0, 4, ch ? 10.4 : mk ? 10 : kk ? 8.6 : 10, -0.085);
    if (ch) {
      chair(g, 0.24, 2.8, 0);
      chair(g, 1.31, 2.8, 0);
      box(g, grass, 5.6, 0.145, 4.5, 4.48, -0.13, 11.57);
      tree(g, 7.33, -4.6, 4.86);
      palms(g, [
        [7.38, 4.86, 6.8],
        [2.3, 12.5, 6.22],
      ]);
    } else {
      palms(g, [
        [a - 1.06, -4.89, 5.41],
        [a - 1.2, b - 1.63, 4.45],
      ]);
      tree(g, a - 1.35, 4.46, 3.36);
    }
    for (let j = 0; j < 5; j++) rosette(g, a - 0.75, -4.6 + j * 2.2);
    rosette(g, -a + 7.76, -4.38);
    if (mk) sala(g, 6.26, 0, 3.8, 4.98);
    if (ch) {
      lounge(local(g, 3.25, 0.04, 7.61, Math.PI), 0, 0);
      tree(g, 6.34, 10.52, 4.4);
    }
    carport(g, hx, b - 3.04, 6, 5.95);
    if (longCourt(i, n) && [1, 7].includes(n)) bay(g, hx, -3.25, Math.PI / 2, 3.45, 6.13, 3.27, "suite");
    box(g, grass, w - 2, 0.12, 1.03, 0, -0.115, -b + 0.68);
    tree(g, -a + 1.42, -b + 1.28, 4.7);
    border(g, a - 0.46, -b + 0.6, d - 1.2);
    for (let j = 0; j < 7; j++) box(g, stone, 0.96, 0.055, 0.46, -a + 7.97, -0.02, b - 0.64 - 0.62 * j);
  }
}
function longCourt(i: number, n: number) {
  return i === 1 && [1, 7, 8, 9, 10, 11, 17, 18, 19, 20].includes(n);
}
export function dimensions(i: number, n: number): Point {
  if (i === 0) return [17, 30];
  if (i === 1) return longCourt(i, n) ? [17, 23] : [26, 19.3];
  if (i === 2) return [6, 10, 16, 17, 18, 19, 20, 21, 22, 23, 27].includes(n) ? [20, 22] : [15, 22];
  return [20, 30];
}
// Eye-level view across the pool to the living room, in house coordinates:
// eye x, y, z then look-at x, y, z. Each eye stands clear of planting and roofs.
function courtyardEye(i: number, n: number) {
  const [w] = dimensions(i, n);
  if (i === 0) return [6.2, 2.6, 7, -1.5, 2.6, -1.5];
  if (i === 1) return w === 26 ? [7.5, 1.9, 0.5, -6, 1.6, -4.5] : [5.6, 2, 4.3, -1.5, 1.5, -2];
  if (i === 2) return w === 20 ? [6.5, 2, 2.2, -4, 1.6, -4] : [4.8, 2, 3.7, -1.5, 1.5, -2];
  return [5, 2.1, 5.2, -2.5, 1.6, -1.5];
}
export function courtyard(i: number, l: Lot) {
  const [w, d] = dimensions(i, l.n);
  const [ex, ey, ez, tx, ty, tz] = courtyardEye(i, l.n);
  const c = Math.cos(l.yaw),
    s = Math.sin(l.yaw);
  const place = (x: number, y: number, z: number): [number, number, number] => {
    const u = (x * l.mirror * (l.w - 0.42)) / w,
      v = (z * (l.d - 0.42)) / d;
    return [l.x + u * c + v * s, y, l.z - u * s + v * c];
  };
  const target = place(tx, ty, tz),
    eye = place(ex, ey, ez);
  const offset = eye.map((v, k) => v - target[k]) as [number, number, number];
  return { target, offset };
}
function property(g: G, i: number, l: Lot) {
  const site = sites[i],
    pts = l.outline.map(site.xy),
    v = local(g, l.x, 0.04, l.z, l.yaw);
  const [w, d] = dimensions(i, l.n);
  v.scale.set((l.mirror * (l.w - 0.42)) / w, 1, (l.d - 0.42) / d);
  ground(g, pts, grass, -0.045);
  house(v, i, l.n);
  const c = Math.cos(l.yaw),
    s = Math.sin(l.yaw);
  for (let k = 0; k < pts.length; k++) {
    const a = pts[k],
      b = pts[(k + 1) % pts.length];
    const front = ((a[0] + b[0]) / 2 - l.x) * s + ((a[1] + b[1]) / 2 - l.z) * c;
    if (front > l.d * 0.41) continue;
    strip(g, stone, a, b, 0.16, -0.08, 1.65);
    strip(g, white, a, b, 0.19, 1.57, 0.065);
  }
}
export function buildSite(g: G, i: number) {
  const { xy, lots, parks, roads, club } = sites[i];
  const [w, d] = projects[i].size;
  box(g, grass, w, 0.21, d, 0, -0.32, 0);
  for (const road of roads) {
    const [width, ...path] = road,
      t = width * projects[i].scale;
    path.forEach((p, k) => {
      if (k) strip(g, asphalt, xy(path[k - 1]), xy(p), t, -0.105, 0.064);
      const [x, z] = xy(p);
      mesh(g, sphere, asphalt, x, -0.055, z).scale.set(t * 0.5, 0.021, t * 0.5);
    });
  }
  for (const lot of lots) property(g, i, lot);
  if (i === 0) {
    for (const z of [304, 351, 398]) {
      const [x, v] = xy([832, z]);
      tree(g, x, v, 4.5);
    }
    const [x, z] = xy([800, 168]);
    mesh(g, sphere, grass, x, 0.01, z).scale.set(1.75, 0.11, 1.75);
  }
  if (i === 2) {
    const [x, z] = xy([80, 109]);
    mesh(g, sphere, grass, x, 0.01, z).scale.set(2.37, 0.12, 2.37);
    for (let j = 0; j < 22; j++) tree(g, -30 + 2.7 * j, -54 + Math.sin(j * 3) * 3, 4 + Math.sin(j));
  }
  if (i === 3) {
    const [x, z] = xy([485, 355]);
    box(g, grass, 1.8, 0.18, 31, x, -0.05, z);
    for (let j = 0; j < 6; j++) tree(g, x, z - 13 + j * 5, 3.4);
  }
  for (const poly of parks) ground(g, poly.map(xy), sage, -0.035);
  const [cx, cz] = xy(club);
  const shared = local(g, cx, 0, cz, i === 0 ? Math.PI / 2 : 0);
  bay(shared, 0, 0, 0, i === 1 ? 20 : 11, 6, 3.72, "hall", 0.08);
  if (i === 2 || i === 3) water(shared, 0, -6.05, 9.4, 4, -0.1);
  if (i === 0) {
    const [x, z] = xy([897, 338]);
    box(g, sage, 15, 0.1, 22, x, -0.08, z);
    for (const s of [-1, 1]) box(g, white, 0.07, 0.025, 21, x + s * 6.91, 0.025, z);
    strip(g, white, [x - 7, z], [x + 7, z], 0.09, 0.025, 0.02);
  }
  for (const poly of parks)
    for (let k = 0; k < poly.length; k++) {
      const a = xy(poly[k]),
        b = xy(poly[(k + 1) % poly.length]);
      for (let j = 0; j < Math.hypot(a[0] - b[0], a[1] - b[1]) / 6; j++) {
        const f = (j * 6) / Math.hypot(a[0] - b[0], a[1] - b[1]),
          x = a[0] + (b[0] - a[0]) * f,
          z = a[1] + (b[1] - a[1]) * f;
        if (Math.hypot(x - cx, z - cz) > 9) tree(g, x, z, 3.6 + 0.74 * Math.sin(x));
      }
    }
}
export const phuketBuilders = {
  chalongBay: (g: G) => buildSite(g, 0),
  cherngtalay: (g: G) => buildSite(g, 1),
  koKaeo: (g: G) => buildSite(g, 2),
  maiKhao: (g: G) => buildSite(g, 3),
};
