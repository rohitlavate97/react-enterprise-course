import { createAction } from '@reduxjs/toolkit';

/**
 * Dispatched when the session ends (sign-out here or in another tab, expiry).
 * Every slice holding user-specific data resets on it: the next person to
 * sign in on this browser must not see the previous user's inbox or drafts.
 */
export const sessionEnded = createAction('session/ended');
