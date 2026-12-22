import type { ComponentPropsWithRef, ElementType } from 'react';

const TONES = {
  default: 'text-slate-900',
  muted: 'text-slate-500',
  danger: 'text-red-700',
  positive: 'text-emerald-700',
} as const;

const SIZES = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg font-semibold',
  xl: 'text-2xl font-semibold',
} as const;

interface TextOwnProps<C extends ElementType> {
  /** The element to render: 'p', 'h2', 'label', 'a', a component… Defaults to 'span'. */
  as?: C;
  tone?: keyof typeof TONES;
  size?: keyof typeof SIZES;
}

/**
 * Polymorphic props: our own props, plus every prop of the element chosen
 * with `as`, minus clashes. <Text as="a" href="…"> type-checks; <Text
 * as="button" href="…"> does not, because buttons have no href. React 19
 * passes `ref` as a normal prop, so ComponentPropsWithRef includes it.
 */
export type TextProps<C extends ElementType> = TextOwnProps<C> &
  Omit<ComponentPropsWithRef<C>, keyof TextOwnProps<C>>;

export function Text<C extends ElementType = 'span'>({
  as,
  tone = 'default',
  size = 'md',
  className,
  ...rest
}: TextProps<C>) {
  // Widened on purpose: JSX cannot check props against an unresolved generic element.
  const Component: ElementType = as ?? 'span';
  const classes = [TONES[tone], SIZES[size], typeof className === 'string' ? className : '']
    .filter(Boolean)
    .join(' ');
  return <Component className={classes} {...rest} />;
}
