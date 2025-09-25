// src/components/common/ApiConnectionTest.tsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import apiService from "../../services/api";
import studentService from "../../services/studentService";
import facultyService from "../../services/facultyService";
import adminService from "../../services/adminService";
import "./ApiConnectionTest.css";

const ApiConnectionTest: React.FC = () => {
  const { user } = useAuth();
  const [testResults, setTestResults] = useState<{
    health: { status: string; message: string };
    roleSpecific: { status: string; message: string };
    backend: { status: string; message: string };
  }>({
    health: { status: "pending", message: "Testing..." },
    roleSpecific: { status: "pending", message: "Testing..." },
    backend: { status: "pending", message: "Testing..." },
  });

  useEffect(() => {
    runTests();
  }, [user]);

  const runTests = async () => {
    // Test 1: Health Check
    try {
      const healthResponse = await apiService.healthCheck();
      setTestResults((prev) => ({
        ...prev,
        health: {
          status: healthResponse.success ? "success" : "error",
          message: healthResponse.success
            ? "Backend is healthy"
            : "Health check failed",
        },
      }));
    } catch (error) {
      setTestResults((prev) => ({
        ...prev,
        health: {
          status: "error",
          message: "Cannot connect to backend server",
        },
      }));
    }

    // Test 2: Role-specific API
    if (user) {
      try {
        let roleResponse: any = null; // Explicitly type as any

        switch (user.role) {
          case "student":
            roleResponse = await studentService.getProfile();
            break;
          case "faculty":
            roleResponse = await facultyService.getAdvisees();
            break;
          case "admin":
            roleResponse = await adminService.getSystemOverview();
            break;
          default:
            roleResponse = { success: false, message: "Unknown role" };
        }

        setTestResults((prev) => ({
          ...prev,
          roleSpecific: {
            status: roleResponse?.success ? "success" : "error",
            message: roleResponse?.success
              ? `${user.role} API working correctly`
              : `${user.role} API failed: ${
                  roleResponse?.message || "Unknown error"
                }`,
          },
        }));
      } catch (error) {
        setTestResults((prev) => ({
          ...prev,
          roleSpecific: {
            status: "error",
            message: `${user.role} API connection failed`,
          },
        }));
      }
    }

    // Test 3: Backend Server Status
    try {
      // Use the same API base URL but remove '/api' for health endpoint
      const baseUrl =
        process.env.REACT_APP_API_URL || "http://localhost:5000/api";
      const healthUrl = baseUrl.replace("/api", "/health");

      const response = await fetch(healthUrl);
      const data = await response.json();
      setTestResults((prev) => ({
        ...prev,
        backend: {
          status: response.ok ? "success" : "error",
          message: response.ok
            ? "Backend server running"
            : "Backend server error",
        },
      }));
    } catch (error) {
      const baseUrl =
        process.env.REACT_APP_API_URL || "http://localhost:5000/api";
      const healthUrl = baseUrl.replace("/api", "/health");

      setTestResults((prev) => ({
        ...prev,
        backend: {
          status: "error",
          message: `Backend server not reachable at ${healthUrl}`,
        },
      }));
    }
  };

  return (
    <div className="api-connection-test">
      <h4>API Connection Status</h4>
      <div className="test-results">
        <div className={`test-item ${testResults.health.status}`}>
          <span className="test-label">Health Check:</span>
          <span className="test-status">{testResults.health.message}</span>
        </div>
        <div className={`test-item ${testResults.roleSpecific.status}`}>
          <span className="test-label">Role API:</span>
          <span className="test-status">
            {testResults.roleSpecific.message}
          </span>
        </div>
        <div className={`test-item ${testResults.backend.status}`}>
          <span className="test-label">Backend Server:</span>
          <span className="test-status">{testResults.backend.message}</span>
        </div>
      </div>
      <button className="btn btn-sm" onClick={runTests}>
        Retest Connection
      </button>
    </div>
  );
};

export default ApiConnectionTest;
