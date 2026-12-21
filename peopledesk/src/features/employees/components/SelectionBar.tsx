import { Button } from '@/shared/components/Button';

interface SelectionBarProps {
  selectedCount: number;
  onClearSelection: () => void;
}

/**
 * Bulk-action bar. The outer element is always rendered with aria-live,
 * so screen readers announce "3 employees selected" when the count changes.
 */
export function SelectionBar({ selectedCount, onClearSelection }: SelectionBarProps) {
  return (
    <div aria-live="polite" className="min-h-12">
      {selectedCount > 0 && (
        <div className="flex items-center justify-between gap-4 rounded-lg border border-brand-100 bg-brand-50 px-4 py-2">
          <p className="text-sm font-medium text-brand-900">
            {selectedCount} {selectedCount === 1 ? 'employee' : 'employees'} selected
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled title="Export arrives in Phase 15">
              Export
            </Button>
            <Button variant="ghost" size="sm" onClick={onClearSelection}>
              Clear selection
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
