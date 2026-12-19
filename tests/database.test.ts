import { strict as assert } from 'node:assert';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { loadScans, write } from '../src/utils/database';

function database() {
  const db = new DatabaseSync(':memory:');
  return {
    execSync: (sql: string) => db.exec(sql),
    runSync: (sql: string, ...args: (number | string)[]) => db.prepare(sql).run(...args),
    getFirstSync: (sql: string) => db.prepare(sql).get(),
    getAllSync: (sql: string) => db.prepare(sql).all(),
    withTransactionSync(fn: () => void) {
      db.exec('BEGIN');
      try {
        fn();
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  } as unknown as Parameters<typeof loadScans>[0];
}

test('new history is empty across launches and after deleting the last scan', () => {
  const db = database();
  assert.deepEqual(loadScans(db), []);
  const row = { id: 'new', photos: [{ file: 'saved.jpg' }], createdAt: Date.now(), matches: [] };
  write(db, row);
  assert.deepEqual(loadScans(db), [row]);
  write(db, { ...row, photos: [{ file: 'replacement.jpg' }] });
  const saved = loadScans(db);
  assert.equal(saved.length, 1);
  assert.deepEqual(saved[0].photos, [{ file: 'replacement.jpg' }]);
  db.runSync('DELETE FROM scans WHERE id = ?', 'new');
  assert.deepEqual(loadScans(db), []);
});

test('v1 upgrade keeps only personal files and never reuses a simulated answer', () => {
  const db = database();
  db.execSync(
    'CREATE TABLE scans(id TEXT PRIMARY KEY, created_at INTEGER, result TEXT); PRAGMA user_version = 1',
  );
  const shared = { createdAt: 7, matches: [{ common: 'old' }], photos: [{ sample: 1 }] };
  for (const row of [
    { id: 'a', ...shared },
    { id: 'b', ...shared, photos: [...shared.photos, { file: 'camera.jpg' }] },
  ]) {
    db.runSync('INSERT INTO scans VALUES (?, ?, ?)', row.id, row.createdAt, JSON.stringify(row));
  }
  const expected = [{ id: 'b', createdAt: 7, photos: [{ file: 'camera.jpg' }], matches: [] }];
  assert.deepEqual(loadScans(db), expected);
  assert.deepEqual(loadScans(db), expected);
});
