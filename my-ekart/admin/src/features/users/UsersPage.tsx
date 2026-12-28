import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { adminUserDto } from '@/shared/api/contract';
import { http } from '@/shared/api/http';
import { ErrorMessage } from '@/shared/ui/ErrorMessage';
import { PageHeader } from '@/shared/ui/PageHeader';

export function UsersPage() {
  const users = useQuery({
    queryKey: ['users'],
    queryFn: () => http('/users', z.array(adminUserDto)),
  });
  return (
    <>
      <PageHeader title="Staff" />
      {users.isError && <ErrorMessage error={users.error} />}
      <ul className="flex flex-col gap-2">
        {users.data?.map((user) => (
          <li key={user.id} className="flex justify-between rounded-xl bg-white p-4">
            <span className="font-medium">{user.name}</span>
            <span className="text-sm text-stone-600">
              {user.role.replace('_', ' ').toLowerCase()}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
