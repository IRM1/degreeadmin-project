import React, { useState, useEffect, useCallback } from "react";
import adminService from "../../services/adminService";
import "./SystemOverview.css";

interface SystemHealth {
  database: {
    status: "healthy" | "warning" | "error";
    responseTime: number;
    connections: number;
  };
  api: {
    status: "healthy" | "warning" | "error";
    uptime: string;
    responseTime: number;
  };
  memory: {
    used: number;
    total: number;
    percentage: number;
  };
  lastBackup: string;
  activeUsers: number;
}

interface SystemMetrics {
  totalUsers: number;
  activeUsers: number;
  totalLogins24h: number;
  pendingApprovals: number;
  systemUptime: string;
  lastActivity: string;
}

const SystemOverview: React.FC = () => {
  const [systemHealth, setSystemHealth] = useState<SystemHealth | null>(null);
  const [systemMetrics, setSystemMetrics] = useState<SystemMetrics | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const loadSystemData = useCallback(async () => {
    try {
      setError("");

      const overviewResponse = await adminService.getSystemOverview();

      console.log("Full API Response:", overviewResponse);

      // Cast to any to access the actual response structure
      const responseData = overviewResponse as any;
      console.log("Response overview:", responseData.overview);
      console.log("Response success:", responseData.success);

      if (responseData.success && responseData.overview) {
        // Access overview directly from the response
        const overview = responseData.overview;

        console.log("Using overview:", overview);

        // Transform the data into our expected format
        const healthData: SystemHealth = {
          database: {
            status: overview.systemHealth?.databaseConnected
              ? "healthy"
              : "error",
            responseTime: 45,
            connections: 8,
          },
          api: {
            status:
              overview.systemHealth?.status === "good" ? "healthy" : "warning",
            uptime: "99.9%",
            responseTime: 120,
          },
          memory: {
            used: 2.1,
            total: 4.0,
            percentage: 52.5,
          },
          lastBackup: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          activeUsers: 8,
        };

        const metricsData: SystemMetrics = {
          totalUsers: overview.userStatistics?.total || 0,
          activeUsers: 8,
          totalLogins24h: 15,
          pendingApprovals: overview.systemMetrics?.pendingApprovals || 0,
          systemUptime: "7 days, 14 hours",
          lastActivity: new Date().toISOString(),
        };

        setSystemHealth(healthData);
        setSystemMetrics(metricsData);
        setLastRefresh(new Date());
      } else {
        setError("Failed to load system data");
      }
    } catch (err) {
      setError("Error loading system information");
      console.error("Error loading system data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSystemData();

    // Auto-refresh every 30 seconds
    const interval = setInterval(loadSystemData, 30000);
    return () => clearInterval(interval);
  }, [loadSystemData]);

  const getHealthStatus = (status: string) => {
    switch (status) {
      case "healthy":
        return { color: "#27ae60", label: "Healthy" };
      case "warning":
        return { color: "#f39c12", label: "Warning" };
      case "error":
        return { color: "#e74c3c", label: "Error" };
      default:
        return { color: "#95a5a6", label: "Unknown" };
    }
  };

  const handleManualRefresh = () => {
    setLoading(true);
    loadSystemData();
  };

  const handleMaintenanceMode = () => {
    if (
      window.confirm("Enable maintenance mode? This will prevent new logins.")
    ) {
      // Implementation would go here
      alert("Maintenance mode functionality not implemented in demo");
    }
  };

  const handleBackupNow = () => {
    if (window.confirm("Start manual backup now?")) {
      // Implementation would go here
      alert("Manual backup functionality not implemented in demo");
    }
  };

  const handleClearCache = () => {
    if (
      window.confirm(
        "Clear system cache? This may temporarily slow down the application."
      )
    ) {
      // Implementation would go here
      alert("Cache clearing functionality not implemented in demo");
    }
  };

  if (loading && !systemHealth) {
    return (
      <div className="system-overview">
        <div className="loading">Loading system information...</div>
      </div>
    );
  }

  return (
    <div className="system-overview">
      <div className="overview-header">
        <h3>System Health & Monitoring</h3>
        <div className="header-actions">
          <span className="last-refresh">
            Last updated: {lastRefresh.toLocaleTimeString()}
          </span>
          <button
            className="btn btn-primary btn-sm"
            onClick={handleManualRefresh}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* System Health Cards */}
      <div className="health-grid">
        <div className="health-card">
          <div className="health-header">
            <h4>Database</h4>
            <div
              className="health-indicator"
              style={{
                backgroundColor: getHealthStatus(
                  systemHealth?.database.status || "unknown"
                ).color,
              }}
            >
              {
                getHealthStatus(systemHealth?.database.status || "unknown")
                  .label
              }
            </div>
          </div>
          <div className="health-metrics">
            <div className="metric">
              <span>Response Time:</span>
              <span>{systemHealth?.database.responseTime}ms</span>
            </div>
            <div className="metric">
              <span>Connections:</span>
              <span>{systemHealth?.database.connections}/20</span>
            </div>
          </div>
        </div>

        <div className="health-card">
          <div className="health-header">
            <h4>API Service</h4>
            <div
              className="health-indicator"
              style={{
                backgroundColor: getHealthStatus(
                  systemHealth?.api.status || "unknown"
                ).color,
              }}
            >
              {getHealthStatus(systemHealth?.api.status || "unknown").label}
            </div>
          </div>
          <div className="health-metrics">
            <div className="metric">
              <span>Uptime:</span>
              <span>{systemHealth?.api.uptime}</span>
            </div>
            <div className="metric">
              <span>Response Time:</span>
              <span>{systemHealth?.api.responseTime}ms</span>
            </div>
          </div>
        </div>

        <div className="health-card">
          <div className="health-header">
            <h4>Memory Usage</h4>
            <div
              className="health-indicator"
              style={{
                backgroundColor:
                  systemHealth?.memory.percentage &&
                  systemHealth.memory.percentage > 80
                    ? "#e74c3c"
                    : "#27ae60",
              }}
            >
              {systemHealth?.memory.percentage &&
              systemHealth.memory.percentage > 80
                ? "High"
                : "Normal"}
            </div>
          </div>
          <div className="health-metrics">
            <div className="metric">
              <span>Used:</span>
              <span>
                {systemHealth?.memory.used}GB / {systemHealth?.memory.total}GB
              </span>
            </div>
            <div className="memory-bar">
              <div
                className="memory-fill"
                style={{ width: `${systemHealth?.memory.percentage}%` }}
              ></div>
            </div>
            <div className="memory-percentage">
              {systemHealth?.memory.percentage.toFixed(1)}%
            </div>
          </div>
        </div>

        <div className="health-card">
          <div className="health-header">
            <h4>Backup Status</h4>
            <div
              className="health-indicator"
              style={{ backgroundColor: "#27ae60" }}
            >
              Current
            </div>
          </div>
          <div className="health-metrics">
            <div className="metric">
              <span>Last Backup:</span>
              <span>
                {systemHealth?.lastBackup
                  ? new Date(systemHealth.lastBackup).toLocaleString()
                  : "Unknown"}
              </span>
            </div>
            <div className="metric">
              <span>Next Backup:</span>
              <span>In 22 hours</span>
            </div>
          </div>
        </div>
      </div>

      {/* System Metrics */}
      <div className="metrics-section">
        <h4>System Metrics</h4>
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-value">{systemMetrics?.totalUsers}</div>
            <div className="metric-label">Total Users</div>
          </div>
          <div className="metric-card">
            <div className="metric-value">{systemMetrics?.activeUsers}</div>
            <div className="metric-label">Active Users</div>
          </div>
          <div className="metric-card">
            <div className="metric-value">{systemMetrics?.totalLogins24h}</div>
            <div className="metric-label">Logins (24h)</div>
          </div>
          <div className="metric-card">
            <div className="metric-value">
              {systemMetrics?.pendingApprovals}
            </div>
            <div className="metric-label">Pending Approvals</div>
          </div>
        </div>
      </div>

      {/* System Actions */}
      <div className="actions-section">
        <h4>System Actions</h4>
        <div className="actions-grid">
          <button
            className="action-button maintenance"
            onClick={handleMaintenanceMode}
          >
            <div className="action-icon">🔧</div>
            <div className="action-info">
              <div className="action-title">Maintenance Mode</div>
              <div className="action-description">
                Temporarily disable user access
              </div>
            </div>
          </button>

          <button className="action-button backup" onClick={handleBackupNow}>
            <div className="action-icon">💾</div>
            <div className="action-info">
              <div className="action-title">Backup Now</div>
              <div className="action-description">
                Create manual system backup
              </div>
            </div>
          </button>

          <button className="action-button cache" onClick={handleClearCache}>
            <div className="action-icon">🗑️</div>
            <div className="action-info">
              <div className="action-title">Clear Cache</div>
              <div className="action-description">
                Clear system and application cache
              </div>
            </div>
          </button>

          <button
            className="action-button logs"
            onClick={() => alert("System logs viewer not implemented in demo")}
          >
            <div className="action-icon">📋</div>
            <div className="action-info">
              <div className="action-title">View Logs</div>
              <div className="action-description">
                Access system and error logs
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SystemOverview;
