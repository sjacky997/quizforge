import { useCallback, useEffect, useState } from 'react';
import type { SubjectPack } from '../types/content';
import type { Stats, WrongBook } from '../types/progress';
import { applyStatsResult, applyWrongBookResult } from '../lib/results';
import { scoreSession, type QuizSession } from '../lib/session';
import { loadStats, loadWrongBook, saveStats, saveWrongBook } from '../lib/storage';

/**
 * Progress is intentionally local-only: each subject pack gets its own
 * namespaced localStorage entries for the wrong-book and difficulty stats.
 */
export function useSubjectProgress(pack: SubjectPack) {
  const [stats, setStats] = useState<Stats>(() => loadStats(pack.id));
  const [wrongbook, setWrongbook] = useState<WrongBook>(() => loadWrongBook(pack));

  useEffect(() => {
    saveStats(pack.id, stats);
  }, [pack.id, stats]);

  useEffect(() => {
    saveWrongBook(pack.id, wrongbook);
  }, [pack.id, wrongbook]);

  const recordSession = useCallback((session: QuizSession) => {
    const outcome = scoreSession(session);
    const now = Date.now();
    setStats(previous => applyStatsResult(previous, session.statKey, outcome.score));
    setWrongbook(previous => applyWrongBookResult(session, previous, now).next);
    return outcome;
  }, []);

  const clearWrongBook = useCallback(() => {
    setWrongbook({});
  }, []);

  return {
    stats,
    wrongbook,
    wrongCount: Object.keys(wrongbook).length,
    recordSession,
    clearWrongBook,
  };
}
