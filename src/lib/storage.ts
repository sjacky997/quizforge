import type { SubjectPack } from '../types/content';
import type { Stats, WrongBook, WrongBookEntry } from '../types/progress';

const STORAGE_NAMESPACE = 'quizforge:v1';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function statsKey(subjectId: string): string {
  return `${STORAGE_NAMESPACE}:${subjectId}:stats`;
}

function wrongBookKey(subjectId: string): string {
  return `${STORAGE_NAMESPACE}:${subjectId}:wrongbook`;
}

function readJson(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable in private browsing or when the quota is full.
    // Practice still works for the current tab in that case.
  }
}

export function loadStats(subjectId: string): Stats {
  const raw = readJson(statsKey(subjectId));
  if (!isRecord(raw)) return {};

  const stats: Stats = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!isRecord(value)) continue;
    const attempts = Number(value.attempts);
    const best = Number(value.best);
    if (!Number.isFinite(attempts) || !Number.isFinite(best)) continue;
    stats[key] = {
      attempts: Math.max(0, Math.floor(attempts)),
      best: Math.min(100, Math.max(0, Math.round(best))),
    };
  }
  return stats;
}

export function saveStats(subjectId: string, stats: Stats): void {
  writeJson(statsKey(subjectId), stats);
}

export function loadWrongBook(pack: SubjectPack): WrongBook {
  const raw = readJson(wrongBookKey(pack.id));
  if (!isRecord(raw)) return {};

  const knownIds = new Set(pack.questions.map(question => question.id));
  const wrongbook: WrongBook = {};
  for (const [id, value] of Object.entries(raw)) {
    if (!knownIds.has(id) || !isRecord(value)) continue;
    const entry = value as Partial<WrongBookEntry>;
    if (
      typeof entry.n !== 'number' ||
      typeof entry.ts !== 'number' ||
      !Number.isFinite(entry.n) ||
      !Number.isFinite(entry.ts)
    ) {
      continue;
    }
    wrongbook[id] = { n: Math.max(1, Math.floor(entry.n)), ts: entry.ts };
  }
  return wrongbook;
}

export function saveWrongBook(subjectId: string, wrongbook: WrongBook): void {
  writeJson(wrongBookKey(subjectId), wrongbook);
}
