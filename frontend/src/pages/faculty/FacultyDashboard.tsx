// src/pages/faculty/FacultyDashboard.tsx
import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import "./FacultyDashboard.css";

type TabType = "overview" | "advisees" | "approvals" | "coop";

const FacultyDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const { user } = useAuth();

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="tab-content">
            <h3>Faculty Overview</h3>
            <div className="overview-grid">
              <div className="overview-card">
                <h4>My Advisees</h4>
                <p>3 Students</p>
                <small>Active academic advisements</small>
              </div>
              <div className="overview-card">
                <h4>Pending Approvals</h4>
                <p>2 Requests</p>
                <small>Program changes and co-op requests</small>
              </div>
              <div className="overview-card">
                <h4>Recent Activity</h4>
                <p>5 Actions</p>
                <small>Last 7 days</small>
              </div>
              <div className="overview-card">
                <h4>Semester Status</h4>
                <p>Fall 2025</p>
                <small>Active advising period</small>
              </div>
            </div>

            <div className="recent-activity">
              <h4>Recent Activity</h4>
              <div className="activity-list">
                <div className="activity-item">
                  <div className="activity-info">
                    <strong>Alice Johnson</strong> requested to add Mathematics
                    Minor
                  </div>
                  <div className="activity-time">2 hours ago</div>
                </div>
                <div className="activity-item">
                  <div className="activity-info">
                    <strong>Bob Smith</strong> submitted co-op request for
                    Spring 2026
                  </div>
                  <div className="activity-time">1 day ago</div>
                </div>
                <div className="activity-item">
                  <div className="activity-info">
                    <strong>Carol Davis</strong> schedule updated for Fall 2025
                  </div>
                  <div className="activity-time">3 days ago</div>
                </div>
              </div>
            </div>
          </div>
        );

      case "advisees":
        return (
          <div className="tab-content">
            <h3>My Advisees</h3>
            <div className="advisees-grid">
              <div className="advisee-card">
                <div className="advisee-header">
                  <h4>Alice Johnson</h4>
                  <span className="student-id">mydegree</span>
                </div>
                <div className="advisee-details">
                  <p>
                    <strong>Program:</strong> Computer Science (BSCS)
                  </p>
                  <p>
                    <strong>Credits:</strong> 45 / 120
                  </p>
                  <p>
                    <strong>GPA:</strong> 3.4
                  </p>
                  <p>
                    <strong>Expected Graduation:</strong> Spring 2027
                  </p>
                </div>
                <div className="advisee-status">
                  <span className="status-badge good">On Track</span>
                </div>
                <div className="advisee-actions">
                  <button className="btn btn-sm">View Schedule</button>
                  <button className="btn btn-sm btn-outline">
                    Send Message
                  </button>
                </div>
              </div>

              <div className="advisee-card">
                <div className="advisee-header">
                  <h4>Bob Smith</h4>
                  <span className="student-id">planacad</span>
                </div>
                <div className="advisee-details">
                  <p>
                    <strong>Program:</strong> BSCS + Math Minor
                  </p>
                  <p>
                    <strong>Credits:</strong> 60 / 138
                  </p>
                  <p>
                    <strong>GPA:</strong> 3.7
                  </p>
                  <p>
                    <strong>Expected Graduation:</strong> Fall 2026
                  </p>
                </div>
                <div className="advisee-status">
                  <span className="status-badge excellent">Excellent</span>
                </div>
                <div className="advisee-actions">
                  <button className="btn btn-sm">View Schedule</button>
                  <button className="btn btn-sm btn-outline">
                    Send Message
                  </button>
                </div>
              </div>

              <div className="advisee-card">
                <div className="advisee-header">
                  <h4>Carol Davis</h4>
                  <span className="student-id">schdlman</span>
                </div>
                <div className="advisee-details">
                  <p>
                    <strong>Program:</strong> BSCS + 2 Minors
                  </p>
                  <p>
                    <strong>Credits:</strong> 30 / 156
                  </p>
                  <p>
                    <strong>GPA:</strong> 3.2
                  </p>
                  <p>
                    <strong>Expected Graduation:</strong> Spring 2028
                  </p>
                </div>
                <div className="advisee-status">
                  <span className="status-badge warning">Needs Attention</span>
                </div>
                <div className="advisee-actions">
                  <button className="btn btn-sm">View Schedule</button>
                  <button className="btn btn-sm btn-outline">
                    Send Message
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case "approvals":
        return (
          <div className="tab-content">
            <h3>Pending Approvals</h3>
            <div className="approvals-list">
              <div className="approval-item">
                <div className="approval-header">
                  <div className="approval-info">
                    <h4>Program Change Request</h4>
                    <p>
                      <strong>Student:</strong> Alice Johnson (mydegree)
                    </p>
                  </div>
                  <div className="approval-type program-change">
                    Program Change
                  </div>
                </div>
                <div className="approval-details">
                  <p>
                    <strong>Request:</strong> Add Mathematics Minor
                  </p>
                  <p>
                    <strong>Reason:</strong> Interested in pursuing graduate
                    studies in applied mathematics
                  </p>
                  <p>
                    <strong>Impact:</strong> +18 credits, graduation delay by 1
                    semester
                  </p>
                  <p>
                    <strong>Submitted:</strong> 2 hours ago
                  </p>
                </div>
                <div className="approval-actions">
                  <button className="btn btn-success">Approve</button>
                  <button className="btn btn-danger">Deny</button>
                  <button className="btn btn-outline">Request More Info</button>
                </div>
              </div>

              <div className="approval-item">
                <div className="approval-header">
                  <div className="approval-info">
                    <h4>Co-op Request</h4>
                    <p>
                      <strong>Student:</strong> Bob Smith (planacad)
                    </p>
                  </div>
                  <div className="approval-type coop-request">
                    Co-op Request
                  </div>
                </div>
                <div className="approval-details">
                  <p>
                    <strong>Position:</strong> Software Development Intern at
                    Tech Corp
                  </p>
                  <p>
                    <strong>Duration:</strong> Spring 2026 (6 months)
                  </p>
                  <p>
                    <strong>Impact:</strong> Graduation delay by 1 semester to
                    Spring 2027
                  </p>
                  <p>
                    <strong>GPA Requirement:</strong> Met (3.7 GPA)
                  </p>
                  <p>
                    <strong>Submitted:</strong> 1 day ago
                  </p>
                </div>
                <div className="approval-actions">
                  <button className="btn btn-success">Approve</button>
                  <button className="btn btn-danger">Deny</button>
                  <button className="btn btn-outline">Request More Info</button>
                </div>
              </div>
            </div>

            <div className="approval-history">
              <h4>Recent Approvals</h4>
              <div className="history-list">
                <div className="history-item approved">
                  <span className="history-status">Approved</span>
                  <span>Carol Davis - Schedule Change</span>
                  <span className="history-date">3 days ago</span>
                </div>
                <div className="history-item denied">
                  <span className="history-status">Denied</span>
                  <span>David Wilson - Second Major Addition</span>
                  <span className="history-date">1 week ago</span>
                </div>
              </div>
            </div>
          </div>
        );

      case "coop":
        return (
          <div className="tab-content">
            <h3>Co-op Management</h3>
            <div className="coop-summary">
              <div className="summary-card">
                <h4>Active Co-ops</h4>
                <p>0 Students</p>
              </div>
              <div className="summary-card">
                <h4>Pending Requests</h4>
                <p>1 Request</p>
              </div>
              <div className="summary-card">
                <h4>Completed Co-ops</h4>
                <p>2 Students</p>
              </div>
            </div>

            <div className="coop-timeline">
              <h4>Co-op Timeline</h4>
              <div className="timeline">
                <div className="timeline-item">
                  <div className="timeline-marker pending"></div>
                  <div className="timeline-content">
                    <h5>Spring 2026</h5>
                    <p>Bob Smith - Pending approval</p>
                    <small>Software Development Intern</small>
                  </div>
                </div>
                <div className="timeline-item">
                  <div className="timeline-marker completed"></div>
                  <div className="timeline-content">
                    <h5>Fall 2025</h5>
                    <p>No scheduled co-ops</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return <div>Content not found</div>;
    }
  };

  return (
    <div className="faculty-dashboard">
      <div className="dashboard-header">
        <h1>Faculty Dashboard</h1>
        <p>Welcome back, Dr. {user?.lastName}!</p>
      </div>

      <div className="dashboard-tabs">
        <button
          className={`tab-button ${activeTab === "overview" ? "active" : ""}`}
          onClick={() => setActiveTab("overview")}
        >
          Overview
        </button>
        <button
          className={`tab-button ${activeTab === "advisees" ? "active" : ""}`}
          onClick={() => setActiveTab("advisees")}
        >
          My Advisees
        </button>
        <button
          className={`tab-button ${activeTab === "approvals" ? "active" : ""}`}
          onClick={() => setActiveTab("approvals")}
        >
          Approvals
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

export default FacultyDashboard;
