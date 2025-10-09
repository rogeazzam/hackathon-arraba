import React from 'react';
import './Navbar.css';
import { useAuth } from '@/modules/auth/AuthContext';

const Navbar: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-logo">HandyHub</div>
      <ul className="navbar-links">

        <li><a href="/dashboard">Dashboard</a></li>
        <li><a href="#upload-fix">Upload Fix</a></li>

        {!isAuthenticated && (
          <>
            <li><a href="/signup">Sign up</a></li>
            <li><a href="/signin">Sign in</a></li>
          </>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;
