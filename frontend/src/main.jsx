import React, { Suspense, lazy, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { loadContent } from './lib/loadContent.js';
import './styles/global.css';

// The admin panel is a separate chunk, only downloaded when you open /admin.
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));
const isAdmin = window.location.pathname.replace(/\/+$/, '') === '/admin';

function Site() {
  const [ready, setReady] = useState(false);
  useEffect(() => { loadContent().finally(() => setReady(true)); }, []);
  return ready ? <App /> : <div className="boot" aria-busy="true" />;
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {isAdmin ? <Suspense fallback={null}><AdminApp /></Suspense> : <Site />}
  </React.StrictMode>
);
