import { useEffect, useMemo } from 'react';
import { Brand } from './components/Brand';
import { LanguageToggle } from './components/LanguageToggle';
import { SUBJECTS, getSubjectTranslation } from './content';
import { HomePage } from './features/home/HomePage';
import { SubjectPage } from './features/subject/SubjectPage';
import { useHashRoute } from './hooks/useHashRoute';
import { LocaleProvider, useI18n } from './i18n/LocaleProvider';
import { localizePack } from './lib/localize';

function NotFound() {
  const { t } = useI18n();

  return (
    <div className="home-shell">
      <header className="home-header">
        <Brand />
        <LanguageToggle />
      </header>
      <main className="not-found">
        <p className="eyebrow">{t('notFound.eyebrow')}</p>
        <h1>{t('notFound.title')}</h1>
        <p>{t('notFound.body')}</p>
        <a className="btn primary" href="#/">
          {t('notFound.action')}
        </a>
      </main>
    </div>
  );
}

function AppContent() {
  const route = useHashRoute();
  const { locale, t } = useI18n();

  const localizedSubjects = useMemo(
    () =>
      SUBJECTS.map(subject =>
        localizePack(subject, getSubjectTranslation(subject.id, locale)),
      ),
    [locale],
  );

  const subject =
    route.name === 'subject'
      ? localizedSubjects.find(candidate => candidate.id === route.id)
      : undefined;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route]);

  useEffect(() => {
    document.title = subject
      ? `${subject.code} ${subject.title} · QuizForge`
      : route.name === 'home'
        ? t('meta.platformTitle')
        : t('meta.notFoundTitle');
  }, [route.name, subject, t]);

  if (route.name === 'home') return <HomePage subjects={localizedSubjects} />;
  if (subject) return <SubjectPage key={subject.id} pack={subject} />;
  return <NotFound />;
}

export default function App() {
  return (
    <LocaleProvider>
      <AppContent />
    </LocaleProvider>
  );
}
