import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import type { Photo } from '@/types';

export async function preparePhoto(input: { uri: string; width: number; height: number }): Promise<Photo> {
  const context = ImageManipulator.manipulate(input.uri);
  const { width, height } = input;
  const scale = Math.min(1, 1280 / Math.min(width, height), 2048 / Math.max(width, height));
  if (scale < 1) context.resize({ width: Math.max(1, Math.round(width * scale)) });
  const image = await context.renderAsync();
  const { uri } = await image.saveAsync({ compress: 0.9, format: SaveFormat.JPEG });
  return { uri };
}

// Only these resized copies are disposable. Never delete a picker original or a saved file.
export function discardDraft(photo: Photo) {
  if (!('uri' in photo)) return;
  try {
    const file = new File(photo.uri);
    if (file.exists) file.delete();
  } catch {
    // The OS can evict cache files independently.
  }
}
