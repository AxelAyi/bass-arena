import React from 'react';
import ReactDOM from 'react-dom/client';
import { CacheProvider } from '@emotion/react';
import createCache from '@emotion/cache';
import App from './App';

// Gracefully upgrade legacy HashRouter URLs (e.g. /#/program/modes -> /program/modes)
if (typeof window !== 'undefined' && window.location.hash.startsWith('#/')) {
  const cleanPath = window.location.hash.slice(1);
  window.history.replaceState(null, '', cleanPath);
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Could not find root element to mount to');
}

const muiCache = createCache({ key: 'mui', prepend: true });

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <CacheProvider value={muiCache}>
      <App />
    </CacheProvider>
  </React.StrictMode>
);
