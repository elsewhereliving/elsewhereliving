import * as T from "three";
import {
  box,
  mesh,
  chair,
  linen,
  teak,
  white,
  coal,
  glass,
  windows,
  stone,
  terrace,
  water,
  hedge,
  sphere,
} from "./architecture";
import { room, cedar, slate, grass, deck, palmPot, guard } from "./estates";

// The seaward elevation shows two mirrored villas on each of two tiers,
// with a central stair, single-slope metal roofs and planted terrace edges.
function villa(g: T.Group, side: number, upper: boolean) {
  terrace(g, 0, 0, 15.4, 17);
  room(g, 0, 0, -0.8, 14.8, 7.2, white, 3.8);
  room(g, 0, 3.8, -2.6, 14.4, 5.4, stone, 3.35);
  deck(g, 0, 3.8, -4.2, 15, 8.5);
  box(g, cedar, 14.8, 0.11, 2.6, 0, 3.57, -1.24);
  guard(g, 0, 3.8, 0.03, 14.9);
  for (let i = -1; i <= 1; i++) windows(g, i * 4.56, 3.97, -2.48, 4.34, 2.74, 3);
  const roof = new T.Group();
  roof.position.set(0, 7.65, -4.95);
  roof.rotation.z = side * 0.09;
  g.add(roof);
  box(roof, slate, 15.45, 0.2, 7.76, 0, 0, 0);
  box(roof, cedar, 15.46, 0.085, 7.75, 0, -0.085, 0);
  for (let i = -21; i <= 21; i++) box(roof, coal, 0.034, 0.07, 7.73, i * 0.36, 0.2, 0);
  for (let i = -7; i <= 7; i++) box(g, glass, 0.99, 0.69 + side * 0.09 * i, 0.09, i, 6.91, -2.56);
  if (upper) {
    room(g, 0, 7.1, -4.29, 13.4, 3.87, white, 3.2);
    box(g, cedar, 14.3, 0.24, 5.1, 0, 10.3, -5.93);
  }
  water(g, 0, 4.75, 14.5, 3.1, 0, slate);
  box(g, grass, 15.36, 0.09, 2, 0, 0, 7.45);
  for (const s of [-1, 1]) {
    chair(g, side * 1.45 + s * 0.58, 1.83);
    box(g, teak, 0.054, 2.37, 0.054, side * 1.45 + s * 0.94, 0, 0.85);
    mesh(g, new T.ConeGeometry(1.07, 0.32, 12), linen, side * 1.45 + s * 0.94, 2.42, 0.85);
    palmPot(g, s * 6.65, 0.05, 1.3);
    for (let i = 0; i < 19; i++)
      mesh(g, sphere, hedge, s * 7.47, 0.24, i * 0.84 - 7.76).scale.set(0.36, 0.54, 0.56);
  }
}
export function kerem(g: T.Group) {
  for (const sign of [-1, 1])
    for (const tier of [0, 1]) {
      const unit = new T.Group();
      unit.position.set(sign * 8.69, tier * 7.7, 9.6 - tier * 19.2);
      g.add(unit);
      if (tier) box(g, stone, 15.4, 8, 17, unit.position.x, -0.31, -9.6);
      villa(unit, sign, !!tier);
    }
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 24; i++)
      mesh(g, sphere, hedge, sign * (1.25 + i * 0.65), 0.32, 18.41).scale.set(
        0.59,
        0.31 + 0.18 * Math.cos(i * 8),
        0.7,
      );
    for (const z of [-5, 4, 15]) {
      const tree = new T.Group();
      tree.position.set(sign * (z === 4 ? 1.36 : 16.97), z < 0 ? 7.7 : 0, z);
      tree.scale.setScalar(z === 4 ? 2.5 : 3.55);
      g.add(tree);
      mesh(tree, new T.CylinderGeometry(0.046, 0.081, 2.35, 7), teak, 0, 1.02, 0);
      for (let j = 0; j < 13; j++) {
        const a = j * 2.4;
        const curve = new T.QuadraticBezierCurve3(
          new T.Vector3(0, 2.16, 0),
          new T.Vector3(0.51, 2.84, 0),
          new T.Vector3(1.14, 1.84 + Math.sin(a) * 0.32, 0),
        );
        const blade = new T.PlaneGeometry(0.32, 1, 2, 9);
        const pos = blade.getAttribute("position");
        for (let k = 0; k < pos.count; k++) {
          const t = pos.getY(k) + 0.5;
          const pt = curve.getPoint(t);
          pos.setXYZ(k, pt.x, pt.y - Math.abs(pos.getX(k)) * 0.44, pos.getX(k) * Math.sin(t * Math.PI));
        }
        blade.computeVertexNormals();
        mesh(tree, blade, j % 2 ? grass : hedge, 0, 0, 0).rotation.y = a;
      }
    }
  }
  for (let i = 0; i < 40; i++) box(g, white, 1.92, 0.35 + i * 0.196, 0.4, 0, -0.33, 5 - i * 0.4);
}
export function beachfront(g: T.Group) {
  villa(g, 1, false);
}
export function seaview(g: T.Group) {
  villa(g, -1, true);
}
