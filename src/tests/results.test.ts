import { describe, expect, it } from 'vitest';
import { getSubject } from '../content';
import { applyStatsResult, applyWrongBookResult } from '../lib/results';
import { createSession } from '../lib/session';
import type { WrongBook } from '../types/progress';

const pack = getSubject('penetration-testing')!;

describe('wrong-book updates', () => {
  it('adds, removes and ignores unanswered questions', () => {
    const questions = pack.questions.filter(question => question.type === 'single').slice(0, 3);
    const session = createSession(
      pack,
      { kind: 'retry', questionIds: questions.map(question => question.id) },
      {},
    )!;

    const first = session.items.find(item => item.question.id === questions[0].id)!;
    const second = session.items.find(item => item.question.id === questions[1].id)!;
    const firstIndex = session.items.indexOf(first);
    const secondIndex = session.items.indexOf(second);

    session.answers[firstIndex] = first.correct[0] === 0 ? 1 : 0;
    session.answers[secondIndex] = second.correct[0];

    const previous: WrongBook = { [questions[1].id]: { n: 3, ts: 10 } };
    const update = applyWrongBookResult(session, previous);

    expect(update.next[questions[0].id]).toMatchObject({ n: 1 });
    expect(update.next[questions[1].id]).toBeUndefined();
    expect(update.next[questions[2].id]).toBeUndefined();
    expect(update.added).toBe(1);
    expect(update.removed).toBe(1);
    expect(previous[questions[1].id]).toBeDefined();
  });
});

describe('stats updates', () => {
  it('increments attempts and only raises the best score', () => {
    const first = applyStatsResult({}, 'easy', 60);
    expect(first.easy).toEqual({ attempts: 1, best: 60 });

    const second = applyStatsResult(first, 'easy', 45);
    expect(second.easy).toEqual({ attempts: 2, best: 60 });

    const third = applyStatsResult(second, 'easy', 80);
    expect(third.easy).toEqual({ attempts: 3, best: 80 });
  });
});
