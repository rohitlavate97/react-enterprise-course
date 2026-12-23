import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { THEME_STORAGE_KEY } from '@/shared/theme/theme';
import { useTheme } from '@/shared/theme/ThemeContext';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';

/** A controllable stand-in for window.matchMedia (jsdom has none). */
function mockSystemTheme(prefersDark: boolean) {
  const listeners = new Set<() => void>();
  let matches = prefersDark;
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      get matches() {
        return matches;
      },
      addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
      removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
    })),
  );
  return {
    change(next: boolean) {
      matches = next;
      act(() => {
        listeners.forEach((listener) => {
          listener();
        });
      });
    },
  };
}

function Probe() {
  const { preference, resolvedTheme, setPreference } = useTheme();
  return (
    <>
      <p>
        {preference} → {resolvedTheme}
      </p>
      <button
        type="button"
        onClick={() => {
          setPreference('dark');
        }}
      >
        Use dark
      </button>
    </>
  );
}

describe('ThemeProvider', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.documentElement.classList.remove('dark');
  });

  it('follows the system setting by default, live', () => {
    const system = mockSystemTheme(false);
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByText('system → light')).toBeInTheDocument();
    expect(document.documentElement).not.toHaveClass('dark');

    system.change(true);
    expect(screen.getByText('system → dark')).toBeInTheDocument();
    expect(document.documentElement).toHaveClass('dark');
  });

  it('saves an explicit choice and restores it next time', async () => {
    mockSystemTheme(false);
    const user = userEvent.setup();
    const { unmount } = render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Use dark' }));
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    unmount();

    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByText('dark → dark')).toBeInTheDocument();
  });

  it('ignores invalid stored values and can run without storage', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'purple');
    render(
      <ThemeProvider defaultPreference="light" storageKey={null}>
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByText('light → light')).toBeInTheDocument();
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('purple'); // untouched
  });

  it('works where matchMedia does not exist (treated as light)', () => {
    render(
      <ThemeProvider storageKey={null}>
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByText('system → light')).toBeInTheDocument();
  });

  it('explains a missing provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Probe />)).toThrow('useTheme must be used inside <ThemeProvider>.');
  });
});
