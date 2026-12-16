import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  createOdysseusShadowProxy,
  createShadowMapScheduler,
  mergeStaticGroupByMaterial,
} from './webglPerformanceEngine';
import { BoundedLruCache } from './webglAssetCache';

describe('webglPerformanceEngine', () => {
  it('createShadowMapScheduler refreshes immediately on dirty/visibility change, skips idle frames, and throttles motion', () => {
    const sched = createShadowMapScheduler({
      minIntervalMs: 32,
      positionEpsilonM: 0.01,
      yawEpsilonRad: 0.02,
    });

    // Frame 0: always dirty on initial mount
    assert.equal(
      sched.shouldUpdateShadowMap({
        actorX: 0,
        actorZ: 0,
        actorYaw: 0,
        actorVisible: true,
        dynamicContentMoving: false,
        nowMs: 100,
      }),
      true
    );

    // Idle frame: zero movement -> skips shadow render completely!
    assert.equal(
      sched.shouldUpdateShadowMap({
        actorX: 0,
        actorZ: 0,
        actorYaw: 0,
        actorVisible: true,
        dynamicContentMoving: false,
        nowMs: 250,
      }),
      false
    );

    // Tiny sub-epsilon jitter -> still skips!
    assert.equal(
      sched.shouldUpdateShadowMap({
        actorX: 0.002,
        actorZ: -0.002,
        actorYaw: 0.005,
        actorVisible: true,
        dynamicContentMoving: false,
        nowMs: 300,
      }),
      false
    );

    // Real walk movement after >= 32ms -> updates!
    assert.equal(
      sched.shouldUpdateShadowMap({
        actorX: 0.25,
        actorZ: -0.4,
        actorYaw: 0.0,
        actorVisible: true,
        dynamicContentMoving: false,
        nowMs: 310,
      }),
      true
    );

    // Another movement only 16ms later -> throttled until >= 32ms!
    assert.equal(
      sched.shouldUpdateShadowMap({
        actorX: 0.4,
        actorZ: -0.6,
        actorYaw: 0.0,
        actorVisible: true,
        dynamicContentMoving: false,
        nowMs: 326,
      }),
      false
    );

    // At 345ms (>= 32ms since 310ms) -> updates!
    assert.equal(
      sched.shouldUpdateShadowMap({
        actorX: 0.55,
        actorZ: -0.8,
        actorYaw: 0.0,
        actorVisible: true,
        dynamicContentMoving: false,
        nowMs: 345,
      }),
      true
    );

    // Visibility flip (e.g., Odysseus dissolves into Odie) -> updates immediately even within 16ms!
    assert.equal(
      sched.shouldUpdateShadowMap({
        actorX: 0.55,
        actorZ: -0.8,
        actorYaw: 0.0,
        actorVisible: false,
        dynamicContentMoving: false,
        nowMs: 350,
      }),
      true
    );

    // Explicit markDirty (e.g., after WebGL context restore) -> updates immediately!
    sched.markDirty();
    assert.equal(
      sched.shouldUpdateShadowMap({
        actorX: 0.55,
        actorZ: -0.8,
        actorYaw: 0.0,
        actorVisible: false,
        dynamicContentMoving: false,
        nowMs: 355,
      }),
      true
    );
  });

  it('createOdysseusShadowProxy builds a low-poly shadow-only caster with zero color/depth writes', () => {
    const proxy = createOdysseusShadowProxy(1.94, false);
    let meshCount = 0;
    let totalTris = 0;
    proxy.group.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (!m.isMesh) return;
      meshCount++;
      assert.equal(m.castShadow, true);
      assert.equal(m.receiveShadow, false);
      const mat = m.material as THREE.MeshBasicMaterial;
      assert.equal(mat.colorWrite, false);
      assert.equal(mat.depthWrite, false);
      const idx = m.geometry.index;
      totalTris += idx ? idx.count / 3 : m.geometry.getAttribute('position').count / 3;
    });
    assert.ok(meshCount >= 4);
    assert.ok(totalTris > 40 && totalTris < 500, `Expected low-poly proxy, got ${totalTris} tris`);
    proxy.dispose();
  });

  it('mergeStaticGroupByMaterial collapses shared-material static meshes while preserving dynamic nodes', () => {
    const root = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x888888, name: 'Stone' });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf3c979, name: 'Gold' });

    const subGroup = new THREE.Group();
    subGroup.position.set(2, 0, -5);
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1), stoneMat);
      m.position.set(i * 2, 1, 0);
      m.castShadow = true;
      subGroup.add(m);
    }
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1, 8), goldMat);
      g.position.set(i, 3, 0);
      subGroup.add(g);
    }
    // Dynamic mesh MUST remain untouched
    const dynamicOrb = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), goldMat);
    dynamicOrb.userData.dynamic = true;
    dynamicOrb.name = 'DynamicOrb';
    subGroup.add(dynamicOrb);
    root.add(subGroup);

    const tracked: THREE.BufferGeometry[] = [];
    const stats = mergeStaticGroupByMaterial(root, (geo) => tracked.push(geo));

    assert.equal(stats.originalMeshesMerged, 16);
    assert.equal(stats.mergedDrawCalls, 2);
    assert.equal(stats.skippedMeshes, 1);
    assert.equal(tracked.length, 2);
    assert.equal(root.getObjectByName('DynamicOrb'), dynamicOrb);

    for (const g of tracked) g.dispose();
    stoneMat.dispose();
    goldMat.dispose();
  });

  it('BoundedLruCache evicts oldest entry when exceeding capacity and refreshes recency on get', () => {
    const evicted: string[] = [];
    const cache = new BoundedLruCache<number>(2, (_v, k) => evicted.push(k));

    cache.set('math', 1);
    cache.set('biology', 2);
    assert.equal(cache.get('math'), 1); // math is now most recent
    cache.set('physics', 3); // should evict biology

    assert.deepEqual(evicted, ['biology']);
    assert.equal(cache.has('math'), true);
    assert.equal(cache.has('physics'), true);
    assert.equal(cache.has('biology'), false);
  });
});
