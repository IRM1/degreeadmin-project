import React, { useState, useEffect, useCallback } from "react";
import facultyService from "../../services/facultyService";
import "./CoopManagement.css";

interface CoopRequest {
  id: number;
  submittedAt: string;
  student: {
    id: number;
    username: string;
    firstName: string;
    lastName: string;
    email: string;
    programs: Array<{
      code: string;
      name: string;
      type: "major" | "minor";
      totalCredits: number;
    }>;
    academicStanding: {
      completedCredits: number;
      totalRequiredCredits: number;
      progressPercentage: number;
      gpa: number;
      academicStatus: string;
    };
  };
  coopDetails: {
    companyName: string;
    position: string;
    location?: string;
    description?: string;
    proposedSemester: string;
    proposedYear: number;
    duration: number;
    learningObjectives?: string;
    courseRelevance?: string;
    additionalInfo?: string;
  };
  timelineImpact: {
    graduationDelay: number;
    affectedSemesters: number;
    courseConflicts: number;
    recommendationScore: number;
    recommendationReason: string;
    alternatives?: Array<{
      semester: string;
      year: number;
      impact: string;
    }>;
    financialImpact?: {
      tuitionDelay: number;
      potentialEarnings: number;
    };
  };
  priority: "low" | "medium" | "high" | "urgent";
  metadata?: any;
}

interface CoopDecision {
  decision: "approve" | "deny" | "conditional";
  comments: string;
  conditions?: string[];
  alternativeTiming?: {
    semester: string;
    year: number;
    reason: string;
  };
}

export const CoopManagement: React.FC = () => {
  const [coopRequests, setCoopRequests] = useState<CoopRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<CoopRequest | null>(
    null
  );
  const [showDecisionModal, setShowDecisionModal] = useState(false);
  const [decision, setDecision] = useState<CoopDecision>({
    decision: "approve",
    comments: "",
    conditions: [],
    alternativeTiming: undefined,
  });
  const [processing, setProcessing] = useState(false);
  const [filter, setFilter] = useState<
    "all" | "high_impact" | "ready" | "not_ready"
  >("all");

  const loadCoopRequests = useCallback(async () => {
    try {
      setLoading(true);
      const response = await facultyService.getCoopRequests();
      if (response.success && response.coopRequests) {
        setCoopRequests(response.coopRequests);
      }
    } catch (error) {
      console.error("Error loading co-op requests:", error);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    loadCoopRequests();
  }, [loadCoopRequests]);

  const handleRequestSelect = (request: CoopRequest) => {
    setSelectedRequest(request);
    setShowDecisionModal(true);
    setDecision({
      decision: "approve",
      comments: "",
      conditions: [],
      alternativeTiming: undefined,
    });
  };

  const handleDecisionSubmit = async () => {
    if (!selectedRequest) return;

    try {
      setProcessing(true);

      // Map conditional to approve for backend compatibility
      const backendDecision =
        decision.decision === "conditional" ? "approve" : decision.decision;
      const enhancedComments =
        decision.decision === "conditional"
          ? `CONDITIONAL APPROVAL: ${decision.comments}`
          : decision.comments;

      const response = await facultyService.processCoopRequest(
        selectedRequest.id,
        backendDecision as "approve" | "deny",
        enhancedComments
      );

      if (response.success) {
        // Close modal first
        setShowDecisionModal(false);
        setSelectedRequest(null);

        // Show success message
        alert(`Co-op request ${backendDecision}d successfully!`);

        // Reload the co-op requests to refresh the list
        await loadCoopRequests();
      } else {
        alert(
          `Failed to process decision: ${response.message || "Unknown error"}`
        );
      }
    } catch (error: any) {
      console.error("Error processing co-op decision:", error);
      alert(`Error: ${error.message || "Failed to process decision"}`);
    } finally {
      setProcessing(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getPriorityClass = (priority: string) => {
    return `priority-${priority}`;
  };

  const getReadinessStatus = (request: CoopRequest) => {
    const { gpa, completedCredits } = request.student.academicStanding;

    if (gpa >= 2.0 && completedCredits >= 60) return "ready";
    if (gpa >= 2.0 && completedCredits >= 30) return "conditionally-ready";
    return "not-ready";
  };

  const getReadinessColor = (status: string) => {
    switch (status) {
      case "ready":
        return "readiness-ready";
      case "conditionally-ready":
        return "readiness-conditional";
      case "not-ready":
        return "readiness-not-ready";
      default:
        return "readiness-unknown";
    }
  };

  const getImpactSeverity = (graduationDelay: number) => {
    if (graduationDelay === 0) return "low-impact";
    if (graduationDelay === 1) return "medium-impact";
    return "high-impact";
  };

  const filteredRequests = coopRequests.filter((request) => {
    const readiness = getReadinessStatus(request);

    switch (filter) {
      case "high_impact":
        return request.timelineImpact.graduationDelay > 1;
      case "ready":
        return readiness === "ready";
      case "not_ready":
        // Include BOTH not-ready and conditionally-ready
        return readiness === "conditionally-ready" || readiness === "not-ready";
      default:
        return true;
    }
  });

  const getSummaryStats = () => {
    return {
      total: coopRequests.length,
      ready: coopRequests.filter((r) => getReadinessStatus(r) === "ready")
        .length,
      highImpact: coopRequests.filter(
        (r) => r.timelineImpact.graduationDelay > 1
      ).length,
      avgDelay:
        coopRequests.length > 0
          ? (
              coopRequests.reduce(
                (sum, r) => sum + r.timelineImpact.graduationDelay,
                0
              ) / coopRequests.length
            ).toFixed(1)
          : "0",
    };
  };

  const stats = getSummaryStats();

  if (loading) {
    return (
      <div className="coop-management-loading">Loading co-op requests...</div>
    );
  }

  return (
    <div className="coop-management">
      <div className="coop-header">
        <div className="header-content-coop">
          <h3>Co-op Management</h3>
          <p>Review and process cooperative education requests</p>
        </div>
        <button onClick={loadCoopRequests} className="refresh-button">
          Refresh Requests
        </button>
      </div>

      <div className="coop-stats">
        <div className="stat-card">
          <h4>{stats.total}</h4>
          <p>Total Requests</p>
        </div>
        <div className="stat-card ready">
          <h4>{stats.ready}</h4>
          <p>Ready for Co-op</p>
        </div>
        <div className="stat-card impact">
          <h4>{stats.highImpact}</h4>
          <p>High Impact</p>
        </div>
        <div className="stat-card delay">
          <h4>{stats.avgDelay}</h4>
          <p>Avg Delay (semesters)</p>
        </div>
      </div>

      <div className="coop-filters">
        <button
          className={`filter-btn ${filter === "all" ? "active" : ""}`}
          onClick={() => setFilter("all")}
        >
          All Requests ({coopRequests.length})
        </button>
        <button
          className={`filter-btn ${filter === "ready" ? "active" : ""}`}
          onClick={() => setFilter("ready")}
        >
          Ready for Co-op ({stats.ready})
        </button>
        <button
          className={`filter-btn ${filter === "high_impact" ? "active" : ""}`}
          onClick={() => setFilter("high_impact")}
        >
          High Impact ({stats.highImpact})
        </button>
        <button
          className={`filter-btn ${filter === "not_ready" ? "active" : ""}`}
          onClick={() => setFilter("not_ready")}
        >
          Not Ready ({coopRequests.length - stats.ready})
        </button>
      </div>

      <div className="coop-requests-list">
        {filteredRequests.length === 0 ? (
          <div className="no-requests">
            <h4>No Co-op Requests</h4>
            <p>No cooperative education requests match the current filter.</p>
          </div>
        ) : (
          filteredRequests.map((request) => (
            <div
              key={request.id}
              className={`coop-request-card ${getPriorityClass(
                request.priority
              )}`}
            >
              <div className="request-header">
                <div className="student-info">
                  <h4>
                    {request.student.firstName} {request.student.lastName}
                  </h4>
                  <span className="student-username">
                    @{request.student.username}
                  </span>
                  <div className="student-programs">
                    {request.student.programs.slice(0, 2).map((program) => (
                      <span
                        key={program.code}
                        className={`program-tag ${program.type}`}
                      >
                        {program.code}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="request-meta">
                  <span
                    className={`readiness-badge ${getReadinessColor(
                      getReadinessStatus(request)
                    )}`}
                  >
                    {getReadinessStatus(request)
                      .replace("-", " ")
                      .toUpperCase()}
                  </span>
                  <span className="submission-date">
                    {formatDate(request.submittedAt)}
                  </span>
                </div>
              </div>

              <div className="coop-details">
                <div className="company-info">
                  <h5>{request.coopDetails.companyName}</h5>
                  <p className="position">{request.coopDetails.position}</p>
                  {request.coopDetails.location && (
                    <p className="location">{request.coopDetails.location}</p>
                  )}
                </div>

                <div className="timeline-info">
                  <div className="timeline-item">
                    <span className="label">Semester:</span>
                    <span className="value">
                      {request.coopDetails.proposedSemester
                        .charAt(0)
                        .toUpperCase() +
                        request.coopDetails.proposedSemester.slice(1)}{" "}
                      {request.coopDetails.proposedYear}
                    </span>
                  </div>
                  <div className="timeline-item">
                    <span className="label">Duration:</span>
                    <span className="value">
                      {request.coopDetails.duration} months
                    </span>
                  </div>
                </div>
              </div>

              <div className="academic-info">
                <div className="academic-stats">
                  <div className="stat">
                    <span className="label">GPA:</span>
                    <span className="value">
                      {request.student.academicStanding.gpa.toFixed(2)}
                    </span>
                  </div>
                  <div className="stat">
                    <span className="label">Credits:</span>
                    <span className="value">
                      {request.student.academicStanding.completedCredits} /{" "}
                      {request.student.academicStanding.totalRequiredCredits}
                    </span>
                  </div>
                  <div className="stat">
                    <span className="label">Progress:</span>
                    <span className="value">
                      {request.student.academicStanding.progressPercentage}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="impact-analysis">
                <div
                  className={`impact-summary ${getImpactSeverity(
                    request.timelineImpact.graduationDelay
                  )}`}
                >
                  <div className="impact-item">
                    <span className="impact-label">Graduation Delay:</span>
                    <span className="impact-value">
                      {request.timelineImpact.graduationDelay === 0
                        ? "No delay"
                        : `${request.timelineImpact.graduationDelay} semester${
                            request.timelineImpact.graduationDelay > 1
                              ? "s"
                              : ""
                          }`}
                    </span>
                  </div>
                  <div className="impact-item">
                    <span className="impact-label">Course Conflicts:</span>
                    <span className="impact-value">
                      {request.timelineImpact.courseConflicts}
                    </span>
                  </div>
                  <div className="impact-item">
                    <span className="impact-label">Recommendation:</span>
                    <span className="impact-value score">
                      {request.timelineImpact.recommendationScore}/100
                    </span>
                  </div>
                </div>

                {request.timelineImpact.recommendationReason && (
                  <div className="recommendation-reason">
                    <strong>Recommendation:</strong>{" "}
                    {request.timelineImpact.recommendationReason}
                  </div>
                )}
              </div>

              <div className="request-actions">
                <button
                  className="review-button"
                  onClick={() => handleRequestSelect(request)}
                >
                  Review & Decide
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Decision Modal */}
      {showDecisionModal && selectedRequest && (
        <div className="decision-modal-overlay">
          <div className="decision-modal">
            <div className="modal-header">
              <h4>
                Co-op Decision: {selectedRequest.student.firstName}{" "}
                {selectedRequest.student.lastName}
              </h4>
              <button
                onClick={() => setShowDecisionModal(false)}
                className="close-button"
                disabled={processing}
              >
                ×
              </button>
            </div>

            <div className="modal-content">
              <div className="request-summary">
                <p>
                  <strong>Company:</strong>{" "}
                  {selectedRequest.coopDetails.companyName}
                </p>
                <p>
                  <strong>Position:</strong>{" "}
                  {selectedRequest.coopDetails.position}
                </p>
                <p>
                  <strong>Timeline:</strong>{" "}
                  {selectedRequest.coopDetails.proposedSemester}{" "}
                  {selectedRequest.coopDetails.proposedYear}
                </p>
                <p>
                  <strong>Graduation Impact:</strong>
                  {selectedRequest.timelineImpact.graduationDelay === 0
                    ? " No delay expected"
                    : ` ${selectedRequest.timelineImpact.graduationDelay} semester delay`}
                </p>
              </div>

              <div className="decision-options">
                <label>
                  <input
                    type="radio"
                    value="approve"
                    checked={decision.decision === "approve"}
                    onChange={(e) =>
                      setDecision({
                        ...decision,
                        decision: e.target.value as any,
                      })
                    }
                  />
                  Approve Co-op Request
                </label>
                <label>
                  <input
                    type="radio"
                    value="conditional"
                    checked={decision.decision === "conditional"}
                    onChange={(e) =>
                      setDecision({
                        ...decision,
                        decision: e.target.value as any,
                      })
                    }
                  />
                  Conditional Approval
                </label>
                <label>
                  <input
                    type="radio"
                    value="deny"
                    checked={decision.decision === "deny"}
                    onChange={(e) =>
                      setDecision({
                        ...decision,
                        decision: e.target.value as any,
                      })
                    }
                  />
                  Deny Request
                </label>
              </div>

              <div className="comments-section">
                <label htmlFor="decision-comments">
                  {decision.decision === "deny"
                    ? "Denial Reason (Required):"
                    : "Comments:"}
                </label>
                <textarea
                  id="decision-comments"
                  value={decision.comments}
                  onChange={(e) =>
                    setDecision({ ...decision, comments: e.target.value })
                  }
                  placeholder={
                    decision.decision === "approve"
                      ? "Add any conditions or guidance for the student..."
                      : decision.decision === "conditional"
                      ? "Specify conditions for approval..."
                      : "Provide reason for denial..."
                  }
                  rows={4}
                  required={decision.decision === "deny"}
                />
              </div>
            </div>

            <div className="modal-actions">
              <button
                onClick={() => setShowDecisionModal(false)}
                className="cancel-button"
                disabled={processing}
              >
                Cancel
              </button>
              <button
                onClick={handleDecisionSubmit}
                className={`submit-button ${decision.decision}`}
                disabled={
                  processing ||
                  (decision.decision === "deny" && !decision.comments.trim())
                }
              >
                {processing
                  ? "Processing..."
                  : decision.decision === "approve"
                  ? "Approve Co-op"
                  : decision.decision === "conditional"
                  ? "Conditional Approval"
                  : "Deny Request"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
