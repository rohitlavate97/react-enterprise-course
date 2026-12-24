import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

process.env['MOCK_LATENCY_MS'] = '0';
process.env['SESSION_SECRET'] ??= 'dGVzdC1vbmx5LXNlY3JldC10ZXN0LW9ubHktc2VjcmV0LTMyYg==';

afterEach(() => {
  cleanup();
});
