import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.tsx';
import { JobFlowProvider } from './contexts/JobFlowContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <JobFlowProvider>
        <App />
      </JobFlowProvider>
    </HashRouter>
  </StrictMode>,
);
