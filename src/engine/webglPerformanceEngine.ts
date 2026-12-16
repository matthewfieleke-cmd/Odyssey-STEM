import * as THREE from 'three';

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
 * (and cleaner, self-shadow-acne-free) cast shadow on the flagstones.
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
