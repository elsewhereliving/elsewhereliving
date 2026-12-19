import type { Place, engine } from "./engine";

export async function start() {
  const el = <E extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<E>(selector)!;
  const atlas = el("#atlas"),
    panel = el("aside"),
    detail = el("#detail"),
    results = el("#results");
  const places: Place[] = JSON.parse(atlas.dataset.places!);
  const search = el<HTMLInputElement>("input");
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
    tab = "ready";
  let selected: Place | undefined;
  function close() {
    if (location.hash) history.replaceState(null, "", location.pathname);
    pending = undefined;
    if (selected) map?.reset();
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
  function select(p: Place) {
    selected = p;
    atlas.classList.add("selected");
    panel.hidden = detail.hidden = false;
    results.hidden = true;
    panel.scrollTop = 0;
    photo(el("#detail img"), p);
    el("#detail small").textContent =
      p.area + " · " + p.kind + (p.bedrooms ? " · " + p.bedrooms + " beds" : "");
    el("#detail h2").textContent = p.model || p.title;
    el("#backQueue").hidden = !queue;
    history.replaceState(null, "", "#" + encodeURIComponent(p.id));
    el("#detail strong").textContent = p.price;
    el("#detail p").textContent =
      (p.area.endsWith("(region only)")
        ? "Regional placeholder. "
        : p.approximate
          ? "Neighborhood location only. "
          : "Approximate pin. ") +
      (p.model
        ? p.type === "Condominium"
          ? "Illustrative development exterior. Building details and heights are estimates."
          : "Exterior study based on listing photos. Dimensions estimated."
        : p.type !== "Land"
          ? "Queued for 3D modeling."
          : "Satellite view.");
    el<HTMLAnchorElement>("#detail a").href = p.href;
    if (map) map.select(p);
    else {
      pending = p;
      atlas.classList.remove("selected");
    }
    el("#close").focus({ preventScroll: true });
  }
  function render() {
    const query = search.value.trim().toLowerCase();
    const matches = subset.filter((p) =>
      [p.area, p.title, p.type, p.kind, p.model].join(" ").toLowerCase().includes(query),
    );
    el("#results h2").textContent = queue ? "3D homes" : matches.length + " properties";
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
          (p.model ? "3D · " : "") + (p.type === "Condominium" ? "Condo · " : "") + p.area + " · " + p.price;
        text.append(label, p.model || p.title);
        row.append(image, text);
        row.onclick = () => select(p);
        return row;
      }),
    );
    if (!matches.length) el("#rows").textContent = "Try another name or area.";
  }
  function modelList(category: string) {
    const categories = [
      ["ready", "Villas", filtered.filter((p) => p.model && p.type !== "Condominium")],
      ["condos", "Condos", filtered.filter((p) => p.model && p.type === "Condominium")],
      ["waiting", "Queued", filtered.filter((p) => !p.model && p.type !== "Land")],
    ] as const;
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
      active[2].sort(
        (a, b) =>
          Number(a.approximate) - Number(b.approximate) ||
          a.area.localeCompare(b.area) ||
          a.title.localeCompare(b.title),
      ),
      true,
    );
  }
  el("#models").onclick = () => (places.some((p) => p.model) ? modelList("ready") : list(filtered));
  el("#ready").onclick = () => modelList("ready");
  el("#condos").onclick = () => modelList("condos");
  el("#waiting").onclick = () => modelList("waiting");
  el("#backQueue").onclick = () => modelList(tab);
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
  el("#browse").onclick = () => list(filtered);
  el("#home").onclick = () => {
    if (!selected) map?.reset();
    close();
  };
  el("#close").onclick = close;
  el("#plus").onclick = () => map?.zoom(0.7);
  el("#minus").onclick = () => map?.zoom(1 / 0.7);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
  const filters = document.querySelectorAll<HTMLButtonElement>("#filters button");
  filters.forEach(
    (button) =>
      (button.onclick = () => {
        filters.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
        filtered = places.filter((p) => button.textContent === "All" || p.kind === button.textContent);
        count();
        map?.filter(filtered);
        if (!panel.hidden) list(filtered);
      }),
  );
  window.addEventListener("hashchange", () => {
    const target = places.find((p) => p.id === location.hash.slice(1));
    if (target) {
      queue = !!target.model;
      tab = target.type === "Condominium" ? "condos" : "ready";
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
      queue = !!initial.model;
      tab = initial.type === "Condominium" ? "condos" : "ready";
      select(initial);
    }
  } catch (error) {
    console.error(error);
    status("3D unavailable · Browse the property list");
    el("#controls").hidden = true;
    list(filtered);
  }
}
