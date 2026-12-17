import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createMediaLifecycleController,
  type PausableMediaElement,
  type SuspendableAudioContext,
} from './mediaLifecycle';

function createMockAudioCtx(initialState: 'running' | 'suspended' | 'closed'): SuspendableAudioContext & {
  suspendCalls: number;
  resumeCalls: number;
} {
  const ctx = {
    state: initialState as string,
    suspendCalls: 0,
    resumeCalls: 0,
    async suspend() {
      ctx.suspendCalls += 1;
      ctx.state = 'suspended';
    },
    async resume() {
      ctx.resumeCalls += 1;
      ctx.state = 'running';
    },
  };
  return ctx;
}

function createMockMedia(paused: boolean, ended = false): PausableMediaElement & {
  pauseCalls: number;
  playCalls: number;
} {
  const el = {
    paused,
    ended,
    dataset: {} as Record<string, string | undefined>,
    pauseCalls: 0,
    playCalls: 0,
    pause() {
      el.pauseCalls += 1;
      el.paused = true;
    },
    async play() {
      el.playCalls += 1;
      el.paused = false;
    },
  };
  return el;
}

describe('mediaLifecycle', () => {
  it('suspends running AudioContexts and pauses playing videos on background, then resumes only those on foreground', () => {
    const runningCtx = createMockAudioCtx('running');
    const alreadySuspendedCtx = createMockAudioCtx('suspended');
    const playingVideo = createMockMedia(false);
    const pausedVideo = createMockMedia(true);

    const ctrl = createMediaLifecycleController({
      getAudioContexts: () => [runningCtx, alreadySuspendedCtx],
      getMediaElements: () => [playingVideo, pausedVideo],
    });

    ctrl.onBackground();

    assert.equal(runningCtx.suspendCalls, 1);
    assert.equal(runningCtx.state, 'suspended');
    assert.equal(alreadySuspendedCtx.suspendCalls, 0);

    assert.equal(playingVideo.pauseCalls, 1);
    assert.equal(playingVideo.paused, true);
    assert.equal(playingVideo.dataset.odysseyBgPaused, 'true');
    assert.equal(pausedVideo.pauseCalls, 0);

    ctrl.onForeground();

    assert.equal(runningCtx.resumeCalls, 1);
    assert.equal(runningCtx.state, 'running');
    assert.equal(alreadySuspendedCtx.resumeCalls, 0);

    assert.equal(playingVideo.playCalls, 1);
    assert.equal(playingVideo.paused, false);
    assert.equal(playingVideo.dataset.odysseyBgPaused, undefined);
    assert.equal(pausedVideo.playCalls, 0);
  });

  it('does not auto-resume a video if the app explicitly cleared its background-paused marker while hidden', () => {
    const introVideo = createMockMedia(false);
    const ctrl = createMediaLifecycleController({
      getAudioContexts: () => [],
      getMediaElements: () => [introVideo],
    });

    ctrl.onBackground();
    assert.equal(introVideo.paused, true);
    assert.equal(introVideo.dataset.odysseyBgPaused, 'true');

    // App finished or dismissed intro while hidden
    delete introVideo.dataset.odysseyBgPaused;

    ctrl.onForeground();
    assert.equal(introVideo.playCalls, 0);
    assert.equal(introVideo.paused, true);
  });

  it('ignores ended media and closed AudioContexts cleanly', () => {
    const closedCtx = createMockAudioCtx('closed');
    const endedVideo = createMockMedia(false, true);

    const ctrl = createMediaLifecycleController({
      getAudioContexts: () => [closedCtx],
      getMediaElements: () => [endedVideo],
    });

    ctrl.onBackground();
    assert.equal(closedCtx.suspendCalls, 0);
    assert.equal(endedVideo.pauseCalls, 0);
    assert.equal(ctrl.getSuspendedAudioCount(), 0);
    assert.equal(ctrl.getPausedMediaCount(), 0);
  });
});
