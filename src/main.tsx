// The starting point. Loads the styles and puts <App /> on the page.
// You rarely need to touch this file.

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { startSaving } from './game/save';
import './styles/tokens.css';
import './styles/base.css';

// Load the last game and autosave from here on (Milestone 6).
startSaving();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
