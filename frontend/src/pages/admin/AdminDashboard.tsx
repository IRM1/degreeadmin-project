// src/pages/admin/AdminDashboard.tsx
import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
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
        return (
          <div className="tab-content">
            <h3>User Management</h3>
            <div className="user-controls">
              <button className="btn btn-primary">Add New User</button>
              <div className="filter-controls">
                <select className="form-select">
                  <option value="">All Roles</option>
                  <option value="student">Students</option>
                  <option value="faculty">Faculty</option>
                  <option value="admin">Admins</option>
                </select>
                <input
                  type="text"
                  placeholder="Search users..."
                  className="search-input"
                />
              </div>
            </div>

            <div className="users-table">
              <div className="table-header">
                <div className="header-cell">User</div>
                <div className="header-cell">Role</div>
                <div className="header-cell">Status</div>
                <div className="header-cell">Last Login</div>
                <div className="header-cell">Actions</div>
              </div>

              <div className="table-row">
                <div className="user-info">
                  <strong>Alice Johnson</strong>
                  <small>mydegree</small>
                </div>
                <div className="role-badge student">Student</div>
                <div className="status-badge active">Active</div>
                <div>2 hours ago</div>
                <div className="action-buttons">
                  <button className="btn btn-sm">Edit</button>
                  <button className="btn btn-sm btn-danger">Delete</button>
                </div>
              </div>

              <div className="table-row">
                <div className="user-info">
                  <strong>Dr. John Anderson</strong>
                  <small>facultad</small>
                </div>
                <div className="role-badge faculty">Faculty</div>
                <div className="status-badge active">Active</div>
                <div>4 hours ago</div>
                <div className="action-buttons">
                  <button className="btn btn-sm">Edit</button>
                  <button className="btn btn-sm btn-danger">Delete</button>
                </div>
              </div>

              <div className="table-row">
                <div className="user-info">
                  <strong>Bob Smith</strong>
                  <small>planacad</small>
                </div>
                <div className="role-badge student">Student</div>
                <div className="status-badge active">Active</div>
                <div>1 day ago</div>
                <div className="action-buttons">
                  <button className="btn btn-sm">Edit</button>
                  <button className="btn btn-sm btn-danger">Delete</button>
                </div>
              </div>

              <div className="table-row">
                <div className="user-info">
                  <strong>Lisa Thompson</strong>
                  <small>sysmaint</small>
                </div>
                <div className="role-badge admin">Admin</div>
                <div className="status-badge active">Active</div>
                <div>3 days ago</div>
                <div className="action-buttons">
                  <button className="btn btn-sm">Edit</button>
                  <button className="btn btn-sm btn-danger">Delete</button>
                </div>
              </div>
            </div>
          </div>
        );

      case "assignments":
        return (
          <div className="tab-content">
            <h3>Advisor Assignments</h3>
            <div className="assignments-grid">
              <div className="assignment-card">
                <h4>Dr. John Anderson</h4>
                <p className="faculty-info">Computer Science Department</p>
                <div className="advisee-list">
                  <h5>Assigned Students (3)</h5>
                  <div className="advisee-item">
                    <span>Alice Johnson (mydegree)</span>
                    <button className="btn btn-sm btn-danger">Remove</button>
                  </div>
                  <div className="advisee-item">
                    <span>Bob Smith (planacad)</span>
                    <button className="btn btn-sm btn-danger">Remove</button>
                  </div>
                  <div className="advisee-item">
                    <span>Carol Davis (schdlman)</span>
                    <button className="btn btn-sm btn-danger">Remove</button>
                  </div>
                </div>
                <button className="btn btn-outline">Assign New Student</button>
              </div>

              <div className="assignment-card">
                <h4>Dr. Sarah Williams</h4>
                <p className="faculty-info">Mathematics Department</p>
                <div className="advisee-list">
                  <h5>Assigned Students (2)</h5>
                  <div className="advisee-item">
                    <span>David Wilson (coursest)</span>
                    <button className="btn btn-sm btn-danger">Remove</button>
                  </div>
                  <div className="advisee-item">
                    <span>Emma Brown (futurgrd)</span>
                    <button className="btn btn-sm btn-danger">Remove</button>
                  </div>
                </div>
                <button className="btn btn-outline">Assign New Student</button>
              </div>

              <div className="assignment-card">
                <h4>Dr. Michael Davis</h4>
                <p className="faculty-info">Business Department</p>
                <div className="advisee-list">
                  <h5>Assigned Students (0)</h5>
                  <p className="empty-state">No students assigned</p>
                </div>
                <button className="btn btn-outline">Assign New Student</button>
              </div>
            </div>

            <div className="unassigned-students">
              <h4>Unassigned Students</h4>
              <div className="unassigned-list">
                <p className="empty-state">
                  All students have been assigned to faculty advisors
                </p>
              </div>
            </div>
          </div>
        );

      case "system":
        return (
          <div className="tab-content">
            <h3>System Administration</h3>
            <div className="system-grid">
              <div className="system-card">
                <h4>Database Status</h4>
                <div className="status-indicator online">Online</div>
                <p>Connection: Healthy</p>
                <p>Response Time: 45ms</p>
                <button className="btn btn-sm">View Details</button>
              </div>

              <div className="system-card">
                <h4>Application Health</h4>
                <div className="status-indicator online">Healthy</div>
                <p>Uptime: 99.9%</p>
                <p>Memory Usage: 78%</p>
                <button className="btn btn-sm">View Metrics</button>
              </div>

              <div className="system-card">
                <h4>Security</h4>
                <div className="status-indicator online">Secure</div>
                <p>Failed Logins: 2</p>
                <p>Active Sessions: 8</p>
                <button className="btn btn-sm">Security Log</button>
              </div>

              <div className="system-card">
                <h4>Backups</h4>
                <div className="status-indicator online">Current</div>
                <p>Last Backup: 2 hours ago</p>
                <p>Next Backup: In 22 hours</p>
                <button className="btn btn-sm">Backup Now</button>
              </div>
            </div>

            <div className="system-actions">
              <h4>System Actions</h4>
              <div className="action-buttons">
                <button className="btn btn-warning">Maintenance Mode</button>
                <button className="btn btn-info">Export Data</button>
                <button className="btn btn-secondary">Clear Cache</button>
                <button className="btn btn-danger">System Restart</button>
              </div>
            </div>
          </div>
        );

      default:
        return <div>Content not found</div>;
    }
  };

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <p>Welcome back, {user?.firstName}!</p>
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
