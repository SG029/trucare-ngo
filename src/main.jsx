import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import { initBackend } from './lib/backend';
import { SessionProvider } from './lib/session';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));

initBackend()
  .then(() => {
    root.render(
      <React.StrictMode>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <SessionProvider>
            <App />
          </SessionProvider>
        </BrowserRouter>
      </React.StrictMode>,
    );
  })
  .catch((e) => {
    console.error(e);
    root.render(<div style={{ padding: 40, fontFamily: 'sans-serif' }}>TruCare could not start: {String(e.message || e)}</div>);
  });