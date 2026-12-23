import type { ComponentPropsWithRef, MouseEvent } from 'react';
import { cn } from '@/shared/ui/cn';
import { SpinnerIcon } from '@/shared/ui/icons';

const VARIANTS = {
  primary: 'bg-accent text-accent-fg hover:bg-accent-hover',
  secondary: 'border border-line-strong bg-surface text-fg hover:bg-surface-muted',
  ghost: 'text-fg-muted hover:bg-surface-muted hover:text-fg',
  danger: 'bg-negative text-white hover:opacity-90',
} as const;

const SIZES = {
  // WCAG 2.2 (2.5.8) asks for targets of at least 24×24 CSS px; both sizes exceed it.
  sm: 'min-h-8 px-3 text-sm',
  md: 'min-h-10 px-4 text-sm',
} as const;

export type ButtonVariant = keyof typeof VARIANTS;
export type ButtonSize = keyof typeof SIZES;

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /**
   * The action is running. The button stays FOCUSABLE (aria-disabled, not
   * disabled): a disabled button drops keyboard focus to <body> mid-action,
   * which strands keyboard and screen-reader users (Phase 12 finding).
   */
  isPending?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  isPending = false,
  type = 'button',
  className,
  children,
  onClick,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      aria-disabled={isPending || undefined}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        if (isPending) {
          event.preventDefault(); // also blocks a submit while pending
          return;
        }
        onClick?.(event);
      }}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-progress',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    >
      {isPending && <SpinnerIcon className="size-4 animate-spin motion-reduce:animate-none" />}
      {children}
    </button>
  );
}
