import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import { readRoute } from './workflow';
import './index.css';

const root = document.getElementById('root')!;
const initialRoute = readRoute();
const initialYear = Number(root.dataset.year) || new Date().getFullYear();
const app = <StrictMode><App initialRoute={initialRoute} initialYear={initialYear} /></StrictMode>;

// Static HTML represents a neutral visitor. A saved selection changes the links
// throughout the site, so render that state directly instead of hydrating stale links.
if (root.dataset.page === (initialRoute.path ?? '404') && !initialRoute.selection.build) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
