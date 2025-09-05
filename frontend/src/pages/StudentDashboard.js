import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import ApiService from "../services/api";
import ApiTester from "../components/ApiTester";

const StudentDashboard = () => {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [programs, setPrograms] = useState([]);
  const [availablePrograms, setAvailablePrograms] = useState([]);
  const [currentSchedule, setCurrentSchedule] = useState([]);
  const [approvalStatus, setApprovalStatus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    loadStudentData();
  }, []);

  const loadStudentData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load all student data
      const [profileData, programsData, availableProgramsData, coursesData] =
        await Promise.all([
          ApiService.getStudentProfile(),
          ApiService.getStudentPrograms(),
          ApiService.getPrograms(),
          ApiService.getCourses(),
        ]);

      setProfile(profileData);
      setPrograms(programsData);
      setAvailablePrograms(availableProgramsData);

      // Mock current schedule data
      setCurrentSchedule([
        {
          id: 1,
          course: "CS1180",
          name: "Computer Science I",
          credits: 4,
          semester: "Fall 2024",
          status: "Enrolled",
        },
        {
          id: 2,
          course: "MTH2300",
          name: "Calculus I",
          credits: 4,
          semester: "Fall 2024",
          status: "Enrolled",
        },
        {
          id: 3,
          course: "CS1181",
          name: "Computer Science II",
          credits: 4,
          semester: "Spring 2025",
          status: "Planned",
        },
      ]);

      // Mock approval status data
      setApprovalStatus([
        {
          id: 1,
          type: "Program Change",
          description: "Add Business Analytics Minor",
          status: "Pending",
          date: "2024-09-01",
        },
        {
          id: 2,
          type: "Co-op Request",
          description: "Summer 2025 Co-op Semester",
          status: "Approved",
          date: "2024-08-15",
        },
      ]);
    } catch (error) {
      console.error("Failed to load student data:", error);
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

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case "approved":
        return "#28a745";
      case "pending":
        return "#ffc107";
      case "denied":
        return "#dc3545";
      case "enrolled":
        return "#007bff";
      case "planned":
        return "#6c757d";
      default:
        return "#6c757d";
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
          <div style={{ display: "flex", gap: "2rem", padding: "1rem 0" }}>
            {[
              { id: "overview", label: "Overview" },
              { id: "programs", label: "My Programs" },
              { id: "schedule", label: "Schedule" },
              { id: "approvals", label: "Approvals" },
              { id: "planning", label: "Degree Planning" },
              { id: "testing", label: "API Testing" },
            ].map((tab) => (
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
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container" style={{ padding: "2rem 0" }}>
        {error && (
          <div className="alert alert-error" style={{ marginBottom: "2rem" }}>
            {error}
            <button
              onClick={loadStudentData}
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

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "2rem",
            }}
          >
            {/* Profile Card */}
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
                Profile Information
              </h2>
              {profile ? (
                <div>
                  <div style={{ marginBottom: "0.75rem" }}>
                    <strong>Name:</strong> {profile.firstName}{" "}
                    {profile.lastName}
                  </div>
                  <div style={{ marginBottom: "0.75rem" }}>
                    <strong>Username:</strong> {profile.username}
                  </div>
                  <div style={{ marginBottom: "0.75rem" }}>
                    <strong>Email:</strong> {profile.email}
                  </div>
                  <div style={{ marginBottom: "0.75rem" }}>
                    <strong>Role:</strong>{" "}
                    <span style={{ textTransform: "capitalize" }}>
                      {profile.role}
                    </span>
                  </div>
                </div>
              ) : (
                <p style={{ color: "#666" }}>
                  Profile information not available
                </p>
              )}
            </div>

            {/* Quick Stats Card */}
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
                Academic Summary
              </h2>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "1rem",
                }}
              >
                <div
                  style={{
                    textAlign: "center",
                    padding: "1rem",
                    backgroundColor: "#f8f9fa",
                    borderRadius: "4px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "1.5rem",
                      fontWeight: "bold",
                      color: "#007bff",
                    }}
                  >
                    {programs?.length || 0}
                  </div>
                  <div style={{ fontSize: "0.9rem", color: "#666" }}>
                    Programs
                  </div>
                </div>
                <div
                  style={{
                    textAlign: "center",
                    padding: "1rem",
                    backgroundColor: "#f8f9fa",
                    borderRadius: "4px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "1.5rem",
                      fontWeight: "bold",
                      color: "#28a745",
                    }}
                  >
                    {currentSchedule?.length || 0}
                  </div>
                  <div style={{ fontSize: "0.9rem", color: "#666" }}>
                    Courses
                  </div>
                </div>
                <div
                  style={{
                    textAlign: "center",
                    padding: "1rem",
                    backgroundColor: "#f8f9fa",
                    borderRadius: "4px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "1.5rem",
                      fontWeight: "bold",
                      color: "#ffc107",
                    }}
                  >
                    {approvalStatus?.filter((a) => a.status === "Pending")
                      .length || 0}
                  </div>
                  <div style={{ fontSize: "0.9rem", color: "#666" }}>
                    Pending
                  </div>
                </div>
                <div
                  style={{
                    textAlign: "center",
                    padding: "1rem",
                    backgroundColor: "#f8f9fa",
                    borderRadius: "4px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "1.5rem",
                      fontWeight: "bold",
                      color: "#17a2b8",
                    }}
                  >
                    8
                  </div>
                  <div style={{ fontSize: "0.9rem", color: "#666" }}>
                    Semesters
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions Card */}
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
                Quick Actions
              </h2>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.75rem",
                }}
              >
                <button
                  className="btn btn-primary"
                  style={{ textAlign: "left" }}
                  onClick={() => setActiveTab("programs")}
                >
                  Manage Programs
                </button>
                <button
                  className="btn btn-primary"
                  style={{ textAlign: "left" }}
                  onClick={() => setActiveTab("schedule")}
                >
                  View Schedule
                </button>
                <button
                  className="btn btn-primary"
                  style={{ textAlign: "left" }}
                  onClick={() => setActiveTab("planning")}
                >
                  Plan Graduation
                </button>
                <button
                  className="btn btn-primary"
                  style={{ textAlign: "left" }}
                  onClick={() => setActiveTab("approvals")}
                >
                  Check Approvals
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Programs Tab */}
        {activeTab === "programs" && (
          <div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "2rem",
              }}
            >
              {/* Current Programs */}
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
                  My Programs
                </h2>
                {programs && programs.length > 0 ? (
                  <div>
                    {programs.map((program, index) => (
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
                        <div
                          style={{ fontWeight: "600", marginBottom: "0.5rem" }}
                        >
                          {program.code} - {program.name}
                        </div>
                        <div
                          style={{
                            fontSize: "0.9rem",
                            color: "#666",
                            textTransform: "capitalize",
                            marginBottom: "0.5rem",
                          }}
                        >
                          Type: {program.type}
                        </div>
                        <button
                          className="btn btn-primary"
                          style={{
                            fontSize: "0.8rem",
                            padding: "0.25rem 0.5rem",
                          }}
                        >
                          View Requirements
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: "#666" }}>No programs enrolled</p>
                )}
              </div>

              {/* Available Programs */}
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
                  Add Programs
                </h2>
                <div
                  className="alert alert-info"
                  style={{ marginBottom: "1rem" }}
                >
                  Request additional majors or minors. Requires faculty
                  approval.
                </div>
                {availablePrograms?.slice(0, 4).map((program, index) => (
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
                    <div style={{ fontWeight: "600", marginBottom: "0.25rem" }}>
                      {program.code} - {program.name}
                    </div>
                    <div
                      style={{
                        fontSize: "0.9rem",
                        color: "#666",
                        marginBottom: "0.5rem",
                      }}
                    >
                      {program.type} • {program.totalCredits} credits
                    </div>
                    <button
                      className="btn btn-primary"
                      style={{ fontSize: "0.8rem", padding: "0.25rem 0.5rem" }}
                    >
                      Request Addition
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Schedule Tab */}
        {activeTab === "schedule" && (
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
              Current Schedule
            </h2>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ backgroundColor: "#f8f9fa" }}>
                    <th
                      style={{
                        padding: "0.75rem",
                        textAlign: "left",
                        borderBottom: "2px solid #dee2e6",
                      }}
                    >
                      Course
                    </th>
                    <th
                      style={{
                        padding: "0.75rem",
                        textAlign: "left",
                        borderBottom: "2px solid #dee2e6",
                      }}
                    >
                      Name
                    </th>
                    <th
                      style={{
                        padding: "0.75rem",
                        textAlign: "left",
                        borderBottom: "2px solid #dee2e6",
                      }}
                    >
                      Credits
                    </th>
                    <th
                      style={{
                        padding: "0.75rem",
                        textAlign: "left",
                        borderBottom: "2px solid #dee2e6",
                      }}
                    >
                      Semester
                    </th>
                    <th
                      style={{
                        padding: "0.75rem",
                        textAlign: "left",
                        borderBottom: "2px solid #dee2e6",
                      }}
                    >
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {currentSchedule?.map((course, index) => (
                    <tr key={index}>
                      <td
                        style={{
                          padding: "0.75rem",
                          borderBottom: "1px solid #dee2e6",
                        }}
                      >
                        {course.course}
                      </td>
                      <td
                        style={{
                          padding: "0.75rem",
                          borderBottom: "1px solid #dee2e6",
                        }}
                      >
                        {course.name}
                      </td>
                      <td
                        style={{
                          padding: "0.75rem",
                          borderBottom: "1px solid #dee2e6",
                        }}
                      >
                        {course.credits}
                      </td>
                      <td
                        style={{
                          padding: "0.75rem",
                          borderBottom: "1px solid #dee2e6",
                        }}
                      >
                        {course.semester}
                      </td>
                      <td
                        style={{
                          padding: "0.75rem",
                          borderBottom: "1px solid #dee2e6",
                        }}
                      >
                        <span
                          style={{
                            padding: "0.25rem 0.5rem",
                            borderRadius: "12px",
                            fontSize: "0.8rem",
                            backgroundColor:
                              getStatusColor(course.status) + "20",
                            color: getStatusColor(course.status),
                            border: `1px solid ${getStatusColor(
                              course.status
                            )}`,
                          }}
                        >
                          {course.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Approvals Tab */}
        {activeTab === "approvals" && (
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
              Approval Status
            </h2>
            {approvalStatus?.length > 0 ? (
              <div>
                {approvalStatus.map((approval, index) => (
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
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        marginBottom: "0.5rem",
                      }}
                    >
                      <div style={{ fontWeight: "600" }}>{approval.type}</div>
                      <span
                        style={{
                          padding: "0.25rem 0.5rem",
                          borderRadius: "12px",
                          fontSize: "0.8rem",
                          backgroundColor:
                            getStatusColor(approval.status) + "20",
                          color: getStatusColor(approval.status),
                          border: `1px solid ${getStatusColor(
                            approval.status
                          )}`,
                        }}
                      >
                        {approval.status}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: "0.9rem",
                        color: "#666",
                        marginBottom: "0.5rem",
                      }}
                    >
                      {approval.description}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "#999" }}>
                      Submitted: {approval.date}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: "#666" }}>No approval requests found</p>
            )}
          </div>
        )}

        {/* Planning Tab */}
        {activeTab === "planning" && (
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
              Degree Planning Tools
            </h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                gap: "1rem",
              }}
            >
              <button
                className="btn btn-primary"
                style={{ padding: "1rem", textAlign: "left", height: "auto" }}
              >
                <div style={{ fontWeight: "600", marginBottom: "0.5rem" }}>
                  Graduation Timeline
                </div>
                <div style={{ fontSize: "0.9rem", opacity: 0.8 }}>
                  View projected graduation date
                </div>
              </button>
              <button
                className="btn btn-primary"
                style={{ padding: "1rem", textAlign: "left", height: "auto" }}
              >
                <div style={{ fontWeight: "600", marginBottom: "0.5rem" }}>
                  Course Planner
                </div>
                <div style={{ fontSize: "0.9rem", opacity: 0.8 }}>
                  Plan future semesters
                </div>
              </button>
              <button
                className="btn btn-primary"
                style={{ padding: "1rem", textAlign: "left", height: "auto" }}
              >
                <div style={{ fontWeight: "600", marginBottom: "0.5rem" }}>
                  Prerequisites Check
                </div>
                <div style={{ fontSize: "0.9rem", opacity: 0.8 }}>
                  Validate course requirements
                </div>
              </button>
              <button
                className="btn btn-primary"
                style={{ padding: "1rem", textAlign: "left", height: "auto" }}
              >
                <div style={{ fontWeight: "600", marginBottom: "0.5rem" }}>
                  Co-op Planning
                </div>
                <div style={{ fontSize: "0.9rem", opacity: 0.8 }}>
                  Plan co-op semesters
                </div>
              </button>
            </div>
          </div>
        )}

        {/* API Testing Tab */}
        {activeTab === "testing" && (
          <div>
            <ApiTester />
          </div>
        )}

        {/* Development Status */}
        <div
          style={{
            backgroundColor: "white",
            padding: "1rem",
            borderRadius: "8px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            marginTop: "2rem",
          }}
        >
          <div className="alert alert-info">
            <strong>Development Mode:</strong> Enhanced student interface with
            tabbed navigation. Mock data used for demonstration. API integration
            ready for backend endpoints.
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
