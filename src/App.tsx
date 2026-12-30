import { useEffect } from 'react';
import { Brand } from './components/Brand';
import { getSubject, SUBJECTS } from './content';
import { HomePage } from './features/home/HomePage';
import { SubjectPage } from './features/subject/SubjectPage';
import { useHashRoute } from './hooks/useHashRoute';

const PLATFORM_TITLE = 'QuizForge · 多學科練習平台';

function NotFound() {
  return (
    <div className="home-shell">
      <header className="home-header">
        <Brand />
      </header>
      <main className="not-found">
        <p className="eyebrow">404 · SUBJECT NOT FOUND</p>
        <h1>找不到這個學科</h1>
        <p>這個練習頁可能已經改名，或尚未匯入題庫。</p>
        <a className="btn primary" href="#/">
          返回學科列表
        </a>
      </main>
    </div>
  );
}

export default function App() {
  const route = useHashRoute();
  const subject = route.name === 'subject' ? getSubject(route.id) : undefined;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route]);

  useEffect(() => {
    document.title = subject
      ? `${subject.code} ${subject.title} · QuizForge`
      : route.name === 'home'
        ? PLATFORM_TITLE
        : '找不到學科 · QuizForge';
  }, [route.name, subject]);

  if (route.name === 'home') return <HomePage subjects={SUBJECTS} />;
  if (subject) return <SubjectPage key={subject.id} pack={subject} />;
  return <NotFound />;
}
