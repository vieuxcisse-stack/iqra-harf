import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource/scheherazade-new/400.css';
import './styles.css';
import { I18nProvider } from './i18n';
import { App } from './App';
import { storage } from './lib/storage';
import { initSync } from './lib/sync';

const theme = storage.get('theme');
if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </StrictMode>,
);

void initSync();
