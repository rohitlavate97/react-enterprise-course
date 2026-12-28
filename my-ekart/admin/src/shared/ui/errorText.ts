import { ApiError } from '@/shared/api/http';

/** One way to show a failed request, with a message a staff member can act on. */
export function errorText(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 403)
      return error.problem.detail ?? 'You do not have permission to do this.';
    if (error.status === 404) return 'This item no longer exists.';
    if (error.status === 409 || error.status === 400)
      return error.problem.detail ?? error.problem.title;
  }
  return 'Something went wrong. Please try again.';
}
