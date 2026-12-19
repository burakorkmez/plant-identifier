import type { SQLiteDatabase } from 'expo-sqlite';
import type { Scan } from '../types';

type Database = Pick<
  SQLiteDatabase,
  'execSync' | 'getAllSync' | 'runSync' | 'getFirstSync' | 'withTransactionSync'
>;

export function write(db: Database, scan: Scan) {
  db.runSync(
    'INSERT OR REPLACE INTO scans (id, created_at, result) VALUES (?, ?, ?)',
    scan.id,
    scan.createdAt,
    JSON.stringify(scan),
  );
}

function read(db: Database) {
  const rows = db.getAllSync<{ result: string }>('SELECT result FROM scans ORDER BY created_at DESC');
  return rows.map((row) => JSON.parse(row.result) as Scan);
}

export function loadScans(db: Database) {
  db.withTransactionSync(() => {
    const version = db.getFirstSync<{ user_version: number }>('PRAGMA user_version')?.user_version ?? 0;
    if (version >= 2) return;
    db.execSync('CREATE TABLE IF NOT EXISTS scans (id TEXT PRIMARY KEY, created_at INTEGER, result TEXT)');
    // Version 1 had no identification service. Keep only photos the user imported or took.
    for (const { id, createdAt, photos } of read(db)) {
      const saved = photos.filter((photo) => 'file' in photo);
      if (saved.length) write(db, { id, createdAt, photos: saved, matches: [] });
      else db.runSync('DELETE FROM scans WHERE id = ?', id);
    }
    db.execSync('PRAGMA user_version = 2');
  });
  return read(db);
}
