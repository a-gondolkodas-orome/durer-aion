import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { ErrorBoundary, practiceToken } from 'common-frontend';
import { tracker } from './tracking';

const root = document.getElementById('root');
if (!root) throw new Error('Root container not found');

// A practice link's page is none of the app's. The relay's judge is in a chunk
// that only this page loads; the page's components come with common-frontend.
const token = practiceToken(window.location.pathname);
const Page = token === undefined ? App
  : React.lazy(() => import('./PracticeApp').then(({ practiceApp }) => ({ default: practiceApp(token) })));

ReactDOM.createRoot(root).render((
  <React.StrictMode>
    {/* The last resort, for a crash outside the screen `Main` already guards */}
    <ErrorBoundary>
      <React.Suspense><Page/></React.Suspense>
    </ErrorBoundary>
  </React.StrictMode>
));

tracker.load();
