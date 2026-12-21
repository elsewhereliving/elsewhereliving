import { project } from "./projects";
import { designFor } from "./catalog";
import { masterplan } from "./masterplans";
import { unitTypes } from "./units";
import { optImg } from "../img";
import type { Place, engine } from "./engine";

export async function start() {
  const el = <E extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<E>(selector)!;
  const atlas = el("#atlas"),
    panel = el("aside"),
    detail = el("#detail"),
    results = el("#results");
  const places: Place[] = JSON.parse(atlas.dataset.places!);
  const search = el<HTMLInputElement>("#results input"),
    find = el<HTMLInputElement>("#find input");
  let map: Awaited<ReturnType<typeof engine>> | undefined;
  let pending: Place | undefined;
  let filtered = places,
    subset = places;
  const count = () => (el("#count").textContent = filtered.length + " properties");
  const status = (message: string) => {
    el("#status").textContent = message;
    el("#status").hidden = !message;
  };
  let queue = false,
    tab = "ready",
    // "models" browses the 3D homes; "sale" browses every listing for sale.
    mode: "models" | "sale" = "models";
  let selected: Place | undefined;
  let origin: Place | undefined;
  const nearby = el<HTMLButtonElement>("#nearby");
  function leaveArea() {
    origin = undefined;
    atlas.classList.remove("nearby");
    nearby.hidden = true;
  }
  function localList() {
    if (!origin || !map) return;
    list(
      map
        .distances(origin)
        .slice(0, 12)
        .map((n) => n.place),
    );
  }
  nearby.onclick = () => {
    if (!map) return;
    if (origin) return localList();
    if (!selected) return;
    origin = selected;
    selected = undefined;
    panel.hidden = true;
    atlas.classList.remove("selected");
    atlas.classList.add("nearby");
    history.replaceState(null, "", location.pathname);
    nearby.textContent = "Nearby homes";
    map.nearby(origin);
  };
  function dismiss() {
    if (selected && !results.hidden) {
      results.hidden = true;
      detail.hidden = false;
      atlas.classList.add("selected");
      panel.scrollTop = 0;
      return;
    }
    close();
  }
  function close() {
    if (location.hash) history.replaceState(null, "", location.pathname);
    pending = undefined;
    if (selected) {
      leaveArea();
      map?.reset();
    }
    selected = undefined;
    atlas.classList.remove("selected");
    panel.hidden = true;
  }
  function photo(img: HTMLImageElement, p: Place) {
    img.onerror = () => {
      img.onerror = null;
      img.src = p.original;
    };
    img.src = p.photo;
  }
  const gallery = el<HTMLDialogElement>("#gallery");
  const frame = el<HTMLImageElement>("#gallery img");
  let index = 0;
  function showPhoto(n: number) {
    const photos = selected?.gallery;
    if (!photos?.length) return;
    index = (n + photos.length) % photos.length;
    const original = photos[index];
    frame.onerror = () => {
      frame.onerror = null;
      frame.src = original;
    };
    frame.src = optImg(original, "main");
    frame.alt = selected!.title + " · " + (index + 1);
    el("#gallery span").textContent = index + 1 + " / " + photos.length;
  }
  el("#photos").onclick = () => {
    showPhoto(0);
    const info = el("#gallery p");
    info.textContent = selected?.amenities?.join(" · ") ?? "";
    info.hidden = !info.textContent;
    gallery.showModal();
  };
  el("#prev").onclick = () => showPhoto(index - 1);
  el("#next").onclick = () => showPhoto(index + 1);
  el("#dismiss").onclick = () => gallery.close();
  gallery.onkeydown = (e) => {
    if (e.key === "ArrowLeft") showPhoto(index - 1);
    if (e.key === "ArrowRight") showPhoto(index + 1);
  };
  // Keep the current results (including search order) while stepping between homes.
  let sequence: Place[] = [];
  let scroll = 0;
  let previousQuery = "";
  function category(p: Place) {
    return p.type === "Condominium" ? "condos" : p.offPlan ? "offPlan" : "ready";
  }
  // Order homes as a path through p, so each arrow press moves to a close
  // neighbour: the path grows from both ends, each end taking its nearest
  // unvisited home. → walks one way from p and ← the other.
  function nearestPath(p: Place, homes: Place[]) {
    const metres = (a: Place, b: Place) =>
      Math.hypot(a.coords[0] - b.coords[0], (a.coords[1] - b.coords[1]) * Math.cos((a.coords[0] * Math.PI) / 180));
    const left: Place[] = [],
      right: Place[] = [];
    const rest = homes.filter((q) => q !== p);
    while (rest.length) {
      const side = right.length <= left.length ? right : left;
      const end = side.at(-1) ?? p;
      let best = 0;
      for (let i = 1; i < rest.length; i++) if (metres(end, rest[i]) < metres(end, rest[best])) best = i;
      side.push(rest.splice(best, 1)[0]);
    }
    return [...left.reverse(), p, ...right];
  }
  function select(p: Place, fromResults = false) {
    if (!fromResults) {
      scroll = 0;
      previousQuery = "";
      tab = category(p);
      sequence = nearestPath(
        p,
        filtered.filter((q) => q.model && category(q) === tab),
      );
    }
    const photos = el("#photos");
    photos.hidden = !p.gallery?.length;
    photos.textContent = p.amenities?.length ? "Gallery & amenities" : "Gallery";
    const position = sequence.indexOf(p);
    el("#neighbors").hidden = position < 0 || sequence.length < 2;
    if (position >= 0) {
      for (const [id, step] of [
        ["#previousHome", -1],
        ["#nextHome", 1],
      ] as const) {
        const target = sequence[(position + step + sequence.length) % sequence.length];
        el(id).title = target.title;
        el(id).onclick = () => select(target, true);
      }
    }
    leaveArea();
    nearby.hidden = !map;
    nearby.textContent = "Explore nearby";
    selected = p;
    atlas.classList.add("selected");
    panel.hidden = detail.hidden = false;
    results.hidden = true;
    panel.scrollTop = 0;
    photo(el("#detail img"), p);
    el("#detail small").textContent =
      p.area + " · " + p.kind + (p.bedrooms ? " · " + p.bedrooms + " beds" : "");
    el("#detail h2").textContent = p.model || p.title;
    el("#backQueue").hidden = mode === "models" && !filtered.some((home) => home.model);
    el("#backQueue").textContent = mode === "sale" ? "For sale" : "3D homes";
    history.replaceState(null, "", "#" + encodeURIComponent(p.id));
    el("#detail strong").textContent = p.price;
    const shared = project(designFor(p.id)?.build);
    el("#detail p").textContent =
      (p.area.endsWith("(region only)")
        ? "Regional placeholder. "
        : p.approximate
          ? "Neighborhood location only. "
          : "Approximate pin. ") +
      (p.model
        ? masterplan(designFor(p.id)?.build)
          ? masterplan(designFor(p.id)?.build)!.note
          : designFor(p.id)?.build === "noma"
            ? "Select a villa number on the masterplan. Plot 11 is marked sold in the brochure. Layout and dimensions estimated."
            : shared
              ? "Illustrative masterplan. Showing " +
                shared.name +
                " on plot " +
                shared.plot +
                ". Dimensions and elevations estimated."
              : p.id === "bang-por-hillside-custom-seaview-estate-villas"
                ? "Example custom villa based on the developer’s renders. Layout and dimensions estimated."
                : p.type === "Land"
                  ? "Land for sale. Three concept villas based on the project brief. Positions and dimensions estimated."
                  : p.type === "Resort"
                    ? "Proposed resort based on listing renders. Layout and elevations estimated."
                    : p.type === "Condominium"
                      ? "3D estimate. See listing images for building details."
                      : "Exterior study based on listing photos. Dimensions estimated."
        : p.type !== "Land"
          ? "Queued for 3D modeling."
          : "Satellite view.");
    el<HTMLAnchorElement>("#detail a").href = p.href;
    showUnits(p.id);
    if (map) map.select(p);
    else {
      pending = p;
      atlas.classList.remove("selected");
    }
    el("#close").focus({ preventScroll: true });
  }
  // Developments with published unit types list a tab per type, each with its typical plan and starting prices.
  function showUnits(id: string) {
    const units = unitTypes[id],
      section = el("#units");
    section.hidden = !units;
    if (!units) return;
    const tabs = units.types.map((type, n) => {
      const tab = document.createElement("button");
      tab.role = "tab";
      tab.textContent = type.name;
      tab.onclick = () => pick(n);
      return tab;
    });
    el("#units nav").replaceChildren(...tabs);
    el("#units > span").textContent = units.note;
    function pick(n: number) {
      const type = units.types[n];
      tabs.forEach((tab, i) => tab.setAttribute("aria-selected", String(i === n)));
      const image = el<HTMLImageElement>("#units img");
      image.src = type.plan;
      image.alt = type.name + " floor plan";
      el<HTMLAnchorElement>("#units a").href = type.plan;
      el("#units figcaption").replaceChildren(
        ...[
          type.name + " · " + type.size,
          ...(type.lines ?? [
            "Freehold " + (type.freehold ? "from " + type.freehold : "not offered"),
            type.leasehold ? "Leasehold from " + type.leasehold : "",
          ]),
        ]
          .filter(Boolean)
          .map((line) => Object.assign(document.createElement("b"), { textContent: line })),
      );
    }
    pick(0);
  }
  function render() {
    const query = search.value.trim().toLowerCase();
    const matches = subset.filter((p) =>
      [p.area, p.title, p.type, p.kind, p.model].join(" ").toLowerCase().includes(query),
    );
    el("#results h2").textContent = queue
      ? mode === "sale"
        ? "For sale"
        : "3D homes"
      : origin && subset !== filtered
        ? "Nearby homes"
        : matches.length + " properties";
    el("#rows").replaceChildren(
      ...matches.map((p) => {
        const row = document.createElement("button"),
          image = new Image(),
          text = document.createElement("span"),
          label = document.createElement("small");
        image.loading = "lazy";
        image.alt = "";
        photo(image, p);
        label.textContent =
          p.kind +
          " · " +
          (p.model ? "3D · " : "") +
          (p.type === "Condominium" ? "Condo · " : "") +
          p.area +
          " · " +
          p.price;
        text.append(label, p.model || p.title);
        row.append(image, text);
        row.onclick = () => {
          scroll = panel.scrollTop;
          previousQuery = queue ? search.value : "";
          sequence = p.model
            ? nearestPath(
                p,
                matches.filter((q) => q.model),
              )
            : [];
          if (!queue) tab = category(p);
          select(p, true);
        };
        return row;
      }),
    );
    if (!matches.length) el("#rows").textContent = "Try another name or area.";
  }
  function modelList(category: string, browse: typeof mode = "models") {
    mode = browse;
    const sale = filtered.filter((p) => p.kind === "Buy");
    const categories =
      mode === "sale"
        ? ([
            ["offPlan", "Off-plan", sale.filter((p) => p.offPlan)],
            ["ready", "Villas", sale.filter((p) => !p.offPlan && !["Condominium", "Land"].includes(p.type))],
            ["condos", "Condos", sale.filter((p) => !p.offPlan && p.type === "Condominium")],
            ["land", "Land", sale.filter((p) => p.type === "Land")],
            ["waiting", "Queued", []],
          ] as const)
        : ([
            ["offPlan", "Off-plan", filtered.filter((p) => p.offPlan)],
            ["ready", "Villas", filtered.filter((p) => p.model && p.type === "Villa")],
            ["condos", "Condos", filtered.filter((p) => p.model && p.type === "Condominium")],
            ["land", "Land", []],
            ["waiting", "Queued", filtered.filter((p) => !p.model && p.type !== "Land")],
          ] as const);
    const active =
      categories.find(([key, , homes]) => key === category && homes.length) ??
      categories.find(([, , homes]) => homes.length);
    if (!active) return list(filtered);
    tab = active[0];
    for (const [id, label, homes] of categories) {
      const button = el("#" + id);
      button.hidden = !homes.length;
      button.textContent = label + " · " + homes.length;
      button.setAttribute("aria-pressed", String(id === tab));
    }
    list(
      [...active[2]].sort(
        (a, b) =>
          Number(a.approximate) - Number(b.approximate) ||
          a.area.localeCompare(b.area) ||
          a.title.localeCompare(b.title),
      ),
      true,
    );
  }
  el("#models").onclick = () => (places.some((p) => p.model) ? modelList("ready") : list(filtered));
  for (const id of ["offPlan", "ready", "condos", "land", "waiting"]) el("#" + id).onclick = () => modelList(id, mode);
  // With Buy picked, the list opens on the same tabs as the 3D homes.
  const buying = () => filtered !== places && filtered.every((p) => p.kind === "Buy");
  const browse = () => (buying() ? modelList("ready", "sale") : list(filtered));
  el("#backQueue").onclick = () => {
    modelList(tab, mode);
    if (previousQuery) {
      search.value = previousQuery;
      render();
    }
    panel.scrollTop = scroll;
  };
  function list(items: Place[], asQueue = false) {
    queue = asQueue;
    el("#queue").hidden = !queue;
    // Browsing changes the panel only. Keep the current camera pose and
    // active site until a destination is chosen.
    atlas.classList.remove("selected");
    subset = items;
    search.value = "";
    detail.hidden = true;
    panel.hidden = results.hidden = false;
    panel.scrollTop = 0;
    render();
  }
  search.oninput = render;
  el("#browse").onclick = browse;
  // Map search: open the list on every matching property.
  find.oninput = () => {
    if (panel.hidden || !detail.hidden || queue || subset !== filtered) {
      leaveArea();
      list(filtered);
    }
    search.value = find.value;
    render();
  };
  find.onkeydown = (e) => {
    if (e.key === "Enter") el<HTMLButtonElement>("#rows button")?.click();
  };
  // On phones the bar is an icon; tapping it opens the list with its search box.
  el("#find").onclick = () => {
    if (getComputedStyle(find).display !== "none") return;
    list(filtered);
    search.focus();
  };
  el("#home").onclick = () => {
    leaveArea();
    if (!selected) map?.reset();
    close();
  };
  el("#close").onclick = dismiss;
  el("#plus").onclick = () => map?.zoom(0.7);
  el("#minus").onclick = () => map?.zoom(1 / 0.7);
  window.addEventListener("keydown", (e) => {
    if (!gallery.open && e.key === "Escape" && !el("#destinations").matches(":popover-open")) dismiss();
  });
  const filters = document.querySelectorAll<HTMLButtonElement>("#filters button");
  filters.forEach(
    (button) =>
      (button.onclick = () => {
        filters.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
        filtered = places.filter((p) => button.textContent === "All" || p.kind === button.textContent);
        count();
        map?.filter(filtered);
        if (button.textContent !== "Buy") mode = "models";
        if (button.textContent === "Buy") modelList("ready", "sale");
        else if (!panel.hidden) origin ? localList() : list(filtered);
      }),
  );
  window.addEventListener("hashchange", () => {
    const target = places.find((p) => p.id === location.hash.slice(1));
    if (target) {
      select(target);
    } else close();
  });
  count();
  try {
    const { engine } = await import("./engine");
    map = await engine(
      el("canvas"),
      places,
      el("#pins"),
      (items) => (items.length === 1 ? select(items[0]) : list(items)),
      status,
    );
    map.filter(filtered);
    status("");
    const initial = pending || places.find((p) => p.id === location.hash.slice(1));
    if (initial) {
      select(initial);
    }
  } catch (error) {
    console.error(error);
    status("3D unavailable · Browse the property list");
    el("#controls").hidden = true;
    list(filtered);
  }
}
