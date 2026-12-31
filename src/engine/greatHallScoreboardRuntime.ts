/**
 * Great Hall Progress Scoreboard 3D Cabinet Runtime & Dynamic Canvas Painter.
 *
 * Mounts `public/assets/models/hall/GreatHallScoreboard.glb` (`2.20 × 2.60 × 0.28 m`,
 * 7,697 tris, 4 opaque PBR materials) at identity onto `GreatHallScoreboardBayAnchor`
 * (`world (4.30, 0, 3.525)` facing `-Z`):
 *   • At rest: shows the sculpted antique-brass `IdleCrest` over `BottleGreenVelvet`.
 *   • When Odysseus stands on the main floor within 0.50m of `(4.30, 1.45)`, facing within 45°
 *     with an unobstructed ray (`canReadGreatHallScoreboard === true`):
 *       - hides `IdleCrest`
 *       - swaps ONLY `DisplaySurface.material` to an unlit sRGB `CanvasTexture`
 *         (`1024 × 512` on Desktop/Mobile, `512 × 256` on Fire TV Lite)
 *       - repaints strictly on entry, subject selection, or progress revision change!
 */

import * as THREE from 'three';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { getSubjectById } from '../data/subjects';
import { getSubjectSubtopics } from '../data/subjectCatalog';
import {
  applyGlbTextureBudget,
  disposeTextureAndImage,
  type SequentialGlbLoaderQueue,
} from './glbTextureBudget';
import {
  CATHEDRAL_KEY_SUBJECT_IDS,
  assessSouthGateKeyEligibility,
  canReadGreatHallScoreboard,
  type SouthGateKeyEligibility,
} from './southGateKeyMath';
import type { SubjectId, UserProgress } from '../types/curriculum';

export const GREAT_HALL_SCOREBOARD_MODEL_REL_PATH = 'hall/GreatHallScoreboard.glb';

export interface ScoreboardSubtopicRow {
  readonly id: string;
  readonly title: string;
  readonly done: number;
  readonly total: number;
  readonly complete: boolean;
  readonly lessons: readonly {
    readonly id: string;
    readonly title: string;
    readonly completed: boolean;
  }[];
}

export interface ScoreboardSubjectSummary {
  readonly id: SubjectId;
  readonly name: string;
  readonly shortName: string;
  readonly subtopicsDone: number;
  readonly subtopicsTotal: number;
  readonly lessonsDone: number;
  readonly lessonsTotal: number;
  readonly complete: boolean;
  readonly represented: boolean;
  readonly subtopics: readonly ScoreboardSubtopicRow[];
}

export type ScoreboardKeyStatus = 'locked' | 'pending' | 'stowed' | 'open';

export interface GreatHallScoreboardViewModel {
  readonly subjects: readonly ScoreboardSubjectSummary[];
  readonly totalLessonsDone: number;
  readonly totalLessons: number;
  readonly totalSubtopicsDone: number;
  readonly totalSubtopics: number;
  readonly representedSubjectCount: number;
  readonly fullSubjectCount: number;
  readonly bestSubjectName: string;
  readonly bestSubjectPct: number;
  readonly eligibility: SouthGateKeyEligibility;
  readonly keyStatus: ScoreboardKeyStatus;
}

/**
 * Builds the authoritative 8-Subject cathedral progress view-model directly from the live
 * curriculum catalogue and strict boolean lesson completion records.
 */
export function buildGreatHallScoreboardViewModel(progress: UserProgress): GreatHallScoreboardViewModel {
  const eligibility = assessSouthGateKeyEligibility(
    CATHEDRAL_KEY_SUBJECT_IDS,
    getSubjectSubtopics,
    progress
  );

  let totalLessonsDone = 0;
  let totalLessons = 0;
  let totalSubtopicsDone = 0;
  let totalSubtopics = 0;
  let representedSubjectCount = 0;
  let fullSubjectCount = 0;
  let bestSubjectName = 'Mathematics';
  let bestSubjectPct = -1;

  const subjects: ScoreboardSubjectSummary[] = CATHEDRAL_KEY_SUBJECT_IDS.map((id, idx) => {
    const meta = getSubjectById(id);
    const catalogSubs = getSubjectSubtopics(id);
    const eligSub = eligibility.subjects[idx];

    const subtopics: ScoreboardSubtopicRow[] = catalogSubs.map((sub) => {
      const lessons = sub.lessons.map((l) => ({
        id: l.id,
        title: l.title,
        completed: progress.lessons[l.id]?.completed === true,
      }));
      const done = lessons.filter((l) => l.completed).length;
      const total = lessons.length;
      return {
        id: sub.id,
        title: sub.title,
        done,
        total,
        complete: total > 0 && done === total,
        lessons,
      };
    });

    const subtopicsDone = subtopics.filter((s) => s.complete).length;
    const subtopicsTotal = subtopics.length;
    const lessonsDone = subtopics.reduce((acc, s) => acc + s.done, 0);
    const lessonsTotal = subtopics.reduce((acc, s) => acc + s.total, 0);
    const complete = eligSub?.complete === true;
    const represented = eligSub?.represented === true;
    const pct = lessonsTotal > 0 ? Math.round((lessonsDone / lessonsTotal) * 100) : 0;

    totalLessonsDone += lessonsDone;
    totalLessons += lessonsTotal;
    totalSubtopicsDone += subtopicsDone;
    totalSubtopics += subtopicsTotal;
    if (represented) representedSubjectCount++;
    if (complete) fullSubjectCount++;
    if (pct > bestSubjectPct) {
      bestSubjectPct = pct;
      bestSubjectName = meta?.name ?? id;
    }

    return {
      id,
      name: meta?.name ?? id,
      shortName: meta?.shortName ?? meta?.name ?? id,
      subtopicsDone,
      subtopicsTotal,
      lessonsDone,
      lessonsTotal,
      complete,
      represented,
      subtopics,
    };
  });

  const keyStatus: ScoreboardKeyStatus =
    progress.southGateOpen === true
      ? 'open'
      : progress.keyEarned === true
        ? progress.keyPresentationPending === true
          ? 'pending'
          : 'stowed'
        : 'locked';

  return {
    subjects,
    totalLessonsDone,
    totalLessons,
    totalSubtopicsDone,
    totalSubtopics,
    representedSubjectCount,
    fullSubjectCount,
    bestSubjectName,
    bestSubjectPct: Math.max(0, bestSubjectPct),
    eligibility,
    keyStatus,
  };
}

/**
 * Renders the crisp cathedral emerald-velvet & antique-gold progress summary onto the 2:1
 * `DisplaySurface` canvas (`1024 × 512` or `512 × 256` on Fire TV Lite).
 */
export function paintGreatHallScoreboardCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  model: GreatHallScoreboardViewModel,
  selectedSubjectId: SubjectId | null = null
): void {
  const s = width / 1024;
  ctx.fillStyle = '#0B2523';
  ctx.fillRect(0, 0, width, height);

  // Subtle gilded double inner frame matching the English oak & antique brass cabinet trim
  ctx.strokeStyle = 'rgba(226, 185, 99, 0.55)';
  ctx.lineWidth = Math.max(1.5, 2.5 * s);
  ctx.strokeRect(18 * s, 18 * s, width - 36 * s, height - 36 * s);
  ctx.strokeStyle = 'rgba(226, 185, 99, 0.22)';
  ctx.lineWidth = Math.max(1, 1.2 * s);
  ctx.strokeRect(26 * s, 26 * s, width - 52 * s, height - 52 * s);

  const selected = selectedSubjectId
    ? model.subjects.find((sub) => sub.id === selectedSubjectId) ?? null
    : null;

  // Header eyebrow + title
  ctx.fillStyle = '#D9B160';
  ctx.font = `600 ${Math.round(18 * s)}px system-ui, -apple-system, sans-serif`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText('MY PROGRESS · GREAT HALL LEDGER', 52 * s, 44 * s);

  ctx.fillStyle = '#F7F1E1';
  ctx.font = `700 ${Math.round(40 * s)}px Georgia, "Times New Roman", serif`;
  ctx.fillText(selected ? selected.name : 'The Eight Chambers', 52 * s, 72 * s);

  // Right-aligned key / summary pill text
  ctx.textAlign = 'right';
  ctx.font = `600 ${Math.round(20 * s)}px system-ui, -apple-system, sans-serif`;
  const keyBadgeText =
    model.keyStatus === 'open'
      ? 'South Gate Open'
      : model.keyStatus === 'stowed'
        ? 'South Gate Key Earned'
        : model.keyStatus === 'pending'
          ? 'South Gate Key Ready'
          : `Key: ${model.representedSubjectCount}/8 Chambers · Best ${model.bestSubjectPct}%`;
  ctx.fillStyle = model.keyStatus === 'locked' ? '#E2C994' : '#F3CF76';
  ctx.fillText(
    selected
      ? `${selected.subtopicsDone} of ${selected.subtopicsTotal} subtopics complete`
      : keyBadgeText,
    width - 52 * s,
    84 * s
  );

  // Horizontal antique-brass rule
  ctx.strokeStyle = 'rgba(226, 185, 99, 0.50)';
  ctx.lineWidth = Math.max(1, 1.8 * s);
  ctx.beginPath();
  ctx.moveTo(52 * s, 128 * s);
  ctx.lineTo(width - 52 * s, 128 * s);
  ctx.stroke();

  if (selected) {
    // Detailed single-subject view (matches studio `Scoreboard-Reading.jpg`)
    const maxRows = Math.min(selected.subtopics.length, 6);
    const rowTop = 152 * s;
    const rowStep = Math.min(52 * s, (height - 205 * s) / Math.max(1, maxRows));
    for (let i = 0; i < maxRows; i++) {
      const sub = selected.subtopics[i]!;
      const y = rowTop + i * rowStep;
      const frac = sub.total > 0 ? sub.done / sub.total : 0;

      ctx.textAlign = 'left';
      ctx.font = `500 ${Math.round(22 * s)}px system-ui, -apple-system, sans-serif`;
      ctx.fillStyle = sub.complete ? '#F2CE77' : '#E7E3D7';
      const label = sub.title.length > 34 ? `${sub.title.slice(0, 33)}…` : sub.title;
      ctx.fillText(label, 52 * s, y);

      const barX = 545 * s;
      const barW = 295 * s;
      const barH = 14 * s;
      const barY = y + 8 * s;
      ctx.fillStyle = 'rgba(130, 175, 165, 0.24)';
      ctx.fillRect(barX, barY, barW, barH);
      if (frac > 0) {
        ctx.fillStyle = sub.complete ? '#E9BE5F' : '#CFA24E';
        ctx.fillRect(barX, barY, Math.max(4 * s, barW * frac), barH);
      }

      ctx.textAlign = 'right';
      ctx.fillStyle = sub.complete ? '#F2CE77' : '#D5D2C6';
      ctx.font = `600 ${Math.round(21 * s)}px ui-monospace, SFMono-Regular, monospace`;
      ctx.fillText(`${sub.done} / ${sub.total}`, width - 52 * s, y + 1 * s);
    }
    if (selected.subtopics.length > maxRows) {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#B2C6C0';
      ctx.font = `500 ${Math.round(16 * s)}px system-ui, -apple-system, sans-serif`;
      ctx.fillText(
        `+${selected.subtopics.length - maxRows} more subtopics — open the Reading Ledger to browse all`,
        52 * s,
        height - 54 * s
      );
    }
  } else {
    // 2-column 8-Subject Overview + Dual South Gate Key Routes footer
    const colXs = [52 * s, 532 * s];
    const colW = 440 * s;
    const rowTop = 148 * s;
    const rowStep = 64 * s;

    for (let i = 0; i < model.subjects.length; i++) {
      const sub = model.subjects[i]!;
      const col = i < 4 ? 0 : 1;
      const row = i % 4;
      const x = colXs[col]!;
      const y = rowTop + row * rowStep;
      const frac = sub.lessonsTotal > 0 ? sub.lessonsDone / sub.lessonsTotal : 0;

      ctx.textAlign = 'left';
      ctx.font = `600 ${Math.round(21 * s)}px system-ui, -apple-system, sans-serif`;
      ctx.fillStyle = sub.complete ? '#F4CE74' : sub.represented ? '#E6D6A6' : '#E7E4DA';
      ctx.fillText(sub.name, x, y);

      ctx.textAlign = 'right';
      ctx.font = `600 ${Math.round(18 * s)}px ui-monospace, SFMono-Regular, monospace`;
      ctx.fillStyle = sub.complete ? '#F4CE74' : '#C8D3CE';
      ctx.fillText(
        `${sub.subtopicsDone}/${sub.subtopicsTotal} topics · ${sub.lessonsDone}/${sub.lessonsTotal}`,
        x + colW,
        y + 3 * s
      );

      const barY = y + 32 * s;
      const barH = 10 * s;
      ctx.fillStyle = 'rgba(130, 175, 165, 0.24)';
      ctx.fillRect(x, barY, colW, barH);
      if (frac > 0) {
        ctx.fillStyle = sub.complete ? '#EDC260' : '#C99E4E';
        ctx.fillRect(x, barY, Math.max(4 * s, colW * frac), barH);
      }
    }

    // Bottom South Gate Key dual-route summary bar
    const footY = 414 * s;
    ctx.strokeStyle = 'rgba(226, 185, 99, 0.34)';
    ctx.lineWidth = Math.max(1, 1.2 * s);
    ctx.beginPath();
    ctx.moveTo(52 * s, footY - 10 * s);
    ctx.lineTo(width - 52 * s, footY - 10 * s);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = `600 ${Math.round(17 * s)}px system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = '#E2B963';
    ctx.fillText('SOUTH GATE KEY ROUTES:', 52 * s, footY + 4 * s);

    ctx.font = `500 ${Math.round(16 * s)}px system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = '#DCE5E1';
    const routeAText = model.eligibility.fullSubject
      ? 'Route A ✓ Complete any 1 Chamber'
      : `Route A: Finish any 1 full Chamber (closest: ${model.bestSubjectName} ${model.bestSubjectPct}%)`;
    const routeBText = model.eligibility.acrossSubjects
      ? 'Route B ✓ 1 Subtopic in all 8 Chambers'
      : `Route B: Finish 1 Subtopic in all 8 Chambers (${model.representedSubjectCount}/8)`;
    ctx.fillText(`${routeAText}   ·   ${routeBText}`, 52 * s, footY + 30 * s);
  }
}

export interface ScoreboardReaderActorState {
  readonly floorLevel: string;
  readonly wizardX: number;
  readonly wizardZ: number;
  readonly wizardBodyYaw: number;
  readonly clearSight: boolean;
}

export interface MountedGreatHallScoreboardDisplay {
  readonly boardRoot: THREE.Object3D;
  readonly displaySurface: THREE.Mesh;
  readonly idleCrest: THREE.Object3D;
  /** Evaluates reader eligibility, swaps DisplaySurface/IdleCrest, and repaints strictly on revision changes. */
  update: (
    actorState: ScoreboardReaderActorState,
    revisionKey: string,
    model: GreatHallScoreboardViewModel,
    selectedSubjectId: SubjectId | null
  ) => boolean;
  /** Forces resting IdleCrest state (e.g., on profile switch or stage hide). */
  hide: () => void;
  dispose: () => void;
}

/**
 * Mounts a dedicated loaded `GreatHallScoreboard` scene onto `GreatHallScoreboardBayAnchor`
 * and manages its dynamic `DisplaySurface` CanvasTexture and `IdleCrest` toggle.
 */
export function mountGreatHallScoreboardDisplay(opts: {
  readonly scene: THREE.Object3D;
  readonly anchor: THREE.Object3D;
  readonly lite: boolean;
  readonly canvas?: HTMLCanvasElement;
}): MountedGreatHallScoreboardDisplay {
  const { scene, anchor, lite } = opts;
  const board = scene.getObjectByName('GreatHallScoreboard');
  const screenObj = board?.getObjectByName('DisplaySurface');
  const crest = board?.getObjectByName('IdleCrest');
  const screen = screenObj && (screenObj as THREE.Mesh).isMesh ? (screenObj as THREE.Mesh) : null;

  if (!board || !anchor || !screen || !crest || !screen.userData.dynamic || !crest.userData.dynamic) {
    throw new Error('GreatHallScoreboard bay anchor or dynamic DisplaySurface / IdleCrest nodes missing');
  }

  anchor.add(board);
  board.position.set(0, 0, 0);
  board.quaternion.identity();
  board.scale.setScalar(1);

  const canvas =
    opts.canvas ??
    (typeof document !== 'undefined' ? document.createElement('canvas') : null);
  const width = lite ? 512 : 1024;
  const height = width / 2;
  if (canvas) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas ? canvas.getContext('2d') : null;
  const texture = canvas ? new THREE.CanvasTexture(canvas) : null;
  if (texture) {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.flipY = true;
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
  }
  const readingMat = texture
    ? new THREE.MeshBasicMaterial({ map: texture, toneMapped: false })
    : null;
  const velvetMat = screen.material;

  let visible = false;
  let lastRevisionKey: string | undefined;

  const hide = () => {
    screen.material = velvetMat;
    crest.visible = true;
    visible = false;
    lastRevisionKey = undefined;
  };
  hide();

  return {
    boardRoot: board,
    displaySurface: screen,
    idleCrest: crest,
    update(actorState, revisionKey, model, selectedSubjectId) {
      if (!canReadGreatHallScoreboard(actorState)) {
        if (visible) hide();
        return false;
      }
      if (!visible || revisionKey !== lastRevisionKey) {
        if (ctx && canvas && texture) {
          ctx.save();
          try {
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            paintGreatHallScoreboardCanvas(ctx, canvas.width, canvas.height, model, selectedSubjectId);
          } finally {
            ctx.restore();
          }
          texture.needsUpdate = true;
        }
        lastRevisionKey = revisionKey;
      }
      crest.visible = false;
      if (readingMat) {
        screen.material = readingMat;
      }
      visible = true;
      return true;
    },
    hide,
    dispose() {
      hide();
      board.removeFromParent();
      if (texture) disposeTextureAndImage(texture);
      readingMat?.dispose();
      // Release loaded cabinet geometries, materials, and textures cleanly
      const disposedMats = new Set<THREE.Material>();
      const disposedTex = new Set<THREE.Texture>();
      board.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const m of mats) {
            if (!m || disposedMats.has(m)) continue;
            disposedMats.add(m);
            const std = m as THREE.MeshStandardMaterial;
            for (const tex of [std.map, std.normalMap, std.roughnessMap, std.metalnessMap, std.aoMap]) {
              if (tex && !disposedTex.has(tex)) {
                disposedTex.add(tex);
                disposeTextureAndImage(tex);
              }
            }
            m.dispose();
          }
        }
      });
    },
  };
}

/**
 * Loads `public/assets/models/hall/GreatHallScoreboard.glb` through the shared sequential GLB queue
 * and applies device texture caps.
 */
export async function loadGreatHallScoreboardScene(opts: {
  readonly modelsBasePath: string;
  readonly glbQueue: SequentialGlbLoaderQueue;
  readonly maxTextureSize: number;
  readonly maxAnisotropy: number;
  readonly lowPoly: boolean;
}): Promise<THREE.Group> {
  const prefix = opts.modelsBasePath.endsWith('/') ? opts.modelsBasePath : `${opts.modelsBasePath}/`;
  const gltf: GLTF | null = await opts.glbQueue.load(`${prefix}${GREAT_HALL_SCOREBOARD_MODEL_REL_PATH}`, 1);
  if (!gltf) {
    throw new Error('GreatHallScoreboard load cancelled');
  }
  applyGlbTextureBudget(gltf.scene, {
    maxColorSize: opts.maxTextureSize,
    maxDetailSize: opts.lowPoly ? 0 : Math.min(512, opts.maxTextureSize),
    maxAnisotropy: opts.maxAnisotropy,
    disableMipmaps: opts.lowPoly,
  });
  gltf.scene.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      m.castShadow = !opts.lowPoly;
      m.receiveShadow = !opts.lowPoly;
    }
  });
  return gltf.scene;
}
