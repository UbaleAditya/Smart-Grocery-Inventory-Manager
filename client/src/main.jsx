import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';

// Mounts the core routing matrix cleanly without boilerplate asset layers
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);