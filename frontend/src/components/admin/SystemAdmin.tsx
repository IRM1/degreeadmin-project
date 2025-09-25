import React, { useState } from "react";
import SystemOverview from "./SystemOverview";
import UserActivityMonitor from "./UserActivityMonitor";
import IntegrationTesting from "./IntegrationTesting";
import DataConsistencyCheck from "./DataConsistencyCheck";
import DemoPreparation from "./DemoPreparation";
import SystemSummary from "./SystemSummary";
import "./SystemAdmin.css";

type SystemTabType = "overview" | "activity" | "config" | "testing" | "demo";

const SystemAdmin: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SystemTabType>("overview");

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return <SystemOverview />;
      case "activity":
        return (
          <div className="activity-container">
            <UserActivityMonitor />
          </div>
        );
      case "config":
        return (
          <div className="config-container">
            <div className="config-section">
              <h4>System Configuration</h4>
              <div className="config-grid">
                <div className="config-item">
                  <label>Session Timeout (minutes)</label>
                  <input type="number" defaultValue="60" min="15" max="480" />
                </div>
                <div className="config-item">
                  <label>Max Login Attempts</label>
                  <input type="number" defaultValue="5" min="3" max="10" />
                </div>
                <div className="config-item">
                  <label>Password Expiry (days)</label>
                  <input type="number" defaultValue="90" min="30" max="365" />
                </div>
                <div className="config-item">
                  <label>File Upload Max Size (MB)</label>
                  <input type="number" defaultValue="10" min="1" max="100" />
                </div>
                <div className="config-item">
                  <label>Backup Frequency</label>
                  <select defaultValue="daily">
                    <option value="hourly">Hourly</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </div>
                <div className="config-item">
                  <label>Email Notifications</label>
                  <select defaultValue="enabled">
                    <option value="enabled">Enabled</option>
                    <option value="disabled">Disabled</option>
                  </select>
                </div>
              </div>

              <div className="config-actions">
                <button className="btn btn-primary">Save Configuration</button>
                <button className="btn btn-secondary">Reset to Defaults</button>
              </div>
            </div>

            <div className="maintenance-section">
              <h4>Maintenance Tools</h4>
              <div className="maintenance-tools">
                <div className="tool-item">
                  <div className="tool-info">
                    <h5>Database Optimization</h5>
                    <p>Optimize database indexes and clean up old data</p>
                  </div>
                  <button className="btn btn-primary">Run Optimization</button>
                </div>

                <div className="tool-item">
                  <div className="tool-info">
                    <h5>Log Rotation</h5>
                    <p>Archive old log files and compress storage</p>
                  </div>
                  <button className="btn btn-primary">Rotate Logs</button>
                </div>

                <div className="tool-item">
                  <div className="tool-info">
                    <h5>Cache Warming</h5>
                    <p>Pre-populate cache with frequently accessed data</p>
                  </div>
                  <button className="btn btn-primary">Warm Cache</button>
                </div>
              </div>
            </div>
          </div>
        );

      case "testing":
        return (
          <div className="testing-container">
            <IntegrationTesting />
            <DataConsistencyCheck />
          </div>
        );

      case "demo":
        return (
          <div className="demo-container">
            <DemoPreparation />
            <SystemSummary />
          </div>
        );

      default:
        return <div>Content not found</div>;
    }
  };

  return (
    <div className="system-admin">
      <div className="system-tabs">
        <button
          className={`system-tab ${activeTab === "overview" ? "active" : ""}`}
          onClick={() => setActiveTab("overview")}
        >
          System Health
        </button>
        <button
          className={`system-tab ${activeTab === "activity" ? "active" : ""}`}
          onClick={() => setActiveTab("activity")}
        >
          User Activity
        </button>
        <button
          className={`system-tab ${activeTab === "config" ? "active" : ""}`}
          onClick={() => setActiveTab("config")}
        >
          Configuration
        </button>
        <button
          className={`system-tab ${activeTab === "testing" ? "active" : ""}`}
          onClick={() => setActiveTab("testing")}
        >
          Integration Testing
        </button>
        <button
          className={`system-tab ${activeTab === "demo" ? "active" : ""}`}
          onClick={() => setActiveTab("demo")}
        >
          Demo & Summary
        </button>
      </div>

      <div className="system-content">{renderTabContent()}</div>
    </div>
  );
};

export default SystemAdmin;
