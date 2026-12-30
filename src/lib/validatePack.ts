import {
  DIFFICULTIES,
  QUESTION_TYPES,
  type DifficultyChoice,
  type QuestionType,
} from '../types/content';

type UnknownRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(item => typeof item === 'string');

const isIndex = (value: unknown, length: number): value is number =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) < length;

/**
 * Validate a subject pack before it reaches the UI.
 * The function accumulates every problem instead of failing on the first one,
 * which makes content PRs much easier to debug.
 */
export function validateSubjectPack(input: unknown): string[] {
  const errors: string[] = [];
  const fail = (message: string) => errors.push(message);

  if (!isRecord(input)) return ['Subject pack must be a JSON object.'];

  if (input.schemaVersion !== 1) fail('schemaVersion must equal 1.');
  if (typeof input.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.id)) {
    fail('id must be a lowercase kebab-case slug.');
  }
  if (!Number.isFinite(input.order)) fail('order must be a number.');

  for (const field of [
    'code',
    'icon',
    'title',
    'shortTitle',
    'tagline',
    'description',
    'sourceNote',
    'updatedAt',
  ] as const) {
    if (!isNonEmptyString(input[field])) fail(`${field} must be a non-empty string.`);
  }
  if (input.sourceUrl !== undefined && !isNonEmptyString(input.sourceUrl)) {
    fail('sourceUrl must be a string when present.');
  }
  if (typeof input.updatedAt === 'string' && !/^\d{4}-\d{2}-\d{2}$/.test(input.updatedAt)) {
    fail('updatedAt must use the YYYY-MM-DD format.');
  }

  if (!isRecord(input.theme) || !isNonEmptyString(input.theme.from) || !isNonEmptyString(input.theme.to)) {
    fail('theme.from and theme.to must be strings.');
  }

  const difficultyChoices: DifficultyChoice[] = [...DIFFICULTIES, 'mixed'];
  if (!isRecord(input.difficulties)) {
    fail('difficulties must be an object.');
  } else {
    for (const difficulty of difficultyChoices) {
      const meta = input.difficulties[difficulty];
      if (!isRecord(meta)) {
        fail(`difficulties.${difficulty} is missing.`);
        continue;
      }
      for (const field of ['label', 'tag', 'description'] as const) {
        if (!isNonEmptyString(meta[field])) {
          fail(`difficulties.${difficulty}.${field} must be a non-empty string.`);
        }
      }
    }
  }

  const referencedIds = new Set<string>();
  if (!Array.isArray(input.references)) {
    fail('references must be an array.');
  } else {
    input.references.forEach((rawReference, index) => {
      if (!isRecord(rawReference)) {
        fail(`references[${index}] must be an object.`);
        return;
      }
      const id = rawReference.id;
      if (!isNonEmptyString(id)) fail(`references[${index}].id is required.`);
      else if (referencedIds.has(id)) fail(`Duplicate reference id: ${id}.`);
      else referencedIds.add(id);

      for (const field of ['title', 'summaryPrefix'] as const) {
        if (!isNonEmptyString(rawReference[field])) {
          fail(`references[${index}].${field} must be a non-empty string.`);
        }
      }
      if (rawReference.rowUnit !== undefined && !isNonEmptyString(rawReference.rowUnit)) {
        fail(`references[${index}].rowUnit must be a string when present.`);
      }
      const columns = rawReference.columns;
      if (!isStringArray(columns) || columns.length === 0) {
        fail(`references[${index}].columns must be a non-empty string array.`);
        return;
      }
      if (!Array.isArray(rawReference.rows)) {
        fail(`references[${index}].rows must be an array.`);
        return;
      }
      rawReference.rows.forEach((row, rowIndex) => {
        if (!isStringArray(row) || row.length !== columns.length) {
          fail(
            `references[${index}].rows[${rowIndex}] must contain ${columns.length} strings.`,
          );
        }
      });
    });
  }

  const questionIds = new Set<string>();
  if (!Array.isArray(input.questions) || input.questions.length === 0) {
    fail('questions must be a non-empty array.');
  } else {
    input.questions.forEach((rawQuestion, index) => {
      const location = `questions[${index}]`;
      if (!isRecord(rawQuestion)) {
        fail(`${location} must be an object.`);
        return;
      }

      if (!isNonEmptyString(rawQuestion.id)) {
        fail(`${location}.id is required.`);
      } else if (questionIds.has(rawQuestion.id)) {
        fail(`Duplicate question id: ${rawQuestion.id}.`);
      } else {
        questionIds.add(rawQuestion.id);
      }

      if (
        typeof rawQuestion.type !== 'string' ||
        !QUESTION_TYPES.includes(rawQuestion.type as QuestionType)
      ) {
        fail(`${location}.type must be one of ${QUESTION_TYPES.join(', ')}.`);
      }
      if (
        typeof rawQuestion.difficulty !== 'string' ||
        !DIFFICULTIES.includes(rawQuestion.difficulty as (typeof DIFFICULTIES)[number])
      ) {
        fail(`${location}.difficulty must be one of ${DIFFICULTIES.join(', ')}.`);
      }
      for (const field of ['prompt', 'explanation'] as const) {
        if (!isNonEmptyString(rawQuestion[field])) {
          fail(`${location}.${field} must be a non-empty string.`);
        }
      }
      for (const field of ['hint', 'snippet', 'skill'] as const) {
        if (rawQuestion[field] !== undefined && typeof rawQuestion[field] !== 'string') {
          fail(`${location}.${field} must be a string when present.`);
        }
      }
      if (rawQuestion.tags !== undefined && !isStringArray(rawQuestion.tags)) {
        fail(`${location}.tags must be a string array when present.`);
      }

      const choices = rawQuestion.choices;
      if (rawQuestion.type === 'tf') {
        if (typeof rawQuestion.answer !== 'boolean') {
          fail(`${location}.answer must be a boolean for a true/false question.`);
        }
      } else if (rawQuestion.type === 'fill') {
        if (!isStringArray(rawQuestion.acceptedAnswers) || rawQuestion.acceptedAnswers.length === 0) {
          fail(`${location}.acceptedAnswers must be a non-empty string array.`);
        }
        if (
          rawQuestion.ignoreTokenOrder !== undefined &&
          typeof rawQuestion.ignoreTokenOrder !== 'boolean'
        ) {
          fail(`${location}.ignoreTokenOrder must be a boolean when present.`);
        }
      } else if (rawQuestion.type === 'single' || rawQuestion.type === 'multi') {
        if (!isStringArray(choices) || choices.length < 2) {
          fail(`${location}.choices must contain at least two strings.`);
          return;
        }
        if (rawQuestion.type === 'single') {
          if (!isIndex(rawQuestion.answer, choices.length)) {
            fail(`${location}.answer must be a valid choice index.`);
          }
        } else if (
          !Array.isArray(rawQuestion.answer) ||
          rawQuestion.answer.length === 0 ||
          !rawQuestion.answer.every(answer => isIndex(answer, choices.length)) ||
          new Set(rawQuestion.answer).size !== rawQuestion.answer.length
        ) {
          fail(`${location}.answer must be a non-empty array of unique choice indexes.`);
        }
      }
    });
  }

  const focusIds = new Set<string>();
  if (!Array.isArray(input.focusGroups)) {
    fail('focusGroups must be an array.');
  } else {
    input.focusGroups.forEach((rawGroup, index) => {
      const location = `focusGroups[${index}]`;
      if (!isRecord(rawGroup)) {
        fail(`${location} must be an object.`);
        return;
      }
      if (!isNonEmptyString(rawGroup.id)) {
        fail(`${location}.id is required.`);
      } else if (focusIds.has(rawGroup.id)) {
        fail(`Duplicate focus group id: ${rawGroup.id}.`);
      } else {
        focusIds.add(rawGroup.id);
      }
      for (const field of ['title'] as const) {
        if (!isNonEmptyString(rawGroup[field])) fail(`${location}.${field} is required.`);
      }
      if (rawGroup.description !== undefined && typeof rawGroup.description !== 'string') {
        fail(`${location}.description must be a string when present.`);
      }

      if (!isStringArray(rawGroup.referenceIds)) {
        fail(`${location}.referenceIds must be a string array.`);
      } else {
        rawGroup.referenceIds.forEach(id => {
          if (!referencedIds.has(id)) fail(`${location} references unknown table id: ${id}.`);
        });
      }

      if (!Array.isArray(rawGroup.categories) || rawGroup.categories.length === 0) {
        fail(`${location}.categories must be a non-empty array.`);
        return;
      }
      const categoryIds = new Set<string>();
      rawGroup.categories.forEach((rawCategory, categoryIndex) => {
        const categoryLocation = `${location}.categories[${categoryIndex}]`;
        if (!isRecord(rawCategory)) {
          fail(`${categoryLocation} must be an object.`);
          return;
        }
        if (!isNonEmptyString(rawCategory.id)) {
          fail(`${categoryLocation}.id is required.`);
        } else if (categoryIds.has(rawCategory.id)) {
          fail(`Duplicate category id in ${rawGroup.id}: ${rawCategory.id}.`);
        } else {
          categoryIds.add(rawCategory.id);
        }
        if (!isNonEmptyString(rawCategory.label)) {
          fail(`${categoryLocation}.label is required.`);
        }
        if (!isRecord(rawCategory.filter)) {
          fail(`${categoryLocation}.filter must be an object.`);
          return;
        }
        const filter = rawCategory.filter;
        if (filter.skill !== undefined && !isNonEmptyString(filter.skill)) {
          fail(`${categoryLocation}.filter.skill must be a string when present.`);
        }
        if (filter.tags !== undefined && !isStringArray(filter.tags)) {
          fail(`${categoryLocation}.filter.tags must be a string array when present.`);
        }
        if (filter.skill === undefined && filter.tags === undefined) {
          fail(`${categoryLocation}.filter must specify skill and/or tags.`);
        }
      });
    });
  }

  return errors;
}
