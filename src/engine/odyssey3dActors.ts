import * as THREE from 'three';
import {
  VerletRobeClothSim,
  evaluateNaturalHumanGait,
} from './odysseyClothAndGait';

export interface DissolveUniformBag {
  uDissolve01: { value: number };
  uDissolveTime: { value: number };
  uEdgeGold: { value: THREE.Color };
  uEdgeTeal: { value: THREE.Color };
}

/**
 * Extends a PBR MeshStandardMaterial with a 3D procedural noise + helical edge-glow dissolve
 * while preserving full PBR lighting, bump maps, shadows, and RoomEnvironment reflections.
 */
export function applyEmissiveDissolveShader(
  material: THREE.MeshStandardMaterial,
  sharedBag: DissolveUniformBag,
  keySuffix = 'actor'
): THREE.MeshStandardMaterial {
  material.customProgramCacheKey = () => `odyssey-pbr-dissolve-v1-${keySuffix}`;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uDissolve01 = sharedBag.uDissolve01;
    shader.uniforms.uDissolveTime = sharedBag.uDissolveTime;
    shader.uniforms.uEdgeGold = sharedBag.uEdgeGold;
    shader.uniforms.uEdgeTeal = sharedBag.uEdgeTeal;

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

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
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
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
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
  };
  return material;
}

function createWovenFabricBumpTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.16)';
      ctx.fillRect(0, y, 128, 1);
    }
    for (let x = 0; x < 128; x += 2) {
      ctx.fillStyle = x % 4 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
      ctx.fillRect(x, 0, 1, 128);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.anisotropy = maxAniso;
  return tex;
}

function createSilverHairStrandTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Natural warm weathered silver-ivory & flaxen ash base matching `IMG_2374` (ZERO baby-blue cast!)
    const bg = ctx.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0, '#beb7ab');
    bg.addColorStop(0.18, '#dad3c7');
    bg.addColorStop(0.52, '#ebe5da');
    bg.addColorStop(0.84, '#dfd8cc');
    bg.addColorStop(1, '#c8c0b3');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 512);

    // 1. Soft lock-level shading ribbons for natural clumped wizard hair depth
    for (let k = 0; k < 24; k += 1) {
      const lx = (k / 24) * 512;
      const lw = 14 + (k % 3) * 6;
      const lg = ctx.createLinearGradient(lx - lw, 0, lx + lw, 0);
      lg.addColorStop(0, 'rgba(96, 89, 79, 0.24)');
      lg.addColorStop(0.5, 'rgba(253, 249, 241, 0.28)');
      lg.addColorStop(1, 'rgba(96, 89, 79, 0.24)');
      ctx.fillStyle = lg;
      ctx.fillRect(lx - lw, 0, lw * 2, 512);
    }

    // 2. 340 ultra-fine silky flowing wavy hair fibers in warm ivory, silver, and deep ash-umber
    ctx.lineCap = 'round';
    for (let i = 0; i < 340; i += 1) {
      const x = (i / 340) * 512;
      const fineW = 0.7 + (i % 5) * 0.34;
      ctx.strokeStyle =
        i % 4 === 0
          ? 'rgba(253, 250, 243, 0.62)'
          : i % 4 === 1
            ? 'rgba(104, 97, 87, 0.40)'
            : i % 4 === 2
              ? 'rgba(241, 236, 226, 0.50)'
              : 'rgba(146, 139, 128, 0.34)';
      ctx.lineWidth = fineW;
      const sway = Math.sin(i * 0.37) * 7.2 + (i % 2 === 0 ? 3.2 : -3.2);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + sway, 128, x - sway * 0.9, 268, x + sway * 0.65, 396);
      ctx.quadraticCurveTo(x - sway * 0.3, 456, x, 512);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

/**
 * Pure geometry builder for Odysseus's soft, continuous flowing wavy silver-ivory hair mantle
 * (`IMG_2371` back cascade + `IMG_2374` front cheek/shoulder waves).
 * Uses zero cylindrical `TubeGeometry` locks (no dreadlock look) and keeps every crown vertex
 * strictly tucked inside the cranium well below the wizard hat brim.
 */
export function buildFlowingWizardHairGeometry(): {
  backMantle: THREE.BufferGeometry;
  templeWaves: THREE.BufferGeometry;
} {
  // 1. Continuous Double-Layered Soft Wavy Back & Shoulder Hair Mantle
  const mantlePositions: number[] = [];
  const mantleColors: number[] = [];
  const mantleUvs: number[] = [];
  const mantleIndices: number[] = [];

  const layers = [
    { rows: 14, cols: 30, thicknessOffset: -0.008, lenScale: 0.96, waveAmp: 0.005 },
    { rows: 24, cols: 52, thicknessOffset: 0.003, lenScale: 1.0, waveAmp: 0.0135 },
  ];

  for (const layer of layers) {
    const baseVert = mantlePositions.length / 3;
    const { rows, cols, thicknessOffset, lenScale, waveAmp } = layer;

    for (let r = 0; r < rows; r += 1) {
      const v = r / (rows - 1); // 0 tucked up inside inner hatband (y=+0.044m) .. 1 soft feathered shoulder hem
      const crownTuck = Math.min(1, v / 0.22);
      for (let c = 0; c < cols; c += 1) {
        const u = c / (cols - 1);
        const norm = u - 0.5; // -0.5 left temple/ear .. 0 center back .. +0.5 right temple/ear
        const azim = norm * Math.PI * 1.32;
        const backWeight = Math.cos(norm * Math.PI * 0.86);

        // Covers 100% of back skull right up to inner hatband (`localY = +0.044m` -> `headPivotY = 0.202m`,
        // tucked at `r = 0.104m` strictly inside `r = 0.142m` hatband & below `y = 0.224m` hat brim!)
        const cascadeSpan = (0.295 + backWeight * 0.095) * lenScale;
        const hemFeather =
          (Math.sin(u * Math.PI * 7.0 + 0.35) * 0.011 +
            Math.cos(u * Math.PI * 11.0) * 0.006) *
          Math.pow(v, 1.7);

        const localY = 0.044 - v * cascadeSpan + hemFeather;

        const cowlDrape = Math.pow(Math.max(0, v - 0.12) / 0.88, 0.82) * (0.088 + backWeight * 0.028);
        const wavePrimary = Math.sin(u * Math.PI * 7.0 + v * 5.6);
        const waveSecondary = Math.cos(u * Math.PI * 11.0 - v * 4.8);
        const softWave = (wavePrimary * waveAmp + waveSecondary * (waveAmp * 0.48)) * crownTuck;

        const radX = 0.102 + crownTuck * 0.022 + cowlDrape * 0.98 + thicknessOffset + softWave;
        const radZ = 0.104 + crownTuck * 0.022 + cowlDrape * 1.05 + thicknessOffset + softWave;
        const swayX = Math.sin(v * Math.PI * 2.2 + norm * 3.2) * 0.009 * v;

        const vx = Math.sin(azim) * radX + swayX;
        const vz = Math.cos(azim) * radZ + 0.008 + Math.pow(v, 1.15) * 0.042;

        // Warm neutral ash-ivory wave-valley & under-brim AO shading (ZERO blue bias!)
        const brimShadow = 0.74 + 0.26 * Math.min(1, v / 0.28);
        const waveCrestLight = 0.84 + 0.16 * (0.5 + 0.5 * (wavePrimary * 0.7 + waveSecondary * 0.3));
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

  // 2. Soft Layered Face-Framing Wavy Silver-Ivory Front Tresses (`IMG_2374` left & right cheek/chest waves)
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
      const cx = side * (0.096 + Math.sin(v * Math.PI * 0.85) * 0.038 + v * 0.022);
      const cy = 0.034 - v * 0.345;
      const cz = -0.044 - Math.sin(v * Math.PI * 0.74) * 0.074 - v * 0.03;

      const sWaveX = side * Math.sin(v * Math.PI * 2.6) * 0.013 * v;
      const sWaveZ = Math.cos(v * Math.PI * 2.2) * 0.008 * v;
      const widthEnvelope =
        Math.sin(Math.min(1, v * 2.2) * Math.PI * 0.5) * (1 - Math.pow(v, 2.3) * 0.74);
      const halfWidth = 0.013 + 0.028 * widthEnvelope;
      const camberDepth = 0.011 * widthEnvelope;

      for (let c = 0; c < tCols; c += 1) {
        const u = c / (tCols - 1);
        const across = (u - 0.5) * 2;
        const arch = (1 - across * across) * camberDepth;
        const waveVal = Math.sin(u * Math.PI * 3.5 + v * 5.6);
        const fineRipple = waveVal * 0.0038 * v;

        const vx = cx + sWaveX + side * across * halfWidth * 0.84;
        const vy = cy;
        const vz = cz + sWaveZ - arch - fineRipple + across * halfWidth * 0.34;

        const shade =
          (0.76 + 0.24 * Math.min(1, v / 0.28)) * (0.86 + 0.14 * (0.5 + 0.5 * waveVal));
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
 * Pure geometry builder for Odysseus's full, deeply-sculpted wavy silver-ivory wizard beard (`IMG_2374`)
 * with an open chin/cheek contour below his parted moustache, natural center chest wave & wispy lock tips,
 * and forward (`-Z`) chest-drape curvature so its rear face stays strictly clear of the ivory undertunic.
 */
export function buildSculptedWizardBeardGeometry(): THREE.BufferGeometry {
  const rows = 28;
  const radialSegs = 34;
  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r < rows; r += 1) {
    const v = r / (rows - 1); // 0 jaw/cheeks .. 1 wispy parted silver locks

    // Broad, natural flowing wizard beard (`IMG_2374`) tapering organically toward wispy lower locks
    const widthTaper =
      v < 0.24
        ? 0.88 + (v / 0.24) * 0.12
        : v < 0.74
          ? 1.0 - ((v - 0.24) / 0.5) * 0.24
          : 0.76 * Math.pow(Math.max(0.11, 1 - (v - 0.74) / 0.275), 0.78);

    const depthTaper =
      v < 0.22
        ? 0.88 + (v / 0.22) * 0.12
        : Math.pow(Math.max(0.14, 1 - (v - 0.22) / 0.82), 0.8);

    const radX = 0.098 * widthTaper;
    const radZ = 0.047 * depthTaper;

    // Natural forward (-Z) chest-drape curve + gentle organic S-wave down the beard length
    const forwardDrapeZ = -0.013 - 0.07 * Math.sin(Math.min(1, v * 1.12) * Math.PI * 0.56);
    const gentleSwayX = Math.sin(v * Math.PI * 2.1) * 0.0055 * v;

    for (let j = 0; j <= radialSegs; j += 1) {
      const u = j / radialSegs;
      const phi = u * Math.PI * 2; // 0 = +X, PI/2 = -Z (front), 3*PI/2 = +Z (back)
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);
      const frontness = Math.max(0, sinP);
      const sideCheekness = Math.abs(cosP);

      // Dip the top center (`v = 0, frontness = 1`) below the mouth/lower-lip (`y = -0.020m`)
      // while rising smoothly along the sideburns (`sideCheekness = 1`, `y = +0.034m`) to frame his cheeks
      const topContourOffset = (1 - v) * (sideCheekness * 0.034 - frontness * 0.02);
      // Multi-pronged wispy lower lock tips matching `IMG_2374`'s layered beard silhouette
      const lockTipScallop =
        Math.pow(v, 2.35) *
        (Math.cos(cosP * Math.PI * 3.5) * 0.017 +
          Math.sin(cosP * Math.PI * 5.5 + 0.4) * 0.009 -
          frontness * 0.02);
      const y = -v * 0.405 + topContourOffset + lockTipScallop;

      // Sculpted vertical S-wave lock channels + subtle natural center chin groove (`IMG_2374`)
      const waveA = Math.sin(phi * 7.0 + Math.sin(v * Math.PI * 2.2) * 1.9);
      const waveB = Math.cos(phi * 13.0 - v * 6.4);
      const centerGroove = -Math.exp(-Math.pow(cosP / 0.22, 2)) * frontness * 0.0045 * Math.min(1, v * 2.2);
      const lockWaves =
        (waveA * 0.0092 + waveB * 0.0044) *
          (0.32 + frontness * 0.68) *
          Math.min(1, v * 2.5) *
          depthTaper +
        centerGroove;

      // Flatten the rear (+Z) face slightly so it glides cleanly in front of the chest undertunic
      const zDepth = sinP >= 0 ? radZ + lockWaves : radZ * 0.5;
      const vx = gentleSwayX + cosP * (radX + lockWaves * 0.85);
      const vz = forwardDrapeZ - sinP * zDepth;

      // Rich warm ash-silver valley AO contrast so individual beard waves never look like flat blue plastic!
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
 * Computes `beardPivot.rotation.x` (in radians) so gravity keeps Odysseus's downward (`-Y`) beard
 * hanging strictly IN FRONT (`-Z`) of his ivory chest tunic across 100% of camera pitches, head looks,
 * and forward-leaning walk/jog/sprint gait cycles (`netPitch = headPitchRad + beardPitchRad > +0.09 rad`).
 */
export function computeOdysseusBeardPitchRad(
  headPitchRad: number,
  totalSpineTiltX: number,
  strideAmp01: number,
  stridePhaseRad: number,
  timeSec: number
): number {
  const desiredNetForwardPitch =
    0.098 +
    Math.max(0, -totalSpineTiltX) * 0.46 +
    strideAmp01 * 0.048 +
    Math.sin(stridePhaseRad * 2) * 0.007 * strideAmp01 +
    Math.sin(timeSec * 2.0) * 0.005 * (1 - strideAmp01 * 0.75);
  const headCancel = headPitchRad < 0 ? -headPitchRad * 1.05 : -headPitchRad * 0.68;
  return desiredNetForwardPitch + headCancel;
}

/**
 * Generates Odysseus's exact film-matched (`odysseus_real_atlas.png` & `odysseus_55s_atlas.png`)
 * deep spruce-emerald velvet robe back texture (`1024x1024`):
 *   • Rich shaded spruce-teal velvet drapery folds (`#072729` to `#031315`) with ZERO boxy outer gold rectangle!
 *   • Central embossed antique-gold sun disc surrounded by 16 alternating wavy flame-rays & cardinal needles
 *   • Long vertical golden runic staff cipher descending down the spine through the two exact Nordic/alchemical
 *     bind-rune ligatures seen in the intro film!
 */
function createOdysseusCapeBackTexture(maxAniso: number, isSoftwareGl: boolean): THREE.CanvasTexture {
  const size = isSoftwareGl ? 512 : 1024;
  const s = size / 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.save();
    ctx.scale(s, s);

    // 1. Deep spruce-emerald velvet base (`#08292b` -> `#041618`)
    const bg = ctx.createLinearGradient(0, 0, 0, 1024);
    bg.addColorStop(0, '#092c2e');
    bg.addColorStop(0.45, '#072426');
    bg.addColorStop(0.85, '#051b1d');
    bg.addColorStop(1, '#031214');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 1024);

    // 2. Lush vertical velvet drapery sheen & shadow valleys (matching film velvet fabric)
    for (let i = 0; i < 22; i += 1) {
      const x = (i / 21) * 1024;
      const bandW = 36 + (i % 3) * 16;
      const g = ctx.createLinearGradient(x - bandW, 0, x + bandW, 0);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(
        0.5,
        i % 2 === 0 ? 'rgba(24, 86, 90, 0.26)' : 'rgba(1, 7, 9, 0.42)'
      );
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - bandW, 0, bandW * 2, 1024);
    }

    // Subtle antique-gold bottom hem embroidery thread (no boxy side/top rectangle!)
    ctx.strokeStyle = 'rgba(186, 142, 68, 0.42)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(24, 996);
    ctx.lineTo(1000, 996);
    ctx.stroke();

    // 3. Exact Film Back Emblem: 16-Ray Flame-Petalled Sun Medallion + Vertical Golden Runic Staff Cipher
    const cx = 512;
    const cy = 382; // Upper-mid back right below cascading silver hair tips

    ctx.save();
    ctx.translate(cx, cy);

    // Soft embroidered shadow halo beneath gold threads for 3D relief
    const reliefShadow = ctx.createRadialGradient(0, 0, 28, 0, 0, 152);
    reliefShadow.addColorStop(0, 'rgba(2, 10, 11, 0.55)');
    reliefShadow.addColorStop(0.7, 'rgba(2, 10, 11, 0.22)');
    reliefShadow.addColorStop(1, 'rgba(2, 10, 11, 0)');
    ctx.fillStyle = reliefShadow;
    ctx.beginPath();
    ctx.arc(0, 0, 152, 0, Math.PI * 2);
    ctx.fill();

    // 16 alternating wavy flame rays and long tapered solar needles (matching `odysseus_real_atlas.png`)
    const numRays = 16;
    for (let r = 0; r < numRays; r += 1) {
      const ang = (r / numRays) * Math.PI * 2 - Math.PI * 0.5;
      const isCardinal = r % 4 === 0;
      const isFlame = r % 2 === 1;
      const innerR = 54;
      const outerR = isCardinal ? 154 : isFlame ? 128 : 138;

      ctx.save();
      ctx.rotate(ang);

      const rayGrad = ctx.createLinearGradient(innerR, 0, outerR, 0);
      rayGrad.addColorStop(0, '#dfa94b');
      rayGrad.addColorStop(0.55, '#c78f36');
      rayGrad.addColorStop(1, '#8f611e');
      ctx.fillStyle = rayGrad;
      ctx.strokeStyle = 'rgba(246, 206, 122, 0.45)';
      ctx.lineWidth = 1.4;

      ctx.beginPath();
      if (isFlame) {
        // Wavy serpentine flame ray
        ctx.moveTo(innerR, -10.5);
        ctx.bezierCurveTo(
          innerR + 26,
          -14,
          innerR + 46,
          7,
          outerR,
          2
        );
        ctx.bezierCurveTo(
          innerR + 48,
          14,
          innerR + 24,
          6,
          innerR,
          10.5
        );
      } else {
        // Tapered embossed golden solar pike
        const halfBase = isCardinal ? 13 : 10.5;
        ctx.moveTo(innerR, -halfBase);
        ctx.quadraticCurveTo(innerR + (outerR - innerR) * 0.48, -halfBase * 0.42, outerR, 0);
        ctx.quadraticCurveTo(innerR + (outerR - innerR) * 0.48, halfBase * 0.42, innerR, halfBase);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Embossed double concentric gold bezel around central solar disc
    ctx.strokeStyle = '#9a6b21';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.stroke();

    const discGrad = ctx.createRadialGradient(-14, -14, 6, 0, 0, 54);
    discGrad.addColorStop(0, '#f3ca74');
    discGrad.addColorStop(0.48, '#ce963b');
    discGrad.addColorStop(0.86, '#9c6c22');
    discGrad.addColorStop(1, '#785016');
    ctx.fillStyle = discGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(248, 214, 138, 0.72)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 47, 0, Math.PI * 2);
    ctx.stroke();

    // 4. Vertical Golden Runic Staff Cipher descending down the spine (`y = +108 .. +468` below sun center)
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawGoldStroke = (fn: () => void, width: number) => {
      ctx.save();
      ctx.strokeStyle = 'rgba(4, 15, 16, 0.65)';
      ctx.lineWidth = width + 5;
      fn();
      ctx.stroke();

      ctx.strokeStyle = '#c9933b';
      ctx.lineWidth = width;
      fn();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(246, 212, 136, 0.65)';
      ctx.lineWidth = Math.max(1.5, width * 0.38);
      fn();
      ctx.stroke();
      ctx.restore();
    };

    // Main vertical runic staff spine below the sun rays
    drawGoldStroke(() => {
      ctx.beginPath();
      ctx.moveTo(0, 118);
      ctx.lineTo(0, 448);
    }, 8.5);

    // Upper Runic Ligature (`y = 162..224`: angled Nordic/alchemical `ᚹ`/`ᚱ` wing & diagonal spur)
    drawGoldStroke(() => {
      ctx.beginPath();
      ctx.moveTo(-24, 156);
      ctx.lineTo(24, 192);
      ctx.moveTo(0, 162);
      ctx.quadraticCurveTo(28, 170, 14, 194);
    }, 7.2);

    // Lower Diamond Bind-Rune (`y = 265..385`: iconic `ᛟ`/`ᛉ` diamond-looped rune seen in `odysseus_real_atlas.png`)
    drawGoldStroke(() => {
      ctx.beginPath();
      // Diamond loop centered on spine at y = 314
      ctx.moveTo(0, 276);
      ctx.lineTo(31, 312);
      ctx.lineTo(0, 348);
      ctx.lineTo(-31, 312);
      ctx.closePath();
      // Crossed diagonal tails extending outward/downward
      ctx.moveTo(-28, 286);
      ctx.lineTo(26, 366);
      ctx.moveTo(28, 286);
      ctx.lineTo(-22, 362);
    }, 7.4);

    ctx.restore();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createSoftContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
    g.addColorStop(0, 'rgba(3, 7, 12, 0.72)');
    g.addColorStop(0.55, 'rgba(3, 7, 12, 0.34)');
    g.addColorStop(1, 'rgba(3, 7, 12, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSolarHaloTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Crisp, localized golden halo that fades cleanly to 0 without blowing out neighboring geometry
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 60);
    g.addColorStop(0, 'rgba(255, 248, 214, 0.92)');
    g.addColorStop(0.22, 'rgba(246, 190, 74, 0.56)');
    g.addColorStop(0.54, 'rgba(228, 138, 34, 0.16)');
    g.addColorStop(1, 'rgba(228, 138, 34, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Film-matched (`IMG_2374`) 2-zone `1024x1024` texture atlas for `skinnedOuterRobe`:
 *   • Left half (`u = 0.00..0.50`): Front & flank deep spruce-teal wool coat with ornate antique-gold &
 *     silver runic/Celtic vine placket embroidery along the front opening (`u = 0.02..0.14`) and hem!
 *   • Right half (`u = 0.50..1.00`): Flowing 3D wizard bell sleeves (`v = 0.18..0.98` outer cloth with
 *     ornate gold & silver geometric cuff border around `v = 0.18..0.28`, and `v = 0.00..0.15` deep dark
 *     hollow sleeve interior lining!).
 */
function createOdysseusFrontCoatAndSleeveTexture(
  maxAniso: number,
  isSoftwareGl: boolean
): THREE.CanvasTexture {
  const size = isSoftwareGl ? 512 : 1024;
  const s = size / 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.save();
    ctx.scale(s, s);

    // Base deep spruce-teal wool (`#0a2f33` -> `#05191c`)
    const bg = ctx.createLinearGradient(0, 0, 0, 1024);
    bg.addColorStop(0, '#0b3236');
    bg.addColorStop(0.5, '#082629');
    bg.addColorStop(0.85, '#051c1e');
    bg.addColorStop(1, '#031113');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 1024);

    // Rich vertical wool/velvet drapery folds across both halves
    for (let i = 0; i < 28; i += 1) {
      const x = (i / 27) * 1024;
      const bw = 24 + (i % 3) * 12;
      const g = ctx.createLinearGradient(x - bw, 0, x + bw, 0);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(
        0.5,
        i % 2 === 0 ? 'rgba(28, 98, 104, 0.24)' : 'rgba(1, 7, 9, 0.44)'
      );
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - bw, 0, bw * 2, 1024);
    }

    // --- ZONE A (`x = 0..512`): Front Coat Placket Gold/Silver Embroidery (`IMG_2374`) ---
    // Note: Canvas y=0 corresponds to Three.js UV v=1 (top collar), y=1024 -> v=0 (bottom hem)
    const placketGrad = ctx.createLinearGradient(0, 0, 136, 0);
    placketGrad.addColorStop(0, '#072225');
    placketGrad.addColorStop(0.82, '#051a1c');
    placketGrad.addColorStop(1, 'rgba(5, 26, 28, 0)');
    ctx.fillStyle = placketGrad;
    ctx.fillRect(0, 0, 136, 1024);

    // Outer & inner antique-gold piping rails running down the front coat lapel (`x = 18` and `x = 108`)
    ctx.strokeStyle = '#d4a149';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(20, 12);
    ctx.lineTo(20, 996);
    ctx.moveTo(106, 12);
    ctx.lineTo(106, 996);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(248, 224, 162, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(27, 16);
    ctx.lineTo(27, 992);
    ctx.moveTo(99, 16);
    ctx.lineTo(99, 992);
    ctx.stroke();

    // Interlocking gold & silver runic scrollwork motifs down the front placket (`IMG_2374`!)
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const motifCount = 13;
    for (let m = 0; m < motifCount; m += 1) {
      const cy = 56 + m * 72;
      const cx = 63;

      // Silver inner filigree diamond/scroll
      ctx.strokeStyle = 'rgba(216, 222, 226, 0.58)';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 26);
      ctx.quadraticCurveTo(cx + 25, cy - 10, cx, cy + 26);
      ctx.quadraticCurveTo(cx - 25, cy - 10, cx, cy - 26);
      ctx.stroke();

      // Embossed antique-gold Nordic/alchemical S-vine & diamond knotwork
      ctx.strokeStyle = '#dca648';
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 30);
      ctx.bezierCurveTo(cx + 30, cy - 18, cx - 30, cy + 18, cx, cy + 30);
      ctx.moveTo(cx - 18, cy - 12);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + 18, cy - 12);
      ctx.moveTo(cx - 16, cy + 12);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + 16, cy + 12);
      ctx.stroke();

      // Golden center stud
      ctx.fillStyle = '#f5cf7b';
      ctx.beginPath();
      ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bottom coat hem antique-gold trim (`y = 978..1006` -> `v = 0.02..0.045`)
    ctx.strokeStyle = '#cfa048';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(18, 992);
    ctx.lineTo(506, 992);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(225, 230, 232, 0.42)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(22, 980);
    ctx.lineTo(506, 980);
    ctx.stroke();

    // --- ZONE B (`x = 512..1024`): 3D Bell Sleeve Cloth, Embroidered Cuff & Dark Hollow Interior ---
    // Hollow interior cuff lining (`v = 0.00..0.16` -> `canvas y = 860..1024`): deep recessed shadow!
    const innerSleeveGrad = ctx.createLinearGradient(512, 836, 512, 1024);
    innerSleeveGrad.addColorStop(0, '#062023');
    innerSleeveGrad.addColorStop(0.22, '#020c0e');
    innerSleeveGrad.addColorStop(1, '#010507');
    ctx.fillStyle = innerSleeveGrad;
    ctx.fillRect(512, 836, 512, 188);

    // Ornate Gold & Silver Bell-Sleeve Cuff Border (`v = 0.18..0.28` -> `canvas y = 736..836`, matching `IMG_2374`!)
    ctx.fillStyle = 'rgba(4, 18, 20, 0.55)';
    ctx.fillRect(512, 740, 512, 94);

    ctx.strokeStyle = '#dba649';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(514, 746);
    ctx.lineTo(1022, 746);
    ctx.moveTo(514, 828);
    ctx.lineTo(1022, 828);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(222, 228, 232, 0.62)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(514, 756);
    ctx.lineTo(1022, 756);
    ctx.moveTo(514, 818);
    ctx.lineTo(1022, 818);
    ctx.stroke();

    // Repeating runic diamond & scroll cuff band across `x = 524..1012`
    const cuffMotifs = 9;
    for (let k = 0; k < cuffMotifs; k += 1) {
      const mx = 540 + k * 54;
      const my = 787;
      ctx.strokeStyle = '#e0ac4f';
      ctx.lineWidth = 4.0;
      ctx.beginPath();
      ctx.moveTo(mx - 20, my);
      ctx.lineTo(mx, my - 19);
      ctx.lineTo(mx + 20, my);
      ctx.lineTo(mx, my + 19);
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(232, 236, 238, 0.65)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(mx - 9, my);
      ctx.lineTo(mx, my - 9);
      ctx.lineTo(mx + 9, my);
      ctx.lineTo(mx, my + 9);
      ctx.closePath();
      ctx.stroke();
    }

    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

/**
 * Pleated warm cream-ivory linen undertunic texture (`512x1024`) matching `IMG_2374`:
 *   • Soft woven oatmeal-ivory vertical pleats & natural cloth drape folds
 *   • Subtle under-belt and collar ambient occlusion
 *   • Delicate antique-gold & muted-sage geometric apron panels and lower skirt border embroidery!
 */
function createOdysseusUndertunicTexture(
  maxAniso: number,
  isSoftwareGl: boolean
): THREE.CanvasTexture {
  const w = isSoftwareGl ? 256 : 512;
  const h = isSoftwareGl ? 512 : 1024;
  const sx = w / 512;
  const sy = h / 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.save();
    ctx.scale(sx, sy);

    // Warm cream-linen base (`#dfd6c5` -> `#c3b7a2`)
    const bg = ctx.createLinearGradient(0, 0, 0, 1024);
    bg.addColorStop(0, '#cfc5b2');
    bg.addColorStop(0.24, '#dfd6c5');
    bg.addColorStop(0.75, '#d5cbb8');
    bg.addColorStop(1, '#bfb39e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 1024);

    // 20 soft vertical linen drapery pleats around the circumference
    for (let i = 0; i < 20; i += 1) {
      const px = (i / 20) * 512;
      const pw = 14 + (i % 2) * 5;
      const pg = ctx.createLinearGradient(px, 0, px + pw * 2, 0);
      pg.addColorStop(0, 'rgba(134, 120, 98, 0.24)');
      pg.addColorStop(0.48, 'rgba(250, 245, 234, 0.26)');
      pg.addColorStop(1, 'rgba(134, 120, 98, 0.24)');
      ctx.fillStyle = pg;
      ctx.fillRect(px, 0, pw * 2, 1024);
    }

    // Center-front (`LatheGeometry` `-Z` front sits around `u = 0.75` -> `x = 384`, and `u = 0.25` -> `x = 128`;
    // paint symmetric front/back tabard seams & delicate gold geometric trim around `x = 384` and continuous lower hem!)
    const frontX = 384;
    // Overlapping front linen tabard V-panel & gold geometric trim (`IMG_2374`)
    ctx.strokeStyle = 'rgba(130, 114, 88, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(frontX, 80);
    ctx.lineTo(frontX, 885);
    ctx.stroke();

    // Two vertical embroidered gold-and-sage tabard borders flanking center front (`IMG_2374`!)
    for (const dx of [-34, 34]) {
      ctx.strokeStyle = 'rgba(194, 154, 78, 0.72)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(frontX + dx, 140);
      ctx.lineTo(frontX + dx, 845);
      ctx.lineTo(frontX, 878);
      ctx.stroke();

      // Delicate geometric key ticks along the tabard border
      ctx.strokeStyle = 'rgba(176, 138, 66, 0.55)';
      ctx.lineWidth = 2;
      for (let ty = 180; ty < 830; ty += 36) {
        const inward = dx > 0 ? -9 : 9;
        ctx.beginPath();
        ctx.moveTo(frontX + dx, ty);
        ctx.lineTo(frontX + dx + inward, ty + 10);
        ctx.lineTo(frontX + dx, ty + 20);
        ctx.stroke();
      }
    }

    // Ornate antique-gold lower skirt border band (`y = 924..990` -> right above boots, matching `IMG_2374`!)
    ctx.strokeStyle = 'rgba(188, 146, 70, 0.76)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, 932);
    ctx.lineTo(512, 932);
    ctx.moveTo(0, 984);
    ctx.lineTo(512, 984);
    ctx.stroke();

    for (let hx = 8; hx < 512; hx += 32) {
      ctx.strokeStyle = 'rgba(182, 140, 66, 0.62)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(hx, 958);
      ctx.lineTo(hx + 16, 940);
      ctx.lineTo(hx + 32, 958);
      ctx.lineTo(hx + 16, 976);
      ctx.closePath();
      ctx.stroke();
    }

    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

/**
 * Weathered, warm-toned human wizard face texture (`512x512`) mapped onto Odysseus's sculpted cranium
 * (oriented so UV `(0.5, 0.5)` sits dead-center on his `-Z` front face!):
 *   • Warm sunlit weathered skin with subtle forehead & brow-furrow lines, crow's feet, cheek warmth,
 *     deep eye-socket ambient occlusion, and natural under-brim shadow!
 */
function createOdysseusFaceTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Base weathered warm-Mediterranean skin gradient
    const bg = ctx.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0, '#9e7256'); // under-hat crown shadow
    bg.addColorStop(0.28, '#c99673');
    bg.addColorStop(0.52, '#d8a684');
    bg.addColorStop(0.76, '#c79372');
    bg.addColorStop(1, '#a8795b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle warm rose-terracotta cheek & nose bridge complexion (`cx = 256, cy = 248`)
    for (const side of [-1, 1]) {
      const cheekG = ctx.createRadialGradient(256 + side * 48, 258, 4, 256 + side * 48, 258, 44);
      cheekG.addColorStop(0, 'rgba(186, 102, 78, 0.28)');
      cheekG.addColorStop(1, 'rgba(186, 102, 78, 0)');
      ctx.fillStyle = cheekG;
      ctx.fillRect(160, 200, 192, 120);

      // Deep-set wise eye socket AO shading (`y ~ 214`)
      const eyeAO = ctx.createRadialGradient(256 + side * 38, 216, 4, 256 + side * 38, 216, 30);
      eyeAO.addColorStop(0, 'rgba(72, 42, 28, 0.52)');
      eyeAO.addColorStop(0.65, 'rgba(92, 56, 38, 0.24)');
      eyeAO.addColorStop(1, 'rgba(92, 56, 38, 0)');
      ctx.fillStyle = eyeAO;
      ctx.fillRect(180, 175, 152, 84);
    }

    // Subtle wise brow-furrow, forehead creases, crow's feet & nasolabial character lines
    ctx.strokeStyle = 'rgba(106, 66, 46, 0.34)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (let row = 0; row < 3; row += 1) {
      const fy = 166 + row * 10;
      ctx.beginPath();
      ctx.moveTo(212, fy);
      ctx.quadraticCurveTo(256, fy + (row % 2 === 0 ? 3 : -2), 300, fy);
      ctx.stroke();
    }
    // Glabella vertical wisdom furrows between eyebrows + nasolabial folds
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(256 + side * 8, 192);
      ctx.lineTo(256 + side * 10, 208);
      // Crow's feet
      ctx.moveTo(256 + side * 62, 214);
      ctx.lineTo(256 + side * 76, 209);
      ctx.moveTo(256 + side * 62, 219);
      ctx.lineTo(256 + side * 77, 222);
      // Nasolabial fold
      ctx.moveTo(256 + side * 20, 256);
      ctx.quadraticCurveTo(256 + side * 38, 278, 256 + side * 42, 304);
      ctx.stroke();
    }

    // Soft under-brim ambient shadow across upper forehead
    const brimAO = ctx.createLinearGradient(0, 110, 0, 195);
    brimAO.addColorStop(0, 'rgba(28, 18, 14, 0.56)');
    brimAO.addColorStop(1, 'rgba(28, 18, 14, 0)');
    ctx.fillStyle = brimAO;
    ctx.fillRect(0, 0, 512, 195);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

/**
 * Procedural gnarled walnut wood-bark grain & bump texture (`256x512`) for Odysseus's Sun-Staff (`IMG_2374`).
 */
function createGnarledWoodBarkTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 256, 0);
    bg.addColorStop(0, '#3a2214');
    bg.addColorStop(0.5, '#4e2f1b');
    bg.addColorStop(1, '#331d10');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 512);

    ctx.lineCap = 'round';
    for (let i = 0; i < 84; i += 1) {
      const x = (i / 84) * 256;
      ctx.strokeStyle =
        i % 3 === 0
          ? 'rgba(24, 12, 6, 0.52)'
          : i % 3 === 1
            ? 'rgba(112, 74, 42, 0.34)'
            : 'rgba(44, 25, 14, 0.42)';
      ctx.lineWidth = 1.4 + (i % 4) * 0.7;
      const twist = Math.sin(i * 0.45) * 14;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + twist, 170, x - twist, 340, x + twist * 0.5, 512);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  tex.anisotropy = maxAniso;
  return tex;
}

export interface Odysseus3DRig {
  group: THREE.Group;
  bodyRoot: THREE.Group;
  torsoPivot: THREE.Group;
  headPivot: THREE.Group;
  beardPivot: THREE.Group;
  backCapePivot: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  /** Anatomical skeletal hierarchy driving the continuous SkinnedMesh outer robe & articulated limbs */
  skeleton: THREE.Skeleton;
  pelvisBone: THREE.Bone;
  spineBone: THREE.Bone;
  chestBone: THREE.Bone;
  neckHeadBone: THREE.Bone;
  leftThighBone: THREE.Bone;
  leftShinBone: THREE.Bone;
  leftFootBone: THREE.Bone;
  rightThighBone: THREE.Bone;
  rightShinBone: THREE.Bone;
  rightFootBone: THREE.Bone;
  leftShoulderBone: THREE.Bone;
  leftForearmBone: THREE.Bone;
  rightShoulderBone: THREE.Bone;
  rightForearmBone: THREE.Bone;
  skinnedOuterRobe: THREE.SkinnedMesh;
  clothRobeMesh: THREE.Mesh;
  clothSim: VerletRobeClothSim;
  hairCascadeGroup: THREE.Group;
  lastIdleTimeSec: number;
  sunStaffGroup: THREE.Group;
  staffOrbMesh: THREE.Mesh;
  staffHaloSprite: THREE.Sprite;
  staffPointLight: THREE.PointLight | null;
  contactShadow: THREE.Mesh;
  dissolveBag: DissolveUniformBag;
  dispose: () => void;
}

export interface Odysseus3DUpdateState {
  stridePhaseRad: number;
  strideAmplitude01: number;
  sprintBlend01: number;
  turnLeanRad?: number;
  idleTimeSec: number;
  headYawOffsetRad?: number;
  headPitchOffsetRad?: number;
  staffRaise01?: number;
  transfigureSpread01?: number;
  dissolve01?: number;
  dtSec?: number;
  walkSpeedMps?: number;
}

/**
 * Builds a continuous `THREE.SkinnedMesh` outer wizard coat (with gold-embroidered front lapel plackets)
 * and TRUE 3D volumetric open-mouthed hollow wizard bell sleeves (with gold/silver embroidered cuffs and
 * dark recessed sleeve interior lining — fixing the flat 2D disc sleeve bug!) weighted smoothly across
 * Odysseus's anatomical skeleton (`pelvis`, `spine`, `chest`, `L/R thighs`, `L/R shoulders`, `L/R forearms`).
 */
function buildSkinnedWizardFrontAndSleevesGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const skinIndices: number[] = [];
  const skinWeights: number[] = [];

  // Bone indices inside `skeleton.bones`:
  // 0: pelvis, 1: spine, 2: chest, 3: neckHead,
  // 4: leftThigh, 5: leftShin, 6: leftFoot,
  // 7: rightThigh, 8: rightShin, 9: rightFoot,
  // 10: leftShoulder, 11: leftForearm,
  // 12: rightShoulder, 13: rightForearm
  const pushSkinnedVertex = (
    x: number,
    y: number,
    z: number,
    u: number,
    v: number,
    b0: number,
    w0: number,
    b1 = 0,
    w1 = 0,
    b2 = 0,
    w2 = 0
  ) => {
    positions.push(x, y, z);
    uvs.push(u, v);
    const sum = Math.max(1e-5, w0 + w1 + w2);
    skinIndices.push(b0, b1, b2, 0);
    skinWeights.push(w0 / sum, w1 / sum, w2 / sum, 0);
  };

  // Part A: Continuous Skinned Front-Quarter Embroidered Coat Panels (`atlasU in [0.02 .. 0.48]`)
  for (const side of [-1, 1] as const) {
    const baseVert = positions.length / 3;
    const rows = 14;
    const cols = 9;
    const thighBoneIdx = side < 0 ? 4 : 7;
    const shinBoneIdx = side < 0 ? 5 : 8;
    const shoulderBoneIdx = side < 0 ? 10 : 12;

    for (let r = 0; r < rows; r++) {
      const v = r / (rows - 1); // 0 at shoulder collar (y=1.34) .. 1 at lower hem (y=0.12)
      const y = 1.34 - v * 1.22;
      const radX = 0.232 + Math.pow(v, 0.92) * 0.215;
      const radZ = 0.194 + Math.pow(v, 0.92) * 0.215;

      // Angular span from front embroidered placket (`0.84π` near `-Z` front opening) back to flank (`0.45π`)
      for (let c = 0; c < cols; c++) {
        const u = c / (cols - 1);
        const absTheta = (0.84 - u * 0.39) * Math.PI;
        const theta = side * absTheta;
        // Raised lapel edge fold at c=0 + natural vertical wool pleats
        const lapelThickness = c === 0 ? 0.008 : c === 1 ? 0.012 : 0;
        const pleat = Math.sin(u * Math.PI * 3.5) * 0.012 * (0.25 + v * 0.75) + lapelThickness;
        const vx = (radX + pleat) * Math.sin(theta);
        const vz = (radZ + pleat) * Math.cos(theta) + 0.014;

        let b0 = 2; // chest
        let w0 = 1;
        let b1 = 1; // spine
        let w1 = 0;
        let b2 = thighBoneIdx;
        let w2 = 0;

        if (y >= 1.12) {
          const shoulderMix = Math.max(0, (1 - u) * 0.26);
          b0 = 2;
          w0 = 1 - shoulderMix;
          b1 = shoulderBoneIdx;
          w1 = shoulderMix;
        } else if (y >= 0.78) {
          const tChest = (y - 0.78) / (1.12 - 0.78);
          b0 = 2;
          w0 = tChest;
          b1 = 1;
          w1 = 1 - tChest;
        } else if (y >= 0.44) {
          const tPelvis = (y - 0.44) / (0.78 - 0.44);
          b0 = 0; // pelvis
          w0 = 0.35 + tPelvis * 0.45;
          b1 = thighBoneIdx;
          w1 = 1 - w0;
        } else {
          const tLower = Math.max(0, (0.44 - y) / 0.32);
          b0 = thighBoneIdx;
          w0 = 0.62 - tLower * 0.24;
          b1 = shinBoneIdx;
          w1 = 0.22 + tLower * 0.28;
          b2 = 0;
          w2 = 0.16;
        }

        const atlasU = 0.02 + u * 0.46;
        const atlasV = 0.02 + (1 - v) * 0.96;
        pushSkinnedVertex(vx, y, vz, atlasU, atlasV, b0, w0, b1, w1, b2, w2);
      }
    }

    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const a = baseVert + r * cols + c;
        const b = baseVert + (r + 1) * cols + c;
        const d = baseVert + r * cols + (c + 1);
        const e = baseVert + (r + 1) * cols + (c + 1);
        if (side < 0) {
          indices.push(a, b, d, b, e, d);
        } else {
          indices.push(a, d, b, b, d, e);
        }
      }
    }
  }

  // Part B: TRUE 3D Volumetric Open-Mouthed Wizard Bell Sleeves (`atlasU in [0.52 .. 0.98]`)
  //   • `r = 0 .. 8`: Outer sleeve from shoulder cap (`y = 1.27m`) down to wide flared bell cuff (`y = 0.77m`)
  //   • `r = 9 .. 10`: Turned cuff lip & dark recessed hollow inner sleeve lining receding up inside toward wrist!
  for (const side of [-1, 1] as const) {
    const baseVert = positions.length / 3;
    const outerRings = 9;
    const totalRings = 11;
    const segs = 16;
    const shoulderIdx = side < 0 ? 10 : 12;
    const forearmIdx = side < 0 ? 11 : 13;

    const sx = side * 0.235;
    const sy = 1.27;
    const sz = 0.01;

    for (let r = 0; r < totalRings; r++) {
      const isInnerLining = r >= outerRings;
      const tOuter = Math.min(1, r / (outerRings - 1));

      let cx: number;
      let cy: number;
      let cz: number;
      let radWidthX: number;
      let radDepthZ: number;
      let cuffDropSkew: number;
      let atlasV: number;

      if (!isInnerLining) {
        // Natural downward & slightly outward/forward arm centerline matching shoulder -> forearm -> wrist bones
        cx = sx + side * (0.048 * tOuter);
        cy = sy - tOuter * 0.49;
        cz = sz - tOuter * 0.025;

        const bellFlare = Math.pow(Math.max(0, (tOuter - 0.22) / 0.78), 1.38);
        // True 3D round/oval horizontal cross-section around the vertical arm (`radWidthX` in X, `radDepthZ` in Z!)
        radWidthX = 0.066 + bellFlare * 0.068;
        radDepthZ = 0.072 + bellFlare * 0.092;
        cuffDropSkew = bellFlare * 0.085;
        // Maps `tOuter = 0` (shoulder) -> `0.96` and `tOuter = 1` (embroidered cuff edge) -> `0.18`
        atlasV = 0.96 - tOuter * 0.78;
      } else {
        // Turn inward at `r = 9` (cuff rim lip) and recede `11cm` up into the dark hollow sleeve interior at `r = 10`!
        const innerStep = r - (outerRings - 1); // 1 or 2
        const recede = innerStep === 1 ? 0.012 : 0.115;
        const shrink = innerStep === 1 ? 0.92 : 0.36;
        cx = sx + side * (0.048 * (1 - recede * 0.5));
        cy = sy - 0.49 + recede;
        cz = sz - 0.025 * (1 - recede * 0.5);

        radWidthX = (0.066 + 0.068) * shrink;
        radDepthZ = (0.072 + 0.092) * shrink;
        cuffDropSkew = 0.085 * shrink;
        atlasV = innerStep === 1 ? 0.15 : 0.03; // Deep shadow interior zone!
      }

      const weightT = isInnerLining ? 0.92 : tOuter;
      let b0 = shoulderIdx;
      let w0 = 1;
      let b1 = 2; // chest
      let w1 = 0;
      if (weightT < 0.24) {
        w1 = (1 - weightT / 0.24) * 0.45;
        w0 = 1 - w1;
      } else if (weightT > 0.4) {
        const fMix = Math.min(1, (weightT - 0.4) / 0.46);
        b0 = forearmIdx;
        w0 = fMix;
        b1 = shoulderIdx;
        w1 = 1 - fMix;
      }

      for (let j = 0; j <= segs; j++) {
        const u = j / segs;
        const phi = u * Math.PI * 2;
        const cosP = Math.cos(phi); // X lateral cross-section around arm!
        const sinP = Math.sin(phi); // Z front-to-back cross-section around arm!

        // Subtle cloth folds around the wide bell cuff
        const clothFold =
          !isInnerLining && tOuter > 0.35
            ? Math.sin(phi * 5.0) * 0.0055 * ((tOuter - 0.35) / 0.65)
            : 0;

        // Classic wizard bell-sleeve drape: rear (`+Z`, `sinP > 0`) & outer underside hang gracefully lower (`IMG_2374`)
        const drapeFactor = Math.max(0, sinP * 0.75 - cosP * side * 0.25);
        const vx = cx + cosP * (radWidthX + clothFold);
        const vz = cz + sinP * (radDepthZ + clothFold);
        const vy = cy - drapeFactor * cuffDropSkew;

        const atlasU = 0.52 + u * 0.46;
        pushSkinnedVertex(vx, vy, vz, atlasU, atlasV, b0, w0, b1, w1);
      }
    }

    const stride = segs + 1;
    for (let r = 0; r < totalRings - 1; r++) {
      for (let j = 0; j < segs; j++) {
        const a = baseVert + r * stride + j;
        const b = baseVert + (r + 1) * stride + j;
        const c = baseVert + (r + 1) * stride + (j + 1);
        const d = baseVert + r * stride + (j + 1);
        indices.push(a, d, b, b, d, c);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the cinema-matched Skinned 3D Odysseus wizard rig (facing `-Z` at `rotation.y = 0`,
 * grounded flush at `y = 0`, total height `~1.98m` including crooked spruce-teal wizard hat).
 */
export function createOdysseus3DRig(maxAniso: number, isSoftwareGl: boolean): Odysseus3DRig {
  const group = new THREE.Group();
  group.name = 'Odysseus3DRig';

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

  const fabricBump = trackTex(createWovenFabricBumpTexture(maxAniso));
  const capeBackTex = trackTex(createOdysseusCapeBackTexture(maxAniso, isSoftwareGl));
  const frontCoatAndSleeveTex = trackTex(
    createOdysseusFrontCoatAndSleeveTexture(maxAniso, isSoftwareGl)
  );
  const undertunicTex = trackTex(createOdysseusUndertunicTexture(maxAniso, isSoftwareGl));
  const faceSkinTex = trackTex(createOdysseusFaceTexture(maxAniso));
  const woodBarkTex = trackTex(createGnarledWoodBarkTexture(maxAniso));
  const hairStrandTex = trackTex(createSilverHairStrandTexture(maxAniso));
  const shadowTex = trackTex(createSoftContactShadowTexture());
  const haloTex = trackTex(createSolarHaloTexture());

  const makePbr = (
    params: THREE.MeshStandardMaterialParameters,
    keySuffix = 'ody'
  ): THREE.MeshStandardMaterial => {
    const mat = new THREE.MeshStandardMaterial(params);
    applyEmissiveDissolveShader(mat, dissolveBag, keySuffix);
    return trackMat(mat);
  };

  // Solid deep spruce-emerald velvet for shoulder cowl
  const cloakVelvetMat = makePbr(
    {
      color: 0x08292c,
      roughness: 0.9,
      metalness: 0.02,
      emissive: 0x031618,
      emissiveIntensity: 0.22,
      bumpMap: fabricBump,
      bumpScale: 0.011,
      side: THREE.DoubleSide,
    },
    'velvet'
  );

  // Film-matched embroidered front coat plackets & 3D bell-sleeve cuffs (`IMG_2374`)
  const frontCoatEmbroideredMat = makePbr(
    {
      color: 0xffffff,
      map: frontCoatAndSleeveTex,
      roughness: 0.87,
      metalness: 0.06,
      emissive: 0x031517,
      emissiveIntensity: 0.16,
      bumpMap: fabricBump,
      bumpScale: 0.01,
      side: THREE.DoubleSide,
    },
    'frontcoat'
  );

  const capeEmbroideredMat = makePbr(
    {
      color: 0xffffff,
      map: capeBackTex,
      roughness: 0.88,
      metalness: 0.05,
      emissive: 0x031416,
      emissiveIntensity: 0.18,
      bumpMap: fabricBump,
      bumpScale: 0.009,
      side: THREE.DoubleSide,
    },
    'cape'
  );

  const hatSpruceMat = makePbr(
    {
      color: 0x072527,
      roughness: 0.92,
      metalness: 0.02,
      emissive: 0x031618,
      emissiveIntensity: 0.24,
      bumpMap: fabricBump,
      bumpScale: 0.011,
      side: THREE.DoubleSide,
    },
    'hat'
  );

  // Pleated warm-ivory linen undertunic with delicate gold apron & hem embroidery (`IMG_2374`)
  const ivoryTunicMat = makePbr(
    {
      color: 0xffffff,
      map: undertunicTex,
      roughness: 0.88,
      metalness: 0.02,
      bumpMap: fabricBump,
      bumpScale: 0.01,
    },
    'tunic'
  );

  const burnishedGoldMat = makePbr(
    {
      color: 0xcca048,
      roughness: 0.34,
      metalness: 0.78,
      emissive: 0x261603,
      emissiveIntensity: 0.12,
    },
    'gold'
  );

  const hatRibbonBronzeMat = makePbr(
    {
      color: 0x9b7638,
      roughness: 0.52,
      metalness: 0.48,
    },
    'hatband'
  );

  const weatheredBeltLeatherMat = makePbr(
    {
      color: 0x2f1e14,
      roughness: 0.62,
      metalness: 0.08,
      bumpMap: fabricBump,
      bumpScale: 0.008,
    },
    'beltleather'
  );

  const leatherBootMat = makePbr(
    {
      color: 0x24160f,
      roughness: 0.58,
      metalness: 0.1,
    },
    'leather'
  );

  const walnutStaffMat = makePbr(
    {
      color: 0xffffff,
      map: woodBarkTex,
      bumpMap: woodBarkTex,
      bumpScale: 0.016,
      roughness: 0.68,
      metalness: 0.06,
    },
    'wood'
  );

  const warmSkinMat = makePbr(
    {
      color: 0xd4a17e,
      roughness: 0.72,
      metalness: 0.02,
    },
    'skin'
  );

  const weatheredFaceMat = makePbr(
    {
      color: 0xffffff,
      map: faceSkinTex,
      roughness: 0.74,
      metalness: 0.02,
    },
    'faceskin'
  );

  const lipShadeMat = makePbr(
    {
      color: 0x9d6854,
      roughness: 0.68,
      metalness: 0.02,
    },
    'lip'
  );

  // Natural warm weathered silver-ivory & ash hair (`IMG_2374` — `0xffffff` so texture renders true without blue cast!)
  const silverHairMat = makePbr(
    {
      color: 0xffffff,
      vertexColors: true,
      map: hairStrandTex,
      bumpMap: hairStrandTex,
      bumpScale: 0.014,
      roughness: 0.84,
      metalness: 0.01,
      side: THREE.DoubleSide,
    },
    'hair'
  );

  const eyeScleraMat = makePbr(
    {
      color: 0xece6dc,
      roughness: 0.26,
      metalness: 0.02,
    },
    'sclera'
  );

  const eyeIrisMat = makePbr(
    {
      color: 0x45584e,
      roughness: 0.2,
      metalness: 0.06,
    },
    'iris'
  );

  const darkEyeMat = makePbr(
    {
      color: 0x0d1218,
      roughness: 0.14,
      metalness: 0.08,
    },
    'eye'
  );

  const solarCrystalMat = makePbr(
    {
      color: 0xfff0be,
      emissive: 0xf4a82e,
      emissiveIntensity: 1.25,
      roughness: 0.18,
      metalness: 0.15,
    },
    'crystal'
  );

  // Ground contact shadow disc (flush at y = 0.016, never Z-fights)
  const contactShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
    })
  );
  const contactShadow = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.68, 24)),
    contactShadowMat
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.016;
  group.add(contactShadow);

  const bodyRoot = new THREE.Group();
  group.add(bodyRoot);

  // ==========================================================================
  // 1. ANATOMICAL MULTI-BONE SKELETON (`THREE.Bone` Hierarchy)
  // ==========================================================================
  const pelvisBone = new THREE.Bone();
  pelvisBone.name = 'Pelvis';
  pelvisBone.position.set(0, 0.88, 0);
  bodyRoot.add(pelvisBone);

  const spineBone = new THREE.Bone();
  spineBone.name = 'Spine';
  spineBone.position.set(0, 0.18, 0); // world y = 1.06
  pelvisBone.add(spineBone);

  const chestBone = new THREE.Bone();
  chestBone.name = 'Chest';
  chestBone.position.set(0, 0.22, 0); // world y = 1.28
  spineBone.add(chestBone);

  const neckHeadBone = new THREE.Bone();
  neckHeadBone.name = 'NeckHead';
  neckHeadBone.position.set(0, 0.13, -0.01); // world y = 1.41
  chestBone.add(neckHeadBone);

  const makeLegBones = (sideSign: -1 | 1) => {
    const thigh = new THREE.Bone();
    thigh.name = sideSign < 0 ? 'LeftThigh' : 'RightThigh';
    thigh.position.set(sideSign * 0.135, -0.04, 0); // world y = 0.84
    pelvisBone.add(thigh);

    const shin = new THREE.Bone();
    shin.name = sideSign < 0 ? 'LeftShin' : 'RightShin';
    shin.position.set(0, -0.4, 0); // world y = 0.44 (knee joint!)
    thigh.add(shin);

    const foot = new THREE.Bone();
    foot.name = sideSign < 0 ? 'LeftFoot' : 'RightFoot';
    foot.position.set(0, -0.37, 0); // world y = 0.07 (ankle joint!)
    shin.add(foot);

    const shinMesh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.072, 0.058, 0.36, 12)),
      leatherBootMat
    );
    shinMesh.position.set(0, -0.18, 0);
    shinMesh.castShadow = !isSoftwareGl;
    shin.add(shinMesh);

    const bootCuff = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.082, 0.072, 0.11, 12)),
      leatherBootMat
    );
    bootCuff.position.set(0, -0.11, 0);
    shin.add(bootCuff);

    const footGeo = trackGeo(new THREE.SphereGeometry(0.074, 12, 10));
    footGeo.scale(0.86, 0.62, 1.62);
    const footMesh = new THREE.Mesh(footGeo, leatherBootMat);
    footMesh.position.set(0, -0.028, -0.055);
    footMesh.castShadow = !isSoftwareGl;
    foot.add(footMesh);

    const heelMesh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.044, 0.046, 0.036, 10)),
      leatherBootMat
    );
    heelMesh.position.set(0, -0.05, 0.025);
    foot.add(heelMesh);

    return { thigh, shin, foot };
  };

  const leftLegBones = makeLegBones(-1);
  const rightLegBones = makeLegBones(1);

  // Shared anatomical hand/finger geometries so Odysseus has realistic human forearms, wrists, and 5-fingered hands!
  const forearmSkinGeo = trackGeo(new THREE.CylinderGeometry(0.033, 0.027, 0.18, 10));
  const palmGeo = trackGeo(new THREE.BoxGeometry(0.054, 0.062, 0.026));
  const fingerProxGeo = trackGeo(new THREE.CapsuleGeometry(0.0068, 0.022, 4, 6));
  const fingerDistGeo = trackGeo(new THREE.CapsuleGeometry(0.0056, 0.018, 4, 6));
  const thumbProxGeo = trackGeo(new THREE.CapsuleGeometry(0.008, 0.02, 4, 6));
  const thumbDistGeo = trackGeo(new THREE.CapsuleGeometry(0.0068, 0.016, 4, 6));

  const makeArmBones = (sideSign: -1 | 1) => {
    const shoulder = new THREE.Bone();
    shoulder.name = sideSign < 0 ? 'LeftShoulder' : 'RightShoulder';
    shoulder.position.set(sideSign * 0.235, -0.01, 0.01); // world y = 1.27
    chestBone.add(shoulder);

    const forearm = new THREE.Bone();
    forearm.name = sideSign < 0 ? 'LeftForearm' : 'RightForearm';
    forearm.position.set(sideSign * 0.024, -0.25, -0.012); // world y = 1.02 (elbow joint!)
    shoulder.add(forearm);

    // Sculpted inner forearm emerging cleanly out of the hollow bell sleeve interior!
    const wristMesh = new THREE.Mesh(forearmSkinGeo, warmSkinMat);
    wristMesh.position.set(sideSign * 0.016, -0.17, -0.008);
    forearm.add(wristMesh);

    const handAnchor = new THREE.Group();
    handAnchor.position.set(sideSign * 0.024, -0.255, -0.015); // world y = 0.765 (wrist)
    forearm.add(handAnchor);

    const handPose = new THREE.Group();
    // Orient palm inward toward body/staff (`sideSign > 0` right hand clasps staff; `sideSign < 0` left hand relaxed)
    handPose.rotation.y = sideSign > 0 ? -0.45 : 0.38;
    handPose.rotation.z = sideSign * 0.08;
    handAnchor.add(handPose);

    const palm = new THREE.Mesh(palmGeo, warmSkinMat);
    palm.position.set(0, -0.024, 0);
    palm.castShadow = !isSoftwareGl;
    handPose.add(palm);

    // Opposable 2-segment thumb
    const thumbRoot = new THREE.Group();
    thumbRoot.position.set(-sideSign * 0.026, -0.012, -0.008);
    thumbRoot.rotation.set(sideSign > 0 ? 0.65 : 0.32, sideSign * 0.42, sideSign * 0.52);
    handPose.add(thumbRoot);
    const thumbProx = new THREE.Mesh(thumbProxGeo, warmSkinMat);
    thumbProx.position.y = -0.012;
    thumbRoot.add(thumbProx);
    const thumbTip = new THREE.Mesh(thumbDistGeo, warmSkinMat);
    thumbTip.position.set(0, -0.028, -0.006);
    thumbTip.rotation.x = sideSign > 0 ? 0.58 : 0.25;
    thumbRoot.add(thumbTip);

    // 4 articulated 2-joint fingers (`index`, `middle`, `ring`, `pinky`)
    const fingerSpans = [-0.019, -0.0065, 0.0065, 0.0185];
    const fingerScales = [0.96, 1.04, 0.98, 0.84];
    for (let f = 0; f < 4; f++) {
      const fRoot = new THREE.Group();
      fRoot.position.set(sideSign * fingerSpans[f], -0.052, -0.003);
      fRoot.scale.setScalar(fingerScales[f]);
      const curlBase = sideSign > 0 ? 1.18 + f * 0.06 : 0.34 + f * 0.08;
      fRoot.rotation.x = curlBase;
      handPose.add(fRoot);

      const prox = new THREE.Mesh(fingerProxGeo, warmSkinMat);
      prox.position.y = -0.012;
      fRoot.add(prox);

      const distPivot = new THREE.Group();
      distPivot.position.set(0, -0.026, 0);
      distPivot.rotation.x = sideSign > 0 ? 1.05 : 0.36 + f * 0.05;
      fRoot.add(distPivot);

      const dist = new THREE.Mesh(fingerDistGeo, warmSkinMat);
      dist.position.y = -0.011;
      distPivot.add(dist);
    }

    return { shoulder, forearm, handAnchor };
  };

  const leftArmBones = makeArmBones(-1);
  const rightArmBones = makeArmBones(1);

  const allBones: THREE.Bone[] = [
    pelvisBone,
    spineBone,
    chestBone,
    neckHeadBone,
    leftLegBones.thigh,
    leftLegBones.shin,
    leftLegBones.foot,
    rightLegBones.thigh,
    rightLegBones.shin,
    rightLegBones.foot,
    leftArmBones.shoulder,
    leftArmBones.forearm,
    rightArmBones.shoulder,
    rightArmBones.forearm,
  ];

  // Bind continuous `THREE.SkinnedMesh` gold-embroidered outer coat flanks & true 3D hollow bell sleeves!
  group.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(allBones);
  const skinnedRobeGeo = trackGeo(buildSkinnedWizardFrontAndSleevesGeometry());
  const skinnedOuterRobe = new THREE.SkinnedMesh(skinnedRobeGeo, frontCoatEmbroideredMat);
  skinnedOuterRobe.castShadow = !isSoftwareGl;
  skinnedOuterRobe.receiveShadow = !isSoftwareGl;
  skinnedOuterRobe.frustumCulled = false;
  bodyRoot.add(skinnedOuterRobe);
  skinnedOuterRobe.bind(skeleton);

  // Compatibility pivot groups synced with the skeleton
  const torsoPivot = new THREE.Group();
  chestBone.add(torsoPivot);
  const leftLegPivot = new THREE.Group();
  const rightLegPivot = new THREE.Group();
  const leftArmPivot = new THREE.Group();
  const rightArmPivot = new THREE.Group();
  const backCapePivot = new THREE.Group();

  // ==========================================================================
  // 2. PLEATED CREAM-LINEN UNDERTUNIC & WEATHERED LEATHER BELT WITH BRONZE BUCKLE (`IMG_2374`)
  // ==========================================================================
  const innerTunicPts = [
    new THREE.Vector2(0.325, -0.72),
    new THREE.Vector2(0.285, -0.44),
    new THREE.Vector2(0.22, -0.14),
    new THREE.Vector2(0.195, 0.06),
  ];
  const innerTunicSkirt = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(innerTunicPts, 24)),
    ivoryTunicMat
  );
  innerTunicSkirt.scale.set(0.96, 1.0, 0.8);
  innerTunicSkirt.castShadow = !isSoftwareGl;
  pelvisBone.add(innerTunicSkirt);

  const chestTunicPts = [
    new THREE.Vector2(0.19, -0.22),
    new THREE.Vector2(0.22, -0.02),
    new THREE.Vector2(0.205, 0.1),
    new THREE.Vector2(0.13, 0.16),
  ];
  const chestTunic = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(chestTunicPts, 20)),
    ivoryTunicMat
  );
  chestTunic.scale.set(0.98, 1.0, 0.76);
  chestBone.add(chestTunic);

  // Weathered dark-umber leather waist belt + sculpted aged-bronze buckle & flush leather strap (`IMG_2374`)
  const leatherBelt = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.203, 0.21, 0.048, 22)),
    weatheredBeltLeatherMat
  );
  leatherBelt.scale.set(0.99, 1.0, 0.81);
  leatherBelt.position.set(0, -0.08, 0);
  spineBone.add(leatherBelt);

  const buckleGroup = new THREE.Group();
  buckleGroup.position.set(0, -0.08, -0.17);
  spineBone.add(buckleGroup);

  const buckleFrameGeo = trackGeo(new THREE.TorusGeometry(0.029, 0.0062, 8, 4));
  buckleFrameGeo.rotateZ(Math.PI * 0.25);
  const buckleFrame = new THREE.Mesh(buckleFrameGeo, burnishedGoldMat);
  buckleFrame.scale.set(1.22, 0.92, 0.75);
  buckleGroup.add(buckleFrame);

  const buckleProng = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.005, 0.036, 0.008)),
    burnishedGoldMat
  );
  buckleGroup.add(buckleProng);

  // Flush draped leather belt tongue (curves snugly against the front undertunic — zero floating brown rectangle!)
  const beltTongueCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.018, 0.085, -0.165),
    new THREE.Vector3(0.024, -0.02, -0.176),
    new THREE.Vector3(0.028, -0.135, -0.194),
  ]);
  const beltTongueGeo = trackGeo(new THREE.TubeGeometry(beltTongueCurve, 10, 0.016, 6, false));
  beltTongueGeo.scale(1.35, 1.0, 0.34);
  const beltTongue = new THREE.Mesh(beltTongueGeo, weatheredBeltLeatherMat);
  pelvisBone.add(beltTongue);

  // ==========================================================================
  // 3. TAILORED FLUSH SHOULDER COWL / COLLAR (Eliminates floating wire hoop off shoulders!)
  // ==========================================================================
  const cowlPts: THREE.Vector3[] = [];
  const cowlCols = 21;
  const cowlGeo = trackGeo(new THREE.BufferGeometry());
  const cowlVerts: number[] = [];
  const cowlIdx: number[] = [];
  for (let r = 0; r < 4; r++) {
    const tR = r / 3; // 0 inner neck .. 1 flush shoulder & upper-back hood drape
    for (let c = 0; c < cowlCols; c++) {
      const u = c / (cowlCols - 1);
      const theta = (u - 0.5) * Math.PI * 1.48;
      const backFactor = Math.max(0, Math.cos(theta));
      const sideFactor = Math.abs(Math.sin(theta));
      const radX = 0.128 + tR * (0.126 + sideFactor * 0.018);
      const radZ = 0.122 + tR * (0.124 + backFactor * 0.068);
      // Slopes downward snugly onto the shoulder caps (`sideFactor`) and V-dips down the back (`backFactor`)
      const vy =
        0.112 - tR * (0.128 + sideFactor * 0.036 + Math.pow(backFactor, 1.5) * 0.082);
      const vx = radX * Math.sin(theta);
      const vz = radZ * Math.cos(theta) + 0.018;
      cowlVerts.push(vx, vy, vz);
      if (r === 3) {
        cowlPts.push(new THREE.Vector3(vx, vy, vz));
      }
    }
  }
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < cowlCols - 1; c++) {
      const a = r * cowlCols + c;
      const b = (r + 1) * cowlCols + c;
      const d = r * cowlCols + (c + 1);
      const e = (r + 1) * cowlCols + (c + 1);
      cowlIdx.push(a, b, d, b, e, d);
    }
  }
  cowlGeo.setAttribute('position', new THREE.Float32BufferAttribute(cowlVerts, 3));
  cowlGeo.setIndex(cowlIdx);
  cowlGeo.computeVertexNormals();
  const cowlHoodMesh = new THREE.Mesh(cowlGeo, cloakVelvetMat);
  cowlHoodMesh.castShadow = !isSoftwareGl;
  chestBone.add(cowlHoodMesh);

  const cowlPipeCurve = new THREE.CatmullRomCurve3(cowlPts);
  const cowlGoldPiping = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(cowlPipeCurve, 26, 0.006, 7, false)),
    hatRibbonBronzeMat
  );
  chestBone.add(cowlGoldPiping);

  // ==========================================================================
  // 4. REAL-TIME VERLET CLOTH-SIMULATED SOLAR & RUNES BACK ROBE
  // ==========================================================================
  const clothSim = new VerletRobeClothSim(15, 13);
  const clothGeo = trackGeo(new THREE.BufferGeometry());
  const clothUvs = new Float32Array(clothSim.particleCount * 2);
  for (let r = 0; r < clothSim.rows; r++) {
    for (let c = 0; c < clothSim.cols; c++) {
      const idx = (r * clothSim.cols + c) * 2;
      clothUvs[idx] = c / (clothSim.cols - 1);
      clothUvs[idx + 1] = 1 - r / (clothSim.rows - 1);
    }
  }
  const clothTriIndices: number[] = [];
  for (let r = 0; r < clothSim.rows - 1; r++) {
    for (let c = 0; c < clothSim.cols - 1; c++) {
      const a = r * clothSim.cols + c;
      const b = (r + 1) * clothSim.cols + c;
      const d = r * clothSim.cols + (c + 1);
      const e = (r + 1) * clothSim.cols + (c + 1);
      clothTriIndices.push(a, b, d, b, e, d);
    }
  }
  const clothPosAttr = new THREE.BufferAttribute(new Float32Array(clothSim.pos), 3);
  clothPosAttr.setUsage(THREE.DynamicDrawUsage);
  clothGeo.setAttribute('position', clothPosAttr);
  clothGeo.setAttribute('uv', new THREE.BufferAttribute(clothUvs, 2));
  clothGeo.setIndex(clothTriIndices);
  clothGeo.computeVertexNormals();

  const clothRobeMesh = new THREE.Mesh(clothGeo, capeEmbroideredMat);
  clothRobeMesh.castShadow = !isSoftwareGl;
  clothRobeMesh.receiveShadow = !isSoftwareGl;
  clothRobeMesh.frustumCulled = false;
  bodyRoot.add(clothRobeMesh);

  // ==========================================================================
  // 5. CARVED GNARLED WALNUT & 16-RAY SCULPTED GOLDEN SUN-STAFF (`IMG_2374`)
  // ==========================================================================
  const sunStaffGroup = new THREE.Group();
  // Seated directly inside right hand's curled 5-finger grip!
  sunStaffGroup.position.set(-0.008, -0.026, -0.018);
  rightArmBones.handAnchor.add(sunStaffGroup);

  const staffCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.7, 0.018),
    new THREE.Vector3(0.007, -0.15, 0.0),
    new THREE.Vector3(-0.014, 0.44, -0.008),
    new THREE.Vector3(0.009, 0.86, 0.006),
    new THREE.Vector3(0.0, 0.98, 0.0),
  ]);
  const staffShaft = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(staffCurve, 26, 0.021, 10, false)),
    walnutStaffMat
  );
  staffShaft.castShadow = !isSoftwareGl;
  sunStaffGroup.add(staffShaft);

  // Intertwined gnarled wooden & golden root tendrils cradling the solar crown (`IMG_2374`!)
  for (let b = 0; b < 4; b++) {
    const ang = (b / 4) * Math.PI * 2 + 0.35;
    const branchCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ang) * 0.012, 0.82, Math.sin(ang) * 0.012),
      new THREE.Vector3(Math.cos(ang + 0.4) * 0.052, 0.95, Math.sin(ang + 0.4) * 0.038),
      new THREE.Vector3(Math.cos(ang + 0.85) * 0.095, 1.08, Math.sin(ang + 0.85) * 0.036),
    ]);
    const branch = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(branchCurve, 12, 0.0135, 7, false)),
      b % 2 === 0 ? burnishedGoldMat : walnutStaffMat
    );
    sunStaffGroup.add(branch);
  }

  const sunHeadGroup = new THREE.Group();
  sunHeadGroup.position.set(0, 1.13, 0);
  sunStaffGroup.add(sunHeadGroup);

  const sunRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.098, 0.019, 10, 26)),
    burnishedGoldMat
  );
  sunHeadGroup.add(sunRing);

  // 16 sculpted alternating golden flame & cardinal sun-rays matching the film sun-staff (`IMG_2374`)
  const rayMajorGeo = trackGeo(new THREE.ConeGeometry(0.024, 0.125, 5));
  const rayMinorGeo = trackGeo(new THREE.ConeGeometry(0.017, 0.088, 5));
  for (let i = 0; i < 16; i += 1) {
    const ang = (i / 16) * Math.PI * 2;
    const isMajor = i % 2 === 0;
    const ray = new THREE.Mesh(isMajor ? rayMajorGeo : rayMinorGeo, burnishedGoldMat);
    const rDist = isMajor ? 0.154 : 0.134;
    ray.position.set(Math.cos(ang) * rDist, Math.sin(ang) * rDist, 0);
    ray.rotation.z = ang - Math.PI / 2;
    ray.scale.set(1, 1, 0.56);
    sunHeadGroup.add(ray);
  }

  const staffOrbMesh = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.064, 2)),
    solarCrystalMat
  );
  sunHeadGroup.add(staffOrbMesh);

  const staffHaloMat = trackMat(
    new THREE.SpriteMaterial({
      map: haloTex,
      color: 0xffcf70,
      transparent: true,
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const staffHaloSprite = new THREE.Sprite(staffHaloMat);
  staffHaloSprite.scale.set(0.42, 0.42, 1);
  sunHeadGroup.add(staffHaloSprite);

  let staffPointLight: THREE.PointLight | null = null;
  if (!isSoftwareGl) {
    staffPointLight = new THREE.PointLight(0xffb84d, 0.55, 4.8, 2.0);
    sunHeadGroup.add(staffPointLight);
  }

  // ==========================================================================
  // 6. REALISTIC WEATHERED HUMAN WIZARD FACE, ANATOMICAL EYES & SILVER-IVORY HAIR (`IMG_2374`)
  // ==========================================================================
  const headPivot = new THREE.Group();
  neckHeadBone.add(headPivot);

  const neck = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.062, 0.076, 0.12, 12)),
    warmSkinMat
  );
  neck.position.y = 0.02;
  headPivot.add(neck);

  // Sculpted weathered cranium rotated `-PI/2` on Y so UV `(0.5, 0.5)` maps cleanly onto `-Z` front face!
  const skullGeo = trackGeo(new THREE.SphereGeometry(0.13, 22, 18));
  skullGeo.rotateY(-Math.PI * 0.5);
  skullGeo.scale(0.91, 1.09, 0.98);
  const skull = new THREE.Mesh(skullGeo, weatheredFaceMat);
  skull.position.set(0, 0.154, -0.008);
  skull.castShadow = !isSoftwareGl;
  headPivot.add(skull);

  // Sculpted supraorbital brow bone
  const browRidge = new THREE.Mesh(
    trackGeo(new THREE.CapsuleGeometry(0.017, 0.088, 5, 10)),
    warmSkinMat
  );
  browRidge.rotation.z = Math.PI / 2;
  browRidge.position.set(0, 0.194, -0.112);
  headPivot.add(browRidge);

  for (const side of [-1, 1] as const) {
    const cheek = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.034, 10, 8)),
      warmSkinMat
    );
    cheek.scale.set(1.0, 0.82, 0.86);
    cheek.position.set(side * 0.056, 0.146, -0.102);
    headPivot.add(cheek);

    const ear = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.025, 8, 8)),
      warmSkinMat
    );
    ear.scale.set(0.42, 1.15, 0.72);
    ear.position.set(side * 0.118, 0.156, -0.005);
    headPivot.add(ear);
  }

  // Multi-part anatomical aquiline human nose (slender bridge + rounded tip + subtle nostrils, replacing toy cone!)
  const noseBridgeGeo = trackGeo(new THREE.CapsuleGeometry(0.0115, 0.038, 5, 8));
  const noseBridge = new THREE.Mesh(noseBridgeGeo, warmSkinMat);
  noseBridge.rotation.x = 0.34;
  noseBridge.position.set(0, 0.166, -0.125);
  headPivot.add(noseBridge);

  const noseTip = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.0145, 10, 8)),
    warmSkinMat
  );
  noseTip.scale.set(0.92, 0.88, 1.12);
  noseTip.position.set(0, 0.146, -0.139);
  headPivot.add(noseTip);

  for (const side of [-1, 1] as const) {
    const nostril = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.0095, 8, 6)),
      warmSkinMat
    );
    nostril.scale.set(1.05, 0.78, 0.95);
    nostril.position.set(side * 0.013, 0.143, -0.131);
    headPivot.add(nostril);
  }

  // Shaded lower lip tucked realistically beneath the parted silver moustache
  const lowerLip = new THREE.Mesh(
    trackGeo(new THREE.CapsuleGeometry(0.0075, 0.024, 4, 8)),
    lipShadeMat
  );
  lowerLip.rotation.z = Math.PI / 2;
  lowerLip.position.set(0, 0.111, -0.123);
  headPivot.add(lowerLip);

  // Realistic Multi-Part Human Eyes (sclera + slate-hazel iris + dark pupil + tiny glint + upper/lower eyelids + feathered brows!)
  const scleraGeo = trackGeo(new THREE.SphereGeometry(0.0155, 12, 10));
  scleraGeo.scale(1.12, 0.86, 0.82);
  const irisGeo = trackGeo(new THREE.CircleGeometry(0.0082, 14));
  const pupilGeo = trackGeo(new THREE.CircleGeometry(0.0042, 12));
  const catchGeo = trackGeo(new THREE.CircleGeometry(0.0019, 8));
  const catchMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfafcff }));
  const upperLidGeo = trackGeo(new THREE.TorusGeometry(0.0155, 0.0044, 6, 12, Math.PI));
  const lowerLidGeo = trackGeo(new THREE.TorusGeometry(0.015, 0.0032, 5, 12, Math.PI));
  const browInnerGeo = trackGeo(new THREE.CapsuleGeometry(0.0095, 0.032, 4, 8));
  const browOuterGeo = trackGeo(new THREE.CapsuleGeometry(0.0072, 0.026, 4, 8));

  for (const side of [-1, 1] as const) {
    const eyeSocket = new THREE.Group();
    eyeSocket.position.set(side * 0.041, 0.175, -0.113);
    eyeSocket.rotation.y = -side * 0.14;
    headPivot.add(eyeSocket);

    const sclera = new THREE.Mesh(scleraGeo, eyeScleraMat);
    eyeSocket.add(sclera);

    const iris = new THREE.Mesh(irisGeo, eyeIrisMat);
    iris.rotation.y = Math.PI;
    iris.position.set(0, 0, -0.0129);
    eyeSocket.add(iris);

    const pupil = new THREE.Mesh(pupilGeo, darkEyeMat);
    pupil.rotation.y = Math.PI;
    pupil.position.set(0, 0, -0.0133);
    eyeSocket.add(pupil);

    const catchLight = new THREE.Mesh(catchGeo, catchMat);
    catchLight.rotation.y = Math.PI;
    catchLight.position.set(-0.0024, 0.0026, -0.0136);
    eyeSocket.add(catchLight);

    const upperLid = new THREE.Mesh(upperLidGeo, warmSkinMat);
    upperLid.position.set(0, 0.0015, -0.003);
    upperLid.rotation.x = 0.22;
    upperLid.scale.set(1.08, 0.78, 1.15);
    eyeSocket.add(upperLid);

    const lowerLid = new THREE.Mesh(lowerLidGeo, warmSkinMat);
    lowerLid.position.set(0, -0.002, -0.0025);
    lowerLid.rotation.z = Math.PI;
    lowerLid.rotation.x = -0.18;
    lowerLid.scale.set(1.05, 0.65, 1.1);
    eyeSocket.add(lowerLid);

    // Expressive feathered silver-ivory wizard eyebrows (`IMG_2374`)
    const browInner = new THREE.Mesh(browInnerGeo, silverHairMat);
    browInner.rotation.z = Math.PI / 2 - side * 0.12;
    browInner.rotation.y = -side * 0.18;
    browInner.position.set(side * 0.034, 0.196, -0.123);
    headPivot.add(browInner);

    const browOuter = new THREE.Mesh(browOuterGeo, silverHairMat);
    browOuter.rotation.z = Math.PI / 2 + side * 0.24;
    browOuter.rotation.y = -side * 0.32;
    browOuter.position.set(side * 0.058, 0.194, -0.116);
    headPivot.add(browOuter);
  }

  // Soft, Continuous Flowing Wavy Silver-Ivory Hair Mantle & Front Cheek Waves (`IMG_2371` & `IMG_2374`)
  // Anchored strictly at `headPivot y = 0.158m` (tucked inside skull well below the hat brim so ZERO hair pokes through!)
  const hairCascadeGroup = new THREE.Group();
  hairCascadeGroup.position.set(0, 0.158, 0.006);
  headPivot.add(hairCascadeGroup);

  const hairGeos = buildFlowingWizardHairGeometry();
  const backHairMantleMesh = new THREE.Mesh(trackGeo(hairGeos.backMantle), silverHairMat);
  backHairMantleMesh.castShadow = !isSoftwareGl;
  hairCascadeGroup.add(backHairMantleMesh);

  const templeWavesMesh = new THREE.Mesh(trackGeo(hairGeos.templeWaves), silverHairMat);
  templeWavesMesh.castShadow = !isSoftwareGl;
  hairCascadeGroup.add(templeWavesMesh);

  // Full Sculpted Wavy Silver-Ivory Wizard Beard & Parted Sweeping Mustache (`IMG_2374`)
  const beardPivot = new THREE.Group();
  beardPivot.position.set(0, 0.118, -0.126);
  headPivot.add(beardPivot);

  for (const side of [-1, 1] as const) {
    const stacheCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.006, 0.015, -0.012),
      new THREE.Vector3(side * 0.036, 0.006, -0.014),
      new THREE.Vector3(side * 0.068, -0.028, -0.008),
      new THREE.Vector3(side * 0.082, -0.058, -0.004),
    ]);
    const stacheGeo = trackGeo(new THREE.TubeGeometry(stacheCurve, 12, 0.0125, 8, false));
    const sPos = stacheGeo.attributes.position;
    const stacheColors: number[] = [];
    for (let vIdx = 0; vIdx < sPos.count; vIdx += 1) {
      const ringIdx = Math.floor(vIdx / 9);
      const tRing = ringIdx / 12;
      const cPt = stacheCurve.getPointAt(Math.min(1, tRing));
      const tap =
        tRing < 0.18
          ? 0.65 + (tRing / 0.18) * 0.35
          : tRing > 0.42
            ? 1 - ((tRing - 0.42) / 0.58) * 0.68
            : 1.0;
      sPos.setXYZ(
        vIdx,
        cPt.x + (sPos.getX(vIdx) - cPt.x) * tap,
        cPt.y + (sPos.getY(vIdx) - cPt.y) * tap,
        cPt.z + (sPos.getZ(vIdx) - cPt.z) * tap * 0.78
      );
      const shade = 0.84 + 0.16 * (1 - Math.abs(tRing - 0.35));
      stacheColors.push(shade, shade * 0.99, shade * 0.965);
    }
    stacheGeo.setAttribute('color', new THREE.Float32BufferAttribute(stacheColors, 3));
    stacheGeo.computeVertexNormals();
    const stache = new THREE.Mesh(stacheGeo, silverHairMat);
    beardPivot.add(stache);
  }

  const mainBeardMesh = new THREE.Mesh(
    trackGeo(buildSculptedWizardBeardGeometry()),
    silverHairMat
  );
  mainBeardMesh.castShadow = !isSoftwareGl;
  beardPivot.add(mainBeardMesh);

  // ==========================================================================
  // 7. FILM-MATCHED DEEP SPRUCE-TEAL CREASED & CROOKED POINTED WIZARD HAT (`IMG_2374`)
  // ==========================================================================
  const hatGroup = new THREE.Group();
  // Seated slightly higher & tilted subtly back (-0.072 rad) so Odysseus's wise eyes & brows are clearly visible!
  hatGroup.position.set(0, 0.238, 0.008);
  hatGroup.rotation.x = -0.072;
  headPivot.add(hatGroup);

  const brimProfile = [
    new THREE.Vector2(0.125, 0.012),
    new THREE.Vector2(0.24, 0.004),
    new THREE.Vector2(0.35, -0.012),
    new THREE.Vector2(0.358, -0.02),
    new THREE.Vector2(0.24, -0.006),
    new THREE.Vector2(0.125, 0.002),
  ];
  const brimGeo = trackGeo(new THREE.LatheGeometry(brimProfile, 32));
  const brimPos = brimGeo.attributes.position;
  for (let i = 0; i < brimPos.count; i += 1) {
    const bx = brimPos.getX(i);
    const by = brimPos.getY(i);
    const bz = brimPos.getZ(i);
    const r = Math.hypot(bx, bz);
    const tR = Math.max(0, (r - 0.13) / 0.23);
    const ang = Math.atan2(bz, bx);
    const organicWave = Math.sin(ang * 2.0 + 0.9) * 0.015 * tR + Math.cos(ang * 3.0) * 0.007 * tR;
    brimPos.setY(i, by + organicWave);
  }
  brimGeo.computeVertexNormals();
  const hatBrim = new THREE.Mesh(brimGeo, hatSpruceMat);
  hatBrim.castShadow = !isSoftwareGl;
  hatGroup.add(hatBrim);

  const hatBand = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.142, 0.152, 0.044, 24)),
    hatRibbonBronzeMat
  );
  hatBand.position.y = 0.023;
  hatGroup.add(hatBand);

  const hatSpine = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.01, 0),
    new THREE.Vector3(0.006, 0.15, 0.012),
    new THREE.Vector3(-0.018, 0.28, 0.032),
    new THREE.Vector3(-0.042, 0.39, 0.064),
    new THREE.Vector3(-0.082, 0.455, 0.095),
  ]);
  const hatSegs = 26;
  const hatRadial = 18;
  const hatCrownGeo = trackGeo(new THREE.BufferGeometry());
  const crownPositions: number[] = [];
  const crownIndices: number[] = [];
  const frames = hatSpine.computeFrenetFrames(hatSegs, false);

  for (let i = 0; i <= hatSegs; i += 1) {
    const u = i / hatSegs;
    const pt = hatSpine.getPointAt(u);
    const pinch1 = 1 - 0.11 * Math.exp(-Math.pow((u - 0.34) / 0.08, 2));
    const pinch2 = 1 - 0.13 * Math.exp(-Math.pow((u - 0.66) / 0.07, 2));
    const baseRadius = Math.max(0.006, 0.148 * Math.pow(1 - u, 1.16)) * pinch1 * pinch2;
    const N = frames.normals[i];
    const B = frames.binormals[i];
    for (let j = 0; j <= hatRadial; j += 1) {
      const theta = (j / hatRadial) * Math.PI * 2;
      const foldIndent = 1 + Math.sin(theta * 3 + u * 5.0) * 0.045 * u;
      const r = baseRadius * foldIndent;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const vx = pt.x + r * (cosT * N.x + sinT * B.x);
      const vy = pt.y + r * (cosT * N.y + sinT * B.y);
      const vz = pt.z + r * (cosT * N.z + sinT * B.z);
      crownPositions.push(vx, vy, vz);
    }
  }
  for (let i = 0; i < hatSegs; i += 1) {
    for (let j = 0; j < hatRadial; j += 1) {
      const a = i * (hatRadial + 1) + j;
      const b = (i + 1) * (hatRadial + 1) + j;
      const c = (i + 1) * (hatRadial + 1) + (j + 1);
      const d = i * (hatRadial + 1) + (j + 1);
      crownIndices.push(a, b, d, b, c, d);
    }
  }
  hatCrownGeo.setAttribute('position', new THREE.Float32BufferAttribute(crownPositions, 3));
  hatCrownGeo.setIndex(crownIndices);
  hatCrownGeo.computeVertexNormals();

  const hatCrown = new THREE.Mesh(hatCrownGeo, hatSpruceMat);
  hatCrown.castShadow = !isSoftwareGl;
  hatGroup.add(hatCrown);

  return {
    group,
    bodyRoot,
    torsoPivot,
    headPivot,
    beardPivot,
    backCapePivot,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    skeleton,
    pelvisBone,
    spineBone,
    chestBone,
    neckHeadBone,
    leftThighBone: leftLegBones.thigh,
    leftShinBone: leftLegBones.shin,
    leftFootBone: leftLegBones.foot,
    rightThighBone: rightLegBones.thigh,
    rightShinBone: rightLegBones.shin,
    rightFootBone: rightLegBones.foot,
    leftShoulderBone: leftArmBones.shoulder,
    leftForearmBone: leftArmBones.forearm,
    rightShoulderBone: rightArmBones.shoulder,
    rightForearmBone: rightArmBones.forearm,
    skinnedOuterRobe,
    clothRobeMesh,
    clothSim,
    hairCascadeGroup,
    lastIdleTimeSec: 0,
    sunStaffGroup,
    staffOrbMesh,
    staffHaloSprite,
    staffPointLight,
    contactShadow,
    dissolveBag,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

/**
 * Animates Skinned 3D Odysseus across idle breathing, natural heel-to-toe human gait,
 * brisk Tears of the Kingdom jog & sprint, real-time Verlet cloth-simulated billowing robes,
 * sigil sun-staff conjuring, and `0:03` cloak-to-wingspan Odie transfiguration.
 */
export function updateOdysseus3DRig(rig: Odysseus3DRig, state: Odysseus3DUpdateState): void {
  const amp = THREE.MathUtils.clamp(state.strideAmplitude01, 0, 1);
  const sprint = THREE.MathUtils.clamp(state.sprintBlend01, 0, 1);
  const raise = THREE.MathUtils.clamp(state.staffRaise01 ?? 0, 0, 1);
  const spread = THREE.MathUtils.clamp(state.transfigureSpread01 ?? 0, 0, 1);
  const dissolve = THREE.MathUtils.clamp(state.dissolve01 ?? 0, 0, 1);
  const phase = state.stridePhaseRad;
  const t = state.idleTimeSec;
  const rawDt = t - rig.lastIdleTimeSec;
  const dt = rawDt > 0 && rawDt < 0.25 ? rawDt : 1 / 60;
  rig.lastIdleTimeSec = t;

  rig.dissolveBag.uDissolve01.value = dissolve;
  rig.dissolveBag.uDissolveTime.value = t;

  // 1. Evaluate anatomically accurate human heel-to-toe gait cycle
  const gait = evaluateNaturalHumanGait(phase, amp * (1 - spread * 0.75), sprint);

  const breathY = Math.sin(t * 2.05) * 0.008 * (1 - amp * 0.65);
  const ascendLift = spread * 0.24;
  const turnLean = THREE.MathUtils.clamp(state.turnLeanRad ?? 0, -0.22, 0.22);

  rig.bodyRoot.position.y = ascendLift;
  rig.bodyRoot.rotation.z = turnLean * (0.42 + sprint * 0.32);

  // Pelvis translation & 3-axis contrapposto rotation
  rig.pelvisBone.position.set(
    gait.pelvisSwayX,
    0.88 + breathY + gait.pelvisBobY,
    0
  );
  rig.pelvisBone.rotation.set(0, gait.pelvisYawY * (1 - spread), gait.pelvisRollZ);

  // Spine & Chest counter-rotation + athletic forward lean (remember: `< 0` tilts `+Y` spine forward toward `-Z`!)
  const invokeArchBack = 0.13 * Math.max(raise * 0.6, spread);
  const totalSpineTiltX = gait.spineForwardTiltX * (1 - Math.max(raise, spread) * 0.8) + invokeArchBack;
  rig.spineBone.rotation.set(totalSpineTiltX * 0.45, gait.chestCounterYawY * 0.4, 0);
  rig.chestBone.rotation.set(
    totalSpineTiltX * 0.55,
    gait.chestCounterYawY * 0.6 * (1 - spread),
    -gait.pelvisRollZ * 0.65
  );

  // 2. Multi-Joint Legs: Hip Swing, Strictly-Backward Knee Flexion (`<= 0`), and Heel-to-Toe Ankle Roll
  rig.leftThighBone.rotation.set(gait.leftLeg.hipPitchRad, 0, gait.leftLeg.hipRollRad);
  rig.leftShinBone.rotation.set(-gait.leftLeg.kneeFlexRad, 0, 0);
  rig.leftFootBone.rotation.set(gait.leftLeg.anklePitchRad, 0, 0);

  rig.rightThighBone.rotation.set(gait.rightLeg.hipPitchRad, 0, gait.rightLeg.hipRollRad);
  rig.rightShinBone.rotation.set(-gait.rightLeg.kneeFlexRad, 0, 0);
  rig.rightFootBone.rotation.set(gait.rightLeg.anklePitchRad, 0, 0);

  // 3. Multi-Joint Arms & Flowing Bell Sleeves (`+rotation.x` swings downward `-Y` arm FORWARD toward `-Z`!)
  const conjurePitchR = 1.18 + Math.sin(t * 5.2) * 0.12;
  const conjurePitchL = 0.88 + Math.cos(t * 4.6) * 0.09;

  let rShoulderPitch = THREE.MathUtils.lerp(gait.rightShoulderPitchRad, conjurePitchR, raise);
  let lShoulderPitch = THREE.MathUtils.lerp(gait.leftShoulderPitchRad, conjurePitchL, raise);
  let rElbowFlex = THREE.MathUtils.lerp(gait.rightElbowFlexRad, 0.36, raise);
  let lElbowFlex = THREE.MathUtils.lerp(gait.leftElbowFlexRad, 0.42, raise);
  let rRoll = 0.12 + raise * 0.2;
  let lRoll = -0.12 - raise * 0.24;

  if (spread > 0.001) {
    // Spread wide bell sleeves horizontally into Odie's wingspan at 0:03!
    rShoulderPitch = THREE.MathUtils.lerp(rShoulderPitch, 0.38, spread);
    lShoulderPitch = THREE.MathUtils.lerp(lShoulderPitch, 0.38, spread);
    rElbowFlex = THREE.MathUtils.lerp(rElbowFlex, 0.12, spread);
    lElbowFlex = THREE.MathUtils.lerp(lElbowFlex, 0.12, spread);
    rRoll = THREE.MathUtils.lerp(rRoll, 1.24, spread);
    lRoll = THREE.MathUtils.lerp(lRoll, -1.24, spread);
  }

  rig.rightShoulderBone.rotation.set(rShoulderPitch, 0, rRoll);
  rig.rightForearmBone.rotation.set(rElbowFlex, 0, 0);
  rig.leftShoulderBone.rotation.set(lShoulderPitch, 0, lRoll);
  rig.leftForearmBone.rotation.set(lElbowFlex, 0, 0);

  // Counter-pitch Sun-Staff so the shaft stays noble and nearly vertical while walking
  rig.sunStaffGroup.rotation.x = -(rShoulderPitch + rElbowFlex) * 0.76 + 0.14 + raise * 0.32;
  rig.sunStaffGroup.rotation.z = -spread * 0.32;

  // 4. Independent Head Look + Cascading Wavy Silver Hair & Beard Secondary Follow-Through
  const headYaw =
    THREE.MathUtils.clamp(state.headYawOffsetRad ?? 0, -0.58, 0.58) * (1 - amp * 0.55);
  const headPitch =
    THREE.MathUtils.clamp(state.headPitchOffsetRad ?? 0, -0.36, 0.46) - totalSpineTiltX * 0.65;
  rig.neckHeadBone.rotation.set(headPitch, headYaw, -turnLean * 0.25);

  // Wavy cascading hair swings gently out behind the collar on stride & turn while remaining strictly below the hat brim
  const hairBillow = THREE.MathUtils.clamp(
    0.025 + amp * (0.065 + sprint * 0.075) + Math.sin(phase * 2) * 0.016 * amp,
    0.02,
    0.165
  );
  rig.hairCascadeGroup.rotation.x = -hairBillow;
  rig.hairCascadeGroup.rotation.z = -turnLean * 0.28;

  rig.beardPivot.rotation.x = computeOdysseusBeardPitchRad(
    headPitch,
    totalSpineTiltX,
    amp,
    phase,
    t
  );
  rig.beardPivot.rotation.z = -headYaw * 0.16 - turnLean * 0.26;

  // 5. Step Real-Time Verlet Cloth Physics on Odysseus's Voluminous Solar-Embroidered Back Robe!
  const approxYawVel = -turnLean * 14.0;
  rig.clothSim.step({
    dtSec: dt,
    forwardSpeed01: amp,
    sprintBlend01: sprint,
    yawVelocityRadPerSec: approxYawVel,
    stridePhaseRad: phase,
    idleTimeSec: t,
    magicLift01: Math.max(raise * 0.45, spread),
    leftHipPitchRad: gait.leftLeg.hipPitchRad,
    rightHipPitchRad: gait.rightLeg.hipPitchRad,
  });

  const clothPosAttr = rig.clothRobeMesh.geometry.getAttribute('position') as THREE.BufferAttribute;
  (clothPosAttr.array as Float32Array).set(rig.clothSim.pos);
  clothPosAttr.needsUpdate = true;
  rig.clothRobeMesh.geometry.computeVertexNormals();

  // 6. Localized Crisp Solar Staff Crystal & Halo (zero glare whiteout!)
  const magicBoost = 1 + raise * 0.65 + spread * 0.95 + Math.sin(t * 3.6) * 0.08;
  rig.staffOrbMesh.rotation.y = t * 1.4;
  const haloScale = 0.4 * magicBoost;
  rig.staffHaloSprite.scale.set(haloScale, haloScale, 1);
  if (rig.staffPointLight) {
    rig.staffPointLight.intensity = 0.54 * magicBoost * (1 - dissolve * 0.85);
  }

  // Contact shadow grounding scale
  const shadowScale = (1.0 + sprint * 0.1) * (1 - dissolve * 0.75) * (1 - spread * 0.3);
  rig.contactShadow.scale.setScalar(Math.max(0.01, shadowScale));
  (rig.contactShadow.material as THREE.MeshBasicMaterial).opacity =
    0.45 * (1 - dissolve) * (1 - spread * 0.45);
}

// ============================================================================
// 3D ODIE ARCTIC TERN RIG (Matching 0:01 of Odyssey-Intro-55s.mp4)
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
 * Builds the 3D articulated Odie Arctic Tern rig (facing -Z at yaw = 0, full wingspan ~1.86m)
 * with velvet-white belly, deep spruce-teal dorsal mantle, jet-navy crown cap, coral-crimson beak & feet,
 * 3-joint articulated wings with luminous warm-cream underwings, and forked swallow-tail streamers.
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

  const featherBump = createWovenFabricBumpTexture(maxAniso);
  textures.push(featherBump);

  const makeBirdPbr = (
    params: THREE.MeshStandardMaterialParameters,
    suffix: string
  ): THREE.MeshStandardMaterial => {
    const mat = new THREE.MeshStandardMaterial(params);
    applyEmissiveDissolveShader(mat, dissolveBag, `odie-${suffix}`);
    return trackMat(mat);
  };

  const whitePlumageMat = makeBirdPbr(
    {
      color: 0xf8fafc,
      roughness: 0.62,
      metalness: 0.04,
      emissive: 0x1e293b,
      emissiveIntensity: 0.14,
      bumpMap: featherBump,
      bumpScale: 0.005,
    },
    'white'
  );

  // Film-accurate luminous pale silvery-pearl Arctic Tern dorsal mantle & upper wing plumage (`0:01` film match)
  const spruceMantleMat = makeBirdPbr(
    {
      color: 0xdbe6f2,
      roughness: 0.52,
      metalness: 0.06,
      emissive: 0x334155,
      emissiveIntensity: 0.16,
      bumpMap: featherBump,
      bumpScale: 0.007,
      side: THREE.DoubleSide,
    },
    'mantle'
  );

  const slateWingtipMat = makeBirdPbr(
    {
      color: 0x1e293b,
      roughness: 0.48,
      metalness: 0.1,
      side: THREE.DoubleSide,
    },
    'tip'
  );

  const creamUnderwingMat = makeBirdPbr(
    {
      color: 0xfff8e7,
      roughness: 0.64,
      metalness: 0.04,
      emissive: 0x3b2d13,
      emissiveIntensity: 0.16,
      side: THREE.DoubleSide,
    },
    'underwing'
  );

  const navyCrownMat = makeBirdPbr(
    {
      color: 0x0d1526,
      roughness: 0.42,
      metalness: 0.12,
    },
    'crown'
  );

  const coralBeakMat = makeBirdPbr(
    {
      color: 0xee4b38,
      roughness: 0.28,
      metalness: 0.08,
      emissive: 0x3d0c05,
      emissiveIntensity: 0.15,
    },
    'coral'
  );

  const eyeGlossMat = makeBirdPbr(
    {
      color: 0x090d14,
      roughness: 0.08,
      metalness: 0.2,
    },
    'eye'
  );

  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  // Aerodynamic Fuselage (rotated along Z so nose faces -Z, tail +Z)
  const bodyPts = [
    new THREE.Vector2(0.005, -0.34), // tail base (+Z after rotation)
    new THREE.Vector2(0.055, -0.2),
    new THREE.Vector2(0.115, -0.04),
    new THREE.Vector2(0.132, 0.1), // full breast
    new THREE.Vector2(0.096, 0.24), // neck transition
    new THREE.Vector2(0.02, 0.32),
  ];
  const fuselageGeo = trackGeo(new THREE.LatheGeometry(bodyPts, 20));
  fuselageGeo.rotateX(-Math.PI / 2); // +Y lathe becomes -Z forward!
  fuselageGeo.scale(0.92, 0.86, 1.0);
  const fuselage = new THREE.Mesh(fuselageGeo, whitePlumageMat);
  fuselage.castShadow = !isSoftwareGl;
  bodyGroup.add(fuselage);

  // Spruce-teal dorsal mantle saddle on upper back
  const saddleGeo = trackGeo(new THREE.SphereGeometry(0.122, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52));
  saddleGeo.scale(0.9, 0.55, 1.85);
  const saddle = new THREE.Mesh(saddleGeo, spruceMantleMat);
  saddle.position.set(0, 0.042, 0.01);
  bodyGroup.add(saddle);

  // Sculpted Head & Sleek Jet-Navy Arctic Tern Crown Cap
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.068, -0.31);
  bodyGroup.add(headGroup);

  const headSphere = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.084, 16, 14)),
    whitePlumageMat
  );
  headSphere.scale.set(0.88, 0.94, 1.18);
  headGroup.add(headSphere);

  // Jet-navy cap covering forehead, crown, and sweeping back to nape
  const crownGeo = trackGeo(
    new THREE.SphereGeometry(0.087, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.54)
  );
  crownGeo.scale(0.89, 0.92, 1.26);
  const crownCap = new THREE.Mesh(crownGeo, navyCrownMat);
  crownCap.rotation.x = 0.22;
  crownCap.position.set(0, 0.008, 0.008);
  headGroup.add(crownCap);

  // Sharp Coral-Red Beak pointing -Z
  const beakGeo = trackGeo(new THREE.ConeGeometry(0.025, 0.165, 10));
  beakGeo.rotateX(-Math.PI / 2);
  const beak = new THREE.Mesh(beakGeo, coralBeakMat);
  beak.position.set(0, -0.006, -0.155);
  headGroup.add(beak);

  // Glossy Dark Eyes + White Specular Catchlights
  const eyeGeo = trackGeo(new THREE.SphereGeometry(0.014, 10, 8));
  const catchGeo = trackGeo(new THREE.SphereGeometry(0.0045, 6, 6));
  const catchMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, eyeGlossMat);
    eye.position.set(side * 0.064, 0.018, -0.042);
    headGroup.add(eye);

    const catchDot = new THREE.Mesh(catchGeo, catchMat);
    catchDot.position.set(side * 0.075, 0.023, -0.048);
    headGroup.add(catchDot);
  }

  // Tucked Coral-Red Legs/Feet under tail base
  const footGeo = trackGeo(new THREE.ConeGeometry(0.022, 0.09, 6));
  footGeo.rotateX(Math.PI * 0.45);
  for (const side of [-1, 1]) {
    const foot = new THREE.Mesh(footGeo, coralBeakMat);
    foot.position.set(side * 0.038, -0.072, 0.22);
    bodyGroup.add(foot);
  }

  // Long Forked White Arctic Tern Swallow-Tail Streamers
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.015, 0.31);
  bodyGroup.add(tailPivot);

  const tailFan = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(0.075, 0.22, 6)),
    whitePlumageMat
  );
  tailFan.rotation.x = Math.PI / 2;
  tailFan.scale.set(1.2, 0.22, 1.0);
  tailFan.position.z = 0.09;
  tailPivot.add(tailFan);

  const streamerGeo = trackGeo(new THREE.ConeGeometry(0.024, 0.44, 6));
  streamerGeo.rotateX(Math.PI / 2);
  streamerGeo.scale(0.85, 0.24, 1.0);
  for (const side of [-1, 1]) {
    const streamer = new THREE.Mesh(streamerGeo, whitePlumageMat);
    streamer.position.set(side * 0.068, 0.0, 0.25);
    streamer.rotation.y = side * 0.16;
    tailPivot.add(streamer);
  }

  // 3-Joint Articulated Swept Tern Wings (Inner Wing + Outer Wrist/Primaries, ~1.86m total span)
  const buildArticulatedWing = (
    sideSign: number
  ): { shoulderPivot: THREE.Group; wristPivot: THREE.Group } => {
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(sideSign * 0.09, 0.042, -0.05);

    // Inner wing blade (0 -> 0.42m)
    const innerShape = new THREE.Shape();
    innerShape.moveTo(0, 0.11); // leading edge near shoulder (-Z after rotateX)
    innerShape.lineTo(sideSign * 0.42, 0.07); // leading wrist
    innerShape.lineTo(sideSign * 0.4, -0.14); // trailing wrist
    innerShape.lineTo(0, -0.17); // trailing root
    innerShape.closePath();

    const innerUpperGeo = trackGeo(
      new THREE.ExtrudeGeometry(innerShape, {
        depth: 0.014,
        bevelEnabled: true,
        bevelThickness: 0.005,
        bevelSize: 0.006,
        bevelSegments: 2,
      })
    );
    innerUpperGeo.rotateX(-Math.PI / 2);
    const innerUpper = new THREE.Mesh(innerUpperGeo, spruceMantleMat);
    innerUpper.position.y = 0.004;
    innerUpper.castShadow = !isSoftwareGl;
    shoulderPivot.add(innerUpper);

    const innerUnderGeo = trackGeo(new THREE.ShapeGeometry(innerShape));
    innerUnderGeo.rotateX(-Math.PI / 2);
    const innerUnder = new THREE.Mesh(innerUnderGeo, creamUnderwingMat);
    innerUnder.position.y = -0.005;
    shoulderPivot.add(innerUnder);

    // Outer wrist & swept pointed Arctic Tern primary feathers (0.42m -> 0.93m)
    const wristPivot = new THREE.Group();
    wristPivot.position.set(sideSign * 0.41, 0, -0.02);
    shoulderPivot.add(wristPivot);

    const outerShape = new THREE.Shape();
    outerShape.moveTo(0, 0.085);
    outerShape.quadraticCurveTo(sideSign * 0.28, 0.03, sideSign * 0.53, -0.16); // swept pointed tip!
    outerShape.quadraticCurveTo(sideSign * 0.24, -0.17, 0, -0.125);
    outerShape.closePath();

    const outerUpperGeo = trackGeo(
      new THREE.ExtrudeGeometry(outerShape, {
        depth: 0.009,
        bevelEnabled: true,
        bevelThickness: 0.003,
        bevelSize: 0.004,
        bevelSegments: 1,
      })
    );
    outerUpperGeo.rotateX(-Math.PI / 2);
    const outerUpper = new THREE.Mesh(outerUpperGeo, spruceMantleMat);
    outerUpper.position.y = 0.003;
    outerUpper.castShadow = !isSoftwareGl;
    wristPivot.add(outerUpper);

    const outerUnderGeo = trackGeo(new THREE.ShapeGeometry(outerShape));
    outerUnderGeo.rotateX(-Math.PI / 2);
    const outerUnder = new THREE.Mesh(outerUnderGeo, creamUnderwingMat);
    outerUnder.position.y = -0.004;
    wristPivot.add(outerUnder);

    // Dark slate-teal outer primary feather tips (authentic Arctic Tern wingtip accent)
    const tipShape = new THREE.Shape();
    tipShape.moveTo(sideSign * 0.28, 0.02);
    tipShape.lineTo(sideSign * 0.535, -0.162);
    tipShape.lineTo(sideSign * 0.34, -0.168);
    tipShape.closePath();
    const tipGeo = trackGeo(new THREE.ShapeGeometry(tipShape));
    tipGeo.rotateX(-Math.PI / 2);
    const tipMesh = new THREE.Mesh(tipGeo, slateWingtipMat);
    tipMesh.position.y = 0.015;
    wristPivot.add(tipMesh);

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
  const delayed = Math.sin(state.flapPhaseRad - 0.65);

  // Subtle counter-bob of bird body against downstroke
  rig.bodyGroup.position.y = -s * 0.045 * amp;

  // Graceful gull/tern dihedral arch + delayed wrist follow-through
  const shoulderAngle = s * 0.58 * amp + (1 - amp) * 0.08;
  const wristAngle = delayed * 0.42 * amp - (1 - amp) * 0.05;
  const featherPitch = Math.cos(state.flapPhaseRad) * 0.14 * amp;

  rig.leftShoulderPivot.rotation.set(featherPitch, 0, -shoulderAngle);
  rig.leftWristPivot.rotation.set(featherPitch * 0.6, 0, -wristAngle);

  rig.rightShoulderPivot.rotation.set(featherPitch, 0, shoulderAngle);
  rig.rightWristPivot.rotation.set(featherPitch * 0.6, 0, wristAngle);

  rig.tailPivot.rotation.x = Math.sin(state.flapPhaseRad + 0.8) * 0.08 * amp - 0.04;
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
