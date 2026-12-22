import { useEffect, useRef } from 'react';
import { Form, useSearchParams, useSubmit } from 'react-router';
import { ROLE_LABELS } from '@/features/users/user';

export const SEARCH_DELAY_MS = 300;
const FIELD =
  'rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900';

/**
 * Filters live in the URL. Search is debounced: one request after the user
 * stops typing, not one per letter; after the first search, later keystrokes
 * replace the history entry, so Back does not undo letter by letter.
 */
export function UserFilters() {
  const [searchParams] = useSearchParams();
  const submit = useSubmit();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const q = searchParams.get('q') ?? '';
  const role = searchParams.get('role') ?? '';
  const status = searchParams.get('status') ?? '';
  const sort = searchParams.get('sort');

  useEffect(
    () => () => {
      clearTimeout(timer.current);
    },
    [],
  );

  return (
    // The key remounts the uncontrolled fields when role/status change from
    // outside (Back, a link). It leaves out `q`, so typing never remounts the input.
    <Form
      key={`${role}|${status}`}
      method="get"
      role="search"
      aria-label="Filter users"
      className="flex flex-wrap items-end gap-3"
    >
      {/* Keep the sort; changing filters starts again at page 1 (no page field). */}
      {sort !== null && <input type="hidden" name="sort" value={sort} />}
      <div>
        <label htmlFor="q" className="block text-sm font-medium">
          Search
        </label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Name or e-mail"
          className={FIELD}
          onChange={(event) => {
            const form = event.currentTarget.form;
            clearTimeout(timer.current);
            timer.current = setTimeout(() => {
              void submit(form, { replace: q !== '' });
            }, SEARCH_DELAY_MS);
          }}
        />
      </div>
      <div>
        <label htmlFor="role" className="block text-sm font-medium">
          Role
        </label>
        <select
          id="role"
          name="role"
          defaultValue={role}
          className={FIELD}
          onChange={(event) => {
            void submit(event.currentTarget.form);
          }}
        >
          <option value="">All roles</option>
          {Object.entries(ROLE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="status" className="block text-sm font-medium">
          Status
        </label>
        <select
          id="status"
          name="status"
          defaultValue={status}
          className={FIELD}
          onChange={(event) => {
            void submit(event.currentTarget.form);
          }}
        >
          <option value="">Any status</option>
          <option value="ACTIVE">Active</option>
          <option value="SUSPENDED">Suspended</option>
        </select>
      </div>
    </Form>
  );
}
