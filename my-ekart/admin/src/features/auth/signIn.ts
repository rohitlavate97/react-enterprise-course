import { http } from '@/shared/api/http';
import { loginDto } from '@/shared/api/contract';
import { session } from '@/shared/auth/session';
import { identifyUser } from '@/shared/observability/monitoring';

export async function signIn(email: string, password: string) {
  const result = await http('/auth/login', loginDto, { method: 'POST', body: { email, password } });
  session.start({ user: result.user, accessToken: result.accessToken });
  identifyUser({ id: result.user.id, role: result.user.role });
  return result.user;
}

export function signOut() {
  session.end();
  identifyUser(null);
}
