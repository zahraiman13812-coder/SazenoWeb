import { readFileSync, writeFileSync } from "node:fs";
import { MeshoptSimplifier as simplify } from "meshoptimizer";
await simplify.ready;
const [gltf, bin] = process.argv.slice(2);
const s = JSON.parse(readFileSync(gltf)),
  bytes = readFileSync(bin);
function values(i) {
  const a = s.accessors[i],
    v = s.bufferViews[a.bufferView],
    T = { 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[
      a.componentType
    ];
  const width = a.type === "VEC3" ? 3 : 1;
  const offset = (v.byteOffset || 0) + (a.byteOffset || 0);
  const data = new T(
    bytes.buffer,
    bytes.byteOffset + offset,
    v.byteLength / T.BYTES_PER_ELEMENT -
      (a.byteOffset || 0) / T.BYTES_PER_ELEMENT,
  );
  const stride = v.byteStride ? v.byteStride / T.BYTES_PER_ELEMENT : width;
  return T.from(
    { length: width * a.count },
    (_, j) => data[Math.floor(j / width) * stride + (j % width)],
  );
}
const positions = [],
  normals = [],
  indices = [];
for (const p of s.meshes[0].primitives) {
  if ([0, 3, 20].includes(p.material)) continue;
  const pos = values(p.attributes.POSITION),
    norm = values(p.attributes.NORMAL);
  let idx = Uint32Array.from(values(p.indices));
  if (idx.length > 2000)
    [idx] = simplify.simplify(
      idx,
      pos,
      3,
      Math.floor((idx.length * 0.26) / 3) * 3,
      0.009,
      ["Permissive"],
    );
  const offset = positions.length / 3,
    used = new Map();
  for (const k of idx) {
    if (!used.has(k)) {
      used.set(k, offset + used.size);
      for (let n = 0; n < 3; n++) {
        positions.push(pos[3 * k + n] * 0.008);
        normals.push(Math.round(norm[3 * k + n] * 127));
      }
    }
    indices.push(used.get(k));
  }
}
console.log(positions.length / 3, indices.length / 3);
const json = {
  asset: {
    version: "2.0",
    copyright:
      "Crytek 2016, Sponza via Khronos glTF-Sample-Assets. Simplified for SazenoWeb.",
  },
  scene: 0,
  scenes: [{ nodes: [0] }],
  nodes: [{ mesh: 0 }],
  meshes: [
    { primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2 }] },
  ],
  extensionsUsed: ["KHR_mesh_quantization"],
  extensionsRequired: ["KHR_mesh_quantization"],
  accessors: [],
  bufferViews: [],
};
const parts = [];
let length = 0;
function chunk(data, componentType, type, options = {}) {
  const b = Buffer.from(data.buffer);
  json.accessors.push({
    bufferView: parts.length / 2,
    componentType,
    type,
    count: type === "SCALAR" ? data.length : positions.length / 3,
    ...options,
  });
  json.bufferViews.push({
    buffer: 0,
    byteOffset: length,
    byteLength: b.length,
    ...(componentType === 5120 ? { byteStride: 4 } : {}),
  });
  const pad = Buffer.alloc((4 - (b.length % 4)) % 4);
  parts.push(b, pad);
  length += b.length + pad.length;
}
const min = [Infinity, Infinity, Infinity],
  max = min.map((x) => -x);
positions.forEach((v, i) => {
  min[i % 3] = Math.min(v, min[i % 3]);
  max[i % 3] = Math.max(v, max[i % 3]);
});
chunk(new Float32Array(positions), 5126, "VEC3", { min, max });
chunk(
  Int8Array.from({ length: (positions.length / 3) * 4 }, (_, i) =>
    i % 4 === 3 ? 0 : normals[i - Math.floor(i / 4)],
  ),
  5120,
  "VEC3",
  { normalized: true },
);
if (positions.length / 3 < 65535)
  chunk(new Uint16Array(indices), 5123, "SCALAR");
else chunk(new Uint32Array(indices), 5125, "SCALAR");
json.buffers = [{ byteLength: length }];
let text = JSON.stringify(json);
while (text.length % 4) text += " ";
const header = (...args) => Buffer.from(new Uint32Array(args).buffer);
writeFileSync(
  "public/atrium.glb",
  Buffer.concat([
    header(0x46546c67, 2, 28 + text.length + length, text.length, 0x4e4f534a),
    Buffer.from(text),
    header(length, 0x004e4942),
    ...parts,
  ]),
);
