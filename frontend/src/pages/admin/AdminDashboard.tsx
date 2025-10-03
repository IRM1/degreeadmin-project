// src/pages/admin/AdminDashboard.tsx
import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import UserManagement from "../../components/admin/UserManagement";
import AssignmentManagement from "../../components/admin/AssignmentManagement";
import SystemAdmin from "../../components/admin/SystemAdmin";
import { NotificationBadge } from "../../components/common/NotificationBadge";
import "./AdminDashboard.css";

type TabType = "overview" | "users" | "assignments" | "system";

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const { user } = useAuth();

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="tab-content">
            <h3>System Overview</h3>
            <div className="overview-grid">
              <div className="overview-card">
                <h4>Total Users</h4>
                <p>10 Users</p>
                <small>5 Students, 3 Faculty, 2 Admins</small>
              </div>
              <div className="overview-card">
                <h4>Active Programs</h4>
                <p>4 Programs</p>
                <small>2 Majors, 2 Minors</small>
              </div>
              <div className="overview-card">
                <h4>Pending Approvals</h4>
                <p>3 Requests</p>
                <small>Across all faculty</small>
              </div>
              <div className="overview-card">
                <h4>System Health</h4>
                <p>Operational</p>
                <small>All services running</small>
              </div>
            </div>

            <div className="system-stats">
              <h4>Recent System Activity</h4>
              <div className="stats-grid">
                <div className="stat-item">
                  <span className="stat-label">New Logins (24h):</span>
                  <span className="stat-value">15</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Approvals Processed:</span>
                  <span className="stat-value">8</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Schedule Updates:</span>
                  <span className="stat-value">12</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Program Changes:</span>
                  <span className="stat-value">3</span>
                </div>
              </div>
            </div>
          </div>
        );

      case "users":
        return <UserManagement />;

      case "assignments":
        return <AssignmentManagement />;

      case "system":
        return <SystemAdmin />;

      default:
        return <div>Content not found</div>;
    }
  };
  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Welcome back, {user?.firstName}!</p>
          </div>
          <div className="header-actions">
            <NotificationBadge />
          </div>
        </div>
      </div>

      <div className="dashboard-tabs">
        <button
          className={`tab-button ${activeTab === "overview" ? "active" : ""}`}
          onClick={() => setActiveTab("overview")}
        >
          Overview
        </button>
        <button
          className={`tab-button ${activeTab === "users" ? "active" : ""}`}
          onClick={() => setActiveTab("users")}
        >
          User Management
        </button>
        <button
          className={`tab-button ${
            activeTab === "assignments" ? "active" : ""
          }`}
          onClick={() => setActiveTab("assignments")}
        >
          Assignments
        </button>
        <button
          className={`tab-button ${activeTab === "system" ? "active" : ""}`}
          onClick={() => setActiveTab("system")}
        >
          System
        </button>
      </div>

      <div className="dashboard-content">{renderTabContent()}</div>
    </div>
  );
};

export default AdminDashboard;
