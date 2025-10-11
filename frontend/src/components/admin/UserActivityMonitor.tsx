import React, { useState, useEffect, useCallback } from "react";
import adminService, { SystemUser } from "../../services/adminService";
import "./UserActivityMonitor.css";

interface UserActivity {
  id: number;
  user: {
    id: number;
    firstName: string;
    lastName: string;
    username: string;
    role: string;
  };
  action: string;
  timestamp: string;
  ipAddress: string;
  userAgent: string;
  details?: string;
}

interface ActivityFilter {
  role: string;
  action: string;
  timeRange: string;
  search: string;
}

// Move generateMockActivities outside the component
const generateMockActivities = (users: SystemUser[]): UserActivity[] => {
  const actions = [
    "login",
    "logout",
    "profile_update",
    "password_change",
    "schedule_modify",
    "approval_request",
    "approval_decision",
    "program_enrollment",
    "advisor_assignment",
    "system_access",
  ];
  const mockActivities: UserActivity[] = [];
  const now = new Date();

  //  Generate activities for ALL users, not just first 8
  users.forEach((user, userIndex) => {
    // Generate 2-6 activities per user (slightly fewer to keep list manageable)
    for (let i = 0; i < 2 + Math.floor(Math.random() * 4); i++) {
      const activityTime = new Date(
        now.getTime() - Math.random() * 24 * 60 * 60 * 1000
      );
      const action = actions[Math.floor(Math.random() * actions.length)];

      mockActivities.push({
        id: userIndex * 10 + i,
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          username: user.username,
          role: user.role,
        },
        action: action,
        timestamp: activityTime.toISOString(),
        ipAddress: `192.168.1.${Math.floor(Math.random() * 200) + 1}`,
        userAgent:
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        details: getActionDetails(action),
      });
    }
  });
  return mockActivities.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
};

const getActionDetails = (action: string): string => {
  const details: Record<string, string> = {
    login: "User authenticated successfully",
    logout: "User session terminated",
    profile_update: "Updated profile information",
    password_change: "Password changed successfully",
    schedule_modify: "Modified course schedule",
    approval_request: "Submitted approval request",
    approval_decision: "Processed approval request",
    program_enrollment: "Enrolled in new program",
    advisor_assignment: "Advisor assignment updated",
    system_access: "Accessed system dashboard",
  };
  return details[action] || "System activity";
};

const UserActivityMonitor: React.FC = () => {
  const [activities, setActivities] = useState<UserActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [filters, setFilters] = useState<ActivityFilter>({
    role: "",
    action: "",
    timeRange: "24h",
    search: "",
  });

  const loadActivities = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const usersResponse = await adminService.getAllUsers();
      if (usersResponse.success && usersResponse.users) {
        const mockActivities: UserActivity[] = generateMockActivities(
          usersResponse.users
        );
        setActivities(mockActivities);
      } else {
        setError("Failed to load activity data");
      }
    } catch (err) {
      setError("Error loading user activities");
      console.error("Error loading activities:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  const filteredActivities = activities.filter((activity) => {
    const matchesRole = !filters.role || activity.user.role === filters.role;
    const matchesAction = !filters.action || activity.action === filters.action;
    const matchesSearch =
      !filters.search ||
      activity.user.firstName
        .toLowerCase()
        .includes(filters.search.toLowerCase()) ||
      activity.user.lastName
        .toLowerCase()
        .includes(filters.search.toLowerCase()) ||
      activity.user.username
        .toLowerCase()
        .includes(filters.search.toLowerCase()) ||
      activity.action.toLowerCase().includes(filters.search.toLowerCase());

    // Time range filtering
    const activityTime = new Date(activity.timestamp);
    const now = new Date();
    let matchesTime = true;

    switch (filters.timeRange) {
      case "1h":
        matchesTime = now.getTime() - activityTime.getTime() <= 60 * 60 * 1000;
        break;
      case "6h":
        matchesTime =
          now.getTime() - activityTime.getTime() <= 6 * 60 * 60 * 1000;
        break;
      case "24h":
        matchesTime =
          now.getTime() - activityTime.getTime() <= 24 * 60 * 60 * 1000;
        break;
      case "7d":
        matchesTime =
          now.getTime() - activityTime.getTime() <= 7 * 24 * 60 * 60 * 1000;
        break;
    }

    return matchesRole && matchesAction && matchesSearch && matchesTime;
  });

  const getActionColor = (action: string): string => {
    const colors: Record<string, string> = {
      login: "#27ae60",
      logout: "#95a5a6",
      profile_update: "#3498db",
      password_change: "#f39c12",
      schedule_modify: "#9b59b6",
      approval_request: "#e74c3c",
      approval_decision: "#1abc9c",
      program_enrollment: "#2980b9",
      advisor_assignment: "#8e44ad",
      system_access: "#34495e",
    };
    return colors[action] || "#7f8c8d";
  };

  if (loading) {
    return (
      <div className="activity-monitor">
        <div className="loading">Loading user activity...</div>
      </div>
    );
  }

  return (
    <div className="activity-monitor">
      <div className="activity-header">
        <h4>User Activity Monitor</h4>
        <div className="activity-stats">
          <span className="stat-item">
            <strong>{filteredActivities.length}</strong> activities shown
          </span>
          <span className="stat-item">
            <strong>
              {new Set(filteredActivities.map((a) => a.user.id)).size}
            </strong>{" "}
            active users
          </span>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="activity-filters">
        <select
          value={filters.role}
          onChange={(e) => setFilters({ ...filters, role: e.target.value })}
          className="filter-select"
        >
          <option value="">All Roles</option>
          <option value="student">Students</option>
          <option value="faculty">Faculty</option>
          <option value="admin">Admins</option>
        </select>

        <select
          value={filters.action}
          onChange={(e) => setFilters({ ...filters, action: e.target.value })}
          className="filter-select"
        >
          <option value="">All Actions</option>
          <option value="login">Login</option>
          <option value="logout">Logout</option>
          <option value="profile_update">Profile Update</option>
          <option value="schedule_modify">Schedule Changes</option>
          <option value="approval_request">Approvals</option>
        </select>

        <select
          value={filters.timeRange}
          onChange={(e) =>
            setFilters({ ...filters, timeRange: e.target.value })
          }
          className="filter-select"
        >
          <option value="1h">Last Hour</option>
          <option value="6h">Last 6 Hours</option>
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
        </select>

        <input
          type="text"
          placeholder="Search users or actions..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          className="filter-search"
        />
      </div>

      <div className="activity-list">
        {filteredActivities.map((activity) => (
          <div key={activity.id} className="activity-item">
            <div className="activity-user">
              <div
                className="user-avatar"
                style={{ backgroundColor: getActionColor(activity.action) }}
              >
                {activity.user.firstName[0]}
                {activity.user.lastName[0]}
              </div>
              <div className="user-info">
                <div className="user-name">
                  {activity.user.firstName} {activity.user.lastName}
                </div>
                <div className="user-details">
                  {activity.user.username} • {activity.user.role}
                </div>
              </div>
            </div>

            <div className="activity-details">
              <div className="activity-action">
                <span
                  className="action-badge"
                  style={{ backgroundColor: getActionColor(activity.action) }}
                >
                  {activity.action.replace("_", " ")}
                </span>
              </div>
              <div className="activity-description">{activity.details}</div>
              <div className="activity-meta">
                <span className="activity-time">
                  {new Date(activity.timestamp).toLocaleString()}
                </span>
                <span className="activity-ip">{activity.ipAddress}</span>
              </div>
            </div>
          </div>
        ))}

        {filteredActivities.length === 0 && (
          <div className="no-activities">
            No activities match your current filters
          </div>
        )}
      </div>
    </div>
  );
};

export default UserActivityMonitor;
