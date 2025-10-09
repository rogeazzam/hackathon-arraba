import React from 'react';
import { useAuth } from './AuthContext';
import SignIn from './SignIn';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <SignIn />;
};

export default ProtectedRoute;