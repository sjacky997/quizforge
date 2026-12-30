import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { useSubjectProgress } from '../../hooks/useSubjectProgress';
import { typeCounts, type Answer } from '../../lib/questions';
import {
  createSession,
  type QuizSession,
  type SessionOrigin,
  type SessionOutcome,
  type StandardSetup,
} from '../../lib/session';
import type { SubjectPack } from '../../types/content';
import { QuizView } from './QuizView';
import { ResultView } from './ResultView';
import { StartView } from './StartView';

type View = 'start' | 'quiz' | 'result';

const DEFAULT_SETUP: StandardSetup = {
  difficulty: 'easy',
  count: 40,
  type: 'all',
  mode: 'practice',
  shuffle: true,
};

export function SubjectPage({ pack }: { pack: SubjectPack }) {
  const { stats, wrongbook, wrongCount, recordSession, clearWrongBook } = useSubjectProgress(pack);
  const [view, setView] = useState<View>('start');
  const [session, setSession] = useState<QuizSession | null>(null);
  const [outcome, setOutcome] = useState<SessionOutcome | null>(null);
  const [setup, setSetup] = useState<StandardSetup>(DEFAULT_SETUP);

  const updateSetup = useCallback((patch: Partial<StandardSetup>) => {
    setSetup(previous => ({ ...previous, ...patch }));
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  const begin = (origin: SessionOrigin) => {
    const nextSession = createSession(pack, origin, wrongbook);
    if (!nextSession) {
      window.alert('這個範圍目前沒有題目。');
      return;
    }
    setSession(nextSession);
    setOutcome(null);
    setView('quiz');
  };

  const startStandard = () => begin({ kind: 'standard', setup });
  const startFocus = (groupId: string, categoryId: string) =>
    begin({ kind: 'focus', groupId, categoryId });
  const startWrongbook = () => begin({ kind: 'wrongbook' });

  const finish = () => {
    if (!session) return;
    const finished = { ...session, finishedAt: Date.now() };
    const nextOutcome = recordSession(finished);
    setSession(finished);
    setOutcome(nextOutcome);
    setView('result');
  };

  const onQuit = () => {
    if (window.confirm('結束本次測驗並看成績？')) finish();
  };

  const setCurrentAnswer = (answer: Answer, lock: boolean) => {
    setSession(previous => {
      if (!previous) return previous;
      const index = previous.index;
      if (previous.locked[index]) return previous;

      const answers = previous.answers.slice();
      answers[index] = answer;

      let locked = previous.locked;
      if (lock) {
        locked = previous.locked.slice();
        locked[index] = true;
      }

      return { ...previous, answers, locked };
    });
  };

  const confirmCurrentAnswer = () => {
    setSession(previous => {
      if (!previous) return previous;
      const index = previous.index;
      if (previous.locked[index]) return previous;

      const item = previous.items[index];
      const answer = previous.answers[index];
      if (item.question.type === 'multi' && (!Array.isArray(answer) || answer.length === 0)) {
        return previous;
      }
      if (
        item.question.type === 'fill' &&
        (typeof answer !== 'string' || answer.trim().length === 0)
      ) {
        return previous;
      }
      if (item.question.type === 'single' || item.question.type === 'tf') return previous;

      const locked = previous.locked.slice();
      locked[index] = true;
      return { ...previous, locked };
    });
  };

  const nextQuestion = () => {
    if (!session) return;
    const index = session.index;

    if (index >= session.items.length - 1) {
      finish();
      return;
    }

    setSession(previous => {
      if (!previous || previous.index !== index) return previous;
      return { ...previous, index: previous.index + 1 };
    });
  };

  const retryWrong = () => {
    if (!session || !outcome) return;
    const questionIds = outcome.wrongIndexes.map(index => session.items[index].question.id);
    begin({ kind: 'retry', questionIds });
  };

  const backHome = () => {
    setSession(null);
    setOutcome(null);
    setView('start');
  };

  const counts = typeCounts(pack);
  const bankInfo = `題庫 ${pack.questions.length} 題 · 單選 ${counts.single} / 判斷 ${counts.tf} / 多選 ${counts.multi} / 填空 ${counts.fill}`;
  const themeStyle = {
    '--subject-from': pack.theme.from,
    '--subject-to': pack.theme.to,
  } as CSSProperties;

  return (
    <div className="wrap subject-wrap">
      <nav className="crumbs" aria-label="頁面路徑">
        <a href="#/">← 所有學科</a>
        <span aria-hidden="true">/</span>
        <span>QuizForge</span>
      </nav>

      <header className="top">
        <div className="brand">
          <div className="logo subject-logo" style={themeStyle} aria-hidden="true">
            {pack.icon}
          </div>
          <div>
            <h1>
              {pack.code} {pack.title}
            </h1>
            <p>{pack.tagline}</p>
          </div>
        </div>
        <div className="pill">{bankInfo}</div>
      </header>

      {view === 'start' ? (
        <StartView
          pack={pack}
          stats={stats}
          wrongCount={wrongCount}
          setup={setup}
          onSetupChange={updateSetup}
          onStartStandard={startStandard}
          onStartWrongbook={startWrongbook}
          onClearWrongbook={clearWrongBook}
          onStartFocus={startFocus}
        />
      ) : null}

      {view === 'quiz' && session ? (
        <QuizView
          session={session}
          onAnswer={setCurrentAnswer}
          onConfirm={confirmCurrentAnswer}
          onNext={nextQuestion}
          onQuit={onQuit}
        />
      ) : null}

      {view === 'result' && session && outcome ? (
        <ResultView
          session={session}
          outcome={outcome}
          wrongCount={wrongCount}
          onAgain={() => begin(session.origin)}
          onRetryWrong={retryWrong}
          onHome={backHome}
        />
      ) : null}

      <footer>
        {pack.code} {pack.shortTitle} · 題庫共 {pack.questions.length} 題 · {pack.sourceNote}
      </footer>
    </div>
  );
}
