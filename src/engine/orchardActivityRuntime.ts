import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { getOuterCountrysideY } from './abbeyValleyMath';
import {
  ORCHARD_HARVEST_PROP_PLACEMENTS,
  ORCHARD_TREE_BASE_SPECS,
  ORCHARD_WORKER_MANIFEST_WALK_SPEED_MPS,
  ORCHARD_WORKER_ROUTES,
  sampleOrchardWorkerState,
  type OrchardHarvestPropKind,
  type OrchardWorkerAction,
  type OrchardWorkerPoseState,
  type OrchardWorkerRouteSpec,
} from './orchardActivityMath';
import {
  applyGlbTextureBudget,
  disposeTextureAndImage,
  type SequentialGlbLoaderQueue,
  type GlbTextureBudgetOptions,
} from './glbTextureBudget';

/**
 * Installed hero GLBs under `public/assets/models/courtyard/`:
 *   • `OrchardHarvestProps.glb` (`WickerBasketFull`, `WickerBasketHalf`, `WoodenAppleCrate`, `OrchardLadder`, `FallenApplesCluster`, `OrchardHandcart`)
 *   • `OrchardWorkers.glb` (`OrchardPickerWoman`, `OrchardPickerMan` with 8 actor-prefixed clips: `WalkCarryBasket`, `ReachPickApple`, `BendFillBasket`, `IdleInspectHarvest`)
 */
export const ORCHARD_HERO_ASSETS_INSTALLED = {
  harvestPropsGlb: true,
  workersGlb: true,
} as const;

export interface OrchardActivityRuntimeOptions {
  readonly courtyardBasePath: string;
  readonly glbQueue: SequentialGlbLoaderQueue;
  readonly lowPoly: boolean;
  readonly isMobile: boolean;
  readonly maxAnisotropy: number;
  readonly colorTexCap?: number;
  readonly detailTexCap?: number;
  readonly disableMipmaps?: boolean;
  readonly onLoaded?: () => void;
}

export interface OrchardActivityRuntime {
  readonly group: THREE.Group;
  startLoading: () => void;
  unload: () => void;
  update: (timeSec: number, reducedMotion: boolean) => void;
  dispose: () => void;
}

function seededRand(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lerpAngleShortest(fromRad: number, toRad: number, alpha: number): number {
  let diff = (toRad - fromRad) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return fromRad + diff * alpha;
}

interface ProceduralWorkerRig {
  readonly root: THREE.Group;
  readonly torso: THREE.Group;
  readonly head: THREE.Group;
  readonly leftArm: THREE.Group;
  readonly rightArm: THREE.Group;
  readonly leftLeg: THREE.Group;
  readonly rightLeg: THREE.Group;
  readonly carriedBasket: THREE.Group;
  readonly route: OrchardWorkerRouteSpec;
}

interface HeroGlbWorkerRig {
  readonly root: THREE.Group;
  readonly mixer: THREE.AnimationMixer;
  readonly actions: Partial<Record<OrchardWorkerAction, THREE.AnimationAction>>;
  readonly walkTimeScale: number;
  currentAction: OrchardWorkerAction | null;
  currentYawRad: number | null;
  readonly route: OrchardWorkerRouteSpec;
}

function buildSlopeNormal(x: number, z: number, out: THREE.Vector3): THREE.Vector3 {
  const eps = 0.45;
  const dYdX = (getOuterCountrysideY(x + eps, z) - getOuterCountrysideY(x - eps, z)) / (2 * eps);
  const dYdZ = (getOuterCountrysideY(x, z + eps) - getOuterCountrysideY(x, z - eps)) / (2 * eps);
  return out.set(-dYdX, 1, -dYdZ).normalize();
}

/**
 * Creates a composite multi-part articulated Cotswold orchard worker (immediate living activity
 * before `OrchardWorkers.glb` arrives — automatically hidden once hero rigged GLB mounts).
 */
function createProceduralOrchardWorker(
  route: OrchardWorkerRouteSpec,
  shared: {
    skinMat: THREE.MeshStandardMaterial;
    bootMat: THREE.MeshStandardMaterial;
    trouserMat: THREE.MeshStandardMaterial;
    wickerMat: THREE.MeshStandardMaterial;
    appleRedMat: THREE.MeshStandardMaterial;
    trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
    trackMat: <T extends THREE.Material>(m: T) => T;
  }
): ProceduralWorkerRig {
  const root = new THREE.Group();
  root.name = `ProceduralOrchardWorker_${route.id}`;
  root.scale.setScalar(route.heightScale);

  const tunicMat = shared.trackMat(
    new THREE.MeshStandardMaterial({ color: route.tunicHex, roughness: 0.88, metalness: 0.0 })
  );
  const apronMat = shared.trackMat(
    new THREE.MeshStandardMaterial({ color: route.apronOrVestHex, roughness: 0.90, metalness: 0.0 })
  );
  const hatMat = shared.trackMat(
    new THREE.MeshStandardMaterial({ color: route.hatHex, roughness: 0.92, metalness: 0.0 })
  );

  // Legs (hip pivot at y = 0.80)
  const makeLeg = (side: -1 | 1): THREE.Group => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.11, 0.80, 0);
    const limb = new THREE.Mesh(
      shared.trackGeo(new THREE.CylinderGeometry(0.068, 0.054, 0.64, 7)),
      route.variant === 'woman' ? tunicMat : shared.trouserMat
    );
    limb.position.y = -0.34;
    limb.castShadow = true;
    leg.add(limb);
    const boot = new THREE.Mesh(
      shared.trackGeo(new THREE.BoxGeometry(0.11, 0.14, 0.22)),
      shared.bootMat
    );
    boot.position.set(0, -0.73, 0.04);
    boot.castShadow = true;
    leg.add(boot);
    return leg;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  root.add(leftLeg, rightLeg);

  // Torso (waist pivot at y = 0.82 so bending forward pivots naturally at the waist!)
  const torso = new THREE.Group();
  torso.position.set(0, 0.82, 0);
  root.add(torso);

  if (route.variant === 'woman') {
    const skirt = new THREE.Mesh(
      shared.trackGeo(new THREE.CylinderGeometry(0.18, 0.31, 0.66, 10)),
      tunicMat
    );
    skirt.position.y = -0.26;
    skirt.castShadow = true;
    torso.add(skirt);

    const apronSkirt = new THREE.Mesh(
      shared.trackGeo(new THREE.CylinderGeometry(0.186, 0.295, 0.56, 10, 1, false, -Math.PI * 0.38, Math.PI * 0.76)),
      apronMat
    );
    apronSkirt.position.set(0, -0.23, 0.01);
    torso.add(apronSkirt);
  }

  const bodice = new THREE.Mesh(
    shared.trackGeo(new THREE.CylinderGeometry(0.17, 0.19, 0.54, 9)),
    route.variant === 'man' ? apronMat : tunicMat
  );
  bodice.position.y = 0.27;
  bodice.castShadow = true;
  torso.add(bodice);

  if (route.variant === 'woman') {
    const bib = new THREE.Mesh(
      shared.trackGeo(new THREE.BoxGeometry(0.22, 0.30, 0.04)),
      apronMat
    );
    bib.position.set(0, 0.28, 0.17);
    torso.add(bib);
  }

  // Head + Straw Sunhat / Cap
  const head = new THREE.Group();
  head.position.set(0, 0.60, 0);
  torso.add(head);

  const cranium = new THREE.Mesh(
    shared.trackGeo(new THREE.SphereGeometry(0.125, 10, 8)),
    shared.skinMat
  );
  cranium.position.y = 0.11;
  cranium.castShadow = true;
  head.add(cranium);

  const hatBrim = new THREE.Mesh(
    shared.trackGeo(new THREE.CylinderGeometry(route.variant === 'woman' ? 0.26 : 0.19, route.variant === 'woman' ? 0.28 : 0.20, 0.024, 12)),
    hatMat
  );
  hatBrim.position.y = 0.185;
  hatBrim.castShadow = true;
  head.add(hatBrim);

  const hatCrown = new THREE.Mesh(
    shared.trackGeo(new THREE.CylinderGeometry(0.115, 0.135, 0.095, 10)),
    hatMat
  );
  hatCrown.position.y = 0.23;
  hatCrown.castShadow = true;
  head.add(hatCrown);

  // Arms (shoulder pivots at y = 0.48 inside torso)
  const makeArm = (side: -1 | 1): THREE.Group => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.21, 0.48, 0);
    const sleeve = new THREE.Mesh(
      shared.trackGeo(new THREE.CylinderGeometry(0.056, 0.046, 0.34, 7)),
      tunicMat
    );
    sleeve.position.y = -0.17;
    sleeve.castShadow = true;
    arm.add(sleeve);

    const forearm = new THREE.Mesh(
      shared.trackGeo(new THREE.CylinderGeometry(0.044, 0.036, 0.24, 7)),
      shared.skinMat
    );
    forearm.position.y = -0.42;
    arm.add(forearm);
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  torso.add(leftArm, rightArm);

  // Carried wicker apple basket (shown when walking between trees/crates!)
  const carriedBasket = new THREE.Group();
  carriedBasket.position.set(0, 0.12, 0.34);
  const bBody = new THREE.Mesh(
    shared.trackGeo(new THREE.CylinderGeometry(0.17, 0.12, 0.20, 10)),
    shared.wickerMat
  );
  bBody.castShadow = true;
  carriedBasket.add(bBody);
  const appleGeo = shared.trackGeo(new THREE.SphereGeometry(0.042, 6, 5));
  for (let ai = 0; ai < 5; ai++) {
    const ang = (ai / 5) * Math.PI * 2;
    const ap = new THREE.Mesh(appleGeo, shared.appleRedMat);
    ap.position.set(Math.cos(ang) * 0.075, 0.105, Math.sin(ang) * 0.075);
    carriedBasket.add(ap);
  }
  torso.add(carriedBasket);

  return { root, torso, head, leftArm, rightArm, leftLeg, rightLeg, carriedBasket, route };
}

export function createOrchardActivityRuntime(opts: OrchardActivityRuntimeOptions): OrchardActivityRuntime {
  const group = new THREE.Group();
  group.name = 'CotswoldOrchardActivityRuntime';

  const treeBasesGroup = new THREE.Group();
  treeBasesGroup.name = 'OrchardTreeBasesVariety';
  const proceduralPropsGroup = new THREE.Group();
  proceduralPropsGroup.name = 'OrchardProceduralHarvestProps';
  const proceduralWorkersGroup = new THREE.Group();
  proceduralWorkersGroup.name = 'OrchardProceduralWorkers';
  const heroPropsGroup = new THREE.Group();
  heroPropsGroup.name = 'OrchardHeroHarvestProps';
  const heroWorkersGroup = new THREE.Group();
  heroWorkersGroup.name = 'OrchardHeroWorkers';

  group.add(treeBasesGroup, proceduralPropsGroup, proceduralWorkersGroup, heroPropsGroup, heroWorkersGroup);

  const trackedGeos: THREE.BufferGeometry[] = [];
  const trackedMats: THREE.Material[] = [];
  const trackedTexs: THREE.Texture[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    trackedGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    trackedMats.push(m);
    return m;
  };

  const rand = seededRand(8419);
  const up = new THREE.Vector3(0, 1, 0);
  const tmpNormal = new THREE.Vector3();
  const tmpTiltQ = new THREE.Quaternion();
  const tmpYawQ = new THREE.Quaternion();
  const tmpFinalQ = new THREE.Quaternion();
  const tmpPos = new THREE.Vector3();
  const tmpScl = new THREE.Vector3();
  const tmpMat = new THREE.Matrix4();
  const tmpCol = new THREE.Color();

  // ── 1. Varied Tree-Base Details (Organic Mulch Rings, Clover/Wildflower Collars & Fallen Apples) ──
  const mulchSpecs = ORCHARD_TREE_BASE_SPECS.filter((s) => s.style === 'mulch-ring');
  if (mulchSpecs.length > 0) {
    const mulchGeo = trackGeo(new THREE.CylinderGeometry(0.86, 1.0, 0.055, opts.lowPoly ? 12 : 20, 1));
    const mulchMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x4b3523,
        roughness: 0.96,
        metalness: 0.0,
      })
    );
    const mulchInst = new THREE.InstancedMesh(mulchGeo, mulchMat, mulchSpecs.length);
    mulchInst.name = 'OrchardTreeMulchRings';
    mulchInst.receiveShadow = !opts.isMobile;
    for (let i = 0; i < mulchSpecs.length; i++) {
      const s = mulchSpecs[i];
      const y = getOuterCountrysideY(s.x, s.z);
      buildSlopeNormal(s.x, s.z, tmpNormal);
      tmpTiltQ.setFromUnitVectors(up, tmpNormal);
      tmpYawQ.setFromAxisAngle(up, s.yawRad);
      tmpFinalQ.multiplyQuaternions(tmpTiltQ, tmpYawQ);
      tmpPos.set(s.x, y + 0.012, s.z);
      tmpScl.set(s.ringRadiusM, 1.0, s.ringRadiusM * s.ringEccentricity);
      tmpMat.compose(tmpPos, tmpFinalQ, tmpScl);
      mulchInst.setMatrixAt(i, tmpMat);
      tmpCol.setHSL(0.072 + rand() * 0.018, 0.36 + rand() * 0.1, 0.19 + rand() * 0.06);
      mulchInst.setColorAt(i, tmpCol);
    }
    mulchInst.instanceMatrix.needsUpdate = true;
    if (mulchInst.instanceColor) mulchInst.instanceColor.needsUpdate = true;
    treeBasesGroup.add(mulchInst);
  }

  // Wildflower & meadow grass tuft collars around apple tree trunks
  const tuftMatrices: THREE.Matrix4[] = [];
  const tuftColors: THREE.Color[] = [];
  const blossomMatrices: THREE.Matrix4[] = [];
  const blossomColors: THREE.Color[] = [];
  const fallenAppleMatrices: THREE.Matrix4[] = [];
  const fallenAppleColors: THREE.Color[] = [];

  for (const s of ORCHARD_TREE_BASE_SPECS) {
    // Grass/clover foliage tufts circling tree trunks
    const tCount = opts.isMobile ? Math.ceil(s.wildflowerTuftCount * 0.6) : s.wildflowerTuftCount;
    for (let ti = 0; ti < tCount; ti++) {
      const ang = (ti / Math.max(1, tCount)) * Math.PI * 2 + rand() * 0.7;
      const rad = 0.42 + rand() * (s.ringRadiusM + 0.32);
      const wx = s.x + Math.cos(ang) * rad;
      const wz = s.z + Math.sin(ang) * rad;
      const wy = getOuterCountrysideY(wx, wz);
      const sc = 0.68 + rand() * 0.56;
      tmpYawQ.setFromAxisAngle(up, rand() * Math.PI * 2);
      tmpPos.set(wx, wy + 0.05 * sc, wz);
      tmpScl.set(sc * 1.15, sc * 0.85, sc * 1.15);
      tuftMatrices.push(new THREE.Matrix4().compose(tmpPos, tmpYawQ, tmpScl));
      tuftColors.push(new THREE.Color().setHSL(0.26 + rand() * 0.05, 0.44 + rand() * 0.14, 0.24 + rand() * 0.10));

      if (s.style === 'wildflower-collar' && rand() < 0.78) {
        tmpPos.set(wx + (rand() - 0.5) * 0.14, wy + 0.16 * sc, wz + (rand() - 0.5) * 0.14);
        tmpScl.setScalar(0.75 + rand() * 0.45);
        blossomMatrices.push(new THREE.Matrix4().compose(tmpPos, tmpYawQ, tmpScl));
        const flowerRoll = rand();
        blossomColors.push(
          new THREE.Color(
            flowerRoll < 0.45 ? 0xf7f2d8 : flowerRoll < 0.78 ? 0xf2cf4a : 0xd992ba
          )
        );
      }
    }

    // Scattered windfall red, russet, and orchard-green apples beneath each tree
    const aCount = opts.isMobile ? Math.ceil(s.fallenAppleCount * 0.65) : s.fallenAppleCount;
    for (let ai = 0; ai < aCount; ai++) {
      const ang = rand() * Math.PI * 2;
      const rad = 0.55 + rand() * 1.85;
      const ax = s.x + Math.cos(ang) * rad;
      const az = s.z + Math.sin(ang) * rad;
      const ay = getOuterCountrysideY(ax, az);
      const asc = 0.85 + rand() * 0.35;
      tmpYawQ.setFromAxisAngle(up, rand() * Math.PI * 2);
      tmpPos.set(ax, ay + 0.044 * asc, az);
      tmpScl.set(asc, asc * 0.88, asc);
      fallenAppleMatrices.push(new THREE.Matrix4().compose(tmpPos, tmpYawQ, tmpScl));
      const roll = rand();
      fallenAppleColors.push(
        new THREE.Color(roll < 0.62 ? 0xb82824 : roll < 0.84 ? 0xd06a2c : 0x7da434)
      );
    }
  }

  if (tuftMatrices.length > 0) {
    const tuftGeo = trackGeo(new THREE.DodecahedronGeometry(0.18, 0));
    const tuftMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 }));
    const inst = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftMatrices.length);
    inst.name = 'OrchardTreeBaseTufts';
    for (let i = 0; i < tuftMatrices.length; i++) {
      inst.setMatrixAt(i, tuftMatrices[i]);
      inst.setColorAt(i, tuftColors[i]);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    treeBasesGroup.add(inst);
  }
  if (blossomMatrices.length > 0) {
    const blGeo = trackGeo(new THREE.OctahedronGeometry(0.055, 0));
    const blMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78 }));
    const inst = new THREE.InstancedMesh(blGeo, blMat, blossomMatrices.length);
    inst.name = 'OrchardTreeBaseWildflowers';
    for (let i = 0; i < blossomMatrices.length; i++) {
      inst.setMatrixAt(i, blossomMatrices[i]);
      inst.setColorAt(i, blossomColors[i]);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    treeBasesGroup.add(inst);
  }
  if (fallenAppleMatrices.length > 0) {
    const apGeo = trackGeo(new THREE.SphereGeometry(0.048, 7, 6));
    const apMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.36, metalness: 0.02 }));
    const inst = new THREE.InstancedMesh(apGeo, apMat, fallenAppleMatrices.length);
    inst.name = 'OrchardFallenApples';
    for (let i = 0; i < fallenAppleMatrices.length; i++) {
      inst.setMatrixAt(i, fallenAppleMatrices[i]);
      inst.setColorAt(i, fallenAppleColors[i]);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    treeBasesGroup.add(inst);
  }

  // ── 2. Composite Procedural Harvest Props (Wicker Baskets, Crates, Ladders, Handcart) ───────────
  const wickerMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9b7444, roughness: 0.90 }));
  const crateWoodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7e5f3d, roughness: 0.88 }));
  const ladderWoodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x8b6a46, roughness: 0.86 }));
  const ironRimMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b3d40, roughness: 0.55, metalness: 0.65 }));
  const appleRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb92622, roughness: 0.34 }));
  const appleGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7ca236, roughness: 0.36 }));

  const sharedAppleGeo = trackGeo(new THREE.SphereGeometry(0.046, 6, 5));
  const basketWallGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.17, 0.30, 12));
  const basketRimGeo = trackGeo(new THREE.TorusGeometry(0.238, 0.022, 6, 14));
  basketRimGeo.rotateX(Math.PI * 0.5);

  const buildBasket = (full: boolean): THREE.Group => {
    const g = new THREE.Group();
    const wall = new THREE.Mesh(basketWallGeo, wickerMat);
    wall.position.y = 0.15;
    wall.castShadow = !opts.isMobile;
    wall.receiveShadow = true;
    g.add(wall);
    const rim = new THREE.Mesh(basketRimGeo, wickerMat);
    rim.position.y = 0.30;
    g.add(rim);
    const layers = full ? 10 : 5;
    for (let i = 0; i < layers; i++) {
      const a = (i / layers) * Math.PI * 2 + i * 0.37;
      const r = i === 0 && full ? 0 : 0.085 + (i % 3) * 0.036;
      const ap = new THREE.Mesh(sharedAppleGeo, i % 4 === 0 ? appleGreenMat : appleRedMat);
      ap.position.set(Math.cos(a) * r, full ? 0.295 + (i === 0 ? 0.04 : 0.01) : 0.195, Math.sin(a) * r);
      g.add(ap);
    }
    return g;
  };

  const buildCrate = (): THREE.Group => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.34, 0.44)), crateWoodMat);
    body.position.y = 0.17;
    body.castShadow = !opts.isMobile;
    body.receiveShadow = true;
    g.add(body);
    // Corner posts
    const postGeo = trackGeo(new THREE.BoxGeometry(0.055, 0.36, 0.055));
    for (const sx of [-0.29, 0.29]) {
      for (const sz of [-0.20, 0.20]) {
        const post = new THREE.Mesh(postGeo, ladderWoodMat);
        post.position.set(sx, 0.18, sz);
        g.add(post);
      }
    }
    for (let i = 0; i < 12; i++) {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const ap = new THREE.Mesh(sharedAppleGeo, i % 5 === 0 ? appleGreenMat : appleRedMat);
      ap.position.set(-0.18 + col * 0.12, 0.355 + ((i * 7) % 3) * 0.014, -0.11 + row * 0.11);
      g.add(ap);
    }
    return g;
  };

  const buildLadder = (): THREE.Group => {
    const g = new THREE.Group();
    const pivot = new THREE.Group();
    // Tilt forward 16 deg so ladder leans into apple canopy boughs
    pivot.rotation.x = 0.28;
    const railGeo = trackGeo(new THREE.CylinderGeometry(0.028, 0.034, 2.75, 6));
    for (const sx of [-0.22, 0.22]) {
      const rail = new THREE.Mesh(railGeo, ladderWoodMat);
      rail.position.set(sx, 1.36, 0);
      rail.castShadow = !opts.isMobile;
      pivot.add(rail);
    }
    const rungGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 6));
    rungGeo.rotateZ(Math.PI * 0.5);
    for (let ri = 0; ri < 8; ri++) {
      const rung = new THREE.Mesh(rungGeo, ladderWoodMat);
      rung.position.set(0, 0.30 + ri * 0.30, 0);
      pivot.add(rung);
    }
    g.add(pivot);
    return g;
  };

  const buildHandcart = (): THREE.Group => {
    const g = new THREE.Group();
    // Bed frame
    const bed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.06, 0.12, 1.48)), crateWoodMat);
    bed.position.y = 0.54;
    bed.castShadow = !opts.isMobile;
    bed.receiveShadow = true;
    g.add(bed);
    // Side rails
    const sideGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.28, 1.48));
    for (const sx of [-0.50, 0.50]) {
      const side = new THREE.Mesh(sideGeo, ladderWoodMat);
      side.position.set(sx, 0.72, 0);
      side.castShadow = !opts.isMobile;
      g.add(side);
    }
    // Pull shafts
    const shaftGeo = trackGeo(new THREE.CylinderGeometry(0.028, 0.032, 0.92, 6));
    shaftGeo.rotateX(Math.PI * 0.5);
    for (const sx of [-0.34, 0.34]) {
      const shaft = new THREE.Mesh(shaftGeo, ladderWoodMat);
      shaft.position.set(sx, 0.56, 1.16);
      g.add(shaft);
    }
    // Support legs under front shafts
    const legGeo = trackGeo(new THREE.BoxGeometry(0.055, 0.52, 0.055));
    for (const sx of [-0.34, 0.34]) {
      const leg = new THREE.Mesh(legGeo, ladderWoodMat);
      leg.position.set(sx, 0.26, 0.62);
      g.add(leg);
    }
    // Two iron-rimmed timber spoked wheels
    const wheelRimGeo = trackGeo(new THREE.TorusGeometry(0.42, 0.034, 7, 16));
    wheelRimGeo.rotateY(Math.PI * 0.5);
    const spokeGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.80, 5));
    for (const sx of [-0.58, 0.58]) {
      const wheel = new THREE.Group();
      wheel.position.set(sx, 0.42, -0.14);
      const rim = new THREE.Mesh(wheelRimGeo, ironRimMat);
      rim.castShadow = !opts.isMobile;
      wheel.add(rim);
      for (let sp = 0; sp < 4; sp++) {
        const spoke = new THREE.Mesh(spokeGeo, ladderWoodMat);
        spoke.rotation.x = (sp / 4) * Math.PI;
        wheel.add(spoke);
      }
      g.add(wheel);
    }
    // Two apple crates loaded neatly on the handcart bed
    const c1 = buildCrate();
    c1.position.set(0, 0.60, -0.32);
    const c2 = buildCrate();
    c2.position.set(0, 0.60, 0.24);
    c2.rotation.y = 0.08;
    g.add(c1, c2);
    return g;
  };

  for (const p of ORCHARD_HARVEST_PROP_PLACEMENTS) {
    if (p.kind === 'FallenApplesCluster') continue; // already covered by instanced windfall apples above
    const mesh =
      p.kind === 'WickerBasketFull'
        ? buildBasket(true)
        : p.kind === 'WickerBasketHalf'
          ? buildBasket(false)
          : p.kind === 'WoodenAppleCrate'
            ? buildCrate()
            : p.kind === 'OrchardLadder'
              ? buildLadder()
              : buildHandcart();
    const py = getOuterCountrysideY(p.x, p.z);
    buildSlopeNormal(p.x, p.z, tmpNormal);
    tmpTiltQ.setFromUnitVectors(up, tmpNormal);
    tmpYawQ.setFromAxisAngle(up, p.yawRad);
    mesh.position.set(p.x, py, p.z);
    mesh.quaternion.multiplyQuaternions(tmpTiltQ, tmpYawQ);
    mesh.scale.setScalar(p.scale);
    proceduralPropsGroup.add(mesh);
  }

  // ── 3. Composite Articulated Cotswold Orchard Workers ───────────────────────────────────────────
  const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdab092, roughness: 0.78 }));
  const bootMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.88 }));
  const trouserMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4b4338, roughness: 0.90 }));

  const proceduralWorkers: ProceduralWorkerRig[] = ORCHARD_WORKER_ROUTES.map((route) => {
    const rig = createProceduralOrchardWorker(route, {
      skinMat,
      bootMat,
      trouserMat,
      wickerMat,
      appleRedMat,
      trackGeo,
      trackMat,
    });
    proceduralWorkersGroup.add(rig.root);
    return rig;
  });

  // ── 4. Drop-In Hero GLB Loaders (`OrchardHarvestProps.glb` & `OrchardWorkers.glb`) ──────────────
  const heroWorkers: HeroGlbWorkerRig[] = [];
  const heroSourceScenes: THREE.Object3D[] = [];
  let loadStarted = false;
  let loadGen = 0;
  let disposed = false;
  let lastTimeSec: number | null = null;
  const tmpRollQ = new THREE.Quaternion();
  const zAxis = new THREE.Vector3(0, 0, 1);

  const disposeObjectResources = (rootObj: THREE.Object3D) => {
    const seenGeos = new Set<THREE.BufferGeometry>();
    const seenMats = new Set<THREE.Material>();
    const seenTexs = new Set<THREE.Texture>();
    rootObj.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      if (m.geometry && !seenGeos.has(m.geometry)) {
        seenGeos.add(m.geometry);
        m.geometry.dispose();
      }
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const mat of mats) {
        if (!mat || seenMats.has(mat)) continue;
        seenMats.add(mat);
        const std = mat as THREE.MeshStandardMaterial;
        for (const tex of [std.map, std.normalMap, std.roughnessMap, std.metalnessMap, std.aoMap, std.emissiveMap]) {
          if (tex && !seenTexs.has(tex)) {
            seenTexs.add(tex);
            disposeTextureAndImage(tex);
          }
        }
        mat.dispose();
      }
    });
  };

  const releaseHeroResources = () => {
    loadGen += 1;
    loadStarted = false;
    opts.glbQueue.cancelPending(
      (url) => url.includes('OrchardHarvestProps.glb') || url.includes('OrchardWorkers.glb')
    );
    for (const hw of heroWorkers) {
      hw.mixer.stopAllAction();
      hw.mixer.uncacheRoot(hw.root);
    }
    heroWorkers.length = 0;
    heroPropsGroup.clear();
    heroWorkersGroup.clear();
    for (const src of heroSourceScenes) {
      disposeObjectResources(src);
    }
    heroSourceScenes.length = 0;
    proceduralPropsGroup.visible = true;
    proceduralWorkersGroup.visible = true;
  };

  const startLoading = () => {
    if (loadStarted || disposed || opts.lowPoly) return;
    loadStarted = true;
    const gen = ++loadGen;
    const budgetOpts: GlbTextureBudgetOptions = {
      maxAnisotropy: opts.maxAnisotropy,
      maxColorSize: opts.colorTexCap ?? (opts.isMobile ? 512 : 1024),
      maxDetailSize: opts.detailTexCap ?? 512,
      disableMipmaps: opts.disableMipmaps ?? false,
    };

    if (ORCHARD_HERO_ASSETS_INSTALLED.harvestPropsGlb) {
      void opts.glbQueue
        .load(`${opts.courtyardBasePath}OrchardHarvestProps.glb`, 14)
        .then((gltf) => {
          if (!gltf) return;
          if (disposed || gen !== loadGen) {
            disposeObjectResources(gltf.scene);
            return;
          }
          applyGlbTextureBudget(gltf.scene, budgetOpts);
          heroSourceScenes.push(gltf.scene);
          const templates = new Map<OrchardHarvestPropKind, THREE.Object3D>();
          const kinds: OrchardHarvestPropKind[] = [
            'WickerBasketFull',
            'WickerBasketHalf',
            'WoodenAppleCrate',
            'OrchardLadder',
            'FallenApplesCluster',
            'OrchardHandcart',
          ];
          for (const k of kinds) {
            const node = gltf.scene.getObjectByName(k);
            if (node) templates.set(k, node);
          }
          if (templates.size > 0) {
            for (const p of ORCHARD_HARVEST_PROP_PLACEMENTS) {
              const tpl = templates.get(p.kind);
              if (!tpl) continue;
              const clone = tpl.clone(true);
              if (p.kind === 'OrchardLadder') {
                // Ladder is pre-inclined 16° toward local -Z; keep vertical lean into the apple bough
                // while rolling gently across local X so BOTH left & right rails plant cleanly at grade!
                const halfFoot = 0.34 * p.scale;
                const cosY = Math.cos(p.yawRad);
                const sinY = Math.sin(p.yawRad);
                const yL = getOuterCountrysideY(p.x - cosY * halfFoot, p.z + sinY * halfFoot);
                const yR = getOuterCountrysideY(p.x + cosY * halfFoot, p.z - sinY * halfFoot);
                const footMidY = (yL + yR) * 0.5 - 0.005;
                const lateralRoll = Math.atan2(yR - yL, halfFoot * 2);
                tmpYawQ.setFromAxisAngle(up, p.yawRad);
                tmpRollQ.setFromAxisAngle(zAxis, lateralRoll);
                clone.position.set(p.x, footMidY, p.z);
                clone.quaternion.multiplyQuaternions(tmpYawQ, tmpRollQ);
              } else {
                const py = getOuterCountrysideY(p.x, p.z);
                buildSlopeNormal(p.x, p.z, tmpNormal);
                tmpTiltQ.setFromUnitVectors(up, tmpNormal);
                tmpYawQ.setFromAxisAngle(up, p.yawRad);
                clone.position.set(p.x, py, p.z);
                clone.quaternion.multiplyQuaternions(tmpTiltQ, tmpYawQ);
              }
              clone.scale.setScalar(p.scale);
              clone.traverse((o) => {
                if ((o as THREE.Mesh).isMesh) {
                  const m = o as THREE.Mesh;
                  m.castShadow = !opts.isMobile;
                  m.receiveShadow = true;
                }
              });
              heroPropsGroup.add(clone);
            }
            proceduralPropsGroup.visible = false;
            opts.onLoaded?.();
          }
        })
        .catch(() => {
          // Keep procedural props fallback silently
        });
    }

    if (ORCHARD_HERO_ASSETS_INSTALLED.workersGlb) {
      void opts.glbQueue
        .load(`${opts.courtyardBasePath}OrchardWorkers.glb`, 15)
        .then((gltf) => {
          if (!gltf) return;
          if (disposed || gen !== loadGen) {
            disposeObjectResources(gltf.scene);
            return;
          }
          applyGlbTextureBudget(gltf.scene, budgetOpts);
          heroSourceScenes.push(gltf.scene);
          const womanTpl = gltf.scene.getObjectByName('OrchardPickerWoman');
          const manTpl = gltf.scene.getObjectByName('OrchardPickerMan');
          if (!womanTpl && !manTpl) return;

          // Bind ONLY clips matching each actor's exact bone prefix (`OrchardPickerWoman_*` vs `OrchardPickerMan_*`)!
          const findActorClip = (actorPrefix: string, suffix: string): THREE.AnimationClip | null => {
            const exact = `${actorPrefix}_${suffix}`.toLowerCase();
            const exactHit = gltf.animations.find((c) => c.name.toLowerCase() === exact);
            if (exactHit) return exactHit;
            const pref = `${actorPrefix}_`.toLowerCase();
            const suff = suffix.toLowerCase();
            return (
              gltf.animations.find((c) => {
                const nm = c.name.toLowerCase();
                return nm.startsWith(pref) && nm.includes(suff);
              }) ?? null
            );
          };

          const buildClipsForActor = (actorPrefix: string) => ({
            walk: findActorClip(actorPrefix, 'WalkCarryBasket'),
            'reach-pick': findActorClip(actorPrefix, 'ReachPickApple'),
            'bend-fill': findActorClip(actorPrefix, 'BendFillBasket'),
            'idle-inspect': findActorClip(actorPrefix, 'IdleInspectHarvest'),
          });
          const womanClips = buildClipsForActor('OrchardPickerWoman');
          const manClips = buildClipsForActor('OrchardPickerMan');

          for (const route of ORCHARD_WORKER_ROUTES) {
            const useWoman = route.variant === 'woman' ? Boolean(womanTpl) : !manTpl;
            const tpl = useWoman ? womanTpl : manTpl;
            const clips = useWoman ? womanClips : manClips;
            const baseWalkSpeedMps = ORCHARD_WORKER_MANIFEST_WALK_SPEED_MPS[useWoman ? 'woman' : 'man'];
            if (!tpl) continue;

            const cloned = cloneSkinned(tpl);
            const holder = new THREE.Group();
            holder.name = `HeroOrchardWorker_${route.id}`;
            holder.scale.setScalar(route.heightScale);
            cloned.position.set(0, 0, 0);
            cloned.traverse((o) => {
              if ((o as THREE.Mesh).isMesh) {
                const m = o as THREE.Mesh;
                m.castShadow = !opts.isMobile;
                m.receiveShadow = true;
                // Animated reach/bend poses extend well beyond rest AABB; keep always unculled (5 actors total)
                m.frustumCulled = false;
              }
            });
            holder.add(cloned);
            heroWorkersGroup.add(holder);

            const mixer = new THREE.AnimationMixer(cloned);
            const actions: Partial<Record<OrchardWorkerAction, THREE.AnimationAction>> = {};
            const walkTimeScale = route.walkSpeedMps / Math.max(0.1, baseWalkSpeedMps * route.heightScale);
            if (clips.walk) {
              const a = mixer.clipAction(clips.walk);
              a.setLoop(THREE.LoopRepeat, Infinity);
              a.setEffectiveTimeScale(walkTimeScale);
              actions.walk = a;
            }
            if (clips['reach-pick']) {
              const a = mixer.clipAction(clips['reach-pick']);
              a.setLoop(THREE.LoopRepeat, Infinity);
              actions['reach-pick'] = a;
            }
            if (clips['bend-fill']) {
              const a = mixer.clipAction(clips['bend-fill']);
              a.setLoop(THREE.LoopRepeat, Infinity);
              actions['bend-fill'] = a;
            }
            if (clips['idle-inspect']) {
              const a = mixer.clipAction(clips['idle-inspect']);
              a.setLoop(THREE.LoopRepeat, Infinity);
              actions['idle-inspect'] = a;
            }

            // Initialize pose immediately so GPU pre-warmer & first visible frame see planted ground stance!
            sampleOrchardWorkerState(route, lastTimeSec ?? 0, scratchPose);
            holder.position.set(
              scratchPose.x,
              getOuterCountrysideY(scratchPose.x, scratchPose.z),
              scratchPose.z
            );
            holder.rotation.y = scratchPose.yawRad;
            const initAction = actions[scratchPose.action] ?? actions['idle-inspect'] ?? actions.walk;
            if (initAction) {
              initAction.reset().play();
              mixer.update(0);
            }

            heroWorkers.push({
              root: holder,
              mixer,
              actions,
              walkTimeScale,
              currentAction: scratchPose.action,
              currentYawRad: scratchPose.yawRad,
              route,
            });
          }

          if (heroWorkers.length > 0) {
            proceduralWorkersGroup.visible = false;
            opts.onLoaded?.();
          }
        })
        .catch(() => {
          // Keep procedural articulated workers silently
        });
    }
  };

  // Scratch pose state — zero per-frame allocations!
  const scratchPose: OrchardWorkerPoseState = {
    x: 0,
    z: 0,
    yawRad: 0,
    action: 'idle-inspect',
    actionPhase01: 0,
    walkCycleRad: 0,
    carryBasket: false,
  };

  const update = (timeSec: number, reducedMotion: boolean) => {
    const dt = lastTimeSec === null ? 0 : Math.min(0.1, Math.max(0, timeSec - lastTimeSec));
    lastTimeSec = timeSec;
    const t = reducedMotion ? 0 : timeSec;

    if (heroWorkers.length > 0) {
      const turnAlpha = reducedMotion || dt <= 0 ? 1 : 1 - Math.exp(-8.5 * dt);
      for (let i = 0; i < heroWorkers.length; i++) {
        const hw = heroWorkers[i];
        sampleOrchardWorkerState(hw.route, t, scratchPose);
        const y = getOuterCountrysideY(scratchPose.x, scratchPose.z);
        hw.root.position.set(scratchPose.x, y, scratchPose.z);
        hw.currentYawRad =
          hw.currentYawRad === null
            ? scratchPose.yawRad
            : lerpAngleShortest(hw.currentYawRad, scratchPose.yawRad, turnAlpha);
        hw.root.rotation.y = hw.currentYawRad;
        if (hw.currentAction !== scratchPose.action) {
          const prev = hw.currentAction ? hw.actions[hw.currentAction] : undefined;
          const next = hw.actions[scratchPose.action] ?? hw.actions['idle-inspect'];
          if (next) {
            if (scratchPose.action === 'walk') {
              next.setEffectiveTimeScale(hw.walkTimeScale);
            }
            next.enabled = true;
            next.reset();
            if (prev && prev !== next) {
              next.crossFadeFrom(prev, 0.24, false).play();
            } else {
              next.play();
            }
          } else if (prev) {
            prev.fadeOut(0.24);
          }
          hw.currentAction = scratchPose.action;
        }
        if (!reducedMotion && dt > 0) hw.mixer.update(dt);
      }
      return;
    }

    // Animate procedural articulated Cotswold orchard workers
    for (let i = 0; i < proceduralWorkers.length; i++) {
      const w = proceduralWorkers[i];
      sampleOrchardWorkerState(w.route, t, scratchPose);
      const y = getOuterCountrysideY(scratchPose.x, scratchPose.z);
      w.root.position.set(scratchPose.x, y, scratchPose.z);
      w.root.rotation.y = scratchPose.yawRad;
      w.carriedBasket.visible = scratchPose.carryBasket;

      if (scratchPose.action === 'walk') {
        const stride = Math.sin(scratchPose.walkCycleRad);
        w.leftLeg.rotation.x = stride * 0.42;
        w.rightLeg.rotation.x = -stride * 0.42;
        w.torso.rotation.x = 0.06;
        w.torso.position.y = 0.82 + Math.abs(Math.cos(scratchPose.walkCycleRad)) * 0.025;
        // Both arms forward holding wicker basket steadily
        w.leftArm.rotation.set(-0.78, 0, 0.14);
        w.rightArm.rotation.set(-0.78, 0, -0.14);
        w.head.rotation.set(0.04, Math.sin(scratchPose.walkCycleRad * 0.5) * 0.08, 0);
      } else if (scratchPose.action === 'reach-pick') {
        const pickWave = Math.sin(scratchPose.actionPhase01 * Math.PI * 6.0);
        const reachAlt = Math.sin(scratchPose.actionPhase01 * Math.PI * 3.0);
        w.leftLeg.rotation.x = 0.05;
        w.rightLeg.rotation.x = -0.05;
        w.torso.rotation.x = -0.08;
        w.torso.position.y = 0.82;
        w.rightArm.rotation.set(-2.35 + pickWave * 0.28, 0, -0.18);
        w.leftArm.rotation.set(-1.35 + reachAlt * 0.42, 0, 0.16);
        w.head.rotation.set(-0.34, pickWave * 0.14, 0);
      } else if (scratchPose.action === 'bend-fill') {
        const bend = Math.sin(scratchPose.actionPhase01 * Math.PI);
        w.leftLeg.rotation.x = -bend * 0.18;
        w.rightLeg.rotation.x = bend * 0.12;
        w.torso.rotation.x = 0.12 + bend * 0.56;
        w.torso.position.y = 0.82 - bend * 0.06;
        w.leftArm.rotation.set(-0.62 - bend * 0.35, 0, 0.15);
        w.rightArm.rotation.set(-0.62 - bend * 0.35, 0, -0.15);
        w.head.rotation.set(0.24, 0, 0);
      } else {
        const breathe = Math.sin(t * 1.4 + i);
        w.leftLeg.rotation.x = 0;
        w.rightLeg.rotation.x = 0;
        w.torso.rotation.x = 0.02;
        w.torso.position.y = 0.82;
        w.leftArm.rotation.set(-0.18, 0, 0.08);
        w.rightArm.rotation.set(-0.42 + breathe * 0.12, 0, -0.10);
        w.head.rotation.set(-0.08, Math.sin(t * 0.7 + i * 2.1) * 0.32, 0);
      }
    }
  };

  // Position all workers cleanly on initial frame before first rAF tick
  update(0, true);

  const unload = () => {
    if (disposed) return;
    releaseHeroResources();
  };

  const dispose = () => {
    disposed = true;
    releaseHeroResources();
    for (const g of trackedGeos) g.dispose();
    for (const m of trackedMats) m.dispose();
    for (const t of trackedTexs) t.dispose();
    trackedGeos.length = 0;
    trackedMats.length = 0;
    trackedTexs.length = 0;
  };

  return { group, startLoading, unload, update, dispose };
}
