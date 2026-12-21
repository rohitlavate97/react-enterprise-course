import { useState } from 'react';
import { Button } from '@/shared/components/Button';

interface SelectionBarProps {
  selectedCount: number;
  onClearSelection: () => void;
  /** Bulk actions. Omitted in read-only views. */
  onMarkExited?: () => void;
  onDelete?: () => void;
}

const plural = (count: number) => `${count} ${count === 1 ? 'employee' : 'employees'}`;

/**
 * The live region is always mounted so screen readers announce changes.
 * The actions live in a child that unmounts at zero, so its local
 * "confirming delete" state resets whenever the selection is emptied.
 */
export function SelectionBar({
  selectedCount,
  onClearSelection,
  onMarkExited,
  onDelete,
}: SelectionBarProps) {
  return (
    <div aria-live="polite" className="min-h-12">
      {selectedCount > 0 && (
        <SelectionActions
          selectedCount={selectedCount}
          onClearSelection={onClearSelection}
          onMarkExited={onMarkExited}
          onDelete={onDelete}
        />
      )}
    </div>
  );
}

function SelectionActions({
  selectedCount,
  onClearSelection,
  onMarkExited,
  onDelete,
}: SelectionBarProps) {
  // Local UI state: only this component cares whether a confirmation is showing.
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  if (isConfirmingDelete && onDelete) {
    return (
      <div className="flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2">
        <p className="text-sm font-medium text-red-900">
          Delete {plural(selectedCount)}? This cannot be undone.
        </p>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setIsConfirmingDelete(false);
            }}
          >
            Cancel
          </Button>
          <Button variant="danger" size="sm" onClick={onDelete}>
            Delete {plural(selectedCount)}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-brand-100 bg-brand-50 px-4 py-2">
      <p className="text-sm font-medium text-brand-900">{plural(selectedCount)} selected</p>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" disabled title="Export arrives in Phase 15">
          Export
        </Button>
        {onMarkExited && (
          <Button variant="secondary" size="sm" onClick={onMarkExited}>
            Mark as exited
          </Button>
        )}
        {onDelete && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setIsConfirmingDelete(true);
            }}
          >
            Delete…
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={onClearSelection}>
          Clear selection
        </Button>
      </div>
    </div>
  );
}
