import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Axis3d,
  CheckCircle2,
  FolderOpen,
  PanelRightClose,
  PanelRightOpen,
  Pause,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  createGlbPreviewStage,
  type GlbPlaybackSnapshot,
  type GlbPreviewStageHandle,
  type LoadedGlbDiagnostics,
} from '../engine/glbPreviewStage';
import {
  computeScrubPercent,
  formatMeters,
  type CameraPreset,
} from '../engine/glbPreviewUtils';

export interface GlbPreviewViewProps {
  onClose: () => void;
}

const INITIAL_PLAYBACK: GlbPlaybackSnapshot = {
  mode: 'empty',
  activeClipIndex: null,
  activeClipName: null,
  isPlaying: false,
  currentTimeSec: 0,
  durationSec: 0,
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function GlbPreviewView({ onClose }: GlbPreviewViewProps) {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const stageRef = useRef<GlbPreviewStageHandle | null>(null);
  const activeLoadTokenRef = useRef(0);

  const [diagnostics, setDiagnostics] = useState<LoadedGlbDiagnostics | null>(null);
  const [playback, setPlayback] = useState<GlbPlaybackSnapshot>(INITIAL_PLAYBACK);
  const [loadingFileName, setLoadingFileName] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<CameraPreset>('front');
  const [showRightHandAxes, setShowRightHandAxes] = useState(true);
  const [futureFlip180, setFutureFlip180] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  // Mount imperative Three.js preview stage cleanly (React Strict Mode safe)
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const stage = createGlbPreviewStage(container, {
      onPlaybackChange: (snapshot) => {
        setPlayback(snapshot);
      },
    });
    stageRef.current = stage;

    return () => {
      activeLoadTokenRef.current += 1;
      stage.dispose();
      stageRef.current = null;
    };
  }, []);

  const handleLoadFile = useCallback(async (file: File) => {
    const stage = stageRef.current;
    if (!stage) return;

    const token = ++activeLoadTokenRef.current;
    setLoadingFileName(file.name);
    setErrorMessage(null);

    try {
      const diag = await stage.loadLocalGlbFile(file);
      if (token !== activeLoadTokenRef.current) return;
      setDiagnostics(diag);
      setActivePreset('front');
      if (diag.testContract.isOdysseusTestFile) {
        setFutureFlip180(false);
      }
      setInspectorOpen(true);
    } catch (err) {
      if (token !== activeLoadTokenRef.current) return;
      const msg = err instanceof Error ? err.message : String(err);
      if (/Cancelled superseded load/i.test(msg)) return;
      setErrorMessage(msg);
    } finally {
      if (token === activeLoadTokenRef.current) {
        setLoadingFileName(null);
      }
    }
  }, []);

  const handleFileInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      // Clear input value so selecting the same path again after re-export triggers onChange
      event.target.value = '';
      if (!file) return;
      void handleLoadFile(file);
    },
    [handleLoadFile]
  );

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setIsDraggingFile(false);
      const file = event.dataTransfer.files?.[0];
      if (!file) return;
      void handleLoadFile(file);
    },
    [handleLoadFile]
  );

  const handleCameraPreset = useCallback((preset: CameraPreset) => {
    setActivePreset(preset);
    stageRef.current?.setCameraPreset(preset);
  }, []);

  const handleToggleAxes = useCallback(() => {
    setShowRightHandAxes((prev) => {
      const next = !prev;
      stageRef.current?.setShowRightHandAxes(next);
      return next;
    });
  }, []);

  const handleToggleFutureFlip180 = useCallback(() => {
    if (diagnostics?.testContract.isOdysseusTestFile) return;
    setFutureFlip180((prev) => {
      const next = !prev;
      stageRef.current?.setFutureFileFlip180(next);
      return next;
    });
  }, [diagnostics]);

  const handleSelectClip = useCallback((name: string, index: number) => {
    stageRef.current?.selectClipByName(name, index);
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (playback.mode === 'bind-pose') {
      stageRef.current?.setPlaying(true);
    } else {
      stageRef.current?.setPlaying(!playback.isPlaying);
    }
  }, [playback.isPlaying, playback.mode]);

  const handleReplay = useCallback(() => {
    stageRef.current?.replayClip();
  }, []);

  const handleJumpHalf = useCallback(() => {
    stageRef.current?.jumpToPercent(0.5);
  }, []);

  const handleBindPose = useCallback(() => {
    stageRef.current?.enterBindPose();
  }, []);

  const handleScrub = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const val = Number.parseFloat(event.target.value);
    if (Number.isFinite(val)) {
      stageRef.current?.scrubToTime(val);
    }
  }, []);

  const handleClearModel = useCallback(() => {
    activeLoadTokenRef.current += 1;
    stageRef.current?.clearModel();
    setDiagnostics(null);
    setErrorMessage(null);
    setLoadingFileName(null);
    setPlayback(INITIAL_PLAYBACK);
    setActivePreset('front');
  }, []);

  const scrubPercent = computeScrubPercent(playback.currentTimeSec, playback.durationSec);
  const hasClips = Boolean(diagnostics && diagnostics.animations.length > 0);
  const hasSocket = Boolean(diagnostics?.rightHandSocket.present);

  return (
    <div
      data-testid="glb-preview-root"
      className="relative h-dvh w-full overflow-hidden bg-[#1b2029] text-slate-100 select-none"
      onDragOver={(e) => {
        e.preventDefault();
        if (!isDraggingFile) setIsDraggingFile(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setIsDraggingFile(false);
      }}
      onDrop={handleDrop}
    >
      {/* Dedicated isolated WebGL canvas mount */}
      <div ref={canvasMountRef} className="absolute inset-0 z-0" />

      {/* Drag-and-drop highlight frame */}
      {isDraggingFile && (
        <div className="pointer-events-none absolute inset-4 z-30 flex items-center justify-center rounded-xl border-2 border-dashed border-amber-400 bg-[#11161f]/80">
          <div className="rounded-lg bg-[#161c26] px-6 py-4 text-center shadow-xl">
            <p className="text-base font-semibold text-amber-300">Drop self-contained .glb file</p>
            <p className="mt-1 text-xs text-slate-300">
              Parsed locally in browser memory — no network requests
            </p>
          </div>
        </div>
      )}

      {/* Hidden local file picker */}
      <input
        ref={fileInputRef}
        data-testid="glb-file-input"
        type="file"
        accept=".glb,model/gltf-binary"
        onChange={handleFileInputChange}
        className="sr-only"
        aria-label="Choose local GLB file"
      />

      {/* Top Toolbar (solid dark surface, zero backdrop-filter over WebGL) */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-2 p-3">
        <div className="pointer-events-auto flex items-center gap-2 rounded-lg border border-slate-700/90 bg-[#12161f]/95 px-2.5 py-1.5 shadow-lg">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-600 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-100 transition hover:bg-slate-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Close</span>
          </button>

          <div className="h-4 w-px bg-slate-700" />

          <div className="pr-1">
            <h1 className="text-xs font-semibold tracking-wide text-slate-100">
              GLB Local Preview
            </h1>
            <p className="text-[10px] text-slate-400">Dev-only · Local parseAsync</p>
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-amber-400"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span>{diagnostics ? 'Replace .glb' : 'Choose .glb'}</span>
          </button>

          {diagnostics && (
            <button
              type="button"
              onClick={handleClearModel}
              title="Unload current model"
              aria-label="Unload current model"
              className="inline-flex items-center justify-center rounded-md border border-slate-700 bg-slate-800/90 p-1.5 text-slate-300 transition hover:bg-slate-700 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Camera Presets & RightHandSocket Axes Toggle */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-lg border border-slate-700/90 bg-[#12161f]/95 px-2.5 py-1.5 shadow-lg">
          <div className="flex items-center gap-1" role="group" aria-label="Camera presets">
            {(['front', 'side', 'rear'] as const).map((preset) => {
              const label =
                preset === 'front' ? 'Front (-Z)' : preset === 'side' ? 'Side (+X)' : 'Rear (+Z)';
              const active = activePreset === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleCameraPreset(preset)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    active
                      ? 'bg-sky-500 text-slate-950'
                      : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="h-4 w-px bg-slate-700" />

          <button
            type="button"
            onClick={handleToggleAxes}
            disabled={!hasSocket}
            aria-pressed={showRightHandAxes}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              !hasSocket
                ? 'cursor-not-allowed bg-slate-800/50 text-slate-500'
                : showRightHandAxes
                  ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/50 hover:bg-emerald-500/30'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Axis3d className="h-3.5 w-3.5" />
            <span>RightHandSocket Axes</span>
          </button>

          {diagnostics && (
            <button
              type="button"
              onClick={() => setInspectorOpen((v) => !v)}
              aria-expanded={inspectorOpen}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
            >
              {inspectorOpen ? (
                <>
                  <PanelRightClose className="h-3.5 w-3.5" />
                  <span>Hide Info</span>
                </>
              ) : (
                <>
                  <PanelRightOpen className="h-3.5 w-3.5" />
                  <span>Show Info</span>
                </>
              )}
            </button>
          )}
        </div>
      </header>

      {/* Empty prompt state (never substitutes an invented placeholder model) */}
      {!diagnostics && !loadingFileName && !errorMessage && (
        <div className="pointer-events-none absolute inset-x-0 bottom-10 z-10 flex justify-center px-4">
          <div className="pointer-events-auto max-w-md rounded-xl border border-slate-700/90 bg-[#12161f]/95 p-5 text-center shadow-2xl">
            <h2 className="text-sm font-semibold text-slate-100">
              Select a Self-Contained Local .glb File
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Reads bytes locally via <code className="text-amber-300">arrayBuffer()</code> and{' '}
              <code className="text-amber-300">GLTFLoader.parseAsync</code>. External buffers,
              external textures, and unsupported compression are rejected.
            </p>
            <p className="mt-2 text-[11px] text-slate-400">
              Default camera starts on <span className="font-mono text-slate-200">-Z</span> looking
              toward the face (no 180° flip for <span className="font-mono">odysseus-test.glb</span>
              ).
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-amber-400"
            >
              <FolderOpen className="h-4 w-4" />
              <span>Choose Local .glb File</span>
            </button>
          </div>
        </div>
      )}

      {/* Loading indicator */}
      {loadingFileName && (
        <div className="pointer-events-none absolute inset-x-0 top-20 z-20 flex justify-center px-4">
          <div className="rounded-lg border border-amber-500/40 bg-[#12161f]/95 px-4 py-2.5 text-xs font-medium text-amber-200 shadow-lg">
            Parsing local GLB: <span className="font-mono">{loadingFileName}</span>…
          </div>
        </div>
      )}

      {/* Error Banner */}
      {errorMessage && (
        <div
          role="alert"
          data-testid="glb-error-banner"
          className="absolute inset-x-0 top-20 z-20 flex justify-center px-4"
        >
          <div className="flex max-w-xl items-start gap-3 rounded-xl border border-rose-500/60 bg-[#23141a]/95 p-4 text-left shadow-2xl">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-rose-200">Unable to Load Local GLB</p>
              <p className="mt-1 break-words text-xs leading-relaxed text-rose-100/90">
                {errorMessage}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-md bg-rose-500/20 px-2.5 py-1 text-xs font-medium text-rose-100 ring-1 ring-rose-400/40 hover:bg-rose-500/30"
                >
                  Choose Another .glb
                </button>
                <button
                  type="button"
                  onClick={() => setErrorMessage(null)}
                  className="rounded-md bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Collapsible Inspector Panel (Right Side, compact & scrollable, zero backdrop-filter) */}
      {inspectorOpen && diagnostics && (
        <aside
          aria-label="GLB model diagnostics"
          data-testid="glb-diagnostics-panel"
          className="absolute top-16 right-3 bottom-28 z-10 w-80 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-xl border border-slate-700/90 bg-[#12161f]/95 p-3.5 text-xs shadow-2xl"
        >
          {/* File Summary */}
          <div className="border-b border-slate-800 pb-2.5">
            <p className="truncate font-mono text-xs font-semibold text-amber-300">
              {diagnostics.fileName}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              {formatFileSize(diagnostics.fileSizeBytes)} · glTF {diagnostics.assetVersion}
              {diagnostics.generator ? ` · ${diagnostics.generator}` : ''}
            </p>
            <div className="mt-2 flex items-center justify-between gap-2 rounded-md bg-slate-800/80 px-2 py-1 text-[11px]">
              <span className="text-slate-300">
                {diagnostics.testContract.isOdysseusTestFile
                  ? 'Orientation: -Z forward (no 180° flip)'
                  : futureFlip180
                    ? 'Orientation: +180° Y applied'
                    : 'Orientation: 0° Y (native -Z camera)'}
              </span>
              {!diagnostics.testContract.isOdysseusTestFile && (
                <label className="inline-flex cursor-pointer items-center gap-1 text-[10px] text-sky-300">
                  <input
                    type="checkbox"
                    checked={futureFlip180}
                    onChange={handleToggleFutureFlip180}
                    className="h-3 w-3 accent-sky-400"
                  />
                  <span>Flip 180°</span>
                </label>
              )}
            </div>
          </div>

          {/* Odysseus Test File Contract Check (only shown for odysseus-test.glb) */}
          {diagnostics.testContract.isOdysseusTestFile && (
            <section className="mt-2.5 border-b border-slate-800 pb-2.5">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                odysseus-test.glb Checks
              </h2>
              <ul className="mt-1.5 space-y-1 text-[11px]">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2
                    className={`h-3.5 w-3.5 shrink-0 ${
                      diagnostics.testContract.jointsMatch ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  />
                  <span>
                    14 joints expected:{' '}
                    <strong className="font-mono">
                      {diagnostics.testContract.actualJointCounts.length > 0
                        ? diagnostics.testContract.actualJointCounts.join(', ')
                        : '0'}
                    </strong>
                  </span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2
                    className={`h-3.5 w-3.5 shrink-0 ${
                      diagnostics.testContract.clipsMatch ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  />
                  <span>
                    6 clips:{' '}
                    {diagnostics.testContract.clipsMatch
                      ? 'All 6 matched'
                      : `Missing: ${diagnostics.testContract.missingExpectedClips.join(', ') || 'none'}${
                          diagnostics.testContract.extraClips.length > 0
                            ? ` · Extra: ${diagnostics.testContract.extraClips.join(', ')}`
                            : ''
                        }`}
                  </span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2
                    className={`h-3.5 w-3.5 shrink-0 ${
                      diagnostics.testContract.rightHandSocketPresent
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                    }`}
                  />
                  <span>
                    RightHandSocket:{' '}
                    {diagnostics.testContract.rightHandSocketPresent ? 'Present' : 'Missing'}
                  </span>
                </li>
              </ul>
            </section>
          )}

          {/* Measured Raw Bounds BEFORE Normalization */}
          <section className="mt-2.5 border-b border-slate-800 pb-2.5">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Measured Bounds (Pre-Normalization)
            </h2>
            {diagnostics.rawBounds.isEmpty ? (
              <p className="mt-1 text-[11px] text-amber-300">Empty bounding box</p>
            ) : (
              <dl className="mt-1.5 grid grid-cols-2 gap-x-2 gap-y-1 font-mono text-[11px]">
                <dt className="text-slate-400">Size (W×H×D)</dt>
                <dd className="text-right text-slate-100">
                  {formatMeters(diagnostics.rawBounds.size.x)} ×{' '}
                  {formatMeters(diagnostics.rawBounds.size.y)} ×{' '}
                  {formatMeters(diagnostics.rawBounds.size.z)}
                </dd>
                <dt className="text-slate-400">Min (X,Y,Z)</dt>
                <dd className="text-right text-slate-200">
                  {formatMeters(diagnostics.rawBounds.min.x)},{' '}
                  {formatMeters(diagnostics.rawBounds.min.y)},{' '}
                  {formatMeters(diagnostics.rawBounds.min.z)}
                </dd>
                <dt className="text-slate-400">Max (X,Y,Z)</dt>
                <dd className="text-right text-slate-200">
                  {formatMeters(diagnostics.rawBounds.max.x)},{' '}
                  {formatMeters(diagnostics.rawBounds.max.y)},{' '}
                  {formatMeters(diagnostics.rawBounds.max.z)}
                </dd>
                <dt className="text-slate-400">Soles min.y</dt>
                <dd className="text-right text-emerald-300">
                  {formatMeters(diagnostics.rawBounds.min.y)} m
                </dd>
              </dl>
            )}
          </section>

          {/* RightHandSocket */}
          <section className="mt-2.5 border-b border-slate-800 pb-2.5">
            <h2 className="font-mono text-[11px] font-semibold tracking-wide text-slate-300">
              RightHandSocket
            </h2>
            {diagnostics.rightHandSocket.present ? (
              <div className="mt-1 space-y-0.5 text-[11px]">
                <p className="font-medium text-emerald-300">Present</p>
                <p className="text-slate-300">
                  Parent:{' '}
                  <span className="font-mono text-slate-100">
                    {diagnostics.rightHandSocket.parentName ?? 'Scene root'}
                  </span>
                </p>
                {diagnostics.rightHandSocket.worldPosition && (
                  <p className="font-mono text-[10px] text-slate-400">
                    Bind pos: ({formatMeters(diagnostics.rightHandSocket.worldPosition.x)},{' '}
                    {formatMeters(diagnostics.rightHandSocket.worldPosition.y)},{' '}
                    {formatMeters(diagnostics.rightHandSocket.worldPosition.z)})
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-1 text-[11px] text-amber-300">Not present in GLB hierarchy</p>
            )}
          </section>

          {/* Skeleton Joint Count per Skin */}
          <section className="mt-2.5 border-b border-slate-800 pb-2.5">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Skeleton Joints per Skin ({diagnostics.skins.length})
            </h2>
            {diagnostics.skins.length === 0 ? (
              <p className="mt-1 text-[11px] text-slate-400">No skins / skeletons</p>
            ) : (
              <ul className="mt-1.5 space-y-1.5">
                {diagnostics.skins.map((skin) => (
                  <li
                    key={skin.skinIndex}
                    className="rounded-md bg-slate-800/80 px-2 py-1.5 text-[11px]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-100">Skin #{skin.skinIndex}</span>
                      <span className="font-mono text-sky-300">{skin.jointCount} joints</span>
                    </div>
                    <p className="mt-0.5 truncate text-[10px] text-slate-400">
                      Meshes: {skin.meshNames.join(', ')}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Skinned Meshes */}
          <section className="mt-2.5 border-b border-slate-800 pb-2.5">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Skinned Meshes ({diagnostics.skinnedMeshes.length})
            </h2>
            {diagnostics.skinnedMeshes.length === 0 ? (
              <p className="mt-1 text-[11px] text-slate-400">None (static mesh hierarchy)</p>
            ) : (
              <ul className="mt-1.5 space-y-1">
                {diagnostics.skinnedMeshes.map((sm, idx) => (
                  <li
                    key={`${sm.name}-${idx}`}
                    className="flex items-center justify-between gap-2 text-[11px]"
                  >
                    <span className="truncate font-mono text-slate-200">{sm.name}</span>
                    <span className="shrink-0 font-mono text-[10px] text-slate-400">
                      {sm.jointCount}j · {sm.triangleCount.toLocaleString()} tris
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Embedded Animations */}
          <section className="mt-2.5">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Animations ({diagnostics.animations.length})
            </h2>
            {diagnostics.animations.length === 0 ? (
              <p className="mt-1 text-[11px] text-slate-400">
                No embedded clips — displaying static model.
              </p>
            ) : (
              <ul className="mt-1.5 space-y-1">
                {diagnostics.animations.map((clip) => {
                  const isActive =
                    playback.mode === 'clip' && playback.activeClipIndex === clip.index;
                  return (
                    <li key={`${clip.name}-${clip.index}`}>
                      <button
                        type="button"
                        onClick={() => handleSelectClip(clip.name, clip.index)}
                        className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-[11px] transition ${
                          isActive
                            ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/50'
                            : 'bg-slate-800/70 text-slate-200 hover:bg-slate-700/80'
                        }`}
                      >
                        <span className="truncate font-mono">{clip.name}</span>
                        <span className="ml-2 shrink-0 font-mono text-[10px] text-slate-400">
                          {clip.durationSec.toFixed(2)}s
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </aside>
      )}

      {/* Bottom Animation Playback Dock (Pinned Bottom-Center, zero viewport obstruction) */}
      {diagnostics && (
        <div
          data-testid="glb-playback-dock"
          className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-3"
        >
          <div className="pointer-events-auto w-full max-w-3xl rounded-xl border border-slate-700/90 bg-[#12161f]/95 p-3 shadow-2xl">
            {/* Clip Selector Row + Bind Pose */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleBindPose}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  playback.mode === 'bind-pose'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                Bind Pose
              </button>

              {hasClips ? (
                <>
                  <div className="mx-0.5 h-4 w-px bg-slate-700" />
                  {diagnostics.animations.map((clip) => {
                    const selected =
                      playback.mode === 'clip' && playback.activeClipIndex === clip.index;
                    return (
                      <button
                        key={`${clip.name}-${clip.index}`}
                        type="button"
                        onClick={() => handleSelectClip(clip.name, clip.index)}
                        className={`rounded-md px-2.5 py-1 font-mono text-xs transition ${
                          selected
                            ? 'bg-amber-500 font-semibold text-slate-950'
                            : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                        }`}
                      >
                        {clip.name}
                      </button>
                    );
                  })}
                </>
              ) : (
                <span className="ml-2 text-xs text-slate-400">
                  Static model — no embedded animation clips
                </span>
              )}
            </div>

            {/* Playback Transport + Scrub Slider */}
            {hasClips && (
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="inline-flex items-center gap-1.5 rounded-md bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 transition hover:bg-slate-700"
                >
                  {playback.isPlaying && playback.mode === 'clip' ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      <span>Play</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-1.5 rounded-md bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Replay</span>
                </button>

                <button
                  type="button"
                  onClick={handleJumpHalf}
                  title="Jump to 50% pose and pause"
                  className="rounded-md border border-sky-500/40 bg-sky-500/15 px-2.5 py-1.5 text-xs font-medium text-sky-200 transition hover:bg-sky-500/25"
                >
                  50% Pose
                </button>

                <div className="flex min-w-[180px] flex-1 items-center gap-2.5">
                  <label htmlFor="glb-scrub-slider" className="sr-only">
                    Scrub animation time
                  </label>
                  <input
                    id="glb-scrub-slider"
                    data-testid="glb-scrub-slider"
                    type="range"
                    min={0}
                    max={Math.max(0.001, playback.durationSec)}
                    step={0.001}
                    value={Math.min(playback.currentTimeSec, Math.max(0.001, playback.durationSec))}
                    onChange={handleScrub}
                    className="h-1.5 flex-1 cursor-pointer accent-amber-400"
                  />
                  <span
                    data-testid="glb-time-readout"
                    className="w-32 shrink-0 text-right font-mono text-[11px] text-slate-300"
                  >
                    {playback.mode === 'bind-pose'
                      ? 'Bind Pose'
                      : `${playback.currentTimeSec.toFixed(2)}s / ${playback.durationSec.toFixed(2)}s (${scrubPercent}%)`}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default GlbPreviewView;
