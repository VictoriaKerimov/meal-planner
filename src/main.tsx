import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { startPlateSync } from './plate';
import './styles.css';

registerSW({ immediate: true });

// Ask the browser to keep this app's data even when the phone is low on space.
navigator.storage?.persist?.().catch(() => {});

startPlateSync();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
