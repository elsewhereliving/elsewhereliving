import * as T from "three";
import {
  box,
  mesh,
  white,
  coal,
  teak,
  linen,
  water,
  paving,
  chair,
  hedge,
  finish,
  planter,
} from "./architecture";
import { local, room, guard, lounge, boards, pane, garden } from "./fiveIslands";
import { shade, table, palmPot, grass, walnut } from "./estates";
import { palms } from "./astra";

const sand = finish("#dac5ae"),
  clay = finish("#be9980");
function gardenEdge(g: T.Group, w: number, d: number) {
  box(g, grass, w, 0.28, d, 0, -0.32, 0);
  for (const s of [-1, 1]) {
    box(g, hedge, 0.62, 1.15, d, s * (w / 2 - 0.28), -0.06, 0);
    palms(g, [
      [s * (w / 2 - 1.4), d / 2 - 2, 5 + s],
      [s * (w / 2 - 1.2), -d / 2 + 2.5, 6],
    ]);
    garden(g, [
      [s * (w / 2 - 1.1), d / 2 - 3, 0.9],
      [s * (w / 2 - 1.5), d / 2 - 1.4, 1.1],
    ]);
  }
}
function openHall(g: T.Group, w: number, d: number, round = false) {
  box(g, linen, w, 0.18, d, 0, -0.18, -d / 2);
  box(g, white, w, 3, 0.18, 0, 0, -d);
  box(g, walnut, w - 0.4, 0.92, 0.86, 0, 0, -d + 0.53);
  box(g, linen, w - 0.3, 0.08, 0.9, 0, 0.92, -d + 0.53);
  box(g, teak, 3.4, 0.9, 0.88, -1.34, 0, -d + 2.12);
  box(g, linen, 3.6, 0.09, 0.98, -1.34, 0.9, -d + 2.12);
  lounge(g, 1.86, -2.96);
  if (round) {
    mesh(g, new T.CylinderGeometry(0.87, 0.87, 0.1, 28), boards, -2, 0.78, -2);
    box(g, walnut, 0.46, 0.76, 0.46, -2, 0, -2);
    for (let i = 0; i < 6; i++) {
      const seat = local(
        g,
        -2 + Math.sin((i * Math.PI) / 3) * 1.18,
        0,
        -2 + Math.cos((i * Math.PI) / 3) * 1.18,
        (i * Math.PI) / 3,
      );
      box(seat, teak, 0.48, 0.45, 0.48, 0, 0, 0);
      box(seat, sand, 0.49, 0.46, 0.09, 0, 0.45, 0.2);
    }
  } else table(g, -2, 0, -2.02, 2.94);
  for (const s of [-1, 1]) {
    box(g, pane, 0.07, 3, d, (s * w) / 2, 0, -d / 2);
    box(g, pane, w * 0.24, 3, 0.06, s * w * 0.38, 0, 0);
    for (const x of [0.26, 0.38, 0.5]) box(g, coal, 0.07, 3, 0.09, s * w * x, 0, 0.02);
    for (let i = 1; i < 4; i++) box(g, coal, 0.08, 3, 0.08, (s * w) / 2, 0, (-d * i) / 4);
  }
  box(g, boards, w, 0.1, d, 0, 2.9, -d / 2);
}
export function taiModern(g: T.Group) {
  gardenEdge(g, 21, 23);
  box(g, boards, 13, 0.25, 3.8, 0, -0.25, 2.8);
  openHall(local(g, -1.8, 0, 0.96), 8.2, 6.3, true);
  room(local(g, 4.43, 0, 2.47), 4.08, 3, 5.3, "sleep", sand);
  box(g, paving, 2.55, 0.22, 5.05, 4.26, -0.22, -5.4);
  box(g, sand, 4.07, 0.38, 10.61, 4.43, 3, -2.28);
  for (const x of [2.59, 6.26]) box(g, sand, 0.24, 3, 0.25, x, 0, -7.38);
  // Deep upper frame over the recessed sliders, two separate balcony bays.
  box(g, sand, 9.3, 0.49, 8.12, -2.21, 3, -1.34);
  for (const x of [-4.42, 0]) {
    room(local(g, x, 3.49, 1.47), 4.41, 2.9, 6.8, "sleep", sand);
    guard(local(g, x, 3.49, 0), 4.4, 2.57);
  }
  for (const x of [-6.74, 2.32]) box(g, sand, 0.25, 2.9, 8.12, x, 3.49, -1.34);
  box(g, sand, 9.22, 2.9, 0.16, -2.21, 3.49, -5.43);
  for (const x of [-5.68, 1.31]) {
    box(g, coal, 0.76, 2.15, 0.12, x, 3.87, -5.56);
    box(g, pane, 0.66, 2.04, 0.09, x, 3.91, -5.63);
  }
  box(g, teak, 1.32, 2.57, 0.14, 1.12, 0, -5.49);
  box(g, coal, 0.05, 0.94, 0.11, 1.51, 0.82, -5.61);
  box(g, paving, 1.56, 0.19, 5.73, 1.12, -0.19, -8.3);
  box(g, sand, 9.32, 0.69, 8.12, -2.21, 6.39, -1.34);
  water(g, -2.31, 6.31, 8.35, 3.11, -0.09, sand);
  for (const x of [-5, -3.69]) chair(g, x, 3.41);
  palmPot(g, 5.93, 0, 3.34);
}
export function taiEarthy(g: T.Group) {
  gardenEdge(g, 25, 22.65);
  box(g, sand, 19, 0.28, 15.7, 0, -0.28, -0.32);
  for (const s of [-1, 1]) {
    const wing = local(g, s * 6.38, 0, 0);
    room(local(wing, 0, 0, 6.17), 5.75, 3, 5.16, "sleep", sand);
    const inner = local(wing, -s * 2.88, 0, -1.32, (-s * Math.PI) / 2);
    if (s === 1) room(inner, 8.5, 3, 5.75, "sleep", clay);
    else openHall(inner, 8.5, 5.75);
    box(wing, clay, 5.76, 3, 0.68, 0, 0, 3.29);
    box(wing, sand, 6.3, 0.48, 15.42, 0, 3, -0.04);
    for (const x of [-2.99, 2.99]) box(wing, sand, 0.32, 3, 1.69, x, 0, 6.81);
    box(wing, clay, 5.74, 3, 1.81, 0, 0, -6.46);
  }
  water(g, 0, 2.4, 3.52, 8.1, -0.1, sand);
  shade(g, 0, 0, -5.18, 7.19, 4.92, teak);
  box(g, clay, 7, 3.19, 0.24, 0, 0, -7.57);
  lounge(g, 0, -6.11);
  for (const x of [-2.57, 2.57]) {
    chair(g, x, 2.6);
    palmPot(g, x, 0, -3.54);
  }
  box(g, paving, 5, 0.25, 4.8, -5.9, -0.25, -9.7);
  box(g, sand, 5.55, 0.33, 4.68, -5.9, 3, -9.62);
  for (const x of [-8.42, -3.38]) box(g, teak, 0.18, 3, 0.18, x, 0, -11.74);
}
export function taiHill(g: T.Group) {
  // Lower lounge and guest suite flank the projecting infinity trough.
  for (const s of [-1, 1]) {
    room(local(g, s * 5.94, 0, 5.15), 7.14, 3.36, 7.22, s < 0 ? "living" : "sleep", white);
    box(g, white, 7.27, 0.38, 14.78, s * 5.94, 3.36, -1.52);
    box(g, paving, 7.18, 0.09, 5.62, s * 5.94, 3.74, 3.03);
    box(g, white, 7.15, 0.25, 1.5, s * 5.94, -0.25, 5.84);
    for (const x of [4.4, 5.59]) chair(g, s * x, 3.76, 3.83);
  }
  guard(local(g, 5.93, 0, 0), 7.1, 6.51);
  box(g, white, 4.77, 2.05, 11, 0, 1.72, 5.52);
  water(g, 0, 5.18, 4, 10, 3.7, white);
  box(g, sand, 4.03, 1.43, 0.12, 0, 2.31, 11.05);
  box(g, white, 19, 0.35, 8.9, 0, 3.48, -4.19);
  room(local(g, -6.56, 3.83, 0.18), 5.66, 3, 8.5, "sleep", white);
  openHall(local(g, 4.54, 3.83, 0.2), 8.86, 8.4);
  box(g, white, 3.81, 3, 0.22, -1.83, 3.83, -7.97);
  box(g, teak, 1.62, 2.62, 0.13, -1.83, 3.83, -7.78);
  for (const [x, w] of [
    [-6.56, 5.66],
    [4.55, 9.1],
  ]) {
    box(g, white, w + 0.22, 0.65, 9.46, x, 6.83, -3.66);
    room(local(g, x, 7.48, 0.12), w, 3, 8.47, "sleep", white);
    box(g, white, w + 0.18, 1.23, 9.16, x, 10.48, -3.78);
    planter(local(g, x, 7.42, 0.71, Math.PI / 2), 0, 0, w - 0.23, true);
  }
  box(g, white, 3.74, 0.34, 3.26, -1.84, 7.05, -1.6);
  guard(local(g, -1.84, 7.39, 0), 3.74, 0.01);
  for (let i = 0; i < 11; i++) box(g, teak, 0.14, 0.18, 4.75, -3.54 + i * 0.34, 10.01, -2.3);
  for (let i = 0; i < 9; i++) box(g, teak, 0.19, 3.26, 0.31, 9.24, 3.83, 0.3 + i * 0.48);
  box(g, teak, 9.41, 0.2, 0.28, 4.64, 6.9, 0.88);
  box(g, teak, 0.28, 0.2, 4.63, 9.24, 6.9, 2.3);
  // Rear entrance between the two wings, with a timber screen.
  for (const [x, w] of [
    [-6.56, 5.75],
    [4.55, 9.2],
  ]) {
    box(g, white, w, 6.65, 0.18, x, 3.83, -8.5);
    box(g, coal, 0.91, 5.18, 0.12, x, 4.65, -8.64);
    for (let i = 0; i < 14; i++) box(g, teak, 0.055, 5.18, 0.14, x - 0.44 + i * 0.068, 4.65, -8.73);
  }
  for (let i = 0; i < 15; i++) box(g, teak, 0.11, 3.43, 0.16, -3.66 + i * 0.26, 7.43, -8.56);
  box(g, white, 3.8, 0.41, 3.47, -1.8, 7.02, -7.29);
  box(g, teak, 3.31, 2.84, 0.24, -1.79, 3.84, -7.85);
  box(g, coal, 0.05, 1.34, 0.07, -1.41, 4.45, -8.04);
  box(g, paving, 4, 0.25, 5.4, -1.81, 3.6, -11.29);
  box(g, paving, 6.1, 0.31, 5.55, 5.13, 3.54, -11.22);
  box(g, white, 6.47, 0.31, 5.82, 5.13, 6.84, -11.22);
  for (const x of [2.17, 8.09]) box(g, white, 0.21, 3, 0.21, x, 3.85, -13.8);
  palms(g, [
    [-11, 6, 6],
    [11, 7, 5],
    [-9, 10, 4],
  ]);
  garden(g, [
    [-7, 8, 1.1],
    [7, 8, 1.32],
    [-11, 3, 1.7],
    [11, 2, 1.5],
  ]);
}
