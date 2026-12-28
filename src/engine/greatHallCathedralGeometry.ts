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
 * Shared canonical dimensions for the film-proportioned Pier-to-Pier Pointed Gothic portal archways
 * (`±3.12m` = `6.24m` wide × `6.72m` tall, `springY = 3.92m` right at foliate capital / torch level,
 * meeting the clustered compound piers directly with zero blank wall or dark blind-lancet gaps).
 */
export const CATHEDRAL_ARCH_HALF_W = 3.12;
export const CATHEDRAL_ARCH_SPRING_Y = 3.92;
export const CATHEDRAL_ARCH_APEX_Y = 6.72;

export interface TriforiumOpeningSpec {
  cx: number;
  halfW: number;
  baseY: number;
  springY: number;
  apexY: number;
}

/**
 * Wide, soaring pointed High-Gothic Walkable Upper Gallery Archway (`7.16m` wide × `4.78m` tall,
 * `y = 7.46 .. 12.24m`) cut completely open through each bay wall into a `3.4m`-deep continuous
 * vaulted 3D upper corridor level — matching the purple-circled upper gallery level in the film!
 */
export const UPPER_GALLERY_OPENING_SPEC: TriforiumOpeningSpec = {
  cx: 0.0,
  halfW: 3.58,
  baseY: 7.46,
  springY: 9.08,
  apexY: 12.24,
};

export const TRIFORIUM_GALLERY_OPENINGS: readonly TriforiumOpeningSpec[] = [
  UPPER_GALLERY_OPENING_SPEC,
] as const;

/**
 * Sunlit leaded Gothic lancet triplet set into deep window embrasures along the outer wall
 * (`|x_world| ≈ 10.8m`) of the walkable 3D upper gallery corridor.
 */
export const OUTER_GALLERY_WINDOW_SPECS: readonly TriforiumOpeningSpec[] = [
  { cx: -2.18, halfW: 0.64, baseY: 7.92, springY: 10.18, apexY: 11.24 },
  { cx: 0.0, halfW: 0.74, baseY: 7.92, springY: 10.46, apexY: 11.64 },
  { cx: 2.18, halfW: 0.64, baseY: 7.92, springY: 10.18, apexY: 11.24 },
] as const;

/**
 * Shared pointed-lancet geometry specs for the 3 tall clerestory windows nestled high inside
 * each bay's cross-vault lunette (`y = 12.94 .. 15.92m`), cut completely through the upper wall.
 */
export const CLERESTORY_LANCET_SPECS: readonly TriforiumOpeningSpec[] = [
  { cx: -1.82, halfW: 0.56, baseY: 12.94, springY: 14.38, apexY: 15.16 },
  { cx: 0.0, halfW: 0.68, baseY: 12.94, springY: 14.90, apexY: 15.92 },
  { cx: 1.82, halfW: 0.56, baseY: 12.94, springY: 14.38, apexY: 15.16 },
] as const;

/**
 * Evaluates the pointed cross-vault lunette wall springline height (`13.15m` at the flanking piers
 * arching up to `peakY` at the bay center `localOffset = 0`) so the vertical clerestory stone wall
 * and `createSoaringGothicVaultGeometry` mate seamlessly with zero sky/fog gaps.
 */
export function computeCathedralLunetteWallHeight(
  localOffsetFromBayCenter: number,
  bayHalfWidth = 5.4,
  peakRise = 3.25
): number {
  const clearHalf = Math.max(0.5, bayHalfWidth - 0.44);
  const absX = Math.abs(localOffsetFromBayCenter);
  if (absX >= clearHalf) return 13.15;
  const t = 1 - absX / clearHalf;
  return 13.15 + peakRise * Math.pow(t, 0.78);
}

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
 * Creates a smooth Cubic Bezier curve for one half of a true Two-Centered Equilateral Pointed Gothic Arch
 * with a vertical tangent at `springY`, full Gothic shoulders, and a crisp ~120° pointed Gothic crown.
 */
export function createRoundedGothicArchCurve3(
  sideSign: -1 | 1,
  halfW: number,
  springY: number,
  apexY: number,
  zOff = 0
): THREE.CubicBezierCurve3 {
  const rise = apexY - springY;
  const ctrl1Y = springY + rise * 0.40;
  const ctrl2X = sideSign * halfW * 0.50;
  const ctrl2Y = springY + rise * 0.68;
  return new THREE.CubicBezierCurve3(
    new THREE.Vector3(sideSign * halfW, springY, zOff),
    new THREE.Vector3(sideSign * halfW, ctrl1Y, zOff),
    new THREE.Vector3(ctrl2X, ctrl2Y, zOff),
    new THREE.Vector3(0, apexY, zOff)
  );
}

/**
 * Traces a true Two-Centered Equilateral Pointed Gothic Arch onto a `THREE.Path` or `THREE.Shape`
 * starting at `(-halfW, 0)` counter-clockwise to `(+halfW, 0)` and meeting at a crisp Gothic point at `(0, apexY)`.
 */
export function traceRoundedGothicArchPath(
  path: THREE.Path | THREE.Shape,
  halfW: number,
  springY: number,
  apexY: number
): void {
  const rise = apexY - springY;
  const ctrl1Y = springY + rise * 0.40;
  const ctrl2X = halfW * 0.50;
  const ctrl2Y = springY + rise * 0.68;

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
  const ctrl1Y = springY + rise * 0.40;
  const ctrl2Z = halfZ * 0.50;
  const ctrl2Y = springY + rise * 0.68;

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
 * Helper: rescales `ShapeGeometry` world-meter UVs into natural cathedral ashlar block UVs.
 */
function scaleShapeGeometryUvs(geo: THREE.BufferGeometry, scaleX = 0.22, scaleY = 0.22): THREE.BufferGeometry {
  const uv = geo.attributes.uv;
  if (uv) {
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * scaleX, uv.getY(i) * scaleY);
    }
    uv.needsUpdate = true;
  }
  return geo;
}

/**
 * Soaring High-Gothic quadripartite cross-vault shell (`13.15m` pier springline arching up into
 * `16.40m` lateral clerestory lunettes at every bay center, meeting at the `19.35m` pointed ridge)
 * so the high sunlit clerestory lancet triplets (`y = 12.94 .. 15.92m`) shine cleanly down the nave!
 *
 * Note: positioned in world space at `z = -25.5m` (`worldZ = localZ - 25.5`).
 */
export function createSoaringGothicVaultGeometry(
  lengthZ: number,
  lowPoly = false,
  meshCenterWorldZ = -25.5
): THREE.BufferGeometry {
  const archHalfSegs = lowPoly ? 7 : 12;
  const zSegs = lowPoly ? 48 : 96;
  const cols = archHalfSegs * 2 + 1;
  const rows = zSegs + 1;
  const positions = new Float32Array(cols * rows * 3);
  const uvs = new Float32Array(cols * rows * 2);
  const indices: number[] = [];

  const evalLunetteWallY = (worldZ: number): number => {
    // Main 4 nave bays: [-7.0, -17.8], [-17.8, -28.6], [-28.6, -39.4], [-39.4, -50.2]
    const naveBayCenters = [-12.4, -23.2, -34.0, -44.8];
    for (const bz of naveBayCenters) {
      if (Math.abs(worldZ - bz) <= 5.4) {
        return computeCathedralLunetteWallHeight(worldZ - bz, 5.4, 3.25);
      }
    }
    // Entrance vestibule bay: [-7.0, +0.5] -> center -3.25, half-width 3.75m
    if (worldZ > -7.0 && worldZ < 0.5) {
      return computeCathedralLunetteWallHeight(worldZ - -3.25, 3.75, 2.85);
    }
    return 13.15;
  };

  for (let rz = 0; rz < rows; rz++) {
    const vz = rz / zSegs;
    const localZ = (0.5 - vz) * lengthZ;
    const worldZ = localZ + meshCenterWorldZ;
    const wallY = evalLunetteWallY(worldZ);
    const ctrlY = Math.max(17.75, wallY + (19.35 - wallY) * 0.64);

    const leftCurve = new THREE.QuadraticBezierCurve(
      new THREE.Vector2(-7.22, wallY),
      new THREE.Vector2(-4.28, ctrlY),
      new THREE.Vector2(0, 19.35)
    );
    const rightCurve = new THREE.QuadraticBezierCurve(
      new THREE.Vector2(0, 19.35),
      new THREE.Vector2(4.28, ctrlY),
      new THREE.Vector2(7.22, wallY)
    );

    for (let i = 0; i <= archHalfSegs; i++) {
      const t = i / archHalfSegs;
      const pt = leftCurve.getPoint(t);
      const idx = rz * cols + i;
      positions[idx * 3] = pt.x;
      positions[idx * 3 + 1] = pt.y;
      positions[idx * 3 + 2] = localZ;
      uvs[idx * 2] = i / (archHalfSegs * 2);
      uvs[idx * 2 + 1] = vz;
    }
    for (let i = 1; i <= archHalfSegs; i++) {
      const t = i / archHalfSegs;
      const pt = rightCurve.getPoint(t);
      const cx = archHalfSegs + i;
      const idx = rz * cols + cx;
      positions[idx * 3] = pt.x;
      positions[idx * 3 + 1] = pt.y;
      positions[idx * 3 + 2] = localZ;
      uvs[idx * 2] = 0.5 + i / (archHalfSegs * 2);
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
 * Pushes a sculpted 3D High-Gothic Acanthus Foliate Capital:
 *   • Concave bell (`foliateCapParts`, UV-wrapped `[0..2] × [0..1]` for the high-res carved acanthus leaf relief map)
 *   • Eight 3D outward-curling acanthus leaf volutes & buds (`stoneParts`)
 *   • Compact chamfered octagonal abacus (`stoneParts`)
 */
function pushFoliateGothicBellCapital(
  stoneParts: THREE.BufferGeometry[],
  foliateCapParts: THREE.BufferGeometry[],
  ox: number,
  baseY: number,
  oz: number,
  r: number,
  capH: number,
  lowPoly: boolean
): void {
  const segs = lowPoly ? 8 : 16;
  const profile = [
    new THREE.Vector2(r * 0.96, 0),
    new THREE.Vector2(r * 1.14, capH * 0.08),
    new THREE.Vector2(r * 1.02, capH * 0.16),
    new THREE.Vector2(r * 1.18, capH * 0.44),
    new THREE.Vector2(r * 1.50, capH * 0.76),
    new THREE.Vector2(r * 1.40, capH * 0.86),
    new THREE.Vector2(r * 1.66, capH * 0.98),
  ];
  const bell = new THREE.LatheGeometry(profile, segs);
  const bUv = bell.attributes.uv;
  if (bUv) {
    for (let i = 0; i < bUv.count; i++) {
      bUv.setXY(i, bUv.getX(i) * 2.0, bUv.getY(i));
    }
    bUv.needsUpdate = true;
  }
  bell.translate(ox, baseY, oz);
  foliateCapParts.push(bell);

  // Sculpted 3D curling acanthus leaf volutes around the upper bell
  if (!lowPoly) {
    const leafCount = 8;
    for (let li = 0; li < leafCount; li++) {
      const ang = (li / leafCount) * Math.PI * 2 + Math.PI / leafCount;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const leafCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(ox + ca * r * 1.04, baseY + capH * 0.18, oz + sa * r * 1.04),
        new THREE.Vector3(ox + ca * r * 1.38, baseY + capH * 0.56, oz + sa * r * 1.38),
        new THREE.Vector3(ox + ca * r * 1.64, baseY + capH * 0.80, oz + sa * r * 1.64),
        new THREE.Vector3(ox + ca * r * 1.48, baseY + capH * 0.70, oz + sa * r * 1.48),
      ]);
      stoneParts.push(new THREE.TubeGeometry(leafCurve, 6, r * 0.16, 5, false));
    }
  }

  const neckRing = new THREE.CylinderGeometry(r * 1.14, r * 1.14, capH * 0.08, 8);
  neckRing.translate(ox, baseY + capH * 0.05, oz);
  const abacus = new THREE.CylinderGeometry(r * 1.82, r * 1.68, capH * 0.18, 8);
  abacus.translate(ox, baseY + capH * 1.06, oz);
  stoneParts.push(neckRing, abacus);
}

/**
 * Pushes an authentic 3-lobed Pointed Gothic Cusped Trefoil Arch (`stoneParts`) with optional
 * slender mullions, sharp inward-pointing Gothic cusps, and sculpted 3D foliate cusp buds (ZERO circles!).
 */
function pushSculptedTrefoilCuspedArch(
  stoneParts: THREE.BufferGeometry[],
  opts: {
    cx: number;
    halfW: number;
    baseY: number;
    springY: number;
    apexY: number;
    zFront: number;
    tubeR: number;
    withMullions?: boolean;
    withInnerFoliage?: boolean;
    lowPoly?: boolean;
  }
): void {
  const {
    cx,
    halfW,
    baseY,
    springY,
    apexY,
    zFront,
    tubeR,
    withMullions = true,
    withInnerFoliage = false,
    lowPoly = false,
  } = opts;
  const rise = Math.max(0.16, apexY - springY);
  const shaftH = Math.max(0, springY - baseY);
  const radSegs = lowPoly ? 5 : 7;

  for (const side of [-1, 1] as const) {
    if (withMullions && shaftH > 0.08) {
      const mul = new THREE.CylinderGeometry(tubeR * 0.82, tubeR * 0.90, shaftH, radSegs);
      mul.translate(cx + side * halfW, baseY + shaftH * 0.5, zFront);
      stoneParts.push(mul);
    }

    // Pointed Gothic outer arch rib
    const outerArch = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(cx + side * halfW, springY, zFront),
      new THREE.Vector3(cx + side * halfW * 0.58, springY + rise * 0.72, zFront),
      new THREE.Vector3(cx, apexY, zFront)
    );
    stoneParts.push(new THREE.TubeGeometry(outerArch, lowPoly ? 6 : 10, tubeR, radSegs, false));

    // Authentic 3-lobed pointed Gothic trefoil inner cusping + carved cusp-tip leaf bud!
    if (!lowPoly && halfW >= 0.14 && rise >= 0.22) {
      const cuspX = cx + side * halfW * 0.40;
      const cuspY = springY + rise * 0.38;
      const sideFoil = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(cx + side * (halfW - tubeR * 0.5), springY - Math.min(0.14, shaftH * 0.25), zFront - 0.015),
        new THREE.Vector3(cx + side * halfW * 0.86, springY + rise * 0.24, zFront - 0.01),
        new THREE.Vector3(cuspX, cuspY, zFront + 0.01)
      );
      const crownFoil = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(cuspX, cuspY, zFront + 0.01),
        new THREE.Vector3(cx + side * halfW * 0.42, springY + rise * 0.78, zFront - 0.01),
        new THREE.Vector3(cx, apexY - tubeR * 1.35, zFront - 0.01)
      );
      stoneParts.push(
        new THREE.TubeGeometry(sideFoil, 6, tubeR * 0.64, 5, false),
        new THREE.TubeGeometry(crownFoil, 6, tubeR * 0.64, 5, false)
      );

      // Sculpted 3D Gothic foliate bud at the inward-pointing cusp tip
      const cuspBud = new THREE.OctahedronGeometry(tubeR * 0.85, 0);
      cuspBud.scale(0.85, 1.35, 0.75);
      cuspBud.translate(cuspX - side * tubeR * 0.35, cuspY, zFront + 0.018);
      stoneParts.push(cuspBud);
    }
  }

  // Optional connected Gothic Y-tracery sub-arches & central mullion standing cleanly inside the trefoil!
  if (withInnerFoliage && !lowPoly && apexY - baseY >= 0.46) {
    const subSpringY = baseY + (springY - baseY) * 0.62;
    const subApexY = springY + rise * 0.46;
    if (subSpringY > baseY + 0.06) {
      const centerMulH = subSpringY - baseY;
      const centerMul = new THREE.CylinderGeometry(tubeR * 0.62, tubeR * 0.66, centerMulH, 6);
      centerMul.translate(cx, baseY + centerMulH * 0.5, zFront - 0.01);
      stoneParts.push(centerMul);
    }
    for (const side of [-1, 1] as const) {
      const subCx = cx + side * (halfW * 0.5);
      const subHw = halfW * 0.5;
      for (const edge of [-1, 1] as const) {
        const yBranch = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(subCx + edge * subHw, subSpringY, zFront - 0.01),
          new THREE.Vector3(subCx + edge * subHw * 0.56, subSpringY + (subApexY - subSpringY) * 0.74, zFront - 0.005),
          new THREE.Vector3(subCx, subApexY, zFront)
        );
        stoneParts.push(new THREE.TubeGeometry(yBranch, 6, tubeR * 0.62, 5, false));
      }
      // Flowing S-ogee rib connecting each sub-arch crown smoothly up into the outer trefoil apex!
      const upperOgeeJoin = new THREE.CubicBezierCurve3(
        new THREE.Vector3(subCx, subApexY, zFront),
        new THREE.Vector3(subCx, subApexY + (apexY - subApexY) * 0.45, zFront),
        new THREE.Vector3(cx + side * halfW * 0.14, apexY - (apexY - subApexY) * 0.35, zFront),
        new THREE.Vector3(cx, apexY - tubeR * 0.8, zFront)
      );
      stoneParts.push(new THREE.TubeGeometry(upperOgeeJoin, 7, tubeR * 0.58, 5, false));
    }
  }
}

/**
 * Pushes an organic S-curved Flamboyant Gothic `mouchette` (flame-leaf) stone tracery loop
 * with counter-curved flame ribs, internal Gothic cusp, and carved acanthus scroll tendril.
 */
function pushFlamboyantMouchetteFlame(
  stoneParts: THREE.BufferGeometry[],
  pBase: THREE.Vector3,
  pTip: THREE.Vector3,
  bulgeUpVec: THREE.Vector3,
  bulgeLowVec: THREE.Vector3,
  tubeR: number,
  lowPoly: boolean
): void {
  const segs = lowPoly ? 6 : 11;
  const radSegs = lowPoly ? 4 : 6;
  const mid1 = pBase.clone().lerp(pTip, 0.34).add(bulgeUpVec);
  const mid2 = pBase.clone().lerp(pTip, 0.72).add(bulgeUpVec.clone().multiplyScalar(0.35));
  const upperFlame = new THREE.CubicBezierCurve3(pBase, mid1, mid2, pTip);

  const low1 = pBase.clone().lerp(pTip, 0.30).add(bulgeLowVec);
  const low2 = pBase.clone().lerp(pTip, 0.68).add(bulgeLowVec.clone().multiplyScalar(-0.42));
  const lowerFlame = new THREE.CubicBezierCurve3(pBase, low1, low2, pTip);

  stoneParts.push(
    new THREE.TubeGeometry(upperFlame, segs, tubeR, radSegs, false),
    new THREE.TubeGeometry(lowerFlame, segs, tubeR * 0.88, radSegs, false)
  );

  if (!lowPoly) {
    const center = upperFlame.getPoint(0.46).lerp(lowerFlame.getPoint(0.46), 0.5);
    const cuspStart = upperFlame.getPoint(0.28);
    const cuspEnd = lowerFlame.getPoint(0.64);
    const cuspPeak = center.clone().add(new THREE.Vector3(0, 0.04, 0.015));

    const foilA = new THREE.QuadraticBezierCurve3(
      cuspStart,
      cuspStart.clone().lerp(center, 0.65).add(bulgeUpVec.clone().multiplyScalar(0.22)),
      cuspPeak
    );
    const foilB = new THREE.QuadraticBezierCurve3(
      cuspPeak,
      cuspEnd.clone().lerp(center, 0.65).add(bulgeLowVec.clone().multiplyScalar(0.22)),
      cuspEnd
    );
    stoneParts.push(
      new THREE.TubeGeometry(foilA, 5, tubeR * 0.58, 5, false),
      new THREE.TubeGeometry(foilB, 5, tubeR * 0.58, 5, false)
    );

    const leafBud = new THREE.OctahedronGeometry(tubeR * 0.92, 0);
    leafBud.scale(0.9, 1.35, 0.65);
    leafBud.translate(cuspPeak.x, cuspPeak.y, cuspPeak.z + 0.012);
    stoneParts.push(leafBud);
  }
}

/**
 * Builds the film-matched Flamboyant High-Gothic cathedral bay architecture (`x in [-5.4 .. +5.4]`, `y in [0 .. 16.42m]`):
 *   1. Pier-to-pier Pointed Gothic Portal (`6.24m × 6.72m`) framed by ONE cohesive sculpted stone hood & carved
 *      3D Acanthus Foliate jamb capitals meeting the compound piers directly (ZERO 6-pipe parallel stacks, ZERO black holes!)
 *   2. Graceful S-curved Flamboyant Ogee Gable (`Wimperg`, apex `8.32m`) with lush 3D multi-frond Acanthus Leaf Crockets
 *      and a sculpted 3D Fleur-de-Lis Foliate Finial (`9.08m`)
 *   3. Tightly connected lacy 3D Flamboyant Gothic Y-Tracery, Trefoil, Soufflet & Mouchette stonework filling 100% of the
 *      gable tympanum and flanking spandrels over carved Gothic vine bas-relief limestone (ZERO stacked lines, ZERO circles!)
 *   4. Single clean Gothic gallery sill (`y = 7.40m`) + single crisp Upper Gallery Arch rib framing a genuine walkable
 *      `3.4m`-deep 3D Vaulted Upper Corridor Level with recessed walkway guardrail, wide bay-to-bay corridor passage arches,
 *      curved ribbed-limestone gallery vaulting, and 3 sunlit leaded outer lancet embrasures
 *   5. High Cross-Vault Clerestory Lunette single formeret rib (`12.82 -> 16.34m`) & 3 tall pointed Clerestory Lancets
 */
export function createOrnateGothicBayTraceryGeometries(lowPoly = false): {
  stoneGeo: THREE.BufferGeometry;
  filigreePanelGeo: THREE.BufferGeometry;
  warmRecessGeo: THREE.BufferGeometry;
  darkGalleryBackGeo: THREE.BufferGeometry;
} {
  const stoneParts: THREE.BufferGeometry[] = [];
  const foliateCapParts: THREE.BufferGeometry[] = [];
  const warmRecessParts: THREE.BufferGeometry[] = [];
  const darkGalleryBackParts: THREE.BufferGeometry[] = [];

  const shaftRadialSegs = lowPoly ? 6 : 10;

  // ── 1. Cohesive Pier-to-Pier Pointed Gothic Portal Frame, Carved Foliate Capitals & Compound Pier Transition ─
  const portalHoodHalfW = CATHEDRAL_ARCH_HALF_W + 0.14; // 3.26m
  const portalHoodSpringY = CATHEDRAL_ARCH_SPRING_Y; // 3.92m
  const portalHoodApexY = CATHEDRAL_ARCH_APEX_Y + 0.18; // 6.90m

  for (const sx of [-1, 1] as const) {
    // Primary fluted portal jamb respond shaft (`|x| = 3.26m`, `y = 0.44 .. 3.48m`)
    const jambR = 0.144;
    const jambH = 3.48 - 0.44;
    const jambShaft = new THREE.CylinderGeometry(jambR * 0.95, jambR, jambH, shaftRadialSegs);
    jambShaft.translate(sx * portalHoodHalfW, 0.44 + jambH * 0.5, 0.12);
    stoneParts.push(jambShaft);

    const baseLow = new THREE.CylinderGeometry(jambR * 1.32, jambR * 1.46, 0.22, 8);
    baseLow.translate(sx * portalHoodHalfW, 0.11, 0.12);
    const baseHigh = new THREE.CylinderGeometry(jambR * 1.04, jambR * 1.26, 0.22, 8);
    baseHigh.translate(sx * portalHoodHalfW, 0.33, 0.12);
    stoneParts.push(baseLow, baseHigh);

    // Richly carved 3D Gothic Acanthus Foliate Capital right at portal springline (`y = 3.46 .. 3.92m`)!
    pushFoliateGothicBellCapital(
      stoneParts,
      foliateCapParts,
      sx * portalHoodHalfW,
      3.46,
      0.12,
      jambR,
      0.42,
      lowPoly
    );

    // ONE bold, crisp sculpted Gothic portal hood arch + subtle inner bevel chamfer (NO 6 stacked tubes!)
    const mainHoodCurve = createRoundedGothicArchCurve3(
      sx,
      portalHoodHalfW,
      portalHoodSpringY,
      portalHoodApexY,
      0.13
    );
    const innerChamferCurve = createRoundedGothicArchCurve3(
      sx,
      CATHEDRAL_ARCH_HALF_W + 0.04,
      CATHEDRAL_ARCH_SPRING_Y,
      CATHEDRAL_ARCH_APEX_Y + 0.05,
      0.06
    );
    stoneParts.push(
      new THREE.TubeGeometry(mainHoodCurve, lowPoly ? 12 : 26, 0.100, lowPoly ? 6 : 8, false),
      new THREE.TubeGeometry(innerChamferCurve, lowPoly ? 10 : 22, 0.054, lowPoly ? 5 : 6, false)
    );

    // Twin bundled Compound Pier Respond Shafts (`|x| = 3.64m, 3.86m`) uniting the portal jamb seamlessly
    // into the 11-shaft clustered pier (`|x| = 3.98..5.40m`) with ZERO flat brick gap and ZERO black holes!
    // Shares ONE unified carved foliate capital band at portal springline (`3.46..3.92m`), then sweeps cleanly
    // past the `7.40m` gallery sill up to the upper-gallery arch springline (`8.68..9.08m`, matching `photo-1.jpg`!).
    const compoundPilaster = new THREE.BoxGeometry(0.46, 7.36, 0.16);
    compoundPilaster.translate(sx * 3.72, 3.68, 0.06);
    stoneParts.push(compoundPilaster);

    for (const rx of [3.64, 3.86]) {
      if (lowPoly && rx > 3.75) continue;
      const lowShaft = new THREE.CylinderGeometry(0.096, 0.104, 3.04, shaftRadialSegs);
      lowShaft.translate(sx * rx, 0.44 + 1.52, 0.11);
      const rBase = new THREE.CylinderGeometry(0.130, 0.146, 0.44, 8);
      rBase.translate(sx * rx, 0.22, 0.11);
      stoneParts.push(lowShaft, rBase);

      pushFoliateGothicBellCapital(stoneParts, foliateCapParts, sx * rx, 3.46, 0.11, 0.102, 0.42, lowPoly);

      // Continuous upper respond shaft rising cleanly from portal abacus (`4.00m`) to gallery sill (`7.38m`)
      const midShaft = new THREE.CylinderGeometry(0.090, 0.096, 3.38, shaftRadialSegs);
      midShaft.translate(sx * rx, 4.00 + 1.69, 0.108);
      const sillAnnulus = new THREE.CylinderGeometry(0.114, 0.114, 0.10, 8);
      sillAnnulus.translate(sx * rx, 7.40, 0.108);
      stoneParts.push(midShaft, sillAnnulus);
    }
  }

  // ── 2. Graceful S-Curved Flamboyant Ogee Gable (`Wimperg`), Bold 3D Acanthus Crockets & Fleur-de-Lis Finial ─
  const ogeeStartX = 3.48;
  const ogeeStartY = 3.96;
  const ogeeApexY = 8.36;
  const ogeeZ = 0.23;

  const createOgeeGableHalfCurve = (sx: -1 | 1, zOff = ogeeZ) =>
    new THREE.CubicBezierCurve3(
      new THREE.Vector3(sx * ogeeStartX, ogeeStartY, zOff),
      new THREE.Vector3(sx * 2.94, 5.92, zOff),
      new THREE.Vector3(sx * 0.68, 7.32, zOff),
      new THREE.Vector3(0, ogeeApexY, zOff)
    );

  const portalRightCurve = createRoundedGothicArchCurve3(
    1,
    portalHoodHalfW + 0.04,
    portalHoodSpringY,
    portalHoodApexY + 0.04,
    0.13
  );
  const ogeeRightCurve = createOgeeGableHalfCurve(1, ogeeZ);
  const portalSamples: Array<{ x: number; y: number }> = [];
  const ogeeSamples: Array<{ x: number; y: number }> = [];
  for (let si = 0; si <= 64; si++) {
    const t = si / 64;
    const pp = portalRightCurve.getPoint(t);
    const op = ogeeRightCurve.getPoint(t);
    portalSamples.push({ x: pp.x, y: pp.y });
    ogeeSamples.push({ x: op.x, y: op.y });
  }
  const sampleCurveYAtAbsX = (samples: Array<{ x: number; y: number }>, absX: number): number => {
    let bestY = samples[0].y;
    let bestD = Infinity;
    for (let i = 0; i < samples.length - 1; i++) {
      const a = samples[i];
      const b = samples[i + 1];
      const minX = Math.min(a.x, b.x);
      const maxX = Math.max(a.x, b.x);
      if (absX >= minX - 1e-4 && absX <= maxX + 1e-4) {
        const span = b.x - a.x;
        const frac = Math.abs(span) < 1e-5 ? 0.5 : (absX - a.x) / span;
        return a.y + (b.y - a.y) * frac;
      }
      const d = Math.abs(a.x - absX);
      if (d < bestD) {
        bestD = d;
        bestY = a.y;
      }
    }
    return bestY;
  };

  for (const sx of [-1, 1] as const) {
    // ONE bold sculpted S-curved Flamboyant Ogee Gable Moulding (NO double parallel straight sticks!)
    const ogeeCurve = createOgeeGableHalfCurve(sx, ogeeZ);
    stoneParts.push(
      new THREE.TubeGeometry(ogeeCurve, lowPoly ? 12 : 26, 0.104, lowPoly ? 5 : 8, false)
    );

    // Seven dramatic, bold 3-frond carved 3D Acanthus Leaf Crockets curling up along each ogee slope (`photo-1.jpg`)!
    const crocketFracs = lowPoly ? [0.20, 0.48, 0.76] : [0.14, 0.27, 0.40, 0.53, 0.66, 0.78, 0.89];
    for (const cf of crocketFracs) {
      const pt = ogeeCurve.getPoint(cf);
      const tan = ogeeCurve.getTangent(cf);
      const outX = sx * Math.abs(tan.y);
      const outY = Math.abs(tan.x);
      const normLen = Math.hypot(outX, outY) || 1;
      const nx = outX / normLen;
      const ny = outY / normLen;

      const mainFrond = new THREE.CatmullRomCurve3([
        new THREE.Vector3(pt.x - sx * 0.02, pt.y - 0.04, ogeeZ + 0.01),
        new THREE.Vector3(pt.x + nx * 0.22, pt.y + ny * 0.22 + 0.08, ogeeZ + 0.045),
        new THREE.Vector3(pt.x + nx * 0.34, pt.y + ny * 0.36 + 0.18, ogeeZ + 0.065),
        new THREE.Vector3(pt.x + nx * 0.21, pt.y + ny * 0.40 + 0.25, ogeeZ + 0.052),
      ]);
      stoneParts.push(new THREE.TubeGeometry(mainFrond, 6, 0.050, 5, false));

      if (!lowPoly) {
        const lowerLobe = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(pt.x + nx * 0.07, pt.y + ny * 0.05, ogeeZ + 0.02),
          new THREE.Vector3(pt.x + nx * 0.28 + sx * 0.08, pt.y + ny * 0.16 + 0.03, ogeeZ + 0.05),
          new THREE.Vector3(pt.x + nx * 0.25 + sx * 0.12, pt.y + ny * 0.10 - 0.02, ogeeZ + 0.042)
        );
        const leafBud = new THREE.SphereGeometry(0.058, 6, 5);
        leafBud.translate(pt.x + nx * 0.21, pt.y + ny * 0.40 + 0.25, ogeeZ + 0.055);
        stoneParts.push(new THREE.TubeGeometry(lowerLobe, 5, 0.036, 5, false), leafBud);
      }
    }
  }

  // Sculpted 3D Gothic Fleur-de-Lis / Acanthus Leaf Finial crowning the Ogee Gable (`y = 8.36 .. 9.18m`)
  {
    const finCollar = new THREE.CylinderGeometry(0.125, 0.096, 0.16, 8);
    finCollar.translate(0, ogeeApexY + 0.06, ogeeZ);
    const finStem = new THREE.CylinderGeometry(0.050, 0.078, 0.48, lowPoly ? 5 : 8);
    finStem.translate(0, ogeeApexY + 0.32, ogeeZ);
    const finSpear = new THREE.OctahedronGeometry(0.135, 0);
    finSpear.scale(0.70, 2.32, 0.60);
    finSpear.translate(0, ogeeApexY + 0.65, ogeeZ);
    stoneParts.push(finCollar, finStem, finSpear);

    for (const sx of [-1, 1] as const) {
      const petalCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * 0.03, ogeeApexY + 0.24, ogeeZ),
        new THREE.Vector3(sx * 0.24, ogeeApexY + 0.43, ogeeZ + 0.025),
        new THREE.Vector3(sx * 0.34, ogeeApexY + 0.35, ogeeZ + 0.03),
        new THREE.Vector3(sx * 0.26, ogeeApexY + 0.24, ogeeZ + 0.022),
      ]);
      stoneParts.push(new THREE.TubeGeometry(petalCurve, lowPoly ? 5 : 8, 0.044, 5, false));
    }
  }

  // ── 3. Flowing Curvilinear 3D Flamboyant Gothic Carved Limestone Tracery (`photo-1.jpg` Match!) ─
  //    Sculptural stone rib thickness (`0.038..0.048m`) & flowing diagonal S-curved mouchettes/trefoils
  //    over pale-limestone acanthus bas-relief (ZERO stacked parallel lines, ZERO tall hairpin sticks, ZERO circles!)
  //    A. Carved Pale-Limestone Gothic Acanthus Vine Bas-Relief Tympanum Backing (`warmRecessParts`)
  {
    const tympShape = new THREE.Shape();
    tympShape.moveTo(-3.16, sampleCurveYAtAbsX(portalSamples, 3.16) + 0.01);
    for (let xi = -2.88; xi <= 2.89; xi += 0.24) {
      tympShape.lineTo(xi, sampleCurveYAtAbsX(portalSamples, Math.abs(xi)) + 0.01);
    }
    tympShape.lineTo(3.16, sampleCurveYAtAbsX(portalSamples, 3.16) + 0.01);
    for (let xi = 3.16; xi >= -3.17; xi -= 0.26) {
      tympShape.lineTo(xi, sampleCurveYAtAbsX(ogeeSamples, Math.abs(xi)) - 0.01);
    }
    tympShape.closePath();
    const tympBackGeo = scaleShapeGeometryUvs(new THREE.ShapeGeometry(tympShape, 8), 0.78, 0.78);
    tympBackGeo.translate(0, 0, 0.055);
    warmRecessParts.push(tympBackGeo);
  }

  //    B. Central Gable Tympanum Centerpiece: Sculpted 3D Pointed Cusped Trefoil & Flowing Y-Tracery Soufflet (`y = 6.92..8.18m`)
  pushSculptedTrefoilCuspedArch(stoneParts, {
    cx: 0,
    halfW: 0.46,
    baseY: 6.92,
    springY: 7.36,
    apexY: 8.16,
    zFront: 0.165,
    tubeR: 0.044,
    withMullions: true,
    withInnerFoliage: true,
    lowPoly,
  });

  //    C. Disciplined Non-Overlapping Graduated Flamboyant Trefoil & Mouchette Crown Cells Across Both Tympanum Wings!
  //       Each cell sits cleanly in its own carved pocket between the portal hood and ogee gable (ZERO crossing wires!)
  for (const sx of [-1, 1] as const) {
    // Cell 1 (`|x| = 0.50 .. 1.18m`): Proportional sculpted Gothic cusped trefoil arch + Y-tracery
    const c1Bot = sampleCurveYAtAbsX(portalSamples, 0.84) + 0.03;
    const c1Top = sampleCurveYAtAbsX(ogeeSamples, 0.84) - 0.04;
    pushSculptedTrefoilCuspedArch(stoneParts, {
      cx: sx * 0.84,
      halfW: 0.32,
      baseY: c1Bot,
      springY: c1Bot + (c1Top - c1Bot) * 0.40,
      apexY: c1Top,
      zFront: 0.160,
      tubeR: 0.038,
      withMullions: true,
      withInnerFoliage: true,
      lowPoly,
    });

    // Cell 2 (`|x| = 1.22 .. 1.92m`): Proportional sculpted Gothic cusped trefoil arch + Y-tracery
    const c2Bot = sampleCurveYAtAbsX(portalSamples, 1.56) + 0.03;
    const c2Top = sampleCurveYAtAbsX(ogeeSamples, 1.56) - 0.04;
    pushSculptedTrefoilCuspedArch(stoneParts, {
      cx: sx * 1.56,
      halfW: 0.32,
      baseY: c2Bot,
      springY: c2Bot + (c2Top - c2Bot) * 0.42,
      apexY: c2Top,
      zFront: 0.158,
      tubeR: 0.036,
      withMullions: true,
      withInnerFoliage: true,
      lowPoly,
    });

    // Cell 3 (`|x| = 1.94 .. 2.94m`): Clean tapering Flamboyant Gothic `mouchette` flame-dagger nestled into the haunch!
    const mStartBot = sampleCurveYAtAbsX(portalSamples, 1.96) + 0.05;
    const mStartTop = sampleCurveYAtAbsX(ogeeSamples, 1.96) - 0.05;
    const mTipY = (sampleCurveYAtAbsX(portalSamples, 2.92) + sampleCurveYAtAbsX(ogeeSamples, 2.92)) * 0.5;
    pushFlamboyantMouchetteFlame(
      stoneParts,
      new THREE.Vector3(sx * 1.96, (mStartBot + mStartTop) * 0.5, 0.156),
      new THREE.Vector3(sx * 2.92, mTipY, 0.156),
      new THREE.Vector3(0, 0.24, 0.012),
      new THREE.Vector3(0, -0.22, 0.010),
      0.034,
      lowPoly
    );
  }

  //    D. Left & Right Upper Spandrels (`|x| = 0.80 .. 3.52m`, `y = ogee(x) .. 7.36m`):
  //       Three Disciplined, Non-Overlapping High-Gothic / Flamboyant Panels (proportional cusped trefoils, Y-tracery,
  //       and nested mouchette daggers — ZERO crossing spaghetti vines, ZERO tall skinny hairpins, ZERO circles!)
  for (const sx of [-1, 1] as const) {
    // Counter-clockwise outer contour for crisp front-facing lighting & bump relief
    const spShape = new THREE.Shape();
    if (sx === 1) {
      spShape.moveTo(0.80, 7.35);
      for (let xi = 0.80; xi <= 3.50; xi += 0.22) {
        spShape.lineTo(xi, Math.min(7.34, sampleCurveYAtAbsX(ogeeSamples, xi) + 0.02));
      }
      spShape.lineTo(3.52, 7.35);
    } else {
      spShape.moveTo(-3.52, 7.35);
      for (let xi = 3.50; xi >= 0.80; xi -= 0.22) {
        spShape.lineTo(-xi, Math.min(7.34, sampleCurveYAtAbsX(ogeeSamples, xi) + 0.02));
      }
      spShape.lineTo(-0.80, 7.35);
    }
    spShape.closePath();
    const spBackGeo = scaleShapeGeometryUvs(new THREE.ShapeGeometry(spShape, 6), 0.78, 0.78);
    spBackGeo.translate(0, 0, 0.052);
    warmRecessParts.push(spBackGeo);

    // Panel 1 — Inner Spandrel Wedge (`|x| = 1.02 .. 1.78m`): Compact Flamboyant Mouchette Dagger fitting the upper wedge cleanly!
    const p1BotY = sampleCurveYAtAbsX(ogeeSamples, 1.74) + 0.06;
    pushFlamboyantMouchetteFlame(
      stoneParts,
      new THREE.Vector3(sx * 1.04, 7.26, 0.144),
      new THREE.Vector3(sx * 1.76, p1BotY + 0.12, 0.144),
      new THREE.Vector3(0, 0.18, 0.012),
      new THREE.Vector3(0, -0.18, 0.008),
      0.034,
      lowPoly
    );

    // Panel 2 — Middle Spandrel Bay (`|x| = 1.84 .. 2.60m`): Proportional Cusped Gothic Trefoil & Y-Tracery (`y = 6.08..7.33m`)
    //           resting on a crisp stone transom bar (`y = 6.06m`) with a compact Gothic trefoil-dagger tucked below (`5.54..6.04m`)!
    const p2Cx = 2.22;
    const p2Hw = 0.36;
    const p2InnerBotY = sampleCurveYAtAbsX(ogeeSamples, p2Cx - p2Hw) + 0.03;
    const p2OuterBotY = sampleCurveYAtAbsX(ogeeSamples, p2Cx + p2Hw) + 0.03;
    const p2TransomY = Math.max(p2InnerBotY + 0.04, 6.10);

    // Dividing mullion between Panel 2 and Panel 3 (`|x| = 2.62m`, rising cleanly from ogee curve to gallery sill)
    const div23BotY = sampleCurveYAtAbsX(ogeeSamples, 2.62) + 0.03;
    const div23H = 7.34 - div23BotY;
    const div23 = new THREE.CylinderGeometry(0.034, 0.036, div23H, lowPoly ? 5 : 7);
    div23.translate(sx * 2.62, div23BotY + div23H * 0.5, 0.144);
    const p2Transom = new THREE.BoxGeometry(p2Hw * 2, 0.065, 0.08);
    p2Transom.translate(sx * p2Cx, p2TransomY, 0.140);
    stoneParts.push(div23, p2Transom);

    pushSculptedTrefoilCuspedArch(stoneParts, {
      cx: sx * p2Cx,
      halfW: p2Hw,
      baseY: p2TransomY + 0.02,
      springY: 6.78,
      apexY: 7.33,
      zFront: 0.144,
      tubeR: 0.038,
      withMullions: true,
      withInnerFoliage: true,
      lowPoly,
    });

    if (!lowPoly && p2TransomY - p2OuterBotY > 0.34) {
      pushFlamboyantMouchetteFlame(
        stoneParts,
        new THREE.Vector3(sx * (p2Cx - p2Hw * 0.72), p2TransomY - 0.06, 0.140),
        new THREE.Vector3(sx * (p2Cx + p2Hw * 0.82), p2OuterBotY + 0.08, 0.140),
        new THREE.Vector3(0, 0.16, 0.010),
        new THREE.Vector3(0, -0.16, 0.008),
        0.030,
        lowPoly
      );
    }

    // Panel 3 — Outer Spandrel Bay (`|x| = 2.66 .. 3.48m`): Divided by a sculpted Gothic Transom (`y = 5.74m`) into
    //           TWO balanced, square-proportioned Cusped Trefoil & Y-Tracery Registers (`1.55m` tall each — ZERO skinny pipes!)
    const p3Cx = 3.07;
    const p3Hw = 0.39;
    const p3TransomY = 5.76;
    const p3OuterBotY = sampleCurveYAtAbsX(ogeeSamples, 3.46) + 0.04;
    const p3CenterBotY = sampleCurveYAtAbsX(ogeeSamples, p3Cx) + 0.04;

    const p3OuterMulH = 7.34 - p3OuterBotY;
    const p3OuterMul = new THREE.CylinderGeometry(0.034, 0.036, p3OuterMulH, lowPoly ? 5 : 7);
    p3OuterMul.translate(sx * 3.47, p3OuterBotY + p3OuterMulH * 0.5, 0.144);
    const p3Transom = new THREE.BoxGeometry(p3Hw * 2 + 0.04, 0.072, 0.09);
    p3Transom.translate(sx * p3Cx, p3TransomY, 0.142);
    stoneParts.push(p3OuterMul, p3Transom);

    // Panel 3 Upper Register (`y = 5.79 .. 7.33m`): Rich Cusped Pointed Trefoil & Y-Tracery
    pushSculptedTrefoilCuspedArch(stoneParts, {
      cx: sx * p3Cx,
      halfW: p3Hw,
      baseY: p3TransomY + 0.03,
      springY: 6.72,
      apexY: 7.33,
      zFront: 0.146,
      tubeR: 0.040,
      withMullions: false,
      withInnerFoliage: true,
      lowPoly,
    });

    // Panel 3 Lower Register (`y = 4.62 .. 5.73m`): Rich Cusped Pointed Trefoil & Y-Tracery + Nested Haunch Mouchette
    pushSculptedTrefoilCuspedArch(stoneParts, {
      cx: sx * p3Cx,
      halfW: p3Hw,
      baseY: Math.max(p3CenterBotY, 4.72),
      springY: 5.20,
      apexY: p3TransomY - 0.03,
      zFront: 0.144,
      tubeR: 0.038,
      withMullions: false,
      withInnerFoliage: true,
      lowPoly,
    });
  }

  // ── 4. Single Clean Gothic Gallery Floor Sill (`y = 7.42m`) & Single Crisp Open Upper Gallery Arch (`7.16m × 4.78m`) ─
  //    Eliminates the 4 stacked horizontal cornice/balustrade bars and 3 stacked concentric gallery arch tubes!
  for (const sx of [-1, 1] as const) {
    // Interrupted cleanly at `|x| < 0.74m` so the sculpted ogee gable & fleur-de-lis finial crown upward unobstructed!
    const sillSpan = 5.26 - 0.74;
    const sillCx = sx * (0.74 + sillSpan * 0.5);
    const gallerySill = new THREE.BoxGeometry(sillSpan, 0.14, 0.24);
    gallerySill.translate(sillCx, 7.40, 0.12);
    stoneParts.push(gallerySill);
  }
  const upperClerestorySill = new THREE.BoxGeometry(10.52, 0.14, 0.22);
  upperClerestorySill.translate(0, 12.76, 0.11);
  stoneParts.push(upperClerestorySill);

  // ONE bold sculpted Gothic Arch Hood framing the wide-open walkable 3D Upper Gallery (`halfW = 3.64m`, `y = 7.46..12.34m`)
  const galOp = UPPER_GALLERY_OPENING_SPEC;
  {
    const goHalfW = galOp.halfW + 0.06;
    const shaftH = galOp.springY - galOp.baseY - 0.36;
    const rise = galOp.apexY + 0.08 - galOp.springY;
    for (const sx of [-1, 1] as const) {
      const jamb = new THREE.CylinderGeometry(0.092, 0.098, shaftH, shaftRadialSegs);
      jamb.translate(sx * goHalfW, galOp.baseY + shaftH * 0.5, 0.12);
      stoneParts.push(jamb);

      // Aligned right at upper-gallery arch springline (`y = 8.68 .. 9.08m`, matching `photo-1.jpg`!)
      pushFoliateGothicBellCapital(
        stoneParts,
        foliateCapParts,
        sx * goHalfW,
        galOp.springY - 0.40,
        0.12,
        0.098,
        0.38,
        lowPoly
      );

      const archCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(sx * goHalfW, galOp.springY, 0.13),
        new THREE.Vector3(sx * goHalfW * 0.60, galOp.springY + rise * 0.72, 0.13),
        new THREE.Vector3(0, galOp.apexY + 0.08, 0.13)
      );
      stoneParts.push(
        new THREE.TubeGeometry(archCurve, lowPoly ? 10 : 20, 0.105, lowPoly ? 5 : 8, false)
      );
    }
  }

  // ── 5. Continuous Walkable `3.4m`-Deep 3D Vaulted Upper Corridor Level (`z_local = -0.36 .. -3.68m`) ─
  //    Designed to look & feel like a genuine upper cathedral walkway level you could walk right down!
  const galDepth = 3.32;
  const galFrontZ = -0.36;
  const galBackZ = -3.68;
  const galMidZ = (galFrontZ + galBackZ) * 0.5; // -2.02m
  const galHalfSpanX = 5.44; // Overlaps adjacent `10.8m` bays by 4cm so zero diagonal sky seam ever opens!

  // Walkable stone corridor floor slab (`y = 7.38m`, top surface at `7.46m`)
  const galFloor = new THREE.BoxGeometry(galHalfSpanX * 2, 0.16, galDepth);
  galFloor.translate(0, 7.38, galMidZ);
  darkGalleryBackParts.push(galFloor);

  // Recessed open-pierced Gothic stone walkway guardrail (`z_local = -0.38m`, `y = 7.46 .. 7.94m`),
  // set back *inside* the upper corridor edge so you see *through* its open trefoil arches onto the sunlit upper floor
  // without adding stacked lines to the front nave wall!
  for (const sx of [-1, 1] as const) {
    const railStart = 0.86;
    const railEnd = 3.52;
    const railLen = railEnd - railStart;
    const railCx = sx * (railStart + railLen * 0.5);
    const coping = new THREE.BoxGeometry(railLen, 0.068, 0.14);
    coping.translate(railCx, 7.92, -0.38);
    stoneParts.push(coping);

    const openBays = lowPoly ? 3 : 5;
    const bw = railLen / openBays;
    for (let bi = 0; bi < openBays; bi++) {
      pushSculptedTrefoilCuspedArch(stoneParts, {
        cx: sx * (railStart + (bi + 0.5) * bw),
        halfW: bw * 0.45,
        baseY: 7.46,
        springY: 7.72,
        apexY: 7.89,
        zFront: -0.38,
        tubeR: 0.022,
        withMullions: true,
        withInnerFoliage: false,
        lowPoly,
      });
    }
  }

  // Seamless Curved Gothic Pointed Barrel-Vault Ceiling Shell (`y = 12.42m` front -> `12.94m` ridge -> `12.30m` back)
  {
    const archStepsPerHalf = lowPoly ? 5 : 9;
    const totalProfilePts = archStepsPerHalf * 2 + 1;
    const profileYZ: Array<[number, number]> = [];
    for (let pi = 0; pi <= archStepsPerHalf; pi++) {
      const t = pi / archStepsPerHalf;
      const z = galFrontZ + (galMidZ - galFrontZ) * t;
      const y = 12.42 + 0.52 * Math.sin(t * Math.PI * 0.5);
      profileYZ.push([y, z]);
    }
    for (let pi = 1; pi <= archStepsPerHalf; pi++) {
      const t = pi / archStepsPerHalf;
      const z = galMidZ + (galBackZ - galMidZ) * t;
      const y = 12.30 + 0.64 * Math.cos(t * Math.PI * 0.5);
      profileYZ.push([y, z]);
    }

    const vPos: number[] = [];
    const vUv: number[] = [];
    const xL = -galHalfSpanX;
    const xR = galHalfSpanX;
    const uSpan = (xR - xL) * 0.22;
    let arcAcc = 0;
    for (let pi = 0; pi < totalProfilePts - 1; pi++) {
      const [y0, z0] = profileYZ[pi];
      const [y1, z1] = profileYZ[pi + 1];
      const segLen = Math.hypot(y1 - y0, z1 - z0);
      const v0 = arcAcc * 0.26;
      const v1 = (arcAcc + segLen) * 0.26;
      arcAcc += segLen;

      vPos.push(xL, y0, z0, xR, y0, z0, xR, y1, z1);
      vUv.push(0, v0, uSpan, v0, uSpan, v1);

      vPos.push(xL, y0, z0, xR, y1, z1, xL, y1, z1);
      vUv.push(0, v0, uSpan, v1, 0, v1);
    }
    const galVaultGeo = new THREE.BufferGeometry();
    galVaultGeo.setAttribute('position', new THREE.Float32BufferAttribute(vPos, 3));
    galVaultGeo.setAttribute('uv', new THREE.Float32BufferAttribute(vUv, 2));
    galVaultGeo.computeVertexNormals();
    darkGalleryBackParts.push(galVaultGeo);
  }

  // Outer corridor stone wall (`z_local = -3.66m`) + stone bench dado (`y = 7.46..7.86m`) + 3 sunlit Gothic window alcoves!
  const corridorBenchDado = new THREE.BoxGeometry(galHalfSpanX * 2, 0.38, 0.24);
  corridorBenchDado.translate(0, 7.65, galBackZ + 0.14);
  stoneParts.push(corridorBenchDado);

  const galBackWallShape = new THREE.Shape();
  galBackWallShape.moveTo(-galHalfSpanX, 7.36);
  galBackWallShape.lineTo(galHalfSpanX, 7.36);
  galBackWallShape.lineTo(galHalfSpanX, 12.64);
  galBackWallShape.lineTo(-galHalfSpanX, 12.64);
  galBackWallShape.closePath();
  for (const ow of OUTER_GALLERY_WINDOW_SPECS) {
    const hole = new THREE.Path();
    tracePointedTriforiumOpeningPath(hole, ow);
    galBackWallShape.holes.push(hole);

    const wh = ow.springY - ow.baseY;
    for (const s of [-1, 1] as const) {
      const wJamb = new THREE.CylinderGeometry(0.064, 0.070, wh, lowPoly ? 5 : 7);
      wJamb.translate(ow.cx + s * ow.halfW, ow.baseY + wh * 0.5, galBackZ + 0.12);
      const wArch = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(ow.cx + s * ow.halfW, ow.springY, galBackZ + 0.12),
        new THREE.Vector3(ow.cx + s * ow.halfW * 0.62, ow.springY + (ow.apexY - ow.springY) * 0.72, galBackZ + 0.12),
        new THREE.Vector3(ow.cx, ow.apexY + 0.05, galBackZ + 0.12)
      );
      stoneParts.push(
        wJamb,
        new THREE.TubeGeometry(wArch, lowPoly ? 6 : 10, 0.070, lowPoly ? 4 : 6, false)
      );
    }
    const wMul = new THREE.BoxGeometry(0.048, (ow.apexY - ow.baseY) * 0.94, 0.085);
    wMul.translate(ow.cx, ow.baseY + (ow.apexY - ow.baseY) * 0.47, galBackZ + 0.09);
    stoneParts.push(wMul);
    if (!lowPoly) {
      for (const tf of [0.38, 0.74]) {
        const wTr = new THREE.BoxGeometry(ow.halfW * 1.92, 0.038, 0.07);
        wTr.translate(ow.cx, ow.baseY + wh * tf, galBackZ + 0.09);
        stoneParts.push(wTr);
      }
    }
  }
  const galBackGeo = scaleShapeGeometryUvs(new THREE.ShapeGeometry(galBackWallShape, lowPoly ? 8 : 14), 0.20, 0.20);
  galBackGeo.translate(0, 0, galBackZ + 0.02);
  darkGalleryBackParts.push(galBackGeo);

  // Sculpted Gothic vault ribs arching overhead along the walkable upper corridor!
  if (!lowPoly) {
    const galRidge = new THREE.CylinderGeometry(0.058, 0.058, 10.76, 6);
    galRidge.rotateZ(Math.PI * 0.5);
    galRidge.translate(0, 12.90, galMidZ);
    stoneParts.push(galRidge);

    for (const rx of [-3.56, 0, 3.56]) {
      const frontHalfRib = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(rx, 12.34, galFrontZ - 0.08),
        new THREE.Vector3(rx, 12.82, (galFrontZ + galMidZ) * 0.5),
        new THREE.Vector3(rx, 12.90, galMidZ)
      );
      const backHalfRib = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(rx, 12.90, galMidZ),
        new THREE.Vector3(rx, 12.78, (galMidZ + galBackZ) * 0.5),
        new THREE.Vector3(rx, 12.22, galBackZ + 0.08)
      );
      stoneParts.push(
        new THREE.TubeGeometry(frontHalfRib, 7, 0.068, 6, false),
        new THREE.TubeGeometry(backHalfRib, 7, 0.068, 6, false)
      );
    }
    for (const sx of [-1, 1] as const) {
      for (const sz of [-1, 1] as const) {
        const zCorner = sz < 0 ? galBackZ + 0.10 : galFrontZ - 0.10;
        const yCorner = sz < 0 ? 12.22 : 12.34;
        const diagGalRib = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(sx * 3.56, yCorner, zCorner),
          new THREE.Vector3(sx * 1.78, 12.78, (zCorner + galMidZ) * 0.5),
          new THREE.Vector3(0, 12.90, galMidZ)
        );
        stoneParts.push(new THREE.TubeGeometry(diagGalRib, 8, 0.056, 5, false));
      }
    }
  }

  // Wide, Tall Walkable Bay-to-Bay Corridor Passage Archways (`2.32m` wide × `4.18m` tall, `y = 7.46..11.64m`)
  // piercing through every transverse pier wall (`x = ±5.36m`) with sculpted 3D stone jambs & pointed arch mouldings!
  for (const sx of [-1, 1] as const) {
    const partShape = new THREE.Shape();
    partShape.moveTo(0.36, 7.36);
    partShape.lineTo(3.68, 7.36);
    partShape.lineTo(3.68, 12.64);
    partShape.lineTo(0.36, 12.64);
    partShape.closePath();
    const passSpec = {
      cx: 2.02,
      halfW: 1.16,
      baseY: 7.46,
      springY: 10.18,
      apexY: 11.64,
    };
    const passHole = new THREE.Path();
    tracePointedTriforiumOpeningPath(passHole, passSpec);
    partShape.holes.push(passHole);
    const partGeo = scaleShapeGeometryUvs(new THREE.ShapeGeometry(partShape, lowPoly ? 6 : 10), 0.22, 0.22);
    partGeo.rotateY(Math.PI * 0.5);
    if (sx === 1) {
      partGeo.scale(-1, 1, 1);
    }
    partGeo.translate(sx * 5.36, 0, 0);
    darkGalleryBackParts.push(partGeo);

    // Sculpted 3D stone jamb columns & pointed arch hood framing the walkable corridor doorway!
    if (!lowPoly) {
      const pX = sx * 5.26;
      const jH = passSpec.springY - passSpec.baseY;
      for (const ez of [-1, 1] as const) {
        const jZ = -passSpec.cx + ez * passSpec.halfW;
        const pJamb = new THREE.CylinderGeometry(0.072, 0.078, jH, 7);
        pJamb.translate(pX, passSpec.baseY + jH * 0.5, jZ);
        const pArch = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(pX, passSpec.springY, jZ),
          new THREE.Vector3(pX, passSpec.springY + (passSpec.apexY - passSpec.springY) * 0.72, -passSpec.cx + ez * passSpec.halfW * 0.62),
          new THREE.Vector3(pX, passSpec.apexY, -passSpec.cx)
        );
        stoneParts.push(pJamb, new THREE.TubeGeometry(pArch, 8, 0.076, 6, false));
      }
    }
  }

  // ── 6. High Cross-Vault Clerestory Lunette Single Wall-Arch (`Formeret`, `12.82 -> 16.34m`) & Triplet Lancets ─
  for (const sx of [-1, 1] as const) {
    const formeret = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(sx * 4.96, 12.82, 0.14),
      new THREE.Vector3(sx * 2.86, 15.42, 0.14),
      new THREE.Vector3(0, 16.34, 0.14)
    );
    stoneParts.push(new THREE.TubeGeometry(formeret, lowPoly ? 10 : 18, 0.11, lowPoly ? 5 : 8, false));
  }

  for (const ls of CLERESTORY_LANCET_SPECS) {
    const hw = ls.halfW;
    const shaftH = ls.springY - ls.baseY;
    const rise = ls.apexY - ls.springY;
    for (const side of [-1, 1] as const) {
      const jamb = new THREE.CylinderGeometry(0.062, 0.068, shaftH, lowPoly ? 5 : 7);
      jamb.translate(ls.cx + side * hw, ls.baseY + shaftH * 0.5, 0.11);
      stoneParts.push(jamb);

      const hood = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(ls.cx + side * hw, ls.springY, 0.115),
        new THREE.Vector3(ls.cx + side * hw * 0.62, ls.springY + rise * 0.72, 0.115),
        new THREE.Vector3(ls.cx, ls.apexY + 0.04, 0.115)
      );
      stoneParts.push(new THREE.TubeGeometry(hood, lowPoly ? 6 : 10, 0.066, lowPoly ? 4 : 6, false));
    }
    const centerMul = new THREE.BoxGeometry(0.048, (ls.apexY - ls.baseY) * 0.94, 0.075);
    centerMul.translate(ls.cx, ls.baseY + (ls.apexY - ls.baseY) * 0.47, 0.085);
    stoneParts.push(centerMul);

    for (const fracY of [0.36, 0.72]) {
      const transom = new THREE.BoxGeometry(hw * 1.94, 0.040, 0.065);
      transom.translate(ls.cx, ls.baseY + (ls.springY - ls.baseY) * fracY, 0.085);
      stoneParts.push(transom);
    }
  }

  const stoneGeo = mergeStaticGeometries(stoneParts);
  const filigreePanelGeo = mergeStaticGeometries(foliateCapParts);
  const warmRecessGeo = mergeStaticGeometries(warmRecessParts);
  const darkGalleryBackGeo = mergeStaticGeometries(darkGalleryBackParts);
  for (const p of stoneParts) p.dispose();
  for (const p of foliateCapParts) p.dispose();
  for (const p of warmRecessParts) p.dispose();
  for (const p of darkGalleryBackParts) p.dispose();

  return { stoneGeo, filigreePanelGeo, warmRecessGeo, darkGalleryBackGeo };
}

/**
 * Builds a refined, architecturally authentic High-Gothic moulded bell capital (`y = 0 .. 1.08m` local)
 * with double astragal necking, graceful concave Gothic bell, subtle carved vertical stone ribs,
 * cavetto shadow undercut, and stepped chamfered cornice abacus — strictly zero spiky cones or spheres.
 */
export function createOrnateGothicPierCapitalGeometry(lowPoly = false): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const segs = lowPoly ? 12 : 22;

  const bellProfile = [
    new THREE.Vector2(0.38, 0.0),
    new THREE.Vector2(0.45, 0.04),
    new THREE.Vector2(0.46, 0.08),
    new THREE.Vector2(0.40, 0.13),
    new THREE.Vector2(0.39, 0.18),
    new THREE.Vector2(0.43, 0.34),
    new THREE.Vector2(0.51, 0.54),
    new THREE.Vector2(0.62, 0.72),
    new THREE.Vector2(0.70, 0.82),
    new THREE.Vector2(0.65, 0.88), // crisp cavetto shadow undercut
    new THREE.Vector2(0.76, 0.94),
    new THREE.Vector2(0.78, 0.99),
    new THREE.Vector2(0.75, 1.02),
  ];
  parts.push(new THREE.LatheGeometry(bellProfile, segs));

  if (!lowPoly) {
    const ribCount = 12;
    for (let k = 0; k < ribCount; k++) {
      const a = (k / ribCount) * Math.PI * 2;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      const stalkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cosA * 0.40, 0.14, sinA * 0.40),
        new THREE.Vector3(cosA * 0.46, 0.40, sinA * 0.46),
        new THREE.Vector3(cosA * 0.59, 0.66, sinA * 0.59),
        new THREE.Vector3(cosA * 0.68, 0.81, sinA * 0.68),
      ]);
      parts.push(new THREE.TubeGeometry(stalkCurve, 7, 0.032, 5, false));
    }
  }

  const abacusLower = new THREE.BoxGeometry(0.88, 0.065, 1.38);
  abacusLower.translate(0, 1.01, 0);
  const abacusTop = new THREE.BoxGeometry(0.96, 0.085, 1.50);
  abacusTop.translate(0, 1.075, 0);
  parts.push(abacusLower, abacusTop);

  const merged = mergeStaticGeometries(parts);
  for (const p of parts) p.dispose();
  return merged;
}

/**
 * Builds the full film-matched Bundled High-Gothic Clustered Compound Pier (`+X` = inward into nave,
 * `Z` = along nave, `y = 0 .. 13.15m`):
 *   • 11 tightly bundled vertical limestone shafts in a stepped Gothic diamond plan (`z in [-1.42 .. +1.42m]`)
 *     uniting directly with the flanking portal jamb responds (ZERO blank wall or dark blind-lancet holes!)
 *   • Individual compact 2-tier moulded octagonal Gothic shaft bases (`y = 0 .. 0.52m`) — ZERO giant cone stumps!
 *   • Sculpted 3D Acanthus Foliate Capitals (`foliateCapsGeo`) at portal springline (`3.46..3.92m`),
 *     walkable upper gallery sill (`6.88..7.40m`), and main cathedral vault springline (`12.12..13.15m`)
 */
export function createClusteredGothicPierGeometries(lowPoly = false): {
  flutedShaftsGeo: THREE.BufferGeometry;
  mouldedTrimGeo: THREE.BufferGeometry;
  foliateCapsGeo: THREE.BufferGeometry;
} {
  const shaftParts: THREE.BufferGeometry[] = [];
  const trimParts: THREE.BufferGeometry[] = [];
  const foliateCapParts: THREE.BufferGeometry[] = [];
  const radSegs = lowPoly ? 6 : 10;

  // Stepped limestone masonry core binding the 11 bundled shafts
  const innerCore = new THREE.BoxGeometry(0.36, 12.56, 0.92);
  innerCore.translate(0.08, 6.56, 0);
  const outerBacking = new THREE.BoxGeometry(0.28, 12.56, 2.74);
  outerBacking.translate(-0.06, 6.56, 0);
  shaftParts.push(innerCore, outerBacking);

  // Compact low stepped floor socle hugging directly under the shaft cluster (ZERO protruding traffic cones!)
  const socleMain = new THREE.BoxGeometry(0.54, 0.16, 2.98);
  socleMain.translate(0.04, 0.08, 0);
  const socleFront = new THREE.BoxGeometry(0.28, 0.16, 0.90);
  socleFront.translate(0.26, 0.08, 0);
  trimParts.push(socleMain, socleFront);

  const shaftSpecs: Array<{
    ox: number;
    oz: number;
    r: number;
    tier: 'vault' | 'gallery' | 'portal';
  }> = [
    { ox: 0.25, oz: 0.0, r: 0.138, tier: 'vault' },
    { ox: 0.19, oz: 0.28, r: 0.108, tier: 'vault' },
    { ox: 0.19, oz: -0.28, r: 0.108, tier: 'vault' },
    { ox: 0.13, oz: 0.56, r: 0.114, tier: 'gallery' },
    { ox: 0.13, oz: -0.56, r: 0.114, tier: 'gallery' },
    { ox: 0.07, oz: 0.84, r: 0.106, tier: 'gallery' },
    { ox: 0.07, oz: -0.84, r: 0.106, tier: 'gallery' },
    { ox: 0.02, oz: 1.13, r: 0.102, tier: 'portal' },
    { ox: 0.02, oz: -1.13, r: 0.102, tier: 'portal' },
    { ox: -0.02, oz: 1.42, r: 0.108, tier: 'portal' },
    { ox: -0.02, oz: -1.42, r: 0.108, tier: 'portal' },
  ];

  const pushOctagonalShaftBase = (ox: number, oz: number, r: number) => {
    const b1 = new THREE.CylinderGeometry(r * 1.30, r * 1.44, 0.18, 8);
    b1.translate(ox, 0.24, oz);
    const b2 = new THREE.CylinderGeometry(r * 1.04, r * 1.26, 0.16, 8);
    b2.translate(ox, 0.41, oz);
    trimParts.push(b1, b2);
  };

  for (let si = 0; si < shaftSpecs.length; si++) {
    if (lowPoly && (si === 5 || si === 6 || si === 7 || si === 8)) continue;
    const sp = shaftSpecs[si];
    pushOctagonalShaftBase(sp.ox, sp.oz, sp.r);

    if (sp.tier === 'vault') {
      const h = 12.14 - 0.48;
      const cyl = new THREE.CylinderGeometry(sp.r * 0.95, sp.r, h, radSegs);
      cyl.translate(sp.ox, 0.48 + h * 0.5, sp.oz);
      shaftParts.push(cyl);

      for (const ay of [3.92, 7.40, 10.05]) {
        const ring = new THREE.CylinderGeometry(sp.r * 1.16, sp.r * 1.16, 0.080, 8);
        ring.translate(sp.ox, ay, sp.oz);
        trimParts.push(ring);
      }
      pushFoliateGothicBellCapital(trimParts, foliateCapParts, sp.ox, 12.12, sp.oz, sp.r * 1.08, 0.90, lowPoly);
    } else if (sp.tier === 'gallery') {
      // Sweeps cleanly up past portal & gallery sill rings to the upper gallery arch springline capital (`y = 8.66..9.08m`, matching `photo-1.jpg`!)
      const hLow = 8.68 - 0.48;
      const cylLow = new THREE.CylinderGeometry(sp.r * 0.95, sp.r, hLow, radSegs);
      cylLow.translate(sp.ox, 0.48 + hLow * 0.5, sp.oz);
      shaftParts.push(cylLow);

      for (const ay of [3.92, 7.40]) {
        const ring = new THREE.CylinderGeometry(sp.r * 1.15, sp.r * 1.15, 0.080, 8);
        ring.translate(sp.ox, ay, sp.oz);
        trimParts.push(ring);
      }
      pushFoliateGothicBellCapital(trimParts, foliateCapParts, sp.ox, 8.66, sp.oz, sp.r * 1.04, 0.40, lowPoly);

      const rUp = sp.r * 0.92;
      const hUp = 12.14 - 9.14;
      const cylUp = new THREE.CylinderGeometry(rUp * 0.96, rUp, hUp, radSegs);
      cylUp.translate(sp.ox, 9.14 + hUp * 0.5, sp.oz);
      shaftParts.push(cylUp);
      pushFoliateGothicBellCapital(trimParts, foliateCapParts, sp.ox, 12.12, sp.oz, rUp * 1.06, 0.90, lowPoly);
    } else {
      // Outer portal respond shafts: carved Acanthus Foliate Capital right at portal springline (`3.46..3.92m`, matching `photo-1.jpg`!)
      // + clean upper pier continuation through the `7.40m` gallery sill annulus up to the `8.68..9.08m` gallery springline capital!
      const hPortal = 3.48 - 0.48;
      const cylPortal = new THREE.CylinderGeometry(sp.r * 0.95, sp.r, hPortal, radSegs);
      cylPortal.translate(sp.ox, 0.48 + hPortal * 0.5, sp.oz);
      shaftParts.push(cylPortal);
      pushFoliateGothicBellCapital(trimParts, foliateCapParts, sp.ox, 3.46, sp.oz, sp.r * 1.06, 0.42, lowPoly);

      const rMid = sp.r * 0.90;
      const hMid = 8.68 - 4.00;
      const cylMid = new THREE.CylinderGeometry(rMid * 0.96, rMid, hMid, radSegs);
      cylMid.translate(sp.ox, 4.00 + hMid * 0.5, sp.oz);
      const sillRing = new THREE.CylinderGeometry(rMid * 1.16, rMid * 1.16, 0.085, 8);
      sillRing.translate(sp.ox, 7.40, sp.oz);
      shaftParts.push(cylMid);
      trimParts.push(sillRing);
      pushFoliateGothicBellCapital(trimParts, foliateCapParts, sp.ox, 8.68, sp.oz, rMid * 1.02, 0.38, lowPoly);

      const rUp = sp.r * 0.86;
      const hUp = 12.14 - 9.14;
      const cylUp = new THREE.CylinderGeometry(rUp * 0.96, rUp, hUp, radSegs);
      cylUp.translate(sp.ox, 9.14 + hUp * 0.5, sp.oz);
      shaftParts.push(cylUp);
      pushFoliateGothicBellCapital(trimParts, foliateCapParts, sp.ox, 12.12, sp.oz, rUp * 1.06, 0.90, lowPoly);
    }
  }

  // Compact stepped diamond vault-springing & gallery impost mouldings (hugging the shafts with ZERO overhanging shelf corners!)
  const topWallBand = new THREE.BoxGeometry(0.34, 0.12, 2.94);
  topWallBand.translate(-0.05, 13.10, 0);
  const topRespondCap = new THREE.CylinderGeometry(0.36, 0.32, 0.12, 8);
  topRespondCap.translate(0.22, 13.10, 0);
  const midWallBand = new THREE.BoxGeometry(0.30, 0.11, 2.90);
  midWallBand.translate(-0.05, 7.40, 0);
  trimParts.push(topWallBand, topRespondCap, midWallBand);

  const flutedShaftsGeo = mergeStaticGeometries(shaftParts);
  const mouldedTrimGeo = mergeStaticGeometries(trimParts);
  const foliateCapsGeo = mergeStaticGeometries(foliateCapParts);
  for (const p of shaftParts) p.dispose();
  for (const p of trimParts) p.dispose();
  for (const p of foliateCapParts) p.dispose();

  return { flutedShaftsGeo, mouldedTrimGeo, foliateCapsGeo };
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
