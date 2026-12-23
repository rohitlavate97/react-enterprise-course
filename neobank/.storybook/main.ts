import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  // Reuses vite.config.ts: React, Tailwind (with the design tokens) and the @ alias.
  framework: { name: '@storybook/react-vite', options: {} },
};

export default config;
