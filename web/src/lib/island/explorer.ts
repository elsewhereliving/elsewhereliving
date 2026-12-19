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
  function close() {
    pending = undefined;
    if (atlas.classList.contains("selected")) map?.reset();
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
    atlas.classList.add("selected");
    panel.hidden = detail.hidden = false;
    results.hidden = true;
    panel.scrollTop = 0;
    photo(el("#detail img"), p);
    el("#detail small").textContent =
      p.area + " · " + p.kind + (p.bedrooms ? " · " + p.bedrooms + " beds" : "");
    el("#detail h2").textContent = p.title;
    el("#detail strong").textContent = p.price;
    el("#detail p").textContent =
      (p.approximate ? "Neighborhood location only. " : "Approximate pin. ") +
      (map ? "Illustrative 3D model based on listing details." : "");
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
      [p.area, p.title, p.type, p.kind].join(" ").toLowerCase().includes(query),
    );
    el("#results h2").textContent = matches.length + " properties";
    el("#rows").replaceChildren(
      ...matches.map((p) => {
        const row = document.createElement("button"),
          image = new Image(),
          text = document.createElement("span"),
          label = document.createElement("small");
        image.loading = "lazy";
        image.alt = "";
        photo(image, p);
        label.textContent = p.area + " · " + p.price;
        text.append(label, p.title);
        row.append(image, text);
        row.onclick = () => select(p);
        return row;
      }),
    );
    if (!matches.length) el("#rows").textContent = "Try another name or area.";
  }
  function list(items: Place[]) {
    close();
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
    close();
    map?.reset();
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
    if (pending) select(pending);
  } catch (error) {
    console.error(error);
    status("3D unavailable · Browse the property list");
    el("#controls").hidden = true;
    list(filtered);
  }
}
