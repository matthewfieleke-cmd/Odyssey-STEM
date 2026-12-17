import React, { useEffect, useRef, useState } from 'react';
import { computeThumbstickVector } from '../engine/mobileLandscapeLayout';

export interface MobileWalkThumbstickProps {
  /** Called every animation frame while deflected, and once with zeros on release. */
  onStickMove: (
    moveRight: number,
    moveForward: number,
    dtSec: number,
    sprintHeld: boolean
  ) => void;
  /** Optional audio/haptic unlock callback on initial thumb touch. */
  onEngage?: () => void;
  /** Hide during intro curtain, avatar loading cover, or card dive transitions. */
  hidden?: boolean;
  /** Accessible label describing what the thumbstick controls. */
  ariaLabel?: string;
}

const STICK_OUTER_PX = 94;
const STICK_KNOB_PX = 38;
const STICK_MAX_TRAVEL_PX = (STICK_OUTER_PX - STICK_KNOB_PX) * 0.5 - 2; // ~26px clean travel

/**
 * Ergonomic Bottom-Left 360° Analog Walking Thumbstick for Horizontal (Landscape) Mobile Play.
 *
 * Designed for natural two-thumb handheld control:
 *   • Left thumb walks/strafes Odysseus smoothly in any direction (push to outer rim to sprint)
 *   • Right thumb simultaneously drags the 3D scene to look around 360° or rolls the scroll wheel
 *   • Zero pointer bleed to the underlying 3D canvas; clean horizontal safe-area inset for notches
 */
export const MobileWalkThumbstick: React.FC<MobileWalkThumbstickProps> = ({
  onStickMove,
  onEngage,
  hidden = false,
  ariaLabel = 'Left walking thumbstick: drag up to walk forward, down to step back, left or right to strafe',
}) => {
  const onStickMoveRef = useRef(onStickMove);
  onStickMoveRef.current = onStickMove;
  const onEngageRef = useRef(onEngage);
  onEngageRef.current = onEngage;

  const baseRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const centerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const sampleRef = useRef({
    moveRight: 0,
    moveForward: 0,
    sprintHeld: false,
    active: false,
  });
  const rafRef = useRef<number>(0);
  const lastTsRef = useRef<number>(0);

  const [knobPos, setKnobPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isActive, setIsActive] = useState(false);
  const [isSprinting, setIsSprinting] = useState(false);

  const stopLoopAndZero = () => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    lastTsRef.current = 0;
    const wasActive = sampleRef.current.active;
    sampleRef.current = { moveRight: 0, moveForward: 0, sprintHeld: false, active: false };
    pointerIdRef.current = null;
    setIsActive(false);
    setIsSprinting(false);
    setKnobPos({ x: 0, y: 0 });
    if (wasActive) {
      onStickMoveRef.current(0, 0, 0, false);
    }
  };

  useEffect(() => {
    if (hidden) {
      stopLoopAndZero();
    }
  }, [hidden]);

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      if (sampleRef.current.active) {
        sampleRef.current.active = false;
        onStickMoveRef.current(0, 0, 0, false);
      }
    };
  }, []);

  const ensureDriveLoop = () => {
    if (rafRef.current) return;
    const tick = (nowMs: number) => {
      const s = sampleRef.current;
      if (!s.active) {
        rafRef.current = 0;
        lastTsRef.current = 0;
        return;
      }
      const dtSec = lastTsRef.current
        ? Math.min(0.05, Math.max(0.004, (nowMs - lastTsRef.current) / 1000))
        : 0.016;
      lastTsRef.current = nowMs;
      if (Math.abs(s.moveRight) > 0.001 || Math.abs(s.moveForward) > 0.001) {
        onStickMoveRef.current(s.moveRight, s.moveForward, dtSec, s.sprintHeld);
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };
    lastTsRef.current = typeof performance !== 'undefined' ? performance.now() : Date.now();
    rafRef.current = window.requestAnimationFrame(tick);
  };

  const updateFromClientPoint = (clientX: number, clientY: number) => {
    const dx = clientX - centerRef.current.x;
    const dy = clientY - centerRef.current.y;
    const vec = computeThumbstickVector(dx, dy, STICK_MAX_TRAVEL_PX);
    sampleRef.current.moveRight = vec.moveRight;
    sampleRef.current.moveForward = vec.moveForward;
    sampleRef.current.sprintHeld = vec.sprintHeld;
    setKnobPos({ x: vec.knobX, y: vec.knobY });
    setIsSprinting(vec.sprintHeld);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (pointerIdRef.current !== null) return;

    const rect = baseRef.current?.getBoundingClientRect();
    if (!rect) return;
    centerRef.current = {
      x: rect.left + rect.width * 0.5,
      y: rect.top + rect.height * 0.5,
    };

    pointerIdRef.current = e.pointerId;
    sampleRef.current.active = true;
    setIsActive(true);
    onEngageRef.current?.();
    updateFromClientPoint(e.clientX, e.clientY);
    ensureDriveLoop();

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic test events without native pointer capture
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    updateFromClientPoint(e.clientX, e.clientY);
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    stopLoopAndZero();
  };

  return (
    <div
      data-testid="mobile-walk-thumbstick-wrap"
      data-mobile-stick="true"
      data-hall-hud="true"
      data-chamber-hud="true"
      data-spatial-hud="true"
      className={`fixed bottom-3 left-safe z-30 transition-opacity duration-200 ${
        hidden
          ? 'pointer-events-none opacity-0'
          : isActive
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-auto opacity-78'
      }`}
    >
      <div
        ref={baseRef}
        data-testid="mobile-walk-thumbstick"
        data-active={isActive ? 'true' : 'false'}
        data-sprinting={isSprinting ? 'true' : 'false'}
        role="application"
        aria-label={ariaLabel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        style={{
          width: `${STICK_OUTER_PX}px`,
          height: `${STICK_OUTER_PX}px`,
          borderColor: isSprinting
            ? 'rgba(243, 201, 121, 0.82)'
            : isActive
              ? 'rgba(243, 201, 121, 0.52)'
              : 'rgba(255, 255, 255, 0.18)',
          boxShadow: isSprinting
            ? '0 10px 26px rgba(0,0,0,0.75), 0 0 18px rgba(243,201,121,0.32)'
            : '0 10px 24px rgba(0,0,0,0.68)',
        }}
        className="relative flex touch-none items-center justify-center rounded-full border bg-[#080E1A]/82 transition-colors duration-150 select-none"
      >
        {/* Subtle Observatory Compass Cardinal Ticks */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2 left-1/2 h-1.5 w-0.5 -translate-x-1/2 rounded-full bg-[#F3C979]/55"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 left-1/2 h-1.5 w-0.5 -translate-x-1/2 rounded-full bg-white/25"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2 h-0.5 w-1.5 -translate-y-1/2 rounded-full bg-white/25"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-2 h-0.5 w-1.5 -translate-y-1/2 rounded-full bg-white/25"
        />

        {/* Inner Sprint Rim Guide */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-full border border-dashed border-white/12"
        />

        {/* Tactile Machined Brass/Obsidian Thumb Cap */}
        <div
          aria-hidden="true"
          style={{
            width: `${STICK_KNOB_PX}px`,
            height: `${STICK_KNOB_PX}px`,
            transform: `translate3d(${knobPos.x.toFixed(1)}px, ${knobPos.y.toFixed(1)}px, 0)`,
            transition: isActive ? 'none' : 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1)',
            borderColor: isSprinting
              ? '#F3C979'
              : isActive
                ? 'rgba(243, 201, 121, 0.78)'
                : 'rgba(243, 201, 121, 0.44)',
          }}
          className="pointer-events-none flex items-center justify-center rounded-full border-2 bg-gradient-to-b from-[#203044] to-[#0B1422] shadow-[0_4px_12px_rgba(0,0,0,0.75)]"
        >
          <span
            className={`h-2.5 w-2.5 rounded-full transition-colors duration-120 ${
              isSprinting ? 'bg-[#F3C979]' : isActive ? 'bg-[#2DD4BF]' : 'bg-[#F3C979]/55'
            }`}
          />
        </div>
      </div>
    </div>
  );
};
