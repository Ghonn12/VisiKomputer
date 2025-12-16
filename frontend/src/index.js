import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css'; // File Tailwind
import App from './App';

// Pastikan 'root' di bawah ini sama dengan id="root" di HTML
const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);