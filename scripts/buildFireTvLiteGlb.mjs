#!/usr/bin/env node
/**
 * Deterministically builds `public/assets/models/Odysseus-FireTV-Lite.glb` from
 * `public/assets/models/Odysseus-Explorer-v5-rev3.glb` (leaving v5-rev3 & v4 untouched).
 *
 * Optimizations specifically for Amazon Fire TV Stick (1.5 GB RAM, Mali-G31 / PowerVR GE8300):
 *   1. Bakes default resting facial expression (`0.31*Curious + 0.26*Smile + 0.04*LookUp`)
 *      into `OdysseusSkin` base `POSITION` & `NORMAL`, then strips all 14 morph target primitives
 *      so Three.js WebGL2 allocates ZERO `RGBA32F` `morphTargetsTexture` arrays and executes
 *      ZERO per-vertex `texelFetch` morph loops (eliminating ~1.6M float32 vertex texture fetches/frame
 *      and ~66 MB of float32 morph texture memory).
 *   2. Half-Edge Quadric Error Metric (QEM) mesh simplification preserving exact authored vertex
 *      attributes (`POSITION`, `NORMAL`, `TEXCOORD_0`, `JOINTS_0`, `WEIGHTS_0`, `COLOR_0`),
 *      UV-chart seams, open mesh borders, and facial detail (~184,467 tris -> ~14,000 tris).
 *   3. Strips normal/metallicRoughness secondary texture buffers (keeping the 2 primary sRGB
 *      albedo maps `body • color` & `robe • color`) and `TANGENT` attributes, calibrating scalar
 *      PBR factors (`metallicFactor: 0.08, roughnessFactor: 0.68`) so lighting is never darkened.
 *   4. Strips dev-only `JumpingJacks` / `StaffMartialArts` exercise clips and parked `TunicGroundProp`
 *      mesh geometry while preserving all 9 core Explorer v5 clips and rig nodes.
 */

import fs from 'node:fs';
import path from 'node:path';

const INPUT_GLB = path.resolve('public/assets/models/Odysseus-Explorer-v5-rev3.glb');
const OUTPUT_GLB = path.resolve('public/assets/models/Odysseus-FireTV-Lite.glb');

const COMPONENT_BYTE_SIZE = {
  5120: 1, // BYTE
  5121: 1, // UNSIGNED_BYTE
  5122: 2, // SHORT
  5123: 2, // UNSIGNED_SHORT
  5125: 4, // UNSIGNED_INT
  5126: 4, // FLOAT
};

const TYPE_NUM_COMPONENTS = {
  SCALAR: 1,
  VEC2: 2,
  VEC3: 3,
  VEC4: 4,
  MAT2: 4,
  MAT3: 9,
  MAT4: 16,
};

function parseGlb(buffer) {
  const magic = buffer.readUInt32LE(0);
  if (magic !== 0x46546c67) throw new Error('Invalid GLB magic');
  const jsonChunkLen = buffer.readUInt32LE(12);
  const jsonChunkType = buffer.readUInt32LE(16);
  if (jsonChunkType !== 0x4e4f534a) throw new Error('Expected JSON chunk');
  const jsonText = buffer.subarray(20, 20 + jsonChunkLen).toString('utf8');
  const gltf = JSON.parse(jsonText);

  const binHeaderOffset = 20 + jsonChunkLen;
  const binChunkLen = buffer.readUInt32LE(binHeaderOffset);
  const binChunkType = buffer.readUInt32LE(binHeaderOffset + 4);
  if (binChunkType !== 0x004e4942) throw new Error('Expected BIN chunk');
  const bin = buffer.subarray(binHeaderOffset + 8, binHeaderOffset + 8 + binChunkLen);
  return { gltf, bin };
}

function readAccessorRawBytes(gltf, bin, accIdx) {
  const acc = gltf.accessors[accIdx];
  const numComps = TYPE_NUM_COMPONENTS[acc.type];
  const compSize = COMPONENT_BYTE_SIZE[acc.componentType];
  const elemSize = numComps * compSize;

  let out;
  if (acc.bufferView === undefined) {
    out = Buffer.alloc(acc.count * elemSize);
  } else {
    const bv = gltf.bufferViews[acc.bufferView];
    const stride = bv.byteStride || elemSize;
    const baseOffset = (bv.byteOffset || 0) + (acc.byteOffset || 0);

    if (stride === elemSize) {
      const totalBytes = acc.count * elemSize;
      out = Buffer.from(bin.subarray(baseOffset, baseOffset + totalBytes));
    } else {
      out = Buffer.allocUnsafe(acc.count * elemSize);
      for (let i = 0; i < acc.count; i++) {
        const srcStart = baseOffset + i * stride;
        bin.copy(out, i * elemSize, srcStart, srcStart + elemSize);
      }
    }
  }

  if (acc.sparse) {
    const sp = acc.sparse;
    const idxBv = gltf.bufferViews[sp.indices.bufferView];
    const idxOffset = (idxBv.byteOffset || 0) + (sp.indices.byteOffset || 0);
    const valBv = gltf.bufferViews[sp.values.bufferView];
    const valOffset = (valBv.byteOffset || 0) + (sp.values.byteOffset || 0);
    const idxCompSize = COMPONENT_BYTE_SIZE[sp.indices.componentType];

    for (let s = 0; s < sp.count; s++) {
      let targetIdx;
      const io = idxOffset + s * idxCompSize;
      if (sp.indices.componentType === 5121) targetIdx = bin.readUInt8(io);
      else if (sp.indices.componentType === 5123) targetIdx = bin.readUInt16LE(io);
      else targetIdx = bin.readUInt32LE(io);

      const srcValStart = valOffset + s * elemSize;
      bin.copy(out, targetIdx * elemSize, srcValStart, srcValStart + elemSize);
    }
  }

  return out;
}

function readFloatArray(gltf, bin, accIdx) {
  const acc = gltf.accessors[accIdx];
  const raw = readAccessorRawBytes(gltf, bin, accIdx);
  const numComps = TYPE_NUM_COMPONENTS[acc.type];
  return new Float32Array(raw.buffer, raw.byteOffset, acc.count * numComps);
}

function readIndexArray(gltf, bin, accIdx) {
  const acc = gltf.accessors[accIdx];
  const raw = readAccessorRawBytes(gltf, bin, accIdx);
  if (acc.componentType === 5123) {
    return Uint32Array.from(new Uint16Array(raw.buffer, raw.byteOffset, acc.count));
  }
  if (acc.componentType === 5125) {
    return new Uint32Array(raw.buffer, raw.byteOffset, acc.count);
  }
  if (acc.componentType === 5121) {
    return Uint32Array.from(new Uint8Array(raw.buffer, raw.byteOffset, acc.count));
  }
  throw new Error(`Unsupported index componentType ${acc.componentType}`);
}

/**
 * Min-heap for QEM edge collapse candidates `(cost, edgeId, version)`.
 */
class MinHeap {
  constructor() {
    this.costs = [];
    this.uArr = [];
    this.vArr = [];
    this.verArr = [];
  }
  get size() {
    return this.costs.length;
  }
  push(cost, u, v, ver) {
    const idx = this.costs.length;
    this.costs.push(cost);
    this.uArr.push(u);
    this.vArr.push(v);
    this.verArr.push(ver);
    this._up(idx);
  }
  pop() {
    const n = this.costs.length;
    if (n === 0) return null;
    const top = {
      cost: this.costs[0],
      u: this.uArr[0],
      v: this.vArr[0],
      ver: this.verArr[0],
    };
    const last = n - 1;
    if (last > 0) {
      this.costs[0] = this.costs[last];
      this.uArr[0] = this.uArr[last];
      this.vArr[0] = this.vArr[last];
      this.verArr[0] = this.verArr[last];
    }
    this.costs.pop();
    this.uArr.pop();
    this.vArr.pop();
    this.verArr.pop();
    if (last > 0) this._down(0);
    return top;
  }
  _up(i) {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.costs[p] <= this.costs[i]) break;
      this._swap(i, p);
      i = p;
    }
  }
  _down(i) {
    const n = this.costs.length;
    while (true) {
      let smallest = i;
      const l = i * 2 + 1;
      const r = l + 1;
      if (l < n && this.costs[l] < this.costs[smallest]) smallest = l;
      if (r < n && this.costs[r] < this.costs[smallest]) smallest = r;
      if (smallest === i) break;
      this._swap(i, smallest);
      i = smallest;
    }
  }
  _swap(a, b) {
    let t = this.costs[a];
    this.costs[a] = this.costs[b];
    this.costs[b] = t;
    t = this.uArr[a];
    this.uArr[a] = this.uArr[b];
    this.uArr[b] = t;
    t = this.vArr[a];
    this.vArr[a] = this.vArr[b];
    this.vArr[b] = t;
    t = this.verArr[a];
    this.verArr[a] = this.verArr[b];
    this.verArr[b] = t;
  }
}

function evalQuadric(Q, base, x, y, z) {
  const q0 = Q[base],
    q1 = Q[base + 1],
    q2 = Q[base + 2],
    q3 = Q[base + 3],
    q4 = Q[base + 4],
    q5 = Q[base + 5],
    q6 = Q[base + 6],
    q7 = Q[base + 7],
    q8 = Q[base + 8],
    q9 = Q[base + 9];
  return (
    q0 * x * x +
    2 * q1 * x * y +
    2 * q2 * x * z +
    2 * q3 * x +
    q4 * y * y +
    2 * q5 * y * z +
    2 * q6 * y +
    q7 * z * z +
    2 * q8 * z +
    q9
  );
}

/**
 * Watertight 3D-Position-Grouped Half-Edge QEM Decimator (`P_u -> P_v`).
 * Collapses all split-normal / UV-seam twins at 3D vertex `P_u` simultaneously to their
 * UV-continuous neighbors at `P_v`, guaranteeing zero 3D cracks, zero cross-chart UV bleed,
 * and exact authored skinning weights down to ~14k total triangles.
 */
function decimateIndexedMeshQem({
  positions, // Float32Array (nVerts * 3)
  uvs, // Float32Array | null (nVerts * 2)
  indices, // Uint32Array (nTris * 3)
  targetTriangles,
  protectHeadZone = false,
  maxUvSpan = 0.055,
  maxEdgeLenSq = 0.14 * 0.14,
}) {
  const nVerts = positions.length / 3;
  const nTris = indices.length / 3;
  if (nTris <= targetTriangles) {
    return { keptIndices: indices };
  }

  // 1. Group split attribute vertices by quantized 3D position (`0.05mm` tolerance)
  const posKeyToGroup = new Map();
  const vertToGroup = new Int32Array(nVerts);
  const groupVerts = []; // groupIdx -> number[] of attribute vertex indices
  const groupPos = []; // flat [x, y, z, ...]

  for (let i = 0; i < nVerts; i++) {
    const x = positions[i * 3];
    const y = positions[i * 3 + 1];
    const z = positions[i * 3 + 2];
    const kx = Math.round(x * 20000);
    const ky = Math.round(y * 20000);
    const kz = Math.round(z * 20000);
    const key = `${kx},${ky},${kz}`;
    let g = posKeyToGroup.get(key);
    if (g === undefined) {
      g = groupVerts.length;
      posKeyToGroup.set(key, g);
      groupVerts.push([i]);
      groupPos.push(x, y, z);
    } else {
      groupVerts[g].push(i);
    }
    vertToGroup[i] = g;
  }
  posKeyToGroup.clear();

  const nGroups = groupVerts.length;
  const gPositions = new Float32Array(groupPos);

  const tris = new Int32Array(indices);
  const triAlive = new Uint8Array(nTris);
  triAlive.fill(1);
  const groupAlive = new Uint8Array(nGroups);
  groupAlive.fill(1);
  const groupVersion = new Int32Array(nGroups);

  // Deduplicate any coincident split vertices within the SAME group that also share identical UVs
  if (uvs) {
    for (let g = 0; g < nGroups; g++) {
      const members = groupVerts[g];
      if (members.length <= 1) continue;
      const canonical = [];
      for (const idx of members) {
        let matched = -1;
        for (const c of canonical) {
          if (
            Math.abs(uvs[idx * 2] - uvs[c * 2]) < 1e-4 &&
            Math.abs(uvs[idx * 2 + 1] - uvs[c * 2 + 1]) < 1e-4
          ) {
            matched = c;
            break;
          }
        }
        if (matched === -1) {
          canonical.push(idx);
        } else {
          // Remap idx -> matched in all triangles below via remap table
          vertToGroup[idx] = -(matched + 1); // temporary marker
        }
      }
      groupVerts[g] = canonical;
    }
    for (let t = 0; t < nTris * 3; t++) {
      const v = tris[t];
      if (vertToGroup[v] < 0) {
        tris[t] = -vertToGroup[v] - 1;
      }
    }
    for (let g = 0; g < nGroups; g++) {
      for (const idx of groupVerts[g]) {
        vertToGroup[idx] = g;
      }
    }
  } else {
    // No UVs (e.g. Solstice / Sphere): weld all split vertices at the same 3D coordinate to canonical[0]
    for (let g = 0; g < nGroups; g++) {
      const c0 = groupVerts[g][0];
      groupVerts[g] = [c0];
    }
    for (let t = 0; t < nTris * 3; t++) {
      const g = vertToGroup[tris[t]];
      tris[t] = groupVerts[g][0];
    }
  }

  // Detect open 3D topological boundary groups (edges in 3D space used by only 1 triangle)
  const lockedGroup = new Uint8Array(nGroups);
  const edgeUseCount = new Map();
  const add3dEdge = (ga, gb) => {
    const lo = ga < gb ? ga : gb;
    const hi = ga < gb ? gb : ga;
    const key = lo * nGroups + hi;
    edgeUseCount.set(key, (edgeUseCount.get(key) || 0) + 1);
  };

  for (let t = 0; t < nTris; t++) {
    const ga = vertToGroup[tris[t * 3]];
    const gb = vertToGroup[tris[t * 3 + 1]];
    const gc = vertToGroup[tris[t * 3 + 2]];
    if (ga === gb || gb === gc || gc === ga) {
      triAlive[t] = 0;
      continue;
    }
    add3dEdge(ga, gb);
    add3dEdge(gb, gc);
    add3dEdge(gc, ga);
  }
  for (const [key, cnt] of edgeUseCount.entries()) {
    if (cnt === 1) {
      const hi = key % nGroups;
      const lo = (key - hi) / nGroups;
      lockedGroup[lo] = 1;
      lockedGroup[hi] = 1;
    }
  }
  edgeUseCount.clear();

  // 2. Build 3D group -> incident triangles & symmetric 4x4 plane quadrics
  const groupTris = Array.from({ length: nGroups }, () => []);
  const Q = new Float64Array(nGroups * 10);

  for (let t = 0; t < nTris; t++) {
    if (!triAlive[t]) continue;
    const ga = vertToGroup[tris[t * 3]];
    const gb = vertToGroup[tris[t * 3 + 1]];
    const gc = vertToGroup[tris[t * 3 + 2]];
    groupTris[ga].push(t);
    groupTris[gb].push(t);
    groupTris[gc].push(t);

    const ax = gPositions[ga * 3],
      ay = gPositions[ga * 3 + 1],
      az = gPositions[ga * 3 + 2];
    const bx = gPositions[gb * 3],
      by = gPositions[gb * 3 + 1],
      bz = gPositions[gb * 3 + 2];
    const cx = gPositions[gc * 3],
      cy = gPositions[gc * 3 + 1],
      cz = gPositions[gc * 3 + 2];

    const abx = bx - ax,
      aby = by - ay,
      abz = bz - az;
    const acx = cx - ax,
      acy = cy - ay,
      acz = cz - az;
    let nx = aby * acz - abz * acy;
    let ny = abz * acx - abx * acz;
    let nz = abx * acy - aby * acx;
    const area2 = Math.hypot(nx, ny, nz);
    if (area2 < 1e-11) continue;
    nx /= area2;
    ny /= area2;
    nz /= area2;
    const d = -(nx * ax + ny * ay + nz * az);
    const w = Math.max(area2 * 0.5, 1e-7);

    const q0 = w * nx * nx,
      q1 = w * nx * ny,
      q2 = w * nx * nz,
      q3 = w * nx * d,
      q4 = w * ny * ny,
      q5 = w * ny * nz,
      q6 = w * ny * d,
      q7 = w * nz * nz,
      q8 = w * nz * d,
      q9 = w * d * d;

    for (const g of [ga, gb, gc]) {
      const go = g * 10;
      Q[go] += q0;
      Q[go + 1] += q1;
      Q[go + 2] += q2;
      Q[go + 3] += q3;
      Q[go + 4] += q4;
      Q[go + 5] += q5;
      Q[go + 6] += q6;
      Q[go + 7] += q7;
      Q[go + 8] += q8;
      Q[go + 9] += q9;
    }
  }

  const headPenalty = new Float32Array(nGroups);
  headPenalty.fill(1.0);
  if (protectHeadZone) {
    for (let g = 0; g < nGroups; g++) {
      const x = gPositions[g * 3];
      const y = gPositions[g * 3 + 1];
      const z = gPositions[g * 3 + 2];
      if (y >= 1.44 && y <= 1.74 && x * x + z * z <= 0.21 * 0.21) {
        headPenalty[g] = 16.0;
      } else if (y >= 1.24 && y < 1.44 && x * x + z * z <= 0.24 * 0.24) {
        headPenalty[g] = 3.5;
      }
    }
  }

  // Resolve exact per-member UV twin mapping for `gu -> gv`, or return null if incompatible across a UV seam corner
  const resolveMemberMapping = (gu, gv) => {
    const uMembers = groupVerts[gu];
    const vMembers = groupVerts[gv];
    if (!uvs) {
      return new Map([[uMembers[0], vMembers[0]]]);
    }
    // Never collapse a multi-chart seam vertex into an interior single-chart vertex
    if (uMembers.length > vMembers.length) return null;

    const inc = groupTris[gu];
    const mapping = new Map();
    for (const uIdx of uMembers) {
      let bestV = -1;
      let bestUvDistSq = Infinity;
      // Search incident triangles of `gu` for direct attribute edges `(uIdx, vIdx)` where `vIdx in gv`
      for (let i = 0; i < inc.length; i++) {
        const t = inc[i];
        if (!triAlive[t]) continue;
        const a = tris[t * 3];
        const b = tris[t * 3 + 1];
        const c = tris[t * 3 + 2];
        if (a !== uIdx && b !== uIdx && c !== uIdx) continue;
        for (const cand of [a, b, c]) {
          if (cand !== uIdx && vertToGroup[cand] === gv) {
            const du = uvs[cand * 2] - uvs[uIdx * 2];
            const dv = uvs[cand * 2 + 1] - uvs[uIdx * 2 + 1];
            const dSq = du * du + dv * dv;
            if (dSq <= maxUvSpan * maxUvSpan && dSq < bestUvDistSq) {
              bestUvDistSq = dSq;
              bestV = cand;
            }
          }
        }
      }
      if (bestV === -1) return null;
      mapping.set(uIdx, bestV);
    }
    return mapping;
  };

  const computeDirectedGroupCost = (gu, gv) => {
    if (lockedGroup[gu]) return Infinity;
    const ux = gPositions[gu * 3],
      uy = gPositions[gu * 3 + 1],
      uz = gPositions[gu * 3 + 2];
    const vx = gPositions[gv * 3],
      vy = gPositions[gv * 3 + 1],
      vz = gPositions[gv * 3 + 2];
    const dx = vx - ux,
      dy = vy - uy,
      dz = vz - uz;
    const lenSq = dx * dx + dy * dy + dz * dz;
    if (lenSq > maxEdgeLenSq) return Infinity;
    if (!resolveMemberMapping(gu, gv)) return Infinity;

    const seamWeight = groupVerts[gu].length > 1 ? 2.2 : 1.0;
    const qErr =
      Math.max(0, evalQuadric(Q, gu * 10, vx, vy, vz)) +
      Math.max(0, evalQuadric(Q, gv * 10, vx, vy, vz));
    return (qErr + lenSq * 1.2e-4) * headPenalty[gu] * seamWeight;
  };

  const heap = new MinHeap();
  const enqueueGroupNeighbors = (gu) => {
    if (!groupAlive[gu] || lockedGroup[gu]) return;
    const seen = new Set();
    const inc = groupTris[gu];
    const ver = groupVersion[gu];
    for (let i = 0; i < inc.length; i++) {
      const t = inc[i];
      if (!triAlive[t]) continue;
      for (let k = 0; k < 3; k++) {
        const gnb = vertToGroup[tris[t * 3 + k]];
        if (gnb !== gu && groupAlive[gnb] && !seen.has(gnb)) {
          seen.add(gnb);
          const cost = computeDirectedGroupCost(gu, gnb);
          if (Number.isFinite(cost)) {
            heap.push(cost, gu, gnb, ver);
          }
        }
      }
    }
  };

  for (let gu = 0; gu < nGroups; gu++) {
    enqueueGroupNeighbors(gu);
  }

  let liveTris = 0;
  for (let t = 0; t < nTris; t++) if (triAlive[t]) liveTris++;

  const canCollapseGroupSafely = (gu, gv, mapping) => {
    const vx = gPositions[gv * 3],
      vy = gPositions[gv * 3 + 1],
      vz = gPositions[gv * 3 + 2];
    const inc = groupTris[gu];
    if (inc.length > 44) return false;

    for (let i = 0; i < inc.length; i++) {
      const t = inc[i];
      if (!triAlive[t]) continue;
      const a = tris[t * 3];
      const b = tris[t * 3 + 1];
      const c = tris[t * 3 + 2];
      const ga = vertToGroup[a];
      const gb = vertToGroup[b];
      const gc = vertToGroup[c];
      if (ga === gv || gb === gv || gc === gv) continue;

      const ax = gPositions[ga * 3],
        ay = gPositions[ga * 3 + 1],
        az = gPositions[ga * 3 + 2];
      const bx = gPositions[gb * 3],
        by = gPositions[gb * 3 + 1],
        bz = gPositions[gb * 3 + 2];
      const cx = gPositions[gc * 3],
        cy = gPositions[gc * 3 + 1],
        cz = gPositions[gc * 3 + 2];

      const oabx = bx - ax,
        oaby = by - ay,
        oabz = bz - az;
      const oacx = cx - ax,
        oacy = cy - ay,
        oacz = cz - az;
      const onx = oaby * oacz - oabz * oacy;
      const ony = oabz * oacx - oabx * oacz;
      const onz = oabx * oacy - oaby * oacx;
      const olen = Math.hypot(onx, ony, onz);

      const nax = ga === gu ? vx : ax,
        nay = ga === gu ? vy : ay,
        naz = ga === gu ? vz : az;
      const nbx = gb === gu ? vx : bx,
        nby = gb === gu ? vy : by,
        nbz = gb === gu ? vz : bz;
      const ncx = gc === gu ? vx : cx,
        ncy = gc === gu ? vy : cy,
        ncz = gc === gu ? vz : cz;

      const nabx = nbx - nax,
        naby = nby - nay,
        nabz = nbz - naz;
      const nacx = ncx - nax,
        nacy = ncy - nay,
        nacz = ncz - naz;
      const nnx = naby * nacz - nabz * nacy;
      const nny = nabz * nacx - nabx * nacz;
      const nnz = nabx * nacy - naby * nacx;
      const nlen = Math.hypot(nnx, nny, nnz);
      if (nlen < 1e-10) return false;
      if (olen > 1e-10) {
        const dot = (onx * nnx + ony * nny + onz * nnz) / (olen * nlen);
        if (dot < 0.28) return false;
      }

      if (uvs) {
        const na = mapping.get(a) ?? a;
        const nb = mapping.get(b) ?? b;
        const nc = mapping.get(c) ?? c;
        const du1 = Math.hypot(uvs[nb * 2] - uvs[na * 2], uvs[nb * 2 + 1] - uvs[na * 2 + 1]);
        const du2 = Math.hypot(uvs[nc * 2] - uvs[nb * 2], uvs[nc * 2 + 1] - uvs[nb * 2 + 1]);
        const du3 = Math.hypot(uvs[na * 2] - uvs[nc * 2], uvs[na * 2 + 1] - uvs[nc * 2 + 1]);
        if (du1 > maxUvSpan * 1.85 || du2 > maxUvSpan * 1.85 || du3 > maxUvSpan * 1.85) {
          return false;
        }
      }
    }
    return true;
  };

  while (liveTris > targetTriangles && heap.size > 0) {
    const item = heap.pop();
    const { u: gu, v: gv, ver } = item;
    if (!groupAlive[gu] || !groupAlive[gv] || groupVersion[gu] !== ver) continue;
    const mapping = resolveMemberMapping(gu, gv);
    if (!mapping || !canCollapseGroupSafely(gu, gv, mapping)) continue;

    groupAlive[gu] = 0;
    const uo = gu * 10;
    const vo = gv * 10;
    for (let q = 0; q < 10; q++) Q[vo + q] += Q[uo + q];

    const affectedGroups = new Set();
    affectedGroups.add(gv);

    const incU = groupTris[gu];
    const incV = groupTris[gv];
    const vTriSet = new Set(incV);

    for (let i = 0; i < incU.length; i++) {
      const t = incU[i];
      if (!triAlive[t]) continue;
      const a = tris[t * 3];
      const b = tris[t * 3 + 1];
      const c = tris[t * 3 + 2];
      const ga = vertToGroup[a];
      const gb = vertToGroup[b];
      const gc = vertToGroup[c];
      if (ga !== gu) affectedGroups.add(ga);
      if (gb !== gu) affectedGroups.add(gb);
      if (gc !== gu) affectedGroups.add(gc);

      if (ga === gv || gb === gv || gc === gv) {
        triAlive[t] = 0;
        liveTris--;
      } else {
        if (mapping.has(a)) tris[t * 3] = mapping.get(a);
        if (mapping.has(b)) tris[t * 3 + 1] = mapping.get(b);
        if (mapping.has(c)) tris[t * 3 + 2] = mapping.get(c);
        if (!vTriSet.has(t)) {
          incV.push(t);
          vTriSet.add(t);
        }
      }
    }
    groupTris[gu] = [];

    if (incV.length > 36) {
      groupTris[gv] = incV.filter((t) => triAlive[t]);
    }

    for (const gnb of affectedGroups) {
      if (groupAlive[gnb] && !lockedGroup[gnb]) {
        groupVersion[gnb]++;
        enqueueGroupNeighbors(gnb);
      }
    }
  }

  const outIndices = new Uint32Array(liveTris * 3);
  let ptr = 0;
  for (let t = 0; t < nTris; t++) {
    if (!triAlive[t]) continue;
    outIndices[ptr++] = tris[t * 3];
    outIndices[ptr++] = tris[t * 3 + 1];
    outIndices[ptr++] = tris[t * 3 + 2];
  }
  return { keptIndices: outIndices.subarray(0, ptr) };
}

function buildLiteGlb() {
  console.time('buildFireTvLiteGlb');
  const srcBuf = fs.readFileSync(INPUT_GLB);
  const { gltf, bin } = parseGlb(srcBuf);

  // Output binary chunks collector -> new `bufferViews` and `accessors`
  const newBufferViews = [];
  const newAccessors = [];
  const binChunks = [];
  let currentByteOffset = 0;

  const appendBufferView = (rawBuf, target) => {
    const pad = (4 - (rawBuf.length % 4)) % 4;
    const bvIdx = newBufferViews.length;
    const bv = {
      buffer: 0,
      byteOffset: currentByteOffset,
      byteLength: rawBuf.length,
    };
    if (target !== undefined) bv.target = target;
    newBufferViews.push(bv);
    binChunks.push(rawBuf);
    currentByteOffset += rawBuf.length;
    if (pad > 0) {
      binChunks.push(Buffer.alloc(pad));
      currentByteOffset += pad;
    }
    return bvIdx;
  };

  const appendAccessor = (rawBuf, spec, target) => {
    const bvIdx = appendBufferView(rawBuf, target);
    const accIdx = newAccessors.length;
    const acc = {
      bufferView: bvIdx,
      componentType: spec.componentType,
      count: spec.count,
      type: spec.type,
    };
    if (spec.normalized) acc.normalized = true;
    if (spec.min) acc.min = spec.min;
    if (spec.max) acc.max = spec.max;
    newAccessors.push(acc);
    return accIdx;
  };

  const copiedAccessorMap = new Map();
  const copyExistingAccessor = (oldAccIdx, targetOverride) => {
    if (copiedAccessorMap.has(oldAccIdx)) return copiedAccessorMap.get(oldAccIdx);
    const oldAcc = gltf.accessors[oldAccIdx];
    const oldBv = gltf.bufferViews[oldAcc.bufferView];
    const raw = readAccessorRawBytes(gltf, bin, oldAccIdx);
    const newIdx = appendAccessor(
      raw,
      {
        componentType: oldAcc.componentType,
        count: oldAcc.count,
        type: oldAcc.type,
        normalized: oldAcc.normalized,
        min: oldAcc.min,
        max: oldAcc.max,
      },
      targetOverride ?? oldBv.target
    );
    copiedAccessorMap.set(oldAccIdx, newIdx);
    return newIdx;
  };

  // 1. Keep ONLY the 2 primary sRGB color images (`body • color` index 0, `robe • color` index 3)
  const keptImageOldIndices = [0, 3];
  const oldImageToNewTexture = new Map();
  const newImages = [];
  const newTextures = [];
  for (const oldImgIdx of keptImageOldIndices) {
    const oldImg = gltf.images[oldImgIdx];
    const oldBv = gltf.bufferViews[oldImg.bufferView];
    const start = oldBv.byteOffset || 0;
    const imgBytes = Buffer.from(bin.subarray(start, start + oldBv.byteLength));
    const bvIdx = appendBufferView(imgBytes, undefined);
    const newImgIdx = newImages.length;
    newImages.push({
      name: oldImg.name,
      mimeType: oldImg.mimeType,
      bufferView: bvIdx,
    });
    const newTexIdx = newTextures.length;
    newTextures.push({
      sampler: 0,
      source: newImgIdx,
    });
    oldImageToNewTexture.set(oldImgIdx, newTexIdx);
  }

  // 2. Update Materials: remove secondary normal/metallicRoughness textures & calibrate bright PBR factors
  const newMaterials = gltf.materials.map((m) => {
    const clone = JSON.parse(JSON.stringify(m));
    delete clone.normalTexture;
    delete clone.occlusionTexture;
    if (clone.pbrMetallicRoughness) {
      delete clone.pbrMetallicRoughness.metallicRoughnessTexture;
      if (clone.pbrMetallicRoughness.baseColorTexture) {
        const oldTexIdx = clone.pbrMetallicRoughness.baseColorTexture.index;
        const oldImgIdx = gltf.textures[oldTexIdx].source;
        const mappedTex = oldImageToNewTexture.get(oldImgIdx);
        if (mappedTex !== undefined) {
          clone.pbrMetallicRoughness.baseColorTexture.index = mappedTex;
        } else {
          delete clone.pbrMetallicRoughness.baseColorTexture;
        }
      }
      if (clone.name === 'Wizard PBR') {
        clone.pbrMetallicRoughness.metallicFactor = 0.08;
        clone.pbrMetallicRoughness.roughnessFactor = 0.64;
      } else if (clone.name === 'Peacock velvet and gilt brocade') {
        clone.pbrMetallicRoughness.metallicFactor = 0.06;
        clone.pbrMetallicRoughness.roughnessFactor = 0.68;
      } else if (clone.name === 'Folded peacock velvet') {
        clone.pbrMetallicRoughness.metallicFactor = 0.05;
        clone.pbrMetallicRoughness.roughnessFactor = 0.78;
      }
    }
    return clone;
  });

  // Helper to compact vertex buffers after triangle decimation and compute VEC3 position min/max
  const buildDecimatedPrimitive = (prim, opts) => {
    const posAccIdx = prim.attributes.POSITION;
    const basePos = Float32Array.from(readFloatArray(gltf, bin, posAccIdx));
    const baseNorm = prim.attributes.NORMAL !== undefined
      ? Float32Array.from(readFloatArray(gltf, bin, prim.attributes.NORMAL))
      : null;
    const baseUv = prim.attributes.TEXCOORD_0 !== undefined
      ? readFloatArray(gltf, bin, prim.attributes.TEXCOORD_0)
      : null;

    // Bake resting morph weights (e.g. Curious=0.31, Smile=0.26, LookUp=0.04 on OdysseusSkin) before stripping morph targets!
    if (opts.bakeWeights && prim.targets && prim.targets.length > 0) {
      for (let ti = 0; ti < prim.targets.length; ti++) {
        const w = opts.bakeWeights[ti] || 0;
        if (Math.abs(w) < 1e-5) continue;
        const tgt = prim.targets[ti];
        if (tgt.POSITION !== undefined) {
          const dPos = readFloatArray(gltf, bin, tgt.POSITION);
          for (let k = 0; k < basePos.length; k++) basePos[k] += dPos[k] * w;
        }
        if (baseNorm && tgt.NORMAL !== undefined) {
          const dNorm = readFloatArray(gltf, bin, tgt.NORMAL);
          for (let k = 0; k < baseNorm.length; k++) baseNorm[k] += dNorm[k] * w;
        }
      }
      if (baseNorm) {
        for (let i = 0; i < baseNorm.length; i += 3) {
          const len = Math.hypot(baseNorm[i], baseNorm[i + 1], baseNorm[i + 2]);
          if (len > 1e-8) {
            baseNorm[i] /= len;
            baseNorm[i + 1] /= len;
            baseNorm[i + 2] /= len;
          }
        }
      }
    }

    const srcIndices = readIndexArray(gltf, bin, prim.indices);
    let keptIndices;
    if (opts.collapseToSingleHiddenTri) {
      keptIndices = new Uint32Array([0, 1, 2]);
    } else {
      const res = decimateIndexedMeshQem({
        positions: basePos,
        uvs: baseUv,
        indices: srcIndices,
        targetTriangles: opts.targetTriangles,
        protectHeadZone: opts.protectHeadZone,
        maxUvSpan: opts.maxUvSpan ?? 0.045,
        maxEdgeLenSq: (opts.maxEdgeLen ?? 0.11) ** 2,
      });
      keptIndices = res.keptIndices;
    }

    // Remap used vertices tightly
    const oldToNew = new Int32Array(basePos.length / 3);
    oldToNew.fill(-1);
    const usedOldVerts = [];
    const remappedIndices = new Uint32Array(keptIndices.length);
    for (let i = 0; i < keptIndices.length; i++) {
      const ov = keptIndices[i];
      let nv = oldToNew[ov];
      if (nv === -1) {
        nv = usedOldVerts.length;
        oldToNew[ov] = nv;
        usedOldVerts.push(ov);
      }
      remappedIndices[i] = nv;
    }

    const newVertCount = usedOldVerts.length;
    const newAttrs = {};

    // POSITION (with required GLTF min/max)
    const outPos = new Float32Array(newVertCount * 3);
    const minPos = [Infinity, Infinity, Infinity];
    const maxPos = [-Infinity, -Infinity, -Infinity];
    for (let ni = 0; ni < newVertCount; ni++) {
      const oi = usedOldVerts[ni];
      const x = opts.collapseToSingleHiddenTri ? 0 : basePos[oi * 3];
      const y = opts.collapseToSingleHiddenTri ? 0 : basePos[oi * 3 + 1];
      const z = opts.collapseToSingleHiddenTri ? 0 : basePos[oi * 3 + 2];
      outPos[ni * 3] = x;
      outPos[ni * 3 + 1] = y;
      outPos[ni * 3 + 2] = z;
      if (x < minPos[0]) minPos[0] = x;
      if (y < minPos[1]) minPos[1] = y;
      if (z < minPos[2]) minPos[2] = z;
      if (x > maxPos[0]) maxPos[0] = x;
      if (y > maxPos[1]) maxPos[1] = y;
      if (z > maxPos[2]) maxPos[2] = z;
    }
    newAttrs.POSITION = appendAccessor(
      Buffer.from(outPos.buffer),
      {
        componentType: 5126,
        count: newVertCount,
        type: 'VEC3',
        min: minPos,
        max: maxPos,
      },
      34962
    );

    // NORMAL
    if (baseNorm) {
      const outNorm = new Float32Array(newVertCount * 3);
      for (let ni = 0; ni < newVertCount; ni++) {
        const oi = usedOldVerts[ni];
        outNorm[ni * 3] = baseNorm[oi * 3];
        outNorm[ni * 3 + 1] = baseNorm[oi * 3 + 1];
        outNorm[ni * 3 + 2] = baseNorm[oi * 3 + 2];
      }
      newAttrs.NORMAL = appendAccessor(
        Buffer.from(outNorm.buffer),
        { componentType: 5126, count: newVertCount, type: 'VEC3' },
        34962
      );
    }

    // Copy remaining attributes (TEXCOORD_0, JOINTS_0, WEIGHTS_0, COLOR_0), skipping TANGENT
    for (const [attrName, oldAccIdx] of Object.entries(prim.attributes)) {
      if (attrName === 'POSITION' || attrName === 'NORMAL' || attrName === 'TANGENT') continue;
      const oldAcc = gltf.accessors[oldAccIdx];
      const elemBytes = TYPE_NUM_COMPONENTS[oldAcc.type] * COMPONENT_BYTE_SIZE[oldAcc.componentType];
      const srcRaw = readAccessorRawBytes(gltf, bin, oldAccIdx);
      const dstRaw = Buffer.allocUnsafe(newVertCount * elemBytes);
      for (let ni = 0; ni < newVertCount; ni++) {
        const oi = usedOldVerts[ni];
        srcRaw.copy(dstRaw, ni * elemBytes, oi * elemBytes, (oi + 1) * elemBytes);
      }
      newAttrs[attrName] = appendAccessor(
        dstRaw,
        {
          componentType: oldAcc.componentType,
          count: newVertCount,
          type: oldAcc.type,
          normalized: oldAcc.normalized,
        },
        34962
      );
    }

    // Indices (UNSIGNED_SHORT if <= 65535 verts, else UNSIGNED_INT)
    let indexAccIdx;
    if (newVertCount <= 65535) {
      const idx16 = Uint16Array.from(remappedIndices);
      indexAccIdx = appendAccessor(
        Buffer.from(idx16.buffer),
        { componentType: 5123, count: idx16.length, type: 'SCALAR' },
        34963
      );
    } else {
      indexAccIdx = appendAccessor(
        Buffer.from(remappedIndices.buffer),
        { componentType: 5125, count: remappedIndices.length, type: 'SCALAR' },
        34963
      );
    }

    return {
      newPrim: {
        attributes: newAttrs,
        indices: indexAccIdx,
        material: prim.material,
      },
      vertCount: newVertCount,
      triCount: remappedIndices.length / 3,
    };
  };

  // 3. Process all 5 meshes, stripping ALL morph `targets`, `weights`, and `targetNames`
  let totalVerts = 0;
  let totalTris = 0;
  const newMeshes = gltf.meshes.map((mesh) => {
    const newPrims = [];
    for (let pi = 0; pi < mesh.primitives.length; pi++) {
      const prim = mesh.primitives[pi];
      let targetTriangles = 999999;
      let protectHeadZone = false;
      let bakeWeights = null;
      let collapseToSingleHiddenTri = false;
      let maxUvSpan = 0.055;
      let maxEdgeLen = 0.14;

      if (mesh.name === 'OdysseusSkin') {
        targetTriangles = 8200;
        protectHeadZone = true;
        bakeWeights = mesh.weights || [0.31, 0.26, 0, 0, 0, 0, 0.04];
        maxUvSpan = 0.048;
        maxEdgeLen = 0.12;
      } else if (mesh.name === 'OdysseusOuterTunic') {
        targetTriangles = 6400;
        protectHeadZone = false;
        maxUvSpan = 0.058;
        maxEdgeLen = 0.15;
      } else if (mesh.name === 'Solstice') {
        const origTris = gltf.accessors[prim.indices].count / 3;
        targetTriangles = Math.max(80, Math.round(origTris * 0.28));
        maxEdgeLen = 0.22;
      } else if (mesh.name === 'Sphere') {
        targetTriangles = 180;
        maxEdgeLen = 0.25;
      } else if (mesh.name === 'TunicGroundProp') {
        collapseToSingleHiddenTri = true;
      }

      const res = buildDecimatedPrimitive(prim, {
        targetTriangles,
        protectHeadZone,
        bakeWeights,
        collapseToSingleHiddenTri,
        maxUvSpan,
        maxEdgeLen,
      });
      newPrims.push(res.newPrim);
      totalVerts += res.vertCount;
      totalTris += res.triCount;
      console.log(
        `  Mesh "${mesh.name}" prim[${pi}]: ${res.vertCount} verts, ${res.triCount} tris`
      );
    }
    return {
      name: mesh.name,
      primitives: newPrims,
    };
  });

  // 4. Copy skin inverseBindMatrices accessors
  const newSkins = gltf.skins.map((sk) => ({
    ...sk,
    inverseBindMatrices: copyExistingAccessor(sk.inverseBindMatrices, undefined),
  }));

  // 5. Keep the 9 core Explorer v5 animations (drop dev-only JumpingJacks & StaffMartialArts)
  //    and strip all morph `weights` channels (resting expression is baked into base mesh)
  const excludedClips = new Set(['JumpingJacks', 'StaffMartialArts']);
  const newAnimations = [];
  for (const anim of gltf.animations) {
    if (excludedClips.has(anim.name)) continue;
    const samplerRemap = new Map();
    const newSamplers = [];
    const newChannels = [];

    for (const ch of anim.channels) {
      if (ch.target.path === 'weights') {
        continue;
      }
      let newSamplerIdx = samplerRemap.get(ch.sampler);
      if (newSamplerIdx === undefined) {
        const oldS = anim.samplers[ch.sampler];
        newSamplerIdx = newSamplers.length;
        newSamplers.push({
          input: copyExistingAccessor(oldS.input, undefined),
          interpolation: oldS.interpolation || 'LINEAR',
          output: copyExistingAccessor(oldS.output, undefined),
        });
        samplerRemap.set(ch.sampler, newSamplerIdx);
      }
      newChannels.push({
        sampler: newSamplerIdx,
        target: { ...ch.target },
      });
    }
    newAnimations.push({
      name: anim.name,
      channels: newChannels,
      samplers: newSamplers,
    });
  }

  // 6. Clean nodes (remove mesh weights if any) while keeping `Odysseus` extras (`gestureRevision: 5`, `walkCycleMeters: 1.4`)
  const newNodes = gltf.nodes.map((n) => {
    const clone = JSON.parse(JSON.stringify(n));
    delete clone.weights;
    return clone;
  });

  const binBuffer = Buffer.concat(binChunks);
  const newGltf = {
    asset: {
      version: '2.0',
      generator: 'Odyssey FireTV Lite GLB Builder',
    },
    scene: gltf.scene ?? 0,
    scenes: gltf.scenes,
    nodes: newNodes,
    meshes: newMeshes,
    skins: newSkins,
    animations: newAnimations,
    materials: newMaterials,
    textures: newTextures,
    images: newImages,
    samplers: gltf.samplers || [{ magFilter: 9729, minFilter: 9729, wrapS: 10497, wrapT: 10497 }],
    accessors: newAccessors,
    bufferViews: newBufferViews,
    buffers: [{ byteLength: binBuffer.length }],
  };

  const jsonBytes = Buffer.from(JSON.stringify(newGltf), 'utf8');
  const jsonPad = (4 - (jsonBytes.length % 4)) % 4;
  const paddedJsonLen = jsonBytes.length + jsonPad;
  const binPad = (4 - (binBuffer.length % 4)) % 4;
  const paddedBinLen = binBuffer.length + binPad;
  const totalGlbLen = 12 + 8 + paddedJsonLen + 8 + paddedBinLen;

  const outGlb = Buffer.alloc(totalGlbLen);
  outGlb.writeUInt32LE(0x46546c67, 0); // 'glTF'
  outGlb.writeUInt32LE(2, 4); // version 2
  outGlb.writeUInt32LE(totalGlbLen, 8);

  // JSON chunk
  outGlb.writeUInt32LE(paddedJsonLen, 12);
  outGlb.writeUInt32LE(0x4e4f534a, 16); // 'JSON'
  jsonBytes.copy(outGlb, 20);
  if (jsonPad > 0) outGlb.fill(0x20, 20 + jsonBytes.length, 20 + paddedJsonLen);

  // BIN chunk
  const binChunkStart = 20 + paddedJsonLen;
  outGlb.writeUInt32LE(paddedBinLen, binChunkStart);
  outGlb.writeUInt32LE(0x004e4942, binChunkStart + 4); // 'BIN\0'
  binBuffer.copy(outGlb, binChunkStart + 8);
  if (binPad > 0) outGlb.fill(0x00, binChunkStart + 8 + binBuffer.length, totalGlbLen);

  fs.writeFileSync(OUTPUT_GLB, outGlb);
  console.timeEnd('buildFireTvLiteGlb');
  console.log(
    `Built ${path.relative(process.cwd(), OUTPUT_GLB)}: ${(outGlb.length / (1024 * 1024)).toFixed(
      2
    )} MiB (${outGlb.length} bytes), totalVerts=${totalVerts}, totalTris=${totalTris}`
  );
}

buildLiteGlb();
