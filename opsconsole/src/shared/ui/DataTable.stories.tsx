import type { Meta, StoryObj } from '@storybook/react-vite';
import { ROLE_LABELS, type User } from '@/features/users/user';
import { USERS } from '@/features/users/users.mock';
import { Badge } from '@/shared/components/Badge';
import { DataTable, type Column } from '@/shared/ui/DataTable';

const columns: Column<User>[] = [
  { id: 'name', header: 'Name', cell: (user) => user.name },
  { id: 'role', header: 'Role', cell: (user) => ROLE_LABELS[user.role] },
  {
    id: 'status',
    header: 'Status',
    cell: (user) => (
      <Badge tone={user.status === 'ACTIVE' ? 'success' : 'warning'}>{user.status}</Badge>
    ),
  },
];

const meta = {
  title: 'Data/DataTable',
  component: DataTable<User>,
  args: { caption: 'Users', columns, rows: USERS, getRowId: (user: User) => user.id },
} satisfies Meta<typeof DataTable<User>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithRows: Story = {};

export const Empty: Story = { args: { rows: [], empty: 'No users match your filters.' } };
