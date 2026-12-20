import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ServiceUnavailableError,
  buildFallbackAppxManifestXml,
  computeEdgePwaAppId,
  computeWarmupDelayMs,
  deriveModernAndClassicVersions,
  fetchWithWarmupRetry,
  isWarmupOrTransientStatus,
  normalizeFourPartStoreVersion,
  normalizePublisherCommonName,
  parseRetryAfterMs,
} from './build-msix.mjs';

function makeFakeZipBuffer(size = 2048) {
  const buf = Buffer.alloc(size, 0);
  buf[0] = 0x50; // P
  buf[1] = 0x4b; // K
  buf[2] = 0x03;
  buf[3] = 0x04;
  return buf;
}

test('normalizeFourPartStoreVersion and deriveModernAndClassicVersions enforce Partner Center rules', () => {
  assert.deepEqual(normalizeFourPartStoreVersion('1.0.0.5'), [1, 0, 0, 0]);
  assert.deepEqual(normalizeFourPartStoreVersion('v2.4'), [2, 4, 0, 0]);
  assert.deepEqual(deriveModernAndClassicVersions('1.0.0.0'), {
    modernVersion: '1.0.1.0',
    classicVersion: '1.0.0.0',
  });
  assert.deepEqual(deriveModernAndClassicVersions('1.2.3.9'), {
    modernVersion: '1.2.3.0',
    classicVersion: '1.2.2.0',
  });
  assert.equal(normalizePublisherCommonName('ABCDEF'), 'CN=ABCDEF');
  assert.equal(normalizePublisherCommonName('cn=1234-5678'), 'CN=1234-5678');
});

test('isWarmupOrTransientStatus detects HTTP 202, 409, X-AppInit-WarmingUp, and gateway errors', () => {
  assert.equal(isWarmupOrTransientStatus(202, new Headers({ 'x-appinit-warmingup': '1' })), true);
  assert.equal(isWarmupOrTransientStatus(409, new Headers({ 'x-appinit-warmingup': '1' })), true);
  assert.equal(isWarmupOrTransientStatus(200, new Headers({ 'x-appinit-warmingup': '1' })), true);
  assert.equal(isWarmupOrTransientStatus(503, new Headers()), true);
  assert.equal(isWarmupOrTransientStatus(429, new Headers()), true);
  assert.equal(isWarmupOrTransientStatus(400, new Headers()), false);
  assert.equal(isWarmupOrTransientStatus(404, new Headers()), false);
});

test('parseRetryAfterMs and computeWarmupDelayMs respect Retry-After and cap exponential backoff', () => {
  assert.equal(parseRetryAfterMs('12'), 12_000);
  assert.equal(parseRetryAfterMs('120'), 60_000);
  assert.equal(computeWarmupDelayMs(1), 5_000);
  assert.equal(computeWarmupDelayMs(2), 8_000);
  assert.equal(computeWarmupDelayMs(3), 12_000);
  assert.equal(computeWarmupDelayMs(4), 15_000);
  assert.equal(computeWarmupDelayMs(10), 15_000);
  assert.equal(computeWarmupDelayMs(1, '9'), 9_000);
});

test('fetchWithWarmupRetry probes through 202/409 warm-up, preserves ARRAffinity cookie, and succeeds on 200 OK', async () => {
  let clock = 0;
  const sleeps: number[] = [];
  const calls: Array<{ url: string; method: string; cookie: string | null }> = [];
  const fakeZip = makeFakeZipBuffer(4096);

  const mockFetch = (async (url: string, init?: RequestInit) => {
    const method = init?.method || 'GET';
    const headers = new Headers(init?.headers);
    calls.push({ url, method, cookie: headers.get('cookie') });

    if (method === 'GET' && calls.length === 1) {
      return new Response('warming up', {
        status: 202,
        headers: { 'x-appinit-warmingup': '1' },
      });
    }
    if (method === 'GET' && calls.length === 2) {
      return new Response('still warming', {
        status: 409,
        headers: { 'x-appinit-warmingup': '1', 'retry-after': '7' },
      });
    }
    if (method === 'GET' && calls.length === 3) {
      return new Response('not found root (container live)', {
        status: 404,
        headers: { 'set-cookie': 'ARRAffinity=abc123; Path=/; HttpOnly' },
      });
    }
    if (method === 'POST') {
      return new Response(fakeZip, {
        status: 200,
        headers: { 'content-type': 'application/zip' },
      });
    }
    return new Response('unexpected', { status: 500 });
  }) as typeof fetch;

  const result = await fetchWithWarmupRetry(
    'https://pwabuilder.example/msix/generatezip',
    { test: true },
    {
      probeUrl: 'https://pwabuilder.example/',
      maxWaitMs: 120_000,
      fetchImpl: mockFetch,
      nowImpl: () => clock,
      sleepImpl: async (ms: number) => {
        sleeps.push(ms);
        clock += ms;
      },
      log: () => {},
    }
  );

  assert.equal(result.byteLength, 4096);
  assert.equal(calls.length, 4);
  assert.deepEqual(sleeps, [5_000, 7_000]);
  assert.equal(calls[3].method, 'POST');
  assert.equal(calls[3].cookie, 'ARRAffinity=abc123');
});

test('fetchWithWarmupRetry raises ServiceUnavailableError when container stays in HTTP 202 warm-up', async () => {
  let clock = 0;
  const mockFetch = (async () =>
    new Response('warming up', {
      status: 202,
      headers: { 'x-appinit-warmingup': '1' },
    })) as typeof fetch;

  await assert.rejects(
    () =>
      fetchWithWarmupRetry(
        'https://pwabuilder.example/msix/generatezip',
        { test: true },
        {
          probeUrl: 'https://pwabuilder.example/',
          maxWaitMs: 30_000,
          fetchImpl: mockFetch,
          nowImpl: () => clock,
          sleepImpl: async (ms: number) => {
            clock += ms;
          },
          log: () => {},
        }
      ),
    (err: unknown) => {
      assert.ok(err instanceof ServiceUnavailableError);
      assert.match(err.message, /stuck warming up/i);
      assert.equal(err.warmingUp, true);
      assert.equal(err.lastStatus, 202);
      return true;
    }
  );
});

test('computeEdgePwaAppId and buildFallbackAppxManifestXml generate valid escaped Hosted App XML', () => {
  const idA = computeEdgePwaAppId('https://matthewfieleke-cmd.github.io/Odyssey-STEM/');
  const idB = computeEdgePwaAppId('https://matthewfieleke-cmd.github.io/Odyssey-STEM/');
  assert.equal(idA, idB);
  assert.match(idA, /^[a-p]{32}$/);

  const xml = buildFallbackAppxManifestXml({
    packageId: '12345Matt.Odyssey',
    publisherCommonName: 'CN=11111111-2222-3333-4444-555555555555',
    publisherDisplayName: 'Matt & Friends <Labs>',
    appDisplayName: 'Odyssey',
    version: '1.0.1.0',
    appUrl: 'https://matthewfieleke-cmd.github.io/Odyssey-STEM/',
  });

  assert.match(xml, /Name="12345Matt\.Odyssey"/);
  assert.match(xml, /Publisher="CN=11111111-2222-3333-4444-555555555555"/);
  assert.match(xml, /<PublisherDisplayName>Matt &amp; Friends &lt;Labs&gt;<\/PublisherDisplayName>/);
  assert.match(xml, /Version="1\.0\.1\.0"/);
  assert.match(xml, /uap10:HostId="PWA"/);
  assert.match(xml, /Name="Microsoft\.MicrosoftEdge\.Stable"/);
  assert.match(xml, /--windows-store-app/);
  assert.match(xml, new RegExp(`--app-id=${idA}`));
});
