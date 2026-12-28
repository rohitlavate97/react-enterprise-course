import Link from 'next/link';
import { getCurrentUser } from '@/features/auth/server/dal';

export async function AccountLink() {
  const user = await getCurrentUser();
  return user ? (
    <Link
      href="/account"
      className="inline-flex min-h-10 items-center font-medium hover:text-brand"
    >
      Hi, {user.fullName.split(' ')[0]}
    </Link>
  ) : (
    <Link href="/login" className="inline-flex min-h-10 items-center font-medium hover:text-brand">
      Sign in
    </Link>
  );
}

export function AccountLinkFallback() {
  return <span className="inline-block min-h-10 w-16" aria-hidden="true" />;
}
