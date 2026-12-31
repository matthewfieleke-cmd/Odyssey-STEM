#!/usr/bin/env node
/**
 * Deterministically builds `public/assets/models/Odysseus-Mobile-v5-rev4.glb` from
 * `public/assets/models/Odysseus-Explorer-v5-rev4.glb` (leaving desktop v5-rev4 & FireTV Lite untouched!).
 *
 * Engineered specifically for iPhone / iPad / Android GPUs (`High`, `Balanced`, `Lite` tiers):
 *   1. Bakes default warm resting expression (`0.31*Curious + 0.26*Smile + 0.04*LookUp`) into
 *      `OdysseusSkin` base `POSITION` & `NORMAL`, then strips all 14 morph target primitives
 *      and morph weight tracks -> eliminates ~66 MB of RGBA32F `morphTargetsTexture` VRAM!
 *   2. Preserves ALL 16 v5-rev4 animation clips (including `OpenDoorPush`, `OpenDoorPull`,
 *      `SitDown`, `SitIdle`, `StandUp`, all 4 idle gestures, `StaffConjure`, `TransfigureSpread`),
 *      all 61 skin joints, `SunStaff`, `SunCore`, `RightHandSocket`, `Head`, and `Odysseus.extras`.
 *   3. Simplifies high-density character meshes cleanly via `MeshoptSimplifier` (`lockBorder: true`)
 *      from ~184k tris -> ~46k tris (3.3x denser than FireTV Lite so close-up silhouettes & velvet
 *      cloak folds look rich while cutting mobile vertex shader work by ~75%).
 *   4. Encodes all embedded PBR maps (albedo + normal + metallicRoughness) to GPU-native 1024x1024
 *      KTX2 UASTC + Zstd (~8 MB total VRAM vs ~128 MB uncompressed RGBA) and Draco-compresses meshes.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import {
  KHRDracoMeshCompression,
  KHRONOS_EXTENSIONS,
  KHRTextureBasisu,
} from '@gltf-transform/extensions';
import { prune, simplify, weld } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';
import { MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import { encodeToKTX2 } from 'ktx2-encoder';

const INPUT_GLB = path.resolve('public/assets/models/Odysseus-Explorer-v5-rev4.glb');
const OUTPUT_GLB = path.resolve('public/assets/models/Odysseus-Mobile-v5-rev4.glb');

function bakeAndStripMorphTargets(doc) {
  for (const mesh of doc.getRoot().listMeshes()) {
    const weights = mesh.getWeights();
    for (const prim of mesh.listPrimitives()) {
      const targets = prim.listTargets();
      if (targets.length === 0) continue;

      const posAttr = prim.getAttribute('POSITION');
      const normAttr = prim.getAttribute('NORMAL');
      const posArr = posAttr ? new Float32Array(posAttr.getArray()) : null;
      const normArr = normAttr ? new Float32Array(normAttr.getArray()) : null;

      for (let ti = 0; ti < targets.length; ti++) {
        const w = weights[ti] ?? 0;
        if (Math.abs(w) < 1e-6) continue;
        const target = targets[ti];
        const tPos = target.getAttribute('POSITION');
        if (tPos && posArr) {
          const d = tPos.getArray();
          for (let i = 0; i < posArr.length; i++) {
            posArr[i] += d[i] * w;
          }
        }
        const tNorm = target.getAttribute('NORMAL');
        if (tNorm && normArr) {
          const d = tNorm.getArray();
          for (let i = 0; i < normArr.length; i++) {
            normArr[i] += d[i] * w;
          }
        }
      }

      if (posAttr && posArr) {
        posAttr.setArray(posArr);
      }
      if (normAttr && normArr) {
        for (let i = 0; i < normArr.length; i += 3) {
          const nx = normArr[i];
          const ny = normArr[i + 1];
          const nz = normArr[i + 2];
          const len = Math.hypot(nx, ny, nz);
          if (len > 1e-6) {
            normArr[i] = nx / len;
            normArr[i + 1] = ny / len;
            normArr[i + 2] = nz / len;
          }
        }
        normAttr.setArray(normArr);
      }

      for (const t of targets) {
        prim.removeTarget(t);
        t.dispose();
      }
    }

    mesh.setWeights([]);
    const extras = { ...(mesh.getExtras() || {}) };
    delete extras.targetNames;
    mesh.setExtras(extras);
  }

  for (const node of doc.getRoot().listNodes()) {
    node.setWeights([]);
  }

  // Strip morph-target `weights` animation channels while preserving EVERY skeletal & socket track!
  for (const anim of doc.getRoot().listAnimations()) {
    for (const ch of anim.listChannels()) {
      if (ch.getTargetPath() === 'weights') {
        ch.dispose();
      }
    }
  }
}

function collapseHiddenGroundProp(doc) {
  for (const mesh of doc.getRoot().listMeshes()) {
    if (mesh.getName() !== 'TunicGroundProp') continue;
    for (const prim of mesh.listPrimitives()) {
      // Collapse parked unused prop to a single zero-area triangle so rig/node references stay intact at 0 cost
      const pos = prim.getAttribute('POSITION');
      const idx = prim.getIndices();
      if (pos && idx) {
        idx.setArray(new Uint16Array([0, 1, 2]));
        const pArr = pos.getArray();
        const tiny = new Float32Array(pArr.length);
        pos.setArray(tiny);
      }
    }
  }
}

async function simplifyOdysseusMeshes(doc) {
  await MeshoptSimplifier.ready;
  // Weld duplicate vertices with identical attributes first, then simplify preserving UV/skin seams
  await doc.transform(weld());

  // Target ~44k total tris across OdysseusSkin + OdysseusOuterTunic + Solstice (ratio ~0.26 of 184k)
  // CRITICAL: `keepLeaves: true` preserves empty attachment socket nodes (`RightHandSocket`, etc.)!
  await doc.transform(
    simplify({
      simplifier: MeshoptSimplifier,
      ratio: 0.25,
      error: 0.0025,
      lockBorder: true,
    }),
    prune({ keepLeaves: true })
  );
}

async function encodeTexturesKtx2(doc) {
  const textures = doc.getRoot().listTextures();
  for (const tex of textures) {
    const img = tex.getImage();
    if (!img) continue;
    const slots = tex
      .getGraph()
      .listParentEdges(tex)
      .map((e) => e.getName());
    const isColor = slots.some((s) => s === 'baseColorTexture' || s === 'emissiveTexture');
    const meta = await sharp(img).metadata();
    const maxDim = Math.min(1024, Math.max(meta.width || 1024, meta.height || 1024));
    const alignedW = Math.max(4, Math.round(Math.min(meta.width || maxDim, maxDim) / 4) * 4);
    const alignedH = Math.max(4, Math.round(Math.min(meta.height || maxDim, maxDim) / 4) * 4);

    const ktx2Buf = await encodeToKTX2(img, {
      isUASTC: true,
      needSupercompression: true,
      enableRDO: true,
      rdoQualityLevel: isColor ? 1.8 : 1.4,
      uastcLDRQualityLevel: 0,
      isPerceptual: isColor,
      isSetKTX2SRGBTransferFunc: isColor,
      generateMipmap: true,
      isYFlip: false,
      imageDecoder: async (buf) => {
        const { data, info } = await sharp(buf)
          .resize(alignedW, alignedH, { fit: 'fill' })
          .ensureAlpha()
          .raw()
          .toBuffer({ resolveWithObject: true });
        return { width: info.width, height: info.height, data: new Uint8Array(data) };
      },
    });

    tex.setImage(ktx2Buf);
    tex.setMimeType('image/ktx2');
    console.log(
      `  [tex] "${tex.getName() || 'unnamed'}" (${isColor ? 'sRGB' : 'linear'} ${alignedW}x${alignedH}): ${(img.byteLength / 1024).toFixed(0)}KB -> ${(ktx2Buf.byteLength / 1024).toFixed(0)}KB KTX2`
    );
  }
  doc.createExtension(KHRTextureBasisu).setRequired(true);
}

async function main() {
  const t0 = Date.now();
  console.log(`[odysseus-mobile] Reading ${path.relative(process.cwd(), INPUT_GLB)}...`);

  const io = new NodeIO()
    .registerExtensions(KHRONOS_EXTENSIONS)
    .registerDependencies({
      'draco3d.decoder': await draco3d.createDecoderModule(),
      'draco3d.encoder': await draco3d.createEncoderModule(),
    });

  const doc = await io.read(INPUT_GLB);

  bakeAndStripMorphTargets(doc);
  collapseHiddenGroundProp(doc);
  await simplifyOdysseusMeshes(doc);
  await encodeTexturesKtx2(doc);

  doc.createExtension(KHRDracoMeshCompression).setRequired(true).setEncoderOptions({
    method: KHRDracoMeshCompression.EncoderMethod.EDGEBREAKER,
    encodeSpeed: 5,
    decodeSpeed: 5,
  });

  // Verify final geometry, animations, joints, morph targets, and all required rig attachment nodes
  let totalTris = 0;
  let totalMorphs = 0;
  for (const m of doc.getRoot().listMeshes()) {
    let mTris = 0;
    for (const p of m.listPrimitives()) {
      mTris += (p.getIndices()?.getCount() || 0) / 3;
      totalMorphs += p.listTargets().length;
    }
    totalTris += mTris;
    console.log(`  [mesh] ${m.getName()}: ${Math.round(mTris)} tris`);
  }
  const clips = doc.getRoot().listAnimations().map((a) => a.getName());
  const joints = doc.getRoot().listSkins()[0]?.listJoints().length ?? 0;
  const nodeNames = new Set(doc.getRoot().listNodes().map((n) => n.getName()));
  for (const reqNode of [
    'Odysseus',
    'OdysseusSkin',
    'OdysseusOuterTunic',
    'RightHandSocket',
    'SunStaff',
    'SunCore',
    'Head',
  ]) {
    if (!nodeNames.has(reqNode)) {
      throw new Error(`Missing required rig node "${reqNode}" in Mobile Odysseus v5 output!`);
    }
  }
  const odysseusNode = doc.getRoot().listNodes().find((n) => n.getName() === 'Odysseus');
  const gestureRev = odysseusNode?.getExtras()?.gestureRevision;

  if (clips.length !== 16) {
    throw new Error(`Expected 16 animation clips, got ${clips.length}: ${clips.join(', ')}`);
  }
  if (joints !== 61) {
    throw new Error(`Expected 61 skin joints, got ${joints}`);
  }
  if (totalMorphs !== 0) {
    throw new Error(`Expected 0 morph targets, got ${totalMorphs}`);
  }
  if (gestureRev !== 5) {
    throw new Error(`Expected Odysseus.extras.gestureRevision === 5, got ${String(gestureRev)}`);
  }

  const outBinary = await io.writeBinary(doc);
  fs.writeFileSync(OUTPUT_GLB, outBinary);
  const sha256 = crypto.createHash('sha256').update(outBinary).digest('hex');

  console.log(
    `[odysseus-mobile] Built ${path.relative(process.cwd(), OUTPUT_GLB)}: ${(outBinary.byteLength / 1e6).toFixed(2)} MB (${outBinary.byteLength} bytes), tris=${Math.round(totalTris)}, joints=${joints}, clips=${clips.length}, morphs=${totalMorphs}, sha256=${sha256} (${((Date.now() - t0) / 1000).toFixed(1)}s)`
  );
}

main().catch((err) => {
  console.error('[odysseus-mobile] Failed:', err);
  process.exit(1);
});
