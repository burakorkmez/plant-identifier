import OpenAI from 'openai';
import { type Failure, identification } from '../../types';
import { identify } from '../../server/vision';
import { sources } from '../../server/sources';
import { InvalidPhoto, readPhotos } from '../../server/photos';

const headers = { 'Cache-Control': 'no-store' };
function failure(code: Failure, status: number) {
  return Response.json({ code }, { status, headers });
}

// Local development guard. A public multi-instance deployment needs a shared rate limiter.
let day = '';
let requests = 0;
let active = 0;

export async function POST(request: Request) {
  const key = process.env.OPEN_AI_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim();
  if (!key) return failure('configuration', 503);
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    requests = 0;
  }
  const limit = Number(process.env.DAILY_SCAN_LIMIT?.trim() || 100);
  if (!Number.isSafeInteger(limit) || limit < 0) return failure('configuration', 503);
  if (requests >= limit) return failure('limit_reached', 429);
  if (active >= 3) return failure('busy', 429);
  active++;
  try {
    const photos = await readPhotos(request);
    if (requests >= limit) return failure('limit_reached', 429);
    requests++;
    const result = await identify(key, photos, request.signal);
    if (result.error) return failure(result.error, 422);
    const matches = await Promise.all(
      result.matches.map(async (match) => ({
        ...match,
        ...(await sources(match.scientific, request.signal)),
      })),
    );
    return Response.json(identification.parse({ matches, identifiedAt: new Date().toISOString() }), {
      headers,
    });
  } catch (error) {
    if (error instanceof InvalidPhoto) return failure(error.code, error.code === 'too_large' ? 413 : 400);
    if (error instanceof OpenAI.APIError) {
      if (error.status === 401 || error.status === 403 || error.status === 404)
        return failure('configuration', 503);
      if (error.code === 'insufficient_quota' || error.code === 'billing_hard_limit_reached')
        return failure('quota', 503);
      if (error.status === 429) return failure('busy', 429);
    }
    return failure('service_unavailable', 502);
  } finally {
    active--;
  }
}
