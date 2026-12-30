import type { CSSProperties } from 'react';
import { RichText } from '../../components/RichText';
import { formatDuration, resultHeadline } from '../../lib/format';
import {
  TYPE_LABELS,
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

export function ResultView({
  session,
  outcome,
  wrongCount,
  onAgain,
  onRetryWrong,
  onHome,
}: ResultViewProps) {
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
          <span>分</span>
        </div>
      </div>

      <h2 id="result-title">{resultHeadline(outcome.score)}</h2>
      <p className="sub result-sub">
        範圍：{session.title} · 模式：{session.mode === 'practice' ? '練習' : '考試'} · 共{' '}
        {outcome.total} 題
      </p>

      <div className="stats">
        <div className="stat">
          <b>{outcome.correct}</b>
          <span>答對</span>
        </div>
        <div className="stat">
          <b>{outcome.total - outcome.correct}</b>
          <span>答錯</span>
        </div>
        <div className="stat">
          <b>{outcome.score}%</b>
          <span>正確率</span>
        </div>
        <div className="stat">
          <b>{formatDuration(outcome.elapsedSeconds)}</b>
          <span>用時</span>
        </div>
      </div>

      <p className="book-info">
        {wrongCount
          ? `錯題本現有 ${wrongCount} 題，可按「複習錯題本」集中補洞。`
          : '錯題本已清空，沒有需要複習的題目。'}
      </p>

      <div className="result-actions">
        <button type="button" className="btn primary" onClick={onAgain}>
          再練一次
        </button>
        <button
          type="button"
          className="btn ghost"
          disabled={wrongItems.length === 0}
          onClick={onRetryWrong}
        >
          只練錯題
        </button>
        <button type="button" className="btn ghost" onClick={onHome}>
          回首頁
        </button>
      </div>

      <div className="review">
        {wrongItems.length === 0 ? (
          <h3>
            錯題回顧 <em>全對，沒有錯題</em>
          </h3>
        ) : (
          <>
            <h3>
              錯題回顧 <em>{wrongItems.length} 題</em>
            </h3>
            {wrongItems.map(({ item, answer }, index) => (
              <div className="wrong" key={`${item.question.id}-${index}`}>
                <div className="q">
                  <span className="tpill">{TYPE_LABELS[item.question.type]}</span>
                  <RichText text={item.question.prompt} />
                  {item.question.snippet ? <pre className="scan">{item.question.snippet}</pre> : null}
                </div>
                <div className="l">
                  <b>你的答案：</b>
                  {answerLabel(item, answer)}
                </div>
                <div className="l g">
                  <b>正確答案：</b>
                  {correctAnswerLabel(item)}
                </div>
                {item.question.type === 'multi' ? (
                  <div className="l muted">多選需全部選對且不漏選才給分。</div>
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
