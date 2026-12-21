import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppFooter } from '@/app/AppFooter';
import { ConfigContext } from '@/app/ConfigContext';

describe('ConfigContext', () => {
  it('provides configuration to any descendant', () => {
    render(
      <ConfigContext
        value={{
          appName: 'PeopleDesk',
          environment: 'uat',
          apiBaseUrl: '/api/v1',
          version: '0.6.0',
        }}
      >
        <AppFooter />
      </ConfigContext>,
    );
    expect(screen.getByRole('contentinfo')).toHaveTextContent('PeopleDesk v0.6.0 · uat');
  });

  it('fails loudly when the provider is missing', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined); // React logs the thrown error
    expect(() => render(<AppFooter />)).toThrow(
      'useConfig must be used inside <ConfigContext value={…}>.',
    );
  });
});
