import Constants from 'expo-constants';
import { File } from 'expo-file-system';
import { fetch } from 'expo/fetch';
import { errorCodes, identification, type Failure, type Identification, type Photo } from '@/types';
import { photoUri } from './scans';

export const errors: Record<Failure, string> = {
  offline: 'We couldn’t reach the server. Your photos are still here.',
  service_unavailable: 'Identification took too long or didn’t finish. Your photos are still here.',
  no_plant:
    'We couldn’t find a plant in these photos. Move closer and photograph a single leaf in daylight.',
  unclear: 'We need a clearer view. Try a close-up of a leaf or flower in natural light.',
  mixed_plants: 'These photos appear to show different plants. Keep only photos of one plant.',
  limit_reached: 'We’ve reached today’s limit. Please try again tomorrow.',
  busy: 'The identification service is busy. Please try again in a minute.',
  bad_request: 'We couldn’t read one of the photos. Remove it and choose another.',
  too_large: 'A photo is too large. Try cropping it before adding it again.',
  configuration: 'The identification service isn’t configured. Please check the server settings.',
  quota: 'The identification service is out of credit. Please check the OpenAI billing settings.',
};

export async function identifyPhotos(
  photos: Photo[],
  scanId: string,
  signal: AbortSignal,
): Promise<Identification | Failure> {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim();
  const host = Constants.expoConfig?.hostUri;
  const origin = configured || (__DEV__ && host ? 'http://' + host : undefined);
  if (!origin || (!__DEV__ && !origin.startsWith('https://'))) return 'configuration';

  const body = new FormData();
  for (const [i, photo] of photos.entries()) {
    const file = new File('uri' in photo ? photo.uri : photoUri(scanId, photo.file));
    if (!file.exists) return 'bad_request';
    body.append('images', file, 'plant-' + (i + 1) + '.jpg');
  }

  const response = await fetch(new URL('/api/identify', origin).href, {
    method: 'POST',
    body,
    signal,
    redirect: 'error',
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    return errorCodes.find((code) => code === payload?.code) ?? 'service_unavailable';
  }
  const parsed = identification.safeParse(payload);
  return parsed.success ? parsed.data : 'service_unavailable';
}
