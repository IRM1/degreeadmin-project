import React from "react";
import { useAuth } from "../contexts/AuthContext";

const StudentNavigation = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const navigationItems = [
    { id: "overview", label: "Overview", icon: "🏠" },
    { id: "programs", label: "My Programs", icon: "📚" },
    { id: "schedule", label: "Schedule", icon: "📅" },
    { id: "approvals", label: "Approvals", icon: "✅" },
    { id: "planning", label: "Degree Planning", icon: "🎯" },
    { id: "courses", label: "Course Catalog", icon: "📖" },
  ];

  return (
    <>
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
              Student Portal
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

      {/* Navigation Tabs */}
      <nav
        style={{ backgroundColor: "white", borderBottom: "1px solid #dee2e6" }}
      >
        <div className="container">
          <div
            style={{
              display: "flex",
              gap: "2rem",
              padding: "1rem 0",
              overflowX: "auto",
            }}
          >
            {navigationItems.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: "0.5rem 1rem",
                  border: "none",
                  backgroundColor: "transparent",
                  borderBottom:
                    activeTab === tab.id
                      ? "2px solid #007bff"
                      : "2px solid transparent",
                  color: activeTab === tab.id ? "#007bff" : "#666",
                  fontWeight: activeTab === tab.id ? "600" : "normal",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  whiteSpace: "nowrap",
                  transition: "all 0.2s ease",
                }}
                onMouseOver={(e) => {
                  if (activeTab !== tab.id) {
                    e.target.style.color = "#007bff";
                  }
                }}
                onMouseOut={(e) => {
                  if (activeTab !== tab.id) {
                    e.target.style.color = "#666";
                  }
                }}
              >
                <span style={{ fontSize: "1rem" }}>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>
    </>
  );
};

export default StudentNavigation;
