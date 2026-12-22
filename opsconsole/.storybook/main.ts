import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  // Stories live next to their components.
  stories: ['../src/**/*.stories.tsx'],
  addons: [
    '@storybook/addon-docs', // autodocs pages, MDX
    '@storybook/addon-a11y', // axe-core checks in the "Accessibility" panel
  ],
  // Reuses vite.config.ts: same plugins (React, Tailwind) and the @ alias.
  framework: { name: '@storybook/react-vite', options: {} },
};

export default config;
