import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateUserStatus } from '@/api/endpoints';
import type { ApiError } from '@/api/errors';
import { userKeys } from '@/features/users/queries';
import type { User, UserStatus } from '@/features/users/user';
import { useAppDispatch } from '@/app/hooks';
import { notificationReceived } from '@/features/notifications/notificationsSlice';

/**
 * Optimistic mutation: the detail page shows the new status at once, rolls
 * back if the server refuses, confirms success in the notification inbox, and
 * re-syncs every users query afterwards.
 */
export function useUpdateUserStatus(id: string) {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();
  const detailKey = userKeys.detail(id);

  return useMutation<User, ApiError, UserStatus, { previous: User | undefined }>({
    mutationFn: (status) => updateUserStatus(id, status),
    onMutate: async (status) => {
      // Stop in-flight refetches from overwriting the optimistic value.
      await queryClient.cancelQueries({ queryKey: detailKey });
      const previous = queryClient.getQueryData<User>(detailKey);
      queryClient.setQueryData<User>(detailKey, (old) => (old ? { ...old, status } : old));
      return { previous };
    },
    onError: (_error, _status, context) => {
      if (context?.previous) queryClient.setQueryData(detailKey, context.previous);
    },
    // Hook-level callbacks run even if the page unmounted meanwhile (callbacks
    // passed to mutate() do not), so the confirmation is never lost. A failure
    // stays inline on the page, next to the action it is about.
    onSuccess: (updated) => {
      // Into the inbox (Redux); the store's listener also shows it as a toast.
      dispatch(
        notificationReceived({
          tone: 'success',
          title: `${updated.fullName} is now ${updated.status === 'ACTIVE' ? 'active' : 'suspended'}.`,
        }),
      );
    },
    onSettled: () =>
      // Lists, the detail and the audit log may all have changed.
      Promise.all([
        queryClient.invalidateQueries({ queryKey: userKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['audit'] }),
      ]),
  });
}
