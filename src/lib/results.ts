import type { WrongBook, Stats } from '../types/progress';
import { isAttempted, isCorrect } from './questions';
import type { QuizSession } from './session';

export interface WrongBookUpdate {
  next: WrongBook;
  added: number;
  removed: number;
}

/**
 * Apply the session result to the wrong-book:
 * - an attempted correct answer removes the question;
 * - an attempted wrong answer adds/increments it;
 * - unanswered questions are left alone, so quitting early does not pollute it.
 */
export function applyWrongBookResult(
  session: QuizSession,
  previous: WrongBook,
  now = Date.now(),
): WrongBookUpdate {
  const next: WrongBook = { ...previous };
  let added = 0;
  let removed = 0;

  session.items.forEach((item, index) => {
    const answer = session.answers[index];
    if (!isAttempted(answer)) return;

    const id = item.question.id;
    if (isCorrect(item, answer)) {
      if (next[id]) {
        delete next[id];
        removed += 1;
      }
      return;
    }

    if (!next[id]) added += 1;
    next[id] = { n: (next[id]?.n ?? 0) + 1, ts: now };
  });

  return { next, added, removed };
}

export function applyStatsResult(previous: Stats, statKey: string, score: number): Stats {
  const current = previous[statKey] ?? { attempts: 0, best: 0 };
  return {
    ...previous,
    [statKey]: {
      attempts: current.attempts + 1,
      best: Math.max(current.best, score),
    },
  };
}
