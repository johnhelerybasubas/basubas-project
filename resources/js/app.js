require('./bootstrap');

import React from 'react';
import { createRoot } from 'react-dom/client';
import AppRouter from './components/Routers';
import '../sass/adminlogs.scss';
import '../sass/dashboard.scss';
import '../sass/student.scss';
import '../sass/faculty.scss';
import '../sass/archive.scss';
import '../sass/report.scss';

const container = document.getElementById('admin-root');
if (container) {
  const root = createRoot(container);
  root.render(<AppRouter />);
}