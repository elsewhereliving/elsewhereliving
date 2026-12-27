import { beachPlan, isNaia } from "./naia";
import { isRiva } from "./riva";
import { collection, masterplan, type Masterplan } from "./masterplans";
import { project, naia } from "./projects";
import { nomaPlots } from "./noma";
import { tour } from "./tours";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { HeightField, gridGeometry, imageryTexture, seaMaterial } from "./world";
import { site, tongKrut } from "./site";
import { designFor } from "./catalog";
import { isPhuket } from "./phuketPlans";

export type Place = {
  id: string;
  type: string;
  coords: [number, number];
  approximate: boolean;
  coastal: boolean;
  area: string;
  title: string;
  model: string | null;
  kind: string;
  bedrooms: string;
  href: string;
  price: string;
  offPlan: boolean;
  gallery?: string[];
  amenities?: string[];
  photo: string;
  original: string;
};
const vec = T.Vector3;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

export async function engine(
  canvas: HTMLCanvasElement,
  places: Place[],
  pins: HTMLElement,
  choose: (items: Place[]) => void,
  notice: (message: string) => void,
) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const region = canvas.closest<HTMLElement>("#atlas")!.dataset.region!;
  const city = region === "bangkok" || region === "dubai";
  const [meta, data] = await Promise.all(
    ["json", "bin"].map(async (ext) => {
      const response = await fetch("/island/" + region + "-height." + ext);
      if (!response.ok) throw Error("Missing elevation data");
      return ext === "json" ? response.json() : response.arrayBuffer();
    }),
  );
  const field = new HeightField(meta, new Int16Array(data));
  const scale = Math.max(field.halfX, field.halfZ) / 17250;
  const haze = 0.000004 / Math.max(1, scale);
  const farPlane = Math.max(250000, field.halfX * 17);
  const island = new T.Scene();
  island.background = new T.Color("#bcdae4");
  const fog = new T.FogExp2(0xbcdae4, haze);
  island.fog = fog;
  const sun = new T.DirectionalLight(0xfff2d6, 2.6);
  sun.position.set(-4, 4, 2);
  island.add(sun, new T.HemisphereLight(0xeafaff, 0x759680, 1.45));
  const bounds = [-field.halfX, -field.halfZ, field.halfX, field.halfZ] as const;
  const terrain = gridGeometry(field, ...bounds, (innerWidth <= 740 ? 48 : 29) * scale);
  const ground = new T.MeshStandardMaterial({ color: 0x60874a, envMapIntensity: 0 });
  const land = new T.Mesh(terrain, ground);
  island.add(land);
  const water = seaMaterial(field, field.depthTexture(), sun.position);
  const ocean = new T.Mesh(new T.PlaneGeometry(400000, 400000), water);
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = 0.35;
  ocean.visible = !city;
  island.add(ocean);
  const anchors = new Map<Place, T.Vector3>();
  const positions = new Map(
    places.map((p) => {
      const { x, z } = field.toWorld(...p.coords);
      const design = designFor(p.id),
        shared = project(design?.build);
      if (shared && design) {
        const anchor = new vec(x, shared.layout === naia ? 2 : field.h(x, z), z);
        anchors.set(p, anchor);
        return [
          p,
          anchor
            .clone()
            .add(new vec(shared.x, shared.y, shared.z).applyAxisAngle(new vec(0, 1, 0), design.heading)),
        ];
      }
      const base = masterplan(design?.build)?.base;
      return [p, new vec(x, tongKrut.includes(p.id) ? 2 : (base ?? Math.max(2, field.h(x, z))), z)];
    }),
  );
  // Keep both listing pins geolocated while framing the same shared model.
  function siteOrigin(p: Place) {
    const plan = masterplan(designFor(p.id)?.build);
    if (plan && anchors.has(p)) return anchors.get(p)!;
    const centre = plan?.centre;
    if (!centre) return positions.get(p)!;
    const { x, z } = field.toWorld(...centre);
    return new vec(x, field.h(x, z), z);
  }
  const camera = new T.PerspectiveCamera(42, 1, 10, 250000);
  const orbit = new OrbitControls(camera, canvas);
  orbit.screenSpacePanning = false;
  const defaultPolarLimit = 1.28;
  orbit.maxPolarAngle = defaultPolarLimit;
  orbit.cursor.set(0, 0, 0);
  orbit.maxTargetRadius = Math.hypot(field.halfX, field.halfZ);
  orbit.zoomToCursor = true;

  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.025;
  sun.shadow.bias = -0.0001;
  Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, far: 210 });
  sun.shadow.camera.updateProjectionMatrix();
  island.add(sun.target);
  const locationPin = document.getElementById("locationPin")!;
  let current: Place | undefined, local: ReturnType<typeof site> | undefined;
  let visible = places,
    dirty = true;
  const mobile = () => innerWidth <= 740;
  const overview = () => {
    if (region === "samui") return Math.max(33900, 32600 / camera.aspect);
    if (city)
      return region === "dubai"
        ? Math.max(23700, 24000 / camera.aspect)
        : Math.max(11500, 9600 / camera.aspect);
    return Math.max(field.halfZ * 2.42, (field.halfX * 2.82) / camera.aspect);
  };
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    dirty = true;
  }
  function pose(target: T.Vector3, offset: T.Vector3) {
    orbit.target.copy(target);
    camera.position.copy(target).add(offset);
    camera.lookAt(target);
    dirty = true;
  }
  type Flight = {
    start: number;
    from: T.Vector3;
    offset: T.Vector3;
    end: T.Vector3;
    finish: T.Vector3;
    returning: boolean;
    destination?: Place;
    routeLength: number;
  };
  let flight: Flight | undefined;
  function fly(end: T.Vector3, finish: T.Vector3, returning = false, destination?: Place) {
    orbit.enabled = false;
    flight = {
      start: performance.now(),
      from: orbit.target.clone(),
      offset: camera.position.clone().sub(orbit.target),
      end,
      finish,
      returning,
      destination,
      routeLength: Math.hypot(end.x - orbit.target.x, end.z - orbit.target.z),
    };
  }
  function clearSite() {
    if (local) {
      island.remove(local.group);
      local.dispose();
      local = undefined;
    }
    locationPin.hidden = true;
    current = undefined;
    flight = undefined;
    renderer.shadowMap.enabled = false;
    orbit.enabled = orbit.enablePan = orbit.zoomToCursor = true;
    pan(false);
    orbit.screenSpacePanning = false;
    orbit.cursor.set(0, 0, 0);
    orbit.maxTargetRadius = Math.hypot(field.halfX, field.halfZ);
    orbit.maxPolarAngle = defaultPolarLimit;
    orbit.minDistance = 1350;
    orbit.maxDistance = overview() * 1.45;
    pins.hidden = false;
    land.visible = true;
    camera.zoom = 1;
    camera.clearViewOffset();
    sun.target.position.set(0, 0, 0);
    sun.position.set(-4, 4, 2);
    dirty = true;
  }
  function distances(p: Place) {
    const centre = positions.get(p)!;
    return visible
      .filter((q) => q !== p)
      .map((q) => {
        const at = positions.get(q)!;
        return { place: q, metres: Math.hypot(at.x - centre.x, at.z - centre.z) };
      })
      .sort((a, b) => a.metres - b.metres);
  }
  function nearby(p: Place) {
    const centre = positions.get(p)!.clone();
    const neighbors = distances(p).filter((q) => q.metres > 25);
    const range = neighbors[Math.min(4, neighbors.length - 1)]?.metres ?? 580;
    const distance = T.MathUtils.clamp(
      (range * 3.1) / Math.min(camera.aspect, 1),
      1550,
      Math.min(4800, overview() * 0.48),
    );
    tools.hidden = true;
    fly(centre, new vec(0, 1, 0.45).setLength(distance), true);
  }
  function reset() {
    resize();
    const target =
        region === "samui"
          ? new vec(mobile() ? 0 : -1600, 0, -900)
          : new vec(0, 0, region === "phuket" ? 2400 : 0),
      offset = new vec(-0.12, 1, city ? 0.53 : 0.96).setLength(overview());
    tools.hidden = true;
    if (current) {
      fly(target, offset, true);
      return;
    }
    clearSite();
    pose(target, offset);
    orbit.update();
  }
  const tools = document.querySelector<HTMLElement>("#tour")!;
  const move = document.querySelector<HTMLButtonElement>("#move")!;
  let viewIndex = -1;
  let outlook = false;
  let cameraFloor = 0.35;
  let plotIndex = 1;
  const plotPins = document.createElement("div");
  plotPins.id = "plotPins";
  plotPins.hidden = true;
  pins.after(plotPins);
  let requestedView = -1;
  function createPlotPins(master?: Masterplan) {
    plotPins.classList.toggle("master", !!master);
    plotPins.classList.toggle("dense", isRiva(master) || isPhuket(master));
    const plots = master ? master.plots : nomaPlots;
    plotPins.replaceChildren(
      ...plots.map((plot, i) => {
        const { n } = plot;
        const button = document.createElement("button");
        button.textContent = String(n);
        button.title =
          "title" in plot ? plot.title : "Villa " + n + (n === 11 ? " · Sold in project documents" : "");
        button.setAttribute("aria-label", button.title);
        if (n === 11) button.className = "sold";
        button.onclick = () => {
          if (!current || flight) return;
          if (master) return showView(current, i);
          plotIndex = i;
          configureTour(current);
          showView(current, 0);
        };
        return button;
      }),
    );
  }
  function showView(p: Place, index: number) {
    if (current !== p || flight?.returning || (flight?.destination && flight.destination !== p)) return;
    const master = masterplan(designFor(p.id)?.build);
    if (master && index >= 0 && index < master.plots.length) {
      const to = places.find((q) => q.id === master.plots[index].id);
      if (to && p !== to) {
        requestedView = index;
        choose([to]);
        requestedView = -1;
        return;
      }
    }
    if (master && collection(master)) {
      if (index >= 0 && index < master.plots.length) plotIndex = index;
      const picker = tools.querySelector("select");
      if (picker) picker.value = index === -1 ? "" : String(plotIndex);
    }
    viewIndex = index;
    tools.querySelectorAll<HTMLButtonElement>("[data-view]").forEach((button) => {
      const i = Number(button.dataset.view);
      button.setAttribute("aria-pressed", String(i === index));
      if (button.hasAttribute("data-outlook")) {
        button.hidden = i !== index && i !== index + 1;
        if (!button.hidden) button.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    });
    const { end, finish } = closePose(p);
    fly(end, finish, false, p);
  }
  function projectPlots() {
    const design = current && designFor(current.id);
    const master = masterplan(design?.build);
    plotPins.hidden = !!flight || viewIndex !== -1 || (!master && design?.build !== "noma");
    if (plotPins.hidden || !current || !design) return;
    camera.updateMatrixWorld();
    const at = siteOrigin(current);
    const axis = new vec(0, 1, 0);
    const plots = master ? master.plots : nomaPlots;
    const screen: { x: number; y: number }[] = [];
    plots.forEach((plot, i) => {
      const point = new vec(plot.x, "y" in plot ? plot.y + 5 : 8.2, plot.z)
        .applyAxisAngle(axis, design.heading)
        .add(at)
        .project(camera);
      const button = plotPins.children[i] as HTMLButtonElement;
      button.hidden = Math.abs(point.z) > 1 || Math.abs(point.x) > 1 || Math.abs(point.y) > 1;
      let x = ((1 + point.x) * innerWidth) / 2;
      const y = ((1 - point.y) * innerHeight) / 2;
      if (master && !isRiva(master) && !isPhuket(master)) {
        for (const q of screen)
          if (Math.abs(y - q.y) < 35 && Math.abs(x - q.x) < 41) x = q.x + (x < q.x ? -42 : 42);
        screen.push({ x, y });
      }
      button.style.left = x + "px";
      button.style.top = y + "px";
    });
  }
  function pan(active: boolean) {
    move.setAttribute("aria-pressed", String(active));
    orbit.mouseButtons.LEFT = active ? T.MOUSE.PAN : T.MOUSE.ROTATE;
    orbit.touches.ONE = active ? T.TOUCH.PAN : T.TOUCH.ROTATE;
  }
  move.onclick = () => pan(move.getAttribute("aria-pressed") !== "true");
  function dismissTourMenu(event: Event) {
    if (!tools.contains(event.target as Node))
      tools.querySelector(".tourMore")?.setAttribute("aria-expanded", "false");
  }
  document.addEventListener("pointerdown", dismissTourMenu);
  document.addEventListener("focusin", dismissTourMenu);
  tools.addEventListener("keydown", (event) => {
    const more = tools.querySelector<HTMLButtonElement>('.tourMore[aria-expanded="true"]');
    if (event.key === "Escape" && more) {
      event.stopPropagation();
      more.setAttribute("aria-expanded", "false");
      more.focus();
    }
  });
  function configureTour(p: Place) {
    const views = tour(p.id, p.offPlan, plotIndex);

    tools.hidden = !p.model;
    pan(false);
    const buttons = ["Full view", ...views.map((v) => v.label), ...(p.coastal ? ["Terrain"] : [])].map(
      (label, i) => {
        const button = document.createElement("button");
        button.textContent = label;
        if (views[i - 1]?.outlook && designFor(p.id)?.build === "fahsai") {
          button.dataset.outlook = "";
          button.hidden = viewIndex !== i - 1 && viewIndex !== i - 2;
        }
        button.onclick = () => showView(p, i - 1);
        return button;
      },
    );
    const build = designFor(p.id)?.build;
    if (build === "noma" || build === "fahsai" || masterplan(build)) {
      buttons[0].textContent = "Masterplan";
      buttons.forEach((button, i) => {
        button.dataset.view = String(i - 1);
        button.setAttribute("aria-pressed", String(i - 1 === viewIndex));
      });
      if (build !== "fahsai") createPlotPins(masterplan(build));
    }
    const plan = masterplan(build);
    const group = collection(plan);
    tools.classList.toggle("collection", !!group);
    if (plan && group) {
      const extra = plan === beachPlan || isRiva(plan) || build === "miraSingle" ? 1 : 0;
      const primary: HTMLElement[] = buttons.splice(0, plan.plots.length + 1 + extra);
      if (build === "casaMira") primary.push(buttons.splice(1, 1)[0]);
      if (plan.plots.length > 6) {
        const picker = document.createElement("select");
        picker.setAttribute("aria-label", "Choose a villa number");
        picker.add(new Option("Villa", ""));
        picker.options[0].disabled = true;
        plan.plots.forEach(({ n }, i) => picker.add(new Option("Villa " + n, String(i))));
        picker.value = viewIndex === -1 ? "" : String(plotIndex);
        picker.onchange = () => showView(p, Number(picker.value));
        primary.splice(1, plan.plots.length, picker);
      }
      const more = document.createElement("button"),
        actions = document.createElement("div");
      more.className = "tourMore";
      more.textContent = "•••";
      more.setAttribute("aria-label", "More villa controls");
      more.setAttribute("aria-controls", "collectionActions");
      more.setAttribute("aria-expanded", "false");
      actions.id = "collectionActions";
      const close = () => more.setAttribute("aria-expanded", "false");
      more.onclick = () =>
        more.setAttribute("aria-expanded", String(more.getAttribute("aria-expanded") !== "true"));
      actions.onclick = close;
      for (const [other, label] of group) {
        if (!isNaia(plan) || other === plan) continue;
        const sibling = places.find((q) => q.id === other.plots[0].id);
        if (!sibling) continue;
        const change = document.createElement("button");
        change.textContent = label;
        change.setAttribute("aria-label", "Switch to " + label + " villas");
        change.onclick = () => choose([sibling]);
        actions.append(change);
      }
      actions.append(...buttons, move);
      tools.replaceChildren(...primary, more, actions);
    } else tools.replaceChildren(...buttons, move);
  }
  function closePose(p: Place) {
    const design = designFor(p.id);
    const plan = masterplan(design?.build);
    const views = tour(p.id, p.offPlan, plotIndex);
    const view = views[viewIndex];
    outlook = !!view?.outlook;
    camera.zoom = outlook && mobile() ? 0.84 : 1;
    cameraFloor = view?.floor ?? 0.35;
    orbit.maxPolarAngle = view?.maxPolarAngle ?? defaultPolarLimit;
    if (design && p.coastal && viewIndex === views.length) {
      // Look outward past the home, keeping the mapped shore and ridgeline in frame.
      const at = siteOrigin(p);
      let angle = design.heading,
        nearest = Infinity;
      for (let i = 0; i < 40; i++) {
        const a = (i * Math.PI) / 20;
        const height = (r: number) => field.raw(at.x + Math.sin(a) * r, at.z + Math.cos(a) * r);
        for (let r = 45; r <= 1500; r += 45) {
          if (height(r) <= 0.5 && height(r + 90) <= 0.5 && height(r + 180) <= 0.5) {
            const score = r * (1.4 - 0.4 * Math.cos(a - design.heading));
            if (score < nearest) {
              nearest = score;
              angle = a;
            }
            break;
          }
        }
      }
      const range = Math.max(180, design.span * 2, Math.min(320, nearest * 0.68));
      const end = at.clone();
      end.y += design.target ?? 3;
      const finish = new vec(-Math.sin(angle), 0.78, -Math.cos(angle)).multiplyScalar(range);
      // Keep the sightline clear when looking downhill from behind a ridge.
      for (let i = 1; i <= 12; i++) {
        const t = i / 12;
        const rise = field.h(at.x + finish.x * t, at.z + finish.z * t) - end.y;
        finish.y = Math.max(finish.y, rise / t + range * 0.24);
      }
      if (finish.length() > 1450) finish.setLength(1450);
      return { end, finish };
    }
    if (design && view) {
      const localVector = (x: number, y: number, z: number) =>
        new vec(x, y, z).applyAxisAngle(new vec(0, 1, 0), design.heading);
      return {
        end: siteOrigin(p)
          .clone()
          .add(localVector(...view.target)),
        finish: localVector(
          ...(mobile() && view.mobileOffset ? view.mobileOffset : view.offset),
        ).multiplyScalar(
          view.outlook || (view.maxPolarAngle !== undefined && design.build === "casaMira")
            ? 1
            : mobile() && view.maxPolarAngle !== undefined && collection(plan)
              ? Math.min(1.29, 1 / camera.aspect)
              : mobile() &&
                  (anchors.has(p) ||
                    [
                      "porNew",
                      "taiModern",
                      "taiEarthy",
                      "taiHill",
                      "porLease",
                      "porOffice",
                      "porGarden",
                      "whiteHouse",
                      "cinemaHouse",
                      "ridge",
                      "beryl",
                      "sunrise",
                      "azul",
                      "wraparound",
                      "california",
                      "cantilever",
                      "cactusVilla",
                    ].includes(design.build) ||
                    design.build === "noma" ||
                    masterplan(design.build) ||
                    design.build === "kelingking" ||
                    design.build === "fahsai" ||
                    tongKrut.includes(p.id))
                ? 1 / Math.min(1, camera.aspect)
                : mobile() && design.build !== "development"
                  ? 1.45
                  : 1,
        ),
      };
    }
    const a = design ? design.heading + design.angle : 0;
    const dist =
      mobile() && (design?.build === "casaMira" || design?.build === "miraSingle")
        ? Math.max(innerHeight / 2.88, 116 / camera.aspect)
        : isRiva(plan)
          ? Math.max(232, (298 * innerHeight) / (mobile() ? innerWidth : innerWidth - 420))
          : isNaia(plan)
            ? Math.max(151, (166 * innerHeight) / (mobile() ? innerWidth : innerWidth - 420))
            : isPhuket(plan) && design && mobile()
              ? (design.span * 1.42) / camera.aspect
            : masterplan(design?.build) && mobile()
              ? Math.max(design!.span * 1.89, (design!.span * 1.08) / camera.aspect)
              : design
                ? (design.span * (mobile() ? 1.43 : 1.63)) / Math.min(0.94, mobile() ? camera.aspect : 1)
                : 420;
    const end = siteOrigin(p).clone();
    const offset = masterplan(design?.build)?.overviewOffset;
    if (design && offset) {
      end.add(new vec(offset[0], 0, offset[1]).applyAxisAngle(new vec(0, 1, 0), design.heading));
    }
    end.y += design ? (design.target ?? 2.5) : 0;
    return {
      end,
      finish: new vec(Math.sin(a), design ? (design.pitch ?? 0.49) : 1.56, Math.cos(a)).setLength(dist),
    };
  }
  function select(p: Place) {
    viewIndex = requestedView;
    const build = designFor(p.id)?.build,
      plan = masterplan(build);
    const initial = project(build)?.plot;
    plotIndex = plan
      ? Math.max(
          0,
          plan.plots.findIndex((plot) => plot.n === String(initial)),
        )
      : 1;
    tools.hidden = true;
    if (current === p) configureTour(p);
    restoreMap();
    const { end, finish } = closePose(p);
    if (current) {
      fly(end, finish, false, p);
    } else {
      activate(p);
      fly(end, finish);
    }
  }

  function activate(p: Place) {
    const group = collection(masterplan(designFor(p.id)?.build));
    // Keep one terrain mesh and one set of homes when changing collection.
    if (
      local &&
      current &&
      ((group && group === collection(masterplan(designFor(current.id)?.build))) ||
        (masterplan(designFor(p.id)?.build) && designFor(p.id)?.build === designFor(current.id)?.build) ||
        anchors.get(p)?.equals(anchors.get(current) ?? positions.get(current)!))
    ) {
      current = p;
      configureTour(p);
      return;
    }
    if (local) {
      island.remove(local.group);
      local.dispose();
      renderer.shadowMap.enabled = false;
    }
    current = p;
    pins.hidden = true;
    const at = siteOrigin(p);
    if (p.model && !island.environment) {
      const generator = new T.PMREMGenerator(renderer),
        room = new RoomEnvironment();
      island.environment = generator.fromScene(room).texture;
      island.environmentIntensity = 0.32;
      generator.dispose();
      room.dispose();
    }
    const build = designFor(p.id)?.build;
    const radius =
      build === "fahsai" ? 110 : anchors.has(p) ? 145 : Math.max(32, designFor(p.id)?.span ?? 32);
    Object.assign(sun.shadow.camera, {
      left: -radius,
      right: radius,
      top: radius,
      bottom: -radius,
      far: radius * 7,
    });
    sun.shadow.camera.updateProjectionMatrix();
    sun.target.position.copy(anchors.get(p) ?? (masterplan(designFor(p.id)?.build) ? at : closePose(p).end));
    // Illuminate the east-facing glass facade from the bay in the morning.
    const light =
      build === "fahsai"
          ? new vec(72, 84, 42)
          : build === "sunrise"
            ? new vec(78, 61, 43)
            : new vec(-75, 85, 46);
    sun.position.copy(sun.target.position).add(light.multiplyScalar(radius / 32));
    local = site(field, terrain, anchors.get(p) ?? at, p.id, p.coastal, () => (dirty = true));
    island.add(local.group);
    configureTour(p);
    orbit.enablePan = orbit.screenSpacePanning = !!p.model;
    orbit.zoomToCursor = !!p.model;
    orbit.cursor.copy(anchors.get(p) ?? at);
    orbit.maxTargetRadius = radius * 1.25;
    orbit.minDistance = p.model ? 3 : 165;
    orbit.maxDistance = overview() * 1.45;
  }
  // Replace the overview with local satellite detail after zooming in.
  // Reuse the same geometry so the coast and markers stay registered.
  let detailRequest = 0;
  const uv = terrain.getAttribute("uv");
  const original = new Float32Array(uv.array);
  let overviewMap: T.Texture | null = null;
  function restoreMap() {
    detailRequest++;
    if (ground.map && ground.map !== overviewMap) {
      ground.map.dispose();
      ground.map = overviewMap;
      uv.array.set(original);
      uv.needsUpdate = dirty = true;
    }
  }
  async function refine() {
    if (current || !overviewMap || orbit.getDistance() > 5000) return;
    if (ground.map !== overviewMap) return;
    const key = ++detailRequest;
    const { x, z } = orbit.target;
    const r = orbit.getDistance() * 1.2;
    try {
      const { texture } = await imageryTexture(field, x - r, z - r, x + r, z + r, r > 3000 ? 15 : 16, 4);
      if (key !== detailRequest || current) {
        texture.dispose();
        return;
      }
      // Only use a local texture when all four viewport corners fall inside.
      const corners = [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ];
      const ray = new T.Raycaster();
      const plane = new T.Plane(new vec(0, 1, 0), 0);
      for (const [u, v] of corners) {
        ray.setFromCamera(new T.Vector2(u, v), camera);
        const hit = ray.ray.intersectPlane(plane, new vec());
        if (!hit || Math.abs(hit.x - x) > r || Math.abs(hit.z - z) > r) {
          texture.dispose();
          return;
        }
      }
      const pos = terrain.getAttribute("position");
      for (let i = 0; i < uv.count; i++)
        uv.setXY(i, (pos.getX(i) - x + r) / (2 * r), 1 - (pos.getZ(i) - z + r) / (2 * r));
      uv.needsUpdate = dirty = true;
      ground.map = texture;
    } catch {
      /* Retain overview imagery. */
    }
  }
  function markers() {
    const groups: { x: number; y: number; items: Place[] }[] = [];
    camera.updateMatrixWorld();
    for (const p of visible) {
      const v = positions.get(p)!.clone().project(camera);
      const x = ((v.x + 1) * innerWidth) / 2,
        y = ((1 - v.y) * innerHeight) / 2;
      if (v.z > 1 || v.z < -1 || x < 0 || x > innerWidth || y < 0 || y > innerHeight) continue;
      const group = groups.find((g) => Math.hypot(g.x - x, g.y - y) < (mobile() ? 40 : 38));
      if (group) group.items.push(p);
      else groups.push({ x, y, items: [p] });
    }
    pins.replaceChildren(
      ...groups.map(({ x, y, items }) => {
        const b = document.createElement("button");
        b.style.left = x + "px";
        b.style.top = y + "px";
        const stays = items.filter((item) => item.kind === "Stay").length;
        b.dataset.kind = !stays ? "Buy" : stays === items.length ? "Stay" : "Mixed";
        b.title =
          items.length === 1
            ? items[0].kind + " · " + items[0].title
            : [items.length - stays && items.length - stays + " to buy", stays && stays + " to stay"]
                .filter(Boolean)
                .join(", ") +
              " near " +
              items[0].area;
        b.setAttribute("aria-label", b.title);
        if (items.length > 1) b.textContent = String(items.length);
        b.onclick = () => choose(items);
        return b;
      }),
    );
  }
  reset();
  window.addEventListener("resize", () => {
    if (!current && !canvas.closest(".nearby")) return reset();
    resize();
    if (current && !flight) {
      const { end, finish } = closePose(current);
      pose(end, finish);
      orbit.update();
    }
  });
  let idle: number;
  orbit.addEventListener("change", () => {
    if (current?.model && !flight && !masterplan(designFor(current.id)?.build)) {
      // Screen-space panning can otherwise carry the camera below ground.
      const lift = Math.max(
        0,
        (anchors.get(current)?.y ?? positions.get(current)!.y) +
          cameraFloor -
          (anchors.has(current) ? 14 : 0) -
          orbit.target.y,
      );
      orbit.target.y += lift;
      camera.position.y += lift;
    }
    dirty = true;
    restoreMap();
    clearTimeout(idle);
    if (!current && orbit.getDistance() <= 5000) idle = window.setTimeout(refine, 450);
  });
  let last = -Infinity;
  function frame(now: number) {
    requestAnimationFrame(frame);
    if (flight) {
      const { start, from, end, offset, finish, returning, destination, routeLength } = flight;
      const duration = destination
        ? 850 + Math.min(2350, 25 * Math.sqrt(routeLength))
        : returning
          ? 1550
          : 2550;
      const t = reduced ? 1 : Math.min(1, (now - start) / duration);
      const f = t * t * (3 - 2 * t);
      const dir = offset.clone().normalize().lerp(finish.clone().normalize(), f).normalize();
      const distance = offset.length() ** (1 - f) * finish.length() ** f;
      const delta = dir.multiplyScalar(distance);
      let progress = returning ? f ** 4 : 1 - (1 - f) ** 4;
      if (destination) {
        // Rise before crossing the ridge and descend over the destination.
        // Coincident pins only need a change of framing, with no climb.
        progress = f * f * (3 - 2 * f);
        const lift = routeLength * 0.34 * Math.sin(Math.PI * f);
        delta.y += lift;
        if (f >= 0.5 && current !== destination) activate(destination);
      }
      pose(from.clone().lerp(end, progress), delta);
      if (t === 1) {
        flight = undefined;
        if (returning) clearSite();
        orbit.enabled = true;
        orbit.update();
      }
    }
    const distance = orbit.getDistance();
    if (!dirty && (current || reduced || distance > 9000 || now - last < 65)) return;
    if (current && local) {
      const close = current.model ? 1 - T.MathUtils.smoothstep(distance, 110, 560) : 0;
      const dx = mobile() ? 0 : Math.min(195, innerWidth * 0.19);
      const framing = 1 - T.MathUtils.smoothstep(distance, 450, 1800);
      camera.setViewOffset(
        innerWidth,
        innerHeight,
        -dx * framing,
        mobile()
          ? innerHeight *
              (outlook
                ? 0.085
                : masterplan(designFor(current.id)?.build) && viewIndex === -1
                  ? 0.166
                  : 0.16 * framing)
          : 0,
        innerWidth,
        innerHeight,
      );
      const coastView =
        outlook || (designFor(current.id)?.build === "casaMira" && orbit.maxPolarAngle > defaultPolarLimit);
      fog.density =
        haze +
        close *
          (coastView
            ? 0.00006
            : current.coastal
              ? 0.00022
              : (mobile() ? 0.0039 : 0.0053) * Math.min(1, 38 / (designFor(current.id)?.span ?? 38)));
      locationPin.hidden = !!current.model || !!flight;
      if (!locationPin.hidden) {
        locationPin.dataset.kind = current.kind;
        locationPin.style.left = innerWidth / 2 + dx * framing + "px";
        locationPin.style.top = innerHeight * (mobile() ? 0.5 - 0.16 * framing : 0.5) + "px";
      }
      sun.intensity = 2.6 - close * 0.92;
      // Large developments use light fog, so keep the ridgeline behind them.
      land.visible =
        coastView || current.coastal || current.type === "Condominium" || !current.model || distance > 145;
      local.show(distance < 1600);
      if (current.model && distance < 1600 && !renderer.shadowMap.enabled) {
        renderer.shadowMap.enabled = renderer.shadowMap.needsUpdate = true;
      }
    } else {
      fog.density = haze;
      sun.intensity = 2.6;
    }
    camera.near = Math.max(0.12, distance * 0.017);
    camera.far = land.visible ? farPlane : 1400;
    camera.updateProjectionMatrix();
    if (!current && dirty) markers();
    if (!plotPins.hidden || (current && viewIndex === -1)) projectPlots();
    water.uniforms.uTime.value = now / 1000;
    renderer.render(island, camera);
    last = now;
    dirty = false;
  }
  requestAnimationFrame(frame);
  async function loadMap() {
    for (const zoom of [meta.zoom - 1, meta.zoom, meta.zoom + 1]) {
      if (zoom > meta.zoom && (mobile() || renderer.capabilities.maxTextureSize < 4096)) break;
      try {
        const { texture } = await imageryTexture(field, ...bounds, zoom, 4);
        restoreMap();
        overviewMap?.dispose();
        overviewMap = ground.map = texture;
        ground.color.set(0xffffff);
        ground.needsUpdate = dirty = true;
      } catch {
        if (!ground.map) {
          notice("Satellite imagery unavailable · Terrain view");
          setTimeout(() => notice(""), 5000);
        }
        break;
      }
    }
  }
  loadMap();
  return {
    select,
    nearby,
    distances,
    reset,
    filter(items: Place[]) {
      visible = items;
      dirty = true;
    },
    zoom(factor: number) {
      if (flight) return;
      // Zoom the landscape from a fixed terrace instead of backing through the house.
      if (current && outlook) {
        camera.zoom = T.MathUtils.clamp(camera.zoom / factor, 0.8, 4);
        dirty = true;
        return;
      }
      camera.position.sub(orbit.target).multiplyScalar(factor).add(orbit.target);
      orbit.update();
    },
  };
}
