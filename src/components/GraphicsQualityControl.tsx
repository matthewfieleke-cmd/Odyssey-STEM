import React, { useEffect, useRef, useState } from 'react';
import { Check, SlidersHorizontal } from 'lucide-react';
import {
  GRAPHICS_QUALITY_PRESETS,
  GRAPHICS_QUALITY_TIERS,
  getGraphicsQualityProfile,
  setSavedGraphicsQualitySetting,
  type GraphicsQualityProfile,
  type GraphicsQualitySetting,
} from '../engine/fireTvProfile';

export interface GraphicsQualityControlProps {
  className?: string;
  tabIndex?: number;
}

/**
 * Compact dark-glass HUD Graphics Quality selector (`Auto / Ultra / High / Balanced / Lite`).
 * Sits cleanly beside `FlightSoundToggle` in the Great Hall and Subject Chambers, persists
 * the user's choice in `localStorage`, and triggers a clean WebGL stage reload on change.
 */
export const GraphicsQualityControl: React.FC<GraphicsQualityControlProps> = ({
  className = '',
  tabIndex = 0,
}) => {
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState<GraphicsQualityProfile>(() => getGraphicsQualityProfile());
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sync = () => setProfile(getGraphicsQualityProfile());
    window.addEventListener('odyssey:graphics-quality-changed', sync);
    return () => window.removeEventListener('odyssey:graphics-quality-changed', sync);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    window.addEventListener('pointerdown', handleOutside, true);
    window.addEventListener('keydown', handleKey, true);
    return () => {
      window.removeEventListener('pointerdown', handleOutside, true);
      window.removeEventListener('keydown', handleKey, true);
    };
  }, [open]);

  const handleSelect = (setting: GraphicsQualitySetting) => {
    setOpen(false);
    if (setting === profile.setting && !profile.steppedDownAfterContextLoss) return;
    setSavedGraphicsQualitySetting(setting);
    setProfile(getGraphicsQualityProfile());
  };

  const autoLabel =
    profile.setting === 'auto'
      ? profile.label
      : GRAPHICS_QUALITY_PRESETS[profile.autoTier].label;

  return (
    <div
      ref={wrapRef}
      data-hall-hud="true"
      onPointerDown={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      className="relative"
    >
      <button
        type="button"
        tabIndex={tabIndex}
        data-testid="graphics-quality-toggle"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Graphics Quality: ${profile.setting === 'auto' ? `Auto (${profile.label})` : profile.label}`}
        title={`Graphics Quality: ${profile.setting === 'auto' ? `Auto (${profile.label})` : profile.label}`}
        onClick={() => {
          setProfile(getGraphicsQualityProfile());
          setOpen((prev) => !prev);
        }}
        className={`inline-flex items-center justify-center border border-white/12 text-[#E7DEC9] transition-colors hover:border-[#F3C979]/55 hover:text-[#FBF6EA] focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none active:scale-95 ${className}`}
      >
        <SlidersHorizontal className="h-4 w-4 text-[#F3C979]" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Graphics Quality"
          data-testid="graphics-quality-menu"
          className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl border border-[#F3C979]/30 bg-[#110D0A]/96 p-2 text-left text-[#F8F3E8] shadow-[0_20px_50px_rgba(0,0,0,0.82)] sm:w-72"
        >
          <div className="flex items-center justify-between border-b border-white/10 px-2.5 pt-1 pb-2">
            <span className="font-display text-xs font-bold tracking-wide text-[#FBF6EA]">
              Graphics Quality
            </span>
            <span className="rounded-md border border-[#F3C979]/35 bg-[#F3C979]/12 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#F3C979]">
              {profile.label}
            </span>
          </div>

          <div className="mt-1.5 flex flex-col gap-1">
            {/* Auto option */}
            <button
              type="button"
              role="menuitemradio"
              aria-checked={profile.setting === 'auto'}
              data-testid="graphics-quality-option-auto"
              onClick={() => handleSelect('auto')}
              className={`flex w-full items-start justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition-colors ${
                profile.setting === 'auto'
                  ? 'border border-[#F3C979]/50 bg-[#F3C979]/15 text-[#FBF6EA]'
                  : 'border border-transparent text-[#D6CEC0] hover:bg-white/6 hover:text-[#FBF6EA]'
              }`}
            >
              <span className="min-w-0">
                <span className="block text-xs font-semibold">
                  Auto <span className="font-normal text-[#F3C979]">· {autoLabel}</span>
                </span>
                <span className="mt-0.5 block text-[10.5px] leading-snug text-[#B8AF9C]">
                  {profile.steppedDownAfterContextLoss
                    ? 'Stepped down for stability after graphics reset'
                    : 'Best quality for this device with crash protection'}
                </span>
              </span>
              {profile.setting === 'auto' && (
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F3C979]" aria-hidden="true" />
              )}
            </button>

            {GRAPHICS_QUALITY_TIERS.map((tier) => {
              const spec = GRAPHICS_QUALITY_PRESETS[tier];
              const selected = profile.setting === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  data-testid={`graphics-quality-option-${tier}`}
                  onClick={() => handleSelect(tier)}
                  className={`flex w-full items-start justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition-colors ${
                    selected
                      ? 'border border-[#F3C979]/50 bg-[#F3C979]/15 text-[#FBF6EA]'
                      : 'border border-transparent text-[#D6CEC0] hover:bg-white/6 hover:text-[#FBF6EA]'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold">{spec.label}</span>
                    <span className="mt-0.5 block text-[10.5px] leading-snug text-[#B8AF9C]">
                      {spec.shortSummary}
                    </span>
                  </span>
                  {selected && (
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F3C979]" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
