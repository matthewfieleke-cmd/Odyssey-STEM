/**
 * High-Craft Procedural High-Gothic Cathedral Geometry Builders & Static Draw-Call Merger
 * for "The Great Hall of Odysseus".
 *
 * Engineered to match the `0:55` intro film cathedral arcade 1-to-1:
 *   • Tall, slender, gracefully rounded Gothic arches (`±3.35m` wide × `7.75m` tall, `springY = 4.92m`)
 *     using smooth Cubic Bezier springline tangents and broad rounded upper shoulders (no pointy tents)
 *   • Ultra-ornate carved limestone Gothic gables (`Wimperge`), crocketed leaf hood moulds, delicate
 *     filigree relief spandrel facades (UV-mapped to bespoke carved Gothic stonework + bump relief),
 *     fine 4-order stepped archivolts, sweeping pier-to-pier wall formerets, and zero dark cutout boxes
 *   • Majestic multi-tier carved Corinthian/foliate capitals for the clustered fluted nave piers
 *   • Soaring `19.35m` pointed quadripartite ribbed vault & 24-candle two-tier wrought-iron/brass chandeliers
 */

import * as THREE from 'three';

/**
 * Shared canonical dimensions for the tall, slender, gracefully rounded Gothic portal archways.
 */
export const CATHEDRAL_ARCH_HALF_W = 1.98;
export const CATHEDRAL_ARCH_SPRING_Y = 4.68;
export const CATHEDRAL_ARCH_APEX_Y = 7.15;

export interface TriforiumOpeningSpec {
  cx: number;
  halfW: number;
  baseY: number;
  springY: number;
  apexY: number;
}

/**
 * Five deeply recessed hollow High-Gothic Triforium Gallery arches above & flanking each portal crown
 * (`x in [-5.4 .. +5.4]`, strictly disjoint from `CATHEDRAL_ARCH_HALF_W = 1.98, APEX_Y = 7.15`),
 * matching the empty dark arches above the portals in the `0:55` intro film finale.
 */
export const TRIFORIUM_GALLERY_OPENINGS: readonly TriforiumOpeningSpec[] = [
  { cx: -3.35, halfW: 0.56, baseY: 6.18, springY: 8.48, apexY: 9.52 },
  { cx: -1.78, halfW: 0.50, baseY: 7.58, springY: 9.22, apexY: 10.12 },
  { cx: 0.0, halfW: 0.55, baseY: 7.86, springY: 9.48, apexY: 10.46 },
  { cx: 1.78, halfW: 0.50, baseY: 7.58, springY: 9.22, apexY: 10.12 },
  { cx: 3.35, halfW: 0.56, baseY: 6.18, springY: 8.48, apexY: 9.52 },
] as const;

export function tracePointedTriforiumOpeningPath(
  path: THREE.Path | THREE.Shape,
  spec: TriforiumOpeningSpec
): void {
  const { cx, halfW, baseY, springY, apexY } = spec;
  const rise = apexY - springY;
  path.moveTo(cx - halfW, baseY);
  path.lineTo(cx + halfW, baseY);
  path.lineTo(cx + halfW, springY);
  path.quadraticCurveTo(cx + halfW * 0.62, springY + rise * 0.72, cx, apexY);
  path.quadraticCurveTo(cx - halfW * 0.62, springY + rise * 0.72, cx - halfW, springY);
  path.closePath();
}

/**
 * Creates a smooth Cubic Bezier curve for one half of a tall, gracefully rounded Gothic arch
 * with a true vertical tangent at `springY` and a lush rounded shoulder into a gentle cathedral crown.
 */
export function createRoundedGothicArchCurve3(
  sideSign: -1 | 1,
  halfW: number,
  springY: number,
  apexY: number,
  zOff = 0
): THREE.CubicBezierCurve3 {
  const rise = apexY - springY;
  const ctrl1Y = springY + rise * 0.56;
  const ctrl2X = sideSign * halfW * 0.48;
  const ctrl2Y = springY + rise * 0.90;
  return new THREE.CubicBezierCurve3(
    new THREE.Vector3(sideSign * halfW, springY, zOff),
    new THREE.Vector3(sideSign * halfW, ctrl1Y, zOff),
    new THREE.Vector3(ctrl2X, ctrl2Y, zOff),
    new THREE.Vector3(0, apexY, zOff)
  );
}

/**
 * Traces a tall, slender, gracefully rounded Gothic arch onto a `THREE.Path` or `THREE.Shape`
 * starting at `(-halfW, 0)` counter-clockwise to `(+halfW, 0)` and up over the rounded crown.
 */
export function traceRoundedGothicArchPath(
  path: THREE.Path | THREE.Shape,
  halfW: number,
  springY: number,
  apexY: number
): void {
  const rise = apexY - springY;
  const ctrl1Y = springY + rise * 0.56;
  const ctrl2X = halfW * 0.48;
  const ctrl2Y = springY + rise * 0.90;

  path.moveTo(-halfW, 0);
  path.lineTo(halfW, 0);
  path.lineTo(halfW, springY);
  path.bezierCurveTo(halfW, ctrl1Y, ctrl2X, ctrl2Y, 0, apexY);
  path.bezierCurveTo(-ctrl2X, ctrl2Y, -halfW, ctrl1Y, -halfW, springY);
  path.closePath();
}

/**
 * Merges an array of static BufferGeometries into a single non-indexed BufferGeometry
 * with guaranteed `position`, `normal`, and `uv` attributes, disposing intermediate clones.
 */
export function mergeStaticGeometries(geometries: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const prepared: THREE.BufferGeometry[] = [];
  let totalVerts = 0;

  for (const src of geometries) {
    const g = src.index ? src.toNonIndexed() : src.clone();
    if (!g.attributes.normal) {
      g.computeVertexNormals();
    }
    const pos = g.attributes.position;
    if (!pos || pos.count === 0) {
      g.dispose();
      continue;
    }
    if (!g.attributes.uv) {
      const dummyUv = new Float32Array(pos.count * 2);
      g.setAttribute('uv', new THREE.BufferAttribute(dummyUv, 2));
    }
    totalVerts += pos.count;
    prepared.push(g);
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);

  let vOffset = 0;
  for (const g of prepared) {
    const pos = g.attributes.position;
    const norm = g.attributes.normal;
    const uv = g.attributes.uv;
    const count = pos.count;

    for (let i = 0; i < count; i++) {
      const p3 = (vOffset + i) * 3;
      const p2 = (vOffset + i) * 2;
      positions[p3] = pos.getX(i);
      positions[p3 + 1] = pos.getY(i);
      positions[p3 + 2] = pos.getZ(i);

      normals[p3] = norm.getX(i);
      normals[p3 + 1] = norm.getY(i);
      normals[p3 + 2] = norm.getZ(i);

      uvs[p2] = uv.getX(i);
      uvs[p2 + 1] = uv.getY(i);
    }
    vOffset += count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Collapses hundreds of static child Meshes inside `rootGroup` into 1 merged Mesh per Material,
 * leaving any Mesh (or ancestor) flagged with `userData.dynamic === true` untouched in place.
 */
export function batchMergeStaticGroupByMaterial<T extends THREE.BufferGeometry>(
  rootGroup: THREE.Group,
  trackGeo: (geo: T) => T,
  isSoftwareGl: boolean
): void {
  rootGroup.updateWorldMatrix(true, true);
  const invRoot = rootGroup.matrixWorld.clone().invert();

  const buckets = new Map<
    THREE.Material,
    {
      geos: THREE.BufferGeometry[];
      castShadow: boolean;
      receiveShadow: boolean;
    }
  >();
  const staticMeshesToRemove: THREE.Mesh[] = [];

  const isDynamicNode = (obj: THREE.Object3D): boolean => {
    let cur: THREE.Object3D | null = obj;
    while (cur && cur !== rootGroup) {
      if (cur.userData && cur.userData.dynamic) return true;
      cur = cur.parent;
    }
    return false;
  };

  rootGroup.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    if (isDynamicNode(obj)) return;
    if (Array.isArray(obj.material) || !obj.material || !obj.geometry) return;

    const relMatrix = invRoot.clone().multiply(obj.matrixWorld);
    const transformed = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
    transformed.applyMatrix4(relMatrix);

    let bucket = buckets.get(obj.material);
    if (!bucket) {
      bucket = {
        geos: [],
        castShadow: false,
        receiveShadow: false,
      };
      buckets.set(obj.material, bucket);
    }
    bucket.geos.push(transformed);
    if (obj.castShadow) bucket.castShadow = true;
    if (obj.receiveShadow) bucket.receiveShadow = true;
    staticMeshesToRemove.push(obj);
  });

  for (const m of staticMeshesToRemove) {
    m.parent?.remove(m);
  }

  let pruned = true;
  while (pruned) {
    pruned = false;
    const emptyGroups: THREE.Object3D[] = [];
    rootGroup.traverse((obj) => {
      if (obj !== rootGroup && !(obj instanceof THREE.Mesh) && obj.children.length === 0) {
        emptyGroups.push(obj);
      }
    });
    for (const g of emptyGroups) {
      g.parent?.remove(g);
      pruned = true;
    }
  }

  for (const [mat, bucket] of buckets.entries()) {
    if (bucket.geos.length === 0) continue;
    const mergedGeo = trackGeo(mergeStaticGeometries(bucket.geos) as unknown as T);
    for (const g of bucket.geos) g.dispose();

    const mergedMesh = new THREE.Mesh(mergedGeo, mat);
    mergedMesh.castShadow = !isSoftwareGl && bucket.castShadow;
    mergedMesh.receiveShadow = !isSoftwareGl && bucket.receiveShadow;
    rootGroup.add(mergedMesh);
  }
}

/**
 * Creates a tall, gracefully rounded Gothic arch ShapeGeometry (`x in [-halfWidth .. +halfWidth]`,
 * `y in [0 .. apexY]`, facing `+Z`) with normalized `[0..1]` UVs so each Subject World entry vista
 * fits cleanly inside the rounded molten-gold rim with zero corner spillover.
 */
export function createPointedArchPortalVistaGeometry(
  halfWidth = CATHEDRAL_ARCH_HALF_W + 0.16,
  springY = CATHEDRAL_ARCH_SPRING_Y + 0.04,
  apexY = CATHEDRAL_ARCH_APEX_Y + 0.14,
  lowPoly = false
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  traceRoundedGothicArchPath(shape, halfWidth, springY, apexY);

  const geo = new THREE.ShapeGeometry(shape, lowPoly ? 10 : 24);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const spanX = halfWidth * 2;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv.setXY(i, (x + halfWidth) / spanX, y / apexY);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Pre-merges the glowing molten-gold inner portal rim (`YZ` plane centered at `x = 0`)
 * matching the exact tall, gracefully rounded Gothic arch profile.
 */
export function createInnerPortalGoldRimGeometry(
  halfZ = CATHEDRAL_ARCH_HALF_W - 0.03,
  springY = CATHEDRAL_ARCH_SPRING_Y,
  apexY = CATHEDRAL_ARCH_APEX_Y - 0.03,
  lowPoly = false
): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const rise = apexY - springY;
  const ctrl1Y = springY + rise * 0.56;
  const ctrl2Z = halfZ * 0.48;
  const ctrl2Y = springY + rise * 0.90;

  for (const sz of [-1, 1] as const) {
    const jamb = new THREE.CylinderGeometry(0.072, 0.078, springY, lowPoly ? 6 : 8);
    jamb.translate(0, springY * 0.5, sz * halfZ);
    parts.push(jamb);

    const curve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(0, springY, sz * halfZ),
      new THREE.Vector3(0, ctrl1Y, sz * halfZ),
      new THREE.Vector3(0, ctrl2Y, sz * ctrl2Z),
      new THREE.Vector3(0, apexY, 0)
    );
    parts.push(new THREE.TubeGeometry(curve, lowPoly ? 10 : 22, 0.076, lowPoly ? 5 : 7, false));
  }

  const sill = new THREE.BoxGeometry(0.11, 0.068, halfZ * 2 + 0.08);
  sill.translate(0, 0.072, 0);
  parts.push(sill);

  const merged = mergeStaticGeometries(parts);
  for (const p of parts) p.dispose();
  return merged;
}

/**
 * Soaring High-Gothic pointed vault shell (`y = 13.15m` springline -> `y = 19.35m` pointed ridge apex)
 * matching the grand cathedral height and airy verticality of the `0:55` intro film finale.
 */
export function createSoaringGothicVaultGeometry(lengthZ: number, lowPoly = false): THREE.BufferGeometry {
  const archHalfSegs = lowPoly ? 6 : 11;
  const zSegs = lowPoly ? 10 : 24;
  const profile: Array<{ x: number; y: number; u: number }> = [];

  const leftCurve = new THREE.QuadraticBezierCurve(
    new THREE.Vector2(-7.22, 13.15),
    new THREE.Vector2(-4.28, 17.75),
    new THREE.Vector2(0, 19.35)
  );
  const rightCurve = new THREE.QuadraticBezierCurve(
    new THREE.Vector2(0, 19.35),
    new THREE.Vector2(4.28, 17.75),
    new THREE.Vector2(7.22, 13.15)
  );

  for (let i = 0; i <= archHalfSegs; i++) {
    const pt = leftCurve.getPoint(i / archHalfSegs);
    profile.push({ x: pt.x, y: pt.y, u: i / (archHalfSegs * 2) });
  }
  for (let i = 1; i <= archHalfSegs; i++) {
    const pt = rightCurve.getPoint(i / archHalfSegs);
    profile.push({ x: pt.x, y: pt.y, u: 0.5 + i / (archHalfSegs * 2) });
  }

  const cols = profile.length;
  const rows = zSegs + 1;
  const positions = new Float32Array(cols * rows * 3);
  const uvs = new Float32Array(cols * rows * 2);
  const indices: number[] = [];

  for (let rz = 0; rz < rows; rz++) {
    const vz = rz / zSegs;
    const z = (0.5 - vz) * lengthZ;
    for (let cx = 0; cx < cols; cx++) {
      const p = profile[cx];
      const idx = rz * cols + cx;
      positions[idx * 3] = p.x;
      positions[idx * 3 + 1] = p.y;
      positions[idx * 3 + 2] = z;
      uvs[idx * 2] = p.u;
      uvs[idx * 2 + 1] = vz;
    }
  }

  for (let rz = 0; rz < zSegs; rz++) {
    for (let cx = 0; cx < cols - 1; cx++) {
      const a = rz * cols + cx;
      const b = a + 1;
      const c = (rz + 1) * cols + cx;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Helper to append a delicate, fine-proportioned carved Gothic cusped trefoil/quatrefoil rib
 * in warm stone relief (slender limestone tracery ribs, zero black cutout discs).
 */
function pushDelicateGothicTraceryRose(
  stoneParts: THREE.BufferGeometry[],
  cx: number,
  cy: number,
  zDepth: number,
  radius: number,
  lobes: 3 | 4 = 4
): void {
  const outerRing = new THREE.TorusGeometry(radius, Math.max(0.026, radius * 0.088), 6, 18);
  outerRing.translate(cx, cy, zDepth + 0.032);
  stoneParts.push(outerRing);

  const lobeOrbit = radius * 0.43;
  const lobeR = radius * (lobes === 4 ? 0.35 : 0.39);
  for (let k = 0; k < lobes; k++) {
    const ang = (k / lobes) * Math.PI * 2 + (lobes === 4 ? Math.PI * 0.25 : Math.PI * 0.5);
    const lx = cx + Math.cos(ang) * lobeOrbit;
    const ly = cy + Math.sin(ang) * lobeOrbit;
    const foil = new THREE.TorusGeometry(lobeR, Math.max(0.02, radius * 0.06), 5, 12);
    foil.translate(lx, ly, zDepth + 0.026);
    stoneParts.push(foil);
  }

  const boss = new THREE.SphereGeometry(radius * 0.13, 6, 6);
  boss.scale(1, 1, 0.55);
  boss.translate(cx, cy, zDepth + 0.032);
  stoneParts.push(boss);
}

/**
 * Builds the ultra-ornate High-Gothic archway & above-arch stone sculpture for one 14m bay
 * (`x in [-7.0 .. +7.0]`, `y in [0 .. 13.75m]`, outward relief along `+Z`), matching the `0:55` film:
 *   • `stoneGeo`: 4-order stepped rounded Gothic archivolts, compound jamb colonnettes + carved
 *     acanthus capitals, steep crocketed Gothic gable (`Wimperg`) with 24 sculpted leaf crockets &
 *     floriated fleuron finial, delicate 3D cusped tracery ribs, sweeping pier-to-pier Gothic
 *     wall-arch (`formeret`), and slender clerestory lancet mullions (NO horizontal black triforium bar!)
 *   • `filigreePanelGeo`: Sculpted Gothic gable & spandrel relief stone panel whose lower boundary
 *     hugs the outer rounded archivolt, UV-mapped 1-to-1 onto the bespoke carved filigree limestone texture
 *   • `warmRecessGeo`: Subtle warm-limestone cavetto shadow grooves between nested archivolt mouldings
 */
export function createOrnateGothicBayTraceryGeometries(lowPoly = false): {
  stoneGeo: THREE.BufferGeometry;
  filigreePanelGeo: THREE.BufferGeometry;
  warmRecessGeo: THREE.BufferGeometry;
  darkGalleryBackGeo: THREE.BufferGeometry;
} {
  const stoneParts: THREE.BufferGeometry[] = [];
  const warmRecessParts: THREE.BufferGeometry[] = [];
  const darkGalleryBackParts: THREE.BufferGeometry[] = [];

  // 1. Four-Order Slender High-Gothic Archivolts & Compound Jamb Colonnettes (`10.8m` bay pitch)
  const orders = [
    { halfW: 2.05, springY: 4.68, apexY: 7.22, tubeR: 0.072, zOff: 0.072 },
    { halfW: 2.18, springY: 4.71, apexY: 7.36, tubeR: 0.080, zOff: 0.126 },
    { halfW: 2.32, springY: 4.74, apexY: 7.51, tubeR: 0.088, zOff: 0.180 },
    { halfW: 2.47, springY: 4.78, apexY: 7.67, tubeR: 0.096, zOff: 0.234 },
  ];

  const shaftRadialSegs = lowPoly ? 6 : 8;
  for (let oi = 0; oi < orders.length; oi++) {
    if (lowPoly && oi !== 0 && oi !== 3) continue;
    const ord = orders[oi];
    for (const sx of [-1, 1] as const) {
      const shaftH = ord.springY - 0.34;
      const shaft = new THREE.CylinderGeometry(ord.tubeR * 0.84, ord.tubeR * 0.92, shaftH, shaftRadialSegs);
      shaft.translate(sx * ord.halfW, 0.34 + shaftH * 0.5, ord.zOff);
      stoneParts.push(shaft);

      const base = new THREE.CylinderGeometry(ord.tubeR * 1.18, ord.tubeR * 1.44, 0.36, shaftRadialSegs);
      base.translate(sx * ord.halfW, 0.18, ord.zOff);
      stoneParts.push(base);

      if (!lowPoly) {
        for (const ay of [1.65, 3.12]) {
          const annulet = new THREE.TorusGeometry(ord.tubeR * 1.05, 0.024, 5, 10);
          annulet.rotateX(Math.PI * 0.5);
          annulet.translate(sx * ord.halfW, ay, ord.zOff);
          stoneParts.push(annulet);
        }
      }

      const cap = new THREE.CylinderGeometry(ord.tubeR * 1.62, ord.tubeR * 0.88, 0.28, shaftRadialSegs);
      cap.translate(sx * ord.halfW, ord.springY - 0.02, ord.zOff);
      stoneParts.push(cap);

      const abacus = new THREE.BoxGeometry(ord.tubeR * 2.8, 0.075, ord.tubeR * 2.3);
      abacus.translate(sx * ord.halfW, ord.springY + 0.14, ord.zOff);
      stoneParts.push(abacus);

      const archCurve = createRoundedGothicArchCurve3(sx, ord.halfW, ord.springY, ord.apexY, ord.zOff);
      stoneParts.push(
        new THREE.TubeGeometry(archCurve, lowPoly ? 10 : 22, ord.tubeR, lowPoly ? 5 : 7, false)
      );

      if (!lowPoly && oi === 3) {
        for (let b = 1; b <= 8; b++) {
          const pt = archCurve.getPoint(b / 9);
          const boss = new THREE.OctahedronGeometry(0.056, 0);
          boss.scale(1.1, 1.1, 0.72);
          boss.translate(pt.x, pt.y, ord.zOff + 0.082);
          stoneParts.push(boss);
        }
      }
    }

    if (oi === 0 || (!lowPoly && oi === 2)) {
      for (const sx of [-1, 1] as const) {
        const grooveCurve = createRoundedGothicArchCurve3(
          sx,
          ord.halfW + 0.07,
          ord.springY + 0.02,
          ord.apexY + 0.08,
          ord.zOff - 0.015
        );
        warmRecessParts.push(
          new THREE.TubeGeometry(grooveCurve, lowPoly ? 8 : 18, 0.048, lowPoly ? 4 : 5, false)
        );
      }
    }
  }

  // 2. Carved Stone Spandrel Masonry Facade (`filigreePanelGeo`) with All 5 Hollow Triforium Arches Cut Through!
  const filigreeShape = new THREE.Shape();
  const filOuterW = 4.42;
  const filSpringY = 4.74;
  const filArchW = 2.46;
  const filArchApexY = 7.66;
  const filArchRise = filArchApexY - filSpringY;
  const filTopY = 10.62;

  filigreeShape.moveTo(-filOuterW, filSpringY);
  filigreeShape.lineTo(-filArchW, filSpringY);
  filigreeShape.bezierCurveTo(
    -filArchW,
    filSpringY + filArchRise * 0.56,
    -filArchW * 0.48,
    filSpringY + filArchRise * 0.90,
    0,
    filArchApexY
  );
  filigreeShape.bezierCurveTo(
    filArchW * 0.48,
    filSpringY + filArchRise * 0.90,
    filArchW,
    filSpringY + filArchRise * 0.56,
    filArchW,
    filSpringY
  );
  filigreeShape.lineTo(filOuterW, filSpringY);
  filigreeShape.lineTo(filOuterW, filTopY);
  filigreeShape.lineTo(-filOuterW, filTopY);
  filigreeShape.closePath();

  for (const openSpec of TRIFORIUM_GALLERY_OPENINGS) {
    const hole = new THREE.Path();
    tracePointedTriforiumOpeningPath(hole, openSpec);
    filigreeShape.holes.push(hole);
  }

  const filigreePanelGeo = new THREE.ShapeGeometry(filigreeShape, lowPoly ? 7 : 16);
  const fPos = filigreePanelGeo.attributes.position;
  const fUv = filigreePanelGeo.attributes.uv;
  for (let i = 0; i < fPos.count; i++) {
    const px = fPos.getX(i);
    const py = fPos.getY(i);
    const u = THREE.MathUtils.clamp((px + filOuterW) / (filOuterW * 2), 0.01, 0.99);
    const v = THREE.MathUtils.clamp((py - filSpringY) / (filTopY - filSpringY), 0.01, 0.99);
    fUv.setXY(i, u, v);
  }
  fUv.needsUpdate = true;
  filigreePanelGeo.translate(0, 0, 0.042);
  filigreePanelGeo.computeVertexNormals();

  // 3. 3D Hollow Triforium Gallery Colonnettes, Pointed Archivolt Mouldings & Deep Shadowed Passage Alcoves
  for (const op of TRIFORIUM_GALLERY_OPENINGS) {
    const alcoveH = op.apexY - op.baseY + 0.26;
    const alcoveW = op.halfW * 2 + 0.26;
    const galleryBack = new THREE.BoxGeometry(alcoveW, alcoveH, 0.12);
    galleryBack.translate(op.cx, op.baseY + alcoveH * 0.5 - 0.10, -0.62);
    darkGalleryBackParts.push(galleryBack);

    const galleryFloor = new THREE.BoxGeometry(alcoveW, 0.12, 0.58);
    galleryFloor.translate(op.cx, op.baseY - 0.06, -0.32);
    darkGalleryBackParts.push(galleryFloor);

    const sill = new THREE.BoxGeometry(op.halfW * 2 + 0.24, 0.11, 0.24);
    sill.translate(op.cx, op.baseY - 0.03, 0.11);
    stoneParts.push(sill);

    for (const side of [-1, 1] as const) {
      const colH = op.springY - op.baseY;
      const col = new THREE.CylinderGeometry(0.056, 0.064, colH, lowPoly ? 5 : 7);
      col.translate(op.cx + side * (op.halfW + 0.04), op.baseY + colH * 0.5, 0.13);
      stoneParts.push(col);

      if (!lowPoly) {
        const cap = new THREE.CylinderGeometry(0.098, 0.058, 0.16, 7);
        cap.translate(op.cx + side * (op.halfW + 0.04), op.springY, 0.13);
        stoneParts.push(cap);
      }

      const hoodCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(op.cx + side * (op.halfW + 0.04), op.springY, 0.15),
        new THREE.Vector3(
          op.cx + side * (op.halfW + 0.04) * 0.60,
          op.springY + (op.apexY - op.springY) * 0.74,
          0.15
        ),
        new THREE.Vector3(op.cx, op.apexY + 0.06, 0.16)
      );
      stoneParts.push(
        new THREE.TubeGeometry(hoodCurve, lowPoly ? 5 : 9, 0.064, lowPoly ? 4 : 6, false)
      );

      if (!lowPoly) {
        // Inner cusped sub-arch foil at the top of each triforium gallery opening for High-Gothic delicacy
        const cuspCurve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(op.cx + side * op.halfW, op.springY - 0.18, 0.07),
          new THREE.Vector3(op.cx + side * op.halfW * 0.36, op.springY + 0.18, 0.07),
          new THREE.Vector3(op.cx, op.apexY - 0.08, 0.07)
        );
        stoneParts.push(new THREE.TubeGeometry(cuspCurve, 7, 0.036, 5, false));
      }
    }
  }

  // Horizontal springline imposts & triforium gallery stringcourse cornice (`y = 10.64m`)
  for (const sx of [-1, 1] as const) {
    const impostMain = new THREE.BoxGeometry(1.98, 0.14, 0.22);
    impostMain.translate(sx * 3.45, 4.72, 0.13);
    stoneParts.push(impostMain);

    const outerFrame = new THREE.CylinderGeometry(0.074, 0.082, 5.88, lowPoly ? 5 : 7);
    outerFrame.translate(sx * 4.44, 4.74 + 2.94, 0.13);
    stoneParts.push(outerFrame);
  }

  const triforiumCornice = new THREE.BoxGeometry(9.05, 0.16, 0.26);
  triforiumCornice.translate(0, 10.66, 0.16);
  stoneParts.push(triforiumCornice);

  // Subtle carved stone quatrefoils in the lower spandrel corners below the outer gallery lancets
  if (!lowPoly) {
    for (const sx of [-1, 1] as const) {
      pushDelicateGothicTraceryRose(stoneParts, sx * 3.35, 5.46, 0.07, 0.34, 4);
    }
  }

  // 4. Sweeping Pointed Gothic Wall-Arch (`Formeret`, `±4.82m` for `10.8m` bay) & Upper Clerestory Lancets
  for (const sx of [-1, 1] as const) {
    const formeret = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(sx * 4.82, 9.65, 0.21),
      new THREE.Vector3(sx * 2.68, 12.88, 0.21),
      new THREE.Vector3(0, 13.62, 0.21)
    );
    stoneParts.push(new THREE.TubeGeometry(formeret, lowPoly ? 8 : 14, 0.115, lowPoly ? 5 : 7, false));

    if (!lowPoly) {
      const innerFormeret = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(sx * 4.52, 9.65, 0.13),
        new THREE.Vector3(sx * 2.48, 12.58, 0.13),
        new THREE.Vector3(0, 13.28, 0.13)
      );
      stoneParts.push(new THREE.TubeGeometry(innerFormeret, 12, 0.070, 6, false));
    }
  }

  // Clerestory Twin-Light Pointed Lancet Mullions nestled high above the triforium cornice
  const lancetSpecs = [
    { x: -2.35, w: 1.24, baseY: 10.78, h: 2.02 },
    { x: 0, w: 1.42, baseY: 10.82, h: 2.34 },
    { x: 2.35, w: 1.24, baseY: 10.78, h: 2.02 },
  ];
  for (const ls of lancetSpecs) {
    const hw = ls.w * 0.5;
    const springY = ls.baseY + ls.h * 0.62;
    const peakY = ls.baseY + ls.h;
    for (const side of [-1, 1] as const) {
      const jamb = new THREE.CylinderGeometry(0.062, 0.068, springY - ls.baseY, lowPoly ? 5 : 6);
      jamb.translate(ls.x + side * hw, (ls.baseY + springY) * 0.5, 0.12);
      stoneParts.push(jamb);

      const hood = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(ls.x + side * hw, springY, 0.13),
        new THREE.Vector3(ls.x + side * hw * 0.52, springY + (peakY - springY) * 0.74, 0.13),
        new THREE.Vector3(ls.x, peakY, 0.13)
      );
      stoneParts.push(new THREE.TubeGeometry(hood, lowPoly ? 5 : 7, 0.066, lowPoly ? 4 : 5, false));
    }
    const centerMul = new THREE.BoxGeometry(0.058, ls.h * 0.85, 0.08);
    centerMul.translate(ls.x, ls.baseY + ls.h * 0.425, 0.09);
    stoneParts.push(centerMul);
  }

  const stoneGeo = mergeStaticGeometries(stoneParts);
  const warmRecessGeo = mergeStaticGeometries(warmRecessParts);
  const darkGalleryBackGeo = mergeStaticGeometries(darkGalleryBackParts);
  for (const p of stoneParts) p.dispose();
  for (const p of warmRecessParts) p.dispose();
  for (const p of darkGalleryBackParts) p.dispose();

  return { stoneGeo, filigreePanelGeo, warmRecessGeo, darkGalleryBackGeo };
}

/**
 * Builds an ornate multi-tiered carved Gothic Corinthian/Foliate Capital (`y = 0 .. 1.32m` local)
 * for the grand clustered fluted nave piers separating each archway (`0:55` match).
 */
export function createOrnateGothicPierCapitalGeometry(lowPoly = false): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  // Moulded necking astragal ring + sculpted flared Corinthian bell core
  const bellProfile = [
    new THREE.Vector2(0.46, 0.0),
    new THREE.Vector2(0.54, 0.06),
    new THREE.Vector2(0.47, 0.14),
    new THREE.Vector2(0.52, 0.36),
    new THREE.Vector2(0.64, 0.68),
    new THREE.Vector2(0.78, 0.96),
    new THREE.Vector2(0.88, 1.08),
    new THREE.Vector2(0.84, 1.16),
    new THREE.Vector2(0.94, 1.24),
    new THREE.Vector2(0.94, 1.32),
  ];
  parts.push(new THREE.LatheGeometry(bellProfile, lowPoly ? 8 : 12));

  if (!lowPoly) {
    // Two staggered rings of sculpted curling acanthus leaves wrapping the flared capital bell
    for (let tier = 0; tier < 2; tier++) {
      const count = 8;
      const rBase = tier === 0 ? 0.56 : 0.70;
      const yBase = tier === 0 ? 0.36 : 0.72;
      const phase = tier === 0 ? 0 : Math.PI / count;
      for (let k = 0; k < count; k++) {
        const a = (k / count) * Math.PI * 2 + phase;
        const leaf = new THREE.ConeGeometry(0.115, 0.42, 6);
        leaf.rotateX(0.38);
        leaf.rotateY(-a + Math.PI * 0.5);
        leaf.translate(Math.cos(a) * rBase, yBase, Math.sin(a) * rBase);
        parts.push(leaf);

        const curl = new THREE.SphereGeometry(0.072, 6, 6);
        curl.translate(Math.cos(a) * (rBase + 0.09), yBase + 0.16, Math.sin(a) * (rBase + 0.09));
        parts.push(curl);
      }
    }
  }

  // Moulded stepped octagonal cornice abacus crowning the capital
  const abacus = new THREE.BoxGeometry(1.12, 0.18, 1.62);
  abacus.translate(0, 1.36, 0);
  parts.push(abacus);

  const merged = mergeStaticGeometries(parts);
  for (const p of parts) p.dispose();
  return merged;
}

/**
 * Builds the ornate Two-Tier Wrought-Iron & Antique-Brass Gothic Cathedral Chandelier
 * matching the `0:55` intro film chandeliers (pierced crown bands, fleur-de-lis cresting,
 * S-scrolled wrought-iron arms, turned multi-knop central baluster spindle, diagonal chain
 * stays, and 24 sculpted brass bobeche drip-pans & beeswax candles).
 */
export function createFilmMatchedChandelierGeometries(lowPoly = false): {
  ironGeo: THREE.BufferGeometry;
  brassGeo: THREE.BufferGeometry;
  waxGeo: THREE.BufferGeometry;
  flameGeo: THREE.BufferGeometry;
  candleHaloOffsets: Array<{ x: number; y: number; z: number; sx: number; sy: number }>;
} {
  const ironParts: THREE.BufferGeometry[] = [];
  const brassParts: THREE.BufferGeometry[] = [];
  const waxParts: THREE.BufferGeometry[] = [];
  const flameParts: THREE.BufferGeometry[] = [];
  const candleHaloOffsets: Array<{ x: number; y: number; z: number; sx: number; sy: number }> = [];

  const lowerR = 1.02;
  const upperR = 0.58;
  const upperY = 0.50;
  const lowerSegs = lowPoly ? 14 : 30;
  const upperSegs = lowPoly ? 12 : 24;

  for (const ry of [-0.062, 0.062]) {
    const rim = new THREE.TorusGeometry(lowerR, 0.025, lowPoly ? 5 : 7, lowerSegs);
    rim.rotateX(Math.PI * 0.5);
    rim.translate(0, ry, 0);
    ironParts.push(rim);
  }
  const lowerBand = new THREE.CylinderGeometry(lowerR, lowerR, 0.115, lowerSegs, 1, true);
  ironParts.push(lowerBand);

  const lowerOuterBrassBand = new THREE.TorusGeometry(lowerR + 0.008, 0.014, lowPoly ? 4 : 6, lowerSegs);
  lowerOuterBrassBand.rotateX(Math.PI * 0.5);
  brassParts.push(lowerOuterBrassBand);

  for (const ry of [upperY - 0.048, upperY + 0.048]) {
    const rim = new THREE.TorusGeometry(upperR, 0.020, lowPoly ? 4 : 6, upperSegs);
    rim.rotateX(Math.PI * 0.5);
    rim.translate(0, ry, 0);
    ironParts.push(rim);
  }
  const upperBand = new THREE.CylinderGeometry(upperR, upperR, 0.092, upperSegs, 1, true);
  upperBand.translate(0, upperY, 0);
  ironParts.push(upperBand);

  const upperBrassTrim = new THREE.TorusGeometry(upperR + 0.008, 0.012, lowPoly ? 4 : 6, upperSegs);
  upperBrassTrim.rotateX(Math.PI * 0.5);
  upperBrassTrim.translate(0, upperY, 0);
  brassParts.push(upperBrassTrim);

  const balusterProfile = [
    new THREE.Vector2(0.001, -0.54),
    new THREE.Vector2(0.042, -0.45),
    new THREE.Vector2(0.102, -0.32),
    new THREE.Vector2(0.048, -0.20),
    new THREE.Vector2(0.148, -0.05),
    new THREE.Vector2(0.165, 0.04),
    new THREE.Vector2(0.068, 0.16),
    new THREE.Vector2(0.122, 0.32),
    new THREE.Vector2(0.055, 0.45),
    new THREE.Vector2(0.130, 0.55),
    new THREE.Vector2(0.048, 0.72),
    new THREE.Vector2(0.095, 1.02),
    new THREE.Vector2(0.040, 1.30),
    new THREE.Vector2(0.118, 1.78),
    new THREE.Vector2(0.042, 1.92),
  ];
  brassParts.push(new THREE.LatheGeometry(balusterProfile, lowPoly ? 7 : 12));

  const suspensionRod = new THREE.CylinderGeometry(0.022, 0.022, 14.2, lowPoly ? 5 : 6);
  suspensionRod.translate(0, 1.9 + 7.1, 0);
  ironParts.push(suspensionRod);

  if (!lowPoly) {
    for (let cy = 2.25; cy <= 11.25; cy += 1.15) {
      const linkRing = new THREE.TorusGeometry(0.052, 0.015, 5, 10);
      if (Math.round(cy * 10) % 2 === 0) linkRing.rotateY(Math.PI * 0.5);
      linkRing.translate(0, cy, 0);
      ironParts.push(linkRing);
    }
  }

  const armStep = lowPoly ? 2 : 1;
  for (let s = 0; s < 8; s += armStep) {
    const ang = (s / 8) * Math.PI * 2;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);

    const lowerArmCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cosA * 0.12, -0.12, sinA * 0.12),
      new THREE.Vector3(cosA * 0.38, -0.23, sinA * 0.38),
      new THREE.Vector3(cosA * 0.65, 0.10, sinA * 0.65),
      new THREE.Vector3(cosA * 0.87, -0.05, sinA * 0.87),
      new THREE.Vector3(cosA * (lowerR - 0.02), 0.0, sinA * (lowerR - 0.02)),
    ]);
    ironParts.push(
      new THREE.TubeGeometry(lowerArmCurve, lowPoly ? 6 : 12, 0.020, lowPoly ? 4 : 6, false)
    );

    if (!lowPoly) {
      const volute = new THREE.TorusGeometry(0.095, 0.014, 5, 11);
      volute.rotateY(-ang + Math.PI * 0.5);
      volute.translate(cosA * 0.48, -0.09, sinA * 0.48);
      ironParts.push(volute);
    }

    const upperArmCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cosA * 0.10, 0.30, sinA * 0.10),
      new THREE.Vector3(cosA * 0.32, 0.26, sinA * 0.32),
      new THREE.Vector3(cosA * (upperR - 0.02), upperY, sinA * (upperR - 0.02)),
    ]);
    ironParts.push(
      new THREE.TubeGeometry(upperArmCurve, lowPoly ? 5 : 8, 0.016, lowPoly ? 4 : 5, false)
    );

    const stayCurve = new THREE.LineCurve3(
      new THREE.Vector3(cosA * (lowerR - 0.03), 0.06, sinA * (lowerR - 0.03)),
      new THREE.Vector3(cosA * 0.10, 1.78, sinA * 0.10)
    );
    ironParts.push(new THREE.TubeGeometry(stayCurve, 2, 0.012, lowPoly ? 4 : 5, false));

    if (!lowPoly) {
      const dropFinial = new THREE.ConeGeometry(0.032, 0.13, 6);
      dropFinial.rotateX(Math.PI);
      dropFinial.translate(cosA * lowerR, -0.13, sinA * lowerR);
      brassParts.push(dropFinial);
    }
  }

  const addCandleAssembly = (
    cx: number,
    baseY: number,
    cz: number,
    candleH: number,
    addHalo: boolean
  ) => {
    const saucer = new THREE.CylinderGeometry(0.062, 0.028, 0.024, lowPoly ? 5 : 8);
    saucer.translate(cx, baseY + 0.014, cz);
    brassParts.push(saucer);

    const cup = new THREE.CylinderGeometry(0.028, 0.022, 0.050, lowPoly ? 5 : 7);
    cup.translate(cx, baseY + 0.044, cz);
    brassParts.push(cup);

    const wax = new THREE.CylinderGeometry(0.020, 0.023, candleH, lowPoly ? 5 : 7);
    wax.translate(cx, baseY + 0.060 + candleH * 0.5, cz);
    waxParts.push(wax);

    const flameY = baseY + 0.060 + candleH + 0.045;
    const flame = new THREE.ConeGeometry(0.024, 0.090, lowPoly ? 5 : 6);
    flame.translate(cx, flameY, cz);
    flameParts.push(flame);

    if (addHalo) {
      candleHaloOffsets.push({ x: cx, y: flameY + 0.01, z: cz, sx: 0.68, sy: 0.68 });
    }
  };

  const lowCandleStep = lowPoly ? 2 : 1;
  for (let k = 0; k < 16; k += lowCandleStep) {
    const a = (k / 16) * Math.PI * 2;
    const rx = Math.cos(a) * lowerR;
    const rz = Math.sin(a) * lowerR;
    const candleH = 0.21 + (k % 3) * 0.020;
    addCandleAssembly(rx, 0.065, rz, candleH, lowPoly ? k % 4 === 0 : k % 2 === 0);

    if (!lowPoly) {
      const boss = new THREE.SphereGeometry(0.028, 5, 5);
      boss.translate(Math.cos(a) * (lowerR + 0.014), 0, Math.sin(a) * (lowerR + 0.014));
      brassParts.push(boss);

      const midA = a + Math.PI / 16;
      const crest = new THREE.OctahedronGeometry(0.038, 0);
      crest.scale(0.7, 1.6, 0.7);
      crest.translate(Math.cos(midA) * lowerR, 0.102, Math.sin(midA) * lowerR);
      brassParts.push(crest);
    }
  }

  const upCandleStep = lowPoly ? 2 : 1;
  for (let k = 0; k < 8; k += upCandleStep) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 16;
    const rx = Math.cos(a) * upperR;
    const rz = Math.sin(a) * upperR;
    addCandleAssembly(rx, upperY + 0.048, rz, 0.19 + (k % 2) * 0.022, lowPoly ? k % 4 === 0 : k % 2 === 0);

    if (!lowPoly) {
      const midA = a + Math.PI / 8;
      const crest = new THREE.OctahedronGeometry(0.032, 0);
      crest.scale(0.7, 1.5, 0.7);
      crest.translate(Math.cos(midA) * upperR, upperY + 0.082, Math.sin(midA) * upperR);
      brassParts.push(crest);
    }
  }

  candleHaloOffsets.push({ x: 0, y: 0.28, z: 0, sx: 2.15, sy: 1.35 });

  const ironGeo = mergeStaticGeometries(ironParts);
  const brassGeo = mergeStaticGeometries(brassParts);
  const waxGeo = mergeStaticGeometries(waxParts);
  const flameGeo = mergeStaticGeometries(flameParts);

  for (const g of ironParts) g.dispose();
  for (const g of brassParts) g.dispose();
  for (const g of waxParts) g.dispose();
  for (const g of flameParts) g.dispose();

  return { ironGeo, brassGeo, waxGeo, flameGeo, candleHaloOffsets };
}
