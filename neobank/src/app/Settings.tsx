import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { isLocale, LOCALE_NAMES, LOCALES } from '@/shared/i18n/i18n';
import { useLocale } from '@/shared/i18n/LocaleContext';
import { isThemePreference } from '@/shared/theme/theme';
import { useTheme } from '@/shared/theme/ThemeContext';

const SELECT = 'min-h-9 rounded-lg border border-line-strong bg-surface px-2 text-sm text-fg';

/** Two labelled native selects: keyboard, touch and screen readers for free. */
export function Settings() {
  const { t } = useTranslation();
  const { locale, setLocale } = useLocale();
  const { preference, setPreference } = useTheme();
  const localeId = useId();
  const themeId = useId();
  return (
    <div className="flex items-center gap-2">
      <label htmlFor={localeId} className="sr-only">
        {t('settings.locale')}
      </label>
      <select
        id={localeId}
        value={locale}
        onChange={(event) => {
          if (isLocale(event.target.value)) setLocale(event.target.value);
        }}
        className={SELECT}
      >
        {LOCALES.map((l) => (
          // lang: a screen reader pronounces "हिन्दी" in Hindi, not as English.
          <option key={l} value={l} lang={l}>
            {LOCALE_NAMES[l]}
          </option>
        ))}
      </select>
      <label htmlFor={themeId} className="sr-only">
        {t('settings.theme')}
      </label>
      <select
        id={themeId}
        value={preference}
        onChange={(event) => {
          if (isThemePreference(event.target.value)) setPreference(event.target.value);
        }}
        className={SELECT}
      >
        <option value="system">{t('settings.themeSystem')}</option>
        <option value="light">{t('settings.themeLight')}</option>
        <option value="dark">{t('settings.themeDark')}</option>
      </select>
    </div>
  );
}
