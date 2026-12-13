/**
 * First-Person Peripheral Arctic Tern Wing Renderer for Odyssey's 360° Cosmic Flight.
 *
 * Elevates Odie's peripheral shoulder-wing silhouette from `BirdFlightOverlay` for
 * free 3D cosmic flight across galaxy clusters, galaxies, and gossamer light strands:
 *   • Asymmetric Spruce Teal (`#32897D -> #15443E`) left wing & Midnight Navy (`#2B567C -> #102436`)
 *     right wing matching Odyssey's iconic Arctic tern palette
 *   • Sunlit warm-parchment leading edge + subtle aurora nebula rim reflection from the nearest cluster
 *   • Sculpted covert feather contour ribs (zero `ctx.clip()` stencil passes)
 *   • Ethereal starlight wingtip slipstream ribbons during brisk 3D glides & strand rides
 *   • Smoothly tucks downward out of sight (`alpha -> 0`) when settled near 3D cards
 */

import type { OdieCosmicWingState } from './cosmicUniverseMath';

interface WingPoint2D {
  x: number;
  y: number;
}

export class OdieCosmicWingCanvasController {
  private leftTrail: WingPoint2D[] = [];
  private rightTrail: WingPoint2D[] = [];
  private wasClear = true;

  public render(
    canvas: HTMLCanvasElement,
    width: number,
    height: number,
    wings: OdieCosmicWingState,
    nearestClusterAccentHex: string
  ): void {
    const ctx = canvas.getContext('2d');
    if (!ctx || width <= 0 || height <= 0) return;

    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);
    const targetW = Math.max(1, Math.round(width * dpr));
    const targetH = Math.max(1, Math.round(height * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      this.wasClear = false;
    }

    if (wings.alpha <= 0.006) {
      if (!this.wasClear) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        this.leftTrail.length = 0;
        this.rightTrail.length = 0;
        this.wasClear = true;
      }
      return;
    }

    this.wasClear = false;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const minDim = Math.min(width, height);
    const shoulderRootSpan = Math.min(width * 0.26, minDim * 0.30);
    const crestHeight = Math.min(height * 0.155, 138);

    const drawSideWing = (side: -1 | 1): WingPoint2D => {
      const isLeft = side < 0;
      const bankLift = side * Math.sin(wings.bankRad) * height * 0.105;
      const flapLift = -wings.flapOffset * height * 0.048;
      const tuckDown = wings.tuckProgress * height * 0.215;

      const rootLeadX = isLeft ? shoulderRootSpan : width - shoulderRootSpan;
      const rootLeadY = height + 26 + tuckDown;

      const carpalX = isLeft ? shoulderRootSpan * 0.55 : width - shoulderRootSpan * 0.55;
      const carpalY =
        height - crestHeight * 0.86 + bankLift * 0.72 + flapLift * 0.82 + tuckDown;

      const outerX = isLeft ? -44 : width + 44;
      const outerLeadY =
        height - crestHeight * 1.44 + bankLift * 1.24 + flapLift * 1.36 + tuckDown;

      const chordDepth = Math.min(crestHeight * 0.82, 112);
      const outerTrailY = outerLeadY + chordDepth;

      const rootTrailX = isLeft ? shoulderRootSpan * 0.40 : width - shoulderRootSpan * 0.40;
      const rootTrailY = height + 40 + tuckDown;

      const leadCtrl1X = isLeft ? shoulderRootSpan * 0.87 : width - shoulderRootSpan * 0.87;
      const leadCtrl1Y =
        height - crestHeight * 0.42 + bankLift * 0.42 + flapLift * 0.45 + tuckDown;

      const leadCtrl2X = isLeft ? shoulderRootSpan * 0.18 : width - shoulderRootSpan * 0.18;
      const leadCtrl2Y =
        height - crestHeight * 1.22 + bankLift * 1.06 + flapLift * 1.15 + tuckDown;

      const trailCtrlX = isLeft ? shoulderRootSpan * 0.24 : width - shoulderRootSpan * 0.24;
      const trailCtrlY =
        outerTrailY + chordDepth * 0.22 + bankLift * 0.55 + flapLift * 0.45;

      ctx.save();
      ctx.globalAlpha = wings.alpha;

      // 1. Soft nocturnal underside depth shadow separating airfoil from the cosmos
      ctx.save();
      ctx.translate(0, 9);
      ctx.globalAlpha = wings.alpha * 0.28;
      ctx.beginPath();
      ctx.moveTo(rootLeadX, rootLeadY);
      ctx.quadraticCurveTo(leadCtrl1X, leadCtrl1Y, carpalX, carpalY);
      ctx.quadraticCurveTo(leadCtrl2X, leadCtrl2Y, outerX, outerLeadY);
      ctx.lineTo(outerX, outerTrailY);
      ctx.quadraticCurveTo(trailCtrlX, trailCtrlY, rootTrailX, rootTrailY);
      ctx.closePath();
      ctx.fillStyle = '#030812';
      ctx.fill();
      ctx.restore();

      // 2. Primary sculpted wing blade silhouette
      ctx.beginPath();
      ctx.moveTo(rootLeadX, rootLeadY);
      ctx.quadraticCurveTo(leadCtrl1X, leadCtrl1Y, carpalX, carpalY);
      ctx.quadraticCurveTo(leadCtrl2X, leadCtrl2Y, outerX, outerLeadY);
      ctx.lineTo(outerX, outerTrailY);
      ctx.quadraticCurveTo(trailCtrlX, trailCtrlY, rootTrailX, rootTrailY);
      ctx.closePath();

      const grad = ctx.createLinearGradient(
        rootLeadX,
        carpalY,
        outerX,
        outerLeadY + chordDepth * 0.42
      );
      if (isLeft) {
        grad.addColorStop(0, '#32897D');
        grad.addColorStop(0.5, '#21635A');
        grad.addColorStop(1, '#123A35');
      } else {
        grad.addColorStop(0, '#2B567C');
        grad.addColorStop(0.5, '#1B3954');
        grad.addColorStop(1, '#0E2031');
      }
      ctx.fillStyle = grad;
      ctx.fill();

      // 3. Upper covert plumage highlight band tinted gently by the surrounding nebula glow
      const insetSign = isLeft ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(rootLeadX + insetSign * 8, rootLeadY + 6);
      ctx.quadraticCurveTo(
        leadCtrl1X + insetSign * 6,
        leadCtrl1Y + 9,
        carpalX,
        carpalY + 9
      );
      ctx.quadraticCurveTo(leadCtrl2X, leadCtrl2Y + 9, outerX, outerLeadY + 9);
      ctx.lineTo(outerX, outerLeadY + chordDepth * 0.44);
      ctx.quadraticCurveTo(
        carpalX,
        carpalY + chordDepth * 0.44,
        rootTrailX - insetSign * 12,
        rootTrailY
      );
      ctx.closePath();
      ctx.fillStyle = isLeft
        ? 'rgba(130, 212, 198, 0.17)'
        : 'rgba(122, 174, 222, 0.17)';
      ctx.fill();

      // 4. Swept primary & secondary feather contour ribs
      ctx.strokeStyle = 'rgba(250, 244, 232, 0.25)';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(rootLeadX + insetSign * 18, height + 16 + tuckDown);
      ctx.quadraticCurveTo(
        carpalX + insetSign * 4,
        carpalY + chordDepth * 0.34,
        outerX,
        outerLeadY + chordDepth * 0.42
      );
      ctx.stroke();

      ctx.strokeStyle = 'rgba(250, 244, 232, 0.15)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(rootTrailX - insetSign * 8, height + 22 + tuckDown);
      ctx.quadraticCurveTo(
        carpalX + insetSign * 4,
        carpalY + chordDepth * 0.64,
        outerX,
        outerLeadY + chordDepth * 0.74
      );
      ctx.stroke();

      // 5. Subtle cosmic nebula sheen along the carpal ridge
      ctx.save();
      ctx.globalAlpha = wings.alpha * 0.32;
      ctx.beginPath();
      ctx.moveTo(rootLeadX, rootLeadY);
      ctx.quadraticCurveTo(leadCtrl1X, leadCtrl1Y, carpalX, carpalY);
      ctx.quadraticCurveTo(leadCtrl2X, leadCtrl2Y, outerX, outerLeadY);
      ctx.strokeStyle = nearestClusterAccentHex;
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();

      // 6. Crisp sunlit warm-parchment leading-edge highlight
      ctx.beginPath();
      ctx.moveTo(rootLeadX, rootLeadY);
      ctx.quadraticCurveTo(leadCtrl1X, leadCtrl1Y, carpalX, carpalY);
      ctx.quadraticCurveTo(leadCtrl2X, leadCtrl2Y, outerX, outerLeadY);
      ctx.strokeStyle = 'rgba(255, 251, 240, 0.90)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.stroke();

      // 7. Delicate trailing-edge rim against deep space
      ctx.beginPath();
      ctx.moveTo(outerX, outerTrailY);
      ctx.quadraticCurveTo(trailCtrlX, trailCtrlY, rootTrailX, rootTrailY);
      ctx.strokeStyle = 'rgba(243, 201, 121, 0.34)';
      ctx.lineWidth = 1.35;
      ctx.stroke();

      ctx.restore();

      return {
        x: isLeft ? 14 : width - 14,
        y: outerLeadY + 18,
      };
    };

    const leftTip = drawSideWing(-1);
    const rightTip = drawSideWing(1);

    // Update & render ethereal starlight wingtip slipstreams
    this.leftTrail.push({ x: leftTip.x + 12, y: leftTip.y + 4 });
    this.rightTrail.push({ x: rightTip.x - 12, y: rightTip.y + 4 });
    while (this.leftTrail.length > 14) this.leftTrail.shift();
    while (this.rightTrail.length > 14) this.rightTrail.shift();

    // Gently drift historical trail points inward & downward to convey forward cosmic flight
    for (let i = 0; i < this.leftTrail.length - 1; i++) {
      this.leftTrail[i].x += 2.2;
      this.leftTrail[i].y += 1.4;
    }
    for (let i = 0; i < this.rightTrail.length - 1; i++) {
      this.rightTrail[i].x -= 2.2;
      this.rightTrail[i].y += 1.4;
    }

    if (wings.slipstreamAlpha > 0.015) {
      const drawSlipRibbon = (pts: WingPoint2D[]) => {
        if (pts.length < 3) return;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 1; i < pts.length; i++) {
          const frac = i / (pts.length - 1);
          ctx.beginPath();
          ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
          ctx.lineTo(pts[i].x, pts[i].y);
          ctx.strokeStyle = `rgba(255, 248, 228, ${(
            wings.slipstreamAlpha *
            frac *
            0.52
          ).toFixed(3)})`;
          ctx.lineWidth = 0.8 + frac * 2.4;
          ctx.stroke();
        }
        ctx.restore();
      };
      drawSlipRibbon(this.leftTrail);
      drawSlipRibbon(this.rightTrail);
    }
  }
}
