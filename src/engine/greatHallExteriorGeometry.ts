/**
 * Dimensionally Accurate 1:1 Four-Elevation High-Gothic Exterior of the Great Hall of Odysseus.
 *
 * Every exterior architectural coordinate matches the interior Great Hall (`greatHallMath.ts` &
 * `greatHallCathedralGeometry.ts`) to the centimeter:
 *   • Footprint: `x = ±12.16m` (`24.32m` total width), `z = -35.40m .. +4.12m` (`39.52m` length)
 *   • South Westwork Entrance Facade (`z = +4.12m`):
 *       - Deep splayed 3-order High-Gothic entrance porch (`z = +4.05 .. +5.45m`) framing the active
 *         two-sided oak entrance doors (`|x| <= 1.96m, y = 0.04..4.91m`), crowned with a soaring
 *         crocketed gablet canopy & sculpted finial (`y = 9.65m`)
 *       - Two-sided recessed 5.44m Cathedral Rose Window (`y = 14.45m, r = 2.72m`) with sculpted
 *         exterior radial wheel-tracery spokes and 3-order bevelled stone embrasure
 *       - Twin flanking Gothic Stairwell Towers (`|x| = 7.62..12.16m, y = 0..25.6m`) anchored directly
 *         above the Twin Interior Grand Stairways, complete with stepped corner buttresses, recessed
 *         louvred bell-chamber lancets, Gothic parapets, and 4 octagonal corner pinnacles per tower
 *   • East & West Elevations (`|x| = 12.16m`):
 *       - Solid ashlar ground-story curtain walls (`y = 0..8.40m`) with deep Gothic blind arcading
 *         concealing the interior subject portal vistas cleanly behind historic stonework
 *       - Real exterior window openings & carved stone hood moulds for all 16 2nd-level Scholar
 *         Stained-Glass Windows (`y = 8.94..12.10m`) and all 8 Stairwell Lancets
 *       - 14 True Gothic Flying Buttresses (7 piers per side at `CATHEDRAL_PIER_Z_LINES`) with
 *         stepped outer piers (`|x| = 14.15m`), double-tier curved stone flyers arching over sloped
 *         slate aisle roofs, and 14 soaring crocketed octagonal stone pinnacles (`y = 19.1m`)
 *       - Steep `48°` weathered blue-slate pitched nave roof peaking at `y = 24.40m` with ornate
 *         brass/iron Gothic ridge cresting
 *   • North Far Apse Elevation (`z = -35.40m`):
 *       - Stepped apse buttresses, bevelled exterior hood moulds framing all 3 real glowing Far Apse
 *         Stained-Glass Lancets, lower blind arcading, and gabled slate roof cresting
 *
 * Batched into just 5 static BufferGeometries (`ashlarGeo`, `trimGeo`, `slateRoofGeo`, `darkIronGeo`,
 * `brassGeo`) so the entire 4-elevation cathedral exterior costs only 5 GPU draw calls!
 */

import * as THREE from 'three';
import {
  OUTER_GALLERY_WINDOW_SPECS,
  STONE_TILES_PER_METER,
  applyCardinalBoxStoneUvs,
  applyMetricBoxUvs,
  applyMetricCylinderUvs,
  applyMetricTubeUvs,
  buildCuspedTrefoilPath,
  buildPointedQuatrefoilPath,
  createExtrudedGothicBlindArchGeometries,
  flipTriangleWinding,
  mergeStaticGeometries,
  pushFoliateGothicBellCapital,
  tracePointedTriforiumOpeningPath,
  traceScholarLancetOpeningPath,
} from './greatHallCathedralGeometry';
import {
  CATHEDRAL_EXTERIOR_HALF_X,
  CATHEDRAL_EXTERIOR_NORTH_Z,
  CATHEDRAL_EXTERIOR_RIDGE_Y,
  CATHEDRAL_PIER_Z_LINES,
  CATHEDRAL_TOWER_TOP_Y,
} from './greatHallCourtyardMath';
import { createOdysseyBirdGeometry } from './odysseyBirdGeometry';

export interface ExteriorPinnaclePlacement {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** Y-axis rotation (radians); `0` points the sculpted rainwater spout along `+X`, `PI` along `-X`, `-PI/2` along `+Z`, `+PI/2` along `-Z`. */
  readonly yawRad: number;
  readonly scale: number;
}

/**
 * Canonical 28 Gothic Pinnacle mounting crowns around all 4 cathedral elevations
 * (14 East/West flying-buttress piers + 2 South Entrance Porch wings + 8 Belfry Tower corners + 4 North Apse buttresses).
 */
export const EXTERIOR_PINNACLE_PLACEMENTS: readonly ExteriorPinnaclePlacement[] = (() => {
  const out: ExteriorPinnaclePlacement[] = [];
  const NAVE_X = 7.62;
  const AISLE_X = CATHEDRAL_EXTERIOR_HALF_X; // 12.16m
  const nZ = CATHEDRAL_EXTERIOR_NORTH_Z - 0.16; // -35.41m

  for (const sgn of [-1, 1] as const) {
    // 1. All 14 East/West Flying-Buttress Pier Crowns (`y = 16.06m`, outer plinth edge flush at `|x| = 13.78m`!)
    for (const pz of CATHEDRAL_PIER_Z_LINES) {
      out.push({
        x: sgn * 13.23,
        y: 16.06,
        z: pz,
        yawRad: sgn === 1 ? 0 : Math.PI,
        scale: 1.0,
      });
    }
    // 2. Twin South Entrance Porch Wing Buttress Crowns (`y = 7.50m`, spout pointing cleanly South `+Z`)
    out.push({
      x: sgn * 2.96,
      y: 7.50,
      z: 4.98,
      yawRad: -Math.PI * 0.5,
      scale: 0.66,
    });
    // 3. Eight South Belfry Tower Corner Pinnacles (`y = 25.60m`, spouts pointing outward away from tower roofs)
    for (const [pz, isSouth] of [
      [-1.15 + 0.30, false],
      [4.22 - 0.30, true],
    ] as const) {
      out.push({
        x: sgn * (NAVE_X + 0.42),
        y: CATHEDRAL_TOWER_TOP_Y,
        z: pz,
        yawRad: isSouth ? -Math.PI * 0.5 : Math.PI * 0.5,
        scale: 0.86,
      });
      out.push({
        x: sgn * (AISLE_X - 0.42),
        y: CATHEDRAL_TOWER_TOP_Y,
        z: pz,
        yawRad: sgn === 1 ? 0 : Math.PI,
        scale: 0.86,
      });
    }
    // 4. Four North Apse Buttress Pinnacles (spout pointing cleanly North `-Z`)
    out.push({ x: sgn * 7.62, y: 16.45, z: nZ - 0.36, yawRad: Math.PI * 0.5, scale: 0.72 });
    out.push({ x: sgn * 3.85, y: 15.80, z: nZ - 0.36, yawRad: Math.PI * 0.5, scale: 0.70 });
  }
  return out;
})();

export interface GreatHallExteriorGeometries {
  ashlarGeo: THREE.BufferGeometry;
  trimGeo: THREE.BufferGeometry;
  pinnacleFallbackGeo: THREE.BufferGeometry;
  westworkTrimFallbackGeo: THREE.BufferGeometry;
  westworkTrimFallbackIronGeo: THREE.BufferGeometry;
  slateRoofGeo: THREE.BufferGeometry;
  darkIronGeo: THREE.BufferGeometry;
  brassGeo: THREE.BufferGeometry;
  dispose: () => void;
}

const SLATE_TILES_PER_METER = 0.42;

function pushBox(
  target: THREE.BufferGeometry[],
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  uvScale = STONE_TILES_PER_METER
): void {
  const w = x1 - x0;
  const h = y1 - y0;
  const d = z1 - z0;
  if (w <= 1e-4 || h <= 1e-4 || d <= 1e-4) return;
  const g = applyMetricBoxUvs(new THREE.BoxGeometry(w, h, d), uvScale);
  g.translate((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  target.push(g);
}

function pushOctagonalPinnacle(
  target: THREE.BufferGeometry[],
  cx: number,
  baseY: number,
  cz: number,
  radius: number,
  shaftH: number,
  spireH: number,
  lowPoly: boolean
): void {
  const segs = lowPoly ? 6 : 8;
  // Stepped bevelled octagonal base plinth
  const plinth = applyMetricCylinderUvs(
    new THREE.CylinderGeometry(radius * 1.16, radius * 1.34, 0.30, segs),
    STONE_TILES_PER_METER
  );
  plinth.translate(cx, baseY + 0.15, cz);
  target.push(plinth);
  // Fluted/recessed tabernacle shaft
  const shaft = applyMetricCylinderUvs(
    new THREE.CylinderGeometry(radius * 0.88, radius * 0.96, shaftH, segs),
    STONE_TILES_PER_METER
  );
  shaft.translate(cx, baseY + 0.30 + shaftH * 0.5, cz);
  target.push(shaft);

  // Four cardinal Gothic gablet canopies crowning the tabernacle lantern (Westminster/Salisbury detail!)
  const collarY = baseY + 0.30 + shaftH;
  if (!lowPoly) {
    for (let gi = 0; gi < 4; gi++) {
      const ang = (gi / 4) * Math.PI * 2;
      const gShape = new THREE.Shape();
      const gw = radius * 0.62;
      const gh = Math.min(0.68, spireH * 0.42);
      gShape.moveTo(-gw, 0);
      gShape.lineTo(gw, 0);
      gShape.lineTo(0, gh);
      gShape.closePath();
      const gGeo = new THREE.ExtrudeGeometry(gShape, {
        depth: radius * 0.24,
        bevelEnabled: false,
        steps: 1,
      });
      gGeo.translate(0, 0, -radius * 0.12);
      gGeo.rotateY(ang);
      gGeo.translate(cx + Math.sin(ang) * radius * 0.86, collarY - 0.04, cz + Math.cos(ang) * radius * 0.86);
      target.push(applyCardinalBoxStoneUvs(gGeo, STONE_TILES_PER_METER));
    }
  }

  // Overhanging bevelled cornice collar
  const cap = applyMetricCylinderUvs(
    new THREE.CylinderGeometry(radius * 1.18, radius * 0.96, 0.20, segs),
    STONE_TILES_PER_METER
  );
  cap.translate(cx, collarY + 0.10, cz);
  target.push(cap);

  // Slender tapering Gothic octagonal spirelet
  const spireBaseY = collarY + 0.20;
  const spire = applyMetricCylinderUvs(
    new THREE.CylinderGeometry(0.032, radius * 0.88, spireH, segs),
    STONE_TILES_PER_METER
  );
  spire.translate(cx, spireBaseY + spireH * 0.5, cz);
  target.push(spire);

  // Sculpted Gothic stone crocket buds climbing the spire ribs (3 tiers on desktop/mobile!)
  if (!lowPoly) {
    for (const frac of [0.24, 0.50, 0.74]) {
      const cy = spireBaseY + spireH * frac;
      const rAtFrac = radius * 0.88 * (1 - frac) + 0.032 * frac;
      const cSize = Math.max(0.045, radius * 0.22 * (1 - frac * 0.45));
      for (let ci = 0; ci < 4; ci++) {
        const a = (ci / 4) * Math.PI * 2 + Math.PI * 0.25;
        const crocket = new THREE.OctahedronGeometry(cSize, 0);
        crocket.scale(0.85, 1.35, 0.85);
        crocket.translate(
          cx + Math.cos(a) * (rAtFrac + cSize * 0.55),
          cy,
          cz + Math.sin(a) * (rAtFrac + cSize * 0.55)
        );
        target.push(crocket);
      }
    }
  }

  // Carved fleur-de-lis finial bud crowning the spire tip
  const budR = Math.max(0.085, radius * 0.32);
  const bud = new THREE.OctahedronGeometry(budR, lowPoly ? 0 : 1);
  bud.scale(0.82, 1.55, 0.82);
  bud.translate(cx, spireBaseY + spireH + budR * 0.9, cz);
  target.push(bud);
  const collarRing = applyMetricCylinderUvs(
    new THREE.CylinderGeometry(budR * 1.15, budR * 0.65, 0.09, segs),
    STONE_TILES_PER_METER
  );
  collarRing.translate(cx, spireBaseY + spireH + 0.02, cz);
  target.push(collarRing);
}

/**
 * Builds an exterior pointed hood-mould arch tube in the YZ plane (for East/West side walls)
 * or XY plane (for South/North facades).
 */
function pushPointedHoodArchXY(
  target: THREE.BufferGeometry[],
  cx: number,
  halfW: number,
  springY: number,
  apexY: number,
  zPlane: number,
  tubeR: number,
  lowPoly: boolean,
  shoulder = 0.66,
  riseFrac = 0.72
): void {
  const rise = apexY - springY;
  const segs = lowPoly ? 7 : 12;
  const radSegs = lowPoly ? 5 : 7;
  for (const sgn of [-1, 1] as const) {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(cx + sgn * halfW, springY, zPlane),
      new THREE.Vector3(cx + sgn * halfW * shoulder, springY + rise * riseFrac, zPlane),
      new THREE.Vector3(cx, apexY, zPlane)
    );
    target.push(
      applyMetricTubeUvs(
        new THREE.TubeGeometry(curve, segs, tubeR, radSegs, false),
        curve.getLength(),
        tubeR
      )
    );
  }
}

function pushPointedHoodArchYZ(
  target: THREE.BufferGeometry[],
  xPlane: number,
  cz: number,
  halfW: number,
  springY: number,
  apexY: number,
  tubeR: number,
  lowPoly: boolean
): void {
  const rise = apexY - springY;
  const segs = lowPoly ? 7 : 12;
  const radSegs = lowPoly ? 5 : 7;
  for (const sgn of [-1, 1] as const) {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(xPlane, springY, cz + sgn * halfW),
      new THREE.Vector3(xPlane, springY + rise * 0.74, cz + sgn * halfW * 0.68),
      new THREE.Vector3(xPlane, apexY, cz)
    );
    target.push(
      applyMetricTubeUvs(
        new THREE.TubeGeometry(curve, segs, tubeR, radSegs, false),
        curve.getLength(),
        tubeR
      )
    );
  }
}

/**
 * Builds a carved monolithic bevelled Gothic medallion (circular outer limestone frame with a
 * genuinely pierced 4-lobed cusped Quatrefoil or 3-lobed cusped Trefoil recess and dark shadow backplate)
 * — replaces every lazy bare `TorusGeometry` ring on the South Westwork facade!
 */
function pushCarvedGothicMedallionXY(
  trimTarget: THREE.BufferGeometry[],
  recessTarget: THREE.BufferGeometry[],
  cx: number,
  cy: number,
  outerR: number,
  zFront: number,
  depth: number,
  foilKind: 'quatrefoil' | 'trefoil',
  lowPoly: boolean
): void {
  const curveSegs = lowPoly ? 10 : 18;
  const ring = new THREE.Shape();
  ring.absarc(cx, cy, outerR, 0, Math.PI * 2, false);

  const foilR = outerR * 0.76;
  if (foilKind === 'quatrefoil') {
    ring.holes.push(buildPointedQuatrefoilPath(cx, cy, foilR, foilR));
  } else {
    // Crisp 3-lobed symmetrical cusped Gothic trefoil hole (120° radial lobes with sharp inward cusps!)
    const path = new THREE.Path();
    const cuspR = foilR * 0.42;
    for (let li = 0; li < 3; li++) {
      const a0 = Math.PI * 0.5 + (li * Math.PI * 2) / 3;
      const aMid = a0 + Math.PI / 3;
      const a1 = a0 + (Math.PI * 2) / 3;
      const pStartX = cx + Math.cos(a0) * foilR;
      const pStartY = cy + Math.sin(a0) * foilR;
      if (li === 0) path.moveTo(pStartX, pStartY);
      const c1x = cx + Math.cos(a0 + 0.42) * foilR * 0.88;
      const c1y = cy + Math.sin(a0 + 0.42) * foilR * 0.88;
      const cuspX = cx + Math.cos(aMid) * cuspR;
      const cuspY = cy + Math.sin(aMid) * cuspR;
      const c2x = cx + Math.cos(a1 - 0.42) * foilR * 0.88;
      const c2y = cy + Math.sin(a1 - 0.42) * foilR * 0.88;
      const pEndX = cx + Math.cos(a1) * foilR;
      const pEndY = cy + Math.sin(a1) * foilR;
      path.quadraticCurveTo(c1x, c1y, cuspX, cuspY);
      path.quadraticCurveTo(c2x, c2y, pEndX, pEndY);
    }
    path.closePath();
    ring.holes.push(path);
  }

  const frameGeo = applyCardinalBoxStoneUvs(
    new THREE.ExtrudeGeometry(ring, {
      depth,
      bevelEnabled: !lowPoly,
      bevelSegments: lowPoly ? 1 : 2,
      steps: 1,
      bevelSize: Math.min(0.018, outerR * 0.048),
      bevelThickness: Math.min(0.018, depth * 0.22),
      curveSegments: curveSegs,
    }),
    STONE_TILES_PER_METER
  );
  frameGeo.translate(0, 0, zFront);
  trimTarget.push(frameGeo);

  // Recessed shadow backing disc seated cleanly behind the carved foil cusps (zero Z-fighting!)
  const disc = new THREE.Shape();
  disc.absarc(cx, cy, outerR * 0.86, 0, Math.PI * 2, false);
  const backGeo = applyCardinalBoxStoneUvs(
    new THREE.ShapeGeometry(disc, lowPoly ? 10 : 18),
    STONE_TILES_PER_METER
  );
  backGeo.translate(0, 0, zFront + 0.018);
  recessTarget.push(backGeo);
}

/**
 * Builds a monolithic bevelled `ExtrudeGeometry` pointed Gothic hood-moulding / relieving archivolt
 * in the XY plane with crisp stepped chamfer faces and horizontal sculpted label stops at the springings!
 */
function pushCarvedPointedArchBandXY(
  target: THREE.BufferGeometry[],
  opts: {
    cx: number;
    innerW: number;
    outerW: number;
    springY: number;
    innerApex: number;
    outerApex: number;
    zStart: number;
    depth: number;
    lowPoly: boolean;
    shoulder?: number;
    riseFrac?: number;
    addLabelStops?: boolean;
  }
): void {
  const {
    cx,
    innerW,
    outerW,
    springY,
    innerApex,
    outerApex,
    zStart,
    depth,
    lowPoly,
    shoulder = 0.68,
    riseFrac = 0.72,
    addLabelStops = true,
  } = opts;
  const band = new THREE.Shape();
  band.moveTo(cx - outerW, springY);
  band.quadraticCurveTo(
    cx - outerW * shoulder,
    springY + (outerApex - springY) * riseFrac,
    cx,
    outerApex
  );
  band.quadraticCurveTo(
    cx + outerW * shoulder,
    springY + (outerApex - springY) * riseFrac,
    cx + outerW,
    springY
  );
  band.lineTo(cx + innerW, springY);
  band.quadraticCurveTo(
    cx + innerW * shoulder,
    springY + (innerApex - springY) * riseFrac,
    cx,
    innerApex
  );
  band.quadraticCurveTo(
    cx - innerW * shoulder,
    springY + (innerApex - springY) * riseFrac,
    cx - innerW,
    springY
  );
  band.closePath();

  const geo = applyCardinalBoxStoneUvs(
    new THREE.ExtrudeGeometry(band, {
      depth,
      bevelEnabled: !lowPoly,
      bevelSegments: lowPoly ? 1 : 2,
      steps: 1,
      bevelSize: Math.min(0.022, (outerW - innerW) * 0.14),
      bevelThickness: Math.min(0.020, depth * 0.24),
      curveSegments: lowPoly ? 8 : 16,
    }),
    STONE_TILES_PER_METER
  );
  geo.translate(0, 0, zStart);
  target.push(geo);

  if (addLabelStops) {
    const stopW = Math.max(0.08, (outerW - innerW) * 0.75);
    const stopH = Math.max(0.075, (outerW - innerW) * 0.44);
    for (const sgn of [-1, 1] as const) {
      const sx0 = sgn === 1 ? cx + outerW - 0.02 : cx - outerW - stopW;
      const sx1 = sgn === 1 ? cx + outerW + stopW : cx - outerW + 0.02;
      pushBox(target, sx0, sx1, springY - stopH * 0.45, springY + stopH * 0.55, zStart - 0.01, zStart + depth + 0.015);
    }
  }
}

/**
 * Builds a museum-grade carved exterior Gothic blind arch panel (`createExtrudedGothicBlindArchGeometries`)
 * crowned with a projecting bevelled weathered drip-hood moulding, sculpted label stops, and chamfered sill!
 */
function pushCarvedWestworkBlindArchXY(
  trimTarget: THREE.BufferGeometry[],
  ashlarTarget: THREE.BufferGeometry[],
  opts: {
    cx: number;
    halfW: number;
    baseY: number;
    springY: number;
    apexY: number;
    zFront: number;
    frameDepth?: number;
    twinLights?: boolean;
    addSill?: boolean;
    lowPoly: boolean;
  }
): void {
  const frameDepth = opts.frameDepth ?? 0.14;
  const built = createExtrudedGothicBlindArchGeometries({
    cx: opts.cx,
    halfW: opts.halfW,
    baseY: opts.baseY,
    springY: opts.springY,
    apexY: opts.apexY,
    zFront: opts.zFront,
    frameDepth,
    twinLights: opts.twinLights,
    lowPoly: opts.lowPoly,
  });
  trimTarget.push(built.stoneGeo, built.foliateCapGeo);
  ashlarTarget.push(built.recessGeo);

  // Projecting bevelled Gothic hood-mould crowning the outer extrados of the carved blind arch
  pushCarvedPointedArchBandXY(trimTarget, {
    cx: opts.cx,
    innerW: opts.halfW + 0.12,
    outerW: opts.halfW + 0.23,
    springY: opts.springY,
    innerApex: opts.apexY + 0.14,
    outerApex: opts.apexY + 0.27,
    zStart: opts.zFront + 0.02,
    depth: frameDepth + 0.055,
    lowPoly: opts.lowPoly,
    addLabelStops: true,
  });

  if (opts.addSill !== false) {
    pushBox(
      trimTarget,
      opts.cx - opts.halfW - 0.22,
      opts.cx + opts.halfW + 0.22,
      opts.baseY - 0.14,
      opts.baseY + 0.02,
      opts.zFront - 0.02,
      opts.zFront + frameDepth + 0.09
    );
  }
}

/**
 * Builds a deeply recessed carved Gothic louvred belfry / gable lancet frame:
 *   • Monolithic bevelled `ExtrudeGeometry` stone casing with cusped trefoil tracery head
 *   • Projecting weathered drip-hood moulding & horizontal label stops
 *   • Flanking jamb colonnettes with moulded bases & carved foliate bell capitals
 *   • Recessed dark wrought-iron louvre backing + angled limestone acoustic slats
 */
function pushCarvedWestworkLouvredLancetXY(
  trimTarget: THREE.BufferGeometry[],
  ironTarget: THREE.BufferGeometry[],
  opts: {
    cx: number;
    halfW: number;
    baseY: number;
    springY: number;
    apexY: number;
    zFront: number;
    frameDepth: number;
    slatStepY: number;
    lowPoly: boolean;
  },
  slatTarget: THREE.BufferGeometry[] = trimTarget
): void {
  const { cx, halfW, baseY, springY, apexY, zFront, frameDepth, slatStepY, lowPoly } = opts;

  // Outer carved bevelled lancet frame punched with a cusped Gothic trefoil opening!
  const outerHw = halfW + 0.13;
  const outerApex = apexY + 0.15;
  const frameShape = new THREE.Shape();
  tracePointedTriforiumOpeningPath(frameShape, {
    cx,
    halfW: outerHw,
    baseY,
    springY,
    apexY: outerApex,
  });
  const innerHw = Math.max(0.18, halfW - 0.04);
  const innerSpring = baseY + (springY - baseY) * 0.92;
  frameShape.holes.push(buildCuspedTrefoilPath(cx, innerHw, baseY + 0.04, innerSpring, apexY - 0.05));

  const frameGeo = applyCardinalBoxStoneUvs(
    new THREE.ExtrudeGeometry(frameShape, {
      depth: frameDepth,
      bevelEnabled: !lowPoly,
      bevelSegments: lowPoly ? 1 : 2,
      steps: 1,
      bevelSize: 0.016,
      bevelThickness: 0.016,
      curveSegments: lowPoly ? 7 : 14,
    }),
    STONE_TILES_PER_METER
  );
  frameGeo.translate(0, 0, zFront + 0.015);
  trimTarget.push(frameGeo);

  // Projecting bevelled weathered drip-hood moulding crowning the louvred lancet
  pushCarvedPointedArchBandXY(trimTarget, {
    cx,
    innerW: outerHw - 0.02,
    outerW: outerHw + 0.11,
    springY,
    innerApex: outerApex - 0.02,
    outerApex: outerApex + 0.13,
    zStart: zFront + 0.015,
    depth: frameDepth + 0.055,
    lowPoly,
    addLabelStops: true,
  });

  // Flanking slender jamb colonnettes + foliate capitals
  const zJamb = zFront + frameDepth + 0.005;
  const shaftH = Math.max(0.35, springY - baseY - 0.24);
  for (const sgn of [-1, 1] as const) {
    const jx = cx + sgn * (halfW + 0.06);
    const shaft = applyMetricCylinderUvs(
      new THREE.CylinderGeometry(0.058, 0.064, shaftH, lowPoly ? 6 : 8),
      STONE_TILES_PER_METER
    );
    shaft.translate(jx, baseY + shaftH * 0.5, zJamb);
    const jBase = applyMetricCylinderUvs(
      new THREE.CylinderGeometry(0.082, 0.095, 0.14, 8),
      STONE_TILES_PER_METER
    );
    jBase.translate(jx, baseY + 0.07, zJamb);
    trimTarget.push(shaft, jBase);
    pushFoliateGothicBellCapital(trimTarget, trimTarget, jx, springY - 0.26, zJamb, 0.062, 0.24, lowPoly);
  }

  // Recessed dark wrought-iron shadow louvre chamber cleanly matching the pointed arch silhouette!
  const ironShape = new THREE.Shape();
  tracePointedTriforiumOpeningPath(ironShape, {
    cx,
    halfW: innerHw + 0.03,
    baseY: baseY + 0.02,
    springY: innerSpring,
    apexY: apexY - 0.02,
  });
  const ironBacking = new THREE.ExtrudeGeometry(ironShape, {
    depth: 0.065,
    bevelEnabled: false,
    steps: 1,
    curveSegments: lowPoly ? 6 : 12,
  });
  ironBacking.translate(0, 0, zFront - 0.01);
  ironTarget.push(ironBacking);

  // Horizontal angled stone acoustic louvre slats inside the recessed opening
  if (!lowPoly) {
    for (let ly = baseY + 0.34; ly < springY + 0.05; ly += slatStepY) {
      pushBox(slatTarget, cx - innerHw, cx + innerHw, ly, ly + 0.068, zFront + 0.04, zFront + frameDepth - 0.015);
    }
  }
}

/**
 * Generates the complete 1:1 4-elevation Great Hall Cathedral Exterior.
 */
export function createGreatHallExteriorGeometries(lowPoly = false): GreatHallExteriorGeometries {
  const ashlarParts: THREE.BufferGeometry[] = [];
  const trimParts: THREE.BufferGeometry[] = [];
  const pinnacleFallbackParts: THREE.BufferGeometry[] = [];
  const westworkTrimFallbackParts: THREE.BufferGeometry[] = [];
  const westworkTrimFallbackIronParts: THREE.BufferGeometry[] = [];
  const slateParts: THREE.BufferGeometry[] = [];
  const ironParts: THREE.BufferGeometry[] = [];
  const brassParts: THREE.BufferGeometry[] = [];

  const NORTH_Z = CATHEDRAL_EXTERIOR_NORTH_Z; // -35.25m (outer face of carved apse wall = -35.40m)
  const AISLE_X = CATHEDRAL_EXTERIOR_HALF_X; // 12.16m
  const NAVE_X = 7.62; // Outer face of main nave clerestory walls
  const RIDGE_Y = CATHEDRAL_EXTERIOR_RIDGE_Y; // 24.40m

  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // 1. SOUTH WESTWORK ENTRANCE FACADE (`z = +4.12m`): Unified Solid 3-Order Gothic Porch,
  //    Exterior Rose Window, Steep Nave Gable & Twin Flanking Gothic Stairwell Towers
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  {
    const fZ = 4.12;

    // A. Walkable Chamfered Limestone Entrance Threshold & Broad Porch Plinths (`z = 3.40..5.45m`)
    pushBox(trimParts, -2.28, 2.28, 0.0, 0.04, 3.40, 4.30);
    for (const sgn of [-1, 1] as const) {
      const xA = sgn === 1 ? 1.98 : -3.40;
      const xB = sgn === 1 ? 3.40 : -1.98;
      pushBox(trimParts, xA, xB, 0.0, 0.44, 4.02, 5.42);
    }

    // B. Unified Solid 3-Order Splayed High-Gothic Exterior Cathedral Porch (`z = 4.08 .. 5.36m`)
    //    Three concentric solid stepped limestone arch orders backed by a recessed carved tympanum
    //    and integrated porch wing buttresses — ZERO floating gaps or jutting tubes!
    for (const sgn of [-1, 1] as const) {
      // Three stepped jamb colonnettes tucked neatly into each stepped stone order
      const jambOrders: Array<[number, number, number]> = [
        [2.10, 4.32, 0.14],
        [2.40, 4.70, 0.16],
        [2.70, 5.08, 0.19],
      ];
      for (const [jx, jz, jr] of jambOrders) {
        const col = applyMetricCylinderUvs(
          new THREE.CylinderGeometry(jr * 0.92, jr, 4.62, lowPoly ? 7 : 12),
          STONE_TILES_PER_METER
        );
        col.translate(sgn * jx, 0.44 + 2.31, jz);
        trimParts.push(col);
        const cap = applyMetricCylinderUvs(
          new THREE.CylinderGeometry(jr * 1.44, jr * 0.96, 0.34, lowPoly ? 7 : 12),
          STONE_TILES_PER_METER
        );
        cap.translate(sgn * jx, 5.18, jz);
        trimParts.push(cap);
      }

      // Solid splayed porch wing buttresses cleanly receiving all 3 archivolt orders + sloped stone weathering cap!
      // Front face strictly at `z = 5.30m` so Order 3 (`zMax = 5.36m`) sits cleanly `+6cm` proud — ZERO mobile Z-fighting!
      const cheekMinX = sgn === 1 ? 2.58 : -3.34;
      const cheekMaxX = sgn === 1 ? 3.34 : -2.58;
      pushBox(ashlarParts, cheekMinX, cheekMaxX, 0.44, 7.28, 4.06, 5.30);
      // Carved cusped-trefoil blind Gothic statue niche set onto the South face of each porch wing buttress
      if (!lowPoly) {
        const nCx = sgn * 2.96;
        pushCarvedWestworkBlindArchXY(westworkTrimFallbackParts, westworkTrimFallbackParts, {
          cx: nCx,
          halfW: 0.18,
          baseY: 1.50,
          springY: 4.05,
          apexY: 4.68,
          zFront: 5.30,
          frameDepth: 0.08,
          addSill: true,
          lowPoly: false,
        });
      }
      // Moulded cornice & sloped coping cap crowning each porch buttress + ornate crocketed spirelet pinnacle!
      pushBox(trimParts, cheekMinX - 0.09, cheekMaxX + 0.09, 7.24, 7.50, 4.00, 5.42);
      pushOctagonalPinnacle(pinnacleFallbackParts, sgn * 2.96, 7.50, 4.98, 0.26, 1.25, 1.35, lowPoly);
    }

    // Recessed Carved Limestone Tympanum & Chamfered Lintel (`y = 4.92..7.55m`, strictly behind inner order)
    // Lintel front at `z = 4.46m` -> strictly `-6cm` behind Order 1 (`zMax = 4.52m`), ZERO coplanar flicker!
    pushBox(trimParts, -2.30, 2.30, 4.92, 5.20, 4.06, 4.46);
    pushBox(trimParts, -2.36, 2.36, 5.20, 5.32, 4.06, 4.54); // Chamfered lintel cornice overhang
    {
      // Solid pointed stone tympanum slab closing the arch head cleanly behind Order 1 (`z = 4.08..4.34m`)
      const tympShape = new THREE.Shape();
      tympShape.moveTo(-2.03, 5.32);
      tympShape.lineTo(2.03, 5.32);
      tympShape.quadraticCurveTo(1.36, 6.72, 0, 7.36);
      tympShape.quadraticCurveTo(-1.36, 6.72, -2.03, 5.32);
      tympShape.closePath();
      const tympGeo = applyCardinalBoxStoneUvs(
        new THREE.ExtrudeGeometry(tympShape, {
          depth: 0.26,
          bevelEnabled: false,
          steps: 1,
          curveSegments: lowPoly ? 8 : 16,
        }),
        STONE_TILES_PER_METER
      );
      tympGeo.translate(0, 0, 4.08);
      ashlarParts.push(tympGeo);

      // Three carved Gothic blind-tracery medallions adorning the recessed stone tympanum (retired when CathedralWestworkTrim.glb loads!)
      pushCarvedGothicMedallionXY(
        westworkTrimFallbackParts,
        westworkTrimFallbackIronParts,
        0,
        6.32,
        0.46,
        4.35,
        0.11,
        'quatrefoil',
        lowPoly
      );
      for (const sgn of [-1, 1] as const) {
        pushCarvedGothicMedallionXY(
          westworkTrimFallbackParts,
          westworkTrimFallbackIronParts,
          sgn * 0.96,
          5.82,
          0.31,
          4.35,
          0.10,
          'trefoil',
          lowPoly
        );
      }
    }

    // Three Stepped Solid Concentric Pointed-Arch Stone Vault Orders — strictly non-overlapping in Z & XY (ZERO Z-fighting!)
    const archOrders: Array<{
      innerW: number;
      outerW: number;
      innerApex: number;
      outerApex: number;
      zStart: number;
      depth: number;
      hoodThick: number;
      springY: number;
      labelStops: boolean;
    }> = [
      { innerW: 2.02, outerW: 2.38, innerApex: 7.34, outerApex: 7.70, zStart: 4.10, depth: 0.42, hoodThick: 0.11, springY: 5.20, labelStops: false },
      { innerW: 2.38, outerW: 2.75, innerApex: 7.70, outerApex: 8.08, zStart: 4.53, depth: 0.40, hoodThick: 0.12, springY: 5.206, labelStops: false },
      { innerW: 2.75, outerW: 3.12, innerApex: 8.08, outerApex: 8.46, zStart: 4.94, depth: 0.42, hoodThick: 0.14, springY: 5.212, labelStops: true },
    ];
    for (const ord of archOrders) {
      const springY = ord.springY;
      const ringShape = new THREE.Shape();
      ringShape.moveTo(-ord.outerW, springY);
      ringShape.quadraticCurveTo(-ord.outerW * 0.68, springY + (ord.outerApex - springY) * 0.72, 0, ord.outerApex);
      ringShape.quadraticCurveTo(ord.outerW * 0.68, springY + (ord.outerApex - springY) * 0.72, ord.outerW, springY);
      ringShape.lineTo(ord.innerW, springY);
      ringShape.quadraticCurveTo(ord.innerW * 0.68, springY + (ord.innerApex - springY) * 0.72, 0, ord.innerApex);
      ringShape.quadraticCurveTo(-ord.innerW * 0.68, springY + (ord.innerApex - springY) * 0.72, -ord.innerW, springY);
      ringShape.closePath();

      const ringGeo = applyCardinalBoxStoneUvs(
        new THREE.ExtrudeGeometry(ringShape, {
          depth: ord.depth,
          bevelEnabled: !lowPoly,
          bevelSegments: lowPoly ? 1 : 2,
          steps: 1,
          bevelSize: 0.018,
          bevelThickness: 0.018,
          curveSegments: lowPoly ? 8 : 16,
        }),
        STONE_TILES_PER_METER
      );
      ringGeo.translate(0, 0, ord.zStart);
      trimParts.push(ringGeo);

      // Carved bevelled Gothic archivolt hood-moulding accentuating the front arris of each stepped order
      pushCarvedPointedArchBandXY(trimParts, {
        cx: 0,
        innerW: ord.outerW - ord.hoodThick,
        outerW: ord.outerW + 0.03,
        springY,
        innerApex: ord.outerApex - ord.hoodThick,
        outerApex: ord.outerApex + 0.03,
        zStart: ord.zStart + ord.depth - 0.01,
        depth: 0.085,
        lowPoly,
        shoulder: 0.68,
        riseFrac: 0.72,
        addLabelStops: ord.labelStops,
      });
    }

    // Solid Sculpted Gothic Porch Gablet Pediment (`y = 5.22..9.52m`), cut strictly OUTSIDE Order 3 (`outerW = 3.12, apex = 8.46`)
    // and recessed cleanly (`z = 4.12..5.24m`) behind both cheek pier (`5.30m`) and Order 3 (`5.36m`) -> ZERO Z-fighting!
    {
      const gableShape = new THREE.Shape();
      gableShape.moveTo(-3.16, 5.22);
      gableShape.lineTo(-3.12, 5.22);
      gableShape.quadraticCurveTo(-3.12 * 0.68, 5.22 + (8.47 - 5.22) * 0.72, 0, 8.47);
      gableShape.quadraticCurveTo(3.12 * 0.68, 5.22 + (8.47 - 5.22) * 0.72, 3.12, 5.22);
      gableShape.lineTo(3.16, 5.22);
      gableShape.lineTo(3.16, 5.72);
      gableShape.lineTo(0, 9.52);
      gableShape.lineTo(-3.16, 5.72);
      gableShape.closePath();

      const gabletGeo = applyCardinalBoxStoneUvs(
        new THREE.ExtrudeGeometry(gableShape, {
          depth: 1.12,
          bevelEnabled: false,
          steps: 1,
          curveSegments: lowPoly ? 8 : 16,
        }),
        STONE_TILES_PER_METER
      );
      gabletGeo.translate(0, 0, 4.12);
      ashlarParts.push(gabletGeo);

      // Carved cusped Gothic quatrefoil medallion centered in the triangular porch gablet apex!
      pushCarvedGothicMedallionXY(trimParts, ironParts, 0, 8.58, 0.39, 5.24, 0.13, 'quatrefoil', lowPoly);

      // Bevelled raking gable stone coping slabs + climbing Gothic crocket buds along both slopes!
      for (const sgn of [-1, 1] as const) {
        const dx = 3.24;
        const dy = 9.58 - 5.66;
        const rakeLen = Math.hypot(dx, dy) + 0.14;
        const rakeAng = Math.atan2(dy, dx);
        const copingSlab = applyMetricBoxUvs(
          new THREE.BoxGeometry(rakeLen, 0.24, 1.38),
          STONE_TILES_PER_METER
        );
        copingSlab.rotateZ(sgn === 1 ? -rakeAng : rakeAng);
        copingSlab.translate(sgn * (dx * 0.5), 5.66 + dy * 0.5 + 0.08, 4.72);
        trimParts.push(copingSlab);

        if (!lowPoly) {
          for (const frac of [0.22, 0.44, 0.66, 0.84]) {
            const cx = sgn * dx * (1 - frac);
            const cy = 5.66 + dy * frac + 0.28;
            const crocket = new THREE.OctahedronGeometry(0.10, 0);
            crocket.scale(0.85, 1.35, 0.85);
            crocket.translate(cx, cy, 5.30);
            trimParts.push(crocket);
          }
        }
      }
      // Crowning carved stone gablet finial rising cleanly below the Rose Window sill
      pushOctagonalPinnacle(trimParts, 0, 9.48, 5.14, 0.19, 0.55, 0.90, lowPoly);
    }

    // Horizontal Westwork stringcourses tying the central facade seamlessly into the Twin Towers
    pushBox(trimParts, -7.62, 7.62, 8.32, 8.58, fZ - 0.04, fZ + 0.34);
    pushBox(trimParts, -7.62, 7.62, 11.16, 11.40, fZ - 0.04, fZ + 0.28);
    // Upper gable gallery cornice tucked cleanly INSIDE the sloped nave gable rakes (`|x| <= 5.55m` at `y = 18.42m`)
    pushBox(trimParts, -5.55, 5.55, 18.38, 18.66, fZ - 0.04, fZ + 0.34);

    // Carved South Facade Lower Blind Lancets flanking the Entrance Porch (`|x| = 4.62, 6.12m`)
    // Retired cleanly once `CathedralWestworkTrim.glb` loads (`NaveLower01..04` & `Gallery01..04`)!
    for (const sgn of [-1, 1] as const) {
      for (const lx of [4.62, 6.12]) {
        pushCarvedWestworkBlindArchXY(westworkTrimFallbackParts, westworkTrimFallbackParts, {
          cx: sgn * lx,
          halfW: 0.49,
          baseY: 1.40,
          springY: 5.50,
          apexY: 7.08,
          zFront: fZ,
          frameDepth: 0.14,
          addSill: true,
          lowPoly,
        });
      }
      // Carved Upper Gallery Blind Arcade flanking the Rose Window (`y = 8.58..11.10m`)
      for (const ux of [4.35, 5.78]) {
        pushCarvedWestworkBlindArchXY(westworkTrimFallbackParts, westworkTrimFallbackParts, {
          cx: sgn * ux,
          halfW: 0.45,
          baseY: 8.58,
          springY: 10.08,
          apexY: 10.88,
          zFront: fZ,
          frameDepth: 0.12,
          addSill: false,
          lowPoly,
        });
      }
    }

    // C. Exterior Sculpted 5.44m Cathedral Rose Window Embrasure & Framed Gothic Surround (`y = 14.45m, r = 2.72m`)
    //    Routed into `westworkTrimFallbackParts` so `CathedralWestworkTrim.glb`'s `RoseEmbrasure`, `RoseDripMould`,
    //    and `QuatrefoilSpandrels` replace it seamlessly on Desktop/Mobile while keeping Lite/fallback museum-grade!
    {
      const ROSE_Y = 14.45;
      const ROSE_R = 2.72;
      const segs = lowPoly ? 28 : 56;

      // 3 stepped monolithic bevelled limestone circular archivolt rings (`r = 2.715..3.28m`)
      const roseOrders: ReadonlyArray<{ rIn: number; rOut: number; zStart: number; depth: number }> = [
        { rIn: ROSE_R - 0.005, rOut: ROSE_R + 0.18, zStart: fZ - 0.01, depth: 0.14 },
        { rIn: ROSE_R + 0.17, rOut: ROSE_R + 0.39, zStart: fZ + 0.02, depth: 0.22 },
        { rIn: ROSE_R + 0.37, rOut: ROSE_R + 0.56, zStart: fZ + 0.05, depth: 0.28 },
      ];
      for (const ro of roseOrders) {
        const ringShape = new THREE.Shape();
        ringShape.absarc(0, ROSE_Y, ro.rOut, 0, Math.PI * 2, false);
        const hole = new THREE.Path();
        hole.absarc(0, ROSE_Y, ro.rIn, 0, Math.PI * 2, true);
        ringShape.holes.push(hole);
        const ringGeo = applyCardinalBoxStoneUvs(
          new THREE.ExtrudeGeometry(ringShape, {
            depth: ro.depth,
            bevelEnabled: !lowPoly,
            bevelSegments: lowPoly ? 1 : 2,
            steps: 1,
            bevelSize: 0.020,
            bevelThickness: 0.020,
            curveSegments: segs,
          }),
          STONE_TILES_PER_METER
        );
        ringGeo.translate(0, 0, ro.zStart);
        westworkTrimFallbackParts.push(ringGeo);
      }

      // 24 carved High-Gothic four-petal ballflower bosses set cleanly along the mid cavetto ring
      if (!lowPoly) {
        const bossR = ROSE_R + 0.28;
        for (let bi = 0; bi < 24; bi++) {
          const ang = (bi / 24) * Math.PI * 2;
          const boss = new THREE.OctahedronGeometry(0.068, 1);
          boss.scale(1.0, 1.0, 0.72);
          boss.translate(Math.cos(ang) * bossR, ROSE_Y + Math.sin(ang) * bossR, fZ + 0.255);
          westworkTrimFallbackParts.push(boss);
        }
      }

      // Flanking clustered Gothic jamb colonnettes + carved foliate bell capitals + 4 carved Quatrefoil spandrel panels!
      for (const sgn of [-1, 1] as const) {
        const jambX = sgn * 3.38;
        // Moulded plinth base sitting squarely on the `11.40m` stringcourse
        pushBox(westworkTrimFallbackParts, jambX - 0.24, jambX + 0.24, 11.40, 11.72, fZ - 0.02, fZ + 0.32);
        // Primary engaged colonnette shaft + twin slender flanking nook shafts
        const mainShaft = applyMetricCylinderUvs(
          new THREE.CylinderGeometry(0.115, 0.125, 2.48, lowPoly ? 6 : 12),
          STONE_TILES_PER_METER
        );
        mainShaft.translate(jambX, 11.72 + 1.24, fZ + 0.22);
        westworkTrimFallbackParts.push(mainShaft);
        if (!lowPoly) {
          for (const subOff of [-0.14, 0.14]) {
            const subShaft = applyMetricCylinderUvs(
              new THREE.CylinderGeometry(0.062, 0.068, 2.46, 8),
              STONE_TILES_PER_METER
            );
            subShaft.translate(jambX + subOff, 11.72 + 1.23, fZ + 0.15);
            westworkTrimFallbackParts.push(subShaft);
          }
        }
        // Sculpted High-Gothic Acanthus Foliate Bell Capital receiving the relieving arch springings!
        pushFoliateGothicBellCapital(
          westworkTrimFallbackParts,
          westworkTrimFallbackParts,
          jambX,
          14.12,
          fZ + 0.22,
          0.12,
          0.34,
          lowPoly
        );

        // Carved cusped Gothic Quatrefoil spandrel medallions tucked cleanly into all 4 corners around the Rose Window!
        pushCarvedGothicMedallionXY(
          westworkTrimFallbackParts,
          westworkTrimFallbackIronParts,
          sgn * 2.84,
          12.02,
          0.40,
          fZ + 0.02,
          0.17,
          'quatrefoil',
          lowPoly
        );
        pushCarvedGothicMedallionXY(
          westworkTrimFallbackParts,
          westworkTrimFallbackIronParts,
          sgn * 2.74,
          17.42,
          0.36,
          fZ + 0.02,
          0.17,
          'quatrefoil',
          lowPoly
        );
      }

      // Monolithic two-order bevelled Gothic pointed relieving arch crowning the Rose Window!
      pushCarvedPointedArchBandXY(westworkTrimFallbackParts, {
        cx: 0,
        innerW: 3.28,
        outerW: 3.52,
        springY: ROSE_Y - 0.02,
        innerApex: 17.94,
        outerApex: 18.18,
        zStart: fZ + 0.02,
        depth: 0.24,
        lowPoly,
        shoulder: 0.68,
        riseFrac: 0.72,
        addLabelStops: false,
      });
      pushCarvedPointedArchBandXY(westworkTrimFallbackParts, {
        cx: 0,
        innerW: 3.50,
        outerW: 3.68,
        springY: ROSE_Y - 0.02,
        innerApex: 18.16,
        outerApex: 18.34,
        zStart: fZ + 0.04,
        depth: 0.30,
        lowPoly,
        shoulder: 0.68,
        riseFrac: 0.72,
        addLabelStops: true,
      });
    }

    // D. Central Steep Nave Gable Coping, Carved Stepped Tri-Lancet Louvred Arcade & Ridge Spire Finial (`y = 18.66..24.4m`)
    //    Frame routes into `westworkTrimFallbackParts` (`Gable01..03`), while dark backing & louvre slats stay permanently!
    for (const gx of [-1.72, 0, 1.72]) {
      const topH = gx === 0 ? 22.02 : 20.72;
      const hw = gx === 0 ? 0.52 : 0.45;
      const sprY = topH - (gx === 0 ? 0.94 : 0.82);
      pushCarvedWestworkLouvredLancetXY(
        westworkTrimFallbackParts,
        ironParts,
        {
          cx: gx,
          halfW: hw,
          baseY: 18.66,
          springY: sprY,
          apexY: topH,
          zFront: fZ,
          frameDepth: 0.14,
          slatStepY: 0.52,
          lowPoly,
        },
        trimParts
      );
    }
    // Bevelled raking limestone gable coping slabs + climbing Gothic crocket buds (replacing bare rake tubes!)
    for (const sgn of [-1, 1] as const) {
      const dx = NAVE_X;
      const dy = RIDGE_Y + 0.10 - 16.35;
      const rakeLen = Math.hypot(dx, dy) + 0.24;
      const rakeAng = Math.atan2(dy, dx);
      const copingSlab = applyMetricBoxUvs(
        new THREE.BoxGeometry(rakeLen, 0.32, 0.56),
        STONE_TILES_PER_METER
      );
      copingSlab.rotateZ(sgn === 1 ? -rakeAng : rakeAng);
      copingSlab.translate(sgn * (dx * 0.5), 16.35 + dy * 0.5 + 0.08, fZ + 0.16);
      trimParts.push(copingSlab);
      if (!lowPoly) {
        for (const frac of [0.16, 0.32, 0.48, 0.64, 0.80, 0.92]) {
          const cx = sgn * dx * (1 - frac);
          const cy = 16.35 + dy * frac + 0.30;
          const crocket = new THREE.OctahedronGeometry(0.115, 0);
          crocket.scale(0.85, 1.38, 0.85);
          crocket.translate(cx, cy, fZ + 0.24);
          trimParts.push(crocket);
        }
      }
    }
    pushOctagonalPinnacle(trimParts, 0, RIDGE_Y, fZ + 0.12, 0.26, 1.15, 1.45, lowPoly);

    // E. Twin Flanking Gothic Stairwell Towers (`|x| = 7.62..12.16m`, `z = -1.10..+4.18m`, `y = 0..25.6m`)
    //    Rising directly above the Twin Interior Grand Stairways (`z = -8.2..+3.6m`) to frame the Westwork!
    for (const sgn of [-1, 1] as const) {
      const xIn = sgn === 1 ? NAVE_X : -AISLE_X;
      const xOut = sgn === 1 ? AISLE_X : -NAVE_X;
      const tCx = sgn * ((NAVE_X + AISLE_X) * 0.5); // ±9.89m
      const tMinZ = -1.15;
      const tMaxZ = fZ + 0.10; // +4.22m

      // Lower tower base (`y = 0..13.20m`) cleanly encloses the south end of the stairwell without blocking
      // the outer stairwell lancets and terminates strictly at `13.20m` (ZERO coplanar overlap with upper belfry!).
      pushBox(ashlarParts, xIn, xOut, 0, 13.20, 3.66, tMaxZ);
      // Full 4-sided Gothic Belfry Tower rising cleanly ABOVE the stairwell roof (`y = 13.20 .. 25.60m`)
      pushBox(ashlarParts, xIn, xOut, 13.20, CATHEDRAL_TOWER_TOP_Y, tMinZ, tMaxZ);

      // Stepped corner buttresses on the South face & outer corners of each tower (`y = 0..24.8m`)
      const innerButtX = sgn * (NAVE_X + 0.12);
      const outerButtX = sgn * (AISLE_X - 0.12);
      for (const bx of [innerButtX, outerButtX]) {
        // South-facing projecting buttress pier (`z = 4.18..4.78m` lower -> stepping back cleanly with height!)
        pushBox(ashlarParts, bx - 0.42, bx + 0.42, 0, 8.36, tMaxZ - 0.06, tMaxZ + 0.62);
        pushBox(trimParts, bx - 0.48, bx + 0.48, 8.36, 8.58, tMaxZ - 0.08, tMaxZ + 0.70);
        pushBox(ashlarParts, bx - 0.36, bx + 0.36, 8.58, 16.36, tMaxZ - 0.06, tMaxZ + 0.46);
        pushBox(trimParts, bx - 0.42, bx + 0.42, 16.36, 16.56, tMaxZ - 0.08, tMaxZ + 0.54);
        pushBox(ashlarParts, bx - 0.30, bx + 0.30, 16.56, 24.40, tMaxZ - 0.06, tMaxZ + 0.30);
      }

      // Moulded horizontal tower stringcourses cleanly segmented so ZERO trim bands collide with buttress piers or pinnacle spouts!
      // 1. Lower South face gallery stringcourse (`y = 8.36..8.58m`, strictly between inner & outer South corner buttresses)
      pushBox(trimParts, xIn + 0.46, xOut - 0.46, 8.36, 8.58, tMaxZ - 0.04, tMaxZ + 0.18);
      // 2. Belfry base stringcourse (`y = 13.24..13.50m`) — outer flank stops strictly at `z = 2.84m` clear of `pz = +3.4` pier!
      pushBox(trimParts, xIn - 0.14, xOut + 0.14, 13.24, 13.50, tMinZ - 0.14, 2.84);
      pushBox(trimParts, xIn + 0.38, xOut - 0.38, 13.24, 13.50, 2.84, tMaxZ + 0.18);
      // 3. Upper belfry stringcourse (`y = 18.28..18.54m`) & crown cornice (`y = 25.16..25.42m`, clear below corner pinnacle spouts!)
      for (const sy of [18.40, CATHEDRAL_TOWER_TOP_Y - 0.30]) {
        pushBox(trimParts, xIn - 0.14, xOut + 0.14, sy - 0.12, sy + 0.14, tMinZ - 0.14, tMaxZ + 0.18);
      }

      // Twin tall carved Gothic belfry louvred lancets on the South face (`y = 18.8..24.0m`, `Belfry01..04`)
      for (const dOff of [-0.94, 0.94]) {
        pushCarvedWestworkLouvredLancetXY(
          westworkTrimFallbackParts,
          ironParts,
          {
            cx: tCx + dOff,
            halfW: 0.54,
            baseY: 18.80,
            springY: 22.30,
            apexY: 23.78,
            zFront: tMaxZ,
            frameDepth: 0.15,
            slatStepY: 0.58,
            lowPoly,
          },
          trimParts
        );
      }
      // Matching paired belfry lancets on the outer flank (`|x| = 12.16m`) cleanly proud (`+0.07m`, ZERO 2cm Z-fighting!)
      const flankBackX = sgn * (AISLE_X - 0.04);
      const flankIronOutX = sgn * (AISLE_X + 0.07);
      const flankJambOutX = sgn * (AISLE_X + 0.13);
      for (const bz of [0.35, 2.45]) {
        pushPointedHoodArchYZ(trimParts, sgn * (AISLE_X + 0.11), bz, 0.58, 22.35, 23.85, 0.11, lowPoly);
        for (const ds of [-1, 1] as const) {
          pushBox(
            trimParts,
            Math.min(flankBackX, flankJambOutX),
            Math.max(flankBackX, flankJambOutX),
            18.80,
            22.38,
            bz + ds * 0.58 - 0.08,
            bz + ds * 0.58 + 0.08
          );
        }
        pushBox(
          ironParts,
          Math.min(flankBackX, flankIronOutX),
          Math.max(flankBackX, flankIronOutX),
          18.85,
          22.95,
          bz - 0.50,
          bz + 0.50
        );
        if (!lowPoly) {
          const slatInX = sgn * (AISLE_X + 0.05);
          const slatOutX = sgn * (AISLE_X + 0.115);
          for (let li = 0; li < 6; li++) {
            const ly = 19.20 + li * 0.62;
            pushBox(
              trimParts,
              Math.min(slatInX, slatOutX),
              Math.max(slatInX, slatOutX),
              ly,
              ly + 0.08,
              bz - 0.50,
              bz + 0.50
            );
          }
        }
      }

      // Lower South-Tower grand twin-light carved Gothic blind window (`TowerLower01/02`, retired when CathedralWestworkTrim.glb loads!)
      pushCarvedWestworkBlindArchXY(westworkTrimFallbackParts, westworkTrimFallbackParts, {
        cx: tCx,
        halfW: 1.04,
        baseY: 1.38,
        springY: 5.20,
        apexY: 7.06,
        zFront: tMaxZ,
        frameDepth: 0.15,
        twinLights: true,
        addSill: true,
        lowPoly,
      });

      // Mid-Story South-Tower Carved Twin Cusped-Trefoil Blind Gallery (`TowerMid01..04`) framing the Odyssey bird relief!
      pushBox(westworkTrimFallbackParts, tCx - 1.44, tCx + 1.44, 8.66, 8.84, tMaxZ - 0.02, tMaxZ + 0.22);
      for (const dOff of [-0.74, 0.74]) {
        const mx = tCx + dOff;
        pushCarvedWestworkBlindArchXY(westworkTrimFallbackParts, westworkTrimFallbackParts, {
          cx: mx,
          halfW: 0.44,
          baseY: 8.84,
          springY: 11.20,
          apexY: 12.16,
          zFront: tMaxZ,
          frameDepth: 0.12,
          addSill: false,
          lowPoly,
        });
        // Subtle recessed Gothic slit relief inside each twin blind lancet (kept permanently per manifest!)
        pushBox(ironParts, mx - 0.10, mx + 0.10, 9.18, 11.42, tMaxZ - 0.04, tMaxZ + 0.055);
      }
      // Slender clustered central shaft (retired when CathedralWestworkTrim.glb loads!) + permanent carved Odyssey bird relief!
      {
        const midShaft = applyMetricCylinderUvs(
          new THREE.CylinderGeometry(0.082, 0.092, 2.54, lowPoly ? 6 : 10),
          STONE_TILES_PER_METER
        );
        midShaft.translate(tCx, 10.12, tMaxZ + 0.13);
        westworkTrimFallbackParts.push(midShaft);
        pushFoliateGothicBellCapital(
          westworkTrimFallbackParts,
          westworkTrimFallbackParts,
          tCx,
          11.38,
          tMaxZ + 0.13,
          0.085,
          0.26,
          lowPoly
        );
        // Preserve exact Odyssey bird relief placement (`(±9.89, 12.66, tMaxZ - 0.002)`) permanently!
        const bird = applyCardinalBoxStoneUvs(
          createOdysseyBirdGeometry(0.664, 0.078, lowPoly),
          STONE_TILES_PER_METER
        );
        bird.translate(tCx, 12.66, tMaxZ - 0.002);
        trimParts.push(bird);
      }
      // Upper-story South-Tower carved cusped-trefoil triforium blind arcade (`TowerUpper01..04`)
      pushBox(westworkTrimFallbackParts, tCx - 1.44, tCx + 1.44, 13.68, 13.84, tMaxZ - 0.02, tMaxZ + 0.20);
      for (const dOff of [-0.74, 0.74]) {
        pushCarvedWestworkBlindArchXY(westworkTrimFallbackParts, westworkTrimFallbackParts, {
          cx: tCx + dOff,
          halfW: 0.45,
          baseY: 13.84,
          springY: 16.30,
          apexY: 17.40,
          zFront: tMaxZ,
          frameDepth: 0.13,
          addSill: false,
          lowPoly,
        });
      }

      // Gothic crenellated tower parapet + 4 soaring octagonal corner pinnacles crowning each tower (`y = 25.6..29.2m`)
      for (const pz of [tMinZ + 0.30, tMaxZ - 0.30]) {
        pushOctagonalPinnacle(pinnacleFallbackParts, sgn * (NAVE_X + 0.42), CATHEDRAL_TOWER_TOP_Y, pz, 0.34, 1.65, 1.85, lowPoly);
        pushOctagonalPinnacle(pinnacleFallbackParts, sgn * (AISLE_X - 0.42), CATHEDRAL_TOWER_TOP_Y, pz, 0.34, 1.65, 1.85, lowPoly);
      }
      // Subtle weathered pyramid lead tower roof cap nestled behind the parapet
      const capH = 2.25;
      const capPyr = applyMetricCylinderUvs(
        new THREE.CylinderGeometry(0.06, 2.85, capH, 4),
        SLATE_TILES_PER_METER
      );
      capPyr.rotateY(Math.PI * 0.25);
      capPyr.translate(tCx, CATHEDRAL_TOWER_TOP_Y + capH * 0.5 - 0.15, (tMinZ + tMaxZ) * 0.5);
      slateParts.push(capPyr);
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // 2. EAST & WEST CATHEDRAL FLANKS (`|x| = 12.16m`, `z = +3.60 .. -35.25m`):
  //    Ground Curtain Wall + Exterior of 16 Scholar Windows & 8 Stairwell Lancets +
  //    Sloped Slate Aisle Roofs + 14 True Gothic Flying Buttresses + Upper Clerestory Parapet
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  const naveBayCenters = [-11.4, -17.8, -24.2, -30.6] as const;
  const stairOuterWindows = [
    { cx: 1.70, halfW: 0.56, baseY: 4.85, springY: 7.40, apexY: 8.45 },
    { cx: -0.10, halfW: 0.56, baseY: 6.45, springY: 9.85, apexY: 11.05 },
    { cx: -1.90, halfW: 0.56, baseY: 8.15, springY: 10.65, apexY: 11.75 },
    { cx: -5.90, halfW: 0.64, baseY: 8.92, springY: 10.95, apexY: 12.02 },
  ] as const;

  for (const sgn of [-1, 1] as const) {
    // A. Solid Ground-Story & 2nd-Level Exterior Aisle Curtain Wall along all 4 Main Nave Bays (`z = -35.30 .. -8.20m`)
    //    Ground story (`y = 0..8.40m`) conceals the interior subject portal vistas behind authentic limestone masonry;
    //    2nd story (`y = 8.40..13.28m`) carves REAL openings aligned 1-to-1 with all 8 Scholar Stained-Glass Windows per side!
    {
      const flankShape = new THREE.Shape();
      flankShape.moveTo(-35.30, 0);
      flankShape.lineTo(-8.15, 0);
      flankShape.lineTo(-8.15, 13.12);
      flankShape.lineTo(-35.30, 13.12);
      flankShape.closePath();

      for (const bz of naveBayCenters) {
        for (const ws of OUTER_GALLERY_WINDOW_SPECS) {
          const hole = new THREE.Path();
          traceScholarLancetOpeningPath(hole, {
            cx: bz + ws.cx,
            halfW: ws.halfW,
            baseY: ws.baseY,
            springY: ws.springY,
            apexY: ws.apexY,
          });
          flankShape.holes.push(hole);
        }
      }

      const flankGeo = new THREE.ExtrudeGeometry(flankShape, {
        depth: 0.42,
        bevelEnabled: false,
        steps: 1,
        curveSegments: lowPoly ? 8 : 14,
      });
      if (sgn === 1) {
        flankGeo.rotateY(-Math.PI * 0.5);
        flankGeo.translate(AISLE_X + 0.08, 0, 0);
      } else {
        const pos = flankGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          pos.setXYZ(i, -(AISLE_X + 0.08) + pos.getZ(i), pos.getY(i), pos.getX(i));
        }
        pos.needsUpdate = true;
        flipTriangleWinding(flankGeo);
      }
      ashlarParts.push(applyCardinalBoxStoneUvs(flankGeo, STONE_TILES_PER_METER));

      // Exterior moulded base plinth & mid stringcourse (`y = 8.32..8.56m`) cleanly segmented BETWEEN
      // every flying-buttress pier (`pz ± 0.72m`) and stairwell lancet so ZERO trim slices stone piers or glass!
      const xA = sgn === 1 ? AISLE_X - 0.04 : -(AISLE_X + 0.24);
      const xB = sgn === 1 ? AISLE_X + 0.24 : -(AISLE_X - 0.04);
      for (const [pz0, pz1] of [
        [-35.35, -34.52],
        [-33.08, -28.12],
        [-26.68, -21.72],
        [-20.28, -15.32],
        [-13.88, -8.92],
        [-7.48, -4.32],
        [-2.88, 2.68],
      ] as const) {
        const pxA = pz0 < -8.2 ? xA : sgn === 1 ? AISLE_X - 0.04 : -(AISLE_X + 0.16);
        const pxB = pz0 < -8.2 ? xB : sgn === 1 ? AISLE_X + 0.16 : -(AISLE_X - 0.04);
        pushBox(trimParts, pxA, pxB, 0.0, 0.65, pz0, pz1);
      }
      // Break the `y = 8.32..8.56m` stringcourse cleanly around both the flying-buttress piers (`pz ± 0.70m`)
      // AND the 3 stairwell lancets crossing `y = 8.4m` (`[-2.46..-1.34]`, `[-0.66..+0.46]`, `[+1.14..+2.26]`)!
      for (const [sz0, sz1] of [
        [-35.35, -34.50],
        [-33.10, -28.10],
        [-26.70, -21.70],
        [-20.30, -15.30],
        [-13.90, -8.90],
        [-7.50, -4.30],
        [-2.90, -2.58],
        [-1.22, -0.78],
        [0.58, 1.02],
        [2.38, 2.70],
      ] as const) {
        const sxA = sz0 < -8.2 ? xA : sgn === 1 ? AISLE_X - 0.04 : -(AISLE_X + 0.16);
        const sxB = sz0 < -8.2 ? xB : sgn === 1 ? AISLE_X + 0.16 : -(AISLE_X - 0.04);
        pushBox(trimParts, sxA, sxB, 8.32, 8.56, sz0, sz1);
      }

      // Exterior bevelled hood moulds & sills framing all 8 Scholar Windows + 4 Stairwell Lancets on this side,
      // plus ground-story Gothic blind arches centered in each 6.40m nave bay (flush on wall face — zero floating gaps!).
      const extFaceX = sgn * (AISLE_X + 0.14);
      for (const bz of naveBayCenters) {
        // Ground-level twin Gothic blind arcade recessed cleanly between the bay buttresses (`y = 1.1..7.2m`)
        for (const off of [-1.42, 1.42]) {
          pushPointedHoodArchYZ(trimParts, extFaceX, bz + off, 0.88, 5.25, 6.85, 0.11, lowPoly);
          for (const ds of [-1, 1] as const) {
            pushBox(
              trimParts,
              Math.min(extFaceX - sgn * 0.14, extFaceX + sgn * 0.08),
              Math.max(extFaceX - sgn * 0.14, extFaceX + sgn * 0.08),
              1.15,
              5.28,
              bz + off + ds * 0.88 - 0.08,
              bz + off + ds * 0.88 + 0.08
            );
          }
        }
        // Exterior hood moulds & projecting stone sills for each 2nd-story Scholar Stained-Glass Window
        for (const ws of OUTER_GALLERY_WINDOW_SPECS) {
          const wz = bz + ws.cx;
          pushPointedHoodArchYZ(trimParts, extFaceX, wz, ws.halfW + 0.07, ws.springY, ws.apexY + 0.11, 0.095, lowPoly);
          pushBox(
            trimParts,
            Math.min(extFaceX - sgn * 0.14, extFaceX + sgn * 0.14),
            Math.max(extFaceX - sgn * 0.14, extFaceX + sgn * 0.14),
            ws.baseY - 0.12,
            ws.baseY + 0.04,
            wz - ws.halfW - 0.14,
            wz + ws.halfW + 0.14
          );
        }
      }
      // Flush-seated Gothic surrounds, moulded jambs, sloped sills & carved Y-tracery mullions for all 4 Stairwell Lancets!
      // Outer face of `outerStairWall` is strictly `|x| = AISLE_X (12.16m)` and stained glass sits at `|x| = 12.00m`.
      const stairFaceX = sgn * (AISLE_X + 0.03);
      const stairTraceryX = sgn * (AISLE_X - 0.08);
      for (const sw of stairOuterWindows) {
        // Flush pointed hood mould seated directly against the `12.16m` ashlar face (ZERO floating shadow gap!)
        pushPointedHoodArchYZ(trimParts, stairFaceX, sw.cx, sw.halfW + 0.07, sw.springY, sw.apexY + 0.10, 0.088, lowPoly);
        // Moulded vertical stone jamb shafts framing both sides of the lancet reveal
        for (const ds of [-1, 1] as const) {
          const jz = sw.cx + ds * (sw.halfW + 0.04);
          pushBox(
            trimParts,
            Math.min(sgn * (AISLE_X - 0.14), stairFaceX + sgn * 0.06),
            Math.max(sgn * (AISLE_X - 0.14), stairFaceX + sgn * 0.06),
            sw.baseY,
            sw.springY + 0.04,
            jz - 0.065,
            jz + 0.065
          );
        }
        // Deep bevelled stone sill grounded cleanly across the lancet base
        pushBox(
          trimParts,
          Math.min(sgn * (AISLE_X - 0.16), stairFaceX + sgn * 0.14),
          Math.max(sgn * (AISLE_X - 0.16), stairFaceX + sgn * 0.14),
          sw.baseY - 0.14,
          sw.baseY + 0.03,
          sw.cx - sw.halfW - 0.15,
          sw.cx + sw.halfW + 0.15
        );
        // Authentic carved Gothic stone Y-tracery (central mullion shaft + twin forked arch bars + crowning head oculus!)
        const mullionH = Math.max(0.4, sw.springY - sw.baseY);
        const mullion = applyMetricCylinderUvs(
          new THREE.CylinderGeometry(0.036, 0.040, mullionH, lowPoly ? 5 : 7),
          STONE_TILES_PER_METER
        );
        mullion.translate(stairTraceryX, sw.baseY + mullionH * 0.5, sw.cx);
        trimParts.push(mullion);
        const headSpan = sw.apexY - sw.springY;
        for (const ds of [-1, 1] as const) {
          const forkCurve = new THREE.QuadraticBezierCurve3(
            new THREE.Vector3(stairTraceryX, sw.springY - 0.04, sw.cx),
            new THREE.Vector3(stairTraceryX, sw.springY + headSpan * 0.34, sw.cx + ds * sw.halfW * 0.32),
            new THREE.Vector3(stairTraceryX, sw.springY + headSpan * 0.52, sw.cx + ds * sw.halfW * 0.68)
          );
          trimParts.push(
            applyMetricTubeUvs(
              new THREE.TubeGeometry(forkCurve, lowPoly ? 5 : 8, 0.032, 5, false),
              forkCurve.getLength(),
              0.032
            )
          );
        }
        if (!lowPoly) {
          const oculusR = Math.min(0.19, sw.halfW * 0.28);
          const oculus = applyMetricTubeUvs(
            new THREE.TorusGeometry(oculusR, 0.028, 6, 16),
            2 * Math.PI * oculusR,
            0.028
          );
          oculus.rotateY(Math.PI * 0.5);
          oculus.translate(stairTraceryX, sw.springY + headSpan * 0.58, sw.cx);
          trimParts.push(oculus);
        }
      }
    }

    // B. Authentic Low-Pitched Double-Slope Gothic Lead-Slate Aisle Roof tucked strictly INSIDE the
    //    Limestone Parapet (`|x| = 7.62..12.02m`, `z = -35.20..-1.30m`):
    //      • Center lead ridge (`|x| = 9.82m, top y = 13.52m`) cleanly clears the interior 2nd-level gallery
    //        barrel vault (`13.34m` crown) with zero poke-through!
    //      • Outer slope sheds rain to eaves (`|x| = 12.02m, top y = 13.06m`) behind the stone parapet.
    //      • Inner slope descends to a lead-flashed valley gutter (`|x| = 7.62m, top y = 13.20m`) strictly
    //        `0.22m` BELOW the clerestory stained-glass lancets (`baseY = 13.42m`), so all 3 stained-glass
    //        windows per bay glow 100% unobstructed from sill to pointed apex even from the aisle merlons!
    {
      const slopeLen = 33.90;
      const halfSpanW = 2.26;
      const roofThick = 0.16;
      const ridgeY = 13.44; // top face at ridge ≈ 13.52m
      const outerTilt = Math.atan2(0.46, 2.20); // ~11.8° down toward outer parapet eaves (top y ≈ 13.06m)
      const innerTilt = Math.atan2(0.32, 2.20); // ~8.3° down toward inner clerestory gutter (top y ≈ 13.20m)

      const outerSlope = applyMetricBoxUvs(
        new THREE.BoxGeometry(halfSpanW, roofThick, slopeLen),
        SLATE_TILES_PER_METER
      );
      outerSlope.rotateZ(sgn === 1 ? -outerTilt : outerTilt);
      outerSlope.translate(sgn * 10.92, ridgeY - 0.23, -18.25);
      slateParts.push(outerSlope);

      const innerSlope = applyMetricBoxUvs(
        new THREE.BoxGeometry(halfSpanW, roofThick, slopeLen),
        SLATE_TILES_PER_METER
      );
      innerSlope.rotateZ(sgn === 1 ? innerTilt : -innerTilt);
      innerSlope.translate(sgn * 8.72, ridgeY - 0.16, -18.25);
      slateParts.push(innerSlope);

      // Subtle weathered lead ridge roll crowning the center spine (`|x| = 9.82m, y = 13.52m`)
      const aisleRidgeRoll = applyMetricCylinderUvs(
        new THREE.CylinderGeometry(0.08, 0.09, slopeLen, 6),
        SLATE_TILES_PER_METER
      );
      aisleRidgeRoll.rotateX(Math.PI * 0.5);
      aisleRidgeRoll.translate(sgn * 9.82, ridgeY + 0.06, -18.25);
      slateParts.push(aisleRidgeRoll);

      // Carved limestone clerestory sill drip-mould strictly below `baseY = 13.42m` (`y = 13.20..13.38m`)
      const sillInX = sgn === 1 ? NAVE_X - 0.06 : -(NAVE_X + 0.22);
      const sillOutX = sgn === 1 ? NAVE_X + 0.22 : -(NAVE_X - 0.06);
      pushBox(trimParts, sillInX, sillOutX, 13.20, 13.38, -35.20, -1.30);

      // Carved Gothic Aisle Eaves Parapet, Moulded Cornice, Corbels & Merlons (`|x| = 12.06..12.60m`),
      // cleanly segmented strictly BETWEEN every flying-buttress pier (`pz ± 0.52m`) and stopping before the South Tower (`-1.30m`)!
      const pInX = sgn === 1 ? AISLE_X - 0.08 : -(AISLE_X + 0.34);
      const pOutX = sgn === 1 ? AISLE_X + 0.34 : -(AISLE_X - 0.08);
      const cInX = sgn === 1 ? AISLE_X - 0.10 : -(AISLE_X + 0.44);
      const cOutX = sgn === 1 ? AISLE_X + 0.44 : -(AISLE_X - 0.10);
      const corbX0 = sgn === 1 ? AISLE_X + 0.02 : -(AISLE_X + 0.40);
      const corbX1 = sgn === 1 ? AISLE_X + 0.40 : -(AISLE_X + 0.02);
      const parapetBays: ReadonlyArray<readonly [number, number]> = [
        [-35.30, -34.34],
        [-33.26, -27.94],
        [-26.86, -21.54],
        [-20.46, -15.14],
        [-14.06, -8.74],
        [-7.66, -4.14],
        [-3.06, -1.30],
      ];
      const corbelStep = lowPoly ? 2.6 : 1.55;
      for (const [bz0, bz1] of parapetBays) {
        // Strictly edge-to-edge vertical stack (ZERO 2cm overlaps between cornice, ashlar parapet, coping & merlons!)
        pushBox(trimParts, cInX, cOutX, 13.12, 13.34, bz0, bz1);
        pushBox(ashlarParts, pInX, pOutX, 13.34, 13.92, bz0, bz1);
        pushBox(trimParts, cInX, cOutX, 13.92, 14.08, bz0, bz1);
        const span = bz1 - bz0;
        if (span >= 1.1) {
          const count = Math.max(1, Math.floor((span - 0.40) / corbelStep));
          const step = (span - 0.40) / count;
          for (let ci = 0; ci < count; ci++) {
            const cz = bz0 + 0.20 + (ci + 0.5) * step;
            pushBox(trimParts, corbX0, corbX1, 12.88, 13.12, cz - 0.12, cz + 0.12);
            const merlonHalf = Math.min(0.40, step * 0.32);
            if (cz - merlonHalf > bz0 + 0.08 && cz + merlonHalf < bz1 - 0.08) {
              pushBox(trimParts, pInX, pOutX, 14.08, 14.34, cz - merlonHalf, cz + merlonHalf);
            }
          }
        }
      }
    }

    // Helper: Sloped bevelled limestone water-table weathering cap (42° authentic Gothic setback drip-slope)
    const pushSlopedWeatheringX = (
      xInnerAbs: number,
      xOuterAbs: number,
      yBot: number,
      yFrontTop: number,
      yBackTop: number,
      z0: number,
      z1: number
    ): void => {
      const wShape = new THREE.Shape();
      if (sgn === 1) {
        wShape.moveTo(xInnerAbs, yBot);
        wShape.lineTo(xOuterAbs, yBot);
        wShape.lineTo(xOuterAbs, yFrontTop);
        wShape.lineTo(xInnerAbs, yBackTop);
      } else {
        wShape.moveTo(-xOuterAbs, yBot);
        wShape.lineTo(-xInnerAbs, yBot);
        wShape.lineTo(-xInnerAbs, yBackTop);
        wShape.lineTo(-xOuterAbs, yFrontTop);
      }
      wShape.closePath();
      const wGeo = new THREE.ExtrudeGeometry(wShape, {
        depth: z1 - z0,
        bevelEnabled: false,
        steps: 1,
      });
      wGeo.translate(0, 0, z0);
      trimParts.push(applyCardinalBoxStoneUvs(wGeo, STONE_TILES_PER_METER));
    };

    // C. Seven Monumental High-Gothic Flying Buttresses along this flank (exact `CATHEDRAL_PIER_Z_LINES`!)
    //    Inner pier faces inset 8cm inside the wall (`AISLE_X - 0.08`) and every vertical tier stacked strictly
    //    edge-to-edge so ZERO coplanar faces fight the tower wall, parapet, or GothicPinnacle.glb plinths!
    for (const pz of CATHEDRAL_PIER_Z_LINES) {
      const isSouthTowerLine = pz > 0;
      const pierInnerAbs = AISLE_X - 0.08; // 12.08m — embedded cleanly behind 12.16m outer wall face!
      const pierMinX = sgn === 1 ? pierInnerAbs : -14.12;
      const pierMaxX = sgn === 1 ? 14.12 : -pierInnerAbs;
      const pierMidX = sgn * 13.28;
      const baseOuterAbs = 14.32;
      const lowOuterAbs = 14.12;
      const midOuterAbs = 13.78;

      // 1. Stepped Chamfered Base Plinth (`y = 0 -> 1.24m`) with clean 2cm limestone drip-edge overhang (zero coplanar seam!)
      const plinthMinX = sgn === 1 ? pierInnerAbs : -baseOuterAbs;
      const plinthMaxX = sgn === 1 ? baseOuterAbs : -pierInnerAbs;
      pushBox(trimParts, plinthMinX, plinthMaxX, 0.0, 0.92, pz - 0.72, pz + 0.72);
      pushSlopedWeatheringX(lowOuterAbs - 0.04, baseOuterAbs + 0.025, 0.922, 1.01, 1.24, pz - 0.73, pz + 0.73);

      // 2. Lower Stepped Outer Limestone Buttress Pier (`y = 0.92 -> 8.38m`, strictly below water-table!)
      pushBox(ashlarParts, pierMinX, pierMaxX, 0.92, 8.38, pz - 0.62, pz + 0.62);

      // Sloped 42° Limestone Water-Table Setback Weathering (`y = 8.38 -> 9.02m`, strictly non-overlapping!)
      const wtMinX = sgn === 1 ? pierInnerAbs : -(lowOuterAbs + 0.08);
      const wtMaxX = sgn === 1 ? lowOuterAbs + 0.08 : -pierInnerAbs;
      pushBox(trimParts, wtMinX, wtMaxX, 8.38, 8.54, pz - 0.70, pz + 0.70);
      pushSlopedWeatheringX(midOuterAbs - 0.04, lowOuterAbs + 0.055, 8.542, 8.65, 9.02, pz - 0.68, pz + 0.68);

      // 3. Upper Stepped Buttress Pier (`y = 8.54 -> 15.86m`)
      const midMinX = sgn === 1 ? pierInnerAbs : -midOuterAbs;
      const midMaxX = sgn === 1 ? midOuterAbs : -pierInnerAbs;
      pushBox(ashlarParts, midMinX, midMaxX, 8.54, 15.86, pz - 0.52, pz + 0.52);

      // Flat-Topped Moulded Crown Capital Table (`y = 15.86 -> 16.055m`, `|x| <= 13.82m`) cleanly receiving GothicPinnacle.glb
      // at `y = 16.06m` while staying strictly clear of its hanging waterspout bracket (`y = 15.66..15.86m`)!
      const capMinX = sgn === 1 ? pierInnerAbs : -(midOuterAbs + 0.04);
      const capMaxX = sgn === 1 ? midOuterAbs + 0.04 : -pierInnerAbs;
      pushBox(trimParts, capMinX, capMaxX, 15.86, 16.055, pz - 0.58, pz + 0.58);
      // Fallback projecting stone waterspout corbel (hidden once sculpted GothicPinnacle.glb loads!)
      const spoutX0 = sgn === 1 ? midOuterAbs - 0.04 : -(midOuterAbs + 0.66);
      const spoutX1 = sgn === 1 ? midOuterAbs + 0.66 : -(midOuterAbs - 0.04);
      pushBox(pinnacleFallbackParts, spoutX0, spoutX1, 15.68, 15.88, pz - 0.13, pz + 0.13);
      pushBox(
        pinnacleFallbackParts,
        sgn === 1 ? midOuterAbs - 0.04 : -(midOuterAbs + 0.34),
        sgn === 1 ? midOuterAbs + 0.34 : -(midOuterAbs - 0.04),
        15.44,
        15.68,
        pz - 0.16,
        pz + 0.16
      );

      // 4. Chamfered Vertical Corner Colonnettes & Recessed Gothic Blind-Lancet Pier Niches (Outer Pier Face!)
      const colSegs = lowPoly ? 5 : 8;
      for (const ds of [-1, 1] as const) {
        // Lower pier outer corner colonnette shafts (`y = 1.24..8.38m`)
        const lowCol = applyMetricCylinderUvs(
          new THREE.CylinderGeometry(0.085, 0.095, 7.14, colSegs),
          STONE_TILES_PER_METER
        );
        lowCol.translate(sgn * (lowOuterAbs - 0.02), 4.81, pz + ds * 0.56);
        trimParts.push(lowCol);

        // Upper pier outer corner colonnette shafts (`y = 9.02..15.86m`)
        const upCol = applyMetricCylinderUvs(
          new THREE.CylinderGeometry(0.072, 0.082, 6.84, colSegs),
          STONE_TILES_PER_METER
        );
        upCol.translate(sgn * (midOuterAbs - 0.02), 12.44, pz + ds * 0.46);
        trimParts.push(upCol);
      }

      // Lower Pier Outer Face: Pointed Gothic Blind-Lancet Niche Frame, Projecting Sill & Hood Mould (`y = 1.75..7.55m`)
      {
        const nFaceX = sgn * (lowOuterAbs + 0.05);
        const sillX0 = sgn === 1 ? lowOuterAbs - 0.02 : -(lowOuterAbs + 0.16);
        const sillX1 = sgn === 1 ? lowOuterAbs + 0.16 : -(lowOuterAbs - 0.02);
        pushBox(trimParts, sillX0, sillX1, 1.66, 1.84, pz - 0.48, pz + 0.48);
        for (const ds of [-1, 1] as const) {
          pushBox(
            trimParts,
            sgn === 1 ? lowOuterAbs - 0.02 : -(lowOuterAbs + 0.11),
            sgn === 1 ? lowOuterAbs + 0.11 : -(lowOuterAbs - 0.02),
            1.84,
            6.15,
            pz + ds * 0.34 - 0.06,
            pz + ds * 0.34 + 0.06
          );
        }
        // Central slender stone mullion splitting the blind lancet into twin Gothic tracery panels
        if (!lowPoly) {
          pushBox(
            trimParts,
            sgn === 1 ? lowOuterAbs - 0.02 : -(lowOuterAbs + 0.075),
            sgn === 1 ? lowOuterAbs + 0.075 : -(lowOuterAbs - 0.02),
            1.84,
            6.52,
            pz - 0.032,
            pz + 0.032
          );
        }
        pushPointedHoodArchYZ(trimParts, nFaceX, pz, 0.36, 6.12, 7.56, 0.075, lowPoly);
        // Sculpted stone finial boss crowning the blind lancet apex
        const boss = new THREE.OctahedronGeometry(0.10, 0);
        boss.scale(0.75, 1.4, 0.75);
        boss.translate(sgn * (lowOuterAbs + 0.08), 7.68, pz);
        trimParts.push(boss);
      }

      // Upper Pier Outer Face: Slender Gothic Blind-Lancet Tabernacle Niche (`y = 9.50..14.85m`)
      {
        const uFaceX = sgn * (midOuterAbs + 0.045);
        const uSillX0 = sgn === 1 ? midOuterAbs - 0.02 : -(midOuterAbs + 0.14);
        const uSillX1 = sgn === 1 ? midOuterAbs + 0.14 : -(midOuterAbs - 0.02);
        pushBox(trimParts, uSillX0, uSillX1, 9.42, 9.58, pz - 0.38, pz + 0.38);
        for (const ds of [-1, 1] as const) {
          pushBox(
            trimParts,
            sgn === 1 ? midOuterAbs - 0.02 : -(midOuterAbs + 0.095),
            sgn === 1 ? midOuterAbs + 0.095 : -(midOuterAbs - 0.02),
            9.58,
            13.68,
            pz + ds * 0.27 - 0.05,
            pz + ds * 0.27 + 0.05
          );
        }
        pushPointedHoodArchYZ(trimParts, uFaceX, pz, 0.28, 13.66, 14.86, 0.068, lowPoly);
      }

      // 5. Fallback procedural pinnacle (swapped out seamlessly once sculpted GothicPinnacle.glb loads!)
      pushOctagonalPinnacle(pinnacleFallbackParts, pierMidX, 16.06, pz, 0.38, 1.62, 1.88, lowPoly);

      // 6. Double-Tier Sculpted Carved-Stone Arched Gothic Flyers (sloped rainwater coping top + curved soffit ribs!)
      if (!isSouthTowerLine) {
        const xInAbs = NAVE_X - 0.10; // 7.52m — embedded cleanly into clerestory pilaster
        const xOutAbs = 12.68; // embedded cleanly into outer stepped buttress pier
        const xMidAbs = (xInAbs + xOutAbs) * 0.5;
        const flyerDepthZ = 0.44;
        const flyerCurveSegs = lowPoly ? 8 : 14;

        for (const [yBotOut, yCtrl, yBotIn, yTopOut, yTopIn, isUpper] of [
          [13.22, 14.34, 14.56, 13.78, 15.18, false],
          [14.88, 15.86, 16.06, 15.44, 16.64, true],
        ] as const) {
          const archShape = new THREE.Shape();
          if (sgn === 1) {
            // CCW trace in XY so ExtrudeGeometry normals point strictly outward
            archShape.moveTo(xInAbs, yTopIn);
            archShape.lineTo(xInAbs, yBotIn);
            archShape.quadraticCurveTo(xMidAbs, yCtrl, xOutAbs, yBotOut);
            archShape.lineTo(xOutAbs, yTopOut);
            archShape.closePath();
          } else {
            // Mirrored CCW trace for -X West flank (left = -xOutAbs, right = -xInAbs)
            archShape.moveTo(-xOutAbs, yTopOut);
            archShape.lineTo(-xOutAbs, yBotOut);
            archShape.quadraticCurveTo(-xMidAbs, yCtrl, -xInAbs, yBotIn);
            archShape.lineTo(-xInAbs, yTopIn);
            archShape.closePath();
          }
          const flyerGeo = new THREE.ExtrudeGeometry(archShape, {
            depth: flyerDepthZ,
            bevelEnabled: false,
            steps: 1,
            curveSegments: flyerCurveSegs,
          });
          flyerGeo.translate(0, 0, pz - flyerDepthZ * 0.5);
          ashlarParts.push(applyCardinalBoxStoneUvs(flyerGeo, STONE_TILES_PER_METER));

          // Overhanging bevelled weathered limestone coping slab crowning each sloped flyer spine
          const dx = xOutAbs - xInAbs;
          const dy = yTopOut - yTopIn;
          const copingLen = Math.hypot(dx, dy) + 0.16;
          const copingAngle = Math.atan2(dy, dx);
          const copingGeo = applyMetricBoxUvs(
            new THREE.BoxGeometry(copingLen, isUpper ? 0.17 : 0.13, flyerDepthZ + 0.16),
            STONE_TILES_PER_METER
          );
          copingGeo.rotateZ(sgn === 1 ? copingAngle : -copingAngle);
          copingGeo.translate(
            sgn * xMidAbs,
            (yTopIn + yTopOut) * 0.5 + (isUpper ? 0.065 : 0.045),
            pz
          );
          trimParts.push(copingGeo);

          // Sculpted stone soffit arch-rib moulding tracing the curved underside of the flyer
          if (!lowPoly) {
            const ribCurve = new THREE.QuadraticBezierCurve3(
              new THREE.Vector3(sgn * xInAbs, yBotIn, pz),
              new THREE.Vector3(sgn * xMidAbs, yCtrl, pz),
              new THREE.Vector3(sgn * xOutAbs, yBotOut, pz)
            );
            trimParts.push(
              applyMetricTubeUvs(
                new THREE.TubeGeometry(ribCurve, 12, 0.08, 6, false),
                ribCurve.getLength(),
                0.08
              )
            );
          }
        }

        // Slender vertical Gothic arcade colonnette struts with moulded stone bases & capitals uniting the two flyers
        const strutXs = lowPoly ? [10.1] : [8.95, 10.1, 11.25];
        for (const sx of strutXs) {
          const tSpan = (sx - xInAbs) / (xOutAbs - xInAbs);
          const yLowTop = 15.18 + (13.78 - 15.18) * tSpan;
          const yUpBot =
            (1 - tSpan) * (1 - tSpan) * 16.06 +
            2 * (1 - tSpan) * tSpan * 15.86 +
            tSpan * tSpan * 14.88;
          const strutH = Math.max(0.65, yUpBot - yLowTop + 0.16);
          const strut = applyMetricCylinderUvs(
            new THREE.CylinderGeometry(0.082, 0.092, strutH, lowPoly ? 5 : 8),
            STONE_TILES_PER_METER
          );
          strut.translate(sgn * sx, (yLowTop + yUpBot) * 0.5, pz);
          trimParts.push(strut);

          if (!lowPoly) {
            const baseRing = applyMetricCylinderUvs(
              new THREE.CylinderGeometry(0.115, 0.145, 0.12, 8),
              STONE_TILES_PER_METER
            );
            baseRing.translate(sgn * sx, yLowTop + 0.06, pz);
            trimParts.push(baseRing);

            const capRing = applyMetricCylinderUvs(
              new THREE.CylinderGeometry(0.145, 0.105, 0.12, 8),
              STONE_TILES_PER_METER
            );
            capRing.translate(sgn * sx, yUpBot - 0.06, pz);
            trimParts.push(capRing);
          }
        }
      }
    }

    // D. Upper Nave Clerestory Exterior Cornice, Crenellated Parapet Wall & Pier Pilasters (`|x| = 7.62m`, `y = 13.4..16.9m`)
    {
      const cMinX = sgn === 1 ? NAVE_X - 0.08 : -(NAVE_X + 0.36);
      const cMaxX = sgn === 1 ? NAVE_X + 0.36 : -(NAVE_X - 0.08);
      // Moulded eaves parapet crowning the upper clerestory lunettes right below the slate nave roof (stops cleanly before South Tower!)
      pushBox(trimParts, cMinX, cMaxX, 16.22, 16.68, -35.30, -1.18);
      // Crenellated upper clerestory coping merlons along the nave roofline
      const naveStep = lowPoly ? 3.2 : 1.75;
      for (let nz = -34.0; nz <= -1.75; nz += naveStep) {
        pushBox(trimParts, cMinX, cMaxX, 16.68, 16.92, nz - 0.44, nz + 0.44);
      }
      // Vertical stone clerestory pilasters receiving each flying buttress at exact bay piers (strictly edge-to-edge below parapet!)
      for (const pz of CATHEDRAL_PIER_Z_LINES) {
        if (pz > 0) continue;
        pushBox(ashlarParts, cMinX, cMaxX, 13.20, 16.22, pz - 0.40, pz + 0.40);
      }
    }

    // E. Steep 48° Weathered Blue-Slate Pitched Nave Roof Slope (`|x| = 0 .. 7.86m`, `y = 16.32 .. 24.42m`)
    {
      const runX = 7.88;
      const riseY = RIDGE_Y - 16.25; // 8.15m
      const rafterLen = Math.hypot(runX, riseY) + 0.25; // 11.59m
      const roofLenZ = 39.75; // Full cathedral length `-35.50 .. +4.25m`
      const roofSlope = applyMetricBoxUvs(
        new THREE.BoxGeometry(rafterLen, 0.28, roofLenZ),
        SLATE_TILES_PER_METER
      );
      const pitchAngle = Math.atan2(riseY, runX);
      roofSlope.rotateZ(sgn === 1 ? -pitchAngle : pitchAngle);
      roofSlope.translate(sgn * (runX * 0.5), 16.25 + riseY * 0.5, -15.62);
      slateParts.push(roofSlope);
    }
  }

  // Ornate Antique-Brass & Lead Gothic Roof Ridge Cresting running the full 39.5m roof spine (`y = 24.42m`)
  {
    const ridgeBeam = applyMetricCylinderUvs(
      new THREE.CylinderGeometry(0.14, 0.16, 39.5, 8),
      0.5
    );
    ridgeBeam.rotateX(Math.PI * 0.5);
    ridgeBeam.translate(0, RIDGE_Y + 0.08, -15.62);
    brassParts.push(ridgeBeam);

    // Repeating sculpted Gothic fleur-de-lis roof crest spikes along the ridge
    const crestStep = lowPoly ? 2.4 : 1.45;
    for (let z = -34.2; z <= 3.0; z += crestStep) {
      const spike = new THREE.ConeGeometry(0.08, 0.52, 5);
      spike.translate(0, RIDGE_Y + 0.36, z);
      brassParts.push(spike);
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // 3. NORTH FAR STAINED-GLASS APSE EXTERIOR (`z = -35.40m`):
  //    Stepped Apse Buttresses, Exterior Hood Moulds on All 3 Glowing Apse Lancets & Gable Coping
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  {
    const nZ = NORTH_Z - 0.16; // -35.41m (outer face of carved apse wall!)
    // Solid North end walls closing the two outer 2nd-level side galleries (`|x| = 7.62..12.16m`, `y = 0..13.30m`)
    for (const sgn of [-1, 1] as const) {
      const xA = sgn === 1 ? NAVE_X : -AISLE_X;
      const xB = sgn === 1 ? AISLE_X : -NAVE_X;
      pushBox(ashlarParts, xA, xB, 0, 13.30, nZ - 0.10, -34.70);
      // Heavy stepped North Apse corner buttresses (`|x| = 7.62m`) + outer lancet buttresses (`|x| = 3.85m`)
      for (const [bx, topY] of [
        [sgn * 7.62, 16.45],
        [sgn * 3.85, 15.80],
      ] as const) {
        pushBox(ashlarParts, bx - 0.45, bx + 0.45, 0, 8.40, nZ - 0.92, nZ + 0.04);
        pushBox(trimParts, bx - 0.52, bx + 0.52, 8.36, 8.58, nZ - 1.00, nZ + 0.06);
        pushBox(ashlarParts, bx - 0.38, bx + 0.38, 8.58, topY, nZ - 0.68, nZ + 0.04);
        pushOctagonalPinnacle(pinnacleFallbackParts, bx, topY, nZ - 0.36, 0.28, 1.35, 1.45, lowPoly);
      }
    }

    // Exterior horizontal stringcourses across the North Apse (`y = 7.65m` lancet sill & `y = 1.45m` dado)
    pushBox(trimParts, -12.24, 12.24, 0.0, 0.65, nZ - 0.22, nZ + 0.04);
    pushBox(trimParts, -7.85, 7.85, 7.52, 7.80, nZ - 0.34, nZ + 0.04);
    pushBox(trimParts, -12.24, 12.24, 13.14, 13.42, nZ - 0.22, nZ + 0.04);

    // Sculpted Exterior Hood Moulds framing all 3 real glowing Far Apse Stained-Glass Lancets!
    for (const [cx, hw, sy, ay] of [
      [-2.42, 0.80, 12.65, 14.58],
      [0.0, 0.98, 13.72, 16.14],
      [2.42, 0.80, 12.65, 14.58],
    ] as const) {
      pushPointedHoodArchXY(trimParts, cx, hw, sy, ay, nZ - 0.10, 0.14, lowPoly, 0.80, 0.66);
      for (const ds of [-1, 1] as const) {
        pushBox(trimParts, cx + ds * hw - 0.09, cx + ds * hw + 0.09, 7.78, sy + 0.04, nZ - 0.16, nZ + 0.02);
      }
    }

    // Lower North Apse exterior Gothic blind arcade (`y = 1.25..6.85m`) facing the North Apse Orchard Bench
    for (const bx of [-2.42, 0.0, 2.42]) {
      pushPointedHoodArchXY(trimParts, bx, 0.82, 5.15, 6.72, nZ - 0.08, 0.11, lowPoly);
      for (const ds of [-1, 1] as const) {
        pushBox(trimParts, bx + ds * 0.82 - 0.08, bx + ds * 0.82 + 0.08, 1.25, 5.18, nZ - 0.14, nZ + 0.02);
      }
    }

    // Steep raking stone coping on the North Apse gable + crowning apex finial
    for (const sgn of [-1, 1] as const) {
      const rake = new THREE.LineCurve3(
        new THREE.Vector3(sgn * NAVE_X, 16.35, nZ - 0.12),
        new THREE.Vector3(0, RIDGE_Y + 0.10, nZ - 0.12)
      );
      trimParts.push(
        applyMetricTubeUvs(
          new THREE.TubeGeometry(rake, 4, 0.22, 6, false),
          rake.getLength(),
          0.22
        )
      );
    }
    pushOctagonalPinnacle(trimParts, 0, RIDGE_Y, nZ - 0.10, 0.26, 1.15, 1.45, lowPoly);
  }

  const ashlarGeo = mergeStaticGeometries(ashlarParts);
  const trimGeo = mergeStaticGeometries(trimParts);
  const pinnacleFallbackGeo = mergeStaticGeometries(pinnacleFallbackParts);
  const westworkTrimFallbackGeo = mergeStaticGeometries(westworkTrimFallbackParts);
  const westworkTrimFallbackIronGeo = mergeStaticGeometries(westworkTrimFallbackIronParts);
  const slateRoofGeo = mergeStaticGeometries(slateParts);
  const darkIronGeo = mergeStaticGeometries(ironParts);
  const brassGeo = mergeStaticGeometries(brassParts);

  for (const arr of [
    ashlarParts,
    trimParts,
    pinnacleFallbackParts,
    westworkTrimFallbackParts,
    westworkTrimFallbackIronParts,
    slateParts,
    ironParts,
    brassParts,
  ]) {
    for (const g of arr) g.dispose();
  }

  return {
    ashlarGeo,
    trimGeo,
    pinnacleFallbackGeo,
    westworkTrimFallbackGeo,
    westworkTrimFallbackIronGeo,
    slateRoofGeo,
    darkIronGeo,
    brassGeo,
    dispose: () => {
      ashlarGeo.dispose();
      trimGeo.dispose();
      pinnacleFallbackGeo.dispose();
      westworkTrimFallbackGeo.dispose();
      westworkTrimFallbackIronGeo.dispose();
      slateRoofGeo.dispose();
      darkIronGeo.dispose();
      brassGeo.dispose();
    },
  };
}
