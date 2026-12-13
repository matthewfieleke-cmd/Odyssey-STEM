import React, { useEffect, useRef } from 'react';
import type { RectBox } from '../engine/birdFlightMath';
import {
  TERN_TO_WIZARD_DURATION_MS,
  WIZARD_TO_TERN_DURATION_MS,
  sampleTernToWizardFrame,
  sampleWizardToTernFrame,
  type HelicalRibbonPoint,
  type SwirlingFeatherSample,
  type TransfigurationDirection,
} from '../engine/greatHallMath';
import {
  playTernToWizardAudioSequence,
  playWizardToTernAudioSequence,
} from '../engine/greatHallAudio';
import { renderNaturalisticTern } from '../engine/odieTernRig';
import { renderOdysseusOverShoulder } from '../engine/odysseusVisualRig';
import { isSoftwareRenderer } from '../engine/softwareRendererDetect';
import type { SubjectId } from '../types/curriculum';

export interface ActiveTransfigurationRequest {
  id: number;
  direction: TransfigurationDirection;
  subjectId: SubjectId;
  subtopicId?: string;
  targetCard?: RectBox;
  soundMuted: boolean;
}

export interface OdysseusTransfigurationOverlayProps {
  request: ActiveTransfigurationRequest | null;
  stageRef: React.RefObject<HTMLDivElement | null>;
  onComplete: (
    request: ActiveTransfigurationRequest,
    handoffTernRect: RectBox
  ) => void;
}

const ODIE_MORPH_ATLAS_SRC = '/assets/odie_55s_morph_atlas.png';
const ODIE_MORPH_CELL = 400;
const ODIE_MORPH_COLS = 5;

let odieMorphAtlasImg: HTMLImageElement | null = null;
let odieMorphAtlasReady = false;

function ensureOdieMorphAtlas(): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!odieMorphAtlasImg) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      odieMorphAtlasReady = true;
    };
    img.src = ODIE_MORPH_ATLAS_SRC;
    odieMorphAtlasImg = img;
  }
  return odieMorphAtlasReady ? odieMorphAtlasImg : null;
}

if (typeof window !== 'undefined') {
  ensureOdieMorphAtlas();
}

function drawPhotorealisticOdieMorphFrame(
  ctx: CanvasRenderingContext2D,
  atlas: HTMLImageElement,
  frameFloat: number,
  x: number,
  y: number,
  sizePx: number,
  rotationRad: number,
  alpha: number
): void {
  if (alpha <= 0.01 || sizePx <= 8) return;
  const clamped = Math.max(0, Math.min(9, frameFloat));
  const idxA = Math.floor(clamped);
  const idxB = Math.min(9, idxA + 1);
  const blend = clamped - idxA;

  const drawSingle = (idx: number, frameAlpha: number) => {
    if (frameAlpha <= 0.01) return;
    const col = idx % ODIE_MORPH_COLS;
    const row = Math.floor(idx / ODIE_MORPH_COLS);
    const sx = col * ODIE_MORPH_CELL;
    const sy = row * ODIE_MORPH_CELL;
    ctx.globalAlpha = frameAlpha;
    ctx.drawImage(
      atlas,
      sx,
      sy,
      ODIE_MORPH_CELL,
      ODIE_MORPH_CELL,
      -sizePx * 0.5,
      -sizePx * 0.5,
      sizePx,
      sizePx
    );
  };

  ctx.save();
  ctx.translate(x, y);
  if (Math.abs(rotationRad) > 1e-4) {
    ctx.rotate(rotationRad);
  }
  drawSingle(idxA, alpha * (1 - blend * 0.65));
  if (idxB !== idxA && blend > 0.02) {
    drawSingle(idxB, alpha * blend);
  }
  ctx.restore();
}

function drawRunicFloorCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  alpha: number,
  rotationRad: number
): void {
  if (alpha <= 0.008 || radius <= 4) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.scale(1, 0.32);
  ctx.rotate(rotationRad);

  const glow = ctx.createRadialGradient(0, 0, radius * 0.15, 0, 0, radius * 1.18);
  glow.addColorStop(0, 'rgba(255, 232, 158, 0.34)');
  glow.addColorStop(0.65, 'rgba(243, 193, 98, 0.22)');
  glow.addColorStop(1, 'rgba(243, 193, 98, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.18, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(252, 221, 138, 0.88)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(45, 212, 191, 0.62)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
  ctx.stroke();

  const spokes = 12;
  ctx.strokeStyle = 'rgba(255, 240, 190, 0.76)';
  ctx.lineWidth = 1.7;
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    const r0 = i % 2 === 0 ? radius * 0.38 : radius * 0.62;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
    ctx.stroke();

    const rm = radius * 0.89;
    const mx = Math.cos(a + 0.13) * rm;
    const my = Math.sin(a + 0.13) * rm;
    ctx.beginPath();
    ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawHelicalRibbon(
  ctx: CanvasRenderingContext2D,
  pts: HelicalRibbonPoint[],
  coreColor: string,
  glowColor: string
): void {
  const visible = pts.filter((p) => p.alpha > 0.02);
  if (visible.length < 2) return;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const midIdx = Math.max(1, Math.floor(visible.length * 0.5));
  const halves: [HelicalRibbonPoint[], HelicalRibbonPoint[]] = [
    visible.slice(0, midIdx + 1),
    visible.slice(midIdx),
  ];

  for (let h = 0; h < halves.length; h++) {
    const seg = halves[h];
    if (seg.length < 2) continue;
    let sumAlpha = 0;
    let sumWidth = 0;
    for (let i = 0; i < seg.length; i++) {
      sumAlpha += seg[i].alpha;
      sumWidth += seg[i].widthPx;
    }
    const avgAlpha = sumAlpha / seg.length;
    const avgWidth = sumWidth / seg.length;
    if (avgAlpha <= 0.015) continue;

    ctx.beginPath();
    ctx.moveTo(seg[0].x, seg[0].y);
    for (let i = 1; i < seg.length; i++) {
      ctx.lineTo(seg[i].x, seg[i].y);
    }

    ctx.globalAlpha = avgAlpha * 0.42;
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = avgWidth * 1.65;
    ctx.stroke();

    ctx.globalAlpha = avgAlpha * 0.92;
    ctx.strokeStyle = coreColor;
    ctx.lineWidth = Math.max(1.5, avgWidth * 0.58);
    ctx.stroke();
  }

  ctx.restore();
}

type FeatherSpriteMap = Record<SwirlingFeatherSample['tint'], HTMLCanvasElement>;

function buildFeatherSprites(): FeatherSpriteMap {
  const makeSprite = (tint: SwirlingFeatherSample['tint']): HTMLCanvasElement => {
    const c = document.createElement('canvas');
    c.width = 72;
    c.height = 28;
    const sctx = c.getContext('2d');
    if (!sctx) return c;

    sctx.translate(36, 14);
    const len = 56;
    const wid = 10.5;
    const grad = sctx.createLinearGradient(-len * 0.5, 0, len * 0.55, 0);
    if (tint === 'ivory') {
      grad.addColorStop(0, 'rgba(226, 238, 248, 0.76)');
      grad.addColorStop(0.55, 'rgba(255, 253, 247, 0.99)');
      grad.addColorStop(1, 'rgba(186, 230, 253, 0.9)');
    } else if (tint === 'spruce') {
      grad.addColorStop(0, 'rgba(11, 56, 64, 0.9)');
      grad.addColorStop(0.55, 'rgba(32, 138, 138, 0.96)');
      grad.addColorStop(1, 'rgba(153, 246, 228, 0.92)');
    } else {
      grad.addColorStop(0, 'rgba(196, 132, 42, 0.86)');
      grad.addColorStop(0.55, 'rgba(250, 214, 125, 0.98)');
      grad.addColorStop(1, 'rgba(255, 250, 226, 0.95)');
    }

    sctx.fillStyle = grad;
    sctx.beginPath();
    sctx.moveTo(-len * 0.48, 0);
    sctx.quadraticCurveTo(-len * 0.05, -wid, len * 0.52, 0);
    sctx.quadraticCurveTo(-len * 0.05, wid * 0.84, -len * 0.48, 0);
    sctx.closePath();
    sctx.fill();

    sctx.strokeStyle =
      tint === 'spruce' ? 'rgba(204, 251, 241, 0.8)' : 'rgba(255, 255, 255, 0.9)';
    sctx.lineWidth = 1.6;
    sctx.lineCap = 'round';
    sctx.beginPath();
    sctx.moveTo(-len * 0.54, 0);
    sctx.quadraticCurveTo(0, -wid * 0.12, len * 0.48, 0);
    sctx.stroke();

    return c;
  };

  return {
    ivory: makeSprite('ivory'),
    spruce: makeSprite('spruce'),
    gold: makeSprite('gold'),
  };
}

function drawSwirlingFeatherSprite(
  ctx: CanvasRenderingContext2D,
  f: SwirlingFeatherSample,
  sprites: FeatherSpriteMap
): void {
  if (f.alpha <= 0.012) return;
  const sprite = sprites[f.tint];
  const drawW = 30 * f.scale;
  const drawH = 12 * f.scale;
  ctx.save();
  ctx.globalAlpha = f.alpha;
  ctx.translate(f.x, f.y);
  ctx.rotate(f.rotationRad);
  ctx.drawImage(sprite, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
  ctx.restore();
}

/**
 * Full-viewport 60fps canvas overlay driving:
 *   • 4.0-second film-matched `Odysseus -> Golden-Teal Ribbon Vortex -> Photorealistic Odie` dive
 *     (`0:04.35 -> 0:01.18` of `Odyssey-Intro-55s.mp4` in reverse) into the chosen Subtopic card
 *   • 1.8-second `Odie -> Odysseus` return shimmer when returning to a Subject Chamber
 */
export const OdysseusTransfigurationOverlay: React.FC<
  OdysseusTransfigurationOverlayProps
> = ({ request, stageRef, onComplete }) => {
  const vignetteRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenBirdRef = useRef<HTMLCanvasElement | null>(null);
  const featherSpritesRef = useRef<FeatherSpriteMap | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!request) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ensureOdieMorphAtlas();

    if (!offscreenBirdRef.current) {
      const b = document.createElement('canvas');
      b.width = 512;
      b.height = 512;
      offscreenBirdRef.current = b;
    }
    if (!featherSpritesRef.current) {
      featherSpritesRef.current = buildFeatherSprites();
    }
    const birdBuffer = offscreenBirdRef.current;
    const birdBufferCtx = birdBuffer.getContext('2d');
    const featherSprites = featherSpritesRef.current;

    const stopAudio =
      request.direction === 'wizard-to-tern'
        ? playWizardToTernAudioSequence(request.soundMuted)
        : playTernToWizardAudioSequence(request.soundMuted);

    const durationMs =
      request.direction === 'wizard-to-tern'
        ? WIZARD_TO_TERN_DURATION_MS
        : TERN_TO_WIZARD_DURATION_MS;

    const startMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const softwareCpu = isSoftwareRenderer();
    let rafId = 0;
    let commitRafId = 0;
    let paceTimerId = 0;
    let cancelled = false;

    const draw = (nowMs: number) => {
      if (cancelled) return;
      const drawStartMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const vw = Math.max(320, window.innerWidth);
      const vh = Math.max(480, window.innerHeight);
      const dpr = softwareCpu ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      const targetW = Math.round(vw * dpr);
      const targetH = Math.round(vh * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const elapsed = Math.max(0, nowMs - startMs);
      const t01 = Math.min(1, elapsed / durationMs);

      const frame =
        request.direction === 'wizard-to-tern'
          ? sampleWizardToTernFrame(t01, vw, vh, request.targetCard)
          : sampleTernToWizardFrame(t01, vw, vh);

      if (vignetteRef.current) {
        vignetteRef.current.style.opacity =
          frame.backdropVignetteAlpha > 0.005
            ? frame.backdropVignetteAlpha.toFixed(3)
            : '0';
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      // 1. Golden Runic Invocation Circle on the Subject Chamber floor
      drawRunicFloorCircle(
        ctx,
        frame.wizardCenter.x,
        frame.wizardCenter.y - 8,
        frame.runeCircleRadiusPx,
        frame.runeCircleAlpha,
        frame.runeRotationRad
      );

      // 2. Odysseus waving his sun-staff into the golden-teal vortex
      if (frame.wizardAlpha > 0.006 && frame.wizardDissolve01 < 0.995) {
        renderOdysseusOverShoulder(ctx, {
          footX: frame.wizardCenter.x,
          footY: frame.wizardCenter.y,
          heightPx: frame.wizardHeightPx,
          alpha: frame.wizardAlpha,
          timeSec: elapsed / 1000,
          staffRaise01: frame.staffRaise01,
          cloakBillow01: frame.cloakBillow01,
          dissolve01: frame.wizardDissolve01,
          drawContactShadow: true,
        });
      }

      // 3. Photorealistic 10-Frame Film-Extracted `Odysseus -> Golden-Teal Vortex -> Odie` Morph!
      const morphAtlas = ensureOdieMorphAtlas();
      if (morphAtlas && frame.odieMorphAlpha > 0.01) {
        drawPhotorealisticOdieMorphFrame(
          ctx,
          morphAtlas,
          frame.odieMorphFrameFloat,
          frame.odieMorphPos.x,
          frame.odieMorphPos.y,
          frame.odieMorphSizePx,
          frame.odieMorphRotationRad,
          frame.odieMorphAlpha
        );
      }

      // 4. Twin Helical Emerald-Teal & Molten-Gold Arcane Ribbons wrapping the transformation
      drawHelicalRibbon(
        ctx,
        frame.tealRibbon,
        'rgba(186, 253, 244, 0.95)',
        'rgba(20, 184, 166, 0.75)'
      );
      drawHelicalRibbon(
        ctx,
        frame.goldRibbon,
        'rgba(255, 250, 224, 0.96)',
        'rgba(245, 185, 71, 0.78)'
      );

      // 5. Swirling White, Spruce-Teal & Gold Feathers
      for (let i = 0; i < frame.feathers.length; i++) {
        drawSwirlingFeatherSprite(ctx, frame.feathers[i], featherSprites);
      }

      // 6. Radiant Starlight Crest Corona at Odie emergence
      if (frame.coreBurstAlpha > 0.008) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const burst = ctx.createRadialGradient(
          frame.coreBurstCenter.x,
          frame.coreBurstCenter.y,
          0,
          frame.coreBurstCenter.x,
          frame.coreBurstCenter.y,
          frame.coreBurstRadiusPx
        );
        burst.addColorStop(0, `rgba(255, 253, 240, ${frame.coreBurstAlpha.toFixed(3)})`);
        burst.addColorStop(0.35, `rgba(248, 213, 126, ${(frame.coreBurstAlpha * 0.68).toFixed(3)})`);
        burst.addColorStop(0.7, `rgba(45, 212, 191, ${(frame.coreBurstAlpha * 0.32).toFixed(3)})`);
        burst.addColorStop(1, 'rgba(45, 212, 191, 0)');
        ctx.fillStyle = burst;
        ctx.beginPath();
        ctx.arc(
          frame.coreBurstCenter.x,
          frame.coreBurstCenter.y,
          frame.coreBurstRadiusPx,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.restore();
      }

      // 7. Articulated 3D Odie Arctic Tern joining cleanly during final card-dive handoff
      if (frame.ternVisible && frame.ternAlpha > 0.008) {
        renderNaturalisticTern(ctx, {
          birdPos: frame.ternPos,
          birdScale: frame.ternScale,
          pose: frame.ternPose,
          opacity: frame.ternAlpha,
          vortexAlpha: 0.14,
          shadowAlpha: 0.26 * frame.ternAlpha,
          shadowOffsetX: 4,
          shadowOffsetY: 16,
          offscreenBuffer: birdBuffer,
          offscreenCtx: birdBufferCtx,
          dpr,
        });
      }

      if (t01 < 1) {
        const frameCostMs =
          (typeof performance !== 'undefined' ? performance.now() : Date.now()) - drawStartMs;
        if (softwareCpu || frameCostMs > 12) {
          commitRafId = window.requestAnimationFrame(() => {
            if (cancelled) return;
            paceTimerId = window.setTimeout(() => {
              if (!cancelled) rafId = window.requestAnimationFrame(draw);
            }, softwareCpu ? 65 : 24);
          });
        } else {
          rafId = window.requestAnimationFrame(draw);
        }
      } else {
        const handoffSize = Math.max(44, frame.ternScale * 0.85);
        const handoffRect: RectBox = {
          left: frame.ternPos.x - handoffSize * 0.5,
          top: frame.ternPos.y - handoffSize * 0.5,
          width: handoffSize,
          height: handoffSize,
        };
        onCompleteRef.current(request, handoffRect);
      }
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.cancelAnimationFrame(commitRafId);
      window.clearTimeout(paceTimerId);
      stopAudio();
    };
  }, [request, stageRef]);

  if (!request) return null;

  return (
    <div className="pointer-events-auto fixed inset-0 z-[6000] h-dvh w-full overflow-hidden">
      <div
        ref={vignetteRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_54%,rgba(245,200,112,0.10)_0%,rgba(8,12,18,0.62)_46%,rgba(4,7,12,0.94)_100%)] opacity-0"
      />
      <canvas
        ref={canvasRef}
        data-testid="odysseus-transfiguration-overlay"
        data-transfiguration-direction={request.direction}
        aria-label={
          request.direction === 'wizard-to-tern'
            ? 'Odysseus transforming into Odie the Arctic tern'
            : 'Odie shimmering back into Odysseus'
        }
        className="pointer-events-none relative block h-full w-full"
      />
    </div>
  );
};
