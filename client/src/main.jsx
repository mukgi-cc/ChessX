import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// The game's fonts, served with the site (no outside font service).
import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow/latin-700.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/barlow-condensed/latin-800-italic.css';
import './index.css';
import App from './App.jsx';
import { unlockSoundOnTap } from './lib/gameSounds.js';

unlockSoundOnTap();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
