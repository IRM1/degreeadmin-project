import React, { useState, useEffect } from "react";
import facultyService, { PendingApproval } from "../../services/facultyService";
import "./ApprovalQueue.css";

interface ApprovalQueueProps {
  refreshTrigger?: number;
}

export const ApprovalQueue: React.FC<ApprovalQueueProps> = ({
  refreshTrigger,
}) => {
  const [approvals, setApprovals] = useState<PendingApproval[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [selectedApproval, setSelectedApproval] =
    useState<PendingApproval | null>(null);
  const [showCommentDialog, setShowCommentDialog] = useState(false);
  const [actionType, setActionType] = useState<"approve" | "deny">("approve");
  const [comment, setComment] = useState("");
  const [filter, setFilter] = useState<
    "all" | "program_change" | "schedule_change" | "coop_request"
  >("all");

  const debugApprovalData = (approval: PendingApproval) => {
    console.log("=== DEBUG: Approval Data Structure ===");
    console.log("Full approval object:", approval);
    console.log("approval.requestDetails:", approval.requestDetails); // Changed
    console.log("approval.metadata:", approval.metadata);
    console.log("All approval keys:", Object.keys(approval));
    console.log("RequestDetails type:", typeof approval.requestDetails); // Changed
    console.log("RequestDetails is null?", approval.requestDetails === null); // Changed
    console.log(
      "RequestDetails is undefined?",
      approval.requestDetails === undefined // Changed
    );
  };

  useEffect(() => {
    loadApprovals();
  }, [refreshTrigger]);

  const loadApprovals = async () => {
    try {
      setLoading(true);
      const response = await facultyService.getPendingApprovals();
      if (response.success && response.pendingApprovals) {
        setApprovals(response.pendingApprovals);
      }
    } catch (error) {
      console.error("Error loading approvals:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprovalAction = (
    approval: PendingApproval,
    action: "approve" | "deny"
  ) => {
    setSelectedApproval(approval);
    setActionType(action);
    setComment("");
    setShowCommentDialog(true);
  };

  const submitApprovalAction = async () => {
    if (!selectedApproval) return;

    try {
      setProcessingId(selectedApproval.id);

      if (actionType === "approve") {
        await facultyService.approveRequest(
          selectedApproval.id,
          comment || "Approved by faculty advisor"
        );
      } else {
        await facultyService.denyRequest(
          selectedApproval.id,
          comment || "Denied by faculty advisor"
        );
      }

      setShowCommentDialog(false);
      setSelectedApproval(null);
      setComment("");
      loadApprovals(); // Refresh the list
    } catch (error) {
      console.error(`Error ${actionType}ing request:`, error);
    } finally {
      setProcessingId(null);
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

  const getApprovalTypeDisplay = (type: string) => {
    switch (type) {
      case "program_change":
        return "Program Change";
      case "schedule_change":
        return "Schedule Change";
      case "coop_request":
        return "Co-op Request";
      default:
        return type;
    }
  };

  const getRequestSummary = (approval: PendingApproval) => {
    try {
      const data = approval.requestDetails; // Changed from requestData
      switch (approval.type) {
        case "program_change":
          return `${data.action === "add" ? "Add" : "Remove"} ${
            data.programType || "program"
          }: ${data.programCode || "Unknown"}`;
        case "schedule_change":
          return `Schedule modification for ${data.semester || "Unknown"} ${
            data.year || ""
          }`;
        case "coop_request":
          return `Co-op request for ${data.semester || "Unknown"} ${
            data.year || ""
          }${data.company ? ` at ${data.company}` : ""}`;
        default:
          return "Request details available";
      }
    } catch {
      return "Request details available";
    }
  };

  const getPriorityClass = (approval: PendingApproval) => {
    const submissionDate = approval.createdAt || approval.submittedAt; // Use fallback
    const daysSinceSubmission = Math.floor(
      (new Date().getTime() - new Date(submissionDate).getTime()) /
        (1000 * 60 * 60 * 24)
    );

    if (daysSinceSubmission > 7) return "high-priority";
    if (daysSinceSubmission > 3) return "medium-priority";
    return "normal-priority";
  };

  const filteredApprovals = approvals.filter(
    (approval) => filter === "all" || approval.type === filter
  );

  const getFilterCount = (filterType: string) => {
    if (filterType === "all") return approvals.length;
    return approvals.filter((a) => a.type === filterType).length;
  };

  if (loading) {
    return (
      <div className="approval-queue-loading">Loading approval queue...</div>
    );
  }

  return (
    <div className="approval-queue">
      <div className="approval-queue-header">
        <h3>Pending Approval Requests ({filteredApprovals.length})</h3>
        <button onClick={loadApprovals} className="refresh-button">
          Refresh Queue
        </button>
      </div>

      <div className="approval-filters">
        <button
          className={`filter-button ${filter === "all" ? "active" : ""}`}
          onClick={() => setFilter("all")}
        >
          All ({getFilterCount("all")})
        </button>
        <button
          className={`filter-button ${
            filter === "program_change" ? "active" : ""
          }`}
          onClick={() => setFilter("program_change")}
        >
          Program Changes ({getFilterCount("program_change")})
        </button>
        <button
          className={`filter-button ${
            filter === "schedule_change" ? "active" : ""
          }`}
          onClick={() => setFilter("schedule_change")}
        >
          Schedule Changes ({getFilterCount("schedule_change")})
        </button>
        <button
          className={`filter-button ${
            filter === "coop_request" ? "active" : ""
          }`}
          onClick={() => setFilter("coop_request")}
        >
          Co-op Requests ({getFilterCount("coop_request")})
        </button>
      </div>

      <div className="approval-list">
        {filteredApprovals.map((approval) => (
          <div
            key={approval.id}
            className={`approval-item ${getPriorityClass(approval)}`}
          >
            <div className="approval-header">
              <div className="approval-info">
                <h4>{getApprovalTypeDisplay(approval.type)}</h4>
                <p className="student-info">
                  <strong>
                    {approval.student.firstName} {approval.student.lastName}
                  </strong>
                  <span className="username">@{approval.student.username}</span>
                </p>
              </div>
              <div className="approval-meta">
                <span
                  className={`approval-type-badge ${approval.type.replace(
                    "_",
                    "-"
                  )}`}
                >
                  {getApprovalTypeDisplay(approval.type)}
                </span>
                <span className="approval-date">
                  {formatDate(approval.createdAt || approval.submittedAt)}
                </span>
              </div>
            </div>

            <div className="approval-summary">
              <p>
                <strong>Request:</strong> {getRequestSummary(approval)}
              </p>
            </div>

            <div className="approval-details">
              <details className="request-details">
                <summary>View Full Request Details</summary>

                {/* Add a debug button */}
                <button
                  onClick={() => debugApprovalData(approval)}
                  style={{
                    background: "#6c757d",
                    color: "white",
                    border: "none",
                    padding: "5px 10px",
                    borderRadius: "4px",
                    fontSize: "0.8rem",
                    marginBottom: "10px",
                  }}
                >
                  🐛 Debug Data Structure
                </button>

                <div className="request-data">
                  {approval.requestDetails ? ( // Changed from requestData
                    <pre
                      style={{
                        margin: 0,
                        color: "#2c3e50",
                        fontSize: "0.85rem",
                        fontFamily: "Courier New, Monaco, monospace",
                        whiteSpace: "pre-wrap",
                        wordWrap: "break-word",
                      }}
                    >
                      {JSON.stringify(approval.requestDetails, null, 2)}{" "}
                      {/* Changed from requestData */}
                    </pre>
                  ) : (
                    <div>
                      <p style={{ color: "#dc3545", fontStyle: "italic" }}>
                        No request details available
                      </p>
                      <p style={{ color: "#6c757d", fontSize: "0.8rem" }}>
                        RequestDetails value: {String(approval.requestDetails)}
                        <br /> {/* Changed */}
                        Type: {typeof approval.requestDetails}
                        <br />
                        Available keys: {Object.keys(approval).join(", ")}
                      </p>
                    </div>
                  )}
                </div>

                {approval.metadata &&
                  Object.keys(approval.metadata).length > 0 && (
                    <div className="metadata">
                      <strong>Additional Information:</strong>
                      <pre
                        style={{
                          margin: "10px 0 0 0",
                          color: "#2c3e50",
                          fontSize: "0.85rem",
                          fontFamily: "Courier New, Monaco, monospace",
                          whiteSpace: "pre-wrap",
                        }}
                      >
                        {JSON.stringify(approval.metadata, null, 2)}
                      </pre>
                    </div>
                  )}
              </details>
            </div>

            <div className="approval-actions">
              <button
                className="action-button approve-button"
                onClick={() => handleApprovalAction(approval, "approve")}
                disabled={processingId === approval.id}
              >
                {processingId === approval.id ? "Processing..." : "Approve"}
              </button>
              <button
                className="action-button deny-button"
                onClick={() => handleApprovalAction(approval, "deny")}
                disabled={processingId === approval.id}
              >
                Deny
              </button>
              <button className="action-button info-button">
                Request More Info
              </button>
            </div>
          </div>
        ))}

        {filteredApprovals.length === 0 && (
          <div className="no-approvals">
            <p>No pending approvals in this category.</p>
            <p>All caught up!</p>
          </div>
        )}
      </div>

      {/* Comment Dialog */}
      {showCommentDialog && selectedApproval && (
        <div className="comment-dialog-overlay">
          <div className="comment-dialog">
            <div className="dialog-header">
              <h4>{actionType === "approve" ? "Approve" : "Deny"} Request</h4>
              <button
                onClick={() => setShowCommentDialog(false)}
                className="close-button"
              >
                ×
              </button>
            </div>

            <div className="dialog-content">
              <p>
                <strong>Student:</strong> {selectedApproval.student.firstName}{" "}
                {selectedApproval.student.lastName}
              </p>
              <p>
                <strong>Request:</strong> {getRequestSummary(selectedApproval)}
              </p>

              <div className="comment-section">
                <label htmlFor="approval-comment">
                  {actionType === "approve"
                    ? "Approval Comments (Optional):"
                    : "Denial Reason (Required):"}
                </label>
                <textarea
                  id="approval-comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={
                    actionType === "approve"
                      ? "Add any comments or conditions for this approval..."
                      : "Please provide a reason for denial..."
                  }
                  rows={4}
                  required={actionType === "deny"}
                />
              </div>
            </div>

            <div className="dialog-actions">
              <button
                onClick={() => setShowCommentDialog(false)}
                className="cancel-button"
              >
                Cancel
              </button>
              <button
                onClick={submitApprovalAction}
                className={`confirm-button ${
                  actionType === "approve" ? "approve" : "deny"
                }`}
                disabled={actionType === "deny" && !comment.trim()}
              >
                {actionType === "approve" ? "Approve Request" : "Deny Request"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
