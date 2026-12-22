import type { ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/shared/components/Button';

interface SubmitButtonProps {
  children: ReactNode;
  /** Shown instead of `children` while the form's action is running. */
  pendingLabel?: string;
}

/**
 * A submit button that knows whether its parent <form action={…}> is pending.
 * useFormStatus reads the nearest parent form, so it must be rendered inside
 * the form: it cannot be called in the component that renders the <form>.
 */
export function SubmitButton({ children, pendingLabel }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" isLoading={pending}>
      {pending && pendingLabel !== undefined ? pendingLabel : children}
    </Button>
  );
}
