import * as SQLite from 'expo-sqlite';

export interface HistoryEntry {
  id: string;
  direction: 'in' | 'out';
  name: string;
  size: number;
  status: 'done' | 'failed';
  error: string | null;
  savedUri: string | null;
  createdAt: number;
}

interface Row {
  id: string;
  direction: 'in' | 'out';
  name: string;
  size: number;
  status: 'done' | 'failed';
  error: string | null;
  saved_uri: string | null;
  created_at: number;
}

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function db(): Promise<SQLite.SQLiteDatabase> {
  dbPromise ??= (async () => {
    const database = await SQLite.openDatabaseAsync('relay.db');
    await database.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS history (
        id TEXT PRIMARY KEY NOT NULL,
        direction TEXT NOT NULL,
        name TEXT NOT NULL,
        size INTEGER NOT NULL,
        status TEXT NOT NULL,
        error TEXT,
        saved_uri TEXT,
        created_at INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS history_created_at ON history (created_at DESC);
    `);
    return database;
  })();
  // If opening failed, let the next call try again instead of caching the rejection forever.
  dbPromise.catch(() => {
    dbPromise = null;
  });
  return dbPromise;
}

const toEntry = (r: Row): HistoryEntry => ({
  id: r.id,
  direction: r.direction,
  name: r.name,
  size: r.size,
  status: r.status,
  error: r.error,
  savedUri: r.saved_uri,
  createdAt: r.created_at,
});

export async function addHistory(entry: HistoryEntry): Promise<void> {
  const database = await db();
  await database.runAsync(
    'INSERT OR REPLACE INTO history (id, direction, name, size, status, error, saved_uri, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [entry.id, entry.direction, entry.name, entry.size, entry.status, entry.error, entry.savedUri, entry.createdAt],
  );
}

export interface HistoryTotals {
  files: number;
  bytes: number;
  failed: number;
  keptCount: number;
  keptBytes: number;
  weekCount: number;
  weekIn: number;
  weekOut: number;
}

export const NO_TOTALS: HistoryTotals = { files: 0, bytes: 0, failed: 0, keptCount: 0, keptBytes: 0, weekCount: 0, weekIn: 0, weekOut: 0 };

/** Totals over the whole history, not only the rows the list shows. */
export async function historyTotals(weekStart: number): Promise<HistoryTotals> {
  const database = await db();
  const row = await database.getFirstAsync<HistoryTotals>(
    `SELECT
      COALESCE(SUM(status = 'done'), 0) AS files,
      COALESCE(SUM(CASE WHEN status = 'done' THEN size END), 0) AS bytes,
      COALESCE(SUM(status = 'failed'), 0) AS failed,
      COALESCE(SUM(status = 'done' AND direction = 'in' AND saved_uri IS NOT NULL), 0) AS keptCount,
      COALESCE(SUM(CASE WHEN status = 'done' AND direction = 'in' AND saved_uri IS NOT NULL THEN size END), 0) AS keptBytes,
      COALESCE(SUM(status = 'done' AND created_at > $since), 0) AS weekCount,
      COALESCE(SUM(CASE WHEN status = 'done' AND direction = 'in' AND created_at > $since THEN size END), 0) AS weekIn,
      COALESCE(SUM(CASE WHEN status = 'done' AND direction = 'out' AND created_at > $since THEN size END), 0) AS weekOut
    FROM history`,
    { $since: weekStart },
  );
  return row ?? NO_TOTALS;
}

/** How many of the newest transfers the app lists. */
export const LIST_LIMIT = 300;

export async function listHistory(limit = LIST_LIMIT): Promise<HistoryEntry[]> {
  const database = await db();
  const rows = await database.getAllAsync<Row>('SELECT * FROM history ORDER BY created_at DESC LIMIT ?', [limit]);
  return rows.map(toEntry);
}

/** The file was deleted from the phone: keep the row, forget the file. */
export async function forgetFile(id: string): Promise<void> {
  const database = await db();
  await database.runAsync('UPDATE history SET saved_uri = NULL WHERE id = ?', [id]);
}

export async function clearHistory(): Promise<void> {
  const database = await db();
  await database.runAsync('DELETE FROM history');
}
