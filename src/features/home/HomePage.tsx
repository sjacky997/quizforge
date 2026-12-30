import type { CSSProperties } from 'react';
import { Brand } from '../../components/Brand';
import { LanguageToggle } from '../../components/LanguageToggle';
import { useI18n } from '../../i18n/LocaleProvider';
import { QUESTION_TYPE_SHORT_KEYS } from '../../i18n/strings';
import { typeCounts } from '../../lib/questions';
import type { SubjectPack } from '../../types/content';

interface HomePageProps {
  subjects: SubjectPack[];
}

function SubjectCard({ subject }: { subject: SubjectPack }) {
  const { t } = useI18n();
  const counts = typeCounts(subject);
  const style = {
    '--subject-from': subject.theme.from,
    '--subject-to': subject.theme.to,
  } as CSSProperties;

  return (
    <a className="subject-card" href={`#/${subject.id}`} style={style}>
      <div className="subject-card-top">
        <span className="subject-icon" aria-hidden="true">
          {subject.icon}
        </span>
        <span className="subject-code">{subject.code}</span>
      </div>

      <div className="subject-card-body">
        <h3>{subject.title}</h3>
        <p>{subject.description}</p>
      </div>

      <div className="subject-type-row" aria-label={t('home.subjectTypesAria')}>
        {(Object.keys(counts) as Array<keyof typeof counts>).map(type => (
          <span key={type}>
            {t(QUESTION_TYPE_SHORT_KEYS[type])} {counts[type]}
          </span>
        ))}
      </div>

      <div className="subject-focus-row">
        {subject.focusGroups.map(group => (
          <span className="soft-tag" key={group.id}>
            {group.title}
          </span>
        ))}
      </div>

      <div className="subject-card-foot">
        <span>{t('common.questionCount', { count: subject.questions.length })}</span>
        <span className="enter-link">
          {t('common.startPractice')} <span aria-hidden="true">→</span>
        </span>
      </div>
    </a>
  );
}

export function HomePage({ subjects }: HomePageProps) {
  const { t } = useI18n();
  const totalQuestions = subjects.reduce((sum, subject) => sum + subject.questions.length, 0);
  const subjectWord =
    subjects.length === 1 ? t('common.subjectOne') : t('common.subjectMany');

  return (
    <div className="home-shell">
      <header className="home-header">
        <Brand />
        <div className="home-header-actions">
          <LanguageToggle />
          <div className="header-status">
            <span className="status-dot" aria-hidden="true" />
            {t('home.status', { count: subjects.length, subjectWord })}
          </div>
        </div>
      </header>

      <main>
        <section className="hero" aria-labelledby="home-title">
          <div className="hero-copy">
            <p className="eyebrow">{t('home.heroEyebrow')}</p>
            <h1 id="home-title">
              {t('home.heroLine1')}
              <br />
              {t('home.heroLine2Prefix')}
              <span>{t('home.heroEmphasis')}</span>
              {t('home.heroLine2Suffix')}
            </h1>
            <p className="hero-description">{t('home.heroDescription')}</p>
          </div>

          <div className="hero-metrics" aria-label={t('home.metricsAria')}>
            <div>
              <strong>{totalQuestions}</strong>
              <span>{t('home.metricsQuestions')}</span>
            </div>
            <div>
              <strong>{subjects.length}</strong>
              <span>{t('home.metricsSubjects', { subjectWord })}</span>
            </div>
            <div>
              <strong>{t('home.metricsLocalValue')}</strong>
              <span>{t('home.metricsLocalLabel')}</span>
            </div>
          </div>
        </section>

        <section className="subjects-section" aria-labelledby="subjects-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{t('home.subjectsEyebrow')}</p>
              <h2 id="subjects-title">{t('home.subjectsTitle')}</h2>
            </div>
            <p className="section-note">{t('home.sectionNote')}</p>
          </div>

          <div className="subject-grid">
            {subjects.map(subject => (
              <SubjectCard key={subject.id} subject={subject} />
            ))}

            <div className="subject-card upcoming-card" aria-label={t('home.upcomingAria')}>
              <div className="upcoming-mark" aria-hidden="true">
                +
              </div>
              <h3>{t('home.upcomingTitle')}</h3>
              <p>{t('home.upcomingText')}</p>
            </div>
          </div>
        </section>

        <section className="feature-strip" aria-label={t('home.featuresAria')}>
          <div className="feature">
            <span className="feature-index">01</span>
            <h3>{t('home.feature1Title')}</h3>
            <p>{t('home.feature1Text')}</p>
          </div>
          <div className="feature">
            <span className="feature-index">02</span>
            <h3>{t('home.feature2Title')}</h3>
            <p>{t('home.feature2Text')}</p>
          </div>
          <div className="feature">
            <span className="feature-index">03</span>
            <h3>{t('home.feature3Title')}</h3>
            <p>{t('home.feature3Text')}</p>
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <span>QuizForge</span>
        <span>{t('home.footerTagline')}</span>
      </footer>
    </div>
  );
}
