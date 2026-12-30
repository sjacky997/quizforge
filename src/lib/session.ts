import type {
  DifficultyChoice,
  Question,
  QuestionType,
  SubjectPack,
} from '../types/content';
import type { WrongBook } from '../types/progress';
import { difficultyTitle } from './difficulty';
import {
  filterQuestions,
  isCorrect,
  prepareQuestion,
  standardPool,
  type Answer,
  type PreparedQuestion,
} from './questions';

export type Mode = 'practice' | 'exam';
export type Tone = 'e' | 'm' | 'h' | 'x';

export interface StandardSetup {
  difficulty: DifficultyChoice;
  /** 0 means "all questions in the selected pool". */
  count: number;
  type: 'all' | QuestionType;
  mode: Mode;
  shuffle: boolean;
}

export type SessionOrigin =
  | { kind: 'standard'; setup: StandardSetup }
  | { kind: 'focus'; groupId: string; categoryId: string }
  | { kind: 'wrongbook' }
  | { kind: 'retry'; questionIds: string[] };

export interface QuizSession {
  origin: SessionOrigin;
  title: string;
  tone: Tone;
  mode: Mode;
  items: PreparedQuestion[];
  answers: Answer[];
  locked: boolean[];
  index: number;
  startedAt: number;
  finishedAt?: number;
  statKey: string;
}

function toneForDifficulty(difficulty: DifficultyChoice): Tone {
  if (difficulty === 'easy') return 'e';
  if (difficulty === 'medium') return 'm';
  if (difficulty === 'hard') return 'h';
  return 'x';
}

function shuffleQuestions(questions: Question[]): Question[] {
  const shuffled = questions.slice();
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapWith = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapWith]] = [shuffled[swapWith], shuffled[index]];
  }
  return shuffled;
}

interface SessionSeed {
  origin: SessionOrigin;
  title: string;
  tone: Tone;
  mode: Mode;
  questions: Question[];
  shuffleOptions: boolean;
  statKey: string;
}

function createFromSeed(
  seed: SessionSeed,
  trueFalseLabels: [string, string],
): QuizSession | null {
  if (seed.questions.length === 0) return null;

  return {
    origin: seed.origin,
    title: seed.title,
    tone: seed.tone,
    mode: seed.mode,
    items: seed.questions.map(question =>
      prepareQuestion(question, seed.shuffleOptions, trueFalseLabels),
    ),
    answers: new Array(seed.questions.length).fill(null),
    locked: new Array(seed.questions.length).fill(false),
    index: 0,
    startedAt: Date.now(),
    statKey: seed.statKey,
  };
}

/**
 * Turn a user choice into a concrete, randomized session.
 * Standard sessions mix every difficulty when "mixed" is selected and respect
 * the count/type/option-shuffle settings. Focus, wrong-book and retry sessions
 * are always practice sessions with shuffled options.
 */
export function createSession(
  pack: SubjectPack,
  origin: SessionOrigin,
  wrongbook: WrongBook,
  trueFalseLabels: [string, string] = ['正確', '錯誤'],
): QuizSession | null {
  if (origin.kind === 'standard') {
    const { setup } = origin;
    const pool = shuffleQuestions(standardPool(pack, setup.difficulty, setup.type));
    const questions = setup.count > 0 ? pool.slice(0, setup.count) : pool;
    const meta = pack.difficulties[setup.difficulty];

    return createFromSeed(
      {
        origin,
        title: difficultyTitle(meta),
        tone: toneForDifficulty(setup.difficulty),
        mode: setup.mode,
        questions,
        shuffleOptions: setup.shuffle,
        statKey: setup.difficulty,
      },
      trueFalseLabels,
    );
  }

  if (origin.kind === 'focus') {
    const group = pack.focusGroups.find(candidate => candidate.id === origin.groupId);
    const category = group?.categories.find(candidate => candidate.id === origin.categoryId);
    if (!group || !category) return null;

    return createFromSeed(
      {
        origin,
        title: category.label,
        tone: 'x',
        mode: 'practice',
        questions: shuffleQuestions(filterQuestions(pack, category.filter)),
        shuffleOptions: true,
        statKey: `focus:${group.id}`,
      },
      trueFalseLabels,
    );
  }

  if (origin.kind === 'wrongbook') {
    const ids = new Set(Object.keys(wrongbook));
    const questions = shuffleQuestions(pack.questions.filter(question => ids.has(question.id)));

    return createFromSeed(
      {
        origin,
        title: '錯題本',
        tone: 'x',
        mode: 'practice',
        questions,
        shuffleOptions: true,
        statKey: 'wrongbook',
      },
      trueFalseLabels,
    );
  }

  const requested = new Set(origin.questionIds);
  const questions = shuffleQuestions(pack.questions.filter(question => requested.has(question.id)));

  return createFromSeed(
    {
      origin: { kind: 'retry', questionIds: [...requested] },
      title: '錯題重練',
      tone: 'x',
      mode: 'practice',
      questions,
      shuffleOptions: true,
      statKey: 'retry',
    },
    trueFalseLabels,
  );
}

export interface SessionOutcome {
  correct: number;
  total: number;
  score: number;
  wrongIndexes: number[];
  elapsedSeconds: number;
}

export function scoreSession(session: QuizSession, now = Date.now()): SessionOutcome {
  const wrongIndexes: number[] = [];
  let correct = 0;

  session.items.forEach((item, index) => {
    if (isCorrect(item, session.answers[index])) correct += 1;
    else wrongIndexes.push(index);
  });

  const total = session.items.length;
  return {
    correct,
    total,
    score: total === 0 ? 0 : Math.round((correct / total) * 100),
    wrongIndexes,
    elapsedSeconds: Math.max(
      0,
      Math.floor(((session.finishedAt ?? now) - session.startedAt) / 1000),
    ),
  };
}
