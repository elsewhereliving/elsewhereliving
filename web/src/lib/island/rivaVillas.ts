import * as T from "three";
import {
  box,
  glass,
  stone,
  teak,
  coal,
  water,
  ash,
  terrace,
  linen,
  white,
  paving,
  rail,
  pool,
} from "./architecture";
import {
  room,
  deck,
  palmPot,
  guard,
  sand,
  cedar,
  grass,
  lounge,
  table,
  border,
  pitched,
  sunbeds,
  shade,
} from "./estates";
import { room as interior, local } from "./fiveIslands";
import { exercise } from "./northHills";
import { grade } from "./projects";
type Group = T.Group;

// The Bophut houses share stone piers, bronze screens and recessed
// clerestories. Positions below follow the upper and lower floor plans.
const level = 4.05;
function suite(g: Group, x: number, z: number, w: number, d: number) {
  const count = w >= 8 ? 2 : 1;
  for (let i = 0; i < count; i++)
    interior(
      local(g, x + w * ((i + 0.5) / count - 0.5), 0, z - 1.49),
      w / count,
      level - 0.4,
      5.8,
      "sleep",
      sand,
    );
  box(g, sand, w, level - 0.4, d - 7.29, x, 0, z - (d + 7.29) / 2);
  deck(g, x, 0, z - d / 2, w + 0.22, d);
  box(g, stone, w - 0.18, 1.5, d - 0.61, x, -1.86, z - d / 2 - 0.28);
  palmPot(g, x - w * 0.36, 0, z - 0.8);
  guard(g, x, 0.03, z - 0.05, w);
  for (const s of [-1, 1]) box(g, stone, 0.23, level, 0.23, x + s * (w / 2 - 0.16), 0, z - 0.25);
}
function kitchen(g: Group, x: number, z: number) {
  box(g, teak, 0.78, 0.94, 3.4, x, level, z);
  box(g, linen, 0.88, 0.09, 3.56, x, level + 0.94, z);
  box(g, coal, 0.68, 0.04, 1.08, x, level + 1.03, z - 0.7);
}
function wellness(g: Group, x: number, z: number, w: number, spa = false) {
  const bay = local(g, x, 0, z);
  deck(bay, 0, 0, -3, w, 6);
  box(bay, teak, w, 3.64, 0.2, 0, 0, -5.9);
  for (const side of [-1, 1]) {
    box(bay, sand, 0.18, 3.64, 6, side * (w / 2 - 0.09), 0, -3);
    box(bay, rail, w * 0.22, 3.55, 0.05, side * w * 0.36, 0, -0.24);
    box(bay, coal, 0.055, 3.6, 0.07, side * w * 0.25, 0, -0.24);
  }
  exercise(local(bay, spa ? -2.37 : 0, 0.02, -2.58));
  if (spa) {
    const wet = local(bay, 2.7, 0, 0);
    box(wet, stone, 0.17, 3.55, 6, -2.42, 0, -3);
    for (const s of [-1, 1]) {
      box(wet, stone, 1.86, 0.5, 1.82, s * 1.02, 0, -1.59);
      box(wet, s < 0 ? pool : glass, 1.57, 0.04, 1.52, s * 1.02, 0.5, -1.59);
      box(wet, s < 0 ? teak : paving, 2, 2.7, 2.3, s * 1.02, 0, -4.67);
      box(wet, glass, 0.95, 2.31, 0.08, s * 1.02, 0, -3.5);
    }
  }
}
function arrival(g: Group, x: number, z: number) {
  // Covered double bay at the uphill entrance, with the lift against the rear wall.
  const bay = local(g, x, grade(z - 5.1) - 0.18, z);
  box(bay, stone, 6.2, 3, 5.1, 0, -3, -2.55);
  box(bay, paving, 6.2, 0.14, 5.1, 0, 0, -2.55);
  box(bay, cedar, 6.5, 0.19, 5.42, 0, 2.54, -2.55);
  for (const s of [-1, 1]) {
    box(bay, stone, 0.23, 2.54, 0.23, s * 2.92, 0, -4.98);
    box(bay, white, 0.07, 0.015, 4.62, s * 2.72, 0.14, -2.59);
    box(bay, glass, 0.76, 2.2, 0.1, s * 0.4, 0.14, -0.18);
  }
  box(bay, sand, 6.2, 2.54, 0.22, 0, 0, 0);
}
function living(g: Group, x: number, z: number, w: number, d: number, rise: number) {
  const main = x > 0;
  interior(local(g, x, level, z), w, rise, d, main ? "living" : "sleep", sand);
  if (main) {
    table(g, x + w * 0.32, level, z - 2.6, 2.1);
    box(g, teak, w - 0.9, 0.94, 0.77, x, level, z - d + 0.56);
    box(g, linen, w - 0.8, 0.08, 0.85, x, level + 0.94, z - d + 0.56);
  }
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
  for (const s of [-1, 1]) border(local(g, x + s * (w / 2 - 0.48), level, z, Math.PI / 2), 0, 0, 0, d - 1);
  border(g, x, level, z - d / 2 + 0.46, w - 0.85);
}
export function thatch(g: Group) {
  terrace(g, 0, -0.35, 19.8, 16);
  suite(g, -7.12, 8.1, 5.82, 15.9);
  suite(g, 7.65, 8.1, 4.82, 15.9);
  const court = local(g, 0.5, 0, 6.95);
  box(court, stone, 9.5, 3.65, 0.3, 0, 0, -3.25);
  for (let i = 0; i < 31; i++) box(court, teak, 0.14, 3.65, 0.18, (i - 15) * 0.3, 0, -3.02);
  for (const x of [-3.42, -1.8, 2.35, 3.58]) palmPot(court, x, 0, -1.4, 1.4);
  deck(g, 0, level, -0.42, 20.15, 16.61);
  interior(local(g, -7.27, level, -0.86), 5.12, 3.25, 7.52, "sleep", sand);
  interior(local(g, 7.42, level, -1.58), 4.86, 3.25, 6.81, "sleep", sand);
  interior(local(g, 0.12, level, -1.58), 9.74, 3.25, 6.81, "living", sand);
  table(g, 3.33, level, -4.25, 2.36);
  box(g, teak, 8.64, 0.93, 0.76, 0.12, level, -7.8);
  box(g, linen, 8.72, 0.085, 0.82, 0.12, level + 0.93, -7.8);
  kitchen(g, -9.2, 1.26);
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
  arrival(g, -3, -8.8);
  for (let j = 0; j < 38; j++) box(g, teak, 0.14, 3.61, 0.18, -5.16 + j * 0.29, 0, 2.1);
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
  suite(g, -8.04, 8.04, 11.21, 16.22);
  suite(g, 8.53, 8.12, 10.26, 16.25);
  wellness(g, 0.48, 6.48, 5.8);
  arrival(g, -5, -8.82);
  kitchen(g, 13.18, 2);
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
  suite(g, -13.62, 11.78, 9.28, 10.67);
  room(g, -4.81, 0, 5.28, 5.91, 14.94, sand, 3.64);
  suite(g, 12.51, 6.5, 8.12, 16.53);
  wellness(g, 3.24, 4.77, 10.32, true);
  arrival(g, -7, -10.54);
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
  skyGarden(g, -13.62, 6.38, 9.34, 10.74);
  deck(g, -12.83, level, -0.87, 2.2, 4.84);
}
