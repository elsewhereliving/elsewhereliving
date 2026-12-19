import { plans, plot } from "./plans";
import { buildings } from "./buildings";
type XYZ = [number, number, number];
export type View = { label: string; target: XYZ; offset: XYZ };
function view(label: string, target: XYZ, offset: XYZ): View {
  return { label, target, offset };
}

// Targets are in the development's local coordinates, before its map rotation.
export function tour(id: string, offPlan = false): View[] {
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
  const b = buildings[id];
  if (!b) {
    if (!offPlan) return [];
    const p = plans[id];
    if (!p) return [view("Terrace", [0, 4, 0], [2, 9, 27])];
    const { left, right, back, front, columns, rows, width, depth } = plot(p);
    if (p.features.includes("compound")) return [view("Garden", [0, 2, 0], [4, 10, 24])];
    const x = (left - right) / 2 + (columns % 2 ? 0 : (width + 1.35) / 2);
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
      return [view("Lagoon", [14, 2, -19], [1, 8, 24]), view("Sky bar", [0, 11, 23], [14, 10, 17])];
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
      return [
        view("Sky bar", [-78, 7, 0], [-30, 10, 3]),
        view("Garden", [20, 4, 0], [-34, 11, 2]),
        view("Roof pool", [-26, 16, -19], [-14, 10, 15]),
      ];
    case "peylaa":
      return [view("Courtyard", [-1, 5, 9], [-32, 12, 7]), view("Tennis", [-24, 25, -27], [17, 18, 25])];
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
