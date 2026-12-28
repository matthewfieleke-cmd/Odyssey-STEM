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
 * Shared canonical dimensions for the film-proportioned High-Gothic portal archways
 * (`±2.46m` = `4.92m` wide × `6.52m` tall, leaving generous headroom for the crocketed gable,
 * wide open 3D upper gallery archway, and high cross-vault clerestory lunette windows!).
 */
export const CATHEDRAL_ARCH_HALF_W = 2.46;
export const CATHEDRAL_ARCH_SPRING_Y = 4.18;
export const CATHEDRAL_ARCH_APEX_Y = 6.52;

export interface TriforiumOpeningSpec {
  cx: number;
  halfW: number;
  baseY: number;
  springY: number;
  apexY: number;
}

/**
 * Wide, soaring pointed High-Gothic Upper Gallery Archway (`7.12m` wide × `5.14m` tall,
 * `y = 7.04 .. 12.18m`) cut completely open through each bay wall into a `3.4m`-deep
 * vaulted 3D side-aisle gallery chamber — matching the purple-circled upper bays in the film!
 */
export const UPPER_GALLERY_OPENING_SPEC: TriforiumOpeningSpec = {
  cx: 0.0,
  halfW: 3.56,
  baseY: 7.04,
  springY: 8.92,
  apexY: 12.18,
};

export const TRIFORIUM_GALLERY_OPENINGS: readonly TriforiumOpeningSpec[] = [
  UPPER_GALLERY_OPENING_SPEC,
] as const;

/**
 * Sunlit leaded Gothic lancet triplet set into the back wall (`|x_world| ≈ 10.6m`) inside
 * each open 3D upper gallery bay so warm daylight & diagonal sunbeams stream visibly through the gallery arches.
 */
export const OUTER_GALLERY_WINDOW_SPECS: readonly TriforiumOpeningSpec[] = [
  { cx: -2.18, halfW: 0.64, baseY: 7.64, springY: 10.04, apexY: 11.12 },
  { cx: 0.0, halfW: 0.74, baseY: 7.64, springY: 10.36, apexY: 11.56 },
  { cx: 2.18, halfW: 0.64, baseY: 7.64, springY: 10.04, apexY: 11.12 },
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
 * Helper: pushes a fine sculpted vertical cusped Gothic blind-lancet niche (`stoneParts` + `warmRecessParts`)
 * with slender mullion colonnettes, pointed outer arch, and delicate inner Gothic trefoil-cusp foils
 * (strictly vertical/pointed Gothic lancet geometry — ZERO circular wheel medallions!).
 */
function pushVerticalCuspedLancetNiche(
  stoneParts: THREE.BufferGeometry[],
  warmRecessParts: THREE.BufferGeometry[],
  opts: {
    cx: number;
    halfW: number;
    baseY: number;
    springY: number;
    apexY: number;
    zFront: number;
    tubeR?: number;
    includeBackPanel?: boolean;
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
    tubeR = 0.036,
    includeBackPanel = true,
    lowPoly = false,
  } = opts;
  if (apexY - baseY < 0.28 || halfW < 0.08) return;

  if (includeBackPanel) {
    const nicheShape = new THREE.Shape();
    tracePointedTriforiumOpeningPath(nicheShape, { cx, halfW, baseY, springY, apexY });
    const nicheGeo = scaleShapeGeometryUvs(new THREE.ShapeGeometry(nicheShape, lowPoly ? 6 : 10), 0.28, 0.28);
    nicheGeo.translate(0, 0, zFront);
    warmRecessParts.push(nicheGeo);
  }

  const shaftH = Math.max(0.12, springY - baseY);
  const radSegs = lowPoly ? 5 : 7;
  const rise = Math.max(0.14, apexY - springY);

  for (const side of [-1, 1] as const) {
    if (springY > baseY + 0.12) {
      const jamb = new THREE.CylinderGeometry(tubeR * 0.88, tubeR * 0.96, shaftH, radSegs);
      jamb.translate(cx + side * halfW, baseY + shaftH * 0.5, zFront + tubeR * 0.9);
      stoneParts.push(jamb);
    }

    const archCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(cx + side * halfW, springY, zFront + tubeR),
      new THREE.Vector3(cx + side * halfW * 0.60, springY + rise * 0.72, zFront + tubeR),
      new THREE.Vector3(cx, apexY, zFront + tubeR)
    );
    stoneParts.push(
      new THREE.TubeGeometry(archCurve, lowPoly ? 6 : 9, tubeR, lowPoly ? 4 : 6, false)
    );

    // Delicate inner pointed Gothic cusp foil inside the lancet head (zero circles!)
    if (!lowPoly && halfW >= 0.16 && rise >= 0.26) {
      const cuspTipX = cx + side * halfW * 0.34;
      const cuspTipY = springY + rise * 0.42;
      const lowerFoil = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(cx + side * halfW * 0.90, springY - 0.04, zFront + tubeR * 0.75),
        new THREE.Vector3(cx + side * halfW * 0.82, springY + rise * 0.26, zFront + tubeR * 0.75),
        new THREE.Vector3(cuspTipX, cuspTipY, zFront + tubeR * 0.75)
      );
      const upperFoil = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(cuspTipX, cuspTipY, zFront + tubeR * 0.75),
        new THREE.Vector3(cx + side * halfW * 0.36, springY + rise * 0.76, zFront + tubeR * 0.75),
        new THREE.Vector3(cx, apexY - 0.06, zFront + tubeR * 0.75)
      );
      stoneParts.push(
        new THREE.TubeGeometry(lowerFoil, 5, tubeR * 0.56, 5, false),
        new THREE.TubeGeometry(upperFoil, 5, tubeR * 0.56, 5, false)
      );
    }
  }
}

/**
 * Builds the film-matched High-Gothic cathedral bay architecture (`x in [-5.4 .. +5.4]`, `y in [0 .. 16.42m]`):
 *   1. Pier-to-pier 6-order stepped Gothic portal jambs, octagonal bases, capitals & moulded archivolts (`|x| = 2.52..3.46m`)
 *   2. Flanking crocketed gable buttress pinnacles & full-height cusped blind-lancet panels (`|x| = 3.56..4.34m`, ZERO blank brick!)
 *   3. Steep crocketed Gothic Gable (`Wimperg`, apex `8.16m`) + fleuron finial + fine vertical cusped-lancet gable & spandrel tracery
 *   4. Open pierced Gothic stone gallery balustrade (`y = 7.04..7.62m`) + grand 3-order wide-open pointed Upper Gallery Arch (`7.12m × 5.14m`)
 *   5. Genuine `3.4m`-deep 3D Vaulted Upper Side-Aisle Gallery Chamber (`z_local = -0.48..-3.62m`) with vaulted ceiling, transverse aisle arches,
 *      interior groin ribs, and sunlit outer gallery window cutouts (`OUTER_GALLERY_WINDOW_SPECS`)
 *   6. High Cross-Vault Clerestory Lunette wall-ribs (`formeret`, `12.80 -> 16.34m`) & 3 tall pointed Clerestory Lancet stone frames (`y = 12.94..15.92m`)
 *
 * Strictly zero decorative circles, zero stretched collage sheets, and zero flat empty brick walls.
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

  // ── 1. Six-Order Deeply Splayed High-Gothic Portal Jambs & Moulded Archivolts (`|x| = 2.52 .. 3.46m`) ─
  const orders = [
    { halfW: 2.52, springY: 4.18, apexY: 6.58, tubeR: 0.066, zOff: 0.065 },
    { halfW: 2.70, springY: 4.21, apexY: 6.70, tubeR: 0.072, zOff: 0.112 },
    { halfW: 2.88, springY: 4.24, apexY: 6.82, tubeR: 0.076, zOff: 0.160 },
    { halfW: 3.07, springY: 4.27, apexY: 6.94, tubeR: 0.080, zOff: 0.208 },
    { halfW: 3.26, springY: 4.30, apexY: 7.06, tubeR: 0.084, zOff: 0.256 },
    { halfW: 3.46, springY: 4.33, apexY: 7.18, tubeR: 0.088, zOff: 0.304 },
  ];

  const shaftRadialSegs = lowPoly ? 6 : 10;
  for (let oi = 0; oi < orders.length; oi++) {
    if (lowPoly && oi % 2 === 1 && oi !== 5) continue;
    const ord = orders[oi];
    for (const sx of [-1, 1] as const) {
      const shaftH = ord.springY - 0.42;
      const shaft = new THREE.CylinderGeometry(ord.tubeR * 0.84, ord.tubeR * 0.90, shaftH, shaftRadialSegs);
      shaft.translate(sx * ord.halfW, 0.42 + shaftH * 0.5, ord.zOff);
      stoneParts.push(shaft);

      // Compact 2-tier octagonal Gothic shaft plinth base (zero giant cone overhang)
      const baseLow = new THREE.CylinderGeometry(ord.tubeR * 1.24, ord.tubeR * 1.36, 0.22, 8);
      baseLow.translate(sx * ord.halfW, 0.11, ord.zOff);
      const baseHigh = new THREE.CylinderGeometry(ord.tubeR * 0.96, ord.tubeR * 1.20, 0.20, 8);
      baseHigh.translate(sx * ord.halfW, 0.32, ord.zOff);
      stoneParts.push(baseLow, baseHigh);

      if (!lowPoly && oi % 2 === 0) {
        for (const ay of [1.62, 2.92]) {
          const annulet = new THREE.TorusGeometry(ord.tubeR * 1.02, 0.020, 5, 10);
          annulet.rotateX(Math.PI * 0.5);
          annulet.translate(sx * ord.halfW, ay, ord.zOff);
          stoneParts.push(annulet);
        }
      }

      // Smooth concave Gothic bell jamb capital + chamfered abacus
      const cap = new THREE.CylinderGeometry(ord.tubeR * 1.50, ord.tubeR * 0.88, 0.26, shaftRadialSegs);
      cap.translate(sx * ord.halfW, ord.springY - 0.02, ord.zOff);
      const abacus = new THREE.BoxGeometry(ord.tubeR * 2.5, 0.075, ord.tubeR * 2.2);
      abacus.translate(sx * ord.halfW, ord.springY + 0.13, ord.zOff);
      stoneParts.push(cap, abacus);

      const archCurve = createRoundedGothicArchCurve3(sx, ord.halfW, ord.springY, ord.apexY, ord.zOff);
      stoneParts.push(
        new THREE.TubeGeometry(archCurve, lowPoly ? 10 : 24, ord.tubeR, lowPoly ? 5 : 8, false)
      );
    }

    // Deep cavetto shadow grooves between nested stone archivolts
    if (!lowPoly && oi < orders.length - 1) {
      for (const sx of [-1, 1] as const) {
        const grooveCurve = createRoundedGothicArchCurve3(
          sx,
          ord.halfW + 0.09,
          ord.springY + 0.015,
          ord.apexY + 0.06,
          ord.zOff + 0.01
        );
        warmRecessParts.push(new THREE.TubeGeometry(grooveCurve, 16, 0.044, 5, false));
      }
    }
  }

  // ── 2. Flanking Pinnacled Gable Buttresses & Full-Height Cusped Blind-Lancet Panels (`|x| = 3.56 .. 4.36m`) ─
  //    Bridges 100% of the space between the outer portal jamb (`±3.46m`) and the clustered piers (`±4.24..5.40m`)!
  for (const sx of [-1, 1] as const) {
    // Low-relief Gothic springline string-course tying jamb capitals into the flanking pier (zero boxy shelf protrusion!)
    const impost = new THREE.BoxGeometry(1.76, 0.085, 0.11);
    impost.translate(sx * 3.44, 4.36, 0.06);
    stoneParts.push(impost);

    // Sculpted square Gothic Gable Buttress Pilaster & Crocketed Spirelet Pinnacle (`x = ±3.62m`, `y = 0 .. 8.08m`)
    const buttressShaft = new THREE.BoxGeometry(0.22, 6.94, 0.24);
    buttressShaft.translate(sx * 3.62, 3.47, 0.16);
    const buttressGablet = new THREE.ConeGeometry(0.18, 0.96, 4);
    buttressGablet.rotateY(Math.PI * 0.25);
    buttressGablet.translate(sx * 3.62, 7.46, 0.18);
    const buttressFinial = new THREE.OctahedronGeometry(0.065, 0);
    buttressFinial.scale(0.8, 1.8, 0.8);
    buttressFinial.translate(sx * 3.62, 8.00, 0.18);
    stoneParts.push(buttressShaft, buttressGablet, buttressFinial);

    // Full-height carved vertical cusped blind-lancet panels (`x = ±4.02m`, bridging buttress `3.73m` to pier `4.32m`)
    pushVerticalCuspedLancetNiche(stoneParts, warmRecessParts, {
      cx: sx * 4.02,
      halfW: 0.25,
      baseY: 0.46,
      springY: 3.72,
      apexY: 4.24,
      zFront: 0.035,
      tubeR: 0.038,
      includeBackPanel: true,
      lowPoly,
    });
    pushVerticalCuspedLancetNiche(stoneParts, warmRecessParts, {
      cx: sx * 4.02,
      halfW: 0.25,
      baseY: 4.46,
      springY: 6.26,
      apexY: 6.84,
      zFront: 0.035,
      tubeR: 0.038,
      includeBackPanel: true,
      lowPoly,
    });
  }

  // ── 3. Steep Crocketed Gothic Gable (`Wimperg`, apex `8.18m`) + Vertical Cusped-Lancet Gable & Spandrel Tracery ─
  const gableStartX = 3.58;
  const gableStartY = 4.54;
  const gableApexY = 8.18;
  const gableZ = 0.32;

  for (const sx of [-1, 1] as const) {
    // Double-order moulded raking gable cornice beams + cavetto shadow groove between orders
    const outerSlope = new THREE.LineCurve3(
      new THREE.Vector3(sx * gableStartX, gableStartY, gableZ),
      new THREE.Vector3(0, gableApexY, gableZ)
    );
    const innerSlope = new THREE.LineCurve3(
      new THREE.Vector3(sx * (gableStartX - 0.15), gableStartY - 0.07, gableZ - 0.04),
      new THREE.Vector3(0, gableApexY - 0.18, gableZ - 0.04)
    );
    stoneParts.push(
      new THREE.TubeGeometry(outerSlope, 2, 0.082, lowPoly ? 5 : 7, false),
      new THREE.TubeGeometry(innerSlope, 2, 0.054, lowPoly ? 4 : 6, false)
    );
    if (!lowPoly) {
      const slopeShadow = new THREE.LineCurve3(
        new THREE.Vector3(sx * (gableStartX - 0.08), gableStartY - 0.035, gableZ - 0.025),
        new THREE.Vector3(0, gableApexY - 0.09, gableZ - 0.025)
      );
      warmRecessParts.push(new THREE.TubeGeometry(slopeShadow, 2, 0.038, 5, false));
    }

    // Seven sculpted upward-curling Gothic leaf crockets climbing each gable slope!
    const crocketCount = lowPoly ? 4 : 7;
    for (let ci = 1; ci <= crocketCount; ci++) {
      const frac = ci / (crocketCount + 0.55);
      const cx = sx * gableStartX * (1 - frac);
      const cy = gableStartY + (gableApexY - gableStartY) * frac;
      const crocketCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cx + sx * 0.05, cy - 0.03, gableZ + 0.01),
        new THREE.Vector3(cx + sx * 0.17, cy + 0.13, gableZ + 0.035),
        new THREE.Vector3(cx + sx * 0.11, cy + 0.25, gableZ + 0.045),
      ]);
      stoneParts.push(new THREE.TubeGeometry(crocketCurve, 5, 0.040, 5, false));
    }

    // Twin outer spandrel vertical cusped lancets (`|x| = 2.94, 3.34`, `y = 5.15 .. 6.86m`) under the gallery cornice
    if (!lowPoly) {
      pushVerticalCuspedLancetNiche(stoneParts, warmRecessParts, {
        cx: sx * 3.34,
        halfW: 0.15,
        baseY: 5.16,
        springY: 6.46,
        apexY: 6.86,
        zFront: 0.04,
        tubeR: 0.030,
        includeBackPanel: true,
        lowPoly,
      });
      pushVerticalCuspedLancetNiche(stoneParts, warmRecessParts, {
        cx: sx * 2.94,
        halfW: 0.15,
        baseY: 5.56,
        springY: 6.50,
        apexY: 6.86,
        zFront: 0.04,
        tubeR: 0.028,
        includeBackPanel: true,
        lowPoly,
      });
    }
  }

  // Sculpted Gothic Cross-Bud Fleuron Finial crowning the Gable Peak (`y = 8.18 .. 8.82m`)
  const finialStem = new THREE.CylinderGeometry(0.046, 0.066, 0.60, lowPoly ? 5 : 8);
  finialStem.translate(0, gableApexY + 0.28, gableZ);
  const finialCrossArms = new THREE.BoxGeometry(0.34, 0.082, 0.092);
  finialCrossArms.translate(0, gableApexY + 0.38, gableZ);
  const finialCrownBud = new THREE.OctahedronGeometry(0.090, 0);
  finialCrownBud.scale(0.78, 1.62, 0.78);
  finialCrownBud.translate(0, gableApexY + 0.62, gableZ);
  stoneParts.push(finialStem, finialCrossArms, finialCrownBud);

  // Fine Graduated Vertical Cusped-Lancet Tracery inside the Triangular Gable Tympanum (ZERO circles!)
  // Shaded recessed back panels (`includeBackPanel: true`) give deep sculptural 3D relief even from spawn!
  pushVerticalCuspedLancetNiche(stoneParts, warmRecessParts, {
    cx: 0,
    halfW: 0.22,
    baseY: 7.16,
    springY: 7.62,
    apexY: 7.96,
    zFront: 0.21,
    tubeR: 0.030,
    includeBackPanel: true,
    lowPoly,
  });
  if (!lowPoly) {
    for (const sx of [-1, 1] as const) {
      pushVerticalCuspedLancetNiche(stoneParts, warmRecessParts, {
        cx: sx * 0.52,
        halfW: 0.19,
        baseY: 7.04,
        springY: 7.34,
        apexY: 7.58,
        zFront: 0.21,
        tubeR: 0.028,
        includeBackPanel: true,
        lowPoly,
      });
      pushVerticalCuspedLancetNiche(stoneParts, warmRecessParts, {
        cx: sx * 1.00,
        halfW: 0.17,
        baseY: 6.80,
        springY: 6.98,
        apexY: 7.14,
        zFront: 0.21,
        tubeR: 0.026,
        includeBackPanel: true,
        lowPoly,
      });
      pushVerticalCuspedLancetNiche(stoneParts, warmRecessParts, {
        cx: sx * 1.46,
        halfW: 0.15,
        baseY: 6.46,
        springY: 6.58,
        apexY: 6.72,
        zFront: 0.21,
        tubeR: 0.024,
        includeBackPanel: true,
        lowPoly,
      });
    }
  }

  // ── 4. Gallery Floor String-Course (`y = 6.96m`), Open Pierced Gothic Stone Balustrade (`7.04..7.62m`),
  //       & Grand 3-Order Pointed Open Upper Gallery Archway (`7.12m` wide × `5.14m` tall) ─
  for (const cy of [6.96, 12.74]) {
    const corniceTop = new THREE.BoxGeometry(10.58, 0.13, 0.24);
    corniceTop.translate(0, cy + 0.04, 0.12);
    const corniceBed = new THREE.BoxGeometry(10.54, 0.08, 0.16);
    corniceBed.translate(0, cy - 0.06, 0.08);
    stoneParts.push(corniceTop, corniceBed);
  }

  // Open Pierced Gothic Stone Gallery Balustrade (`y = 7.04 .. 7.62m`) flanking the central gable peak
  for (const sx of [-1, 1] as const) {
    // Runs from `|x| = 1.08m` (meeting the raking gable slope cleanly!) out to `|x| = 3.56m`
    const railLen = 2.48;
    const railCx = sx * 2.32;
    const topHandrail = new THREE.BoxGeometry(railLen, 0.085, 0.18);
    topHandrail.translate(railCx, 7.60, 0.10);
    const bottomPlinth = new THREE.BoxGeometry(railLen, 0.075, 0.18);
    bottomPlinth.translate(railCx, 7.06, 0.10);
    stoneParts.push(topHandrail, bottomPlinth);

    const bayCount = lowPoly ? 3 : 5;
    const subW = railLen / bayCount;
    for (let bi = 0; bi < bayCount; bi++) {
      const bcx = sx * (1.08 + (bi + 0.5) * subW);
      pushVerticalCuspedLancetNiche(stoneParts, warmRecessParts, {
        cx: bcx,
        halfW: subW * 0.44,
        baseY: 7.10,
        springY: 7.36,
        apexY: 7.55,
        zFront: 0.06,
        tubeR: 0.024,
        includeBackPanel: false,
        lowPoly,
      });
    }
  }

  // Grand 3-Order Stepped Pointed Upper Gallery Archivolts & Respond Shafts (`halfW = 3.60..3.96m`, `y = 7.04..12.56m`)
  const galOp = UPPER_GALLERY_OPENING_SPEC;
  const galleryOrders = [
    { halfW: galOp.halfW + 0.04, springY: galOp.springY, apexY: galOp.apexY + 0.06, tubeR: 0.082, zOff: 0.08 },
    { halfW: galOp.halfW + 0.21, springY: galOp.springY + 0.03, apexY: galOp.apexY + 0.22, tubeR: 0.088, zOff: 0.14 },
    { halfW: galOp.halfW + 0.38, springY: galOp.springY + 0.06, apexY: galOp.apexY + 0.38, tubeR: 0.094, zOff: 0.20 },
  ];
  for (let gi = 0; gi < galleryOrders.length; gi++) {
    if (lowPoly && gi === 1) continue;
    const go = galleryOrders[gi];
    const shaftH = go.springY - galOp.baseY;
    const rise = go.apexY - go.springY;
    for (const sx of [-1, 1] as const) {
      const jamb = new THREE.CylinderGeometry(go.tubeR * 0.84, go.tubeR * 0.90, shaftH, lowPoly ? 5 : 8);
      jamb.translate(sx * go.halfW, galOp.baseY + shaftH * 0.5, go.zOff);
      const cap = new THREE.CylinderGeometry(go.tubeR * 1.46, go.tubeR * 0.86, 0.20, lowPoly ? 5 : 8);
      cap.translate(sx * go.halfW, go.springY, go.zOff);
      stoneParts.push(jamb, cap);

      const archCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(sx * go.halfW, go.springY, go.zOff),
        new THREE.Vector3(sx * go.halfW * 0.62, go.springY + rise * 0.72, go.zOff),
        new THREE.Vector3(0, go.apexY, go.zOff)
      );
      stoneParts.push(
        new THREE.TubeGeometry(archCurve, lowPoly ? 10 : 18, go.tubeR, lowPoly ? 5 : 7, false)
      );

      if (!lowPoly && gi < 2) {
        const groove = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(sx * (go.halfW + 0.085), go.springY + 0.015, go.zOff + 0.01),
          new THREE.Vector3(sx * (go.halfW + 0.085) * 0.62, go.springY + rise * 0.72, go.zOff + 0.01),
          new THREE.Vector3(0, go.apexY + 0.08, go.zOff + 0.01)
        );
        warmRecessParts.push(new THREE.TubeGeometry(groove, 14, 0.046, 5, false));
      }
    }
  }

  // Upper gallery spandrel vertical cusped lancets (`|x| = 4.18m`, `y = 7.12 .. 12.42m`) beside the clustered piers
  for (const sx of [-1, 1] as const) {
    pushVerticalCuspedLancetNiche(stoneParts, warmRecessParts, {
      cx: sx * 4.18,
      halfW: 0.18,
      baseY: 7.14,
      springY: 11.68,
      apexY: 12.42,
      zFront: 0.035,
      tubeR: 0.032,
      includeBackPanel: true,
      lowPoly,
    });
  }

  // ── 5. Real `3.4m`-Deep Airtight 3D Ribbed-Vault Upper Side-Aisle Gallery Chamber (`z_local = -0.36 .. -3.68m`) ─
  const galDepth = 3.32;
  const galFrontZ = -0.36;
  const galBackZ = -3.68;
  const galMidZ = (galFrontZ + galBackZ) * 0.5; // -2.02m
  const galHalfSpanX = 5.44; // Overlaps adjacent `10.8m` gallery bays by 4cm so zero diagonal sky seam ever opens!

  // Gallery stone floor slab (`y = 6.92m`) with tiled stone UVs
  const galFloor = new THREE.BoxGeometry(galHalfSpanX * 2, 0.16, galDepth);
  galFloor.translate(0, 6.92, galMidZ);
  darkGalleryBackParts.push(galFloor);

  // Seamless Curved Gothic Pointed Barrel-Vault Ceiling Shell (`y = 12.36m` front -> `12.92m` ridge -> `12.26m` back)
  // Built as a continuous extruded ribbon mesh with ashlar stone UVs so ZERO sky/fog gap can appear from any angle!
  {
    const archStepsPerHalf = lowPoly ? 5 : 9;
    const totalProfilePts = archStepsPerHalf * 2 + 1;
    const profileYZ: Array<[number, number]> = [];
    for (let pi = 0; pi <= archStepsPerHalf; pi++) {
      const t = pi / archStepsPerHalf;
      // Front half (`galFrontZ = -0.36` -> `galMidZ = -2.02`), arching smoothly up to pointed ridge `12.92m`
      const z = galFrontZ + (galMidZ - galFrontZ) * t;
      const y = 12.36 + 0.56 * Math.sin(t * Math.PI * 0.5);
      profileYZ.push([y, z]);
    }
    for (let pi = 1; pi <= archStepsPerHalf; pi++) {
      const t = pi / archStepsPerHalf;
      // Back half (`galMidZ = -2.02` -> `galBackZ = -3.68`), descending smoothly to `12.26m` onto back wall (`12.60m`)
      const z = galMidZ + (galBackZ - galMidZ) * t;
      const y = 12.26 + 0.66 * Math.cos(t * Math.PI * 0.5);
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

      // Two triangles facing downward into the gallery (`DoubleSide` on `darkGalleryRecessMat` guarantees visibility)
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

  // Gallery outer back wall (`z_local = -3.66m`, `x in [-5.44..+5.44]`, `y in [6.90..12.60m]`)
  // pierced with THREE tall sunlit pointed Gothic lancet windows (`OUTER_GALLERY_WINDOW_SPECS`)!
  const galBackWallShape = new THREE.Shape();
  galBackWallShape.moveTo(-galHalfSpanX, 6.90);
  galBackWallShape.lineTo(galHalfSpanX, 6.90);
  galBackWallShape.lineTo(galHalfSpanX, 12.60);
  galBackWallShape.lineTo(-galHalfSpanX, 12.60);
  galBackWallShape.closePath();
  for (const ow of OUTER_GALLERY_WINDOW_SPECS) {
    const hole = new THREE.Path();
    tracePointedTriforiumOpeningPath(hole, ow);
    galBackWallShape.holes.push(hole);

    // Sculpted stone jambs, central mullion, transoms & pointed arch hood on each sunlit outer gallery lancet
    const wh = ow.springY - ow.baseY;
    for (const s of [-1, 1] as const) {
      const wJamb = new THREE.CylinderGeometry(0.062, 0.068, wh, lowPoly ? 5 : 7);
      wJamb.translate(ow.cx + s * ow.halfW, ow.baseY + wh * 0.5, galBackZ + 0.11);
      const wArch = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(ow.cx + s * ow.halfW, ow.springY, galBackZ + 0.11),
        new THREE.Vector3(ow.cx + s * ow.halfW * 0.62, ow.springY + (ow.apexY - ow.springY) * 0.72, galBackZ + 0.11),
        new THREE.Vector3(ow.cx, ow.apexY + 0.05, galBackZ + 0.11)
      );
      stoneParts.push(
        wJamb,
        new THREE.TubeGeometry(wArch, lowPoly ? 6 : 10, 0.068, lowPoly ? 4 : 6, false)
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

  // Longitudinal gallery ridge rib + 3 transverse Gothic gallery vault ribs + quadripartite X-groin ribs inside the 3D gallery!
  if (!lowPoly) {
    const galRidge = new THREE.CylinderGeometry(0.058, 0.058, 10.76, 6);
    galRidge.rotateZ(Math.PI * 0.5);
    galRidge.translate(0, 12.88, galMidZ);
    stoneParts.push(galRidge);

    for (const rx of [-3.52, 0, 3.52]) {
      const frontHalfRib = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(rx, 12.28, galFrontZ - 0.08),
        new THREE.Vector3(rx, 12.78, (galFrontZ + galMidZ) * 0.5),
        new THREE.Vector3(rx, 12.88, galMidZ)
      );
      const backHalfRib = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(rx, 12.88, galMidZ),
        new THREE.Vector3(rx, 12.74, (galMidZ + galBackZ) * 0.5),
        new THREE.Vector3(rx, 12.18, galBackZ + 0.08)
      );
      stoneParts.push(
        new THREE.TubeGeometry(frontHalfRib, 7, 0.068, 6, false),
        new THREE.TubeGeometry(backHalfRib, 7, 0.068, 6, false)
      );
    }
    for (const sx of [-1, 1] as const) {
      for (const sz of [-1, 1] as const) {
        const zCorner = sz < 0 ? galBackZ + 0.10 : galFrontZ - 0.10;
        const yCorner = sz < 0 ? 12.18 : 12.28;
        const diagGalRib = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(sx * 3.52, yCorner, zCorner),
          new THREE.Vector3(sx * 1.76, 12.76, (zCorner + galMidZ) * 0.5),
          new THREE.Vector3(0, 12.88, galMidZ)
        );
        stoneParts.push(new THREE.TubeGeometry(diagGalRib, 8, 0.056, 5, false));
      }
    }
  }

  // Transverse gallery aisle partition arches at `x = ±5.36m` (connecting adjacent gallery bays!)
  for (const sx of [-1, 1] as const) {
    const partShape = new THREE.Shape();
    partShape.moveTo(0.36, 6.90);
    partShape.lineTo(3.68, 6.90);
    partShape.lineTo(3.68, 12.60);
    partShape.lineTo(0.36, 12.60);
    partShape.closePath();
    const passHole = new THREE.Path();
    tracePointedTriforiumOpeningPath(passHole, {
      cx: 2.02,
      halfW: 0.96,
      baseY: 6.94,
      springY: 9.95,
      apexY: 11.30,
    });
    partShape.holes.push(passHole);
    const partGeo = scaleShapeGeometryUvs(new THREE.ShapeGeometry(partShape, lowPoly ? 6 : 10), 0.22, 0.22);
    partGeo.rotateY(Math.PI * 0.5);
    if (sx === 1) {
      partGeo.scale(-1, 1, 1);
    }
    partGeo.translate(sx * 5.36, 0, 0);
    darkGalleryBackParts.push(partGeo);
  }

  // ── 6. High Cross-Vault Clerestory Lunette Wall-Arch (`Formeret`, `12.82 -> 16.34m`) & Triplet Lancets ─
  for (const sx of [-1, 1] as const) {
    const formeret = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(sx * 4.96, 12.82, 0.16),
      new THREE.Vector3(sx * 2.86, 15.42, 0.16),
      new THREE.Vector3(0, 16.34, 0.16)
    );
    stoneParts.push(new THREE.TubeGeometry(formeret, lowPoly ? 10 : 18, 0.11, lowPoly ? 5 : 8, false));

    if (!lowPoly) {
      const innerFormeret = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(sx * 4.74, 12.82, 0.10),
        new THREE.Vector3(sx * 2.68, 15.16, 0.10),
        new THREE.Vector3(0, 16.08, 0.10)
      );
      stoneParts.push(new THREE.TubeGeometry(innerFormeret, 16, 0.068, 6, false));
    }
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

  const filigreePanelGeo = new THREE.BufferGeometry();
  filigreePanelGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(0), 3));
  filigreePanelGeo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(0), 3));
  filigreePanelGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(0), 2));

  const stoneGeo = mergeStaticGeometries(stoneParts);
  const warmRecessGeo = mergeStaticGeometries(warmRecessParts);
  const darkGalleryBackGeo = mergeStaticGeometries(darkGalleryBackParts);
  for (const p of stoneParts) p.dispose();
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
 *   • 9 tightly bundled vertical limestone shafts in a stepped Gothic diamond plan (`z in [-1.04 .. +1.04m]`)
 *   • Individual compact 2-tier moulded octagonal Gothic shaft bases (`y = 0 .. 0.52m`) — ZERO giant cone stumps!
 *   • Turned Gothic shaft annulet rings (`y = 3.12m, 4.34m, 9.65m`)
 *   • Stepped multi-bell High-Gothic capitals at the gallery string-course (`y = 6.08 .. 6.98m`) and
 *     the main cathedral vault springline (`y = 12.04 .. 13.15m`)
 */
export function createClusteredGothicPierGeometries(lowPoly = false): {
  flutedShaftsGeo: THREE.BufferGeometry;
  mouldedTrimGeo: THREE.BufferGeometry;
} {
  const shaftParts: THREE.BufferGeometry[] = [];
  const trimParts: THREE.BufferGeometry[] = [];
  const radSegs = lowPoly ? 6 : 10;

  // Stepped limestone masonry core binding the 9 bundled shafts
  const innerCore = new THREE.BoxGeometry(0.36, 12.56, 0.86);
  innerCore.translate(0.08, 6.56, 0);
  const outerBacking = new THREE.BoxGeometry(0.30, 12.56, 1.96);
  outerBacking.translate(-0.06, 6.56, 0);
  shaftParts.push(innerCore, outerBacking);

  // Compact low stepped floor socle hugging directly under the shaft cluster (ZERO protruding traffic cones!)
  const socleMain = new THREE.BoxGeometry(0.58, 0.16, 2.26);
  socleMain.translate(0.06, 0.08, 0);
  const socleFront = new THREE.BoxGeometry(0.28, 0.16, 0.86);
  socleFront.translate(0.26, 0.08, 0);
  trimParts.push(socleMain, socleFront);

  const shaftSpecs: Array<{
    ox: number;
    oz: number;
    r: number;
    continuousToVault: boolean;
  }> = [
    { ox: 0.25, oz: 0.0, r: 0.138, continuousToVault: true },
    { ox: 0.18, oz: 0.26, r: 0.106, continuousToVault: true },
    { ox: 0.18, oz: -0.26, r: 0.106, continuousToVault: true },
    { ox: 0.11, oz: 0.52, r: 0.114, continuousToVault: false },
    { ox: 0.11, oz: -0.52, r: 0.114, continuousToVault: false },
    { ox: 0.04, oz: 0.78, r: 0.106, continuousToVault: false },
    { ox: 0.04, oz: -0.78, r: 0.106, continuousToVault: false },
    { ox: -0.02, oz: 1.04, r: 0.100, continuousToVault: false },
    { ox: -0.02, oz: -1.04, r: 0.100, continuousToVault: false },
  ];

  const pushOctagonalShaftBase = (ox: number, oz: number, r: number) => {
    const b1 = new THREE.CylinderGeometry(r * 1.30, r * 1.44, 0.18, 8);
    b1.translate(ox, 0.24, oz);
    const b2 = new THREE.CylinderGeometry(r * 1.04, r * 1.26, 0.16, 8);
    b2.translate(ox, 0.41, oz);
    trimParts.push(b1, b2);
  };

  const pushShaftBellCapital = (ox: number, baseY: number, oz: number, r: number, capH: number) => {
    const profile = [
      new THREE.Vector2(r * 0.96, 0),
      new THREE.Vector2(r * 1.16, capH * 0.10),
      new THREE.Vector2(r * 1.02, capH * 0.20),
      new THREE.Vector2(r * 1.18, capH * 0.48),
      new THREE.Vector2(r * 1.52, capH * 0.78),
      new THREE.Vector2(r * 1.42, capH * 0.86),
      new THREE.Vector2(r * 1.66, capH * 0.98),
    ];
    const bell = new THREE.LatheGeometry(profile, lowPoly ? 8 : 14);
    bell.translate(ox, baseY, oz);
    const ab = new THREE.CylinderGeometry(r * 1.80, r * 1.66, capH * 0.18, 8);
    ab.translate(ox, baseY + capH * 1.05, oz);
    trimParts.push(bell, ab);
  };

  for (let si = 0; si < shaftSpecs.length; si++) {
    if (lowPoly && (si === 5 || si === 6)) continue;
    const sp = shaftSpecs[si];
    pushOctagonalShaftBase(sp.ox, sp.oz, sp.r);

    if (sp.continuousToVault) {
      const h = 12.14 - 0.48;
      const cyl = new THREE.CylinderGeometry(sp.r * 0.95, sp.r, h, radSegs);
      cyl.translate(sp.ox, 0.48 + h * 0.5, sp.oz);
      shaftParts.push(cyl);

      // Turned shaft rings at sconce/impost/gallery/mid-upper heights
      for (const ay of [3.12, 4.34, 6.96, 9.65]) {
        const ring = new THREE.CylinderGeometry(sp.r * 1.18, sp.r * 1.18, 0.085, 8);
        ring.translate(sp.ox, ay, sp.oz);
        trimParts.push(ring);
      }
      pushShaftBellCapital(sp.ox, 12.12, sp.oz, sp.r * 1.10, 0.92);
    } else {
      // Lower arcade register (`0.48 .. 6.16m`) -> mid-height arcade bell capital (`6.14 .. 6.94m`)
      const hLow = 6.16 - 0.48;
      const cylLow = new THREE.CylinderGeometry(sp.r * 0.95, sp.r, hLow, radSegs);
      cylLow.translate(sp.ox, 0.48 + hLow * 0.5, sp.oz);
      shaftParts.push(cylLow);
      pushShaftBellCapital(sp.ox, 6.14, sp.oz, sp.r * 1.05, 0.74);

      // Upper gallery jamb register (`7.04 .. 12.14m`) -> upper vault bell capital (`12.12 .. 13.04m`)
      const rUp = sp.r * 0.92;
      const hUp = 12.14 - 7.04;
      const cylUp = new THREE.CylinderGeometry(rUp * 0.95, rUp, hUp, radSegs);
      cylUp.translate(sp.ox, 7.04 + hUp * 0.5, sp.oz);
      shaftParts.push(cylUp);
      pushShaftBellCapital(sp.ox, 12.12, sp.oz, rUp * 1.06, 0.92);

      if (!lowPoly) {
        for (const ay of [3.12, 4.34, 9.65]) {
          const ring = new THREE.CylinderGeometry(sp.r * 1.16, sp.r * 1.16, 0.075, 8);
          ring.translate(sp.ox, ay, sp.oz);
          trimParts.push(ring);
        }
      }
    }
  }

  // Compact stepped diamond vault-springing & gallery impost mouldings (hugging the shafts with ZERO overhanging shelf corners!)
  const topWallBand = new THREE.BoxGeometry(0.36, 0.12, 2.22);
  topWallBand.translate(-0.04, 13.10, 0);
  const topRespondCap = new THREE.CylinderGeometry(0.36, 0.32, 0.12, 8);
  topRespondCap.translate(0.22, 13.10, 0);
  const midWallBand = new THREE.BoxGeometry(0.32, 0.10, 2.18);
  midWallBand.translate(-0.05, 6.96, 0);
  trimParts.push(topWallBand, topRespondCap, midWallBand);

  const flutedShaftsGeo = mergeStaticGeometries(shaftParts);
  const mouldedTrimGeo = mergeStaticGeometries(trimParts);
  for (const p of shaftParts) p.dispose();
  for (const p of trimParts) p.dispose();

  return { flutedShaftsGeo, mouldedTrimGeo };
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
