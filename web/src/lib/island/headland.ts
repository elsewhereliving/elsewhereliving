import * as T from "three";
import {
  box,
  mesh,
  beam,
  white,
  stone,
  glass,
  pool,
  rail,
  linen,
  windows,
  chair,
  finish,
} from "./architecture";
import { cedar, walnut, table, parasol } from "./estates";
import { palms } from "./astra";

const ceramic = finish("#145258"),
  roof = finish("#68594d"),
  brass = finish("#c89a63");
// Gallery aerial: the lower suites support a wide terrace. The pool runs
// across the plot between that terrace and the hipped pavilion uphill.
export function headland(g: T.Group) {
  const V = T.Vector3;
  function disc(x: number, y: number, z: number, r: number, h: number, m: T.Material) {
    mesh(g, new T.CylinderGeometry(r, r, h, 72), m, x, y + h / 2, z);
  }
  function suite(x: number, y: number, z: number, w: number, d: number) {
    box(g, white, w, 0.31, d, x, y, z);
    box(g, glass, w - 0.45, 3.25, d - 1.4, x, y + 0.31, z - 0.5);
    windows(g, x, y + 0.31, z + d / 2 - 1.12, w - 0.6, 3.18, Math.ceil(w / 2.3), white);
    for (const side of [-1, 1]) box(g, white, 0.3, 3.29, d, x + side * (w / 2 - 0.15), y + 0.3, z);
    box(g, white, w, 0.33, d, x, y + 3.57, z);
  }
  box(g, stone, 31, 5.5, 22, -1, -5, -3);
  for (const [i, x] of [-12, -3, 6, 14].entries()) {
    suite(x, 4, 9, i === 3 ? 7 : 9, 11);
    if (i < 3) suite(x, 0.125, 8, 9, 11);
    box(g, rail, 8.1, 1, 0.06, x, 4.28, 14.4);
  }
  for (let i = 0; i < 19; i++) box(g, white, 1.65, 0.22, 0.37, 18, 3.87 - i * 0.2, 9 + i * 0.36);
  box(g, stone, 31, 7.9, 21, 0, 0, -6);
  box(g, white, 35, 0.39, 31, 0, 7.75, -0.9);
  box(g, cedar, 34.7, 0.12, 30.8, 0, 8.14, -0.9);
  suite(-12, 8.26, 8.3, 11, 12);
  box(g, rail, 10.8, 1, 0.09, -12, 8.6, 14.21);
  // Setback guest wing, broken pitched roof and glass-fronted terrace.
  suite(3, 8.26, -14.7, 21, 7.8);
  suite(3, 12.16, -15.7, 21, 6);
  box(g, rail, 21, 1, 0.08, 3, 12.19, -10.92);
  for (const x of [-3.9, 3, 9.9]) {
    const cap = mesh(g, new T.ConeGeometry(5.8, 2.16, 4), roof, x, 17.13, -15.6);
    cap.rotation.y = Math.PI / 4;
    cap.scale.z = 1.08;
  }
  // Main infinity basin and submerged shelf.
  box(g, ceramic, 18.5, 0.25, 9, -0.6, 8.26, -5.4);
  box(g, pool, 18.24, 0.08, 8.77, -0.6, 8.47, -5.4);
  box(g, glass, 18.3, 0.34, 0.1, -0.6, 8.22, -0.91);
  box(g, ceramic, 4, 0.14, 3, 6.4, 8.52, -8.3);
  for (const x of [5.44, 7.3]) box(g, linen, 1.12, 0.14, 2.7, x, 8.65, -8.25);
  for (const x of [-5, -3, 0.2, 2.2, 5.4, 7.4]) chair(g, x, 1.05, 8.28);
  for (const x of [-4.9, 6.5]) parasol(g, x, 8.26, 2.55);
  // Open dining pavilion with an inclined outer support and a roof deck.
  box(g, white, 7.8, 0.34, 19, 13, 11.85, -0.5);
  box(g, cedar, 7.45, 0.12, 18.5, 13, 12.19, -0.5);
  for (const x of [9.3, 16.7]) {
    box(g, rail, 0.08, 1, 18.8, x, 12.31, -0.5);
    box(g, white, 0.24, 3.6, 0.24, x, 8.26, -9.55);
    beam(g, white, new V(x - 1.3, 8.26, 8.3), new V(x, 11.9, 8.3), 0.48, 0.62);
  }
  for (const z of [-9.7, 8.7]) box(g, rail, 7.45, 1, 0.08, 13, 12.31, z);
  box(g, white, 2, 1.05, 6, 15.6, 8.26, -4);
  for (const z of [-5.6, -2.9, -0.2]) table(g, 12, 8.26, z, 2.5);
  table(g, 13, 12.31, 6.7, 3);
  // Recessed circular lounge in its own reflecting pool. The canopy has an
  // open timber-lined centre and its own smaller upper disc.
  const z = 8.6;
  box(g, ceramic, 12, 0.04, 10.9, 0, 8.26, z);
  const basin = new T.Shape();
  basin.moveTo(-6, -5.45);
  basin.lineTo(6, -5.45);
  basin.lineTo(6, 5.45);
  basin.lineTo(-6, 5.45);
  basin.closePath();
  const recess = new T.Path();
  recess.absarc(0, 0, 2.87, 0, Math.PI * 2, true);
  basin.holes.push(recess);
  mesh(
    g,
    new T.ExtrudeGeometry(basin, { depth: 0.42, bevelEnabled: false, curveSegments: 40 }).rotateX(
      -Math.PI / 2,
    ),
    pool,
    0,
    8.3,
    z,
  );
  for (let i = 0; i < 3; i++) box(g, white, 1.15, 0.2, 0.83, 0.3, 8.58, 3.61 + i * 0.84);
  disc(0, 8.31, z, 2.87, 0.11, stone);
  for (let i = 0; i < 23; i++) {
    const a = i * 0.255 + 0.36;
    const segment = (r: number, y: number, d: number, h: number, m: T.Material) => {
      box(g, m, r * 0.255, h, d, r * Math.sin(a), y, z - r * Math.cos(a)).rotation.y = -a;
    };
    segment(2.82, 8.4, 0.39, 0.82, white);
    segment(2.29, 8.42, 0.76, 0.38, linen);
    segment(2.6, 8.78, 0.2, 0.44, linen);
    if (i % 3 === 1) segment(2.38, 8.81, 0.22, 0.46, stone);
  }
  disc(0, 8.42, z, 1.1, 0.36, white);
  for (const s of [-1, 1]) for (const t of [-1, 1]) disc(s * 2, 9.13, z + t * 2, 0.106, 3, white);
  disc(0, 12.08, z, 4.6, 0.26, white);
  disc(0, 12.34, z, 3, 0.36, white);
  disc(0, 12.05, z, 1.94, 0.03, brass);
  disc(0, 12.02, z, 1.78, 0.04, walnut);
  // Villa Solana's decorative helipad is the upper face of the sala roof.
  for (const x of [-0.74, 0.74]) box(g, brass, 0.22, 0.035, 2.6, x, 12.7, z);
  box(g, brass, 1.55, 0.035, 0.22, 0, 12.7, z);
  mesh(g, new T.RingGeometry(2.48, 2.59, 72).rotateX(-Math.PI / 2), brass, 0, 12.73, z);
  for (const x of [9.7, 12.6, 15.5]) chair(g, x, 11.6, 8.27);
  box(g, rail, 9.8, 1, 0.08, 12.3, 8.26, 14.45);
  for (const x of [-14, 4]) box(g, rail, 6.6, 1, 0.08, x, 8.26, 14.45);
  palms(g, [
    [-19, 3, 13],
    [-20, -4, 14],
    [-14, -11, 14],
    [-16, -14, 16],
    [20, -10, 14],
    [21, 4, 12],
    [20, 11, 10],
  ]);
}
