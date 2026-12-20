import * as T from "three";
import {
  box,
  mesh,
  finish,
  surface,
  sphere,
  white,
  glass,
  coal,
  teak,
  hedge,
  pink,
  paving,
  chair,
} from "./architecture";
import { grass, walnut, table, cedar } from "./estates";

// Exterior study from the published Astra Samui site plan and gallery.
// Local +X points towards the entrance. Heights, setbacks and bays are estimates.
const roofTile = finish("#49464b"),
  trim = finish("#523928"),
  plaster = finish("#d6c9b6");
const lagoon = finish("#17a5b5", 0.42, 0.04),
  smoke = finish("#819da4", 0.16, 0.48);
roofTile.map = surface((u, v) => {
  const c = u % 4 === 0 ? 147 : v % 12 === 0 ? 179 : 226 + 15 * Math.sin(u * 19);
  return [c, c, c];
});
lagoon.map = surface((u, v) => {
  const w = Math.sin(u * 0.74 + 2 * Math.sin(v * 0.29)) + Math.cos(v * 0.73 + 2 * Math.sin(u * 0.36));
  const c = 183 + 64 * Math.pow(1 - Math.abs(w) / 2, 4) + 11 * Math.cos(u * 0.44 + v * 0.41);
  return [c, c, c];
});

// Continuous hips with a diagonal valley at the inside corner of each L.
function roof(g: T.Group, w: number, d: number, y: number, turn: number, rise: number) {
  const a = w / 2 + 0.76,
    b = d / 2 + 0.76,
    r = a - b,
    k = -b - turn;
  const points = [
    [-a, 0, -b],
    [-a, 0, b],
    [a, 0, b],
    [a, 0, k],
    [a - 2 * b, 0, k],
    [a - 2 * b, 0, -b],
    [-r, rise, 0],
    [r, rise, 0],
    [r, rise, k + b],
  ];
  const faces = [
    [0, 1, 6],
    [1, 2, 7, 6],
    [0, 6, 7, 5],
  ];
  if (turn) faces.push([2, 3, 8, 7], [3, 4, 8], [4, 5, 7, 8]);
  else faces.push([2, 3, 7], [3, 5, 7]);
  const pos: number[] = [],
    uv: number[] = [];
  for (const face of faces) {
    for (let i = 2; i < face.length; i++)
      for (const j of [face[0], face[i - 1], face[i]]) {
        const [x, h, z] = points[j];
        pos.push(x, y + h, z);
        uv.push(x / (2 * a) + 0.5, (z - k) / (b - k));
      }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  mesh(g, geo, roofTile, 0, 0, 0);
  box(g, trim, 2 * a, 0.28, 2 * b, 0, y - 0.28, 0);
  if (turn) box(g, trim, 2 * b, 0.28, turn, r, y - 0.28, -b - turn / 2);
}

function facade(parent: T.Group, x: number, z: number, angle: number, length: number, bays: number) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, 0, z);
  g.rotation.y = angle;
  const step = length / bays;
  for (let floor = 0; floor < 4; floor++) {
    const y = 0.28 + floor * 3.22;
    box(g, trim, length, 0.18, 1.81, 0, y - 0.08, 0.75);
    for (let j = 0; j < bays; j++) {
      const cx = step * (j + 0.5) - length / 2,
        flip = (j + Math.floor(floor / 2)) % 2 ? 1 : -1;
      const balcony = step * 0.66;
      box(g, glass, step - 0.18, 2.83, 0.12, cx, y + 0.14, 0.07);
      box(g, coal, 0.072, 2.88, 0.14, cx, y + 0.1, 0.14);
      box(g, plaster, 0.22, 3.1, 1.6, cx - step / 2 + 0.11, y + 0.1, 0.82);
      box(g, plaster, step, 0.32, 0.34, cx, y + 2.87, 0.2);
      const depth = (j + floor) % 3 === 0 ? 1.93 : 1.59;
      const mid = cx - flip * step * 0.13;
      box(g, white, balcony, 0.13, depth, mid, y + 0.08, depth / 2);
      box(g, smoke, balcony, 0.77, 0.055, mid, y + 0.22, depth);
      box(g, trim, balcony, 0.068, 0.08, mid, y + 1, depth);
      for (const s of [-1, 1]) box(g, coal, 0.048, 0.92, 0.065, mid + s * balcony * 0.49, y + 0.16, depth);
      // Alternating full-height privacy screens and projecting pale frames.
      for (let slat = 0; slat < 7; slat++)
        box(
          g,
          (j + floor) % 4 ? walnut : teak,
          0.113,
          3.09,
          0.2,
          cx + flip * step * (0.228 + slat * 0.038),
          y + 0.1,
          1.55,
        );
      if ((j + floor) % 3 !== 1)
        box(g, plaster, 0.24, 3.1, depth, cx + flip * 0.18 * step, y + 0.1, depth / 2);
      if (floor && (j + floor) % 3 === 1) {
        box(g, walnut, 1.29, 0.27, 0.37, mid, y + 0.89, depth - 0.21);
        for (const offset of [-0.42, 0, 0.42])
          mesh(g, sphere, hedge, mid + offset, y + 1.18, depth - 0.21).scale.set(0.33, 0.25, 0.26);
      }
      if (!floor) {
        box(g, cedar, step - 0.24, 0.13, 1.42, cx, 0.14, 2.28);
        box(g, hedge, 0.4, 0.78, 1.38, cx - step / 2 + 0.22, 0.26, 2.28);
      }
    }
  }
}
function building(parent: T.Group, name: string, x: number, z: number, w: number, turn: number, angle = 0) {
  const g = new T.Group();
  g.name = name;
  parent.add(g);
  g.position.set(x, 0, z);
  g.rotation.y = angle;
  const d = 18,
    a = w / 2,
    b = d / 2;
  box(g, plaster, w - 3, 13, 15, 0, 0.1, 0);
  if (turn) box(g, plaster, 15, 13, turn, a - b, 0.1, -b + 1.5 - turn / 2);
  facade(g, 0, b - 1.5, 0, w, Math.round(w / 4.6));
  facade(g, -turn * 0.5, -b + 1.5, Math.PI, w - turn, Math.round((w - turn) / 5.7));
  facade(g, -a + 1.5, 0, -Math.PI / 2, d, 3);
  facade(g, a - 1.5, -turn / 2, Math.PI / 2, d + turn, Math.round((d + turn) / 5));
  if (turn) {
    facade(g, a - d + 1.5, -b - turn / 2, -Math.PI / 2, turn, 3);
    facade(g, a - b, -b - turn + 1.5, Math.PI, d, 3);
  }
  roof(g, w, d, 13.27, turn, 2.52);
}

type Pair = [number, number];
function contour(g: T.Group, points: Pair[], mat: T.Material, y: number) {
  const shape = new T.Shape();
  const curve = new T.CatmullRomCurve3(
    points.map(([x, z]) => new T.Vector3(x, 0, z)),
    true,
  );
  for (const [i, p] of curve.getPoints(points.length * 6).entries()) {
    if (i === 0) shape.moveTo(p.x, -p.z);
    else shape.lineTo(p.x, -p.z);
  }
  const geo = new T.ShapeGeometry(shape);
  geo.rotateX(-Math.PI / 2);
  const uv = geo.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 74 + 0.51, uv.getY(i) / 36 + 0.5);
  mesh(g, geo, mat, 0, y, 0);
}
function bridge(g: T.Group, x: number, z: number, length: number, angle: number) {
  const span = new T.Group();
  g.add(span);
  span.position.set(x, 0.27, z);
  span.rotation.y = angle;
  for (let i = 0; i < 29; i++) {
    const t = i / 28;
    const h = Math.sin(t * Math.PI) * 0.77;
    box(span, cedar, 2.24, 0.16, length / 28 - 0.013, 0, h, (t - 0.5) * length);
    for (const s of [-1, 1]) {
      box(span, walnut, 0.11, 0.11, length / 28 + 0.08, s * 1.03, h + 0.97, (t - 0.5) * length);
      if (i % 2 === 0) box(span, walnut, 0.085, 1, 0.085, s * 1.03, h, (t - 0.5) * length);
    }
  }
}

// Merge fronds into a single canopy so the grove only needs one draw call.
export function palms(g: T.Group, trees: number[][]) {
  const positions: number[] = [];
  for (const [x, z, h] of trees) {
    box(g, walnut, 0.22, h, 0.22, x, 0.2, z);
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4 + x;
      const point = (t: number, s: number) => {
        const l = t * (2.9 + 0.8 * Math.cos(i)),
          w = s * 0.48 * Math.sin(t * Math.PI);
        return [
          x + l * Math.sin(a) + w * Math.cos(a),
          h + t * (3.6 + 1.64 * Math.sin(i)) - 4.55 * t * t - Math.abs(w) * 0.62,
          z + l * Math.cos(a) - w * Math.sin(a),
        ];
      };
      for (const s of [-1, 1])
        for (let j = 0; j < 8; j++) {
          const t = j / 8,
            u = (j + 1) / 8;
          positions.push(
            ...point(t, 0),
            ...point(t + 0.046, s),
            ...point(u, 0),
            ...point(u, 0),
            ...point(t + 0.046, s),
            ...point(u + 0.014, s),
          );
        }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  mesh(g, geo, hedge, 0, 0, 0);
}
export function astra(g: T.Group) {
  building(g, "A", 27.75, 22, 48.5, 18);
  building(g, "B", -27.25, 22, 49.5, 0);
  building(g, "C", -21, -22, 62, 18, Math.PI);
  const waterline: Pair[] = [
    [34, 10],
    [32, 12],
    [4, 12],
    [-6, 11.8],
    [-15, 12.1],
    [-25, 11.8],
    [-30, 9],
    [-33, 6],
    [-33, -7],
    [-30, -11],
    [-12, -12],
    [8, -11.9],
    [10, -10],
    [9, -7],
    [-5, -7.3],
    [-15, -6],
    [-18, -2],
    [-16, 2],
    [-10, 3],
    [-4, 5],
    [3, 4],
    [9, 6],
    [18, 6.5],
    [24, 5.4],
    [32, 6],
  ];
  contour(
    g,
    waterline.map(([x, z]) => [x * 1.023, z * 1.064]),
    white,
    0.12,
  );
  contour(g, waterline, lagoon, 0.16);
  contour(
    g,
    [
      [-31, 2],
      [-29, -5],
      [-25, -7],
      [-21, -5],
      [-23, -1],
      [-21, 3],
      [-25, 6],
      [-28, 4],
    ],
    grass,
    0.23,
  );
  contour(
    g,
    [
      [-14, 6],
      [-10, 5],
      [-6, 7],
      [-8, 9],
      [-14, 8],
    ],
    grass,
    0.23,
  );
  bridge(g, -25, 9, 7.9, -0.24);
  bridge(g, -19.8, -7.8, 11.3, -0.55);
  bridge(g, 5, 8.25, 9.6, -0.38);
  // Pavilion and palm-lined drop-off at the open corner of the site.
  box(g, paving, 47, 0.12, 15, 35, 0.03, -6.6);
  box(g, paving, 22, 0.1, 8, 48, 0.04, -10);
  box(g, grass, 19, 0.13, 2.5, 41, 0.05, -7.6);
  box(g, cedar, 25, 0.18, 9.6, -1, 0.09, -1.7);
  box(g, glass, 20, 4.64, 7, -1, 0.24, -1.7);
  for (let i = -7; i <= 7; i++)
    for (const s of [-1, 1]) box(g, walnut, 0.14, 4.63, 0.24, -1 + i * 1.42, 0.23, -1.7 + s * 3.61);
  const pavilion = new T.Group();
  pavilion.position.set(-1, 0, -1.7);
  g.add(pavilion);
  roof(pavilion, 22, 8.3, 4.98, 0, 1.75);
  for (const x of [14, 16, 18, 20, 22, 24, 26, 28]) chair(g, x, 3, 0.12);
  table(g, -25, 0.25, -2, 2.7);
  const trees = [
    [-29, 1, 10],
    [-22, -4, 9],
    [-28, 4, 7],
    [-11, 6.45, 11.4],
    [-16, 1, 7],
    [11, 3, 8],
    [31, 3, 8],
    [41, -7.5, 7],
  ];
  function border(x: number, z: number, dx: number, dz: number, n: number) {
    for (let i = 0; i < n; i++) {
      const px = x + i * dx,
        pz = z + i * dz;
      mesh(g, sphere, hedge, px, 0.57, pz).scale.set(1.16, 0.68 + 0.24 * Math.sin(i * 13), 1.12);
      if (i % 5 === 2) mesh(g, sphere, pink, px, 1.1, pz).scale.set(0.81, 0.38, 0.68);
      if (i % 6 === 0) trees.push([px, pz, 7 + 3 * Math.sin(i * 4 + x)]);
    }
  }
  border(-54, 33.5, 1.6, 0, 69);
  border(-54, -33.5, 1.6, 0, 42);
  border(-55, -30, 0, 1.6, 40);
  border(55, -4, 0, 1.6, 23);
  border(13, -16, 1.6, 0, 28);
  border(-12, 3, 1.6, 0, 10);
  border(-14, -6.2, 1.6, 0, 16);
  border(12, 0.13, 1.6, 0, 14);
  // Layer taller shade trees behind the hedges and lower banks around the islands.
  const grove = (x: number, z: number, size: number) => {
    box(g, walnut, 0.23 * size, 1.63 * size, 0.23 * size, x, 0, z);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4 + x;
      mesh(
        g,
        sphere,
        i % 3 ? hedge : grass,
        x + Math.cos(a) * size,
        size * (1.8 + 0.54 * Math.sin(i * 1.75)),
        z + Math.sin(a) * size,
      ).scale.set(size * 0.94, size * 1.07, size * 0.97);
    }
  };
  for (let i = 0; i < 19; i++) {
    grove(-54 + 5.8 * i, 34.2, 1.25 + 0.65 * Math.sin(i * 3.8));
    grove(-54 + 5.8 * i, -34, 1.46 + 0.61 * Math.cos(i * 2.9));
  }
  for (let i = 0; i < 10; i++) grove(-56, -30 + 6 * i, 1.75 + 0.7 * Math.cos(i * 2.79));
  for (let i = 0; i < 17; i++)
    grove(
      16 + (i % 8) * 5.6,
      -21 - Math.floor(i / 8) * 6 + 1.3 * Math.cos(i),
      1.55 + 0.6 * Math.cos(i * 3.6),
    );
  border(14, -30, 1.6, 0, 27);
  for (const [cx, cz, rx, rz] of [
    [-10, 7, 3.25, 1.08],
    [-26, 0, 3.48, 4.38],
    [-16, 1, 1.8, 1.5],
    [41, -7.6, 7, 0.64],
  ]) {
    for (let i = 0; i < 39; i++) {
      const a = i * 2.4,
        r = 0.64 + 0.31 * Math.cos(i * 1.7);
      const x = cx + Math.sin(a) * rx * r,
        z = cz + Math.cos(a) * rz * r;
      const h = 0.53 + 0.36 * Math.cos(a * 3.1);
      mesh(g, sphere, i % 4 ? hedge : grass, x, h * 0.56 + 0.16, z).scale.set(0.68, h, 0.57);
      if (i % 5 === 0) mesh(g, sphere, pink, x, h * 1.4 + 0.16, z).scale.set(0.21, 0.18, 0.22);
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 18; i++) {
      const x = -38 + 4.5 * i,
        z = side * (40 + Math.sin(i * 3.4) * 3);
      grove(x, z, 1.72 + 0.54 * Math.sin(i * 1.75));
      if (i % 3 === 0) trees.push([x, z + 2, 9 + Math.cos(i) * 3]);
    }
  }
  palms(g, trees);
}
