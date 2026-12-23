import { useId } from 'react';
import { ColumnsIcon } from '@/shared/ui/icons';

interface ColumnToggle {
  id: string;
  label: string;
  visible: boolean;
  toggle: () => void;
}

/**
 * The native Popover API: `popoverTarget` makes the button open and close the
 * panel, with no state, effects or click-outside code. The browser puts the
 * panel in the top layer, closes it on Escape or an outside click ("light
 * dismiss"), and exposes the button as expanded/collapsed to screen readers.
 */
export function ColumnMenu({ label, columns }: { label: string; columns: ColumnToggle[] }) {
  const id = useId();
  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        className="inline-flex min-h-8 items-center gap-2 rounded-lg border border-line-strong bg-surface px-3 text-sm text-fg hover:bg-surface-muted"
      >
        <ColumnsIcon className="size-4" />
        {label}
      </button>
      <div
        id={id}
        popover="auto"
        className="m-0 min-w-48 rounded-lg border border-line bg-surface p-3 text-fg shadow-card [position-area:top_span-left] [position-try-fallbacks:flip-block]"
      >
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-xs font-medium text-fg-muted">{label}</legend>
          {columns.map((column) => (
            <label key={column.id} className="flex min-h-6 items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={column.visible}
                onChange={column.toggle}
                className="size-4 accent-(--nb-accent)"
              />
              {column.label}
            </label>
          ))}
        </fieldset>
      </div>
    </>
  );
}
