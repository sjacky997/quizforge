export const QUESTION_TYPES = ['single', 'tf', 'multi', 'fill'] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];
export type DifficultyChoice = Difficulty | 'mixed';

export interface QuestionBase {
  id: string;
  type: QuestionType;
  difficulty: Difficulty;
  prompt: string;
  explanation: string;
  hint?: string;
  snippet?: string;
  tags?: string[];
  skill?: string;
}

export interface SingleChoiceQuestion extends QuestionBase {
  type: 'single';
  choices: string[];
  answer: number;
}

export interface TrueFalseQuestion extends QuestionBase {
  type: 'tf';
  answer: boolean;
}

export interface MultiChoiceQuestion extends QuestionBase {
  type: 'multi';
  choices: string[];
  answer: number[];
}

export interface FillQuestion extends QuestionBase {
  type: 'fill';
  acceptedAnswers: string[];
  ignoreTokenOrder?: boolean;
}

export type Question =
  | SingleChoiceQuestion
  | TrueFalseQuestion
  | MultiChoiceQuestion
  | FillQuestion;

export interface DifficultyMeta {
  label: string;
  tag: string;
  description: string;
}

export interface SubjectTheme {
  from: string;
  to: string;
}

export interface QuestionFilter {
  skill?: string;
  tags?: string[];
}

export interface FocusCategory {
  id: string;
  label: string;
  filter: QuestionFilter;
}

export interface FocusGroup {
  id: string;
  title: string;
  description?: string;
  referenceIds: string[];
  categories: FocusCategory[];
}

export interface ReferenceTable {
  id: string;
  title: string;
  summaryPrefix: string;
  columns: string[];
  rows: string[][];
  rowUnit?: string;
}

export interface SubjectPack {
  schemaVersion: 1;
  id: string;
  order: number;
  code: string;
  icon: string;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  sourceNote: string;
  sourceUrl?: string;
  updatedAt: string;
  theme: SubjectTheme;
  difficulties: Record<DifficultyChoice, DifficultyMeta>;
  questions: Question[];
  focusGroups: FocusGroup[];
  references: ReferenceTable[];
}
