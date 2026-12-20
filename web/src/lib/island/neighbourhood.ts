import * as T from "three";
import { naia, riva, grade } from "./projects";
import { beach, garden, thatch, rooftop, fitness, spa, room, grass, table, guard } from "./estates";
import {
  box,
  mesh,
  sphere,
  leaf,
  hedge,
  stone,
  ash,
  teak,
  coal,
  terrace,
  water,
  chair,
} from "./architecture";
import { palms } from "./astra";

function jacuzzi(g: T.Group) {
  terrace(g, 0, 0, 11.4, 15);
  room(g, 0, 0, -0.15, 10.6, 7, stone);
  box(g, grass, 10.8, 0.11, 7, 0, 3.6, -3.6);
  water(g, 0, 5.6, 8.8, 2.9);
  water(g, 2.64, -4, 3.1, 2.2, 3.78);
  guard(g, 0, 3.7, -0.1, 10.8);
  table(g, -2.8, 3.74, -3, 2.6);
  chair(g, -3.8, 2);
  chair(g, -2.6, 2);
}
const builders = { beach, garden, jacuzzi, thatch, rooftop, fitness, spa };
const slope = Math.atan(0.21);
export function neighbourhood(g: T.Group, layout: typeof naia) {
  const hillside = layout === riva;
  const ground = (z: number) => (hillside ? grade(z) : 0);
  for (const p of layout) {
    const villa = new T.Group();
    villa.name = p.type + " " + p.n;
    villa.position.set(p.x, ground(p.z), p.z);
    // Mirror the paired wings across the path, matching the pool ends.
    if (
      (p.type === "thatch" && p.x > 0) ||
      (p.type === "garden" && p.x < 0) ||
      p.type === "fitness" ||
      (p.type === "beach" && p.x > 0) ||
      (p.type === "rooftop" && p.n === 5)
    )
      villa.scale.x = -1;
    if (p.type === "beach") beach(villa, p.n === 1 || p.n === 4 ? 13 : 12);
    else builders[p.type](villa);
    g.add(villa);
  }
  const trees: number[][] = [];
  function planting(x: number, z: number, h: number) {
    trees.push([x, z, h]);
    for (let j = 0; j < 7; j++) {
      const dz = z + Math.sin(j * 2.4) * 1.33;
      mesh(g, sphere, j % 3 ? leaf : hedge, x + Math.cos(j * 2.4) * 1.3, ground(dz) + 0.4, dz).scale.set(
        1,
        1.12 + 0.64 * Math.cos(x + j),
        1.2,
      );
    }
  }
  if (!hillside) {
    box(g, grass, 78, 0.28, 35, 0, -0.34, 42);
    box(g, grass, 55, 0.3, 78, 0, -0.36, -13);
    box(g, teak, 2.46, 0.18, 112, 0, -0.16, 4);
    for (let i = 0; i < 370; i++) box(g, teak, 2.44, 0.04, 0.285, 0, 0.02, -51 + i * 0.3);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 19; k++) {
        const z = -49 + k * 5.9;
        if (k % 2 === 0) trees.push([s * 2.15, z, 6.3 + Math.sin(k) * 1.5]);
        for (let i = 0; i < 7; i++)
          mesh(g, sphere, i % 2 ? hedge : leaf, s * 1.85, 0.43, z + i * 0.86).scale.set(
            0.57,
            0.68 + 0.3 * Math.cos(k + i),
            0.72,
          );
      }
      for (let k = 0; k < 7; k++) planting(38.5 * s, 26 + k * 5.35, 6 + (k % 3));
      for (let k = 0; k < 14; k++) planting(26.8 * s, -50 + 5.5 * k, 6 + (k % 4));
      for (const z of [-32, -12, 5.5, 23.5]) box(g, teak, 24, 0.13, 1.2, s * 13, -0.11, z);
      box(g, ash, 1.2, 2.3, 1.2, 2 * s, -0.2, -52);
      for (let k = 0; k < 5; k++) planting(20 * s, 28 + k * 7, 6 + (k % 3));
    }
    for (const s of [-1, 1])
      for (let i = 0; i < 34; i++)
        planting(s * (30 + Math.sin(i * 4) * 3), -50 + i * 2.1, 6 + Math.sin(i) * 2);
    box(g, coal, 119, 0.24, 6, 0, -0.29, -56);
    palms(g, trees);
  } else {
    function road(x: number, z: number, w: number, d: number) {
      box(g, stone, w + 0.53, 0.43, d + 0.5, x, ground(z) - 0.47, z).rotation.x = slope;
      box(g, coal, w, 0.45, d, x, ground(z) - 0.46, z).rotation.x = slope;
    }
    road(0, 11, 6, 112);
    road(0, 33, 146, 4);
    road(-34, -23, 68, 4);
    road(98, 29, 5, 76);
    // Diagonal public approach at the lower boundary.
    for (let i = 0; i <= 200; i++) {
      const x = i - 100,
        z = 0.37 * x - 44;
      box(g, coal, 1.15, 1, 6, x, grade(z) - 1, z).rotation.x = slope;
    }
    for (const x of [-94, -63, -33, -5, 5, 33, 63, 94])
      for (let z = 10; z < 59; z += 6) if (Math.abs(z - 33) > 3) planting(x, z, 7 + Math.cos(x + z) * 2);
    for (const [x, z] of [
      [-94, -8],
      [-63, -7],
      [-34, -10],
      [-5, -7],
      [5, -10],
      [46, -9],
      [86, -5],
      [-50, -45],
      [-8, -38],
      [42, -21],
      [-88, -42],
      [-65, -32],
      [-51, -30],
      [22, 0],
      [38, 1],
    ])
      planting(x, z, 8);
    for (const p of riva) {
      const w = p.type === "spa" ? 17.8 : p.type === "fitness" ? 15.4 : 12.8;
      for (const s of [-1, 1])
        for (let j = 0; j < 15; j++) {
          const z = p.z - 8 + j * 1.2;
          mesh(g, sphere, j % 2 ? leaf : hedge, p.x + s * w, grade(z) + 0.48, z).scale.set(
            1.25,
            1 + Math.cos(j * 2) * 0.5,
            1.3,
          );
        }
    }
    for (let i = 0; i < 160; i++) {
      const x = 94 * Math.sin(i * 93.21),
        z = 64 * Math.cos(i * 13.34) - 8;
      if (
        Math.abs(x) < 7 ||
        z < 0.37 * x - 38 ||
        Math.abs(z - 33) < 5 ||
        (x < 0 && Math.abs(z + 23) < 5) ||
        riva.some((p) => Math.abs(p.x - x) < (p.type === "thatch" ? 13 : 19) && Math.abs(p.z - z) < 12)
      )
        continue;
      planting(x, z, 6 + Math.sin(i) * 2);
    }
    for (const [x, z, h] of trees) {
      const grove = new T.Group();
      grove.position.y = grade(z) - 1.3;
      g.add(grove);
      palms(grove, [[x, z, h + 1]]);
    }
  }
}
