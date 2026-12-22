import { useSuspenseQuery } from '@tanstack/react-query';
import { Link, useLoaderData, useNavigation, useSearchParams } from 'react-router';
import { parseSort, usersQuery } from '@/features/users/queries';
import type { usersLoader } from '@/features/users/routeData';
import { SortHeader } from '@/features/users/SortHeader';
import { ROLE_LABELS, type User } from '@/features/users/user';
import { UserFilters } from '@/features/users/UserFilters';
import { Badge } from '@/shared/components/Badge';
import { DataTable, type Column } from '@/shared/ui/DataTable';
import { Pagination } from '@/shared/ui/Pagination';
import { formatDateTime } from '@/shared/utils/format';

export function UsersPage() {
  const { params } = useLoaderData<ReturnType<typeof usersLoader>>();
  const { data } = useSuspenseQuery(usersQuery(params));
  const [searchParams] = useSearchParams();
  const navigation = useNavigation();
  const isLoading = navigation.state === 'loading' && navigation.location.pathname === '/users';
  const sort = parseSort(searchParams.get('sort'));

  const ariaSort = (field: string) =>
    sort.field === field ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none';

  const columns: Column<User>[] = [
    {
      id: 'fullName',
      header: <SortHeader field="fullName" label="Name" />,
      sortDirection: ariaSort('fullName'),
      cell: (user) => (
        <div>
          <Link
            to={user.id}
            className="font-medium text-brand-700 hover:underline dark:text-brand-300"
          >
            {user.fullName}
          </Link>
          <div className="text-xs text-slate-500 dark:text-slate-400">{user.email}</div>
        </div>
      ),
    },
    {
      id: 'role',
      header: <SortHeader field="role" label="Role" />,
      sortDirection: ariaSort('role'),
      cell: (user) => ROLE_LABELS[user.role],
    },
    {
      id: 'status',
      header: <SortHeader field="status" label="Status" />,
      sortDirection: ariaSort('status'),
      cell: (user) => (
        <Badge tone={user.status === 'ACTIVE' ? 'success' : 'warning'}>
          {user.status === 'ACTIVE' ? 'Active' : 'Suspended'}
        </Badge>
      ),
    },
    {
      id: 'lastActiveAt',
      header: <SortHeader field="lastActiveAt" label="Last active" />,
      sortDirection: ariaSort('lastActiveAt'),
      cell: (user) => formatDateTime(user.lastActiveAt),
    },
  ];

  const { number, size, totalElements, totalPages } = data.page;
  const first = totalElements === 0 ? 0 : number * size + 1;
  const last = Math.min((number + 1) * size, totalElements);

  return (
    <div className="space-y-4">
      <title>Users · OpsConsole</title>
      <h1 className="text-2xl font-semibold">Users</h1>
      <UserFilters />
      <p role="status" className="text-sm text-slate-600 dark:text-slate-400">
        {totalElements === 0
          ? 'No users match these filters.'
          : `Showing ${String(first)}–${String(last)} of ${String(totalElements)} users`}
      </p>
      <div className={isLoading ? 'opacity-60 transition-opacity' : ''}>
        <DataTable
          caption="Users"
          columns={columns}
          rows={data.content}
          getRowId={(user) => user.id}
          empty="No users match these filters."
        />
      </div>
      <Pagination page={number + 1} pageCount={totalPages} label="Users pages" />
    </div>
  );
}
