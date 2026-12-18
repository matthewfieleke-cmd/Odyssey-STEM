import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Gauge,
  RotateCcw,
  Sparkles,
  Split,
  Upload,
  X,
} from 'lucide-react';
import type { HallGlbRuntimeSnapshot } from '../engine/greatHallGlbCharacterRuntime';
import {
  HALL_EXPLORER_V3_FILENAME,
  HALL_EXPLORER_V4_FILENAME,
  HALL_EXPLORER_V5_FILENAME,
  HALL_LONG_STRIDE_FILENAME,
  HALL_MEASURED_PACE_MODEL_MPS,
  HALL_WALK_EXPECTED_HEIGHT_M,
  HALL_WALK_EXPECTED_JOINT_COUNT,
  HALL_WALK_EXPECTED_SKINNED_MESH_COUNT,
  formatFallbackReasonLabel,
} from '../engine/greatHallGlbWalkTest';
import {
  ODYSSEUS_EXPLORER_V3_EXPECTED_JOINT_COUNT,
  ODYSSEUS_EXPLORER_V3_GESTURES,
  type Gesture,
} from '../engine/odysseusExplorerV3';
import type { ReviewAction } from '../engine/odysseusExplorerV4';

export interface GreatHallDevGlbPanelProps {
  stageLabel?: string;
  snapshot: HallGlbRuntimeSnapshot | null;
  onSelectFile: (file: File) => void;
  onToggleAb: () => void;
  onToggleMeasuredPace: () => void;
  onSetUniformScale: (scale: number) => void;
  onTriggerGesture?: (gesture: Gesture) => void;
  onTriggerReviewAction?: (action: ReviewAction) => void;
  onCancelReviewAction?: () => void;
  onRestoreOriginal: () => void;
  onExitTest: () => void;
}

const UNIFORM_SCALE_PRESETS = [
  { label: '1.00× Native', value: 1.0 },
  { label: '1.04× Match ~1.98m', value: 1.04 },
] as const;

const GESTURE_LABELS_V3: Record<Gesture, { short: string; dur: string }> = {
  IdleBeard: { short: 'Beard', dur: '6.4s' },
  IdleStaff: { short: 'Staff', dur: '4.2s' },
  IdleHat: { short: 'Hat', dur: '10s' },
  IdleBack: { short: 'Back', dur: '6.8s' },
};

const GESTURE_LABELS_V4: Record<Gesture, { short: string; dur: string }> = {
  IdleBeard: { short: 'Beard', dur: '5.45s' },
  IdleStaff: { short: 'Staff', dur: '3.4s' },
  IdleHat: { short: 'Hat', dur: '9s' },
  IdleBack: { short: 'Back', dur: '5.85s' },
};

function formatWalkCycleSource(snapshot: HallGlbRuntimeSnapshot): string {
  if (snapshot.walkCycleSource === 'userData') {
    return snapshot.walkCycleSourceNode
      ? `userData (${snapshot.walkCycleSourceNode})`
      : 'userData';
  }
  if (snapshot.walkCycleSource === 'filename-fallback') {
    return 'filename fallback';
  }
  return 'legacy fallback';
}

const REVIEW_ACTION_LABELS: Record<ReviewAction, { short: string; dur: string }> = {
  JumpingJacks: { short: 'JumpingJacks', dur: '3.10s' },
  StaffMartialArts: { short: 'StaffMartialArts', dur: '11.90s' },
};

export const GreatHallDevGlbPanel: React.FC<GreatHallDevGlbPanelProps> = ({
  stageLabel = 'Great Hall',
  snapshot,
  onSelectFile,
  onToggleAb,
  onToggleMeasuredPace,
  onSetUniformScale,
  onTriggerGesture,
  onTriggerReviewAction,
  onCancelReviewAction,
  onRestoreOriginal,
  onExitTest,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [gesturesOpen, setGesturesOpen] = useState(false);

  const status = snapshot?.status ?? 'idle';
  const isLoaded = status === 'loaded';
  const isLoading = status === 'loading';
  const isError = status === 'error';
  const isV5 = Boolean(snapshot?.isExplorerV5);
  const isV4 = Boolean(snapshot?.isExplorerV4) || isV5;
  const isV3 = Boolean(snapshot?.isExplorerV3);
  const isExplorer = isV4 || isV3;
  const activeVisual = snapshot?.activeVisual ?? 'original';
  const fallbackLabel = snapshot
    ? formatFallbackReasonLabel(snapshot.fallbackReason)
    : 'Original (Default)';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Always reset input value so re-selecting the same local file reloads cleanly
    e.target.value = '';
    if (!file) return;
    onSelectFile(file);
  };

  const stopBubble = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  return (
    <aside
      aria-label={`${stageLabel} Local GLB Character Test (Development Only)`}
      data-hall-hud="true"
      data-chamber-hud="true"
      data-testid="hall-dev-glb-panel"
      onPointerDown={stopBubble}
      onPointerUp={stopBubble}
      onClick={stopBubble}
      onWheel={stopBubble}
      className="pointer-events-auto absolute top-14 left-3 z-40 max-h-[calc(100dvh-10.5rem)] w-[min(380px,calc(100vw-1.5rem))] overflow-y-auto rounded-xl border border-[#F3C979]/35 bg-[#110D0A]/95 p-3 text-xs text-[#EDE6D6] shadow-[0_14px_34px_rgba(0,0,0,0.82)] sm:top-16 sm:left-5"
    >
      {/* Hidden local-only file picker (bytes stay in browser memory via file.arrayBuffer()) */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".glb,model/gltf-binary"
        data-testid="hall-glb-file-input"
        onChange={handleFileChange}
        className="sr-only"
        aria-label={`Select local ${HALL_EXPLORER_V4_FILENAME} file`}
      />

      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate font-display text-[12.5px] font-bold tracking-tight text-[#FBF6EA]">
              {stageLabel} GLB Test
            </span>
            <span className="shrink-0 rounded bg-[#2A221A] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#F3C979]">
              {isV5 ? 'REV 5' : isV4 ? 'REV 4' : isV3 ? 'REV 3' : 'DEV'}
            </span>
          </div>
          <p
            data-testid="hall-glb-active-model"
            className="mt-0.5 truncate text-[10.5px] text-[#B8AFA0]"
          >
            {snapshot?.fileName ? snapshot.fileName : `Local-only · ${HALL_EXPLORER_V5_FILENAME}`}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setDetailsOpen((prev) => !prev);
            }}
            aria-expanded={detailsOpen}
            aria-label={detailsOpen ? 'Collapse GLB diagnostics' : 'Expand GLB diagnostics'}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#D6CEC0] transition-colors hover:border-[#F3C979]/40 hover:text-[#FBF6EA]"
          >
            {detailsOpen ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            data-testid="hall-glb-exit-btn"
            onClick={(e) => {
              e.stopPropagation();
              onExitTest();
            }}
            aria-label="Exit local GLB dev test"
            title="Exit dev test, clear memory, and restore original wizard"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#D6CEC0] transition-colors hover:border-rose-400/50 hover:text-rose-200"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Active Visual Status Strip */}
      <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#1B1510] px-2.5 py-1.5">
        <span className="text-[11px] text-[#B8AFA0]">Active Wizard</span>
        <span
          data-testid="hall-glb-active-status"
          className={`font-mono text-[11px] font-semibold ${
            activeVisual === 'glb' ? 'text-emerald-300' : 'text-[#F3C979]'
          }`}
        >
          {isLoading ? 'Loading local GLB…' : isLoaded ? fallbackLabel : 'Original (Default)'}
        </span>
      </div>

      {/* Primary Action Controls */}
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          data-testid="hall-glb-choose-btn"
          onClick={(e) => {
            e.stopPropagation();
            fileInputRef.current?.click();
          }}
          disabled={isLoading}
          className="inline-flex min-h-[32px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1A5653] px-2.5 text-[11.5px] font-semibold whitespace-nowrap text-[#FBF6EA] transition-colors hover:bg-[#226B67] disabled:opacity-50"
        >
          <Upload className="h-3.5 w-3.5 shrink-0 text-[#F3C979]" aria-hidden="true" />
          <span>{isLoaded ? 'Replace .glb' : 'Choose .glb'}</span>
        </button>

        {isLoaded && (
          <button
            type="button"
            data-testid="hall-glb-ab-toggle"
            onClick={(e) => {
              e.stopPropagation();
              onToggleAb();
            }}
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-[#F3C979]/40 bg-[#211A13] px-2.5 text-[11.5px] font-medium whitespace-nowrap text-[#FBF6EA] transition-colors hover:border-[#F3C979] hover:bg-[#2C231A]"
          >
            <Split className="h-3.5 w-3.5 shrink-0 text-[#F3C979]" aria-hidden="true" />
            <span>{snapshot?.userEnabled ? 'A/B: Original' : 'A/B: GLB'}</span>
          </button>
        )}

        {(isLoaded || isError) && (
          <button
            type="button"
            data-testid="hall-glb-restore-btn"
            onClick={(e) => {
              e.stopPropagation();
              onRestoreOriginal();
            }}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 text-[11.5px] font-medium whitespace-nowrap text-[#E6DEC8] transition-colors hover:border-white/30 hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Restore Original</span>
          </button>
        )}
      </div>

      {/* Reversible Pace Toggle (Explorer pace default for v3/v4; Measured 1.0 m/s toggleable) */}
      {isLoaded && snapshot && (
        <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#17120D] px-2.5 py-1.5">
          <div className="flex min-w-0 items-center gap-1.5">
            <Gauge className="h-3.5 w-3.5 shrink-0 text-[#F3C979]" aria-hidden="true" />
            <span className="truncate text-[11px] text-[#DED5C3]">
              {isExplorer ? (
                snapshot.measuredPaceEnabled ? (
                  <>
                    Measured pace{' '}
                    <span className="font-mono text-[10px] text-[#9A9080]">
                      ({HALL_MEASURED_PACE_MODEL_MPS.toFixed(1)} m/s)
                    </span>
                  </>
                ) : (
                  <>
                    Explorer pace{' '}
                    <span className="font-mono text-[10px] text-[#9A9080]">
                      {isV4 ? '(1.0–1.8 m/s)' : '(1.0–1.52 m/s)'}
                    </span>
                  </>
                )
              ) : (
                <>
                  Measured pace{' '}
                  <span className="font-mono text-[10px] text-[#9A9080]">
                    ({HALL_MEASURED_PACE_MODEL_MPS.toFixed(1)} m/s)
                  </span>
                </>
              )}
            </span>
          </div>
          <button
            type="button"
            data-testid="hall-glb-measured-pace-toggle"
            aria-pressed={snapshot.measuredPaceEnabled}
            onClick={(e) => {
              e.stopPropagation();
              onToggleMeasuredPace();
            }}
            className={`shrink-0 rounded-md border px-2 py-0.5 font-mono text-[10.5px] font-semibold transition-colors ${
              snapshot.measuredPaceEnabled
                ? 'border-emerald-400/60 bg-emerald-950/70 text-emerald-200 hover:bg-emerald-900/70'
                : 'border-white/15 bg-white/5 text-[#C8BFA8] hover:border-white/30 hover:text-[#FBF6EA]'
            }`}
          >
            {isExplorer
              ? snapshot.measuredPaceEnabled
                ? 'Measured'
                : 'Explorer'
              : snapshot.measuredPaceEnabled
                ? 'ON'
                : 'OFF'}
          </button>
        </div>
      )}

      {/* Collapsible One-Shot Dev Gesture Triggers (Explorer v3 & v4; enabled only when stationary, settled, clear, and allowed) */}
      {isLoaded && snapshot && isExplorer && onTriggerGesture && (
        <div className="mt-2 rounded-lg border border-white/10 bg-[#17120D]">
          <button
            type="button"
            data-testid="hall-glb-gestures-toggle"
            aria-expanded={gesturesOpen}
            onClick={(e) => {
              e.stopPropagation();
              setGesturesOpen((prev) => !prev);
            }}
            className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[11px] font-medium text-[#DED5C3] transition-colors hover:text-[#FBF6EA]"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#F3C979]" aria-hidden="true" />
              <span>Idle Gestures (testOnce)</span>
              {snapshot.activeGesture && (
                <span
                  data-testid="hall-glb-active-gesture"
                  className="rounded bg-[#2C2318] px-1.5 py-0.5 font-mono text-[9.5px] text-emerald-300 tabular-nums"
                >
                  {snapshot.activeGesture} · {snapshot.gestureTimeSec.toFixed(1)}s
                </span>
              )}
            </span>
            {gesturesOpen ? (
              <ChevronUp className="h-3.5 w-3.5 text-[#9A9080]" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-[#9A9080]" aria-hidden="true" />
            )}
          </button>

          {gesturesOpen && (
            <div className="border-t border-white/10 p-2">
              <div className="grid grid-cols-2 gap-1.5">
                {ODYSSEUS_EXPLORER_V3_GESTURES.map((g) => {
                  const enabled = Boolean(snapshot.canTestGestures[g]);
                  const isPlaying = snapshot.activeGesture === g;
                  const meta = (isV4 ? GESTURE_LABELS_V4 : GESTURE_LABELS_V3)[g];
                  return (
                    <button
                      key={g}
                      type="button"
                      data-testid={`hall-glb-gesture-${g}`}
                      disabled={!enabled}
                      onPointerDown={stopBubble}
                      onClick={(e) => {
                        e.stopPropagation();
                        onTriggerGesture(g);
                      }}
                      className={`flex items-center justify-between rounded-md border px-2 py-1 font-mono text-[10.5px] transition-colors ${
                        isPlaying
                          ? 'border-emerald-400/70 bg-emerald-950/70 text-emerald-200'
                          : enabled
                            ? 'border-[#F3C979]/35 bg-[#221B14] text-[#FBF6EA] hover:border-[#F3C979] hover:bg-[#2C231A]'
                            : 'cursor-not-allowed border-white/8 bg-white/3 text-[#70685D]'
                      }`}
                    >
                      <span>{meta.short}</span>
                      <span className="text-[9.5px] opacity-75">{meta.dur}</span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-1.5 flex items-center justify-between font-mono text-[9.5px] text-[#9A9080]">
                <span>
                  hatClear:{' '}
                  <strong className={snapshot.hatClear ? 'text-emerald-300' : 'text-amber-300'}>
                    {snapshot.hatClear ? 'yes' : 'no'}
                  </strong>
                </span>
                <span>
                  wideClear:{' '}
                  <strong className={snapshot.wideClear ? 'text-emerald-300' : 'text-amber-300'}>
                    {snapshot.wideClear ? 'yes' : 'no'}
                  </strong>
                </span>
              </div>

              {isV5 &&
                onTriggerReviewAction &&
                snapshot.availableReviewActions &&
                snapshot.availableReviewActions.length > 0 && (
                  <div className="mt-2 border-t border-white/10 pt-2">
                    <div className="mb-1 flex items-center justify-between text-[10px] text-[#B8AFA0]">
                      <span>Stationary Review Actions</span>
                      {snapshot.activeReviewAction && onCancelReviewAction && (
                        <button
                          type="button"
                          data-testid="hall-glb-review-cancel"
                          onClick={(e) => {
                            e.stopPropagation();
                            onCancelReviewAction();
                          }}
                          className="rounded border border-rose-400/50 bg-rose-950/60 px-1.5 py-0.5 font-mono text-[9.5px] text-rose-200 hover:bg-rose-900/70"
                        >
                          Stop ({snapshot.reviewActionTimeSec.toFixed(1)}s)
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {snapshot.availableReviewActions.map((act) => {
                        const enabled = Boolean(snapshot.canTriggerReviewActions?.[act]);
                        const isPlaying = snapshot.activeReviewAction === act;
                        const meta = REVIEW_ACTION_LABELS[act];
                        return (
                          <button
                            key={act}
                            type="button"
                            data-testid={`hall-glb-review-${act}`}
                            disabled={!enabled && !isPlaying}
                            onPointerDown={stopBubble}
                            onClick={(e) => {
                              e.stopPropagation();
                              onTriggerReviewAction(act);
                            }}
                            className={`flex items-center justify-between rounded-md border px-2 py-1 font-mono text-[10px] transition-colors ${
                              isPlaying
                                ? 'border-emerald-400/70 bg-emerald-950/70 text-emerald-200'
                                : enabled
                                  ? 'border-[#F3C979]/35 bg-[#221B14] text-[#FBF6EA] hover:border-[#F3C979] hover:bg-[#2C231A]'
                                  : 'cursor-not-allowed border-white/8 bg-white/3 text-[#70685D]'
                            }`}
                          >
                            <span className="truncate">{meta.short}</span>
                            <span className="ml-1 shrink-0 text-[9.5px] opacity-75">{meta.dur}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
            </div>
          )}
        </div>
      )}

      {/* Inline Error Banner (Original Wizard Stays Active as Fallback) */}
      {isError && snapshot?.errorMessage && (
        <div
          role="alert"
          data-testid="hall-glb-error"
          className="mt-2 rounded-lg border border-rose-400/40 bg-rose-950/70 p-2 text-[11px] leading-snug text-rose-100"
        >
          <div className="flex items-start gap-1.5">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-300" aria-hidden="true" />
            <div className="min-w-0">
              <p className="font-medium">{snapshot.errorMessage}</p>
              {snapshot.errorDetails.length > 0 && (
                <ul className="mt-1 list-disc pl-4 text-[10.5px] text-rose-200/90">
                  {snapshot.errorDetails.slice(0, 4).map((d, idx) => (
                    <li key={idx} className="break-all">
                      {d}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Expandable Live Locomotion + Asset Diagnostics */}
      {detailsOpen && isLoaded && snapshot && (
        <div className="mt-2.5 space-y-2 border-t border-white/10 pt-2">
          {/* Uniform Scale Selector */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] text-[#B8AFA0]">Uniform Scale</span>
            <div className="flex items-center gap-1">
              {UNIFORM_SCALE_PRESETS.map((preset) => {
                const selected = Math.abs(snapshot.characterScale - preset.value) < 0.005;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSetUniformScale(preset.value);
                    }}
                    className={`rounded border px-2 py-0.5 font-mono text-[10px] transition-colors ${
                      selected
                        ? 'border-[#F3C979]/70 bg-[#2C2318] text-[#F3C979]'
                        : 'border-white/12 bg-white/5 text-[#C8BFA8] hover:text-[#FBF6EA]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Locomotion Blend & Floor-Matched Step Sync */}
          <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-[#17120D] p-2 font-mono text-[10.5px] tabular-nums">
            <div>
              <div className="text-[9.5px] text-[#9A9080]">Ground Speed</div>
              <div data-testid="hall-glb-speed" className="text-[#FBF6EA]">
                {snapshot.actualGroundSpeedModelMps.toFixed(2)} m/s
                {Math.abs(snapshot.characterScale - 1) > 0.005 && (
                  <span className="text-[#8C8273]">
                    {' '}
                    ({snapshot.actualGroundSpeedMps.toFixed(2)}w)
                  </span>
                )}
              </div>
            </div>
            <div>
              <div className="text-[9.5px] text-[#9A9080]">
                {isExplorer ? 'Gait Rate / Cadence' : 'Walk Playback Rate'}
              </div>
              <div data-testid="hall-glb-timescale" className="text-[#FBF6EA]">
                {snapshot.walkTimeScale.toFixed(2)}×{' '}
                <span className="text-[#8C8273]">
                  ({Math.round(snapshot.stepsPerMinute)} spm)
                </span>
              </div>
            </div>
            <div>
              <div className="text-[9.5px] text-[#9A9080]">
                {isExplorer ? 'Idle / Walk / Explore' : 'Idle / Walk Blend'}
              </div>
              <div data-testid="hall-glb-blend" className="text-[#FBF6EA]">
                {isExplorer
                  ? `${(snapshot.idleWeight01 * 100).toFixed(0)}% / ${(snapshot.walkWeight01 * 100).toFixed(0)}% / ${(snapshot.exploreWeight01 * 100).toFixed(0)}%`
                  : `${(snapshot.idleWeight01 * 100).toFixed(0)}% / ${(snapshot.walkWeight01 * 100).toFixed(0)}%`}
              </div>
            </div>
            <div>
              <div className="text-[9.5px] text-[#9A9080]">Travel / Walk Cycles</div>
              <div data-testid="hall-glb-cycles" className="text-[#FBF6EA]">
                {snapshot.totalDistanceModelMeters.toFixed(2)} m · {snapshot.totalWalkCycles.toFixed(2)} cyc
              </div>
            </div>
          </div>

          {/* Contract & Stride Metadata Summary */}
          {snapshot.contract && (
            <div className="space-y-1 rounded-lg bg-[#17120D] p-2 text-[10.5px] text-[#CFC6B4]">
              {isExplorer && (
                <>
                  <div className="flex justify-between gap-2 font-mono">
                    <span className="text-[#9A9080]">Explorer Rig</span>
                    <span data-testid="hall-glb-v3-summary" className="text-emerald-300">
                      rev {snapshot.gestureRevision} · {snapshot.contract.morphCount} morphs · {snapshot.animations.length} clips
                    </span>
                  </div>
                  <div className="flex justify-between gap-2 font-mono">
                    <span className="text-[#9A9080]">Props / Focus</span>
                    <span className="truncate text-[#E2C792]">
                      {snapshot.contract.sunStaffPresent ? 'SunStaff' : 'NoStaff'}
                      {snapshot.contract.sunCorePresent ? '+SunCore' : ''} ·{' '}
                      {snapshot.focusId ?? 'none'}
                    </span>
                  </div>
                  {isV4 && (
                    <div className="flex justify-between gap-2 font-mono tabular-nums">
                      <span className="text-[#9A9080]">v4 State / Legacy Draws</span>
                      <span
                        data-testid="hall-glb-v4-status"
                        className={
                          snapshot.legacyWizardDrawAttemptsInV4 === 0
                            ? 'text-emerald-300'
                            : 'text-rose-300'
                        }
                      >
                        {snapshot.odie01 > 0.01
                          ? `Odie ${Math.round(snapshot.odie01 * 100)}%`
                          : snapshot.transfigureSpread01 > 0.01
                            ? `Spread ${Math.round(snapshot.transfigureSpread01 * 100)}%`
                            : snapshot.staffRaise01 > 0.01
                              ? `Conjure ${Math.round(snapshot.staffRaise01 * 100)}%`
                              : 'Ready'}{' '}
                        · {snapshot.legacyWizardDrawAttemptsInV4}
                      </span>
                    </div>
                  )}
                </>
              )}
              <div className="flex justify-between gap-2 font-mono tabular-nums">
                <span className="text-[#9A9080]">walkCycleMeters</span>
                <span data-testid="hall-glb-stride-meta">
                  {snapshot.walkCycleMeters.toFixed(2)} m ({(snapshot.walkCycleMeters * 0.5).toFixed(2)} m/step)
                </span>
              </div>
              <div className="flex justify-between gap-2 font-mono">
                <span className="text-[#9A9080]">Cycle Source</span>
                <span data-testid="hall-glb-stride-source" className="text-[#E2C792]">
                  {formatWalkCycleSource(snapshot)}
                </span>
              </div>
              <div className="flex justify-between gap-2 font-mono tabular-nums">
                <span className="text-[#9A9080]">Bind Height / min.y</span>
                <span>
                  {snapshot.contract.measuredHeightM.toFixed(3)} m /{' '}
                  {snapshot.contract.measuredSoleMinY.toFixed(3)} m
                </span>
              </div>
              <div className="flex justify-between gap-2 font-mono tabular-nums">
                <span className="text-[#9A9080]">Joints / SkinnedMesh</span>
                <span>
                  {snapshot.contract.actualJointCounts.join(', ') || '0'} (exp{' '}
                  {isExplorer ? ODYSSEUS_EXPLORER_V3_EXPECTED_JOINT_COUNT : HALL_WALK_EXPECTED_JOINT_COUNT}) ·{' '}
                  {snapshot.contract.actualSkinnedMeshCount} (exp{' '}
                  {HALL_WALK_EXPECTED_SKINNED_MESH_COUNT})
                </span>
              </div>
              <div className="flex justify-between gap-2 font-mono tabular-nums">
                <span className="text-[#9A9080]">Clips (Idle / Walk)</span>
                <span>
                  {snapshot.contract.idleClip?.durationSec.toFixed(2) ?? '—'}s /{' '}
                  {snapshot.contract.walkClip?.durationSec.toFixed(2) ?? '—'}s
                </span>
              </div>
              <div className="flex justify-between gap-2 font-mono">
                <span className="text-[#9A9080]">RightHandSocket / Ticks</span>
                <span data-testid="hall-glb-mixer-ticks" className="truncate tabular-nums">
                  {snapshot.contract.rightHandSocketPresent
                    ? `Yes (${snapshot.contract.rightHandSocketParentName ?? 'root'})`
                    : 'No'}{' '}
                  · {snapshot.mixerTickCount}
                </span>
              </div>

              {snapshot.contract.notes.length > 0 && (
                <ul className="mt-1 list-disc border-t border-white/10 pt-1 pl-4 text-[10px] text-[#E2C792]">
                  {snapshot.contract.notes.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <p className="text-[10px] leading-snug text-[#9A9080]">
            {isV4
              ? 'Zero fallback to original wizard once v4 is selected — handles Hall travel, Chambers, StaffConjure, and Odysseus ↔ Odie dissolve. Use Restore Original or Exit to revert.'
              : isV3
                ? 'Session-persisted in memory across Great Hall & Subject Chambers. Hold Shift to test sprint fallback; card conjure & Odie dive fall back automatically.'
                : `Grounded at y=0, -Z forward. Scroll bursts stay on GLB; hold Shift to test running fallback. Expected bind height ~${HALL_WALK_EXPECTED_HEIGHT_M} m.`}
          </p>
        </div>
      )}

      {detailsOpen && !isLoaded && !isError && (
        <p className="mt-2 text-[10.5px] leading-snug text-[#B8AFA0]">
          Select local <span className="font-mono text-[#E2C792]">{HALL_EXPLORER_V5_FILENAME}</span>{' '}
          (or <span className="font-mono text-[#CFC6B4]">{HALL_EXPLORER_V4_FILENAME}</span> /{' '}
          <span className="font-mono text-[#CFC6B4]">{HALL_EXPLORER_V3_FILENAME}</span> /{' '}
          <span className="font-mono text-[#CFC6B4]">{HALL_LONG_STRIDE_FILENAME}</span>). Stays in
          memory across Great Hall &amp; Subject Chambers.
        </p>
      )}
    </aside>
  );
};

export default GreatHallDevGlbPanel;
