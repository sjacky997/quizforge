import { describe, expect, it } from 'vitest';
import { getSubject, getSubjectTranslation, SUBJECT_TRANSLATIONS } from '../content';
import { translate } from '../i18n/strings';
import { localizePack, localizeSession } from '../lib/localize';
import { createSession, type StandardSetup } from '../lib/session';
import { validateSubjectTranslation } from '../lib/validateTranslation';

const pack = getSubject('penetration-testing')!;
const translation = getSubjectTranslation('penetration-testing', 'en')!;
const englishPack = localizePack(pack, translation);
const cjk = /[\u3400-\u9fff]/;

function collectStrings(value: unknown, strings: string[] = []): string[] {
  if (typeof value === 'string') strings.push(value);
  else if (Array.isArray(value)) value.forEach(item => collectStrings(item, strings));
  else if (value && typeof value === 'object') {
    Object.values(value).forEach(item => collectStrings(item, strings));
  }
  return strings;
}

describe('English subject translation', () => {
  it('is registered and structurally complete', () => {
    expect(translation).toBeDefined();
    expect(SUBJECT_TRANSLATIONS.length).toBeGreaterThanOrEqual(1);
    expect(validateSubjectTranslation(pack, translation)).toEqual([]);
    expect(Object.keys(translation.questions)).toHaveLength(870);
  });

  it('translates all visible question text and metadata without Chinese text', () => {
    const strings = collectStrings(englishPack);
    expect(strings.some(value => cjk.test(value))).toBe(false);
    expect(englishPack.title).toBe('Penetration Testing Quiz Bank');
    expect(englishPack.questions).toHaveLength(870);
  });

  it('keeps every question id, option count and answer key intact', () => {
    pack.questions.forEach((baseQuestion, index) => {
      const question = englishPack.questions[index];
      expect(question.id).toBe(baseQuestion.id);

      if (baseQuestion.type === 'fill') {
        expect(question.type).toBe('fill');
        if (question.type === 'fill') {
          expect(question.acceptedAnswers).toEqual(baseQuestion.acceptedAnswers);
        }
      } else if (baseQuestion.type === 'tf') {
        expect(question.type).toBe('tf');
        if (question.type === 'tf') expect(question.answer).toBe(baseQuestion.answer);
      } else if (question.type === 'single' || question.type === 'multi') {
        expect(question.choices).toHaveLength(baseQuestion.choices.length);
        expect(question.answer).toEqual(baseQuestion.answer);
      }
    });
  });

  it('localizes focus groups and reference tables', () => {
    expect(englishPack.focusGroups[0].title).toBe('Port drill');
    expect(englishPack.focusGroups[1].title).toBe('CVSS drill');
    expect(englishPack.focusGroups[2].title).toBe('CWE drill');
    expect(englishPack.references[0].title).toBe('Port quick reference');
    expect(englishPack.references[0].rows).toHaveLength(39);
    expect(englishPack.references[1].rows).toHaveLength(9);
    expect(englishPack.references[1].rows[8][0]).toBe('Rating');
    expect(englishPack.references[2].title).toBe('CWE quick reference');
    expect(englishPack.references[2].rows).toHaveLength(16);
  });

  it('has no translation for the base locale', () => {
    expect(getSubjectTranslation('penetration-testing', 'zh-Hant')).toBeUndefined();
  });
});

describe('localized sessions', () => {
  const setup: StandardSetup = {
    difficulty: 'easy',
    count: 2,
    type: 'single',
    mode: 'practice',
    shuffle: false,
  };

  it('switches question copy and title without touching answers or locks', () => {
    const session = createSession(pack, { kind: 'standard', setup }, {}, ['正確', '錯誤'])!;
    session.answers[0] = session.items[0].correct[0];
    session.locked[0] = true;

    const localized = localizeSession(session, englishPack, {
      trueFalse: ['True', 'False'],
      wrongbookTitle: 'Wrong-book',
      retryTitle: 'Retry wrong answers',
    });

    expect(localized.title).toBe('Easy');
    expect(localized.answers).toEqual(session.answers);
    expect(localized.locked).toEqual(session.locked);
    expect(localized.index).toBe(session.index);
    expect(localized.items[0].question.prompt).not.toBe(session.items[0].question.prompt);
    expect(localized.items[0].correct).toEqual(session.items[0].correct);
    expect(localized.items[0].choices).toHaveLength(session.items[0].choices.length);
  });
});

describe('UI string interpolation', () => {
  it('resolves both locales and substitutes count variables', () => {
    expect(translate('en', 'result.again')).toBe('Practice again');
    expect(translate('zh-Hant', 'result.again')).toBe('再練一次');
    expect(
      translate('en', 'home.status', { count: 1, subjectWord: 'subject' }),
    ).toBe('1 subject online');
  });
});
