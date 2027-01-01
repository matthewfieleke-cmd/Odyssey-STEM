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
 * Shared canonical dimensions for the film-proportioned Slender Pointed Gothic portal archways
 * (`±2.04m` = `4.08m` wide × `7.28m` tall, `springY = 4.55m`, height:width = `1.78:1` matching `photo-1.jpg`!)
 * separated strictly by compact sculpted clustered Gothic piers (`6.40m` bay pitch, ZERO wide brick gaps!).
 */
export const CATHEDRAL_ARCH_HALF_W = 2.04;
export const CATHEDRAL_ARCH_SPRING_Y = 4.55;
export const CATHEDRAL_ARCH_APEX_Y = 7.28;
export const CATHEDRAL_GALLERY_FLOOR_Y = 8.4;

export interface TriforiumOpeningSpec {
  cx: number;
  halfW: number;
  baseY: number;
  springY: number;
  apexY: number;
}

/**
 * Soaring pointed High-Gothic Walkable 2nd-Level Gallery Archway (`4.48m` wide × `4.28m` tall,
 * `y = 8.40 .. 12.68m`) cut completely open through each `6.40m` bay wall into a `3.4m`-deep continuous
 * flagstone-paved, groin-vaulted 3D 2nd-level promenade — accessible via the Twin Entrance Stairways!
 */
export const UPPER_GALLERY_OPENING_SPEC: TriforiumOpeningSpec = {
  cx: 0.0,
  halfW: 2.24,
  baseY: CATHEDRAL_GALLERY_FLOOR_Y,
  springY: 10.12,
  apexY: 12.68,
};

export const TRIFORIUM_GALLERY_OPENINGS: readonly TriforiumOpeningSpec[] = [
  UPPER_GALLERY_OPENING_SPEC,
] as const;

/**
 * Tall backlit 1:2 pointed-Gothic scholar stained-glass lancets set into deep bevelled stone embrasures
 * along the outer wall (`|x_world| ≈ 12.04m`) of each bay in the walkable 2nd-level cathedral promenade.
 * Width `1.54m` × height `3.16m` (`0.487` ratio, springline at `65%` height) matches the 16 custom
 * `887 × 1774` stained-glass scholar portraits 1-to-1 with zero stretching or cropping!
 */
export const OUTER_GALLERY_WINDOW_SPECS: readonly TriforiumOpeningSpec[] = [
  { cx: -1.38, halfW: 0.77, baseY: 8.94, springY: 10.99, apexY: 12.10 },
  { cx: 1.38, halfW: 0.77, baseY: 8.94, springY: 10.99, apexY: 12.10 },
] as const;

/**
 * Shared pointed-lancet geometry specs for the 3 tall clerestory windows nestled high inside
 * each `6.40m` bay's cross-vault lunette (`y = 13.42 .. 15.96m`), cut completely through the upper wall.
 */
export const CLERESTORY_LANCET_SPECS: readonly TriforiumOpeningSpec[] = [
  { cx: -1.18, halfW: 0.39, baseY: 13.42, springY: 14.24, apexY: 14.86 },
  { cx: 0.0, halfW: 0.50, baseY: 13.42, springY: 14.96, apexY: 15.84 },
  { cx: 1.18, halfW: 0.39, baseY: 13.42, springY: 14.24, apexY: 14.86 },
] as const;

/**
 * Shared pointed-lancet clerestory specs for the twin Entrance Vestibule Stairway bay (`z = -8.2..-3.6`, peak `-5.9`)
 * and Rear Mezzanine Arcade bay (`z = -3.6..+3.4`, peak `-0.1`) — symmetrical graduated triple-lancet nestled strictly
 * inside the curved vault lunette with >= 0.42m stone clearance above every apex and >= 0.29m around every carved surround!
 */
export const VESTIBULE_CLERESTORY_LANCET_SPECS: readonly (TriforiumOpeningSpec & {
  bayCenterZ: number;
  bayHalfW: number;
  peakRise: number;
})[] = [
  { cx: -5.9, halfW: 0.46, baseY: 13.42, springY: 14.52, apexY: 15.26, bayCenterZ: -5.9, bayHalfW: 2.3, peakRise: 2.55 },
  { cx: -1.18, halfW: 0.36, baseY: 13.42, springY: 14.22, apexY: 14.82, bayCenterZ: -0.1, bayHalfW: 3.5, peakRise: 2.95 },
  { cx: -0.1, halfW: 0.46, baseY: 13.42, springY: 14.80, apexY: 15.62, bayCenterZ: -0.1, bayHalfW: 3.5, peakRise: 2.95 },
  { cx: 0.98, halfW: 0.36, baseY: 13.42, springY: 14.22, apexY: 14.82, bayCenterZ: -0.1, bayHalfW: 3.5, peakRise: 2.95 },
] as const;

/**
 * Evaluates the pointed cross-vault lunette wall springline height (`13.15m` at the flanking piers
 * arching up to `peakY` at the bay center `localOffset = 0`) so the vertical clerestory stone wall
 * and `createSoaringGothicVaultGeometry` mate seamlessly with zero sky/fog gaps.
 */
export function computeCathedralLunetteWallHeight(
  localOffsetFromBayCenter: number,
  bayHalfWidth = 3.2,
  peakRise = 3.15
): number {
  const clearHalf = Math.max(0.45, bayHalfWidth - 0.34);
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
 * Traces the fuller two-centered Gothic pointed lancet silhouette fitted `< 1%` RMS to the 16 custom
 * scholar stained-glass windows (`c1y = 0.38, c2x = 0.64, c2y = 0.88`, springline at `65%` height).
 */
export function traceScholarLancetOpeningPath(
  path: THREE.Path | THREE.Shape,
  spec: TriforiumOpeningSpec
): void {
  const { cx, halfW, baseY, springY, apexY } = spec;
  const rise = apexY - springY;
  path.moveTo(cx - halfW, baseY);
  path.lineTo(cx + halfW, baseY);
  path.lineTo(cx + halfW, springY);
  path.bezierCurveTo(
    cx + halfW,
    springY + rise * 0.38,
    cx + halfW * 0.64,
    springY + rise * 0.88,
    cx,
    apexY
  );
  path.bezierCurveTo(
    cx - halfW * 0.64,
    springY + rise * 0.88,
    cx - halfW,
    springY + rise * 0.38,
    cx - halfW,
    springY
  );
  path.closePath();
}

/**
 * Builds a monolithic zero-hole bevelled pointed-arch stone surround matching `traceScholarLancetOpeningPath`
 * so every scholar stained-glass border seats cleanly inside carved limestone with zero black slivers or V-notches.
 */
function buildScholarLancetSurroundShape(
  spec: TriforiumOpeningSpec,
  rimWidth: number,
  apexExtra: number,
  segs = 16
): THREE.Shape {
  const { cx, baseY, springY } = spec;
  const hwIn = spec.halfW - 0.008;
  const apexIn = spec.apexY - 0.008;
  const hwOut = spec.halfW + rimWidth;
  const apexOut = spec.apexY + apexExtra;
  const riseIn = apexIn - springY;
  const riseOut = apexOut - springY;

  const evalCubic = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    x3: number,
    y3: number,
    t: number
  ): [number, number] => {
    const u = 1 - t;
    const u2 = u * u;
    const t2 = t * t;
    return [
      u2 * u * x0 + 3 * u2 * t * x1 + 3 * u * t2 * x2 + t2 * t * x3,
      u2 * u * y0 + 3 * u2 * t * y1 + 3 * u * t2 * y2 + t2 * t * y3,
    ];
  };

  const shape = new THREE.Shape();
  shape.moveTo(cx - hwOut, baseY);
  shape.lineTo(cx - hwIn, baseY);
  shape.lineTo(cx - hwIn, springY);
  for (let i = 1; i <= segs; i++) {
    const [px, py] = evalCubic(
      cx - hwIn,
      springY,
      cx - hwIn,
      springY + riseIn * 0.38,
      cx - hwIn * 0.64,
      springY + riseIn * 0.88,
      cx,
      apexIn,
      i / segs
    );
    shape.lineTo(px, py);
  }
  for (let i = 1; i <= segs; i++) {
    const [px, py] = evalCubic(
      cx,
      apexIn,
      cx + hwIn * 0.64,
      springY + riseIn * 0.88,
      cx + hwIn,
      springY + riseIn * 0.38,
      cx + hwIn,
      springY,
      i / segs
    );
    shape.lineTo(px, py);
  }
  shape.lineTo(cx + hwIn, baseY);
  shape.lineTo(cx + hwOut, baseY);
  shape.lineTo(cx + hwOut, springY);
  for (let i = 1; i <= segs; i++) {
    const [px, py] = evalCubic(
      cx + hwOut,
      springY,
      cx + hwOut,
      springY + riseOut * 0.38,
      cx + hwOut * 0.64,
      springY + riseOut * 0.88,
      cx,
      apexOut,
      i / segs
    );
    shape.lineTo(px, py);
  }
  for (let i = 1; i <= segs; i++) {
    const [px, py] = evalCubic(
      cx,
      apexOut,
      cx - hwOut * 0.64,
      springY + riseOut * 0.88,
      cx - hwOut,
      springY + riseOut * 0.38,
      cx - hwOut,
      springY,
      i / segs
    );
    shape.lineTo(px, py);
  }
  shape.closePath();
  return shape;
}

/**
 * Builds a single continuous, non-self-intersecting monolithic pointed-arch stone surround or archivolt `THREE.Shape`
 * matching `tracePointedTriforiumOpeningPath` (strictly CCW outer winding, zero holes -> razor-sharp Gothic apex,
 * zero paired-tube V-notches, and 100% deterministic Earcut triangulation).
 */
function buildPointedArchSurroundShape(
  cx: number,
  hwIn: number,
  apexIn: number,
  hwOut: number,
  apexOut: number,
  springY: number,
  baseY: number,
  includeJambs: boolean,
  segs = 14
): THREE.Shape {
  const riseIn = apexIn - springY;
  const riseOut = apexOut - springY;
  const yBot = includeJambs ? baseY : springY;

  const evalQuad = (
    x0: number,
    y0: number,
    cx1: number,
    cy1: number,
    x2: number,
    y2: number,
    t: number
  ): [number, number] => {
    const u = 1 - t;
    return [
      u * u * x0 + 2 * u * t * cx1 + t * t * x2,
      u * u * y0 + 2 * u * t * cy1 + t * t * y2,
    ];
  };

  const shape = new THREE.Shape();
  shape.moveTo(cx - hwOut, yBot);
  shape.lineTo(cx - hwIn, yBot);
  if (includeJambs && springY > baseY + 1e-4) {
    shape.lineTo(cx - hwIn, springY);
  }
  for (let i = 1; i <= segs; i++) {
    const [px, py] = evalQuad(
      cx - hwIn,
      springY,
      cx - hwIn * 0.62,
      springY + riseIn * 0.72,
      cx,
      apexIn,
      i / segs
    );
    shape.lineTo(px, py);
  }
  for (let i = 1; i <= segs; i++) {
    const [px, py] = evalQuad(
      cx,
      apexIn,
      cx + hwIn * 0.62,
      springY + riseIn * 0.72,
      cx + hwIn,
      springY,
      i / segs
    );
    shape.lineTo(px, py);
  }
  if (includeJambs && springY > baseY + 1e-4) {
    shape.lineTo(cx + hwIn, yBot);
  }
  shape.lineTo(cx + hwOut, yBot);
  if (includeJambs && springY > baseY + 1e-4) {
    shape.lineTo(cx + hwOut, springY);
  }
  for (let i = 1; i <= segs; i++) {
    const [px, py] = evalQuad(
      cx + hwOut,
      springY,
      cx + hwOut * 0.62,
      springY + riseOut * 0.72,
      cx,
      apexOut,
      i / segs
    );
    shape.lineTo(px, py);
  }
  for (let i = 1; i <= segs; i++) {
    const [px, py] = evalQuad(
      cx,
      apexOut,
      cx - hwOut * 0.62,
      springY + riseOut * 0.72,
      cx - hwOut,
      springY,
      i / segs
    );
    shape.lineTo(px, py);
  }
  shape.closePath();
  return shape;
}

/**
 * Creates a smooth Cubic Bezier curve for one half of a true Two-Centered Equilateral Pointed Gothic Arch
 * with a vertical tangent at `springY`, full Gothic shoulders, and a crisp ~115° pointed Gothic crown.
 */
export function createRoundedGothicArchCurve3(
  sideSign: -1 | 1,
  halfW: number,
  springY: number,
  apexY: number,
  zOff = 0
): THREE.CubicBezierCurve3 {
  const rise = apexY - springY;
  const ctrl1Y = springY + rise * 0.42;
  const ctrl2X = sideSign * halfW * 0.48;
  const ctrl2Y = springY + rise * 0.70;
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
  const ctrl1Y = springY + rise * 0.42;
  const ctrl2X = halfW * 0.48;
  const ctrl2Y = springY + rise * 0.70;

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

  let hasColor = false;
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
    if (g.attributes.color) {
      hasColor = true;
    }
    totalVerts += pos.count;
    prepared.push(g);
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const colors = hasColor ? new Float32Array(totalVerts * 3) : null;

  let vOffset = 0;
  for (const g of prepared) {
    const pos = g.attributes.position;
    const norm = g.attributes.normal;
    const uv = g.attributes.uv;
    const col = g.attributes.color;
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

      if (colors) {
        if (col) {
          colors[p3] = col.getX(i);
          colors[p3 + 1] = col.getY(i);
          colors[p3 + 2] = col.getZ(i);
        } else {
          colors[p3] = 1;
          colors[p3 + 1] = 1;
          colors[p3 + 2] = 1;
        }
      }
    }
    vOffset += count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  if (colors) {
    merged.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }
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
      if (obj !== rootGroup && !(obj instanceof THREE.Mesh) && obj.children.length === 0 && !isDynamicNode(obj)) {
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
 * Creates a slender pointed Gothic arch ShapeGeometry (`x in [-halfWidth .. +halfWidth]`,
 * `y in [0 .. apexY]`, facing `+Z`) with normalized `[0..1]` UVs so each Subject World entry vista
 * fits cleanly inside the molten-gold rim with zero vertical stretch or corner spillover.
 */
export function createPointedArchPortalVistaGeometry(
  halfWidth = CATHEDRAL_ARCH_HALF_W + 0.14,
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
 * matching the exact tall, slender pointed Gothic arch profile.
 */
export function createInnerPortalGoldRimGeometry(
  halfZ = CATHEDRAL_ARCH_HALF_W - 0.03,
  springY = CATHEDRAL_ARCH_SPRING_Y,
  apexY = CATHEDRAL_ARCH_APEX_Y - 0.03,
  lowPoly = false
): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const rise = apexY - springY;
  const ctrl1Y = springY + rise * 0.42;
  const ctrl2Z = halfZ * 0.48;
  const ctrl2Y = springY + rise * 0.70;

  for (const sz of [-1, 1] as const) {
    const jamb = new THREE.CylinderGeometry(0.068, 0.074, springY, lowPoly ? 6 : 8);
    jamb.translate(0, springY * 0.5, sz * halfZ);
    parts.push(jamb);

    const curve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(0, springY, sz * halfZ),
      new THREE.Vector3(0, ctrl1Y, sz * halfZ),
      new THREE.Vector3(0, ctrl2Y, sz * ctrl2Z),
      new THREE.Vector3(0, apexY, 0)
    );
    parts.push(new THREE.TubeGeometry(curve, lowPoly ? 10 : 22, 0.072, lowPoly ? 5 : 7, false));
  }

  const sill = new THREE.BoxGeometry(0.11, 0.068, halfZ * 2 + 0.08);
  sill.translate(0, 0.072, 0);
  parts.push(sill);

  const merged = mergeStaticGeometries(parts);
  for (const p of parts) p.dispose();
  return merged;
}

/**
 * Canonical cathedral ashlar texture scale (`12` horizontal courses per `3.6m × 3.6m` tile = `0.30m` courses)
 * used across 1:1 `repeat(1, 1)` stonework materials so every wall, arch reveal, jamb, soffit, handrail,
 * cornice, and balustrade shares true architectural stone block proportions with zero stretching.
 */
export const STONE_TILES_PER_METER = 1 / 3.6;
export const FLAGSTONE_TILES_PER_METER = 0.36;

/**
 * Helper: rescales `ShapeGeometry` / `ExtrudeGeometry` world-meter UVs into natural cathedral stone UVs.
 */
function scaleShapeGeometryUvs(geo: THREE.BufferGeometry, scaleX = 0.24, scaleY = 0.24): THREE.BufferGeometry {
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
 * Reverses triangle winding safely on both indexed and non-indexed geometries while keeping `position`,
 * `uv`, and `normal` attributes strictly synchronized (preventing twisted/chevron texture seams after mirroring).
 */
export function flipTriangleWinding(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const idx = geo.index;
  if (idx) {
    for (let i = 0; i < idx.count; i += 3) {
      const b = idx.getX(i + 1);
      idx.setX(i + 1, idx.getX(i + 2));
      idx.setX(i + 2, b);
    }
    idx.needsUpdate = true;
  } else {
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    const norm = geo.attributes.normal;
    if (pos) {
      for (let i = 0; i < pos.count; i += 3) {
        const x1 = pos.getX(i + 1);
        const y1 = pos.getY(i + 1);
        const z1 = pos.getZ(i + 1);
        pos.setXYZ(i + 1, pos.getX(i + 2), pos.getY(i + 2), pos.getZ(i + 2));
        pos.setXYZ(i + 2, x1, y1, z1);
        if (uv) {
          const u1 = uv.getX(i + 1);
          const v1 = uv.getY(i + 1);
          uv.setXY(i + 1, uv.getX(i + 2), uv.getY(i + 2));
          uv.setXY(i + 2, u1, v1);
        }
        if (norm) {
          const nx1 = norm.getX(i + 1);
          const ny1 = norm.getY(i + 1);
          const nz1 = norm.getZ(i + 1);
          norm.setXYZ(i + 1, norm.getX(i + 2), norm.getY(i + 2), norm.getZ(i + 2));
          norm.setXYZ(i + 2, nx1, ny1, nz1);
        }
      }
      pos.needsUpdate = true;
      if (uv) uv.needsUpdate = true;
      if (norm) norm.needsUpdate = true;
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Applies true real-world meter UVs to all 6 faces of an unrotated `THREE.BoxGeometry` BEFORE any
 * rotation or translation, eliminating stretched/squashed stonework on long handrails, sloped soffits,
 * beams, sills, risers, dais steps, and bulkhead walls.
 */
export function applyMetricBoxUvs(
  box: THREE.BoxGeometry,
  tilesPerMeter = STONE_TILES_PER_METER
): THREE.BoxGeometry {
  const uv = box.attributes.uv;
  if (!uv || uv.count < 24) return box;
  const { width, height, depth } = box.parameters;
  // Standard Three.js BoxGeometry face order: +X(d×h), -X(d×h), +Y(w×d), -Y(w×d), +Z(w×h), -Z(w×h)
  const faceScales: ReadonlyArray<readonly [number, number]> = [
    [depth * tilesPerMeter, height * tilesPerMeter],
    [depth * tilesPerMeter, height * tilesPerMeter],
    [width * tilesPerMeter, depth * tilesPerMeter],
    [width * tilesPerMeter, depth * tilesPerMeter],
    [width * tilesPerMeter, height * tilesPerMeter],
    [width * tilesPerMeter, height * tilesPerMeter],
  ];
  const vertsPerFace = Math.floor(uv.count / 6);
  for (let f = 0; f < 6; f++) {
    const [su, sv] = faceScales[f];
    const start = f * vertsPerFace;
    const end = f === 5 ? uv.count : start + vertsPerFace;
    for (let i = start; i < end; i++) {
      uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
    }
  }
  uv.needsUpdate = true;
  return box;
}

/**
 * Applies true real-world meter UVs around the circumference and height of a `THREE.CylinderGeometry`.
 */
export function applyMetricCylinderUvs(
  cyl: THREE.CylinderGeometry,
  tilesPerMeter = STONE_TILES_PER_METER
): THREE.CylinderGeometry {
  const pos = cyl.attributes.position;
  const norm = cyl.attributes.normal;
  const uv = cyl.attributes.uv;
  if (!pos || !uv) return cyl;
  const avgR = Math.max(0.04, (cyl.parameters.radiusTop + cyl.parameters.radiusBottom) * 0.5);
  const su = Math.max(0.25, 2 * Math.PI * avgR * tilesPerMeter);
  const sv = Math.max(0.12, cyl.parameters.height * tilesPerMeter);
  for (let i = 0; i < uv.count; i++) {
    if (norm && Math.abs(norm.getY(i)) > 0.75) {
      uv.setXY(i, pos.getX(i) * tilesPerMeter, pos.getZ(i) * tilesPerMeter);
    } else {
      uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
    }
  }
  uv.needsUpdate = true;
  return cyl;
}

/**
 * Applies true real-world meter UVs along the length/ring and circumference of a `TubeGeometry` or `TorusGeometry`.
 */
export function applyMetricTubeUvs<T extends THREE.BufferGeometry>(
  tube: T,
  lengthM: number,
  radiusM: number,
  tilesPerMeter = STONE_TILES_PER_METER
): T {
  const uv = tube.attributes.uv;
  if (!uv) return tube;
  const su = Math.max(0.25, lengthM * tilesPerMeter);
  const sv = Math.max(0.18, 2 * Math.PI * Math.max(0.03, radiusM) * tilesPerMeter);
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  }
  uv.needsUpdate = true;
  return tube;
}

/**
 * Projects clean cardinal world-space stone UVs per triangle on extruded / arbitrary architectural masonry
 * (`ExtrudeGeometry`, `ShapeGeometry`, arch reveals, window embrasures, pierced balustrades, gables, ramps,
 * and spandrels). Eliminates Three.js `ExtrudeGeometry` side-wall stretching and left/right mirror seams so
 * ashlar stone courses wrap cleanly around every doorway jamb, arch intrados, and cutout reveal!
 */
export function applyCardinalBoxStoneUvs(
  geo: THREE.BufferGeometry,
  tilesPerMeter = STONE_TILES_PER_METER
): THREE.BufferGeometry {
  const target = geo.index ? geo.toNonIndexed() : geo;
  if (target !== geo) {
    geo.dispose();
  }
  const pos = target.attributes.position;
  if (!pos) return target;
  const uvs = new Float32Array(pos.count * 2);

  for (let i = 0; i < pos.count; i += 3) {
    const x0 = pos.getX(i);
    const y0 = pos.getY(i);
    const z0 = pos.getZ(i);
    const x1 = pos.getX(i + 1);
    const y1 = pos.getY(i + 1);
    const z1 = pos.getZ(i + 1);
    const x2 = pos.getX(i + 2);
    const y2 = pos.getY(i + 2);
    const z2 = pos.getZ(i + 2);

    const e1x = x1 - x0;
    const e1y = y1 - y0;
    const e1z = z1 - z0;
    const e2x = x2 - x0;
    const e2y = y2 - y0;
    const e2z = z2 - z0;

    const nx = e1y * e2z - e1z * e2y;
    const ny = e1z * e2x - e1x * e2z;
    const nz = e1x * e2y - e1y * e2x;

    const ax = Math.abs(nx);
    // Slight vertical preference (`0.90`) keeps curved arch haunches horizontally coursed until near the soffit crown
    const ay = Math.abs(ny) * 0.90;
    const az = Math.abs(nz);

    if (ay >= ax && ay >= az) {
      uvs[i * 2] = x0 * tilesPerMeter;
      uvs[i * 2 + 1] = z0 * tilesPerMeter;
      uvs[(i + 1) * 2] = x1 * tilesPerMeter;
      uvs[(i + 1) * 2 + 1] = z1 * tilesPerMeter;
      uvs[(i + 2) * 2] = x2 * tilesPerMeter;
      uvs[(i + 2) * 2 + 1] = z2 * tilesPerMeter;
    } else if (ax >= az) {
      uvs[i * 2] = z0 * tilesPerMeter;
      uvs[i * 2 + 1] = y0 * tilesPerMeter;
      uvs[(i + 1) * 2] = z1 * tilesPerMeter;
      uvs[(i + 1) * 2 + 1] = y1 * tilesPerMeter;
      uvs[(i + 2) * 2] = z2 * tilesPerMeter;
      uvs[(i + 2) * 2 + 1] = y2 * tilesPerMeter;
    } else {
      uvs[i * 2] = x0 * tilesPerMeter;
      uvs[i * 2 + 1] = y0 * tilesPerMeter;
      uvs[(i + 1) * 2] = x1 * tilesPerMeter;
      uvs[(i + 1) * 2 + 1] = y1 * tilesPerMeter;
      uvs[(i + 2) * 2] = x2 * tilesPerMeter;
      uvs[(i + 2) * 2 + 1] = y2 * tilesPerMeter;
    }
  }

  target.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  target.computeVertexNormals();
  return target;
}

/**
 * Builds a solid 3D sculpted centuries-worn monolithic limestone stair tread spanning
 * `x in [minX .. maxX]`, `z` from overhanging bullnose `zFront` back to `zBack`, at nominal height `topY`.
 * Physically hollows the central walking lane downward (`~2.4–3.0cm` concave trough) and softens the center
 * front nosing while preserving sharp unworn stone corners at both wall/balustrade edges.
 */
function buildWornStoneStepGeometry(opts: {
  minX: number;
  maxX: number;
  topY: number;
  thickness: number;
  zFront: number;
  zBack: number;
  stepIndex: number;
  stepCount: number;
  flightSeed: number;
  lowPoly: boolean;
}): THREE.BufferGeometry {
  const {
    minX,
    maxX,
    topY,
    thickness,
    zFront,
    zBack,
    stepIndex,
    stepCount,
    flightSeed,
    lowPoly,
  } = opts;

  const nx = lowPoly ? 10 : 18;
  const nz = lowPoly ? 3 : 6;
  const frontDirZ = zBack >= zFront ? -1 : 1; // Outward direction of the front bullnose lip
  const width = maxX - minX;

  // Deterministic subtle organic variation per step (so 21 consecutive steps never look rubber-stamped)
  const h1 = Math.abs(Math.sin((stepIndex + 1) * 12.9898 + flightSeed * 78.233) * 43758.5453) % 1;
  const h2 = Math.abs(Math.sin((stepIndex + 1) * 39.346 + flightSeed * 19.17) * 24634.6345) % 1;
  const isTopStep = stepIndex === stepCount - 1;
  const isBottomStep = stepIndex === 0;
  const flightTaper = isTopStep ? 0.72 : isBottomStep ? 0.92 : 1.0 + 0.08 * Math.sin((stepIndex / stepCount) * Math.PI);
  const maxDipM = 0.027 * (0.86 + 0.28 * h1) * flightTaper;
  const centerShift = (h2 - 0.5) * 0.065;

  // Pick one of 4 stacked limestone bands in the worn-stair PBR atlas (`flipY = true` UV orientation)
  const bandIdx = (stepIndex + Math.abs(flightSeed)) % 4;
  const flipU = ((stepIndex + Math.abs(flightSeed)) & 1) === 1;
  const vFront = 1 - (bandIdx + 1) * 0.25 + 0.007;
  const vBack = 1 - bandIdx * 0.25 - 0.007;
  const mapU = (uFrac: number) => 0.01 + 0.98 * (flipU ? 1 - uFrac : uFrac);
  const mapV = (tDepth: number) => vFront + (vBack - vFront) * tDepth;

  const evalWearX = (uFrac: number): number => {
    const s = uFrac * 2 - 1; // [-1, +1] across stair width
    const edgeFade = Math.max(0, 1 - Math.pow(Math.abs(s), 4));
    return Math.exp(-Math.pow((s - centerShift) / 0.50, 2) * 1.85) * edgeFade;
  };
  const evalWearZ = (tDepth: number): number => {
    // Deepest concave hollow just behind the worn bullnose lip (`t ~ 0.18..0.42`), tapering to 0 at rear riser
    const frontRound = 0.48 + 0.52 * Math.sin(Math.min(1, tDepth * 3.1) * Math.PI * 0.5);
    return Math.pow(Math.max(0, 1 - tDepth), 0.74) * frontRound;
  };
  const evalTopY = (uFrac: number, tDepth: number): number =>
    topY - maxDipM * evalWearX(uFrac) * evalWearZ(tDepth);

  const botY = topY - thickness;
  const dzSpan = zBack - zFront;
  const evalTopNormal = (uFrac: number, tDepth: number): [number, number, number] => {
    const du = 0.012;
    const dt = 0.015;
    const uA = Math.max(0, uFrac - du);
    const uB = Math.min(1, uFrac + du);
    const tA = Math.max(0, tDepth - dt);
    const tB = Math.min(1, tDepth + dt);
    const dyDx = (evalTopY(uB, tDepth) - evalTopY(uA, tDepth)) / Math.max(1e-4, width * (uB - uA));
    const dyDz = (evalTopY(uFrac, tB) - evalTopY(uFrac, tA)) / (dzSpan * (tB - tA));
    const nxv = -dyDx;
    const nyv = 1.0;
    const nzv = -dyDz;
    const len = Math.hypot(nxv, nyv, nzv) || 1;
    return [nxv / len, nyv / len, nzv / len];
  };

  const pos: number[] = [];
  const norm: number[] = [];
  const uv: number[] = [];

  type StepVert = [number, number, number, number, number, number, number, number]; // x,y,z, nx,ny,nz, u,v
  const pushTri = (a: StepVert, b: StepVert, c: StepVert) => {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    norm.push(a[3], a[4], a[5], b[3], b[4], b[5], c[3], c[4], c[5]);
    uv.push(a[6], a[7], b[6], b[7], c[6], c[7]);
  };

  const pushQuad = (
    p00: StepVert,
    p10: StepVert,
    p11: StepVert,
    p01: StepVert,
    invertWinding: boolean
  ) => {
    if (invertWinding) {
      pushTri(p00, p11, p10);
      pushTri(p00, p01, p11);
    } else {
      pushTri(p00, p10, p11);
      pushTri(p00, p11, p01);
    }
  };

  const invertTop = zBack > zFront;

  // 1. Sculpted 3D concave worn top tread grid with silky smooth analytic surface normals
  for (let iz = 0; iz < nz; iz++) {
    const t0 = iz / nz;
    const t1 = (iz + 1) / nz;
    const z0 = zFront + dzSpan * t0;
    const z1 = zFront + dzSpan * t1;
    const v0 = mapV(t0);
    const v1 = mapV(t1);
    for (let ix = 0; ix < nx; ix++) {
      const u0 = ix / nx;
      const u1 = (ix + 1) / nx;
      const x0 = minX + width * u0;
      const x1 = minX + width * u1;
      const mu0 = mapU(u0);
      const mu1 = mapU(u1);
      const n00 = evalTopNormal(u0, t0);
      const n10 = evalTopNormal(u1, t0);
      const n11 = evalTopNormal(u1, t1);
      const n01 = evalTopNormal(u0, t1);
      pushQuad(
        [x0, evalTopY(u0, t0), z0, n00[0], n00[1], n00[2], mu0, v0],
        [x1, evalTopY(u1, t0), z0, n10[0], n10[1], n10[2], mu1, v0],
        [x1, evalTopY(u1, t1), z1, n11[0], n11[1], n11[2], mu1, v1],
        [x0, evalTopY(u0, t1), z1, n01[0], n01[1], n01[2], mu0, v1],
        invertTop
      );
    }
  }

  // 2. Softly rounded bullnose front nosing lip (smooth curved normals dipping in the center with the wear trough!)
  const noseRows: Array<{ yFrac: number; zBulge: number; vOff: number; ny: number; nz: number }> = [
    { yFrac: 0.0, zBulge: 0.0, vOff: 0.026, ny: 0.72, nz: frontDirZ * 0.69 },
    { yFrac: 0.36, zBulge: 0.011, vOff: 0.018, ny: 0.24, nz: frontDirZ * 0.97 },
    { yFrac: 0.74, zBulge: 0.007, vOff: 0.008, ny: -0.24, nz: frontDirZ * 0.97 },
    { yFrac: 1.0, zBulge: 0.0, vOff: 0.001, ny: -0.72, nz: frontDirZ * 0.69 },
  ];
  const invertNose = frontDirZ > 0;
  for (let r = 0; r < noseRows.length - 1; r++) {
    const r0 = noseRows[r];
    const r1 = noseRows[r + 1];
    for (let ix = 0; ix < nx; ix++) {
      const u0 = ix / nx;
      const u1 = (ix + 1) / nx;
      const x0 = minX + width * u0;
      const x1 = minX + width * u1;
      const mu0 = mapU(u0);
      const mu1 = mapU(u1);
      const wx0 = evalWearX(u0);
      const wx1 = evalWearX(u1);
      const ty0 = evalTopY(u0, 0);
      const ty1 = evalTopY(u1, 0);
      const y00 = ty0 - (ty0 - botY) * r0.yFrac;
      const y10 = ty1 - (ty1 - botY) * r0.yFrac;
      const y01 = ty0 - (ty0 - botY) * r1.yFrac;
      const y11 = ty1 - (ty1 - botY) * r1.yFrac;
      const z00 = zFront + frontDirZ * r0.zBulge * (1 - 0.30 * wx0);
      const z10 = zFront + frontDirZ * r0.zBulge * (1 - 0.30 * wx1);
      const z01 = zFront + frontDirZ * r1.zBulge * (1 - 0.30 * wx0);
      const z11 = zFront + frontDirZ * r1.zBulge * (1 - 0.30 * wx1);
      pushQuad(
        [x0, y00, z00, 0, r0.ny, r0.nz, mu0, vFront + r0.vOff],
        [x1, y10, z10, 0, r0.ny, r0.nz, mu1, vFront + r0.vOff],
        [x1, y11, z11, 0, r1.ny, r1.nz, mu1, vFront + r1.vOff],
        [x0, y01, z01, 0, r1.ny, r1.nz, mu0, vFront + r1.vOff],
        invertNose
      );
    }
  }

  // 3. Clean underside, rear, and left/right side caps so the slab is watertight from every view angle
  pushQuad(
    [minX, botY, zFront, 0, -1, 0, mapU(0), vFront],
    [maxX, botY, zFront, 0, -1, 0, mapU(1), vFront],
    [maxX, botY, zBack, 0, -1, 0, mapU(1), vBack],
    [minX, botY, zBack, 0, -1, 0, mapU(0), vBack],
    !invertTop
  );
  pushQuad(
    [minX, topY, zBack, 0, 0, -frontDirZ, mapU(0), vBack],
    [maxX, topY, zBack, 0, 0, -frontDirZ, mapU(1), vBack],
    [maxX, botY, zBack, 0, 0, -frontDirZ, mapU(1), vBack - 0.02],
    [minX, botY, zBack, 0, 0, -frontDirZ, mapU(0), vBack - 0.02],
    !invertNose
  );
  pushQuad(
    [minX, topY, zFront, -1, 0, 0, mapU(0), vFront],
    [minX, topY, zBack, -1, 0, 0, mapU(0), vBack],
    [minX, botY, zBack, -1, 0, 0, mapU(0.05), vBack],
    [minX, botY, zFront, -1, 0, 0, mapU(0.05), vFront],
    zBack > zFront
  );
  pushQuad(
    [maxX, topY, zFront, 1, 0, 0, mapU(1), vFront],
    [maxX, topY, zBack, 1, 0, 0, mapU(1), vBack],
    [maxX, botY, zBack, 1, 0, 0, mapU(0.95), vBack],
    [maxX, botY, zFront, 1, 0, 0, mapU(0.95), vFront],
    zBack < zFront
  );

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return geo;
}

/**
 * Soaring High-Gothic quadripartite cross-vault shell (`13.15m` pier springline arching up into
 * `16.30m` lateral clerestory lunettes at every bay center, meeting at the `19.35m` pointed ridge)
 * aligned 1-to-1 with the `6.40m` film-matched nave bays and twin Entrance Vestibule Stairway bays!
 */
export function createSoaringGothicVaultGeometry(
  lengthZ: number,
  lowPoly = false,
  meshCenterWorldZ = -16.0
): THREE.BufferGeometry {
  const archHalfSegs = lowPoly ? 7 : 12;
  const zSegs = lowPoly ? 54 : 108;
  const cols = archHalfSegs * 2 + 1;
  const rows = zSegs + 1;
  const positions = new Float32Array(cols * rows * 3);
  const uvs = new Float32Array(cols * rows * 2);
  const indices: number[] = [];

  const evalLunetteWallY = (worldZ: number): number => {
    // Main 4 film-matched 6.40m nave bays: [-8.2..-14.6], [-14.6..-21.0], [-21.0..-27.4], [-27.4..-33.8]
    const naveBayCenters = [-11.4, -17.8, -24.2, -30.6];
    for (const bz of naveBayCenters) {
      if (Math.abs(worldZ - bz) <= 3.2) {
        return computeCathedralLunetteWallHeight(worldZ - bz, 3.2, 3.15);
      }
    }
    // Stairway Entry Vestibule Bay: [-8.2 .. -3.6] -> center -5.9, half-width 2.30m
    if (worldZ > -8.2 && worldZ < -3.6) {
      return computeCathedralLunetteWallHeight(worldZ - -5.9, 2.3, 2.55);
    }
    // Rear Rose Window Mezzanine & Staircase Arcade Bay: [-3.6 .. +3.4] -> center -0.1, half-width 3.50m
    if (worldZ >= -3.6 && worldZ < 3.4) {
      return computeCathedralLunetteWallHeight(worldZ - -0.1, 3.5, 2.95);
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
 *   • Eight broad carved 3D curling acanthus leaf volutes (`stoneParts`)
 *   • Double-tiered chamfered octagonal Gothic abacus (`stoneParts`)
 */
export function pushFoliateGothicBellCapital(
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
    new THREE.Vector2(r * 1.18, capH * 0.08),
    new THREE.Vector2(r * 1.04, capH * 0.16),
    new THREE.Vector2(r * 1.24, capH * 0.44),
    new THREE.Vector2(r * 1.58, capH * 0.76),
    new THREE.Vector2(r * 1.46, capH * 0.86),
    new THREE.Vector2(r * 1.72, capH * 0.98),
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

  if (!lowPoly) {
    const leafCount = 8;
    for (let li = 0; li < leafCount; li++) {
      const ang = (li / leafCount) * Math.PI * 2 + Math.PI / leafCount;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const leafCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(ox + ca * r * 1.05, baseY + capH * 0.16, oz + sa * r * 1.05),
        new THREE.Vector3(ox + ca * r * 1.42, baseY + capH * 0.54, oz + sa * r * 1.42),
        new THREE.Vector3(ox + ca * r * 1.72, baseY + capH * 0.78, oz + sa * r * 1.72),
        new THREE.Vector3(ox + ca * r * 1.56, baseY + capH * 0.68, oz + sa * r * 1.56),
      ]);
      stoneParts.push(new THREE.TubeGeometry(leafCurve, 6, r * 0.175, 5, false));
    }
  }

  const neckRing = new THREE.CylinderGeometry(r * 1.18, r * 1.18, capH * 0.09, 8);
  neckRing.translate(ox, baseY + capH * 0.05, oz);
  const abacusLow = new THREE.CylinderGeometry(r * 1.78, r * 1.64, capH * 0.11, 8);
  abacusLow.translate(ox, baseY + capH * 0.98, oz);
  const abacusTop = new THREE.CylinderGeometry(r * 1.92, r * 1.80, capH * 0.13, 8);
  abacusTop.translate(ox, baseY + capH * 1.10, oz);
  stoneParts.push(neckRing, abacusLow, abacusTop);
}

/**
 * Traces a crisp, monolithic 3-lobed Pointed Gothic Cusped Trefoil hole (`THREE.Path`)
 * for punching cleanly into bevelled `ExtrudeGeometry` carved stone slabs (ZERO round tubes!).
 */
export function buildCuspedTrefoilPath(
  cx: number,
  halfW: number,
  baseY: number,
  springY: number,
  apexY: number,
  baseSlopeRightMinusLeft = 0
): THREE.Path {
  const path = new THREE.Path();
  const rise = Math.max(0.14, apexY - springY);
  const yBaseL = baseY - baseSlopeRightMinusLeft * 0.5;
  const yBaseR = baseY + baseSlopeRightMinusLeft * 0.5;
  const cuspY = springY + rise * 0.34;
  const cuspInX = halfW * 0.54;

  path.moveTo(cx - halfW, yBaseL);
  path.lineTo(cx - halfW, springY);
  path.quadraticCurveTo(cx - halfW * 0.96, springY + rise * 0.30, cx - cuspInX, cuspY);
  path.quadraticCurveTo(cx - halfW * 0.56, springY + rise * 0.78, cx, apexY);
  path.quadraticCurveTo(cx + halfW * 0.56, springY + rise * 0.78, cx + cuspInX, cuspY);
  path.quadraticCurveTo(cx + halfW * 0.96, springY + rise * 0.30, cx + halfW, springY);
  path.lineTo(cx + halfW, yBaseR);
  path.closePath();
  return path;
}

/**
 * Traces a crisp, symmetrical 4-lobed Pointed Gothic Quatrefoil / Crown Medallion hole (`THREE.Path`)
 * with sharp inward Gothic cusps and pointed diamond-foil petals (NEVER a plain circle!).
 */
export function buildPointedQuatrefoilPath(cx: number, cy: number, rx: number, ry: number): THREE.Path {
  const path = new THREE.Path();
  const cuspX = rx * 0.38;
  const cuspY = ry * 0.38;
  path.moveTo(cx, cy + ry);
  path.quadraticCurveTo(cx + rx * 0.44, cy + ry * 0.74, cx + cuspX, cy + cuspY);
  path.quadraticCurveTo(cx + rx * 0.74, cy + ry * 0.44, cx + rx, cy);
  path.quadraticCurveTo(cx + rx * 0.74, cy - ry * 0.44, cx + cuspX, cy - cuspY);
  path.quadraticCurveTo(cx + rx * 0.44, cy - ry * 0.74, cx, cy - ry);
  path.quadraticCurveTo(cx - rx * 0.44, cy - ry * 0.74, cx - cuspX, cy - cuspY);
  path.quadraticCurveTo(cx - rx * 0.74, cy - ry * 0.44, cx - rx, cy);
  path.quadraticCurveTo(cx - rx * 0.74, cy + ry * 0.44, cx - cuspX, cy + cuspY);
  path.quadraticCurveTo(cx - rx * 0.44, cy + ry * 0.74, cx, cy + ry);
  path.closePath();
  return path;
}

/**
 * Traces a graceful curved Gothic teardrop/lancet hole bounded smoothly between a lower arch curve
 * and an upper gable rake, maintaining exact stone bridge clearance along every edge.
 */
function buildCurvedGableCellPath(
  sx: -1 | 1,
  absXInner: number,
  absXOuter: number,
  sampleBotY: (absX: number) => number,
  sampleTopY: (absX: number) => number,
  padBot: number,
  padTop: number
): THREE.Path | null {
  const absMid = (absXInner + absXOuter) * 0.5;
  const bIn = sampleBotY(absXInner) + padBot;
  const bMid = sampleBotY(absMid) + padBot;
  const bOut = sampleBotY(absXOuter) + padBot;
  const tIn = sampleTopY(absXInner) - padTop;
  const tMid = sampleTopY(absMid) - padTop;
  const tOut = sampleTopY(absXOuter) - padTop;

  if (tMid - bMid < 0.22 || tIn - bIn < 0.14 || tOut - bOut < 0.10) return null;

  // Build the canonical pointed Gothic cusped tracery cell strictly in +X space (`absXInner .. absXOuter`),
  // then mirror every point & quadratic control point cleanly (`-x`, reversed traversal) for `sx === -1`
  // so both wings of every portal gable are 100% mathematically symmetrical with matching hole winding!
  const xIn = absXInner;
  const xMid = absMid;
  const xOut = absXOuter;
  const peakX = xIn + (xOut - xIn) * 0.36;
  const peakY = Math.max(tIn, tMid) + 0.02;
  const springIn = bIn + (tIn - bIn) * 0.52;
  const springOut = bOut + (tOut - bOut) * 0.48;
  const cuspX = xMid + 0.03;
  const cuspY = bMid + (peakY - bMid) * 0.56;
  const cTopInX = xIn + (peakX - xIn) * 0.35;
  const cTopInY = peakY - 0.04;
  const cCuspX = xMid + (xOut - xMid) * 0.22;
  const cOutY = springOut + 0.06;

  const path = new THREE.Path();
  if (sx === 1) {
    path.moveTo(xIn, bIn);
    path.lineTo(xIn, springIn);
    path.quadraticCurveTo(cTopInX, cTopInY, peakX, peakY);
    path.quadraticCurveTo(cCuspX, tMid, cuspX, cuspY);
    path.quadraticCurveTo(xOut, cOutY, xOut, bOut);
    path.quadraticCurveTo(xMid, bMid, xIn, bIn);
  } else {
    path.moveTo(-xIn, bIn);
    path.quadraticCurveTo(-xMid, bMid, -xOut, bOut);
    path.quadraticCurveTo(-xOut, cOutY, -cuspX, cuspY);
    path.quadraticCurveTo(-cCuspX, tMid, -peakX, peakY);
    path.quadraticCurveTo(-cTopInX, cTopInY, -xIn, springIn);
    path.lineTo(-xIn, bIn);
  }
  path.closePath();
  return path;
}

/**
 * Creates a thick, sculpted, bevelled 3D carved Gothic stone Acanthus/Oak-Leaf Crocket (`ExtrudeGeometry`)
 * seated solidly along gable copings — ZERO bent wire hooks!
 */
function createSculptedStoneCrocketGeo(scale = 1.0, lowPoly = false): THREE.BufferGeometry {
  const s = scale;
  const shape = new THREE.Shape();
  shape.moveTo(-0.08 * s, -0.02 * s);
  shape.lineTo(0.24 * s, -0.02 * s);
  shape.quadraticCurveTo(0.32 * s, 0.08 * s, 0.27 * s, 0.17 * s);
  shape.quadraticCurveTo(0.35 * s, 0.23 * s, 0.26 * s, 0.31 * s);
  shape.quadraticCurveTo(0.16 * s, 0.35 * s, 0.08 * s, 0.27 * s);
  shape.quadraticCurveTo(0.13 * s, 0.19 * s, 0.05 * s, 0.15 * s);
  shape.quadraticCurveTo(-0.05 * s, 0.11 * s, -0.08 * s, -0.02 * s);
  shape.closePath();

  const depth = 0.085 * s;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: !lowPoly,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.020 * s,
    bevelThickness: 0.020 * s,
    curveSegments: lowPoly ? 4 : 8,
  });
  geo.translate(0, 0, -depth * 0.5);
  return scaleShapeGeometryUvs(geo, 0.45, 0.45);
}

export interface GothicFinialMountAnchor {
  x: number;
  y: number;
  z: number;
  /** Desired installed finial height in world meters (`createSculptedGothicFleuronFinialGeometry` spans `y = 0 .. 1.00`). */
  heightM: number;
  rotationY?: number;
  kind: 'subject-gable' | 'stairwell-gable' | 'newel-post';
}

/**
 * Builds a museum-grade carved Cotswold-limestone Gothic Fleuron Finial normalized to `y = 0 .. 1.00m`
 * matching `photo-2.jpg`:
 *   • Stepped square plinth -> graceful concave scotia waist -> crisp projecting double-bevelled astragal collar
 *   • Central 8-fluted pointed Gothic almond-ogee spire bud with 8 razor-sharp vertical keel ridges & concave flutes
 *   • 4 thick, solid, chiseled sweeping Gothic fleuron leaves (`0°, 90°, 180°, 270°`) fusing at sharp 45° V-clefts
 *     above every plinth corner, featuring dramatic concave under-arches, overhanging outer beaks, and upturned tips
 *   • Clean crease-broken normals across chiseled arris ridges + smooth shading inside concave scoops
 *   • Baked subtle warm crevice ambient occlusion (`color` attribute) & seamless tri-planar limestone UVs
 */
export function createSculptedGothicFleuronFinialGeometry(lowPoly = false): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];

  const uvScale = 2.15;

  interface StripVertex {
    x: number;
    y: number;
    z: number;
    ao: number;
  }

  /**
   * Emits a smooth `rows × cols` curved stone facet strip with smooth interior vertex normals
   * and razor-sharp crease breaks along its boundary arris ridges (no shared vertices with neighboring facets).
   */
  const pushSmoothFacetGrid = (grid: StripVertex[][], flipWinding = false) => {
    const rows = grid.length;
    const cols = grid[0].length;
    const vNormals: Array<Array<[number, number, number]>> = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => [0, 0, 0])
    );

    const accumTri = (r0: number, c0: number, r1: number, c1: number, r2: number, c2: number) => {
      const a = grid[r0][c0];
      const b = grid[r1][c1];
      const c = grid[r2][c2];
      const e1x = b.x - a.x;
      const e1y = b.y - a.y;
      const e1z = b.z - a.z;
      const e2x = c.x - a.x;
      const e2y = c.y - a.y;
      const e2z = c.z - a.z;
      const nx = e1y * e2z - e1z * e2y;
      const ny = e1z * e2x - e1x * e2z;
      const nz = e1x * e2y - e1y * e2x;
      if (nx * nx + ny * ny + nz * nz < 1e-16) return;
      for (const [rr, cc] of [
        [r0, c0],
        [r1, c1],
        [r2, c2],
      ] as const) {
        vNormals[rr][cc][0] += nx;
        vNormals[rr][cc][1] += ny;
        vNormals[rr][cc][2] += nz;
      }
    };

    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        if (flipWinding) {
          accumTri(r, c, r, c + 1, r + 1, c + 1);
          accumTri(r, c, r + 1, c + 1, r + 1, c);
        } else {
          accumTri(r, c, r + 1, c + 1, r, c + 1);
          accumTri(r, c, r + 1, c, r + 1, c + 1);
        }
      }
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const n = vNormals[r][c];
        const len = Math.hypot(n[0], n[1], n[2]);
        if (len > 1e-10) {
          n[0] /= len;
          n[1] /= len;
          n[2] /= len;
        } else {
          n[1] = 1;
        }
      }
    }

    const emitTri = (r0: number, c0: number, r1: number, c1: number, r2: number, c2: number) => {
      const a = grid[r0][c0];
      const b = grid[r1][c1];
      const c = grid[r2][c2];
      const e1x = b.x - a.x;
      const e1y = b.y - a.y;
      const e1z = b.z - a.z;
      const e2x = c.x - a.x;
      const e2y = c.y - a.y;
      const e2z = c.z - a.z;
      const fnx = e1y * e2z - e1z * e2y;
      const fny = e1z * e2x - e1x * e2z;
      const fnz = e1x * e2y - e1y * e2x;
      if (fnx * fnx + fny * fny + fnz * fnz < 1e-16) return;

      const ax = Math.abs(fnx);
      const ay = Math.abs(fny) * 0.88;
      const az = Math.abs(fnz);

      for (const [rr, cc] of [
        [r0, c0],
        [r1, c1],
        [r2, c2],
      ] as const) {
        const v = grid[rr][cc];
        const n = vNormals[rr][cc];
        positions.push(v.x, v.y, v.z);
        normals.push(n[0], n[1], n[2]);
        if (ay >= ax && ay >= az) {
          uvs.push(v.x * uvScale, v.z * uvScale);
        } else if (ax >= az) {
          uvs.push(v.z * uvScale, v.y * uvScale);
        } else {
          uvs.push(v.x * uvScale, v.y * uvScale);
        }
        // Subtle neutral-warm stone crevice shading matched directly to `trimStoneMat` (no yellowing!)
        const ao = Math.min(1.02, Math.max(0.70, v.ao));
        const warmShift = (1 - Math.min(1, ao)) * 0.035;
        colors.push(ao, Math.max(0.66, ao - warmShift * 0.4), Math.max(0.62, ao - warmShift));
      }
    };

    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        if (flipWinding) {
          emitTri(r, c, r, c + 1, r + 1, c + 1);
          emitTri(r, c, r + 1, c + 1, r + 1, c);
        } else {
          emitTri(r, c, r + 1, c + 1, r, c + 1);
          emitTri(r, c, r + 1, c, r + 1, c + 1);
        }
      }
    }
  };

  const rotY = (x: number, y: number, z: number, ang: number, ao: number): StripVertex => {
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    return { x: x * c + z * s, y, z: -x * s + z * c, ao };
  };

  // ── 1. Stepped Square Plinth -> Concave Scotia Waist -> Crisp Double-Bevelled Collar Astragal (`y = 0 .. 0.300`) ─
  // Split into crisp architectural molding bands so horizontal ledges & 90° corners catch razor-sharp highlights!
  {
    const plinthBands: Array<Array<{ y: number; hw: number; ao: number }>> = [
      // Band A: Lower vertical square plinth step (crisp stately pedestal)
      [
        { y: 0.000, hw: 0.256, ao: 0.82 },
        { y: 0.072, hw: 0.256, ao: 0.96 },
      ],
      // Band B: Crisp 45° upper plinth chamfer
      [
        { y: 0.072, hw: 0.256, ao: 1.01 },
        { y: 0.098, hw: 0.222, ao: 0.99 },
      ],
      // Band C: Graceful concave swept square scotia waist (`y = 0.098 .. 0.228`)
      [
        { y: 0.098, hw: 0.222, ao: 0.96 },
        { y: 0.118, hw: 0.194, ao: 0.94 },
        { y: 0.144, hw: 0.170, ao: 0.91 },
        { y: 0.174, hw: 0.153, ao: 0.87 },
        { y: 0.204, hw: 0.145, ao: 0.82 },
        { y: 0.228, hw: 0.142, ao: 0.76 },
      ],
      // Band D: Projecting collar astragal underside bevel (crisp cast-shadow overhang!)
      [
        { y: 0.228, hw: 0.142, ao: 0.74 },
        { y: 0.250, hw: 0.194, ao: 0.82 },
      ],
      // Band E: Projecting collar astragal outer band
      [
        { y: 0.250, hw: 0.194, ao: 0.95 },
        { y: 0.276, hw: 0.194, ao: 0.99 },
      ],
      // Band F: Crisp sunlit upper collar chamfer stepping neatly under the 4 leaves
      [
        { y: 0.276, hw: 0.194, ao: 1.02 },
        { y: 0.300, hw: 0.150, ao: 0.86 },
      ],
    ];

    for (let side = 0; side < 4; side++) {
      const ang = side * Math.PI * 0.5;
      for (const band of plinthBands) {
        const grid: StripVertex[][] = band.map((ring) => [
          rotY(-ring.hw, ring.y, ring.hw, ang, ring.ao),
          rotY(ring.hw, ring.y, ring.hw, ang, ring.ao),
        ]);
        // At `z = +hw`, `row` goes `+Y` and `col` goes `+X` -> `dRow × dCol = +Y × +X = -Z`; flipWinding = true gives `+Z` outward!
        pushSmoothFacetGrid(grid, true);
      }
    }

    // Solid bottom plinth base cap (`y = 0`, outward normal `-Y`) & collar deck cap (`y = 0.300`, outward normal `+Y`)
    pushSmoothFacetGrid(
      [
        [
          { x: -0.256, y: 0, z: -0.256, ao: 0.78 },
          { x: 0.256, y: 0, z: -0.256, ao: 0.78 },
        ],
        [
          { x: -0.256, y: 0, z: 0.256, ao: 0.78 },
          { x: 0.256, y: 0, z: 0.256, ao: 0.78 },
        ],
      ],
      true
    );
    pushSmoothFacetGrid(
      [
        [
          { x: -0.150, y: 0.300, z: -0.150, ao: 0.78 },
          { x: 0.150, y: 0.300, z: -0.150, ao: 0.78 },
        ],
        [
          { x: -0.150, y: 0.300, z: 0.150, ao: 0.78 },
          { x: 0.150, y: 0.300, z: 0.150, ao: 0.78 },
        ],
      ],
      false
    );
  }

  // ── 2. Central 8-Fluted Pointed Gothic Almond-Ogee Bud (`y = 0.290 .. 1.000`) ──────────────────
  // 8 razor-sharp vertical keel ridges (`0°, 45°, 90°, ...`) framing 8 smooth concave scooped vertical flutes!
  {
    const budBaseY = 0.290;
    const budH = 1.0 - budBaseY;
    const ySteps = lowPoly ? 10 : 20;
    const fluteSegs = lowPoly ? 3 : 6;
    const rMax = 0.194;

    const evalBudRadius = (t: number): number => {
      if (t <= 0.40) {
        const s = t / 0.40;
        return 0.126 + (rMax - 0.126) * Math.sin(s * Math.PI * 0.5);
      }
      const s = (t - 0.40) / 0.60;
      return rMax * Math.max(0, 1 - Math.pow(s, 1.74));
    };

    for (let k = 0; k < 8; k++) {
      const a0 = (k * Math.PI) / 4;
      const a1 = ((k + 1) * Math.PI) / 4;
      const grid: StripVertex[][] = [];

      for (let yi = 0; yi <= ySteps; yi++) {
        const t = yi / ySteps;
        const y = budBaseY + t * budH;
        const rBase = evalBudRadius(t);
        const scoopDepth = 0.23 * (1 - 0.50 * Math.pow(t, 2.2));
        const lowerShadow = 0.78 + 0.22 * Math.min(1, Math.max(0, (y - 0.30) / 0.22));
        const row: StripVertex[] = [];

        for (let fi = 0; fi <= fluteSegs; fi++) {
          const f = fi / fluteSegs;
          const ang = a0 + (a1 - a0) * f;
          const scoop = Math.sin(f * Math.PI);
          const r = rBase * (1 - scoopDepth * scoop);
          // Bright crisp highlights on sharp keel ridges (`scoop = 0`), gentle carved depth in flute valley (`scoop = 1`)
          const ridgeAo = (1.01 - 0.14 * scoop) * lowerShadow;
          row.push({
            x: Math.cos(ang) * r,
            y,
            z: Math.sin(ang) * r,
            ao: ridgeAo,
          });
        }
        grid.push(row);
      }
      pushSmoothFacetGrid(grid, false);
    }
  }

  // ── 3. Four Thick Chiseled Sweeping Gothic Fleuron Side Leaves (`0°, 90°, 180°, 270°`) ─────────
  // Upright solid sculpted stem curving gracefully outward into a bold Gothic acanthus arch & crisp upturned tip,
  // with bright sunlit arched top bevels, razor-sharp 45° corner V-clefts, and deep concave shadowed undersides!
  {
    const leafSteps = lowPoly ? 10 : 18;
    const crossSub = lowPoly ? 1 : 2;

    const evalCubic2 = (
      p0: [number, number],
      p1: [number, number],
      p2: [number, number],
      p3: [number, number],
      t: number
    ): [number, number] => {
      const u = 1 - t;
      const u2 = u * u;
      const t2 = t * t;
      return [
        u2 * u * p0[0] + 3 * u2 * t * p1[0] + 3 * u * t2 * p2[0] + t2 * t * p3[0],
        u2 * u * p0[1] + 3 * u2 * t * p1[1] + 3 * u * t2 * p2[1] + t2 * t * p3[1],
      ];
    };

    interface LeafSlice {
      top: [number, number, number];
      left: [number, number, number];
      right: [number, number, number];
      bot: [number, number, number];
      s: number;
    }

    const slices: LeafSlice[] = [];
    for (let si = 0; si <= leafSteps; si++) {
      const s = si / leafSteps;
      // Graceful Gothic ogee-arch upper crest: rises steeply up the bud, arches outward, and sweeps to a crisp upturned tip
      const [tx, ty] = evalCubic2([0.114, 0.300], [0.148, 0.520], [0.292, 0.628], [0.448, 0.658], s);
      // Bold lateral cheek arris stepping cleanly beneath the bright upper arch band
      const [sx, sy] = evalCubic2([0.150, 0.296], [0.184, 0.470], [0.324, 0.566], [0.448, 0.658], s);
      // Solid upright stone chalice neck sweeping smoothly outward into a deep sculpted concave undercut arch
      const [bx, by] = evalCubic2([0.152, 0.290], [0.168, 0.422], [0.338, 0.495], [0.448, 0.658], s);
      // Root fuses with neighboring leaf strictly along 45° diagonal (`hw = 0.150 === x`) for a crisp V-cleft!
      const hw = 0.150 * Math.pow(1 - s, 0.80) * (1 + 0.18 * Math.sin(s * Math.PI));

      slices.push({
        top: [tx, ty, 0],
        left: [sx, sy, hw],
        right: [sx, sy, -hw],
        bot: [bx, by, 0],
        s,
      });
    }

    const buildFacetStrip = (
      sideAng: number,
      getA: (sl: LeafSlice) => [number, number, number],
      getB: (sl: LeafSlice) => [number, number, number],
      aoA: (s: number) => number,
      aoB: (s: number) => number,
      dishInward: number,
      flipWinding: boolean
    ) => {
      const grid: StripVertex[][] = [];
      for (let si = 0; si < slices.length; si++) {
        const sl = slices[si];
        const a = getA(sl);
        const b = getB(sl);
        const row: StripVertex[] = [];
        const dishAmt = dishInward * Math.sin(sl.s * Math.PI);
        for (let ci = 0; ci <= crossSub; ci++) {
          const f = ci / crossSub;
          const concave = Math.sin(f * Math.PI) * dishAmt;
          const lx = a[0] + (b[0] - a[0]) * f - concave * 0.30;
          const ly = a[1] + (b[1] - a[1]) * f - concave * 0.50;
          const lz = a[2] + (b[2] - a[2]) * f;
          const ao = aoA(sl.s) + (aoB(sl.s) - aoA(sl.s)) * f - Math.abs(concave) * 1.1;
          row.push(rotY(lx, ly, lz, sideAng, ao));
        }
        grid.push(row);
      }
      pushSmoothFacetGrid(grid, flipWinding);
    };

    for (let li = 0; li < 4; li++) {
      const leafAng = li * Math.PI * 0.5;
      buildFacetStrip(
        leafAng,
        (sl) => sl.top,
        (sl) => sl.left,
        (s) => 0.80 + 0.21 * Math.pow(s, 0.65),
        (s) => 0.88 + 0.13 * Math.pow(s, 0.55),
        0.011,
        true
      );
      buildFacetStrip(
        leafAng,
        (sl) => sl.right,
        (sl) => sl.top,
        (s) => 0.88 + 0.13 * Math.pow(s, 0.55),
        (s) => 0.80 + 0.21 * Math.pow(s, 0.65),
        0.011,
        true
      );
      buildFacetStrip(
        leafAng,
        (sl) => sl.left,
        (sl) => sl.bot,
        (s) => 0.88 + 0.12 * Math.pow(s, 0.6),
        (s) => 0.74 + 0.18 * Math.pow(s, 0.75),
        -0.014,
        true
      );
      buildFacetStrip(
        leafAng,
        (sl) => sl.bot,
        (sl) => sl.right,
        (s) => 0.74 + 0.18 * Math.pow(s, 0.75),
        (s) => 0.88 + 0.12 * Math.pow(s, 0.6),
        -0.014,
        true
      );
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Builds a dedicated slender High-Gothic Cathedral Gable Finial (`Wimpergkreuzblume`) normalized to `y = 0 .. 1.00m`
 * above the gable apex (with an integrated carved stone V-saddle extending down to `y = -0.18` that straddles both
 * coping rakes cleanly along local `±X`, while staying strictly coping-thickness-narrow `±0.102` along local `±Z`
 * so ZERO boxy pedestal ever overhangs off the gable peak when viewed from the 2nd-level gallery!).
 */
export function createSculptedGothicGableFinialGeometry(lowPoly = false): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];

  const uvScale = 2.25;

  interface StripVertex {
    x: number;
    y: number;
    z: number;
    ao: number;
  }

  const pushSmoothFacetGrid = (grid: StripVertex[][], flipWinding = false) => {
    const rows = grid.length;
    const cols = grid[0].length;
    const vNormals: Array<Array<[number, number, number]>> = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => [0, 0, 0])
    );

    const accumTri = (r0: number, c0: number, r1: number, c1: number, r2: number, c2: number) => {
      const a = grid[r0][c0];
      const b = grid[r1][c1];
      const c = grid[r2][c2];
      const e1x = b.x - a.x;
      const e1y = b.y - a.y;
      const e1z = b.z - a.z;
      const e2x = c.x - a.x;
      const e2y = c.y - a.y;
      const e2z = c.z - a.z;
      const nx = e1y * e2z - e1z * e2y;
      const ny = e1z * e2x - e1x * e2z;
      const nz = e1x * e2y - e1y * e2x;
      if (nx * nx + ny * ny + nz * nz < 1e-16) return;
      for (const [rr, cc] of [
        [r0, c0],
        [r1, c1],
        [r2, c2],
      ] as const) {
        vNormals[rr][cc][0] += nx;
        vNormals[rr][cc][1] += ny;
        vNormals[rr][cc][2] += nz;
      }
    };

    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        if (flipWinding) {
          accumTri(r, c, r, c + 1, r + 1, c + 1);
          accumTri(r, c, r + 1, c + 1, r + 1, c);
        } else {
          accumTri(r, c, r + 1, c + 1, r, c + 1);
          accumTri(r, c, r + 1, c, r + 1, c + 1);
        }
      }
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const n = vNormals[r][c];
        const len = Math.hypot(n[0], n[1], n[2]);
        if (len > 1e-10) {
          n[0] /= len;
          n[1] /= len;
          n[2] /= len;
        } else {
          n[1] = 1;
        }
      }
    }

    const emitTri = (r0: number, c0: number, r1: number, c1: number, r2: number, c2: number) => {
      const a = grid[r0][c0];
      const b = grid[r1][c1];
      const c = grid[r2][c2];
      const e1x = b.x - a.x;
      const e1y = b.y - a.y;
      const e1z = b.z - a.z;
      const e2x = c.x - a.x;
      const e2y = c.y - a.y;
      const e2z = c.z - a.z;
      const fnx = e1y * e2z - e1z * e2y;
      const fny = e1z * e2x - e1x * e2z;
      const fnz = e1x * e2y - e1y * e2x;
      if (fnx * fnx + fny * fny + fnz * fnz < 1e-16) return;

      const ax = Math.abs(fnx);
      const ay = Math.abs(fny) * 0.88;
      const az = Math.abs(fnz);

      for (const [rr, cc] of [
        [r0, c0],
        [r1, c1],
        [r2, c2],
      ] as const) {
        const v = grid[rr][cc];
        const n = vNormals[rr][cc];
        positions.push(v.x, v.y, v.z);
        normals.push(n[0], n[1], n[2]);
        if (ay >= ax && ay >= az) {
          uvs.push(v.x * uvScale, v.z * uvScale);
        } else if (ax >= az) {
          uvs.push(v.z * uvScale, v.y * uvScale);
        } else {
          uvs.push(v.x * uvScale, v.y * uvScale);
        }
        const ao = Math.min(1.02, Math.max(0.70, v.ao));
        const warmShift = (1 - Math.min(1, ao)) * 0.035;
        colors.push(ao, Math.max(0.66, ao - warmShift * 0.4), Math.max(0.62, ao - warmShift));
      }
    };

    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        if (flipWinding) {
          emitTri(r, c, r, c + 1, r + 1, c + 1);
          emitTri(r, c, r + 1, c + 1, r + 1, c);
        } else {
          emitTri(r, c, r + 1, c + 1, r, c + 1);
          emitTri(r, c, r + 1, c, r + 1, c + 1);
        }
      }
    }
  };

  const rotY = (x: number, y: number, z: number, ang: number, ao: number): StripVertex => {
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    return { x: x * c + z * s, y, z: -x * s + z * c, ao };
  };

  // ── 1. Integrated Carved Stone Gable Apex Saddle (`y = -0.18 .. +0.06`) -> Slender Necking -> Collar (`0.285`) ─
  // Strictly narrow along local `±Z` (`halfD = 0.102`, matching coping thickness!) while flaring cleanly along
  // local `±X` (`halfW = 0.185` down into the gable apex rake) so the finial merges monolithically into the gable!
  {
    const saddleBands: Array<Array<{ y: number; hx: number; hz: number; ao: number }>> = [
      // Band A: Integrated stone apex saddle straddling the two gable coping slopes
      [
        { y: -0.180, hx: 0.188, hz: 0.102, ao: 0.80 },
        { y: -0.025, hx: 0.152, hz: 0.102, ao: 0.90 },
        { y: 0.040, hx: 0.122, hz: 0.102, ao: 0.96 },
      ],
      // Band B: Crisp chamfered transition into square carved finial stem
      [
        { y: 0.040, hx: 0.122, hz: 0.102, ao: 1.00 },
        { y: 0.072, hx: 0.106, hz: 0.100, ao: 0.96 },
      ],
      // Band C: Graceful concave slender Gothic stem neck (`y = 0.072 .. 0.215`)
      [
        { y: 0.072, hx: 0.106, hz: 0.100, ao: 0.95 },
        { y: 0.108, hx: 0.098, hz: 0.096, ao: 0.92 },
        { y: 0.148, hx: 0.094, hz: 0.094, ao: 0.88 },
        { y: 0.186, hx: 0.096, hz: 0.096, ao: 0.83 },
        { y: 0.215, hx: 0.100, hz: 0.100, ao: 0.78 },
      ],
      // Band D: Crisp projecting double-bevelled collar astragal (`y = 0.215 .. 0.285`, tight to coping width!)
      [
        { y: 0.215, hx: 0.100, hz: 0.100, ao: 0.75 },
        { y: 0.236, hx: 0.136, hz: 0.136, ao: 0.84 },
      ],
      [
        { y: 0.236, hx: 0.136, hz: 0.136, ao: 0.95 },
        { y: 0.260, hx: 0.136, hz: 0.136, ao: 0.99 },
      ],
      [
        { y: 0.260, hx: 0.136, hz: 0.136, ao: 1.02 },
        { y: 0.285, hx: 0.104, hz: 0.104, ao: 0.86 },
      ],
    ];

    const emitRectBand = (band: Array<{ y: number; hx: number; hz: number; ao: number }>) => {
      // +Z face (front/nave facing): x from -hx -> +hx
      pushSmoothFacetGrid(
        band.map((r) => [
          { x: -r.hx, y: r.y, z: r.hz, ao: r.ao },
          { x: r.hx, y: r.y, z: r.hz, ao: r.ao },
        ]),
        true
      );
      // -Z face (rear/gallery facing): x from +hx -> -hx
      pushSmoothFacetGrid(
        band.map((r) => [
          { x: r.hx, y: r.y, z: -r.hz, ao: r.ao },
          { x: -r.hx, y: r.y, z: -r.hz, ao: r.ao },
        ]),
        true
      );
      // +X face (gable slope side): z from +hz -> -hz
      pushSmoothFacetGrid(
        band.map((r) => [
          { x: r.hx, y: r.y, z: r.hz, ao: r.ao },
          { x: r.hx, y: r.y, z: -r.hz, ao: r.ao },
        ]),
        true
      );
      // -X face (opposite gable slope side): z from -hz -> +hz
      pushSmoothFacetGrid(
        band.map((r) => [
          { x: -r.hx, y: r.y, z: -r.hz, ao: r.ao },
          { x: -r.hx, y: r.y, z: r.hz, ao: r.ao },
        ]),
        true
      );
    };

    for (const band of saddleBands) emitRectBand(band);

    // Bottom saddle seal & top collar deck
    pushSmoothFacetGrid(
      [
        [
          { x: -0.188, y: -0.180, z: -0.102, ao: 0.76 },
          { x: 0.188, y: -0.180, z: -0.102, ao: 0.76 },
        ],
        [
          { x: -0.188, y: -0.180, z: 0.102, ao: 0.76 },
          { x: 0.188, y: -0.180, z: 0.102, ao: 0.76 },
        ],
      ],
      true
    );
    pushSmoothFacetGrid(
      [
        [
          { x: -0.104, y: 0.285, z: -0.104, ao: 0.78 },
          { x: 0.104, y: 0.285, z: -0.104, ao: 0.78 },
        ],
        [
          { x: -0.104, y: 0.285, z: 0.104, ao: 0.78 },
          { x: 0.104, y: 0.285, z: 0.104, ao: 0.78 },
        ],
      ],
      false
    );
  }

  // ── 2. Slender Soaring 8-Fluted Pointed Gothic Spire Bud (`y = 0.278 .. 1.000`) ────────────────
  {
    const budBaseY = 0.278;
    const budH = 1.0 - budBaseY;
    const ySteps = lowPoly ? 10 : 20;
    const fluteSegs = lowPoly ? 3 : 6;
    const rMax = 0.146;

    const evalBudRadius = (t: number): number => {
      if (t <= 0.36) {
        const s = t / 0.36;
        return 0.090 + (rMax - 0.090) * Math.sin(s * Math.PI * 0.5);
      }
      const s = (t - 0.36) / 0.64;
      return rMax * Math.max(0, 1 - Math.pow(s, 1.68));
    };

    for (let k = 0; k < 8; k++) {
      const a0 = (k * Math.PI) / 4;
      const a1 = ((k + 1) * Math.PI) / 4;
      const grid: StripVertex[][] = [];

      for (let yi = 0; yi <= ySteps; yi++) {
        const t = yi / ySteps;
        const y = budBaseY + t * budH;
        const rBase = evalBudRadius(t);
        const scoopDepth = 0.24 * (1 - 0.50 * Math.pow(t, 2.2));
        const lowerShadow = 0.78 + 0.22 * Math.min(1, Math.max(0, (y - 0.28) / 0.20));
        const row: StripVertex[] = [];

        for (let fi = 0; fi <= fluteSegs; fi++) {
          const f = fi / fluteSegs;
          const ang = a0 + (a1 - a0) * f;
          const scoop = Math.sin(f * Math.PI);
          const r = rBase * (1 - scoopDepth * scoop);
          const ridgeAo = (1.01 - 0.14 * scoop) * lowerShadow;
          row.push({
            x: Math.cos(ang) * r,
            y,
            z: Math.sin(ang) * r,
            ao: ridgeAo,
          });
        }
        grid.push(row);
      }
      pushSmoothFacetGrid(grid, false);
    }
  }

  // ── 3. Four Sleek Upright-Sweeping Sculpted Gothic Gable Fleuron Leaves (`0°, 90°, 180°, 270°`) ─
  {
    const leafSteps = lowPoly ? 9 : 16;
    const crossSub = lowPoly ? 1 : 2;

    const evalCubic2 = (
      p0: [number, number],
      p1: [number, number],
      p2: [number, number],
      p3: [number, number],
      t: number
    ): [number, number] => {
      const u = 1 - t;
      const u2 = u * u;
      const t2 = t * t;
      return [
        u2 * u * p0[0] + 3 * u2 * t * p1[0] + 3 * u * t2 * p2[0] + t2 * t * p3[0],
        u2 * u * p0[1] + 3 * u2 * t * p1[1] + 3 * u * t2 * p2[1] + t2 * t * p3[1],
      ];
    };

    interface LeafSlice {
      top: [number, number, number];
      left: [number, number, number];
      right: [number, number, number];
      bot: [number, number, number];
      s: number;
    }

    const slices: LeafSlice[] = [];
    for (let si = 0; si <= leafSteps; si++) {
      const s = si / leafSteps;
      const [tx, ty] = evalCubic2([0.082, 0.285], [0.106, 0.505], [0.214, 0.620], [0.322, 0.672], s);
      const [sx, sy] = evalCubic2([0.104, 0.282], [0.130, 0.455], [0.236, 0.562], [0.322, 0.672], s);
      const [bx, by] = evalCubic2([0.106, 0.276], [0.120, 0.405], [0.242, 0.492], [0.322, 0.672], s);
      const hw = 0.104 * Math.pow(1 - s, 0.80) * (1 + 0.16 * Math.sin(s * Math.PI));

      slices.push({
        top: [tx, ty, 0],
        left: [sx, sy, hw],
        right: [sx, sy, -hw],
        bot: [bx, by, 0],
        s,
      });
    }

    const buildFacetStrip = (
      sideAng: number,
      getA: (sl: LeafSlice) => [number, number, number],
      getB: (sl: LeafSlice) => [number, number, number],
      aoA: (s: number) => number,
      aoB: (s: number) => number,
      dishInward: number
    ) => {
      const grid: StripVertex[][] = [];
      for (let si = 0; si < slices.length; si++) {
        const sl = slices[si];
        const a = getA(sl);
        const b = getB(sl);
        const row: StripVertex[] = [];
        const dishAmt = dishInward * Math.sin(sl.s * Math.PI);
        for (let ci = 0; ci <= crossSub; ci++) {
          const f = ci / crossSub;
          const concave = Math.sin(f * Math.PI) * dishAmt;
          const lx = a[0] + (b[0] - a[0]) * f - concave * 0.28;
          const ly = a[1] + (b[1] - a[1]) * f - concave * 0.46;
          const lz = a[2] + (b[2] - a[2]) * f;
          const ao = aoA(sl.s) + (aoB(sl.s) - aoA(sl.s)) * f - Math.abs(concave) * 1.0;
          row.push(rotY(lx, ly, lz, sideAng, ao));
        }
        grid.push(row);
      }
      pushSmoothFacetGrid(grid, true);
    };

    for (let li = 0; li < 4; li++) {
      const leafAng = li * Math.PI * 0.5;
      buildFacetStrip(leafAng, (sl) => sl.top, (sl) => sl.left, (s) => 0.80 + 0.21 * Math.pow(s, 0.65), (s) => 0.88 + 0.13 * Math.pow(s, 0.55), 0.009);
      buildFacetStrip(leafAng, (sl) => sl.right, (sl) => sl.top, (s) => 0.88 + 0.13 * Math.pow(s, 0.55), (s) => 0.80 + 0.21 * Math.pow(s, 0.65), 0.009);
      buildFacetStrip(leafAng, (sl) => sl.left, (sl) => sl.bot, (s) => 0.88 + 0.12 * Math.pow(s, 0.6), (s) => 0.74 + 0.18 * Math.pow(s, 0.75), -0.011);
      buildFacetStrip(leafAng, (sl) => sl.bot, (sl) => sl.right, (s) => 0.74 + 0.18 * Math.pow(s, 0.75), (s) => 0.88 + 0.12 * Math.pow(s, 0.6), -0.011);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}


/**
 * Builds a monolithic extruded & bevelled pierced Gothic Stone Trefoil Balustrade panel
 * spanning `x in [-width/2 .. +width/2]`, `y in [baseY .. baseY + height]`, centered at `zCenter`.
 * Punches crisp pointed cusped trefoil openings straight through so players see down into the Great Hall!
 */
export function createExtrudedGothicBalustradeGeometry(opts: {
  width: number;
  height?: number;
  baseY?: number;
  zCenter?: number;
  bays: number;
  depth?: number;
  lowPoly?: boolean;
}): THREE.BufferGeometry {
  const {
    width,
    height = 1.02,
    baseY = 0,
    zCenter = 0,
    bays,
    depth = 0.14,
    lowPoly = false,
  } = opts;
  const parts: THREE.BufferGeometry[] = [];
  const halfW = width * 0.5;
  const panelH = height - 0.10;

  const panelShape = new THREE.Shape();
  panelShape.moveTo(-halfW, baseY);
  panelShape.lineTo(halfW, baseY);
  panelShape.lineTo(halfW, baseY + panelH);
  panelShape.lineTo(-halfW, baseY + panelH);
  panelShape.closePath();

  const margin = 0.14;
  const usableW = Math.max(0.4, width - margin * 2);
  const count = Math.max(1, bays);
  const pitch = usableW / count;
  const holeHalfW = Math.min(pitch * 0.36, Math.max(0.08, pitch * 0.5 - 0.065));
  const holeBaseY = baseY + 0.12;
  const holeApexY = baseY + panelH - 0.11;
  const holeSpringY = holeBaseY + (holeApexY - holeBaseY) * 0.52;

  for (let i = 0; i < count; i++) {
    const cx = -halfW + margin + (i + 0.5) * pitch;
    panelShape.holes.push(buildCuspedTrefoilPath(cx, holeHalfW, holeBaseY, holeSpringY, holeApexY));
  }

  const slabGeo = applyCardinalBoxStoneUvs(
    new THREE.ExtrudeGeometry(panelShape, {
      depth,
      bevelEnabled: !lowPoly,
      bevelSegments: lowPoly ? 1 : 2,
      steps: 1,
      bevelSize: 0.015,
      bevelThickness: 0.015,
      curveSegments: lowPoly ? 5 : 10,
    }),
    STONE_TILES_PER_METER
  );
  slabGeo.translate(0, 0, zCenter - depth * 0.5);
  parts.push(slabGeo);

  const topCoping = applyMetricBoxUvs(new THREE.BoxGeometry(width + 0.06, 0.10, depth + 0.12));
  topCoping.translate(0, baseY + height - 0.05, zCenter);
  const basePlinth = applyMetricBoxUvs(new THREE.BoxGeometry(width + 0.04, 0.09, depth + 0.08));
  basePlinth.translate(0, baseY + 0.045, zCenter);
  parts.push(topCoping, basePlinth);

  const merged = mergeStaticGeometries(parts);
  for (const p of parts) p.dispose();
  return merged;
}

/**
 * Builds a sloped monolithic pierced Gothic Stone Staircase Balustrade climbing along `X` (local)
 * from `(x0, y0)` to `(x1, y1)` at `z = zCenter`, with solid chamfered sloped handrail & stepped trefoil arches.
 */
function createSlopedGothicStairBalustradeGeometry(opts: {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  height?: number;
  zCenter?: number;
  bays: number;
  depth?: number;
  lowPoly?: boolean;
}): THREE.BufferGeometry {
  const {
    x0,
    y0,
    x1,
    y1,
    height = 1.02,
    zCenter = 0,
    bays,
    depth = 0.13,
    lowPoly = false,
  } = opts;
  const parts: THREE.BufferGeometry[] = [];
  const xMin = Math.min(x0, x1);
  const xMax = Math.max(x0, x1);
  const yAtMin = x0 <= x1 ? y0 : y1;
  const yAtMax = x0 <= x1 ? y1 : y0;
  const span = Math.max(0.5, xMax - xMin);
  const panelH = height - 0.09;

  const shape = new THREE.Shape();
  shape.moveTo(xMin, yAtMin - 0.12);
  shape.lineTo(xMax, yAtMax - 0.12);
  shape.lineTo(xMax, yAtMax + panelH);
  shape.lineTo(xMin, yAtMin + panelH);
  shape.closePath();

  const count = Math.max(2, bays);
  const padX = 0.18;
  const pitch = (span - padX * 2) / count;
  const holeHalfW = Math.min(pitch * 0.34, Math.max(0.08, pitch * 0.5 - 0.075));
  const slopePerM = (yAtMax - yAtMin) / span;

  for (let i = 0; i < count; i++) {
    const cx = xMin + padX + (i + 0.5) * pitch;
    const yFloor = yAtMin + (cx - xMin) * slopePerM;
    const hBot = yFloor + 0.14;
    const hTop = yFloor + panelH - 0.14;
    const hSpring = hBot + (hTop - hBot) * 0.48;
    const slopeDelta = slopePerM * (holeHalfW * 2);
    shape.holes.push(buildCuspedTrefoilPath(cx, holeHalfW, hBot, hSpring, hTop, slopeDelta));
  }

  const slabGeo = applyCardinalBoxStoneUvs(
    new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: !lowPoly,
      bevelSegments: 1,
      steps: 1,
      bevelSize: 0.014,
      bevelThickness: 0.014,
      curveSegments: lowPoly ? 4 : 8,
    }),
    STONE_TILES_PER_METER
  );
  slabGeo.translate(0, 0, zCenter - depth * 0.5);
  parts.push(slabGeo);

  const dx = xMax - xMin;
  const dy = yAtMax - yAtMin;
  const railLen = Math.hypot(dx, dy);
  const railAngle = Math.atan2(dy, dx);
  const railW = depth + 0.11;
  // Crisp chamfered Gothic stone coping handrail (lower bed + upper bevelled ridge matching photo-2.jpg!)
  const railBed = applyMetricBoxUvs(new THREE.BoxGeometry(railLen, 0.068, railW));
  railBed.translate(0, -0.016, 0);
  const railTop = applyMetricBoxUvs(new THREE.BoxGeometry(railLen, 0.036, railW - 0.036));
  railTop.translate(0, 0.034, 0);
  for (const rp of [railBed, railTop]) {
    rp.rotateZ(railAngle);
    rp.translate((xMin + xMax) * 0.5, (yAtMin + yAtMax) * 0.5 + height - 0.04, zCenter);
    parts.push(rp);
  }

  const merged = mergeStaticGeometries(parts);
  for (const p of parts) p.dispose();
  return merged;
}

/**
 * Builds the museum-grade film-matched Flamboyant High-Gothic cathedral bay architecture
 * (`x in [-3.20 .. +3.20m]` = true `6.40m` film bay pitch, `y in [0 .. 16.30m]`):
 *   1. Slender Pointed Gothic Portal (`4.08m × 7.28m`, `1.78:1` matching `photo-1.jpg`!) framed by
 *      a 2-order bevelled carved stone archivolt springing from 3D Acanthus Foliate Capitals (`4.00..4.55m`)
 *      meeting the compact clustered piers directly with ZERO flat brick wall gap!
 *   2. Monolithic Extruded & Bevelled Flamboyant Gothic Gable (`Wimperg`, `4.58..9.26m`) punched with
 *      exact carved pointed quatrefoil & cusped lancet openings (ZERO spaghetti tubes, ZERO cartoon textures!),
 *      studded with thick sculpted bevelled 3D stone acanthus crockets & a crossed 3D Fleur-de-Lis finial!
 *   3. Monolithic Extruded & Bevelled Pierced Flanking Spandrels (`|x| = 0.62..2.34m`) + Pierced 2nd-Level
 *      Gothic Stone Trefoil Overlook Balustrade (`y = 8.40..9.44m`)
 *   4. Spectacular Walkable 2nd-Level 3D Gallery Promenade (`y = 8.40m`): real flagstone floor (`galleryFloorGeo`),
 *      quadripartite diagonal ribbed Gothic groin-vault ceiling (`12.60..13.30m`), wide `2.28m × 3.85m` sculpted
 *      bay-to-bay stone corridor doorways with foliate capitals, deep bevelled twin sunlit lancet window embrasures,
 *      and carved stone window benches!
 *   5. High Cross-Vault Clerestory Lunette formeret rib & 3 tall pointed Clerestory Lancets
 */
export function createOrnateGothicBayTraceryGeometries(lowPoly = false): {
  stoneGeo: THREE.BufferGeometry;
  filigreePanelGeo: THREE.BufferGeometry;
  warmRecessGeo: THREE.BufferGeometry;
  darkGalleryBackGeo: THREE.BufferGeometry;
  galleryFloorGeo: THREE.BufferGeometry;
  gableFinialLocalOffset: { x: number; y: number; z: number; heightM: number };
} {
  const stoneParts: THREE.BufferGeometry[] = [];
  const foliateCapParts: THREE.BufferGeometry[] = [];
  const warmRecessParts: THREE.BufferGeometry[] = [];
  const darkGalleryBackParts: THREE.BufferGeometry[] = [];
  const galleryFloorParts: THREE.BufferGeometry[] = [];

  const shaftRadialSegs = lowPoly ? 6 : 10;
  const bayHalfW = 3.2;

  // ── 1. Slender Film-Proportioned 2-Order Bevelled Carved Stone Portal Frame (`4.08m × 7.28m`) ─
  const innerArchHalfW = CATHEDRAL_ARCH_HALF_W + 0.02; // 2.06m
  const midArchHalfW = CATHEDRAL_ARCH_HALF_W + 0.20; // 2.24m
  const outerArchHalfW = CATHEDRAL_ARCH_HALF_W + 0.34; // 2.38m
  const portalSpringY = CATHEDRAL_ARCH_SPRING_Y; // 4.55m
  const innerApexY = CATHEDRAL_ARCH_APEX_Y + 0.03; // 7.31m
  const midApexY = CATHEDRAL_ARCH_APEX_Y + 0.24; // 7.52m
  const outerApexY = CATHEDRAL_ARCH_APEX_Y + 0.40; // 7.68m

  const buildBevelledArchRingGeo = (
    hwIn: number,
    apexIn: number,
    hwOut: number,
    apexOut: number,
    springY: number,
    depth: number,
    zStart: number,
    bevel: number
  ): THREE.BufferGeometry => {
    const segs = lowPoly ? 12 : 24;
    const cInR = createRoundedGothicArchCurve3(1, hwIn, springY, apexIn, 0);
    const cInL = createRoundedGothicArchCurve3(-1, hwIn, springY, apexIn, 0);
    const cOutR = createRoundedGothicArchCurve3(1, hwOut, springY, apexOut, 0);
    const cOutL = createRoundedGothicArchCurve3(-1, hwOut, springY, apexOut, 0);

    const shape = new THREE.Shape();
    shape.moveTo(-hwOut, springY);
    shape.lineTo(-hwIn, springY);
    for (let i = 1; i <= segs; i++) {
      const p = cInL.getPoint(i / segs);
      shape.lineTo(p.x, p.y);
    }
    for (let i = segs - 1; i >= 0; i--) {
      const p = cInR.getPoint(i / segs);
      shape.lineTo(p.x, p.y);
    }
    shape.lineTo(hwOut, springY);
    for (let i = 1; i <= segs; i++) {
      const p = cOutR.getPoint(i / segs);
      shape.lineTo(p.x, p.y);
    }
    for (let i = segs - 1; i >= 0; i--) {
      const p = cOutL.getPoint(i / segs);
      shape.lineTo(p.x, p.y);
    }
    shape.closePath();

    const geo = applyCardinalBoxStoneUvs(
      new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: !lowPoly,
        bevelSegments: lowPoly ? 1 : 2,
        steps: 1,
        bevelSize: bevel,
        bevelThickness: bevel,
        curveSegments: lowPoly ? 6 : 12,
      }),
      STONE_TILES_PER_METER
    );
    geo.translate(0, 0, zStart);
    return geo;
  };

  stoneParts.push(
    buildBevelledArchRingGeo(innerArchHalfW, innerApexY, midArchHalfW, midApexY, portalSpringY, 0.22, -0.04, 0.020),
    buildBevelledArchRingGeo(midArchHalfW - 0.02, midApexY - 0.02, outerArchHalfW, outerApexY, portalSpringY, 0.24, 0.04, 0.024)
  );

  for (const sx of [-1, 1] as const) {
    // Seat jamb shaft & foliate bell capital cleanly OUTSIDE the `±2.04m` glowing golden portal opening:
    // abacus outer radius = `0.120 * 1.02 * 1.92 = 0.235m` -> inner edge lands at `2.28 - 0.235 = 2.045m > 2.04m`!
    const jx = sx * (CATHEDRAL_ARCH_HALF_W + 0.24); // ±2.28m
    const jambR = 0.120;
    const shaftBot = 0.88;
    const shaftTop = 4.02;
    const jambH = shaftTop - shaftBot;

    const jambShaft = applyMetricCylinderUvs(new THREE.CylinderGeometry(jambR * 0.96, jambR, jambH, shaftRadialSegs));
    jambShaft.translate(jx, shaftBot + jambH * 0.5, 0.14);
    stoneParts.push(jambShaft);

    const plinth = applyMetricCylinderUvs(new THREE.CylinderGeometry(jambR * 1.56, jambR * 1.62, 0.34, 8));
    plinth.translate(jx, 0.17, 0.14);
    const torusLow = applyMetricCylinderUvs(new THREE.CylinderGeometry(jambR * 1.44, jambR * 1.52, 0.22, 8));
    torusLow.translate(jx, 0.45, 0.14);
    const scotia = applyMetricCylinderUvs(new THREE.CylinderGeometry(jambR * 1.16, jambR * 1.38, 0.18, 8));
    scotia.translate(jx, 0.65, 0.14);
    const torusTop = applyMetricCylinderUvs(new THREE.CylinderGeometry(jambR * 1.04, jambR * 1.24, 0.15, 8));
    torusTop.translate(jx, 0.81, 0.14);
    stoneParts.push(plinth, torusLow, scotia, torusTop);

    pushFoliateGothicBellCapital(stoneParts, foliateCapParts, jx, 4.00, 0.14, jambR * 1.02, 0.48, lowPoly);
  }

  // ── 2. Monolithic Extruded & Bevelled Flamboyant Gothic Gable (`Wimperg`, `4.66..9.32m`, `photo-3.jpg` Match!) ─
  // Keep `gableStartX > outerArchHalfW` and ensure `gableRightCurve` stays strictly ABOVE `portalOuterRightCurve`
  // at every X so `gableShape` & `tympBackShape` are strictly non-self-intersecting (ZERO portal archway stone wedges!).
  const gableStartX = 2.46;
  const gableStartY = 4.66;
  const gableApexY = 9.32;

  const gableRightCurve = new THREE.CubicBezierCurve3(
    new THREE.Vector3(gableStartX, gableStartY, 0),
    new THREE.Vector3(2.14, 6.72, 0),
    new THREE.Vector3(0.92, 8.32, 0),
    new THREE.Vector3(0, gableApexY, 0)
  );
  const portalOuterRightCurve = createRoundedGothicArchCurve3(
    1,
    outerArchHalfW,
    portalSpringY,
    outerApexY,
    0
  );

  const portalSamples: Array<{ x: number; y: number }> = [];
  const gableSamples: Array<{ x: number; y: number }> = [];
  for (let si = 0; si <= 64; si++) {
    const t = si / 64;
    const pp = portalOuterRightCurve.getPoint(t);
    const gp = gableRightCurve.getPoint(t);
    portalSamples.push({ x: pp.x, y: pp.y });
    gableSamples.push({ x: gp.x, y: gp.y });
  }
  const sampleYAtAbsX = (samples: Array<{ x: number; y: number }>, absX: number): number => {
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

  {
    // Trace `gableShape` strictly along monotonic parametric arch/gable curves so the bottom boundary
    // never dips into the portal archway and never crosses the top gable slope (100% simple polygon!).
    const archCurveSteps = lowPoly ? 12 : 20;
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-gableStartX, gableStartY);
    for (let si = 0; si <= archCurveSteps; si++) {
      const pt = portalOuterRightCurve.getPoint(si / archCurveSteps);
      const safeY = Math.min(pt.y, sampleYAtAbsX(gableSamples, pt.x) - 0.14);
      gableShape.lineTo(-pt.x, safeY);
    }
    for (let si = archCurveSteps - 1; si >= 0; si--) {
      const pt = portalOuterRightCurve.getPoint(si / archCurveSteps);
      const safeY = Math.min(pt.y, sampleYAtAbsX(gableSamples, pt.x) - 0.14);
      gableShape.lineTo(pt.x, safeY);
    }
    gableShape.lineTo(gableStartX, gableStartY);
    for (let si = 1; si <= 24; si++) {
      const pt = gableRightCurve.getPoint(si / 24);
      gableShape.lineTo(pt.x, pt.y);
    }
    for (let si = 23; si >= 1; si--) {
      const pt = gableRightCurve.getPoint(si / 24);
      gableShape.lineTo(-pt.x, pt.y);
    }
    gableShape.closePath();

    // Central Crown Pointed Gothic Quatrefoil Medallion (`cx = 0, y = 7.98..8.86m`, matching `photo-3.jpg`!)
    gableShape.holes.push(buildPointedQuatrefoilPath(0, 8.42, 0.36, 0.44));

    // Three graduated sculpted Gothic tympanum tracery cells per side (generous >= 0.14m bevelled stone bridges!)
    const wingRanges: Array<[number, number]> = lowPoly
      ? [
          [0.54, 1.12],
          [1.26, 1.88],
        ]
      : [
          [0.52, 0.98],
          [1.12, 1.56],
          [1.70, 2.12],
        ];
    for (const sx of [-1, 1] as const) {
      for (const [xIn, xOut] of wingRanges) {
        const hole = buildCurvedGableCellPath(
          sx,
          xIn,
          xOut,
          (ax) => sampleYAtAbsX(portalSamples, ax),
          (ax) => sampleYAtAbsX(gableSamples, ax),
          0.16,
          0.18
        );
        if (hole) gableShape.holes.push(hole);
      }
    }

    const gableGeo = applyCardinalBoxStoneUvs(
      new THREE.ExtrudeGeometry(gableShape, {
        depth: 0.17,
        bevelEnabled: !lowPoly,
        bevelSegments: lowPoly ? 1 : 2,
        steps: 1,
        bevelSize: 0.020,
        bevelThickness: 0.020,
        curveSegments: lowPoly ? 5 : 10,
      }),
      STONE_TILES_PER_METER
    );
    gableGeo.translate(0, 0, 0.08);
    stoneParts.push(gableGeo);

    // Authentic shadowed recessed limestone backing behind the pierced gable (`z = 0.055m`, strictly non-overlapping!)
    const tympBackShape = new THREE.Shape();
    const backArchSteps = lowPoly ? 10 : 16;
    const p0 = portalOuterRightCurve.getPoint(0);
    tympBackShape.moveTo(-p0.x, p0.y + 0.03);
    for (let si = 1; si <= backArchSteps; si++) {
      const pt = portalOuterRightCurve.getPoint(si / backArchSteps);
      const topLim = sampleYAtAbsX(gableSamples, pt.x) - 0.16;
      tympBackShape.lineTo(-pt.x, Math.min(pt.y + 0.03, topLim));
    }
    for (let si = backArchSteps - 1; si >= 0; si--) {
      const pt = portalOuterRightCurve.getPoint(si / backArchSteps);
      const topLim = sampleYAtAbsX(gableSamples, pt.x) - 0.16;
      tympBackShape.lineTo(pt.x, Math.min(pt.y + 0.03, topLim));
    }
    for (let si = 2; si <= 24; si++) {
      const pt = gableRightCurve.getPoint(si / 24);
      const xIn = pt.x * 0.96;
      const yTop = Math.max(pt.y - 0.06, sampleYAtAbsX(portalSamples, xIn) + 0.08);
      tympBackShape.lineTo(xIn, yTop);
    }
    for (let si = 23; si >= 2; si--) {
      const pt = gableRightCurve.getPoint(si / 24);
      const xIn = pt.x * 0.96;
      const yTop = Math.max(pt.y - 0.06, sampleYAtAbsX(portalSamples, xIn) + 0.08);
      tympBackShape.lineTo(-xIn, yTop);
    }
    tympBackShape.closePath();
    const tympBackGeo = applyCardinalBoxStoneUvs(new THREE.ShapeGeometry(tympBackShape, 8), STONE_TILES_PER_METER);
    tympBackGeo.translate(0, 0, 0.055);
    warmRecessParts.push(tympBackGeo);
  }

  // Proud Bevelled Stone Gable Coping Molding + 6 Sculpted 3D Carved Stone Acanthus Crockets per Slope + Fleur-de-Lis Finial!
  const crocketPrototype = createSculptedStoneCrocketGeo(1.0, lowPoly);
  for (const sx of [-1, 1] as const) {
    const copingCurve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(sx * (gableStartX + 0.02), gableStartY + 0.04, 0.26),
      new THREE.Vector3(sx * 2.16, 6.78, 0.26),
      new THREE.Vector3(sx * 0.94, 8.38, 0.26),
      new THREE.Vector3(0, gableApexY + 0.08, 0.26)
    );
    stoneParts.push(
      applyMetricTubeUvs(
        new THREE.TubeGeometry(copingCurve, lowPoly ? 10 : 22, 0.082, lowPoly ? 5 : 8, false),
        copingCurve.getLength(),
        0.082
      )
    );

    const crocketFracs = lowPoly ? [0.22, 0.54, 0.82] : [0.16, 0.30, 0.44, 0.58, 0.72, 0.86];
    for (const cf of crocketFracs) {
      const pt = copingCurve.getPoint(cf);
      const tan = copingCurve.getTangent(cf);
      const slopeAng = Math.atan2(tan.y, tan.x * sx);
      const leaf = crocketPrototype.clone();
      if (sx === -1) {
        leaf.scale(-1, 1, 1);
        flipTriangleWinding(leaf);
      }
      leaf.rotateZ(sx === 1 ? slopeAng - 0.82 : -(slopeAng - 0.82));
      leaf.translate(pt.x, pt.y + 0.03, 0.26);
      stoneParts.push(applyCardinalBoxStoneUvs(leaf, STONE_TILES_PER_METER));
    }
  }
  crocketPrototype.dispose();
  const gableFinialLocalOffset = { x: 0, y: gableApexY + 0.04, z: 0.23, heightM: 0.78 };

  // ── 3. Monolithic Extruded & Bevelled Flanking Spandrel Tracery Screens (`|x| = 0.62 .. 2.34m`, `y = gable .. 8.38m`) ─
  for (const sx of [-1, 1] as const) {
    const spShape = new THREE.Shape();
    const xStart = 0.62;
    const xEnd = 2.34;
    const spSteps = 12;
    if (sx === 1) {
      spShape.moveTo(xStart, 8.38);
      for (let si = 0; si <= spSteps; si++) {
        const xi = xStart + (xEnd - xStart) * (si / spSteps);
        spShape.lineTo(xi, Math.min(8.34, sampleYAtAbsX(gableSamples, xi)));
      }
      spShape.lineTo(xEnd, 8.38);
    } else {
      spShape.moveTo(-xEnd, 8.38);
      for (let si = spSteps; si >= 0; si--) {
        const xi = xStart + (xEnd - xStart) * (si / spSteps);
        spShape.lineTo(-xi, Math.min(8.34, sampleYAtAbsX(gableSamples, xi)));
      }
      spShape.lineTo(-xStart, 8.38);
    }
    spShape.closePath();

    // Every spandrel lancet hole sits strictly inside the triangular stone spandrel (>= 0.16m above gable rake!)
    const spLights: Array<{ absCx: number; hw: number; topY: number }> = [
      { absCx: 1.56, hw: 0.14, topY: 8.22 },
      { absCx: 2.02, hw: 0.16, topY: 8.22 },
    ];
    for (const sl of spLights) {
      const innerEdgeY = sampleYAtAbsX(gableSamples, sl.absCx - sl.hw);
      const safeBotY = innerEdgeY + 0.16;
      if (sl.topY - safeBotY < 0.42) continue;
      const springY = safeBotY + (sl.topY - safeBotY) * 0.56;
      spShape.holes.push(buildCuspedTrefoilPath(sx * sl.absCx, sl.hw, safeBotY, springY, sl.topY));
    }

    const spGeo = applyCardinalBoxStoneUvs(
      new THREE.ExtrudeGeometry(spShape, {
        depth: 0.14,
        bevelEnabled: !lowPoly,
        bevelSegments: lowPoly ? 1 : 2,
        steps: 1,
        bevelSize: 0.016,
        bevelThickness: 0.016,
        curveSegments: lowPoly ? 5 : 9,
      }),
      STONE_TILES_PER_METER
    );
    spGeo.translate(0, 0, 0.05);
    stoneParts.push(spGeo);

    const spBackShape = new THREE.Shape();
    const backSteps = 10;
    if (sx === 1) {
      spBackShape.moveTo(xStart + 0.04, 8.34);
      for (let si = 0; si <= backSteps; si++) {
        const xi = xStart + 0.04 + (xEnd - xStart - 0.08) * (si / backSteps);
        spBackShape.lineTo(xi, Math.min(8.30, sampleYAtAbsX(gableSamples, xi) + 0.04));
      }
      spBackShape.lineTo(xEnd - 0.04, 8.34);
    } else {
      spBackShape.moveTo(-xEnd + 0.04, 8.34);
      for (let si = backSteps; si >= 0; si--) {
        const xi = xStart + 0.04 + (xEnd - xStart - 0.08) * (si / backSteps);
        spBackShape.lineTo(-xi, Math.min(8.30, sampleYAtAbsX(gableSamples, xi) + 0.04));
      }
      spBackShape.lineTo(-xStart - 0.04, 8.34);
    }
    spBackShape.closePath();
    const spBackGeo = applyCardinalBoxStoneUvs(new THREE.ShapeGeometry(spBackShape, 6), STONE_TILES_PER_METER);
    spBackGeo.translate(0, 0, 0.035);
    warmRecessParts.push(spBackGeo);
  }

  // ── 4. Single Clean Gallery Cornice Sill (`y = 8.40m`), Pierced 2nd-Level Balustrade & Upper Gallery Arch ─
  for (const sx of [-1, 1] as const) {
    const sillSpan = bayHalfW - 0.62;
    const sillCx = sx * (0.62 + sillSpan * 0.5);
    const gallerySill = applyMetricBoxUvs(new THREE.BoxGeometry(sillSpan, 0.16, 0.28));
    gallerySill.translate(sillCx, CATHEDRAL_GALLERY_FLOOR_Y - 0.02, 0.12);
    stoneParts.push(gallerySill);
  }
  const upperClerestorySill = applyMetricBoxUvs(new THREE.BoxGeometry(bayHalfW * 2, 0.16, 0.24));
  upperClerestorySill.translate(0, 13.24, 0.11);
  stoneParts.push(upperClerestorySill);

  stoneParts.push(
    createExtrudedGothicBalustradeGeometry({
      width: UPPER_GALLERY_OPENING_SPEC.halfW * 2,
      height: 1.04,
      baseY: CATHEDRAL_GALLERY_FLOOR_Y,
      zCenter: -0.26,
      bays: lowPoly ? 5 : 8,
      depth: 0.14,
      lowPoly,
    })
  );

  const galOp = UPPER_GALLERY_OPENING_SPEC;
  {
    const goHalfW = galOp.halfW + 0.04;
    const shaftH = galOp.springY - galOp.baseY - 0.36;
    stoneParts.push(
      buildBevelledArchRingGeo(goHalfW, galOp.apexY + 0.04, goHalfW + 0.22, galOp.apexY + 0.26, galOp.springY, 0.22, -0.02, 0.020)
    );
    for (const sx of [-1, 1] as const) {
      const jamb = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.095, 0.102, shaftH, shaftRadialSegs));
      jamb.translate(sx * (goHalfW + 0.08), galOp.baseY + shaftH * 0.5, 0.11);
      stoneParts.push(jamb);
      pushFoliateGothicBellCapital(
        stoneParts,
        foliateCapParts,
        sx * (goHalfW + 0.08),
        galOp.springY - 0.40,
        0.11,
        0.102,
        0.38,
        lowPoly
      );
    }
  }

  // ── 5. Spectacular Walkable 2nd-Level 3D Gallery Promenade (`z_local = -0.34 .. -4.84m`, `y = 8.40 .. 13.34m`) ─
  // Generous game-metric 4.50m-deep promenade (`|x_world| = 7.46 .. 11.96m`) so Odysseus's arms, cloak, sun-staff,
  // and third-person spring-arm camera breathe comfortably with >= 0.60m clearance on every side!
  const galDepth = 4.50;
  const galFrontZ = -0.34;
  const galBackZ = -4.84;
  const galMidZ = (galFrontZ + galBackZ) * 0.5;
  // Exact `bayHalfW` (`3.20m`) so adjacent 2nd-level gallery bays and the Stairway Arrival Terrace (`z = -8.20m`)
  // butt-joint with ZERO coplanar Z-fighting on floors, outer walls, or vaults!
  const galHalfSpanX = bayHalfW;

  {
    const galFloorTop = applyMetricBoxUvs(
      new THREE.BoxGeometry(galHalfSpanX * 2, 0.18, galDepth),
      FLAGSTONE_TILES_PER_METER
    );
    galFloorTop.translate(0, CATHEDRAL_GALLERY_FLOOR_Y - 0.09, galMidZ);
    galleryFloorParts.push(galFloorTop);
  }

  {
    const archStepsPerHalf = lowPoly ? 5 : 9;
    const totalProfilePts = archStepsPerHalf * 2 + 1;
    const profileYZ: Array<[number, number]> = [];
    for (let pi = 0; pi <= archStepsPerHalf; pi++) {
      const t = pi / archStepsPerHalf;
      const z = galFrontZ + (galMidZ - galFrontZ) * t;
      const y = 12.58 + 0.76 * Math.sin(t * Math.PI * 0.5);
      profileYZ.push([y, z]);
    }
    for (let pi = 1; pi <= archStepsPerHalf; pi++) {
      const t = pi / archStepsPerHalf;
      const z = galMidZ + (galBackZ - galMidZ) * t;
      const y = 12.56 + 0.78 * Math.cos(t * Math.PI * 0.5);
      profileYZ.push([y, z]);
    }

    const vPos: number[] = [];
    const vUv: number[] = [];
    const xL = -galHalfSpanX;
    const xR = galHalfSpanX;
    const uSpan = (xR - xL) * STONE_TILES_PER_METER;
    let arcAcc = 0;
    for (let pi = 0; pi < totalProfilePts - 1; pi++) {
      const [y0, z0] = profileYZ[pi];
      const [y1, z1] = profileYZ[pi + 1];
      const segLen = Math.hypot(y1 - y0, z1 - z0);
      const v0 = arcAcc * STONE_TILES_PER_METER;
      const v1 = (arcAcc + segLen) * STONE_TILES_PER_METER;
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

  // Quadripartite Diagonal X-Vault Stone Ribs, Ridge Rib, Central Boss & Wall Corbels inside EVERY 2nd-Level Bay!
  {
    const gRidge = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.065, 0.065, bayHalfW * 2, lowPoly ? 5 : 7));
    gRidge.rotateZ(Math.PI * 0.5);
    gRidge.translate(0, 13.28, galMidZ);
    stoneParts.push(gRidge);

    const gBoss = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.20, 0.18, 0.10, 8));
    gBoss.translate(0, 13.26, galMidZ);
    stoneParts.push(gBoss);

    for (const sx of [-1, 1] as const) {
      for (const sz of [-1, 1] as const) {
        const cornerX = sx * (bayHalfW - 0.10);
        const cornerZ = sz === 1 ? galFrontZ - 0.06 : galBackZ + 0.12;
        const diagCurve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(cornerX, 12.22, cornerZ),
          new THREE.Vector3(sx * (bayHalfW * 0.48), 13.18, (cornerZ + galMidZ) * 0.5),
          new THREE.Vector3(0, 13.28, galMidZ)
        );
        stoneParts.push(
          applyMetricTubeUvs(
            new THREE.TubeGeometry(diagCurve, lowPoly ? 6 : 12, 0.072, lowPoly ? 4 : 6, false),
            diagCurve.getLength(),
            0.072
          )
        );

        // Carved stone wall corbel seating every diagonal rib cleanly into the corner masonry!
        const corbel = applyMetricBoxUvs(new THREE.BoxGeometry(0.22, 0.28, 0.22));
        corbel.translate(cornerX, 12.14, cornerZ);
        stoneParts.push(corbel);
      }
    }
  }

  // Outer corridor stone wall (`z_local = -4.84m`) + carved stone bench dado tucked flush between transverse piers!
  const benchSpanW = (bayHalfW - 0.22) * 2;
  const corridorBenchDado = applyMetricBoxUvs(new THREE.BoxGeometry(benchSpanW, 0.44, 0.34));
  corridorBenchDado.translate(0, CATHEDRAL_GALLERY_FLOOR_Y + 0.22, galBackZ + 0.18);
  const corridorBenchCap = applyMetricBoxUvs(new THREE.BoxGeometry(benchSpanW, 0.07, 0.42));
  corridorBenchCap.translate(0, CATHEDRAL_GALLERY_FLOOR_Y + 0.46, galBackZ + 0.20);
  stoneParts.push(corridorBenchDado, corridorBenchCap);

  {
    const galBackShape = new THREE.Shape();
    galBackShape.moveTo(-galHalfSpanX, CATHEDRAL_GALLERY_FLOOR_Y - 0.08);
    galBackShape.lineTo(galHalfSpanX, CATHEDRAL_GALLERY_FLOOR_Y - 0.08);
    galBackShape.lineTo(galHalfSpanX, 12.88);
    galBackShape.lineTo(-galHalfSpanX, 12.88);
    galBackShape.closePath();

    for (const wSpec of OUTER_GALLERY_WINDOW_SPECS) {
      const wh = new THREE.Path();
      traceScholarLancetOpeningPath(wh, wSpec);
      galBackShape.holes.push(wh);
    }

    const galBackGeo = applyCardinalBoxStoneUvs(
      new THREE.ExtrudeGeometry(galBackShape, {
        depth: 0.28,
        bevelEnabled: !lowPoly,
        bevelSegments: 1,
        steps: 1,
        bevelSize: 0.022,
        bevelThickness: 0.022,
        curveSegments: lowPoly ? 8 : 16,
      }),
      STONE_TILES_PER_METER
    );
    galBackGeo.translate(0, 0, galBackZ - 0.18);
    darkGalleryBackParts.push(galBackGeo);

    for (const wSpec of OUTER_GALLERY_WINDOW_SPECS) {
      // Single monolithic extruded & bevelled pointed-arch stone hood-mould & jamb surround
      // fitted 1-to-1 to the 16 custom scholar stained-glass portraits (zero mullions bisecting portraits!)
      const frameShape = buildScholarLancetSurroundShape(wSpec, 0.12, 0.16, lowPoly ? 9 : 16);
      const frameGeo = applyCardinalBoxStoneUvs(
        new THREE.ExtrudeGeometry(frameShape, {
          depth: 0.13,
          bevelEnabled: !lowPoly,
          bevelSegments: 1,
          steps: 1,
          bevelSize: 0.016,
          bevelThickness: 0.016,
          curveSegments: lowPoly ? 8 : 16,
        }),
        STONE_TILES_PER_METER
      );
      frameGeo.translate(0, 0, galBackZ + 0.04);
      const sill = applyMetricBoxUvs(new THREE.BoxGeometry(wSpec.halfW * 2 + 0.32, 0.09, 0.36));
      sill.translate(wSpec.cx, wSpec.baseY - 0.035, galBackZ + 0.14);
      stoneParts.push(frameGeo, sill);
    }
  }

  // Symmetrical Half-Thickness Sculpted Pointed Gothic Bay-to-Bay Corridor Passage Archways (`3.32m × 3.95m`)
  // at BOTH bay boundaries (`x = ±3.20m`) so adjacent bays mate seamlessly with >= 0.60m arm & staff clearance!
  for (const sx of [-1, 1] as const) {
    const passHalfW = 1.66;
    const passCenterZ = -2.58;
    const passSpringY = 10.75;
    const passApexY = 12.35;

    const transShape = new THREE.Shape();
    transShape.moveTo(galBackZ - 0.04, CATHEDRAL_GALLERY_FLOOR_Y - 0.06);
    transShape.lineTo(galFrontZ + 0.04, CATHEDRAL_GALLERY_FLOOR_Y - 0.06);
    transShape.lineTo(galFrontZ + 0.04, 12.88);
    transShape.lineTo(galBackZ - 0.04, 12.88);
    transShape.closePath();

    const passHole = new THREE.Path();
    tracePointedTriforiumOpeningPath(passHole, {
      cx: passCenterZ,
      halfW: passHalfW,
      baseY: CATHEDRAL_GALLERY_FLOOR_Y - 0.02,
      springY: passSpringY,
      apexY: passApexY,
    });
    transShape.holes.push(passHole);

    const transGeo = new THREE.ExtrudeGeometry(transShape, {
      depth: 0.22,
      bevelEnabled: !lowPoly,
      bevelSegments: 1,
      steps: 1,
      bevelSize: 0.018,
      bevelThickness: 0.018,
      curveSegments: lowPoly ? 6 : 12,
    });
    transGeo.rotateY(-Math.PI * 0.5);
    transGeo.translate(sx === 1 ? bayHalfW : -bayHalfW + 0.22, 0, 0);
    darkGalleryBackParts.push(applyCardinalBoxStoneUvs(transGeo, STONE_TILES_PER_METER));

    const faceX = sx * (bayHalfW - 0.23);
    const pShaftH = passSpringY - CATHEDRAL_GALLERY_FLOOR_Y - 0.34;
    for (const sgn of [-1, 1] as const) {
      const jz = passCenterZ + sgn * (passHalfW + 0.04);
      const jamb = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.072, 0.078, pShaftH, 7));
      jamb.translate(faceX, CATHEDRAL_GALLERY_FLOOR_Y + pShaftH * 0.5, jz);
      stoneParts.push(jamb);

      pushFoliateGothicBellCapital(
        stoneParts,
        foliateCapParts,
        faceX,
        passSpringY - 0.36,
        jz,
        0.075,
        0.32,
        lowPoly
      );
    }
    // Crisp monolithic extruded & bevelled pointed passage archivolt (ZERO apex V-notch!)
    const passRingShape = buildPointedArchSurroundShape(
      passCenterZ,
      passHalfW - 0.005,
      passApexY - 0.005,
      passHalfW + 0.14,
      passApexY + 0.18,
      passSpringY,
      passSpringY,
      false,
      lowPoly ? 8 : 14
    );
    const passRingGeo = new THREE.ExtrudeGeometry(passRingShape, {
      depth: 0.14,
      bevelEnabled: !lowPoly,
      bevelSegments: 1,
      steps: 1,
      bevelSize: 0.016,
      bevelThickness: 0.016,
      curveSegments: lowPoly ? 6 : 12,
    });
    passRingGeo.rotateY(-Math.PI * 0.5);
    passRingGeo.translate(sx === 1 ? bayHalfW - 0.16 : -bayHalfW + 0.30, 0, 0);
    stoneParts.push(applyCardinalBoxStoneUvs(passRingGeo, STONE_TILES_PER_METER));
  }

  // ── 6. High Cross-Vault Clerestory Lunette Formeret Rib & 3 Tall Pointed Clerestory Lancets ─
  for (const sx of [-1, 1] as const) {
    const formCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(sx * (bayHalfW - 0.26), 13.30, 0.14),
      new THREE.Vector3(sx * (bayHalfW * 0.52), 15.48, 0.14),
      new THREE.Vector3(0, 16.24, 0.14)
    );
    stoneParts.push(
      applyMetricTubeUvs(
        new THREE.TubeGeometry(formCurve, lowPoly ? 8 : 16, 0.115, lowPoly ? 5 : 7, false),
        formCurve.getLength(),
        0.115
      )
    );
  }

  for (const spec of CLERESTORY_LANCET_SPECS) {
    const clShape = buildPointedArchSurroundShape(
      spec.cx,
      spec.halfW - 0.004,
      spec.apexY - 0.004,
      spec.halfW + 0.09,
      spec.apexY + 0.12,
      spec.springY,
      spec.baseY,
      true,
      lowPoly ? 7 : 12
    );
    const clGeo = applyCardinalBoxStoneUvs(
      new THREE.ExtrudeGeometry(clShape, {
        depth: 0.09,
        bevelEnabled: !lowPoly,
        bevelSegments: 1,
        steps: 1,
        bevelSize: 0.012,
        bevelThickness: 0.012,
        curveSegments: lowPoly ? 5 : 10,
      }),
      STONE_TILES_PER_METER
    );
    clGeo.translate(0, 0, 0.03);
    const sill = applyMetricBoxUvs(new THREE.BoxGeometry(spec.halfW * 2 + 0.20, 0.09, 0.18));
    sill.translate(spec.cx, spec.baseY - 0.02, 0.08);
    stoneParts.push(clGeo, sill);
  }

  const stoneGeo = mergeStaticGeometries(stoneParts);
  const filigreePanelGeo = mergeStaticGeometries(foliateCapParts);
  const warmRecessGeo = mergeStaticGeometries(warmRecessParts);
  const darkGalleryBackGeo = mergeStaticGeometries(darkGalleryBackParts);
  const galleryFloorGeo = mergeStaticGeometries(galleryFloorParts);
  for (const p of stoneParts) p.dispose();
  for (const p of foliateCapParts) p.dispose();
  for (const p of warmRecessParts) p.dispose();
  for (const p of darkGalleryBackParts) p.dispose();
  for (const p of galleryFloorParts) p.dispose();

  return {
    stoneGeo,
    filigreePanelGeo,
    warmRecessGeo,
    darkGalleryBackGeo,
    galleryFloorGeo,
    gableFinialLocalOffset,
  };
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
 * Builds the Monumental Film-Matched Clustered High-Gothic Compound Pier (`+X` = inward into nave,
 * `Z` = along nave in `[-0.92 .. +0.92m]` = compact `1.84m` total width matching `photo-1.jpg`!):
 *   • 5 bold, deeply sculpted columnar limestone shafts (NOT skinny pencil reeds!) uniting portal to portal
 *     with ZERO flat brick wall gaps!
 *   • Heavy 3-tier stepped octagonal Gothic plinths & projecting torus bases (`y = 0 .. 0.96m`, catching warm portal light!)
 *   • Sculpted 3D Acanthus Foliate Capitals (`foliateCapsGeo`) aligned cleanly at portal springline (`4.00..4.55m`),
 *     2nd-level gallery arch springline (`9.68..10.12m`), and soaring main cathedral vault springline (`12.20..13.15m`)
 */
export function createClusteredGothicPierGeometries(lowPoly = false): {
  flutedShaftsGeo: THREE.BufferGeometry;
  mouldedTrimGeo: THREE.BufferGeometry;
  foliateCapsGeo: THREE.BufferGeometry;
} {
  const shaftParts: THREE.BufferGeometry[] = [];
  const trimParts: THREE.BufferGeometry[] = [];
  const foliateCapParts: THREE.BufferGeometry[] = [];
  const radSegs = lowPoly ? 8 : 14;

  const innerCore = new THREE.BoxGeometry(0.46, 12.24, 0.82);
  innerCore.translate(0.14, 6.96, 0);
  const outerBacking = new THREE.BoxGeometry(0.36, 12.24, 1.72);
  outerBacking.translate(-0.02, 6.96, 0);
  shaftParts.push(innerCore, outerBacking);

  // Heavy monumental stepped cathedral pier plinth (`y = 0 .. 0.36m`, matching the chunky pier base in `photo-1.jpg`!)
  const plinthBack = applyMetricBoxUvs(new THREE.BoxGeometry(0.68, 0.36, 1.98));
  plinthBack.translate(0.14, 0.18, 0);
  const plinthMid = applyMetricBoxUvs(new THREE.BoxGeometry(0.46, 0.36, 1.24));
  plinthMid.translate(0.32, 0.18, 0);
  const plinthFront = applyMetricBoxUvs(new THREE.BoxGeometry(0.36, 0.36, 0.68));
  plinthFront.translate(0.46, 0.18, 0);
  const plinthCap = applyMetricBoxUvs(new THREE.BoxGeometry(0.76, 0.08, 2.04));
  plinthCap.translate(0.16, 0.38, 0);
  trimParts.push(plinthBack, plinthMid, plinthFront, plinthCap);

  const shaftSpecs: Array<{
    ox: number;
    oz: number;
    r: number;
    tier: 'vault' | 'gallery' | 'portal';
  }> = [
    { ox: 0.38, oz: 0.0, r: 0.225, tier: 'vault' },
    { ox: 0.26, oz: 0.42, r: 0.175, tier: 'gallery' },
    { ox: 0.26, oz: -0.42, r: 0.175, tier: 'gallery' },
    { ox: 0.12, oz: 0.78, r: 0.165, tier: 'portal' },
    { ox: 0.12, oz: -0.78, r: 0.165, tier: 'portal' },
  ];

  const pushMonumentalShaftBase = (ox: number, oz: number, r: number) => {
    const b1 = applyMetricCylinderUvs(new THREE.CylinderGeometry(r * 1.44, r * 1.56, 0.20, 10));
    b1.translate(ox, 0.48, oz);
    const b2 = applyMetricCylinderUvs(new THREE.CylinderGeometry(r * 1.16, r * 1.38, 0.18, 10));
    b2.translate(ox, 0.67, oz);
    const b3 = applyMetricCylinderUvs(new THREE.CylinderGeometry(r * 1.04, r * 1.24, 0.16, 10));
    b3.translate(ox, 0.84, oz);
    trimParts.push(b1, b2, b3);
  };

  for (const sp of shaftSpecs) {
    pushMonumentalShaftBase(sp.ox, sp.oz, sp.r);

    if (sp.tier === 'vault') {
      const h = 12.22 - 0.92;
      const cyl = new THREE.CylinderGeometry(sp.r * 0.96, sp.r, h, radSegs);
      cyl.translate(sp.ox, 0.92 + h * 0.5, sp.oz);
      shaftParts.push(cyl);

      for (const ay of [4.55, CATHEDRAL_GALLERY_FLOOR_Y, 10.12]) {
        const ring = applyMetricCylinderUvs(new THREE.CylinderGeometry(sp.r * 1.18, sp.r * 1.18, 0.10, 10));
        ring.translate(sp.ox, ay, sp.oz);
        trimParts.push(ring);
      }
      pushFoliateGothicBellCapital(trimParts, foliateCapParts, sp.ox, 12.20, sp.oz, sp.r * 1.06, 0.84, lowPoly);
    } else if (sp.tier === 'gallery') {
      const hLow = 9.70 - 0.92;
      const cylLow = new THREE.CylinderGeometry(sp.r * 0.96, sp.r, hLow, radSegs);
      cylLow.translate(sp.ox, 0.92 + hLow * 0.5, sp.oz);
      shaftParts.push(cylLow);

      for (const ay of [4.55, CATHEDRAL_GALLERY_FLOOR_Y]) {
        const ring = applyMetricCylinderUvs(new THREE.CylinderGeometry(sp.r * 1.16, sp.r * 1.16, 0.09, 10));
        ring.translate(sp.ox, ay, sp.oz);
        trimParts.push(ring);
      }
      pushFoliateGothicBellCapital(trimParts, foliateCapParts, sp.ox, 9.68, sp.oz, sp.r * 1.04, 0.42, lowPoly);

      const rUp = sp.r * 0.92;
      const hUp = 12.22 - 10.16;
      const cylUp = new THREE.CylinderGeometry(rUp * 0.96, rUp, hUp, radSegs);
      cylUp.translate(sp.ox, 10.16 + hUp * 0.5, sp.oz);
      shaftParts.push(cylUp);
      pushFoliateGothicBellCapital(trimParts, foliateCapParts, sp.ox, 12.20, sp.oz, rUp * 1.04, 0.84, lowPoly);
    } else {
      const hPortal = 4.02 - 0.92;
      const cylPortal = new THREE.CylinderGeometry(sp.r * 0.96, sp.r, hPortal, radSegs);
      cylPortal.translate(sp.ox, 0.92 + hPortal * 0.5, sp.oz);
      shaftParts.push(cylPortal);
      pushFoliateGothicBellCapital(trimParts, foliateCapParts, sp.ox, 4.00, sp.oz, sp.r * 1.08, 0.48, lowPoly);

      const rMid = sp.r * 0.90;
      const hMid = 9.70 - 4.58;
      const cylMid = new THREE.CylinderGeometry(rMid * 0.96, rMid, hMid, radSegs);
      cylMid.translate(sp.ox, 4.58 + hMid * 0.5, sp.oz);
      const sillRing = applyMetricCylinderUvs(new THREE.CylinderGeometry(rMid * 1.16, rMid * 1.16, 0.09, 10));
      sillRing.translate(sp.ox, CATHEDRAL_GALLERY_FLOOR_Y, sp.oz);
      shaftParts.push(cylMid);
      trimParts.push(sillRing);
      pushFoliateGothicBellCapital(trimParts, foliateCapParts, sp.ox, 9.68, sp.oz, rMid * 1.02, 0.42, lowPoly);

      const rUp = sp.r * 0.86;
      const hUp = 12.22 - 10.16;
      const cylUp = new THREE.CylinderGeometry(rUp * 0.96, rUp, hUp, radSegs);
      cylUp.translate(sp.ox, 10.16 + hUp * 0.5, sp.oz);
      shaftParts.push(cylUp);
      pushFoliateGothicBellCapital(trimParts, foliateCapParts, sp.ox, 12.20, sp.oz, rUp * 1.04, 0.84, lowPoly);
    }
  }

  const topWallBand = applyMetricBoxUvs(new THREE.BoxGeometry(0.44, 0.14, 1.96));
  topWallBand.translate(0.06, 13.12, 0);
  const topRespondCap = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.42, 0.36, 0.14, 8));
  topRespondCap.translate(0.36, 13.12, 0);
  const midWallBand = applyMetricBoxUvs(new THREE.BoxGeometry(0.38, 0.13, 1.92));
  midWallBand.translate(0.06, CATHEDRAL_GALLERY_FLOOR_Y, 0);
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
 * Builds the dedicated High-Gothic Rear Corner Respond Pier for the `pz = +3.40m` rear corners:
 *   • Lower Story (`y = 0 .. 8.10m`): Compact 3-shaft corner respond pier supporting the Rear
 *     Rose Window Mezzanine slab with carved foliate capitals at `y = 4.00m` & `y = 7.48m`.
 *   • 2nd-Level Mezzanine Crossing (`y = 8.10 .. 12.22m`): 100% OPEN — ZERO protruding shafts
 *     or capitals blocking the Left/Right Mezzanine Crossing Portal Archways (`z = +1.12..+3.32m`)!
 *   • Upper Vault Corbel / Tas-de-Charge (`y = 12.24 .. 13.18m`): Sculpted stepped limestone
 *     corbel bracket + carved foliate crown catching the rear transverse & diagonal vault ribs.
 */
export function createRearCornerRespondPierGeometries(lowPoly = false): {
  flutedShaftsGeo: THREE.BufferGeometry;
  mouldedTrimGeo: THREE.BufferGeometry;
  foliateCapsGeo: THREE.BufferGeometry;
} {
  const shaftParts: THREE.BufferGeometry[] = [];
  const trimParts: THREE.BufferGeometry[] = [];
  const foliateCapParts: THREE.BufferGeometry[] = [];
  const radSegs = lowPoly ? 8 : 14;

  // Compact lower-story backing core seated cleanly beneath the mezzanine slab (`y = 0 .. 8.10m`)
  const lowerCore = applyMetricBoxUvs(new THREE.BoxGeometry(0.42, 7.66, 0.78));
  lowerCore.translate(0.10, 0.40 + 7.66 * 0.5, 0);
  shaftParts.push(lowerCore);

  // Heavy moulded lower corner plinth (`y = 0 .. 0.42m`)
  const plinthBack = applyMetricBoxUvs(new THREE.BoxGeometry(0.64, 0.36, 1.12));
  plinthBack.translate(0.12, 0.18, 0);
  const plinthFront = applyMetricBoxUvs(new THREE.BoxGeometry(0.40, 0.36, 0.68));
  plinthFront.translate(0.36, 0.18, 0);
  const plinthCap = applyMetricBoxUvs(new THREE.BoxGeometry(0.72, 0.08, 1.18));
  plinthCap.translate(0.14, 0.38, 0);
  trimParts.push(plinthBack, plinthFront, plinthCap);

  const lowerShaftSpecs: Array<{ ox: number; oz: number; r: number }> = [
    { ox: 0.36, oz: 0.0, r: 0.215 },
    { ox: 0.20, oz: 0.34, r: 0.155 },
    { ox: 0.20, oz: -0.34, r: 0.155 },
  ];

  for (const sp of lowerShaftSpecs) {
    const b1 = applyMetricCylinderUvs(new THREE.CylinderGeometry(sp.r * 1.42, sp.r * 1.54, 0.20, 10));
    b1.translate(sp.ox, 0.48, sp.oz);
    const b2 = applyMetricCylinderUvs(new THREE.CylinderGeometry(sp.r * 1.15, sp.r * 1.36, 0.18, 10));
    b2.translate(sp.ox, 0.67, sp.oz);
    const b3 = applyMetricCylinderUvs(new THREE.CylinderGeometry(sp.r * 1.03, sp.r * 1.22, 0.16, 10));
    b3.translate(sp.ox, 0.84, sp.oz);
    trimParts.push(b1, b2, b3);

    const hLow = 4.00 - 0.92;
    const cylLow = new THREE.CylinderGeometry(sp.r * 0.96, sp.r, hLow, radSegs);
    cylLow.translate(sp.ox, 0.92 + hLow * 0.5, sp.oz);
    shaftParts.push(cylLow);
    pushFoliateGothicBellCapital(trimParts, foliateCapParts, sp.ox, 3.98, sp.oz, sp.r * 1.05, 0.44, lowPoly);

    const rMid = sp.r * 0.92;
    const hMid = 7.46 - 4.50;
    const cylMid = new THREE.CylinderGeometry(rMid * 0.96, rMid, hMid, radSegs);
    cylMid.translate(sp.ox, 4.50 + hMid * 0.5, sp.oz);
    shaftParts.push(cylMid);
    pushFoliateGothicBellCapital(trimParts, foliateCapParts, sp.ox, 7.44, sp.oz, rMid * 1.05, 0.54, lowPoly);
  }

  // Moulded stone corbel abacus directly supporting the mezzanine corner slab (`y = 7.98 .. 8.12m`)
  const mezSupportAbacus = applyMetricBoxUvs(new THREE.BoxGeometry(0.68, 0.14, 1.08));
  mezSupportAbacus.translate(0.16, 8.05, 0);
  trimParts.push(mezSupportAbacus);

  // Upper Corner Vault Corbel / Tas-de-Charge (`y = 12.24 .. 13.18m`, cleanly clear above the crossing portal!)
  const corbelTip = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.16, 0.05, 0.24, lowPoly ? 6 : 10));
  corbelTip.translate(0.28, 12.36, 0);
  const corbelShaft = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.21, 0.16, 0.18, lowPoly ? 6 : 10));
  corbelShaft.translate(0.32, 12.55, 0);
  const corbelBack = applyMetricBoxUvs(new THREE.BoxGeometry(0.34, 0.72, 0.64));
  corbelBack.translate(0.10, 12.76, 0);
  trimParts.push(corbelTip, corbelShaft, corbelBack);
  pushFoliateGothicBellCapital(trimParts, foliateCapParts, 0.34, 12.58, 0, 0.22, 0.52, lowPoly);

  const topWallBand = applyMetricBoxUvs(new THREE.BoxGeometry(0.46, 0.14, 0.72));
  topWallBand.translate(0.10, 13.12, 0);
  const topRespondCap = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.42, 0.36, 0.14, 8));
  topRespondCap.translate(0.36, 13.12, 0);
  trimParts.push(topWallBand, topRespondCap);

  const flutedShaftsGeo = mergeStaticGeometries(shaftParts);
  const mouldedTrimGeo = mergeStaticGeometries(trimParts);
  const foliateCapsGeo = mergeStaticGeometries(foliateCapParts);
  for (const p of shaftParts) p.dispose();
  for (const p of trimParts) p.dispose();
  for (const p of foliateCapParts) p.dispose();

  return { flutedShaftsGeo, mouldedTrimGeo, foliateCapsGeo };
}

/**
 * Builds a museum-grade monolithic extruded & bevelled carved Gothic blind arcade panel
 * (`x in [cx - halfW .. cx + halfW]`, `y in [baseY .. apexY]`, facing `+Z`) for the Far Apse
 * and Rear Wall Undercroft — genuine cusped trefoil & quatrefoil blind stone carving, ZERO squiggles!
 */
export function createExtrudedGothicBlindArchGeometries(opts: {
  cx: number;
  halfW: number;
  baseY: number;
  springY: number;
  apexY: number;
  zFront: number;
  frameDepth?: number;
  twinLights?: boolean;
  lowPoly?: boolean;
}): {
  stoneGeo: THREE.BufferGeometry;
  foliateCapGeo: THREE.BufferGeometry;
  recessGeo: THREE.BufferGeometry;
} {
  const {
    cx,
    halfW,
    baseY,
    springY,
    apexY,
    zFront,
    frameDepth = 0.14,
    twinLights = false,
    lowPoly = false,
  } = opts;
  const stoneParts: THREE.BufferGeometry[] = [];
  const capParts: THREE.BufferGeometry[] = [];
  const recessParts: THREE.BufferGeometry[] = [];

  const recessShape = new THREE.Shape();
  tracePointedTriforiumOpeningPath(recessShape, { cx, halfW, baseY, springY, apexY });
  const recessGeoRaw = applyCardinalBoxStoneUvs(new THREE.ShapeGeometry(recessShape, lowPoly ? 8 : 16), STONE_TILES_PER_METER);
  recessGeoRaw.translate(0, 0, zFront + 0.015);
  recessParts.push(recessGeoRaw);

  const outerHw = halfW + 0.14;
  const outerApex = apexY + 0.16;
  const frameShape = new THREE.Shape();
  tracePointedTriforiumOpeningPath(frameShape, {
    cx,
    halfW: outerHw,
    baseY,
    springY,
    apexY: outerApex,
  });

  if (twinLights && halfW >= 0.72) {
    const subHw = (halfW - 0.18) * 0.5;
    const subTopY = springY + (apexY - springY) * 0.44;
    const subSpringY = baseY + (subTopY - baseY) * 0.72;
    for (const sgn of [-1, 1] as const) {
      frameShape.holes.push(
        buildCuspedTrefoilPath(cx + sgn * (subHw + 0.06), subHw, baseY + 0.08, subSpringY, subTopY)
      );
    }
    const crownCy = subTopY + (apexY - subTopY) * 0.48;
    const crownR = Math.min(halfW * 0.34, (apexY - subTopY) * 0.40);
    if (crownR >= 0.14) {
      frameShape.holes.push(buildPointedQuatrefoilPath(cx, crownCy, crownR, crownR * 1.08));
    }
  } else {
    const inHw = Math.max(0.14, halfW - 0.06);
    const inSpring = baseY + (springY - baseY) * 0.86;
    frameShape.holes.push(buildCuspedTrefoilPath(cx, inHw, baseY + 0.06, inSpring, apexY - 0.06));
  }

  const frameGeo = applyCardinalBoxStoneUvs(
    new THREE.ExtrudeGeometry(frameShape, {
      depth: frameDepth,
      bevelEnabled: !lowPoly,
      bevelSegments: lowPoly ? 1 : 2,
      steps: 1,
      bevelSize: 0.016,
      bevelThickness: 0.016,
      curveSegments: lowPoly ? 6 : 12,
    }),
    STONE_TILES_PER_METER
  );
  frameGeo.translate(0, 0, zFront + 0.02);
  stoneParts.push(frameGeo);

  // Seat jamb colonnette cleanly proud of the frame face so the full shaft supports its carved foliate capital
  const zJamb = zFront + frameDepth + 0.008;
  const shaftH = springY - baseY - 0.28;
  for (const sgn of [-1, 1] as const) {
    const jx = cx + sgn * (halfW + 0.07);
    const jamb = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.064, 0.070, Math.max(0.4, shaftH), lowPoly ? 6 : 8));
    jamb.translate(jx, baseY + Math.max(0.4, shaftH) * 0.5, zJamb);
    const jBase = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.090, 0.104, 0.16, 8));
    jBase.translate(jx, baseY + 0.08, zJamb);
    stoneParts.push(jamb, jBase);
    pushFoliateGothicBellCapital(stoneParts, capParts, jx, springY - 0.30, zJamb, 0.068, 0.28, lowPoly);
  }

  const stoneGeo = mergeStaticGeometries(stoneParts);
  const foliateCapGeo = mergeStaticGeometries(capParts);
  const recessGeo = mergeStaticGeometries(recessParts);
  for (const p of stoneParts) p.dispose();
  for (const p of capParts) p.dispose();
  for (const p of recessParts) p.dispose();
  return { stoneGeo, foliateCapGeo, recessGeo };
}

/**
 * Builds the ENTIRE World-Space Entrance Vestibule Twin Symmetrical Grand Gothic Stone Stairways
 * (Left `-X` & Right `+X`, `z = -8.20 .. +3.60m`, `y = 0 -> 4.20m -> 8.40m`), Open Staircase Arcades,
 * Sunlit Stairwell Lancet Embrasures, AND the Grand Rear Rose Window Mezzanine Balcony (`y = 8.40m`,
 * `z = +0.84 .. +3.55m`, `x = -10.85 .. +10.85m`) with vaulted Gothic undercroft support arches & pierced balustrades!
 */
export function createVestibuleStairwayAndMezzanineGeometries(lowPoly = false): {
  pierStoneGeo: THREE.BufferGeometry;
  trimStoneGeo: THREE.BufferGeometry;
  foliateCapGeo: THREE.BufferGeometry;
  flagstoneFloorGeo: THREE.BufferGeometry;
  wornStairTreadGeo: THREE.BufferGeometry;
  galleryInteriorGeo: THREE.BufferGeometry;
  brassGeo: THREE.BufferGeometry;
  ironGeo: THREE.BufferGeometry;
  waxGeo: THREE.BufferGeometry;
  flameGeo: THREE.BufferGeometry;
  stairWindowGlassPositions: Array<{
    sideSign: -1 | 1;
    x: number;
    z: number;
    spec: TriforiumOpeningSpec;
  }>;
  torchHaloAnchors: Array<{ x: number; y: number; z: number; sx: number; sy: number }>;
  sconceFlameAnchors: Array<{ x: number; y: number; z: number; scale: number; phase: number }>;
  finialAnchors: GothicFinialMountAnchor[];
  stairVaultRibZPositions: number[];
} {
  const pierParts: THREE.BufferGeometry[] = [];
  const trimParts: THREE.BufferGeometry[] = [];
  const capParts: THREE.BufferGeometry[] = [];
  const floorParts: THREE.BufferGeometry[] = [];
  const wornStairParts: THREE.BufferGeometry[] = [];
  const interiorParts: THREE.BufferGeometry[] = [];
  const brassParts: THREE.BufferGeometry[] = [];
  const ironParts: THREE.BufferGeometry[] = [];
  const waxParts: THREE.BufferGeometry[] = [];
  const stairWindowGlassPositions: Array<{
    sideSign: -1 | 1;
    x: number;
    z: number;
    spec: TriforiumOpeningSpec;
  }> = [];
  const torchHaloAnchors: Array<{ x: number; y: number; z: number; sx: number; sy: number }> = [];
  const sconceFlameAnchors: Array<{ x: number; y: number; z: number; scale: number; phase: number }> = [];
  const finialAnchors: GothicFinialMountAnchor[] = [];

  const Y_MID = 4.2;
  const Y_TOP = CATHEDRAL_GALLERY_FLOOR_Y;
  const Z_START = -4.55;
  const Z_END = 1.75;
  const FLIGHT_RUN = Z_END - Z_START; // 6.30m
  const STEP_COUNT = 21;
  const STEP_RISE = Y_MID / STEP_COUNT; // 0.20m
  const STEP_TREAD = FLIGHT_RUN / STEP_COUNT; // 0.30m

  // Widened game-metric stairwell dimensions (`|x| = 7.62 .. 11.86m`, matching the 4.50m-deep 2nd-level gallery!)
  const OUTER_WALL_INNER_U = 11.86;
  const OUTER_WALL_DEPTH = 0.30;
  const F1_MIN_U = 7.66;
  const F1_MAX_U = 9.60;
  const SPINE_MIN_U = 9.60;
  const SPINE_MAX_U = 9.86;
  const F2_MIN_U = 9.86;
  const F2_MAX_U = 11.84;
  // Solid masonry pier Z positions for stairwell transverse vault ribs (strictly clear of open arches & windows!)
  const STAIR_VAULT_RIB_Z = [-8.02, -3.72, 0.82, 3.44];

  const pushFlagstoneBox = (
    minX: number,
    maxX: number,
    topY: number,
    thickness: number,
    minZ: number,
    maxZ: number
  ) => {
    const w = maxX - minX;
    const d = maxZ - minZ;
    const box = applyMetricBoxUvs(new THREE.BoxGeometry(w, thickness, d), FLAGSTONE_TILES_PER_METER);
    box.translate((minX + maxX) * 0.5, topY - thickness * 0.5, (minZ + maxZ) * 0.5);
    floorParts.push(box);
  };

  const pushNewelPostWithFinial = (wx: number, baseY: number, wz: number, includeFinial = true) => {
    const post = applyMetricBoxUvs(new THREE.BoxGeometry(0.26, 1.18, 0.26));
    post.translate(wx, baseY + 0.59, wz);
    // Tapered square cavetto neck molding stepping gracefully out to the cornice cap (photo-2.jpg)
    const neck = new THREE.CylinderGeometry(0.340 / Math.SQRT2, 0.262 / Math.SQRT2, 0.056, 4);
    neck.rotateY(Math.PI * 0.25);
    neck.translate(wx, baseY + 1.208, wz);
    const capFascia = applyMetricBoxUvs(new THREE.BoxGeometry(0.354, 0.060, 0.354));
    capFascia.translate(wx, baseY + 1.266, wz);
    // Crisp 45° chamfered top stone bevel matching photo-2.jpg
    const capBevel = new THREE.CylinderGeometry(0.318 / Math.SQRT2, 0.354 / Math.SQRT2, 0.022, 4);
    capBevel.rotateY(Math.PI * 0.25);
    capBevel.translate(wx, baseY + 1.307, wz);
    trimParts.push(
      post,
      applyCardinalBoxStoneUvs(neck, STONE_TILES_PER_METER),
      capFascia,
      applyCardinalBoxStoneUvs(capBevel, STONE_TILES_PER_METER)
    );
    if (includeFinial) {
      finialAnchors.push({ x: wx, y: baseY + 1.315, z: wz, heightM: 0.49, kind: 'newel-post' });
    }
  };

  let sconcePhaseIdx = 0;
  const gothicSconceProto = createGothicWallSconceGeometries(lowPoly);
  const pushWallTorch = (wx: number, wy: number, wz: number, inwardX: number, inwardZ: number) => {
    const ry = Math.atan2(-inwardZ, inwardX);
    const cosY = Math.cos(ry);
    const sinY = Math.sin(ry);

    const ironClone = gothicSconceProto.ironGeo.clone();
    const brassClone = gothicSconceProto.brassGeo.clone();
    const waxClone = gothicSconceProto.waxGeo.clone();
    for (const g of [ironClone, brassClone, waxClone]) {
      g.rotateY(ry);
      g.translate(wx, wy, wz);
    }
    ironParts.push(ironClone);
    brassParts.push(brassClone);
    waxParts.push(waxClone);

    const fo = gothicSconceProto.flameOffset;
    const fx = wx + fo.x * cosY + fo.z * sinY;
    const fy = wy + fo.y;
    const fz = wz - fo.x * sinY + fo.z * cosY;
    sconceFlameAnchors.push({
      x: fx,
      y: fy,
      z: fz,
      scale: 0.90,
      phase: (sconcePhaseIdx++ * 1.73) % (Math.PI * 2),
    });
    torchHaloAnchors.push({
      x: fx,
      y: fy + 0.078,
      z: fz,
      sx: 0.84,
      sy: 0.88,
    });
  };

  // ── 1. Twin Symmetrical Entrance Vestibule Staircase Halls (Left `-1` & Right `+1`) ──────────
  for (const sgn of [-1, 1] as const) {
    const xAbs = (u: number) => sgn * u;
    const xRange = (uMin: number, uMax: number): [number, number] =>
      sgn === 1 ? [uMin, uMax] : [-uMax, -uMin];

    const buildSideExtrude = (
      shape: THREE.Shape,
      depth: number,
      uInner: number,
      _uvScale = STONE_TILES_PER_METER,
      bevel = 0.020
    ): THREE.BufferGeometry => {
      const g: THREE.BufferGeometry = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: !lowPoly,
        bevelSegments: 1,
        steps: 1,
        bevelSize: bevel,
        bevelThickness: bevel,
        curveSegments: lowPoly ? 6 : 14,
      });
      if (sgn === 1) {
        g.rotateY(-Math.PI * 0.5);
        g.translate(uInner + depth, 0, 0);
      } else {
        const pos = g.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const sx = pos.getX(i);
          const sy = pos.getY(i);
          const sz = pos.getZ(i);
          pos.setXYZ(i, -(uInner + depth) + sz, sy, sx);
        }
        pos.needsUpdate = true;
        flipTriangleWinding(g);
      }
      // Project true cardinal world-meter ashlar UVs AFTER positioning & winding flip so left/right walls,
      // jamb reveals, and curved window embrasures share identical crisp horizontal stone courses!
      return applyCardinalBoxStoneUvs(g, STONE_TILES_PER_METER);
    };

    // A. Nave-Facing Two-Story Open Gothic Staircase Arcade Wall (`|x| = 7.18 .. 7.62m`, `z = -8.20 .. +3.60m`)
    {
      const vestWall = new THREE.Shape();
      vestWall.moveTo(-8.2, 0);
      vestWall.lineTo(3.6, 0);
      const pushLunetteHalf = (
        zStart: number,
        zEnd: number,
        bayCenterZ: number,
        bayHalfW: number,
        peakRise: number,
        steps: number
      ) => {
        for (let i = 1; i <= steps; i++) {
          const wz = zStart + (zEnd - zStart) * (i / steps);
          vestWall.lineTo(wz, computeCathedralLunetteWallHeight(wz - bayCenterZ, bayHalfW, peakRise) + 0.05);
        }
      };
      vestWall.lineTo(3.6, 13.15);
      vestWall.lineTo(3.4, 13.15);
      pushLunetteHalf(3.4, -0.1, -0.1, 3.5, 2.95, 20);
      pushLunetteHalf(-0.1, -3.6, -0.1, 3.5, 2.95, 20);
      pushLunetteHalf(-3.6, -5.9, -5.9, 2.3, 2.55, 14);
      pushLunetteHalf(-5.9, -8.2, -5.9, 2.3, 2.55, 14);
      vestWall.closePath();

      const entryArchSpec: TriforiumOpeningSpec = { cx: -5.9, halfW: 1.16, baseY: 0, springY: 3.68, apexY: 5.62 };
      const viewArch1: TriforiumOpeningSpec = { cx: -1.65, halfW: 1.02, baseY: 2.05, springY: 4.55, apexY: 6.15 };
      const viewArch2: TriforiumOpeningSpec = { cx: 0.42, halfW: 0.72, baseY: 3.35, springY: 5.15, apexY: 6.42 };
      const upGal1: TriforiumOpeningSpec = { cx: -5.9, halfW: 1.24, baseY: Y_TOP, springY: 10.05, apexY: 12.25 };
      // Trim `upGal2` cleanly north of the Mezzanine balustrade (`z = +0.90`), leaving a solid `0.65m` structural pier (`+0.47..+1.12`)
      const upGal2: TriforiumOpeningSpec = { cx: -1.03, halfW: 1.50, baseY: Y_TOP, springY: 10.10, apexY: 12.42 };
      // Grand 2nd-Level Mezzanine Crossing Portal Archway (`z = +1.12..+3.32m`, 2.20m wide × 3.94m tall) connecting both sides!
      const mezCrossArch: TriforiumOpeningSpec = { cx: 2.22, halfW: 1.10, baseY: Y_TOP, springY: 10.42, apexY: 12.34 };

      for (const op of [
        entryArchSpec,
        viewArch1,
        viewArch2,
        upGal1,
        upGal2,
        mezCrossArch,
        ...VESTIBULE_CLERESTORY_LANCET_SPECS,
      ]) {
        const h = new THREE.Path();
        tracePointedTriforiumOpeningPath(h, op);
        vestWall.holes.push(h);
      }

      pierParts.push(buildSideExtrude(vestWall, 0.44, 7.18, STONE_TILES_PER_METER, 0.018));

      const naveFaceX = xAbs(7.14);
      const stairFaceX = xAbs(7.66);
      const galleryCornice = applyMetricBoxUvs(new THREE.BoxGeometry(0.28, 0.16, 11.7));
      galleryCornice.translate(naveFaceX, Y_TOP - 0.02, -2.3);
      const upperCornice = applyMetricBoxUvs(new THREE.BoxGeometry(0.24, 0.16, 11.7));
      upperCornice.translate(naveFaceX, 13.24, -2.3);
      trimParts.push(galleryCornice, upperCornice);

      for (const op of [entryArchSpec, viewArch1, viewArch2, upGal1, upGal2, mezCrossArch]) {
        const isEntry = op === entryArchSpec;
        const isMezCross = op === mezCrossArch;
        const isPortal = isEntry || isMezCross;
        const jambR = isPortal ? 0.078 : 0.088;
        const jH = Math.max(0.2, op.springY - op.baseY - (isPortal ? 0.68 : 0.30));
        const jBaseOffset = isPortal ? 0.36 : 0;
        const faceXs = isMezCross ? [naveFaceX, stairFaceX] : [naveFaceX];
        for (const faceX of faceXs) {
          for (const ds of [-1, 1] as const) {
            const jz = op.cx + ds * (op.halfW + 0.055);
            if (isPortal) {
              const jPlinth = applyMetricCylinderUvs(new THREE.CylinderGeometry(jambR * 1.48, jambR * 1.56, 0.24, 8));
              jPlinth.translate(faceX, op.baseY + 0.12, jz);
              const jTorus = applyMetricCylinderUvs(new THREE.CylinderGeometry(jambR * 1.15, jambR * 1.42, 0.14, 8));
              jTorus.translate(faceX, op.baseY + 0.30, jz);
              trimParts.push(jPlinth, jTorus);
            }
            if (jH > 0.25) {
              const jShaft = applyMetricCylinderUvs(new THREE.CylinderGeometry(jambR * 0.95, jambR, jH, 8));
              jShaft.translate(faceX, op.baseY + jBaseOffset + jH * 0.5, jz);
              trimParts.push(jShaft);
            }
            pushFoliateGothicBellCapital(
              trimParts,
              capParts,
              faceX,
              op.springY - 0.34,
              jz,
              jambR * 1.02,
              0.32,
              lowPoly
            );
          }
        }

        if (isPortal) {
          // 2-Order Monolithic Extruded & Bevelled Pointed Archivolt (`entryArchSpec` nave-facing, `mezCrossArch` BOTH faces!)
          const innerRing = buildPointedArchSurroundShape(
            op.cx,
            op.halfW - 0.005,
            op.apexY - 0.005,
            op.halfW + 0.085,
            op.apexY + 0.115,
            op.springY,
            op.springY,
            false,
            lowPoly ? 9 : 16
          );
          const outerRing = buildPointedArchSurroundShape(
            op.cx,
            op.halfW + 0.075,
            op.apexY + 0.10,
            op.halfW + 0.16,
            op.apexY + 0.23,
            op.springY,
            op.springY,
            false,
            lowPoly ? 9 : 16
          );
          trimParts.push(
            buildSideExtrude(innerRing, 0.22, 7.06, STONE_TILES_PER_METER, 0.016),
            buildSideExtrude(outerRing, 0.19, 7.01, STONE_TILES_PER_METER, 0.018)
          );
          if (isMezCross) {
            // Matching 2-Order Pointed Gothic Archivolt & Carved Keystone Boss on the Stairwell Overlook face (`u = 7.52..7.79`)
            trimParts.push(
              buildSideExtrude(innerRing, 0.22, 7.52, STONE_TILES_PER_METER, 0.016),
              buildSideExtrude(outerRing, 0.19, 7.60, STONE_TILES_PER_METER, 0.018)
            );
            for (const bossU of [7.06, 7.74]) {
              const keystone = applyMetricBoxUvs(new THREE.BoxGeometry(0.16, 0.30, 0.22));
              keystone.translate(xAbs(bossU), op.apexY + 0.14, op.cx);
              const keystoneCap = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.105, 0.095, 0.14, lowPoly ? 6 : 10));
              keystoneCap.rotateZ(Math.PI * 0.5);
              keystoneCap.translate(xAbs(bossU + (bossU < 7.4 ? -0.05 : 0.05)), op.apexY + 0.14, op.cx);
              trimParts.push(keystone, keystoneCap);
            }
          }
        } else {
          // Crisp single-order monolithic bevelled pointed archivolt (ZERO apex V-notches!)
          const ringShape = buildPointedArchSurroundShape(
            op.cx,
            op.halfW - 0.005,
            op.apexY - 0.005,
            op.halfW + 0.125,
            op.apexY + 0.165,
            op.springY,
            op.springY,
            false,
            lowPoly ? 8 : 14
          );
          trimParts.push(buildSideExtrude(ringShape, 0.18, 7.05, STONE_TILES_PER_METER, 0.016));
        }
      }

      // Monolithic Extruded & Bevelled Carved Gothic Gable (`Wimperg`) strictly fitted inside the ±1.355m pier-to-pier span!
      {
        const gCx = -5.9;
        const gBaseY = 3.74;
        const gShoulderY = gBaseY + 0.16; // 3.90m
        const gHalfW = 1.33; // Strictly clear of flanking clustered pier shafts (±1.355m)
        const gPeakY = 7.46;
        const archOuterHw = entryArchSpec.halfW + 0.155; // 1.315m
        const archOuterSpringY = entryArchSpec.springY; // 3.68m
        const archOuterApexY = entryArchSpec.apexY + 0.23; // 5.85m
        const archOuterRise = archOuterApexY - archOuterSpringY;
        const yGableAtAbsDz = (absDz: number) =>
          gShoulderY + (gPeakY - gShoulderY) * Math.max(0, 1 - absDz / gHalfW);

        // Strictly CCW simple polygon: bottom traces outer archivolt extrados, top traces crisp gable rake!
        const stGableShape = new THREE.Shape();
        stGableShape.moveTo(gCx - gHalfW, gBaseY);
        const archSteps = lowPoly ? 10 : 16;
        for (let ai = 0; ai <= archSteps; ai++) {
          const t = ai / archSteps;
          const u = 1 - t;
          const px =
            u * u * (gCx - archOuterHw) +
            2 * u * t * (gCx - archOuterHw * 0.62) +
            t * t * gCx;
          const py =
            u * u * archOuterSpringY +
            2 * u * t * (archOuterSpringY + archOuterRise * 0.72) +
            t * t * archOuterApexY;
          stGableShape.lineTo(px, py);
        }
        for (let ai = 1; ai <= archSteps; ai++) {
          const t = ai / archSteps;
          const u = 1 - t;
          const px =
            u * u * gCx +
            2 * u * t * (gCx + archOuterHw * 0.62) +
            t * t * (gCx + archOuterHw);
          const py =
            u * u * archOuterApexY +
            2 * u * t * (archOuterSpringY + archOuterRise * 0.72) +
            t * t * archOuterSpringY;
          stGableShape.lineTo(px, py);
        }
        stGableShape.lineTo(gCx + gHalfW, gBaseY);
        stGableShape.lineTo(gCx + gHalfW, gShoulderY);
        stGableShape.lineTo(gCx, gPeakY);
        stGableShape.lineTo(gCx - gHalfW, gShoulderY);
        stGableShape.closePath();

        // Single strictly-in-bounds central pointed Gothic quatrefoil medallion (>= 0.31m solid margin on every edge!)
        stGableShape.holes.push(buildPointedQuatrefoilPath(gCx, 6.46, 0.24, 0.30));

        trimParts.push(buildSideExtrude(stGableShape, 0.16, 7.01, STONE_TILES_PER_METER, 0.018));

        // Proud Bevelled Stone Gable Coping Molding + Sculpted 3D Acanthus Crockets (outward normals on BOTH slopes!)
        const crocketProto = createSculptedStoneCrocketGeo(0.74, lowPoly);
        const slopeAng = Math.atan2(gPeakY - gShoulderY, -gHalfW);
        for (const ds of [-1, 1] as const) {
          const copingLine = new THREE.LineCurve3(
            new THREE.Vector3(xAbs(7.00), gShoulderY + 0.02, gCx + ds * gHalfW),
            new THREE.Vector3(xAbs(7.00), gPeakY + 0.04, gCx)
          );
          trimParts.push(
            applyMetricTubeUvs(
              new THREE.TubeGeometry(copingLine, 6, 0.068, lowPoly ? 5 : 7, false),
              copingLine.getLength(),
              0.068
            )
          );

          const crFracs = lowPoly ? [0.24, 0.56, 0.84] : [0.20, 0.42, 0.64, 0.85];
          for (const frac of crFracs) {
            const cz = gCx + ds * gHalfW * (1 - frac);
            const cy = gShoulderY + (gPeakY - gShoulderY) * frac;
            const leaf = crocketProto.clone();
            if (ds === -1) {
              leaf.scale(-1, 1, 1);
              flipTriangleWinding(leaf);
            }
            leaf.rotateZ(ds === 1 ? slopeAng - 0.82 : -(slopeAng - 0.82));
            leaf.rotateY(-Math.PI * 0.5);
            leaf.translate(xAbs(7.00), cy + 0.03, cz);
            trimParts.push(applyCardinalBoxStoneUvs(leaf, STONE_TILES_PER_METER));
          }
        }
        crocketProto.dispose();

        // Fitted Triangular Pierced Spandrel Tracery Screens strictly inside ±1.32m (ZERO pier collision!)
        for (const ds of [-1, 1] as const) {
          const zIn = 0.34;
          const zOut = 1.32;
          const spTopY = 8.28;
          const spShape = new THREE.Shape();
          if (ds === 1) {
            spShape.moveTo(gCx + zIn, yGableAtAbsDz(zIn) + 0.08);
            spShape.lineTo(gCx + zOut, yGableAtAbsDz(zOut) + 0.08);
            spShape.lineTo(gCx + zOut, spTopY);
            spShape.lineTo(gCx + zIn, spTopY);
          } else {
            spShape.moveTo(gCx - zOut, yGableAtAbsDz(zOut) + 0.08);
            spShape.lineTo(gCx - zIn, yGableAtAbsDz(zIn) + 0.08);
            spShape.lineTo(gCx - zIn, spTopY);
            spShape.lineTo(gCx - zOut, spTopY);
          }
          spShape.closePath();

          const spHole = new THREE.Path();
          tracePointedTriforiumOpeningPath(spHole, {
            cx: gCx + ds * 0.98,
            halfW: 0.14,
            baseY: 5.56,
            springY: 7.22,
            apexY: 7.90,
          });
          spShape.holes.push(spHole);
          trimParts.push(buildSideExtrude(spShape, 0.12, 7.06, 0.28, 0.014));
        }
      }
      finialAnchors.push({ x: xAbs(7.04), y: 7.45, z: -5.9, heightM: 0.62, rotationY: Math.PI * 0.5, kind: 'stairwell-gable' });
      // Ornate Gothic wall sconce seated flush on solid masonry below `viewArch2` (clear of clustered pier `-3.6`!)
      pushWallTorch(xAbs(lowPoly ? 7.178 : 7.160), 2.48, 0.42, -sgn, 0);

      for (const vc of VESTIBULE_CLERESTORY_LANCET_SPECS) {
        stairWindowGlassPositions.push({ sideSign: sgn, x: xAbs(7.42), z: 0, spec: vc });
        const clShape = buildPointedArchSurroundShape(
          vc.cx,
          vc.halfW - 0.004,
          vc.apexY - 0.004,
          vc.halfW + 0.09,
          vc.apexY + 0.12,
          vc.springY,
          vc.baseY,
          true,
          lowPoly ? 7 : 12
        );
        trimParts.push(buildSideExtrude(clShape, 0.14, 7.09, STONE_TILES_PER_METER, 0.012));
        const clSill = applyMetricBoxUvs(new THREE.BoxGeometry(0.20, 0.09, vc.halfW * 2 + 0.20));
        clSill.translate(xAbs(7.13), vc.baseY - 0.02, vc.cx);
        trimParts.push(clSill);
      }

      // Matching High-Gothic curved stone formeret arch ribs framing both vestibule clerestory lunettes
      for (const lunBay of [
        { cz: -5.9, halfW: 2.3, peakRise: 2.55 },
        { cz: -0.1, halfW: 3.5, peakRise: 2.95 },
      ]) {
        const clearHalf = Math.max(0.45, lunBay.halfW - 0.34);
        const segs = lowPoly ? 8 : 16;
        for (const ds of [-1, 1] as const) {
          const pts: THREE.Vector3[] = [];
          for (let i = 0; i <= segs; i++) {
            const dz = ds * clearHalf * (1 - i / segs);
            const wy = computeCathedralLunetteWallHeight(dz, lunBay.halfW, lunBay.peakRise) - 0.02;
            pts.push(new THREE.Vector3(xAbs(7.14), wy, lunBay.cz + dz));
          }
          const formCurve = new THREE.CatmullRomCurve3(pts);
          trimParts.push(
            applyMetricTubeUvs(
              new THREE.TubeGeometry(formCurve, segs, 0.095, lowPoly ? 5 : 7, false),
              formCurve.getLength(),
              0.095
            )
          );
        }
      }

      // B. Outer Sunlit Stairwell Cathedral Wall (`|x| = 11.86 .. 12.16m`, `z = -8.25 .. +3.68m`)
      const outerStairWall = new THREE.Shape();
      outerStairWall.moveTo(-8.25, 0);
      outerStairWall.lineTo(3.68, 0);
      outerStairWall.lineTo(3.68, 13.05);
      outerStairWall.lineTo(-8.25, 13.05);
      outerStairWall.closePath();

      const swMidLanding: TriforiumOpeningSpec = { cx: 1.70, halfW: 0.56, baseY: 4.85, springY: 7.40, apexY: 8.45 };
      const swFlight2A: TriforiumOpeningSpec = { cx: -0.10, halfW: 0.56, baseY: 6.45, springY: 9.85, apexY: 11.05 };
      const swFlight2B: TriforiumOpeningSpec = { cx: -1.90, halfW: 0.56, baseY: 8.15, springY: 10.65, apexY: 11.75 };
      const swUpperEntry: TriforiumOpeningSpec = { cx: -5.90, halfW: 0.64, baseY: 8.92, springY: 10.95, apexY: 12.02 };

      for (const sw of [swMidLanding, swFlight2A, swFlight2B, swUpperEntry]) {
        const h = new THREE.Path();
        tracePointedTriforiumOpeningPath(h, sw);
        outerStairWall.holes.push(h);
        stairWindowGlassPositions.push({ sideSign: sgn, x: xAbs(OUTER_WALL_INNER_U + 0.14), z: 0, spec: sw });
      }
      interiorParts.push(buildSideExtrude(outerStairWall, OUTER_WALL_DEPTH, OUTER_WALL_INNER_U, STONE_TILES_PER_METER, 0.02));

      const [rearMinX, rearMaxX] = xRange(7.15, OUTER_WALL_INNER_U + OUTER_WALL_DEPTH - 0.08);
      const stairRearWall = applyMetricBoxUvs(new THREE.BoxGeometry(rearMaxX - rearMinX, 13.16, 0.30));
      stairRearWall.translate((rearMinX + rearMaxX) * 0.5, 6.58, 3.74);
      interiorParts.push(stairRearWall);

      // Stop `lowerEndSeal` cleanly beneath the `0.24m`-thick 2nd-level Arrival Terrace & Gallery Floor slab
      // (`y = 0 .. 8.16m`) so ZERO coplanar triangles ever fight at `y = 8.40m` across `z = -8.20m`!
      const [sealMinX, sealMaxX] = xRange(7.45, OUTER_WALL_INNER_U + 0.12);
      const sealH = Y_TOP - 0.24;
      const lowerEndSeal = applyMetricBoxUvs(new THREE.BoxGeometry(sealMaxX - sealMinX, sealH, 0.36));
      lowerEndSeal.translate((sealMinX + sealMaxX) * 0.5, sealH * 0.5, -8.20);
      interiorParts.push(lowerEndSeal);

      // Curved Gothic Barrel Vault Ceiling over the Stairwell (`y = 12.56 .. 13.34m`, flush match to 2nd-level gallery!)
      // Replaces the old flat box ceiling so transverse ribs sit 100% FLUSH against the curved stone soffit!
      {
        const vaultInnerU = 7.46;
        const vaultOuterU = OUTER_WALL_INNER_U + 0.08;
        const vaultMidU = (vaultInnerU + vaultOuterU) * 0.5;
        const vaultHalfSteps = lowPoly ? 5 : 9;
        const profileXY: Array<[number, number]> = [];
        for (let pi = 0; pi <= vaultHalfSteps; pi++) {
          const t = pi / vaultHalfSteps;
          const u = vaultInnerU + (vaultMidU - vaultInnerU) * t;
          const y = 12.58 + 0.76 * Math.sin(t * Math.PI * 0.5);
          profileXY.push([xAbs(u), y]);
        }
        for (let pi = 1; pi <= vaultHalfSteps; pi++) {
          const t = pi / vaultHalfSteps;
          const u = vaultMidU + (vaultOuterU - vaultMidU) * t;
          const y = 12.56 + 0.78 * Math.cos(t * Math.PI * 0.5);
          profileXY.push([xAbs(u), y]);
        }

        const vPos: number[] = [];
        const vUv: number[] = [];
        const zA = -8.25;
        const zB = 3.70;
        const uSpan = (zB - zA) * STONE_TILES_PER_METER;
        let arcAcc = 0;
        for (let pi = 0; pi < profileXY.length - 1; pi++) {
          const [x0, y0] = profileXY[pi];
          const [x1, y1] = profileXY[pi + 1];
          const segLen = Math.hypot(x1 - x0, y1 - y0);
          const v0 = arcAcc * STONE_TILES_PER_METER;
          const v1 = (arcAcc + segLen) * STONE_TILES_PER_METER;
          arcAcc += segLen;

          if (sgn === 1) {
            vPos.push(x0, y0, zA, x0, y0, zB, x1, y1, zB);
            vUv.push(0, v0, uSpan, v0, uSpan, v1);
            vPos.push(x0, y0, zA, x1, y1, zB, x1, y1, zA);
            vUv.push(0, v0, uSpan, v1, 0, v1);
          } else {
            vPos.push(x0, y0, zA, x1, y1, zB, x0, y0, zB);
            vUv.push(0, v0, uSpan, v1, uSpan, v0);
            vPos.push(x0, y0, zA, x1, y1, zA, x1, y1, zB);
            vUv.push(0, v0, 0, v1, uSpan, v1);
          }
        }
        const stairVaultGeo = new THREE.BufferGeometry();
        stairVaultGeo.setAttribute('position', new THREE.Float32BufferAttribute(vPos, 3));
        stairVaultGeo.setAttribute('uv', new THREE.Float32BufferAttribute(vUv, 2));
        stairVaultGeo.computeVertexNormals();
        interiorParts.push(stairVaultGeo);

        // Longitudinal ridge rib tying all transverse ribs cleanly along the curved vault crown
        const ridgeRib = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.068, 0.068, zB - zA, lowPoly ? 5 : 7));
        ridgeRib.rotateX(Math.PI * 0.5);
        ridgeRib.translate(xAbs(vaultMidU), 13.28, (zA + zB) * 0.5);
        trimParts.push(ridgeRib);

        // Pier-anchored Transverse Vault Ribs flush to the curved vault soffit + carved stone corbels on BOTH walls!
        // Placed strictly on solid masonry piers (`STAIR_VAULT_RIB_Z`) — NEVER crossing open arches or windows!
        for (const rz of STAIR_VAULT_RIB_Z) {
          const ribCurve = new THREE.QuadraticBezierCurve3(
            new THREE.Vector3(xAbs(7.52), 12.54, rz),
            new THREE.Vector3(xAbs(vaultMidU), 14.06, rz),
            new THREE.Vector3(xAbs(OUTER_WALL_INNER_U), 12.54, rz)
          );
          trimParts.push(
            applyMetricTubeUvs(
              new THREE.TubeGeometry(ribCurve, lowPoly ? 8 : 14, 0.082, 6, false),
              ribCurve.getLength(),
              0.082
            )
          );

          const boss = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.18, 0.16, 0.10, 8));
          boss.translate(xAbs(vaultMidU), 13.26, rz);
          trimParts.push(boss);

          for (const endU of [7.56, OUTER_WALL_INNER_U - 0.04]) {
            const corbelCap = applyMetricBoxUvs(new THREE.BoxGeometry(0.24, 0.16, 0.26));
            corbelCap.translate(xAbs(endU), 12.52, rz);
            const corbelBracket = applyMetricBoxUvs(new THREE.BoxGeometry(0.18, 0.24, 0.20));
            corbelBracket.translate(xAbs(endU), 12.34, rz);
            trimParts.push(corbelCap, corbelBracket);
          }
        }
      }
    }

    // C. Continuous Ground Flagstone Floor across the ENTIRE Stairwell Footprint (`y = 0.01m`, `z = -8.20 .. +3.60m`)
    // + Carved Gothic Limestone Bulkhead Wall sealing off the dead-space undercroft beneath Flight 2 (ZERO dark void!)
    const [entMinX, entMaxX] = xRange(7.15, OUTER_WALL_INNER_U + 0.04);
    pushFlagstoneBox(entMinX, entMaxX, 0.01, 0.12, -8.20, 3.60);
    {
      const [bkMinX, bkMaxX] = xRange(SPINE_MAX_U - 0.08, OUTER_WALL_INNER_U + 0.04);
      const bkW = bkMaxX - bkMinX;
      const bkCx = (bkMinX + bkMaxX) * 0.5;
      const bkH = Y_TOP - 0.24;
      const bulkheadWall = applyMetricBoxUvs(new THREE.BoxGeometry(bkW, bkH, 0.28));
      bulkheadWall.translate(bkCx, bkH * 0.5, Z_START + 0.16);
      interiorParts.push(bulkheadWall);

      const bkPlinth = applyMetricBoxUvs(new THREE.BoxGeometry(bkW - 0.04, 0.44, 0.18));
      bkPlinth.translate(bkCx, 0.22, Z_START - 0.05);
      const bkDadoCap = applyMetricBoxUvs(new THREE.BoxGeometry(bkW - 0.02, 0.09, 0.22));
      bkDadoCap.translate(bkCx, 0.48, Z_START - 0.07);
      trimParts.push(bkPlinth, bkDadoCap);

      // Recessed Sculpted Gothic Blind Trefoil Arch Niche dressing the bulkhead facing the lower landing (`-Z`)!
      const underNiche = createExtrudedGothicBlindArchGeometries({
        cx: -bkCx,
        halfW: 0.66,
        baseY: 0.52,
        springY: 2.75,
        apexY: 3.72,
        zFront: 0,
        lowPoly,
      });
      for (const geo of [underNiche.stoneGeo, underNiche.foliateCapGeo, underNiche.recessGeo]) {
        geo.rotateY(Math.PI);
        geo.translate(0, 0, Z_START + 0.01);
      }
      trimParts.push(underNiche.stoneGeo);
      capParts.push(underNiche.foliateCapGeo);
      interiorParts.push(underNiche.recessGeo);

      // Warm live flickering beeswax candle sconce seated flush against the recessed undercroft niche panel (`Z_START - 0.005`)!
      pushWallTorch(bkCx, 2.15, Z_START - 0.006, 0, -1);
    }

    // D. Flight 1 — 21 Centuries-Worn Sculpted Limestone Steps (`|x| = 7.66 .. 9.60m`, `z = -4.55 -> +1.75m`, `y = 0 -> 4.20m`)
    // Physically hollowed in the center walking lane (`~2.4–3.0cm` concave trough) with rounded worn front bullnose;
    // `riserBlock` stops `0.066m` below `topY` so the worn hollow never clips the masonry riser underneath!
    const [f1MinX, f1MaxX] = xRange(F1_MIN_U, F1_MAX_U);
    const f1W = f1MaxX - f1MinX;
    const f1Cx = (f1MinX + f1MaxX) * 0.5;
    for (let si = 0; si < STEP_COUNT; si++) {
      const topY = (si + 1) * STEP_RISE;
      const zStepFront = Z_START + si * STEP_TREAD;
      const treadThickness = 0.064;
      const isTopStep = si === STEP_COUNT - 1;
      const zFront = zStepFront - 0.016;
      const zBack = isTopStep ? Z_END : zStepFront + STEP_TREAD + 0.010;
      wornStairParts.push(
        buildWornStoneStepGeometry({
          minX: f1MinX,
          maxX: f1MaxX,
          topY,
          thickness: treadThickness,
          zFront,
          zBack,
          stepIndex: si,
          stepCount: STEP_COUNT,
          flightSeed: sgn === -1 ? 11 : 17,
          lowPoly,
        })
      );

      const riserH = STEP_RISE + 0.05;
      const riserTopY = topY - treadThickness - 0.002;
      const riserBlock = applyMetricBoxUvs(new THREE.BoxGeometry(f1W - 0.020, riserH, STEP_TREAD - 0.006));
      riserBlock.translate(f1Cx, riserTopY - riserH * 0.5, zStepFront + STEP_TREAD * 0.5);
      trimParts.push(riserBlock);
    }
    {
      const rampInset = 0.06;
      const rampShape = new THREE.Shape();
      rampShape.moveTo(Z_START + 0.02, 0.015);
      rampShape.lineTo(Z_END - 0.02, 0.015);
      rampShape.lineTo(Z_END - 0.02, Y_MID - 0.24);
      rampShape.lineTo(Z_START + 0.02, 0.015);
      rampShape.closePath();
      const rampGeo = new THREE.ExtrudeGeometry(rampShape, { depth: f1W - rampInset * 2, bevelEnabled: false });
      rampGeo.rotateY(-Math.PI * 0.5);
      rampGeo.translate(f1MaxX - rampInset, 0, 0);
      interiorParts.push(applyCardinalBoxStoneUvs(rampGeo, STONE_TILES_PER_METER));
    }

    // Solid Central Dividing Masonry Spine Wall between Flight 1 & Flight 2 (`|x| = 9.60 .. 9.86m`, `z = -4.55 .. +1.75m`)
    // Eliminates the old triple-overlapping center balustrades & closes any visual seam between flights!
    {
      const [spMinX, spMaxX] = xRange(SPINE_MIN_U + 0.01, SPINE_MAX_U - 0.01);
      const spineW = spMaxX - spMinX;
      const spineShape = new THREE.Shape();
      spineShape.moveTo(Z_START, 0.015);
      spineShape.lineTo(Z_END, 0.015);
      spineShape.lineTo(Z_END, Y_MID - 0.04);
      spineShape.lineTo(Z_START, Y_TOP - 0.04);
      spineShape.closePath();
      const spineGeo = new THREE.ExtrudeGeometry(spineShape, { depth: spineW, bevelEnabled: false });
      spineGeo.rotateY(-Math.PI * 0.5);
      spineGeo.translate(spMaxX, 0, 0);
      interiorParts.push(applyCardinalBoxStoneUvs(spineGeo, STONE_TILES_PER_METER));
    }

    // E. Sunlit Stone Mid-Landing (`y = 4.20m`, `z = +1.75 .. +3.58m`, `|x| = 7.64 .. 11.84m`)
    const [midMinX, midMaxX] = xRange(7.64, F2_MAX_U);
    pushFlagstoneBox(midMinX, midMaxX, Y_MID, 0.28, Z_END, 3.58);
    const midSupport = applyMetricBoxUvs(new THREE.BoxGeometry((midMaxX - midMinX) - 0.08, Y_MID - 0.30, 1.74));
    midSupport.translate((midMinX + midMaxX) * 0.5, (Y_MID - 0.30) * 0.5 + 0.01, 2.66);
    interiorParts.push(midSupport);

    // F. Flight 2 — 21 Centuries-Worn Sculpted Limestone Steps (`|x| = 9.86 .. 11.84m`, `z = +1.75 -> -4.55m`, `y = 4.20 -> 8.40m`)
    const [f2MinX, f2MaxX] = xRange(F2_MIN_U, F2_MAX_U);
    const f2W = f2MaxX - f2MinX;
    const f2Cx = (f2MinX + f2MaxX) * 0.5;
    for (let si = 0; si < STEP_COUNT; si++) {
      const topY = Y_MID + (si + 1) * STEP_RISE;
      const zStepFront = Z_END - si * STEP_TREAD;
      const treadThickness = 0.064;
      const isTopStep = si === STEP_COUNT - 1;
      const zFront = zStepFront + 0.016;
      const zBack = isTopStep ? Z_START : zStepFront - STEP_TREAD - 0.010;
      wornStairParts.push(
        buildWornStoneStepGeometry({
          minX: f2MinX,
          maxX: f2MaxX,
          topY,
          thickness: treadThickness,
          zFront,
          zBack,
          stepIndex: si,
          stepCount: STEP_COUNT,
          flightSeed: sgn === -1 ? 23 : 29,
          lowPoly,
        })
      );

      const riserH = STEP_RISE + 0.06;
      const riserTopY = topY - treadThickness - 0.002;
      const riserBlock = applyMetricBoxUvs(new THREE.BoxGeometry(f2W - 0.020, riserH, STEP_TREAD - 0.006));
      riserBlock.translate(f2Cx, riserTopY - riserH * 0.5, zStepFront - STEP_TREAD * 0.5);
      trimParts.push(riserBlock);
    }
    {
      const soffitLen = Math.hypot(FLIGHT_RUN, Y_MID) - 0.08;
      const soffitAngle = Math.atan2(Y_MID, FLIGHT_RUN);
      // Metric box UVs applied BEFORE sloping rotation so the 7.5m stairwell underside shows crisp true-scale ashlar!
      const soffit = applyMetricBoxUvs(new THREE.BoxGeometry(f2W - 0.12, 0.32, soffitLen));
      soffit.rotateX(soffitAngle);
      soffit.translate(f2Cx, Y_MID + Y_MID * 0.5 - 0.34, (Z_START + Z_END) * 0.5);
      interiorParts.push(soffit);
    }

    // G. Upper 2nd-Level Arrival Terrace & Upper Vestibule Overlook Walkway (`y = 8.40m`)
    const [arrMinX, arrMaxX] = xRange(7.52, F2_MAX_U);
    pushFlagstoneBox(arrMinX, arrMaxX, Y_TOP, 0.24, -8.20, Z_START);
    const [ovMinX, ovMaxX] = xRange(7.52, SPINE_MIN_U + 0.08);
    pushFlagstoneBox(ovMinX, ovMaxX, Y_TOP, 0.24, Z_START, 3.58);

    // H. Cleanly Separated Extruded Bevelled Pierced Gothic Stone Balustrades & Newel Posts (ZERO overlap!)
    const placeZBalustrade = (balGeo: THREE.BufferGeometry, wx: number) => {
      balGeo.rotateY(-Math.PI * 0.5);
      balGeo.translate(wx, 0, 0);
      trimParts.push(balGeo);
    };
    // Flight 1 inner sloped handrail (`u = 7.80m`, sitting cleanly beside `vestWall` `7.64m` & terminating solidly into capped terminal newels!)
    placeZBalustrade(
      createSlopedGothicStairBalustradeGeometry({
        x0: Z_START - 0.06,
        y0: -0.04,
        x1: Z_END + 0.04,
        y1: Y_MID + 0.027,
        height: 1.02,
        bays: lowPoly ? 5 : 9,
        lowPoly,
      }),
      xAbs(7.80)
    );
    // Flight 2 sloped balustrade aligned dead-center on the central masonry spine newel posts (`|x| = 9.73m`)!
    placeZBalustrade(
      createSlopedGothicStairBalustradeGeometry({
        x0: Z_END + 0.06,
        y0: Y_MID - 0.04,
        x1: Z_START - 0.06,
        y1: Y_TOP + 0.04,
        height: 1.02,
        bays: lowPoly ? 5 : 9,
        lowPoly,
      }),
      xAbs(9.73)
    );
    {
      // Upper overlook drop rail guarding the edge above Flight 2 (`|x| = 9.70m`, spanning cleanly between `-4.65` and `+3.32`!)
      const dropRail = createExtrudedGothicBalustradeGeometry({
        width: 7.96,
        height: 1.04,
        baseY: Y_TOP,
        bays: lowPoly ? 7 : 12,
        lowPoly,
      });
      dropRail.translate(-0.66, 0, 0);
      placeZBalustrade(dropRail, xAbs(9.70));

      // Solid stone return rail bridging the pulled-forward rear overlook newel (`z = 3.32`) flush into `stairRearWall` (`z = 3.59`)
      const rearReturnStub = applyMetricBoxUvs(new THREE.BoxGeometry(0.15, 1.04, 0.30));
      rearReturnStub.translate(xAbs(9.70), Y_TOP + 0.52, 3.46);
      trimParts.push(rearReturnStub);

      const navBal1 = createExtrudedGothicBalustradeGeometry({
        width: 2.52,
        height: 1.04,
        baseY: Y_TOP,
        bays: lowPoly ? 4 : 5,
        lowPoly,
      });
      navBal1.translate(-5.90, 0, 0);
      placeZBalustrade(navBal1, xAbs(7.50));

      const navBal2 = createExtrudedGothicBalustradeGeometry({
        width: 3.00,
        height: 1.04,
        baseY: Y_TOP,
        bays: lowPoly ? 4 : 6,
        lowPoly,
      });
      navBal2.translate(-1.03, 0, 0);
      placeZBalustrade(navBal2, xAbs(7.50));
    }

    // Sculpted Gothic blind trefoil niche + warm flickering candle sconce on the upper overlook rear wall (`z = 3.58m`)
    // welcoming players straight toward the open Mezzanine Crossing Portal!
    {
      const nicheX = xAbs(8.64);
      const overlookNiche = createExtrudedGothicBlindArchGeometries({
        cx: -nicheX,
        halfW: 0.44,
        baseY: Y_TOP + 0.22,
        springY: 10.68,
        apexY: 11.58,
        zFront: 0.01,
        frameDepth: 0.09,
        lowPoly,
      });
      for (const geo of [overlookNiche.stoneGeo, overlookNiche.foliateCapGeo, overlookNiche.recessGeo]) {
        geo.rotateY(Math.PI);
        geo.translate(0, 0, 3.585);
      }
      trimParts.push(overlookNiche.stoneGeo);
      capParts.push(overlookNiche.foliateCapGeo);
      interiorParts.push(overlookNiche.recessGeo);
      pushWallTorch(nicheX, 10.18, 3.556, 0, -1);
    }

    // Wall-hugging Flight 1 inner terminal newels use clean chamfered stone caps without finials (zero wall clipping!)
    pushNewelPostWithFinial(xAbs(7.80), 0, Z_START - 0.10, false);
    pushNewelPostWithFinial(xAbs(7.80), Y_MID, Z_END + 0.06, false);
    // Open spine & overlook newels (lower spine post removed — no rail there & stood directly against 8.4m vertical wall!)
    pushNewelPostWithFinial(xAbs(9.73), Y_MID, Z_END + 0.10);
    pushNewelPostWithFinial(xAbs(9.73), Y_TOP, Z_START - 0.10);
    pushNewelPostWithFinial(xAbs(9.70), Y_TOP, 3.32);

    // Ornate Gothic wall sconces bolted flush onto solid outer stairwell masonry piers (clear of windows, stairs & balustrades!)
    const outerWallSconceU = OUTER_WALL_INNER_U - (lowPoly ? 0.002 : 0.022);
    pushWallTorch(xAbs(outerWallSconceU), 8.20, -1.55, -sgn, 0);
    pushWallTorch(xAbs(outerWallSconceU), 10.22, -4.55, -sgn, 0);
  }

  // ── 2. Grand Rear Rose Window Mezzanine Balcony (`y = 8.40m`, `z = +0.84 .. +3.58m`, flush butt-joint at `±7.52m`) ─
  pushFlagstoneBox(-7.52, 7.52, Y_TOP, 0.30, 0.84, 3.58);

  const mezFascia = applyMetricBoxUvs(new THREE.BoxGeometry(14.5, 0.36, 0.32));
  mezFascia.translate(0, Y_TOP - 0.18, 0.86);
  const mezMold = applyMetricBoxUvs(new THREE.BoxGeometry(14.6, 0.14, 0.42));
  mezMold.translate(0, Y_TOP - 0.02, 0.84);
  trimParts.push(mezFascia, mezMold);

  if (!lowPoly) {
    for (let cx = -6.6; cx <= 6.61; cx += 0.88) {
      const corbel = applyMetricBoxUvs(new THREE.BoxGeometry(0.18, 0.28, 0.28));
      corbel.translate(cx, Y_TOP - 0.42, 0.90);
      trimParts.push(corbel);
    }
  }

  for (const sgn of [-1, 1] as const) {
    const px = sgn * 6.08;
    const mPier = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.24, 0.28, 5.20, 10));
    mPier.translate(px, 0.56 + 2.60, 0.92);
    const mBase = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.36, 0.42, 0.56, 8));
    mBase.translate(px, 0.28, 0.92);
    pierParts.push(mPier);
    trimParts.push(mBase);
    pushFoliateGothicBellCapital(trimParts, capParts, px, 5.74, 0.92, 0.26, 0.54, lowPoly);

    const bridgeArch = new THREE.CubicBezierCurve3(
      new THREE.Vector3(px, 6.26, 0.92),
      new THREE.Vector3(px * 0.86, 7.62, 0.92),
      new THREE.Vector3(px * 0.36, 8.12, 0.92),
      new THREE.Vector3(0, 8.16, 0.92)
    );
    trimParts.push(
      applyMetricTubeUvs(
        new THREE.TubeGeometry(bridgeArch, lowPoly ? 10 : 20, 0.16, 7, false),
        bridgeArch.getLength(),
        0.16
      )
    );

    const diagRib = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(px, 6.26, 0.96),
      new THREE.Vector3(px * 0.55, 7.98, 2.20),
      new THREE.Vector3(0, 8.08, 3.40)
    );
    trimParts.push(
      applyMetricTubeUvs(
        new THREE.TubeGeometry(diagRib, 10, 0.10, 6, false),
        diagRib.getLength(),
        0.10
      )
    );
  }

  const mezBays: Array<{ cx: number; w: number; arches: number }> = [
    { cx: -4.65, w: 4.30, arches: lowPoly ? 5 : 8 },
    { cx: 0.0, w: 4.56, arches: lowPoly ? 5 : 8 },
    { cx: 4.65, w: 4.30, arches: lowPoly ? 5 : 8 },
  ];
  for (const mb of mezBays) {
    const bal = createExtrudedGothicBalustradeGeometry({
      width: mb.w,
      height: 1.06,
      baseY: Y_TOP,
      zCenter: 0.90,
      bays: mb.arches,
      depth: 0.16,
      lowPoly,
    });
    bal.translate(mb.cx, 0, 0);
    trimParts.push(bal);
  }
  // Solid stone return stubs bridging the pulled-inward outer mezzanine newels (`±6.88`) flush into the arcade walls (`±7.16`)
  for (const sgn of [-1, 1] as const) {
    const mezEndStub = applyMetricBoxUvs(new THREE.BoxGeometry(0.32, 1.06, 0.16));
    mezEndStub.translate(sgn * 7.04, Y_TOP + 0.53, 0.90);
    trimParts.push(mezEndStub);
  }
  for (const bx of [-6.88, -2.42, 2.42, 6.88]) {
    const hasCandlestick = Math.abs(bx) < 4.0;
    pushNewelPostWithFinial(bx, Y_TOP, 0.90, !hasCandlestick);
    if (hasCandlestick) {
      // Turned Gothic multi-knop antique-brass newel candlestick + flared bobeche + sculpted beeswax candle
      const standBaseY = Y_TOP + 1.315;
      const latheSegs = lowPoly ? 8 : 14;
      const standProfile = [
        new THREE.Vector2(0.001, 0.0),
        new THREE.Vector2(0.072, 0.0),
        new THREE.Vector2(0.068, 0.022),
        new THREE.Vector2(0.036, 0.048),
        new THREE.Vector2(0.022, 0.110),
        new THREE.Vector2(0.042, 0.155),
        new THREE.Vector2(0.020, 0.200),
        new THREE.Vector2(0.018, 0.305),
        new THREE.Vector2(0.034, 0.340),
        new THREE.Vector2(0.022, 0.365),
        new THREE.Vector2(0.072, 0.392),
        new THREE.Vector2(0.092, 0.410),
        new THREE.Vector2(0.088, 0.418),
        new THREE.Vector2(0.046, 0.402),
        new THREE.Vector2(0.044, 0.448),
        new THREE.Vector2(0.050, 0.464),
        new THREE.Vector2(0.035, 0.460),
        new THREE.Vector2(0.035, 0.422),
        new THREE.Vector2(0.001, 0.420),
      ];
      const turnedStand = new THREE.LatheGeometry(standProfile, latheSegs);
      turnedStand.translate(bx, standBaseY, 0.90);
      brassParts.push(turnedStand);

      const candleH = 0.21;
      const candleR = 0.032;
      const cBaseY = standBaseY + 0.44;
      const candleProfile = [
        new THREE.Vector2(0.001, 0.0),
        new THREE.Vector2(candleR, 0.0),
        new THREE.Vector2(candleR * 0.98, candleH * 0.45),
        new THREE.Vector2(candleR * 1.03, candleH * 0.94),
        new THREE.Vector2(candleR * 0.94, candleH),
        new THREE.Vector2(candleR * 0.72, candleH * 0.94),
        new THREE.Vector2(0.001, candleH * 0.91),
      ];
      const candle = new THREE.LatheGeometry(candleProfile, latheSegs);
      candle.translate(bx, cBaseY, 0.90);
      waxParts.push(candle);

      const wickCurve = new THREE.CubicBezierCurve3(
        new THREE.Vector3(bx, cBaseY + candleH * 0.91, 0.90),
        new THREE.Vector3(bx + 0.001, cBaseY + candleH * 0.91 + 0.012, 0.9005),
        new THREE.Vector3(bx + 0.003, cBaseY + candleH * 0.91 + 0.023, 0.901),
        new THREE.Vector3(bx + 0.005, cBaseY + candleH * 0.91 + 0.031, 0.9015)
      );
      ironParts.push(new THREE.TubeGeometry(wickCurve, lowPoly ? 4 : 7, 0.0024, lowPoly ? 4 : 6, false));

      const flameBaseY = cBaseY + candleH * 0.98;
      sconceFlameAnchors.push({
        x: bx + 0.002,
        y: flameBaseY,
        z: 0.9008,
        scale: 0.88,
        phase: (sconcePhaseIdx++ * 1.73) % (Math.PI * 2),
      });
      torchHaloAnchors.push({ x: bx + 0.002, y: flameBaseY + 0.075, z: 0.9008, sx: 0.82, sy: 0.86 });
    }
  }

  gothicSconceProto.ironGeo.dispose();
  gothicSconceProto.brassGeo.dispose();
  gothicSconceProto.waxGeo.dispose();

  const pierStoneGeo = mergeStaticGeometries(pierParts);
  const trimStoneGeo = mergeStaticGeometries(trimParts);
  const foliateCapGeo = mergeStaticGeometries(capParts);
  const flagstoneFloorGeo = mergeStaticGeometries(floorParts);
  const wornStairTreadGeo = mergeStaticGeometries(wornStairParts);
  const galleryInteriorGeo = mergeStaticGeometries(interiorParts);
  const brassGeo = mergeStaticGeometries(brassParts);
  const ironGeo = mergeStaticGeometries(ironParts);
  const waxGeo = mergeStaticGeometries(waxParts);
  // Empty flame geometry retained for API compatibility; live animated flames render via `sconceFlameAnchors`!
  const flameGeo = new THREE.BufferGeometry();
  for (const p of pierParts) p.dispose();
  for (const p of trimParts) p.dispose();
  for (const p of capParts) p.dispose();
  for (const p of floorParts) p.dispose();
  for (const p of wornStairParts) p.dispose();
  for (const p of interiorParts) p.dispose();
  for (const p of brassParts) p.dispose();
  for (const p of ironParts) p.dispose();
  for (const p of waxParts) p.dispose();

  return {
    pierStoneGeo,
    trimStoneGeo,
    foliateCapGeo,
    flagstoneFloorGeo,
    wornStairTreadGeo,
    galleryInteriorGeo,
    brassGeo,
    ironGeo,
    waxGeo,
    flameGeo,
    stairWindowGlassPositions,
    torchHaloAnchors,
    sconceFlameAnchors,
    finialAnchors,
    stairVaultRibZPositions: [...STAIR_VAULT_RIB_Z],
  };
}

export interface GothicWallSconceGeometries {
  ironGeo: THREE.BufferGeometry;
  brassGeo: THREE.BufferGeometry;
  waxGeo: THREE.BufferGeometry;
  /** Local offset from wall-mount origin `(0, 0, 0)` (with `+X` strictly outward into room) to live flame base. */
  flameOffset: { x: number; y: number; z: number };
}

/**
 * Traces the sleek straight-sided pointed-Gothic escutcheon silhouette (`u` = horizontal width, `v` = height)
 * matching our medieval cathedral sconce reference: crisp parallel vertical sides tapering via subtle Gothic
 * ogee shoulder cusps into sharp pointed top and bottom tips.
 */
function traceGothicSconcePlaquePath(
  path: THREE.Shape | THREE.Path,
  scaleW: number,
  scaleH: number
): void {
  const w = (x: number) => x * scaleW;
  const h = (y: number) => y * scaleH;
  path.moveTo(0, h(-0.218));
  path.quadraticCurveTo(w(0.020), h(-0.184), w(0.044), h(-0.164));
  path.quadraticCurveTo(w(0.058), h(-0.148), w(0.070), h(-0.132));
  path.lineTo(w(0.070), h(0.118));
  path.quadraticCurveTo(w(0.056), h(0.144), w(0.042), h(0.166));
  path.quadraticCurveTo(w(0.020), h(0.194), 0, h(0.232));
  path.quadraticCurveTo(w(-0.020), h(0.194), w(-0.042), h(0.166));
  path.quadraticCurveTo(w(-0.056), h(0.144), w(-0.070), h(0.118));
  path.lineTo(w(-0.070), h(-0.132));
  path.quadraticCurveTo(w(-0.058), h(-0.148), w(-0.044), h(-0.164));
  path.quadraticCurveTo(w(-0.020), h(-0.184), 0, h(-0.218));
  path.closePath();
}

/**
 * Builds a museum-grade Ornate Gothic Cathedral Wall Sconce oriented with its backplate flush on `x = 0`
 * and its single continuous S-scroll bracket & dripping beeswax candle projecting cleanly along `+X`:
 *   • Sleek straight-sided pointed-Gothic darkened-bronze plaque framed by proud burnished antique-brass moulding
 *   • Sculpted antique-brass Gothic trefoil crest medallion in the upper gable + single clean lower brass stud
 *   • ONE single graceful continuous forged S-scroll bar curling tightly against the plaque & sweeping into the cup stem
 *   • Ribbed turned acorn drop finial & chunky 12-petal scalloped/fluted antique-brass chalice bobeche cup
 *   • Proportional hand-dipped beeswax pillar candle with melted rim, 3D wax drips, and curved braided wick
 *   • Optional `curvedColumnMount` contoured dark-bronze rear plinth saddle so sconces sit cleanly proud of round shafts
 */
export function createGothicWallSconceGeometries(
  lowPoly = false,
  curvedColumnMount = false
): GothicWallSconceGeometries {
  const ironParts: THREE.BufferGeometry[] = [];
  const brassParts: THREE.BufferGeometry[] = [];
  const waxParts: THREE.BufferGeometry[] = [];

  const curveSegs = lowPoly ? 5 : 10;
  const cupX = 0.228;

  // 0. Optional Contoured Dark-Bronze Rear Column Mounting Saddle (`x = -0.027 .. +0.003m`)
  // Bridges round fluted nave pier curvature cleanly with zero center burial and zero side gap.
  if (curvedColumnMount) {
    const saddlePad = new THREE.BoxGeometry(0.030, 0.244, 0.106);
    saddlePad.translate(-0.012, -0.007, 0);
    ironParts.push(saddlePad);
  }

  // 1. Darkened Bronze / Wrought-Iron Recessed Pointed-Gothic Backplate Field (`x = 0.002 .. 0.014m`)
  {
    const innerFieldShape = new THREE.Shape();
    traceGothicSconcePlaquePath(innerFieldShape, 0.92, 0.95);
    const fieldGeo = new THREE.ExtrudeGeometry(innerFieldShape, {
      depth: 0.010,
      bevelEnabled: !lowPoly,
      bevelSegments: 1,
      steps: 1,
      bevelSize: 0.002,
      bevelThickness: 0.002,
      curveSegments: curveSegs,
    });
    fieldGeo.rotateY(Math.PI * 0.5);
    fieldGeo.translate(0.002, 0, 0);
    ironParts.push(fieldGeo);
  }

  // 2. Proud Burnished Antique-Brass Hollow Gothic Frame Moulding (`x = 0.000 .. 0.021m`)
  {
    const rimShape = new THREE.Shape();
    traceGothicSconcePlaquePath(rimShape, 1.0, 1.0);
    const rimHole = new THREE.Path();
    traceGothicSconcePlaquePath(rimHole, 0.78, 0.85);
    rimShape.holes.push(rimHole);

    const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
      depth: 0.014,
      bevelEnabled: !lowPoly,
      bevelSegments: lowPoly ? 1 : 2,
      steps: 1,
      bevelSize: 0.0035,
      bevelThickness: 0.0035,
      curveSegments: curveSegs,
    });
    rimGeo.rotateY(Math.PI * 0.5);
    rimGeo.translate(0.0035, 0, 0);
    brassParts.push(rimGeo);
  }

  // 3. Sculpted Antique-Brass Gothic Trefoil Crest Medallion (upper gable) + Single Clean Lower Brass Stud
  {
    const trefoilY = 0.124;
    const trefoilX = 0.017;
    const lobeR = 0.0145;
    const tubeR = 0.0046;
    const lobeOffsets: Array<[number, number]> = [
      [0, 0.0145],
      [-0.0135, -0.0085],
      [0.0135, -0.0085],
    ];
    for (const [oz, oy] of lobeOffsets) {
      const ring = new THREE.TorusGeometry(lobeR, tubeR, lowPoly ? 4 : 6, lowPoly ? 8 : 14);
      ring.rotateY(Math.PI * 0.5);
      ring.translate(trefoilX, trefoilY + oy, oz);
      brassParts.push(ring);

      const lobeBack = new THREE.CylinderGeometry(lobeR * 0.86, lobeR * 0.92, 0.005, lowPoly ? 6 : 10);
      lobeBack.rotateZ(-Math.PI * 0.5);
      lobeBack.translate(trefoilX - 0.001, trefoilY + oy, oz);
      brassParts.push(lobeBack);

      if (!lowPoly) {
        const lobeDot = new THREE.SphereGeometry(0.0048, 6, 5);
        lobeDot.scale(0.6, 1, 1);
        lobeDot.translate(trefoilX + 0.0025, trefoilY + oy, oz);
        brassParts.push(lobeDot);
      }
    }
    const centerBoss = new THREE.SphereGeometry(0.0065, lowPoly ? 5 : 8, lowPoly ? 4 : 6);
    centerBoss.scale(0.6, 1, 1);
    centerBoss.translate(trefoilX + 0.0025, trefoilY, 0);
    brassParts.push(centerBoss);

    // Single crisp round antique-brass mounting stud centered in the lower pointed apron
    const lowerStud = new THREE.SphereGeometry(0.0085, lowPoly ? 5 : 8, lowPoly ? 4 : 6);
    lowerStud.scale(0.58, 1, 1);
    lowerStud.translate(0.016, -0.148, 0);
    brassParts.push(lowerStud);
  }

  // 4. ONE Single Clean Continuous Forged S-Scroll Arm (tight spiral ear at plaque -> graceful lower sweep -> cup stem)
  {
    // Slim forged mounting lug anchoring the back curl flush onto the recessed plaque
    const mountLug = new THREE.BoxGeometry(0.010, 0.068, 0.022);
    mountLug.translate(0.015, -0.036, 0);
    brassParts.push(mountLug);

    const singleScrollCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.040, -0.044, 0),
        new THREE.Vector3(0.028, -0.056, 0),
        new THREE.Vector3(0.016, -0.034, 0),
        new THREE.Vector3(0.024, -0.006, 0),
        new THREE.Vector3(0.048, 0.008, 0),
        new THREE.Vector3(0.076, -0.016, 0),
        new THREE.Vector3(0.114, -0.064, 0),
        new THREE.Vector3(0.158, -0.084, 0),
        new THREE.Vector3(0.200, -0.066, 0),
        new THREE.Vector3(0.222, -0.028, 0),
        new THREE.Vector3(cupX, 0.012, 0),
      ],
      false,
      'centripetal',
      0.5
    );
    brassParts.push(
      new THREE.TubeGeometry(singleScrollCurve, lowPoly ? 16 : 32, 0.0096, lowPoly ? 5 : 8, false)
    );

    // Smooth rounded brass cap finishing the inner spiral eye
    const spiralEyeCap = new THREE.SphereGeometry(0.0108, lowPoly ? 5 : 8, lowPoly ? 4 : 6);
    spiralEyeCap.scale(1, 1, 0.85);
    spiralEyeCap.translate(0.040, -0.044, 0);
    brassParts.push(spiralEyeCap);
  }

  // 5. Ribbed Turned Antique-Brass Acorn Drop Finial & Turned Collar Stem (`y = -0.104 .. +0.040m`)
  {
    const finialProfile = [
      new THREE.Vector2(0.001, -0.104),
      new THREE.Vector2(0.0055, -0.096),
      new THREE.Vector2(0.0145, -0.082),
      new THREE.Vector2(0.0185, -0.066),
      new THREE.Vector2(0.0155, -0.050),
      new THREE.Vector2(0.0078, -0.038),
      new THREE.Vector2(0.0155, -0.028),
      new THREE.Vector2(0.0135, -0.018),
      new THREE.Vector2(0.0160, 0.008),
      new THREE.Vector2(0.0245, 0.016),
      new THREE.Vector2(0.0195, 0.024),
      new THREE.Vector2(0.0235, 0.034),
      new THREE.Vector2(0.0210, 0.040),
    ];
    const finialGeo = new THREE.LatheGeometry(finialProfile, lowPoly ? 16 : 24);
    const fPos = finialGeo.attributes.position;
    for (let i = 0; i < fPos.count; i++) {
      const vx = fPos.getX(i);
      const vy = fPos.getY(i);
      const vz = fPos.getZ(i);
      if (vy >= -0.092 && vy <= -0.048) {
        const theta = Math.atan2(vz, vx);
        const bulbW = 1 - Math.abs((vy + 0.068) / 0.024);
        const ribScale = 1 + 0.075 * Math.max(0, bulbW) * Math.cos(theta * 8);
        fPos.setXYZ(i, vx * ribScale, vy, vz * ribScale);
      }
    }
    fPos.needsUpdate = true;
    finialGeo.computeVertexNormals();
    finialGeo.translate(cupX, 0, 0);
    brassParts.push(finialGeo);
  }

  // 6. Chunky 12-Petal Scalloped & Fluted Antique-Brass Chalice Bobeche Cup (`y = +0.038 .. +0.094m`)
  {
    const cupProfile = [
      new THREE.Vector2(0.020, 0.038),
      new THREE.Vector2(0.038, 0.046),
      new THREE.Vector2(0.056, 0.060),
      new THREE.Vector2(0.068, 0.076),
      new THREE.Vector2(0.077, 0.088),
      new THREE.Vector2(0.073, 0.094),
      new THREE.Vector2(0.061, 0.091),
      new THREE.Vector2(0.044, 0.074),
      new THREE.Vector2(0.034, 0.066),
      new THREE.Vector2(0.001, 0.065),
    ];
    const cupGeo = new THREE.LatheGeometry(cupProfile, lowPoly ? 24 : 48);
    const cPos = cupGeo.attributes.position;
    for (let i = 0; i < cPos.count; i++) {
      const vx = cPos.getX(i);
      const vy = cPos.getY(i);
      const vz = cPos.getZ(i);
      const r = Math.hypot(vx, vz);
      if (r > 0.026 && vy > 0.042) {
        const theta = Math.atan2(vz, vx);
        const petalWave = Math.cos(theta * 12);
        const bowlWeight = Math.min(1, Math.max(0, (vy - 0.042) / 0.046));
        const radScale = 1 + (0.045 + 0.065 * bowlWeight) * petalWave;
        const yLift = vy > 0.078 ? 0.0042 * petalWave * Math.min(1, (vy - 0.078) / 0.016) : 0;
        cPos.setXYZ(i, vx * radScale, vy + yLift, vz * radScale);
      }
    }
    cPos.needsUpdate = true;
    cupGeo.computeVertexNormals();
    cupGeo.translate(cupX, 0, 0);
    brassParts.push(cupGeo);
  }

  // 7. Hand-Dipped Sculpted Beeswax Pillar Candle Seated Directly Inside the Scalloped Chalice Cup
  {
    const candleBaseY = 0.068;
    const candleH = 0.178;
    const candleR = 0.031;
    const candleProfile = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(0.96 * candleR, 0.0),
      new THREE.Vector2(1.02 * candleR, 0.08 * candleH),
      new THREE.Vector2(0.98 * candleR, 0.42 * candleH),
      new THREE.Vector2(1.01 * candleR, 0.74 * candleH),
      new THREE.Vector2(1.04 * candleR, 0.94 * candleH),
      new THREE.Vector2(0.96 * candleR, 1.00 * candleH),
      new THREE.Vector2(0.76 * candleR, 0.95 * candleH),
      new THREE.Vector2(0.42 * candleR, 0.92 * candleH),
      new THREE.Vector2(0.001, 0.91 * candleH),
    ];
    const waxBody = new THREE.LatheGeometry(candleProfile, lowPoly ? 10 : 16);
    const wPos = waxBody.attributes.position;
    for (let i = 0; i < wPos.count; i++) {
      const vx = wPos.getX(i);
      const vy = wPos.getY(i);
      const vz = wPos.getZ(i);
      const yFrac = vy / candleH;
      if (yFrac > 0.72) {
        const theta = Math.atan2(vz, vx);
        const rimWave = (Math.sin(theta * 2 + 0.6) * 0.0045 + Math.cos(theta * 3) * 0.0028) * ((yFrac - 0.72) / 0.28);
        wPos.setY(i, vy + rimWave);
      }
    }
    wPos.needsUpdate = true;
    waxBody.computeVertexNormals();
    waxBody.translate(cupX, candleBaseY, 0);
    waxParts.push(waxBody);

    // Sculpted 3D melted wax drips clinging naturally down the upper beeswax shaft
    const dripDefs: Array<{ ang: number; len: number; rad: number }> = lowPoly
      ? [
          { ang: 0.4, len: 0.072, rad: 0.0042 },
          { ang: 2.6, len: 0.052, rad: 0.0038 },
        ]
      : [
          { ang: 0.35, len: 0.078, rad: 0.0043 },
          { ang: 1.72, len: 0.048, rad: 0.0038 },
          { ang: 3.15, len: 0.092, rad: 0.0045 },
          { ang: 4.82, len: 0.060, rad: 0.0040 },
        ];
    for (const dr of dripDefs) {
      const yTop = candleBaseY + candleH * 0.96;
      const yBot = yTop - dr.len;
      const dripCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cupX + Math.cos(dr.ang) * (candleR * 0.98), yTop, Math.sin(dr.ang) * (candleR * 0.98)),
        new THREE.Vector3(
          cupX + Math.cos(dr.ang + 0.08) * (candleR * 1.04),
          (yTop + yBot) * 0.5,
          Math.sin(dr.ang + 0.08) * (candleR * 1.04)
        ),
        new THREE.Vector3(cupX + Math.cos(dr.ang + 0.04) * (candleR * 1.03), yBot, Math.sin(dr.ang + 0.04) * (candleR * 1.03)),
      ]);
      waxParts.push(new THREE.TubeGeometry(dripCurve, lowPoly ? 4 : 8, dr.rad, lowPoly ? 4 : 6, false));
      const drop = new THREE.SphereGeometry(dr.rad * 1.32, lowPoly ? 5 : 7, lowPoly ? 4 : 6);
      drop.scale(1, 1.4, 1);
      drop.translate(
        cupX + Math.cos(dr.ang + 0.04) * (candleR * 1.04),
        yBot - dr.rad * 0.5,
        Math.sin(dr.ang + 0.04) * (candleR * 1.04)
      );
      waxParts.push(drop);
    }

    // Curved braided charred cotton wick rising gracefully from the sunken wax crater
    const wickBaseY = candleBaseY + candleH * 0.91;
    const wickCurve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(cupX, wickBaseY, 0),
      new THREE.Vector3(cupX + 0.0008, wickBaseY + 0.010, 0.0004),
      new THREE.Vector3(cupX + 0.0024, wickBaseY + 0.020, 0.0008),
      new THREE.Vector3(cupX + 0.0045, wickBaseY + 0.026, 0.0012)
    );
    ironParts.push(new THREE.TubeGeometry(wickCurve, lowPoly ? 4 : 8, 0.0023, lowPoly ? 4 : 6, false));
  }

  const ironGeo = mergeStaticGeometries(ironParts);
  const brassGeo = mergeStaticGeometries(brassParts);
  const waxGeo = mergeStaticGeometries(waxParts);
  for (const p of ironParts) p.dispose();
  for (const p of brassParts) p.dispose();
  for (const p of waxParts) p.dispose();

  return {
    ironGeo,
    brassGeo,
    waxGeo,
    flameOffset: { x: cupX + 0.0018, y: 0.250, z: 0.0006 },
  };
}

/**
 * Builds a sculpted 3D teardrop candle flame (`LatheGeometry`, base at `y = 0`, tip at `y = 0.192m`)
 * with smooth vertical `v` UV mapping (`0` = cobalt-blue wick collar -> `1` = glowing amber tip)
 * for live animated instanced flames across all cathedral wall sconces and mezzanine stands.
 */
export function createSculptedTeardropFlameGeometry(lowPoly = false): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0008, 0.0),
    new THREE.Vector2(0.016, 0.013),
    new THREE.Vector2(0.029, 0.038),
    new THREE.Vector2(0.032, 0.066),
    new THREE.Vector2(0.027, 0.098),
    new THREE.Vector2(0.019, 0.128),
    new THREE.Vector2(0.011, 0.156),
    new THREE.Vector2(0.004, 0.178),
    new THREE.Vector2(0.0008, 0.192),
  ];
  const geo = new THREE.LatheGeometry(pts, lowPoly ? 8 : 14);
  geo.computeVertexNormals();
  return geo;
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
  candleFlameOffsets: Array<{
    x: number;
    y: number;
    z: number;
    scale: number;
    haloSx: number;
    haloSy: number;
  }>;
  candleHaloOffsets: Array<{ x: number; y: number; z: number; sx: number; sy: number }>;
} {
  const ironParts: THREE.BufferGeometry[] = [];
  const brassParts: THREE.BufferGeometry[] = [];
  const waxParts: THREE.BufferGeometry[] = [];
  const candleFlameOffsets: Array<{
    x: number;
    y: number;
    z: number;
    scale: number;
    haloSx: number;
    haloSy: number;
  }> = [];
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

  // Hand-dipped organic beeswax pillar lathe template (base y=0, melted crown rim y=1, sunken crater y=0.92)
  const waxLatheProfile = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.024, 0.0),
    new THREE.Vector2(0.0235, 0.22),
    new THREE.Vector2(0.022, 0.58),
    new THREE.Vector2(0.0235, 0.90),
    new THREE.Vector2(0.025, 0.97),
    new THREE.Vector2(0.021, 1.005),
    new THREE.Vector2(0.014, 0.955),
    new THREE.Vector2(0.001, 0.93),
  ];

  const addCandleAssembly = (
    cx: number,
    baseY: number,
    cz: number,
    candleH: number,
    dripSeedAngle: number
  ) => {
    const saucer = new THREE.CylinderGeometry(0.064, 0.028, 0.024, lowPoly ? 6 : 9);
    saucer.translate(cx, baseY + 0.014, cz);
    brassParts.push(saucer);

    const cup = new THREE.CylinderGeometry(0.029, 0.022, 0.050, lowPoly ? 5 : 8);
    cup.translate(cx, baseY + 0.044, cz);
    brassParts.push(cup);

    // Hand-dipped tapered beeswax candle body with melted lip & sunken dish
    const waxStartY = baseY + 0.060;
    const wax = new THREE.LatheGeometry(waxLatheProfile, lowPoly ? 6 : 10);
    wax.scale(1, candleH, 1);
    wax.translate(cx, waxStartY, cz);
    waxParts.push(wax);

    // Sculpted frozen wax drip trails hugging the outer wax pillar for close-up inspection (bird perch!)
    if (!lowPoly) {
      for (let di = 0; di < 2; di++) {
        const da = dripSeedAngle + di * 2.45;
        const dripLen = candleH * (di === 0 ? 0.48 : 0.30);
        const dx = Math.cos(da) * 0.0235;
        const dz = Math.sin(da) * 0.0235;
        const drip = new THREE.CapsuleGeometry(0.0046, Math.max(0.015, dripLen - 0.01), 3, 5);
        drip.translate(cx + dx, waxStartY + candleH - dripLen * 0.5 - 0.006, cz + dz);
        waxParts.push(drip);
      }
    }

    // Tiny charred cotton wick rising cleanly from the melted dish center
    const wickBaseY = waxStartY + candleH * 0.94;
    const wick = new THREE.CylinderGeometry(0.0022, 0.0026, 0.024, 4);
    wick.rotateZ(Math.cos(dripSeedAngle) * 0.14);
    wick.translate(cx, wickBaseY + 0.011, cz);
    ironParts.push(wick);

    // Live instanced teardrop flame anchor sitting directly on the charred wick tip!
    const flameBaseY = waxStartY + candleH + 0.008;
    candleFlameOffsets.push({
      x: cx,
      y: flameBaseY,
      z: cz,
      scale: 0.72,
      haloSx: 0.64,
      haloSy: 0.64,
    });
  };

  const lowCandleStep = lowPoly ? 2 : 1;
  for (let k = 0; k < 16; k += lowCandleStep) {
    const a = (k / 16) * Math.PI * 2;
    const rx = Math.cos(a) * lowerR;
    const rz = Math.sin(a) * lowerR;
    const candleH = 0.21 + (k % 3) * 0.022;
    addCandleAssembly(rx, 0.065, rz, candleH, a + k * 0.73);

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
    addCandleAssembly(rx, upperY + 0.048, rz, 0.19 + (k % 2) * 0.024, a + k * 1.19);

    if (!lowPoly) {
      const midA = a + Math.PI / 8;
      const crest = new THREE.OctahedronGeometry(0.032, 0);
      crest.scale(0.7, 1.5, 0.7);
      crest.translate(Math.cos(midA) * upperR, upperY + 0.082, Math.sin(midA) * upperR);
      brassParts.push(crest);
    }
  }

  // Soft warm collective chandelier core aura (toned cleanly so songbird-on-chandelier views stay crisp!)
  candleHaloOffsets.push({ x: 0, y: 0.28, z: 0, sx: 1.48, sy: 0.94 });

  const ironGeo = mergeStaticGeometries(ironParts);
  const brassGeo = mergeStaticGeometries(brassParts);
  const waxGeo = mergeStaticGeometries(waxParts);

  for (const g of ironParts) g.dispose();
  for (const g of brassParts) g.dispose();
  for (const g of waxParts) g.dispose();

  return { ironGeo, brassGeo, waxGeo, candleFlameOffsets, candleHaloOffsets };
}

export interface GreatHallOakEntranceDoorLeafGeometries {
  /** Primary weathered English oak door planks, bevelled stiles, rails, and (on left leaf) meeting astragal. */
  oakGeo: THREE.BufferGeometry;
  /** Darker carved Gothic lancet/trefoil recessed moulding trim & linenfold panels for rich wood relief. */
  oakTrimGeo: THREE.BufferGeometry;
  /** Hand-forged burnished wrought-iron outer hinge barrels, tapered straps, Gothic C-scrolls, fleur-de-lis finials, and rivets. */
  ironGeo: THREE.BufferGeometry;
  /** Ergonomic sculpted antique-brass octofoil sanctuary rosette, clasp staple, beaded pull ring, and keyhole escutcheon. */
  brassGeo: THREE.BufferGeometry;
}

export interface GreatHallOakEntranceDoorsGeometries {
  leftLeaf: GreatHallOakEntranceDoorLeafGeometries;
  rightLeaf: GreatHallOakEntranceDoorLeafGeometries;
  /** Exact world-space height (m) of the rosette/ring pull grasp center (ergonomic for Odysseus). */
  handleCenterY: number;
  /** Exact leaf-local outer hinge barrel Z/X anchor metadata (`backWallGroup` local coordinates). */
  leftHingePivot: { x: number; y: number; z: number };
  rightHingePivot: { x: number; y: number; z: number };
  /** Heights (m) of the 3 ornate forged wrought-iron strap hinges. */
  hingeHeightsY: readonly [number, number, number];
}

/**
 * Builds museum-grade, outer-jamb-pivoted Great Hall Cathedral Oak Double Entrance Doors
 * (`width = 3.92m` total across both leaves, `y = 0.24 .. 4.91m` seated on `doorPlinth` below `doorTransom`),
 * replacing the old stone center pillar with a carved Gothic oak meeting astragal so both doors can
 * eventually swing wide open into one grand unobstructed entrance!
 *
 * Leaf-local coordinates:
 *   • Origin `(0, 0, 0)` sits dead-center on each leaf's outer forged-iron hinge knuckle (`x = ±1.96m, z = -0.17m` in `backWallGroup`).
 *   • Front face looks along `-Z` straight into the Great Hall nave.
 *   • Left leaf extends `+X` (`0 .. +1.955m`); Right leaf extends `-X` (`-1.955 .. 0m`).
 */
export function createGreatHallOakEntranceDoorGeometries(
  lowPoly = false
): GreatHallOakEntranceDoorsGeometries {
  const LEAF_W = 1.955; // Spans |x| = 1.960 .. 0.005 (clean 1cm center shadow seam covered by oak astragal!)
  const BASE_Y = 0.04; // Seated cleanly atop a walkable 4cm chamfered limestone threshold sill!
  const TOP_Y = 4.91; // Seated cleanly beneath `doorTransom` (`y = 4.91m`)
  const LEAF_H = TOP_Y - BASE_Y; // 4.87m
  const CORE_D = 0.16; // Solid oak core slab `z = 0.00 .. +0.16` (interior face `z = 0.00`, exterior face `z = +0.16`)
  const OAK_UV = 0.44;
  const HINGE_YS: readonly [number, number, number] = [0.78, 2.27, 4.18];
  const HANDLE_Y = 1.24; // Ergonomic hand/forearm grasp height for ~1.82m Odysseus (ring bottom ~1.07m)
  const HANDLE_U = 1.68; // Centered on the inner meeting stile (`world |x| = 0.28m`)

  const buildCanonicalLeftParts = (includeAstragal: boolean, includeKeyhole: boolean) => {
    const oakCoreParts: THREE.BufferGeometry[] = [];
    const oakParts: THREE.BufferGeometry[] = [];
    const oakTrimParts: THREE.BufferGeometry[] = [];
    const ironParts: THREE.BufferGeometry[] = [];
    const brassParts: THREE.BufferGeometry[] = [];

    const pushOakBox = (
      x0: number,
      x1: number,
      y0: number,
      y1: number,
      zFront: number,
      zBack: number,
      target: THREE.BufferGeometry[] = oakParts
    ) => {
      const w = x1 - x0;
      const h = y1 - y0;
      const d = zBack - zFront;
      const g = applyMetricBoxUvs(new THREE.BoxGeometry(w, h, d), OAK_UV);
      g.translate((x0 + x1) * 0.5, (y0 + y1) * 0.5, (zFront + zBack) * 0.5);
      target.push(g);
    };

    // 1. Solid Core English Oak Plank Leaf (`u = 0.00 .. 1.955`, `y = 0.04 .. 4.91`, `z = 0.00 .. +0.16`)
    pushOakBox(0, LEAF_W, BASE_Y, TOP_Y, 0.0, CORE_D, oakCoreParts);

    // 2. Sculpted Chamfered Stiles & Rails framing 2 soaring vertical Gothic cathedral bays (`z = -0.036 .. +0.004`)
    // Outer hinge stile (`0.00 .. 0.22`), center vertical mullion stile (`0.84 .. 0.98`), wide inner lock stile (`1.56 .. 1.955`)
    pushOakBox(0.0, 0.22, BASE_Y, TOP_Y, -0.036, 0.004, oakParts);
    pushOakBox(0.84, 0.98, 0.60, 4.66, -0.034, 0.004, oakParts);
    pushOakBox(1.56, LEAF_W, BASE_Y, TOP_Y, -0.036, 0.004, oakParts);

    // Heavy stepped bottom kick-plinth (`0.24 .. 0.60`) + sloped oak weather-cap (`0.60 .. 0.65`)
    pushOakBox(0.0, LEAF_W, BASE_Y, 0.60, -0.044, 0.004, oakTrimParts);
    pushOakBox(0.0, LEAF_W, 0.60, 0.645, -0.038, 0.004, oakTrimParts);
    // Horizontal cross-ledges carrying the 3 ornate wrought-iron strap hinges + top frieze rail
    pushOakBox(0.22, 1.56, 0.68, 0.88, -0.034, 0.004, oakParts); // Lower hinge ledge (`y = 0.78`)
    pushOakBox(0.22, 1.56, 2.16, 2.38, -0.034, 0.004, oakParts); // Middle lock rail (`y = 2.27`)
    pushOakBox(0.22, 1.56, 4.07, 4.29, -0.034, 0.004, oakParts); // Upper hinge ledge (`y = 4.18`)
    pushOakBox(0.0, LEAF_W, 4.66, TOP_Y, -0.038, 0.004, oakParts); // Top frieze rail

    // Subtle dark-oak bevelled inner frame mouldings & crisp vertical linenfold ribs tucked flush into every bay
    const bayIntervals: Array<[number, number]> = [
      [0.215, 0.845],
      [0.975, 1.565],
    ];
    const buildCarvedOakGothicPanel = (
      x0: number,
      x1: number,
      y0: number,
      y1: number,
      isQuatrefoil = false
    ) => {
      const cx = (x0 + x1) * 0.5;
      const hw = (x1 - x0) * 0.5;
      const h = y1 - y0;
      const frame = new THREE.Shape();
      frame.moveTo(x0, y0);
      frame.lineTo(x1, y0);
      frame.lineTo(x1, y1);
      frame.lineTo(x0, y1);
      frame.closePath();

      if (isQuatrefoil) {
        const qr = Math.min(hw * 0.60, h * 0.36);
        frame.holes.push(buildPointedQuatrefoilPath(cx, (y0 + y1) * 0.5, qr, qr * 0.92));
      } else {
        const inHw = Math.max(0.10, hw - 0.085);
        const inBot = y0 + 0.085;
        const inApex = y1 - 0.085;
        const inSpring = inBot + (inApex - inBot) * 0.64;
        frame.holes.push(buildCuspedTrefoilPath(cx, inHw, inBot, inSpring, inApex));
      }

      const panelGeo = applyCardinalBoxStoneUvs(
        new THREE.ExtrudeGeometry(frame, {
          depth: 0.024,
          bevelEnabled: !lowPoly,
          bevelSegments: 1,
          steps: 1,
          bevelSize: 0.008,
          bevelThickness: 0.008,
          curveSegments: lowPoly ? 5 : 10,
        }),
        OAK_UV
      );
      panelGeo.translate(0, 0, -0.024);
      oakTrimParts.push(panelGeo);

      // Clean carved vertical oak linenfold flutes recessed inside each pointed Gothic panel (zero grazing-angle speckle!)
      if (!isQuatrefoil && !lowPoly) {
        const ribY0 = y0 + 0.13;
        const ribY1 = y0 + h * 0.56;
        for (const frac of [-0.36, 0, 0.36]) {
          const rx = cx + frac * (hw - 0.10);
          pushOakBox(rx - 0.015, rx + 0.015, ribY0, ribY1, -0.014, 0.002, oakTrimParts);
        }
      }
    };

    for (const [bx0, bx1] of bayIntervals) {
      // Lower lancet bay (`0.88 .. 2.16`, 1.28m tall, tucked flush into stiles & rails)
      buildCarvedOakGothicPanel(bx0, bx1, 0.875, 2.165, false);
      // Tall upper cathedral lancet bay (`2.38 .. 4.07`, 1.69m tall)
      buildCarvedOakGothicPanel(bx0, bx1, 2.375, 4.075, false);
      // Crown quatrefoil frieze panel (`4.29 .. 4.66`, 0.37m tall)
      buildCarvedOakGothicPanel(bx0, bx1, 4.285, 4.665, true);
    }

    // 3. Flush Carved Gothic Oak Meeting Reed on the interior face (`x <= LEAF_W`, zero overhang across center
    //    so the active Left leaf swings cleanly outward `+Z` without grazing the closed Right leaf!).
    //    The overlapping weather-seal astragal is added strictly on the exterior `+Z` face below after mirroring!
    {
      const rx = LEAF_W - 0.046;
      const reedH = LEAF_H - 0.44;
      const reed = applyMetricCylinderUvs(
        new THREE.CylinderGeometry(0.024, 0.026, reedH, lowPoly ? 6 : 10),
        OAK_UV
      );
      reed.translate(rx, BASE_Y + 0.22 + reedH * 0.5, -0.048);
      const reedPlinth = applyMetricBoxUvs(new THREE.BoxGeometry(0.068, 0.22, 0.066), OAK_UV);
      reedPlinth.translate(LEAF_W - 0.046, BASE_Y + 0.11, -0.034);
      const reedCap = applyMetricCylinderUvs(
        new THREE.CylinderGeometry(0.038, 0.026, 0.18, lowPoly ? 6 : 10),
        OAK_UV
      );
      reedCap.translate(rx, TOP_Y - 0.15, -0.048);
      oakTrimParts.push(reed, reedPlinth, reedCap);
    }

    // 4. Three Hand-Forged Ornate Gothic Wrought-Iron Strap Hinges (`y = 0.78, 2.27, 4.18m`)
    // Anchored to real vertical outer hinge barrels at `x = 0.00` (`world |x| = 1.96m`), sweeping across the oak
    // ledges with tapering bevelled straps, symmetrical Gothic C-scroll tendrils, fleur-de-lis finials, & domed rivets!
    const zIronFront = -0.056; // Cleanly proud of `-0.036` oak stiles & rails (ZERO Z-fighting!)
    const rivetSegs = lowPoly ? 5 : 8;
    const pushRivet = (rx: number, ry: number, rz: number, r = 0.013) => {
      const stud = new THREE.SphereGeometry(r, rivetSegs, Math.max(4, Math.floor(rivetSegs * 0.6)));
      stud.scale(1, 1, 0.62);
      stud.translate(rx, ry, rz);
      ironParts.push(stud);
    };

    for (const hy of HINGE_YS) {
      // A. Outer Vertical Hinge Barrel / Pintle Knuckle seated against the outer stone jamb (`x = 0.00`)
      const barrel = new THREE.CylinderGeometry(0.034, 0.034, 0.23, lowPoly ? 7 : 12);
      barrel.translate(0.0, hy, -0.036);
      const gudgeon = new THREE.BoxGeometry(0.12, 0.075, 0.055);
      gudgeon.translate(-0.04, hy, -0.034);
      ironParts.push(barrel, gudgeon);
      for (const ks of [-1, 1] as const) {
        const collar = new THREE.CylinderGeometry(0.044, 0.044, 0.024, lowPoly ? 7 : 10);
        collar.translate(0.0, hy + ks * 0.118, -0.036);
        const knop = new THREE.SphereGeometry(0.032, lowPoly ? 6 : 9, 6);
        knop.scale(1, 1.35, 1);
        knop.translate(0.0, hy + ks * 0.155, -0.036);
        ironParts.push(collar, knop);
      }

      // B. Tapered Bevelled Main Forged Strap (`x = 0.01 .. 1.32m`, height `0.092m -> 0.046m`) + Pointed Fleur-de-Lis Terminal (`1.28 .. 1.48m`)
      const strapShape = new THREE.Shape();
      strapShape.moveTo(0.01, hy - 0.048);
      strapShape.lineTo(0.24, hy - 0.044);
      strapShape.lineTo(0.86, hy - 0.031);
      strapShape.lineTo(1.26, hy - 0.023);
      // Lower scrolled barb of fleur-de-lis spear finial
      strapShape.quadraticCurveTo(1.30, hy - 0.068, 1.24, hy - 0.094);
      strapShape.quadraticCurveTo(1.34, hy - 0.088, 1.37, hy - 0.032);
      // Central Gothic spearhead tip
      strapShape.quadraticCurveTo(1.43, hy - 0.020, 1.49, hy);
      strapShape.quadraticCurveTo(1.43, hy + 0.020, 1.37, hy + 0.032);
      // Upper scrolled barb of fleur-de-lis spear finial
      strapShape.quadraticCurveTo(1.34, hy + 0.088, 1.24, hy + 0.094);
      strapShape.quadraticCurveTo(1.30, hy + 0.068, 1.26, hy + 0.023);
      strapShape.lineTo(0.86, hy + 0.031);
      strapShape.lineTo(0.24, hy + 0.044);
      strapShape.lineTo(0.01, hy + 0.048);
      strapShape.closePath();

      const strapGeo = new THREE.ExtrudeGeometry(strapShape, {
        depth: 0.016,
        bevelEnabled: !lowPoly,
        bevelSegments: 1,
        steps: 1,
        bevelSize: 0.0045,
        bevelThickness: 0.0045,
        curveSegments: lowPoly ? 5 : 10,
      });
      strapGeo.translate(0, 0, zIronFront);
      ironParts.push(strapGeo);

      // C. Symmetrical Forged Gothic C-Scroll Foliate Tendrils branching cleanly above & below the main strap
      const scrollTubular = lowPoly ? 8 : 16;
      const scrollRadSegs = lowPoly ? 5 : 7;
      for (const vs of [-1, 1] as const) {
        // Primary grand Gothic C-scroll springing near hinge base (`x = 0.22 .. 0.62`, sweeping `±0.19m`!)
        const primaryScroll = new THREE.CubicBezierCurve3(
          new THREE.Vector3(0.22, hy + vs * 0.034, zIronFront + 0.008),
          new THREE.Vector3(0.46, hy + vs * 0.042, zIronFront + 0.008),
          new THREE.Vector3(0.66, hy + vs * 0.215, zIronFront + 0.008),
          new THREE.Vector3(0.44, hy + vs * 0.205, zIronFront + 0.008)
        );
        const primaryVolute = new THREE.CubicBezierCurve3(
          new THREE.Vector3(0.44, hy + vs * 0.205, zIronFront + 0.008),
          new THREE.Vector3(0.35, hy + vs * 0.196, zIronFront + 0.008),
          new THREE.Vector3(0.36, hy + vs * 0.125, zIronFront + 0.008),
          new THREE.Vector3(0.44, hy + vs * 0.142, zIronFront + 0.008)
        );
        ironParts.push(
          new THREE.TubeGeometry(primaryScroll, scrollTubular, 0.0155, scrollRadSegs, false),
          new THREE.TubeGeometry(primaryVolute, Math.max(6, scrollTubular - 4), 0.012, scrollRadSegs, false)
        );
        pushRivet(0.44, hy + vs * 0.142, zIronFront + 0.002, 0.016);

        // Secondary mid-strap counter-curled tendril (`x = 0.72 .. 1.08`, sweeping `±0.13m`)
        const secScroll = new THREE.CubicBezierCurve3(
          new THREE.Vector3(0.72, hy + vs * 0.026, zIronFront + 0.008),
          new THREE.Vector3(0.92, hy + vs * 0.030, zIronFront + 0.008),
          new THREE.Vector3(1.10, hy + vs * 0.145, zIronFront + 0.008),
          new THREE.Vector3(0.94, hy + vs * 0.136, zIronFront + 0.008)
        );
        ironParts.push(new THREE.TubeGeometry(secScroll, Math.max(6, scrollTubular - 2), 0.0125, scrollRadSegs, false));
        pushRivet(0.94, hy + vs * 0.136, zIronFront + 0.002, 0.013);
      }

      // D. Forged Domed Iron Rivet Studs spaced down the strap centerline + decorative iron collar bands
      for (const rx of [0.14, 0.34, 0.56, 0.78, 0.98, 1.18, 1.34]) {
        pushRivet(rx, hy, zIronFront - 0.002, 0.0135);
      }
      // Accent iron nail-head studs along the outer hinge stile above/below each hinge
      if (!lowPoly) {
        pushRivet(0.11, hy - 0.12, -0.042, 0.012);
        pushRivet(0.11, hy + 0.12, -0.042, 0.012);
      }
    }

    // Perimeter forged iron nail-head studs along the bottom kick-plinth & top frieze rail for handcrafted heft
    if (!lowPoly) {
      for (const sx of [0.16, 0.52, 0.91, 1.28, 1.66]) {
        pushRivet(sx, 0.42, -0.048, 0.013);
        pushRivet(sx, 4.78, -0.042, 0.013);
      }
    }

    // 5. Ergonomic Sculpted Antique-Brass Cathedral Sanctuary Ring Pull (`u = 1.68`, `y = 1.24m`, hand grasp height!)
    {
      const zBrassBase = -0.040; // Cleanly proud of `-0.036` inner oak stile
      // A. Octofoil Scalloped Gothic Rosette Backplate (`r = 0.108m`)
      const roseShape = new THREE.Shape();
      const roseSegs = lowPoly ? 32 : 64;
      for (let i = 0; i <= roseSegs; i++) {
        const a = (i / roseSegs) * Math.PI * 2;
        const r = 0.096 + 0.015 * Math.cos(8 * a);
        const px = HANDLE_U + Math.cos(a) * r;
        const py = HANDLE_Y + Math.sin(a) * r;
        if (i === 0) roseShape.moveTo(px, py);
        else roseShape.lineTo(px, py);
      }
      roseShape.closePath();

      const roseGeo = new THREE.ExtrudeGeometry(roseShape, {
        depth: 0.018,
        bevelEnabled: !lowPoly,
        bevelSegments: 1,
        steps: 1,
        bevelSize: 0.005,
        bevelThickness: 0.005,
      });
      roseGeo.translate(0, 0, zBrassBase - 0.018);
      brassParts.push(roseGeo);

      // Inner moulded brass boss ring + 8 perimeter decorative brass studs
      const innerBoss = new THREE.CylinderGeometry(0.056, 0.068, 0.022, lowPoly ? 10 : 16);
      innerBoss.rotateX(Math.PI * 0.5);
      innerBoss.translate(HANDLE_U, HANDLE_Y, zBrassBase - 0.026);
      const centerDome = new THREE.SphereGeometry(0.038, lowPoly ? 8 : 12, 8);
      centerDome.scale(1, 1, 0.65);
      centerDome.translate(HANDLE_U, HANDLE_Y, zBrassBase - 0.036);
      brassParts.push(innerBoss, centerDome);

      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const bStud = new THREE.SphereGeometry(0.009, 6, 5);
        bStud.scale(1, 1, 0.6);
        bStud.translate(
          HANDLE_U + Math.cos(a) * 0.088,
          HANDLE_Y + Math.sin(a) * 0.088,
          zBrassBase - 0.020
        );
        brassParts.push(bStud);
      }

      // B. Sculpted Brass Clasp Loop physically holding the top of the sanctuary pull ring!
      const claspCurve = new THREE.CubicBezierCurve3(
        new THREE.Vector3(HANDLE_U, HANDLE_Y + 0.024, zBrassBase - 0.032),
        new THREE.Vector3(HANDLE_U, HANDLE_Y + 0.028, zBrassBase - 0.076),
        new THREE.Vector3(HANDLE_U, HANDLE_Y - 0.028, zBrassBase - 0.076),
        new THREE.Vector3(HANDLE_U, HANDLE_Y - 0.024, zBrassBase - 0.032)
      );
      brassParts.push(new THREE.TubeGeometry(claspCurve, lowPoly ? 8 : 14, 0.013, lowPoly ? 6 : 8, false));

      // C. Heavy Beaded Antique-Brass Sanctuary Pull Ring hanging cleanly from the clasp (`y = 1.07 .. 1.24m`)
      const ringR = 0.084;
      const ringCenterY = HANDLE_Y - ringR; // 1.156m (top of ring passes straight through the clasp at `HANDLE_Y`!)
      const ringZ = zBrassBase - 0.062;
      const pullRing = new THREE.TorusGeometry(ringR, 0.0165, lowPoly ? 7 : 12, lowPoly ? 16 : 28);
      pullRing.translate(HANDLE_U, ringCenterY, ringZ);
      brassParts.push(pullRing);

      // Decorative sculpted brass collar beads around the ring + teardrop bottom knop
      for (const deg of [-90, 0, 180]) {
        const rad = (deg * Math.PI) / 180;
        const bead = new THREE.SphereGeometry(deg === -90 ? 0.024 : 0.021, lowPoly ? 6 : 10, 8);
        bead.translate(HANDLE_U + Math.cos(rad) * ringR, ringCenterY + Math.sin(rad) * ringR, ringZ);
        brassParts.push(bead);
      }
      const bottomKnop = new THREE.ConeGeometry(0.017, 0.036, lowPoly ? 6 : 8);
      bottomKnop.rotateX(Math.PI);
      bottomKnop.translate(HANDLE_U, ringCenterY - ringR - 0.028, ringZ);
      brassParts.push(bottomKnop);

      // D. Pointed-Gothic Keyhole Escutcheon Plate (mounted on Right leaf directly below the ring pull!)
      if (includeKeyhole) {
        const keyY = 0.96;
        const escShape = new THREE.Shape();
        escShape.moveTo(HANDLE_U, keyY + 0.095);
        escShape.quadraticCurveTo(HANDLE_U + 0.036, keyY + 0.055, HANDLE_U + 0.038, keyY - 0.010);
        escShape.quadraticCurveTo(HANDLE_U + 0.032, keyY - 0.065, HANDLE_U, keyY - 0.095);
        escShape.quadraticCurveTo(HANDLE_U - 0.032, keyY - 0.065, HANDLE_U - 0.038, keyY - 0.010);
        escShape.quadraticCurveTo(HANDLE_U - 0.036, keyY + 0.055, HANDLE_U, keyY + 0.095);
        escShape.closePath();

        const escGeo = new THREE.ExtrudeGeometry(escShape, {
          depth: 0.012,
          bevelEnabled: !lowPoly,
          bevelSegments: 1,
          steps: 1,
          bevelSize: 0.003,
          bevelThickness: 0.003,
        });
        escGeo.translate(0, 0, zBrassBase - 0.012);
        brassParts.push(escGeo);

        // Dark recessed wrought-iron keyhole silhouette proud 2mm of the brass escutcheon
        const keyCircle = new THREE.CylinderGeometry(0.011, 0.011, 0.006, 8);
        keyCircle.rotateX(Math.PI * 0.5);
        keyCircle.translate(HANDLE_U, keyY + 0.016, zBrassBase - 0.015);
        const keySlot = new THREE.BoxGeometry(0.011, 0.038, 0.006);
        keySlot.translate(HANDLE_U, keyY - 0.008, zBrassBase - 0.015);
        ironParts.push(keyCircle, keySlot);
      }
    }

    // 6. Mirror all interior `-Z` oak relief, ornate forged-iron strap hinges, and brass sanctuary ring pulls
    //    cleanly onto the exterior `+Z` face (`z = CORE_D ..`) so both sides look museum-grade from inside AND courtyard!
    const mirrorReliefToExterior = (parts: THREE.BufferGeometry[]) => {
      const count = parts.length;
      for (let i = 0; i < count; i++) {
        const ext = parts[i].clone();
        ext.scale(1, 1, -1);
        ext.translate(0, 0, CORE_D);
        flipTriangleWinding(ext);
        parts.push(ext);
      }
    };
    mirrorReliefToExterior(oakParts);
    mirrorReliefToExterior(oakTrimParts);
    mirrorReliefToExterior(ironParts);
    mirrorReliefToExterior(brassParts);

    // 7. Exterior Carved Gothic Oak Weather-Seal Astragal on Left leaf (`+Z` face, `z = CORE_D..CORE_D+0.054`):
    //    Overlaps the 1cm seam (`x = LEAF_W + 0.005 ± 0.064`) while swinging OUTWARD (`+Z`) with ZERO collision!
    if (includeAstragal) {
      const ax = LEAF_W + 0.005;
      pushOakBox(ax - 0.064, ax + 0.064, BASE_Y, TOP_Y, CORE_D - 0.002, CORE_D + 0.052, oakTrimParts);
      const reedH = LEAF_H - 0.44;
      const reed = applyMetricCylinderUvs(
        new THREE.CylinderGeometry(0.026, 0.028, reedH, lowPoly ? 6 : 10),
        OAK_UV
      );
      reed.translate(ax, BASE_Y + 0.22 + reedH * 0.5, CORE_D + 0.054);
      const reedPlinth = applyMetricBoxUvs(new THREE.BoxGeometry(0.145, 0.22, 0.072), OAK_UV);
      reedPlinth.translate(ax, BASE_Y + 0.11, CORE_D + 0.036);
      const reedCap = applyMetricCylinderUvs(
        new THREE.CylinderGeometry(0.058, 0.028, 0.18, lowPoly ? 6 : 10),
        OAK_UV
      );
      reedCap.translate(ax, TOP_Y - 0.15, CORE_D + 0.054);
      const reedAbacus = applyMetricBoxUvs(new THREE.BoxGeometry(0.150, 0.065, 0.078), OAK_UV);
      reedAbacus.translate(ax, TOP_Y - 0.035, CORE_D + 0.039);
      oakTrimParts.push(reed, reedPlinth, reedCap, reedAbacus);
    }

    const allOakParts = [...oakCoreParts, ...oakParts];
    const oakGeo = mergeStaticGeometries(allOakParts);
    const oakTrimGeo = mergeStaticGeometries(oakTrimParts);
    const ironGeo = mergeStaticGeometries(ironParts);
    const brassGeo = mergeStaticGeometries(brassParts);
    for (const p of allOakParts) p.dispose();
    for (const p of oakTrimParts) p.dispose();
    for (const p of ironParts) p.dispose();
    for (const p of brassParts) p.dispose();
    return { oakGeo, oakTrimGeo, ironGeo, brassGeo };
  };

  const leftLeaf = buildCanonicalLeftParts(true, false);
  const rightRaw = buildCanonicalLeftParts(false, true);
  // Mirror canonical leaf across X (`0 .. -1.955`) and flip triangle winding so Right leaf normals face strictly outward!
  for (const g of [rightRaw.oakGeo, rightRaw.oakTrimGeo, rightRaw.ironGeo, rightRaw.brassGeo]) {
    g.scale(-1, 1, 1);
    flipTriangleWinding(g);
  }

  return {
    leftLeaf,
    rightLeaf: rightRaw,
    handleCenterY: HANDLE_Y,
    leftHingePivot: { x: -1.96, y: 0, z: -0.17 },
    rightHingePivot: { x: 1.96, y: 0, z: -0.17 },
    hingeHeightsY: HINGE_YS,
  };
}

/**
 * Builds the carved South Entrance Westwork wall (`backWallGroup` local `z = -0.075 .. +0.525m`, world `z = 3.525 .. 4.125m`)
 * with BOTH a true open walk-through cathedral doorway (`|x| <= 1.96m, y = 0..4.94m`) AND a true circular
 * two-sided Rose Window cutout (`center = (0, 14.45m), r = 2.70m`), topped with the exact pitched nave roof gable!
 */
export function createCarvedBackEntranceWallGeometry(lowPoly = false): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  // Outer contour traces cleanly UP-and-OVER the open 3.92m × 4.94m doorway (zero degenerate bottom hole bridges!)
  shape.moveTo(-8.40, 0);
  shape.lineTo(-1.96, 0);
  shape.lineTo(-1.96, 4.94);
  shape.lineTo(1.96, 4.94);
  shape.lineTo(1.96, 0);
  shape.lineTo(8.40, 0);
  shape.lineTo(8.40, 13.65);
  shape.lineTo(7.62, 16.35);
  shape.lineTo(0, 24.35);
  shape.lineTo(-7.62, 16.35);
  shape.lineTo(-8.40, 13.65);
  shape.closePath();

  // Real circular opening for the two-sided 5.44m Cathedral Rose Window (`y = 14.45m, r = 2.70m`)
  const roseHole = new THREE.Path();
  roseHole.absarc(0, 14.45, 2.70, 0, Math.PI * 2, true);
  shape.holes.push(roseHole);

  const wallGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.60,
    bevelEnabled: false,
    steps: 1,
    curveSegments: lowPoly ? 20 : 40,
  });
  wallGeo.translate(0, 0, -0.075);
  return applyCardinalBoxStoneUvs(wallGeo, STONE_TILES_PER_METER);
}

/**
 * Builds the gabled North Far Apse end wall (`endWallGroup` local `z = -0.60 .. +0.02m`, world `z = -35.40 .. -34.78m`)
 * matching the pitched nave roof profile 1-to-1 AND carving out all 3 exact Far Apse Stained-Glass Lancet windows
 * so walking around to the North Apse Orchard reveals the real exterior stained-glass apse!
 */
export function createCarvedNorthApseWallGeometry(lowPoly = false): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-8.40, 0);
  shape.lineTo(8.40, 0);
  shape.lineTo(8.40, 13.65);
  shape.lineTo(7.62, 16.35);
  shape.lineTo(0, 24.35);
  shape.lineTo(-7.62, 16.35);
  shape.lineTo(-8.40, 13.65);
  shape.closePath();

  const apseOpenings: readonly TriforiumOpeningSpec[] = [
    { cx: -2.42, halfW: 0.72, baseY: 7.78, springY: 12.65, apexY: 14.46 },
    { cx: 0.0, halfW: 0.90, baseY: 7.78, springY: 13.72, apexY: 16.00 },
    { cx: 2.42, halfW: 0.72, baseY: 7.78, springY: 12.65, apexY: 14.46 },
  ];
  for (const op of apseOpenings) {
    const hole = new THREE.Path();
    const rise = op.apexY - op.springY;
    hole.moveTo(op.cx - op.halfW, op.baseY);
    hole.lineTo(op.cx + op.halfW, op.baseY);
    hole.lineTo(op.cx + op.halfW, op.springY);
    hole.quadraticCurveTo(op.cx + op.halfW * 0.80, op.springY + rise * 0.66, op.cx, op.apexY);
    hole.quadraticCurveTo(op.cx - op.halfW * 0.80, op.springY + rise * 0.66, op.cx - op.halfW, op.springY);
    hole.closePath();
    shape.holes.push(hole);
  }

  const wallGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.62,
    bevelEnabled: false,
    steps: 1,
    curveSegments: lowPoly ? 12 : 24,
  });
  wallGeo.translate(0, 0, -0.60);
  return applyCardinalBoxStoneUvs(wallGeo, STONE_TILES_PER_METER);
}

