import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { MenuStackProvider } from '../src';

import { App } from './App';

import '../src/styles/index.scss';
import '../src/styles/icons.css';
import './App.scss';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MenuStackProvider>
      <App />
    </MenuStackProvider>
  </StrictMode>,
);