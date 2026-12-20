// Shared project coordinates in metres. +Z is seaward. Source plans are
// illustrative, so only the ordering and collection assignments are exact.
export type Collection = "beach" | "garden" | "thatch" | "rooftop" | "fitness" | "spa";
type Plot = { n: number; x: number; z: number; type: Collection | "jacuzzi" };
export const naia: Plot[] = [];
export const riva: Plot[] = [];
// Naïa p.14, rotated so the sea is at the top. The entrance sits between
// the last two plots and the boardwalk continues between plots 2 and 3.
for (const [i, x] of [-29, -10.8, 10.8, 29].entries()) naia.push({ n: i + 1, type: "beach", x, z: 42 });
for (const [j, z] of [14, -3].entries())
  for (const [i, x] of [-20.5, -8.2, 8.2, 20.5].entries())
    naia.push({ n: 5 + j * 4 + i, type: "jacuzzi", x, z });
for (const [i, z] of [-22, -42].entries())
  for (const [j, x] of [-14, 14].entries()) naia.push({ n: 13 + i * 2 + j, type: "garden", x, z });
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
