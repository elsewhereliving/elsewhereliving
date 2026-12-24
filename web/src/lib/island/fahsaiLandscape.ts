import * as T from "three";
import { surface, finish, box } from "./architecture";

// Multi-scale leaf clusters. Use shared geometries and per-instance tints so
// the entire hillside canopy takes two draws, including the outer canopy.
const canopy = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
canopy.map = surface((x, y) => {
  const light =
    169 +
    38 * Math.sin(22 * x + 412 * y) +
    24 * Math.cos(x * 0.7 + 3 * Math.sin(y * 0.48)) +
    17 * Math.sin(x * 0.23 + y * 0.18);
  return [light, light, light];
});
const bark = finish("#594933");
const fronds = finish("#577d35");
const palette = [0x487531, 0x3c692a, 0x284e2c, 0x487041, 0x759533, 0x234934, 0x608236, 0x3d6025];
export function woodlands(g: T.Group, sites: number[][], random: () => number) {
  const shape = new T.IcosahedronGeometry(1, 2);
  const v = shape.getAttribute("position"),
    colors = [];
  for (let i = 0; i < v.count; i++) {
    const p = new T.Vector3().fromBufferAttribute(v, i);
    const n = Math.sin(p.x * 73 + p.y * 139 + p.z * 51);
    const light = (0.71 + 0.36 * p.y) * (0.86 + 0.21 * n);
    colors.push(light, light, light);
    p.multiplyScalar(0.92 + 0.16 * n);
    v.setXYZ(i, p.x, p.y, p.z);
  }
  shape.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  shape.computeVertexNormals();
  const crowns = new T.InstancedMesh(shape, canopy, sites.length * 5);
  const obj = new T.Object3D();
  crowns.count = 0;
  crowns.castShadow = crowns.receiveShadow = true;
  g.add(crowns);
  const blades: number[] = [];
  for (const [x, y, z, r, heightScale = 1] of sites) {
    const tint = new T.Color(palette[Math.floor(random() * palette.length)]);
    const h = r * (0.55 + random() * 0.6);
    for (let i = 0; i < 5; i++) {
      const a = i * 2.4 + x;
      const size = i === 0 ? r : r * (0.4 + random() * 0.37);
      obj.position.set(
        x + (i ? Math.cos(a) * r * 0.74 : 0),
        y + heightScale * (h + (i ? (random() - 0.5) * r : 0.12 * r)),
        z + (i ? Math.sin(a) * r * 0.74 : 0),
      );
      obj.rotation.set(0.24 * random(), a, 0.35 * random());
      obj.scale.set(size, size * heightScale * (i ? 0.84 : 1.32), size * 0.89);
      obj.updateMatrix();
      crowns.setMatrixAt(crowns.count, obj.matrix);
      crowns.setColorAt(crowns.count++, tint.clone().multiplyScalar(0.77 + 0.56 * random()));
    }
    if (r < 2.2 || random() > 0.115) continue;
    const top = y + heightScale * (h + r + 1 + random() * 3);
    box(g, bark, 0.24, top - y + 1, 0.24, x, y - 1, z);
    for (let j = 0; j < 13; j++) {
      const angle = j * 2.4 + z,
        ca = Math.cos(angle),
        sa = Math.sin(angle),
        len = 2.7 + random() * 1.7;
      const rise = 2 + random() * 3;
      function point(t: number, w: number) {
        return [
          x + ca * t * len - sa * w,
          top + Math.sqrt(heightScale) * (t * rise - t * t * 4.5 - Math.abs(w) * 0.74),
          z + sa * t * len + ca * w,
        ];
      }
      for (let k = 0; k < 11; k++) {
        const t = k / 11;
        for (const side of [-1, 1]) {
          const width = side * 0.49 * Math.sin((t + 0.045) * Math.PI);
          blades.push(
            ...point(t, 0),
            ...point(t + 0.12, width),
            ...point(t + 0.09, 0),
            ...point(t + 0.12, width),
            ...point(t + 0.2, width * 0.87),
            ...point(t + 0.09, 0),
          );
        }
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(blades, 3));
  geo.computeVertexNormals();
  const palm = new T.Mesh(geo, fronds);
  palm.castShadow = palm.receiveShadow = true;
  g.add(palm);
}
