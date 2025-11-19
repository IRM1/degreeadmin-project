import React, { useState, useEffect } from "react";
import studentService from "../../services/studentService";
import { ApprovalRequest } from "../../types";
import "./ProgramManagement.css";

interface BackendProgram {
  id: number;
  code: string;
  name: string;
  type: "major" | "minor";
  totalCredits: number;
  status?: string;
  enrollmentDate?: string;
  description?: string;
  isEnrolled?: boolean;
  canEnroll?: boolean;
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

interface ProgramsResponse {
  success: boolean;
  programs: BackendProgram[];
  summary?: {
    total: number;
    majors: number;
    minors: number;
  };
}

interface AvailableProgramsResponse {
  success: boolean;
  programs: BackendProgram[];
  grouped: {
    majors: BackendProgram[];
    minors: BackendProgram[];
  };
  summary: any;
}

const ProgramManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    "current" | "available" | "requests"
  >("current");
  const [currentPrograms, setCurrentPrograms] = useState<BackendProgram[]>([]);
  const [availablePrograms, setAvailablePrograms] = useState<BackendProgram[]>(
    []
  );
  const [approvalRequests, setApprovalRequests] = useState<ApprovalRequest[]>(
    []
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCurrentPrograms();
    loadScheduleData();
  }, []);

  const loadCurrentPrograms = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = (await studentService.getPrograms()) as any;
      if (response.success && response.programs) {
        setCurrentPrograms(response.programs);
      } else {
        setError("Failed to load current programs");
      }
    } catch (err) {
      setError("Failed to load current programs");
      console.error("Error loading current programs:", err);
    }
    setLoading(false);
  };

  const loadAvailablePrograms = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = (await studentService.getAvailablePrograms()) as any;
      if (response.success && response.programs) {
        setAvailablePrograms(response.programs);
      } else {
        setError("Failed to load available programs");
      }
    } catch (err) {
      setError("Failed to load available programs");
      console.error("Error loading available programs:", err);
    }
    setLoading(false);
  };

  const loadApprovalRequests = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await studentService.getApprovalRequests();
      console.log("Full response:", response);

      // Cast to any to access the approvals property
      const responseData = response as any;

      if (responseData.success && responseData.approvals) {
        setApprovalRequests(responseData.approvals);
        console.log("Set approvals:", responseData.approvals);
      } else {
        console.log("Response failed or no approvals");
        setApprovalRequests([]);
      }
    } catch (err) {
      console.log("Error caught:", err);
      setApprovalRequests([]);
      console.error("Error loading approval requests:", err);
    }
    setLoading(false);
  };

  const handleTabChange = (tab: "current" | "available" | "requests") => {
    setActiveTab(tab);
    setError(null);

    switch (tab) {
      case "current":
        loadCurrentPrograms();
        break;
      case "available":
        loadAvailablePrograms();
        break;
      case "requests":
        loadApprovalRequests();
        break;
    }
  };

  const handleProgramRequest = async (
    programId: number,
    action: "add" | "remove"
  ) => {
    try {
      const response = await studentService.requestProgramChange(
        programId,
        action
      );
      if (response.success) {
        alert(`Program ${action} request submitted successfully!`);
        // Refresh the current view
        if (activeTab === "current") {
          loadCurrentPrograms();
        } else if (activeTab === "available") {
          loadAvailablePrograms();
        }
        // Load approval requests to show the new request
        loadApprovalRequests();
      } else {
        alert(
          `Failed to submit request: ${response.message || "Unknown error"}`
        );
      }
    } catch (err) {
      console.error("Error submitting request:", err);
      alert("Error submitting request. Please try again.");
    }
  };

    const [scheduleData, setScheduleData] = useState<ScheduleItem[]>([]);

    const loadScheduleData = async () => {
        try {
            const response = await studentService.getSchedule() as any;

            if (response.success && response.schedule) {
                const semesters = response.schedule.semesters || [];
                const flatSchedule: ScheduleItem[] = [];

                semesters.forEach((sem: any) => {
                    if (Array.isArray(sem.courses)) {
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
                setScheduleData(flatSchedule);
            }
        } catch (error) {
            console.error("Failed to load schedule:", error);
            setError("Failed to load schedule data.");
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = () => {
        const completedCredits = scheduleData
            .filter((item) => item.status === "completed")
            .reduce((sum, item) => sum + (item.course?.credits || 0), 0);

        const totalRequiredCredits = currentPrograms.reduce(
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

    const stats = calculateStats();

    const progressBarColors = (percentage: number) => {
        if (percentage >= 75) return "#28a745";
        if (percentage >= 50) return "#ffc107";
        if (percentage >= 25) return "#fd7e14";
        return "#dc3545";
    };

  const renderCurrentPrograms = () => (
    <div className="programs-section">
      {currentPrograms.length === 0 ? (
        <div className="empty-state">No programs enrolled</div>
      ) : (
        currentPrograms.map((program) => (
          <div key={program.id} className={`program-card ${program.type}`}>
            <div className="program-header">
              <h4>
                {program.code}: {program.name}
              </h4>
              <span className="program-type">{program.type.toUpperCase()}</span>
            </div>
            <p>Credits: {stats.completedCredits} / {program.totalCredits} completed</p>
            <p>
              <strong>Enrolled:</strong>{" "}
              {new Date(program.enrollmentDate || "").toLocaleDateString()}
            </p>
            <div className="progress-bar">
                <div
                    className="progress-fill"
                    style={{
                        background: progressBarColors(stats.progressPercentage),
                        width: `${Math.min(
                            stats.progressPercentage,
                            100,
                        )}%`,
                    }}
                ></div>
            </div>
            <div className="program-actions">
              <button className="btn btn-sm">View Requirements</button>
              <button
                className="btn btn-sm btn-outline"
                onClick={() => handleProgramRequest(program.id, "remove")}
              >
                Request Removal
              </button>
            </div>
          </div>
        ))
      )}

      <div className="add-program">
        <h4>Add Program</h4>
        <p>You can add additional majors or minors to your degree plan.</p>
        <button
          className="btn btn-primary"
          onClick={() => handleTabChange("available")}
        >
          Browse Available Programs
        </button>
      </div>
    </div>
  );

  const renderAvailablePrograms = () => (
    <div className="programs-section">
      <div className="section-header">
        <h4>Available Programs</h4>
        <p>Programs you can add to your degree plan</p>
      </div>

      {availablePrograms.map((program) => (
        <div
          key={program.id}
          className={`program-card ${program.type} ${
            program.isEnrolled ? "enrolled" : "available"
          }`}
        >
          <div className="program-header">
            <h4>
              {program.code}: {program.name}
            </h4>
            <span className="program-type">{program.type.toUpperCase()}</span>
          </div>
          <p>Credits Required: {program.totalCredits}</p>
          {program.description && (
            <p className="program-description">{program.description}</p>
          )}
          <div className="program-status">
            {program.isEnrolled ? (
              <span className="status-badge enrolled">Already Enrolled</span>
            ) : program.canEnroll ? (
              <span className="status-badge eligible">Eligible</span>
            ) : (
              <span className="status-badge ineligible">Not Eligible</span>
            )}
          </div>
          <div className="program-actions">
            {program.isEnrolled ? (
              <button
                className="btn btn-sm btn-outline"
                onClick={() => handleProgramRequest(program.id, "remove")}
              >
                Request Removal
              </button>
            ) : program.canEnroll ? (
              <button
                className="btn btn-sm btn-primary"
                onClick={() => handleProgramRequest(program.id, "add")}
              >
                Request Addition
              </button>
            ) : (
              <button className="btn btn-sm" disabled>
                Not Available
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  const renderApprovalRequests = () => (
    <div className="requests-section">
      <div className="section-header">
        <h4>Approval Requests</h4>
        <p>Track your program change requests</p>
      </div>

      {approvalRequests.length === 0 ? (
        <div className="empty-state">No approval requests</div>
      ) : (
        approvalRequests.map((request: any) => {
          // Safe access with fallbacks
          const requestType = request.type || "unknown";
          const requestStatus = request.status || "pending";
          const requestData = request.requestData || {};
          const createdDate =
            request.createdAt ||
            request.submittedAt ||
            new Date().toISOString();

          return (
            <div key={request.id} className="request-card">
              <div className="request-header">
                <h4>{requestType.replace("_", " ").toUpperCase()}</h4>
                <span className={`status ${requestStatus}`}>
                  {requestStatus.toUpperCase()}
                </span>
              </div>
              <div className="request-details">
                <p>
                  <strong>Program:</strong> {requestData.programCode || "N/A"} -{" "}
                  {requestData.programName || "N/A"}
                </p>
                <p>
                  <strong>Action:</strong>{" "}
                  {requestData.action
                    ? requestData.action.toUpperCase()
                    : "N/A"}
                </p>
                <p>
                  <strong>Submitted:</strong>{" "}
                  {new Date(createdDate).toLocaleDateString()}
                </p>
                {request.reviewedAt && (
                  <p>
                    <strong>Reviewed:</strong>{" "}
                    {new Date(request.reviewedAt).toLocaleDateString()}
                  </p>
                )}
                {request.faculty && (
                  <p>
                    <strong>Advisor:</strong> {request.faculty.firstName}{" "}
                    {request.faculty.lastName}
                  </p>
                )}
                {request.comments && (
                  <p>
                    <strong>Comments:</strong> {request.comments}
                  </p>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );

  return (
    <div className="tab-content">
      <div className="program-management">
        <div className="tabs">
          <button
            className={`tab ${activeTab === "current" ? "active" : ""}`}
            onClick={() => handleTabChange("current")}
          >
            Current Programs
          </button>
          <button
            className={`tab ${activeTab === "available" ? "active" : ""}`}
            onClick={() => handleTabChange("available")}
          >
            Available Programs
          </button>
          <button
            className={`tab ${activeTab === "requests" ? "active" : ""}`}
            onClick={() => handleTabChange("requests")}
          >
            Approval Requests
          </button>
        </div>

        <div className="tab-content-inner">
          {loading && <div className="loading">Loading...</div>}
          {error && <div className="error-message">{error}</div>}

          {!loading && !error && (
            <>
              {activeTab === "current" && renderCurrentPrograms()}
              {activeTab === "available" && renderAvailablePrograms()}
              {activeTab === "requests" && renderApprovalRequests()}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProgramManagement;
