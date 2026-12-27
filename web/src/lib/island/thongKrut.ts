import { Vector3, Group, BufferGeometry, Float32BufferAttribute } from "three";
import {
  box,
  beam,
  surface,
  mesh,
  white,
  ash,
  paving,
  finish,
  water,
  linen,
  coal,
  teak,
  leaf,
  hedge,
  sphere,
  rail,
  pool,
} from "./architecture";
import { local, glow, lounge, pane } from "./fiveIslands";
import { grass, table } from "./estates";
import { bed } from "./bangRak";
import { palms } from "./astra";

const slate = finish("#626a74"),
  canvas = finish("#b2aba9"),
  lawn = finish("#658540"),
  cushion = finish("#545761");
slate.map = surface((x, y) => {
  const c = 201 + 16 * Math.cos(x * y) + 12 * Math.cos(y * 2);
  return [c, c, c];
});
lawn.map = grass.map;
const blue = pool.clone();
blue.color.set("#119dc4");
function skin(g: Group, positions: number[], mat: typeof slate) {
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  mesh(g, geo, mat, 0, 0, 0);
}
function pavilion(parent: Group, x: number, z: number, w: number, d: number, h: number, turn = 0) {
  const g = local(parent, x, 0, z, turn);
  box(g, paving, w, 0.19, d, 0, -0.19, 0);
  box(g, white, w, h, 0.19, 0, 0, -d / 2 + 0.1);
  for (const s of [-1, 1]) {
    box(g, white, 0.2, h, d - 0.9, s * (w / 2 - 0.12), 0, -0.45);
    box(g, white, 0.27, h, 0.27, s * (w / 2 - 0.16), 0, d / 2 - 0.18);
    box(g, pane, w * 0.29, h - 0.1, 0.04, s * w * 0.32, 0, d / 2 - 0.85);
    for (let j = 1; j <= 3; j++) box(g, coal, 0.065, h, 0.085, s * w * j * 0.155, 0, d / 2 - 0.85);
  }
  box(g, coal, w, 0.095, 0.12, 0, h - 0.52, d / 2 - 0.85);
  box(g, pane, w * 0.36, 0.5, 0.04, 0, h - 0.5, d / 2 - 0.85);
  box(g, white, w + 0.28, 0.48, d + 0.28, 0, h, 0);
  box(g, coal, w + 0.3, 0.055, d + 0.3, 0, h + 0.41, 0);
  const a = w / 2 - 0.12,
    b = d / 2 - 0.12,
    y = h + 0.48,
    r = Math.max(0, a - b),
    t = Math.max(0, b - a),
    top = y + Math.min(a, b) * 0.22;
  const verts: number[] = [];
  for (const s of [-1, 1]) {
    const p = [-a, y, s * b],
      q = [a, y, s * b],
      u = [-r, top, s * t],
      v = [r, top, s * t];
    verts.push(
      ...p,
      ...q,
      ...u,
      ...q,
      ...v,
      ...u,
      s * a,
      y,
      -b,
      s * a,
      y,
      b,
      s * r,
      top,
      -t,
      s * a,
      y,
      b,
      s * r,
      top,
      t,
      s * r,
      top,
      -t,
    );
  }
  const roof = new BufferGeometry();
  roof.setAttribute("position", new Float32BufferAttribute(verts, 3));
  const uv: number[] = [];
  for (let i = 0; i < verts.length; i += 3) uv.push(0.5 + verts[i] / w, 0.5 + verts[i + 2] / d);
  roof.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  roof.computeVertexNormals();
  mesh(g, roof, slate, 0, 0, 0);
  for (const side of [-1, 1]) {
    box(g, white, 0.13, 0.24, d + 0.2, side * (w / 2 + 0.03), h + 0.45, 0);
    box(g, white, w + 0.2, 0.24, 0.13, 0, h + 0.45, side * (d / 2 + 0.03));
  }
  return g;
}
function greenery(g: Group, x: number, z: number, n: number, step: number) {
  for (let i = 0; i < n; i++) {
    const size = 0.6 + 0.31 * Math.cos(i * 3.7);
    mesh(g, sphere, i % 3 ? leaf : hedge, x + 0.35 * Math.sin(i * 5), 0.37, z + i * step).scale.set(
      size,
      size * 1.42,
      0.74,
    );
  }
}
// Local +Z runs from the service yard to the sand. Mirror across each shared bar.
function home(pair: Group, side: number) {
  const g = local(pair, 0, 0, 0);
  g.scale.x = side;
  const main = pavilion(g, 8, 9, 14.8, 14, 3.85);
  lounge(main, 3, 2.3);
  table(main, -3, 0, 3.7, 3.8);
  box(main, teak, 8, 0.9, 0.74, -1, 0, -5.8);
  box(main, ash, 8.1, 0.09, 0.8, -1, 0.9, -5.8);
  box(main, teak, 4, 1, 1.2, -2, 0, -3.4);
  box(main, white, 4.2, 0.09, 1.3, -2, 1, -3.4);
  for (let i = 0; i < 12; i++) box(main, teak, 0.075, 3.8, 0.085, 3.9 + i * 0.28, 0, -6.73);
  for (let j = 0; j < 4; j++) {
    box(main, coal, 0.044, 1.18, 0.044, -3.5 + j, 0.0 + 2.67, -3.45);
    box(main, glow, 0.21, 0.18, 0.21, -3.5 + j, 2.55, -3.45);
  }
  for (const x of [2.6, 12.42]) {
    const sitting = local(g, x, 0, 16.55);
    sitting.scale.setScalar(0.68);
    lounge(sitting, 0, 0);
  }
  for (const z of [-19.7, -11.5, -3.3]) {
    const room = pavilion(g, 15.35, z, 7.6, 6.3, 2.9, -Math.PI / 2);
    bed(room, 0, -1);
  }
  for (const x of [4.3, 11.5]) bed(pavilion(g, x, -27, 6.7, 6.4, 2.9), 0, -0.9);
  box(g, paving, 2, 0.16, 25.6, 11.3, -0.16, -11);
  box(g, white, 2, 0.24, 25.6, 11.3, 3, -11);
  for (let j = 0; j < 9; j++) box(g, white, 0.21, 3, 0.21, 10.5, 0, 1.65 - 3.13 * j);
  box(g, paving, 11, 0.16, 1.6, 6, -0.16, -23);
  box(g, paving, 1.3, 0.16, 31, 0.96, -0.16, -13.9);
  greenery(g, 2.5, -21, 24, 0.92);
  greenery(g, 9.3, -21, 23, 0.96);
  greenery(g, 17.5, 1, 31, 1);
  palms(local(g, 0, -0.24, 0), [
    [4, -17, 5],
    [7, -10, 6.7],
    [4, -4, 4.5],
    [17, 10, 7],
    [17, 19, 8],
    [16, 28, 5],
    [2, 32, 5],
  ]);
  box(g, paving, 14, 0.21, 12, 7.5, -0.21, 22);
  water(g, 6.15, 25.1, 4.15, 14.2);
  box(g, blue, 4.13, 0.02, 14.18, 6.15, 0.126, 25.1);
  for (let i = 0; i < 8; i++) {
    const z = 17.75 + i * 1.26;
    box(g, coal, 2.12, 0.19, 0.84, 10, 0, z);
    box(g, cushion, 2.11, 0.14, 0.83, 10, 0.19, z);
    box(g, cushion, 0.84, 0.13, 0.82, 10.66, 0.45, z).rotation.z = 0.49;
    mesh(g, sphere, linen, 9.3, 0.4, z).scale.set(0.11, 0.11, 0.31);
  }
  for (const z of [21, 25.6]) box(g, white, 0.12, 3.15, 0.12, 12, 0, z);
  box(g, white, 0.13, 0.14, 4.72, 12, 3.12, 23.3);
  if (side > 0) {
    const a = [2.3, 3.24, 21],
      b = [2.3, 3.12, 25.6],
      c = [12, 3.25, 21],
      d = [12, 3.19, 25.6];
    const cloth: number[] = [];
    function point(i: number, j: number) {
      const u = i / 15,
        v = j / 8;
      return [
        a[0] + (c[0] - a[0]) * u,
        a[1] * (1 - u) * (1 - v) +
          b[1] * (1 - u) * v +
          c[1] * u * (1 - v) +
          d[1] * u * v -
          0.32 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI),
        a[2] + (b[2] - a[2]) * v,
      ];
    }
    for (let i = 0; i < 15; i++)
      for (let j = 0; j < 8; j++)
        cloth.push(
          ...point(i, j),
          ...point(i + 1, j),
          ...point(i, j + 1),
          ...point(i + 1, j),
          ...point(i + 1, j + 1),
          ...point(i, j + 1),
        );
    skin(g, cloth, canvas);
  }
  for (let i = 0; i < 4; i++) box(g, white, 1.05, 0.12, 3.06, 9.55, -0.09, 29.6 + i * 3.2);
  for (const [x, w] of [
    [4.45, 8.9],
    [14.6, 8.8],
  ]) {
    box(g, white, w, 1.02, 0.2, x, -0.94, 41);
    for (let i = 0; i < 3; i++) {
      const u = x + (i - 1) * 3.1;
      box(g, coal, 0.06, 0.12, 0.06, u, 0.08, 41);
      mesh(g, sphere, glow, u, 0.28, 41).scale.setScalar(0.107);
    }
  }
  for (let i = 0; i < 6; i++) box(g, ash, 1.29, 0.22, 0.35, 9.55, -0.21 - i * 0.15, 41.14 + i * 0.34);
  for (let i = 0; i <= 10; i++) box(g, white, 0.032, 0.69, 0.04, 8.92 + i * 0.126, 0, 41);
  box(g, white, 1.35, 0.05, 0.06, 9.55, 0.68, 41);
  box(g, rail, 4, 0.66, 0.04, 5.9, 0.06, 41);
  const palm = local(g, 5.6, -0.36, 40);
  palm.rotation.z = 0.14 * side;
  palms(palm, [[0, 0, side > 0 ? 8 : 12]]);
}
export function thongKrut(g: Group) {
  const grove = local(g, 0, -0.45, 0);
  for (const side of [-1, 1]) {
    const trees = [];
    for (let i = 0; i < 25; i++) {
      const x = side < 0 ? -37.55 : 41 + 2 * Math.sin(i * 5);
      const z = -39 + 3 * i;
      trees.push([x, z, 5 + 3 * Math.cos(i * 4)]);
      mesh(grove, sphere, i % 2 ? hedge : leaf, x, 1, z).scale.set(3, 2 + Math.sin(i), 3);
      if (side > 0) trees.push([i * 1.42, -43 + Math.sin(i * 3.71), 5.1 + Math.cos(i) * 2]);
    }
    palms(grove, trees);
  }
  box(g, lawn, 76, 0.84, 82, 0, -0.89, 0);
  box(g, paving, 76, 0.16, 10, 0, -0.16, -35.2);
  // Triangular service court between the four long plots and the bend in 4170.
  const a = [-36, 4.35, -61],
    b = [-36, 4.35, -36],
    c = [2, 4.35, -36],
    r = [-27, 6.44, -43];
  skin(g, [...a, ...b, ...r, ...b, ...c, ...r, ...c, ...a, ...r], slate);
  skin(g, [-36, 0, -61, -36, 0, -35, 4, 0, -35], paving);
  box(g, white, 37.95, 4.35, 0.28, -17, 0, -36);
  box(g, white, 0.28, 4.35, 25, -36, 0, -48.5);
  for (const y of [0, 4.22]) beam(g, white, new Vector3(-36, y, -61), new Vector3(2, y, -36), 0.26);
  for (let i = 0; i < 7; i++) {
    const x = -33 + 4.78 * i;
    box(g, white, 0.24, 4.35, 0.24, x, 0, -61 + ((x + 36) * 25) / 38);
    box(g, coal, 3.36, 2.87, 0.12, x, 0.06, -35.82);
    for (let j = 0; j < 12; j++) box(g, ash, 3.21, 0.14, 0.14, x, 0.27 + j * 0.21, -35.7);
  }
  for (const x of [-38, 0, 38]) {
    box(g, white, 0.18, 1.9, 69, x, -0.18, -5);
    greenery(g, x, -29, 62, 1);
  }
  for (const x of [-19, 19]) {
    const pair = local(g, x, 0, 0);
    for (const s of [-1, 1]) home(pair, s);
    box(pair, white, 0.2, 1.8, 39, 0, -0.1, -3);
    box(pair, white, 5, 0.32, 5, 0, 2.93, 23.3);
    for (const s of [-1, 1]) {
      for (const z of [21.2, 25.4]) box(pair, white, 0.3, 3, 0.3, s * 2, 0, z);
      box(pair, ash, 0.65, 1, 3.9, s * 1.45, 0, 23.3);
      box(pair, white, 0.94, 0.09, 4, s * 1.45, 1, 23.3);
      for (let i = 0; i < 4; i++) {
        const z = 22 + i * 0.84;
        box(pair, coal, 0.08, 0.7, 0.08, s * 2.34, 0, z);
        box(pair, ash, 0.44, 0.09, 0.44, s * 2.34, 0.7, z);
      }
      for (let j = 0; j < 14; j++)
        for (const u of [0, 1]) {
          const t = -2.1 + 0.32 * j;
          mesh(pair, sphere, j % 2 ? leaf : hedge, u ? t : s * 2.15, 3.34, u ? s * 2.15 : t).scale.set(
            0.26,
            0.24,
            0.26,
          );
        }
    }
    palms(local(pair, 0, -0.3, 0), [
      [0, 38, 13.4],
      [-1, 31, 7],
      [1, -32, 7],
    ]);
  }
}
