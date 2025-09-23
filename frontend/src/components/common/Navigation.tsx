// src/components/common/Navigation.tsx
import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import "./Navigation.css";

const Navigation: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    // Add navigation to home page after logout
    window.location.href = "/";
  };

  if (isAuthenticated && user) {
    return (
      <nav className="navigation">
        <Link to="/dashboard" className="nav-link">
          Dashboard
        </Link>
        <span className="user-info">
          {user.firstName} {user.lastName} ({user.role})
        </span>
        <button onClick={handleLogout} className="nav-button logout-button">
          Logout
        </button>
      </nav>
    );
  }

  return (
    <nav className="navigation">
      <Link to="/" className="nav-link">
        Home
      </Link>
      <Link to="/login" className="nav-link">
        Login
      </Link>
    </nav>
  );
};

export default Navigation;
