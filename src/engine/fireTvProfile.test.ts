import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DESKTOP_DEFAULT_PROFILE,
  FIRE_TV_4K_MAX_PROFILE,
  FIRE_TV_STANDARD_PROFILE,
  computeFireTvRendererPixelRatio,
  resolveFireTvProfile,
} from './fireTvProfile';

test('Desktop Chrome, Safari, and Mobile phones receive untouched full-quality profile', () => {
  const desktopChrome = resolveFireTvProfile({
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  });
  assert.deepEqual(desktopChrome, DESKTOP_DEFAULT_PROFILE);
  assert.equal(desktopChrome.isFireTv, false);
  assert.equal(desktopChrome.maxPixelRatio, 2);
  assert.equal(desktopChrome.shadowMapSize, 1024);
  assert.equal(desktopChrome.enableRealtimeShadows, true);
  assert.equal(desktopChrome.enableAntialias, true);
  assert.equal(desktopChrome.maxAvatarTexSize, 2048);
  assert.equal(desktopChrome.maxAvatarColorTexSize, 2048);
  assert.equal(desktopChrome.maxHallTexSize, 2048);
  assert.equal(desktopChrome.deferStageDuringIntroVideo, false);
  assert.equal(desktopChrome.useTvSafeArea, false);

  const mobileSafari = resolveFireTvProfile({
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
  });
  assert.equal(mobileSafari.isFireTv, false);
  assert.equal(mobileSafari.maxPixelRatio, 2);
  assert.equal(mobileSafari.deferStageDuringIntroVideo, false);
});

test('Amazon Fire TV Stick 4K Max (AFTKA / AFTKRT) activates 4K Max TV profile with native 1080p DPR', () => {
  const maxGen1 = resolveFireTvProfile({
    userAgent:
      'Mozilla/5.0 (Linux; Android 9; AFTKA Build/PS7285) AppleWebKit/537.36 (KHTML, like Gecko) Silk/120.3.1 like Chrome/120.0.6099.230 Safari/537.36',
  });
  assert.deepEqual(maxGen1, FIRE_TV_4K_MAX_PROFILE);
  assert.equal(maxGen1.isFireTv, true);
  assert.equal(maxGen1.tier, 'fire-tv-4k-max');
  assert.equal(maxGen1.maxPixelRatio, 2);
  assert.equal(maxGen1.shadowMapSize, 512);
  assert.equal(maxGen1.enableRealtimeShadows, false);
  assert.equal(maxGen1.enableAntialias, false);
  assert.equal(maxGen1.maxAnisotropy, 4);
  assert.equal(maxGen1.maxAvatarTexSize, 1024);
  assert.equal(maxGen1.maxAvatarColorTexSize, 1024);
  assert.equal(maxGen1.maxHallTexSize, 512);
  assert.equal(maxGen1.deferStageDuringIntroVideo, true);
  assert.equal(maxGen1.useTvSafeArea, true);

  // 1920x1080 CSS viewport (4K UI) stays capped at dpr=1 (1920x1080 physical pixels, never 4K)
  assert.equal(computeFireTvRendererPixelRatio(1920, 1080, 2, maxGen1), 1);
  // 960x540 CSS viewport (standard Fire OS 1080p WebView) renders at crisp native 1080p (dpr=2)
  assert.equal(computeFireTvRendererPixelRatio(960, 540, 2, maxGen1), 2);

  const maxGen2 = resolveFireTvProfile({
    userAgent:
      'Mozilla/5.0 (Linux; Android 11; AFTKRT Build/RS8110) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
  });
  assert.equal(maxGen2.tier, 'fire-tv-4k-max');
  assert.equal(maxGen2.deferStageDuringIntroVideo, true);
  assert.equal(maxGen2.useTvSafeArea, true);
});

test('Standard Fire TV Stick (AFTMM / AFTSS) activates lean 1080p TV profile', () => {
  const stick4kGen1 = resolveFireTvProfile({
    userAgent:
      'Mozilla/5.0 (Linux; Android 7.1.2; AFTMM Build/NS6294) AppleWebKit/537.36 (KHTML, like Gecko) Silk/116.1.0 like Chrome/116.0.0.0 Safari/537.36',
  });
  assert.deepEqual(stick4kGen1, FIRE_TV_STANDARD_PROFILE);
  assert.equal(stick4kGen1.isFireTv, true);
  assert.equal(stick4kGen1.enableRealtimeShadows, false);
  assert.equal(stick4kGen1.enableAntialias, false);
  assert.equal(stick4kGen1.maxAnisotropy, 4);
  assert.equal(stick4kGen1.maxDynamicTexSize, 512);
  assert.equal(stick4kGen1.maxAvatarTexSize, 512);
  assert.equal(stick4kGen1.maxAvatarColorTexSize, 1024);
  assert.equal(stick4kGen1.maxHallTexSize, 512);
  assert.equal(stick4kGen1.deferStageDuringIntroVideo, true);
  assert.equal(computeFireTvRendererPixelRatio(960, 540, 2, stick4kGen1), 2);
});

test('Explicit ?tv=1 / ?tv=std / ?tv=0 URL overrides work cleanly for desktop preview testing', () => {
  const forcedOn = resolveFireTvProfile({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0',
    search: '?autostart=1&tv=1',
  });
  assert.equal(forcedOn.isFireTv, true);
  assert.equal(forcedOn.useTvSafeArea, true);
  assert.equal(forcedOn.maxPixelRatio, 2);

  const forcedStd = resolveFireTvProfile({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0',
    search: '?tv=std',
  });
  assert.equal(forcedStd.tier, 'fire-tv-standard');
  assert.equal(forcedStd.enableAntialias, false);

  const forcedOff = resolveFireTvProfile({
    userAgent: 'Mozilla/5.0 (Linux; Android 9; AFTKA) Silk/120.0',
    search: '?tv=0',
  });
  assert.equal(forcedOff.isFireTv, false);
  assert.equal(forcedOff.useTvSafeArea, false);
});
