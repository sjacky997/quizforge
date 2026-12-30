import type { CSSProperties } from 'react';
import { RichText } from '../../components/RichText';
import { useI18n } from '../../i18n/LocaleProvider';
import { QUESTION_TYPE_LABEL_KEYS } from '../../i18n/strings';
import { formatDuration } from '../../lib/format';
import {
  answerLabel,
  correctAnswerLabel,
} from '../../lib/questions';
import type { QuizSession, SessionOutcome } from '../../lib/session';

interface ResultViewProps {
  session: QuizSession;
  outcome: SessionOutcome;
  wrongCount: number;
  onAgain: () => void;
  onRetryWrong: () => void;
  onHome: () => void;
}

function headlineKey(score: number) {
  if (score >= 90) return 'result.headline90' as const;
  if (score >= 75) return 'result.headline75' as const;
  if (score >= 60) return 'result.headline60' as const;
  return 'result.headline0' as const;
}

export function ResultView({
  session,
  outcome,
  wrongCount,
  onAgain,
  onRetryWrong,
  onHome,
}: ResultViewProps) {
  const { t } = useI18n();
  const wrongItems = outcome.wrongIndexes.map(index => ({
    item: session.items[index],
    answer: session.answers[index],
  }));
  const ringStyle = { '--p': outcome.score } as CSSProperties;

  return (
    <section className="card result" aria-labelledby="result-title">
      <div className="ring" style={ringStyle} aria-hidden="true">
        <div className="in">
          <b>{outcome.score}</b>
          <span>{t('result.scoreUnit')}</span>
        </div>
      </div>

      <h2 id="result-title">{t(headlineKey(outcome.score))}</h2>
      <p className="sub result-sub">
        {t('result.subtitle', {
          title: session.title,
          mode: session.mode === 'practice' ? t('result.modePractice') : t('result.modeExam'),
          total: outcome.total,
        })}
      </p>

      <div className="stats">
        <div className="stat">
          <b>{outcome.correct}</b>
          <span>{t('result.statCorrect')}</span>
        </div>
        <div className="stat">
          <b>{outcome.total - outcome.correct}</b>
          <span>{t('result.statWrong')}</span>
        </div>
        <div className="stat">
          <b>{outcome.score}%</b>
          <span>{t('result.statRate')}</span>
        </div>
        <div className="stat">
          <b>{formatDuration(outcome.elapsedSeconds)}</b>
          <span>{t('result.statTime')}</span>
        </div>
      </div>

      <p className="book-info">
        {wrongCount
          ? t('result.bookInfo', { count: wrongCount })
          : t('result.bookEmpty')}
      </p>

      <div className="result-actions">
        <button type="button" className="btn primary" onClick={onAgain}>
          {t('result.again')}
        </button>
        <button
          type="button"
          className="btn ghost"
          disabled={wrongItems.length === 0}
          onClick={onRetryWrong}
        >
          {t('result.retryWrong')}
        </button>
        <button type="button" className="btn ghost" onClick={onHome}>
          {t('result.home')}
        </button>
      </div>

      <div className="review">
        {wrongItems.length === 0 ? (
          <h3>
            {t('result.reviewTitle')} <em>{t('result.reviewAllCorrect')}</em>
          </h3>
        ) : (
          <>
            <h3>
              {t('result.reviewTitle')}{' '}
              <em>{t('result.reviewCount', { count: wrongItems.length })}</em>
            </h3>
            {wrongItems.map(({ item, answer }, index) => (
              <div className="wrong" key={`${item.question.id}-${index}`}>
                <div className="q">
                  <span className="tpill">
                    {t(QUESTION_TYPE_LABEL_KEYS[item.question.type])}
                  </span>
                  <RichText text={item.question.prompt} />
                  {item.question.snippet ? <pre className="scan">{item.question.snippet}</pre> : null}
                </div>
                <div className="l">
                  <b>{t('result.yourAnswer')}</b>
                  {answerLabel(item, answer, t('result.unanswered'))}
                </div>
                <div className="l g">
                  <b>{t('result.correctAnswer')}</b>
                  {correctAnswerLabel(item)}
                </div>
                {item.question.type === 'multi' ? (
                  <div className="l muted">{t('result.multiNote')}</div>
                ) : null}
                <div className="e">
                  <RichText text={item.question.explanation} />
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </section>
  );
}
