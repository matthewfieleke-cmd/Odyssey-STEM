import * as THREE from 'three';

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
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, '#cfd7e2');
    bg.addColorStop(0.5, '#e8eef5');
    bg.addColorStop(1, '#dce3ec');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 64; i += 1) {
      const x = (i / 64) * 256;
      const w = 2.2 + (i % 4) * 1.1;
      ctx.strokeStyle =
        i % 3 === 0
          ? 'rgba(255, 255, 255, 0.72)'
          : i % 3 === 1
            ? 'rgba(138, 150, 168, 0.45)'
            : 'rgba(196, 205, 218, 0.52)';
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + ((i % 2 === 0 ? 1 : -1) * 7), 85, x - ((i % 2 === 0 ? 1 : -1) * 7), 170, x, 256);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.anisotropy = maxAniso;
  return tex;
}

/**
 * Generates Odysseus's deep emerald-spruce velvet back cape texture with the
 * 12-ray golden sun crest, astronomical circles, runic staff cipher, and gold border
 * matching 0:55 of Odyssey-Intro-55s.mp4.
 */
function createOdysseusCapeBackTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0, '#0c3032');
    bg.addColorStop(0.55, '#092628');
    bg.addColorStop(1, '#061c1e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle vertical velvet drape folds
    for (let i = 0; i < 14; i += 1) {
      const x = (i / 13) * 512;
      const g = ctx.createLinearGradient(x - 24, 0, x + 24, 0);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(0.5, i % 2 === 0 ? 'rgba(22,78,82,0.24)' : 'rgba(2,10,12,0.32)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 24, 0, 48, 512);
    }

    // Gold embroidered hem & side border
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 7;
    ctx.strokeRect(18, 16, 476, 474);
    ctx.strokeStyle = 'rgba(247, 208, 122, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(28, 26, 456, 454);

    // Bottom geometric Greek-key / astronomical fretwork band
    ctx.fillStyle = 'rgba(217, 164, 65, 0.85)';
    for (let x = 36; x < 468; x += 28) {
      ctx.fillRect(x, 456, 18, 4);
      ctx.fillRect(x + 6, 446, 6, 14);
    }

    // Center-upper 12-ray Golden Sun & Runic Staff Cipher (matching 0:55 back cloak)
    const cx = 256;
    const cy = 206;

    ctx.save();
    ctx.translate(cx, cy);

    // Outer astronomical rings
    ctx.strokeStyle = '#e5b352';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 108, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(229, 179, 82, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 92, 0, Math.PI * 2);
    ctx.stroke();

    // 12 blazing sun rays
    for (let r = 0; r < 12; r += 1) {
      const ang = (r / 12) * Math.PI * 2;
      const isMajor = r % 2 === 0;
      const innerR = 36;
      const outerR = isMajor ? 86 : 68;
      const halfW = isMajor ? 0.13 : 0.085;
      ctx.fillStyle = isMajor ? '#f4c768' : '#d69e3a';
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang - halfW) * innerR, Math.sin(ang - halfW) * innerR);
      ctx.lineTo(Math.cos(ang) * outerR, Math.sin(ang) * outerR);
      ctx.lineTo(Math.cos(ang + halfW) * innerR, Math.sin(ang + halfW) * innerR);
      ctx.closePath();
      ctx.fill();
    }

    // Inner sun medallion
    const sunGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, 38);
    sunGrad.addColorStop(0, '#fff3c4');
    sunGrad.addColorStop(0.55, '#eab851');
    sunGrad.addColorStop(1, '#b67f22');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    ctx.fill();

    // Vertical runic staff axis down the spine
    ctx.strokeStyle = '#f2c464';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -134);
    ctx.lineTo(0, 198);
    ctx.stroke();

    // Crescent arc below sun
    ctx.strokeStyle = '#e5b352';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 134, 34, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();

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
    const g = ctx.createRadialGradient(64, 64, 3, 64, 64, 62);
    g.addColorStop(0, 'rgba(255, 252, 230, 0.95)');
    g.addColorStop(0.28, 'rgba(252, 198, 82, 0.62)');
    g.addColorStop(0.65, 'rgba(245, 145, 38, 0.18)');
    g.addColorStop(1, 'rgba(245, 145, 38, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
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
}

/**
 * Builds the cinema-matched 3D articulated Odysseus wizard rig (facing -Z at rotation.y = 0,
 * grounded flush at y = 0, total height ~1.98m including curved wizard hat).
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
  const capeBackTex = trackTex(createOdysseusCapeBackTexture(maxAniso));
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

  // Materials with deliberate roughness/metalness contrast (>= 0.25 delta between fabric, trim, wood, skin)
  const cloakVelvetMat = makePbr(
    {
      color: 0x0b2d2f,
      roughness: 0.84,
      metalness: 0.06,
      bumpMap: fabricBump,
      bumpScale: 0.012,
      side: THREE.DoubleSide,
    },
    'velvet'
  );

  const capeEmbroideredMat = makePbr(
    {
      color: 0xffffff,
      map: capeBackTex,
      roughness: 0.8,
      metalness: 0.1,
      bumpMap: fabricBump,
      bumpScale: 0.01,
      side: THREE.DoubleSide,
    },
    'cape'
  );

  const hatSpruceMat = makePbr(
    {
      color: 0x0d3336,
      roughness: 0.78,
      metalness: 0.08,
      bumpMap: fabricBump,
      bumpScale: 0.01,
      side: THREE.DoubleSide,
    },
    'hat'
  );

  const ivoryTunicMat = makePbr(
    {
      color: 0xede4d3,
      roughness: 0.74,
      metalness: 0.04,
      bumpMap: fabricBump,
      bumpScale: 0.008,
    },
    'tunic'
  );

  const burnishedGoldMat = makePbr(
    {
      color: 0xe2ab43,
      roughness: 0.24,
      metalness: 0.88,
      emissive: 0x3b2404,
      emissiveIntensity: 0.18,
    },
    'gold'
  );

  const leatherBootMat = makePbr(
    {
      color: 0x2b1c14,
      roughness: 0.52,
      metalness: 0.14,
    },
    'leather'
  );

  const walnutStaffMat = makePbr(
    {
      color: 0x3d2516,
      roughness: 0.56,
      metalness: 0.1,
    },
    'wood'
  );

  const warmSkinMat = makePbr(
    {
      color: 0xe4b590,
      roughness: 0.62,
      metalness: 0.03,
    },
    'skin'
  );

  const silverHairMat = makePbr(
    {
      color: 0xffffff,
      map: hairStrandTex,
      bumpMap: hairStrandTex,
      bumpScale: 0.006,
      roughness: 0.64,
      metalness: 0.08,
    },
    'hair'
  );

  const darkEyeMat = makePbr(
    {
      color: 0x131922,
      roughness: 0.14,
      metalness: 0.1,
    },
    'eye'
  );

  const solarCrystalMat = makePbr(
    {
      color: 0xfff5cc,
      emissive: 0xffb838,
      emissiveIntensity: 2.35,
      roughness: 0.12,
      metalness: 0.2,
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
  const contactShadow = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.68, 24)), contactShadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.016;
  group.add(contactShadow);

  const bodyRoot = new THREE.Group();
  group.add(bodyRoot);

  // --- 1. Articulated Legs & Sculpted Leather Boots ---
  const buildLegAssembly = (sideSign: number): THREE.Group => {
    const legPivot = new THREE.Group();
    legPivot.position.set(sideSign * 0.14, 0.72, 0);

    const shinGeo = trackGeo(new THREE.CylinderGeometry(0.075, 0.064, 0.48, 12));
    const shin = new THREE.Mesh(shinGeo, leatherBootMat);
    shin.position.set(0, -0.34, 0);
    shin.castShadow = !isSoftwareGl;
    legPivot.add(shin);

    // Boot cuff & foot toe pointing -Z
    const cuffGeo = trackGeo(new THREE.CylinderGeometry(0.088, 0.076, 0.13, 12));
    const cuff = new THREE.Mesh(cuffGeo, leatherBootMat);
    cuff.position.set(0, -0.5, 0);
    legPivot.add(cuff);

    const footGeo = trackGeo(new THREE.SphereGeometry(0.082, 12, 10));
    footGeo.scale(0.88, 0.68, 1.55);
    const foot = new THREE.Mesh(footGeo, leatherBootMat);
    foot.position.set(0, -0.66, -0.055);
    foot.castShadow = !isSoftwareGl;
    legPivot.add(foot);

    const buckle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.035, 0.02)), burnishedGoldMat);
    buckle.position.set(0, -0.5, -0.082);
    legPivot.add(buckle);

    return legPivot;
  };

  const leftLegPivot = buildLegAssembly(-1);
  const rightLegPivot = buildLegAssembly(1);
  bodyRoot.add(leftLegPivot, rightLegPivot);

  // --- 2. Torso, Pleated Ivory Inner Tunic & Gold Waist Sash ---
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.74, 0);
  bodyRoot.add(torsoPivot);

  // Flared pleated ivory inner tunic skirt (from y = -0.58 up to waist y = 0.06)
  const skirtPoints = [
    new THREE.Vector2(0.35, -0.58),
    new THREE.Vector2(0.31, -0.34),
    new THREE.Vector2(0.24, -0.08),
    new THREE.Vector2(0.21, 0.08),
  ];
  const tunicSkirt = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(skirtPoints, 22)), ivoryTunicMat);
  tunicSkirt.scale.set(1.0, 1.0, 0.82);
  tunicSkirt.castShadow = !isSoftwareGl;
  tunicSkirt.receiveShadow = !isSoftwareGl;
  torsoPivot.add(tunicSkirt);

  // Gold tunic hem ring
  const hemRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.342, 0.013, 8, 24)),
    burnishedGoldMat
  );
  hemRing.rotation.x = Math.PI / 2;
  hemRing.scale.set(1.0, 0.82, 1.0);
  hemRing.position.y = -0.565;
  torsoPivot.add(hemRing);

  // Upper chest tunic
  const chestPoints = [
    new THREE.Vector2(0.205, 0.04),
    new THREE.Vector2(0.24, 0.28),
    new THREE.Vector2(0.23, 0.52),
    new THREE.Vector2(0.14, 0.62),
  ];
  const chestTunic = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(chestPoints, 20)), ivoryTunicMat);
  chestTunic.scale.set(1.04, 1.0, 0.78);
  chestTunic.castShadow = !isSoftwareGl;
  torsoPivot.add(chestTunic);

  // Burnished gold waist sash + front sun buckle + hanging sash tail
  const sashBelt = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.222, 0.232, 0.1, 20)),
    burnishedGoldMat
  );
  sashBelt.scale.set(1.03, 1.0, 0.82);
  sashBelt.position.y = 0.08;
  torsoPivot.add(sashBelt);

  const beltMedallion = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.025, 16)),
    burnishedGoldMat
  );
  beltMedallion.rotation.x = Math.PI / 2;
  beltMedallion.position.set(0, 0.08, -0.192);
  torsoPivot.add(beltMedallion);

  const sashPendant = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.085, 0.36, 0.018)),
    burnishedGoldMat
  );
  sashPendant.position.set(0.04, -0.13, -0.208);
  sashPendant.rotation.x = -0.08;
  torsoPivot.add(sashPendant);

  // --- 3. Deep Emerald-Spruce Outer Cloak Shell, Shoulder Mantle & Embroidered Back Cape ---
  // Outer cloak side & back wrap (open in front -Z so ivory tunic & gold sash shine from front!)
  const cloakWrapGeo = trackGeo(
    new THREE.CylinderGeometry(0.255, 0.41, 1.18, 22, 1, true, -Math.PI * 0.74, Math.PI * 1.48)
  );
  const cloakWrap = new THREE.Mesh(cloakWrapGeo, cloakVelvetMat);
  cloakWrap.scale.set(1.08, 1.0, 0.88);
  cloakWrap.position.y = 0.01;
  cloakWrap.castShadow = !isSoftwareGl;
  torsoPivot.add(cloakWrap);

  // Sculpted wizard shoulder mantle / collar
  const mantleGeo = trackGeo(
    new THREE.CylinderGeometry(0.185, 0.335, 0.25, 22, 1, true, -Math.PI * 0.82, Math.PI * 1.64)
  );
  const shoulderMantle = new THREE.Mesh(mantleGeo, cloakVelvetMat);
  shoulderMantle.scale.set(1.12, 1.0, 0.9);
  shoulderMantle.position.y = 0.51;
  shoulderMantle.castShadow = !isSoftwareGl;
  torsoPivot.add(shoulderMantle);

  // Gold front lapel borders framing the ivory inner tunic
  for (const side of [-1, 1]) {
    const lapelCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.11, 0.6, -0.14),
      new THREE.Vector3(side * 0.165, 0.32, -0.195),
      new THREE.Vector3(side * 0.21, -0.08, -0.205),
      new THREE.Vector3(side * 0.275, -0.56, -0.22),
    ]);
    const lapelTrim = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(lapelCurve, 16, 0.016, 8, false)),
      burnishedGoldMat
    );
    torsoPivot.add(lapelTrim);
  }

  // Articulated Embroidered Back Cape (draped cleanly OUTSIDE cloakWrap so the 12-ray golden sun crest shines at 0:55!)
  const backCapePivot = new THREE.Group();
  backCapePivot.position.set(0, 0.59, 0.246);
  torsoPivot.add(backCapePivot);

  const capeGeo = trackGeo(new THREE.PlaneGeometry(0.84, 1.18, 14, 14));
  const capePos = capeGeo.attributes.position;
  for (let i = 0; i < capePos.count; i += 1) {
    const px = capePos.getX(i);
    const py = capePos.getY(i); // +0.59 at shoulders down to -0.59 at hem
    const tDown = (0.59 - py) / 1.18; // 0 at top, 1 at bottom
    const widthScale = 0.68 + tDown * 0.54;
    const curvedX = px * widthScale;
    // Outward flare clears cloakWrap (`0.246 + 0.165 = 0.411m > 0.361m` at hem) across the entire golden sun crest
    const wrapCurveZ = -Math.pow(curvedX * 1.05, 2) * (0.12 + tDown * 0.12);
    const pleatWaveZ = Math.sin(px * 11.0) * 0.016 * (0.25 + tDown * 0.75);
    const archZ = 0.024 + tDown * 0.165 + wrapCurveZ + pleatWaveZ;
    capePos.setXYZ(i, curvedX, py - 0.58, archZ);
  }
  capeGeo.computeVertexNormals();
  const backCapeMesh = new THREE.Mesh(capeGeo, capeEmbroideredMat);
  backCapeMesh.castShadow = !isSoftwareGl;
  backCapePivot.add(backCapeMesh);

  // --- 4. Articulated Wide Wizard Sleeves, Hands & Blazing 3D Golden Sun-Staff ---
  const buildWizardArm = (sideSign: number): { armPivot: THREE.Group; handAnchor: THREE.Group } => {
    const armPivot = new THREE.Group();
    armPivot.position.set(sideSign * 0.27, 0.52, 0.0);

    // Flared wizard bell-sleeve
    const sleevePts = [
      new THREE.Vector2(0.075, 0.02),
      new THREE.Vector2(0.095, -0.2),
      new THREE.Vector2(0.145, -0.44),
      new THREE.Vector2(0.17, -0.52),
    ];
    const sleeve = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(sleevePts, 16)), cloakVelvetMat);
    sleeve.rotation.z = sideSign * 0.12;
    sleeve.castShadow = !isSoftwareGl;
    armPivot.add(sleeve);

    // Gold cuff ring
    const cuffTrim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.162, 0.012, 8, 18)),
      burnishedGoldMat
    );
    cuffTrim.rotation.x = Math.PI / 2;
    cuffTrim.position.set(sideSign * 0.06, -0.51, 0);
    armPivot.add(cuffTrim);

    const handAnchor = new THREE.Group();
    handAnchor.position.set(sideSign * 0.065, -0.53, -0.02);
    armPivot.add(handAnchor);

    const handMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.052, 12, 10)), warmSkinMat);
    handMesh.scale.set(0.88, 1.15, 0.95);
    handAnchor.add(handMesh);

    return { armPivot, handAnchor };
  };

  const leftArm = buildWizardArm(-1);
  const rightArm = buildWizardArm(1);
  const leftArmPivot = leftArm.armPivot;
  const rightArmPivot = rightArm.armPivot;
  torsoPivot.add(leftArmPivot, rightArmPivot);

  // Sculpted 3D Golden Sun-Staff in right hand
  const sunStaffGroup = new THREE.Group();
  sunStaffGroup.position.set(0.02, 0.0, -0.04);
  // Slight natural forward staff tilt when right arm is in carrying pose
  rightArm.handAnchor.add(sunStaffGroup);

  const staffCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.74, 0.02),
    new THREE.Vector3(0.008, -0.15, 0.0),
    new THREE.Vector3(-0.01, 0.48, -0.01),
    new THREE.Vector3(0.0, 0.96, 0.0),
  ]);
  const staffShaft = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(staffCurve, 20, 0.024, 10, false)),
    walnutStaffMat
  );
  staffShaft.castShadow = !isSoftwareGl;
  sunStaffGroup.add(staffShaft);

  // Brass grip collars
  for (const cy of [-0.08, 0.08, 0.84, 0.94]) {
    const collar = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.031, 0.031, 0.03, 12)),
      burnishedGoldMat
    );
    collar.position.y = cy;
    sunStaffGroup.add(collar);
  }

  // Crown: 3D Sculpted 8-Ray Blazing Golden Sun-Crest + Solar Crystal Core
  const sunHeadGroup = new THREE.Group();
  sunHeadGroup.position.set(0, 1.1, 0);
  sunStaffGroup.add(sunHeadGroup);

  const sunRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.125, 0.018, 10, 24)),
    burnishedGoldMat
  );
  sunHeadGroup.add(sunRing);

  const rayMajorGeo = trackGeo(new THREE.ConeGeometry(0.026, 0.13, 4));
  const rayMinorGeo = trackGeo(new THREE.ConeGeometry(0.019, 0.088, 4));
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const isMajor = i % 2 === 0;
    const ray = new THREE.Mesh(isMajor ? rayMajorGeo : rayMinorGeo, burnishedGoldMat);
    const rDist = isMajor ? 0.185 : 0.162;
    ray.position.set(Math.cos(ang) * rDist, Math.sin(ang) * rDist, 0);
    ray.rotation.z = ang - Math.PI / 2;
    sunHeadGroup.add(ray);
  }

  const staffOrbMesh = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.068, 2)),
    solarCrystalMat
  );
  sunHeadGroup.add(staffOrbMesh);

  const staffHaloMat = trackMat(
    new THREE.SpriteMaterial({
      map: haloTex,
      color: 0xffd275,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const staffHaloSprite = new THREE.Sprite(staffHaloMat);
  staffHaloSprite.scale.set(0.56, 0.56, 1);
  sunHeadGroup.add(staffHaloSprite);

  let staffPointLight: THREE.PointLight | null = null;
  if (!isSoftwareGl) {
    staffPointLight = new THREE.PointLight(0xffbe55, 1.35, 6.5, 2.0);
    sunHeadGroup.add(staffPointLight);
  }

  // --- 5. Sculpted 3D Head, Wise Face, Flowing Silver Beard/Hair & Curved Pointed Wizard Hat ---
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.66, -0.01);
  torsoPivot.add(headPivot);

  // Neck
  const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.068, 0.082, 0.12, 12)), warmSkinMat);
  neck.position.y = 0.02;
  headPivot.add(neck);

  // Sculpted Head
  const skullGeo = trackGeo(new THREE.SphereGeometry(0.135, 18, 16));
  skullGeo.scale(0.92, 1.08, 0.98);
  const skull = new THREE.Mesh(skullGeo, warmSkinMat);
  skull.position.set(0, 0.155, -0.01);
  skull.castShadow = !isSoftwareGl;
  headPivot.add(skull);

  // Nose bridge (pointing -Z)
  const noseGeo = trackGeo(new THREE.ConeGeometry(0.024, 0.068, 8));
  const nose = new THREE.Mesh(noseGeo, warmSkinMat);
  nose.rotation.x = -Math.PI * 0.44;
  nose.position.set(0, 0.15, -0.145);
  headPivot.add(nose);

  // Eyes + white catchlights + expressive silver eyebrows
  const eyeGeo = trackGeo(new THREE.SphereGeometry(0.017, 10, 8));
  const catchGeo = trackGeo(new THREE.SphereGeometry(0.0055, 6, 6));
  const catchMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const browGeo = trackGeo(new THREE.CapsuleGeometry(0.011, 0.042, 4, 8));

  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, darkEyeMat);
    eye.position.set(side * 0.048, 0.175, -0.122);
    headPivot.add(eye);

    const catchLight = new THREE.Mesh(catchGeo, catchMat);
    catchLight.position.set(side * 0.045, 0.18, -0.137);
    headPivot.add(catchLight);

    const brow = new THREE.Mesh(browGeo, silverHairMat);
    brow.rotation.z = Math.PI / 2 - side * 0.14;
    brow.rotation.y = side * 0.22;
    brow.position.set(side * 0.052, 0.203, -0.124);
    headPivot.add(brow);
  }

  // Sculpted high wizard collar cowl & gold neck trim framing the nape
  const cowlGeo = trackGeo(
    new THREE.CylinderGeometry(0.145, 0.188, 0.11, 16, 1, true, -Math.PI * 0.72, Math.PI * 1.44)
  );
  const cowlMesh = new THREE.Mesh(cowlGeo, cloakVelvetMat);
  cowlMesh.position.set(0, -0.025, 0.015);
  torsoPivot.add(cowlMesh);
  cowlMesh.position.set(0, 0.625, 0.01);

  const cowlGoldRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.152, 0.012, 8, 20, Math.PI * 1.36)),
    burnishedGoldMat
  );
  cowlGoldRing.rotation.x = Math.PI * 0.5;
  cowlGoldRing.rotation.z = -Math.PI * 0.18;
  cowlGoldRing.position.set(0, 0.67, 0.01);
  torsoPivot.add(cowlGoldRing);

  // Flowing sculpted multi-lock silver-white back & temple hair beneath hat brim
  const backHairCoreGeo = trackGeo(
    new THREE.CylinderGeometry(0.118, 0.148, 0.27, 14, 1, false, -Math.PI * 0.58, Math.PI * 1.16)
  );
  const backHairCore = new THREE.Mesh(backHairCoreGeo, silverHairMat);
  backHairCore.scale.set(0.96, 1.0, 0.88);
  backHairCore.position.set(0, 0.065, 0.028);
  headPivot.add(backHairCore);

  const hairLockGeo = trackGeo(new THREE.ConeGeometry(0.044, 0.31, 9));
  hairLockGeo.rotateX(Math.PI);
  for (let i = -3; i <= 3; i += 1) {
    const ang = (i / 3) * Math.PI * 0.52; // spans rear & temples (+Z and ±X)
    const lock = new THREE.Mesh(hairLockGeo, silverHairMat);
    const r = 0.116;
    const lenScale = 1.04 - Math.abs(i) * 0.06;
    lock.position.set(Math.sin(ang) * r, 0.045, Math.cos(ang) * r * 0.94 + 0.015);
    lock.rotation.y = ang;
    lock.rotation.x = -0.18;
    lock.scale.set(0.86, lenScale, 0.64);
    headPivot.add(lock);
  }

  // Multi-lock Sculpted Silver-White Wizard Beard & Mustache
  const beardPivot = new THREE.Group();
  beardPivot.position.set(0, 0.115, -0.115);
  headPivot.add(beardPivot);

  for (const side of [-1, 1]) {
    const stache = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.016, 0.055, 4, 8)),
      silverHairMat
    );
    stache.rotation.z = Math.PI / 2 + side * 0.28;
    stache.position.set(side * 0.034, 0.008, -0.02);
    beardPivot.add(stache);

    const sideBeard = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.048, 0.28, 10)), silverHairMat);
    sideBeard.rotation.x = Math.PI;
    sideBeard.rotation.z = side * 0.12;
    sideBeard.scale.set(0.85, 1.0, 0.68);
    sideBeard.position.set(side * 0.052, -0.12, 0.01);
    beardPivot.add(sideBeard);
  }

  const mainBeardPts = [
    new THREE.Vector2(0.004, -0.37),
    new THREE.Vector2(0.038, -0.25),
    new THREE.Vector2(0.078, -0.11),
    new THREE.Vector2(0.088, 0.01),
  ];
  const mainBeard = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(mainBeardPts, 14)), silverHairMat);
  mainBeard.scale.set(1.05, 1.0, 0.66);
  mainBeard.position.set(0, 0.0, -0.006);
  beardPivot.add(mainBeard);

  // Signature Wide-Brim Curved Dark-Spruce Pointed Wizard Hat (matching 0:55 silhouette)
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0, 0.235, 0.0);
  hatGroup.rotation.x = -0.08; // Subtle heroic tilt
  headPivot.add(hatGroup);

  // Undulating wide wizard hat brim
  const brimGeo = trackGeo(new THREE.RingGeometry(0.115, 0.375, 32, 3));
  brimGeo.rotateX(-Math.PI / 2);
  const brimPos = brimGeo.attributes.position;
  for (let i = 0; i < brimPos.count; i += 1) {
    const bx = brimPos.getX(i);
    const bz = brimPos.getZ(i);
    const r = Math.hypot(bx, bz);
    const tR = Math.max(0, (r - 0.12) / 0.255);
    const wave = Math.sin(Math.atan2(bz, bx) * 2.0 + 0.6) * 0.022 * tR - tR * tR * 0.028;
    brimPos.setY(i, wave);
  }
  brimGeo.computeVertexNormals();
  const hatBrim = new THREE.Mesh(brimGeo, hatSpruceMat);
  hatBrim.castShadow = !isSoftwareGl;
  hatGroup.add(hatBrim);

  // Burnished gold hatband & front buckle
  const hatBand = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.138, 0.148, 0.044, 20)),
    burnishedGoldMat
  );
  hatBand.position.y = 0.022;
  hatGroup.add(hatBand);

  const hatBuckle = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.048, 0.044, 0.018)),
    burnishedGoldMat
  );
  hatBuckle.position.set(0, 0.024, -0.146);
  hatGroup.add(hatBuckle);

  // Curved tapering wizard hat cone (sweeping up, slightly back and crooked to the right like 0:55!)
  const hatSpine = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.01, 0),
    new THREE.Vector3(0.008, 0.16, 0.02),
    new THREE.Vector3(0.028, 0.31, 0.07),
    new THREE.Vector3(0.068, 0.43, 0.145),
    new THREE.Vector3(0.115, 0.485, 0.22),
  ]);
  const hatSegs = 22;
  const hatRadial = 16;
  const hatCrownGeo = trackGeo(new THREE.BufferGeometry());
  const crownPositions: number[] = [];
  const crownIndices: number[] = [];
  const frames = hatSpine.computeFrenetFrames(hatSegs, false);

  for (let i = 0; i <= hatSegs; i += 1) {
    const u = i / hatSegs;
    const pt = hatSpine.getPointAt(u);
    const radius = Math.max(0.006, 0.145 * Math.pow(1 - u, 1.22));
    const N = frames.normals[i];
    const B = frames.binormals[i];
    for (let j = 0; j <= hatRadial; j += 1) {
      const theta = (j / hatRadial) * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const vx = pt.x + radius * (cosT * N.x + sinT * B.x);
      const vy = pt.y + radius * (cosT * N.y + sinT * B.y);
      const vz = pt.z + radius * (cosT * N.z + sinT * B.z);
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
 * Animates 3D Odysseus at 60fps across idle breathing, independent head-look,
 * brisk Tears of the Kingdom jog, forward-leaning sprint, sigil staff conjuring,
 * and 0:03 cloak-to-wingspan transfiguration invocation.
 */
export function updateOdysseus3DRig(rig: Odysseus3DRig, state: Odysseus3DUpdateState): void {
  const amp = THREE.MathUtils.clamp(state.strideAmplitude01, 0, 1);
  const sprint = THREE.MathUtils.clamp(state.sprintBlend01, 0, 1);
  const raise = THREE.MathUtils.clamp(state.staffRaise01 ?? 0, 0, 1);
  const spread = THREE.MathUtils.clamp(state.transfigureSpread01 ?? 0, 0, 1);
  const dissolve = THREE.MathUtils.clamp(state.dissolve01 ?? 0, 0, 1);
  const phase = state.stridePhaseRad;
  const t = state.idleTimeSec;

  rig.dissolveBag.uDissolve01.value = dissolve;
  rig.dissolveBag.uDissolveTime.value = t;

  // Vertical gait bob + subtle idle breath
  const breathY = Math.sin(t * 2.1) * 0.01 * (1 - amp * 0.6);
  const strideBobY = Math.abs(Math.sin(phase)) * (0.042 + sprint * 0.036) * amp;
  const ascendLift = spread * 0.24;
  rig.bodyRoot.position.y = breathY + strideBobY + ascendLift;

  // Turn banking & forward sprint lean (Tears of the Kingdom responsiveness)
  const turnLean = THREE.MathUtils.clamp(state.turnLeanRad ?? 0, -0.22, 0.22);
  rig.bodyRoot.rotation.z = turnLean * (0.45 + sprint * 0.35);

  const forwardLean = amp * (0.075 + sprint * 0.13) * (1 - Math.max(raise, spread) * 0.75);
  const invokeArchBack = -0.12 * Math.max(raise * 0.6, spread);
  rig.torsoPivot.rotation.x = forwardLean + invokeArchBack;
  rig.torsoPivot.rotation.y = Math.sin(phase) * 0.075 * amp * (1 - spread);

  // Leg stride cycle
  const legSwingMax = (0.48 + sprint * 0.32) * amp * (1 - spread * 0.7);
  rig.leftLegPivot.rotation.x = Math.sin(phase) * legSwingMax;
  rig.rightLegPivot.rotation.x = -Math.sin(phase) * legSwingMax;

  // Left & Right Arm kinematics (carry staff, jog/sprint pump, conjuring raise, or wide wing-spread!)
  const leftWalkSwing = -Math.sin(phase) * (0.38 + sprint * 0.28) * amp;
  const rightWalkSwing = Math.sin(phase) * (0.24 + sprint * 0.2) * amp;

  // Base right-hand staff carry pose (-0.34 rad forward)
  const baseRightPitch = -0.34 + rightWalkSwing;
  const baseLeftPitch = -0.06 + leftWalkSwing;

  // Sigil conjuring wave vs transfiguration wide wing-spread (matching 0:03 of intro video!)
  const conjurePitchR = -1.28 + Math.sin(t * 5.2) * 0.14;
  const conjurePitchL = -0.92 + Math.cos(t * 4.6) * 0.1;

  let rPitch = THREE.MathUtils.lerp(baseRightPitch, conjurePitchR, raise);
  let lPitch = THREE.MathUtils.lerp(baseLeftPitch, conjurePitchL, raise);
  let rRoll = -0.14 - raise * 0.22;
  let lRoll = 0.14 + raise * 0.26;

  if (spread > 0.001) {
    // Spread sleeves wide horizontally like Odie's wingspan!
    rPitch = THREE.MathUtils.lerp(rPitch, -0.45, spread);
    lPitch = THREE.MathUtils.lerp(lPitch, -0.45, spread);
    rRoll = THREE.MathUtils.lerp(rRoll, -1.26, spread);
    lRoll = THREE.MathUtils.lerp(lRoll, 1.26, spread);
  }

  rig.rightArmPivot.rotation.set(rPitch, 0, rRoll);
  rig.leftArmPivot.rotation.set(lPitch, 0, lRoll);

  // Counter-pitch staff slightly so it stays noble and upright while walking, or Tilts aloft on raise
  rig.sunStaffGroup.rotation.x = 0.26 - raise * 0.42 - spread * 0.3;
  rig.sunStaffGroup.rotation.z = spread * 0.35;

  // Independent Head Look + Beard & Embroidered Back Cape physics follow-through
  const headYaw = THREE.MathUtils.clamp(state.headYawOffsetRad ?? 0, -0.58, 0.58) * (1 - amp * 0.55);
  const headPitch =
    THREE.MathUtils.clamp(state.headPitchOffsetRad ?? 0, -0.36, 0.46) - forwardLean * 0.65;
  rig.headPivot.rotation.set(headPitch, headYaw, -turnLean * 0.25);

  rig.beardPivot.rotation.x = Math.max(0, forwardLean * 0.45) + Math.sin(t * 2.4 + phase) * 0.03;
  rig.beardPivot.rotation.z = -headYaw * 0.18 - turnLean * 0.35;

  const capeBillow =
    0.08 +
    amp * (0.24 + sprint * 0.34) +
    Math.sin(phase * 2.0) * 0.055 * amp +
    Math.sin(t * 1.9) * 0.025 +
    Math.max(raise * 0.18, spread * 0.42);
  // Negative X-rotation swings the downward-hanging (-Y) cape OUTWARD (+Z) behind Odysseus!
  rig.backCapePivot.rotation.x = -capeBillow;
  rig.backCapePivot.rotation.z = -turnLean * 0.48;

  // Solar staff crystal & halo pulse
  const magicBoost = 1 + raise * 0.95 + spread * 1.35 + Math.sin(t * 3.8) * 0.12;
  rig.staffOrbMesh.rotation.y = t * 1.4;
  const haloScale = 0.52 * magicBoost;
  rig.staffHaloSprite.scale.set(haloScale, haloScale, 1);
  if (rig.staffPointLight) {
    rig.staffPointLight.intensity = 1.25 * magicBoost * (1 - dissolve * 0.85);
  }

  // Contact shadow grounding scale (shrinks gently if lifting off into Odie)
  const shadowScale = (1.0 + sprint * 0.12) * (1 - dissolve * 0.75) * (1 - spread * 0.3);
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
  group.visible = false;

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
  group.add(goldMesh, tealMesh, goldFineMesh, tealFineMesh);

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
  group.add(pillarMesh);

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
  group.add(runeDiscMesh);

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
    new THREE.Color(0xf7b948), // molten gold
    new THREE.Color(0x38f2d2), // turquoise cyan
    new THREE.Color(0xfffbeb), // luminous ivory feather
    new THREE.Color(0x14b8a6), // spruce teal feather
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
  group.add(sparksInstanced);

  let vortexLight: THREE.PointLight | null = null;
  if (!isSoftwareGl) {
    vortexLight = new THREE.PointLight(0x7eead2, 0, 11, 1.8);
    vortexLight.position.set(0, 1.35, 0);
    group.add(vortexLight);
  }

  return {
    group,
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
  if (!state.active || state.intensity01 <= 0.002) {
    vfx.group.visible = false;
    if (vfx.vortexLight) vfx.vortexLight.intensity = 0;
    return;
  }

  vfx.group.visible = true;
  const p = THREE.MathUtils.clamp(state.progress01, 0, 1);
  const intensity = THREE.MathUtils.clamp(state.intensity01, 0, 1);
  const t = state.timeSec;

  // Sweep ribbons upward from floor (0 -> 1), then unwind tail upward as Odie bursts free
  const head = THREE.MathUtils.clamp(p * 1.45, 0, 1.08);
  const tail = THREE.MathUtils.clamp((p - 0.42) * 1.72, -0.05, 1.05);

  const dirSign = state.reverse ? -1 : 1;
  vfx.group.rotation.y = t * 2.8 * dirSign;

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
