import { Link, useSearchParams } from 'react-router';
import { parseSort } from '@/features/users/queries';

interface SortHeaderProps {
  field: string;
  label: string;
}

/** A column header link that sorts by `field`, toggling direction; back to page 1. */
export function SortHeader({ field, label }: SortHeaderProps) {
  const [searchParams] = useSearchParams();
  const current = parseSort(searchParams.get('sort'));
  const isActive = current.field === field;
  const next = isActive && current.direction === 'asc' ? 'desc' : 'asc';

  const params = new URLSearchParams(searchParams);
  params.set('sort', `${field},${next}`);
  params.delete('page'); // a new order starts at the first page

  return (
    <Link
      to={`?${params.toString()}`}
      className="inline-flex items-center gap-1 uppercase hover:text-slate-900 dark:hover:text-slate-100"
    >
      {label}
      <span aria-hidden="true">{isActive ? (current.direction === 'asc' ? '▲' : '▼') : '↕'}</span>
    </Link>
  );
}
