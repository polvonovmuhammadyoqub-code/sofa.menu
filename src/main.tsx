import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/forum/latin.css';
import '@fontsource/forum/latin-ext.css';
import '@fontsource/forum/cyrillic.css';
import '@fontsource-variable/manrope';
import './styles.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
