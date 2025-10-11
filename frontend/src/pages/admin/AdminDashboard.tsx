// src/pages/admin/AdminDashboard.tsx
import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../contexts/AuthContext";
import UserManagement from "../../components/admin/UserManagement";
import AssignmentManagement from "../../components/admin/AssignmentManagement";
import SystemAdmin from "../../components/admin/SystemAdmin";
import { NotificationBadge } from "../../components/common/NotificationBadge";
import adminService from "../../services/adminService";
import "./AdminDashboard.css";

type TabType = "overview" | "users" | "assignments" | "system";

interface OverviewData {
  userStatistics: {
    total: number;
    students: number;
    faculty: number;
    admins: number;
  };
  systemMetrics: {
    totalPrograms: number;
    totalCourses: number;
    totalApprovals: number;
    pendingApprovals: number;
  };
  systemHealth: {
    status: string;
    databaseConnected: boolean;
  };
}

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [overviewData, setOverviewData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const { user } = useAuth();

  // Load overview data
  const loadOverviewData = useCallback(async () => {
    try {
      setError("");
      const response = await adminService.getSystemOverview();

      // Cast to access the actual response structure
      const responseData = response as any;

      if (responseData.success && responseData.overview) {
        const overview = responseData.overview;
        setOverviewData({
          userStatistics: overview.userStatistics,
          systemMetrics: overview.systemMetrics,
          systemHealth: overview.systemHealth,
        });
      } else {
        setError("Failed to load overview data");
      }
    } catch (err) {
      console.error("Error loading overview:", err);
      setError("Error loading dashboard data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Load data when component mounts or when switching to overview tab
    if (activeTab === "overview") {
      loadOverviewData();
    }
  }, [activeTab, loadOverviewData]);

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        if (loading && !overviewData) {
          return (
            <div className="tab-content">
              <div style={{ textAlign: "center", padding: "2rem" }}>
                Loading dashboard data...
              </div>
            </div>
          );
        }

        if (error) {
          return (
            <div className="tab-content">
              <div
                style={{
                  padding: "1rem",
                  background: "#f8d7da",
                  color: "#721c24",
                  borderRadius: "4px",
                  marginBottom: "1rem",
                }}
              >
                {error}
              </div>
            </div>
          );
        }

        if (!overviewData) {
          return (
            <div className="tab-content">
              <div style={{ textAlign: "center", padding: "2rem" }}>
                No data available
              </div>
            </div>
          );
        }

        return (
          <div className="tab-content">
            <h3>System Overview</h3>
            <div className="overview-grid">
              <div className="overview-card">
                <h4>Total Users</h4>
                <p>{overviewData.userStatistics.total} Users</p>
                <small>
                  {overviewData.userStatistics.students} Students,{" "}
                  {overviewData.userStatistics.faculty} Faculty,{" "}
                  {overviewData.userStatistics.admins} Admins
                </small>
              </div>
              <div className="overview-card">
                <h4>Active Programs</h4>
                <p>{overviewData.systemMetrics.totalPrograms} Programs</p>
                <small>2 Majors, 2 Minors</small>
              </div>
              <div className="overview-card">
                <h4>Pending Approvals</h4>
                <p>{overviewData.systemMetrics.pendingApprovals} Requests</p>
                <small>Across all faculty</small>
              </div>
              <div className="overview-card">
                <h4>System Health</h4>
                <p>
                  {overviewData.systemHealth.databaseConnected
                    ? "Operational"
                    : "Warning"}
                </p>
                <small>
                  {overviewData.systemHealth.databaseConnected
                    ? "All services running"
                    : "Check system status"}
                </small>
              </div>
            </div>

            <div className="system-stats">
              <h4>System Metrics</h4>
              <div className="stats-grid">
                <div className="stat-item">
                  <span className="stat-label">Total Courses:</span>
                  <span className="stat-value">
                    {overviewData.systemMetrics.totalCourses}
                  </span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Total Approvals:</span>
                  <span className="stat-value">
                    {overviewData.systemMetrics.totalApprovals}
                  </span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Pending Approvals:</span>
                  <span className="stat-value">
                    {overviewData.systemMetrics.pendingApprovals}
                  </span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Total Programs:</span>
                  <span className="stat-value">
                    {overviewData.systemMetrics.totalPrograms}
                  </span>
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
