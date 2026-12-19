import { strict as assert } from 'node:assert';
import { beforeEach, test } from 'node:test';
import { decode, encode } from 'jpeg-js';
import { POST } from '../src/app/api/identify+api';
import { readPhotos } from '../src/server/photos';
import { candidates } from '../src/server/vision';
import { readFlags, sources } from '../src/server/sources';

const jpeg = encode({ width: 16, height: 16, data: Buffer.alloc(16 * 16 * 4), comments: ['private'] }).data;
function upload(count = 1, bytes: Uint8Array = jpeg, type = 'image/jpeg') {
  const body = new FormData();
  for (let i = 0; i < count; i++)
    body.append('images', new Blob([new Uint8Array(bytes)], { type }), 'location.jpg');
  return new Request('http://localhost/api/identify', { method: 'POST', body });
}

const plant = { common: 'Swiss cheese plant', scientific: 'Monstera deliciosa', evidence: 'distinctive' };
const html = `<h1><em>Monstera deliciosa</em><small>Play pronunciation</small></h1>
<dd><span class="detail_display_attribute">Problem for Dogs</span></dd>
<dd><span class="detail_display_attribute">Poisonous to Humans</span></dd>
<a>Problem for Cats</a>`;

beforeEach((t) => {
  process.env.OPEN_AI_API_KEY = 'local-test-key';
  delete process.env.OPENAI_API_KEY;
  delete process.env.DAILY_SCAN_LIMIT;
  delete process.env.OPENAI_BASE_URL;
  if (!('mock' in t)) throw new Error('Missing test context');
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('Unexpected network call');
  });
});

test('multipart validation rejects fake JPEGs, wrong counts, oversize images and non-image data', async () => {
  for (const req of [
    upload(0),
    upload(4),
    upload(1, jpeg, 'text/plain'),
    upload(1, Uint8Array.of(255, 216, 1, 255, 217)),
  ]) {
    const response = await POST(req);
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { code: 'bad_request' });
  }
  const response = await POST(upload(1, new Uint8Array(3 * 1024 * 1024 + 1)));
  assert.equal(response.status, 413);
  assert.deepEqual(await response.json(), { code: 'too_large' });
});

test('three views are reduced to JPEG pixels, without filename or comments', async () => {
  const images = await readPhotos(upload(3));
  assert.equal(images.length, 3);
  for (const data of images) {
    assert.match(data, /^data:image\/jpeg;base64,/);
    const image = decode(Buffer.from(data.split(',')[1], 'base64'));
    assert.equal(image.width, 16);
    assert.equal(image.comments?.length ?? 0, 0);
  }
});

test('no plant, unclear or mixed images return actionable errors and no candidates', () => {
  for (const status of ['no_plant', 'unclear', 'mixed_plants']) {
    assert.deepEqual(candidates({ status, candidates: [plant] }), { error: status });
  }
  assert.deepEqual(candidates({ status: 'identified', candidates: [] }), { error: 'unclear' });
});

test('duplicate names, close results and genus-only results do not imply strong confidence', () => {
  const one = candidates({ status: 'identified', candidates: [plant, plant] });
  assert.equal(one.matches?.length, 1);
  assert.equal(one.matches?.[0].confidence, 'possible');
  const other = { ...plant, scientific: 'Monstera adansonii' };
  assert.equal(
    candidates({ status: 'identified', candidates: [plant, other] }).matches?.[0].confidence,
    'unsure',
  );
  assert.equal(
    candidates({ status: 'identified', candidates: [{ ...plant, scientific: 'Monstera' }] }).matches?.[0]
      .confidence,
    'unsure',
  );
});

test('reject unsafe outputs, unrelated URLs and model-provided toxicity fields', () => {
  for (const extra of [
    { common: 'Safe to eat' },
    { scientific: '../malicious' },
    { listing: { groups: ['dogs'] } },
  ]) {
    assert.throws(() => candidates({ status: 'identified', candidates: [{ ...plant, ...extra }] }));
  }
});

test('source must match the exact taxon and only explicit flags qualify', () => {
  assert.deepEqual(readFlags(html, plant.scientific), ['people', 'dogs']);
  assert.deepEqual(readFlags(html, 'Monstera'), []);
  assert.deepEqual(readFlags(html, 'Monstera adansonii'), []);
  assert.deepEqual(readFlags('<p>Poisonous to Humans</p>', plant.scientific), []);
});

test('missing credentials, cost cap and network errors fail closed', async () => {
  delete process.env.OPEN_AI_API_KEY;
  assert.deepEqual(await (await POST(upload())).json(), { code: 'configuration' });
  process.env.OPENAI_API_KEY = 'local-test-key';
  process.env.DAILY_SCAN_LIMIT = '0';
  assert.deepEqual(await (await POST(upload())).json(), { code: 'limit_reached' });
  delete process.env.DAILY_SCAN_LIMIT;
  assert.deepEqual(await (await POST(upload())).json(), { code: 'service_unavailable' });
});

test('the API withholds private provider errors and distinguishes billing failures', async (t) => {
  t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ error: { message: 'sensitive', code: 'insufficient_quota' } }, { status: 429 }),
  );
  const response = await POST(upload());
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { code: 'quota' });
});

test('one request compares all photos and joins only independently sourced flags', async (t) => {
  let sent: Record<string, any> | undefined;
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    if (String(url).startsWith('https://plants.ces.ncsu.edu/')) return new Response(html);
    if (String(url).startsWith('https://api.gbif.org/')) return new Response(null, { status: 503 });
    sent = JSON.parse(String(init.body));
    return Response.json({
      status: 'completed',
      output: [
        {
          type: 'message',
          role: 'assistant',
          content: [
            { type: 'output_text', text: JSON.stringify({ status: 'identified', candidates: [plant] }) },
          ],
        },
      ],
    });
  });
  const response = await POST(upload(2));
  assert.equal(sent?.store, false);
  assert.equal(sent?.input[0].content.length, 3);
  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.equal(payload.matches[0].scientific, plant.scientific);
  assert.equal(payload.matches[0].gbifId, null);
  assert.deepEqual(payload.matches[0].listing.groups, ['people', 'dogs']);
  assert.equal(response.headers.get('cache-control'), 'no-store');
});

test('genus fallback is explicitly scoped and an inexact GBIF match is ignored', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url: string) => {
    if (url.includes('gbif.org'))
      return Response.json({
        canonicalName: plant.scientific,
        matchType: 'FUZZY',
        kingdom: 'Plantae',
        usageKey: 1,
      });
    if (url.endsWith('/monstera/')) return new Response(html.replace(plant.scientific, 'Monstera'));
    return new Response(null, { status: 404 });
  });
  const result = await sources(plant.scientific, new AbortController().signal);
  assert.equal(result.gbifId, null);
  assert.equal(result.listing?.scope, 'genus');
  assert.equal(result.listing?.url, 'https://plants.ces.ncsu.edu/plants/monstera/');
  assert.ok(Date.parse(result.listing?.checked ?? ''));
});

test('missing or unreachable sources cannot produce a positive safety verdict', async () => {
  const result = await sources(plant.scientific, new AbortController().signal);
  assert.deepEqual(result, { gbifId: null, listing: null });
});

test('failed or unparseable upstream responses never return a made-up match', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ status: 'completed', output: [] }));
  const response = await POST(upload());
  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), { code: 'service_unavailable' });
});

test('re-encoding removes embedded EXIF, not just JPEG comments', async () => {
  const exif = Buffer.from('Exif\0\0GPS-test-marker');
  const bytes = Buffer.concat([
    jpeg.subarray(0, 2),
    Buffer.from([255, 225, 0, exif.length + 2]),
    exif,
    jpeg.subarray(2),
  ]);
  const [image] = await readPhotos(upload(1, bytes));
  const clean = Buffer.from(image.split(',')[1], 'base64');
  assert.equal(clean.includes('Exif'), false);
  assert.equal(clean.includes('GPS-test-marker'), false);
});
