import * as THREE from 'three';

export interface DissolveUniformBag {
  uDissolve01: { value: number };
  uDissolveTime: { value: number };
  uEdgeGold: { value: THREE.Color };
  uEdgeTeal: { value: THREE.Color };
  uEmblemGlow01?: { value: number };
}

const WIZARD_PBR_PARS_GLSL = `
uniform float uEmblemGlow01;
float vOdyCloakMask;
float vOdyGoldMask;
`;

const WIZARD_PBR_METAL_ROUGH_GLSL = `
#include <metalnessmap_fragment>
{
  float odyHighMetal = smoothstep(0.38, 0.72, metalnessFactor);
  float odyMaxCh = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b));
  float odyDarkCloth = 1.0 - smoothstep(0.034, 0.088, odyMaxCh);
  float odyNotWarmSkinOrGold = 1.0 - smoothstep(0.022, 0.052, diffuseColor.r - diffuseColor.b);
  vOdyCloakMask = odyHighMetal * odyDarkCloth * odyNotWarmSkinOrGold;

  float odyWarmGold =
    smoothstep(0.032, 0.085, diffuseColor.r - diffuseColor.b) *
    smoothstep(0.038, 0.095, odyMaxCh);
  vOdyGoldMask = odyHighMetal * odyWarmGold * (1.0 - vOdyCloakMask);

  if (vOdyCloakMask > 0.001) {
    // Clamp stray JPEG 8x8 block ringing specks so dark cloak pleats have zero vertical streaks
    float cleanClothLuma = min(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)), 0.014);
    float foldDrape = smoothstep(0.0012, 0.0115, cleanClothLuma);
    vec3 deepPrussianShadow = vec3(0.006, 0.038, 0.054);
    vec3 richPeacockTeal = vec3(0.015, 0.096, 0.128);
    vec3 velvetCloakAlbedo = mix(deepPrussianShadow, richPeacockTeal, 0.36 + foldDrape * 0.64);
    diffuseColor.rgb = mix(diffuseColor.rgb, velvetCloakAlbedo, vOdyCloakMask);
    metalnessFactor = mix(metalnessFactor, 0.02, vOdyCloakMask);
    roughnessFactor = mix(roughnessFactor, 0.78, vOdyCloakMask);
  }

  if (vOdyGoldMask > 0.001) {
    vec3 antiqueGold = diffuseColor.rgb * vec3(1.52, 1.30, 0.86) + vec3(0.042, 0.027, 0.005);
    diffuseColor.rgb = mix(diffuseColor.rgb, antiqueGold, vOdyGoldMask);
    metalnessFactor = mix(metalnessFactor, 0.86, vOdyGoldMask);
    roughnessFactor = mix(roughnessFactor, 0.32, vOdyGoldMask);
  }
}
`;

const WIZARD_PBR_NORMAL_SMOOTH_GLSL = `
#include <normal_fragment_maps>
if (vOdyCloakMask > 0.001) {
  normal = normalize(mix(normal, nonPerturbedNormal, vOdyCloakMask * 0.88));
}
`;

const WIZARD_PBR_SHEEN_AND_EMBLEM_GLSL = `
if (vOdyCloakMask > 0.001) {
  float upperDrapeWrap = clamp(nonPerturbedNormal.y * 0.5 + 0.5, 0.0, 1.0);
  totalEmissiveRadiance += vec3(0.003, 0.022, 0.031) * (vOdyCloakMask * (0.35 + upperDrapeWrap * 0.65));
}
if (vOdyGoldMask > 0.001) {
  totalEmissiveRadiance += vec3(1.0, 0.74, 0.24) * (vOdyGoldMask * (0.055 + uEmblemGlow01 * 0.82));
}
`;

/**
 * Calibrates Odysseus v4's `Wizard PBR` material so the dark cloak & hat render as rich
 * dielectric Prussian/peacock-teal wool-velvet (fixing accidentally baked 0.95 cloth metalness
 * and smoothing JPEG normal-map vertical pleat streaks) while polishing the Golden Sun Emblem &
 * collar embroidery to gleaming antique gold, leaving skin, silver-white hair, and leather boots untouched.
 */
export function applyOdysseusWizardPbrShader(
  material: THREE.MeshStandardMaterial,
  emblemGlowUniform: { value: number } = { value: 0 }
): THREE.MeshStandardMaterial {
  material.userData = { ...material.userData, isOdysseusWizardPbr: true };
  material.customProgramCacheKey = () => 'odyssey-wizard-pbr-calibrated-v2';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uEmblemGlow01 = emblemGlowUniform;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${WIZARD_PBR_PARS_GLSL}`)
      .replace('#include <metalnessmap_fragment>', WIZARD_PBR_METAL_ROUGH_GLSL)
      .replace('#include <normal_fragment_maps>', WIZARD_PBR_NORMAL_SMOOTH_GLSL)
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>\n${WIZARD_PBR_SHEEN_AND_EMBLEM_GLSL}`
      );
  };
  material.needsUpdate = true;
  return material;
}

/**
 * Extends a PBR MeshStandardMaterial with a 3D procedural noise + helical edge-glow dissolve
 * while preserving full PBR lighting, bump maps, shadows, RoomEnvironment reflections, and
 * Odysseus's calibrated peacock-teal cloak / Golden Sun Emblem PBR response.
 */
export function applyEmissiveDissolveShader(
  material: THREE.MeshStandardMaterial,
  sharedBag: DissolveUniformBag,
  keySuffix = 'actor'
): THREE.MeshStandardMaterial {
  const isWizardPbr =
    Boolean(material.userData?.isOdysseusWizardPbr) || material.name === 'Wizard PBR';
  const emblemGlowUniform = sharedBag.uEmblemGlow01 ?? { value: 0 };
  material.customProgramCacheKey = () =>
    `odyssey-pbr-dissolve-v3-${keySuffix}-${isWizardPbr ? 'wizpbr' : 'std'}`;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uDissolve01 = sharedBag.uDissolve01;
    shader.uniforms.uDissolveTime = sharedBag.uDissolveTime;
    shader.uniforms.uEdgeGold = sharedBag.uEdgeGold;
    shader.uniforms.uEdgeTeal = sharedBag.uEdgeTeal;
    if (isWizardPbr) {
      shader.uniforms.uEmblemGlow01 = emblemGlowUniform;
    }

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vOdysseyLocalPos;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vOdysseyLocalPos = position;`
      );

    let frag = shader.fragmentShader.replace(
      '#include <common>',
      `#include <common>
${isWizardPbr ? WIZARD_PBR_PARS_GLSL : ''}
uniform float uDissolve01;
uniform float uDissolveTime;
uniform vec3 uEdgeGold;
uniform vec3 uEdgeTeal;
varying vec3 vOdysseyLocalPos;

float odyHash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float odyNoise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(odyHash31(i + vec3(0,0,0)), odyHash31(i + vec3(1,0,0)), f.x),
        mix(odyHash31(i + vec3(0,1,0)), odyHash31(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(odyHash31(i + vec3(0,0,1)), odyHash31(i + vec3(1,0,1)), f.x),
        mix(odyHash31(i + vec3(0,1,1)), odyHash31(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}`
    );

    if (isWizardPbr) {
      frag = frag
        .replace('#include <metalnessmap_fragment>', WIZARD_PBR_METAL_ROUGH_GLSL)
        .replace('#include <normal_fragment_maps>', WIZARD_PBR_NORMAL_SMOOTH_GLSL);
    }

    frag = frag.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
${isWizardPbr ? WIZARD_PBR_SHEEN_AND_EMBLEM_GLSL : ''}
if (uDissolve01 > 0.001) {
  vec3 np = vOdysseyLocalPos * 4.4 + vec3(0.0, -uDissolveTime * 1.9, uDissolveTime * 0.7);
  float n = odyNoise3(np) * 0.65 + odyNoise3(np * 2.3 + 4.7) * 0.35;
  float swirl = 0.5 + 0.5 * sin(vOdysseyLocalPos.y * 6.5 + atan(vOdysseyLocalPos.z, vOdysseyLocalPos.x) * 2.0 - uDissolveTime * 5.0);
  float field = clamp(n * 0.74 + swirl * 0.26, 0.0, 1.0);
  float thresh = uDissolve01 * 1.18 - 0.06;
  if (field < thresh) {
    discard;
  }
  float rimBand = 1.0 - smoothstep(thresh, thresh + 0.17, field);
  vec3 rimHue = mix(uEdgeTeal, uEdgeGold, swirl);
  vec3 hotCore = mix(rimHue, vec3(1.0, 0.98, 0.9), rimBand * 0.55);
  totalEmissiveRadiance += hotCore * (rimBand * 4.4);
}`
    );

    shader.fragmentShader = frag;
  };
  return material;
}

/**
 * Pure geometry builder for Odysseus's soft, continuous flowing wavy silver-ivory hair mantle
 * and front cheek/shoulder waves (`IMG_2371` & `IMG_2374`), keeping every crown vertex tucked
 * strictly inside the cranium well below the wizard hat brim while draping cleanly outside the cloak collar.
 */
export function buildFlowingWizardHairGeometry(): {
  backMantle: THREE.BufferGeometry;
  templeWaves: THREE.BufferGeometry;
} {
  const mantlePositions: number[] = [];
  const mantleColors: number[] = [];
  const mantleUvs: number[] = [];
  const mantleIndices: number[] = [];

  const layers = [
    { rows: 14, cols: 30, thicknessOffset: -0.008, lenScale: 0.96, waveAmp: 0.0045 },
    { rows: 24, cols: 52, thicknessOffset: 0.004, lenScale: 1.0, waveAmp: 0.0085 },
  ];

  for (const layer of layers) {
    const baseVert = mantlePositions.length / 3;
    const { rows, cols, thicknessOffset, lenScale, waveAmp } = layer;

    for (let r = 0; r < rows; r += 1) {
      const v = r / (rows - 1);
      const crownTuck = Math.min(1, v / 0.24);
      for (let c = 0; c < cols; c += 1) {
        const u = c / (cols - 1);
        const norm = u - 0.5;
        const azim = norm * Math.PI * 1.28;
        const backWeight = Math.max(0, Math.cos(norm * Math.PI * 0.92));
        const shoulderWeight = 1 - backWeight;

        const cascadeSpan = (0.265 + backWeight * 0.095) * lenScale;
        const hemFeather =
          (Math.sin(u * Math.PI * 7.0 + 0.35) * 0.0085 +
            Math.cos(u * Math.PI * 11.0) * 0.0045) *
          Math.pow(v, 1.8);

        const localY = 0.0375 - v * cascadeSpan + hemFeather;

        const shoulderFlare =
          Math.pow(Math.max(0, v - 0.16) / 0.84, 1.05) *
          (0.115 + shoulderWeight * 0.042);
        const cowlDrape =
          Math.pow(Math.max(0, v - 0.06) / 0.94, 0.72) * (0.176 + backWeight * 0.042);

        const wavePrimary = Math.sin(u * Math.PI * 7.0 + v * 4.2);
        const waveSecondary = Math.cos(u * Math.PI * 11.0 - v * 3.6);
        const softWave =
          (wavePrimary * waveAmp + waveSecondary * (waveAmp * 0.45)) * crownTuck;

        const radX = 0.098 + crownTuck * 0.016 + shoulderFlare + thicknessOffset + softWave;
        const radZ = 0.1 + crownTuck * 0.014 + cowlDrape + thicknessOffset + softWave;
        const swayX = Math.sin(v * Math.PI * 1.8 + norm * 2.6) * 0.006 * v;

        const backCollarClearZ =
          Math.pow(Math.max(0, v - 0.16) / 0.84, 0.72) *
          (0.096 + backWeight * 0.022) *
          Math.max(0, Math.cos(azim * 0.62));
        const vx = Math.sin(azim) * radX + swayX;
        const vz = Math.cos(azim) * radZ + 0.006 + backCollarClearZ;

        const brimShadow = 0.74 + 0.26 * Math.min(1, v / 0.28);
        const waveCrestLight =
          0.86 + 0.14 * (0.5 + 0.5 * (wavePrimary * 0.7 + waveSecondary * 0.3));
        const shade = brimShadow * waveCrestLight;
        mantleColors.push(shade, shade * 0.99, shade * 0.965);

        mantlePositions.push(vx, localY, vz);
        mantleUvs.push(u * 2.4, v);
      }
    }

    for (let r = 0; r < rows - 1; r += 1) {
      for (let c = 0; c < cols - 1; c += 1) {
        const a = baseVert + r * cols + c;
        const b = baseVert + (r + 1) * cols + c;
        const d = baseVert + r * cols + (c + 1);
        const e = baseVert + (r + 1) * cols + (c + 1);
        mantleIndices.push(a, b, d, b, e, d);
      }
    }
  }

  const backMantle = new THREE.BufferGeometry();
  backMantle.setAttribute('position', new THREE.Float32BufferAttribute(mantlePositions, 3));
  backMantle.setAttribute('color', new THREE.Float32BufferAttribute(mantleColors, 3));
  backMantle.setAttribute('uv', new THREE.Float32BufferAttribute(mantleUvs, 2));
  backMantle.setIndex(mantleIndices);
  backMantle.computeVertexNormals();

  const templePositions: number[] = [];
  const templeColors: number[] = [];
  const templeUvs: number[] = [];
  const templeIndices: number[] = [];
  const tRows = 20;
  const tCols = 10;

  for (const side of [-1, 1] as const) {
    const baseVert = templePositions.length / 3;
    for (let r = 0; r < tRows; r += 1) {
      const v = r / (tRows - 1);
      const cx = side * (0.094 + Math.sin(v * Math.PI * 0.72) * 0.036 + v * 0.042);
      const cy = 0.024 - v * 0.315;
      const throatBlend = Math.sin(Math.min(1, v * 1.45) * Math.PI * 0.5);
      const cz = -0.044 - throatBlend * 0.095 - v * 0.018;

      const sWaveX = side * Math.sin(v * Math.PI * 2.1) * 0.006 * v;
      const widthEnvelope =
        Math.sin(Math.min(1, v * 2.2) * Math.PI * 0.5) * (1 - Math.pow(v, 2.3) * 0.72);
      const halfWidth = 0.012 + 0.022 * widthEnvelope;
      const camberDepth = 0.0075 * widthEnvelope;

      for (let c = 0; c < tCols; c += 1) {
        const u = c / (tCols - 1);
        const across = (u - 0.5) * 2;
        const arch = (1 - across * across) * camberDepth;
        const waveVal = Math.sin(u * Math.PI * 3.5 + v * 4.4);
        const fineRipple = waveVal * 0.003 * v;

        const vx = cx + sWaveX + side * across * halfWidth * 0.88;
        const vy = cy;
        const vz = cz - arch - fineRipple + across * halfWidth * 0.18;

        const shade =
          (0.76 + 0.24 * Math.min(1, v / 0.28)) * (0.88 + 0.12 * (0.5 + 0.5 * waveVal));
        templeColors.push(shade, shade * 0.99, shade * 0.965);

        templePositions.push(vx, vy, vz);
        templeUvs.push(u * 0.65 + (side > 0 ? 0.5 : 0), v);
      }
    }

    for (let r = 0; r < tRows - 1; r += 1) {
      for (let c = 0; c < tCols - 1; c += 1) {
        const a = baseVert + r * tCols + c;
        const b = baseVert + (r + 1) * tCols + c;
        const d = baseVert + r * tCols + (c + 1);
        const e = baseVert + (r + 1) * tCols + (c + 1);
        if (side < 0) {
          templeIndices.push(a, b, d, b, e, d);
        } else {
          templeIndices.push(a, d, b, b, d, e);
        }
      }
    }
  }

  const templeWaves = new THREE.BufferGeometry();
  templeWaves.setAttribute('position', new THREE.Float32BufferAttribute(templePositions, 3));
  templeWaves.setAttribute('color', new THREE.Float32BufferAttribute(templeColors, 3));
  templeWaves.setAttribute('uv', new THREE.Float32BufferAttribute(templeUvs, 2));
  templeWaves.setIndex(templeIndices);
  templeWaves.computeVertexNormals();

  return { backMantle, templeWaves };
}

/**
 * Pure geometry builder for Odysseus's full sculpted wavy silver-ivory wizard beard (`IMG_2374`).
 */
export function buildSculptedWizardBeardGeometry(): THREE.BufferGeometry {
  const rows = 28;
  const radialSegs = 34;
  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r < rows; r += 1) {
    const v = r / (rows - 1);

    const widthTaper =
      v < 0.24
        ? 0.88 + (v / 0.24) * 0.12
        : v < 0.74
          ? 1.0 - ((v - 0.24) / 0.5) * 0.22
          : 0.78 * Math.pow(Math.max(0.11, 1 - (v - 0.74) / 0.275), 0.78);

    const depthTaper =
      v < 0.22
        ? 0.9 + (v / 0.22) * 0.1
        : Math.pow(Math.max(0.24, 1 - (v - 0.22) / 0.86), 0.75);

    const radX = 0.098 * widthTaper;
    const radZ = 0.044 * depthTaper;

    const throatStep = Math.sin(Math.min(1, v / 0.42) * Math.PI * 0.5);
    const forwardDrapeZ = -0.012 - 0.056 * throatStep - v * 0.038;
    const gentleSwayX = Math.sin(v * Math.PI * 1.9) * 0.0045 * v;

    for (let j = 0; j <= radialSegs; j += 1) {
      const u = j / radialSegs;
      const phi = u * Math.PI * 2;
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);
      const frontness = Math.max(0, sinP);
      const sideCheekness = Math.abs(cosP);

      const topContourOffset = (1 - v) * (sideCheekness * 0.034 - frontness * 0.02);
      const lockTipScallop =
        Math.pow(v, 2.35) *
        (Math.cos(cosP * Math.PI * 3.5) * 0.018 +
          Math.sin(cosP * Math.PI * 5.5 + 0.4) * 0.008 -
          frontness * 0.02);
      const y = -v * 0.415 + topContourOffset + lockTipScallop;

      const waveA = Math.sin(phi * 7.0 + Math.sin(v * Math.PI * 2.0) * 1.5);
      const waveB = Math.cos(phi * 13.0 - v * 5.8);
      const centerGroove =
        -Math.exp(-Math.pow(cosP / 0.22, 2)) * frontness * 0.0045 * Math.min(1, v * 2.2);
      const lockWaves =
        (waveA * 0.0075 + waveB * 0.0035) *
          (0.32 + frontness * 0.68) *
          Math.min(1, v * 2.5) *
          depthTaper +
        centerGroove;

      const zDepth = sinP >= 0 ? radZ + lockWaves : radZ * 0.48;
      const vx = gentleSwayX + cosP * (radX + lockWaves * 0.8);
      const vz = forwardDrapeZ - sinP * zDepth;

      const valleyShade = 0.76 + 0.24 * (0.5 + 0.5 * (waveA * 0.72 + waveB * 0.28));
      const chinShadow = 0.82 + 0.18 * Math.min(1, v / 0.22);
      const shade = valleyShade * chinShadow;
      colors.push(shade, shade * 0.99, shade * 0.965);

      positions.push(vx, y, vz);
      uvs.push(u * 2.4, v);
    }
  }

  const stride = radialSegs + 1;
  for (let r = 0; r < rows - 1; r += 1) {
    for (let j = 0; j < radialSegs; j += 1) {
      const a = r * stride + j;
      const b = (r + 1) * stride + j;
      const c = (r + 1) * stride + (j + 1);
      const d = r * stride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Computes `beardPivot.rotation.x` so Odysseus's beard hangs clear in front of his chest tunic
 * across all camera pitches and gait phases without clipping into the tunic.
 */
export function computeOdysseusBeardPitchRad(
  headPitchRad: number,
  totalSpineTiltX: number,
  strideAmp01: number,
  stridePhaseRad: number,
  timeSec: number
): number {
  const counterHead = -headPitchRad * 0.92 + Math.max(0, -headPitchRad) * 0.24;
  const tunicGuard = 0.22 + Math.max(0, -totalSpineTiltX) * 0.45 + strideAmp01 * 0.06;
  const sway =
    Math.sin(stridePhaseRad * 2) * 0.014 * strideAmp01 +
    Math.sin(timeSec * 1.9) * 0.006 * (1 - strideAmp01 * 0.7);
  return THREE.MathUtils.clamp(counterHead + tunicGuard + sway, -0.35, 0.72);
}


// ============================================================================
// 3D ODIE ARCTIC TERN RIG (Exact Match to 0:00–0:03 of Odyssey-Intro-55s.mp4)
// ============================================================================

export interface Odie3DRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  leftShoulderPivot: THREE.Group;
  leftWristPivot: THREE.Group;
  rightShoulderPivot: THREE.Group;
  rightWristPivot: THREE.Group;
  tailPivot: THREE.Group;
  dissolveBag: DissolveUniformBag;
  dispose: () => void;
}

export interface Odie3DUpdateState {
  flapPhaseRad: number;
  flapAmplitude01: number;
  bankRollRad: number;
  pitchRad: number;
  yawRad: number;
  dissolve01: number;
  timeSec: number;
}

/**
 * Generates a 512x256 procedural feather-plumage CanvasTexture matching Odie's exact
 * intro-film coloration (0:00–0:03 of Odyssey-Intro-55s.mp4):
 *   • Upper wing: rich peacock/spruce-teal coverts (`#196e75` -> `#288996`), subtle azure-teal
 *     carpal sheen along leading edge, and deep midnight-spruce outer primary flight feathers (`#0b2c35`).
 *   • Underwing: luminous sea-teal linings (`#1e767d` -> `#32949c`) with translucent sky-aqua
 *     leading feather webs (`#6cb3be`) and dark spruce-slate primary tips.
 */
function createOdieWingPlumageTexture(
  surface: 'upper' | 'under',
  maxAniso: number
): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Span runs u: 0 (shoulder) -> 1 (wingtip); chord runs v: 0 (leading edge) -> 1 (trailing edge)
  const spanGrad = ctx.createLinearGradient(0, 0, w, 0);
  if (surface === 'upper') {
    spanGrad.addColorStop(0.0, '#1a7078'); // deep spruce-teal shoulder coverts
    spanGrad.addColorStop(0.36, '#23828d'); // vibrant ocean-teal mid wing
    spanGrad.addColorStop(0.62, '#1a6874'); // deeper outer wing coverts
    spanGrad.addColorStop(0.84, '#0f3f4a'); // dark spruce primaries
    spanGrad.addColorStop(1.0, '#09222b'); // midnight-spruce wingtip
  } else {
    spanGrad.addColorStop(0.0, '#217980'); // sea-teal inner underwing
    spanGrad.addColorStop(0.40, '#2d8d94'); // luminous turquoise-teal mid underwing
    spanGrad.addColorStop(0.72, '#1a626b'); // shaded outer primaries underside
    spanGrad.addColorStop(1.0, '#0c2c34'); // dark spruce primary tips
  }
  ctx.fillStyle = spanGrad;
  ctx.fillRect(0, 0, w, h);

  // Chord-wise shading: luminous leading edge arch -> subtle darker trailing feather tips
  const chordGrad = ctx.createLinearGradient(0, 0, 0, h);
  if (surface === 'upper') {
    chordGrad.addColorStop(0.0, 'rgba(92, 198, 214, 0.34)'); // crisp sunlit teal leading edge
    chordGrad.addColorStop(0.28, 'rgba(38, 134, 146, 0.06)');
    chordGrad.addColorStop(0.75, 'rgba(8, 34, 42, 0.24)');
    chordGrad.addColorStop(1.0, 'rgba(6, 22, 30, 0.48)');
  } else {
    chordGrad.addColorStop(0.0, 'rgba(148, 218, 226, 0.42)'); // bright aqua translucent leading band
    chordGrad.addColorStop(0.36, 'rgba(88, 178, 188, 0.14)');
    chordGrad.addColorStop(0.78, 'rgba(10, 44, 52, 0.26)');
    chordGrad.addColorStop(1.0, 'rgba(7, 26, 34, 0.44)');
  }
  ctx.fillStyle = chordGrad;
  ctx.fillRect(0, 0, w, h);

  // Layered overlapping flight-feather vanes & rachis shafts radiating from leading wing arm
  const featherCount = 26;
  for (let i = 0; i < featherCount; i++) {
    const t = i / (featherCount - 1);
    const x0 = t * w * 0.96;
    const x1 = Math.min(w, x0 + (0.04 + 0.14 * t) * w);
    const yTop = h * (0.06 + 0.12 * (1 - t));
    const yBot = h;

    // Subtle alternating feather vane luminance for crisp individual-feather read
    ctx.strokeStyle =
      surface === 'upper'
        ? i % 2 === 0
          ? 'rgba(116, 214, 224, 0.18)'
          : 'rgba(6, 26, 34, 0.28)'
        : i % 2 === 0
          ? 'rgba(176, 234, 240, 0.20)'
          : 'rgba(8, 32, 40, 0.26)';
    ctx.lineWidth = Math.max(2, (w / featherCount) * 0.52);
    ctx.beginPath();
    ctx.moveTo(x0, yTop);
    ctx.quadraticCurveTo((x0 + x1) * 0.5 + 8, (yTop + yBot) * 0.52, x1, yBot);
    ctx.stroke();

    // Fine dark rachis shaft separating each flight feather
    ctx.strokeStyle = 'rgba(5, 22, 28, 0.42)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x0, yTop);
    ctx.quadraticCurveTo((x0 + x1) * 0.5 + 6, (yTop + yBot) * 0.52, x1, yBot);
    ctx.stroke();
  }

  // Soft scalloped rows of lesser & median covert feathers along the upper leading third
  for (let row = 0; row < 3; row++) {
    const ry = h * (0.12 + row * 0.11);
    const count = 16 - row * 2;
    const step = (w * 0.78) / count;
    for (let c = 0; c < count; c++) {
      const cx = (c + 0.5 + (row % 2) * 0.35) * step;
      ctx.beginPath();
      ctx.arc(cx, ry, step * 0.54, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.strokeStyle =
        surface === 'upper' ? 'rgba(90, 196, 206, 0.20)' : 'rgba(140, 216, 222, 0.18)';
      ctx.lineWidth = 2.0;
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, maxAniso));
  tex.needsUpdate = true;
  return tex;
}

/**
 * Fine directional feather-barbule micro-relief bump texture for Odie's plumage.
 */
function createOdieFeatherBumpTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 64; i++) {
    const x = (i / 64) * size;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(210,210,210,0.38)' : 'rgba(48,48,48,0.38)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 22, size);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.anisotropy = Math.min(4, Math.max(1, maxAniso));
  tex.needsUpdate = true;
  return tex;
}

/**
 * Normalizes planar X/Z UVs on an extruded wing mesh so `u` spans `[0..1]` from shoulder to tip
 * and `v` spans `[0..1]` from leading edge (`-Z`) to trailing edge (`+Z`).
 */
function assignWingPlanarUvs(
  geo: THREE.BufferGeometry,
  sideSign: number,
  uMinX: number,
  uMaxX: number,
  vLeadZ: number,
  vTrailZ: number,
  uOffset: number,
  uScale: number
): void {
  const pos = geo.attributes.position;
  if (!pos) return;
  const uvs = new Float32Array(pos.count * 2);
  const spanDenom = Math.max(1e-4, uMaxX - uMinX);
  const chordDenom = Math.max(1e-4, vTrailZ - vLeadZ);
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i) * sideSign; // positive outward from shoulder
    const pz = pos.getZ(i);
    const localU = THREE.MathUtils.clamp((px - uMinX) / spanDenom, 0, 1);
    const localV = THREE.MathUtils.clamp((pz - vLeadZ) / chordDenom, 0, 1);
    uvs[i * 2] = uOffset + localU * uScale;
    uvs[i * 2 + 1] = 1 - localV; // CanvasTexture flipY=true: v=1 is top (leading edge)
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

/**
 * Builds the 3D articulated Odie Arctic Tern rig matching 0:00–0:03 of `Odyssey-Intro-55s.mp4`
 * (facing `-Z` at `yaw = 0`, full wingspan `~2.04m`):
 *   • Plush snow-white breast, belly, throat & cheeks
 *   • Deep peacock/spruce-teal dorsal mantle & feathered cambered wings with splayed dark primary tips
 *   • Luminous sea-teal / aqua underwings
 *   • Sleek jet-black crown cap, glossy obsidian eyes & sharp coral-vermilion beak
 *   • Visible coral-red tucked legs & delicate webbed feet
 *   • Iconic long, deeply forked dark-spruce swallow-tail streamers with crisp white inner V-wedge
 */
export function createOdie3DRig(maxAniso: number, isSoftwareGl: boolean): Odie3DRig {
  const group = new THREE.Group();
  group.name = 'Odie3DRig';

  const dissolveBag: DissolveUniformBag = {
    uDissolve01: { value: 0 },
    uDissolveTime: { value: 0 },
    uEdgeGold: { value: new THREE.Color(0xf7b948) },
    uEdgeTeal: { value: new THREE.Color(0x38f2d2) },
  };

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const featherBump = trackTex(createOdieFeatherBumpTexture(maxAniso));
  const upperWingTex = trackTex(createOdieWingPlumageTexture('upper', maxAniso));
  const underWingTex = trackTex(createOdieWingPlumageTexture('under', maxAniso));

  const makeBirdPbr = (
    params: THREE.MeshStandardMaterialParameters,
    suffix: string
  ): THREE.MeshStandardMaterial => {
    const mat = new THREE.MeshStandardMaterial(params);
    applyEmissiveDissolveShader(mat, dissolveBag, `odie-${suffix}`);
    return trackMat(mat);
  };

  // Plush snow-white chest, belly, throat & cheeks (`odie_ref_01/03/07`)
  const whitePlumageMat = makeBirdPbr(
    {
      color: 0xf7f9fb,
      roughness: 0.56,
      metalness: 0.03,
      emissive: 0x22303c,
      emissiveIntensity: 0.16,
      bumpMap: featherBump,
      bumpScale: 0.004,
    },
    'white'
  );

  // Rich deep peacock/spruce-teal dorsal mantle saddle matching the intro film 1-to-1
  const spruceMantleMat = makeBirdPbr(
    {
      color: 0x1a727a,
      roughness: 0.48,
      metalness: 0.08,
      emissive: 0x0b353b,
      emissiveIntensity: 0.24,
      bumpMap: featherBump,
      bumpScale: 0.007,
      side: THREE.DoubleSide,
    },
    'mantle'
  );

  // Textured feathered peacock/spruce-teal upper wing plumage
  const upperWingMat = makeBirdPbr(
    {
      color: 0xffffff,
      map: upperWingTex,
      roughness: 0.46,
      metalness: 0.08,
      emissive: 0x0b3940,
      emissiveIntensity: 0.24,
      bumpMap: featherBump,
      bumpScale: 0.007,
      side: THREE.DoubleSide,
    },
    'upper-wing'
  );

  // Luminous sea-teal / aqua underwing linings matching `odie_ref_01/05/07` & `intro_start_03`
  const underWingMat = makeBirdPbr(
    {
      color: 0xffffff,
      map: underWingTex,
      roughness: 0.52,
      metalness: 0.05,
      emissive: 0x0f474e,
      emissiveIntensity: 0.26,
      bumpMap: featherBump,
      bumpScale: 0.005,
      side: THREE.DoubleSide,
    },
    'under-wing'
  );

  // Deep midnight-spruce outer primary wingtips & forked swallow-tail streamers
  const darkSpruceTipMat = makeBirdPbr(
    {
      color: 0x0e333c,
      roughness: 0.44,
      metalness: 0.1,
      emissive: 0x061d24,
      emissiveIntensity: 0.18,
      bumpMap: featherBump,
      bumpScale: 0.005,
      side: THREE.DoubleSide,
    },
    'spruce-tip'
  );

  // Sleek jet-black / midnight-navy crown cap
  const navyCrownMat = makeBirdPbr(
    {
      color: 0x090f1a,
      roughness: 0.36,
      metalness: 0.14,
      emissive: 0x050912,
      emissiveIntensity: 0.12,
    },
    'crown'
  );

  // Vivid coral-vermilion pointed beak & webbed feet
  const coralBeakMat = makeBirdPbr(
    {
      color: 0xf1472f,
      roughness: 0.26,
      metalness: 0.08,
      emissive: 0x4c1006,
      emissiveIntensity: 0.24,
    },
    'coral'
  );

  const eyeGlossMat = makeBirdPbr(
    {
      color: 0x06090f,
      roughness: 0.06,
      metalness: 0.25,
    },
    'eye'
  );

  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  // 1. Sleek Snow-White Aerodynamic Fuselage (full proud breast tapering cleanly to tail base)
  const bodyPts = [
    new THREE.Vector2(0.005, -0.35), // tail base (+Z after rotation)
    new THREE.Vector2(0.052, -0.22),
    new THREE.Vector2(0.108, -0.06),
    new THREE.Vector2(0.142, 0.08), // full proud snow-white breast (`odie_ref_07`)
    new THREE.Vector2(0.112, 0.22), // graceful chest-to-throat curve
    new THREE.Vector2(0.066, 0.30), // neck
    new THREE.Vector2(0.022, 0.34),
  ];
  const fuselageGeo = trackGeo(new THREE.LatheGeometry(bodyPts, 24));
  fuselageGeo.rotateX(-Math.PI / 2); // +Y lathe becomes -Z forward!
  fuselageGeo.scale(0.92, 0.90, 1.04);
  const fuselage = new THREE.Mesh(fuselageGeo, whitePlumageMat);
  fuselage.castShadow = !isSoftwareGl;
  bodyGroup.add(fuselage);

  // 2. Deep Peacock/Spruce-Teal Dorsal Mantle Saddle wrapping smoothly from nape across back to tail base
  const saddleGeo = trackGeo(
    new THREE.SphereGeometry(0.126, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56)
  );
  saddleGeo.scale(0.95, 0.56, 2.08);
  const saddle = new THREE.Mesh(saddleGeo, spruceMantleMat);
  saddle.position.set(0, 0.044, 0.03);
  bodyGroup.add(saddle);

  // Subtle tapered spruce-teal upper rump bridge linking mantle cleanly into the forked swallow-tail
  const rumpGeo = trackGeo(new THREE.ConeGeometry(0.072, 0.24, 12));
  rumpGeo.rotateX(Math.PI / 2);
  rumpGeo.scale(1.05, 0.44, 1.0);
  const rump = new THREE.Mesh(rumpGeo, spruceMantleMat);
  rump.position.set(0, 0.036, 0.28);
  bodyGroup.add(rump);

  // 3. Sculpted Head, Crisp Jet-Black Arctic Tern Crown Cap, Expressive Eyes & Coral-Vermilion Beak
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.074, -0.325);
  bodyGroup.add(headGroup);

  const headSphere = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.088, 18, 16)),
    whitePlumageMat
  );
  headSphere.scale.set(0.88, 0.94, 1.22);
  headGroup.add(headSphere);

  // Sleek jet-black cap sweeping from upper bill base across crown and down back of nape
  const crownGeo = trackGeo(
    new THREE.SphereGeometry(0.091, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.54)
  );
  crownGeo.scale(0.90, 0.93, 1.29);
  const crownCap = new THREE.Mesh(crownGeo, navyCrownMat);
  crownCap.rotation.x = 0.26;
  crownCap.position.set(0, 0.011, 0.012);
  headGroup.add(crownCap);

  // Tapered jet-black nape tail flowing cleanly into the spruce-teal mantle
  const napeGeo = trackGeo(new THREE.ConeGeometry(0.056, 0.14, 10));
  napeGeo.rotateX(Math.PI * 0.56);
  napeGeo.scale(1.05, 0.45, 1.0);
  const nape = new THREE.Mesh(napeGeo, navyCrownMat);
  nape.position.set(0, 0.035, 0.105);
  headGroup.add(nape);

  // Sharp, vivid coral-vermilion needle beak pointing cleanly -Z (`odie_ref_01/03/07`)
  const upperBillGeo = trackGeo(new THREE.ConeGeometry(0.025, 0.185, 10));
  upperBillGeo.rotateX(-Math.PI / 2);
  upperBillGeo.scale(0.82, 0.72, 1.0);
  const upperBill = new THREE.Mesh(upperBillGeo, coralBeakMat);
  upperBill.position.set(0, 0.0, -0.168);
  headGroup.add(upperBill);

  const lowerBillGeo = trackGeo(new THREE.ConeGeometry(0.019, 0.165, 8));
  lowerBillGeo.rotateX(-Math.PI / 2);
  lowerBillGeo.scale(0.76, 0.55, 1.0);
  const lowerBill = new THREE.Mesh(lowerBillGeo, coralBeakMat);
  lowerBill.position.set(0, -0.012, -0.156);
  lowerBill.rotation.x = 0.05;
  headGroup.add(lowerBill);

  // Glossy obsidian eyes tucked cleanly on the black cap border + crisp white catchlight
  const eyeGeo = trackGeo(new THREE.SphereGeometry(0.0145, 10, 8));
  const catchGeo = trackGeo(new THREE.SphereGeometry(0.0046, 6, 6));
  const catchMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, eyeGlossMat);
    eye.position.set(side * 0.067, 0.017, -0.044);
    headGroup.add(eye);

    const catchDot = new THREE.Mesh(catchGeo, catchMat);
    catchDot.position.set(side * 0.078, 0.022, -0.050);
    headGroup.add(catchDot);
  }

  // 4. Clearly Visible Coral-Red Tucked Legs & Delicate Webbed Feet (`odie_ref_01/03/07` & `intro_start_03`)
  const tarsusGeo = trackGeo(new THREE.CylinderGeometry(0.010, 0.0085, 0.115, 8));
  const webFootShape = new THREE.Shape();
  webFootShape.moveTo(0, 0);
  webFootShape.lineTo(-0.032, -0.058);
  webFootShape.quadraticCurveTo(0, -0.046, 0.032, -0.058);
  webFootShape.closePath();
  const webFootGeo = trackGeo(
    new THREE.ExtrudeGeometry(webFootShape, {
      depth: 0.007,
      bevelEnabled: false,
    })
  );
  webFootGeo.rotateX(-Math.PI * 0.35);

  for (const side of [-1, 1]) {
    const legGroup = new THREE.Group();
    legGroup.position.set(side * 0.046, -0.078, 0.15);
    legGroup.rotation.set(0.58, side * 0.12, side * 0.16);

    const tarsus = new THREE.Mesh(tarsusGeo, coralBeakMat);
    tarsus.position.y = -0.05;
    legGroup.add(tarsus);

    const webFoot = new THREE.Mesh(webFootGeo, coralBeakMat);
    webFoot.position.set(0, -0.102, 0.004);
    legGroup.add(webFoot);

    bodyGroup.add(legGroup);
  }

  // 5. Iconic Deeply Forked Dark-Spruce Swallow-Tail Streamers + Crisp White Inner V-Wedge
  //    Matches the dramatic sweeping dark swallow-tail silhouette in `odie_ref_01/03/07` & `intro_start_03`!
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.012, 0.32);
  bodyGroup.add(tailPivot);

  // Crisp snow-white inner tail covert wedge nestled between the twin dark outer streamers
  const innerTailShape = new THREE.Shape();
  innerTailShape.moveTo(-0.052, 0);
  innerTailShape.lineTo(0.052, 0);
  innerTailShape.lineTo(0.095, 0.23);
  innerTailShape.lineTo(0, 0.13);
  innerTailShape.lineTo(-0.095, 0.23);
  innerTailShape.closePath();
  const innerTailGeo = trackGeo(
    new THREE.ExtrudeGeometry(innerTailShape, {
      depth: 0.009,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 1,
    })
  );
  innerTailGeo.rotateX(Math.PI / 2); // +Y shape becomes +Z trailing!
  const innerTailMesh = new THREE.Mesh(innerTailGeo, whitePlumageMat);
  innerTailMesh.position.y = -0.002;
  tailPivot.add(innerTailMesh);

  // Twin sweeping long dark-spruce outer swallow-tail streamer blades (`~0.62m` dramatic V-fork)
  for (const side of [-1, 1]) {
    const streamerShape = new THREE.Shape();
    streamerShape.moveTo(side * 0.022, 0.0);
    streamerShape.quadraticCurveTo(side * 0.088, 0.12, side * 0.245, 0.61); // needle-sharp outer streamer tip!
    streamerShape.quadraticCurveTo(side * 0.105, 0.26, side * 0.006, 0.10);
    streamerShape.closePath();

    const streamerGeo = trackGeo(
      new THREE.ExtrudeGeometry(streamerShape, {
        depth: 0.008,
        bevelEnabled: true,
        bevelThickness: 0.002,
        bevelSize: 0.002,
        bevelSegments: 1,
      })
    );
    streamerGeo.rotateX(Math.PI / 2);
    const streamerMesh = new THREE.Mesh(streamerGeo, darkSpruceTipMat);
    streamerMesh.position.y = 0.006;
    streamerMesh.castShadow = !isSoftwareGl;
    tailPivot.add(streamerMesh);

    // Subtle spruce-teal dorsal sheen strip on upper inner tail base
    const accentShape = new THREE.Shape();
    accentShape.moveTo(side * 0.02, 0.0);
    accentShape.quadraticCurveTo(side * 0.075, 0.11, side * 0.145, 0.32);
    accentShape.quadraticCurveTo(side * 0.075, 0.17, side * 0.015, 0.08);
    accentShape.closePath();
    const accentGeo = trackGeo(new THREE.ShapeGeometry(accentShape));
    accentGeo.rotateX(Math.PI / 2);
    const accentMesh = new THREE.Mesh(accentGeo, spruceMantleMat);
    accentMesh.position.y = 0.010;
    tailPivot.add(accentMesh);
  }

  // 6. Sculpted 3-Joint Cambered Feathered Wings (~2.04m graceful wingspan) with Splayed Primary Tips
  const buildArticulatedWing = (
    sideSign: number
  ): { shoulderPivot: THREE.Group; wristPivot: THREE.Group } => {
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(sideSign * 0.092, 0.046, -0.055);

    // Inner wing blade (shoulder 0 -> wrist 0.46m): curved leading arm + softly scalloped secondary trailing edge
    const innerShape = new THREE.Shape();
    innerShape.moveTo(0, 0.125); // leading edge at shoulder (-Z after rotateX)
    innerShape.quadraticCurveTo(sideSign * 0.24, 0.145, sideSign * 0.46, 0.085); // graceful forward carpal arch
    innerShape.lineTo(sideSign * 0.44, -0.175); // trailing wrist
    innerShape.quadraticCurveTo(sideSign * 0.24, -0.215, 0, -0.195); // full curved secondary feathers
    innerShape.closePath();

    const innerUpperGeo = trackGeo(
      new THREE.ExtrudeGeometry(innerShape, {
        depth: 0.016,
        bevelEnabled: true,
        bevelThickness: 0.005,
        bevelSize: 0.006,
        bevelSegments: 2,
      })
    );
    innerUpperGeo.rotateX(-Math.PI / 2);
    assignWingPlanarUvs(innerUpperGeo, sideSign, 0, 0.46, -0.145, 0.215, 0.0, 0.48);
    const innerUpper = new THREE.Mesh(innerUpperGeo, upperWingMat);
    innerUpper.position.y = 0.005;
    innerUpper.castShadow = !isSoftwareGl;
    shoulderPivot.add(innerUpper);

    const innerUnderGeo = trackGeo(new THREE.ShapeGeometry(innerShape));
    innerUnderGeo.rotateX(-Math.PI / 2);
    assignWingPlanarUvs(innerUnderGeo, sideSign, 0, 0.46, -0.145, 0.215, 0.0, 0.48);
    const innerUnder = new THREE.Mesh(innerUnderGeo, underWingMat);
    innerUnder.position.y = -0.006;
    shoulderPivot.add(innerUnder);

    // Outer wrist & swept pointed Arctic Tern primary wing (0.45m -> 1.02m)
    const wristPivot = new THREE.Group();
    wristPivot.position.set(sideSign * 0.45, 0.004, -0.018);
    shoulderPivot.add(wristPivot);

    const outerShape = new THREE.Shape();
    outerShape.moveTo(0, 0.095);
    outerShape.quadraticCurveTo(sideSign * 0.26, 0.055, sideSign * 0.56, -0.155); // long swept leading primary!
    outerShape.quadraticCurveTo(sideSign * 0.34, -0.195, sideSign * 0.16, -0.185);
    outerShape.quadraticCurveTo(sideSign * 0.08, -0.175, 0, -0.158);
    outerShape.closePath();

    const outerUpperGeo = trackGeo(
      new THREE.ExtrudeGeometry(outerShape, {
        depth: 0.011,
        bevelEnabled: true,
        bevelThickness: 0.003,
        bevelSize: 0.004,
        bevelSegments: 1,
      })
    );
    outerUpperGeo.rotateX(-Math.PI / 2);
    assignWingPlanarUvs(outerUpperGeo, sideSign, 0, 0.56, -0.095, 0.195, 0.46, 0.54);
    const outerUpper = new THREE.Mesh(outerUpperGeo, upperWingMat);
    outerUpper.position.y = 0.004;
    outerUpper.castShadow = !isSoftwareGl;
    wristPivot.add(outerUpper);

    const outerUnderGeo = trackGeo(new THREE.ShapeGeometry(outerShape));
    outerUnderGeo.rotateX(-Math.PI / 2);
    assignWingPlanarUvs(outerUnderGeo, sideSign, 0, 0.56, -0.095, 0.195, 0.46, 0.54);
    const outerUnder = new THREE.Mesh(outerUnderGeo, underWingMat);
    outerUnder.position.y = -0.005;
    wristPivot.add(outerUnder);

    // 5 Sculpted Splayed Primary Wingtip Feathers (gives the unmistakable feathered cinema silhouette!)
    const primarySpecs = [
      { rootX: 0.32, rootZ: 0.02, tipX: 0.615, tipZ: 0.175, width: 0.024, liftY: 0.014 },
      { rootX: 0.27, rootZ: 0.05, tipX: 0.565, tipZ: 0.215, width: 0.025, liftY: 0.010 },
      { rootX: 0.22, rootZ: 0.08, tipX: 0.495, tipZ: 0.242, width: 0.025, liftY: 0.006 },
      { rootX: 0.17, rootZ: 0.10, tipX: 0.415, tipZ: 0.254, width: 0.025, liftY: 0.002 },
      { rootX: 0.11, rootZ: 0.12, tipX: 0.325, tipZ: 0.252, width: 0.026, liftY: -0.001 },
    ];
    for (let p = 0; p < primarySpecs.length; p++) {
      const f = primarySpecs[p];
      const fShape = new THREE.Shape();
      fShape.moveTo(sideSign * f.rootX, -f.rootZ + f.width * 0.5);
      fShape.quadraticCurveTo(
        sideSign * (f.rootX + f.tipX) * 0.52,
        -(f.rootZ + f.tipZ) * 0.48 + f.width * 0.38,
        sideSign * f.tipX,
        -f.tipZ
      );
      fShape.quadraticCurveTo(
        sideSign * (f.rootX + f.tipX) * 0.48,
        -(f.rootZ + f.tipZ) * 0.52 - f.width * 0.42,
        sideSign * f.rootX,
        -f.rootZ - f.width * 0.5
      );
      fShape.closePath();

      const fGeo = trackGeo(
        new THREE.ExtrudeGeometry(fShape, {
          depth: 0.005,
          bevelEnabled: false,
        })
      );
      fGeo.rotateX(-Math.PI / 2);
      const fMesh = new THREE.Mesh(fGeo, darkSpruceTipMat);
      fMesh.position.y = f.liftY;
      wristPivot.add(fMesh);
    }

    return { shoulderPivot, wristPivot };
  };

  const leftWing = buildArticulatedWing(-1);
  const rightWing = buildArticulatedWing(1);
  bodyGroup.add(leftWing.shoulderPivot, rightWing.shoulderPivot);

  return {
    group,
    bodyGroup,
    leftShoulderPivot: leftWing.shoulderPivot,
    leftWristPivot: leftWing.wristPivot,
    rightShoulderPivot: rightWing.shoulderPivot,
    rightWristPivot: rightWing.wristPivot,
    tailPivot,
    dissolveBag,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function updateOdie3DRig(rig: Odie3DRig, state: Odie3DUpdateState): void {
  const dissolve = THREE.MathUtils.clamp(state.dissolve01, 0, 1);
  rig.dissolveBag.uDissolve01.value = dissolve;
  rig.dissolveBag.uDissolveTime.value = state.timeSec;

  // YXZ order keeps yaw world-horizontal while pitching & banking cleanly along flight curve
  rig.group.rotation.order = 'YXZ';
  rig.group.rotation.set(state.pitchRad, state.yawRad, state.bankRollRad);

  const amp = THREE.MathUtils.clamp(state.flapAmplitude01, 0, 1);
  const s = Math.sin(state.flapPhaseRad);
  const delayed = Math.sin(state.flapPhaseRad - 0.68);

  // Subtle buoyant counter-bob of bird body against each downstroke
  rig.bodyGroup.position.y = -s * 0.052 * amp;

  // Graceful Arctic Tern gull-wing dihedral arch + fluid delayed wrist follow-through
  const shoulderAngle = s * 0.62 * amp + (1 - amp) * 0.11;
  const wristAngle = delayed * 0.48 * amp - (1 - amp) * 0.08;
  const featherPitch = Math.cos(state.flapPhaseRad) * 0.16 * amp;

  rig.leftShoulderPivot.rotation.set(featherPitch, 0, -shoulderAngle);
  rig.leftWristPivot.rotation.set(featherPitch * 0.65, 0, -wristAngle);

  rig.rightShoulderPivot.rotation.set(featherPitch, 0, shoulderAngle);
  rig.rightWristPivot.rotation.set(featherPitch * 0.65, 0, wristAngle);

  rig.tailPivot.rotation.x = Math.sin(state.flapPhaseRad + 0.8) * 0.09 * amp - 0.05;
  rig.tailPivot.rotation.z = -state.bankRollRad * 0.25;
}

// ============================================================================
// 3D VOLUMETRIC GOLDEN-TURQUOISE HELICAL VORTEX VFX (Matching 0:01-0:04 Film)
// ============================================================================

export interface VolumetricVortex3DVfx {
  group: THREE.Group;
  visualsGroup: THREE.Group;
  goldRibbonMat: THREE.ShaderMaterial;
  tealRibbonMat: THREE.ShaderMaterial;
  pillarMat: THREE.ShaderMaterial;
  runeDiscMesh: THREE.Mesh;
  sparksInstanced: THREE.InstancedMesh;
  vortexLight: THREE.PointLight | null;
  dispose: () => void;
}

export interface VolumetricVortexUpdateState {
  active: boolean;
  progress01: number;
  intensity01: number;
  timeSec: number;
  reverse?: boolean;
}

function createRuneSigilTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    const cx = 128;
    const cy = 128;

    const glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, 124);
    glow.addColorStop(0, 'rgba(255, 244, 196, 0.52)');
    glow.addColorStop(0.55, 'rgba(56, 242, 210, 0.28)');
    glow.addColorStop(0.85, 'rgba(247, 185, 72, 0.22)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = 'rgba(247, 198, 94, 0.92)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 108, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(56, 242, 210, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 84, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 224, 140, 0.9)' : 'rgba(56, 242, 210, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 62, cy + Math.sin(a) * 62);
      ctx.lineTo(cx + Math.cos(a) * 106, cy + Math.sin(a) * 106);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function buildHelicalTubeGeometry(
  phaseOffsetRad: number,
  turns: number,
  heightM: number,
  bottomRadiusM: number,
  topRadiusM: number,
  tubeRadiusM: number
): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const samples = 72;
  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples;
    const angle = phaseOffsetRad + t * turns * Math.PI * 2;
    // Slight waist pinch at Odie chest height (y ~ 1.32m) for dynamic figure-hugging vortex
    const waist = 1.0 - 0.24 * Math.sin(t * Math.PI);
    const r = THREE.MathUtils.lerp(bottomRadiusM, topRadiusM, t) * waist;
    const y = 0.08 + t * heightM;
    pts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 96, tubeRadiusM, 10, false);
}

function createHelicalRibbonShaderMaterial(
  primaryHex: number,
  secondaryHex: number,
  tubeRadiusM: number
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uHead01: { value: 0 },
      uTail01: { value: 0 },
      uIntensity: { value: 0 },
      uTime: { value: 0 },
      uTubeRadius: { value: tubeRadiusM },
      uColorPrimary: { value: new THREE.Color(primaryHex) },
      uColorSecondary: { value: new THREE.Color(secondaryHex) },
    },
    vertexShader: `
      uniform float uHead01;
      uniform float uTail01;
      uniform float uTubeRadius;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying float vWindowMask;
      void main() {
        vUv = uv;
        float s = uv.x;
        float enterMask = smoothstep(uTail01 - 0.04, uTail01 + 0.18, s);
        float exitMask = 1.0 - smoothstep(uHead01 - 0.18, uHead01 + 0.04, s);
        float endCaps = smoothstep(0.0, 0.12, s) * (1.0 - smoothstep(0.88, 1.0, s));
        float windowMask = clamp(enterMask * exitMask * endCaps, 0.0, 1.0);
        vWindowMask = windowMask;

        // Physically pinch tube radius along normal to a fine silk tip at head & tail (eliminates blunt pipe ends!)
        float radialKeep = pow(windowMask, 0.55);
        vec3 taperedPos = position - normal * (uTubeRadius * (1.0 - radialKeep) * 0.92);

        vec4 mvPos = modelViewMatrix * vec4(taperedPos, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uIntensity;
      uniform float uTime;
      uniform vec3 uColorPrimary;
      uniform vec3 uColorSecondary;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying float vWindowMask;

      void main() {
        if (vWindowMask <= 0.003 || uIntensity <= 0.003) {
          discard;
        }
        float s = vUv.x;
        float ndv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
        float core = pow(ndv, 2.25);
        float silkEdge = pow(ndv, 0.85);
        float shimmer = 0.82 + 0.18 * sin(s * 38.0 - uTime * 11.0);
        vec3 outerHue = mix(uColorPrimary, uColorSecondary, 0.5 + 0.5 * sin(s * 8.0 - uTime * 3.8));
        vec3 col = mix(outerHue, vec3(1.0, 0.97, 0.86), core * 0.42) * shimmer;
        float alpha = vWindowMask * uIntensity * (0.24 * silkEdge + core * 0.62);
        gl_FragColor = vec4(col * (0.96 + core * 0.48), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

// Pre-allocated scratch helpers for zero-GC per-frame particle updates
const _sparkDummy = new THREE.Object3D();

export function createVolumetricVortex3DVfx(
  maxAniso: number,
  isSoftwareGl: boolean
): VolumetricVortex3DVfx {
  const group = new THREE.Group();
  group.name = 'VolumetricVortex3DVfx';
  // Keep outer `group.visible = true` ALWAYS so `vortexLight` stays registered in Three.js's light list
  // (`NUM_POINT_LIGHTS` never changes mid-transformation, preventing synchronous PBR shader recompiles!)
  group.visible = true;

  const visualsGroup = new THREE.Group();
  visualsGroup.name = 'VolumetricVortexVisuals';
  visualsGroup.visible = false;
  group.add(visualsGroup);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  // Slender intertwined primary + filigree secondary golden & turquoise helical silk ribbons
  const goldGeo = buildHelicalTubeGeometry(0, 2.85, 2.55, 1.2, 0.66, 0.035);
  const tealGeo = buildHelicalTubeGeometry(Math.PI, 2.85, 2.55, 1.14, 0.7, 0.033);
  const goldFineGeo = buildHelicalTubeGeometry(0.62, 3.15, 2.6, 1.04, 0.58, 0.017);
  const tealFineGeo = buildHelicalTubeGeometry(Math.PI + 0.62, 3.15, 2.6, 1.0, 0.62, 0.016);
  geometries.push(goldGeo, tealGeo, goldFineGeo, tealFineGeo);

  const goldRibbonMat = createHelicalRibbonShaderMaterial(0xf59e0b, 0xfcd34d, 0.035);
  const tealRibbonMat = createHelicalRibbonShaderMaterial(0x14b8a6, 0x5eead4, 0.033);
  materials.push(goldRibbonMat, tealRibbonMat);

  const goldMesh = new THREE.Mesh(goldGeo, goldRibbonMat);
  const tealMesh = new THREE.Mesh(tealGeo, tealRibbonMat);
  const goldFineMesh = new THREE.Mesh(goldFineGeo, goldRibbonMat);
  const tealFineMesh = new THREE.Mesh(tealFineGeo, tealRibbonMat);
  goldMesh.renderOrder = 12;
  tealMesh.renderOrder = 12;
  goldFineMesh.renderOrder = 12;
  tealFineMesh.renderOrder = 12;
  visualsGroup.add(goldMesh, tealMesh, goldFineMesh, tealFineMesh);

  // Subtle translucent Volumetric Aura Pillar (softened so 3D Odie stays crisp and vivid inside!)
  const pillarGeo = new THREE.CylinderGeometry(0.58, 1.02, 2.65, 24, 1, true);
  geometries.push(pillarGeo);
  const pillarMat = new THREE.ShaderMaterial({
    uniforms: {
      uIntensity: { value: 0 },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uIntensity;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        float edgeFade = pow(abs(dot(normalize(vNormalView), normalize(vViewDir))), 2.1);
        float vertFade = sin(vUv.y * 3.14159265);
        float streak = 0.72 + 0.28 * sin(vUv.x * 25.1327 - uTime * 6.0 + vUv.y * 8.0);
        vec3 col = mix(vec3(0.08, 0.78, 0.68), vec3(0.96, 0.65, 0.14), vUv.y);
        float alpha = edgeFade * vertFade * streak * uIntensity * 0.16;
        if (alpha <= 0.003) discard;
        gl_FragColor = vec4(col * 0.95, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  materials.push(pillarMat);
  const pillarMesh = new THREE.Mesh(pillarGeo, pillarMat);
  pillarMesh.position.y = 1.38;
  pillarMesh.renderOrder = 10;
  visualsGroup.add(pillarMesh);

  // Rotating Golden-Teal Floor Rune Disc
  const runeTex = createRuneSigilTexture(maxAniso);
  textures.push(runeTex);
  const runeDiscGeo = new THREE.CircleGeometry(1.42, 32);
  geometries.push(runeDiscGeo);
  const runeDiscMat = new THREE.MeshBasicMaterial({
    map: runeTex,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(runeDiscMat);
  const runeDiscMesh = new THREE.Mesh(runeDiscGeo, runeDiscMat);
  runeDiscMesh.rotation.x = -Math.PI / 2;
  runeDiscMesh.position.y = 0.032;
  runeDiscMesh.renderOrder = 9;
  visualsGroup.add(runeDiscMesh);

  // 48 Swirling 3D Feathers & Golden Sparks (single InstancedMesh, zero GC)
  const sparkCount = 48;
  const featherGeo = new THREE.OctahedronGeometry(0.055, 0);
  featherGeo.scale(0.55, 0.22, 1.85);
  geometries.push(featherGeo);

  const sparkMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(sparkMat);

  const sparksInstanced = new THREE.InstancedMesh(featherGeo, sparkMat, sparkCount);
  sparksInstanced.frustumCulled = false;
  sparksInstanced.renderOrder = 13;

  const palette = [
    new THREE.Color(0xf7b948),
    new THREE.Color(0x38f2d2),
    new THREE.Color(0xfffbeb),
    new THREE.Color(0x14b8a6),
  ];
  for (let i = 0; i < sparkCount; i += 1) {
    sparksInstanced.setColorAt(i, palette[i % palette.length]);
    _sparkDummy.position.set(0, -10, 0);
    _sparkDummy.scale.setScalar(0.001);
    _sparkDummy.updateMatrix();
    sparksInstanced.setMatrixAt(i, _sparkDummy.matrix);
  }
  if (sparksInstanced.instanceColor) {
    sparksInstanced.instanceColor.needsUpdate = true;
  }
  visualsGroup.add(sparksInstanced);

  let vortexLight: THREE.PointLight | null = null;
  if (!isSoftwareGl) {
    vortexLight = new THREE.PointLight(0x7eead2, 0, 11, 1.8);
    vortexLight.position.set(0, 1.35, 0);
    group.add(vortexLight);
  }

  return {
    group,
    visualsGroup,
    goldRibbonMat,
    tealRibbonMat,
    pillarMat,
    runeDiscMesh,
    sparksInstanced,
    vortexLight,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function updateVolumetricVortex3DVfx(
  vfx: VolumetricVortex3DVfx,
  state: VolumetricVortexUpdateState
): void {
  vfx.group.visible = true;
  if (!state.active || state.intensity01 <= 0.002) {
    vfx.visualsGroup.visible = false;
    if (vfx.vortexLight) vfx.vortexLight.intensity = 0;
    return;
  }

  vfx.visualsGroup.visible = true;
  const p = THREE.MathUtils.clamp(state.progress01, 0, 1);
  const intensity = THREE.MathUtils.clamp(state.intensity01, 0, 1);
  const t = state.timeSec;

  // Sweep ribbons upward from floor (0 -> 1), then unwind tail upward as Odie bursts free
  const head = THREE.MathUtils.clamp(p * 1.45, 0, 1.08);
  const tail = THREE.MathUtils.clamp((p - 0.42) * 1.72, -0.05, 1.05);

  const dirSign = state.reverse ? -1 : 1;
  vfx.visualsGroup.rotation.y = t * 2.8 * dirSign;

  vfx.goldRibbonMat.uniforms.uHead01.value = head;
  vfx.goldRibbonMat.uniforms.uTail01.value = tail;
  vfx.goldRibbonMat.uniforms.uIntensity.value = intensity;
  vfx.goldRibbonMat.uniforms.uTime.value = t;

  vfx.tealRibbonMat.uniforms.uHead01.value = Math.min(1.08, head * 1.04);
  vfx.tealRibbonMat.uniforms.uTail01.value = Math.max(-0.05, tail * 0.96);
  vfx.tealRibbonMat.uniforms.uIntensity.value = intensity;
  vfx.tealRibbonMat.uniforms.uTime.value = t + 1.3;

  vfx.pillarMat.uniforms.uIntensity.value = intensity * Math.sin(p * Math.PI);
  vfx.pillarMat.uniforms.uTime.value = t;

  vfx.runeDiscMesh.rotation.z = -t * 1.6 * dirSign;
  const discScale = 0.72 + 0.42 * Math.sin(Math.min(1, p * 1.3) * Math.PI);
  vfx.runeDiscMesh.scale.setScalar(Math.max(0.1, discScale));
  (vfx.runeDiscMesh.material as THREE.MeshBasicMaterial).opacity = intensity * 0.86;

  // Update 48 3D swirling feathers/sparks in place (zero allocations)
  const count = vfx.sparksInstanced.count;
  for (let i = 0; i < count; i += 1) {
    const seed = i / count;
    const life = (seed + p * 1.65) % 1;
    const angle = seed * Math.PI * 12 + t * (4.2 + (i % 3) * 0.8) * dirSign;
    const radius = (1.18 - life * 0.56) * (0.78 + 0.28 * Math.sin(seed * 31.0 + t * 3.0));
    const y = 0.12 + life * 2.45;

    _sparkDummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    _sparkDummy.rotation.set(
      Math.sin(t * 5 + i) * 0.6,
      -angle + Math.PI / 2,
      Math.cos(t * 4 + i) * 0.5
    );
    const s = intensity * Math.sin(life * Math.PI) * (0.75 + (i % 4) * 0.22);
    _sparkDummy.scale.setScalar(Math.max(0.001, s));
    _sparkDummy.updateMatrix();
    vfx.sparksInstanced.setMatrixAt(i, _sparkDummy.matrix);
  }
  vfx.sparksInstanced.instanceMatrix.needsUpdate = true;

  if (vfx.vortexLight) {
    vfx.vortexLight.intensity = intensity * 3.8;
    vfx.vortexLight.color.setHex(p < 0.5 ? 0x48f0d0 : 0xf7be52);
  }
}
