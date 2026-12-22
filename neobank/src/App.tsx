import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { AccountsPage } from '@/features/accounts/AccountsPage';

export function App({ queryClient }: { queryClient: QueryClient }) {
  return (
    <QueryClientProvider client={queryClient}>
      <AccountsPage />
    </QueryClientProvider>
  );
}
