import React, { useEffect, useRef } from 'react';

interface SpatialCanopyProps {
  children: React.ReactNode;
  className?: string;
  'data-testid'?: string;
}

/**
 * Computes concave VR canopy cant angles, wrap-around depth Z, and staggered
 * ambient float timing for a spatial destination card.
 *
 * @param colNorm Horizontal position in [-1..1] (-1 = left edge, 0 = center, +1 = right edge)
 * @param rowNorm Vertical position in [-1..1] (-1 = top edge, 0 = center, +1 = bottom edge)
 * @param index   Card order index for phase-staggered organic breathing & depth settle
 */
export function getSpatialCardVars(
  colNorm: number,
  rowNorm: number,
  index: number
): React.CSSProperties {
  // Concave cylindrical wrap: left cards angle gently right (+deg), right cards angle left (-deg)
  const cantY = -colNorm * 3.8;
  // Top cards tilt gently downward (-deg), bottom cards tilt gently upward (+deg)
  const cantX = rowNorm * 2.4;
  // Subtle wrap-around Z depth (0..4px) so top cards stay cleanly inside their grid slot
  const edgeDist = Math.hypot(colNorm * 0.65, rowNorm * 0.55);
  const depthZ = Math.round(edgeDist * 4.2 * 10) / 10;
  // Non-negative staggered float start so every card renders calmly at rest (0,0,0)
  // on frame 0 and eases smoothly with zero initial velocity into gentle breathing
  const floatDelay = index * 0.3;

  return {
    '--card-cant-y': `${cantY.toFixed(2)}deg`,
    '--card-cant-x': `${cantX.toFixed(2)}deg`,
    '--card-depth-z': `${depthZ.toFixed(1)}px`,
    '--card-float-delay': `${floatDelay.toFixed(2)}s`,
  } as React.CSSProperties;
}

/**
 * Spatial VR-inspired 3D perspective stage that wraps destination cards in a gentle
 * concave canopy and drives smoothly damped pointer/gaze parallax & sunlit specular
 * sheen via CSS custom properties (zero React re-renders, zero idle rAF burn).
 */
export const SpatialCanopy: React.FC<SpatialCanopyProps> = ({
  children,
  className = '',
  'data-testid': testId,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;
    let active = false;

    const applyVars = () => {
      el.style.setProperty('--gaze-x', curX.toFixed(4));
      el.style.setProperty('--gaze-y', curY.toFixed(4));
      const sheenX = (50 + curX * 34).toFixed(1);
      const sheenY = (24 + curY * 32).toFixed(1);
      el.style.setProperty('--sheen-x', `${sheenX}%`);
      el.style.setProperty('--sheen-y', `${sheenY}%`);
    };

    const tick = () => {
      const dx = targetX - curX;
      const dy = targetY - curY;
      curX += dx * 0.14;
      curY += dy * 0.14;
      applyVars();

      if (Math.abs(dx) < 0.0015 && Math.abs(dy) < 0.0015) {
        curX = targetX;
        curY = targetY;
        applyVars();
        active = false;
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!active) {
        active = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetX = Math.max(-1, Math.min(1, nx));
      targetY = Math.max(-1, Math.min(1, ny));
      kick();
    };

    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
      kick();
    };

    el.addEventListener('pointermove', onPointerMove, { passive: true });
    el.addEventListener('pointerleave', onPointerLeave, { passive: true });
    el.addEventListener('pointercancel', onPointerLeave, { passive: true });

    return () => {
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', onPointerLeave);
      el.removeEventListener('pointercancel', onPointerLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid={testId}
      className={`odyssey-spatial-canopy ${className}`}
    >
      {children}
    </div>
  );
};
