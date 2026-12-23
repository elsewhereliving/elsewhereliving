import * as T from "three";
import { naia, riva, grade } from "./projects";
import { thatch, rooftop, fitness, spa } from "./rivaVillas";
import { box, mesh, sphere, leaf, hedge, stone, coal } from "./architecture";
import { palms } from "./astra";
import { naiaSite } from "./naia";
const builders = { thatch, rooftop, fitness, spa };
const slope = Math.atan(0.21);
export function neighbourhood(g: T.Group, layout: typeof naia) {
  if (layout === naia) return naiaSite(g);
  const ground = grade;
  for (const p of layout) {
    if (p.type === "beach" || p.type === "garden" || p.type === "jacuzzi") continue;
    const villa = new T.Group();
    villa.name = p.type + " " + p.n;
    villa.position.set(p.x, ground(p.z), p.z);
    if ((p.type === "thatch" && p.x > 0) || p.type === "fitness" || (p.type === "rooftop" && p.n === 5))
      villa.scale.x = -1;
    builders[p.type](villa);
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
  function road(x: number, z: number, w: number, d: number) {
    box(g, stone, w + 0.53, 0.43, d + 0.5, x, ground(z) - 0.47, z).rotation.x = slope;
    box(g, coal, w, 0.45, d, x, ground(z) - 0.46, z).rotation.x = slope;
  }
  road(0, 7, 6, 121);
  road(0, 33, 146, 4);
  road(-41, -24, 82, 4);
  road(98, 25, 5, 84);
  // Rotate within the hillside plane so the entire road follows its grade.
  const approach = new T.Group();
  g.add(approach);
  approach.position.set(0, grade(-52) - 0.04, -52);
  approach.rotation.order = "XYZ";
  approach.rotation.x = slope;
  const diagonal = new T.Group();
  approach.add(diagonal);
  diagonal.rotation.y = -Math.atan(0.37 / Math.cos(slope));
  box(diagonal, stone, 216, 0.38, 6.5, 0, -0.4, 0);
  box(diagonal, coal, 216, 0.4, 6, 0, -0.4, 0);
  for (const p of riva) {
    if (p.type === "thatch") continue;
    const roof = p.type === "rooftop";
    const x = p.x + (roof ? (p.n === 5 ? 3 : -3) : p.type === "fitness" ? 5 : -7);
    const start = roof ? -24 : 0.37 * x - 52,
      end = p.z - (p.type === "spa" ? 15.64 : 13.9);
    const delta = grade(end) - grade(start);
    const drive = new T.Group();
    g.add(drive);
    drive.position.set(x, grade(start) - 0.04, start);
    drive.rotation.x = -Math.atan2(delta, end - start);
    const length = Math.hypot(end - start, delta);
    box(drive, stone, 6.16, 0.34, length, 0, -0.34, length / 2);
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
    const w = p.type === "spa" ? 19.2 : p.type === "fitness" ? 15.4 : 12.8;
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
      z < 0.37 * x - 47 ||
      Math.abs(z - 33) < 5 ||
      (x < 0 && Math.abs(z + 23) < 5) ||
      riva.some(
        (p) =>
          Math.abs(p.x - x) < (p.type === "thatch" ? 13 : 19) &&
          Math.abs(p.z - z) < (p.type === "thatch" ? 12 : 19),
      )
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
