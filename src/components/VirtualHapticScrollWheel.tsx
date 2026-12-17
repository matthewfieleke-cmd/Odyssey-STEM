import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { SpatialCardTactileController } from '../engine/spatialCardHaptics';
import {
  createVirtualScrollWheelState,
  dragVirtualScrollWheel,
  grabVirtualScrollWheel,
  projectVirtualWheelRidges,
  releaseVirtualScrollWheel,
  stepVirtualScrollWheel,
  type ProjectedWheelKnurlRidge,
} from '../engine/virtualScrollWheelMath';
import { useMobileViewport } from '../hooks/useMobileViewport';

export interface VirtualHapticScrollWheelProps {
  /** Emits signed depth thrust units (>0 fly forward, <0 fly backward) matching desktop wheel feel. */
  onThrust: (thrustUnits: number) => void;
  /** Shared tactile haptic & muted-gated machined click controller. */
  tactileController: SpatialCardTactileController | null;
  /** Respects user sound mute toggle for subtle Web Audio detent clicks (haptics always active on device). */
  soundMuted: boolean;
  /** Normalized cosmic depth [0..1] for screen-reader value feedback. */
  depthProgress01?: number;
  /** Temporarily hides wheel if mobile side-by-side card comparison needs full width. */
  hidden?: boolean;
  /** Optional custom accessible label for non-space contexts such as the Great Hall. */
  ariaLabel?: string;
  /** Enables fine-grained meter-scale thrust & prompt stopping for on-foot 3D character walking. */
  walkingMode?: boolean;
  /** Optional ref to the underlying slider element for zero-rerender imperative aria-valuenow updates. */
  sliderRef?: React.RefObject<HTMLDivElement | null>;
}

/**
 * Right-Edge Machined 3D Knurled Virtual Haptic Scroll Wheel for Mobile & Touch Explorers.
 *
 * Replicates the smooth forward/backward momentum of a physical mouse scroll wheel:
 *   • Roll thumb UP to fly deeper into space; roll thumb DOWN to reverse out
 *   • Flick to coast on flywheel inertia; touch while spinning to catch & brake instantly
 *   • Zero visible text labels — pure tactile nocturnal-observatory instrument craft
 */
export const VirtualHapticScrollWheel: React.FC<VirtualHapticScrollWheelProps> = ({
  onThrust,
  tactileController,
  soundMuted,
  depthProgress01 = 0,
  hidden = false,
  ariaLabel = 'Virtual haptic scroll wheel: roll upward to fly deeper into space, roll downward to fly back out',
  walkingMode = false,
  sliderRef,
}) => {
  const wheelStateRef = useRef(createVirtualScrollWheelState());
  const pointerSessionRef = useRef<{
    pointerId: number | null;
    lastY: number;
    lastTs: number;
  }>({
    pointerId: null,
    lastY: 0,
    lastTs: 0,
  });
  const rafRef = useRef<number>(0);
  const lastFrameTsRef = useRef<number>(0);

  const onThrustRef = useRef(onThrust);
  onThrustRef.current = onThrust;
  const soundMutedRef = useRef(soundMuted);
  soundMutedRef.current = soundMuted;
  const tactileRef = useRef(tactileController);
  tactileRef.current = tactileController;
  const walkingModeRef = useRef(walkingMode);
  walkingModeRef.current = walkingMode;

  const [ridges, setRidges] = useState<ProjectedWheelKnurlRidge[]>(() =>
    projectVirtualWheelRidges(0)
  );
  const [glowEnergy, setGlowEnergy] = useState<number>(0);
  const [isGrabbed, setIsGrabbed] = useState<boolean>(false);

  const syncVisuals = useCallback(() => {
    const st = wheelStateRef.current;
    setRidges(projectVirtualWheelRidges(st.angleRad));
    setGlowEnergy(st.glowEnergy01);
  }, []);

  const ensureCoastLoop = useCallback(() => {
    if (rafRef.current) return;

    const loop = (nowMs: number) => {
      const dtSec = lastFrameTsRef.current
        ? Math.min(0.064, Math.max(0.004, (nowMs - lastFrameTsRef.current) / 1000))
        : 0.016;
      lastFrameTsRef.current = nowMs;

      const isWalk = walkingModeRef.current;
      const step = stepVirtualScrollWheel(wheelStateRef.current, dtSec, {
        walkingMode: isWalk,
      });
      const minEmit = isWalk ? 0.002 : 0.05;
      if (Math.abs(step.thrustUnits) > minEmit) {
        onThrustRef.current(step.thrustUnits);
      }
      if (step.detentTicks > 0) {
        tactileRef.current?.onWheelDetentTick(
          step.speedNorm01,
          soundMutedRef.current
        );
      }
      syncVisuals();

      if (step.isActive) {
        rafRef.current = window.requestAnimationFrame(loop);
      } else {
        rafRef.current = 0;
        lastFrameTsRef.current = 0;
      }
    };

    lastFrameTsRef.current =
      typeof performance !== 'undefined' ? performance.now() : Date.now();
    rafRef.current = window.requestAnimationFrame(loop);
  }, [syncVisuals]);

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    tactileRef.current?.unlock(soundMutedRef.current);

    const { caughtFastSpin } = grabVirtualScrollWheel(wheelStateRef.current);
    tactileRef.current?.onWheelGrab(caughtFastSpin, soundMutedRef.current);

    pointerSessionRef.current = {
      pointerId: e.pointerId,
      lastY: e.clientY,
      lastTs: typeof performance !== 'undefined' ? performance.now() : Date.now(),
    };
    setIsGrabbed(true);
    syncVisuals();

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic test pointers
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const sess = pointerSessionRef.current;
    if (sess.pointerId !== e.pointerId) return;
    e.stopPropagation();

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const dtSec = Math.max(0.004, Math.min(0.064, (now - sess.lastTs) / 1000));
    const deltaY = e.clientY - sess.lastY;
    sess.lastY = e.clientY;
    sess.lastTs = now;

    if (Math.abs(deltaY) < 0.1) return;

    const isWalk = walkingModeRef.current;
    const out = dragVirtualScrollWheel(wheelStateRef.current, deltaY, dtSec, {
      walkingMode: isWalk,
    });
    const minEmit = isWalk ? 0.002 : 0.05;
    if (Math.abs(out.thrustUnits) > minEmit) {
      onThrustRef.current(out.thrustUnits);
    }
    if (out.detentTicks > 0) {
      tactileRef.current?.onWheelDetentTick(
        out.speedNorm01,
        soundMutedRef.current
      );
    }
    syncVisuals();
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const sess = pointerSessionRef.current;
    if (sess.pointerId !== e.pointerId) return;
    e.stopPropagation();

    sess.pointerId = null;
    setIsGrabbed(false);
    releaseVirtualScrollWheel(wheelStateRef.current, {
      walkingMode: walkingModeRef.current,
    });
    ensureCoastLoop();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const isWalk = walkingModeRef.current;
    if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      e.stopPropagation();
      const out = dragVirtualScrollWheel(wheelStateRef.current, -18, 0.016, {
        walkingMode: isWalk,
      });
      releaseVirtualScrollWheel(wheelStateRef.current, { walkingMode: isWalk });
      onThrustRef.current(out.thrustUnits);
      tactileRef.current?.onWheelDetentTick(0.45, soundMutedRef.current);
      syncVisuals();
      ensureCoastLoop();
    } else if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault();
      e.stopPropagation();
      const out = dragVirtualScrollWheel(wheelStateRef.current, 18, 0.016, {
        walkingMode: isWalk,
      });
      releaseVirtualScrollWheel(wheelStateRef.current, { walkingMode: isWalk });
      onThrustRef.current(out.thrustUnits);
      tactileRef.current?.onWheelDetentTick(0.45, soundMutedRef.current);
      syncVisuals();
      ensureCoastLoop();
    }
  };

  const { showTouchControls, isMobileLandscape } = useMobileViewport();

  if (!showTouchControls) {
    return null;
  }

  return (
    <aside
      data-web-hud="true"
      data-testid="virtual-haptic-scroll-wheel-aside"
      className={`fixed top-1/2 right-safe z-30 -translate-y-1/2 transition-opacity duration-200 ${
        hidden
          ? 'pointer-events-none opacity-0'
          : 'pointer-events-auto opacity-100'
      }`}
    >
      <div
        ref={sliderRef}
        data-testid="virtual-haptic-scroll-wheel"
        role="slider"
        tabIndex={0}
        aria-orientation="vertical"
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(depthProgress01 * 100)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onKeyDown={handleKeyDown}
        className={`group relative flex ${
          isMobileLandscape ? 'h-[128px] w-[44px]' : 'h-[172px] w-[46px]'
        } cursor-ns-resize touch-none items-center justify-center rounded-2xl focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none`}
      >
        {/* Outer Recessed Anodized Bezel Housing */}
        <div
          aria-hidden="true"
          style={{
            borderColor: isGrabbed
              ? 'rgba(243, 201, 121, 0.58)'
              : `rgba(255, 255, 255, ${(0.14 + glowEnergy * 0.18).toFixed(3)})`,
            boxShadow: isGrabbed
              ? '0 10px 26px rgba(0, 0, 0, 0.85), 0 0 16px rgba(243, 201, 121, 0.24)'
              : '0 10px 24px rgba(0, 0, 0, 0.78)',
          }}
          className={`relative flex ${
            isMobileLandscape ? 'h-[108px] w-[22px]' : 'h-[146px] w-[24px]'
          } flex-col items-center overflow-hidden rounded-full border bg-[#050C18]/94 p-[2px] transition-colors duration-150`}
        >
          {/* 3D Cylindrical Drum Barrel */}
          <div className="relative h-full w-full overflow-hidden rounded-full bg-gradient-to-b from-[#02050B] via-[#112036] to-[#02050B]">
            {/* Cylindrical Left-Right Metallic Curvature Shading */}
            <div
              style={{
                background:
                  'linear-gradient(90deg, rgba(2,6,14,0.78) 0%, rgba(255,248,232,0.09) 34%, rgba(45,212,191,0.07) 64%, rgba(2,6,14,0.82) 100%)',
              }}
              className="pointer-events-none absolute inset-0"
            />

            {/* Dynamic 3D Foreshortened Machined Knurl Ridges */}
            {ridges.map((ridge) => {
              const alpha =
                (ridge.isMajorGroove ? 0.42 : 0.24) * ridge.foreshorten01 +
                ridge.specular01 * (0.34 + glowEnergy * 0.24);
              const heightPx = ridge.isMajorGroove
                ? 1.5 + ridge.foreshorten01 * 0.9
                : 1.0 + ridge.foreshorten01 * 0.6;
              const widthPct = 66 + ridge.foreshorten01 * 22;

              return (
                <span
                  key={ridge.id}
                  style={{
                    top: `${(ridge.yNorm01 * 100).toFixed(2)}%`,
                    height: `${heightPx.toFixed(2)}px`,
                    width: `${widthPct.toFixed(1)}%`,
                    opacity: Math.min(0.95, alpha).toFixed(3),
                    backgroundColor: ridge.isMajorGroove
                      ? '#F3C979'
                      : '#CBD5E1',
                    boxShadow:
                      ridge.specular01 > 0.35
                        ? '0 1px 2px rgba(0, 0, 0, 0.92)'
                        : undefined,
                  }}
                  className="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                />
              );
            })}

            {/* Top & Bottom Cylindrical Shadow Falloff Caps */}
            <div
              style={{
                background:
                  'linear-gradient(180deg, rgba(2,5,12,0.95) 0%, rgba(2,5,12,0.22) 22%, rgba(2,5,12,0) 50%, rgba(2,5,12,0.24) 78%, rgba(2,5,12,0.96) 100%)',
              }}
              className="pointer-events-none absolute inset-0"
            />
          </div>
        </div>
      </div>
    </aside>
  );
};
