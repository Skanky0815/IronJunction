import { defaultRegion, previewRegion } from './ui/app/regions';
import { preparePromotion } from './review/promotion-mode';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './ui/App';
import { applyTheme } from './ui/app/display-options';
import './ui/styles.css';
preparePromotion();
applyTheme();
document.documentElement.dataset.region = previewRegion() ?? defaultRegion;
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
