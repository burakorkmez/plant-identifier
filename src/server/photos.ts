import { decode, encode } from 'jpeg-js';

const photoLimit = 3 * 1024 * 1024;
const requestLimit = 3 * photoLimit + 16 * 1024;

export class InvalidPhoto extends Error {
  constructor(readonly code: 'bad_request' | 'too_large' = 'bad_request') {
    super(code);
  }
}

async function readForm(request: Request) {
  const type = request.headers.get('content-type');
  if (!request.body || !type?.startsWith('multipart/form-data;')) throw new InvalidPhoto();
  if (Number(request.headers.get('content-length')) > requestLimit) throw new InvalidPhoto('too_large');

  // Enforce the same cap for chunked requests, before buffering multipart fields.
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  const reader = request.body.getReader();
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > requestLimit) {
      await reader.cancel();
      throw new InvalidPhoto('too_large');
    }
    chunks.push(new Uint8Array(value));
  }
  return new Response(new Blob(chunks), { headers: { 'content-type': type } }).formData();
}

export async function readPhotos(request: Request) {
  try {
    const form = await readForm(request);
    // The React Native global type omits the server FormData iterator.
    const entries = Array.from(form as typeof form & Iterable<[string, FormDataEntryValue]>);
    if (!entries.length || entries.length > 3) throw new InvalidPhoto();
    const images: string[] = [];
    for (const [key, file] of entries) {
      if (key !== 'images' || typeof file === 'string' || file.type !== 'image/jpeg')
        throw new InvalidPhoto();
      if (file.size > photoLimit) throw new InvalidPhoto('too_large');
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes.at(-2) !== 0xff || bytes.at(-1) !== 0xd9) {
        throw new InvalidPhoto();
      }
      // Re-encode only pixels. Never forward EXIF, embedded comments or the original filename.
      const { data, width, height } = decode(bytes, {
        maxResolutionInMP: 4.5,
        maxMemoryUsageInMB: 128,
        tolerantDecoding: false,
        useTArray: true,
      });
      const image = encode({ data, width, height }, 90);
      images.push('data:image/jpeg;base64,' + image.data.toString('base64'));
    }
    return images;
  } catch (error) {
    if (error instanceof InvalidPhoto) throw error;
    throw new InvalidPhoto();
  }
}
