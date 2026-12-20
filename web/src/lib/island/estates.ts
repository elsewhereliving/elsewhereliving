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
  deep,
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
  planter,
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

// Southern hilltop gallery, aerial views 3, 9 and 11. An angled guest
// wing meets the promenade. The pool projects beyond the lower lounge.
export function cantilever(g: Group) {
  terrace(g, 4, -3, 28, 15);
  room(g, 4, 0, 3, 26, 12, white);
  deck(g, 4, h, -2, 29, 17);
  room(g, 1, h, 0.4, 14, 9.6, white, 5);
  room(g, 13.2, h, -1, 8.5, 7.4, ash);
  const roof = box(g, slate, 16, 0.32, 11.6, 1, h + 5.12, -4.2);
  roof.rotation.z = 0.057;
  box(g, coal, 15, 0.17, 0.21, 1, h + 4.82, 1.39).rotation.z = 0.057;
  box(g, slate, 9.6, 0.21, 9.2, 13.2, h + 3.62, -4.62);
  for (const x of [-6.1, 7.95]) box(g, coal, 0.14, 5, 0.14, x, h, 1.12);
  // Glass cube outboard of the bedroom.
  box(g, glass, 4.2, 3.1, 4.4, 16.3, h + 0.13, 1.3);
  for (const x of [14.2, 18.4]) box(g, coal, 0.09, 3.25, 0.09, x, h, 3.5);
  box(g, ash, 4.7, 0.19, 4.9, 16.3, h + 3.22, 1.3);
  box(g, slate, 10.6, 1.23, 12, 7, h - 1.58, 10.2);
  box(g, glass, 10, 0.85, 0.14, 7, h - 0.75, 16.08);
  water(g, 7, 10.45, 9.9, 11.05, h, ash);
  box(g, teak, 2.18, 0.19, 2.8, 7, h + 0.02, 6.2);
  sunbeds(g, -1.4, h, 3.2, 3);
  guard(g, -3.8, h, 6.36, 10.6);
  guard(g, 15, h, 6.36, 6);
  const wing = new T.Group();
  g.add(wing);
  wing.position.set(-15, 0, -1.9);
  wing.rotation.y = -0.37;
  terrace(wing, 0, 0, 12.5, 16);
  room(wing, 0, 0, 7.45, 12.2, 15, white);
  deck(wing, 0, h, 0, 13.5, 16.7);
  room(wing, 0, h, -1.9, 12.3, 5.2, white);
  box(wing, slate, 13.8, 0.24, 7.1, 0, 7.28, -4.5);
  box(wing, grass, 5, 0.1, 4.45, -3.5, h, 1.25);
  parasol(wing, 2.94, h, 2.3);
  lounge(wing, 2.43, h, 3.66);
  guard(wing, 0, h, 8.15, 13.25);
  box(g, white, 5, 0.32, 5, -9, h - 0.32, -3);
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
  room(g, 6.54, y, 5.55, 5.7, 10.55, white);
  box(g, grass, 5.6, 0.14, 10.24, 6.5, y + h, 0.27);
  box(g, grass, 6, 0.1, 6, -0.22, y, -1.82);
  water(g, 1.6, 6.56, 15, 5.34, y, coal);
  box(g, pool, 3.74, 0.14, 8, -4.05, y, 0);
  box(g, ash, 0.17, 0.16, 8, -6, y, -0.08);
  for (const s of [-1, 1]) box(g, white, 0.23, 3.4, 0.23, -6 + s * 3.04, y, 2.56);
  box(g, white, 7.15, 0.41, 8.35, -6, y + 3.34, -1.1);
  for (let j = 0; j < 15; j++) box(g, oak, 0.21, 0.09, 7.7, -9.1 + j * 0.44, y + 3.75, -1.1);
  table(g, -7.6, y, -1.4, 2.34);
  box(g, white, 6, 0.23, 0.36, 0.9, y + 3.17, 2.53);
  sunbeds(g, -7.57, y, 6.9, 2);
  parasol(g, -8.66, y, 5.24);
  for (let i = 0; i < 3; i++) {
    box(g, sand, 4.32, 0.48, 1.06, -3.13, i * h, 7.18 - i * 1.25);
    palmPot(g, 7.73, i * h, 7.32 - i * 1.25);
  }
  for (let i = 0; i < 12; i++) box(g, ash, 0.14, 0.05, 10, 3.98 + i * 0.449, y + h + 0.14, 0.27);
}

// Bang Por residence. In the beach plan the bedroom blocks are inland,
// behind the low, planted living pavilion. The garden plan faces across
// its private lawn and has a detached outdoor kitchen.
export function beach(g: Group, poolLength = 12) {
  terrace(g, 0, 0, 17.3, 33, sand);
  for (const side of [-1, 1]) {
    const x = side * 4.55;
    room(g, x, 0, -3.3, 7.2, 12.7, sand);
    room(g, x, h, -4.25, 7.25, 11.7, sand);
    box(g, cedar, 8.16, 0.17, 12.96, x, 7.22, -10.05);
    guard(g, x, h, -3.56, 7.3);
    palmPot(g, x - 2.7, h, -3.75);
  }
  room(g, -2.84, 0, 6.8, 10.25, 9.23, sand, 4.38);
  box(g, grass, 10.47, 0.13, 9.64, -2.84, 4.39, 2.34);
  box(g, teak, 10.96, 0.16, 0.33, -2.84, 4.22, 7.41);
  shade(g, 5.4, 0, 3.13, 5.73, 8.28);
  table(g, 5.39, 0, 4.74);
  box(g, teak, 5.3, 0.95, 0.91, 5.4, 0, -0.28);
  water(g, -0.28, 13.34, poolLength, 5, 0, deep);
  sunbeds(g, -3.07, 0, 9.12, 4);
  box(g, linen, 3.5, 0.39, 1.04, 2.12, 0, 8.8);
  planter(g, -8.17, 1, 16);
  planter(g, 8.15, -4, 8);
  border(g, 0, 0, 16.15, 16);
  for (const x of [-7.3, 7.3]) palmPot(g, x, 0, 14.8, 1.6);
  for (let j = 0; j < 5; j++) box(g, ash, 1.4, 0.12, 0.54, 6.73, 0, 10.75 + j * 0.86);
}
export function garden(g: Group) {
  terrace(g, 0, 0, 22.4, 17.7, sand);
  for (const [x, w, front] of [
    [-6.24, 9.06, -0.98],
    [1.06, 5.13, -1.72],
    [7.39, 6.64, -0.65],
  ]) {
    for (const y of [0, h]) room(g, x, y, front, w, 8.34 + front, sand);
    box(g, cedar, w + 0.72, 0.16, 9.25 + front, x, h * 2, -4.17 + front / 2);
    box(g, teak, w + 0.39, 0.12, 0.72, x, h - 0.12, front + 0.3);
    guard(g, x, h, front + 0.56, w);
    palmPot(g, x - w * 0.36, h, front + 0.29, 1.15);
    palmPot(g, x + w * 0.35, h, front + 0.28, 0.86);
    box(g, walnut, 0.24, 7.14, 0.34, x - w * 0.48, 0, front + 0.18);
  }
  shade(g, -8.22, 0, 4.63, 5.05, 6.76);
  table(g, -8.2, 0, 4.33, 3);
  box(g, teak, 4.68, 0.88, 0.95, -8.23, 0, 7.21);
  water(g, 0.66, 5.24, 11, 4.2, 0, deep);
  sunbeds(g, -2.18, 0, 1.48, 2);
  sunbeds(g, 3.02, 0, 1.48, 2);
  box(g, grass, 4.28, 0.08, 7.52, 8.46, 0, 4.7);
  box(g, linen, 2.34, 0.48, 0.92, 8.17, 0.08, 6.43);
  border(g, 0, 0, 8.31, 21);
  planter(g, 10.57, 3, 9);
}

// The Bophut houses share stone piers, bronze screens and recessed
// clerestories. Positions below follow the upper and lower floor plans.
const level = 4.05;
function suite(g: Group, x: number, z: number, w: number, d: number) {
  room(g, x, 0, z - 1.49, w, d - 1.49, sand, level - 0.31);
  deck(g, x, 0, z - d / 2, w + 0.22, d);
  box(g, stone, w - 0.18, 1.5, d - 0.61, x, -1.86, z - d / 2 - 0.28);
  palmPot(g, x - w * 0.36, 0, z - 0.8);
  guard(g, x, 0.03, z - 0.05, w);
  for (const s of [-1, 1]) box(g, stone, 0.23, level, 0.23, x + s * (w / 2 - 0.16), 0, z - 0.25);
}
function screen(g: Group, x: number, z: number, w: number) {
  box(g, coal, w, level - 0.26, 0.24, x, 0, z - 0.18);
  for (let i = 0; i < 18; i++) box(g, teak, w, 0.115, 0.15, x, 0.2 + i * 0.2, z);
}
function living(g: Group, x: number, z: number, w: number, d: number, rise: number) {
  room(g, x, level, z, w, d, sand, rise);
  box(g, stone, w + 0.62, 0.19, 0.42, x, level + rise - 1.23, z + 0.15);
  palmPot(g, x - w * 0.44, level, z + 0.84, 1.18);
  palmPot(g, x + w * 0.43, level, z + 0.73);
  for (const side of [-1, 1]) box(g, coal, 0.055, rise, 0.065, x + side * (w / 2 - 0.39), level, z + 0.65);
  box(g, cedar, w + 1.31, 0.14, d + 1.54, x, level + rise, z - d / 2 + 0.32);
  for (const s of [-1, 1]) box(g, sand, 0.34, rise, 0.44, x + s * (w / 2 - 0.18), level, z + 0.19);
}
function infinity(g: Group, x: number, front: number, w: number, d: number) {
  box(g, sand, w + 0.48, 1.31, d + 0.52, x, level - 1.34, front - d / 2);
  box(g, glass, w + 0.03, 0.66, 0.07, x, level - 0.61, front + 0.28);
  water(g, x, front - d / 2, w, d, level, ash);
}
function skyGarden(g: Group, x: number, z: number, w: number, d: number) {
  deck(g, x, level, z, w, d);
  box(g, grass, w, 0.09, d, x, level, z);
  deck(g, x, level + 0.24, z, w - 1.84, d - 1.86);
  lounge(g, x, level + 0.24, z + 0.94, true);
  table(g, x, level + 0.24, z - 2.06, 2.74);
  guard(g, x, level + 0.24, z + d / 2 - 0.94, w - 1.84);
  border(g, x, level, z - d / 2 + 0.46, w - 0.85);
}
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
export function thatch(g: Group) {
  terrace(g, 0, -0.35, 19.8, 16);
  suite(g, -7.12, 8.1, 5.82, 15.9);
  suite(g, 7.65, 8.1, 4.82, 15.9);
  screen(g, 0.5, 6.95, 9.64);
  deck(g, 0, level, -0.42, 20.15, 16.61);
  room(g, 2.55, level, -1.58, 14.6, 6.81, sand, 3.25);
  room(g, -7.27, level, -0.86, 5.12, 7.52, sand, 3.25);
  pitched(g, 2, -4.93, 16.77, 8.74);
  pitched(g, -7.23, 0, 17.68, 6.57, true);
  for (const x of [-9.67, -4.85]) box(g, teak, 0.19, 3.25, 0.19, x, level, 7.47);
  lounge(g, -7.18, level, 5.29);
  infinity(g, 0.16, 8.24, 9.2, 3.4);
  box(g, grass, 4.72, 0.11, 3.54, 7.41, level, 6.01);
  guard(g, 7.41, level, 7.94, 4.84);
  palmPot(g, 8.72, level, 1.6, 1.45);
  sunbeds(g, -1.98, level, 2.19, 2);
  sunbeds(g, 2.6, level, 2.19, 2);
}
export function rooftop(g: Group) {
  terrace(g, 1, -1, 19, 14);
  suite(g, -9.5, 10.6, 8.05, 10.25);
  suite(g, 8.36, 6.86, 4.85, 14.36);
  screen(g, 0.63, 5.46, 10.78);
  deck(g, 1.03, level, -1.28, 19.06, 14.92);
  living(g, -4.23, -1.93, 8.12, 6.58, 4.41);
  living(g, 5.85, -2.42, 8.85, 6.06, 4.7);
  room(g, 0.64, level, -3.18, 1.7, 5.21, sand, 3.12);
  infinity(g, 0.67, 6.72, 10, 4);
  sunbeds(g, -1.44, level, 0.78, 2);
  sunbeds(g, 2.34, level, 0.78, 2);
  shade(g, 8.17, level, 4.13, 4.71, 4.55);
  lounge(g, 8.14, level, 4.22);
  skyGarden(g, -9.54, 5.49, 8.23, 10.32);
  deck(g, -8.82, level, -0.85, 2.12, 3.36);
}
export function fitness(g: Group) {
  terrace(g, 0, -0.7, 27.5, 15.7);
  suite(g, -9.88, 8.04, 6.75, 16.22);
  suite(g, -2.89, 7.8, 7.05, 16);
  suite(g, 10.33, 8.12, 6.58, 16.25);
  screen(g, 3.83, 6.55, 6.36);
  deck(g, 0, level, -0.38, 27.74, 16.52);
  living(g, -8.77, -1.45, 9.3, 7.04, 4.21);
  room(g, -2.26, level, -3.1, 3.82, 5.48, sand, 3.27);
  living(g, 5.53, -1.95, 11.77, 6.5, 4.81);
  infinity(g, -0.42, 8.16, 14, 4);
  for (const x of [-4.95, -0.41, 4.12]) sunbeds(g, x, level, 1.76, 2);
  shade(g, 10.41, level, 3.67, 6.69, 7.5);
  lounge(g, 10.6, level, 5.46);
  table(g, 10.5, level, 1.37);
  lounge(g, -10.45, level, 4.58, true);
  border(g, -10.63, level, 7.42, 5.5);
}
export function spa(g: Group) {
  terrace(g, 1, -2.25, 29, 16.46);
  suite(g, -12.39, 11.78, 9.28, 10.67);
  suite(g, -4.81, 5.28, 5.91, 14.94);
  suite(g, 12.51, 6.5, 7.25, 16.53);
  screen(g, 3.47, 4.78, 10.61);
  deck(g, 1, level, -2.09, 29.3, 16.47);
  living(g, -8.73, -3.18, 8.83, 6.86, 4.08);
  room(g, -2.63, level, -4.26, 3.55, 5.83, sand, 3.25);
  living(g, 5.42, -3.44, 12.74, 6.73, 4.82);
  infinity(g, 0.19, 6.49, 18, 4.6);
  for (const x of [-5.4, -0.05, 5.2]) sunbeds(g, x, level, -0.17, 2);
  shade(g, 12.57, level, 1.99, 7.03, 9.46);
  table(g, 12.6, level, -0.6, 4.61);
  lounge(g, 12.67, level, 4.35);
  box(g, teak, 0.85, 1, 5.55, 15.42, level, 1.35);
  skyGarden(g, -12.47, 6.38, 9.34, 10.74);
  deck(g, -12.03, level, -0.87, 2.2, 4.84);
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
