import 'server-only';

/** Server-only API of the auth feature: the Data Access Layer, sessions and actions. */
export { getCurrentUser, getSession, requireSession, type CurrentUser } from './server/dal';
export { decryptSession, SESSION_COOKIE, type SessionPayload } from './server/session';
export { login, logout, type LoginState } from './server/actions';
export { AccountLink, AccountLinkFallback } from './components/AccountLink';
