/**
 * High-Craft Procedural High-Gothic Cathedral Geometry Builders & Static Draw-Call Merger
 * for "The Great Hall of Odysseus".
 *
 * Pre-merges multi-order Gothic archivolts, crocketed gables (Wimperge), carved quatrefoil
 * spandrel medallions over sunken dark blind-tracery panels, triforium blind arcades,
 * pointed-arch portal membranes, soaring pointed quadripartite vaults, and two-tier
 * wrought-iron & gilt-brass cathedral chandeliers into shared static BufferGeometries,
 * then batch-merges the entire static cathedral by Material into ~10 draw calls total.
 */

import * as THREE from 'three';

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

  // Prune now-empty intermediate static THREE.Groups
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
 * Creates a graceful tall pointed Gothic arch ShapeGeometry (`x in [-halfWidth .. +halfWidth]`,
 * `y in [0 .. apexY]`, facing `+Z`) with normalized `[0..1]` UVs so each Subject World entry
 * vista sits flush behind the molten-gold portal rim with zero corner spillover or tunnel occlusion.
 */
export function createPointedArchPortalVistaGeometry(
  halfWidth = 4.62,
  springY = 2.98,
  ctrlX = 3.18,
  ctrlY = 5.42,
  apexY = 6.56
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-halfWidth, 0);
  shape.lineTo(halfWidth, 0);
  shape.lineTo(halfWidth, springY);
  shape.quadraticCurveTo(ctrlX, ctrlY, 0, apexY);
  shape.quadraticCurveTo(-ctrlX, ctrlY, -halfWidth, springY);
  shape.closePath();

  const geo = new THREE.ShapeGeometry(shape, 18);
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
 * Pre-merges the molten-gold Gothic portal outline (left/right vertical jambs, left/right pointed
 * lancet arch curves, and threshold sill bar) into 1 single BufferGeometry in `archGroup` local space
 * (`YZ` plane centered at `x = 0`).
 */
export function createInnerPortalGoldRimGeometry(
  halfZ = 4.42,
  springY = 2.94,
  ctrlZ = 3.04,
  ctrlY = 5.32,
  apexY = 6.44
): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  for (const sz of [-1, 1] as const) {
    const jamb = new THREE.CylinderGeometry(0.078, 0.084, springY, 8);
    jamb.translate(0, springY * 0.5, sz * halfZ);
    parts.push(jamb);

    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, springY, sz * halfZ),
      new THREE.Vector3(0, ctrlY, sz * ctrlZ),
      new THREE.Vector3(0, apexY, 0)
    );
    parts.push(new THREE.TubeGeometry(curve, 16, 0.084, 7, false));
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
export function createSoaringGothicVaultGeometry(lengthZ: number): THREE.BufferGeometry {
  const archHalfSegs = 11;
  const zSegs = 24;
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
 * Helper to append a carved Gothic Quatrefoil / Trefoil Rose Medallion in the XY plane (`+Z` normal)
 * with proud limestone hood rings over a deep recessed shadow disc for crisp chiaroscuro relief.
 */
function pushGothicQuatrefoilMedallion(
  stoneParts: THREE.BufferGeometry[],
  darkParts: THREE.BufferGeometry[],
  cx: number,
  cy: number,
  zDepth: number,
  radius: number,
  lobes: 3 | 4 = 4
): void {
  const recess = new THREE.CylinderGeometry(radius * 0.93, radius * 0.93, 0.05, 16);
  recess.rotateX(Math.PI * 0.5);
  recess.translate(cx, cy, zDepth - 0.01);
  darkParts.push(recess);

  const outerRing = new THREE.TorusGeometry(radius, radius * 0.125, 6, 18);
  outerRing.translate(cx, cy, zDepth + 0.065);
  stoneParts.push(outerRing);

  const innerRing = new THREE.TorusGeometry(radius * 0.81, radius * 0.065, 6, 16);
  innerRing.translate(cx, cy, zDepth + 0.042);
  stoneParts.push(innerRing);

  const lobeOrbit = radius * 0.41;
  const lobeR = radius * (lobes === 4 ? 0.34 : 0.38);
  for (let k = 0; k < lobes; k++) {
    const ang = (k / lobes) * Math.PI * 2 + (lobes === 4 ? Math.PI * 0.25 : Math.PI * 0.5);
    const lx = cx + Math.cos(ang) * lobeOrbit;
    const ly = cy + Math.sin(ang) * lobeOrbit;
    const foil = new THREE.TorusGeometry(lobeR, radius * 0.066, 6, 12);
    foil.translate(lx, ly, zDepth + 0.05);
    stoneParts.push(foil);
  }

  const boss = new THREE.SphereGeometry(radius * 0.14, 6, 6);
  boss.scale(1, 1, 0.65);
  boss.translate(cx, cy, zDepth + 0.055);
  stoneParts.push(boss);
}

/**
 * Builds the complete carved High-Gothic ornamentation for a 14m cathedral bay in XY plane
 * (`x in [-7.0 .. +7.0]`, `y in [0 .. 13.75m]`, outward relief along `+Z`), framing the graceful
 * `±4.46m` (`8.92m` wide × `6.14m` tall) pointed Gothic archway opening with 3-order stepped
 * archivolts, compound jamb colonnettes, sunken dark blind-tracery spandrels, carved quatrefoil
 * medallions, crocketed gable (Wimperg), triforium blind arcade, and clerestory stone mullions.
 */
export function createOrnateGothicBayTraceryGeometries(): {
  stoneGeo: THREE.BufferGeometry;
  darkRecessGeo: THREE.BufferGeometry;
} {
  const stoneParts: THREE.BufferGeometry[] = [];
  const darkParts: THREE.BufferGeometry[] = [];

  // 1. Three-Order Stepped Pointed Gothic Archivolt & Compound Jamb Colonnettes (`±4.56 .. ±5.02m`)
  const orders = [
    { halfW: 4.56, springY: 2.96, ctrlX: 3.14, ctrlY: 5.38, apexY: 6.54, tubeR: 0.125, zOff: 0.09 },
    { halfW: 4.79, springY: 3.02, ctrlX: 3.30, ctrlY: 5.60, apexY: 6.80, tubeR: 0.135, zOff: 0.16 },
    { halfW: 5.02, springY: 3.08, ctrlX: 3.46, ctrlY: 5.82, apexY: 7.06, tubeR: 0.148, zOff: 0.23 },
  ];

  for (const ord of orders) {
    for (const sx of [-1, 1] as const) {
      const shaft = new THREE.CylinderGeometry(ord.tubeR * 0.84, ord.tubeR * 0.92, ord.springY - 0.34, 8);
      shaft.translate(sx * ord.halfW, 0.34 + (ord.springY - 0.34) * 0.5, ord.zOff);
      stoneParts.push(shaft);

      const base = new THREE.CylinderGeometry(ord.tubeR * 1.18, ord.tubeR * 1.38, 0.36, 8);
      base.translate(sx * ord.halfW, 0.18, ord.zOff);
      stoneParts.push(base);

      const annulet = new THREE.TorusGeometry(ord.tubeR * 1.04, 0.032, 5, 10);
      annulet.rotateX(Math.PI * 0.5);
      annulet.translate(sx * ord.halfW, 1.66, ord.zOff);
      stoneParts.push(annulet);

      const cap = new THREE.CylinderGeometry(ord.tubeR * 1.52, ord.tubeR * 0.88, 0.30, 8);
      cap.translate(sx * ord.halfW, ord.springY - 0.04, ord.zOff);
      stoneParts.push(cap);

      const archCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(sx * ord.halfW, ord.springY, ord.zOff),
        new THREE.Vector3(sx * ord.ctrlX, ord.ctrlY, ord.zOff),
        new THREE.Vector3(0, ord.apexY, ord.zOff)
      );
      stoneParts.push(new THREE.TubeGeometry(archCurve, 16, ord.tubeR, 7, false));
    }
  }

  // Flanking Tall Compound Blind-Lancet Wall Shafts (`x = ±5.48m` and `±6.08m`) bridging arch jambs to nave piers!
  for (const sx of [-1, 1] as const) {
    // Deep recessed blind-lancet niche panel between outer jamb (`5.12m`) and pier edge (`6.22m`)
    const sideNiche = new THREE.BoxGeometry(1.04, 7.95, 0.04);
    sideNiche.translate(sx * 5.68, 4.48, 0.03);
    darkParts.push(sideNiche);

    for (const wx of [5.46, 6.04]) {
      const tallShaft = new THREE.CylinderGeometry(0.088, 0.098, 8.15, 8);
      tallShaft.translate(sx * wx, 4.42, 0.14);
      stoneParts.push(tallShaft);

      const tallBase = new THREE.CylinderGeometry(0.12, 0.145, 0.36, 8);
      tallBase.translate(sx * wx, 0.18, 0.14);
      stoneParts.push(tallBase);

      const tallCap = new THREE.CylinderGeometry(0.15, 0.095, 0.26, 8);
      tallCap.translate(sx * wx, 8.48, 0.14);
      stoneParts.push(tallCap);
    }

    // Miniature pointed Gothic blind-lancet arch heads crowning the flanking pier niche (`y = 3.85m` & `y = 8.18m`)
    for (const ny of [3.85, 8.12]) {
      for (const half of [-1, 1] as const) {
        const nicheArch = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(sx * 5.75 + half * 0.29, ny, 0.14),
          new THREE.Vector3(sx * 5.75 + half * 0.14, ny + 0.32, 0.14),
          new THREE.Vector3(sx * 5.75, ny + 0.44, 0.14)
        );
        stoneParts.push(new THREE.TubeGeometry(nicheArch, 6, 0.055, 6, false));
      }
    }

    // Deep shadow groove channels between stepped archivolt orders
    const grooveCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(sx * 4.68, 2.99, 0.06),
      new THREE.Vector3(sx * 3.22, 5.49, 0.06),
      new THREE.Vector3(0, 6.67, 0.06)
    );
    darkParts.push(new THREE.TubeGeometry(grooveCurve, 15, 0.09, 6, false));
  }

  // 2. Sunken Dark Spandrel & Gable Tympanum Backing Panels (creates dramatic 0:55 carved relief!)
  const tympanumShape = new THREE.Shape();
  tympanumShape.moveTo(-2.55, 6.72);
  tympanumShape.lineTo(0, 8.42);
  tympanumShape.lineTo(2.55, 6.72);
  tympanumShape.quadraticCurveTo(0, 7.22, -2.55, 6.72);
  const tympanumGeo = new THREE.ShapeGeometry(tympanumShape, 8);
  tympanumGeo.translate(0, 0, 0.045);
  darkParts.push(tympanumGeo);

  for (const sx of [-1, 1] as const) {
    const spandrelShape = new THREE.Shape();
    if (sx === 1) {
      spandrelShape.moveTo(1.15, 7.75);
      spandrelShape.lineTo(5.12, 8.48);
      spandrelShape.lineTo(5.12, 4.15);
      spandrelShape.quadraticCurveTo(3.45, 5.95, 1.15, 7.75);
    } else {
      spandrelShape.moveTo(-1.15, 7.75);
      spandrelShape.quadraticCurveTo(-3.45, 5.95, -5.12, 4.15);
      spandrelShape.lineTo(-5.12, 8.48);
      spandrelShape.lineTo(-1.15, 7.75);
    }
    const spandrelBackGeo = new THREE.ShapeGeometry(spandrelShape, 8);
    spandrelBackGeo.translate(0, 0, 0.045);
    darkParts.push(spandrelBackGeo);
  }

  // 3. Steep Crocketed Gothic Gable Hood-Mould (`Wimperg`) rising above the arch (`y = 3.85 -> 8.66m`)
  const gableBaseX = 5.14;
  const gableBaseY = 3.85;
  const gableApexY = 8.66;
  for (const sx of [-1, 1] as const) {
    const gableLine = new THREE.LineCurve3(
      new THREE.Vector3(sx * gableBaseX, gableBaseY, 0.26),
      new THREE.Vector3(0, gableApexY, 0.28)
    );
    stoneParts.push(new THREE.TubeGeometry(gableLine, 6, 0.14, 7, false));

    const innerGableLine = new THREE.LineCurve3(
      new THREE.Vector3(sx * (gableBaseX - 0.22), gableBaseY - 0.10, 0.18),
      new THREE.Vector3(0, gableApexY - 0.24, 0.20)
    );
    stoneParts.push(new THREE.TubeGeometry(innerGableLine, 4, 0.078, 6, false));

    // 7 Carved Stone Crockets (curling Gothic leaf buds) ascending each raking gable slope
    for (let c = 1; c <= 7; c++) {
      const t = c / 7.8;
      const gx = sx * gableBaseX * (1 - t);
      const gy = gableBaseY + (gableApexY - gableBaseY) * t;
      const crocketStem = new THREE.ConeGeometry(0.11, 0.28, 6);
      crocketStem.rotateZ(-sx * 0.54);
      crocketStem.translate(gx + sx * 0.09, gy + 0.16, 0.28);
      stoneParts.push(crocketStem);

      const crocketBud = new THREE.SphereGeometry(0.088, 6, 6);
      crocketBud.translate(gx + sx * 0.15, gy + 0.26, 0.29);
      stoneParts.push(crocketBud);
    }
  }

  // Sculpted Gothic Fleur-de-Lis Cross Finial crowning the gable peak (`y = 8.62 -> 9.56m`)
  const finialShaft = new THREE.CylinderGeometry(0.088, 0.14, 0.88, 7);
  finialShaft.translate(0, gableApexY + 0.42, 0.29);
  stoneParts.push(finialShaft);

  const finialCrossArm = new THREE.BoxGeometry(0.48, 0.12, 0.15);
  finialCrossArm.translate(0, gableApexY + 0.58, 0.29);
  stoneParts.push(finialCrossArm);

  const finialCrown = new THREE.OctahedronGeometry(0.16, 0);
  finialCrown.scale(0.85, 1.35, 0.85);
  finialCrown.translate(0, gableApexY + 0.92, 0.29);
  stoneParts.push(finialCrown);

  // 4. Carved Gothic Tympanum & Spandrel Quatrefoil / Trefoil Rose Medallions + Blind Lancets
  pushGothicQuatrefoilMedallion(stoneParts, darkParts, 0, 7.62, 0.12, 0.52, 4);
  pushGothicQuatrefoilMedallion(stoneParts, darkParts, -1.12, 7.22, 0.11, 0.31, 3);
  pushGothicQuatrefoilMedallion(stoneParts, darkParts, 1.12, 7.22, 0.11, 0.31, 3);

  for (const sx of [-1, 1] as const) {
    // Primary spandrel Quatrefoil Rose (`x = ±3.66, y = 6.92m`) — clearly visible above Bay 0..3!
    pushGothicQuatrefoilMedallion(stoneParts, darkParts, sx * 3.66, 6.92, 0.12, 0.68, 4);
    // Lower spandrel Trefoil Roundel (`x = ±4.58, y = 5.58m`)
    pushGothicQuatrefoilMedallion(stoneParts, darkParts, sx * 4.58, 5.58, 0.11, 0.46, 3);
    // Upper corner spandrel Trefoil (`x = ±4.58, y = 7.72m`)
    pushGothicQuatrefoilMedallion(stoneParts, darkParts, sx * 4.58, 7.72, 0.11, 0.43, 3);

    // Vertical Gothic blind-lancet tracery mullions dividing the spandrel panels up to `y = 8.60m`
    for (const mx of [2.18, 2.92, 4.22, 5.12]) {
      const yBottom = mx < 2.98 ? 7.25 : mx < 4.3 ? 6.08 : 4.18;
      const h = 8.60 - yBottom;
      if (h > 0.32) {
        const mullion = new THREE.CylinderGeometry(0.055, 0.06, h, 6);
        mullion.translate(sx * mx, yBottom + h * 0.5, 0.14);
        stoneParts.push(mullion);
      }
    }
  }

  // 5. Moulded Triforium Blind-Arcade Gallery & Corbel Cornice (`y = 8.60m .. 10.12m`)
  const lowerCornice = new THREE.BoxGeometry(13.8, 0.24, 0.38);
  lowerCornice.translate(0, 8.66, 0.17);
  stoneParts.push(lowerCornice);

  for (let cb = -6; cb <= 6; cb++) {
    if (cb === 0) continue;
    const corbel = new THREE.BoxGeometry(0.22, 0.24, 0.30);
    corbel.translate(cb * 0.98, 8.46, 0.15);
    stoneParts.push(corbel);
  }

  const triforiumBack = new THREE.BoxGeometry(12.6, 1.16, 0.05);
  triforiumBack.translate(0, 9.36, 0.03);
  darkParts.push(triforiumBack);

  const numTriforiumArches = 10;
  const triStart = -5.85;
  const triStep = (5.85 * 2) / numTriforiumArches;
  for (let i = 0; i <= numTriforiumArches; i++) {
    const tx = triStart + i * triStep;
    const col = new THREE.CylinderGeometry(0.062, 0.068, 0.86, 6);
    col.translate(tx, 9.20, 0.14);
    stoneParts.push(col);

    if (i < numTriforiumArches) {
      const cx = tx + triStep * 0.5;
      const halfSpan = triStep * 0.5;
      for (const side of [-1, 1] as const) {
        const miniArch = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(cx + side * halfSpan, 9.58, 0.14),
          new THREE.Vector3(cx + side * halfSpan * 0.45, 9.86, 0.14),
          new THREE.Vector3(cx, 9.96, 0.14)
        );
        stoneParts.push(new THREE.TubeGeometry(miniArch, 6, 0.055, 5, false));
      }
    }
  }

  const upperCornice = new THREE.BoxGeometry(13.8, 0.25, 0.44);
  upperCornice.translate(0, 10.08, 0.19);
  stoneParts.push(upperCornice);

  // 6. Clerestory Triplet Lancet Stone Mullions & Pointed Hood-Mouldings (`y = 10.22m .. 13.45m`)
  const lancetSpecs = [
    { x: -3.55, w: 1.56, h: 2.45 },
    { x: 0, w: 1.78, h: 2.95 },
    { x: 3.55, w: 1.56, h: 2.45 },
  ];
  for (const ls of lancetSpecs) {
    const hw = ls.w * 0.5;
    const baseY = 10.24;
    const springY = baseY + ls.h * 0.66;
    const peakY = baseY + ls.h;
    for (const side of [-1, 1] as const) {
      const jamb = new THREE.CylinderGeometry(0.075, 0.085, springY - baseY, 6);
      jamb.translate(ls.x + side * hw, (baseY + springY) * 0.5, 0.13);
      stoneParts.push(jamb);

      const hood = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(ls.x + side * hw, springY, 0.14),
        new THREE.Vector3(ls.x + side * hw * 0.52, springY + (peakY - springY) * 0.74, 0.14),
        new THREE.Vector3(ls.x, peakY, 0.14)
      );
      stoneParts.push(new THREE.TubeGeometry(hood, 7, 0.078, 5, false));
    }
    const centerMul = new THREE.BoxGeometry(0.07, ls.h * 0.86, 0.09);
    centerMul.translate(ls.x, baseY + ls.h * 0.43, 0.10);
    stoneParts.push(centerMul);
  }

  const stoneGeo = mergeStaticGeometries(stoneParts);
  const darkRecessGeo = mergeStaticGeometries(darkParts);
  for (const p of stoneParts) p.dispose();
  for (const p of darkParts) p.dispose();

  return { stoneGeo, darkRecessGeo };
}

/**
 * Builds the ornate Two-Tier Wrought-Iron & Antique-Brass Gothic Cathedral Chandelier
 * matching the `0:55` intro film chandeliers (pierced crown bands, fleur-de-lis cresting,
 * S-scrolled wrought-iron arms, turned multi-knop central baluster spindle, diagonal chain
 * stays, and 24 sculpted brass bobeche drip-pans & beeswax candles).
 */
export function createFilmMatchedChandelierGeometries(): {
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

  // 1. Lower Grand Crown Wheel (`r = 1.02m`, double rolled rims + forged iron band + gilt-brass trim)
  for (const ry of [-0.062, 0.062]) {
    const rim = new THREE.TorusGeometry(lowerR, 0.025, 7, 30);
    rim.rotateX(Math.PI * 0.5);
    rim.translate(0, ry, 0);
    ironParts.push(rim);
  }
  const lowerBand = new THREE.CylinderGeometry(lowerR, lowerR, 0.115, 30, 1, true);
  ironParts.push(lowerBand);

  const lowerOuterBrassBand = new THREE.TorusGeometry(lowerR + 0.008, 0.014, 6, 30);
  lowerOuterBrassBand.rotateX(Math.PI * 0.5);
  brassParts.push(lowerOuterBrassBand);

  // 2. Upper Crown Tier (`r = 0.58m, y = +0.50m`)
  for (const ry of [upperY - 0.048, upperY + 0.048]) {
    const rim = new THREE.TorusGeometry(upperR, 0.020, 6, 24);
    rim.rotateX(Math.PI * 0.5);
    rim.translate(0, ry, 0);
    ironParts.push(rim);
  }
  const upperBand = new THREE.CylinderGeometry(upperR, upperR, 0.092, 24, 1, true);
  upperBand.translate(0, upperY, 0);
  ironParts.push(upperBand);

  const upperBrassTrim = new THREE.TorusGeometry(upperR + 0.008, 0.012, 6, 24);
  upperBrassTrim.rotateX(Math.PI * 0.5);
  upperBrassTrim.translate(0, upperY, 0);
  brassParts.push(upperBrassTrim);

  // 3. Turned Central Baluster Spindle, Acorn Pendant Finial & Long Vault Suspension Chain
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
  brassParts.push(new THREE.LatheGeometry(balusterProfile, 12));

  const suspensionRod = new THREE.CylinderGeometry(0.022, 0.022, 14.2, 6);
  suspensionRod.translate(0, 1.9 + 7.1, 0);
  ironParts.push(suspensionRod);

  for (let cy = 2.25; cy <= 11.25; cy += 1.15) {
    const linkRing = new THREE.TorusGeometry(0.052, 0.015, 5, 10);
    if (Math.round(cy * 10) % 2 === 0) linkRing.rotateY(Math.PI * 0.5);
    linkRing.translate(0, cy, 0);
    ironParts.push(linkRing);
  }

  // 4. Eight Graceful S-Scrolled Wrought-Iron Radial Arms, Volute Curls & Diagonal Chain Stays
  for (let s = 0; s < 8; s++) {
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
    ironParts.push(new THREE.TubeGeometry(lowerArmCurve, 12, 0.020, 6, false));

    const volute = new THREE.TorusGeometry(0.095, 0.014, 5, 11);
    volute.rotateY(-ang + Math.PI * 0.5);
    volute.translate(cosA * 0.48, -0.09, sinA * 0.48);
    ironParts.push(volute);

    const upperArmCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cosA * 0.10, 0.30, sinA * 0.10),
      new THREE.Vector3(cosA * 0.32, 0.26, sinA * 0.32),
      new THREE.Vector3(cosA * (upperR - 0.02), upperY, sinA * (upperR - 0.02)),
    ]);
    ironParts.push(new THREE.TubeGeometry(upperArmCurve, 8, 0.016, 5, false));

    const stayCurve = new THREE.LineCurve3(
      new THREE.Vector3(cosA * (lowerR - 0.03), 0.06, sinA * (lowerR - 0.03)),
      new THREE.Vector3(cosA * 0.10, 1.78, sinA * 0.10)
    );
    ironParts.push(new THREE.TubeGeometry(stayCurve, 2, 0.012, 5, false));

    const dropFinial = new THREE.ConeGeometry(0.032, 0.13, 6);
    dropFinial.rotateX(Math.PI);
    dropFinial.translate(cosA * lowerR, -0.13, sinA * lowerR);
    brassParts.push(dropFinial);
  }

  const addCandleAssembly = (
    cx: number,
    baseY: number,
    cz: number,
    candleH: number,
    addHalo: boolean
  ) => {
    const saucer = new THREE.CylinderGeometry(0.062, 0.028, 0.024, 8);
    saucer.translate(cx, baseY + 0.014, cz);
    brassParts.push(saucer);

    const cup = new THREE.CylinderGeometry(0.028, 0.022, 0.050, 7);
    cup.translate(cx, baseY + 0.044, cz);
    brassParts.push(cup);

    const wax = new THREE.CylinderGeometry(0.020, 0.023, candleH, 7);
    wax.translate(cx, baseY + 0.060 + candleH * 0.5, cz);
    waxParts.push(wax);

    const flameY = baseY + 0.060 + candleH + 0.045;
    const flame = new THREE.ConeGeometry(0.024, 0.090, 6);
    flame.translate(cx, flameY, cz);
    flameParts.push(flame);

    if (addHalo) {
      candleHaloOffsets.push({ x: cx, y: flameY + 0.01, z: cz, sx: 0.68, sy: 0.68 });
    }
  };

  // 5. Lower Wheel: 16 Candles + 16 Alternating Fleur-de-Lis Cresting Spikes & Brass Rosettes
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    const rx = Math.cos(a) * lowerR;
    const rz = Math.sin(a) * lowerR;
    const candleH = 0.21 + (k % 3) * 0.020;
    addCandleAssembly(rx, 0.065, rz, candleH, k % 2 === 0);

    const boss = new THREE.SphereGeometry(0.028, 5, 5);
    boss.translate(Math.cos(a) * (lowerR + 0.014), 0, Math.sin(a) * (lowerR + 0.014));
    brassParts.push(boss);

    const midA = a + Math.PI / 16;
    const crest = new THREE.OctahedronGeometry(0.038, 0);
    crest.scale(0.7, 1.6, 0.7);
    crest.translate(Math.cos(midA) * lowerR, 0.102, Math.sin(midA) * lowerR);
    brassParts.push(crest);
  }

  // 6. Upper Crown Tier: 8 Candles + 8 Cresting Finials
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 16;
    const rx = Math.cos(a) * upperR;
    const rz = Math.sin(a) * upperR;
    addCandleAssembly(rx, upperY + 0.048, rz, 0.19 + (k % 2) * 0.022, k % 2 === 0);

    const midA = a + Math.PI / 8;
    const crest = new THREE.OctahedronGeometry(0.032, 0);
    crest.scale(0.7, 1.5, 0.7);
    crest.translate(Math.cos(midA) * upperR, upperY + 0.082, Math.sin(midA) * upperR);
    brassParts.push(crest);
  }

  // Warm central ambient candlelit glow inside each chandelier crown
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
