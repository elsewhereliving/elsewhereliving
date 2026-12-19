import * as T from "three";
import {
  box,
  mesh,
  finish,
  teak,
  white,
  stone,
  glass,
  hedge,
  pool,
  sphere,
  terrace,
  water,
  rail,
} from "./architecture";
import { room, table, grass, slate, cedar, walnut, lounge, deck, palmPot, guard } from "./estates";

const rust = finish("#9f5844");
function disk(g: T.Group, m: T.Material, x: number, y: number, z: number, r: number, h: number) {
  mesh(g, new T.CylinderGeometry(r, r, h, 64), m, x, y + h / 2, z);
}
function ring(g: T.Group, m: T.Material, r: number, R: number, y: number, arc = Math.PI * 2) {
  const path = new T.Shape();
  path.absarc(0, 0, R, -Math.PI / 2 - arc / 2, -Math.PI / 2 + arc / 2, false);
  path.absarc(0, 0, r, -Math.PI / 2 + arc / 2, -Math.PI / 2 - arc / 2, true);
  path.closePath();
  const geo = new T.ExtrudeGeometry(path, { depth: 0.22, bevelEnabled: false, curveSegments: 60 });
  geo.rotateX(-Math.PI / 2);
  mesh(g, geo, m, 0, y, 0);
}
// Courtyard house, full ring of shaded glazed bays and crescent pool.
export function courtyard(g: T.Group) {
  disk(g, stone, 0, -0.52, 0, 14.9, 0.62);
  disk(g, grass, 0, 0.1, 0, 6.1, 0.1);
  ring(g, slate, 6, 14.8, 4.36);
  ring(g, rust, 6.1, 14.88, 4.15);
  ring(g, stone, 14.8, 19.5, -0.1, 1.07);
  ring(g, pool, 15.24, 19.38, 0.13, 1);
  for (let i = 0; i < 48; i++) {
    const section = new T.Group();
    section.rotation.y = (i * Math.PI) / 24;
    g.add(section);
    box(section, glass, 1.91, 4, 0.1, 0, 0.14, 14.16);
    box(section, glass, 0.85, 4, 0.1, 0, 0.14, 6.2);
    box(section, rust, 0.29, 4.12, 1.16, 0, 0.09, 14.17);
    box(section, teak, 0.13, 4.12, 0.38, 0, 0.09, 6.22);
    if (i % 7 === 0) disk(section, stone, 0, 4.58, 10.3, 1.24, 0.18);
  }
  box(g, walnut, 0.58, 6, 0.58, 0, 0, 0);
  for (let i = 0; i < 19; i++)
    mesh(
      g,
      sphere,
      hedge,
      Math.sin(i * 2.4) * 2.15,
      6 + 1.4 * Math.sin(i * 0.77),
      Math.cos(i * 2.4) * 2.15,
    ).scale.set(1.8, 2, 1.8);
}
// Circular pavilions step down from the yoga deck to a plunge pool.
export function circles(g: T.Group) {
  for (let i = 0; i < 3; i++) {
    const x = i === 1 ? 5 : -4,
      z = 6 - i * 7,
      y = i * 4.2;
    disk(g, stone, x, -0.52, z, 7.5, y + 0.56);
    disk(g, glass, x, y, z, 5.97, 3.8);
    for (let j = 0; j < 44; j++) {
      const a = (j * Math.PI) / 22;
      box(g, cedar, 0.25, 3.8, 0.26, x + 6 * Math.sin(a), y, z + 6 * Math.cos(a));
    }
    disk(g, white, x, y + 3.79, z, 6.9, 0.32);
    if (i === 0) disk(g, pool, x, 0.08, z + 6.57, 1.5, 0.12);
    if (i === 1) disk(g, teak, x, y + 4.14, z, 6.7, 0.09);
    if (i === 2) mesh(g, new T.ConeGeometry(7.2, 2.48, 48), walnut, x, y + 5.35, z);
  }
  box(g, stone, 21, 8.88, 4.5, 0, -0.5, -1.48);
  water(g, 0, -1.48, 20, 4, 8.4);
  box(g, stone, 9, 4.74, 4, 6, 0.0, 6.53);
  water(g, 6, 6.53, 8.7, 3.77, 4.75);
}
export function twinwing(g: T.Group) {
  for (const side of [-1, 1]) {
    const wing = new T.Group();
    wing.rotation.y = -side * 0.36;
    wing.position.set(11.84 * side, 0, -6);
    g.add(wing);
    for (let i = -2; i <= 2; i++)
      for (const z of [-6, 1]) box(wing, stone, 0.53, 4.5, 0.53, i * 5.06, -0.5, z);
    deck(wing, 0, 4, -2.7, 22, 10);
    for (const x of [-7, 0, 7]) room(wing, x, 4, 0, 6.93, 6.84, walnut, 4.1);
    box(wing, cedar, 22.46, 0.43, 10.25, 0, 8.11, -2.7);
    box(wing, grass, 21.76, 0.16, 9.75, 0, 8.53, -2.7);
    for (let i = 0; i < 27; i++)
      mesh(wing, sphere, hedge, Math.sin(i * 5) * 9.93, 8.71, Math.cos(i * 3) * 3.7 - 2.6).scale.set(
        0.88,
        0.42,
        0.9,
      );
    guard(wing, 0, 4, 2.23, 21.8);
  }
  box(g, stone, 10, 4.42, 13, 0, -0.5, -1);
  deck(g, 0, 4, -6.5, 10, 12);
  box(g, cedar, 10, 0.43, 10.2, 0, 8.11, -7.4);
  box(g, grass, 9.6, 0.16, 9.9, 0, 8.53, -7.4);
  for (const s of [-1, 1]) box(g, walnut, 0.23, 4.1, 0.23, s * 3.4, 4, -2.7);
  table(g, 0, 4, -7);
  const lap = new T.Group();
  lap.rotation.y = 0.39;
  g.add(lap);
  box(lap, stone, 5.5, 4.5, 26, 0, -0.52, 8);
  water(lap, 0, 8, 5, 25.8, 4);
  for (const side of [-1, 1]) guard(lap, side * 1.33, 4, 21, 2.58);
}
export function arched(g: T.Group) {
  terrace(g, 0, 0, 31, 20);
  room(g, 0, 0, -2, 26, 7.64, white, 4.4);
  for (const sign of [-1, 1]) {
    box(g, cedar, 10.24, 0.31, 14, sign * 10.1, 4.43, -3);
    box(g, white, 0.42, 4.52, 13, sign * 14.85, 0, -3);
    palmPot(g, sign * 13, 0.04, 2.41);
  }
  box(g, cedar, 10, 0.32, 8, 0, 4.43, -6);
  for (let i = 0; i < 6; i++) box(g, white, 10, 0.21, 0.42, 0, 4.5, -1.74 + i * 1.09);
  mesh(g, new T.TorusGeometry(14.86, 0.28, 10, 80, Math.PI), white, 0, 0, 3.18).scale.y = 0.31;
  box(g, rail, 26, 0.78, 0.08, 0, 0, 9.35);
  lounge(g, 0, 0.04, 1.1);
  table(g, -8, 0, 1);
  water(g, 0, 6.74, 24, 4.5);
}
