import * as T from "three";
import {
  surface,
  finish,
  white,
  ash,
  stone,
  teak,
  oak,
  coal,
  linen,
  glass,
  pool,
  hedge,
  paving,
  rail,
  sphere,
  mesh,
  box,
  windows,
  terrace,
  water,
  chair,
} from "./architecture";

type Group = T.Group;
const walnut = finish("#664836"),
  sand = finish("#d2ba99"),
  slate = finish("#43464b"),
  grass = finish("#779444");
const straw = finish("#967852");
straw.map = surface((x, y) => {
  const tone =
    186 +
    42 * Math.sin(x * 71.98 + Math.floor(y / 32) * 38) +
    22 * Math.cos(y * 33 + x * 17) -
    24 * (y % 32 < 2 ? 1 : 0);
  return [tone, tone, tone];
});
const cedar = finish("#bb946f");
cedar.map = surface((x, y) => {
  const tone =
    y % 9 === 0 ? 132 : 213 + 17 * Math.cos(Math.floor(y / 9) * 27) + 10 * Math.sin(x * 0.12 + y * 122);
  return [tone, tone, tone];
});
grass.map = surface((x, y) => {
  const tone = 198 + 19 * Math.sin(x * 0.22) * Math.cos(y * 0.17) + 38 * Math.sin(x * 711 + y * 223);
  return [tone, tone, tone];
});
const glow = new T.MeshStandardMaterial({ color: 0xeb9135, emissive: 0xe85b0f, emissiveIntensity: 0.65 });
const h = 3.6;

// A glazed room, specified by the front edge. Return glazing on the
// short sides keeps the elevations legible as the visitor orbits.
function room(g: Group, x: number, y: number, z: number, w: number, d: number, skin = stone, rise = h) {
  box(g, skin, w, rise - 0.15, d, x, y, z - d / 2);
  windows(g, x, y + 0.12, z + 0.05, w - 0.48, rise - 0.47, Math.ceil(w / 1.8), walnut);
  for (const side of [-1, 1]) {
    box(g, glass, 0.06, rise - 0.6, d * 0.44, x + (side * w) / 2, y + 0.17, z - d * 0.31);
    box(g, walnut, 0.09, rise - 0.53, 0.06, x + (side * w) / 2, y + 0.15, z - d * 0.31);
  }
  box(g, skin, w + 0.56, 0.22, d + 0.82, x, y + rise - 0.22, z - d / 2 + 0.2);
  box(g, walnut, w + 0.55, 0.085, 0.6, x, y + rise - 0.3, z + 0.3);
}
function guard(g: Group, x: number, y: number, z: number, w: number) {
  box(g, rail, w, 1, 0.06, x, y, z);
  box(g, walnut, w, 0.045, 0.055, x, y + 1, z);
}
function shade(g: Group, x: number, y: number, z: number, w: number, d: number, posts = walnut) {
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) box(g, posts, 0.14, 3.25, 0.14, x + s * (w / 2 - 0.1), y, z + t * (d / 2 - 0.1));
    box(g, posts, w, 0.17, 0.14, x, y + 3.12, z + s * (d / 2 - 0.1));
    box(g, posts, 0.14, 0.17, d, x + s * (w / 2 - 0.1), y + 3.12, z);
  }
  const n = Math.ceil(w / 0.25);
  for (let i = 0; i < n; i++) box(g, teak, 0.117, 0.105, d, x - w / 2 + ((i + 0.5) * w) / n, y + 3.3, z);
}
function table(g: Group, x: number, y: number, z: number, w = 3.4) {
  box(g, teak, w, 0.12, 1.06, x, y + 0.72, z);
  for (const s of [-1, 1]) {
    box(g, walnut, 0.14, 0.72, 0.83, x + s * w * 0.36, y, z);
    for (let i = -1; i <= 1; i++) {
      box(g, oak, 0.53, 0.44, 0.5, x + i * w * 0.31, y, z + s * 0.86);
      box(g, linen, 0.53, 0.12, 0.5, x + i * w * 0.31, y + 0.44, z + s * 0.86);
      box(g, walnut, 0.53, 0.5, 0.08, x + i * w * 0.31, y + 0.4, z + s * 1.09);
    }
  }
}
function lounge(g: Group, x: number, y: number, z: number, fire = false) {
  for (const s of [-1, 1]) {
    box(g, linen, 0.92, 0.43, 3.45, x + s * 1.72, y, z);
    box(g, sand, 0.18, 0.88, 3.45, x + s * 2.09, y, z);
  }
  box(g, stone, 1.48, 0.34, 1.4, x, y, z);
  if (fire) {
    box(g, coal, 1.25, 0.05, 1.18, x, y + 0.34, z);
    box(g, glow, 0.23, 0.08, 0.78, x, y + 0.39, z);
  }
}
function sunbeds(g: Group, x: number, y: number, z: number, count: number) {
  for (let i = 0; i < count; i++) chair(g, x + (i - (count - 1) / 2) * 1.35, z, y);
}
function border(g: Group, x: number, y: number, z: number, width: number) {
  box(g, stone, width, 0.42, 0.54, x, y, z);
  for (let i = 0; i < width; i++)
    mesh(g, sphere, hedge, x - width / 2 + i + 0.5, y + 0.56, z).scale.set(
      0.77,
      0.37 + 0.1 * Math.sin(i * 3),
      0.43,
    );
}
function deck(g: Group, x: number, y: number, z: number, w: number, d: number) {
  box(g, stone, w, 0.37, d, x, y - 0.42, z);
  box(g, paving, w, 0.06, d, x, y - 0.06, z);
}
function palmPot(g: Group, x: number, y: number, z: number, size = 1) {
  const pot = mesh(g, new T.CylinderGeometry(0.36, 0.25, 0.61, 9), sand, x, y + 0.305, z);
  pot.scale.x = pot.scale.z = size;
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4;
    const frond = mesh(
      g,
      sphere,
      i % 2 ? hedge : grass,
      x + Math.sin(a) * 0.28 * size,
      y + 0.85 * size,
      z + Math.cos(a) * 0.28 * size,
    );
    frond.scale.set(0.115 * size, (0.44 + i * 0.034) * size, 0.157 * size);
    frond.rotation.set(0.45 + i * 0.092, a, 0, "YXZ");
  }
}
function parasol(g: Group, x: number, y: number, z: number) {
  box(g, teak, 0.088, 2.6, 0.088, x, y, z);
  mesh(g, new T.ConeGeometry(1.62, 0.53, 8), linen, x, y + 2.56, z);
}

// Bang Por ridge. Three stepped bedroom fronts beneath a fourth living
// level. The L-shaped water runs along the open side into a broad basin.
export function ridge(g: Group) {
  terrace(g, 0, -2, 19, 17);
  for (let i = 0; i < 3; i++) {
    const front = 8 - i * 1.25;
    room(g, 0, i * h, front - 1.42, 18.3, front + 9, white);
    deck(g, 0, i * h, front / 2 - 5, 19, front + 10);
    guard(g, 0, i * h + 0.02, front, 18.8);
    box(g, stone, 0.62, h, 5, -8.94, i * h, front - 2.55);
  }
  const y = 3 * h;
  deck(g, 0, y, -0.45, 20, 20);
  room(g, 0, y, -5.15, 18.5, 5, white);
  // Open lounge and dining pavilion on the right as seen from the sea.
  for (const x of [2.84, 9.05]) {
    for (const z of [-4.81, 2.29]) box(g, stone, 0.4, 3.28, 0.44, x, y, z);
  }
  box(g, white, 7.7, 0.36, 8.4, 6, y + 3.24, -1.2);
  box(g, cedar, 5, 0.08, 5.9, 6, y + 3.16, -1.1);
  box(g, grass, 7.25, 0.12, 7.88, 6, y + h, -1.2);
  lounge(g, 6, y, 0.52);
  table(g, 6, y, -3.04, 3.8);
  for (const x of [4.7, 7.3]) {
    box(g, coal, 0.05, 0.44, 0.05, x, y + 2.72, 0.2);
    for (const angle of [0, Math.PI / 2])
      box(g, walnut, 1.68, 0.045, 0.1, x, y + 2.71, 0.2).rotation.y = angle;
  }
  box(g, grass, 4.8, 0.09, 6.6, 0.42, y, -1.02);
  water(g, -0.28, 6.56, 15, 5.34, y, coal);
  box(g, pool, 2.45, 0.14, 8.6, -3.35, y, -0.4);
  // Poolside bar and long stone-roofed sala opposite the sun deck.
  box(g, white, 5.55, 0.36, 13.9, -7.4, y + 3.24, 1.65);
  box(g, sand, 5.17, 0.12, 13.54, -7.4, y + h, 1.65);
  box(g, stone, 0.42, 3.24, 12, -9.58, y, 1.02);
  for (const z of [-4.6, 2.6, 7.8]) box(g, white, 0.22, 3.24, 0.22, -4.96, y, z);
  box(g, white, 0.93, 1, 4.4, -5.5, y, -0.45);
  box(g, walnut, 1.08, 0.1, 4.52, -5.5, y + 1, -0.45);
  box(g, coal, 0.84, 0.34, 1.14, -5.5, y + 1.1, -1.97);
  box(g, slate, 1.05, 0.48, 4.3, -8.86, y, 5.76);
  box(g, slate, 2.64, 0.48, 0.92, -7.86, y, 7.72);
  box(g, white, 3.82, 0.42, 5.8, 9.14, y - 0.42, 6.36);
  for (const z of [4.6, 6.1, 7.6]) {
    const bed = new T.Group();
    bed.position.set(9.15, y, z);
    bed.rotation.y = -Math.PI / 2;
    g.add(bed);
    chair(bed, 0, 0);
  }
  for (const z of [4.72, 7.81]) parasol(g, 10.38, y, z);
  for (let i = 0; i < 3; i++) {
    box(g, sand, 4.32, 0.48, 1.06, -3.13, i * h, 7.18 - i * 1.25);
    palmPot(g, 7.73, i * h, 7.32 - i * 1.25);
  }
  for (let i = 0; i < 12; i++) box(g, ash, 0.14, 0.05, 7.88, 2.67 + i * 0.6, y + h + 0.12, -1.2);
}

const level = 4.05;
export function pitched(g: Group, x: number, z: number, w: number, d: number, turn = false) {
  const roof = new T.Group();
  g.add(roof);
  roof.position.set(x, level + 3.28, z);
  if (turn) roof.rotation.y = Math.PI / 2;
  const a = w / 2,
    b = d / 2,
    r = Math.max(0.12, a - b),
    rise = b * 0.61;
  // Four hipped planes and irregular straw eaves.
  const left = [-r, rise, 0],
    right = [r, rise, 0],
    p = [-a, 0, b],
    q = [a, 0, b],
    s = [-a, 0, -b],
    t = [a, 0, -b];
  const geo = new T.BufferGeometry();
  geo.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      [p, q, right, p, right, left, s, left, right, s, right, t, q, t, right, p, left, s].flat(),
      3,
    ),
  );
  const uv = [];
  for (let i = 0; i < geo.getAttribute("position").count; i++) {
    const pos = geo.getAttribute("position");
    uv.push(0.5 + (i < 12 ? pos.getX(i) / w : pos.getZ(i) / d), pos.getY(i) / rise);
  }
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  mesh(roof, geo, straw, 0, 0, 0);
  box(roof, straw, w, 0.21, d, 0, -0.19, 0);
  for (let i = 0; i < Math.ceil(6 * w); i++) {
    const h = 0.17 + 0.16 * Math.abs(Math.sin(i * 43));
    box(roof, i % 3 === 0 ? walnut : straw, 0.16, h, 0.08, -a + i / 6, -h, b);
  }
}
export {
  room,
  guard,
  shade,
  table,
  lounge,
  sunbeds,
  border,
  deck,
  palmPot,
  parasol,
  walnut,
  sand,
  slate,
  grass,
  straw,
  cedar,
};
