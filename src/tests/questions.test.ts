import { describe, expect, it } from 'vitest';
import {
  answerLabel,
  correctAnswerLabel,
  isCorrect,
  prepareQuestion,
  type Answer,
} from '../lib/questions';
import type { FillQuestion, MultiChoiceQuestion, SingleChoiceQuestion, TrueFalseQuestion } from '../types/content';

const single: SingleChoiceQuestion = {
  id: 'single',
  type: 'single',
  difficulty: 'easy',
  prompt: 'Pick one',
  explanation: 'Because.',
  choices: ['A choice', 'B choice', 'C choice'],
  answer: 2,
};

const tf: TrueFalseQuestion = {
  id: 'tf',
  type: 'tf',
  difficulty: 'easy',
  prompt: 'The statement is true.',
  explanation: 'Yes.',
  answer: true,
};

const multi: MultiChoiceQuestion = {
  id: 'multi',
  type: 'multi',
  difficulty: 'medium',
  prompt: 'Pick several',
  explanation: 'Because.',
  choices: ['one', 'two', 'three'],
  answer: [0, 2],
};

const fill: FillQuestion = {
  id: 'fill',
  type: 'fill',
  difficulty: 'medium',
  prompt: 'Type it',
  explanation: 'Why.',
  acceptedAnswers: ['nmap -sS 10.0.2.15'],
};

describe('question preparation', () => {
  it('maps a single answer to the displayed order when options are shuffled', () => {
    const prepared = prepareQuestion(single, true);
    expect(prepared.choices[prepared.correct[0]]).toBe('C choice');
    expect(prepared.correct).toHaveLength(1);
  });

  it('keeps original order when option shuffling is off', () => {
    const prepared = prepareQuestion(single, false);
    expect(prepared.choices).toEqual(single.choices);
    expect(prepared.correct).toEqual([2]);
  });

  it('marks true/false answers with the correct displayed index', () => {
    expect(prepareQuestion(tf, true)).toMatchObject({
      choices: ['正確', '錯誤'],
      correct: [0],
    });
    expect(prepareQuestion({ ...tf, answer: false }, true).correct).toEqual([1]);
  });

  it('maps every selected option for multi-choice questions', () => {
    const prepared = prepareQuestion(multi, true);
    expect(prepared.correct.map(index => prepared.choices[index]).sort()).toEqual(['one', 'three']);
  });
});

describe('answer checking', () => {
  it('requires multi-choice answers to match exactly', () => {
    const prepared = prepareQuestion(multi, false);
    expect(isCorrect(prepared, [0, 2])).toBe(true);
    expect(isCorrect(prepared, [0])).toBe(false);
    expect(isCorrect(prepared, [0, 1, 2])).toBe(false);
  });

  it('checks fill answers through the shared matcher', () => {
    const prepared = prepareQuestion(fill, false);
    expect(isCorrect(prepared, '10.0.2.15 nmap -sS')).toBe(true);
    expect(isCorrect(prepared, 'not the command')).toBe(false);
  });

  it('formats labels for review cards', () => {
    const prepared = prepareQuestion(single, false);
    expect(answerLabel(prepared, 1)).toBe('B');
    expect(correctAnswerLabel(prepared)).toBe('C. C choice');
    const unanswered: Answer = null;
    expect(answerLabel(prepared, unanswered)).toBe('未作答');
  });
});
