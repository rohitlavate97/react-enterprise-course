import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app/App';
import { StartupError } from '@/app/StartupError';
import { loadConfig } from '@/config/env';
import './index.css';

const container = document.getElementById('root');
if (!container) {
  throw new Error('Root element #root was not found in index.html.');
}

const root = createRoot(container);

try {
  const config = loadConfig();
  root.render(
    <StrictMode>
      <App config={config} />
    </StrictMode>,
  );
} catch (error) {
  root.render(
    <StrictMode>
      <StartupError error={error} />
    </StrictMode>,
  );
}
