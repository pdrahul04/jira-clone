import React from 'react';
import { Link, useLocation } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;  // This types the children prop
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();

  return (
    <div className="layout">
      <header className="layout-header">
        <div className="layout-header-content">
          <h1 className="layout-title">
            <Link to="/">Jira Clone</Link>
          </h1>
          <nav className="layout-nav">
            <Link 
              to="/" 
              className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
            >
              Projects
            </Link>
            <Link 
              to="/create-project" 
              className={`nav-link ${location.pathname === '/create-project' ? 'active' : ''}`}
            >
              Create Project
            </Link>
          </nav>
        </div>
      </header>
      
      <main className="layout-main">
        {children}
      </main>
    </div>
  );
};