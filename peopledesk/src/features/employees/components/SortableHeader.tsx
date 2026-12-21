import type { SortKey, SortState } from '@/features/employees/model/sorting';

interface SortableHeaderProps {
  label: string;
  sortKey: SortKey;
  sort: SortState;
  onSort: (key: SortKey) => void;
}

const ARROWS = { asc: '▲', desc: '▼' } as const;

/**
 * A column header that sorts when activated. The <button> makes it reachable
 * and operable by keyboard; aria-sort on the <th> tells screen readers which
 * column is sorted and in which direction.
 */
export function SortableHeader({ label, sortKey, sort, onSort }: SortableHeaderProps) {
  const isActive = sort.key === sortKey;
  const ariaSort = isActive ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none';

  return (
    <th scope="col" aria-sort={ariaSort} className="px-4 py-3 text-left">
      <button
        type="button"
        onClick={() => {
          onSort(sortKey);
        }}
        className="inline-flex items-center gap-1 text-xs font-semibold tracking-wide text-slate-600 uppercase hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-brand-600"
      >
        {label}
        <span aria-hidden="true" className={isActive ? 'text-brand-700' : 'text-slate-300'}>
          {isActive ? ARROWS[sort.direction] : '▲'}
        </span>
      </button>
    </th>
  );
}
