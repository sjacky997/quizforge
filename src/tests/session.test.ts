import { describe, expect, it } from 'vitest';
import { getSubject } from '../content';
import { createSession, scoreSession, type StandardSetup } from '../lib/session';

const pack = getSubject('penetration-testing')!;

const setup = (overrides: Partial<StandardSetup> = {}): StandardSetup => ({
  difficulty: 'easy',
  count: 40,
  type: 'all',
  mode: 'practice',
  shuffle: true,
  ...overrides,
});

describe('session builder', () => {
  it('builds a standard session with the requested size and difficulty', () => {
    const session = createSession(pack, { kind: 'standard', setup: setup() }, {});
    expect(session).not.toBeNull();
    expect(session!.items).toHaveLength(40);
    expect(session!.items.every(item => item.question.difficulty === 'easy')).toBe(true);
    expect(session!.mode).toBe('practice');
  });

  it('treats zero count as all questions and mixed as the whole bank', () => {
    const session = createSession(
      pack,
      { kind: 'standard', setup: setup({ difficulty: 'mixed', count: 0, type: 'all' }) },
      {},
    );
    expect(session!.items).toHaveLength(823);
    expect(new Set(session!.items.map(item => item.question.difficulty))).toEqual(
      new Set(['easy', 'medium', 'hard']),
    );
  });

  it('filters by question type before applying the count', () => {
    const session = createSession(
      pack,
      { kind: 'standard', setup: setup({ difficulty: 'mixed', type: 'fill', count: 0 }) },
      {},
    );
    expect(session!.items).toHaveLength(38);
    expect(session!.items.every(item => item.question.type === 'fill')).toBe(true);
  });

  it('builds the port-forward focus set', () => {
    const session = createSession(
      pack,
      { kind: 'focus', groupId: 'ports', categoryId: 'forward' },
      {},
    );
    expect(session!.items).toHaveLength(39);
    expect(session!.items.every(item => item.question.skill === 'port-forward')).toBe(true);
  });

  it('builds an all-port focus set from the tag filter', () => {
    const session = createSession(
      pack,
      { kind: 'focus', groupId: 'ports', categoryId: 'all' },
      {},
    );
    expect(session!.items).toHaveLength(78);
  });

  it('exposes only the all-CWE category in the CWE focus group', () => {
    const group = pack.focusGroups.find(candidate => candidate.id === 'cwe')!;
    expect(group.categories.map(category => category.id)).toEqual(['all']);
    expect(
      createSession(pack, { kind: 'focus', groupId: 'cwe', categoryId: 'cwe-787' }, {}),
    ).toBeNull();
  });

  it('builds the all-CWE focus set from the tag filter', () => {
    const session = createSession(
      pack,
      { kind: 'focus', groupId: 'cwe', categoryId: 'all' },
      {},
    );
    expect(session!.items).toHaveLength(38);
  });

  it('creates a wrong-book session from existing wrong-book entries only', () => {
    const question = pack.questions.find(candidate => candidate.type === 'single')!;
    const wrongbook = { [question.id]: { n: 2, ts: 123 } };
    const session = createSession(pack, { kind: 'wrongbook' }, wrongbook);
    expect(session!.items).toHaveLength(1);
    expect(session!.items[0].question.id).toBe(question.id);
  });

  it('returns null when a focus category has no matching questions', () => {
    expect(createSession(pack, { kind: 'focus', groupId: 'ports', categoryId: 'missing' }, {})).toBeNull();
  });
});

describe('session scoring', () => {
  it('counts unanswered questions as wrong and reports elapsed seconds', () => {
    const session = createSession(
      pack,
      { kind: 'standard', setup: setup({ count: 2, type: 'single' }) },
      {},
    )!;
    const firstAnswer = session.items[0].correct[0];
    session.answers[0] = firstAnswer;
    session.finishedAt = session.startedAt + 90_000;

    const outcome = scoreSession(session);
    expect(outcome.correct).toBe(1);
    expect(outcome.total).toBe(2);
    expect(outcome.score).toBe(50);
    expect(outcome.wrongIndexes).toEqual([1]);
    expect(outcome.elapsedSeconds).toBe(90);
  });
});
