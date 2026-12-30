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
  flipTriangleWinding,
  mergeStaticGeometries,
  traceScholarLancetOpeningPath,
} from './greatHallCathedralGeometry';
import {
  CATHEDRAL_EXTERIOR_HALF_X,
  CATHEDRAL_EXTERIOR_NORTH_Z,
  CATHEDRAL_EXTERIOR_RIDGE_Y,
  CATHEDRAL_PIER_Z_LINES,
  CATHEDRAL_TOWER_TOP_Y,
} from './greatHallCourtyardMath';

export interface GreatHallExteriorGeometries {
  ashlarGeo: THREE.BufferGeometry;
  trimGeo: THREE.BufferGeometry;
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
  // Base plinth
  const plinth = applyMetricCylinderUvs(
    new THREE.CylinderGeometry(radius * 1.18, radius * 1.28, 0.28, segs),
    STONE_TILES_PER_METER
  );
  plinth.translate(cx, baseY + 0.14, cz);
  target.push(plinth);
  // Moulded shaft
  const shaft = applyMetricCylinderUvs(
    new THREE.CylinderGeometry(radius * 0.94, radius, shaftH, segs),
    STONE_TILES_PER_METER
  );
  shaft.translate(cx, baseY + 0.28 + shaftH * 0.5, cz);
  target.push(shaft);
  // Cornice collar
  const cap = applyMetricCylinderUvs(
    new THREE.CylinderGeometry(radius * 1.16, radius * 0.98, 0.18, segs),
    STONE_TILES_PER_METER
  );
  cap.translate(cx, baseY + 0.28 + shaftH + 0.09, cz);
  target.push(cap);
  // Tapering Gothic octagonal spirelet
  const spireBaseY = baseY + 0.28 + shaftH + 0.18;
  const spire = applyMetricCylinderUvs(
    new THREE.CylinderGeometry(0.035, radius * 0.92, spireH, segs),
    STONE_TILES_PER_METER
  );
  spire.translate(cx, spireBaseY + spireH * 0.5, cz);
  target.push(spire);
  // Carved finial bud crowning the spire tip
  const bud = new THREE.OctahedronGeometry(Math.max(0.09, radius * 0.34), lowPoly ? 0 : 1);
  bud.scale(0.85, 1.45, 0.85);
  bud.translate(cx, spireBaseY + spireH + 0.10, cz);
  target.push(bud);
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
 * Generates the complete 1:1 4-elevation Great Hall Cathedral Exterior.
 */
export function createGreatHallExteriorGeometries(lowPoly = false): GreatHallExteriorGeometries {
  const ashlarParts: THREE.BufferGeometry[] = [];
  const trimParts: THREE.BufferGeometry[] = [];
  const slateParts: THREE.BufferGeometry[] = [];
  const ironParts: THREE.BufferGeometry[] = [];
  const brassParts: THREE.BufferGeometry[] = [];

  const NORTH_Z = CATHEDRAL_EXTERIOR_NORTH_Z; // -35.25m (outer face of carved apse wall = -35.40m)
  const AISLE_X = CATHEDRAL_EXTERIOR_HALF_X; // 12.16m
  const NAVE_X = 7.62; // Outer face of main nave clerestory walls
  const RIDGE_Y = CATHEDRAL_EXTERIOR_RIDGE_Y; // 24.40m

  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // 1. SOUTH WESTWORK ENTRANCE FACADE (`z = +4.12m`): Splayed Porch, Exterior Rose Window,
  //    Steep Nave Gable Pediment & Twin Flanking Gothic Stairwell Towers (`|x| = 7.62..12.16m`)
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  {
    const fZ = 4.12;

    // A. Walkable Chamfered Limestone Entrance Threshold & Broad Porch Terrace (`z = 3.52..5.95m`)
    //    Low 4cm sill right under the open doorway so Odysseus glides smoothly outside with zero step snag!
    pushBox(trimParts, -2.28, 2.28, 0.0, 0.04, 3.40, 4.30);
    // Flanking entrance portal plinth pedestals outside the doorway (`|x| = 1.98..3.35m`)
    for (const sgn of [-1, 1] as const) {
      const xA = sgn === 1 ? 1.98 : -3.35;
      const xB = sgn === 1 ? 3.35 : -1.98;
      pushBox(trimParts, xA, xB, 0.0, 0.42, 4.02, 5.45);
    }

    // B. Deep Splayed 3-Order High-Gothic Exterior Entrance Porch (`z = 4.08 .. 5.45m`, open width `3.92m -> 4.90m`)
    for (const sgn of [-1, 1] as const) {
      // Three stepped exterior jamb colonnettes framing the recessed oak cathedral doors
      const jambOrders: Array<[number, number, number]> = [
        [2.16, 4.24, 0.16],
        [2.48, 4.62, 0.19],
        [2.82, 5.04, 0.24],
      ];
      for (const [jx, jz, jr] of jambOrders) {
        const col = applyMetricCylinderUvs(
          new THREE.CylinderGeometry(jr * 0.92, jr, 4.68, lowPoly ? 7 : 12),
          STONE_TILES_PER_METER
        );
        col.translate(sgn * jx, 0.42 + 2.34, jz);
        trimParts.push(col);
        const cap = applyMetricCylinderUvs(
          new THREE.CylinderGeometry(jr * 1.48, jr * 0.95, 0.36, lowPoly ? 7 : 12),
          STONE_TILES_PER_METER
        );
        cap.translate(sgn * jx, 5.26, jz);
        trimParts.push(cap);
      }

      // Solid splayed porch wing buttress cheeks (`z = 4.05..5.30m`) rising to twin flanking porch pinnacles!
      const cheekMinX = sgn === 1 ? 2.52 : -3.28;
      const cheekMaxX = sgn === 1 ? 3.28 : -2.52;
      pushBox(ashlarParts, cheekMinX, cheekMaxX, 0.42, 7.35, 4.05, 5.26);
      pushBox(trimParts, cheekMinX - 0.08, cheekMaxX + 0.08, 7.32, 7.56, 3.98, 5.36);
      pushOctagonalPinnacle(trimParts, sgn * 2.90, 7.56, 4.96, 0.26, 1.35, 1.25, lowPoly);
    }

    // Carved exterior lintel transom (`y = 4.92..5.28m`) + recessed stone tympanum backing (`y = 5.28..7.65m`)
    pushBox(trimParts, -2.55, 2.55, 4.92, 5.26, 4.06, 4.68);
    // Pointed stone porch roof vault & 3-order cascading exterior archivolts (`z = 4.30, 4.72, 5.14m`)
    pushPointedHoodArchXY(trimParts, 0, 2.18, 5.14, 7.45, 4.30, 0.14, lowPoly);
    pushPointedHoodArchXY(trimParts, 0, 2.50, 5.16, 7.82, 4.72, 0.17, lowPoly);
    pushPointedHoodArchXY(trimParts, 0, 2.86, 5.20, 8.24, 5.14, 0.20, lowPoly);

    // Sculpted Gothic Porch Gablet Pediment (`y = 5.24..9.45m` at `z = 4.96..5.26m`) with blind quatrefoil & finial!
    {
      const porchRoofShape = new THREE.Shape();
      porchRoofShape.moveTo(-3.16, 5.22);
      porchRoofShape.lineTo(-2.78, 5.22);
      porchRoofShape.quadraticCurveTo(-1.90, 7.36, 0, 8.18);
      porchRoofShape.quadraticCurveTo(1.90, 7.36, 2.78, 5.22);
      porchRoofShape.lineTo(3.16, 5.22);
      porchRoofShape.lineTo(3.16, 5.56);
      porchRoofShape.lineTo(0, 9.42);
      porchRoofShape.lineTo(-3.16, 5.56);
      porchRoofShape.closePath();

      const gabletGeo = applyCardinalBoxStoneUvs(
        new THREE.ExtrudeGeometry(porchRoofShape, {
          depth: 1.08,
          bevelEnabled: false,
          steps: 1,
          curveSegments: lowPoly ? 8 : 16,
        }),
        STONE_TILES_PER_METER
      );
      gabletGeo.translate(0, 0, 4.10);
      ashlarParts.push(gabletGeo);

      // Raking moulded stone coping along the porch gablet + crowning finial
      for (const sgn of [-1, 1] as const) {
        const rakeCurve = new THREE.LineCurve3(
          new THREE.Vector3(sgn * 3.22, 5.56, 5.18),
          new THREE.Vector3(0, 9.52, 5.18)
        );
        trimParts.push(
          applyMetricTubeUvs(
            new THREE.TubeGeometry(rakeCurve, 2, 0.14, 6, false),
            rakeCurve.getLength(),
            0.14
          )
        );
      }
      pushOctagonalPinnacle(trimParts, 0, 9.42, 5.14, 0.18, 0.62, 0.85, lowPoly);
    }

    // Horizontal Westwork stringcourses tying the central facade seamlessly into the Twin Towers
    pushBox(trimParts, -7.62, 7.62, 8.32, 8.58, fZ - 0.04, fZ + 0.34);
    pushBox(trimParts, -7.62, 7.62, 11.24, 11.48, fZ - 0.04, fZ + 0.28);
    // Upper gable gallery cornice tucked cleanly INSIDE the sloped nave gable rakes (`|x| <= 5.65m` at `y = 18.40m`)
    pushBox(trimParts, -5.65, 5.65, 18.25, 18.54, fZ - 0.04, fZ + 0.34);

    // Sculpted South Facade Lower Blind Lancets flanking the Entrance Porch (`|x| = 4.55, 6.05m`)
    for (const sgn of [-1, 1] as const) {
      for (const lx of [4.62, 6.12]) {
        pushPointedHoodArchXY(trimParts, sgn * lx, 0.56, 5.55, 7.15, fZ + 0.08, 0.10, lowPoly);
        for (const ds of [-1, 1] as const) {
          pushBox(trimParts, sgn * lx + ds * 0.56 - 0.08, sgn * lx + ds * 0.56 + 0.08, 1.35, 5.58, fZ - 0.02, fZ + 0.14);
        }
        pushBox(trimParts, sgn * lx - 0.68, sgn * lx + 0.68, 1.24, 1.42, fZ - 0.02, fZ + 0.20);
      }
      // Sculpted Upper Gallery Blind Arcade flanking the Rose Window (`y = 8.60..11.15m`)
      for (const ux of [4.35, 5.78]) {
        pushPointedHoodArchXY(trimParts, sgn * ux, 0.52, 10.18, 11.02, fZ + 0.08, 0.09, lowPoly);
        for (const ds of [-1, 1] as const) {
          pushBox(trimParts, sgn * ux + ds * 0.52 - 0.07, sgn * ux + ds * 0.52 + 0.07, 8.58, 10.20, fZ - 0.02, fZ + 0.12);
        }
      }
    }

    // C. Exterior Sculpted 5.44m Cathedral Rose Window Embrasure & Wheel Bar-Tracery (`y = 14.45m, r = 2.72m`)
    {
      const ROSE_Y = 14.45;
      const ROSE_R = 2.72;
      const ringSegs = lowPoly ? 24 : 44;
      for (const [dr, tr, dz] of [
        [0.04, 0.14, 0.04],
        [0.24, 0.16, 0.14],
        [0.46, 0.14, 0.24],
      ] as const) {
        const ring = applyMetricTubeUvs(
          new THREE.TorusGeometry(ROSE_R + dr, tr, lowPoly ? 7 : 10, ringSegs),
          2 * Math.PI * (ROSE_R + dr),
          tr
        );
        ring.translate(0, ROSE_Y, fZ + dz);
        trimParts.push(ring);
      }
      // Deeply undercut exterior stone wheel-tracery (12 radial mullions + inner oculus ring)
      // sitting cleanly proud of the two-sided Rose Window stained glass!
      const innerRing = applyMetricTubeUvs(
        new THREE.TorusGeometry(0.94, 0.065, 7, lowPoly ? 20 : 32),
        2 * Math.PI * 0.94,
        0.065
      );
      innerRing.translate(0, ROSE_Y, fZ + 0.02);
      trimParts.push(innerRing);
      const midRing = applyMetricTubeUvs(
        new THREE.TorusGeometry(1.88, 0.055, 6, lowPoly ? 24 : 36),
        2 * Math.PI * 1.88,
        0.055
      );
      midRing.translate(0, ROSE_Y, fZ + 0.02);
      trimParts.push(midRing);
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        const spoke = applyMetricCylinderUvs(
          new THREE.CylinderGeometry(0.048, 0.048, ROSE_R - 0.10, 6),
          STONE_TILES_PER_METER
        );
        spoke.rotateZ(a - Math.PI * 0.5);
        spoke.translate(
          Math.cos(a) * (ROSE_R * 0.5),
          ROSE_Y + Math.sin(a) * (ROSE_R * 0.5),
          fZ + 0.02
        );
        trimParts.push(spoke);
      }
      // Soaring exterior pointed relieving arch above the Rose Window
      pushPointedHoodArchXY(trimParts, 0, 3.48, ROSE_Y - 0.12, 18.78, fZ + 0.22, 0.18, lowPoly);
    }

    // D. Central Steep Nave Gable Coping, Blind Trefoil Arcade & Ridge Spire Finial (`y = 18.5..24.4m`)
    for (const gx of [-1.85, 0, 1.85]) {
      const topH = gx === 0 ? 22.15 : 20.65;
      pushPointedHoodArchXY(trimParts, gx, 0.55, topH - 0.92, topH, fZ + 0.08, 0.09, lowPoly);
      for (const ds of [-1, 1] as const) {
        pushBox(trimParts, gx + ds * 0.55 - 0.07, gx + ds * 0.55 + 0.07, 18.54, topH - 0.90, fZ - 0.02, fZ + 0.12);
      }
    }
    for (const sgn of [-1, 1] as const) {
      const gableRake = new THREE.LineCurve3(
        new THREE.Vector3(sgn * NAVE_X, 16.35, fZ + 0.16),
        new THREE.Vector3(0, RIDGE_Y + 0.10, fZ + 0.16)
      );
      trimParts.push(
        applyMetricTubeUvs(
          new THREE.TubeGeometry(gableRake, 4, 0.22, 6, false),
          gableRake.getLength(),
          0.22
        )
      );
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

      // Lower tower base (`y = 0..13.36m`) cleanly encloses the south end of the stairwell without blocking
      // the outer stairwell lancets (`z = +2.58m` is on the outer side wall, so keep `y < 13.36m` flush as a solid
      // SOUTH face `z = 3.68..4.22m` and rise the full 4-sided belfry tower cleanly ABOVE `y = 13.20m`!)
      // South face solid wall (`y = 0..13.36m`, `z = 3.66..4.22m`, zero obstruction inside stairwell!)
      pushBox(ashlarParts, xIn, xOut, 0, 13.36, 3.66, tMaxZ);
      // Full 4-sided Gothic Belfry Tower rising cleanly ABOVE the stairwell roof (`y = 13.20 .. 25.60m`)
      pushBox(ashlarParts, xIn, xOut, 13.20, CATHEDRAL_TOWER_TOP_Y, tMinZ, tMaxZ);

      // Stepped corner buttresses on the South face & outer corners of each tower (`y = 0..24.8m`)
      const innerButtX = sgn * (NAVE_X + 0.12);
      const outerButtX = sgn * (AISLE_X - 0.12);
      for (const bx of [innerButtX, outerButtX]) {
        // South-facing projecting buttress pier (`z = 4.18..4.78m` lower -> stepping back cleanly with height!)
        pushBox(ashlarParts, bx - 0.42, bx + 0.42, 0, 8.40, tMaxZ - 0.06, tMaxZ + 0.62);
        pushBox(trimParts, bx - 0.48, bx + 0.48, 8.36, 8.58, tMaxZ - 0.08, tMaxZ + 0.70);
        pushBox(ashlarParts, bx - 0.36, bx + 0.36, 8.58, 16.40, tMaxZ - 0.06, tMaxZ + 0.46);
        pushBox(trimParts, bx - 0.42, bx + 0.42, 16.36, 16.56, tMaxZ - 0.08, tMaxZ + 0.54);
        pushBox(ashlarParts, bx - 0.30, bx + 0.30, 16.56, 24.40, tMaxZ - 0.06, tMaxZ + 0.30);
      }

      // Moulded horizontal tower stringcourses at exact gallery (`8.40m`), eaves (`13.36m`), belfry (`18.40m`), & parapet (`25.4m`)
      for (const sy of [8.40, 13.36, 18.40, CATHEDRAL_TOWER_TOP_Y - 0.18]) {
        const zA = sy < 13.2 ? 3.60 : tMinZ - 0.14;
        pushBox(trimParts, xIn - 0.14, xOut + 0.14, sy - 0.12, sy + 0.14, zA, tMaxZ + 0.18);
      }

      // Twin tall Gothic belfry louvred lancets on the South face (`y = 18.8..24.0m`) + dark recessed louvres
      for (const dOff of [-0.95, 0.95]) {
        const lx = tCx + dOff;
        pushPointedHoodArchXY(trimParts, lx, 0.58, 22.35, 23.85, tMaxZ + 0.08, 0.11, lowPoly);
        for (const ds of [-1, 1] as const) {
          pushBox(trimParts, lx + ds * 0.58 - 0.08, lx + ds * 0.58 + 0.08, 18.80, 22.38, tMaxZ - 0.02, tMaxZ + 0.12);
        }
        // Dark wrought-iron acoustic belfry louvre slats recessed cleanly on the tower face
        pushBox(ironParts, lx - 0.50, lx + 0.50, 18.85, 22.95, tMaxZ - 0.01, tMaxZ + 0.03);
        if (!lowPoly) {
          for (let li = 0; li < 6; li++) {
            const ly = 19.20 + li * 0.62;
            pushBox(trimParts, lx - 0.50, lx + 0.50, ly, ly + 0.08, tMaxZ + 0.01, tMaxZ + 0.09);
          }
        }
      }
      // Also matching paired belfry lancets on the outer flank (`|x| = 12.16m`) of each tower
      const flankX = sgn * (AISLE_X + 0.02);
      for (const bz of [0.35, 2.45]) {
        pushPointedHoodArchYZ(trimParts, flankX + sgn * 0.06, bz, 0.58, 22.35, 23.85, 0.11, lowPoly);
        pushBox(ironParts, Math.min(flankX, flankX + sgn * 0.04), Math.max(flankX, flankX + sgn * 0.04), 18.85, 22.95, bz - 0.48, bz + 0.48);
      }

      // Lower south-tower sculptural blind arches (`y = 1.4..7.2m` & `y = 8.9..12.6m`)
      pushPointedHoodArchXY(trimParts, tCx, 1.05, 5.25, 7.15, tMaxZ + 0.08, 0.12, lowPoly);
      for (const ds of [-1, 1] as const) {
        pushBox(trimParts, tCx + ds * 1.05 - 0.09, tCx + ds * 1.05 + 0.09, 1.35, 5.28, tMaxZ - 0.02, tMaxZ + 0.14);
      }
      pushPointedHoodArchXY(trimParts, tCx, 0.85, 11.45, 12.65, tMaxZ + 0.08, 0.10, lowPoly);

      // Gothic crenellated tower parapet + 4 soaring octagonal corner pinnacles crowning each tower (`y = 25.6..29.2m`)
      for (const pz of [tMinZ + 0.30, tMaxZ - 0.30]) {
        pushOctagonalPinnacle(trimParts, sgn * (NAVE_X + 0.42), CATHEDRAL_TOWER_TOP_Y, pz, 0.34, 1.65, 1.85, lowPoly);
        pushOctagonalPinnacle(trimParts, sgn * (AISLE_X - 0.42), CATHEDRAL_TOWER_TOP_Y, pz, 0.34, 1.65, 1.85, lowPoly);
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
    { cx: 2.58, halfW: 0.64, baseY: 4.85, springY: 7.40, apexY: 8.45 },
    { cx: -0.25, halfW: 0.62, baseY: 6.45, springY: 9.85, apexY: 11.05 },
    { cx: -2.85, halfW: 0.62, baseY: 8.15, springY: 10.65, apexY: 11.75 },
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
      flankShape.lineTo(-8.15, 13.30);
      flankShape.lineTo(-35.30, 13.30);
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

      // Exterior moulded base plinth, stringcourses (`y = 8.40m`), and aisle eaves cornice (`y = 13.28m`)
      const xA = sgn === 1 ? AISLE_X - 0.04 : -(AISLE_X + 0.24);
      const xB = sgn === 1 ? AISLE_X + 0.24 : -(AISLE_X - 0.04);
      pushBox(trimParts, xA, xB, 0.0, 0.65, -35.35, 3.85);
      pushBox(trimParts, xA, xB, 8.32, 8.56, -35.35, 3.85);
      pushBox(trimParts, xA, xB, 13.14, 13.42, -35.35, 3.85);

      // Exterior bevelled hood moulds & sills framing all 8 Scholar Windows + 4 Stairwell Lancets on this side,
      // plus ground-story Gothic blind arches centered in each 6.40m nave bay (proud of wall face for crisp shadow relief!).
      const extFaceX = sgn * (AISLE_X + 0.22);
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
          pushPointedHoodArchYZ(trimParts, extFaceX, wz, ws.halfW + 0.08, ws.springY, ws.apexY + 0.12, 0.10, lowPoly);
          pushBox(
            trimParts,
            Math.min(extFaceX - sgn * 0.16, extFaceX + sgn * 0.14),
            Math.max(extFaceX - sgn * 0.16, extFaceX + sgn * 0.14),
            ws.baseY - 0.12,
            ws.baseY + 0.04,
            wz - ws.halfW - 0.14,
            wz + ws.halfW + 0.14
          );
        }
      }
      // Exterior hood moulds & sills for all 4 sunlit Stairwell Lancets on this flank
      for (const sw of stairOuterWindows) {
        pushPointedHoodArchYZ(trimParts, extFaceX, sw.cx, sw.halfW + 0.08, sw.springY, sw.apexY + 0.12, 0.10, lowPoly);
        pushBox(
          trimParts,
          Math.min(extFaceX - sgn * 0.16, extFaceX + sgn * 0.14),
          Math.max(extFaceX - sgn * 0.16, extFaceX + sgn * 0.14),
          sw.baseY - 0.12,
          sw.baseY + 0.04,
          sw.cx - sw.halfW - 0.14,
          sw.cx + sw.halfW + 0.14
        );
      }
    }

    // B. Sloped Weathered Slate Lean-To Aisle Roof (`|x| = 7.62..12.42m`, `y = 13.30..14.32m`, `z = -35.30..-1.10m`)
    {
      const slopeW = 4.92;
      const slopeLen = 34.30; // Covers nave bays & north end of stairwell right up to the South Tower belfry!
      const aisleRoof = applyMetricBoxUvs(new THREE.BoxGeometry(slopeW, 0.22, slopeLen), SLATE_TILES_PER_METER);
      const tilt = Math.atan2(1.06, 4.78); // ~12.5° gentle cathedral lead-slate aisle roof pitch
      aisleRoof.rotateZ(sgn === 1 ? -tilt : tilt);
      aisleRoof.translate(sgn * 10.02, 13.84, -18.25);
      slateParts.push(aisleRoof);
    }

    // C. Seven Monumental High-Gothic Flying Buttresses along this flank (exact `CATHEDRAL_PIER_Z_LINES`!)
    //    Skip only the upper flyer at `z = +3.4m` where the solid Twin Belfry Tower already braces the facade!
    for (const pz of CATHEDRAL_PIER_Z_LINES) {
      const isSouthTowerLine = pz > 0;
      const pierMinX = sgn === 1 ? AISLE_X : -14.12;
      const pierMaxX = sgn === 1 ? 14.12 : -AISLE_X;
      const pierMidX = sgn * 13.28;

      // Stepped Heavy Outer Limestone Buttress Pier (`y = 0 -> 8.5 -> 15.8m`)
      pushBox(ashlarParts, pierMinX, pierMaxX, 0.0, 8.50, pz - 0.62, pz + 0.62);
      pushBox(trimParts, pierMinX - 0.06, pierMaxX + 0.06, 8.46, 8.70, pz - 0.70, pz + 0.70);
      const midMinX = sgn === 1 ? AISLE_X : -13.78;
      const midMaxX = sgn === 1 ? 13.78 : -AISLE_X;
      pushBox(ashlarParts, midMinX, midMaxX, 8.70, 15.85, pz - 0.52, pz + 0.52);
      pushBox(trimParts, midMinX - 0.06, midMaxX + 0.06, 15.80, 16.05, pz - 0.60, pz + 0.60);

      // Soaring Octagonal Crocketed Stone Pinnacle weighting every outer buttress pier (`y = 16.05..19.3m`)!
      pushOctagonalPinnacle(trimParts, pierMidX, 16.05, pz, 0.36, 1.55, 1.72, lowPoly);

      // Double-Tier Sculpted Carved-Stone Arched Gothic Flyers (sloped rainwater coping top + curved arch soffit!)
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
          const copingLen = Math.hypot(dx, dy) + 0.14;
          const copingAngle = Math.atan2(dy, dx);
          const copingGeo = applyMetricBoxUvs(
            new THREE.BoxGeometry(copingLen, isUpper ? 0.16 : 0.12, flyerDepthZ + 0.12),
            STONE_TILES_PER_METER
          );
          copingGeo.rotateZ(sgn === 1 ? copingAngle : -copingAngle);
          copingGeo.translate(
            sgn * xMidAbs,
            (yTopIn + yTopOut) * 0.5 + (isUpper ? 0.06 : 0.04),
            pz
          );
          trimParts.push(copingGeo);
        }

        // Slender vertical Gothic arcade colonnette struts uniting lower flyer coping to upper flyer soffit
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
            new THREE.CylinderGeometry(0.085, 0.095, strutH, lowPoly ? 5 : 8),
            STONE_TILES_PER_METER
          );
          strut.translate(sgn * sx, (yLowTop + yUpBot) * 0.5, pz);
          trimParts.push(strut);
        }
      }
    }

    // D. Upper Nave Clerestory Exterior Cornice, Parapet Wall & Pier Pilasters (`|x| = 7.62m`, `y = 13.4..16.7m`)
    {
      const cMinX = sgn === 1 ? NAVE_X - 0.08 : -(NAVE_X + 0.34);
      const cMaxX = sgn === 1 ? NAVE_X + 0.34 : -(NAVE_X - 0.08);
      // Moulded eaves parapet crowning the upper clerestory lunettes right below the slate nave roof
      pushBox(trimParts, cMinX, cMaxX, 16.22, 16.68, -35.30, 3.92);
      // Vertical stone clerestory pilasters receiving each flying buttress at exact bay piers
      for (const pz of CATHEDRAL_PIER_Z_LINES) {
        if (pz > 0) continue;
        pushBox(ashlarParts, cMinX, cMaxX, 13.20, 16.28, pz - 0.38, pz + 0.38);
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
        pushOctagonalPinnacle(trimParts, bx, topY, nZ - 0.36, 0.28, 1.35, 1.45, lowPoly);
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
  const slateRoofGeo = mergeStaticGeometries(slateParts);
  const darkIronGeo = mergeStaticGeometries(ironParts);
  const brassGeo = mergeStaticGeometries(brassParts);

  for (const arr of [ashlarParts, trimParts, slateParts, ironParts, brassParts]) {
    for (const g of arr) g.dispose();
  }

  return {
    ashlarGeo,
    trimGeo,
    slateRoofGeo,
    darkIronGeo,
    brassGeo,
    dispose: () => {
      ashlarGeo.dispose();
      trimGeo.dispose();
      slateRoofGeo.dispose();
      darkIronGeo.dispose();
      brassGeo.dispose();
    },
  };
}
