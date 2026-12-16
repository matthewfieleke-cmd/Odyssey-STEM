import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createOdysseusShadowProxy } from './webglPerformanceEngine';

describe('webglPerformanceEngine', () => {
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

  it('createOdysseusShadowProxy disables castShadow when isSoftwareGl is true', () => {
    const proxy = createOdysseusShadowProxy(1.94, true);
    proxy.group.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (!m.isMesh) return;
      assert.equal(m.castShadow, false);
    });
    proxy.dispose();
  });
});
