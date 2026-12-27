import { courtyard } from "./phuket";
import { projects as phuketProjects, sites as phuketSites } from "./phuketPlans";
import { gateTarget, gateOffset, terraceView } from "./fahsai";
import { isNaia } from "./naia";
import { masterplan } from "./masterplans";
import { nomaPlots } from "./noma";
import { isRiva } from "./riva";
import { designFor } from "./catalog";
import { plans, plot } from "./plans";
import { buildings } from "./buildings";
type XYZ = [number, number, number];
export type View = {
  label: string;
  target: XYZ;
  offset: XYZ;
  mobileOffset?: XYZ;
  floor?: number;
  outlook?: boolean;
  maxPolarAngle?: number;
};
function view(label: string, target: XYZ, offset: XYZ): View {
  return { label, target, offset };
}

// Targets are in the development's local coordinates, before its map rotation.
export function tour(id: string, offPlan = false, plotIndex = 1): View[] {
  if (id === "villa-boomerang-bophut")
    return [
      view("Drone", [0, 7, 0], [-24, 17, 43]),
      view("Terrace", [0, 8, 0], [30, 16, 33]),
      view("Pool", [0, 10, 1], [15, 2.1, 6]),
      view("Garage", [-10, 3, 9], [-6, 1, 21]),
      view("Roof", [0, 7, 0], [2, 50, 9]),
    ];
  if (id === "samui-panoramic-seaview-villa")
    return [
      view("Pool elevation", [-7, 9, 1], [1, 11, 51]),
      view("Infinity pool", [-7, 7.25, 7.26], [13, 5, 12]),
      view("Tennis", [28, 0.65, 0], [4, 12, 25]),
      view("Boxing ring", [14, 3, -18], [4.9, 2.15, 9.7]),
      view("Plan", [2, 0, -2], [0, 93, 1]),
    ];
  if (id === "chaweng-hill-5bed-sunrise-seaview-elevator-villa")
    return [
      view("Pool", [-3.8, 10.54, 6.7], [8, 1.63, 1]),
      view("Dining", [6.9, 10.65, 6.58], [-6, 1.02, 0]),
      view("Facade", [0, 8.32, 2], [2, 5.51, 36]),
      view("Plan", [0, 7, 0], [0, 49, 2]),
    ];
  if (id === "laem-set-cliff-cascade-seaview-villa")
    return [
      view("Front", [0, 8.45, 0], [0, 7, 49]),
      view("Plunge pool", [0, 2.4, 10], [0.3, 6, 8]),
      view("Terraces", [0, 9, -1], [-19, 12, 21]),
      view("Aerial", [0, 6, 0], [0, 54, 1]),
    ];
  if (id === "chaweng-noi-hillside-infinity-spa-estate")
    return [
      view("Drone", [0, 9, 0], [32, 27, 22]),
      view("Front", [-1, 8.5, 0], [0, 8.2, 49]),
      view("Infinity pool", [-2, 14, -3], [18, 7, 13]),
      view("Suites", [-2, 6.4, 10], [6, 5, 27]),
      view("Aerial", [0, 7, 0], [0, 62, 1]),
    ];
  if (id === "chaweng-noi-hillside-11bed-seaview-villa")
    return [
      view("Drone", [0, 9, 0], [1, 65, 0.01]),
      view("Hillside", [0, 10, 1], [-7, 5, 50]),
      view("Pool", [0, 11.7, 3], [14, 5, 10]),
      view("Roof deck", [0, 14, -4], [-3, 7, 12]),
      view("Garden suites", [0, 5, 12], [-7, 4, 26]),
    ];
  if (id === "chaweng-noi-curved-roof-hillside-villa")
    return [
      view("Facade", [0, 5.9, 2], [1, 2.7, 27]),
      view("Pool", [0, 5, 2], [-8, 1.4, 13]),
      view("Parking", [0, 4, 2], [-17, 4, 24]),
      view("Aerial", [0, 4, 0], [0, 39, 2]),
    ];
  if (id === "taling-ngam-tong-krut-beachfront-villa")
    return [
      view("Beach", [0, 2.4, 0], [-2, 3, 47]),
      view("Pool", [0, 2, -3], [1, 2.45, 26]),
      view("Entrance", [0, 2, -34], [0, 13, -33]),
      view("Aerial", [0, 0, -22], [0, 126, 1]),
    ];
  if (id === "thong-krut-four-villa-beachfront-estate")
    return [
      view("Drone", [0, 1, -6], [0, 143, 1]),
      view("Villa pair", [-19, 0, 5], [-1, 71, 0.01]),
      view("Beachfront", [0, 1, 22], [-13, 14, 68]),
      view("Pool", [13, 1, 17], [-2, 3, 22]),
      view("Courtyard", [26, 1, -10], [-7, 23, -7]),
    ];
  if (id === "chaweng-noi-mediterranean-pool-villa-enclave")
    return [
      view("Plan", [0, 0, 8], [0, 207, 2]),
      { ...view("Lagoon", [-5, 1.55, -15], [-2, 1, 10]), mobileOffset: [-1.38, 0.69, 6.9] },
      { ...view("L1", [-5, 1.88, -11], [-6.7, 0.57, 3.55]), mobileOffset: [-4.62, 0.39, 2.45] },
      { ...view("L2", [-11.3, 2.75, -13.4], [6.28, 0.57, 3.6]), mobileOffset: [4.33, 0.39, 2.48] },
      view("Pools", [-25, 1, 21], [5, 3.8, 12]),
      view("Reception", [-11, 2.7, 53], [-5.1, 0.7, -12.4]),
    ];
  if (id === "lamai-balinese-4bed-pool-villa-enclave")
    return [
      view("Courtyard", [0, 2.57, 0], [-1.5, 0.57, 12]),
      view("Pool", [-0.6, 2, 1], [-3.25, 0.09, 6]),
      { ...view("Terrace", [5.5, 4.4, 2], [-10, 1, 3]), mobileOffset: [-7.2, 1, 2] },
      view("Aerial", [0, 0, 0], [0, 142, 5]),
    ];
  if (id === "ban-tai-modern-3bed-seaview-pool-villa")
    return [
      view("Pool", [-1, 1.5, 2], [4, 3.8, 13]),
      view("Living", [-1.85, 1.26, -1], [0, 2.26, 7.31]),
      view("Balconies", [-2, 4.7, 1], [-4, 3, 10]),
      view("Arrival", [2, 2, -4], [2, 6, -15]),
    ];
  if (id === "ban-tai-earthy-3bed-seaview-pool-villa")
    return [
      view("Courtyard", [0, 1, 0], [0, 3.5, 11]),
      view("Sala", [0, 1, -5], [0, 2.8, 8]),
      view("Aerial", [0, 0, 0], [0, 32, 3]),
    ];
  if (id === "koh-samui-hillside-seaview-infinity-pool-villa")
    return [
      view("Infinity pool", [0, 4, 4], [9, 5, 15]),
      view("Living", [4.6, 5, -1], [1, 2.4, 7.7]),
      view("Lower level", [2, 1.8, 5], [4, 4.8, 14]),
      view("Arrival", [0, 6, -7], [-4, 9, -20]),
    ];

  if (id === "bang-por-3bed-seaview-infinity-pool-villa-leasehold")
    return [
      view("Pool", [-2.7, 5, 4], [-10, 5, 11]),
      view("Sala", [-10.4, 5.2, 5.5], [7, 2.65, 4]),
      view("Bedrooms", [7.3, 5.65, 4.9], [2, 4, 13]),
      view("Aerial", [0, 4.3, 0], [0, 39, 2]),
    ];
  if (id === "bang-por-hilltop-5bed-seaview-infinity-villa")
    return [
      view("Pool", [0, 11.4, 4], [5, 10, 17]),
      view("Living", [6, 12, -0.4], [-2, 2.6, 8.6]),
      view("Aerial", [0, 10, 0], [0, 34, 2]),
    ];
  if (id === "bang-por-4bed-seaview-infinity-pool-villa-new-build")
    return [
      view("Pool", [-3, 5.2, 3], [2, 6, 14]),
      view("Pergola", [-10, 5.3, 5], [7, 2.6, 4]),
      view("Front suites", [7, 5.7, 6], [2, 4, 13]),
      view("Rear bedroom", [9.2, 5.32, -6], [-1, 2.48, -8]),
      view("Lower bedroom", [-10.7, 1.71, 7.6], [1.6, 2.4, 7.5]),
      view("Side stairs", [-12.1, 2.22, 2.42], [-7.7, 6.85, -1.72]),
    ];
  if (id === "bang-por-3bed-office-gym-seaview-pool-villa")
    return [
      view("Sala", [-9, 5.2, 6], [7, 3, 6]),
      view("Living", [-3, 5.6, -2], [2, 4, 13]),
      view("Office", [10.39, 5.39, 4.4], [0, 1.41, 4.5]),
      view("Stairs", [13.46, 2.1, -2.92], [2, 8, 1]),
      view("Gym", [5.33, 1.44, 5.8], [0, 1.64, 5.4]),
    ];
  if (id === "bang-por-4bed-seaview-infinity-pool-villa")
    return [
      view("Infinity pool", [0, 5, 5], [-12, 6, 10]),
      view("Dining deck", [-11, 5, 6], [6, 4, 10]),
      view("Garage", [-11.6, 5.48, -5], [-4, 3.4, -10]),
      view("Deck stairs", [-8.1, 3.9, 0.82], [-3, 9.6, 1.24]),
      view("Sala stairs", [11.42, 3.32, 1.34], [4.4, 8, 1.9]),
      view("Aerial", [0, 4, 1], [0, 40, 3]),
    ];
  if (id === "white-house-bophut")
    return [
      view("Pool", [3, 5, 4], [-10, 5, 11]),
      view("Veranda", [4, 5.3, 0.5], [-8, 3, 7]),
      view("Garden", [-3, 2, 9], [9, 7, 17]),
      view("Arrival", [1, 5, -10], [7, 7, -19]),
    ];
  if (id === "bophut-hills-5bed-cinema-seaview-villa")
    return [
      view("Pool", [1, 5, 5], [-9, 5, 12]),
      view("Sun deck", [1, 9, 1], [9, 4, 10]),
      { ...view("Cinema", [1, 1.7, -4], [0, 1.52, 5.04]), mobileOffset: [0, 0.72, 2.34] },
      view("Arrival", [1, 4, -7], [-11, 6.8, -20]),
    ];
  if (id === "villa-beryl-thong-krut-seaview-pool-villa")
    return [
      view("Pool", [-4, 5.6, 5], [-17, 6.6, 14]),
      { ...view("Living", [1.9, 8.84, -2.1], [-4.7, 2.46, 6.6]), mobileOffset: [-2.3, 1.15, 3.1] },
      view("Suites", [11, 5, 5], [9, 5.4, 17]),
      view("Entrance", [2, 9.6, -9], [1, 7, -20]),
    ];
  if (id === "thong-krut-estate")
    return [
      view("Infinity pool", [0, 5.2, 5.6], [-3, 5.5, 14]),
      view("Courtyard", [0.6, 5.8, -1.3], [2, 5.5, 14.8]),
      view("Sala", [-16.8, 4.85, -2.36], [-5.2, 0.22, 7.45]),
      view("Aerial", [0, 4, 0], [0, 55, 4]),
    ];
  if (id === "chaweng-noi-4bed-sunrise-seaview-infinity-villa")
    return [
      view("Pool", [-1, 6.65, 2.35], [-10, 3.3, 6.3]),
      view("Living", [-2, 7.35, -2.4], [-2.5, 1.05, 11.5]),
      view("Rooftop", [-2, 10.3, -2], [8, 6.5, 11]),
    ];
  const master = masterplan(designFor(id)?.build);
  if (master) {
    const views = master.plots.map(({ n, x, z, y, yaw, radius, rise, turn }) => {
      const angle = yaw + turn;
      return view(n, [x, y + 0.15, z], [radius * Math.sin(angle), rise, radius * Math.cos(angle)]);
    });
    const build = designFor(id)?.build;
    if (isRiva(master)) {
      const p = master.plots[plotIndex] ?? master.plots[0];
      const front = build === "spa" || build === "rooftop" ? 6.5 : 8.2;
      views.push({
        ...view("Pool deck", [p.x, p.y - 0.06, p.z + front], [1.1, 1.94, -5.8]),
        mobileOffset: [0.6, 1.38, -4.3],
        maxPolarAngle: 1.53,
      });
      if (build === "fitness" || build === "spa") {
        const spa = build === "spa";
        views.push({
          ...view(
            spa ? "Wellness" : "Training",
            [p.x + (spa ? 3.24 : -0.48), p.y - 2.36, p.z + (spa ? 3.28 : 5.1)],
            [0.15, 0.45, spa ? 10 : 7.3],
          ),
          maxPolarAngle: 1.53,
        });
      }
    }
    if (isNaia(master)) {
      const p = master.plots[plotIndex] ?? master.plots[0];
      const n = Number(p.n),
        beach = n < 5;
      const side = beach ? (n <= 2 ? 1 : -1) : n % 2 ? -1 : 1;
      const x = p.x,
        z = p.z;
      if (beach) {
        // Stand beside the loungers on the mirrored decks, facing out to sea.
        views.push({
          ...view("Sea view", [x, 1.19, z + 13.65], [side * 1.6, 0.76, -5.55]),
          mobileOffset: [side * 1.25, 0.32, -4.3],
          maxPolarAngle: 1.53,
        });
      }
      views.push(view("Boardwalk", [1.25, 0.94, 32], [-0.26, 2, -6]));
    }
    const selected = master.plots[plotIndex] ?? master.plots[0];
    const index = phuketProjects.findIndex((project) => project.key === build);
    if (index >= 0) {
      const lot = phuketSites[index].lots.find((l) => l.n === Number(selected.n))!;
      const { x, z, w, d } = lot;
      const { target, offset } = courtyard(index, lot);
      views.push(
        {
          ...view("Courtyard", target, offset),
          // Phones widen eye-level views by 1.29; start closer so the eye stays inside the walls.
          mobileOffset: offset.map((v) => v / 1.29) as XYZ,
          maxPolarAngle: 1.54,
        },
        view("Plan", [x, 0, z], [0, Math.max(w, d) * 1.6, 0.15]),
      );
    }
    if (build === "miraSingle") {
      const { x, z } = selected;
      views.push(
        view("Pool", [x + 2, 1, z - 2], [3, 2.8, 9]),
        view("Daybed", [x + 4, 1.4, z - 10], [0, 2.2, 7.4]),
        view("Lounge", [x - 0.6, 1, z - 1], [8.8, 2.67, -1]),
      );
    } else if (build === "casaMira") {
      // Both rows face the same north coast, but their roof decks are mirrored.
      const { x, z, yaw } = selected,
        s = Math.sin(yaw);
      const eyeX = x - s * 1.55,
        eyeZ = z - (s > 0 ? 1.67 : 4.88) * s,
        across = s > 0 ? 4 : 7.4;
      views.push(view("Aerial", [x, 3.2, z], [s * 14, 41, -5]), {
        ...view("Roof Top", [eyeX - across, 8.45, eyeZ + 6], [across, 0.72, -6]),
        maxPolarAngle: 1.53,
      });
    }
    if (designFor(id)?.build === "chawengPair") {
      const plot = master.plots.find((p) => p.id === id)!;
      const completed = plot.n === "2BR";
      views.push(
        view("Pool", [plot.x - 2, 5.1, 3.2], [-6, 5, 12]),
        view("Master suite", [plot.x + 5.9, 5.1, 3.55], [-4.3, 2.3, 6.45]),
      );
      if (completed) views.push(view("Office", [plot.x + 0.42, 8.45, -3.3], [0.7, 1.9, 6.2]));
    }
    return views;
  }
  if (id === "maenam-beachside-pool-villa-collection") {
    const { x, z, yaw, n } = nomaPlots[plotIndex],
      c = Math.cos(yaw),
      s = Math.sin(yaw);
    const local = (a: number, y: number, b: number): XYZ => [a * c + b * s, y, b * c - a * s];
    const focus = (a: number, y: number, b: number): XYZ => {
      const [dx, , dz] = local(a, y, b);
      return [x + dx, y, z + dz];
    };
    return [
      {
        ...view("Villa " + n, focus(0, 3.3, 0), n === 9 || n === 4 ? local(2, 32, 16) : local(8, 22, 27)),
        mobileOffset: local(4, 32, 16),
      },
      { ...view("Pool", focus(0, 1.2, 2.7), local(1, 8, 13)), mobileOffset: local(1, 16, 7) },
      view("BBQ", focus(-7, 1.34, 1.65), local(5.9, 1.35, 3.9)),
    ];
  }
  if (id === "bang-por-hillside-custom-seaview-estate-villas")
    return [
      view("Pool", [0, 5.6, 3], [3, 8, 40]),
      view("Waterfalls", [-16, 3.4, 6], [-17, 5, 21]),
      view("Terrace", [0, 6, -2], [5, 1.75, 12]),
    ];
  if (id === "taling-ngam-ridge-saddle-development-land")
    return [
      view("1 · Panoramic", [-31, 11, -43], [-59, 30, 5]),
      { label: "Panoramic view", ...terraceView(0, -2, 2.65, 5.92, 1.88, -0.58) },
      view("2 · Lagoon", [-4.93, -4.5, 28.26], [-27, 26, 47]),
      { label: "Lagoon view", ...terraceView(1, -2, 1, 5.7, 2.1, 0.1) },
      { ...view("3 · Summit", [52, 47, -30], [-45, 15, 17]), mobileOffset: [-44, 34, -16] },
      { label: "Summit view", ...terraceView(2, -3, 4.1, 6.02, 2.02, -0.28) },
      {
        ...view("Gate", gateTarget, gateOffset),
        maxPolarAngle: 1.54,
        floor: gateTarget[1] - 1.3,
      },
      view("Drive", [-15, 4, -18], [-12, 69, 34]),
      view("Tennis", [-62, -25, 11], [-14, 45, 44]),
    ];
  if (id === "chaweng-noi-hilltop-cinema-games-villa-sale" || id === "r-samui-chaweng-noi-cinema-games-villa")
    return [view("Pool", [0, 8, 3], [5, 4, 14]), view("Terrace", [7.6, 8.35, 3.4], [6, 3.1, 8])];
  if (id === "choeng-mon-7bed-seaview-pool-villa")
    return [
      view("Parking", [10.7, 1.68, 12], [2.25, 3.62, 12]),
      view("Elevation", [0, 6.5, 4], [22, 14, 36]),
      view("Pool", [0, 5.5, 5], [9, 4.6, 14]),
      view("Balconies", [0, 11, 0], [-6, 3.2, 19]),
    ];
  if (id === "samui-cantilevered-hilltop-infinity-villa")
    return [
      view("Floating pool", [7, 4.5, 10], [14, 5, 13]),
      view("Living & dining", [1, 6.85, -3.3], [1.1, 1.02, 14]),
      view("Roof deck", [-15, 5.68, -1.9], [7.6, 12, 14]),
      view("Master suite", [-18.3, 2.19, 1.7], [-2.6, 0.74, 9]),
    ];
  if (id === "thong-krut-8bed-panoramic-seaview-estate-villa")
    return [
      view("Infinity pool", [-11, 5.5, 4], [9, 6, 22]),
      view("Living room", [-6, 7.5, -3], [2, 3, 17]),
      view("Bedroom wing", [14, 7, 2], [10, 8, 30]),
      view("Apartment", [38, 2, 10], [-6, 9, 22]),
    ];
  if (id === "laem-sor-eco-beachside-pool-villas")
    return [
      view("Masterplan", [0, 0, -2], [0, 235, 14]),
      view("Villa", [-16, 4, -0.8], [-18, 14, 24]),
      view("Clubhouse", [0, 4, -64], [22, 16, 26]),
      view("Beach", [0, 2, 52], [8, 10, -30]),
    ];
  if (id === "bang-rak-4bed-designer-pool-villa-large-garden")
    return [view("Garden", [0, 3.35, -1.2], [0.9, 7.9, 26])];
  if (id === "r-samui-a49-glasshouse")
    return [
      view("Façade", [0, 9, 2], [1, 1.3, 49]),
      view("Pool view", [0, 10.2, 6], [0.4, 1.55, -10]),
      view("Roof", [0, 6, 0], [3, 54, 10]),
    ];
  if (id === "headland-sunken-sala-villa-samui" || id === "r-samui-headland-sunken-sala-bophut")
    return [
      view("Sunken sala", [0, 9.6, 8.6], [1.35, 1.85, -9.7]),
      view("Pool deck", [0, 9, 2], [6, 7, -12]),
      view("Helipad", [0, 12.2, 8.6], [3, 16, 8]),
    ];
  if (id === "nusa-penida-kelingking-clifftop-resort-leasehold-lots")
    return [
      view("Infinity pool", [-146, -9, -122], [-45, 38, -54]),
      view("Suites", [-148, -7, -35], [-27, 16, 18]),
      view("Restaurant", [-104, -4, -90], [-25, 14, 18]),
      view("Site plan", [0, 1, 0], [0, 635, 32]),
    ];
  const b = buildings[id];
  if (!b) {
    if (!offPlan) return [];
    const p = plans[id];
    if (!p) return [view("Terrace", [0, 4, 0], [2, 9, 27])];
    const { left, right, back, front, columns, rows, stride, depth } = plot(p);
    if (p.features.includes("compound")) return [view("Garden", [0, 2, 0], [4, 10, 24])];
    const x = (left - right) / 2 + (columns % 2 ? 0 : stride / 2);
    const z = (back - front) / 2 + ((rows - 1) * (depth + 2)) / 2;
    const y = p.lower * 3.6;
    const views = [
      view(
        "Poolside",
        [x + p.pool[2] * 0.6, y + 1.8, z + 2],
        [1, Math.max(6, p.pool[1] * 0.6), Math.max(18, p.main[0] * 1.27, p.pool[1] + 11)],
      ),
    ];
    if (p.features.some((f) => ["roofDining", "roofSala", "solar", "skyPool", "planted"].includes(f)))
      views.push(view("Rooftop", [x, y + p.main[2] * 3.6, z - p.main[1] / 2], [9, 9, 12]));
    return views;
  }
  const { style, width: w, depth: d, floors } = b;
  const h = floors * (floors > 14 ? 4 : 3.35);
  const entry = view("Entrance", [0, 3, d / 2 - 4], [9, 6, 25]);
  const roof = view("Roof pool", [0, h + 1, d * 0.21 - 4], [w * 0.44, 11, 17]);
  switch (style) {
    case "astra":
      return [view("Lagoon", [6, 2, 8], [-22, 7.7, 1]), view("Clubhouse", [-1, 2, -1.7], [24, 8, -5])];
    case "anava":
      return [
        view("Beach & road", [0, 1, 82], [20, 181, -98]),
        view("Lagoon", [12, 2, -15], [1, 8, 20]),
        view("Sky bar", [0, 11, 19], [12, 10, 15]),
      ];
    case "orla":
      return [view("Beach pool", [0, 2, 26], [19, 10, 28]), view("Sky pool", [0, h + 1, -10], [19, 12, 19])];
    case "bridge":
      return [view("Pool deck", [0, 2, 22], [14, 8, 20]), view("Sky bridge", [0, 112, 0], [11, 14, 53])];
    case "opus":
      return [view("Atrium", [0, 42, 0], [16, 8, 94])];
    case "frames":
      return [view("Sky pool", [0, 51, d / 2], [10, 9, 22]), entry];
    case "riverside":
      return [view("Pool deck", [0, 2, d / 2 + 4], [16, 9, 23]), view("Crown", [0, h, 0], [w * 0.9, 17, 41])];
    case "crown":
      return b.poolLevel
        ? [
            view("Pool deck", [0, (b.poolLevel - 1) * 4 + 1, d / 2 + 3], [9, 11, 22]),
            view("Sky lounge", [0, 202, d / 2 - 4], [17, 9, 28]),
          ]
        : [entry, view("Crown", [0, h, 0], [w * 0.9, 17, 41])];
    case "angsana":
      return [
        view("Lagoon", [0, 11, -15], [4, 1, 55]),
        view("Private pool", [0, 13, -12], [7, 1.6, 8]),
        view("Penthouse", [0, 23, -18], [-7, 6, 12]),
      ];
    case "eden":
      if (b.units === "etro")
        return [
          view("B202 · Level 2", [-68, 5.7, 23.4], [-32, 1.5, 22]),
          view("B301 · Penthouse", [-70, 11, 23.4], [-26, 14, 16]),
          view("Sky bar", [-78, 7, 0], [-30, 10, 3]),
          view("Garden", [20, 4, 0], [-34, 11, 2]),
        ];
      return [
        view("Sky bar", [-78, 7, 0], [-30, 10, 3]),
        view("Garden", [20, 4, 0], [-34, 11, 2]),
        view("Roof pool", [-26, 16, -19], [-14, 10, 15]),
      ];
    case "peylaa":
      return [
        view("Courtyard", [-1, 5, 9], [-32, 12, 7]),
        view("Drive", [-20, 0, -8], [-19, 44, 30]),
        view("Tennis", [-24, 25, -27], [17, 18, 25]),
      ];
    case "terraced":
      return [
        view("Pool terraces", [12, 21, -12], [23, 19, 46]),
        view("Sky bar", [28, 30, -32], [31, 10, 11]),
      ];
    case "vela":
      return [view("Sky pool", [16, 120, 10], [22, 10, 20]), view("Podium", [0, 10, 10], [-22, 11, 38])];
    case "langsuan":
    case "steps":
      return [entry, view("Upper floors", [0, h - 10, 0], [29, 12, 39])];
    case "bands":
      if (floors > 35) return [entry, view("Crown", [0, h, 0], [22, 15, 34])];
      return [roof, entry];
  }
  if (b.count === 1)
    return style === "ocean" && floors > 3
      ? [roof, entry]
      : [view("Pool deck", [0, 1, d / 2 + 4], [13, 9, 18])];
  const views = [view("Pool deck", [0, 2, 0], [7, 9, 27])];
  if (["ocean", "forest", "curves", "bronze"].includes(style) || b.lakeside)
    views.push(
      view("Roof pool", [d / 2 + 17, h + 1, Math.ceil(b.count / 2) % 2 ? 0 : -(w + 6) / 2], [-18, 12, 15]),
    );
  return views;
}
