import type { DifficultyChoice, DifficultyMeta, QuestionType } from './content';

export const LOCALES = ['zh-Hant', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

export interface QuestionTranslation {
  prompt: string;
  explanation: string;
  choices?: string[];
  hint?: string;
  snippet?: string;
  acceptedAnswers?: string[];
}

export interface FocusGroupTranslation {
  title?: string;
  description?: string;
  categories?: Record<string, string>;
}

export interface ReferenceTranslation {
  title?: string;
  summaryPrefix?: string;
  rowUnit?: string;
  columns?: string[];
  rows?: string[][];
}

export interface SubjectTranslation {
  schemaVersion: 1;
  locale: Locale;
  subjectId: string;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  sourceNote: string;
  difficulties: Record<DifficultyChoice, DifficultyMeta>;
  focusGroups: Record<string, FocusGroupTranslation>;
  references: Record<string, ReferenceTranslation>;
  questions: Record<string, QuestionTranslation>;
}

export type QuestionTypeLabelKey = `type.${QuestionType}`;
