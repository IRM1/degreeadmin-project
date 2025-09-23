// src/components/layout/Layout.tsx (updated)
import React from "react";
import Navigation from "../common/Navigation";
import "./Layout.css";

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="layout">
      <header className="header">
        <div className="header-content">
          <h1 className="app-title">DegreeAdmin</h1>
          <Navigation />
        </div>
      </header>
      <main className="main-content">{children}</main>
    </div>
  );
};

export default Layout;
