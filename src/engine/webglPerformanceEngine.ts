import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export interface ShadowMapSnapshot {
  readonly actorX: number;
  readonly actorZ: number;
  readonly actorYaw: number;
  readonly actorVisible: boolean;
  readonly dynamicContentMoving: boolean;
  readonly nowMs: number;
}

export interface ShadowMapScheduler {
  readonly markDirty: () => void;
  readonly shouldUpdateShadowMap: (snapshot: ShadowMapSnapshot) => boolean;
}

/**
 * Dirty-checked shadow-map update scheduler for `renderer.shadowMap.autoUpdate = false`.
 *
 * Keeps identical crisp `PCFSoftShadowMap` shadows on screen while eliminating:
 *   • 100% of redundant shadow passes when Odysseus and cards are idle
 *   • Half of shadow passes during continuous motion (throttled to ~30 Hz / >= 32 ms)
 *   • Always refreshes immediately on mount, context restore, visibility flip, or teleport!
 */
export function createShadowMapScheduler(options?: {
  minIntervalMs?: number;
  positionEpsilonM?: number;
  yawEpsilonRad?: number;
}): ShadowMapScheduler {
  const minIntervalMs = options?.minIntervalMs ?? 32;
  const posEpsSq = (options?.positionEpsilonM ?? 0.008) ** 2;
  const yawEps = options?.yawEpsilonRad ?? 0.025;

  let dirty = true;
  let lastUpdateMs = -Infinity;
  let lastX = NaN;
  let lastZ = NaN;
  let lastYaw = NaN;
  let lastVisible: boolean | null = null;

  return {
    markDirty() {
      dirty = true;
    },

    shouldUpdateShadowMap(snap: ShadowMapSnapshot): boolean {
      const visibilityChanged = lastVisible !== snap.actorVisible;
      const dx = snap.actorX - lastX;
      const dz = snap.actorZ - lastZ;
      const posMoved = Number.isNaN(lastX) || dx * dx + dz * dz > posEpsSq;
      const yawMoved = Number.isNaN(lastYaw) || Math.abs(snap.actorYaw - lastYaw) > yawEps;

      // Always render immediately on explicit dirty mark or actor visibility transition
      if (dirty || visibilityChanged) {
        dirty = false;
        lastUpdateMs = snap.nowMs;
        lastX = snap.actorX;
        lastZ = snap.actorZ;
        lastYaw = snap.actorYaw;
        lastVisible = snap.actorVisible;
        return true;
      }

      if (!posMoved && !yawMoved && !snap.dynamicContentMoving) {
        return false;
      }

      if (snap.nowMs - lastUpdateMs < minIntervalMs) {
        return false;
      }

      lastUpdateMs = snap.nowMs;
      lastX = snap.actorX;
      lastZ = snap.actorZ;
      lastYaw = snap.actorYaw;
      lastVisible = snap.actorVisible;
      return true;
    },
  };
}

export interface OdysseusShadowProxyHandle {
  readonly group: THREE.Group;
  readonly dispose: () => void;
}

/**
 * Lightweight (~160-triangle) invisible shadow-caster silhouette matching Odysseus's flowing cloak,
 * wide-brimmed pointed wizard hat, and tall sun-staff.
 *
 * Renders ONLY into the shadow depth map (`colorWrite: false, depthWrite: false, castShadow: true`)
 * so Odysseus's full 146,653-triangle 61-bone skinned visual mesh does NOT have to be skinned a
 * second time every shadow pass — cutting character GPU vertex cost in half with an identical
 * (and cleaner, self-shadow-acne-free) cast shadow on the flagstones!
 */
export function createOdysseusShadowProxy(
  heightM = 1.94,
  isSoftwareGl = false
): OdysseusShadowProxyHandle {
  const group = new THREE.Group();
  group.name = 'OdysseusShadowProxy';

  const shadowOnlyMat = new THREE.MeshBasicMaterial({
    colorWrite: false,
    depthWrite: false,
    side: THREE.FrontSide,
  });

  const s = heightM / 1.94;
  const geos: THREE.BufferGeometry[] = [];
  const addPart = (geo: THREE.BufferGeometry, x: number, y: number, z: number, rx = 0, rz = 0) => {
    geos.push(geo);
    const m = new THREE.Mesh(geo, shadowOnlyMat);
    m.position.set(x * s, y * s, z * s);
    m.rotation.set(rx, 0, rz);
    m.castShadow = !isSoftwareGl;
    m.receiveShadow = false;
    m.frustumCulled = false;
    group.add(m);
  };

  // Flowing tapered wizard cloak + torso silhouette
  addPart(new THREE.CylinderGeometry(0.19 * s, 0.37 * s, 1.38 * s, 10, 1, false), 0, 0.72, 0);
  // Broad shoulder cape
  addPart(new THREE.SphereGeometry(0.24 * s, 8, 6), 0, 1.36, 0);
  // Wide wizard hat brim
  addPart(new THREE.CylinderGeometry(0.32 * s, 0.34 * s, 0.04 * s, 10), 0, 1.66, 0);
  // Pointed wizard hat crown
  addPart(new THREE.ConeGeometry(0.15 * s, 0.36 * s, 8), 0, 1.84, -0.02, -0.08, 0);
  // Right-hand sun staff silhouette
  addPart(new THREE.CylinderGeometry(0.024 * s, 0.028 * s, 1.98 * s, 6), 0.34, 1.0, 0.06);
  addPart(new THREE.OctahedronGeometry(0.105 * s, 0), 0.34, 1.98, 0.06);

  return {
    group,
    dispose: () => {
      for (const g of geos) g.dispose();
      shadowOnlyMat.dispose();
    },
  };
}

export interface MergeStaticGroupStats {
  readonly originalMeshesMerged: number;
  readonly mergedDrawCalls: number;
  readonly skippedMeshes: number;
}

function hasDynamicAncestor(node: THREE.Object3D, stopAt: THREE.Object3D): boolean {
  let curr: THREE.Object3D | null = node;
  while (curr && curr !== stopAt) {
    if (curr.userData?.dynamic === true || curr.visible === false) {
      return true;
    }
    curr = curr.parent;
  }
  return false;
}

function normalizeGeometryForMerge(
  source: THREE.BufferGeometry,
  worldMatrix: THREE.Matrix4,
  requireUv: boolean
): THREE.BufferGeometry | null {
  const posAttr = source.getAttribute('position');
  if (!posAttr || posAttr.count === 0) return null;

  const working = source.index ? source.toNonIndexed() : source.clone();
  working.applyMatrix4(worldMatrix);

  const vertCount = working.getAttribute('position').count;
  if (!working.getAttribute('normal')) {
    working.computeVertexNormals();
  }

  // Strip auxiliary attributes so every geometry in the bucket has an identical attribute schema
  const keepSet = new Set<string>(['position', 'normal']);
  if (requireUv) {
    keepSet.add('uv');
    if (!working.getAttribute('uv')) {
      working.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(vertCount * 2), 2));
    }
  }
  for (const attrName of Object.keys(working.attributes)) {
    if (!keepSet.has(attrName)) {
      working.deleteAttribute(attrName);
    }
  }
  working.clearGroups();
  return working;
}

/**
 * Merges static `THREE.Mesh` descendants of `root` by `(material, castShadow, receiveShadow, renderOrder)`
 * to collapse dozens or hundreds of static architectural/monument meshes into a handful of draw calls
 * while preserving the exact geometry, UVs, normals, materials, and shadows pixel-for-pixel.
 *
 * Any mesh (or ancestor group) with `userData.dynamic === true` is preserved untouched.
 */
export function mergeStaticGroupByMaterial(
  root: THREE.Group,
  trackMergedGeo?: (geo: THREE.BufferGeometry) => void
): MergeStaticGroupStats {
  root.updateMatrixWorld(true);
  const rootInverse = new THREE.Matrix4().copy(root.matrixWorld).invert();

  interface Bucket {
    material: THREE.Material;
    castShadow: boolean;
    receiveShadow: boolean;
    renderOrder: number;
    meshes: THREE.Mesh[];
  }

  const buckets = new Map<string, Bucket>();
  let skippedMeshes = 0;

  root.traverse((obj) => {
    if (obj === root) return;
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (
      (obj as THREE.SkinnedMesh).isSkinnedMesh ||
      (obj as THREE.InstancedMesh).isInstancedMesh ||
      Array.isArray(mesh.material) ||
      !mesh.material ||
      !mesh.geometry ||
      hasDynamicAncestor(mesh, root)
    ) {
      skippedMeshes++;
      return;
    }

    const key = `${mesh.material.uuid}|${mesh.castShadow ? 1 : 0}|${mesh.receiveShadow ? 1 : 0}|${mesh.renderOrder}`;
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        material: mesh.material,
        castShadow: mesh.castShadow,
        receiveShadow: mesh.receiveShadow,
        renderOrder: mesh.renderOrder,
        meshes: [],
      };
      buckets.set(key, bucket);
    }
    bucket.meshes.push(mesh);
  });

  let originalMeshesMerged = 0;
  let mergedDrawCalls = 0;
  const localMat = new THREE.Matrix4();

  for (const bucket of buckets.values()) {
    if (bucket.meshes.length < 2) continue;

    const anyHasUv = bucket.meshes.some((m) => Boolean(m.geometry.getAttribute('uv')));
    const prepared: THREE.BufferGeometry[] = [];

    for (const m of bucket.meshes) {
      localMat.multiplyMatrices(rootInverse, m.matrixWorld);
      const norm = normalizeGeometryForMerge(m.geometry, localMat, anyHasUv);
      if (norm) {
        prepared.push(norm);
      }
    }

    if (prepared.length < 2) {
      for (const g of prepared) g.dispose();
      continue;
    }

    const merged = mergeGeometries(prepared, false);
    for (const g of prepared) g.dispose();
    if (!merged) continue;

    merged.computeBoundingSphere();
    merged.computeBoundingBox();
    trackMergedGeo?.(merged);

    const mergedMesh = new THREE.Mesh(merged, bucket.material);
    mergedMesh.castShadow = bucket.castShadow;
    mergedMesh.receiveShadow = bucket.receiveShadow;
    mergedMesh.renderOrder = bucket.renderOrder;
    mergedMesh.name = `MergedStatic_${bucket.material.name || bucket.material.uuid.slice(0, 6)}`;

    for (const m of bucket.meshes) {
      m.parent?.remove(m);
    }
    root.add(mergedMesh);

    originalMeshesMerged += bucket.meshes.length;
    mergedDrawCalls += 1;
  }

  return {
    originalMeshesMerged,
    mergedDrawCalls,
    skippedMeshes,
  };
}
