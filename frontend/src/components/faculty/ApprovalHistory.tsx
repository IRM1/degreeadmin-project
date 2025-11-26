import React, { useState, useEffect } from "react";
import facultyService from "../../services/facultyService";
import "./ApprovalHistory.css";

interface ApprovalHistoryItem {
  id: number;
  type: string;
  status: "approved" | "denied" | "processed";
  student: {
    firstName: string;
    lastName: string;
    username: string;
  };
  requestDetails: any;
  submittedAt: string;
  reviewedAt?: string;
  processedAt?: string;
  comments?: string;
  reviewedBy?: string;
}

export const ApprovalHistory: React.FC = () => {
  const [history, setHistory] = useState<ApprovalHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "approved" | "denied">("all");
  const [timeFilter, setTimeFilter] = useState<
    "week" | "month" | "semester" | "all"
  >("month");

  useEffect(() => {
    loadApprovalHistory();
  }, []);

  const loadApprovalHistory = async () => {
    try {
      setLoading(true);
      const response = await facultyService.getApprovalHistory();
      if (response.success && response.data) {
        setHistory(response.data);
      }
    } catch (error) {
      console.error("Error loading approval history:", error);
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

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case "approved":
        return "Approved";
      case "denied":
        return "Denied";
      case "processed":
        return "Processed";
      default:
        return status;
    }
  };

  const getRequestSummary = (item: ApprovalHistoryItem) => {
    try {
      const data = item.requestDetails;
      switch (item.type) {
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
          }`;
        default:
          return "Request completed";
      }
    } catch {
      return "Request completed";
    }
  };

  const filterHistoryByTime = (items: ApprovalHistoryItem[]) => {
    const now = new Date();
    const filterDate = new Date();

    switch (timeFilter) {
      case "week":
        filterDate.setDate(now.getDate() - 7);
        break;
      case "month":
        filterDate.setMonth(now.getMonth() - 1);
        break;
      case "semester":
        filterDate.setMonth(now.getMonth() - 4);
        break;
      default:
        return items;
    }

    return items.filter(
      (item) =>
        new Date(item.reviewedAt || item.processedAt || item.submittedAt) >=
        filterDate
    );
  };

  const filteredHistory = filterHistoryByTime(
    history.filter((item) => filter === "all" || item.status === filter)
  );

  const getStatsForPeriod = () => {
    const periodItems = filterHistoryByTime(history);
    return {
      total: periodItems.length,
      approved: periodItems.filter((item) => item.status === "approved").length,
      denied: periodItems.filter((item) => item.status === "denied").length,
      processed: periodItems.filter((item) => item.status === "processed")
        .length,
    };
  };

  const stats = getStatsForPeriod();

  // Mock data for demonstration since the API might not have history yet
  const mockHistory: ApprovalHistoryItem[] = [
    {
      id: 101,
      type: "program_change",
      status: "approved",
      student: {
        firstName: "Alice",
        lastName: "Johnson",
        username: "mydegree",
      },
      requestDetails: {
        action: "add",
        programCode: "MTH",
        programType: "minor",
        programName: "Mathematics",
      },
      submittedAt: "2025-09-20T10:30:00Z",
      reviewedAt: "2025-09-20T14:15:00Z",
      comments: "Approved - student meets prerequisites",
    },
    {
      id: 102,
      type: "coop_request",
      status: "denied",
      student: { firstName: "Bob", lastName: "Smith", username: "planacad" },
      requestDetails: {
        semester: "Spring",
        year: 2026,
        company: "TechCorp",
        position: "Software Intern",
      },
      submittedAt: "2025-09-19T15:45:00Z",
      reviewedAt: "2025-09-19T16:30:00Z",
      comments: "Denied - GPA requirement not met",
    },
    {
      id: 103,
      type: "schedule_change",
      status: "approved",
      student: { firstName: "Carol", lastName: "Davis", username: "schdlman" },
      requestDetails: {
        semester: "Fall",
        year: 2025,
        coursesAdded: ["CS3200"],
        coursesRemoved: ["CS3180"],
      },
      submittedAt: "2025-09-18T11:20:00Z",
      reviewedAt: "2025-09-18T13:45:00Z",
      comments:
        "Approved - schedule change makes sense for graduation timeline",
    },
  ];

  const displayHistory =
    history.length > 0
      ? filteredHistory
      : mockHistory.filter(
          (item) => filter === "all" || item.status === filter
        );

  if (loading && history.length === 0) {
    return (
      <div className="approval-history-loading">
        Loading approval history...
      </div>
    );
  }

  return (
    <div className="approval-history">
      <div className="history-header">
        <div className="header-content-hist">
          <h3>Approval History</h3>
          <p className="header-subtitle">
            Track your approval decisions and outcomes
          </p>
        </div>
        <button onClick={loadApprovalHistory} className="refresh-button">
          Refresh History
        </button>
      </div>

      <div className="history-stats">
        <div className="stat-card">
          <h4>{stats.total}</h4>
          <p>Total Decisions</p>
        </div>
        <div className="stat-card approved">
          <h4>{stats.approved}</h4>
          <p>Approved</p>
        </div>
        <div className="stat-card denied">
          <h4>{stats.denied}</h4>
          <p>Denied</p>
        </div>
        <div className="stat-card processed">
          <h4>{stats.processed}</h4>
          <p>Processed</p>
        </div>
      </div>

      <div className="history-filters">
        <div className="filter-group">
          <label>Status:</label>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
          >
            <option value="all">All Decisions</option>
            <option value="approved">Approved Only</option>
            <option value="denied">Denied Only</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Time Period:</label>
          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value as any)}
          >
            <option value="week">Past Week</option>
            <option value="month">Past Month</option>
            <option value="semester">Past Semester</option>
            <option value="all">All Time</option>
          </select>
        </div>
      </div>

      <div className="history-list">
        {displayHistory.map((item) => (
          <div key={item.id} className={`history-item ${item.status}`}>
            <div className="history-header">
              <div className="history-info">
                <h4>{getRequestSummary(item)}</h4>
                <p className="student-info">
                  <strong>
                    {item.student.firstName} {item.student.lastName}
                  </strong>
                  <span className="username">@{item.student.username}</span>
                </p>
              </div>
              <div className="history-meta">
                <span className={`status-badge ${item.status}`}>
                  {getStatusDisplay(item.status)}
                </span>
                <div className="dates">
                  <span className="submitted">
                    Submitted: {formatDate(item.submittedAt)}
                  </span>
                  {item.reviewedAt && (
                    <span className="reviewed">
                      Reviewed: {formatDate(item.reviewedAt)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {item.comments && (
              <div className="history-comments">
                <strong>Decision Comments:</strong>
                <p>{item.comments}</p>
              </div>
            )}

            <div className="history-timeline">
              <div className="timeline-step completed">
                <div className="timeline-marker"></div>
                <div className="timeline-content">
                  <span>Submitted</span>
                  <time>{formatDate(item.submittedAt)}</time>
                </div>
              </div>
              {item.reviewedAt && (
                <div className="timeline-step completed">
                  <div className="timeline-marker"></div>
                  <div className="timeline-content">
                    <span>{getStatusDisplay(item.status)}</span>
                    <time>{formatDate(item.reviewedAt)}</time>
                  </div>
                </div>
              )}
              {item.processedAt && (
                <div className="timeline-step completed">
                  <div className="timeline-marker"></div>
                  <div className="timeline-content">
                    <span>Processed</span>
                    <time>{formatDate(item.processedAt)}</time>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {displayHistory.length === 0 && (
          <div className="no-history">
            <p>No approval history found for the selected filters.</p>
            <p>
              Your approval decisions will appear here once you've processed
              some requests.
            </p>
          </div>
        )}
      </div>

      {history.length === 0 && (
        <div className="demo-notice">
          <p>
            <strong>Demo Data:</strong> Showing sample approval history. Real
            data will appear once you process actual requests.
          </p>
        </div>
      )}
    </div>
  );
};
