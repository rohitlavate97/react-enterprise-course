import type { Preview } from '@storybook/react-vite';
import '../src/index.css';
import type { ResolvedTheme } from '../src/shared/theme/theme';
import { ThemeProvider } from '../src/shared/theme/ThemeProvider';

const preview: Preview = {
  // A toolbar switch for the theme; every story renders in both.
  globalTypes: {
    theme: {
      description: 'Colour theme',
      toolbar: { title: 'Theme', icon: 'mirror', items: ['light', 'dark'], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: 'light' },
  decorators: [
    (Story, context) => (
      // storageKey={null}: stories must not read or write the app's saved theme.
      <ThemeProvider
        key={String(context.globals.theme)}
        defaultPreference={context.globals.theme as ResolvedTheme}
        storageKey={null}
      >
        <div className="min-h-24 bg-slate-50 p-6 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
          <Story />
        </div>
      </ThemeProvider>
    ),
  ],
  parameters: {
    // Fail the a11y check (not just warn) when axe finds violations.
    a11y: { test: 'error' },
    controls: { expanded: true },
  },
  tags: ['autodocs'],
};

export default preview;
