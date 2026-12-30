import type { SubjectPack } from '../types/content';
import { LOCALES, type Locale } from '../types/i18n';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(item => typeof item === 'string');

/**
 * A locale must supply every piece of user-facing copy while keeping the base
 * pack's structure: same question ids, same option counts, same table shapes.
 */
export function validateSubjectTranslation(
  pack: SubjectPack,
  input: unknown,
): string[] {
  const errors: string[] = [];
  const fail = (message: string) => errors.push(message);

  if (!isRecord(input)) return ['Translation must be a JSON object.'];
  if (input.schemaVersion !== 1) fail('schemaVersion must equal 1.');
  if (input.subjectId !== pack.id) fail(`subjectId must be "${pack.id}".`);
  if (typeof input.locale !== 'string' || !LOCALES.includes(input.locale as Locale)) {
    fail(`locale must be one of ${LOCALES.join(', ')}.`);
  }

  for (const field of ['title', 'shortTitle', 'tagline', 'description', 'sourceNote'] as const) {
    if (!isString(input[field])) fail(`${field} must be a non-empty string.`);
  }

  if (!isRecord(input.difficulties)) {
    fail('difficulties must be an object.');
  } else {
    for (const difficulty of ['easy', 'medium', 'hard', 'mixed'] as const) {
      const meta = input.difficulties[difficulty];
      if (!isRecord(meta)) {
        fail(`difficulties.${difficulty} is missing.`);
        continue;
      }
      for (const field of ['label', 'tag', 'description'] as const) {
        if (!isString(meta[field])) {
          fail(`difficulties.${difficulty}.${field} must be a non-empty string.`);
        }
      }
    }
  }

  if (!isRecord(input.questions)) {
    fail('questions must be an object keyed by question id.');
  } else {
    for (const question of pack.questions) {
      const location = `questions.${question.id}`;
      const translation = input.questions[question.id];
      if (!isRecord(translation)) {
        fail(`${location} is missing.`);
        continue;
      }
      if (!isString(translation.prompt)) fail(`${location}.prompt is required.`);
      if (!isString(translation.explanation)) fail(`${location}.explanation is required.`);

      if (question.type === 'single' || question.type === 'multi') {
        if (
          !isStringArray(translation.choices) ||
          translation.choices.length !== question.choices.length
        ) {
          fail(`${location}.choices must keep the ${question.choices.length} source options.`);
        }
      }
      if (question.hint !== undefined && !isString(translation.hint)) {
        fail(`${location}.hint is required because the source question has one.`);
      }
      if (question.snippet !== undefined && typeof translation.snippet !== 'string') {
        fail(`${location}.snippet is required because the source question has one.`);
      }
      if (translation.acceptedAnswers !== undefined && !isStringArray(translation.acceptedAnswers)) {
        fail(`${location}.acceptedAnswers must be a string array when present.`);
      }
    }
  }

  if (!isRecord(input.focusGroups)) {
    fail('focusGroups must be an object keyed by group id.');
  } else {
    for (const group of pack.focusGroups) {
      const location = `focusGroups.${group.id}`;
      const translation = input.focusGroups[group.id];
      if (!isRecord(translation)) {
        fail(`${location} is missing.`);
        continue;
      }
      if (!isString(translation.title)) fail(`${location}.title is required.`);
      if (group.description !== undefined && !isString(translation.description)) {
        fail(`${location}.description is required.`);
      }
      if (!isRecord(translation.categories)) {
        fail(`${location}.categories must be an object.`);
      } else {
        for (const category of group.categories) {
          if (!isString(translation.categories[category.id])) {
            fail(`${location}.categories.${category.id} is required.`);
          }
        }
      }
    }
  }

  if (!isRecord(input.references)) {
    fail('references must be an object keyed by table id.');
  } else {
    for (const reference of pack.references) {
      const location = `references.${reference.id}`;
      const translation = input.references[reference.id];
      if (!isRecord(translation)) {
        fail(`${location} is missing.`);
        continue;
      }
      if (!isString(translation.title)) fail(`${location}.title is required.`);
      if (!isString(translation.summaryPrefix)) fail(`${location}.summaryPrefix is required.`);
      if (!isStringArray(translation.columns) || translation.columns.length !== reference.columns.length) {
        fail(`${location}.columns must keep ${reference.columns.length} columns.`);
      }
      if (!Array.isArray(translation.rows) || translation.rows.length !== reference.rows.length) {
        fail(`${location}.rows must keep ${reference.rows.length} rows.`);
      } else {
        translation.rows.forEach((row, rowIndex) => {
          if (!isStringArray(row) || row.length !== reference.columns.length) {
            fail(`${location}.rows[${rowIndex}] must keep ${reference.columns.length} cells.`);
          }
        });
      }
    }
  }

  return errors;
}

