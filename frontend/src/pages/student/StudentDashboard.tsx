// Replace your StudentDashboard.tsx with this working version

// src/pages/student/StudentDashboard.tsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import studentService from "../../services/studentService";
import "./StudentDashboard.css";
import "./StudentDashboard-Overview.css";
import ProgramManagement from "../../components/student/ProgramManagement";
import CourseCatalog from "../../components/student/CourseCatalog";
import SchedulePlanner from "../../components/student/SchedulePlanner";
import GraduationTimeline from "../../components/student/GraduationTimeline";
import { CoopRequestForm } from "../../components/student/CoopRequestForm";
import ApiConnectionTest from "../../components/common/ApiConnectionTest";
import { NotificationBadge } from "../../components/common/NotificationBadge";

type TabType =
  | "overview"
  | "programs"
  | "courses"
  | "schedule"
  | "timeline"
  | "coop";

interface StudentProgram {
  id: number;
  code: string;
  name: string;
  type: "major" | "minor";
  totalCredits: number;
  status?: string; // Make optional since service doesn't return this
  enrollmentDate?: string; // Make optional since service doesn't return this
}

interface ScheduleItem {
  id: number;
  semester: string;
  year: number;
  status: string;
  course: {
    id: number;
    code: string;
    name: string;
    credits: number;
  };
}

interface ApprovalRequest {
  id: number;
  type: string;
  status: string;
  requestData: any;
  createdAt: string;
  updatedAt: string;
}

const StudentDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const { user } = useAuth();

  // State for Overview data
  const [studentPrograms, setStudentPrograms] = useState<StudentProgram[]>([]);
  const [scheduleData, setScheduleData] = useState<ScheduleItem[]>([]);
  const [approvalRequests, setApprovalRequests] = useState<ApprovalRequest[]>(
    []
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load overview data when switching to overview tab
  useEffect(() => {
    if (activeTab === "overview") {
      loadOverviewData();
    }
  }, [activeTab]);

  const loadOverviewData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load programs
      const programsResponse = (await studentService.getPrograms()) as any;
      if (programsResponse.success && programsResponse.programs) {
        setStudentPrograms(programsResponse.programs as StudentProgram[]);
      }

      // Load schedule - parse the semesters array correctly
      const scheduleResponse = (await studentService.getSchedule()) as any;
      if (scheduleResponse.success && scheduleResponse.schedule) {
        // The API returns: { schedule: { semesters: [...] } }
        // Each semester has: { year, semester, courses: [...] }
        const semesters = scheduleResponse.schedule.semesters || [];

        // Flatten all courses from all semesters into a single array
        const flatSchedule: ScheduleItem[] = [];

        semesters.forEach((sem: any) => {
          if (sem.courses && Array.isArray(sem.courses)) {
            // Transform each course to match ScheduleItem interface
            sem.courses.forEach((course: any) => {
              flatSchedule.push({
                id: course.scheduleId,
                semester: sem.semester,
                year: sem.year,
                status: course.status,
                course: {
                  id: course.courseId,
                  code: course.code,
                  name: course.name,
                  credits: course.credits,
                },
              });
            });
          }
        });

        console.log("Flattened schedule data:", flatSchedule);
        console.log("Total schedule items:", flatSchedule.length);
        console.log(
          "Completed items:",
          flatSchedule.filter((item) => item.status === "completed").length
        );

        setScheduleData(flatSchedule);
      }

      // Load approval requests
      const approvalsResponse =
        (await studentService.getApprovalRequests()) as any;
      if (approvalsResponse.success && approvalsResponse.approvals) {
        setApprovalRequests(approvalsResponse.approvals);
      }
    } catch (error) {
      console.error("Error loading overview data:", error);
      setError("Failed to load overview data");
    } finally {
      setLoading(false);
    }
  };

  // Calculate statistics from the actual data
  const calculateStats = () => {
    const completedCredits = scheduleData
      .filter((item) => item.status === "completed")
      .reduce((sum, item) => sum + (item.course?.credits || 0), 0);

    const totalRequiredCredits = studentPrograms.reduce(
      (sum, program) => sum + program.totalCredits,
      0
    );

    const progressPercentage =
      totalRequiredCredits > 0
        ? Math.round((completedCredits / totalRequiredCredits) * 100)
        : 0;

    return {
      completedCredits,
      totalRequiredCredits,
      progressPercentage,
      completedCourses: scheduleData.filter(
        (item) => item.status === "completed"
      ).length,
      totalCourses: scheduleData.length,
    };
  };

    const progressCircleColors = () => {
        if (stats.progressPercentage < 25){
            return(
                <div
                    className="circle-progress-student"
                    style={{
                        background: `conic-gradient(#dc3545 ${
                            stats.progressPercentage * 3.6
                        }deg, #e0e0e0 0deg)`,
                    }}
                >
                    <span className="progress-text-student">
                        {stats.progressPercentage}%
                    </span>
                </div>
            );
        } else if(stats.progressPercentage < 50){
            return(
                <div
                    className="circle-progress-student"
                    style={{
                        background: `conic-gradient(#fd7e14 ${
                            stats.progressPercentage * 3.6
                        }deg, #e0e0e0 0deg)`,
                    }}
                >
                    <span className="progress-text-student">
                        {stats.progressPercentage}%
                    </span>
                </div>
            );
        } else if(stats.progressPercentage < 75){
            return (
                <div
                    className="circle-progress-student"
                    style={{
                        background: `conic-gradient(#ffc107 ${
                            stats.progressPercentage * 3.6
                        }deg, #e0e0e0 0deg)`,
                    }}
                >
                    <span className="progress-text-student">
                        {stats.progressPercentage}%
                    </span>
                </div>
            );
        }
        else {
            return (
                <div
                    className="circle-progress-student"
                    style={{
                        background: `conic-gradient(#4CAF50 ${
                            stats.progressPercentage * 3.6
                        }deg, #e0e0e0 0deg)`,
                    }}
                >
                    <span className="progress-text-student">
                        {stats.progressPercentage}%
                    </span>
                </div>
            );
        }
    };
    const progressBarColors = (percentage: number) => {
        if (percentage >= 75) return "#28a745";
        if (percentage >= 50) return "#ffc107";
        if (percentage >= 25) return "#fd7e14";
        return "#dc3545";
    };

  const stats = calculateStats();

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="overview-content">
            <div className="overview-grid">
              <div className="overview-card">
                <h4>Welcome, {user?.firstName}!</h4>
                <p>Here's your academic overview</p>
                <div className="user-info">
                  <div className="info-item">
                    <span>Username: {user?.username}</span>
                  </div>
                  <div className="info-item">
                    <span>Role: {user?.role}</span>
                  </div>
                </div>
              </div>

              <div className="overview-card">
                <h4>Current Programs</h4>
                {loading ? (
                  <p>Loading programs...</p>
                ) : error ? (
                  <p className="error-message">{error}</p>
                ) : studentPrograms.length > 0 ? (
                  <div className="programs-overview">
                    {studentPrograms.map((program) => (
                      <div key={program.id} className="program-item">
                        <div className="program-header">
                          <span className={`program-badge ${program.type}`}>
                            {program.type.toUpperCase()}
                          </span>
                          <span className="program-code">{program.code}</span>
                        </div>
                        <p className="program-name">{program.name}</p>
                        <div className="progress-section">
                          <div className="progress-info">
                            <span>Progress: {stats.progressPercentage}%</span>
                            <span>
                              {stats.completedCredits}/{program.totalCredits}{" "}
                              credits
                            </span>
                          </div>
                            <div className="progress-bar-student">
                                <div
                                    className="progress-fill-student"
                                    style={{
                                        background: progressBarColors(stats.progressPercentage),
                                        width: `${Math.min(
                                            stats.progressPercentage,
                                            100,
                                        )}%`,
                                    }}
                                ></div>
                            </div>
                        </div>
                      </div>
                    ))}
                    <div className="programs-summary">
                      <p>
                        <strong>Total Programs:</strong>{" "}
                        {studentPrograms.length}
                      </p>
                      <p>
                        <strong>Majors:</strong>{" "}
                        {
                          studentPrograms.filter((p) => p.type === "major")
                            .length
                        }
                      </p>
                      <p>
                        <strong>Minors:</strong>{" "}
                        {
                          studentPrograms.filter((p) => p.type === "minor")
                            .length
                        }
                      </p>
                    </div>
                  </div>
                ) : (
                  <p>No programs enrolled</p>
                )}
                <button
                  className="card-action-btn"
                  onClick={() => setActiveTab("programs")}
                >
                  Manage Programs
                </button>
              </div>

              <div className="overview-card">
                <h4>Academic Progress</h4>
                {loading ? (
                  <p>Loading progress...</p>
                ) : (
                  <div className="progress-overview">
                    <div className="overall-progress">
                      <div className="progress-circle">
                          {progressCircleColors()}
                      </div>
                      <p>Overall Degree Progress</p>
                    </div>
                    <div className="progress-details">
                      <div className="detail-item">
                        <span className="label">Total Credits:</span>
                        <span className="value">
                          {stats.completedCredits}/{stats.totalRequiredCredits}
                        </span>
                      </div>
                      <div className="detail-item">
                        <span className="label">Completed Courses:</span>
                        <span className="value">{stats.completedCourses}</span>
                      </div>
                      <div className="detail-item">
                        <span className="label">Total Courses:</span>
                        <span className="value">{stats.totalCourses}</span>
                      </div>
                      <div className="detail-item">
                        <span className="label">Est. Completion:</span>
                        <span className="value">
                          {stats.progressPercentage < 100
                            ? "Spring 2028"
                            : "Completed"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="overview-card">
                <h4>Recent Schedule</h4>
                {scheduleData.length > 0 ? (
                  <div className="schedule-overview">
                    {/* Group by most recent semesters */}
                    {Object.entries(
                      scheduleData
                        .sort(
                          (a, b) =>
                            b.year - a.year ||
                            (b.semester === "spring" ? 1 : -1)
                        )
                        .slice(0, 6) // Show last 6 courses
                        .reduce((acc: Record<string, ScheduleItem[]>, item) => {
                          const key = `${item.semester} ${item.year}`;
                          if (!acc[key]) acc[key] = [];
                          acc[key].push(item);
                          return acc;
                        }, {})
                    )
                      .slice(0, 2)
                      .map(([semester, courses]) => (
                        <div key={semester} className="semester-preview">
                          <h5>
                            {semester.charAt(0).toUpperCase() +
                              semester.slice(1)}
                          </h5>
                          <div className="course-list-preview">
                            {(courses as ScheduleItem[]).map((item) => (
                              <div key={item.id} className="course-item-small">
                                <span className="course-code">
                                  {item.course?.code || "Unknown"}
                                </span>
                                <span className={`status-badge ${item.status}`}>
                                  {item.status}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p>No scheduled courses found.</p>
                )}
                <button
                  className="card-action-btn"
                  onClick={() => setActiveTab("schedule")}
                >
                  Manage Schedule
                </button>
              </div>

              <div className="overview-card">
                <h4>Recent Activity</h4>
                {loading ? (
                  <p>Loading activity...</p>
                ) : approvalRequests.length > 0 ? (
                  <div className="activity-overview">
                    {approvalRequests.slice(0, 3).map((request) => (
                      <div key={request.id} className="activity-item">
                        <div className="activity-content">
                          <p className="activity-description">
                            {request.requestData?.action === "remove"
                              ? "Remove"
                              : "Add"}{" "}
                            {request.requestData?.programType}:{" "}
                            {request.requestData?.programCode}
                          </p>
                          <div className="activity-meta">
                            <span className={`status-badge ${request.status}`}>
                              {request.status}
                            </span>
                            <span className="activity-date">
                              {new Date(request.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                    <div className="activity-summary">
                      <p>
                        <strong>Total Requests:</strong>{" "}
                        {approvalRequests.length}
                      </p>
                      <p>
                        <strong>Recent:</strong> Program modifications
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="no-activity">
                    <p>No recent requests found.</p>
                    <small>
                      Program changes and co-op requests will appear here.
                    </small>
                  </div>
                )}
              </div>

              <div className="overview-card">
                <h4>Quick Actions</h4>
                <div className="quick-actions">
                  <button
                    className="action-button primary"
                    onClick={() => setActiveTab("programs")}
                  >
                    Request Program Change
                  </button>
                  <button
                    className="action-button secondary"
                    onClick={() => setActiveTab("schedule")}
                  >
                    Plan Schedule
                  </button>
                  <button
                    className="action-button secondary"
                    onClick={() => setActiveTab("timeline")}
                  >
                    Check Graduation
                  </button>
                </div>
              </div>
            </div>

            {/* Keep API Connection Test */}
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
            <CoopRequestForm
              onSuccess={() => {
                alert("Co-op request submitted! Your advisor will review it.");
                setActiveTab("programs"); // Switch to programs tab to see approval requests
              }}
              onCancel={() => {
                // Just stay on the tab, maybe show a message
              }}
            />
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
        <div className="header-actions">
          <NotificationBadge />
        </div>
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
