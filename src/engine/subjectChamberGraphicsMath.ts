/**
 * Pure mathematical layout, spherical tangent-plane projection, seamless 360° panorama crossfade,
 * fractal plasma path generation, and 3D Observatory Ribbed Vault curves for Odyssey's 8 Subject Chambers.
 *
 * Decoupled from DOM/WebGL so `node:test` verifies zero-seam wrapping, polar distortion compensation,
 * and architectural clearance around the freestanding Return Portal and Subtopic Card Arc.
 */

export interface PanoramaPanelSample {
  /** Normalized horizontal UV inside the source 16:9 vista image `[0..1]`. */
  sourceU: number;
  /** Smooth raised-cosine alpha weight `[0..1]`. */
  weight: number;
}

/**
 * Computes two un-mirrored, overlapping horizontal panorama panel samples for any equirectangular
 * azimuth `domeU` in `[0, 1)`.
 *
 * Crucial visual invariant:
 *   • On the Subject Chamber `SphereGeometry` (`side: BackSide`, `rotation.y = +Math.PI * 0.5`),
 *     `domeU = 0.5` maps directly to world `-Z` (straight ahead of Odysseus on entry!).
 *   • By centering Panel A (un-mirrored!) at `domeU = 0.5` with total span `0.64` (`230.4°`) and
 *     Panel B (also un-mirrored!) at `domeU = 0.0 / 1.0` (world `+Z`, behind the Return Portal)
 *     with raised-cosine crossfade zones of width `0.14` centered at `domeU = 0.25` and `0.75`,
 *     100% of the forward view (`domeU = 0.32 .. 0.68`) displays pure un-mirrored artwork with
 *     ZERO Rorschach butterfly mirror seam anywhere in 360° and weights summing strictly to `1.0`.
 */
export function sampleSeamlessPanoramaPanels(domeU: number): {
  forward: PanoramaPanelSample;
  rear: PanoramaPanelSample;
} {
  const u = ((domeU % 1) + 1) % 1;
  // Distance from forward center `u = 0.5` in `[0, 0.5]`
  const distFromForward = Math.abs(u - 0.5);

  // Pure forward plateau `[0 .. 0.18]`, raised-cosine crossfade `[0.18 .. 0.32]`, pure rear `[0.32 .. 0.50]`
  const fadeStart = 0.18;
  const fadeEnd = 0.32;
  let forwardWeight: number;
  if (distFromForward <= fadeStart) {
    forwardWeight = 1;
  } else if (distFromForward >= fadeEnd) {
    forwardWeight = 0;
  } else {
    const t = (distFromForward - fadeStart) / (fadeEnd - fadeStart);
    forwardWeight = 0.5 * (1 + Math.cos(Math.PI * t));
  }
  const rearWeight = 1 - forwardWeight;

  // Map `u` in `[0.18 .. 0.82]` (span `0.64`) smoothly across `[0 .. 1]` of the un-mirrored source image
  const panelSpan = 0.64;
  const forwardSourceU = Math.max(0, Math.min(1, (u - 0.5) / panelSpan + 0.5));

  // Signed shortest wrap delta around `u = 0` (`[-0.5 .. +0.5]`)
  const signedRearDelta = u > 0.5 ? u - 1 : u;
  const rearSourceU = Math.max(0, Math.min(1, signedRearDelta / panelSpan + 0.5));

  return {
    forward: { sourceU: forwardSourceU, weight: forwardWeight },
    rear: { sourceU: rearSourceU, weight: rearWeight },
  };
}

/**
 * Projects a 3D unit-sphere direction `(x, y, z)` (`y = +1` is zenith, `y = -1` is nadir)
 * into equirectangular canvas UV coordinates `(u, v)` in `[0..1] x [0..1]`.
 */
export function directionToEquirectUv(
  x: number,
  y: number,
  z: number
): { u: number; v: number; sinTheta: number } {
  const len = Math.max(1e-8, Math.hypot(x, y, z));
  const nx = x / len;
  const ny = Math.max(-1, Math.min(1, y / len));
  const nz = z / len;

  const theta = Math.acos(ny); // 0 at zenith (+Y), PI at nadir (-Y)
  const phi = Math.atan2(nz, nx); // [-PI, PI]
  const u = ((phi / (Math.PI * 2)) + 1) % 1;
  const v = theta / Math.PI;
  return {
    u,
    v,
    sinTheta: Math.sin(theta),
  };
}

/**
 * Projects a local 2D offset `(tangentRight, tangentForward)` on a plane tangent to the sky dome
 * at polar angle `centerThetaRad` (`0` = zenith) and azimuth `centerPhiRad` onto equirectangular `(u, v)`.
 * Eliminates horizontal stretching or polar pinching near the `+90°` dome zenith!
 */
export function projectSkyTangentOffsetToEquirectUv(
  centerThetaRad: number,
  centerPhiRad: number,
  tangentRightRad: number,
  tangentMeridianRad: number
): { u: number; v: number; sinTheta: number } {
  const sinT = Math.sin(centerThetaRad);
  const cosT = Math.cos(centerThetaRad);
  const cosP = Math.cos(centerPhiRad);
  const sinP = Math.sin(centerPhiRad);

  // Center unit vector on sphere (`Y` up)
  const cx = sinT * cosP;
  const cy = cosT;
  const cz = sinT * sinP;

  // Orthonormal tangent basis `(east, south)` at `(theta, phi)` (well-defined even at `theta = 0`!)
  const eastX = -sinP;
  const eastY = 0;
  const eastZ = cosP;

  const southX = cosT * cosP;
  const southY = -sinT;
  const southZ = cosT * sinP;

  const px = cx + eastX * tangentRightRad + southX * tangentMeridianRad;
  const py = cy + eastY * tangentRightRad + southY * tangentMeridianRad;
  const pz = cz + eastZ * tangentRightRad + southZ * tangentMeridianRad;

  return directionToEquirectUv(px, py, pz);
}

export interface VaultRibPoint3D {
  x: number;
  y: number;
  z: number;
}

export const OBSERVATORY_VAULT_PIER_RADIUS_M = 34.4;
export const OBSERVATORY_VAULT_OCULUS_RADIUS_M = 6.8;
export const OBSERVATORY_VAULT_SPRING_HEIGHT_M = 6.2;
export const OBSERVATORY_VAULT_ZENITH_HEIGHT_M = 33.4;
export const OBSERVATORY_VAULT_CENTER_Z_M = -0.8;

/**
 * Returns the 8 architectural azimuth angles (in degrees, where `0°` is `-Z` forward and `180°` is `+Z` rear)
 * for the grand 3D Observatory Dome Vault buttress piers & ribs.
 *
 *Rotated by `22.5°` (octagonal half-step) so:
 *   • Forward `-Z` (`0°`) has a wide, unobstructed central bay framing the Subtopic Card Shrine
 *   • Rear `+Z` (`180°`) has a wide, unobstructed bay framing the freestanding Gothic Return Portal
 */
export function getObservatoryVaultRibAnglesDeg(): readonly number[] {
  return [-157.5, -112.5, -67.5, -22.5, 22.5, 67.5, 112.5, 157.5];
}

/**
 * Evaluates a pointed Gothic-Observatory arch rib curve from its perimeter spring capital (`t = 0`)
 * up to the zenith Celestial Astrolabe Oculus collar (`t = 1`).
 */
export function sampleObservatoryVaultRibPoint(
  azimuthDeg: number,
  t01: number
): VaultRibPoint3D {
  const t = Math.max(0, Math.min(1, t01));
  const rad = (azimuthDeg * Math.PI) / 180;
  const dirX = Math.sin(rad);
  const dirZ = -Math.cos(rad);

  // Cubic Bezier radial & vertical profile: rises steeply from the perimeter pier, then sweeps gracefully inward
  const r0 = OBSERVATORY_VAULT_PIER_RADIUS_M;
  const r1 = OBSERVATORY_VAULT_PIER_RADIUS_M * 0.96;
  const r2 = OBSERVATORY_VAULT_OCULUS_RADIUS_M + 10.4;
  const r3 = OBSERVATORY_VAULT_OCULUS_RADIUS_M;

  const y0 = OBSERVATORY_VAULT_SPRING_HEIGHT_M;
  const y1 = OBSERVATORY_VAULT_SPRING_HEIGHT_M + 14.5;
  const y2 = OBSERVATORY_VAULT_ZENITH_HEIGHT_M - 1.4;
  const y3 = OBSERVATORY_VAULT_ZENITH_HEIGHT_M;

  const omt = 1 - t;
  const b0 = omt * omt * omt;
  const b1 = 3 * omt * omt * t;
  const b2 = 3 * omt * t * t;
  const b3 = t * t * t;

  const r = b0 * r0 + b1 * r1 + b2 * r2 + b3 * r3;
  const y = b0 * y0 + b1 * y1 + b2 * y2 + b3 * y3;

  return {
    x: dirX * r,
    y,
    z: OBSERVATORY_VAULT_CENTER_Z_M + dirZ * r,
  };
}

export interface FractalLightningSegment2D {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** `0` = primary trunk, `1` = secondary fork, `2` = fine leader filament. */
  generation: number;
  intensity01: number;
}

/**
 * Generates deterministic, multi-generation midpoint-displaced fractal lightning segments
 * in normalized tangent space (eliminating crude 7-segment stick-figure zigzags).
 */
export function generateFractalLightningBolt(
  seedInput: number,
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  subdivisions = 4
): FractalLightningSegment2D[] {
  let seed = (seedInput >>> 0) || 1337;
  const rand = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  interface PolyBranch {
    pts: Array<{ x: number; y: number }>;
    generation: number;
    intensity01: number;
  }

  const subdivideChain = (
    ax: number,
    ay: number,
    bx: number,
    by: number,
    depth: number,
    jitterScale: number
  ): Array<{ x: number; y: number }> => {
    let pts = [
      { x: ax, y: ay },
      { x: bx, y: by },
    ];
    let spread = jitterScale;
    for (let d = 0; d < depth; d++) {
      const next: Array<{ x: number; y: number }> = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const dx = p1.x - p0.x;
        const dy = p1.y - p0.y;
        const segLen = Math.max(1e-6, Math.hypot(dx, dy));
        const perpX = -dy / segLen;
        const perpY = dx / segLen;
        const offset = (rand() - 0.5) * segLen * spread;
        next.push(
          {
            x: (p0.x + p1.x) * 0.5 + perpX * offset,
            y: (p0.y + p1.y) * 0.5 + perpY * offset,
          },
          p1
        );
      }
      pts = next;
      spread *= 0.68;
    }
    return pts;
  };

  const branches: PolyBranch[] = [];
  const trunkPts = subdivideChain(startX, startY, endX, endY, subdivisions, 0.44);
  branches.push({ pts: trunkPts, generation: 0, intensity01: 1.0 });

  // Spawn organic secondary & tertiary forks off interior trunk nodes
  const mainDx = endX - startX;
  const mainDy = endY - startY;
  const mainLen = Math.hypot(mainDx, mainDy);

  for (let i = 2; i < trunkPts.length - 2; i += 3) {
    if (rand() > 0.68) continue;
    const origin = trunkPts[i];
    const side = rand() < 0.5 ? -1 : 1;
    const baseAngle = Math.atan2(mainDy, mainDx) + side * (0.36 + rand() * 0.48);
    const forkLen = mainLen * (0.24 + rand() * 0.22);
    const fx = origin.x + Math.cos(baseAngle) * forkLen;
    const fy = origin.y + Math.sin(baseAngle) * forkLen;
    const forkPts = subdivideChain(
      origin.x,
      origin.y,
      fx,
      fy,
      Math.max(2, subdivisions - 1),
      0.48
    );
    branches.push({ pts: forkPts, generation: 1, intensity01: 0.64 });

    if (forkPts.length >= 4 && rand() < 0.6) {
      const subOrigin = forkPts[Math.floor(forkPts.length * 0.5)];
      const subAngle = baseAngle + (rand() < 0.5 ? -1 : 1) * (0.28 + rand() * 0.35);
      const subLen = forkLen * 0.48;
      const subPts = subdivideChain(
        subOrigin.x,
        subOrigin.y,
        subOrigin.x + Math.cos(subAngle) * subLen,
        subOrigin.y + Math.sin(subAngle) * subLen,
        2,
        0.5
      );
      branches.push({ pts: subPts, generation: 2, intensity01: 0.38 });
    }
  }

  const segments: FractalLightningSegment2D[] = [];
  for (const br of branches) {
    for (let i = 0; i < br.pts.length - 1; i++) {
      segments.push({
        x0: br.pts[i].x,
        y0: br.pts[i].y,
        x1: br.pts[i + 1].x,
        y1: br.pts[i + 1].y,
        generation: br.generation,
        intensity01: br.intensity01,
      });
    }
  }
  return segments;
}
