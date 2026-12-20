import * as T from "three";
import {
  box,
  mesh,
  finish,
  surface,
  stone,
  glass,
  coal,
  linen,
  teak,
  sphere,
  leaf,
  hedge,
  paving,
  pool,
  rail,
  chair,
  beam,
} from "./architecture";
import { table, guard, lounge, grass } from "./estates";

// Wayoo gallery 1–3, main sea elevation. The two villa plans are examples
// of custom designs. The terrace here follows the pool and rock ledge render.
const slate = finish("#35373c"),
  basalt = finish("#665d57"),
  aqua = finish("#69c8ca", 0.22, 0.18);
slate.map = surface((x, y) => {
  const v = y % 9 < 1 ? 84 : 173 + Math.sin(x * 19 + y * 0.07) * 18 + Math.cos(y * 0.7) * 30;
  return [v, v, v];
});
aqua.map = surface((x, y) => {
  const v = 194 + Math.cos(x * 39 + y * 0.078) * 42 + Math.sin(y * 0.12 + x) * 15;
  return [v, v, v];
});
const glow = finish("#ffe8ba");
glow.emissive.set("#efac62");
const pane = glass.clone();
pane.color.set("#a8bbc9");
pane.emissive.set("#9a602d");
pane.transparent = true;
pane.opacity = 0.29;
pane.depthWrite = false;
aqua.emissive.set("#193b3e");
function pavilion(g: T.Group, x: number, y: number, z: number, w: number, d: number, roof = true) {
  box(g, teak, w + 0.5, 0.22, d + 0.5, x, y - 0.21, z);
  box(g, pane, w, 3.42, 0.06, x, y, z + d / 2);
  for (const side of [-1, 1]) box(g, pane, 0.05, 3.42, d, x + (side * w) / 2, y, z);
  box(g, paving, w - 0.24, 0.06, d - 0.18, x, y, z);
  if (w > 14) {
    lounge(g, x - 4, y + 0.08, z);
    table(g, x + 4, y + 0.08, z, 4);
  } else {
    box(g, teak, 2.8, 0.32, 2.6, x, y, z - 0.6);
    box(g, linen, 2.72, 0.34, 2.5, x, y + 0.32, z - 0.6);
    for (const side of [-1, 1]) box(g, linen, 1, 0.24, 0.56, x + side * 0.63, y + 0.66, z - 1.48);
  }
  for (let j = 0; j < Math.floor(w / 3); j++) {
    const cx = x - w / 2 + 1.75 + j * 3;
    box(g, linen, 0.42, 3.2, 0.08, cx, y, z + d / 2 + 0.02);
    box(g, glow, 0.29, 0.08, 0.09, cx + 0.49, y + 2.9, z + d / 2 + 0.05);
  }
  box(g, basalt, w, 3.42, 0.24, x, y, z - d / 2);
  for (const s of [-1, 1]) {
    box(g, coal, 0.16, 0.035, d, x + (s * w) / 2, y + 1.8, z);
    for (let j = 0; j < 5; j++) box(g, coal, 0.12, 3.5, 0.13, x + (s * w) / 2, y, z + d * (j / 4 - 0.5));
    box(g, stone, 1.15, 3.48, 0.34, x + s * (w / 2 - 0.56), y, z + d / 2);
  }
  const bays = Math.ceil(w / 1.55);
  for (let i = 0; i <= bays; i++) box(g, coal, 0.1, 3.5, 0.12, x + w * (i / bays - 0.5), y, z + d / 2);
  box(g, teak, w + 1, 0.22, d + 1, x, y + 3.4, z);
  box(g, coal, w + 1.3, 0.16, d + 1.3, x, y + 3.59, z);
  box(g, glow, w, 0.042, 0.05, x, y + 3.36, z + d / 2 + 0.37);
  if (!roof) return;
  const a = (w + 1.3) / 2,
    b = (d + 1.3) / 2,
    r = Math.max(0.02, a - b);
  const l = [-r, 1.87, 0],
    t = [r, 1.87, 0],
    p = [-a, 0, b],
    q = [a, 0, b],
    u = [-a, 0, -b],
    v = [a, 0, -b];
  const geo = new T.BufferGeometry();
  const points = [p, q, t, p, t, l, u, l, t, u, t, v, q, v, t, p, l, u];
  geo.setAttribute("position", new T.Float32BufferAttribute(points.flat(), 3));
  geo.setAttribute(
    "uv",
    new T.Float32BufferAttribute(
      points.flatMap(([x, y, z], i) => [0.5 + (i < 12 ? x / w : z / d), y / 2]),
      2,
    ),
  );
  geo.computeVertexNormals();
  mesh(g, geo, slate, x, y + 3.75, z);
}
function tree(g: T.Group, x: number, y: number, z: number, h: number) {
  box(g, basalt, 0.28, h, 0.28, x, y, z);
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4,
      dx = 2 * Math.sin(a),
      dz = 2 * Math.cos(a);
    beam(g, basalt, new T.Vector3(x, y + h * 0.55, z), new T.Vector3(x + dx, y + h, z + dz), 0.1);
    mesh(g, sphere, i % 3 ? leaf : hedge, x + dx, y + h + 0.7 * Math.sin(i), z + dz).scale.set(
      1.65,
      1.35,
      1.44,
    );
  }
}
export function wayoo(g: T.Group) {
  // Raised living pavilion over the bedroom and service level.
  box(g, basalt, 35, 9, 16, 1, -4, -3.5);
  box(g, paving, 35.5, 0.32, 21.3, 1, 4.9, -1);
  pavilion(g, 1, 5.97, -6.7, 19, 8.2);
  pavilion(g, 14.1, 5.22, -3, 7.7, 8.4);
  pavilion(g, -13.2, 5.22, -6.1, 8, 7.8, false);
  for (let i = 0; i < 5; i++) box(g, stone, 13, 0.15 * (5 - i), 0.37, 1, 5.22, -2.4 + i * 0.37);
  for (const x of [-6, -4.5, -3, -1.5, 0]) chair(g, x, 1.15, 5.22);
  table(g, 13.1, 5.22, 3);
  // Left guest wings, separate balconies, and twin spillways.
  for (const [x, z, w, d] of [
    [-21, -4, 6.8, 8],
    [-17.4, 5.2, 8, 8],
  ]) {
    box(g, basalt, w, 5, d, x, -3.6, z);
    pavilion(g, x, 1.4, z, w, d, false);
    pavilion(g, x, 5.15, z, w, d);
    box(g, paving, w + 0.8, 0.2, 1.65, x, 4.97, z + d / 2 + 0.74);
    guard(g, x, 5.17, z + d / 2 + 1.5, w + 0.75);
    box(g, aqua, 3.5, 4.2, 0.21, x, -2.82, z + d / 2 + 0.16);
    box(g, glow, 3.55, 0.08, 0.21, x, 1.17, z + d / 2 + 0.27);
    for (let i = 0; i < 22; i++)
      box(g, i % 3 ? rail : aqua, 0.08, 2.92, 0.13, x - 1.7 + i * 0.16, -1.57, z + d / 2 + 0.29);
  }
  pavilion(g, -8, 1.47, 8.7, 9.3, 6.4, false);
  box(g, teak, 10, 0.24, 3.2, -8, 1.23, 12.7);
  box(g, grass, 6.9, 0.1, 5.9, -9, 5.22, 9);
  lounge(g, -9, 5.32, 9);
  // Deep overflow face, shallow sun shelf and three submerged beds.
  box(g, basalt, 23, 11, 6.3, 6, -5.68, 8);
  box(g, pool, 22.7, 0.12, 6.04, 6, 5.28, 8);
  box(g, aqua, 20.3, 3.1, 0.11, 6, 1.6, 11.18);
  box(g, glow, 20.3, 0.055, 0.1, 6, 1.57, 11.2);
  box(g, rail, 22.7, 0.6, 0.07, 6, 4.79, 11.11);
  box(g, pool, 6, 0.12, 2.6, 6, 5.28, 3.71);
  for (const x of [4.5, 6, 7.5]) chair(g, x, 4, 5.4);
  for (const x of [-10, 9]) tree(g, x, 5.2, -0.65, 6.4);
  for (let i = 0; i < 38; i++) {
    const x = 1 + Math.sin(i * 13) * 18,
      z = 15 + Math.cos(i * 17) * 3;
    const rock = mesh(g, sphere, i % 3 ? basalt : stone, x, -4.1, z);
    rock.scale.set(1 + (i % 3), 1 + (i % 4), 1.8);
    rock.rotation.set(i * 1.7, i * 2.4, i * 0.3);
  }
  for (let i = 0; i < 225; i++) {
    const x = Math.cos(i * 7.57) * 26,
      z = Math.sin(i * 19.4) * 18;
    if ((Math.abs(x) < 19 && z < 14 && z > -14) || (x < -18 && z < 11 && z > -10)) continue;
    mesh(g, sphere, i % 3 ? leaf : hedge, x, 1.2 - z * 0.3, z).scale.set(1.6, 1.4 + Math.sin(i) * 0.65, 1.8);
  }
}
