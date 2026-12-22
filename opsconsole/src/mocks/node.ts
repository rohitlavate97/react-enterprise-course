import { setupServer } from 'msw/node';
import { handlers } from '@/mocks/handlers';

/** Tests: the same handlers intercept requests in Node. */
export const server = setupServer(...handlers);
