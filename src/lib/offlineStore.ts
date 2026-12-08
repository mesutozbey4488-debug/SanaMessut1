import type { Category, Word } from '@/lib/vocabulary';

export type WordProgressPatch = Partial<
  Pick<
    Word,
    | 'is_favorite'
    | 'learning_status'
    | 'learning_status_manual'
    | 'completed_game_types'
    | 'game_progress'
    | 'review_count'
    | 'learned_at'
    | 'last_studied_at'
  >
>;

export interface OfflineSnapshot {
  savedAt: string;
  categories: Category[];
  words: Word[];
}

export interface QueuedWordPatch {
  wordId: string;
  patch: WordProgressPatch;
  updatedAt: string;
}

const SNAPSHOT_PREFIX = 'sanamessut.snapshot.';
const QUEUE_PREFIX = 'sanamessut.queue.';
const MAX_QUEUE = 500;

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Depolama dolu veya erişilemez: sessizce atla, uygulama çevrimiçi modda devam eder.
  }
}

export function loadSnapshot(userId: string): OfflineSnapshot | null {
  const snapshot = readJson<OfflineSnapshot>(SNAPSHOT_PREFIX + userId);
  if (!snapshot) return null;
  if (!Array.isArray(snapshot.categories) || !Array.isArray(snapshot.words)) return null;
  if (snapshot.categories.length === 0 && snapshot.words.length === 0) return null;
  return snapshot;
}

export function saveSnapshot(userId: string, categories: Category[], words: Word[]): void {
  if (categories.length === 0 && words.length === 0) return;
  writeJson(SNAPSHOT_PREFIX + userId, {
    savedAt: new Date().toISOString(),
    categories,
    words,
  });
}

export function loadOfflineQueue(userId: string): QueuedWordPatch[] {
  const entries = readJson<QueuedWordPatch[]>(QUEUE_PREFIX + userId);
  return Array.isArray(entries) ? entries : [];
}

export function replaceOfflineQueue(userId: string, entries: QueuedWordPatch[]): void {
  writeJson(QUEUE_PREFIX + userId, entries);
}

export function enqueueWordPatch(
  userId: string,
  wordId: string,
  patch: WordProgressPatch,
  updatedAt: string,
): void {
  const entries = loadOfflineQueue(userId);
  entries.push({ wordId, patch, updatedAt });
  while (entries.length > MAX_QUEUE) entries.shift();
  replaceOfflineQueue(userId, entries);
}
