import type { Preview } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router';
import '../src/index.css';
import { isLocale, LOCALES } from '../src/shared/i18n/i18n';
import { LocaleProvider } from '../src/shared/i18n/LocaleProvider';
import { ThemeProvider } from '../src/shared/theme/ThemeProvider';

/**
 * Two toolbar switches, theme and locale, so every component is reviewed in
 * light and dark, and in English and Hindi, without leaving Storybook.
 */
const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Colour theme',
      toolbar: { title: 'Theme', icon: 'mirror', items: ['light', 'dark'], dynamicTitle: true },
    },
    locale: {
      description: 'Language and region',
      toolbar: { title: 'Locale', icon: 'globe', items: [...LOCALES], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: 'light', locale: 'en-IN' },
  decorators: [
    (Story, context) => {
      const theme = context.globals['theme'] === 'dark' ? 'dark' : 'light';
      const locale: unknown = context.globals['locale'];
      return (
        // storageKey={null}: stories never read or write the app's saved settings.
        <ThemeProvider key={theme} defaultPreference={theme} storageKey={null}>
          <LocaleProvider
            key={String(locale)}
            defaultLocale={isLocale(locale) ? locale : 'en-IN'}
            storageKey={null}
          >
            <MemoryRouter>
              <div className="min-h-24 bg-canvas p-6 text-fg">
                <Story />
              </div>
            </MemoryRouter>
          </LocaleProvider>
        </ThemeProvider>
      );
    },
  ],
  parameters: {
    a11y: { test: 'error' }, // axe violations fail the story, not just warn
    controls: { expanded: true },
  },
  tags: ['autodocs'],
};

export default preview;
