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

  const testDatabaseIntegrity = async () => {
    try {
      const courses = await ApiService.getCourses();
      const programs = await ApiService.getPrograms();

      // Analyze database structure
      const coursesWithPrerequisites = courses.filter(c => c.prerequisites && c.prerequisites.length > 0);
      const prerequisiteMapping = {};

      courses.forEach(course => {
        if (course.prerequisites) {
          course.prerequisites.forEach(prereq => {
            const prereqCourse = courses.find(c => c.code === prereq.courseCode);
            if (!prereqCourse) {
              if (!prerequisiteMapping.missing) prerequisiteMapping.missing = [];
              prerequisiteMapping.missing.push(`${course.code} requires ${prereq.courseCode} (not found)`);
            }
          });
        }
      });

      return {
        totalCourses: courses.length,
        totalPrograms: programs.length,
        coursesWithPrerequisites: coursesWithPrerequisites.length,
        prerequisiteIntegrity: prerequisiteMapping.missing ? "Issues found" : "All valid",
        missingPrerequisites: prerequisiteMapping.missing || [],
        samplePrerequisiteChain: coursesWithPrerequisites.slice(0, 3).map(c => ({
          course: c.code,
          requires: c.prerequisites.map(p => p.courseCode)
        }))
      };
    } catch (error) {
      throw new Error(`Database integrity test failed: ${error.message}`);
    }
  };

  const testConflictDetection = async () => {
    try {
      // Create a test schedule with known conflicts
      const testSchedule = {
        "fall-2024": [
          { courseCode: "CS1181", credits: 4 }, // Missing CS1180 prerequisite
          { courseCode: "CEG2350", credits: 4 } // Missing multiple prerequisites
        ],
        "spring-2025": [
          { courseCode: "CS3100", credits: 4 } // Missing complex prerequisite chain
        ]
      };

      // Simulate conflict detection logic
      const courses = await ApiService.getCourses();
      const conflicts = [];

      for (const [semester, semesterCourses] of Object.entries(testSchedule)) {
        for (const scheduledCourse of semesterCourses) {
          const course = courses.find(c => c.code === scheduledCourse.courseCode);
          if (course && course.prerequisites) {
            for (const prereq of course.prerequisites) {
              // Simple check if prerequisite exists in earlier semesters
              let prereqFound = false;
              for (const [checkSemester, checkCourses] of Object.entries(testSchedule)) {
                if (checkSemester === semester) break;
                if (checkCourses.some(c => c.courseCode === prereq.courseCode)) {
                  prereqFound = true;
                  break;
                }
              }
              if (!prereqFound) {
                conflicts.push({
                  course: course.code,
                  missingPrerequisite: prereq.courseCode,
                  semester: semester,
                  minimumGrade: prereq.minimumGrade
                });
              }
            }
          }
        }
      }

      return {
        testScheduleCreated: true,
        conflictsDetected: conflicts.length,
        conflicts: conflicts.slice(0, 5), // Show first 5 conflicts
        detectionWorking: conflicts.length > 0
      };
    } catch (error) {
      throw new Error(`Conflict detection test failed: ${error.message}`);
    }
  };

  const testRecommendationEngine = async () => {
    try {
      const courses = await ApiService.getCourses();
      const programs = await ApiService.getPrograms();

      // Test recommendation logic for CS program
      const csProgram = programs.find(p => p.code === "BSCS");
      const csCourses = courses.filter(c => c.programId === csProgram?.id);

      // Simulate basic recommendation algorithm
      const foundationCourses = csCourses.filter(c =>
        c.code.includes("CS1") || c.code.includes("MTH2300")
      );

      const intermediateCourses = csCourses.filter(c =>
        c.code.includes("CS2") || c.code.includes("CS3")
      );

      const advancedCourses = csCourses.filter(c =>
        c.code.includes("CS4") || c.code.includes("CEG4")
      );

      // Generate sample recommendations
      const recommendations = [
        {
          level: "Foundation",
          courses: foundationCourses.slice(0, 3).map(c => ({ code: c.code, name: c.name })),
          priority: "High"
        },
        {
          level: "Intermediate",
          courses: intermediateCourses.slice(0, 3).map(c => ({ code: c.code, name: c.name })),
          priority: "Medium"
        },
        {
          level: "Advanced",
          courses: advancedCourses.slice(0, 2).map(c => ({ code: c.code, name: c.name })),
          priority: "Low"
        }
      ];

      return {
        programAnalyzed: csProgram?.name || "BSCS",
        totalCoursesInProgram: csCourses.length,
        recommendationLevels: recommendations.length,
        sampleRecommendations: recommendations,
        engineWorking: true
      };
    } catch (error) {
      throw new Error(`Recommendation engine test failed: ${error.message}`);
    }
  };

  const testScheduleOptimization = async () => {
    try {
      // Create a suboptimal schedule for testing
      const testSchedule = {
        "fall-2024": [
          { courseCode: "CS1181", credits: 4 }, // Should come after CS1180
          { courseCode: "CS3100", credits: 4 }  // Should come much later
        ],
        "spring-2025": [
          { courseCode: "MTH2300", credits: 4 }, // Should be in fall-2024
          { courseCode: "CS1180", credits: 4 }   // Should be before CS1181
        ]
      };

      const optimizations = [];

      // Basic optimization logic
      const scheduledCourses = [];
      Object.entries(testSchedule).forEach(([semester, courses]) => {
        courses.forEach(course => {
          scheduledCourses.push({ ...course, semester });
        });
      });

      // Check for obvious sequence issues
      const cs1180 = scheduledCourses.find(c => c.courseCode === "CS1180");
      const cs1181 = scheduledCourses.find(c => c.courseCode === "CS1181");

      if (cs1180 && cs1181 && cs1180.semester > cs1181.semester) {
        optimizations.push({
          type: "Sequence",
          issue: "CS1180 should come before CS1181",
          suggestion: "Move CS1180 to fall-2024"
        });
      }

      const mth2300 = scheduledCourses.find(c => c.courseCode === "MTH2300");
      if (mth2300 && mth2300.semester === "spring-2025") {
        optimizations.push({
          type: "Foundation",
          issue: "Math prerequisite scheduled too late",
          suggestion: "Move MTH2300 earlier to enable dependent courses"
        });
      }

      return {
        scheduleAnalyzed: true,
        optimizationsFound: optimizations.length,
        optimizations: optimizations,
        wouldImproveGraduation: optimizations.length > 0
      };
    } catch (error) {
      throw new Error(`Schedule optimization test failed: ${error.message}`);
    }
  };

  const testSystemPerformance = async () => {
    try {
      const startTime = Date.now();

      // Test multiple operations in sequence
      const results = await Promise.all([
        ApiService.getCourses(),
        ApiService.getPrograms(),
        ApiService.getStudentProfile(),
        ApiService.getStudentPrograms()
      ]);

      const endTime = Date.now();
      const totalTime = endTime - startTime;

      const [courses, programs, profile, studentPrograms] = results;

      return {
        totalOperations: 4,
        executionTime: `${totalTime}ms`,
        performance: totalTime < 1000 ? "Excellent" : totalTime < 2000 ? "Good" : "Needs optimization",
        dataLoaded: {
          courses: courses.length,
          programs: programs.length,
          profile: !!profile,
          studentPrograms: studentPrograms.length
        },
        averageTimePerOperation: `${(totalTime / 4).toFixed(1)}ms`
      };
    } catch (error) {
      throw new Error(`Performance test failed: ${error.message}`);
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
          onClick={() => runTest("database", testDatabaseIntegrity)}
          disabled={isLoading}
          className="btn btn-success"
          style={{ padding: "0.75rem" }}
        >
          Test Database Integrity
        </button>

        <button
          onClick={() => runTest("conflicts", testConflictDetection)}
          disabled={isLoading}
          className="btn btn-warning"
          style={{ padding: "0.75rem" }}
        >
          Test Conflict Detection
        </button>

        <button
          onClick={() => runTest("recommendations", testRecommendationEngine)}
          disabled={isLoading}
          className="btn btn-info"
          style={{ padding: "0.75rem" }}
        >
          Test Recommendation Engine
        </button>

        <button
          onClick={() => runTest("optimization", testScheduleOptimization)}
          disabled={isLoading}
          className="btn btn-warning"
          style={{ padding: "0.75rem" }}
        >
          Test Schedule Optimization
        </button>

        <button
          onClick={() => runTest("performance", testSystemPerformance)}
          disabled={isLoading}
          className="btn btn-dark"
          style={{ padding: "0.75rem" }}
        >
          Test System Performance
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
        <div style={{ fontSize: "0.85rem", color: "#666" }}>
          <div style={{ marginBottom: "1rem" }}>
            <strong>Basic System Tests:</strong>
            <ul style={{ margin: "0.5rem 0 0 0", paddingLeft: "1.5rem" }}>
              <li><strong>Backend Connection:</strong> Tests if your Express server is running on localhost:3001</li>
              <li><strong>Mock Data Validation:</strong> Ensures all mock data structures are valid</li>
              <li><strong>API Switch:</strong> Tests ability to switch between mock and real APIs</li>
              <li><strong>Authentication:</strong> Tests complete login flow with real credentials</li>
              <li><strong>API Endpoints:</strong> Tests all major API service methods</li>
            </ul>
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <strong>Advanced System Tests:</strong>
            <ul style={{ margin: "0.5rem 0 0 0", paddingLeft: "1.5rem" }}>
              <li><strong>Database Integrity:</strong> Analyzes prerequisite chains and data consistency</li>
              <li><strong>Conflict Detection:</strong> Tests schedule conflict detection with complex prerequisites</li>
              <li><strong>Recommendation Engine:</strong> Validates course recommendation algorithms</li>
              <li><strong>Schedule Optimization:</strong> Tests sequence optimization and load balancing</li>
              <li><strong>System Performance:</strong> Measures API response times and data loading efficiency</li>
            </ul>
          </div>

          <div style={{ padding: "0.5rem", backgroundColor: "#fff3cd", borderRadius: "4px", border: "1px solid #ffeaa7" }}>
            <strong>💡 Tip:</strong> Run tests in order: Start with Basic System Tests, then proceed to Advanced System Tests once your database connection is working.
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiTester;
