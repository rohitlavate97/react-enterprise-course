import { useSuspenseQuery } from '@tanstack/react-query';
import { Form, Link, useLoaderData, useNavigation, useSubmit } from 'react-router';
import { filtersFromSearch, usersQuery } from '@/features/users/queries';
import type { usersLoader } from '@/features/users/routeData';
import { ROLE_LABELS, type User } from '@/features/users/user';
import { Badge } from '@/shared/components/Badge';
import { Button } from '@/shared/components/Button';
import { DataTable, type Column } from '@/shared/ui/DataTable';
import { formatDateTime } from '@/shared/utils/format';

const SELECT =
  'rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900';

const columns: Column<User>[] = [
  {
    id: 'name',
    header: 'Name',
    cell: (user) => (
      <div>
        <Link
          to={user.id}
          className="font-medium text-brand-700 hover:underline dark:text-brand-300"
        >
          {user.name}
        </Link>
        <div className="text-xs text-slate-500 dark:text-slate-400">{user.email}</div>
      </div>
    ),
  },
  { id: 'role', header: 'Role', cell: (user) => ROLE_LABELS[user.role] },
  {
    id: 'status',
    header: 'Status',
    cell: (user) => (
      <Badge tone={user.status === 'ACTIVE' ? 'success' : 'warning'}>
        {user.status === 'ACTIVE' ? 'Active' : 'Suspended'}
      </Badge>
    ),
  },
  { id: 'lastActive', header: 'Last active', cell: (user) => formatDateTime(user.lastActiveAt) },
];

export function UsersPage() {
  const { filters } = useLoaderData<ReturnType<typeof usersLoader>>();
  const { data: users } = useSuspenseQuery(usersQuery(filters));
  const navigation = useNavigation();
  const submit = useSubmit();
  // While a new search is loading, the URL already shows the new filters.
  const isSearching = navigation.state === 'loading' && navigation.location.pathname === '/users';
  const pendingFilters = isSearching
    ? filtersFromSearch(new URLSearchParams(navigation.location.search))
    : null;

  return (
    <div className="space-y-4">
      <title>Users · OpsConsole</title>
      <h1 className="text-2xl font-semibold">Users</h1>

      {/* method="get": submitting puts the fields in the URL (?q=…&role=…).
          The key resets the uncontrolled inputs when the URL changes elsewhere
          (back button, a link), so they always match the URL. */}
      <Form
        key={`${filters.q}|${filters.role}|${filters.status}`}
        method="get"
        role="search"
        aria-label="Filter users"
        className="flex flex-wrap items-end gap-3"
      >
        <div>
          <label htmlFor="q" className="block text-sm font-medium">
            Search
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={filters.q}
            placeholder="Name or e-mail"
            className={SELECT}
          />
        </div>
        <div>
          <label htmlFor="role" className="block text-sm font-medium">
            Role
          </label>
          <select
            id="role"
            name="role"
            defaultValue={filters.role}
            className={SELECT}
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
            defaultValue={filters.status}
            className={SELECT}
            onChange={(event) => {
              void submit(event.currentTarget.form);
            }}
          >
            <option value="">Any status</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>
        <Button type="submit" variant="secondary" isLoading={pendingFilters !== null}>
          Search
        </Button>
      </Form>

      <p role="status" className="text-sm text-slate-600 dark:text-slate-400">
        {users.length === 1 ? '1 user' : `${String(users.length)} users`}
      </p>
      <div className={pendingFilters ? 'opacity-60 transition-opacity' : ''}>
        <DataTable
          caption="Users"
          columns={columns}
          rows={users}
          getRowId={(user) => user.id}
          empty="No users match these filters."
        />
      </div>
    </div>
  );
}
