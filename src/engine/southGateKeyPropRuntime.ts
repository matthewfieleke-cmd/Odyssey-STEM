/**
 * Actor-Scoped Three.js Prop Runtime for `SouthGateKey.glb` & `BeltKeeper.glb`.
 *
 * Mounts one single physical brass key and one leather belt keeper per active Odysseus actor
 * without modifying any of the three pinned base Odysseus GLB rigs:
 *   • `BeltKeySocket` mounted under `Spine` (identical 118-node hierarchy on Desktop, Mobile & Fire TV Lite).
 *   • `KeyGripSocket` mounted under `LeftHand` for Accept / Draw / Stow / Unlock contact handoffs.
 *   • Hides both key & keeper cleanly as a pair whenever `JumpingJacks` detaches `OdysseusOuterTunic`.
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { SOUTH_GATE_KEY_PROP_SPEC } from './southGateKeyMath';

export type SouthGateKeyAnchorName = 'KeyGrip' | 'BeltSeat' | 'LockTip';

export interface MountedSouthGateKeyKit {
  readonly key: THREE.Object3D;
  readonly keeper: THREE.Object3D;
  readonly beltSocket: THREE.Group;
  readonly leftGripSocket: THREE.Group;
  accept: (gripSocket?: THREE.Object3D) => void;
  stow: () => void;
  draw: (gripSocket?: THREE.Object3D) => void;
  insert: (movingLockTip: THREE.Object3D) => void;
  withdraw: (gripSocket?: THREE.Object3D) => void;
  /** Restores steady-state stowed belt visibility (earned && !presentationPending) or hidden if unowned. */
  restore: (showStowedOnBelt: boolean) => void;
  /** Hides both key & keeper cleanly as a pair while `JumpingJacks` removes the outer tunic. */
  setHiddenForTunicRemoval: (tunicRemoved: boolean) => void;
  detach: () => void;
}

/**
 * Mounts one actor-specific instance of `SouthGateKey` and `BeltKeeper` onto `actorRoot`.
 * Never mutates shared cached scenes — pass freshly cloned or dedicated loaded scenes per actor.
 */
export function mountSouthGateKeyOnActor(opts: {
  readonly actor: THREE.Object3D;
  readonly keyScene: THREE.Object3D;
  readonly keeperScene: THREE.Object3D;
  readonly beltSocket?: THREE.Group;
  readonly leftGripSocket?: THREE.Group;
}): MountedSouthGateKeyKit {
  const { actor, keyScene, keeperScene } = opts;
  const key = keyScene.getObjectByName('SouthGateKey');
  const keeper = keeperScene.getObjectByName('BeltKeeper');
  const spine = actor.getObjectByName('Spine');
  const leftHand = actor.getObjectByName('LeftHand');

  if (!key || !keeper || (!opts.beltSocket && !spine)) {
    throw new Error('SouthGateKey, BeltKeeper, or actor Spine bone missing');
  }

  const ownedBeltSocket = !opts.beltSocket;
  const beltSocket = opts.beltSocket ?? new THREE.Group();
  if (ownedBeltSocket) {
    const existing = actor.getObjectByName('BeltKeySocket');
    if (existing) existing.removeFromParent();
    beltSocket.name = 'BeltKeySocket';
    const spec = SOUTH_GATE_KEY_PROP_SPEC.beltKeySocketUnderSpine;
    beltSocket.position.set(spec.position[0], spec.position[1], spec.position[2]);
    beltSocket.quaternion
      .set(
        spec.quaternionBase[0],
        spec.quaternionBase[1],
        spec.quaternionBase[2],
        spec.quaternionBase[3]
      )
      .normalize();
    beltSocket.rotateZ(spec.cantZRad);
    spine!.add(beltSocket);
  }

  const ownedGripSocket = !opts.leftGripSocket;
  const leftGripSocket = opts.leftGripSocket ?? new THREE.Group();
  if (ownedGripSocket && leftHand) {
    const existingGrip = actor.getObjectByName('KeyGripSocket');
    if (existingGrip) existingGrip.removeFromParent();
    leftGripSocket.name = 'KeyGripSocket';
    const gSpec = SOUTH_GATE_KEY_PROP_SPEC.leftHandKeyGripSocket;
    leftGripSocket.position.set(gSpec.position[0], gSpec.position[1], gSpec.position[2]);
    leftGripSocket.rotation.set(gSpec.eulerXYZ[0], gSpec.eulerXYZ[1], gSpec.eulerXYZ[2]);
    leftHand.add(leftGripSocket);
  }

  const anchors: Record<SouthGateKeyAnchorName, THREE.Vector3> = {
    KeyGrip: new THREE.Vector3(0, SOUTH_GATE_KEY_PROP_SPEC.anchorsLocalY.KeyGrip, 0),
    BeltSeat: new THREE.Vector3(0, SOUTH_GATE_KEY_PROP_SPEC.anchorsLocalY.BeltSeat, 0),
    LockTip: new THREE.Vector3(0, SOUTH_GATE_KEY_PROP_SPEC.anchorsLocalY.LockTip, 0),
  };
  for (const name of ['KeyGrip', 'BeltSeat', 'LockTip'] as const) {
    const marker: THREE.Object3D | undefined = key.getObjectByName(name);
    if (!marker || marker.parent !== key) {
      throw new Error(`SouthGateKey missing direct anchor child "${name}"`);
    }
    anchors[name].copy(marker.position);
  }

  beltSocket.add(keeper);
  keeper.position.set(0, 0, 0);
  keeper.quaternion.identity();
  keeper.scale.setScalar(1);

  let logicalVisible = false;
  let hiddenForTunicRemoval = false;

  const syncVisibility = () => {
    const show = logicalVisible && !hiddenForTunicRemoval;
    key.visible = show;
    keeper.visible = show;
  };
  syncVisibility();

  const dock = (socket: THREE.Object3D, marker: SouthGateKeyAnchorName) => {
    socket.add(key);
    key.position.copy(anchors[marker]).negate();
    key.quaternion.identity();
    key.scale.setScalar(1);
    logicalVisible = true;
    syncVisibility();
    key.updateWorldMatrix(true, true);
  };

  return {
    key,
    keeper,
    beltSocket,
    leftGripSocket,
    accept: (gripSocket = leftGripSocket) => dock(gripSocket, 'KeyGrip'),
    stow: () => dock(beltSocket, 'BeltSeat'),
    draw: (gripSocket = leftGripSocket) => dock(gripSocket, 'KeyGrip'),
    insert: (movingLockTip) => dock(movingLockTip, 'LockTip'),
    withdraw: (gripSocket = leftGripSocket) => dock(gripSocket, 'KeyGrip'),
    restore: (showStowedOnBelt) => {
      if (showStowedOnBelt) {
        dock(beltSocket, 'BeltSeat');
      } else {
        logicalVisible = false;
        syncVisibility();
        key.removeFromParent();
      }
    },
    setHiddenForTunicRemoval: (tunicRemoved) => {
      if (hiddenForTunicRemoval === tunicRemoved) return;
      hiddenForTunicRemoval = tunicRemoved;
      syncVisibility();
    },
    detach: () => {
      key.removeFromParent();
      keeper.removeFromParent();
      if (ownedBeltSocket) beltSocket.removeFromParent();
      if (ownedGripSocket) leftGripSocket.removeFromParent();
      keyScene.add(key);
      keeperScene.add(keeper);
      key.position.set(0, 0, 0);
      key.quaternion.identity();
      key.scale.setScalar(1);
      key.visible = true;
      keeper.visible = true;
    },
  };
}

/**
 * Loads fresh actor-owned instances of `SouthGateKey.glb` and `BeltKeeper.glb` via Three.js `GLTFLoader`.
 */
export async function loadSouthGateKeyPropScenes(
  baseUrl = './'
): Promise<{ keyScene: THREE.Group; keeperScene: THREE.Group }> {
  const prefix = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const loader = new GLTFLoader();
  const [keyGltf, keeperGltf] = await Promise.all([
    loader.loadAsync(`${prefix}${SOUTH_GATE_KEY_PROP_SPEC.keyModelRelPath}`),
    loader.loadAsync(`${prefix}${SOUTH_GATE_KEY_PROP_SPEC.keeperModelRelPath}`),
  ]);
  return { keyScene: keyGltf.scene, keeperScene: keeperGltf.scene };
}
