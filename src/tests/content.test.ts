import { describe, expect, it } from 'vitest';
import { getSubject, SUBJECTS } from '../content';
import { filterQuestions, typeCounts } from '../lib/questions';
import { validateSubjectPack } from '../lib/validatePack';

describe('subject pack registry', () => {
  it('discovers and validates every pack under content/packs', () => {
    expect(SUBJECTS.length).toBeGreaterThanOrEqual(1);
    expect(getSubject('penetration-testing')).toBeDefined();
    for (const pack of SUBJECTS) {
      expect(validateSubjectPack(pack)).toEqual([]);
    }
  });

  it('keeps all source questions and their type distribution', () => {
    const pack = getSubject('penetration-testing')!;
    expect(pack.questions).toHaveLength(870);
    expect(typeCounts(pack)).toEqual({
      single: 725,
      tf: 67,
      multi: 40,
      fill: 38,
    });
  });

  it('keeps the difficulty distribution and unique ids', () => {
    const pack = getSubject('penetration-testing')!;
    expect(pack.questions.filter(question => question.difficulty === 'easy')).toHaveLength(330);
    expect(pack.questions.filter(question => question.difficulty === 'medium')).toHaveLength(320);
    expect(pack.questions.filter(question => question.difficulty === 'hard')).toHaveLength(220);
    expect(new Set(pack.questions.map(question => question.id)).size).toBe(870);
  });

  it('has a non-empty question set for every focus category', () => {
    const pack = getSubject('penetration-testing')!;
    for (const group of pack.focusGroups) {
      for (const category of group.categories) {
        expect(
          filterQuestions(pack, category.filter).length,
          `${group.id}/${category.id}`,
        ).toBeGreaterThan(0);
      }
    }
  });

  it('keeps the reference tables and focus sets intact', () => {
    const pack = getSubject('penetration-testing')!;
    expect(pack.references.find(table => table.id === 'ports')?.rows).toHaveLength(39);
    expect(pack.references.find(table => table.id === 'cvss')?.rows).toHaveLength(9);
    expect(pack.references.find(table => table.id === 'cwe')?.rows).toHaveLength(16);
    expect(pack.questions.filter(question => question.tags?.includes('port'))).toHaveLength(78);
    expect(pack.questions.filter(question => question.tags?.includes('cvss'))).toHaveLength(116);
    expect(pack.questions.filter(question => question.tags?.includes('cwe'))).toHaveLength(41);
  });
});

describe('subject pack validation', () => {
  it('reports duplicate question ids with the question index', () => {
    const pack = structuredClone(getSubject('penetration-testing')!);
    pack.questions[1].id = pack.questions[0].id;

    const errors = validateSubjectPack(pack);
    expect(errors.some(error => error.startsWith('Duplicate question id:'))).toBe(true);
  });

  it('rejects an out-of-range single-choice answer', () => {
    const pack = structuredClone(getSubject('penetration-testing')!);
    const question = pack.questions.find(candidate => candidate.type === 'single');
    if (!question || question.type !== 'single') throw new Error('Expected a single-choice question');
    question.answer = 999;

    const errors = validateSubjectPack(pack);
    expect(errors.some(error => error.endsWith('.answer must be a valid choice index.'))).toBe(true);
  });
});
