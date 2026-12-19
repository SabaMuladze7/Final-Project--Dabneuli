import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { AppStateProvider } from './context/AppStateContext.jsx';
import { UIProvider } from './context/UIContext.jsx';
import App from './App.jsx';
import './styles/global.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <AppStateProvider>
          <UIProvider>
            <App />
          </UIProvider>
        </AppStateProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
