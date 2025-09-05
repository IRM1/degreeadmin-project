import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import ApiService from "../services/api";

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await ApiService.getAdminDashboard();
      setDashboardData(data);
    } catch (error) {
      console.error("Failed to load admin data:", error);
      setError("Failed to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              border: "4px solid #f3f3f3",
              borderTop: "4px solid #007bff",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              margin: "0 auto 1rem",
            }}
          ></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#f8f9fa" }}>
      {/* Header */}
      <header
        style={{
          backgroundColor: "white",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          padding: "1rem 0",
        }}
      >
        <div
          className="container flex"
          style={{ justifyContent: "space-between", alignItems: "center" }}
        >
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: "bold", margin: 0 }}>
              DegreeAdmin
            </h1>
            <p style={{ margin: 0, color: "#666", fontSize: "0.9rem" }}>
              Administrator Portal
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <span style={{ fontSize: "0.9rem" }}>
              Welcome,{" "}
              <strong>
                {user?.firstName} {user?.lastName}
              </strong>
            </span>
            <button onClick={handleLogout} className="btn btn-secondary">
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container" style={{ padding: "2rem 0" }}>
        {error && (
          <div className="alert alert-error" style={{ marginBottom: "2rem" }}>
            {error}
            <button
              onClick={loadAdminData}
              style={{
                marginLeft: "1rem",
                padding: "0.25rem 0.5rem",
                fontSize: "0.8rem",
              }}
              className="btn btn-primary"
            >
              Retry
            </button>
          </div>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
            gap: "2rem",
          }}
        >
          {/* User Management Card */}
          <div
            style={{
              backgroundColor: "white",
              padding: "1.5rem",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            <h2
              style={{
                fontSize: "1.25rem",
                fontWeight: "600",
                marginBottom: "1rem",
                borderBottom: "2px solid #dc3545",
                paddingBottom: "0.5rem",
              }}
            >
              User Management
            </h2>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.75rem",
              }}
            >
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Create New User Account
              </button>
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Manage Student Accounts
              </button>
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Manage Faculty Accounts
              </button>
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Update Passwords
              </button>
              <button
                className="btn btn-secondary"
                style={{ textAlign: "left" }}
              >
                Deactivate Accounts
              </button>
            </div>
          </div>

          {/* Assignment Management Card */}
          <div
            style={{
              backgroundColor: "white",
              padding: "1.5rem",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            <h2
              style={{
                fontSize: "1.25rem",
                fontWeight: "600",
                marginBottom: "1rem",
                borderBottom: "2px solid #28a745",
                paddingBottom: "0.5rem",
              }}
            >
              Student-Faculty Assignments
            </h2>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.75rem",
              }}
            >
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Assign Students to Faculty
              </button>
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Reassign Student Advisors
              </button>
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                View Current Assignments
              </button>
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Faculty Workload Report
              </button>
              <button
                className="btn btn-secondary"
                style={{ textAlign: "left" }}
              >
                Remove Assignments
              </button>
            </div>
          </div>

          {/* System Monitoring Card */}
          <div
            style={{
              backgroundColor: "white",
              padding: "1.5rem",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            <h2
              style={{
                fontSize: "1.25rem",
                fontWeight: "600",
                marginBottom: "1rem",
                borderBottom: "2px solid #007bff",
                paddingBottom: "0.5rem",
              }}
            >
              System Monitoring
            </h2>
            <div style={{ marginBottom: "1rem" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "0.5rem",
                }}
              >
                <span>Active Users:</span>
                <strong>10</strong>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "0.5rem",
                }}
              >
                <span>Students:</span>
                <strong>5</strong>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "0.5rem",
                }}
              >
                <span>Faculty:</span>
                <strong>3</strong>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "0.5rem",
                }}
              >
                <span>Administrators:</span>
                <strong>2</strong>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
              }}
            >
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                System Health Report
              </button>
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                User Activity Logs
              </button>
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Database Backup
              </button>
            </div>
          </div>

          {/* Reports Card */}
          <div
            style={{
              backgroundColor: "white",
              padding: "1.5rem",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            <h2
              style={{
                fontSize: "1.25rem",
                fontWeight: "600",
                marginBottom: "1rem",
                borderBottom: "2px solid #ffc107",
                paddingBottom: "0.5rem",
              }}
            >
              Reports & Analytics
            </h2>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.75rem",
              }}
            >
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                User Registration Report
              </button>
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Program Enrollment Report
              </button>
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Approval Workflow Report
              </button>
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                System Usage Analytics
              </button>
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Export Data
              </button>
            </div>
          </div>

          {/* System Status Card */}
          <div
            style={{
              backgroundColor: "white",
              padding: "1.5rem",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            <h2
              style={{
                fontSize: "1.25rem",
                fontWeight: "600",
                marginBottom: "1rem",
                borderBottom: "2px solid #17a2b8",
                paddingBottom: "0.5rem",
              }}
            >
              System Status
            </h2>
            <div
              className="alert alert-success"
              style={{ marginBottom: "1rem" }}
            >
              <strong>System Online:</strong> All services operational
            </div>
            <div className="alert alert-info">
              <strong>Development Mode:</strong> Using mock data for frontend
              development.
            </div>
            <div style={{ fontSize: "0.85rem", color: "#666" }}>
              <div>User Type: {user?.role}</div>
              <div>Database: Connected</div>
              <div>Session: Active</div>
              <div>Data Source: Mock API</div>
            </div>
          </div>

          {/* Quick Settings Card */}
          <div
            style={{
              backgroundColor: "white",
              padding: "1.5rem",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            <h2
              style={{
                fontSize: "1.25rem",
                fontWeight: "600",
                marginBottom: "1rem",
                borderBottom: "2px solid #6f42c1",
                paddingBottom: "0.5rem",
              }}
            >
              Quick Settings
            </h2>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.75rem",
              }}
            >
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                System Configuration
              </button>
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Course Data Management
              </button>
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Program Requirements
              </button>
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Notification Settings
              </button>
              <button
                className="btn btn-secondary"
                style={{ textAlign: "left" }}
              >
                System Maintenance
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
