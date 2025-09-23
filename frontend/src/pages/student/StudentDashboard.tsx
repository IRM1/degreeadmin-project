// src/pages/student/StudentDashboard.tsx
import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import "./StudentDashboard.css";
import ApiConnectionTest from "../../components/common/ApiConnectionTest";

type TabType = "overview" | "programs" | "schedule" | "coop";

const StudentDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const { user } = useAuth();

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="tab-content">
            <h3>Academic Overview</h3>
            <div className="overview-grid">
              <div className="overview-card">
                <h4>Current Programs</h4>
                <p>1 Major, 1 Minor</p>
                <small>Computer Science (BSCS), Mathematics Minor</small>
              </div>
              <div className="overview-card">
                <h4>Academic Progress</h4>
                <p>45 / 120 Credits</p>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: "37.5%" }}
                  ></div>
                </div>
              </div>
              <div className="overview-card">
                <h4>Current Semester</h4>
                <p>Fall 2025</p>
                <small>4 courses, 14 credits</small>
              </div>
              <div className="overview-card">
                <h4>Expected Graduation</h4>
                <p>Spring 2027</p>
                <small>On track</small>
              </div>
            </div>

            {/* Add API Connection Test */}
            <ApiConnectionTest />
          </div>
        );

      case "programs":
        return (
          <div className="tab-content">
            <h3>My Programs</h3>
            <div className="programs-section">
              <div className="program-card major">
                <div className="program-header">
                  <h4>Computer Science (BSCS)</h4>
                  <span className="program-type">Major</span>
                </div>
                <p>Credits: 45 / 120 completed</p>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: "37.5%" }}
                  ></div>
                </div>
                <div className="program-actions">
                  <button className="btn btn-sm">View Requirements</button>
                  <button className="btn btn-sm btn-outline">
                    Request Change
                  </button>
                </div>
              </div>

              <div className="program-card minor">
                <div className="program-header">
                  <h4>Mathematics Minor</h4>
                  <span className="program-type">Minor</span>
                </div>
                <p>Credits: 6 / 18 completed</p>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: "33%" }}></div>
                </div>
                <div className="program-actions">
                  <button className="btn btn-sm">View Requirements</button>
                  <button className="btn btn-sm btn-outline">
                    Request Change
                  </button>
                </div>
              </div>
            </div>

            <div className="add-program">
              <h4>Add Program</h4>
              <p>
                You can add additional majors or minors to your degree plan.
              </p>
              <button className="btn btn-primary">Add Major/Minor</button>
            </div>
          </div>
        );

      case "schedule":
        return (
          <div className="tab-content">
            <h3>Academic Schedule</h3>
            <div className="schedule-controls">
              <select className="form-select">
                <option>Fall 2025</option>
                <option>Spring 2026</option>
                <option>Fall 2026</option>
              </select>
              <button className="btn btn-primary">Add Course</button>
            </div>

            <div className="schedule-grid">
              <div className="course-card">
                <div className="course-header">
                  <h4>CS3100 - Data Structures</h4>
                  <span className="credits">4 credits</span>
                </div>
                <p>Prerequisites: CS1181</p>
                <div className="course-status enrolled">Enrolled</div>
              </div>

              <div className="course-card">
                <div className="course-header">
                  <h4>MTH2530 - Calculus II</h4>
                  <span className="credits">4 credits</span>
                </div>
                <p>Prerequisites: MTH2300</p>
                <div className="course-status planned">Planned</div>
              </div>

              <div className="course-card">
                <div className="course-header">
                  <h4>ENG3000 - Technical Writing</h4>
                  <span className="credits">3 credits</span>
                </div>
                <p>No prerequisites</p>
                <div className="course-status enrolled">Enrolled</div>
              </div>
            </div>

            <div className="semester-summary">
              <p>
                <strong>Total Credits:</strong> 11
              </p>
              <p>
                <strong>Status:</strong> Under full-time load (12+ recommended)
              </p>
            </div>
          </div>
        );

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
          className={`tab-button ${activeTab === "schedule" ? "active" : ""}`}
          onClick={() => setActiveTab("schedule")}
        >
          Schedule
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
