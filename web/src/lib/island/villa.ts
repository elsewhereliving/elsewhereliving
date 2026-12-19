import * as T from "three";
import { designFor } from "./catalog";

// Architectural studies from the listing galleries. Units are metres.
// Front elevations face +Z, and terrace level is y=0.
function finish(color: string, roughness = 0.74, metalness = 0) {
  return new T.MeshStandardMaterial({ color, roughness, metalness, side: T.DoubleSide });
}
const white = finish("#ebe8e0"),
  ash = finish("#d3d0c8"),
  stone = finish("#b8afa0"),
  teak = finish("#a46b42"),
  oak = finish("#d4a66d"),
  coal = finish("#302e2b"),
  tile = finish("#848889"),
  linen = finish("#f9f1df"),
  glass = finish("#85999b", 0.18, 0.45),
  pool = finish("#129799", 0.3, 0.09),
  deep = finish("#146061"),
  leaf = finish("#476930"),
  hedge = finish("#517336"),
  pink = finish("#c65c75");
// Reusable material maps for glass, limestone courses and pool caustics.
function surface(sample: (x: number, y: number) => number[]) {
  const data = new Uint8Array(256 * 256 * 4);
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 256; x++) {
      data.set([...sample(x, y).map((n) => Math.min(255, Math.max(0, n))), 255], 4 * (256 * y + x));
    }
  const map = new T.DataTexture(data, 256, 256);
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}
glass.map = surface((x, y) => {
  const curtain = Math.min(x, 255 - x) < 30;
  const daylight = 90 + y * 0.47 + 12 * Math.sin(x * 0.072 + y * 0.011);
  const reflected = daylight + (y < 64 ? 12 : 0);
  const shade = curtain ? 153 + 33 * Math.sin(x * 1.35) : reflected;
  return [shade * (curtain ? 1.53 : 0.86), shade, shade * (curtain ? 0.74 : 1.06)];
});
pool.map = surface((x, y) => {
  const caustic = Math.sin(x * 0.24 + Math.sin(y * 0.38)) + Math.sin(y * 0.253 + Math.cos(x * 0.097));
  const value = 167 + 61 * Math.pow(1 - Math.abs(caustic) * 0.5, 5) + 14 * Math.cos((x + y) * 0.23);
  return [value, value, value];
});
const paving = finish("#dfcfb9");
paving.map = surface((x, y) => {
  const tone = x % 16 === 0 || y % 12 === 0 ? 170 : 220 + 12 * Math.sin(532 * x + 176 * y);
  return [tone, tone, tone];
});
const rail = finish("#a3d4e1", 0.16, 0.22);
rail.transparent = true;
rail.opacity = 0.33;
rail.depthWrite = false;
const cube = new T.BoxGeometry(),
  sphere = new T.IcosahedronGeometry(1, 1);
type Mat = T.Material;
function mesh(g: T.Group, geo: T.BufferGeometry, m: Mat, x: number, y: number, z: number) {
  const item = new T.Mesh(geo, m);
  item.position.set(x, y, z);
  item.castShadow = m !== rail;
  item.receiveShadow = true;
  g.add(item);
  return item;
}
function box(g: T.Group, m: Mat, w: number, h: number, d: number, x: number, y: number, z: number) {
  const item = mesh(g, cube, m, x, y + h / 2, z);
  item.scale.set(w, h, d);
  return item;
}
function beam(g: T.Group, m: Mat, a: T.Vector3, b: T.Vector3, width: number, depth = width) {
  const dir = b.clone().sub(a),
    center = a.clone().lerp(b, 0.5);
  const item = mesh(g, cube, m, center.x, center.y, center.z);
  item.scale.set(width, dir.length(), depth);
  item.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
}
function windows(g: T.Group, x: number, y: number, z: number, w: number, h: number, n: number, frame = coal) {
  box(g, glass, w, h, 0.07, x, y, z);
  for (let i = 0; i <= n; i++) box(g, frame, 0.055, h, 0.105, x - w / 2 + (i * w) / n, y, z + 0.025);
  for (const dy of [0, h - 0.065]) box(g, frame, w, 0.065, 0.13, x, y + dy, z + 0.025);
}
function terrace(g: T.Group, x: number, z: number, w: number, d: number, base: Mat = stone) {
  box(g, base, w, 5, d, x, -5.03, z);
  box(g, paving, w + 0.1, 0.21, d + 0.1, x, -0.22, z);
}
function water(g: T.Group, x: number, z: number, w: number, d: number, y = 0, edge = white) {
  box(g, edge, w + 0.29, 0.36, d + 0.29, x, y - 0.25, z);
  box(g, pool, w, 0.12, d, x, y + 0.01, z);
  for (let i = 0; i < 3; i++)
    box(g, rail, w * 0.44, 0.03, 0.26, x + w * 0.27, y + 0.11, z - d / 2 + 0.16 + i * 0.29);
}
function chair(g: T.Group, x: number, z: number, y = 0) {
  box(g, coal, 0.78, 0.19, 1.94, x, y, z);
  box(g, linen, 0.76, 0.14, 1.88, x, y + 0.19, z);
  box(g, linen, 0.76, 0.13, 0.78, x, y + 0.45, z - 0.58).rotation.x = 0.51;
}
function planter(g: T.Group, x: number, z: number, l: number, flowers = false) {
  box(g, white, 0.64, 0.46, l, x, 0, z);
  for (let i = 0; i < l * 2; i++) {
    const m = mesh(g, sphere, i % 2 ? leaf : hedge, x, 0.54, z - l / 2 + 0.25 + i * 0.5);
    m.scale.set(0.4, 0.36 + 0.16 * Math.sin(i * 4), 0.51);
    if (flowers)
      mesh(g, sphere, pink, x + 0.2 * Math.cos(i), 0.86 + 0.12 * Math.sin(i * 4), m.position.z).scale.set(
        0.18,
        0.14,
        0.23,
      );
  }
}
const V = T.Vector3;
// Bang Por gallery: unequal gables, recessed balcony, glazed double-height
// living room, timber retaining wall and a stepped infinity pool.
function sunset(g: T.Group) {
  terrace(g, 0, 0, 13.8, 20, teak);
  for (let i = 0; i < 62; i++) box(g, teak, 0.16, 4.75, 0.055, -6.8 + i * 0.22, -5, 10.03);
  for (const [x, w, peak, setback] of [
    [-2.4, 6, 9.9, 0],
    [3, 4.8, 8.8, -0.68],
  ]) {
    const z = setback - 0.35;
    box(g, white, w, 6.65, 8.4, x, 0, z - 4.5);
    for (const side of [-1, 1]) {
      const edge = x + (side * w) / 2;
      box(g, white, 0.24, 6.75, 9.1, edge, 0, z - 4.1);
      beam(g, white, new V(edge, 6.65, z - 4.1), new V(x, peak, z - 4.1), 0.26, 9.1);
      if (side === 1)
        for (let j = 0; j < 18; j++) {
          const t = j / 18;
          box(g, white, w * (1 - t), (peak - 6.65) / 18 + 0.01, 0.18, x, 6.65 + t * (peak - 6.65), z - 8.58);
        }
    }
    windows(g, x, 0.03, z - 0.24, w - 0.22, 3.18, 4);
    box(g, white, w, 0.26, 0.94, x, 3.21, z - 0.02);
    const front = z - 0.18;
    if (x > 0) {
      box(g, white, w, 3.2, 0.21, x, 3.45, z - 0.28);
      windows(g, x, 3.45, z - 0.135, w - 0.4, 3.05, 3);
      box(g, rail, w, 1, 0.07, x, 3.43, z + 0.42);
      box(g, coal, w, 0.04, 0.08, x, 4.42, z + 0.42);
    } else windows(g, x, 3.45, front, w - 0.2, 3.21, 3);
    const face = new T.Shape();
    face.moveTo(-w / 2, 0);
    face.lineTo(0, peak - 6.65);
    face.lineTo(w / 2, 0);
    mesh(g, new T.ShapeGeometry(face), glass, x, 6.65, z - 0.17);
    box(g, coal, 0.06, peak - 6.65, 0.08, x, 6.65, z - 0.11);
    for (let i = 0; i < 3; i++)
      box(g, glass, 0.09, 1.2, 0.82, x + Math.sign(x) * (w / 2 + 0.13), 4.36, z - 2 - i * 2.3);
  }
  water(g, -1.4, 7.48, 8.8, 4.75);
  box(g, white, 9.25, 0.36, 1.42, -1.4, -0.41, 10.55);
  box(g, teak, 9.1, 3, 1.21, -1.4, -3.41, 10.54);
  box(g, pool, 9, 0.07, 1.32, -1.4, -0.12, 10.55);
  chair(g, -4.4, 2.68);
  chair(g, -3.25, 2.68);
  for (const x of [3.45, 6.25]) for (const z of [5.35, 9.48]) box(g, coal, 0.11, 2.55, 0.11, x, 0, z);
  for (let i = 0; i < 28; i++) box(g, coal, 3.12, 0.12, 0.114, 4.85, 2.55, 5.2 + i * 0.16);
  box(g, linen, 1, 0.56, 3.75, 5.62, 0, 7.4);
  box(g, teak, 0.8, 0.38, 1.5, 4.32, 0, 7.4);
  planter(g, 6.49, 1.7, 6, true);
  planter(g, -6.45, 2.4, 9);
}
// Plai Laem gallery: staggered frames, balcony glazing, covered dining,
// raised apron and narrow jade pool with a dark tiled rim.
function boutique(g: T.Group) {
  terrace(g, 0, 0, 13.8, 22, ash);
  box(g, white, 11.7, 6.8, 9.7, 0, 0, -5.75);
  for (const [x, w, z, h] of [
    [-2.6, 6.5, 1.05, 6.9],
    [3.25, 5.2, 0.48, 7.38],
  ]) {
    box(g, white, w, h - 6.52, 11.6, x, 6.52, z - 5.8);
    box(g, white, w, 0.28, 11.5, x, 3.12, z - 5.75);
    for (const side of [-1, 1]) box(g, white, 0.19, h, 1.97, x + side * (w / 2 - 0.09), 0, z - 0.98);
    for (const y of [0.04, 3.42]) windows(g, x, y, -0.84, w - 0.52, 3.03, 4, stone);
    box(g, rail, w - 0.32, 1, 0.06, x, 3.4, z - 0.08);
    box(g, ash, w, 0.038, 0.075, x, 4.4, z - 0.08);
    for (let i = 0; i < 7; i++) box(g, oak, 0.035, 3, 0.04, x - w * 0.39 + i * 0.065, 3.44, -0.76);
    box(g, white, 0.14, 6.75, 10, x + Math.sign(x) * (w / 2 - 0.065), 0, -5.53);
  }
  box(g, white, 6.48, 0.6, 3.4, -2.6, 0, 1.01);
  for (let i = 0; i < 4; i++) box(g, ash, 6.48, 0.15 * (4 - i), 0.36, -2.6, 0, 2.88 + i * 0.36);
  box(g, teak, 2.4, 0.11, 0.88, -2.65, 1.28, 1.44);
  for (const x of [-3.5, -1.8]) box(g, teak, 0.12, 0.7, 0.74, x, 0.6, 1.44);
  for (let i = 0; i < 3; i++)
    for (const side of [-1, 1]) {
      box(g, stone, 0.47, 0.44, 0.44, -3.4 + i * 0.74, 0.6, 1.44 + side * 0.7);
      box(g, linen, 0.47, 0.48, 0.08, -3.4 + i * 0.74, 1, 1.44 + side * 0.9);
    }
  box(g, deep, 4.9, 0.66, 8.6, 3.35, 0, 5.75);
  water(g, 3.35, 5.75, 4.36, 8, 0.58, deep);
  for (let i = 0; i < 6; i++) box(g, ash, 0.56, 0.12, 1.54, 0.55, 0, 1.4 + i * 1.71);
  for (const side of [-1, 1]) {
    box(g, white, 0.22, 1.72, 22, side * 6.84, 0, 0);
    planter(g, side * 6.31, 4.85, 11);
  }
  for (let i = 0; i < 2; i++) box(g, ash, 1.06, 0.08, 6, -4.77 + i * 1.88, 0, 7.6);
}
// Coral Cove: build each shell as a swept pointed arch. The lip pulls
// forward at the apex, following the curved timber ribs in the photographs.
function shell(g: T.Group, x: number, y: number, z: number, w: number, h: number, d: number) {
  const pos: number[] = [],
    idx: number[] = [];
  const point = (t: number, v: number) => {
    const rise = 1 - 0.4 * Math.abs(t) - 0.6 * t * t;
    return new V(x + t * w * 0.5, y + rise * h, z - v * d + rise * 1.75 * (1 - v));
  };
  for (let j = 0; j <= 12; j++)
    for (let i = 0; i <= 32; i++) {
      const t = i / 16 - 1,
        k = j * 33 + i;
      pos.push(...point(t, j / 12).toArray());
      if (i && j) idx.push(k - 34, k - 1, k, k - 34, k, k - 33);
      if (i && j === 0) beam(g, teak, point(t - 1 / 16, 0), point(t, 0), 0.21, 0.25);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  mesh(g, geo, tile, 0, 0, 0);
  const face = new T.Shape();
  face.moveTo(-w / 2, 0);
  for (let i = 0; i <= 32; i++) {
    const p = point(i / 16 - 1, 0);
    face.lineTo(p.x - x, p.y - y);
  }
  const panel = new T.ShapeGeometry(face);
  mesh(g, panel, glass, x, y, z - 0.24);
  mesh(g, panel, white, x, y, z - d + 0.04);
  box(g, white, w * 0.61, 0.23, d - 0.26, x, y + h * 0.419, z - d / 2);
  box(g, white, w * 0.62, 0.23, 0.34, x, y + h * 0.419, z - 0.15);
  windows(g, x, y, z - 0.13, w * 0.75, h * 0.414, 4);
  for (const t of [-0.25, 0, 0.25]) {
    const p = point(t, 0);
    box(g, coal, 0.062, p.y - y - h * 0.42, 0.1, p.x, y + h * 0.42, z - 0.17);
  }
  for (const side of [-1, 1])
    beam(
      g,
      white,
      new V(x + side * w * 0.32, y + h * 0.44, z - 0.08),
      new V(x, y + h * 0.91, z - 0.08),
      0.27,
      0.25,
    );
}
function coral(g: T.Group) {
  terrace(g, -3.5, 1.9, 15, 17, white);
  terrace(g, 7.1, -3.1, 8.9, 14, stone);
  shell(g, -3.82, 0, 0.68, 12.7, 8.7, 8.65);
  box(g, white, 9, 1.72, 11, 7.2, 0, -4.04);
  shell(g, 7.2, 1.72, -2.3, 9.1, 6.8, 7.2);
  water(g, -4.3, 6.95, 11.55, 6.37);
  box(g, teak, 3.62, 0.09, 6.65, 3.52, 0, 7.12);
  for (let i = 0; i < 8; i++) box(g, ash, 3.5, (8 - i) * 0.215, 0.48, 3.56, 0, 0.12 + i * 0.48);
  for (let i = 0; i < 2; i++) chair(g, 2.74 + i * 1.45, 7.47, 0.1);
  const parasol = mesh(g, new T.ConeGeometry(2.05, 0.78, 10), pool, 4, 2.88, 5.2);
  parasol.rotation.y = 0.32;
  box(g, teak, 0.07, 2.8, 0.07, 4, 0, 5.2);
  box(g, white, 2, 4.98, 6.8, 4.35, -5, 7.03);
  planter(g, 5.08, 7.14, 6);
  planter(g, -10.65, -0.41, 6);
}
const builders = { sunset, boutique, coral };
export function buildHome(id: string) {
  const design = designFor(id);
  if (!design) return;
  const group = new T.Group();
  group.name = id;
  builders[design.build](group);
  group.rotation.y = design.heading;
  return group;
}
export function disposeHome(group: T.Group) {
  group.traverse((obj) => {
    if (obj instanceof T.Mesh && obj.geometry !== cube && obj.geometry !== sphere) obj.geometry.dispose();
  });
}
