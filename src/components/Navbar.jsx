import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mountain, Menu, X, LogOut, User as UserIcon } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <nav className="navbar glass-panel">
      <div className="navbar-container container">
        <Link to="/" className="navbar-brand">
          <Mountain className="navbar-logo" size={28} />
          <span className="navbar-title">Treak</span>
        </Link>

        {/* Desktop Menu */}
        <div className="navbar-menu desktop-menu">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/treks" className="nav-link">Treks</Link>
          
          {user ? (
            <div className="nav-user-section">
              {isAdmin ? (
                <Link to="/admin" className="nav-link admin-link">Admin Dashboard</Link>
              ) : (
                <Link to="/dashboard" className="nav-link">Dashboard</Link>
              )}
              
              <div className="user-profile-btn">
                <UserIcon size={18} />
                <span>{user.name.split(' ')[0]}</span>
              </div>
              
              <button onClick={handleLogout} className="btn-logout" title="Logout">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="nav-auth-section">
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="btn btn-primary nav-btn">Sign Up</Link>
            </div>
          )}
        </div>

        {/* Mobile Toggle */}
        <button className="mobile-menu-toggle" onClick={toggleMobileMenu}>
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div className={`mobile-menu ${isMobileMenuOpen ? 'open' : ''}`}>
        <Link to="/" className="mobile-nav-link" onClick={toggleMobileMenu}>Home</Link>
        <Link to="/treks" className="mobile-nav-link" onClick={toggleMobileMenu}>Treks</Link>
        
        {user ? (
          <>
            {isAdmin ? (
              <Link to="/admin" className="mobile-nav-link admin-link" onClick={toggleMobileMenu}>Admin Dashboard</Link>
            ) : (
              <Link to="/dashboard" className="mobile-nav-link" onClick={toggleMobileMenu}>Dashboard</Link>
            )}
            <button onClick={() => { handleLogout(); toggleMobileMenu(); }} className="mobile-nav-link text-danger">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="mobile-nav-link" onClick={toggleMobileMenu}>Login</Link>
            <Link to="/register" className="mobile-nav-link highlight" onClick={toggleMobileMenu}>Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

// Enhanced with navigation items and responsive menu
