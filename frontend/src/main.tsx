import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from "react-router-dom";
import './index.css';
import { AuthProvider } from '@/modules/auth/AuthContext';
import ProtectedRoute from '@/modules/auth/ProtectedRoute.tsx';
import SignIn from './modules/auth/SignIn.tsx';
import SignUp from './modules/auth/SignUp.tsx';
import Dashboard from './components/Dashboard/Dashboard.tsx';
import CustomerProfile from './components/CustomerProfie/CustomerProfile.tsx';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/a" element={<CustomerProfile />} />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
);
