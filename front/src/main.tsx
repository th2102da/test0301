import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const bootstrap = async () => {
  if (import.meta.env.DEV) {
    try {
      const { worker } = await import('./mocks/browser');
      await worker.start({ onUnhandledRequest: 'bypass' });
    } catch (error) {
      console.warn('[MSW] Mock Service Worker failed to start.', error);
    }
  }

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
};

void bootstrap();
