import React, { useState, useEffect } from "react";
import ApiService from "../services/api";

const ApiTester = () => {
  const [testResults, setTestResults] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [config, setConfig] = useState(null);

  useEffect(() => {
    // Load API configuration on component mount
    const apiConfig = ApiService.getConfiguration();
    setConfig(apiConfig);
  }, []);

  const runTest = async (testName, testFunction) => {
    setIsLoading(true);
    try {
      const result = await testFunction();
      setTestResults((prev) => ({
        ...prev,
        [testName]: {
          success: true,
          result,
          timestamp: new Date().toISOString(),
        },
      }));
    } catch (error) {
      setTestResults((prev) => ({
        ...prev,
        [testName]: {
          success: false,
          error: error.message,
          timestamp: new Date().toISOString(),
        },
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const testConnectionToBackend = async () => {
    return await ApiService.testConnection();
  };

  const testMockDataValidation = async () => {
    return await ApiService.validateMockData();
  };

  const testSwitchToRealAPI = async () => {
    return await ApiService.switchToRealAPI();
  };

  const testAuthenticationFlow = async () => {
    try {
      // Test login with mock credentials
      const loginResult = await ApiService.login("mydegree", "TempPass123!");

      // Test token verification
      const verifyResult = await ApiService.verifyToken();

      return {
        login: loginResult ? "success" : "failed",
        verify: verifyResult ? "success" : "failed",
        tokenStored: !!localStorage.getItem("authToken"),
      };
    } catch (error) {
      throw new Error(`Authentication test failed: ${error.message}`);
    }
  };

  const testAPIEndpoints = async () => {
    const results = {};

    try {
      // Test student endpoints
      results.studentProfile = await ApiService.getStudentProfile();
      results.studentPrograms = await ApiService.getStudentPrograms();
      results.courses = await ApiService.getCourses();
      results.programs = await ApiService.getPrograms();

      return {
        endpointsTested: 4,
        allSuccessful: true,
        details: results,
      };
    } catch (error) {
      throw new Error(`API endpoints test failed: ${error.message}`);
    }
  };

  const clearTestResults = () => {
    setTestResults({});
  };

  const getStatusColor = (success) => {
    return success ? "#28a745" : "#dc3545";
  };

  const getStatusIcon = (success) => {
    return success ? "✅" : "❌";
  };

  return (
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
        API Service Testing & Debugging
      </h2>

      {/* Configuration Display */}
      {config && (
        <div
          style={{
            marginBottom: "1.5rem",
            padding: "1rem",
            backgroundColor: "#f8f9fa",
            borderRadius: "4px",
          }}
        >
          <h3
            style={{
              fontSize: "1rem",
              fontWeight: "600",
              marginBottom: "0.5rem",
            }}
          >
            Current Configuration
          </h3>
          <div style={{ fontSize: "0.9rem", color: "#666" }}>
            <div>
              <strong>API URL:</strong> {config.API_BASE_URL}
            </div>
            <div>
              <strong>Using Mock Data:</strong>{" "}
              {config.USE_MOCK_DATA ? "Yes" : "No"}
            </div>
            <div>
              <strong>Debug Mode:</strong>{" "}
              {config.DEBUG_MODE ? "Enabled" : "Disabled"}
            </div>
            <div>
              <strong>Environment:</strong> {config.ENVIRONMENT}
            </div>
          </div>
        </div>
      )}

      {/* Test Buttons */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        <button
          onClick={() => runTest("connection", testConnectionToBackend)}
          disabled={isLoading}
          className="btn btn-primary"
          style={{ padding: "0.75rem" }}
        >
          Test Backend Connection
        </button>

        <button
          onClick={() => runTest("mockValidation", testMockDataValidation)}
          disabled={isLoading}
          className="btn btn-primary"
          style={{ padding: "0.75rem" }}
        >
          Validate Mock Data
        </button>

        <button
          onClick={() => runTest("apiSwitch", testSwitchToRealAPI)}
          disabled={isLoading}
          className="btn btn-primary"
          style={{ padding: "0.75rem" }}
        >
          Test API Switch
        </button>

        <button
          onClick={() => runTest("authentication", testAuthenticationFlow)}
          disabled={isLoading}
          className="btn btn-primary"
          style={{ padding: "0.75rem" }}
        >
          Test Authentication
        </button>

        <button
          onClick={() => runTest("endpoints", testAPIEndpoints)}
          disabled={isLoading}
          className="btn btn-primary"
          style={{ padding: "0.75rem" }}
        >
          Test API Endpoints
        </button>

        <button
          onClick={clearTestResults}
          disabled={isLoading}
          className="btn btn-secondary"
          style={{ padding: "0.75rem" }}
        >
          Clear Results
        </button>
      </div>

      {/* Loading Indicator */}
      {isLoading && (
        <div style={{ textAlign: "center", margin: "1rem 0" }}>
          <div
            style={{
              width: "30px",
              height: "30px",
              border: "3px solid #f3f3f3",
              borderTop: "3px solid #007bff",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              margin: "0 auto",
            }}
          ></div>
          <p style={{ marginTop: "0.5rem", color: "#666" }}>Running test...</p>
        </div>
      )}

      {/* Test Results */}
      {Object.keys(testResults).length > 0 && (
        <div>
          <h3
            style={{
              fontSize: "1rem",
              fontWeight: "600",
              marginBottom: "1rem",
            }}
          >
            Test Results
          </h3>
          {Object.entries(testResults).map(([testName, result]) => (
            <div
              key={testName}
              style={{
                marginBottom: "1rem",
                padding: "1rem",
                backgroundColor: result.success ? "#d4edda" : "#f8d7da",
                borderRadius: "4px",
                border: `1px solid ${result.success ? "#c3e6cb" : "#f5c6cb"}`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "0.5rem",
                }}
              >
                <h4
                  style={{ margin: 0, color: getStatusColor(result.success) }}
                >
                  {getStatusIcon(result.success)} {testName}
                </h4>
                <span style={{ fontSize: "0.8rem", color: "#666" }}>
                  {new Date(result.timestamp).toLocaleTimeString()}
                </span>
              </div>

              {result.success ? (
                <div style={{ fontSize: "0.9rem" }}>
                  <strong>Result:</strong>
                  <pre
                    style={{
                      backgroundColor: "white",
                      padding: "0.5rem",
                      borderRadius: "4px",
                      marginTop: "0.5rem",
                      fontSize: "0.8rem",
                      maxHeight: "200px",
                      overflow: "auto",
                    }}
                  >
                    {JSON.stringify(result.result, null, 2)}
                  </pre>
                </div>
              ) : (
                <div style={{ fontSize: "0.9rem", color: "#721c24" }}>
                  <strong>Error:</strong> {result.error}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Instructions */}
      <div
        style={{
          marginTop: "1.5rem",
          padding: "1rem",
          backgroundColor: "#e7f3ff",
          borderRadius: "4px",
        }}
      >
        <h4
          style={{
            fontSize: "0.95rem",
            fontWeight: "600",
            marginBottom: "0.5rem",
          }}
        >
          Testing Instructions:
        </h4>
        <ul
          style={{
            fontSize: "0.85rem",
            color: "#666",
            margin: 0,
            paddingLeft: "1.5rem",
          }}
        >
          <li>
            <strong>Backend Connection:</strong> Tests if your Express server is
            running on localhost:5000
          </li>
          <li>
            <strong>Mock Data Validation:</strong> Ensures all mock data
            structures are valid
          </li>
          <li>
            <strong>API Switch:</strong> Tests ability to switch between mock
            and real APIs
          </li>
          <li>
            <strong>Authentication:</strong> Tests complete login flow with mock
            credentials
          </li>
          <li>
            <strong>API Endpoints:</strong> Tests all major API service methods
          </li>
        </ul>
      </div>
    </div>
  );
};

export default ApiTester;
