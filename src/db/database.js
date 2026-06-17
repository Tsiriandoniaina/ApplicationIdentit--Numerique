import { Platform } from 'react-native';

// Sur Web, expo-sqlite n'est pas supporté de manière stable en SDK 54.
// On bascule sur un store en mémoire + localStorage, transparent pour le reste de l'app.
let storage = null;

async function load() {
  if (storage) return storage;
  if (Platform.OS === 'web') {
    const KEY = 'identifications_web_store_v1';
    const raw = (typeof localStorage !== 'undefined' && localStorage.getItem(KEY)) || '[]';
    try {
      storage = JSON.parse(raw);
    } catch {
      storage = [];
    }
    storage._save = () => {
      const { _save, ...rest } = storage;
      try {
        localStorage.setItem(KEY, JSON.stringify(rest));
      } catch {}
    };
  } else {
    // Sur natif, expo-sqlite gère la persistance ; on initialise au premier appel.
    const SQLite = require('expo-sqlite');
    const DB_NAME = 'identifications.db';
    const db = await SQLite.openDatabaseAsync(DB_NAME);
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS identifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        label TEXT NOT NULL,
        full_name TEXT,
        identifier TEXT,
        category TEXT,
        notes TEXT,
        scanned_payload TEXT,
        photo_uri TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
    `);
    storage = { _db: db, _isNative: true };
  }
  return storage;
}

async function persist() {
  if (!storage) return;
  if (storage._isNative) return;
  if (typeof storage._save === 'function') storage._save();
}

export async function initDatabase() {
  await load();
}

export async function listIdentifications() {
  const s = await load();
  if (s._isNative) {
    return s._db.getAllAsync(
      'SELECT * FROM identifications ORDER BY updated_at DESC'
    );
  }
  return [...s].sort((a, b) => b.updated_at - a.updated_at);
}

export async function getIdentification(id) {
  const s = await load();
  if (s._isNative) {
    return s._db.getFirstAsync(
      'SELECT * FROM identifications WHERE id = ?',
      id
    );
  }
  return s.find((r) => r.id === id) ?? null;
}

export async function createIdentification(data) {
  const s = await load();
  const now = Date.now();
  if (s._isNative) {
    const result = await s._db.runAsync(
      `INSERT INTO identifications
         (label, full_name, identifier, category, notes, scanned_payload, photo_uri, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      data.label ?? 'Sans nom',
      data.full_name ?? null,
      data.identifier ?? null,
      data.category ?? null,
      data.notes ?? null,
      data.scanned_payload ?? null,
      data.photo_uri ?? null,
      now,
      now
    );
    return result.lastInsertRowId;
  }
  const nextId = (s.reduce((m, r) => Math.max(m, r.id), 0) || 0) + 1;
  const row = {
    id: nextId,
    label: data.label ?? 'Sans nom',
    full_name: data.full_name ?? null,
    identifier: data.identifier ?? null,
    category: data.category ?? null,
    notes: data.notes ?? null,
    scanned_payload: data.scanned_payload ?? null,
    photo_uri: data.photo_uri ?? null,
    created_at: now,
    updated_at: now,
  };
  s.push(row);
  persist();
  return nextId;
}

export async function updateIdentification(id, data) {
  const s = await load();
  const now = Date.now();
  if (s._isNative) {
    await s._db.runAsync(
      `UPDATE identifications SET
         label = ?, full_name = ?, identifier = ?, category = ?,
         notes = ?, scanned_payload = ?, photo_uri = ?, updated_at = ?
       WHERE id = ?`,
      data.label ?? 'Sans nom',
      data.full_name ?? null,
      data.identifier ?? null,
      data.category ?? null,
      data.notes ?? null,
      data.scanned_payload ?? null,
      data.photo_uri ?? null,
      now,
      id
    );
    return;
  }
  const idx = s.findIndex((r) => r.id === id);
  if (idx === -1) return;
  s[idx] = {
    ...s[idx],
    label: data.label ?? 'Sans nom',
    full_name: data.full_name ?? null,
    identifier: data.identifier ?? null,
    category: data.category ?? null,
    notes: data.notes ?? null,
    scanned_payload: data.scanned_payload ?? null,
    photo_uri: data.photo_uri ?? null,
    updated_at: now,
  };
  persist();
}

export async function deleteIdentification(id) {
  const s = await load();
  if (s._isNative) {
    await s._db.runAsync('DELETE FROM identifications WHERE id = ?', id);
    return;
  }
  const idx = s.findIndex((r) => r.id === id);
  if (idx !== -1) {
    s.splice(idx, 1);
    persist();
  }
}
