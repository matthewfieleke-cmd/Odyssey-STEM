import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DESKTOP_DEFAULT_PROFILE,
  DESKTOP_GPU_BUDGET,
  FIRE_TV_4K_MAX_PROFILE,
  FIRE_TV_STANDARD_PROFILE,
  MOBILE_HANDHELD_GPU_BUDGET,
  PORTRAIT_TIER_FILES,
  computeFireTvRendererPixelRatio,
  resolveFireTvProfile,
  resolveMobileGpuBudget,
  resolvePortraitGlbTier,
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

  // 1920x1080 CSS viewport (4K UI) stays capped at dpr=1 (never 4K)
  assert.equal(computeFireTvRendererPixelRatio(1920, 1080, 2, maxGen1), 1);
  // 960x540 CSS viewport on 4K Max renders at crisp 1280x720 (dpr=1.33)
  assert.equal(computeFireTvRendererPixelRatio(960, 540, 2, maxGen1), 1.33);

  const maxGen2 = resolveFireTvProfile({
    userAgent:
      'Mozilla/5.0 (Linux; Android 11; AFTKRT Build/RS8110) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
  });
  assert.equal(maxGen2.tier, 'fire-tv-4k-max');
  assert.equal(maxGen2.deferStageDuringIntroVideo, true);
  assert.equal(maxGen2.useTvSafeArea, true);
});

test('Standard Fire TV Stick (AFTMM / AFTSS) activates lean 540p WebGL TV profile', () => {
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
  assert.equal(stick4kGen1.maxAvatarColorTexSize, 512);
  assert.equal(stick4kGen1.maxHallTexSize, 512);
  assert.equal(stick4kGen1.deferStageDuringIntroVideo, true);
  assert.equal(computeFireTvRendererPixelRatio(960, 540, 2, stick4kGen1), 1);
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

test('Windows 10/11 Microsoft Edge, WebView2, and Microsoft Store MSIX windows always unlock full desktop best-graphics profile', () => {
  const win11EdgePwa = resolveFireTvProfile({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36 Edg/132.0.0.0',
    search: '?subject=chemistry',
  });
  assert.deepEqual(win11EdgePwa, DESKTOP_DEFAULT_PROFILE);
  assert.equal(win11EdgePwa.isFireTv, false);
  assert.equal(win11EdgePwa.tier, 'none');
  assert.equal(win11EdgePwa.maxPixelRatio, 2);
  assert.equal(win11EdgePwa.enableRealtimeShadows, true);
  assert.equal(win11EdgePwa.enableAntialias, true);
  assert.equal(win11EdgePwa.maxAnisotropy, 16);
  assert.equal(win11EdgePwa.maxAvatarTexSize, 2048);
  assert.equal(win11EdgePwa.maxAvatarColorTexSize, 2048);
  assert.equal(win11EdgePwa.maxHallTexSize, 2048);
  assert.equal(win11EdgePwa.deferStageDuringIntroVideo, false);
  assert.equal(win11EdgePwa.useTvSafeArea, false);

  const win11WebView2 = resolveFireTvProfile({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36 Edg/132.0.2957.115',
  });
  assert.deepEqual(win11WebView2, DESKTOP_DEFAULT_PROFILE);
});

test('Windows 11 Taskbar Jump List shortcut URLs (?subject=...) route cleanly on launch and allow returning to Great Hall (#/)', async () => {
  const { parseHashRoute } = await import('../hooks/useHashRoute');

  assert.deepEqual(parseHashRoute('', '?subject=chemistry'), {
    view: 'subject',
    subjectId: 'chemistry',
  });
  assert.deepEqual(parseHashRoute('', '?subject=physics'), {
    view: 'subject',
    subjectId: 'physics',
  });
  assert.deepEqual(parseHashRoute('', '?subject=biology'), {
    view: 'subject',
    subjectId: 'biology',
  });
  // Clicking "< Great Hall" sets hash to "#/", which must return home even when search still has ?subject=chemistry
  assert.deepEqual(parseHashRoute('#/', '?subject=chemistry'), {
    view: 'home',
  });
});

function readImageDimensions(buf: Buffer): { width: number; height: number } {
  // PNG signature: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf.length >= 24 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return {
      width: buf.readUInt32BE(16),
      height: buf.readUInt32BE(20),
    };
  }
  // JPEG SOF0/SOF1/SOF2 marker scan
  if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buf.length) {
      if (buf[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      const marker = buf[offset + 1];
      if (marker === 0xff) {
        offset += 1;
        continue;
      }
      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        return {
          height: buf.readUInt16BE(offset + 5),
          width: buf.readUInt16BE(offset + 7),
        };
      }
      if (marker === 0xd8 || marker === 0xd9) {
        offset += 2;
        continue;
      }
      const segLen = buf.readUInt16BE(offset + 2);
      offset += 2 + segLen;
    }
  }
  throw new Error('Unsupported image header');
}

test('public/manifest.webmanifest and microsoft-store/store-assets meet all PWABuilder & Microsoft Store dimension contracts', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const manifestPath = path.resolve(process.cwd(), 'public', 'manifest.webmanifest');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as {
    id: string;
    name: string;
    short_name: string;
    description: string;
    lang: string;
    dir: string;
    start_url: string;
    scope: string;
    display: string;
    display_override: string[];
    prefer_related_applications: boolean;
    launch_handler?: { client_mode?: string[] };
    icons: Array<{ src: string; sizes: string; type: string; purpose?: string }>;
    screenshots: Array<{
      src: string;
      sizes: string;
      type: string;
      form_factor: string;
      label: string;
    }>;
    shortcuts: Array<{
      name: string;
      url: string;
      icons: Array<{ src: string; sizes: string; type: string }>;
    }>;
  };

  assert.equal(manifest.name, 'Odyssey');
  assert.ok(manifest.short_name.length <= 12, 'short_name must be <= 12 chars');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.lang, 'en-US');
  assert.equal(manifest.prefer_related_applications, false);
  assert.ok(manifest.display_override.includes('standalone'));
  assert.ok(manifest.launch_handler?.client_mode?.includes('focus-existing'));

  for (const icon of manifest.icons) {
    assert.equal(icon.src.includes('?'), false, `Manifest icon ${icon.src} should be query-free`);
    const diskPath = path.resolve(process.cwd(), 'public', icon.src.replace(/^\.\//, ''));
    assert.equal(fs.existsSync(diskPath), true, `Missing manifest icon ${diskPath}`);
    const dims = readImageDimensions(fs.readFileSync(diskPath));
    assert.equal(`${dims.width}x${dims.height}`, icon.sizes);
  }

  assert.ok(manifest.screenshots.some((s) => s.form_factor === 'wide'));
  assert.ok(manifest.screenshots.some((s) => s.form_factor === 'narrow'));
  for (const shot of manifest.screenshots) {
    assert.ok(shot.label.length >= 10);
    const diskPath = path.resolve(process.cwd(), 'public', shot.src.replace(/^\.\//, ''));
    assert.equal(fs.existsSync(diskPath), true, `Missing manifest screenshot ${diskPath}`);
    const dims = readImageDimensions(fs.readFileSync(diskPath));
    assert.equal(`${dims.width}x${dims.height}`, shot.sizes);
  }

  assert.ok(manifest.shortcuts.length >= 3);
  for (const sc of manifest.shortcuts) {
    for (const scIcon of sc.icons) {
      const diskPath = path.resolve(process.cwd(), 'public', scIcon.src.replace(/^\.\//, ''));
      assert.equal(fs.existsSync(diskPath), true, `Missing shortcut icon ${diskPath}`);
      const dims = readImageDimensions(fs.readFileSync(diskPath));
      assert.equal(`${dims.width}x${dims.height}`, scIcon.sizes);
    }
  }
});

test('Mobile handheld GPU budget protects iPhone, iPadOS, and Android Safari/Chrome from WebGL VRAM OOM while keeping Desktop untouched', () => {
  // 1. iPhone Safari receives mobile handheld GPU memory budget (~75% VRAM reduction)
  const iphone = resolveMobileGpuBudget({
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
    maxTouchPoints: 5,
  });
  assert.deepEqual(iphone, MOBILE_HANDHELD_GPU_BUDGET);
  assert.equal(iphone.isMobileGpu, true);
  assert.equal(iphone.maxPixelRatio, 1.5);
  assert.equal(iphone.shadowMapSize, 1024);
  assert.equal(iphone.medallionColorSize, 1024);
  assert.equal(iphone.medallionDetailSize, 512);
  assert.equal(iphone.wornStairTexSize, 512);
  assert.equal(iphone.scholarAtlasSize, 1024);
  assert.equal(iphone.maxGlbColorTexSize, 1024);
  assert.equal(iphone.maxGlbDetailTexSize, 512);

  // 2. iPadOS desktop-class UA (Macintosh + maxTouchPoints > 1) also receives mobile GPU budget
  const ipadDesktopMode = resolveMobileGpuBudget({
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
    maxTouchPoints: 5,
  });
  assert.deepEqual(ipadDesktopMode, MOBILE_HANDHELD_GPU_BUDGET);

  // 3. Android phone Chrome receives mobile GPU budget
  const androidPhone = resolveMobileGpuBudget({
    userAgent:
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
    maxTouchPoints: 5,
  });
  assert.deepEqual(androidPhone, MOBILE_HANDHELD_GPU_BUDGET);

  // 4. Desktop macOS/Windows always keeps full 2K HQ desktop GPU budget
  const macDesktop = resolveMobileGpuBudget({
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    maxTouchPoints: 0,
  });
  assert.deepEqual(macDesktop, DESKTOP_GPU_BUDGET);
  assert.equal(macDesktop.isMobileGpu, false);

  // 5. Explicit ?hq=1 forces full desktop budget, and ?mobilegpu=1 forces mobile budget for QA testing
  assert.deepEqual(
    resolveMobileGpuBudget({ userAgent: 'iPhone', maxTouchPoints: 5, search: '?autostart=1&hq=1' }),
    DESKTOP_GPU_BUDGET
  );
  assert.deepEqual(
    resolveMobileGpuBudget({ userAgent: 'Mozilla/5.0 (Windows NT 10.0)', search: '?mobilegpu=1' }),
    MOBILE_HANDHELD_GPU_BUDGET
  );
});

test('Portrait GLB tier selection routes Desktop -> Detail, iPad/Tablets -> Mobile, Phones -> Lite, Fire TV 4K Max -> Lite, and Standard Fire TV -> Distance', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  // 1. Desktop Chrome/Edge -> Portraits_Detail.glb
  assert.equal(
    resolvePortraitGlbTier({
      userAgent:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36',
      maxTouchPoints: 0,
    }),
    'detail'
  );

  // 2. iPad classic UA, iPadOS desktop-class UA, and Android tablet -> Portraits_Mobile.glb
  assert.equal(
    resolvePortraitGlbTier({
      userAgent:
        'Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
      maxTouchPoints: 5,
    }),
    'mobile'
  );
  assert.equal(
    resolvePortraitGlbTier({
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
      maxTouchPoints: 5,
    }),
    'mobile'
  );
  assert.equal(
    resolvePortraitGlbTier({
      userAgent:
        'Mozilla/5.0 (Linux; Android 14; SM-X910) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      maxTouchPoints: 5,
    }),
    'mobile'
  );

  // 3. iPhone and Android phone -> Portraits_Lite.glb
  assert.equal(
    resolvePortraitGlbTier({
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
      maxTouchPoints: 5,
    }),
    'lite'
  );
  assert.equal(
    resolvePortraitGlbTier({
      userAgent:
        'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
      maxTouchPoints: 5,
    }),
    'lite'
  );

  // 4. Fire TV Stick 4K Max -> Lite; Standard Fire TV Stick -> Distance
  assert.equal(
    resolvePortraitGlbTier({
      userAgent:
        'Mozilla/5.0 (Linux; Android 9; AFTKA Build/PS7285) AppleWebKit/537.36 (KHTML, like Gecko) Silk/120.3.1 Safari/537.36',
    }),
    'lite'
  );
  assert.equal(
    resolvePortraitGlbTier({
      userAgent:
        'Mozilla/5.0 (Linux; Android 7.1.2; AFTMM Build/NS6294) AppleWebKit/537.36 (KHTML, like Gecko) Silk/116.1.0 Safari/537.36',
    }),
    'distance'
  );

  // 5. Explicit QA query overrides (?portraits=..., ?hq=1, ?mobilegpu=1)
  assert.equal(
    resolvePortraitGlbTier({ userAgent: 'iPhone', maxTouchPoints: 5, search: '?hq=1' }),
    'detail'
  );
  assert.equal(
    resolvePortraitGlbTier({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0)',
      search: '?portraits=mobile',
    }),
    'mobile'
  );
  assert.equal(
    resolvePortraitGlbTier({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0)',
      search: '?portraits=distance',
    }),
    'distance'
  );
  assert.equal(
    resolvePortraitGlbTier({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0)',
      search: '?mobilegpu=1',
    }),
    'lite'
  );

  // 6. All 4 tier GLB files + portraits.json exist in public/assets/models/portraits/ and zip archive was removed
  const portraitsDir = path.resolve(process.cwd(), 'public', 'assets', 'models', 'portraits');
  for (const fileName of Object.values(PORTRAIT_TIER_FILES)) {
    assert.equal(
      fs.existsSync(path.join(portraitsDir, fileName)),
      true,
      `Missing unpacked portrait GLB: ${fileName}`
    );
  }
  assert.equal(fs.existsSync(path.join(portraitsDir, 'portraits.json')), true);
  assert.equal(
    fs.existsSync(path.resolve(process.cwd(), 'Cathedral_Portraits_Optimized.zip')),
    false,
    'Cathedral_Portraits_Optimized.zip should be removed once unpacked'
  );
});


