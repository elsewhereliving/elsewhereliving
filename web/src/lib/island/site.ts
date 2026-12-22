import { masterplan } from "./masterplans";
import { project, naia, riva, grade } from "./projects";
import { hillsideHeight } from "./fahsai";
import { resortHeight } from "./kelingking";
import { buildings, campus } from "./buildings";
import * as T from "three";
import { gridGeometry, HeightField, imageryTexture } from "./world";
import { designFor } from "./catalog";
import { buildHome, disposeHome } from "./villa";

// Neighbours on one continuous stretch of Tong Krut Beach.
export const tongKrut = ["thong-krut-four-villa-beachfront-estate", "taling-ngam-tong-krut-beachfront-villa"];

// Local terrain uses the same world coordinates and elevation samples as
// the island. Grade only the building pad and ease back into the hillside.
export function site(
  field: HeightField,
  terrain: T.BufferGeometry,
  at: T.Vector3,
  id: string,
  coastal: boolean,
  redraw: () => void,
  neighbour?: { id: string; at: T.Vector3 },
) {
  const group = new T.Group(),
    house = buildHome(id),
    design = designFor(id);
  const { x, y, z } = at;
  const adjacent = neighbour && buildHome(neighbour.id);
  if (adjacent && neighbour) {
    adjacent.position.copy(neighbour.at);
    group.add(adjacent);
  }
  const beachOrigin = tongKrut.includes(id) ? (id === tongKrut[0] ? at : neighbour?.at) : undefined;
  // Swap whole cells only. Edge vertices interpolate the original mesh,
  // so the detail patch has no cracks or overlapping satellite surfaces.
  const { nx, nz } = terrain.userData.grid;
  const sx = (field.halfX * 2) / nx,
    sz = (field.halfZ * 2) / nz;
  const ix = Math.round((x + field.halfX) / sx),
    iz = Math.round((z + field.halfZ) / sz);
  // Resolve the narrow driveways while keeping the detailed patch local.
  const shared = project(design?.build);
  // These sea-view homes sit inland. Retain the coast tour and plant the hillsides.
  const northHill =
    design &&
    [
      "chawengPair",
      "porNew",
      "taiModern",
      "taiEarthy",
      "taiHill",
      "porLease",
      "porOffice",
      "porGarden",
      "whiteHouse",
      "cinemaHouse",
      "california",
      "ridge",
    ].includes(design.build);
  const plantedHill = northHill || design?.build === "ivory" || design?.build === "beryl";
  const fineGrid =
    plantedHill ||
    design?.build === "azul" ||
    design?.build === "sunrise" ||
    !!shared ||
    design?.build === "fahsai" ||
    !!beachOrigin;
  const n = fineGrid ? Math.ceil(144 / sx) + 3 : Math.ceil(530 / sx);
  const left = Math.max(0, ix - n),
    right = Math.min(nx, ix + n);
  const top = Math.max(0, iz - n),
    bottom = Math.min(nz, iz + n);
  const bounds = [
    left * sx - field.halfX,
    top * sz - field.halfZ,
    right * sx - field.halfX,
    bottom * sz - field.halfZ,
  ] as const;
  const coarse = terrain.getAttribute("position");
  const index = terrain.index!;
  const rows: { start: number; indices: typeof index.array }[] = [];
  for (let j = top; j < bottom; j++) {
    const start = (j * nx + left) * 6;
    rows.push({ start, indices: index.array.slice(start, start + 6 * (right - left)) });
  }
  let active = false;
  function show(value: boolean) {
    group.visible = value;
    if (value === active) return;
    active = value;
    for (const { start, indices } of rows) {
      if (active) index.array.fill(0, start, start + indices.length);
      else index.array.set(indices, start);
      index.addUpdateRange(start, indices.length);
    }
    index.needsUpdate = true;
  }
  const geo = gridGeometry(field, ...bounds, fineGrid ? 1.25 : sx / Math.max(8, Math.ceil(sx / 3.5)));
  const pos = geo.getAttribute("position");
  const colour = new T.Color(),
    colours = [];
  const pad = design?.pad ?? 13;
  // Rotate terrain samples into the development's local footprint.
  const footprint =
    design?.build === "development" ? campus(buildings[id]) : masterplan(design?.build)?.footprint;
  const sin = Math.sin(design?.heading ?? 0),
    cos = Math.cos(design?.heading ?? 0);
  // Extend grading only on the road side of Anava, leaving the shoreline intact.
  const road = buildings[id]?.style === "anava" ? 20 : 0;
  const campusEdge = (dx: number, dz: number) =>
    footprint
      ? Math.max(
          Math.abs(dx * cos - dz * sin) - footprint[0] / 2,
          Math.abs(dx * sin + dz * cos - road / 2) - (footprint[1] + road) / 2,
        )
      : Math.hypot(dx, dz) - pad;
  // Keep the road beyond Astra’s entrance clear of turf and generated trees.
  const frontage = id === "the-astra-samui-bophut" ? design?.heading : undefined;
  const alongDrive = (dx: number, dz: number) =>
    frontage === undefined ? 0 : dx * Math.cos(frontage) - dz * Math.sin(frontage);
  const ungraded = new T.Color(0xffffff),
    sandTone = new T.Color(0xf5dfb8),
    shallows = new T.Color(0x74b9ae);
  const height = (dx: number, dz: number) => {
    const h = field.h(x + dx, z + dz);
    const master = masterplan(design?.build);
    if (master) return master.height(dx, dz, y, h);
    if (design?.build === "noma") {
      const u = dx * cos - dz * sin,
        v = dx * sin + dz * cos;
      return T.MathUtils.lerp(
        y - 0.36,
        h,
        T.MathUtils.smoothstep(Math.max(Math.abs(u) - 56, Math.abs(v) - 53), 0, 24),
      );
    }
    if (northHill) {
      const u = dx * cos - dz * sin,
        v = dx * sin + dz * cos;
      const bank = design.build === "ridge" ? 10.8 : 4.1;
      const top = ["cinemaHouse", "taiModern", "taiEarthy"].includes(design.build)
        ? 0
        : bank * T.MathUtils.smoothstep(-v, 3, 10);
      return T.MathUtils.lerp(
        y - 0.3 + top,
        h,
        T.MathUtils.smoothstep(Math.max(Math.abs(u) - 21, Math.abs(v) - 22), 0, 21),
      );
    }
    if (design?.build === "beryl") {
      const u = dx * cos - dz * sin,
        v = dx * sin + dz * cos;
      const bank = Math.min(8.3, Math.max(0, -v - 3) * 0.91);
      const edge = Math.max(Math.abs(u) - 23, Math.abs(v) - 19);
      return T.MathUtils.lerp(y - 0.32 + bank, h, T.MathUtils.smoothstep(edge, 0, 18));
    }
    if (design?.build === "azul") {
      const u = dx * cos - dz * sin,
        v = dx * sin + dz * cos;
      const bank = Math.min(7.5, Math.max(0, -v - 4) * 0.62);
      const fall = Math.max(0, v - 17) * 0.38;
      const blend = T.MathUtils.smoothstep(Math.max(Math.abs(u) - 26, Math.abs(v) - 19), 0, 19);
      return T.MathUtils.lerp(y - 0.32 + bank - fall, h, blend);
    }
    if (design?.build === "sunrise") {
      const u = dx * cos - dz * sin,
        v = dx * sin + dz * cos;
      // The approach runs below the pool. Rise behind the back wall.
      const rise = Math.min(10, Math.max(0, -v - 3) * 0.88);
      const blend = T.MathUtils.smoothstep(Math.max(Math.abs(u) - 15, Math.abs(v) - 12), 0, 18);
      return T.MathUtils.lerp(y - 0.24 + rise, h, blend);
    }
    if (design?.build === "wayoo") {
      const u = dx * cos - dz * sin,
        v = dx * sin + dz * cos;
      return T.MathUtils.lerp(
        y + Math.max(-6, Math.min(4, 1.1 - v * 0.3)),
        h,
        T.MathUtils.smoothstep(Math.max(Math.abs(u) - 25, Math.abs(v) - 16), 0, 26),
      );
    }
    if (shared) {
      const u = dx * cos - dz * sin,
        v = dx * sin + dz * cos;
      if (shared.layout === naia) {
        const beach = 1.77 - Math.max(0, v - 60) * 0.145;
        return T.MathUtils.lerp(
          Math.max(-5, beach),
          h > 0 ? h : -6,
          T.MathUtils.smoothstep(Math.max(Math.abs(u) - 43, -v - 61, v - 86), 0, 32),
        );
      }
      // Each terrace cuts into the same sloping grade as its access road.
      let raised = grade(v) - 0.32;
      for (const plot of riva) {
        const margin = Math.max(
          Math.abs(u - plot.x) - (plot.type === "spa" ? 17 : plot.type === "fitness" ? 14 : 11),
          Math.abs(v - plot.z) - 9,
        );
        raised = T.MathUtils.lerp(grade(plot.z) - 0.35, raised, T.MathUtils.smoothstep(margin, 0, 3));
      }
      return T.MathUtils.lerp(
        y + raised,
        h,
        T.MathUtils.smoothstep(Math.max(Math.abs(u) - 102, Math.abs(v) - 83), 0, 42),
      );
    }
    if (beachOrigin) {
      // One shared beach profile. The broad circular pad would otherwise
      // push the shoreline away by half the width of the four-villa plot.
      const east = x + dx - beachOrigin.x,
        south = z + dz - beachOrigin.z;
      const along = east * cos - south * sin,
        across = east * sin + south * cos;
      const shore = 24.5 - 0.085 * along;
      const blend = Math.max(
        T.MathUtils.smoothstep(Math.abs(along + 15), 58, 105),
        T.MathUtils.smoothstep(-across, 16, 83),
        T.MathUtils.smoothstep(across, 42, 73),
      );
      const sand = Math.max(-5, 1.78 - Math.max(0, across - shore + 9) * 0.16);
      return T.MathUtils.lerp(sand, h > 0 ? h : -6, blend);
    }
    if (design?.build === "fahsai") return hillsideHeight(dx * cos - dz * sin, dx * sin + dz * cos, y, h);
    if (design?.build === "kelingking")
      return resortHeight(dx * cos - dz * sin, dx * sin + dz * cos, y, h > 0 ? h : -6);
    const edge = campusEdge(dx, dz);
    const blend = T.MathUtils.smoothstep(
      edge,
      coastal && !footprint ? -3 : 0,
      coastal && design?.build !== "glasshouse" ? 12 : 30,
    );
    return T.MathUtils.lerp(y - 0.35, h > 0 ? h : -6, blend);
  };
  for (let i = 0; i < pos.count; i++) {
    const dx = pos.getX(i) - x,
      dz = pos.getZ(i) - z;
    const u = (pos.getX(i) + field.halfX) / sx,
      v = (pos.getZ(i) + field.halfZ) / sz;
    const a = T.MathUtils.clamp(Math.floor(u), 0, nx - 1),
      b = T.MathUtils.clamp(Math.floor(v), 0, nz - 1);
    const k = a + b * (nx + 1);
    const h0 = T.MathUtils.lerp(coarse.getY(k), coarse.getY(k + 1), u - a);
    const h1 = T.MathUtils.lerp(coarse.getY(k + nx + 1), coarse.getY(k + nx + 2), u - a);
    const edge = Math.min(u - left, right - u, v - top, bottom - v);
    pos.setY(
      i,
      T.MathUtils.lerp(
        T.MathUtils.lerp(h0, h1, v - b),
        house ? height(dx, dz) : pos.getY(i),
        T.MathUtils.smoothstep(edge, 0, 2),
      ),
    );
    const t =
      house && (!coastal || plantedHill)
        ? Math.max(
            T.MathUtils.smoothstep(campusEdge(dx, dz), 1, footprint ? 7 : 26),
            T.MathUtils.smoothstep(alongDrive(dx, dz), 52, 58),
          )
        : 1;
    colour.set(0x587440).lerp(ungraded, t);
    if (house) colour.multiplyScalar(1 - (1 - t) * (0.17 + 0.08 * Math.sin(i * 178.94 + dx * dz * 0.07)));
    if (beachOrigin) {
      const east = x + dx - beachOrigin.x,
        south = z + dz - beachOrigin.z;
      const across = east * sin + south * cos,
        along = east * cos - south * sin;
      const beach = across + 0.085 * along;
      const fade = T.MathUtils.smoothstep(Math.abs(along + 15), 55, 80);
      colour
        .set(0x6c873f)
        .lerp(sandTone, T.MathUtils.smoothstep(beach, 12, 16))
        .lerp(shallows, T.MathUtils.smoothstep(beach, 23, 31))
        .multiplyScalar(0.94 + 0.06 * Math.sin(i * 38.25))
        .lerp(ungraded, Math.max(fade, T.MathUtils.smoothstep(-across, 12, 26)));
    }
    if (shared?.layout === naia) {
      const u = dx * cos - dz * sin,
        v = dx * sin + dz * cos;
      colour
        .set(0x628444)
        .lerp(sandTone, T.MathUtils.smoothstep(v, 58, 61))
        .lerp(shallows, T.MathUtils.smoothstep(v, 70, 81))
        .lerp(ungraded, T.MathUtils.smoothstep(Math.max(Math.abs(u) - 40, -v - 55, v - 72), 0, 16));
    }
    colours.push(colour.r, colour.g, colour.b);
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(colours, 3));
  geo.computeVertexNormals();
  const mat = new T.MeshStandardMaterial({ color: 0x708657, vertexColors: true });
  const ground = new T.Mesh(geo, mat);
  ground.receiveShadow = true;
  group.add(ground);
  let disposed = false;
  // A mixed satellite/grass surface avoids drawing a second roof right
  // under the selected villa. Keep the terrain if the tiles are offline.
  imageryTexture(field, ...bounds, 17, 4)
    .catch(() => {
      if (disposed) throw new Error("View changed");
      return imageryTexture(field, ...bounds, 16, 4);
    })
    .then(({ texture }) => {
      if (disposed) {
        texture.dispose();
        return;
      }
      if (house && !footprint && !coastal) {
        const canvas = texture.image as HTMLCanvasElement,
          ctx = canvas.getContext("2d")!;
        const r = canvas.width / (bounds[2] - bounds[0]),
          cx = (x - bounds[0]) * r,
          cy = (z - bounds[1]) * r;
        const fade = ctx.createRadialGradient(cx, cy, (pad - 1) * r, cx, cy, (pad + 32) * r);
        fade.addColorStop(0, "#ebefdb");
        fade.addColorStop(1, "rgba(235,239,219,0)");
        ctx.save();
        if (frontage !== undefined) {
          ctx.translate(cx, cy);
          ctx.rotate(-frontage);
          ctx.beginPath();
          ctx.rect(-120 * r, -120 * r, 177 * r, 240 * r);
          ctx.clip();
          ctx.resetTransform();
        }
        ctx.fillStyle = fade;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
      }
      if (shared?.layout === naia) {
        const canvas = texture.image as HTMLCanvasElement,
          ctx = canvas.getContext("2d")!;
        const r = canvas.width / (bounds[2] - bounds[0]);
        ctx.save();
        ctx.translate((x - bounds[0]) * r, (z - bounds[1]) * r);
        ctx.rotate(-design!.heading);
        ctx.scale(r, r);
        // Fade the sand and shallows into the same satellite tiles on all sides.
        for (let k = 0; k < 22; k++) {
          ctx.fillStyle = "rgba(255,255,255,0.16)";
          ctx.fillRect(-38 - k, -52 - k, 76 + 2 * k, 125 + k * 2);
        }
        ctx.restore();
      }
      if (beachOrigin) {
        const canvas = texture.image as HTMLCanvasElement,
          ctx = canvas.getContext("2d")!;
        const r = canvas.width / (bounds[2] - bounds[0]);
        ctx.save();
        ctx.translate((beachOrigin.x - bounds[0]) * r, (beachOrigin.z - bounds[1]) * r);
        ctx.rotate(-design!.heading);
        ctx.scale(r, r);
        ctx.translate(-15, 10);
        ctx.scale(1, 0.55);
        const fade = ctx.createRadialGradient(0, 0, 56, 0, 0, 80);
        fade.addColorStop(0, "#fff");
        fade.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = fade;
        ctx.fillRect(-80, -80, 160, 160);
        ctx.restore();
      }
      mat.map = texture;
      mat.color.set(0xffffff);
      mat.needsUpdate = true;
      redraw();
    })
    .catch(() => {});
  if (house) {
    house.position.copy(at);
    group.add(house);
  }
  if (house && design && (!coastal || plantedHill)) {
    // Small instanced tree canopy and palms around the site. Leave the
    // terrace's sightline open and avoid planting over water.
    let seed = Math.floor(Math.abs(x * z));
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const dummy = new T.Object3D();
    function batch(geometry: T.BufferGeometry, count: number) {
      const items = new T.InstancedMesh(
        geometry,
        new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: !!geometry.getAttribute("color") }),
        count,
      );
      items.castShadow = items.receiveShadow = true;
      items.count = 0;
      group.add(items);
      return (tint: number) => {
        dummy.updateMatrix();
        items.setMatrixAt(items.count, dummy.matrix);
        items.setColorAt(items.count++, new T.Color(tint).multiplyScalar(0.68 + rand() * 0.52));
      };
    }
    const canopy = new T.IcosahedronGeometry(1, 3);
    const vertices = canopy.getAttribute("position");
    const tones = [];
    for (let i = 0; i < vertices.count; i++) {
      const a = new T.Vector3().fromBufferAttribute(vertices, i);
      const noise = Math.sin(a.x * 83 + a.y * 21 + a.z * 13) * 0.5 + 0.5;
      const value = (0.63 + 0.36 * a.y) * (0.55 + 0.64 * noise);
      tones.push(value, value, value);
      a.multiplyScalar(0.79 + 0.32 * noise);
      vertices.setXYZ(i, a.x, a.y, a.z);
    }
    canopy.setAttribute("color", new T.Float32BufferAttribute(tones, 3));
    canopy.computeVertexNormals();
    const crown = batch(canopy, 1600);
    const stem = batch(new T.CylinderGeometry(0.12, 0.19, 1, 7), 54);
    const frond = new T.PlaneGeometry(1, 1, 2, 9);
    const leaf = frond.getAttribute("position");
    for (let i = 0; i < leaf.count; i++) {
      const t = leaf.getY(i) + 0.5;
      leaf.setXYZ(
        i,
        leaf.getX(i) * Math.sin(t * Math.PI),
        t * 3.6 - 4.5 * t * t - Math.abs(leaf.getX(i)) * 0.52,
        t * 3.4,
      );
    }
    frond.computeVertexNormals();
    const palm = batch(frond, 54 * 15);
    for (let i = 0; i < 240; i++) {
      const a = rand() * Math.PI * 2,
        r = i < 54 ? pad + 3 + rand() * 45 : pad + 7 + rand() ** 1.6 * 108;
      const dx = Math.sin(a) * r,
        dz = Math.cos(a) * r,
        base = height(dx, dz);
      if (Math.abs(alongDrive(dx, dz) - 62) < 13) continue;
      if (base < 1 || (Math.cos(a - design.heading - design.angle) > 0.59 && r < Math.max(55, pad * 3.6)))
        continue;
      if (i < 54) {
        const h = 5 + rand() * 7;
        dummy.position.set(x + dx, base + h / 2 - 0.3, z + dz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, h + 0.6, 1);
        stem(0x927754);
        dummy.position.y = base + h;
        for (let j = 0; j < 15; j++) {
          dummy.rotation.set(rand() * 0.84 - 0.48, j * 2.4, 0, "YXZ");
          dummy.scale.setScalar(0.63 + rand() * 0.48);
          palm(j % 2 ? 0x638339 : 0x42632c);
        }
      } else {
        const size = 1.2 + rand() * 2.4;
        for (let j = 0; j < 7; j++) {
          dummy.rotation.set(0, rand() * 6, 0);
          dummy.position.set(
            x + dx + (rand() - 0.5) * size * 1.6,
            base + size * (0.3 + rand() * 0.8),
            z + dz + (rand() - 0.5) * size * 1.6,
          );
          dummy.scale.set(size * 0.81, size * 0.83, size * 0.76);
          crown(j % 2 ? 0x34592e : 0x506c30);
        }
      }
    }
  }
  return {
    group,
    show,
    dispose() {
      show(false);
      disposed = true;
      if (adjacent) {
        group.remove(adjacent);
        disposeHome(adjacent);
      }
      if (house) {
        group.remove(house);
        disposeHome(house);
      }
      mat.map?.dispose();
      group.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
          if (o instanceof T.InstancedMesh) o.dispose();
        }
      });
    },
  };
}
