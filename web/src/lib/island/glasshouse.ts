import * as T from "three";
import { box, beam, mesh, finish, coal, glass, chair, rail, pool, stone } from "./architecture";
import { walnut, cedar, slate, table } from "./estates";
import { palms } from "./astra";

// A49 gallery: aerial, front elevation and oblique from the sun deck.
// Local +Z follows the long axis of the 17 m infinity pool towards the bay.
const V = T.Vector3;
const roof = finish("#95877d"),
  redwood = finish("#894128"),
  pane = finish("#397681", 0.15, 0.54);
export function glasshouse(g: T.Group) {
  function wing(x: number, z: number, angle: number) {
    const a = new T.Group();
    a.position.set(x, 0, z);
    a.rotation.y = angle;
    g.add(a);
    return a;
  }
  function glazing(a: T.Group, w: number, d: number, y: number, h: number) {
    box(a, pane, w, h, d, 0, y, 0);
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 8; i++) box(a, coal, 0.07, h, 0.12, w * (i / 8 - 0.5), y, (s * d) / 2);
      for (let i = 0; i <= 4; i++) box(a, coal, 0.12, h, 0.07, (s * w) / 2, y, d * (i / 4 - 0.5));
    }
    for (const t of [y, y + h - 0.12]) box(a, coal, w + 0.15, 0.12, d + 0.15, 0, t, 0);
  }
  function cable(a: T.Group, x: number, z: number, w: number, angle = 0) {
    const f = new T.Group();
    f.position.set(x, 10, z);
    f.rotation.y = angle;
    a.add(f);
    const n = Math.ceil(w / 1.6);
    for (let i = 0; i <= n; i++) box(f, coal, 0.045, 1, 0.045, w * (i / n - 0.5), 0, 0);
    for (let i = 1; i <= 6; i++) box(f, coal, w, i === 6 ? 0.055 : 0.013, 0.035, 0, i / 6, 0);
  }
  // Bedroom storeys suspended below the two offset living pavilions.
  const left = wing(-10.3, -1.4, -0.055),
    right = wing(10.3, -6.35, 0.41);
  for (const a of [left, right]) {
    const w = a === left ? 15.5 : 15;
    box(a, slate, w, 0.32, 8, 0, 5.78, 0);
    glazing(a, w - 0.25, 7.8, 6.1, 3.55);
    for (const x of [-w * 0.42, 0, w * 0.42])
      for (const z of [-3.4, 3.4]) box(a, slate, 0.36, 8, 0.36, x, -2, z);
    box(a, walnut, w + 1, 0.34, 10, 0, 9.66, 0.4);
    cable(a, 0, 5.36, w + 1);
  }
  glazing(left, 15.4, 7.55, 10, 4.25);
  box(left, coal, 15.7, 0.1, 7.75, 0, 13.15, 0);
  box(right, stone, 3.3, 3.56, 6.5, 5.9, 10, -1);
  table(right, -0.7, 10, 0.7, 5.4);
  for (const x of [-6, 3, 7]) box(right, coal, 0.14, 3.8, 0.14, x, 10, 3.4);
  // Tall stone core, window in the waterline, and deep glazed shaft below.
  box(g, slate, 5.25, 11.85, 17.1, 0, -2, 3);
  for (const s of [-1, 1]) box(g, stone, 0.58, 11.98, 17.4, s * 2.42, -2, 3);
  box(g, pane, 3.97, 6.9, 0.18, 0, 1.1, 11.61);
  for (const x of [-1.93, 0, 1.93]) box(g, coal, 0.07, 7, 0.11, x, 1, 11.74);
  box(g, coal, 4.2, 0.14, 1.1, 0, 7.93, 12);
  box(g, pool, 4.3, 0.14, 17, 0, 9.85, 3);
  box(g, pane, 3.55, 1.28, 0.18, 0, 8.7, 11.62);
  box(g, rail, 3.55, 1.3, 0.08, 0, 8.7, 11.75);
  box(g, cedar, 4, 0.28, 5, 4, 9.72, -3.6);
  const deck = wing(7.85, 4.6, 0.46);
  box(deck, cedar, 4.1, 0.28, 17, 0, 9.72, 0);
  cable(deck, 2.04, 0, 17, Math.PI / 2);
  cable(deck, 0, 8.47, 4.1);
  for (let i = 0; i < 4; i++) {
    const seat = wing(0, 0, 0);
    deck.add(seat);
    seat.position.z = i * 1.42 - 2;
    seat.rotation.y = -Math.PI / 2;
    chair(seat, 0, 0, 10);
  }
  for (const z of [-3, 6.9])
    for (const s of [-1, 1]) beam(deck, coal, new V(0, -1, z), new V(s * 1.86, 9.73, z), 0.18);
  // Folded roof planes. Each cross-section defines x, height and front eave.
  const sections = [
    [-21, 15.05, 5.7],
    [-2, 14.55, 5.7],
    [6, 13.66, 1.45],
    [20, 14.12, -4.4],
  ];
  for (let i = 1; i < sections.length; i++) {
    const [x, y, z] = sections[i - 1],
      [u, v, w] = sections[i];
    const corners = [new V(x, y, z), new V(u, v, w), new V(u, v, w - 12), new V(x, y, z - 12)];
    for (const [dy, mat] of [
      [0, roof],
      [-0.29, walnut],
    ] as const) {
      const geo = new T.BufferGeometry().setFromPoints(corners);
      geo.setIndex([0, 1, 2, 0, 2, 3]);
      geo.computeVertexNormals();
      mesh(g, geo, mat, 0, dy, 0);
    }
    for (let j = 0; j < 4; j++)
      beam(
        g,
        roof,
        corners[j].clone().setY(corners[j].y - 0.15),
        corners[(j + 1) % 4].clone().setY(corners[(j + 1) % 4].y - 0.15),
        0.31,
      );
    for (let j = 0; j <= 12; j++) beam(g, roof, new V(x, y, z - j), new V(u, v, w - j), 0.075);
  }
  // Rear timber service wing and the bridge over the head of the pool.
  box(g, slate, 27, 9.8, 6, -1, 0, -13);
  box(g, redwood, 27, 4.5, 6, -1, 9.8, -13);
  box(g, glass, 16, 0.88, 0.1, -3, 12.65, -9.96);
  box(g, slate, 27.4, 0.23, 6.4, -1, 14.3, -13);
  for (let j = 0; j < 88; j++) box(g, walnut, 0.055, 4.5, 0.21, -14 + j * 0.3, 9.8, -9.9);
  box(g, cedar, 19, 0.25, 5, -2, 9.75, -7.8);
  palms(g, [
    [-18, 8, 9],
    [-10, 7, 7],
    [-16, 13, 8],
    [17, 6, 11],
    [20, 3, 10],
    [6, 10, 6],
    [-5, 8, 5],
  ]);
}
