import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { ErrorBoundary } from './ErrorBoundary';

// Catch unhandled errors and display them
window.addEventListener('error', (e) => {
  document.body.innerHTML = `<div style="padding:32px;background:#fee2e2;font-family:monospace">
    <h1 style="color:#dc2626">Global JS Error</h1>
    <pre>${e.message}\n${e.error?.stack ?? ''}</pre>
  </div>`;
});

window.addEventListener('unhandledrejection', (e) => {
  document.body.innerHTML = `<div style="padding:32px;background:#fef3c7;font-family:monospace">
    <h1 style="color:#d97706">Unhandled Promise Rejection</h1>
    <pre>${String(e.reason)}</pre>
  </div>`;
});

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Root element not found');

createRoot(rootEl).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);
