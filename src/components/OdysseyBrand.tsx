import React, { useEffect, useId, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  PERCH_RING_ANCHORS,
  createCuriosityState,
  stepCuriosityState,
  triggerCuriousPerk,
  type CuriosityBehaviorState,
  type OdieSpinObservation,
} from '../engine/odieCuriosity';
import {
  getPerchedFootOffsetY,
  renderNaturalisticTern,
} from '../engine/odieTernRig';
import { getFireTvProfile } from '../engine/fireTvProfile';

interface OdysseyMascotProps {
  className?: string;
  alt?: string;
  /** True while Odie is resting on this perch; false when airborne mid-flight. */
  perched?: boolean;
  /** Marks the currently visible screen's live perch so BirdFlightOverlay can read its exact rect. */
  isActivePerch?: boolean;
  /** Increment to trigger an immediate curious head-cock & playful mini-flutter (e.g. hover). */
  perkNonce?: number;
  /** Calmer cadence for quiet in-lesson perches so study focus is never disturbed. */
  quiet?: boolean;
  /** 'light' warm parchment squircle (Home/Lessons) or 'dark' spatial glass ring (3D rooms). */
  tone?: 'light' | 'dark';
  /** Optional 60fps ref streaming live 3D card-spin telemetry for Odie's gaze & celebratory actions. */
  spinObservationRef?: React.RefObject<OdieSpinObservation | null>;
}

/**
 * Living Odyssey Perch Tile:
 *   • Warm framed parchment squircle with the fine hairline inset border and
 *     calligraphic +24° tilted sage-green O-ring matching Odyssey's app icon
 *   • High-DPI overflow-visible canvas rendering Odie via the exact same naturalistic
 *     3D-shaded Arctic tern rig used in flight (zero visual mismatch or fade seam)
 *   • Continuously alive with natural varied behaviors: calm breathing, crisp glances,
 *     organic blinks, spontaneous wing flutters, nimble turns, free arc hops facing
 *     either way, and brief buoyant hover-and-resettle lifts above the ring
 */
export const OdysseyMascot: React.FC<OdysseyMascotProps> = ({
  className = 'h-10 w-10',
  alt = 'Odyssey',
  perched = true,
  isActivePerch = false,
  perkNonce = 0,
  quiet = false,
  tone = 'light',
  spinObservationRef,
}) => {
  const isDark = tone === 'dark';
  const svgUid = useId().replace(/:/g, '');
  const ringGradId = `odie-ring-grad-${svgUid}`;
  const ringMaskId = `odie-ring-mask-${svgUid}`;
  const shadowMaskId = `odie-ring-shadow-mask-${svgUid}`;

  const hostRef = useRef<HTMLSpanElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const curiosityRef = useRef<CuriosityBehaviorState | null>(null);
  const lastPerkNonceRef = useRef<number>(perkNonce);
  const wasPerchedRef = useRef<boolean>(perched);

  if (!curiosityRef.current) {
    curiosityRef.current = createCuriosityState('upper', quiet);
  }

  // Trigger an immediate curious head-cock & wing-shoulder perk whenever perkNonce increments
  useEffect(() => {
    if (perkNonce > lastPerkNonceRef.current && curiosityRef.current && perched) {
      triggerCuriousPerk(curiosityRef.current);
    }
    lastPerkNonceRef.current = perkNonce;
  }, [perkNonce, perched]);

  // Whenever Odie returns from airborne flight, settle cleanly onto the upper crest
  // and immediately give an observant little post-landing glance
  useEffect(() => {
    if (perched && !wasPerchedRef.current && curiosityRef.current) {
      curiosityRef.current = createCuriosityState('upper', quiet);
      triggerCuriousPerk(curiosityRef.current);
    }
    wasPerchedRef.current = perched;
  }, [perched, quiet]);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTs = 0;
    let disposed = false;

    const syncCanvasSize = () => {
      const rect = host.getBoundingClientRect();
      const badgeSize = Math.max(24, Math.min(rect.width || 40, rect.height || 40));
      // 3.0x overflow canvas gives Odie's crown, wing flutters & brief hover-resettles generous headroom
      const cssCanvasSize = Math.round(badgeSize * 3.0);
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const targetPx = Math.max(1, Math.round(cssCanvasSize * dpr));
      if (canvas.width !== targetPx || canvas.height !== targetPx) {
        canvas.width = targetPx;
        canvas.height = targetPx;
      }
      return { badgeSize, cssCanvasSize, dpr };
    };

    const drawFrame = (dtMs: number) => {
      if (!curiosityRef.current) return;
      const { badgeSize, cssCanvasSize, dpr } = syncCanvasSize();

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssCanvasSize, cssCanvasSize);

      if (!perched) {
        host.dataset.odieState = 'airborne';
        return;
      }

      const sampled = stepCuriosityState(curiosityRef.current, dtMs, {
        quiet,
        reducedMotion,
        spinObservation: spinObservationRef?.current ?? null,
      });

      const nextSpot = sampled.spot;
      const nextNx = sampled.anchorNx.toFixed(3);
      const nextNy = sampled.anchorNy.toFixed(3);
      const nextFacing = sampled.facing > 0 ? '1' : '-1';
      const nextState = sampled.visualState;
      if (host.dataset.perchSpot !== nextSpot) host.dataset.perchSpot = nextSpot;
      if (host.dataset.perchNx !== nextNx) host.dataset.perchNx = nextNx;
      if (host.dataset.perchNy !== nextNy) host.dataset.perchNy = nextNy;
      if (host.dataset.perchFacing !== nextFacing) host.dataset.perchFacing = nextFacing;
      if (host.dataset.odieState !== nextState) host.dataset.odieState = nextState;

      // Center of the badge sits at the center of the 3.0x overflow canvas
      const pad = (cssCanvasSize - badgeSize) * 0.5;
      const footX = pad + sampled.anchorNx * badgeSize;
      const footY = pad + sampled.anchorNy * badgeSize;

      // Naturalistic standing scale (~72% of badge width)
      const birdScale = badgeSize * 0.44;
      const footOffsetY = getPerchedFootOffsetY(birdScale, sampled.legExtension);
      const alt = sampled.airAltitude;

      renderNaturalisticTern(ctx, {
        birdPos: {
          x: footX,
          y: footY - footOffsetY,
        },
        birdScale,
        pose: {
          yaw: sampled.yaw,
          pitch: sampled.pitch,
          roll: sampled.roll,
          flapAngle: sampled.flapAngle,
          midAngle: sampled.midAngle,
          tipAngle: sampled.tipAngle,
          tailSpread: sampled.tailSpread,
          wingFold: sampled.wingFold,
          legExtension: sampled.legExtension,
          headYaw: sampled.headYaw,
          headPitch: sampled.headPitch,
          headRoll: sampled.headRoll,
          blink: sampled.blink,
          breathe: sampled.breathe,
        },
        opacity: 1,
        vortexAlpha: 0,
        shadowAlpha: 0.08 + alt * 0.13,
        shadowOffsetX: 1 + alt * 2.5,
        shadowOffsetY: 3 + alt * 9,
        shadowSpread: 1.0 + alt * 0.18,
      });
    };

    if (!perched) {
      drawFrame(0);
      return;
    }

    if (reducedMotion || getFireTvProfile().isFireTv) {
      drawFrame(0);
      return;
    }

    let timerId = 0;
    const frameGapMs = quiet ? 80 : 32;
    const tick = (now: number) => {
      if (disposed) return;
      if (document.hidden) {
        lastTs = now;
        timerId = window.setTimeout(() => {
          if (!disposed) rafId = window.requestAnimationFrame(tick);
        }, 200);
        return;
      }
      const dtMs = lastTs ? Math.min(96, Math.max(4, now - lastTs)) : 16;
      lastTs = now;
      drawFrame(dtMs);
      timerId = window.setTimeout(() => {
        if (!disposed) rafId = window.requestAnimationFrame(tick);
      }, frameGapMs);
    };

    drawFrame(0);
    timerId = window.setTimeout(() => {
      if (!disposed) rafId = window.requestAnimationFrame(tick);
    }, frameGapMs);

    const onVisibility = () => {
      if (!document.hidden) lastTs = 0;
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      disposed = true;
      window.clearTimeout(timerId);
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [perched, quiet]);

  return (
    <span
      ref={hostRef}
      data-odyssey-perch={isActivePerch ? 'active' : undefined}
      data-perched={perched ? 'true' : 'false'}
      data-perch-spot="upper"
      data-perch-nx={PERCH_RING_ANCHORS.upper.nx.toFixed(4)}
      data-perch-ny={PERCH_RING_ANCHORS.upper.ny.toFixed(4)}
      data-perch-facing="1"
      data-odie-state={perched ? 'idle' : 'airborne'}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : 'true'}
      className={`relative inline-flex shrink-0 select-none items-center justify-center overflow-visible ${className}`}
    >
      {/* Icon-Matched Parchment or Nocturnal Spatial Glass Tile + Calligraphic +24° Sage O-Ring */}
      <span
        aria-hidden="true"
        className={`pointer-events-none relative h-full w-full overflow-hidden rounded-[26%] border ${
          isDark
            ? 'border-white/18 bg-[#081322]/88 shadow-[inset_0_1px_1px_rgba(255,250,238,0.16),0_8px_20px_rgba(0,0,0,0.48)]'
            : 'border-[#D4C5AE] bg-gradient-to-br from-[#F8F1E3] via-[#F2E9D8] to-[#E9DEC9] shadow-[inset_0_1px_2px_rgba(255,253,248,0.88),0_1.5px_3px_rgba(22,54,78,0.09)]'
        }`}
      >
        <svg
          viewBox="0 0 100 100"
          className="h-full w-full"
          aria-hidden="true"
        >
          <defs>
            {/* Matte botanical print sage gradient matching Odyssey's app icon */}
            <linearGradient
              id={ringGradId}
              x1="18%"
              y1="14%"
              x2="86%"
              y2="86%"
            >
              <stop offset="0%" stopColor={isDark ? '#A7C7B2' : '#99B59F'} />
              <stop offset="52%" stopColor={isDark ? '#8AB098' : '#84A38D'} />
              <stop offset="100%" stopColor={isDark ? '#5F8F83' : '#6D8D77'} />
            </linearGradient>

            {/* Calligraphic ring mask: bold iconic proportion with fuller right sweep & tapered crest/cradle */}
            <mask id={ringMaskId}>
              <rect x="0" y="0" width="100" height="100" fill="black" />
              <ellipse
                cx="50.5"
                cy="50.5"
                rx="29.0"
                ry="37.0"
                transform="rotate(24 50.5 50.5)"
                fill="white"
              />
              <ellipse
                cx="49.3"
                cy="50.8"
                rx="20.6"
                ry="29.2"
                transform="rotate(23.1 49.3 50.8)"
                fill="black"
              />
            </mask>

            <mask id={shadowMaskId}>
              <rect x="0" y="0" width="100" height="100" fill="black" />
              <ellipse
                cx="51.3"
                cy="52.3"
                rx="29.0"
                ry="37.0"
                transform="rotate(24 51.3 52.3)"
                fill="white"
              />
              <ellipse
                cx="50.1"
                cy="52.6"
                rx="20.6"
                ry="29.2"
                transform="rotate(23.1 50.1 52.6)"
                fill="black"
              />
            </mask>
          </defs>

          {/* Signature fine hairline inset squircle border matching the app icon */}
          <rect
            x="5.0"
            y="5.0"
            width="90.0"
            height="90.0"
            rx="18.5"
            fill="none"
            stroke={isDark ? '#F3C979' : '#B1A087'}
            strokeOpacity={isDark ? '0.32' : '0.74'}
            strokeWidth="1.75"
          />

          {/* Subtle contact shadow beneath the calligraphic sage ring */}
          <rect
            x="0"
            y="0"
            width="100"
            height="100"
            fill={isDark ? '#000000' : '#1D384B'}
            fillOpacity={isDark ? '0.32' : '0.075'}
            mask={`url(#${shadowMaskId})`}
          />

          {/* Sculpted organic +24° italic calligraphic sage-green O-ring */}
          <rect
            x="0"
            y="0"
            width="100"
            height="100"
            fill={`url(#${ringGradId})`}
            mask={`url(#${ringMaskId})`}
          />

          {/* Delicate matte paper-light edge along the upper-left curve */}
          <ellipse
            cx="50.2"
            cy="50.2"
            rx="26.3"
            ry="34.5"
            transform="rotate(24 50.2 50.2)"
            fill="none"
            stroke="#E5F0E8"
            strokeOpacity="0.24"
            strokeWidth="1.25"
            mask={`url(#${ringMaskId})`}
          />
        </svg>
      </span>

      {/* Live HiDPI Naturalistic Odie Canvas (300% overflow gives flutters & hover-resettles full headroom) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-[300%] w-[300%] -translate-x-1/2 -translate-y-1/2"
      />
    </span>
  );
};

interface OdysseyWordmarkProps {
  className?: string;
  mascotClassName?: string;
  /** True while Odie is perched on this wordmark's badge. */
  mascotPerched?: boolean;
  /** Marks this wordmark's badge as the active screen perch. */
  isActivePerch?: boolean;
  /** Increment to trigger an immediate curious head-cock & wing-shoulder perk. */
  mascotPerkNonce?: number;
  /** Optional click handler on Odie's perch badge (e.g. Home scouting loop). */
  onMascotClick?: () => void;
  /** Optional hover handler on Odie's perch badge (triggers curious perk). */
  onMascotHover?: () => void;
  /** Accessible label when Odie's badge is interactive. */
  mascotAriaLabel?: string;
  /** Calmer cadence for nocturnal 3D views so background canvases stay light. */
  quietMascot?: boolean;
  tone?: 'light' | 'dark';
}

export const OdysseyWordmark: React.FC<OdysseyWordmarkProps> = ({
  className = 'text-xl',
  mascotClassName = 'h-9 w-9 sm:h-10 sm:w-10',
  mascotPerched = true,
  isActivePerch = false,
  mascotPerkNonce = 0,
  onMascotClick,
  onMascotHover,
  mascotAriaLabel = 'Fly Odie across Home',
  quietMascot = false,
  tone = 'light',
}) => {
  const mascotNode = (
    <OdysseyMascot
      className={mascotClassName}
      alt=""
      perched={mascotPerched}
      isActivePerch={isActivePerch}
      perkNonce={mascotPerkNonce}
      quiet={quietMascot}
      tone={tone}
    />
  );

  return (
    <span className={`inline-flex items-center gap-2 overflow-visible whitespace-nowrap ${className}`}>
      {onMascotClick ? (
        <button
          type="button"
          data-testid="odie-home-perch"
          onClick={onMascotClick}
          onMouseEnter={onMascotHover}
          aria-label={mascotAriaLabel}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center overflow-visible rounded-xl p-0.5 transition-transform duration-150 hover:scale-[1.04] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#225D58]/60"
        >
          {mascotNode}
        </button>
      ) : (
        mascotNode
      )}
      <span
        className={`font-display font-bold leading-none tracking-[-0.025em] ${
          tone === 'dark' ? 'text-[#F8F4EC]' : 'text-[#16364E]'
        }`}
      >
        Odyssey
      </span>
    </span>
  );
};

interface FlightSoundToggleProps {
  muted: boolean;
  onToggle: () => void;
  className?: string;
  tone?: 'light' | 'dark';
}

/**
 * Quiet, accessible audio toggle for Odyssey's procedural Arctic tern flight soundscape.
 */
export const FlightSoundToggle: React.FC<FlightSoundToggleProps> = ({
  muted,
  onToggle,
  className = '',
  tone = 'light',
}) => (
  <button
    type="button"
    onClick={onToggle}
    aria-label={muted ? 'Unmute flight sounds' : 'Mute flight sounds'}
    aria-pressed={muted}
    title={muted ? 'Unmute flight sounds' : 'Mute flight sounds'}
    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
      tone === 'dark'
        ? 'border border-white/14 bg-[#091422]/80 text-[#CBD5E1] hover:border-[#2DD4BF]/50 hover:text-[#F8F4EC]'
        : 'h-9 w-9 text-[#476072] hover:bg-[#EAE0CE] hover:text-[#16364E]'
    } ${className}`}
  >
    {muted ? (
      <VolumeX className="h-4 w-4" aria-hidden="true" />
    ) : (
      <Volume2 className="h-4 w-4" aria-hidden="true" />
    )}
  </button>
);
