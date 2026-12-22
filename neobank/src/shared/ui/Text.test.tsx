import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Text } from '@/shared/ui/Text';

describe('Text (polymorphic)', () => {
  it('renders the element chosen with `as`, with that element’s props and ref', () => {
    const ref = createRef<HTMLAnchorElement>();
    render(
      <>
        <Text>Default span</Text>
        <Text as="a" href="/statements" ref={ref} tone="muted">
          Statements
        </Text>
        <Text as="label" htmlFor="amount" size="sm">
          Amount
        </Text>
        <input id="amount" />
      </>,
    );
    expect(screen.getByText('Default span').tagName).toBe('SPAN');
    expect(screen.getByRole('link', { name: 'Statements' })).toHaveAttribute('href', '/statements');
    expect(ref.current).toBe(screen.getByRole('link'));
    expect(screen.getByRole('textbox', { name: 'Amount' })).toBeInTheDocument();
  });

  it('rejects props the chosen element does not have', () => {
    render(
      <>
        {/* @ts-expect-error – a button has no href */}
        <Text as="button" href="/x">
          Bad
        </Text>
        {/* @ts-expect-error – htmlFor exists on labels, not paragraphs */}
        <Text as="p" htmlFor="amount">
          Bad
        </Text>
        {/* @ts-expect-error – unknown tone */}
        <Text tone="loud">Bad</Text>
      </>,
    );
    expect(screen.getAllByText('Bad')).toHaveLength(3);
  });
});
