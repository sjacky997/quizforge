import type {
  DifficultyChoice,
  Question,
  SubjectPack,
} from '../types/content';
import type { SubjectTranslation, QuestionTranslation } from '../types/i18n';
import type { PreparedQuestion } from './questions';
import type { QuizSession } from './session';
import { difficultyTitle } from './difficulty';

function localizeQuestion(
  question: Question,
  translation: QuestionTranslation | undefined,
): Question {
  if (!translation) return question;

  const shared = {
    prompt: translation.prompt || question.prompt,
    explanation: translation.explanation || question.explanation,
    ...(translation.hint !== undefined || question.hint !== undefined
      ? { hint: translation.hint ?? question.hint }
      : {}),
    ...(translation.snippet !== undefined || question.snippet !== undefined
      ? { snippet: translation.snippet ?? question.snippet }
      : {}),
  };

  if (question.type === 'tf') {
    return { ...question, ...shared };
  }

  if (question.type === 'fill') {
    return {
      ...question,
      ...shared,
      acceptedAnswers: translation.acceptedAnswers ?? question.acceptedAnswers,
    };
  }

  return {
    ...question,
    ...shared,
    choices: translation.choices ?? question.choices,
  };
}

/**
 * Overlay a locale translation on a base subject pack. Stable ids, option
 * indexes, answers and theme data are never changed by localization.
 */
export function localizePack(
  pack: SubjectPack,
  translation: SubjectTranslation | undefined,
): SubjectPack {
  if (!translation) return pack;

  const translationDifficulties = translation.difficulties;

  return {
    ...pack,
    title: translation.title || pack.title,
    shortTitle: translation.shortTitle || pack.shortTitle,
    tagline: translation.tagline || pack.tagline,
    description: translation.description || pack.description,
    sourceNote: translation.sourceNote || pack.sourceNote,
    difficulties: (Object.keys(pack.difficulties) as DifficultyChoice[]).reduce(
      (result, difficulty) => {
        result[difficulty] = translationDifficulties[difficulty] ?? pack.difficulties[difficulty];
        return result;
      },
      {} as SubjectPack['difficulties'],
    ),
    questions: pack.questions.map(question =>
      localizeQuestion(question, translation.questions[question.id]),
    ),
    focusGroups: pack.focusGroups.map(group => {
      const groupTranslation = translation.focusGroups[group.id];
      if (!groupTranslation) return group;

      return {
        ...group,
        title: groupTranslation.title ?? group.title,
        description: groupTranslation.description ?? group.description,
        categories: group.categories.map(category => ({
          ...category,
          label:
            groupTranslation.categories?.[category.id] ?? category.label,
        })),
      };
    }),
    references: pack.references.map(reference => {
      const referenceTranslation = translation.references[reference.id];
      if (!referenceTranslation) return reference;

      return {
        ...reference,
        title: referenceTranslation.title ?? reference.title,
        summaryPrefix: referenceTranslation.summaryPrefix ?? reference.summaryPrefix,
        rowUnit: referenceTranslation.rowUnit ?? reference.rowUnit,
        columns: referenceTranslation.columns ?? reference.columns,
        rows: referenceTranslation.rows ?? reference.rows,
      };
    }),
  };
}

export interface SessionLocalizationLabels {
  trueFalse: [string, string];
  wrongbookTitle: string;
  retryTitle: string;
}

/**
 * Session state (answers, locks, option order) is language-independent. Only
 * the question copy and the display title are rebuilt for the active locale,
 * so a language switch does not lose an in-progress quiz.
 */
export function localizeSession(
  session: QuizSession,
  pack: SubjectPack,
  labels: SessionLocalizationLabels,
): QuizSession {
  const questions = new Map(pack.questions.map(question => [question.id, question]));
  const items: PreparedQuestion[] = session.items.map(item => {
    const question = questions.get(item.question.id);
    if (!question) return item;

    const choices =
      question.type === 'tf'
        ? labels.trueFalse
        : question.type === 'fill'
          ? []
          : item.order.map(originalIndex => question.choices[originalIndex]);

    return { ...item, question, choices };
  });

  const origin = session.origin;
  let title = session.title;
  if (origin.kind === 'standard') {
    title = difficultyTitle(pack.difficulties[origin.setup.difficulty]);
  } else if (origin.kind === 'focus') {
    const group = pack.focusGroups.find(candidate => candidate.id === origin.groupId);
    const category = group?.categories.find(
      candidate => candidate.id === origin.categoryId,
    );
    title = category?.label ?? title;
  } else if (origin.kind === 'wrongbook') {
    title = labels.wrongbookTitle;
  } else {
    title = labels.retryTitle;
  }

  return { ...session, title, items };
}
