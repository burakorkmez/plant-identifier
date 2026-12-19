import { Directory, File, Paths } from 'expo-file-system';
import { openDatabaseSync } from 'expo-sqlite';
import { createContext, useContext, useState, type ReactNode } from 'react';
import { Alert } from 'react-native';
import type { Photo, Scan } from '@/types';
import { discardDraft } from './photos';
import { loadScans, write } from './database';

const scanFolder = (id: string) => new Directory(Paths.document, 'scans', id);
export const photoUri = (id: string, file: string) => new File(scanFolder(id), file).uri;

const db = openDatabaseSync('folia.db');

function cleanFolder(id: string, keep?: Photo[]) {
  const directory = scanFolder(id);
  if (!directory.exists) return;
  if (!keep) return directory.delete();
  for (const file of directory.list()) {
    if (!keep.some((photo) => 'file' in photo && photo.file === file.name)) file.delete();
  }
}

type Store = {
  scans: Scan[];
  save: (scan: Scan) => void;
  confirmDelete: (scan: Scan, onDeleted?: () => void) => void;
};

const Context = createContext<Store | null>(null);

export function ScansProvider({ children }: { children: ReactNode }) {
  const [scans, setScans] = useState(() => loadScans(db));

  function save(scan: Scan) {
    let stored: Scan;
    const created: File[] = [];
    try {
      const photos = scan.photos.map((photo, i) => {
        if (!('uri' in photo)) return photo;
        const dir = scanFolder(scan.id);
        dir.create({ intermediates: true, idempotent: true });
        const destination = new File(dir, `${Date.now()}-${i}.jpg`);
        new File(photo.uri).copySync(destination);
        created.push(destination);
        return { file: destination.name };
      });
      stored = { ...scan, photos };
      write(db, stored);
    } catch {
      created.forEach((file) => {
        if (file.exists) file.delete();
      });
      stored = { ...scan, unsaved: true };
    }
    setScans((current) =>
      [stored, ...current.filter((item) => item.id !== scan.id)].sort((a, b) => b.createdAt - a.createdAt),
    );
    if (!stored.unsaved) {
      scan.photos.forEach(discardDraft);
      try {
        cleanFolder(scan.id, stored.photos);
      } catch {
        Alert.alert('Some old photos could not be removed from this device.');
      }
    }
  }

  function confirmDelete(scan: Scan, onDeleted?: () => void) {
    Alert.alert('Delete this scan?', 'This removes the scan and its photos from Folia on this phone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          try {
            db.runSync('DELETE FROM scans WHERE id = ?', scan.id);
          } catch {
            return Alert.alert('Couldn’t delete this scan', 'Please try again.');
          }
          onDeleted?.();
          setScans((current) => current.filter((item) => item.id !== scan.id));
          try {
            scan.photos.forEach(discardDraft);
            cleanFolder(scan.id);
          } catch {
            Alert.alert('The scan was deleted, but some photos could not be removed.');
          }
        },
      },
    ]);
  }

  return <Context.Provider value={{ scans, save, confirmDelete }}>{children}</Context.Provider>;
}

export function useScans() {
  const store = useContext(Context);
  if (!store) throw new Error('Missing ScansProvider');
  return store;
}
