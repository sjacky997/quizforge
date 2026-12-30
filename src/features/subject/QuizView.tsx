import { useEffect } from 'react';
import { RichText } from '../../components/RichText';
import { useElapsedSeconds } from '../../hooks/useElapsedSeconds';
import { formatDuration } from '../../lib/format';
import {
  TYPE_LABELS,
  answerLabel,
  correctAnswerLabel,
  isCorrect,
  type Answer,
} from '../../lib/questions';
import type { QuizSession } from '../../lib/session';

interface QuizViewProps {
  session: QuizSession;
  onAnswer: (answer: Answer, lock: boolean) => void;
  onConfirm: () => void;
  onNext: () => void;
  onQuit: () => void;
}

function shortcutIndex(key: string): number {
  if (/^[1-9]$/.test(key)) return Number(key) - 1;
  if (/^[A-I]$/.test(key)) return key.charCodeAt(0) - 65;
  return -1;
}

export function QuizView({ session, onAnswer, onConfirm, onNext, onQuit }: QuizViewProps) {
  const item = session.items[session.index];
  const question = item.question;
  const index = session.index;
  const answer = session.answers[index];
  const locked = session.locked[index];
  const isLast = index === session.items.length - 1;
  const elapsedSeconds = useElapsedSeconds(session.startedAt, true);
  const revealed = locked && session.mode === 'practice';

  const isSelected = (choiceIndex: number) => {
    if (question.type === 'multi') {
      return Array.isArray(answer) && answer.includes(choiceIndex);
    }
    return answer === choiceIndex;
  };

  const canConfirm =
    question.type === 'multi'
      ? Array.isArray(answer) && answer.length > 0
      : question.type === 'fill'
        ? typeof answer === 'string' && answer.trim().length > 0
        : true;

  const canNext =
    locked ||
    ((question.type === 'single' || question.type === 'tf') && answer !== null && answer !== undefined);

  const choose = (choiceIndex: number) => {
    if (locked) return;

    if (question.type === 'multi') {
      const current = Array.isArray(answer) ? answer : [];
      const next = current.includes(choiceIndex)
        ? current.filter(value => value !== choiceIndex)
        : [...current, choiceIndex].sort((a, b) => a - b);
      onAnswer(next, false);
      return;
    }

    // Single-choice and true/false answers reveal immediately in practice mode.
    onAnswer(choiceIndex, session.mode === 'practice');
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const targetTag = target?.tagName ?? '';
      if (
        targetTag === 'INPUT' ||
        targetTag === 'TEXTAREA' ||
        target?.isContentEditable ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.repeat
      ) {
        return;
      }

      if (event.key === 'Enter') {
        const actionButton = target?.closest<HTMLButtonElement>('button[data-quiz-action]');
        const action = actionButton?.dataset.quizAction;

        if (action === 'confirm') {
          if (!actionButton?.disabled && canConfirm) {
            event.preventDefault();
            onConfirm();
          }
          return;
        }
        if (action === 'quit') {
          event.preventDefault();
          onQuit();
          return;
        }
        if (canNext) {
          event.preventDefault();
          onNext();
        }
        return;
      }

      if (locked) return;
      const selectedIndex = shortcutIndex(event.key.toUpperCase());
      if (selectedIndex >= 0 && selectedIndex < item.choices.length) {
        event.preventDefault();
        choose(selectedIndex);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const hint = locked
    ? ''
    : question.type === 'multi'
      ? '可選多個選項，全部正確才給分；選好按「確認答案」'
      : question.type === 'fill'
        ? question.ignoreTokenOrder === false
          ? '輸入答案後按「確認答案」或 Enter（大小寫與引號不計，參數順序需一致）'
          : '輸入答案後按「確認答案」或 Enter（大小寫、引號與參數順序不計）'
        : '選一個答案（快捷鍵 1–9 / A–I）';

  return (
    <section className="quiz-screen" aria-label="作答中">
      <div className="hud">
        <div className="badges">
          <span className={`badge ${session.tone}`}>{session.title}</span>
          <span className="badge type">{TYPE_LABELS[question.type]}</span>
          <span className="badge">{session.mode === 'practice' ? '練習模式' : '考試模式'}</span>
        </div>
        <div className="right">
          <span>
            {index + 1} / {session.items.length}
          </span>
          <span>{formatDuration(elapsedSeconds)}</span>
        </div>
      </div>

      <div
        className="progress"
        role="progressbar"
        aria-label="答題進度"
        aria-valuemin={0}
        aria-valuemax={session.items.length}
        aria-valuenow={index}
      >
        <i style={{ width: `${(index / session.items.length) * 100}%` }} />
      </div>

      <div className="card qcard">
        <div className="qmeta">
          第 {index + 1} 題 · {TYPE_LABELS[question.type]}
        </div>
        <p className="qtext">
          <RichText text={question.prompt} />
        </p>
        {question.snippet ? <pre className="scan">{question.snippet}</pre> : null}

        {question.type === 'fill' ? (
          <div className="fillRow">
            <input
              className={`fillInput ${
                locked && revealed
                  ? isCorrect(item, answer)
                    ? 'ok'
                    : 'bad'
                  : ''
              }`}
              aria-label="填空答案"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder={question.hint ?? '輸入答案…'}
              value={typeof answer === 'string' ? answer : ''}
              disabled={locked}
              onChange={event => onAnswer(event.target.value, false)}
              onKeyDown={event => {
                if (event.key === 'Enter' && !event.repeat) {
                  event.preventDefault();
                  if (!locked && canConfirm) onConfirm();
                }
              }}
            />
          </div>
        ) : (
          <div className="opts" role="group" aria-label="選項">
            {item.choices.map((choice, choiceIndex) => {
              const selected = isSelected(choiceIndex);
              const classes = ['opt'];
              if (revealed) {
                if (item.correct.includes(choiceIndex)) classes.push('ok');
                else if (selected) classes.push('bad');
              } else if (selected) {
                classes.push('sel');
              }

              return (
                <button
                  key={choiceIndex}
                  type="button"
                  className={classes.join(' ')}
                  aria-pressed={selected && !revealed}
                  disabled={locked}
                  onClick={() => choose(choiceIndex)}
                >
                  <span className="k">{String.fromCharCode(65 + choiceIndex)}</span>
                  <span>
                    <RichText text={choice} />
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {revealed ? (
          <div
            className={`fb show ${isCorrect(item, answer) ? 'ok' : 'bad'}`}
            role="status"
            aria-live="polite"
          >
            <div className="hd">
              {isCorrect(item, answer)
                ? question.type === 'fill'
                  ? '✓ 正確'
                  : '✓ 答對'
                : question.type === 'fill'
                  ? '✕ 答案不正確'
                  : '✕ 答錯'}
            </div>
            {question.type === 'fill' ? (
              <div className="ans">
                你的答案：<s>{answerLabel(item, answer)}</s>
                <br />
                參考答案：<b>{correctAnswerLabel(item)}</b>
              </div>
            ) : (
              <div className="ans">
                正確答案：<b>{correctAnswerLabel(item)}</b>
              </div>
            )}
            <p>
              <RichText text={question.explanation} />
            </p>
          </div>
        ) : null}

        <div className="actions">
          <span className="hint">{hint}</span>
          <div className="action-buttons">
            <button type="button" className="btn ghost" data-quiz-action="quit" onClick={onQuit}>
              結束
            </button>
            {!locked && (question.type === 'multi' || question.type === 'fill') ? (
              <button
                type="button"
                className="btn ghost"
                data-quiz-action="confirm"
                disabled={!canConfirm}
                onClick={onConfirm}
              >
                確認答案
              </button>
            ) : null}
            <button
              type="button"
              className="btn primary"
              data-quiz-action="next"
              disabled={!canNext}
              onClick={onNext}
            >
              {isLast ? '交卷' : '下一題'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
