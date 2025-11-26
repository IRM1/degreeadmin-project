// src/pages/faculty/FacultyDashboard.tsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import facultyService, {
  FacultyAdvisee,
  PendingApproval,
  CoopRequest,
} from "../../services/facultyService";
import { testFacultyEndpoints } from "../../utils/testFacultyAPI";
import { debugFacultyAPI } from "../../utils/debugFacultyAPI";
import { AdviseeProfile } from "../../components/faculty/AdviseeProfile";
import { ApprovalQueue } from "../../components/faculty/ApprovalQueue";
import { ApprovalHistory } from "../../components/faculty/ApprovalHistory";
import { ScheduleReview } from "../../components/faculty/ScheduleReview";
import { CoopManagement } from "../../components/faculty/CoopManagement";
import { CommunicationDashboard } from "../../components/faculty/CommunicationDashboard";
import { ProgramCourseEditor } from "../../components/faculty/ProgramCourseEditor";
import { NotificationBadge } from "../../components/common/NotificationBadge";
import "./FacultyDashboard.css";

type TabType =
  | "overview"
  | "advisees"
  | "approvals"
  | "schedules"
  | "communication"
  | "history"
  | "coop"
  | "programs";

const FacultyDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [loading, setLoading] = useState(true);
  const [advisees, setAdvisees] = useState<FacultyAdvisee[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<PendingApproval[]>(
    []
  );
  const [coopRequests, setCoopRequests] = useState<CoopRequest[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const [selectedAdviseeForProfile, setSelectedAdviseeForProfile] =
    useState<FacultyAdvisee | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const adviseesResponse = await facultyService.getAdvisees();
      const approvalsResponse = await facultyService.getPendingApprovals();
      const coopResponse = await facultyService.getCoopRequests();

      // Handle advisees - your backend returns { success: true, advisees: [...] }
      if (adviseesResponse.success && adviseesResponse.advisees) {
        setAdvisees(adviseesResponse.advisees);
      }

      // Handle approvals - your backend returns { success: true, pendingApprovals: [...] }
      if (approvalsResponse.success && approvalsResponse.pendingApprovals) {
        setPendingApprovals(approvalsResponse.pendingApprovals);
      }

      // Handle coop requests - your backend returns { success: true, coopRequests: [...] }
      if (coopResponse.success && coopResponse.coopRequests) {
        setCoopRequests(coopResponse.coopRequests);
      }
    } catch (err) {
      console.error("Error loading dashboard data:", err);
      setError("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadgeClass = (gpa?: number, status?: string) => {
    if (gpa && gpa >= 3.5) return "excellent";
    if (gpa && gpa >= 3.0) return "good";
    if (gpa && gpa < 3.0) return "warning";
    return "good";
  };

  const renderTabContent = () => {
    if (loading) {
      return (
        <div className="tab-content">
          <div style={{ textAlign: "center", padding: "40px" }}>
            Loading dashboard data...
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="tab-content">
          <div style={{ textAlign: "center", padding: "40px", color: "red" }}>
            Error: {error}
            <br />
            <button
              onClick={loadDashboardData}
              className="btn btn-outline"
              style={{ marginTop: "10px" }}
            >
              Retry
            </button>
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case "overview":
        return (
          <div className="tab-content">
            <h3>Faculty Overview</h3>
            <div className="overview-grid">
              <div className="overview-card">
                <h4>My Advisees</h4>
                <p>{advisees.length} Students</p>
                <small>Active academic advisements</small>
              </div>
              <div className="overview-card">
                <h4>Pending Approvals</h4>
                <p>{pendingApprovals.length} Requests</p>
                <small>Program changes and co-op requests</small>
              </div>
              <div className="overview-card">
                <h4>Co-op Requests</h4>
                <p>{coopRequests.length} Pending</p>
                <small>Co-op applications to review</small>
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
                {pendingApprovals.slice(0, 3).map((approval) => (
                  <div key={approval.id} className="activity-item">
                    <div className="activity-info">
                      <strong>
                        {approval.student.firstName} {approval.student.lastName}
                      </strong>{" "}
                      submitted {approval.type.replace("_", " ")}
                    </div>
                    <div className="activity-time">
                      {formatDate(approval.createdAt || approval.submittedAt)}
                    </div>
                  </div>
                ))}
                {pendingApprovals.length === 0 && (
                  <div className="activity-item">
                    <div className="activity-info">No recent activity</div>
                  </div>
                )}
              </div>
            </div>

            {/* Temporary API Test Section */}
            <div
              className="api-test-section"
              style={{
                marginTop: "20px",
                padding: "15px",
                // border: "1px dashed #ccc",
                borderRadius: "4px",
                  background: "#ffffff"
              }}
            >
              <h4>API Testing (Temporary)</h4>
              <button
                onClick={testFacultyEndpoints}
                className="btn btn-outline"
                style={{ marginRight: "10px", backgroundColor: "#007BFF", color: "black" }}
              >
                Test Faculty API
              </button>
              <button
                  onClick={loadDashboardData}
                  className="btn btn-outline"
                  style={{ marginRight: "10px", backgroundColor: "#007BFF", color: "black" }}
              >
                Reload Data
              </button>
              <button
                onClick={debugFacultyAPI}
                className="btn btn-outline"
                style={{ marginRight: "10px", backgroundColor: "#007BFF", color: "black" }}
              >
                Debug API Structure
              </button>
              <small
                style={{ color: "#666", display: "block", marginTop: "5px" }}
              >
                Check browser console for results
              </small>
            </div>
          </div>
        );

      case "advisees":
        return (
          <div className="tab-content">
            <h3>My Advisees ({advisees.length})</h3>
            <div className="advisees-grid">
              {advisees.map((advisee) => (
                <div key={advisee.id} className="advisee-card">
                  <div className="advisee-header">
                    <h4>
                      {advisee.firstName} {advisee.lastName}
                    </h4>
                    <span className="student-id">{advisee.username}</span>
                  </div>
                  <div className="advisee-details">
                    <p>
                      <strong>Programs:</strong>
                    </p>
                    <div className="programs-list">
                      {advisee.programs.map((program) => (
                        <span
                          key={program.id}
                          className={`program-badge ${program.type}`}
                        >
                          {program.code}
                        </span>
                      ))}
                    </div>
                    {advisee.academicInfo && (
                      <>
                        <p>
                          <strong>Credits:</strong>{" "}
                          {advisee.academicInfo.completedCredits || 0} /{" "}
                          {advisee.academicInfo.totalCredits || "N/A"}
                        </p>
                        <p>
                          <strong>GPA:</strong>{" "}
                          {advisee.academicInfo.gpa?.toFixed(2) || "N/A"}
                        </p>
                        <p>
                          <strong>Expected Graduation:</strong>{" "}
                          {advisee.academicInfo.expectedGraduation || "TBD"}
                        </p>
                      </>
                    )}
                  </div>
                  <div className="advisee-status">
                    <span
                      className={`status-badge ${getStatusBadgeClass(
                        advisee.academicInfo?.gpa,
                        advisee.academicInfo?.status
                      )}`}
                    >
                      {advisee.academicInfo?.status || "Good Standing"}
                    </span>
                  </div>
                  <div className="advisee-actions">
                    <button
                      className="btn btn-sm"
                      onClick={() => setSelectedAdviseeForProfile(advisee)}
                    >
                      View Profile
                    </button>
                    <button className="btn btn-sm">View Schedule</button>
                    <button className="btn btn-sm btn-outline">
                      Send Message
                    </button>
                  </div>
                </div>
              ))}
              {advisees.length === 0 && (
                <div className="no-advisees">
                  <p>No advisees assigned to you.</p>
                  <p>
                    Contact your department administrator for advisee
                    assignments.
                  </p>
                </div>
              )}
            </div>

            {/* Advisee Profile Modal */}
            {selectedAdviseeForProfile && (
              <AdviseeProfile
                advisee={selectedAdviseeForProfile}
                allAdvisees={advisees}
                onSelectAdvisee={setSelectedAdviseeForProfile}
                onClose={() => setSelectedAdviseeForProfile(null)}
              />
            )}
          </div>
        );

      case "approvals":
        return (
          <div className="tab-content">
            <ApprovalQueue refreshTrigger={Date.now()} />
          </div>
        );

      case "schedules":
        return (
          <div className="tab-content">
            <ScheduleReview />
          </div>
        );

      case "communication":
        return (
          <div className="tab-content">
            <CommunicationDashboard />
          </div>
        );

      case "history":
        return (
          <div className="tab-content">
            <ApprovalHistory />
          </div>
        );

      case "coop":
        return (
          <div className="tab-content">
            <CoopManagement />
          </div>
        );

      case "programs":
        return (
          <div className="tab-content">
            <ProgramCourseEditor />
          </div>
        );

      default:
        return <div>Content not found</div>;
    }
  };
  return (
    <div className="faculty-dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <div>
            <h1>Faculty Dashboard</h1>
            <p>Welcome back, Dr. {user?.lastName}!</p>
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
          className={`tab-button ${activeTab === "advisees" ? "active" : ""}`}
          onClick={() => setActiveTab("advisees")}
        >
          My Advisees ({advisees.length})
        </button>
        <button
          className={`tab-button ${activeTab === "approvals" ? "active" : ""}`}
          onClick={() => setActiveTab("approvals")}
        >
          Approvals ({pendingApprovals.length})
        </button>
        <button
          className={`tab-button ${activeTab === "schedules" ? "active" : ""}`}
          onClick={() => setActiveTab("schedules")}
        >
          Schedule Review
        </button>
        <button
          className={`tab-button ${
            activeTab === "communication" ? "active" : ""
          }`}
          onClick={() => setActiveTab("communication")}
        >
          Communication
        </button>
        <button
          className={`tab-button ${activeTab === "history" ? "active" : ""}`}
          onClick={() => setActiveTab("history")}
        >
          History
        </button>
        <button
          className={`tab-button ${activeTab === "coop" ? "active" : ""}`}
          onClick={() => setActiveTab("coop")}
        >
          Co-op ({coopRequests.length})
        </button>
        <button
          className={`tab-button ${activeTab === "programs" ? "active" : ""}`}
          onClick={() => setActiveTab("programs")}
        >
          Programs
        </button>
      </div>

      <div className="dashboard-content">{renderTabContent()}</div>
    </div>
  );
};

export default FacultyDashboard;
