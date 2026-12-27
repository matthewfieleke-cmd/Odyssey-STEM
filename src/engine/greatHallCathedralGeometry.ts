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
 * Five deeply recessed High-Gothic Triforium Gallery arches aligned cleanly along a unified
 * horizontal gallery sill (`y = 7.64m`, directly above the `7.44m` arcade string-course and
 * strictly clear of the `7.15m` portal crown), each subdivided into twin pointed Gothic sub-lancets.
 */
export const TRIFORIUM_GALLERY_OPENINGS: readonly TriforiumOpeningSpec[] = [
  { cx: -3.40, halfW: 0.56, baseY: 7.64, springY: 9.42, apexY: 10.28 },
  { cx: -1.70, halfW: 0.56, baseY: 7.64, springY: 9.42, apexY: 10.28 },
  { cx: 0.0, halfW: 0.58, baseY: 7.64, springY: 9.48, apexY: 10.36 },
  { cx: 1.70, halfW: 0.56, baseY: 7.64, springY: 9.42, apexY: 10.28 },
  { cx: 3.40, halfW: 0.56, baseY: 7.64, springY: 9.42, apexY: 10.28 },
] as const;

/**
 * Shared pointed-lancet geometry specs for the 3 clerestory windows above each bay's triforium cornice,
 * so the 3D stone mullions and pointed stained-glass planes align 1-to-1 with zero gaps or flat circles.
 */
export const CLERESTORY_LANCET_SPECS: readonly TriforiumOpeningSpec[] = [
  { cx: -2.28, halfW: 0.58, baseY: 10.82, springY: 12.02, apexY: 12.78 },
  { cx: 0.0, halfW: 0.66, baseY: 10.82, springY: 12.28, apexY: 13.18 },
  { cx: 2.28, halfW: 0.58, baseY: 10.82, springY: 12.02, apexY: 12.78 },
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
 * Builds the refined High-Gothic archway, spandrel blind-lancets, bifurcated 5-bay triforium gallery,
 * pier-to-pier string-courses, cleanly anchored clerestory wall-arch (`formeret`), and pointed
 * clerestory lancet frames for one 10.8m bay (`x in [-5.4 .. +5.4]`, `y in [0 .. 13.75m]`, outward `+Z`).
 *
 * Strictly zero decorative circles, zero stretched collage textures, and zero floating rib ends.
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

  // 1. Four-Order Slender High-Gothic Portal Archivolts & Compound Jamb Colonnettes
  //    Outer archivolt crown (`7.42m`) kisses cleanly beneath the `7.50m` triforium string-course.
  const orders = [
    { halfW: 2.03, springY: 4.68, apexY: 7.20, tubeR: 0.068, zOff: 0.068 },
    { halfW: 2.14, springY: 4.70, apexY: 7.28, tubeR: 0.074, zOff: 0.118 },
    { halfW: 2.26, springY: 4.72, apexY: 7.36, tubeR: 0.080, zOff: 0.168 },
    { halfW: 2.39, springY: 4.74, apexY: 7.44, tubeR: 0.086, zOff: 0.218 },
  ];

  const shaftRadialSegs = lowPoly ? 6 : 10;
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
          const annulet = new THREE.TorusGeometry(ord.tubeR * 1.04, 0.022, 6, 12);
          annulet.rotateX(Math.PI * 0.5);
          annulet.translate(sx * ord.halfW, ay, ord.zOff);
          stoneParts.push(annulet);
        }
      }

      // Smooth turned necking & flaring Gothic jamb capital + crisp abacus
      const cap = new THREE.CylinderGeometry(ord.tubeR * 1.54, ord.tubeR * 0.88, 0.26, shaftRadialSegs);
      cap.translate(sx * ord.halfW, ord.springY - 0.02, ord.zOff);
      stoneParts.push(cap);

      const abacus = new THREE.BoxGeometry(ord.tubeR * 2.6, 0.075, ord.tubeR * 2.2);
      abacus.translate(sx * ord.halfW, ord.springY + 0.13, ord.zOff);
      stoneParts.push(abacus);

      const archCurve = createRoundedGothicArchCurve3(sx, ord.halfW, ord.springY, ord.apexY, ord.zOff);
      stoneParts.push(
        new THREE.TubeGeometry(archCurve, lowPoly ? 10 : 24, ord.tubeR, lowPoly ? 5 : 8, false)
      );
    }

    // Subtle recessed cavetto shadow mouldings between nested archivolts
    if (oi === 0 || (!lowPoly && oi === 2)) {
      for (const sx of [-1, 1] as const) {
        const grooveCurve = createRoundedGothicArchCurve3(
          sx,
          ord.halfW + 0.06,
          ord.springY + 0.02,
          ord.apexY + 0.05,
          ord.zOff - 0.015
        );
        warmRecessParts.push(
          new THREE.TubeGeometry(grooveCurve, lowPoly ? 8 : 18, 0.044, lowPoly ? 4 : 6, false)
        );
      }
    }
  }

  // 2. Sculpted Spandrel Blind Pointed Lancet Arcading flanking the portal shoulders (ZERO circles!)
  //    Clean architectural recessed Gothic stone blind niches bridging `|x| = 2.45 .. 4.76m`, `y = 4.74 .. 7.36m`
  for (const sx of [-1, 1] as const) {
    // Crisp springline impost moulding running cleanly from outer portal jamb into the compound pier
    const impostMain = new THREE.BoxGeometry(2.74, 0.13, 0.20);
    impostMain.translate(sx * 3.82, 4.72, 0.10);
    stoneParts.push(impostMain);

    const impostLower = new THREE.BoxGeometry(2.70, 0.07, 0.13);
    impostLower.translate(sx * 3.82, 4.62, 0.065);
    stoneParts.push(impostLower);

    if (!lowPoly) {
      for (const cxAbs of [3.14, 4.18]) {
        const cx = sx * cxAbs;
        const hw = 0.40;
        const baseY = 4.80;
        const springY = 6.32;
        const apexY = 7.12;

        // Subtle recessed warm-limestone blind niche backing
        const nicheShape = new THREE.Shape();
        tracePointedTriforiumOpeningPath(nicheShape, { cx, halfW: hw, baseY, springY, apexY });
        const nicheGeo = new THREE.ShapeGeometry(nicheShape, 10);
        nicheGeo.translate(0, 0, 0.022);
        warmRecessParts.push(nicheGeo);

        // Slender sculpted colonnette jambs + pointed blind hood moulding
        const colH = springY - baseY;
        for (const side of [-1, 1] as const) {
          const jamb = new THREE.CylinderGeometry(0.040, 0.046, colH, 7);
          jamb.translate(cx + side * hw, baseY + colH * 0.5, 0.068);
          stoneParts.push(jamb);

          const hood = new THREE.QuadraticBezierCurve3(
            new THREE.Vector3(cx + side * hw, springY, 0.072),
            new THREE.Vector3(cx + side * hw * 0.62, springY + (apexY - springY) * 0.72, 0.072),
            new THREE.Vector3(cx, apexY + 0.03, 0.072)
          );
          stoneParts.push(new THREE.TubeGeometry(hood, 8, 0.046, 6, false));
        }
      }
    }
  }

  // 3. Full Pier-to-Pier Moulded Horizontal String-Courses (Triforium Sill `7.52m` & Upper Cornice `10.66m`)
  //    Span `10.56m` (`±5.28m`) so every cornice terminates seamlessly INSIDE the flanking compound piers!
  for (const cy of [7.52, 10.66]) {
    const corniceTop = new THREE.BoxGeometry(10.56, 0.14, 0.28);
    corniceTop.translate(0, cy + 0.04, 0.14);
    stoneParts.push(corniceTop);

    const corniceBed = new THREE.BoxGeometry(10.52, 0.09, 0.18);
    corniceBed.translate(0, cy - 0.06, 0.09);
    stoneParts.push(corniceBed);
  }

  // 4. Unified Five-Bay Bifurcated High-Gothic Triforium Gallery (`y = 7.64 .. 10.36m`)
  //    Deep shadowed stone passage behind each opening + slender central colonnette splitting each
  //    bay into twin delicate pointed Gothic sub-lancets (NO pitch-black paper cutouts!).
  for (const op of TRIFORIUM_GALLERY_OPENINGS) {
    const alcoveH = op.apexY - op.baseY + 0.30;
    const alcoveW = op.halfW * 2 + 0.28;
    const galleryBack = new THREE.BoxGeometry(alcoveW, alcoveH, 0.12);
    galleryBack.translate(op.cx, op.baseY + alcoveH * 0.5 - 0.10, -0.58);
    darkGalleryBackParts.push(galleryBack);

    const galleryFloor = new THREE.BoxGeometry(alcoveW, 0.12, 0.56);
    galleryFloor.translate(op.cx, op.baseY - 0.06, -0.30);
    darkGalleryBackParts.push(galleryFloor);

    const sill = new THREE.BoxGeometry(op.halfW * 2 + 0.24, 0.10, 0.22);
    sill.translate(op.cx, op.baseY - 0.03, 0.10);
    stoneParts.push(sill);

    for (const side of [-1, 1] as const) {
      const colH = op.springY - op.baseY;
      const col = new THREE.CylinderGeometry(0.052, 0.058, colH, lowPoly ? 5 : 8);
      col.translate(op.cx + side * (op.halfW + 0.04), op.baseY + colH * 0.5, 0.11);
      stoneParts.push(col);

      if (!lowPoly) {
        const cap = new THREE.CylinderGeometry(0.088, 0.054, 0.14, 8);
        cap.translate(op.cx + side * (op.halfW + 0.04), op.springY, 0.11);
        stoneParts.push(cap);
      }

      const hoodCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(op.cx + side * (op.halfW + 0.04), op.springY, 0.13),
        new THREE.Vector3(
          op.cx + side * (op.halfW + 0.04) * 0.62,
          op.springY + (op.apexY - op.springY) * 0.72,
          0.13
        ),
        new THREE.Vector3(op.cx, op.apexY + 0.05, 0.13)
      );
      stoneParts.push(
        new THREE.TubeGeometry(hoodCurve, lowPoly ? 6 : 11, 0.058, lowPoly ? 4 : 6, false)
      );
    }

    if (!lowPoly) {
      // Slender central mullion colonnette + twin pointed sub-lancet arches inside every triforium bay
      const subSpringY = op.springY - 0.16;
      const subApexY = op.apexY - 0.26;
      const midColH = subSpringY - op.baseY;
      const midCol = new THREE.CylinderGeometry(0.036, 0.040, midColH, 7);
      midCol.translate(op.cx, op.baseY + midColH * 0.5, 0.055);
      stoneParts.push(midCol);

      const midCap = new THREE.CylinderGeometry(0.062, 0.038, 0.10, 7);
      midCap.translate(op.cx, subSpringY, 0.055);
      stoneParts.push(midCap);

      for (const subSide of [-1, 1] as const) {
        const subCx = op.cx + subSide * (op.halfW * 0.5);
        const subHw = op.halfW * 0.5;
        for (const edge of [-1, 1] as const) {
          const subArch = new THREE.QuadraticBezierCurve3(
            new THREE.Vector3(subCx + edge * subHw, subSpringY, 0.055),
            new THREE.Vector3(
              subCx + edge * subHw * 0.58,
              subSpringY + (subApexY - subSpringY) * 0.72,
              0.055
            ),
            new THREE.Vector3(subCx, subApexY, 0.055)
          );
          stoneParts.push(new THREE.TubeGeometry(subArch, 7, 0.034, 5, false));
        }
      }
    }
  }

  // 5. Cleanly Anchored Sweeping Clerestory Wall-Arch (`Formeret`)
  //    Starts strictly ON TOP of the `10.66m` cornice (`y = 10.74m`) anchored directly into
  //    the compound pier shaft (`|x| = 4.96m`) — ZERO protruding floating sticks below the cornice!
  for (const sx of [-1, 1] as const) {
    const formeret = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(sx * 4.98, 10.74, 0.16),
      new THREE.Vector3(sx * 3.12, 13.06, 0.16),
      new THREE.Vector3(0, 13.68, 0.16)
    );
    stoneParts.push(new THREE.TubeGeometry(formeret, lowPoly ? 10 : 18, 0.105, lowPoly ? 5 : 8, false));

    if (!lowPoly) {
      const innerFormeret = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(sx * 4.78, 10.74, 0.10),
        new THREE.Vector3(sx * 2.94, 12.78, 0.10),
        new THREE.Vector3(0, 13.38, 0.10)
      );
      stoneParts.push(new THREE.TubeGeometry(innerFormeret, 16, 0.064, 6, false));
    }
  }

  // 6. Clerestory Triplet Pointed Lancet Stone Frames (aligned 1-to-1 with `CLERESTORY_LANCET_SPECS`)
  for (const ls of CLERESTORY_LANCET_SPECS) {
    const hw = ls.halfW;
    const shaftH = ls.springY - ls.baseY;
    for (const side of [-1, 1] as const) {
      const jamb = new THREE.CylinderGeometry(0.056, 0.062, shaftH, lowPoly ? 5 : 7);
      jamb.translate(ls.cx + side * hw, ls.baseY + shaftH * 0.5, 0.11);
      stoneParts.push(jamb);

      const hood = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(ls.cx + side * hw, ls.springY, 0.115),
        new THREE.Vector3(
          ls.cx + side * hw * 0.62,
          ls.springY + (ls.apexY - ls.springY) * 0.72,
          0.115
        ),
        new THREE.Vector3(ls.cx, ls.apexY + 0.03, 0.115)
      );
      stoneParts.push(new THREE.TubeGeometry(hood, lowPoly ? 6 : 10, 0.060, lowPoly ? 4 : 6, false));
    }
    // Fine central vertical stone mullion & horizontal transom bar inside each clerestory lancet
    const centerMul = new THREE.BoxGeometry(0.048, (ls.apexY - ls.baseY) * 0.92, 0.07);
    centerMul.translate(ls.cx, ls.baseY + (ls.apexY - ls.baseY) * 0.46, 0.085);
    stoneParts.push(centerMul);

    const transom = new THREE.BoxGeometry(hw * 2, 0.042, 0.065);
    transom.translate(ls.cx, ls.baseY + (ls.springY - ls.baseY) * 0.54, 0.085);
    stoneParts.push(transom);
  }

  // Empty placeholder for `filigreePanelGeo` (stretched collage filigree sheet permanently retired)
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
 * Builds a refined, architecturally authentic High-Gothic moulded bell capital (`y = 0 .. 1.18m` local)
 * with double astragal necking, graceful concave Gothic bell, subtle carved vertical stone ribs,
 * cavetto shadow undercut, and stepped chamfered cornice abacus — strictly zero spiky cones or spheres.
 */
export function createOrnateGothicPierCapitalGeometry(lowPoly = false): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const segs = lowPoly ? 12 : 24;

  // Classic English/French High-Gothic moulded bell profile (astragal -> concave bell -> cavetto -> corona)
  const bellProfile = [
    new THREE.Vector2(0.42, 0.0),
    new THREE.Vector2(0.49, 0.04),
    new THREE.Vector2(0.50, 0.08),
    new THREE.Vector2(0.44, 0.13),
    new THREE.Vector2(0.43, 0.19),
    new THREE.Vector2(0.47, 0.36),
    new THREE.Vector2(0.55, 0.56),
    new THREE.Vector2(0.67, 0.76),
    new THREE.Vector2(0.76, 0.86),
    new THREE.Vector2(0.71, 0.92), // crisp cavetto shadow undercut
    new THREE.Vector2(0.83, 0.99),
    new THREE.Vector2(0.86, 1.04),
    new THREE.Vector2(0.83, 1.08),
  ];
  parts.push(new THREE.LatheGeometry(bellProfile, segs));

  if (!lowPoly) {
    // Twelve sleek sculpted stone bell-ribs hugging the concave bell smoothly (zero spikes/balls!)
    const ribCount = 12;
    for (let k = 0; k < ribCount; k++) {
      const a = (k / ribCount) * Math.PI * 2;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      const stalkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cosA * 0.44, 0.14, sinA * 0.44),
        new THREE.Vector3(cosA * 0.50, 0.42, sinA * 0.50),
        new THREE.Vector3(cosA * 0.64, 0.70, sinA * 0.64),
        new THREE.Vector3(cosA * 0.74, 0.85, sinA * 0.74),
      ]);
      parts.push(new THREE.TubeGeometry(stalkCurve, 8, 0.036, 6, false));
    }
  }

  // Two-tier chamfered Gothic rectangular cornice abacus crowning the capital (`y = 1.04 .. 1.18m`)
  const abacusLower = new THREE.BoxGeometry(0.96, 0.07, 1.44);
  abacusLower.translate(0, 1.075, 0);
  parts.push(abacusLower);

  const abacusTop = new THREE.BoxGeometry(1.06, 0.09, 1.56);
  abacusTop.translate(0, 1.145, 0);
  parts.push(abacusTop);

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
