import type { LoaderFunctionArgs } from 'react-router';
import { userContext } from '@/features/auth/middleware';

/** The middleware already checked the session; the layout just needs the user. */
export function rootLoader({ context }: LoaderFunctionArgs) {
  return { user: context.get(userContext) };
}
