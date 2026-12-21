import * as T from "three";
import { box, white, teak, coal, rail, chair, paving, water, pool, stone, linen } from "./architecture";
import { local, room, lounge, guard, garden, boards, pane, glow } from "./fiveIslands";
import { table } from "./estates";
import { palms } from "./astra";

export function beryl(g: T.Group) {
  // Studio beneath the pool terrace and three bedroom terraces down the east side.
  box(g, stone, 28, 4.5, 7, 1, -0.42, -5.5);
  box(g, white, 23, 0.54, 11, 3, -0.41, 2);
  room(local(g, -3, 0.13, 6.9), 10, 3.52, 8.9, "living", white);
  room(local(g, 5, 0.13, 6.9), 6, 3.52, 8.9, "kitchen", white);
  for (let i = 0; i < 3; i++) {
    const y = 0.13 + i * 4,
      z = 10 - i * 2.6;
    const wing = local(g, 11.7, y, z);
    box(wing, white, 7.4, 0.48, z + 10.4, 0, -0.48, (1.6 - z - 8.8) / 2);
    room(wing, 7.4, 3.52, 6.4, "sleep", white);
    box(wing, white, 7.4, 3.52, z + 2.4, 0, 0, -6.4 - (z + 2.4) / 2);
    guard(wing, 7.25, 1.52);
    for (const side of [-1, 1]) guard(local(wing, side * 3.64, 0, 0.75, Math.PI / 2), 1.52, 0);
    // Illuminated external stair returning to the upper driveway.
    if (i < 2)
      for (let j = 0; j < 23; j++) {
        const step = local(g, 16.25, y + (j * 4) / 23, 10 - i * 9.2 - j * 0.4);
        box(step, paving, 1.7, 0.23, 0.42, 0, -0.23, 0);
        if (j % 4 === 0) box(step, glow, 0.08, 0.25, 0.18, -0.84, 0.19, 0);
      }
  }
  for (let i = 0; i < 3; i++) {
    box(g, white, 7.4, 0.36, 3.1, 11.7, 3.65 + 4 * i, 10 - i * 2.6);
  }
  box(g, white, 8.7, 0.36, 15, 11.4, 11.65, -2.1);
  box(g, white, 24, 0.48, 15, -4, 3.65, -1.5);
  room(local(g, 3.6, 4.13, 2), 8.8, 3.52, 7, "living", white);
  box(g, white, 15.2, 3.52, 0.3, -8.4, 4.13, -4.85);
  box(g, teak, 7.6, 1.04, 0.84, -10, 4.13, -2.2);
  box(g, white, 7.85, 0.09, 1, -10, 5.17, -2.2);
  for (let j = 0; j < 6; j++) {
    const x = -13 + j * 1.2;
    box(g, coal, 0.09, 0.71, 0.09, x, 4.13, -1.29);
    box(g, boards, 0.45, 0.1, 0.44, x, 4.84, -1.29);
  }
  table(g, -8, 4.13, 1.65, 5);
  // Cantilevered left-hand sun deck, separated from the covered dining area.
  box(g, white, 6, 0.46, 10, -16, 3.67, 5);
  box(g, boards, 5.92, 0.04, 8, -16, 4.13, 6);
  for (const x of [-18.5, -13.5]) for (const z of [1, 9.4]) box(g, white, 0.33, 4.21, 0.33, x, -0.54, z);
  for (let i = 0; i < 4; i++) chair(local(g, -16, 4.17, 3.6 + i * 1.54, Math.PI / 2), 0, 0);
  guard(local(g, -16, 4.17, 9.93), 6, 0);
  guard(local(g, -18.94, 4.17, 5, Math.PI / 2), 10, 0);
  box(g, white, 20.3, 1.48, 5, -3, 2.44, 7.6);
  for (const x of [-12, -5, 2, 6]) box(g, white, 0.42, 3.07, 0.44, x, -0.56, 7.7);
  water(g, -3, 7.63, 20, 4.5, 4);
  box(g, pool, 20, 0.47, 0.1, -3, 3.67, 9.94);
  // Main upper floor opens into the double-height edge of the canopy.
  box(g, white, 24, 0.48, 10, -4, 7.65, -4);
  box(g, white, 16, 0.48, 5, 0, 7.65, 3.5);
  box(g, white, 24, 3.55, 0.24, -4, 8.13, -8.87);
  box(g, teak, 9, 1, 0.8, -6, 8.13, -8.3);
  box(g, white, 8, 0.98, 1.4, -6, 8.13, -5.8);
  box(g, boards, 15.44, 0.06, 9.6, -0.1, 8.13, -3.87);
  box(g, teak, 6, 0.37, 0.6, 3, 8.19, -8.3);
  box(g, coal, 3.2, 1.82, 0.09, 3, 9.01, -8.69);
  for (let i = 0; i < 4; i++) {
    box(g, coal, 0.08, 0.74, 0.08, -8 + i * 1.4, 8.19, -4.48);
    box(g, teak, 0.54, 0.09, 0.52, -8 + i * 1.4, 8.93, -4.48);
  }
  lounge(local(g, 2, 8.19, -1, Math.PI), 0, 0);
  box(g, linen, 5, 0.035, 3.6, 2, 8.19, -2.2);
  for (const px of [1, 2, 3]) {
    box(g, coal, 0.032, 1.55, 0.032, px, 10.1, -2.25);
    box(g, glow, 0.37, 0.16, 0.37, px, 10, -2.25);
  }
  table(g, -11.8, 8.13, -1.76, 4.25);
  guard(local(g, -12, 8.13, 1), 8, 0);
  guard(local(g, -16, 8.13, -4, Math.PI / 2), 10, 0);
  for (const x of [-8, 7.7]) box(g, white, 0.53, 3.6, 5, x, 8.13, 3.5);
  guard(local(g, 0, 8.13, 5.94), 15.4, 0);
  for (const x of [-15.5, -9]) box(g, white, 0.21, 8.68, 0.21, x, 4.13, 4.92);
  box(g, white, 16.53, 0.44, 15.3, -0.04, 11.65, -1.37);
  box(g, teak, 18, 0.1, 15.6, -7.9, 12.8, -2.4);
  box(g, stone, 18.3, 0.19, 15.85, -7.9, 12.9, -2.4);
  box(g, rail, 16, 0.75, 12, -7.9, 12.06, -3);
  box(g, coal, 8, 0.15, 11, -12, 11.91, -3.3);
  for (const x of [3, 6]) {
    box(g, coal, 1.75, 0.17, 3, x, 12.1, -5);
    box(g, pane, 1.64, 0.09, 2.89, x, 12.27, -5);
  }
  // Covered parking on the uphill approach.
  box(g, paving, 16, 0.37, 9, 5, 7.76, -13.45);
  for (const x of [5, 12.9]) box(g, white, 0.24, 3.53, 6, x, 8.13, -12);
  box(g, white, 8.5, 0.34, 6.8, 9, 11.66, -12);
  box(g, teak, 3.1, 3, 0.18, 1, 8.13, -9.08);
  for (const x of [-6, -3]) {
    box(g, coal, 2.6, 2, 0.14, x, 8.92, -9.09);
    for (let i = 0; i < 11; i++) box(g, teak, 0.12, 2, 0.12, x + i * 0.23 - 1.15, 8.92, -9.2);
  }
  box(g, linen, 0.09, 1.25, 0.12, 1.52, 9.06, -9.2);
  garden(local(g, 0, 8, -14), [
    [-5, 0, 1.7],
    [-8, 0, 1.6],
    [-11, 0, 2],
  ]);
  garden(
    g,
    Array.from({ length: 19 }, (_, i) => [i * 1.72 - 17, 12 + Math.sin(i), 1.25 + 0.42 * Math.cos(i)]),
  );
  palms(g, [
    [-20, 3, 9],
    [20, -1, 6],
    [19, 2, 5],
    [-17, 12, 3],
    [-11, 11, 3],
  ]);
}
