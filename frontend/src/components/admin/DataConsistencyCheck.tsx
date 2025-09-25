import React, { useState } from "react";
import adminService from "../../services/adminService";
import "./DataConsistencyCheck.css";

interface ConsistencyIssue {
  type: "error" | "warning" | "info";
  category: string;
  description: string;
  affectedRecords: number;
  recommendation: string;
}

const DataConsistencyCheck: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [issues, setIssues] = useState<ConsistencyIssue[]>([]);
  const [summary, setSummary] = useState<{
    totalChecks: number;
    errors: number;
    warnings: number;
    healthy: number;
  } | null>(null);

  const runConsistencyCheck = async () => {
    setIsRunning(true);
    setIssues([]);
    setSummary(null);

    try {
      // Get all users for analysis
      const usersResponse = await adminService.getAllUsers();

      if (usersResponse.success && usersResponse.users) {
        const users = usersResponse.users;
        const detectedIssues: ConsistencyIssue[] = [];

        // Check 1: Orphaned Students (students without advisors)
        const studentsWithoutAdvisors = users.filter(
          (u) => u.role === "student" && !u.advisor
        );
        if (studentsWithoutAdvisors.length > 0) {
          detectedIssues.push({
            type: "warning",
            category: "Advisor Assignments",
            description: "Students without assigned advisors",
            affectedRecords: studentsWithoutAdvisors.length,
            recommendation:
              "Assign advisors to all students for proper academic guidance",
          });
        }

        // Check 2: Faculty with excessive advisee load
        const facultyMembers = users.filter((u) => u.role === "faculty");
        facultyMembers.forEach((faculty) => {
          const adviseeCount = users.filter(
            (u) => u.advisor?.id === faculty.id
          ).length;
          if (adviseeCount > 10) {
            detectedIssues.push({
              type: "error",
              category: "Advisor Capacity",
              description: `${faculty.firstName} ${faculty.lastName} has ${adviseeCount} advisees (exceeds limit of 10)`,
              affectedRecords: adviseeCount,
              recommendation:
                "Redistribute advisees to maintain quality mentoring",
            });
          }
        });

        // Check 3: Role distribution analysis
        const roleDistribution = {
          students: users.filter((u) => u.role === "student").length,
          faculty: users.filter((u) => u.role === "faculty").length,
          admins: users.filter((u) => u.role === "admin").length,
        };

        if (roleDistribution.faculty === 0) {
          detectedIssues.push({
            type: "error",
            category: "System Configuration",
            description: "No faculty members in system",
            affectedRecords: 0,
            recommendation: "Add faculty accounts to enable student advisement",
          });
        }

        if (roleDistribution.students / roleDistribution.faculty > 15) {
          detectedIssues.push({
            type: "warning",
            category: "System Balance",
            description: "High student-to-faculty ratio detected",
            affectedRecords: roleDistribution.students,
            recommendation:
              "Consider adding more faculty members for better support",
          });
        }

        // Check 4: Account validation
        users.forEach((user) => {
          if (!user.email || !user.email.includes("@")) {
            detectedIssues.push({
              type: "error",
              category: "Data Validation",
              description: `Invalid email format for user ${user.username}`,
              affectedRecords: 1,
              recommendation: "Update user profile with valid email address",
            });
          }

          if (user.username.length !== 8) {
            detectedIssues.push({
              type: "error",
              category: "Data Validation",
              description: `Invalid username length for ${user.username}`,
              affectedRecords: 1,
              recommendation: "Usernames must be exactly 8 characters",
            });
          }
        });

        // Check 5: System health indicators
        if (users.length > 100) {
          detectedIssues.push({
            type: "info",
            category: "System Scale",
            description: "Large user base detected",
            affectedRecords: users.length,
            recommendation:
              "Monitor system performance and consider scaling resources",
          });
        }

        // Add some positive findings if system is healthy
        if (detectedIssues.length === 0) {
          detectedIssues.push({
            type: "info",
            category: "System Health",
            description: "All data consistency checks passed",
            affectedRecords: users.length,
            recommendation: "System is operating within normal parameters",
          });
        }

        setIssues(detectedIssues);
        setSummary({
          totalChecks: 8,
          errors: detectedIssues.filter((i) => i.type === "error").length,
          warnings: detectedIssues.filter((i) => i.type === "warning").length,
          healthy: detectedIssues.filter((i) => i.type === "info").length,
        });
      }
    } catch (error) {
      setIssues([
        {
          type: "error",
          category: "System Error",
          description: "Failed to perform consistency check",
          affectedRecords: 0,
          recommendation: "Check system connectivity and try again",
        },
      ]);
    } finally {
      setIsRunning(false);
    }
  };

  const getIssueIcon = (type: ConsistencyIssue["type"]) => {
    switch (type) {
      case "error":
        return "🚨";
      case "warning":
        return "⚠️";
      case "info":
        return "ℹ️";
      default:
        return "❓";
    }
  };

  const getIssueColor = (type: ConsistencyIssue["type"]) => {
    switch (type) {
      case "error":
        return "#e74c3c";
      case "warning":
        return "#f39c12";
      case "info":
        return "#3498db";
      default:
        return "#95a5a6";
    }
  };

  return (
    <div className="data-consistency-check">
      <div className="consistency-header">
        <h4>Data Consistency Verification</h4>
        <button
          onClick={runConsistencyCheck}
          disabled={isRunning}
          className="btn btn-primary"
        >
          {isRunning ? "Checking..." : "Run Consistency Check"}
        </button>
      </div>

      {summary && (
        <div className="consistency-summary">
          <div className="summary-grid">
            <div className="summary-item">
              <div className="summary-value">{summary.totalChecks}</div>
              <div className="summary-label">Total Checks</div>
            </div>
            <div className="summary-item error">
              <div className="summary-value">{summary.errors}</div>
              <div className="summary-label">Errors</div>
            </div>
            <div className="summary-item warning">
              <div className="summary-value">{summary.warnings}</div>
              <div className="summary-label">Warnings</div>
            </div>
            <div className="summary-item healthy">
              <div className="summary-value">{summary.healthy}</div>
              <div className="summary-label">Healthy</div>
            </div>
          </div>
        </div>
      )}

      {issues.length > 0 && (
        <div className="issues-list">
          <h5>Consistency Check Results</h5>
          {issues.map((issue, index) => (
            <div key={index} className="issue-item">
              <div className="issue-header">
                <span className="issue-icon">{getIssueIcon(issue.type)}</span>
                <div className="issue-info">
                  <div className="issue-category">{issue.category}</div>
                  <div
                    className="issue-description"
                    style={{ color: getIssueColor(issue.type) }}
                  >
                    {issue.description}
                  </div>
                </div>
                <div className="issue-count">
                  {issue.affectedRecords} record
                  {issue.affectedRecords !== 1 ? "s" : ""}
                </div>
              </div>
              <div className="issue-recommendation">
                <strong>Recommendation:</strong> {issue.recommendation}
              </div>
            </div>
          ))}
        </div>
      )}

      {!isRunning && issues.length === 0 && (
        <div className="no-results">
          <p>Click "Run Consistency Check" to analyze system data integrity</p>
        </div>
      )}
    </div>
  );
};

export default DataConsistencyCheck;
