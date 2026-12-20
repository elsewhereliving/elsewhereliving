import * as T from "three";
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
export {
  surface,
  finish,
  white,
  ash,
  stone,
  teak,
  oak,
  coal,
  tile,
  linen,
  glass,
  pool,
  deep,
  leaf,
  hedge,
  pink,
  paving,
  rail,
  cube,
  sphere,
  mesh,
  box,
  beam,
  windows,
  terrace,
  water,
  chair,
  planter,
};
