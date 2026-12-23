import { MathUtils } from "three";
import { collections, grade, riva } from "./projects";
import type { Masterplan } from "./masterplans";

export const rivaHeading = 2.94;
const cos = Math.cos(rivaHeading),
  sin = Math.sin(rivaHeading);
function height(dx: number, dz: number, base: number, raw: number) {
  const u = dx * cos - dz * sin,
    v = dx * sin + dz * cos;
  let raised = grade(v) - 0.32;
  for (const plot of riva) {
    const margin = Math.max(
      Math.abs(u - plot.x) - (plot.type === "spa" ? 17 : plot.type === "fitness" ? 14 : 11),
      Math.abs(v - plot.z) - 8,
    );
    raised = MathUtils.lerp(grade(plot.z) - 0.35, raised, MathUtils.smoothstep(margin, 0, 2.6));
  }
  return MathUtils.lerp(
    base + raised,
    raw,
    MathUtils.smoothstep(Math.max(Math.abs(u) - 102, Math.abs(v) - 87), 0, 38),
  );
}
function plan(
  type: "thatch" | "rooftop" | "fitness" | "spa",
  slug: string,
  radius: number,
  turn: number,
): Masterplan {
  const name = collections[type].name;
  return {
    height,
    footprint: [208, 174],
    plots: riva
      .filter((p) => p.type === type)
      .sort((a, b) => a.n - b.n)
      .map(({ x, z, n }) => ({
        n: String(n),
        title: name + " · Villa " + n,
        id: "bophut-hill-" + slug + "-seaview-pool-villas",
        x,
        z,
        y: grade(z) + 3.75,
        yaw: 0,
        radius,
        rise: radius * 0.54,
        turn: (type === "thatch" && x > 0) || n === 5 ? -turn : turn,
      })),
    note:
      "Pacific Riva · " +
      name +
      ". Select a numbered villa to explore this design. Positions and elevations are approximate.",
  };
}
export const rivaPlans = {
  thatch: plan("thatch", "4-5bed-thatched", 29, 0.32),
  rooftop: plan("rooftop", "4bed-roof-deck", 34, -0.39),
  fitness: plan("fitness", "5bed-gym", 38, 0.39),
  spa: plan("spa", "6bed-spa", 44, -0.38),
};
export function isRiva(plan?: Masterplan): boolean {
  return !!plan && Object.values(rivaPlans).includes(plan);
}
