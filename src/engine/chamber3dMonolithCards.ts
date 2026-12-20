/**
 * True In-World 3D WebGL Subtopic Monolith Cards (`THREE.Group` Deck + Raycaster Proxy Layer)
 * for Odyssey's 8 Subject Chambers.
 *
 * Replaces flat 2D CSS DOM overlays that previously painted distant cards on top of 3D Odysseus.
 * Because every Subtopic Monolith (`1.06m x 1.36m x 0.056m`, center `y ~ 1.18m..1.24m`, top `~1.88m` —
 * eye-level monoliths slightly shorter than `1.98m` Odysseus) lives directly inside the Three.js
 * WebGL scene above a grounded stone-and-brass pedestal (`y = 0..0.24m`) with a contact shadow disc,
 * the hardware WebGL depth buffer guarantees 100% accurate 3D perspective & occlusion:
 *   • When Odysseus stands between the camera and the card arc, Odysseus cleanly occludes cards behind him.
 *   • When Odysseus walks between and behind the cards, closer 3D monoliths cleanly occlude Odysseus!
 *   • Dragging or spinning a card rotates its physical 3D beveled slab in WebGL space (`spatialCardSpinPhysics.ts`),
 *     exposing its engraved rear face when flipped 180°.
 */

import * as THREE from 'three';
import { stripCardBackMarkup } from './cardBackCopy';
import { getFireTvProfile } from './fireTvProfile';
import type { PhenomenonPreviewSpec } from './phenomenonPreviews';
import type { Quat } from './spatialCardSpinPhysics';
import type { ChamberCardWorldNode } from './subjectChamberMath';

export interface ChamberMonolithCardItem {
  id: string;
  indexLabel: string;
  title: string;
  summary: string;
  metaLeft: string;
  metaRight?: string;
  progressPct: number;
  isCompleted: boolean;
  isUpNext: boolean;
  isInProgress?: boolean;
  preview: PhenomenonPreviewSpec;
}

export interface Chamber3DMonolithDeckOptions {
  accentHex: number;
  secondaryHex: number;
  nodes: readonly ChamberCardWorldNode[];
  items: readonly ChamberMonolithCardItem[];
  maxAnisotropy: number;
  isSoftwareGl: boolean;
}

export interface Chamber3DMonolithFrameSync {
  conjureReveals: readonly number[];
  spinQuats: readonly Quat[];
  focusedIndex: number;
  hoveredIndex: number;
  grabbedIndex: number;
  timeSec: number;
}

export interface Chamber3DMonolithDeckHandle {
  group: THREE.Group;
  updateItems: (items: readonly ChamberMonolithCardItem[]) => void;
  syncFrame: (sync: Chamber3DMonolithFrameSync) => void;
  raycastCardAtNdc: (
    ndcX: number,
    ndcY: number,
    camera: THREE.Camera
  ) => { cardIndex: number; distanceM: number } | null;
  dispose: () => void;
}

export const MONOLITH_WIDTH_M = 1.96;
export const MONOLITH_HEIGHT_M = 2.54;
export const MONOLITH_DEPTH_M = 0.082;

// Reusable scratch objects (zero per-frame heap allocations)
const _ndcVec2 = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _baseYawQuat = new THREE.Quaternion();
const _cantQuat = new THREE.Quaternion();
const _spinQuat = new THREE.Quaternion();
const _combinedQuat = new THREE.Quaternion();
const _yAxis = new THREE.Vector3(0, 1, 0);

function buildRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = w * 0.5;
  const hh = h * 0.5;
  const cr = Math.min(r, hw * 0.4, hh * 0.4);

  shape.moveTo(-hw + cr, -hh);
  shape.lineTo(hw - cr, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  shape.lineTo(hw, hh - cr);
  shape.quadraticCurveTo(hw, hh, hw - cr, hh);
  shape.lineTo(-hw + cr, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  shape.lineTo(-hw, -hh + cr);
  shape.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
  return shape;
}

function drawRoundedRect2D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const cr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + cr, y);
  ctx.lineTo(x + w - cr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + cr);
  ctx.lineTo(x + w, y + h - cr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - cr, y + h);
  ctx.lineTo(x + cr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - cr);
  ctx.lineTo(x, y + cr);
  ctx.quadraticCurveTo(x, y, x + cr, y);
  ctx.closePath();
}

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        for (let j = i + 1; j < words.length; j++) {
          const rest = `${current} ${words[j]}`;
          if (ctx.measureText(rest).width <= maxWidth) {
            current = rest;
          } else {
            break;
          }
        }
        break;
      }
    }
  }
  if (lines.length < maxLines && current) {
    lines.push(current);
  }
  return lines;
}

/**
 * Paints a domain-authentic scientific phenomenon preview window directly onto the 3D card face.
 */
function paintPhenomenonEmblem2D(
  ctx: CanvasRenderingContext2D,
  spec: PhenomenonPreviewSpec,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  ctx.save();
  drawRoundedRect2D(ctx, x, y, w, h, Math.round(h * 0.1));
  ctx.clip();

  // Deep obsidian-sapphire viewport backing
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, '#0B1322');
  bg.addColorStop(1, '#060A13');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  // Subtle calibration coordinate grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  ctx.lineWidth = Math.max(1, w * 0.003);
  const cols = 6;
  const rows = 4;
  for (let c = 1; c < cols; c++) {
    const gx = x + (c / cols) * w;
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + h);
    ctx.stroke();
  }
  for (let r = 1; r < rows; r++) {
    const gy = y + (r / rows) * h;
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + w, gy);
    ctx.stroke();
  }

  // Soft radial focal glow
  const cx = x + w * 0.5;
  const cy = y + h * 0.52;
  const radGlow = ctx.createRadialGradient(cx, cy, h * 0.04, cx, cy, h * 0.56);
  radGlow.addColorStop(0, `${spec.primaryHex}36`);
  radGlow.addColorStop(0.58, `${spec.secondaryHex}16`);
  radGlow.addColorStop(1, 'rgba(6, 10, 19, 0)');
  ctx.fillStyle = radGlow;
  ctx.fillRect(x, y, w, h);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const strokeMain = Math.max(2.5, w * 0.0085);
  const strokeSub = Math.max(1.8, w * 0.0055);

  switch (spec.archetype) {
    case 'dna-helix': {
      const spanX = w * 0.72;
      const startX = cx - spanX * 0.5;
      const ampY = h * 0.27;
      // Base-pair rungs
      ctx.strokeStyle = `${spec.highlightHex}AA`;
      ctx.lineWidth = strokeSub;
      for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        const px = startX + u * spanX;
        const ph = u * Math.PI * 2.4 + spec.seed * 3;
        const yA = cy + Math.sin(ph) * ampY;
        const yB = cy - Math.sin(ph) * ampY;
        ctx.beginPath();
        ctx.moveTo(px, yA);
        ctx.lineTo(px, yB);
        ctx.stroke();
      }
      // Twin helical backbones
      for (let strand = 0; strand < 2; strand++) {
        ctx.strokeStyle = strand === 0 ? spec.primaryHex : spec.secondaryHex;
        ctx.lineWidth = strokeMain;
        ctx.beginPath();
        for (let s = 0; s <= 40; s++) {
          const u = s / 40;
          const px = startX + u * spanX;
          const ph = u * Math.PI * 2.4 + spec.seed * 3 + (strand === 1 ? Math.PI : 0);
          const py = cy + Math.sin(ph) * ampY;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      break;
    }
    case 'cell-micrograph':
    case 'ecology-evolution': {
      ctx.strokeStyle = spec.primaryHex;
      ctx.lineWidth = strokeMain;
      ctx.beginPath();
      ctx.ellipse(cx, cy, w * 0.28, h * 0.31, 0.18, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = spec.secondaryHex;
      ctx.lineWidth = strokeSub;
      ctx.beginPath();
      ctx.ellipse(cx - w * 0.04, cy - h * 0.02, w * 0.11, h * 0.13, -0.2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = spec.highlightHex;
      for (let k = 0; k < 5; k++) {
        const a = k * 1.26 + spec.seed * 4;
        const ox = cx + Math.cos(a) * w * 0.17;
        const oy = cy + Math.sin(a) * h * 0.19;
        ctx.beginPath();
        ctx.arc(ox, oy, h * 0.032, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'orbit-gravity':
    case 'atom-periodic':
    case 'cosmic-timeline': {
      for (let ring = 0; ring < 3; ring++) {
        ctx.strokeStyle = ring === 0 ? spec.primaryHex : `${spec.secondaryHex}CC`;
        ctx.lineWidth = ring === 0 ? strokeMain : strokeSub;
        ctx.beginPath();
        ctx.ellipse(
          cx,
          cy,
          w * (0.33 - ring * 0.04),
          h * (0.14 + ring * 0.05),
          (ring - 1) * 0.56 + spec.seed,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
      ctx.fillStyle = spec.highlightHex;
      ctx.beginPath();
      ctx.arc(cx, cy, h * 0.085, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'molecule-bond':
    case 'reaction-energy': {
      const pts = [
        { x: cx - w * 0.22, y: cy + h * 0.12, r: h * 0.068, c: spec.secondaryHex },
        { x: cx, y: cy - h * 0.15, r: h * 0.095, c: spec.primaryHex },
        { x: cx + w * 0.22, y: cy + h * 0.12, r: h * 0.068, c: spec.secondaryHex },
        { x: cx, y: cy + h * 0.23, r: h * 0.055, c: spec.highlightHex },
      ];
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
      ctx.lineWidth = strokeMain;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      ctx.lineTo(pts[1].x, pts[1].y);
      ctx.lineTo(pts[2].x, pts[2].y);
      ctx.moveTo(pts[1].x, pts[1].y);
      ctx.lineTo(pts[3].x, pts[3].y);
      ctx.stroke();
      for (const p of pts) {
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'search-tree':
    case 'logic-gate':
    case 'cpu-memory':
    case 'code-grid': {
      const top = { x: cx, y: cy - h * 0.24 };
      const midL = { x: cx - w * 0.18, y: cy + h * 0.02 };
      const midR = { x: cx + w * 0.18, y: cy + h * 0.02 };
      const botLL = { x: cx - w * 0.28, y: cy + h * 0.26 };
      const botLR = { x: cx - w * 0.08, y: cy + h * 0.26 };
      const botRL = { x: cx + w * 0.08, y: cy + h * 0.26 };
      const botRR = { x: cx + w * 0.28, y: cy + h * 0.26 };

      ctx.strokeStyle = spec.secondaryHex;
      ctx.lineWidth = strokeSub;
      const edges = [
        [top, midL],
        [top, midR],
        [midL, botLL],
        [midL, botLR],
        [midR, botRL],
        [midR, botRR],
      ];
      for (const [a, b] of edges) {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      const nodes = [top, midL, midR, botLL, botLR, botRL, botRR];
      nodes.forEach((n, idx) => {
        ctx.fillStyle = idx === 0 || idx === 2 || idx === 5 ? spec.highlightHex : spec.primaryHex;
        ctx.beginPath();
        ctx.arc(n.x, n.y, h * 0.052, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
    default: {
      // Smooth wave / tangent curve + golden tangent marker
      const spanX = w * 0.78;
      const startX = cx - spanX * 0.5;
      const freq = 1.6 + spec.paramA * 1.4;
      ctx.strokeStyle = spec.primaryHex;
      ctx.lineWidth = strokeMain;
      ctx.beginPath();
      for (let s = 0; s <= 48; s++) {
        const u = s / 48;
        const px = startX + u * spanX;
        const py =
          cy +
          Math.sin(u * Math.PI * freq + spec.seed * 4) * h * 0.24 +
          Math.cos(u * Math.PI * 0.9) * h * 0.06;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.fillStyle = spec.highlightHex;
      const uMark = 0.58;
      const mx = startX + uMark * spanX;
      const my =
        cy +
        Math.sin(uMark * Math.PI * freq + spec.seed * 4) * h * 0.24 +
        Math.cos(uMark * Math.PI * 0.9) * h * 0.06;
      ctx.beginPath();
      ctx.arc(mx, my, h * 0.055, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  // Subtle top-right formula signature (clean unboxed monospace text — zero pill box!)
  ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
  ctx.font = `600 ${Math.round(h * 0.115)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillText(spec.formulaTag, x + w - w * 0.045, y + h * 0.065);

  // Crisp inner hairline border
  drawRoundedRect2D(ctx, x + 1, y + 1, w - 2, h - 2, Math.round(h * 0.1));
  ctx.strokeStyle = 'rgba(243, 201, 121, 0.28)';
  ctx.lineWidth = Math.max(1.5, w * 0.0035);
  ctx.stroke();

  ctx.restore();
}

function renderFrontCardFaceCanvas(
  canvas: HTMLCanvasElement,
  item: ChamberMonolithCardItem,
  isFocused: boolean
): void {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  const pad = Math.round(w * 0.068);
  const radius = Math.round(w * 0.055);

  ctx.save();
  drawRoundedRect2D(ctx, 2, 2, w - 4, h - 4, radius);
  ctx.clip();

  // Rich deep spatial obsidian-slate tablet face
  const bg = ctx.createLinearGradient(0, 0, w * 0.35, h);
  bg.addColorStop(0, '#131D31');
  bg.addColorStop(0.52, '#0B1220');
  bg.addColorStop(1, '#070C16');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle warm top-left museum skylight sheen
  const sheen = ctx.createRadialGradient(w * 0.2, h * 0.08, 8, w * 0.2, h * 0.08, w * 0.85);
  sheen.addColorStop(0, isFocused ? 'rgba(243, 201, 121, 0.18)' : 'rgba(243, 201, 121, 0.10)');
  sheen.addColorStop(1, 'rgba(11, 18, 32, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);

  // Engraved brass & turquoise corner brackets
  const bLen = Math.round(w * 0.042);
  const bInset = Math.round(w * 0.036);
  ctx.lineWidth = Math.max(2, w * 0.0045);

  ctx.strokeStyle = 'rgba(243, 201, 121, 0.78)';
  ctx.beginPath();
  ctx.moveTo(bInset, bInset + bLen);
  ctx.lineTo(bInset, bInset);
  ctx.lineTo(bInset + bLen, bInset);
  ctx.moveTo(w - bInset - bLen, bInset);
  ctx.lineTo(w - bInset, bInset);
  ctx.lineTo(w - bInset, bInset + bLen);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(45, 212, 191, 0.68)';
  ctx.beginPath();
  ctx.moveTo(bInset, h - bInset - bLen);
  ctx.lineTo(bInset, h - bInset);
  ctx.lineTo(bInset + bLen, h - bInset);
  ctx.moveTo(w - bInset - bLen, h - bInset);
  ctx.lineTo(w - bInset, h - bInset);
  ctx.lineTo(w - bInset, h - bInset - bLen);
  ctx.stroke();

  // 1. Top Editorial Header Row (Clean unboxed index + unboxed status text — ZERO pills, ZERO `//`!)
  const topY = Math.round(h * 0.068);
  ctx.font = `700 ${Math.round(w * 0.043)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2DD4BF';
  ctx.fillText(item.indexLabel, pad, topY);

  ctx.textAlign = 'right';
  if (item.isCompleted) {
    ctx.font = `700 ${Math.round(w * 0.038)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#2DD4BF';
    ctx.fillText('✓ Completed', w - pad, topY);
  } else if (item.isInProgress) {
    ctx.font = `700 ${Math.round(w * 0.038)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#F59E0B';
    ctx.fillText('In progress', w - pad, topY);
  } else if (item.isUpNext) {
    ctx.font = `700 ${Math.round(w * 0.038)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#F07143';
    ctx.fillText('Up next →', w - pad, topY);
  } else {
    ctx.font = `600 ${Math.round(w * 0.036)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#94A3B8';
    ctx.fillText('Explore →', w - pad, topY);
  }

  // 2. Domain Phenomenon Emblem Window (`16:9` scientific visual preview)
  const prevX = pad;
  const prevY = Math.round(h * 0.122);
  const prevW = w - pad * 2;
  const prevH = Math.round(h * 0.355);
  paintPhenomenonEmblem2D(ctx, item.preview, prevX, prevY, prevW, prevH);

  // 3. Primary Editorial Display Title (Clean balanced multi-line wrap)
  const titleLen = item.title.length;
  const fontSize =
    titleLen > 48
      ? Math.round(w * 0.056)
      : titleLen > 32
        ? Math.round(w * 0.064)
        : Math.round(w * 0.072);
  const lineHeight = Math.round(fontSize * 1.24);
  ctx.font = `700 ${fontSize}px "Fraunces", "Playfair Display", Georgia, serif`;
  ctx.fillStyle = '#F8F4EC';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  const titleLines = wrapCanvasLines(ctx, item.title, w - pad * 2, 3);
  const titleBlockH = titleLines.length * lineHeight;
  const titleZoneTop = prevY + prevH + Math.round(h * 0.048);
  const titleZoneBottom = Math.round(h * 0.825);
  const startTitleY = Math.max(
    titleZoneTop,
    Math.round((titleZoneTop + titleZoneBottom - titleBlockH) * 0.5)
  );
  for (let i = 0; i < titleLines.length; i++) {
    ctx.fillText(titleLines[i], pad, startTitleY + i * lineHeight);
  }

  // 4. Bottom Metadata & Slim Progress Bar
  const metaY = Math.round(h * 0.875);
  ctx.font = `600 ${Math.round(w * 0.037)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#CBD5E1';
  ctx.fillText(item.metaLeft, pad, metaY);

  if (item.metaRight) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#F3C979';
    ctx.fillText(item.metaRight, w - pad, metaY);
  }

  const barX = pad;
  const barY = Math.round(h * 0.922);
  const barW = w - pad * 2;
  const barH = Math.max(5, Math.round(h * 0.0095));
  drawRoundedRect2D(ctx, barX, barY, barW, barH, barH);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fill();

  const fillFrac = Math.max(
    0,
    Math.min(1, (item.isCompleted ? 100 : Math.max(item.progressPct, item.isUpNext ? 14 : 0)) / 100)
  );
  if (fillFrac > 0.01) {
    const fillW = Math.max(barH * 2, Math.round(barW * fillFrac));
    drawRoundedRect2D(ctx, barX, barY, fillW, barH, barH);
    const barGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    if (item.isUpNext && !item.isCompleted) {
      barGrad.addColorStop(0, '#F07143');
      barGrad.addColorStop(1, '#F3C979');
    } else {
      barGrad.addColorStop(0, '#0D9488');
      barGrad.addColorStop(1, '#2DD4BF');
    }
    ctx.fillStyle = barGrad;
    ctx.fill();
  }

  // Outer perimeter bevel stroke
  drawRoundedRect2D(ctx, 3, 3, w - 6, h - 6, radius);
  ctx.strokeStyle = isFocused ? 'rgba(243, 201, 121, 0.85)' : 'rgba(243, 201, 121, 0.34)';
  ctx.lineWidth = isFocused ? Math.max(4, w * 0.008) : Math.max(2, w * 0.004);
  ctx.stroke();

  ctx.restore();
}

function renderRearCardFaceCanvas(
  canvas: HTMLCanvasElement,
  item: ChamberMonolithCardItem
): void {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  const pad = Math.round(w * 0.082);
  const radius = Math.round(w * 0.055);

  ctx.save();
  drawRoundedRect2D(ctx, 2, 2, w - 4, h - 4, radius);
  ctx.clip();

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#101829');
  bg.addColorStop(1, '#070C15');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle engraved stone border
  drawRoundedRect2D(ctx, pad * 0.55, pad * 0.55, w - pad * 1.1, h - pad * 1.1, radius * 0.72);
  ctx.strokeStyle = 'rgba(243, 201, 121, 0.28)';
  ctx.lineWidth = Math.max(2, w * 0.004);
  ctx.stroke();

  // Top header on rear monument face
  const topY = Math.round(h * 0.105);
  ctx.font = `700 ${Math.round(w * 0.042)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2DD4BF';
  ctx.fillText(item.indexLabel, pad, topY);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#F3C979';
  ctx.font = `600 ${Math.round(w * 0.036)}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText(item.metaLeft, w - pad, topY);

  // Centered complete-sentence scientific inscription
  const cleanSummary = stripCardBackMarkup(item.summary);
  const bodySize =
    cleanSummary.length > 125
      ? Math.round(w * 0.045)
      : cleanSummary.length > 95
        ? Math.round(w * 0.049)
        : Math.round(w * 0.054);
  const lineH = Math.round(bodySize * 1.38);
  ctx.font = `500 ${bodySize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillStyle = '#E2E8F0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  const lines = wrapCanvasLines(ctx, cleanSummary, w - pad * 2.2, 6);
  const blockH = lines.length * lineH;
  const startY = Math.round((h - blockH) * 0.5);
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], w * 0.5, startY + i * lineH);
  }

  // Bottom engraved gold rule
  const ruleY = Math.round(h * 0.895);
  const ruleGrad = ctx.createLinearGradient(pad, 0, w - pad, 0);
  ruleGrad.addColorStop(0, 'rgba(243, 201, 121, 0)');
  ruleGrad.addColorStop(0.5, 'rgba(243, 201, 121, 0.65)');
  ruleGrad.addColorStop(1, 'rgba(243, 201, 121, 0)');
  ctx.strokeStyle = ruleGrad;
  ctx.lineWidth = Math.max(2, w * 0.004);
  ctx.beginPath();
  ctx.moveTo(pad, ruleY);
  ctx.lineTo(w - pad, ruleY);
  ctx.stroke();

  ctx.restore();
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0, 'rgba(3, 6, 14, 0.62)');
  g.addColorStop(0.55, 'rgba(3, 6, 14, 0.28)');
  g.addColorStop(1, 'rgba(3, 6, 14, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createChamber3DMonolithDeck(
  options: Chamber3DMonolithDeckOptions
): Chamber3DMonolithDeckHandle {
  const { accentHex, secondaryHex, nodes, maxAnisotropy, isSoftwareGl } = options;
  const rootGroup = new THREE.Group();

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    texs.push(t);
    return t;
  };

  // Shared geometries across all monolith cards in the room (zero redundant geometry buffers)
  const slabShape = buildRoundedRectShape(MONOLITH_WIDTH_M, MONOLITH_HEIGHT_M, 0.062);
  const slabGeo = trackGeo(
    new THREE.ExtrudeGeometry(slabShape, {
      depth: MONOLITH_DEPTH_M,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
      curveSegments: 8,
    })
  );
  slabGeo.translate(0, 0, -MONOLITH_DEPTH_M * 0.5);

  const facePlaneGeo = trackGeo(
    new THREE.PlaneGeometry(MONOLITH_WIDTH_M - 0.008, MONOLITH_HEIGHT_M - 0.008)
  );
  const rimHaloGeo = trackGeo(
    new THREE.PlaneGeometry(MONOLITH_WIDTH_M + 0.11, MONOLITH_HEIGHT_M + 0.11)
  );
  const proxyBoxGeo = trackGeo(
    new THREE.BoxGeometry(MONOLITH_WIDTH_M + 0.08, MONOLITH_HEIGHT_M + 0.08, 0.18)
  );

  // Sculpted classical warm-limestone & gilded-brass astronomical lectern pedestal (`y = 0..0.72m`)
  const lecternProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.76, 0.0),
    new THREE.Vector2(0.74, 0.11),
    new THREE.Vector2(0.58, 0.19),
    new THREE.Vector2(0.52, 0.27),
    new THREE.Vector2(0.32, 0.34),
    new THREE.Vector2(0.27, 0.56),
    new THREE.Vector2(0.46, 0.65),
    new THREE.Vector2(0.5, 0.72),
    new THREE.Vector2(0.0, 0.72),
  ];
  const plinthLecternGeo = trackGeo(new THREE.LatheGeometry(lecternProfile, 20));
  const plinthBrassRingGeo = trackGeo(new THREE.TorusGeometry(0.57, 0.028, 8, 28));
  const plinthUpperRingGeo = trackGeo(new THREE.TorusGeometry(0.49, 0.024, 8, 28));
  const plinthCradleArcGeo = trackGeo(
    new THREE.TorusGeometry(0.56, 0.024, 8, 24, Math.PI * 0.72)
  );
  const plinthRuneDiscGeo = trackGeo(new THREE.CircleGeometry(0.44, 24));
  const idleCrystalBeaconGeo = trackGeo(new THREE.OctahedronGeometry(0.13, 0));
  const shadowDiscGeo = trackGeo(new THREE.CircleGeometry(1.16, 24));

  // Procedural warm carved limestone fluting/grain texture for the pedestals
  const stoneCanvas = document.createElement('canvas');
  stoneCanvas.width = 128;
  stoneCanvas.height = 128;
  const sCtx = stoneCanvas.getContext('2d')!;
  sCtx.fillStyle = '#CFC3AE';
  sCtx.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 8) {
    sCtx.fillStyle = x % 16 === 0 ? 'rgba(92, 78, 58, 0.18)' : 'rgba(255, 250, 240, 0.16)';
    sCtx.fillRect(x, 0, 3, 128);
  }
  const plinthStoneTex = trackTex(new THREE.CanvasTexture(stoneCanvas));
  plinthStoneTex.colorSpace = THREE.SRGBColorSpace;
  plinthStoneTex.wrapS = THREE.RepeatWrapping;
  plinthStoneTex.wrapT = THREE.RepeatWrapping;
  plinthStoneTex.repeat.set(3, 1);

  // Inlaid glowing astronomical rune dial texture on top of each lectern
  const runeCanvas = document.createElement('canvas');
  runeCanvas.width = 128;
  runeCanvas.height = 128;
  const rCtx = runeCanvas.getContext('2d')!;
  const rg = rCtx.createRadialGradient(64, 64, 4, 64, 64, 60);
  rg.addColorStop(0, 'rgba(254, 243, 199, 0.92)');
  rg.addColorStop(0.5, 'rgba(45, 212, 191, 0.55)');
  rg.addColorStop(1, 'rgba(15, 23, 42, 0.15)');
  rCtx.fillStyle = rg;
  rCtx.fillRect(0, 0, 128, 128);
  rCtx.strokeStyle = '#F3C979';
  rCtx.lineWidth = 3;
  rCtx.beginPath();
  rCtx.arc(64, 64, 52, 0, Math.PI * 2);
  rCtx.arc(64, 64, 34, 0, Math.PI * 2);
  rCtx.stroke();
  const runeDiscTex = trackTex(new THREE.CanvasTexture(runeCanvas));
  runeDiscTex.colorSpace = THREE.SRGBColorSpace;

  const contactShadowTex = trackTex(createContactShadowTexture());
  const contactShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );

  const plinthStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: plinthStoneTex,
      roughness: 0.62,
      metalness: 0.08,
    })
  );
  const plinthBrassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xedc678,
      roughness: 0.24,
      metalness: 0.86,
      emissive: new THREE.Color(0x5c3b09),
      emissiveIntensity: 0.22,
    })
  );
  const plinthRuneMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: runeDiscTex,
      transparent: true,
      opacity: 0.88,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const idleBeaconMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: accentHex,
      roughness: 0.16,
      metalness: 0.22,
      emissive: new THREE.Color(accentHex),
      emissiveIntensity: 0.78,
    })
  );
  const proxyInvisibleMat = trackMat(
    new THREE.MeshBasicMaterial({
      visible: false,
    })
  );

  const fireTv = getFireTvProfile();
  const isCompactMobile =
    typeof window !== 'undefined' &&
    Math.min(window.innerWidth || 1280, window.innerHeight || 800) < 620;
  const texW = isSoftwareGl ? 320 : fireTv.isFireTv ? 384 : isCompactMobile ? 512 : 768;
  const texH = isSoftwareGl ? 416 : fireTv.isFireTv ? 496 : isCompactMobile ? 660 : 992;

  let sharedFireTvRearMat: THREE.MeshBasicMaterial | null = null;
  let sharedFireTvRearCanvas: HTMLCanvasElement | null = null;
  let sharedFireTvRearTex: THREE.CanvasTexture | null = null;
  if (fireTv.isFireTv && typeof document !== 'undefined') {
    sharedFireTvRearCanvas = document.createElement('canvas');
    sharedFireTvRearCanvas.width = 32;
    sharedFireTvRearCanvas.height = 32;
    const rCtx = sharedFireTvRearCanvas.getContext('2d');
    if (rCtx) {
      rCtx.fillStyle = '#151e2e';
      rCtx.fillRect(0, 0, 32, 32);
    }
    sharedFireTvRearTex = trackTex(new THREE.CanvasTexture(sharedFireTvRearCanvas));
    sharedFireTvRearTex.colorSpace = THREE.SRGBColorSpace;
    sharedFireTvRearTex.generateMipmaps = false;
    sharedFireTvRearTex.minFilter = THREE.LinearFilter;
    sharedFireTvRearMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: sharedFireTvRearTex,
        transparent: false,
      })
    );
  }

  interface CardSlotRuntime {
    index: number;
    node: ChamberCardWorldNode;
    cantQuat: THREE.Quaternion;
    pivotGroup: THREE.Group;
    slabMat: THREE.MeshStandardMaterial;
    frontCanvas: HTMLCanvasElement;
    frontTex: THREE.CanvasTexture;
    frontMat: THREE.MeshBasicMaterial;
    rearCanvas: HTMLCanvasElement;
    rearTex: THREE.CanvasTexture;
    rearMat: THREE.MeshBasicMaterial;
    rimMat: THREE.MeshBasicMaterial;
    rimMesh: THREE.Mesh;
    proxyMesh: THREE.Mesh;
    idleBeaconMesh: THREE.Mesh;
    renderedFocused: boolean;
  }

  const slots: CardSlotRuntime[] = [];
  const proxyMeshes: THREE.Mesh[] = [];
  let currentItems: readonly ChamberMonolithCardItem[] = options.items;

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const item = currentItems[i] ?? currentItems[0];

    // 1. Sculpted classical warm-limestone & gilded-brass observatory lectern (`y = 0..0.72m`) + cradle arc
    const shadowDisc = new THREE.Mesh(shadowDiscGeo, contactShadowMat);
    shadowDisc.rotation.x = -Math.PI * 0.5;
    shadowDisc.position.set(node.worldX, 0.015, node.worldZ);
    rootGroup.add(shadowDisc);

    const plinthLectern = new THREE.Mesh(plinthLecternGeo, plinthStoneMat);
    plinthLectern.position.set(node.worldX, 0, node.worldZ);
    plinthLectern.castShadow = !isSoftwareGl;
    plinthLectern.receiveShadow = !isSoftwareGl;

    const plinthRing = new THREE.Mesh(plinthBrassRingGeo, plinthBrassMat);
    plinthRing.rotation.x = Math.PI * 0.5;
    plinthRing.position.set(node.worldX, 0.21, node.worldZ);

    const plinthUpperRing = new THREE.Mesh(plinthUpperRingGeo, plinthBrassMat);
    plinthUpperRing.rotation.x = Math.PI * 0.5;
    plinthUpperRing.position.set(node.worldX, 0.71, node.worldZ);

    const runeDisc = new THREE.Mesh(plinthRuneDiscGeo, plinthRuneMat);
    runeDisc.rotation.x = -Math.PI * 0.5;
    runeDisc.position.set(node.worldX, 0.724, node.worldZ);

    const cradleArc = new THREE.Mesh(plinthCradleArcGeo, plinthBrassMat);
    cradleArc.position.set(node.worldX, 1.02, node.worldZ);
    cradleArc.rotation.set(0, node.facingYawRad, Math.PI * 1.14);

    const idleBeaconMesh = new THREE.Mesh(idleCrystalBeaconGeo, idleBeaconMat);
    idleBeaconMesh.position.set(node.worldX, 1.04, node.worldZ);

    rootGroup.add(
      plinthLectern,
      plinthRing,
      plinthUpperRing,
      runeDisc,
      cradleArc,
      idleBeaconMesh
    );

    // 2. Rotating 3D Monolith Pivot Group at `(node.worldX, node.worldY, node.worldZ)`
    const pivotGroup = new THREE.Group();
    pivotGroup.position.set(node.worldX, node.worldY, node.worldZ);
    rootGroup.add(pivotGroup);

    const slabMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1b2434,
        roughness: 0.28,
        metalness: 0.68,
        emissive: new THREE.Color(accentHex),
        emissiveIntensity: 0.08,
        transparent: true,
        opacity: 1,
      })
    );
    const slabMesh = new THREE.Mesh(slabGeo, slabMat);
    slabMesh.castShadow = !isSoftwareGl;
    slabMesh.receiveShadow = !isSoftwareGl;
    pivotGroup.add(slabMesh);

    // Front face texture & mesh (`z = +0.041m`, crisp readable surface on both lit and shadow sides)
    const frontCanvas = document.createElement('canvas');
    frontCanvas.width = texW;
    frontCanvas.height = texH;
    if (item) {
      renderFrontCardFaceCanvas(frontCanvas, item, false);
    }
    const frontTex = trackTex(new THREE.CanvasTexture(frontCanvas));
    frontTex.colorSpace = THREE.SRGBColorSpace;
    frontTex.anisotropy = maxAnisotropy;

    if (fireTv.isFireTv) {
      frontTex.generateMipmaps = false;
      frontTex.minFilter = THREE.LinearFilter;
    }

    const frontMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: frontTex,
        transparent: true,
        opacity: 1,
      })
    );
    const frontMesh = new THREE.Mesh(facePlaneGeo, frontMat);
    frontMesh.position.z = MONOLITH_DEPTH_M * 0.5 + 0.0135;
    pivotGroup.add(frontMesh);

    // Engraved rear monument face (`z = -0.041m`, rotated `Math.PI` around Y so readable when flipped 180° or viewed from behind!)
    let rearCanvas: HTMLCanvasElement;
    let rearTex: THREE.CanvasTexture;
    let rearMat: THREE.MeshBasicMaterial;
    if (fireTv.isFireTv && sharedFireTvRearCanvas && sharedFireTvRearTex && sharedFireTvRearMat) {
      rearCanvas = sharedFireTvRearCanvas;
      rearTex = sharedFireTvRearTex;
      rearMat = sharedFireTvRearMat;
    } else {
      rearCanvas = document.createElement('canvas');
      rearCanvas.width = texW;
      rearCanvas.height = texH;
      if (item) {
        renderRearCardFaceCanvas(rearCanvas, item);
      }
      rearTex = trackTex(new THREE.CanvasTexture(rearCanvas));
      rearTex.colorSpace = THREE.SRGBColorSpace;
      rearTex.anisotropy = maxAnisotropy;
      rearMat = trackMat(
        new THREE.MeshBasicMaterial({
          map: rearTex,
          transparent: true,
          opacity: 1,
        })
      );
    }
    const rearMesh = new THREE.Mesh(facePlaneGeo, rearMat);
    rearMesh.position.z = -(MONOLITH_DEPTH_M * 0.5 + 0.0135);
    rearMesh.rotation.y = Math.PI;
    pivotGroup.add(rearMesh);

    // Subtle localized rim halo behind card (`z = 0`, zero full-screen glare!)
    const rimMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: secondaryHex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const rimMesh = new THREE.Mesh(rimHaloGeo, rimMat);
    rimMesh.visible = false;
    pivotGroup.add(rimMesh);

    // Fast simplified collision proxy box for `THREE.Raycaster`
    const proxyMesh = new THREE.Mesh(proxyBoxGeo, proxyInvisibleMat);
    proxyMesh.userData.cardIndex = i;
    pivotGroup.add(proxyMesh);
    proxyMeshes.push(proxyMesh);

    // Precompute local gallery cant quaternion
    const cantEuler = new THREE.Euler(
      (node.cantRotXDeg * Math.PI) / 180,
      (node.cantRotYDeg * Math.PI) / 180,
      (node.cantRollZDeg * Math.PI) / 180,
      'ZYX'
    );
    const cantQ = new THREE.Quaternion().setFromEuler(cantEuler);

    slots.push({
      index: i,
      node,
      cantQuat: cantQ,
      pivotGroup,
      slabMat,
      frontCanvas,
      frontTex,
      frontMat,
      rearCanvas,
      rearTex,
      rearMat,
      rimMat,
      rimMesh,
      proxyMesh,
      idleBeaconMesh,
      renderedFocused: false,
    });
  }

  return {
    group: rootGroup,
    updateItems: (nextItems: readonly ChamberMonolithCardItem[]) => {
      currentItems = nextItems;
      for (let i = 0; i < slots.length; i++) {
        const slot = slots[i];
        const item = currentItems[i];
        if (!item) continue;
        renderFrontCardFaceCanvas(slot.frontCanvas, item, slot.renderedFocused);
        slot.frontTex.needsUpdate = true;
        if (!fireTv.isFireTv) {
          renderRearCardFaceCanvas(slot.rearCanvas, item);
          slot.rearTex.needsUpdate = true;
        }
      }
    },
    syncFrame: (sync: Chamber3DMonolithFrameSync) => {
      for (let i = 0; i < slots.length; i++) {
        const slot = slots[i];
        const reveal = Math.max(0, Math.min(1, sync.conjureReveals[i] ?? 0));
        if (reveal <= 0.004) {
          slot.pivotGroup.visible = false;
          slot.idleBeaconMesh.visible = true;
          slot.idleBeaconMesh.position.y =
            1.02 + Math.sin(sync.timeSec * 2.1 + i * 0.85) * 0.04;
          slot.idleBeaconMesh.rotation.y = sync.timeSec * 0.9 + i * 0.7;
          continue;
        }
        slot.idleBeaconMesh.visible = false;
        slot.pivotGroup.visible = true;

        const isFocused = i === sync.focusedIndex;
        const isHovered = i === sync.hoveredIndex;
        const isGrabbed = i === sync.grabbedIndex;

        if (isFocused !== slot.renderedFocused && currentItems[i]) {
          slot.renderedFocused = isFocused;
          renderFrontCardFaceCanvas(slot.frontCanvas, currentItems[i], isFocused);
          slot.frontTex.needsUpdate = true;
        }

        // Smooth conjure levitation rise + gentle breath float
        const smoothReveal = reveal * reveal * (3 - 2 * reveal);
        const floatBob = Math.sin(sync.timeSec * 1.65 + i * 0.9) * 0.022 * smoothReveal;
        const conjureRiseY = (1 - smoothReveal) * -0.48;
        slot.pivotGroup.position.set(
          slot.node.worldX,
          slot.node.worldY + conjureRiseY + floatBob,
          slot.node.worldZ
        );

        const conjureScale = 0.45 + 0.55 * smoothReveal;
        const grabScale = isGrabbed ? 1.035 : isHovered ? 1.018 : 1.0;
        slot.pivotGroup.scale.setScalar(conjureScale * grabScale);

        // Combine base inward arc yaw * interactive 3D spin quaternion * subtle gallery cant
        _baseYawQuat.setFromAxisAngle(_yAxis, slot.node.facingYawRad);
        const sq = sync.spinQuats[i];
        if (sq) {
          // Note: CSS +Y is downward while Three.js +Y is upward, and CSS +Z faces viewer (`+Z` in card local space):
          // flipping Y & Z components maps `spatialCardSpinPhysics` pointer drag 1-to-1 into Three.js local space!
          _spinQuat.set(sq.x, -sq.y, -sq.z, sq.w).normalize();
        } else {
          _spinQuat.identity();
        }
        _cantQuat.copy(slot.cantQuat);
        _combinedQuat.copy(_baseYawQuat).multiply(_spinQuat).multiply(_cantQuat);
        slot.pivotGroup.quaternion.copy(_combinedQuat);

        slot.slabMat.opacity = smoothReveal;
        slot.frontMat.opacity = smoothReveal;
        slot.rearMat.opacity = smoothReveal;
        slot.slabMat.emissiveIntensity = isGrabbed
          ? 0.34
          : isHovered || isFocused
            ? 0.20
            : 0.07;

        const haloOpacity = (isGrabbed ? 0.22 : isHovered ? 0.14 : isFocused ? 0.08 : 0) * smoothReveal;
        slot.rimMesh.visible = haloOpacity > 0.01;
        slot.rimMat.opacity = haloOpacity;
      }
    },
    raycastCardAtNdc: (ndcX: number, ndcY: number, camera: THREE.Camera) => {
      _ndcVec2.set(ndcX, ndcY);
      _raycaster.setFromCamera(_ndcVec2, camera);
      const hits = _raycaster.intersectObjects(proxyMeshes, false);
      for (let i = 0; i < hits.length; i++) {
        const hit = hits[i];
        const cardIndex = hit.object.userData.cardIndex;
        if (typeof cardIndex === 'number' && slots[cardIndex]?.pivotGroup.visible) {
          return { cardIndex, distanceM: hit.distance };
        }
      }
      return null;
    },
    dispose: () => {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
      for (const t of texs) t.dispose();
    },
  };
}
