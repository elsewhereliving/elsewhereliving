// Shared project coordinates in metres. +Z is seaward. Source plans are
// illustrative, so only the ordering and collection assignments are exact.
export type Collection = "beach" | "garden" | "thatch" | "rooftop" | "fitness" | "spa";
type Plot = { n: number; x: number; z: number; type: Collection | "jacuzzi" };
// Digitised in the supplied 3218px masterplan. Left = sea (+Z), down = +X.
// Scale estimated from the 11m garden pools and 12–13m beachfront pools.
export const X = (v: number) => (v - 675) / 18.4;
export const Z = (u: number) => (2030 - u) / 18.4;
export const naia: Plot[] = [
  [1373, 238],
  [1385, 492],
  [1385, 894],
  [1372, 1136],
  [2000, 350],
  [2010, 570],
  [2010, 886],
  [2010, 1114],
  [2260, 384],
  [2260, 599],
  [2270, 899],
  [2270, 1115],
  [2600, 580],
  [2640, 1078],
  [2918, 603],
  [2992, 1077],
].map(([u, v], i) => ({ n: i + 1, x: X(v), z: Z(u), type: i < 4 ? "beach" : i < 12 ? "jacuzzi" : "garden" }));
export const riva: Plot[] = [];
// Pacific Riva p.6. Trace the plot centres from the numbered site plan.
// Looking back from the sea reverses left and right.
for (const [i, x] of [-78, -48, -18, 18, 48, 78].entries()) {
  riva.push({ n: 14 + i, type: "thatch", x, z: 46 }, { n: 8 + i, type: "thatch", x, z: 20 });
}
riva.push(
  { n: 1, x: -71, z: -54, type: "spa" },
  { n: 2, x: -29, z: -40, type: "fitness" },
  { n: 3, x: 23, z: -22, type: "spa" },
  { n: 4, x: 67, z: -7, type: "fitness" },
  { n: 5, x: -78, z: -9, type: "rooftop" },
  { n: 6, x: -48, z: -9, type: "thatch" },
  { n: 7, x: -20, z: -9, type: "rooftop" },
);
export const collections = {
  beach: { name: "Beach", plot: 2, layout: naia },
  garden: { name: "Garden", plot: 14, layout: naia },
  thatch: { name: "Java", plot: 17, layout: riva },
  rooftop: { name: "Venice", plot: 5, layout: riva },
  fitness: { name: "Santa Monica", plot: 4, layout: riva },
  spa: { name: "Malibu", plot: 1, layout: riva },
};
export const grade = (z: number) => -0.21 * z;
export function project(build?: string) {
  if (!build || !Object.hasOwn(collections, build)) return;
  const { layout, plot, name } = collections[build as Collection];
  const { x, z } = layout.find((p) => p.n === plot)!;
  return { name, layout, plot, x, z, y: layout === naia ? 0 : grade(z) };
}
