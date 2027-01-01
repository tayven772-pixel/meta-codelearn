import { createRoot } from 'react-dom/client';

import App from './App';
import { ErrorBoundary } from '@/components/error-boundary';
import { initializeRustProgress } from './lib/rustProgress';

import './index.css';
import './rust-preview.css';

// Initialize once before the course UI computes its real progress and recommendations.
void initializeRustProgress().then((rustReady) => {
  document.documentElement.dataset.courseEngine = rustReady ? 'rust-wasm' : 'javascript-fallback';
  createRoot(document.getElementById('root')!, {
    // Keeps caught errors off reportError(), which would raise the dev overlay.
    onCaughtError: (error, errorInfo) => {
      console.error(error, errorInfo.componentStack);
    },
  }).render(
    <ErrorBoundary>
      <div className="rust-trial-label" role="status">
        {rustReady ? 'Rust preview · course engine active' : 'Rust preview · JavaScript fallback'}
      </div>
      <App />
    </ErrorBoundary>,
  );
});
