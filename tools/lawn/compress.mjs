// Lossless Draco packing and independent glTF checks for generate.py's flat, indexed GLB.
// node compress.mjs source.glb AbbeyLawnGrass.glb check-directory
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import draco from 'draco3d';
import validator from 'gltf-validator';

const [, , source, destination, checks] = process.argv;
assert(checks, 'Pass input GLB, output GLB and report directory.');
mkdirSync(checks, { recursive: true });
mkdirSync(dirname(destination), { recursive: true });
const ext = 'KHR_draco_mesh_compression';
const width = {SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4};
const types = {5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array};
const [E, D] = await Promise.all([draco.createEncoderModule({}), draco.createDecoderModule({})]);

function parseGLB(bytes) {
  assert.equal(bytes.toString('ascii', 0, 4), 'glTF');
  assert.equal(bytes.readUInt32LE(4), 2);
  assert.equal(bytes.readUInt32LE(8), bytes.length);
  const end = 20 + bytes.readUInt32LE(12);
  const json = JSON.parse(bytes.toString('utf8', 20, end));
  const bin = bytes.subarray(end + 8);
  function view(n) {
    const v = json.bufferViews[n];
    assert(!v.byteStride && !v.buffer, 'Expected a tightly packed single-buffer GLB');
    return bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength);
  }
  function access(n) {
    const acc = json.accessors[n];
    const data = view(acc.bufferView);
    return new types[acc.componentType](data.buffer, data.byteOffset + (acc.byteOffset || 0),
      acc.count * width[acc.type]);
  }
  return { json, view, access };
}

// Keep the accessor type/count, bounds, material, names and transforms in both GLBs.
function writer(input) {
  const doc = structuredClone(input);
  doc.bufferViews = [];
  let offset = 0;
  const pieces = [];
  function add(bytes, target) {
    const data = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const id = doc.bufferViews.push({buffer: 0, byteOffset: offset, byteLength: data.length, target}) - 1;
    const pad = (-data.length) & 3;
    pieces.push(data, Buffer.alloc(pad));
    offset += data.length + pad;
    return id;
  }
  function pack() {
    doc.buffers = [{byteLength: offset}];
    const text = Buffer.from(JSON.stringify(doc));
    const json = Buffer.concat([text, Buffer.alloc((-text.length) & 3, 32)]);
    const head = Buffer.alloc(20);
    head.write('glTF');
    head.writeUInt32LE(2, 4);
    head.writeUInt32LE(28 + json.length + offset, 8);
    head.writeUInt32LE(json.length, 12);
    head.write('JSON', 16);
    const chunk = Buffer.alloc(8);
    chunk.writeUInt32LE(offset, 0);
    chunk.write('BIN\0', 4);
    return Buffer.concat([head, json, chunk, ...pieces]);
  }
  return {doc, add, pack};
}

function compress(input) {
  const {doc, add, pack} = writer(input.json);
  doc.extensionsUsed = doc.extensionsRequired = [ext];
  for (const a of doc.accessors) {
    delete a.bufferView;
    delete a.byteOffset;
  }
  for (const {primitives} of doc.meshes) {
    const [p] = primitives;
    assert.equal(primitives.length, 1);
    const builder = new E.MeshBuilder(), encoder = new E.Encoder();
    const mesh = new E.Mesh(), bytes = new E.DracoInt8Array();
    try {
      const indices = Uint32Array.from(input.access(p.indices));
      builder.AddFacesToMesh(mesh, indices.length / 3, indices);
      const ids = {};
      for (const [key, index] of Object.entries(p.attributes)) {
        const a = doc.accessors[index];
        const kind = key.startsWith('TEXCOORD_') ? E.TEX_COORD : key === 'COLOR_0' ? E.COLOR : E[key];
        const method = a.componentType === 5121 ? 'AddUInt8Attribute' : 'AddFloatAttribute';
        const id = builder[method](mesh, kind, a.count, width[a.type], input.access(index));
        assert(id >= 0);
        ids[key] = id;
        if (a.normalized) assert(builder.SetNormalizedFlagForAttribute(mesh, id, true));
      }
      // No attribute quantization. Sequential connectivity preserves the source vertex
      // order, allowing byte-for-byte verification of contact attributes and indices.
      encoder.SetEncodingMethod(E.MESH_SEQUENTIAL_ENCODING);
      encoder.SetSpeedOptions(3, 5);
      const length = encoder.EncodeMeshToDracoBuffer(mesh, bytes);
      assert(length > 0, 'Draco encode failed');
      const encoded = Buffer.alloc(length);
      for (let i = 0; i < length; ++i) encoded[i] = bytes.GetValue(i);
      p.extensions = {[ext]: {bufferView: add(encoded), attributes: ids}};
    } finally {
      for (const x of [bytes, mesh, encoder, builder]) E.destroy(x);
    }
  }
  return pack();
}

function decompress(input) {
  const {doc, add, pack} = writer(input.json);
  delete doc.extensionsUsed;
  delete doc.extensionsRequired;
  for (const {primitives: [p]} of doc.meshes) {
    const stream = p.extensions[ext];
    const compressed = input.view(stream.bufferView);
    delete p.extensions;
    const decoder = new D.Decoder(), mesh = new D.Mesh(), face = new D.DracoInt32Array();
    try {
      const status = decoder.DecodeArrayToMesh(new Int8Array(compressed), compressed.length, mesh);
      assert(status.ok(), status.error_msg());
      const idx = doc.accessors[p.indices];
      assert.equal(idx.count, mesh.num_faces() * 3);
      const indices = new types[idx.componentType](idx.count);
      for (let i = 0; i < mesh.num_faces(); ++i) {
        assert(decoder.GetFaceFromMesh(mesh, i, face));
        for (let j = 0; j < 3; ++j) indices[3 * i + j] = face.GetValue(j);
      }
      idx.bufferView = add(indices, 34963);
      for (const [key, index] of Object.entries(p.attributes)) {
        const a = doc.accessors[index];
        const attr = decoder.GetAttributeByUniqueId(mesh, stream.attributes[key]);
        assert.equal(mesh.num_points(), a.count);
        assert.equal(attr.num_components(), width[a.type]);
        const result = new types[a.componentType](a.count * width[a.type]);
        const ptr = D._malloc(result.byteLength);
        try {
          const kind = a.componentType === 5121 ? D.DT_UINT8 : D.DT_FLOAT32;
          assert(decoder.GetAttributeDataArrayForAllPoints(mesh, attr, kind, result.byteLength, ptr));
          result.set(new result.constructor(D.HEAPU8.buffer, ptr, result.length));
        } finally {
          D._free(ptr);
        }
        a.bufferView = add(result, 34962);
      }
    } finally {
      for (const x of [face, mesh, decoder]) D.destroy(x);
    }
  }
  return pack();
}

const stats = {validator: validator.version(), validation: {}};
function report(name, data) {
  writeFileSync(join(checks, name + '.json'), JSON.stringify(data, null, 2) + '\n');
}
async function check(name, file, bytes) {
  const result = await validator.validateBytes(new Uint8Array(bytes), {
    uri: basename(file), maxIssues: 0, writeTimestamp: false
  });
  report('validation-' + name, result);
  const {numErrors, numWarnings, numInfos, numHints} = result.issues;
  stats.validation[name] = {bytes: bytes.length, numErrors, numWarnings, numInfos, numHints};
  assert.equal(numErrors + numWarnings, 0, JSON.stringify(
    result.issues.messages.filter(m => m.severity <= 1).slice(0, 4)));
}

const bytes = readFileSync(source);
await check('source', source, bytes);
const original = parseGLB(bytes);
const packed = compress(original);
assert(packed.length <= 600000, 'Draco size budget exceeded');
await check('draco', destination, packed);
// Khronos validates the Draco envelope but does not expand its payload.
// Validate and compare a real decode separately, without suppressing any issues.
const raw = decompress(parseGLB(packed));
const restored = parseGLB(raw);
const decodedFile = join(checks, 'decoded.glb');
writeFileSync(decodedFile, raw);
await check('decoded', decodedFile, raw);
for (let i = 0; i < original.json.accessors.length; ++i) {
  const a = original.access(i), b = restored.access(i);
  assert(Buffer.from(a.buffer, a.byteOffset, a.byteLength)
    .equals(Buffer.from(b.buffer, b.byteOffset, b.byteLength)), 'Changed accessor ' + i);
}
stats.identicalAccessors = original.json.accessors.length;
stats.meshes = restored.json.meshes.map(({name, primitives: [p]}) => ({
  name, vertices: restored.json.accessors[p.attributes.POSITION].count,
  triangles: restored.json.accessors[p.indices].count / 3
}));
writeFileSync(destination, packed);
report('draco-stats', stats);
console.log(JSON.stringify(stats, null, 2));
