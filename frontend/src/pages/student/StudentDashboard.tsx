// src/pages/student/StudentDashboard.tsx
import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import "./StudentDashboard.css";
import ProgramManagement from "../../components/student/ProgramManagement";
import CourseCatalog from "../../components/student/CourseCatalog";
import SchedulePlanner from "../../components/student/SchedulePlanner";
import GraduationTimeline from "../../components/student/GraduationTimeline";
import ApiConnectionTest from "../../components/common/ApiConnectionTest";

type TabType =
  | "overview"
  | "programs"
  | "courses"
  | "schedule"
  | "timeline"
  | "coop";

const StudentDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const { user } = useAuth();

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="overview-content">
            <div className="overview-grid">
              <div className="overview-card">
                <h4>Welcome, {user?.firstName}!</h4>
                <p>Here's your academic overview</p>
              </div>
              <div className="overview-card">
                <h4>Current Programs</h4>
                <p>Loading program information...</p>
                <button
                  className="card-action-btn"
                  onClick={() => setActiveTab("programs")}
                >
                  Manage Programs
                </button>
              </div>
              {/* Remove hardcoded program counts */}
            </div>

            {/* Add API Connection Test */}
            <ApiConnectionTest />
          </div>
        );

      case "programs":
        return <ProgramManagement />;

      case "courses":
        return <CourseCatalog />;

      case "schedule":
        return <SchedulePlanner />;

      case "timeline":
        return <GraduationTimeline />;

      case "coop":
        return (
          <div className="tab-content">
            <h3>Co-op Status</h3>
            <div className="coop-overview">
              <div className="coop-status-card">
                <h4>Current Status</h4>
                <p className="status-badge eligible">Eligible for Co-op</p>
                <small>Minimum GPA and credit requirements met</small>
              </div>
            </div>

            <div className="coop-timeline">
              <h4>Co-op Timeline Options</h4>
              <div className="timeline-option">
                <h5>Spring 2026 Co-op</h5>
                <p>6-month position</p>
                <p>
                  <strong>Impact:</strong> Delays graduation by 1 semester to
                  Fall 2027
                </p>
                <button className="btn btn-outline">Request Approval</button>
              </div>

              <div className="timeline-option">
                <h5>Fall 2026 Co-op</h5>
                <p>6-month position</p>
                <p>
                  <strong>Impact:</strong> Delays graduation by 1 semester to
                  Spring 2028
                </p>
                <button className="btn btn-outline">Request Approval</button>
              </div>
            </div>

            <div className="coop-history">
              <h4>Co-op History</h4>
              <p className="empty-state">No previous co-op experiences</p>
            </div>
          </div>
        );

      default:
        return <div>Content not found</div>;
    }
  };

  return (
    <div className="student-dashboard">
      <div className="dashboard-header">
        <h1>Student Dashboard</h1>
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
          className={`tab-button ${activeTab === "programs" ? "active" : ""}`}
          onClick={() => setActiveTab("programs")}
        >
          My Programs
        </button>
        <button
          className={`tab-button ${activeTab === "courses" ? "active" : ""}`}
          onClick={() => setActiveTab("courses")}
        >
          Courses
        </button>
        <button
          className={`tab-button ${activeTab === "schedule" ? "active" : ""}`}
          onClick={() => setActiveTab("schedule")}
        >
          Schedule
        </button>
        <button
          className={`tab-button ${activeTab === "timeline" ? "active" : ""}`}
          onClick={() => setActiveTab("timeline")}
        >
          Timeline
        </button>
        <button
          className={`tab-button ${activeTab === "coop" ? "active" : ""}`}
          onClick={() => setActiveTab("coop")}
        >
          Co-op
        </button>
      </div>

      <div className="dashboard-content">{renderTabContent()}</div>
    </div>
  );
};

export default StudentDashboard;
