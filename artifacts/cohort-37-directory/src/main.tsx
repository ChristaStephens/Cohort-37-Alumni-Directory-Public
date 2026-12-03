import { createRoot } from 'react-dom/client';
import { setBaseUrl } from '@workspace/api-client-react';

import App from './App';
import { ErrorBoundary } from '@/components/error-boundary';

import './index.css';

// Static hosts supply the published API origin; the Replit preview uses same-origin /api.
if (import.meta.env.VITE_DIRECTORY_API_ORIGIN) {
  const origin = new URL(import.meta.env.VITE_DIRECTORY_API_ORIGIN);
  if (origin.protocol !== 'https:') throw new Error('The directory API must use HTTPS.');
  setBaseUrl(origin.origin);
}

createRoot(document.getElementById('root')!, {
  // Keeps caught errors off reportError(), which would raise the dev overlay.
  onCaughtError: (error, errorInfo) => {
    console.error(error, errorInfo.componentStack);
  },
}).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);
