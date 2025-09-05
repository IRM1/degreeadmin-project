import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import ApiService from "../services/api";

const FacultyDashboard = () => {
  const { user, logout } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadFacultyData();
  }, []);

  const loadFacultyData = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await ApiService.getFacultyDashboard();
      setDashboardData(data);
    } catch (error) {
      console.error("Failed to load faculty data:", error);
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
              Faculty Portal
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
              onClick={loadFacultyData}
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
          {/* Advisee List Card */}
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
              My Advisees
            </h2>
            {dashboardData?.advisees && dashboardData.advisees.length > 0 ? (
              <div>
                {dashboardData.advisees.map((student, index) => (
                  <div
                    key={index}
                    style={{
                      marginBottom: "1rem",
                      padding: "1rem",
                      backgroundColor: "#f8f9fa",
                      borderRadius: "4px",
                      border: "1px solid #e9ecef",
                    }}
                  >
                    <div style={{ fontWeight: "600", marginBottom: "0.5rem" }}>
                      {student.name}
                    </div>
                    <div style={{ fontSize: "0.9rem", color: "#666" }}>
                      Programs: {student.programs.join(", ")}
                    </div>
                    <div style={{ marginTop: "0.5rem" }}>
                      <button
                        className="btn btn-primary"
                        style={{
                          fontSize: "0.8rem",
                          padding: "0.25rem 0.5rem",
                        }}
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: "#666" }}>No advisees assigned</p>
            )}
          </div>

          {/* Pending Approvals Card */}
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
              Pending Approvals
            </h2>
            <div className="alert alert-info">
              No pending approval requests at this time.
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
              }}
            >
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Program Change Requests (0)
              </button>
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Co-op Requests (0)
              </button>
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Schedule Modifications (0)
              </button>
            </div>
          </div>

          {/* Faculty Tools Card */}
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
              Faculty Tools
            </h2>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.75rem",
              }}
            >
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Review Student Schedules
              </button>
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Approval History
              </button>
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Student Progress Reports
              </button>
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Advisory Meeting Notes
              </button>
              <button className="btn btn-primary" style={{ textAlign: "left" }}>
                Bulk Approval Actions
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

            <div className="alert alert-info">
              <strong>Development Mode:</strong> Using mock data for frontend
              development.
            </div>
            <div style={{ fontSize: "0.85rem", color: "#666" }}>
              <div>User Type: {user?.role}</div>
              <div>Advisees: {dashboardData?.advisees?.length || 0}</div>
              <div>Session: Active</div>
              <div>Data Source: Mock API</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default FacultyDashboard;
