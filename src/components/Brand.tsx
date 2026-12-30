import { useI18n } from '../i18n/LocaleProvider';

export function Brand() {
  const { t } = useI18n();

  return (
    <a className="brand-lockup" href="#/" aria-label={t('brand.homeAria')}>
      <span className="logo brand-logo" aria-hidden="true">
        QF
      </span>
      <span className="brand-copy">
        <strong>QuizForge</strong>
        <small>{t('brand.tagline')}</small>
      </span>
    </a>
  );
}
