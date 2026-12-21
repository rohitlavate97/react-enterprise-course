import { useId, type ReactNode } from 'react';

type CardElement = 'article' | 'section' | 'div';

interface CardProps {
  /** Optional heading text. When given, it also becomes the card's accessible name. */
  title?: string;
  actions?: ReactNode;
  footer?: ReactNode;
  /** The semantic element to render. Defaults to <div>. */
  element?: CardElement;
  children: ReactNode;
}

export function Card({ title, actions, footer, element = 'div', children }: CardProps) {
  // A capitalised variable holding a tag name works as a JSX tag (Phase 02 §3).
  const Element = element;
  // useId (Phase 11) gives a unique, stable id to link the card to its heading.
  const titleId = useId();
  const hasHeader = title !== undefined || actions !== undefined;

  return (
    <Element
      aria-labelledby={title !== undefined ? titleId : undefined}
      className="flex flex-col rounded-lg border border-slate-200 bg-white shadow-sm"
    >
      {hasHeader && (
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-3">
          {title !== undefined && (
            <h3 id={titleId} className="text-sm font-semibold text-slate-700">
              {title}
            </h3>
          )}
          {actions}
        </div>
      )}
      <div className="flex-1 p-5">{children}</div>
      {footer !== undefined && (
        <div className="border-t border-slate-100 px-5 py-3 text-sm">{footer}</div>
      )}
    </Element>
  );
}
