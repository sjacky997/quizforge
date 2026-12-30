import { useI18n } from '../i18n/LocaleProvider';

export function LanguageToggle() {
  const { locale, setLocale, t } = useI18n();

  return (
    <div className="language-toggle" role="group" aria-label={t('language.label')}>
      <button
        type="button"
        className={locale === 'zh-Hant' ? 'active' : ''}
        aria-pressed={locale === 'zh-Hant'}
        onClick={() => setLocale('zh-Hant')}
      >
        中文
      </button>
      <button
        type="button"
        className={locale === 'en' ? 'active' : ''}
        aria-pressed={locale === 'en'}
        onClick={() => setLocale('en')}
      >
        EN
      </button>
    </div>
  );
}
