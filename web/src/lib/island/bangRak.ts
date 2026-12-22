import * as T from "three";
import {
  box,
  mesh,
  beam,
  sphere,
  finish,
  surface,
  white,
  stone,
  linen,
  teak,
  coal,
  rail,
  hedge,
  paving,
  pool,
  terrace,
} from "./architecture";
import { cedar, grass, table, palmPot, walnut } from "./estates";

// The Bang Rak gallery gives two frontal drone angles (1, 7) and a vertical
// view (6). +Z runs downhill from the house to the sculpture lawn. The site
// area is published, but its aspect ratio and the building dimensions are estimates.
type Group = T.Group;
const V = T.Vector3;
const tile = finish("#be8267"),
  ridge = finish("#cb8b69"),
  sky = finish("#79a6ba"),
  coral = finish("#d88b81"),
  navy = finish("#272833"),
  aqua = finish("#008bc7", 0.42, 0.04),
  red = finish("#ce171d", 0.24, 0.21),
  black = finish("#1d2225", 0.24, 0.18),
  gold = finish("#9db340"),
  fern = finish("#356434"),
  bark = finish("#79644b");
const honey = finish("#dbad77"),
  glow = finish("#ffdfac");
honey.emissive.set("#8f5324");
glow.emissive.set("#ffa651");
const pane = rail.clone();
pane.opacity = 0.14;
const lit = finish("#edc389", 0.32, 0.24);
lit.emissive.set("#b96323");
lit.emissiveIntensity = 0.65;
lit.map = surface((x, y) => {
  const shade = 1 - 0.56 * Math.exp(-y / 34);
  const c = (x < 42 || x > 224 ? 128 + 65 * Math.sin(x * 1.17) : 204 + 22 * Math.cos(x * 0.12)) * shade;
  return [c, c, c];
});
const turf = finish("#70933c");
turf.map = surface((x, y) => {
  const v =
    194 + 16 * Math.sin(x * 0.121 + Math.cos(y * 0.08)) * Math.cos(y * 0.09) + 32 * Math.sin(x * y * 78.31);
  return [v, v, v];
});
aqua.map = pool.map;
tile.map = surface((x, y) => {
  const roll = Math.cos((x * Math.PI) / 4);
  const c =
    187 +
    32 * roll +
    15 * Math.sin(Math.floor(x / 8) * 21 + Math.floor(y / 12) * 35) -
    58 * (y % 12 === 0 ? 1 : 0);
  return [c, c, c];
});
function child(g: Group, x: number, y: number, z: number, angle = 0) {
  const unit = new T.Group();
  unit.position.set(x, y, z);
  unit.rotation.y = angle;
  g.add(unit);
  return unit;
}
// Build all six tiled hips from four sloped planes. Rotate the tile courses
// with each face so the rows follow its eave.
function hip(parent: Group, x: number, y: number, z: number, w: number, d: number) {
  const g = child(parent, x, y, z, d > w ? Math.PI / 2 : 0);
  const a = Math.max(w, d) / 2,
    b = Math.min(w, d) / 2,
    h = b * 0.47,
    r = a - b;
  const pos: number[] = [],
    uv: number[] = [];
  const pitch = Math.hypot(b, h);
  for (const s of [-1, 1]) {
    const p = new V(-a, 0, s * b),
      q = new V(a, 0, s * b),
      u = new V(-r, h, 0),
      v = new V(r, h, 0);
    for (const point of [p, q, v, p, v, u]) {
      pos.push(...point.toArray());
      uv.push((point.x + a) / 14, ((point.y / h) * pitch) / 9);
    }
    for (const pt of [new V(a * s, 0, -b), new V(a * s, 0, b), new V(r * s, h, 0)]) {
      pos.push(...pt.toArray());
      uv.push((pt.z + b) / 14, ((pt.y / h) * pitch) / 9);
    }
    for (const end of [-1, 1]) beam(g, ridge, new V(a * end, 0, b * s), new V(r * end, h, 0), 0.11, 0.11);
  }
  if (r > 0) box(g, ridge, r * 2, 0.11, 0.15, 0, h - 0.04, 0);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  mesh(g, geo, tile, 0, 0, 0);
  box(g, white, a * 2, 0.14, b * 2, 0, -0.15, 0);
  box(g, ridge, a * 2 + 0.02, 0.063, b * 2 + 0.02, 0, -0.052, 0);
}
function rails(g: Group, x: number, y: number, z: number, w: number) {
  const n = Math.max(1, Math.round(w / 1.32));
  for (const t of [0.16, 0.46, 0.78, 0.95]) box(g, white, w, 0.055, 0.068, x, y + t, z);
  for (let i = 0; i <= n; i++) box(g, white, 0.075, 1, 0.085, x + w * (i / n - 0.5), y, z);
}
export function bed(g: Group, x: number, z: number) {
  box(g, cedar, 2.12, 0.32, 2.28, x, 0, z);
  box(g, linen, 2.08, 0.28, 2.24, x, 0.32, z);
  for (const s of [-1, 1]) box(g, white, 0.87, 0.22, 0.55, x + s * 0.5, 0.61, z - 0.77);
  box(g, coral, 2.09, 0.08, 0.52, x, 0.61, z + 0.81);
  for (const s of [-1, 1]) {
    box(g, teak, 0.49, 0.53, 0.52, x + 1.37 * s, 0, z - 0.82);
    box(g, glow, 0.29, 0.36, 0.27, x + 1.37 * s, 0.54, z - 0.84);
  }
}
function sofa(parent: Group, x: number, y: number, z: number, angle = 0) {
  const g = child(parent, x, y, z, angle);
  box(g, teak, 2.88, 0.24, 0.92, 0, 0, 0);
  for (const s of [-1, 1]) {
    box(g, sky, 1.41, 0.23, 0.86, s * 0.72, 0.25, 0);
    box(g, sky, 1.408, 0.56, 0.24, s * 0.72, 0.46, -0.35).rotation.x = -0.12;
    box(g, sky, 0.45, 0.45, 0.22, s * 0.98, 0.52, -0.1).rotation.z = 0.62;
    box(g, teak, 0.082, 0.61, 0.92, s * 1.46, 0, 0);
  }
}
// Recessed sliders with visible furnishings and illuminated back walls.
function suite(
  parent: Group,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  use: "sleep" | "living" | "bar" | "gym",
  angle = 0,
) {
  const g = child(parent, x, y, z, angle);
  const dark = use === "bar",
    h = 3.16;
  box(g, paving, w, 0.15, d, 0, -0.14, -d / 2);
  box(g, dark ? coal : honey, w, h, 0.18, 0, 0, -d + 0.09);
  for (const s of [-1, 1]) {
    box(g, white, 0.16, h, d, s * (w / 2 - 0.08), 0, -d / 2);
    box(g, honey, 0.06, h - 0.32, d - 0.4, s * (w / 2 - 0.18), 0, -d / 2);
    box(g, white, w * 0.082, h, 0.2, s * w * 0.459, 0, 0);
    box(g, linen, 0.28, 2.8, 0.2, s * w * 0.38, 0, -0.28);
    box(g, glow, 0.07, 1.92, 0.09, s * (w / 2 - 0.21), 0.55, -0.19);
  }
  box(g, white, w, 0.33, 0.24, 0, h - 0.33, 0);
  box(g, white, w, 0.18, d, 0, h - 0.18, -d / 2);
  const opening = w * 0.84;
  box(g, pane, opening, 2.83, 0.045, 0, 0.03, 0.047);
  for (const s of [-1, 1]) {
    box(g, lit, opening * 0.216, 2.72, 0.052, s * opening * 0.377, 0.04, -0.06);
    box(g, teak, 0.048, 2.78, 0.064, s * opening * 0.262, 0, 0.018);
  }
  box(g, glow, opening, 0.072, 0.16, 0, 2.74, -0.17);
  for (let j = -2; j <= 2; j++) box(g, coal, 0.054, 2.85, 0.083, (opening * j) / 4, 0, 0.08);
  for (const t of [0.03, 2.79]) box(g, coal, opening, 0.055, 0.11, 0, t, 0.07);
  if (use === "sleep") {
    bed(g, 0, -d + 1.73);
    box(g, sky, 1.2, 1.12, 0.05, 0, 1.5, -d + 0.2);
  } else if (use === "gym") {
    box(g, coal, w - 0.32, 0.06, d - 0.2, 0, 0.05, -d / 2);
    for (const s of [-1, 1]) {
      box(g, coal, 0.82, 0.2, 2.04, s * 0.83, 0.11, -2.34);
      box(g, stone, 0.12, 1.08, 0.11, s * 0.83, 0.27, -1.44);
      box(g, coal, 0.64, 0.37, 0.15, s * 0.83, 1.29, -1.44);
    }
  } else if (dark) {
    box(g, walnut, w - 0.6, 0.97, 0.73, 0, 0, -d + 1);
    box(g, coal, w - 0.5, 0.074, 0.81, 0, 0.97, -d + 1);
    table(g, 0, 0, -2.02, 3.14);
    for (const s of [-1, 1]) {
      box(g, coal, 0.033, 0.95, 0.033, s * 0.81, 2.08, -2);
      for (let j = 0; j < 3; j++)
        box(g, glow, 0.22 + j * 0.09, 0.14, 0.22 + j * 0.09, s * 0.81, 1.78 + j * 0.14, -2);
    }
  } else {
    sofa(g, 0, 0, -d + 1);
    box(g, coal, 1.63, 0.36, 0.72, 0, 0, -d + 2.12);
    box(g, coral, 1.8, 1.23, 0.07, 0, 1.37, -d + 0.21);
  }
}
const middle = 1.26,
  upper = 2.58;
function house(g: Group) {
  const high = upper + 3.24;
  box(g, stone, 25, upper, 12.2, 0, 0, -11.4);
  box(g, grass, 24.9, 0.08, 12, 0, upper, -11.38);
  // Main block is staggered. The dining balcony projects past both bedrooms.
  for (const y of [upper, high]) {
    suite(g, -8.46, y, -10.45, 7.63, 6.21, y === high ? "sleep" : "living");
    suite(g, -1.62, y, -7.72, 6.04, 7.76, y === high ? "bar" : "living");
    suite(g, 6.28, y, -10.18, 9.7, 6.45, y === high ? "living" : "bar");
  }
  hip(g, -8.46, high + 3.36, -12.99, 9.02, 8.98);
  hip(g, -1.63, high + 3.34, -10.36, 7.11, 10.38);
  hip(g, 6.38, high + 3.38, -13.09, 10.98, 8.7);
  for (const [x, z, w, d] of [
    [-8.46, -9.64, 7.74, 1.84],
    [-1.63, -6.6, 6, 2.51],
    [5.62, -8.56, 6.46, 3.5],
  ]) {
    box(g, white, w, 0.2, d, x, high - 0.2, z);
    rails(g, x, high, z + d / 2, w);
    for (const s of [-1, 1]) box(g, white, 0.16, 3.15, 0.16, x + s * (w / 2 - 0.12), high, z + d / 2 - 0.12);
  }
  table(g, -1.62, high, -6.46, 3.3);
  sofa(g, 5.56, high, -9.38);
  sofa(g, 5.56, high, -7.39, Math.PI);
  box(g, coral, 2.6, 0.39, 0.87, -8.45, high, -9.58);
  // Twin projecting canopies on the right. The lowest one shades the blue sofa.
  for (const y of [high - 0.12, high + 2.99]) {
    box(g, white, 6.62, 0.16, 3.92, 5.62, y, -8.54);
    box(g, cedar, 6.34, 0.06, 3.71, 5.62, y - 0.06, -8.54);
  }
  for (const s of [-1, 1]) box(g, white, 0.17, 3.15, 0.17, 5.62 + 3.19 * s, upper, -5);
  box(g, white, 6.64, 0.15, 2.4, 5.62, high - 0.26, -5.77);
  box(g, cedar, 6.47, 0.07, 2.25, 5.62, high - 0.33, -5.77);
  box(g, stone, 6.6, upper, 5.8, 5.62, 0, -7.31);
  box(g, walnut, 6.6, 0.1, 5.8, 5.62, upper, -7.31);
  sofa(g, 5.64, upper + 0.1, -5.51);
  for (const s of [-1, 1]) {
    const x = 14.57 * s;
    box(g, white, 6.03, middle, 10.46, x, 0, 0.1);
    const wing = child(g, x, middle, 0.1, (-s * Math.PI) / 2);
    for (const u of [-2.49, 2.49]) suite(wing, u, 0, 2.91, 4.98, 5.82, s > 0 && u > 0 ? "gym" : "sleep");
    hip(g, x, middle + 3.33, 0.1, 7.5, 11.84);
    box(g, coal, 3.84, 1.48, 0.12, x, middle + 1.22, 5.36);
    box(g, lit, 3.68, 1.31, 0.028, x, middle + 1.3, 5.432);
    box(g, pane, 3.71, 1.34, 0.08, x, middle + 1.28, 5.45);
    box(g, coal, 0.059, 1.4, 0.09, x, middle + 1.22, 5.5);
    const edge = x - s * 2.53;
    box(g, white, 1.4, 0.14, 1.14, edge, middle - 0.14, 5.84);
    rails(g, edge, middle, 6.36, 1.4);
  }
}
function stairs(g: Group, x: number, z: number, y: number, rise: number, w: number, n: number, run: number) {
  for (let i = 0; i < n; i++) {
    const h = rise * (1 - i / n),
      pz = z + (run * (i + 0.5)) / n;
    box(g, stone, w, h, run / n + 0.004, x, y, pz);
    box(g, linen, w + 0.04, 0.044, run / n + 0.04, x, y + h - 0.044, pz);
    box(g, glow, w - 0.09, 0.028, 0.04, x, y + h - 0.089, pz + (run / n) * 0.5);
  }
}
function umbrella(g: Group, x: number, z: number) {
  box(g, teak, 0.064, 2.39, 0.064, x, middle, z);
  mesh(g, new T.ConeGeometry(1.48, 0.45, 10), navy, x, middle + 2.16, z);
  for (let i = 0; i < 40; i++) {
    const pt = (t: number) => {
      const r = (1.48 * Math.cos(Math.PI / 10)) / Math.cos((((t % 8) - 4) * Math.PI) / 40);
      return new V(
        x + r * Math.sin((t * Math.PI) / 40),
        middle + 1.942 - 0.062 * (t % 2),
        z + r * Math.cos((t * Math.PI) / 40),
      );
    };
    for (let j = i * 2; j < i * 2 + 2; j++) beam(g, linen, pt(j), pt(j + 1), 0.036, 0.035);
  }
  mesh(g, new T.ConeGeometry(0.36, 0.11, 10), navy, x, middle + 2.44, z);
}
function poolCourt(g: Group) {
  box(g, stone, 23.2, middle, 10.98, 0, 0, 0.09);
  box(g, paving, 23.21, 0.06, 10.98, 0, middle - 0.058, 0.09);
  // The rounded entry sits on the west short end, with four blue treads.
  const basin = child(g, 0, middle, 0);
  box(basin, white, 8.76, 0.08, 4.16, 0, 0, 3.5);
  box(basin, aqua, 8.33, 0.088, 3.74, 0, 0.006, 3.5);
  for (const [r, h, mat] of [
    [1.13, 0.052, white],
    [0.94, 0.096, aqua],
  ] as const) {
    mesh(basin, new T.CylinderGeometry(r, r, h, 48), mat, -5.14, h / 2, 3.5);
    box(basin, mat, 1.14, h, 2 * r, -4.62, 0, 3.5);
  }
  for (let i = 0; i < 4; i++) box(basin, rail, 0.29, 0.034, 1.66, -5.76 + 0.35 * i, 0.097, 3.5);
  // Tiled overflow lip and catch trough below the long edge.
  box(g, stone, 8.69, 0.98, 0.83, 0, 0, 5.92);
  box(g, aqua, 8.33, 0.43, 0.07, 0, 0.921, 5.394);
  box(g, aqua, 8.34, 0.08, 0.8, 0, 0.92, 5.83);
  box(g, white, 8.68, 0.11, 0.14, 0, 0.99, 6.3);
  for (const s of [-1, 1]) box(g, white, 0.16, 0.38, 0.89, 4.26 * s, 0.98, 5.9);
  rails(g, -5.84, middle, 5.48, 2.87);
  stairs(g, -8.29, 5.6, 0.08, middle - 0.08, 1.66, 6, 1.85);
  for (const s of [-1, 1]) {
    const side = child(g, -8.29 + s * 0.84, middle, 5.6, -Math.PI / 2);
    side.rotation.z = -0.55;
    rails(side, 1, 0, 0, 2);
  }
  // Planted banks separate the upper lawn from the flanking stairs.
  for (const s of [-1, 1]) {
    const x = 4.48 * s;
    box(g, white, 6.26, upper - middle, 3.51, x, middle, -3.61);
    box(g, grass, 6.2, 0.1, 3.48, x, upper, -3.61);
    stairs(g, s * 8.62, -5.3, middle, upper - middle, 1.55, 10, 6.62);
    umbrella(g, s * 4, -0.87);
    for (const u of [-0.81, 0.81]) {
      const cx = 4 * s + u;
      box(basin, teak, 0.93, 0.2, 1.97, cx, 0, -0.37);
      box(basin, coral, 0.92, 0.14, 1.94, cx, 0.21, -0.37);
      box(basin, coral, 0.92, 0.14, 0.82, cx, 0.51, -0.99).rotation.x = 0.59;
      mesh(basin, new T.CylinderGeometry(0.07, 0.07, 0.44, 10), linen, cx, 0.42, 0.28).rotation.z =
        Math.PI / 2;
    }
    box(basin, cedar, 0.49, 0.38, 0.55, 4 * s, 0, -0.27);
    palmPot(g, s * 1.73, middle, -1.29);
  }
  stairs(g, 0, -5.3, middle, upper - middle, 2.64, 7, 3.42);
  // Striped beanbags and pink cushion beside the pool.
  for (const z of [3.09, 4.22]) {
    mesh(basin, sphere, linen, -7.33, 0.23, z).scale.set(0.74, 0.29, 0.45);
    for (let i = -3; i <= 3; i++)
      mesh(basin, sphere, navy, -7.33, 0.23, z + 0.116 * i).scale.set(
        0.76 * Math.sqrt(1 - (i * 0.25) ** 2),
        0.313 * Math.sqrt(1 - (i * 0.25) ** 2),
        0.053,
      );
  }
  mesh(basin, sphere, coral, 5.69, 0.23, 2.81).scale.set(0.85, 0.32, 0.67);
  // Free-standing white sala straddles the garden retaining wall.
  const sala = child(g, 8.22, 0, 6.52);
  box(sala, white, 4.48, middle, 4.47, 0, 0, 0);
  box(sala, paving, 4.5, 0.12, 4.51, 0, middle - 0.11, 0);
  for (const x of [-2.05, 2.05])
    for (const z of [-2.05, 2.05]) box(sala, white, 0.29, 2.69, 0.29, x, middle, z);
  hip(sala, 0, middle + 2.79, 0, 5.64, 5.64);
  rails(sala, 0, middle, 2.07, 4.12);
  box(sala, teak, 3.45, 0.22, 2.69, 0, middle, 0);
  box(sala, linen, 3.47, 0.18, 2.73, 0, middle + 0.22, 0);
  box(sala, sky, 3.39, 0.49, 0.28, 0, middle + 0.36, 1.23);
}

// Low garden mask sculptures from gallery image 14. Model the cheek and brow
// curves and leave open eye sockets through the shell.
function mask(parent: Group, x: number, z: number, angle: number, mat: T.Material) {
  const g = child(parent, x, 0.08, z, angle);
  const pos: number[] = [];
  const point = (u: number, v: number) => {
    const width = 0.39 + 0.14 * Math.sin(v * 2.48) - 0.054 * (1 - v);
    const nose = 0.14 * Math.exp(-48 * u * u - 23 * (v - 0.42) ** 2);
    const lips = 0.045 * Math.exp(-11 * u * u - 400 * (v - 0.2) ** 2);
    return [u * width, 0.33 + v * 1.07, 0.23 - 0.44 * u * u + nose + lips - 0.07 * (1 - v)];
  };
  for (let i = -16; i < 16; i++)
    for (let j = 0; j < 26; j++) {
      const u = i / 16,
        v = j / 26;
      if (((Math.abs(u + 0.031) - 0.405) / 0.19) ** 2 + ((v + 0.019 - 0.635) / 0.058) ** 2 < 1) continue;
      pos.push(
        ...point(u, v),
        ...point(u + 1 / 16, v),
        ...point(u, v + 1 / 26),
        ...point(u + 1 / 16, v),
        ...point(u + 1 / 16, v + 1 / 26),
        ...point(u, v + 1 / 26),
      );
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  mesh(g, geo, mat, 0, 0, 0);
  mesh(g, sphere, mat, 0, 0.11, 0).scale.set(0.37, 0.12, 0.38);
  mesh(g, sphere, mat, 0, 0.31, 0).scale.set(0.19, 0.25, 0.21);
}
function grounds(g: Group) {
  const vertices: number[] = [],
    colors: number[] = [];
  function palm(x: number, y: number, z: number, h: number, spread: number) {
    const lean = 0.07 * Math.sin(x * 2 + z) * h;
    beam(
      g,
      bark,
      new V(x, y - 0.06, z),
      new V(x + lean, y + h, z),
      Math.min(0.26, h * 0.047),
      Math.min(0.26, h * 0.047),
    );
    for (let i = 0; i < 16; i++) {
      const a = 2.4 * i + x,
        reach = spread * (0.84 + 0.16 * Math.cos(i * 2.3)),
        sag = 1.15 + 0.48 * Math.sin(7 * i);
      const pt = (t: number, s: number) => {
        const l = reach * (t + 0.058 * Math.abs(s)),
          w = reach * s * 0.134 * Math.sin(t * Math.PI);
        return [
          x + lean + l * Math.sin(a) + w * Math.cos(a),
          y + h + reach * (1.4 * t - sag * t * t) - Math.abs(w) * 0.85,
          z + l * Math.cos(a) - w * Math.sin(a),
        ];
      };
      const shade = (i % 3 ? fern : hedge).color.clone().multiplyScalar(1.15 + 0.51 * Math.sin(i * 14 + x));
      for (const s of [-1, 1])
        for (let j = 0; j < 12; j++) {
          const t = j / 12,
            u = (j + 1) / 12;
          vertices.push(
            ...pt(t, 0),
            ...pt(t + 0.027, s),
            ...pt(u, 0),
            ...pt(u, 0),
            ...pt(t + 0.027, s),
            ...pt(u, s),
          );
          for (let k = 0; k < 6; k++) colors.push(shade.r, shade.g, shade.b);
        }
    }
  }
  function bush(x: number, y: number, z: number, r: number) {
    for (let i = 0; i < 21; i++) {
      const a = i * 2.4 + x;
      const c = 0.32 + 0.15 * Math.cos(i * 3.9);
      const dist = 0.68 * Math.sin(i * 3.71);
      mesh(
        g,
        sphere,
        i % 8 === 0 ? gold : i % 3 === 0 ? fern : hedge,
        x + dist * r * Math.cos(a),
        y + r * (0.61 + 0.45 * Math.sin(i * 7 + x)),
        z + dist * r * Math.sin(a),
      ).scale.set(c * r, c * r * 1.33, c * r);
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 28; i++) {
      bush(s * (19.56 + 0.53 * Math.sin(i * 1.83)), 0, -21 + i * 1.56, 1.29 + 0.52 * Math.sin(i * 1.74));
      if (i % 3 === 1) palm(19.24 * s, 0, -21 + i * 1.56, 2.6 + Math.sin(i), 2.1);
    }
    for (let i = 0; i < 4; i++)
      palm(s * (18.6 + 0.91 * Math.sin(i * 5)), 0, -17 + i * 8.13, 9 + Math.sin(i * 7) * 3, 3.2);
    for (let i = 0; i < 9; i++) {
      bush(s * 7.23, upper, -5 + i * 0.34, 0.57);
      bush(s * 10.37, middle, -4 + i * 0.61, 0.88);
    }
    palm(s * 7.17, upper, -3.24, 3.1, 2.03);
    palm(s * 10.11, middle, -1.48, 3.3, 1.97);
    palm(s * 4.31, upper, -5.89, 4.54, 1.92);
    for (let i = 0; i < 6; i++)
      palm(s * (3.31 + 0.28 * i), upper, -4.3 + 0.3 * Math.cos(i), 1.46 + 0.74 * Math.cos(i * 9), 1.17);
    for (let i = 0; i < 4; i++)
      palm(s * (7.52 - 0.23 * i), upper, -2.99, 1.93 + 0.73 * Math.cos(i * 4), 0.96);
    for (let i = 0; i < 7; i++) bush(s * (1.84 + i * 0.84), upper, -2.24, 0.42);
    for (let i = 0; i < 5; i++) bush(s * (11 + i * 1.65), 0.08, 7.07, 0.75);
  }
  for (let i = 0; i < 23; i++) {
    bush(-19 + i * 1.75, 0.06, 21.12 + 0.58 * Math.sin(i * 8), 1.16 + 0.42 * Math.cos(i * 7));
    palm(-19 + i * 1.72, 0.06, 20.8 + Math.cos(i), 1.65 + 0.57 * Math.sin(i * 3.74), 1.66);
    bush(-19 + i * 1.75, 0.06, -21, 1.64);
    if (i % 3 === 0) palm(-19 + i * 1.75, 0.06, -20, 8 + 3 * Math.cos(i), 3.6);
  }
  for (let i = 0; i < 8; i++) bush(-3.6 + i * 0.99, 0.1, 6.82, 0.37);
  for (const [x, z, r] of [
    [-5, 7.4, 1.43],
    [4, 7.9, 1.24],
    [8.33, 9.33, 1.03],
    [-15, 10, 1.52],
    [15, 14, 1.68],
  ]) {
    bush(x, 0.08, z, r);
  }
  palm(13, 0, 9.9, 10.65, 3.1);
  palm(-16, 0, 9, 7.6, 2.77);
  mask(g, -2, 10, 0.38, black);
  mask(g, 2.45, 10.18, -0.49, red);
  mask(g, 3.73, 10.32, 1.97, red);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  mesh(g, geo, foliage, 0, 0, 0);
}
const foliage = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide });
export function bangRak(g: Group) {
  terrace(g, 0, 0, 42, 1900 / 42);
  box(g, turf, 42, 0.12, 1900 / 42, 0, -0.05, 0);
  house(g);
  poolCourt(g);
  grounds(g);
}
