import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  WEBGL_CONTEXT_AUTO_REMOUNT_LIMIT,
  attachWebglContextRecovery,
  createInitialContextLossRetryState,
  markSceneGpuResourcesNeedsUpdate,
  reduceWebglContextLossState,
} from './webglContextRecovery';

function createFakeEventTarget() {
  const listeners = new Map<string, Set<(ev: Event) => void>>();
  return {
    addEventListener(type: string, fn: EventListenerOrEventListenerObject) {
      if (typeof fn !== 'function') return;
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(fn);
    },
    removeEventListener(type: string, fn: EventListenerOrEventListenerObject) {
      if (typeof fn !== 'function') return;
      listeners.get(type)?.delete(fn);
    },
    dispatchEvent(ev: Event): boolean {
      const set = listeners.get(ev.type);
      if (set) {
        for (const fn of set) fn(ev);
      }
      return !ev.defaultPrevented;
    },
    listenerCount(type: string): number {
      return listeners.get(type)?.size ?? 0;
    },
  };
}

test('attachWebglContextRecovery calls preventDefault, deduplicates loss, restores cleanly, and ignores events after detach/dispose', () => {
  const canvas = createFakeEventTarget();
  let disposed = false;
  let lostCount = 0;
  let restoredCount = 0;

  const ctrl = attachWebglContextRecovery({
    canvas: canvas as unknown as EventTarget,
    isDisposed: () => disposed,
    onLost: () => {
      lostCount += 1;
    },
    onRestored: () => {
      restoredCount += 1;
    },
  });

  assert.equal(ctrl.isLost(), false);
  assert.equal(canvas.listenerCount('webglcontextlost'), 1);
  assert.equal(canvas.listenerCount('webglcontextrestored'), 1);

  // First loss calls preventDefault and notifies once
  const ev1 = new Event('webglcontextlost', { cancelable: true });
  canvas.dispatchEvent(ev1);
  assert.equal(ev1.defaultPrevented, true);
  assert.equal(ctrl.isLost(), true);
  assert.equal(lostCount, 1);

  // Duplicate loss while already lost still prevents default but does not double-fire onLost
  const ev2 = new Event('webglcontextlost', { cancelable: true });
  canvas.dispatchEvent(ev2);
  assert.equal(ev2.defaultPrevented, true);
  assert.equal(lostCount, 1);

  // Restore flips state back and notifies once
  canvas.dispatchEvent(new Event('webglcontextrestored'));
  assert.equal(ctrl.isLost(), false);
  assert.equal(restoredCount, 1);

  // Spurious restore while not lost is ignored
  canvas.dispatchEvent(new Event('webglcontextrestored'));
  assert.equal(restoredCount, 1);

  // Detach removes listeners so intentional forceContextLoss during unmount never triggers recovery
  ctrl.detach();
  assert.equal(canvas.listenerCount('webglcontextlost'), 0);
  assert.equal(canvas.listenerCount('webglcontextrestored'), 0);
  disposed = true;
  canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
  assert.equal(lostCount, 1);
});

test('markSceneGpuResourcesNeedsUpdate flags every material and texture in the scene graph for re-upload', () => {
  const scene = new THREE.Scene();
  const albedo = new THREE.Texture();
  const bump = new THREE.Texture();
  const emissive = new THREE.Texture();
  const env = new THREE.Texture();

  const initialAlbedoVer = albedo.version;
  const initialBumpVer = bump.version;
  const initialEmissiveVer = emissive.version;
  const initialEnvVer = env.version;

  scene.environment = env;
  const matA = new THREE.MeshStandardMaterial({ map: albedo, bumpMap: bump });
  const matB = new THREE.MeshBasicMaterial({ map: albedo }); // shared albedo texture
  const matC = new THREE.MeshStandardMaterial({ emissiveMap: emissive });

  const mesh1 = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), matA);
  const mesh2 = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), [matB, matC]);
  scene.add(mesh1, mesh2);

  const stats = markSceneGpuResourcesNeedsUpdate(scene);
  assert.equal(stats.materialsUpdated, 3);
  assert.equal(stats.texturesUpdated, 4);

  assert.equal(albedo.version, initialAlbedoVer + 1);
  assert.equal(bump.version, initialBumpVer + 1);
  assert.equal(emissive.version, initialEmissiveVer + 1);
  assert.equal(env.version, initialEnvVer + 1);
});

test('reduceWebglContextLossState bounds automatic remount retries and resets cleanly on restore or manual reload', () => {
  let state = createInitialContextLossRetryState();
  assert.equal(state.contextLost, false);

  // Loss #1 -> allows auto remount
  state = reduceWebglContextLossState(state, 'lost');
  assert.equal(state.contextLost, true);
  assert.equal(state.shouldScheduleAutoRemount, true);
  assert.equal(state.exhaustedAutoRetries, false);

  // Auto remount #1 fires
  state = reduceWebglContextLossState(state, 'auto-remount-triggered');
  assert.equal(state.contextLost, false);
  assert.equal(state.autoRetryCount, 1);

  // Loss #2 -> still within limit (2)
  state = reduceWebglContextLossState(state, 'lost');
  assert.equal(state.shouldScheduleAutoRemount, true);

  // Auto remount #2 fires -> reaches limit
  state = reduceWebglContextLossState(state, 'auto-remount-triggered');
  assert.equal(state.autoRetryCount, WEBGL_CONTEXT_AUTO_REMOUNT_LIMIT);
  assert.equal(state.exhaustedAutoRetries, true);

  // Loss #3 -> stops auto remount loop and waits for browser restore or user Reload Scene button
  state = reduceWebglContextLossState(state, 'lost');
  assert.equal(state.contextLost, true);
  assert.equal(state.shouldScheduleAutoRemount, false);
  assert.equal(state.exhaustedAutoRetries, true);

  // Browser restore or manual reload resets retry budget
  const restored = reduceWebglContextLossState(state, 'restored');
  assert.equal(restored.contextLost, false);
  assert.equal(restored.autoRetryCount, 0);
  assert.equal(restored.exhaustedAutoRetries, false);

  const manual = reduceWebglContextLossState(state, 'manual-reload');
  assert.equal(manual.contextLost, false);
  assert.equal(manual.autoRetryCount, 0);
});
