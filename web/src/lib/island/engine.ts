import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { HeightField, gridGeometry, imageryTexture, seaMaterial } from "./world";
import { buildHome, type HomeSpec } from "./villa";

export type Place = HomeSpec & {
  coords: [number, number];
  approximate: boolean;
  area: string;
  title: string;
  model: string | null;
  kind: string;
  bedrooms: string;
  href: string;
  price: string;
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
  const [meta, data] = await Promise.all(
    ["json", "bin"].map(async (ext) => {
      const response = await fetch("/island/samui-height." + ext);
      if (!response.ok) throw Error("Missing elevation data");
      return ext === "json" ? response.json() : response.arrayBuffer();
    }),
  );
  const field = new HeightField(meta, new Int16Array(data));
  const island = new T.Scene();
  island.background = new T.Color("#bcdae4");
  island.fog = new T.FogExp2(0xb2d5dd, 0.000004);
  const sun = new T.DirectionalLight(0xfff2d6, 2.6);
  sun.position.set(-4, 4, 2);
  island.add(sun, new T.HemisphereLight(0xeafaff, 0x759680, 1.45));
  const bounds = [-field.halfX, -field.halfZ, field.halfX, field.halfZ] as const;
  const terrain = gridGeometry(field, ...bounds, innerWidth <= 740 ? 48 : 29);
  const ground = new T.MeshStandardMaterial({ color: 0x60874a });
  const land = new T.Mesh(terrain, ground);
  island.add(land);
  const water = seaMaterial(field, field.depthTexture(), sun.position);
  const ocean = new T.Mesh(new T.PlaneGeometry(400000, 400000), water);
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = 0.35;
  island.add(ocean);
  const positions = new Map(
    places.map((p) => {
      const { x, z } = field.toWorld(...p.coords);
      return [p, new vec(x, Math.max(2, field.h(x, z)), z)];
    }),
  );
  const camera = new T.PerspectiveCamera(42, 1, 10, 250000);
  const orbit = new OrbitControls(camera, canvas);
  orbit.screenSpacePanning = false;
  orbit.maxPolarAngle = 1.28;
  orbit.cursor.set(0, 0, 0);
  orbit.maxTargetRadius = 14000;
  orbit.zoomToCursor = true;
  const studio = new T.Scene();
  studio.background = new T.Color(0xebe8dc);
  const light = new T.DirectionalLight(0xffefd5, 2.45);
  light.position.set(-60, 85, 45);
  light.castShadow = true;
  light.shadow.mapSize.set(2048, 2048);
  light.shadow.normalBias = 0.025;
  light.shadow.bias = -0.00015;
  const floor = new T.Mesh(new T.PlaneGeometry(3000, 3000), new T.ShadowMaterial({ opacity: 0.23 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  studio.add(light, floor, new T.HemisphereLight(0xe0f3ff, 0xcebb9d, 1.1));
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  let current: Place | undefined,
    model: T.Group | undefined,
    showing = false;
  let visible = places,
    dirty = true,
    radius = 1,
    center = new vec();
  const mobile = () => innerWidth <= 740;
  const overview = () => Math.max(33900, 32600 / camera.aspect);
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.clearViewOffset();
    if (showing) {
      const dx = mobile() ? 0 : Math.min(195, innerWidth * 0.19);
      camera.setViewOffset(
        innerWidth,
        innerHeight,
        -dx,
        mobile() ? innerHeight * 0.16 : 0,
        innerWidth,
        innerHeight,
      );
    }
    camera.updateProjectionMatrix();
    dirty = true;
  }
  function setPose(target: T.Vector3, offset: T.Vector3) {
    orbit.target.copy(target);
    camera.position.copy(target).add(offset);
    camera.lookAt(target);
    dirty = true;
  }
  function fit() {
    resize();
    const distance =
      (radius * 1.12) / Math.tan(T.MathUtils.degToRad(21)) / Math.min(1, mobile() ? camera.aspect : 0.96);
    orbit.minDistance = radius * 0.65;
    orbit.maxDistance = distance * 2;
    setPose(center, new vec(0.54, 0.66, 1).setLength(distance));
    orbit.update();
  }
  let flight: undefined | { start: number; from: T.Vector3; offset: T.Vector3; end: T.Vector3 };
  function reset() {
    flight = undefined;
    current = undefined;
    showing = false;
    if (model) {
      studio.remove(model);
      if (model.userData.generated) model.userData.pad?.dispose();
      else disposeModel(model);
      model = undefined;
    }
    renderer.shadowMap.enabled = false;
    camera.near = 10;
    camera.far = 250000;
    resize();
    orbit.enabled = orbit.enablePan = orbit.zoomToCursor = true;
    orbit.minDistance = 1350;
    orbit.maxDistance = overview() * 1.45;
    setPose(new vec(mobile() ? 0 : -1600, 0, -900), new vec(-0.12, 1, 0.96).setLength(overview()));
    orbit.update();
    pins.hidden = false;
  }
  function disposeModel(group: T.Group) {
    group.traverse((obj) => {
      if (!(obj instanceof T.Mesh)) return;
      obj.geometry.dispose();
      for (const m of [obj.material].flat()) {
        for (const t of Object.values(m)) if (t instanceof T.Texture) t.dispose();
        m.dispose();
      }
    });
  }
  function display(group: T.Group) {
    if (model) studio.remove(model);
    model = group;
    if (!studio.environment) {
      const generator = new T.PMREMGenerator(renderer);
      const room = new RoomEnvironment();
      studio.environment = generator.fromScene(room).texture;
      studio.environmentIntensity = 0.48;
      room.dispose();
      generator.dispose();
    }
    const box = new T.Box3().setFromObject(group);
    center = box.getCenter(new vec());
    radius = box.getSize(new vec()).length() / 2;
    floor.position.y = box.min.y - 0.01;
    const span = radius * 1.25;
    light.position.copy(center).add(new vec(-0.7, 1, 0.5).multiplyScalar(span * 3));
    light.target.position.copy(center);
    studio.add(light.target);
    Object.assign(light.shadow.camera, { left: -span, right: span, top: span, bottom: -span, far: span * 7 });
    light.shadow.camera.updateProjectionMatrix();
    renderer.shadowMap.enabled = renderer.shadowMap.needsUpdate = true;
    studio.add(group);
    showing = true;
    orbit.enabled = true;
    orbit.enablePan = orbit.zoomToCursor = false;
    camera.near = 0.1;
    camera.far = 5000;
    fit();
    if (!reduced)
      canvas.animate(
        [
          { opacity: 0.1, transform: "scale(.84)" },
          { opacity: 1, transform: "scale(1)" },
        ],
        { duration: 550, easing: "ease-out" },
      );
  }
  function enter(p: Place) {
    const illustration = buildHome(p);
    illustration.userData.generated = true;
    display(illustration);
    if (p.model)
      import("three/addons/loaders/GLTFLoader.js")
        .then(async ({ GLTFLoader }) => {
          const { scene } = await new GLTFLoader().loadAsync(p.model!);
          if (current !== p || model !== illustration) return disposeModel(scene);
          scene.traverse((obj) => {
            if (obj instanceof T.Mesh) obj.castShadow = obj.receiveShadow = true;
          });
          illustration.userData.pad?.dispose();
          display(scene);
          document.querySelector("#detail p")!.textContent = "Property model · Drag to orbit";
        })
        .catch(() => console.warn("Using illustrative model"));
  }
  function select(p: Place) {
    if (current) reset();
    restoreMap();
    current = p;
    pins.hidden = true;
    orbit.enabled = false;
    flight = {
      start: performance.now(),
      from: orbit.target.clone(),
      offset: camera.position.clone().sub(orbit.target),
      end: positions.get(p)!,
    };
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
        b.title = items.length > 1 ? items.length + " properties near " + items[0].area : items[0].title;
        b.setAttribute("aria-label", b.title);
        if (items.length > 1) b.textContent = String(items.length);
        b.onclick = () => choose(items);
        return b;
      }),
    );
  }
  reset();
  window.addEventListener("resize", () => (showing ? fit() : current ? resize() : reset()));
  let idle: number;
  orbit.addEventListener("change", () => {
    dirty = true;
    restoreMap();
    clearTimeout(idle);
    if (!current && orbit.getDistance() <= 5000) idle = window.setTimeout(refine, 450);
  });
  let last = -Infinity;
  function frame(now: number) {
    requestAnimationFrame(frame);
    if (flight) {
      const { start, from, end, offset } = flight;
      const t = reduced ? 1 : Math.min(1, (now - start) / 1650);
      const ease = t * t * (3 - 2 * t);
      setPose(
        from.clone().lerp(end, 1 - (1 - ease) ** 3),
        offset.clone().setLength(offset.length() ** (1 - ease) * 140 ** ease),
      );
      if (t === 1) {
        flight = undefined;
        enter(current!);
      }
    }
    if (!dirty && (showing || reduced || orbit.getDistance() > 9000 || now - last < 65)) return;
    if (!showing && dirty) {
      // Keep distant water and seabed distinct in the depth buffer.
      camera.near = Math.max(1, camera.position.distanceTo(orbit.target) * 0.05);
      camera.updateProjectionMatrix();
      if (!current) markers();
    }
    water.uniforms.uTime.value = now / 1000;
    renderer.render(showing ? studio : island, camera);
    last = now;
    dirty = false;
  }
  requestAnimationFrame(frame);
  async function loadMap() {
    for (const zoom of [13, 14]) {
      if (zoom === 14 && (mobile() || renderer.capabilities.maxTextureSize < 4096)) break;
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
    reset,
    filter(items: Place[]) {
      visible = items;
      dirty = true;
    },
    zoom(factor: number) {
      if (flight) return;
      camera.position.sub(orbit.target).multiplyScalar(factor).add(orbit.target);
      orbit.update();
    },
  };
}
