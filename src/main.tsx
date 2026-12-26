// The starting point. Loads the styles and puts <App /> on the page.
// You rarely need to touch this file.

// v0.9 mobile: a phone in "Desktop site" mode gets the phone layout back (runs before anything draws).
import './app/viewportFix';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { startUiSettings } from './app/uiSettings';
import { startAudio } from './audio/director';
import { installSmoothIcons } from './components/smoothIcons';
import { startSaving } from './game/save';
import { mendPictures } from './utils/download';
import './styles/tokens.css';
import './styles/base.css';
// M9: the E · Y2K Netspace skin. Loaded LAST, after every component stylesheet
// (App and its components import theirs above), so it wins ties.
import './styles/theme-e.css';
// v0.6 layout pass: shared spacing, container, icon and locked-state rules (no colours).
import './styles/layout.css';
// v0.6 rebuild: the UI Design chat's own stylesheet for the boards, then what the build adds to it.
import './styles/e2.css';
import './styles/e2-build.css';
import './styles/e2-motion.css';
import './styles/e2-scenes.css';
// Netspace Smooth (ADR-048): the current look, over everything above.
import './styles/netspace.css';
// v0.9 transitions: one file per area, loaded last.
import './styles/motion-front.css';
import './styles/motion-flow.css';
import './styles/motion-nav.css';

// Load the last game and autosave from here on (Milestone 6).
startSaving();
// Theme and background motion (stored outside the save).
startUiSettings();
installSmoothIcons();
// A picture whose download fails is asked for again (v0.9, ADR-091).
mendPictures();
// Sound effects (v0.9, ADR-068): unlocked by the first tap; settings are outside the save.
startAudio();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
