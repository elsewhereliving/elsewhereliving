import { buildings, campus } from "./buildings";
import * as T from "three";
import { gridGeometry, HeightField, imageryTexture } from "./world";
import { designFor } from "./catalog";
import { buildHome, disposeHome } from "./villa";

// Local terrain uses the same world coordinates and elevation samples as
// the island. Grade only the building pad and ease back into the hillside.
export function site(
  field: HeightField,
  terrain: T.BufferGeometry,
  at: T.Vector3,
  id: string,
  coastal: boolean,
  redraw: () => void,
) {
  const group = new T.Group(),
    house = buildHome(id),
    design = designFor(id);
  const { x, y, z } = at;
  // Swap whole cells only. Edge vertices interpolate the original mesh,
  // so the detail patch has no cracks or overlapping satellite surfaces.
  const { nx, nz } = terrain.userData.grid;
  const sx = (field.halfX * 2) / nx,
    sz = (field.halfZ * 2) / nz;
  const ix = Math.round((x + field.halfX) / sx),
    iz = Math.round((z + field.halfZ) / sz);
  const n = Math.ceil(530 / sx);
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
  const geo = gridGeometry(field, ...bounds, sx / Math.max(8, Math.ceil(sx / 3.5)));
  const pos = geo.getAttribute("position");
  const colour = new T.Color(),
    colours = [];
  const pad = design?.pad ?? 13;
  // Keep the road just beyond Astra's entrance clear of turf and generated trees.
  // Rotate terrain samples into the development's local footprint.
  const footprint = design?.build === "development" ? campus(buildings[id]) : undefined;
  const sin = Math.sin(design?.heading ?? 0),
    cos = Math.cos(design?.heading ?? 0);
  const campusEdge = (dx: number, dz: number) =>
    footprint
      ? Math.max(
          Math.abs(dx * cos - dz * sin) - footprint[0] / 2,
          Math.abs(dx * sin + dz * cos) - footprint[1] / 2,
        )
      : Math.hypot(dx, dz) - pad;
  const frontage = id === "the-astra-samui-bophut" ? design?.heading : undefined;
  const alongDrive = (dx: number, dz: number) =>
    frontage === undefined ? 0 : dx * Math.cos(frontage) - dz * Math.sin(frontage);
  const ungraded = new T.Color(0xffffff);
  const height = (dx: number, dz: number) => {
    const h = field.h(x + dx, z + dz);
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
      house && !coastal
        ? Math.max(
            T.MathUtils.smoothstep(campusEdge(dx, dz), 1, footprint ? 7 : 26),
            T.MathUtils.smoothstep(alongDrive(dx, dz), 52, 58),
          )
        : 1;
    colour.set(0x587440).lerp(ungraded, t);
    if (house) colour.multiplyScalar(1 - (1 - t) * (0.17 + 0.08 * Math.sin(i * 178.94 + dx * dz * 0.07)));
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
  if (house && design && !coastal) {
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
