import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/lexend/wght.css';
import '@fontsource-variable/inter/wght.css';
import '@fontsource/scheherazade-new/400.css';
import './styles.css';
import { I18nProvider } from './i18n';
import { App } from './App';
import { applyAppearance, savedAppearance } from './lib/theme';
import { initSync } from './lib/sync';

applyAppearance(savedAppearance());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </StrictMode>,
);

void initSync();
