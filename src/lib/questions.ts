import type {
  DifficultyChoice,
  Question,
  QuestionFilter,
  QuestionType,
  SubjectPack,
} from '../types/content';
import { matchesAcceptedAnswer } from './fill';

export function letterAt(index: number): string {
  return String.fromCharCode(65 + index);
}

export function questionMatchesFilter(question: Question, filter: QuestionFilter): boolean {
  if (filter.skill !== undefined && question.skill !== filter.skill) return false;
  if (filter.tags && !filter.tags.every(tag => question.tags?.includes(tag))) return false;
  return true;
}

export function filterQuestions(pack: SubjectPack, filter: QuestionFilter): Question[] {
  return pack.questions.filter(question => questionMatchesFilter(question, filter));
}

export function standardPool(
  pack: SubjectPack,
  difficulty: DifficultyChoice,
  type: QuestionType | 'all',
): Question[] {
  return pack.questions.filter(question => {
    const matchesDifficulty = difficulty === 'mixed' || question.difficulty === difficulty;
    const matchesType = type === 'all' || question.type === type;
    return matchesDifficulty && matchesType;
  });
}

export function typeCounts(pack: SubjectPack): Record<QuestionType, number> {
  return {
    single: pack.questions.filter(question => question.type === 'single').length,
    tf: pack.questions.filter(question => question.type === 'tf').length,
    multi: pack.questions.filter(question => question.type === 'multi').length,
    fill: pack.questions.filter(question => question.type === 'fill').length,
  };
}

export function difficultyCounts(pack: SubjectPack): Record<DifficultyChoice, number> {
  return {
    easy: pack.questions.filter(question => question.difficulty === 'easy').length,
    medium: pack.questions.filter(question => question.difficulty === 'medium').length,
    hard: pack.questions.filter(question => question.difficulty === 'hard').length,
    mixed: pack.questions.length,
  };
}

/**
 * A prepared question owns the option order for one session. Answer indexes in
 * a prepared item always refer to the shuffled, displayed order.
 */
export interface PreparedQuestion {
  question: Question;
  choices: string[];
  correct: number[];
  order: number[];
}

function shuffledIndexes(length: number): number[] {
  const indexes = Array.from({ length }, (_, index) => index);
  for (let index = indexes.length - 1; index > 0; index--) {
    const swapWith = Math.floor(Math.random() * (index + 1));
    [indexes[index], indexes[swapWith]] = [indexes[swapWith], indexes[index]];
  }
  return indexes;
}

export function prepareQuestion(
  question: Question,
  shuffleOptions: boolean,
  trueFalseLabels: [string, string] = ['正確', '錯誤'],
): PreparedQuestion {
  if (question.type === 'fill') {
    return { question, choices: [], correct: [], order: [] };
  }

  if (question.type === 'tf') {
    return {
      question,
      choices: trueFalseLabels,
      correct: [question.answer ? 0 : 1],
      order: [0, 1],
    };
  }

  const order = shuffleOptions
    ? shuffledIndexes(question.choices.length)
    : question.choices.map((_, index) => index);
  const choices = order.map(index => question.choices[index]);

  if (question.type === 'single') {
    return { question, choices, correct: [order.indexOf(question.answer)], order };
  }

  return {
    question,
    choices,
    correct: question.answer.map(answer => order.indexOf(answer)).sort((a, b) => a - b),
    order,
  };
}

export type Answer = number | boolean | number[] | string | null;

export function isAttempted(answer: Answer): boolean {
  if (answer === null || answer === undefined) return false;
  if (typeof answer === 'string') return answer.trim().length > 0;
  if (Array.isArray(answer)) return answer.length > 0;
  return true;
}

export function isCorrect(prepared: PreparedQuestion, answer: Answer): boolean {
  const { question, correct } = prepared;

  if (question.type === 'fill') {
    return (
      typeof answer === 'string' &&
      matchesAcceptedAnswer(question.acceptedAnswers, answer, question.ignoreTokenOrder !== false)
    );
  }

  if (question.type === 'multi') {
    if (!Array.isArray(answer) || answer.length === 0) return false;
    const selected = [...answer].sort((a, b) => a - b);
    return selected.length === correct.length && selected.every((value, index) => value === correct[index]);
  }

  return typeof answer === 'number' && correct.includes(answer);
}

export function answerLabel(
  prepared: PreparedQuestion,
  answer: Answer,
  unansweredLabel = '未作答',
): string {
  if (!isAttempted(answer)) return unansweredLabel;
  if (prepared.question.type === 'fill') return String(answer);

  if (prepared.question.type === 'multi') {
    if (!Array.isArray(answer)) return unansweredLabel;
    return answer
      .map(index => letterAt(index))
      .sort()
      .join(', ');
  }

  return typeof answer === 'number' ? letterAt(answer) : unansweredLabel;
}

export function correctAnswerLabel(prepared: PreparedQuestion): string {
  const { question, choices, correct } = prepared;

  if (question.type === 'fill') return question.acceptedAnswers[0];
  return correct
    .map(index => `${letterAt(index)}. ${choices[index]}`)
    .join('；');
}
