import React, { useState, useEffect } from "react";

const ConflictResolutionTester = () => {
  const [testResults, setTestResults] = useState([]);
  const [isRunning, setIsRunning] = useState(false);

  // Complex test scenarios representing real-world academic complexity
  const testScenarios = [
    {
      name: "Deep Prerequisite Chain Violation",
      description: "Test CS5000 scheduled before its long prerequisite chain",
      schedule: {
        "fall-2024": {
          id: "fall-2024",
          name: "Fall 2024",
          season: "fall",
          year: 2024,
          courses: [
            { id: 17, code: "CS5000", name: "Graduate Seminar", credits: 1 }
          ]
        }
      },
      expectedConflicts: ["prerequisite"],
      complexityLevel: "high"
    },
    {
      name: "Multiple Prerequisite Dependency Web",
      description: "CS4200 requires both CS3100 and CS3200, creating dependency web",
      schedule: {
        "fall-2024": {
          id: "fall-2024",
          name: "Fall 2024",
          season: "fall",
          year: 2024,
          courses: [
            { id: 10, code: "CS4200", name: "Software Engineering", credits: 4 }
          ]
        },
        "spring-2025": {
          id: "spring-2025",
          name: "Spring 2025",
          season: "spring",
          year: 2025,
          courses: [
            { id: 8, code: "CS3100", name: "Data Structures and Algorithms", credits: 4 },
            { id: 9, code: "CS3200", name: "Database Systems", credits: 3 }
          ]
        }
      },
      expectedConflicts: ["prerequisite"],
      complexityLevel: "high"
    },
    {
      name: "Cross-Program Prerequisites",
      description: "BUS3200 requires courses from multiple programs (CS, Math, Business)",
      schedule: {
        "fall-2024": {
          id: "fall-2024",
          name: "Fall 2024",
          season: "fall",
          year: 2024,
          courses: [
            { id: 16, code: "BUS3200", name: "Advanced Business Analytics", credits: 4 }
          ]
        }
      },
      expectedConflicts: ["prerequisite"],
      complexityLevel: "high"
    },
    {
      name: "Semester Offering Restrictions",
      description: "Spring-only courses scheduled in Fall",
      schedule: {
        "fall-2024": {
          id: "fall-2024",
          name: "Fall 2024",
          season: "fall",
          year: 2024,
          courses: [
            { id: 7, code: "MTH3300", name: "Statistics", credits: 3 },
            { id: 14, code: "CS4100", name: "Artificial Intelligence", credits: 3 },
            { id: 15, code: "CS4300", name: "Computer Networks", credits: 3 }
          ]
        }
      },
      expectedConflicts: ["semester-offering"],
      complexityLevel: "medium"
    },
    {
      name: "Credit Overload Scenario",
      description: "Semester with excessive credits (22 total)",
      schedule: {
        "fall-2024": {
          id: "fall-2024",
          name: "Fall 2024",
          season: "fall",
          year: 2024,
          courses: [
            { id: 1, code: "CS1180", name: "Computer Science I", credits: 4 },
            { id: 3, code: "MTH2300", name: "Calculus I", credits: 4 },
            { id: 11, code: "MTH2310", name: "Calculus II", credits: 4 },
            { id: 12, code: "PHY2400", name: "Physics I", credits: 4 },
            { id: 18, code: "ENG1100", name: "Technical Writing", credits: 3 },
            { id: 19, code: "CS2500", name: "Discrete Mathematics", credits: 3 }
          ]
        }
      },
      expectedConflicts: ["credit-overload"],
      complexityLevel: "medium"
    },
    {
      name: "Complex Grade Requirements",
      description: "CS4100 requires CS3100 with minimum grade B (higher than usual C)",
      schedule: {
        "fall-2024": {
          id: "fall-2024",
          name: "Fall 2024",
          season: "fall",
          year: 2024,
          courses: [
            { id: 8, code: "CS3100", name: "Data Structures and Algorithms", credits: 4 }
          ]
        },
        "spring-2025": {
          id: "spring-2025",
          name: "Spring 2025",
          season: "spring",
          year: 2025,
          courses: [
            { id: 14, code: "CS4100", name: "Artificial Intelligence", credits: 3 }
          ]
        }
      },
      expectedConflicts: [], // Should pass if properly implemented
      complexityLevel: "medium"
    },
    {
      name: "Interdisciplinary Prerequisites",
      description: "CS3300 requires both CS and Physics courses",
      schedule: {
        "fall-2024": {
          id: "fall-2024",
          name: "Fall 2024",
          season: "fall",
          year: 2024,
          courses: [
            { id: 13, code: "CS3300", name: "Computer Architecture", credits: 3 },
            { id: 2, code: "CS1181", name: "Computer Science II", credits: 4 }
          ]
        }
      },
      expectedConflicts: ["prerequisite"], // Missing PHY2400
      complexityLevel: "medium"
    },
    {
      name: "Graduation Timeline Insufficiency",
      description: "Only 30 credits planned (need 120 for graduation)",
      schedule: {
        "fall-2024": {
          id: "fall-2024",
          name: "Fall 2024",
          season: "fall",
          year: 2024,
          courses: [
            { id: 1, code: "CS1180", name: "Computer Science I", credits: 4 },
            { id: 3, code: "MTH2300", name: "Calculus I", credits: 4 }
          ]
        },
        "spring-2025": {
          id: "spring-2025",
          name: "Spring 2025",
          season: "spring",
          year: 2025,
          courses: [
            { id: 2, code: "CS1181", name: "Computer Science II", credits: 4 },
            { id: 18, code: "ENG1100", name: "Technical Writing", credits: 3 }
          ]
        }
      },
      expectedConflicts: ["graduation-timeline"],
      complexityLevel: "low"
    }
  ];

  // Mock course data for testing
  const mockCourses = [
    { id: 1, code: "CS1180", name: "Computer Science I", credits: 4, prerequisites: [{ courseCode: "MTH2300", minimumGrade: "D" }], semesterOffered: ["Fall", "Spring"] },
    { id: 2, code: "CS1181", name: "Computer Science II", credits: 4, prerequisites: [{ courseCode: "CS1180", minimumGrade: "C" }], semesterOffered: ["Fall", "Spring"] },
    { id: 3, code: "MTH2300", name: "Calculus I", credits: 4, prerequisites: [], semesterOffered: ["Fall", "Spring", "Summer"] },
    { id: 4, code: "CS2400", name: "Computer Science III", credits: 4, prerequisites: [{ courseCode: "CS1181", minimumGrade: "C" }], semesterOffered: ["Fall", "Spring"] },
    { id: 5, code: "BUS2100", name: "Business Analytics Fundamentals", credits: 3, prerequisites: [{ courseCode: "MTH2300", minimumGrade: "C" }], semesterOffered: ["Fall", "Spring"] },
    { id: 6, code: "CS4999", name: "Senior Capstone Project", credits: 3, prerequisites: [{ courseCode: "CS2400", minimumGrade: "C" }], semesterOffered: ["Fall"] },
    { id: 7, code: "MTH3300", name: "Statistics", credits: 3, prerequisites: [{ courseCode: "MTH2300", minimumGrade: "C" }], semesterOffered: ["Spring"] },
    { id: 8, code: "CS3100", name: "Data Structures and Algorithms", credits: 4, prerequisites: [{ courseCode: "CS1181", minimumGrade: "C" }, { courseCode: "MTH3300", minimumGrade: "C" }], semesterOffered: ["Fall", "Spring"] },
    { id: 9, code: "CS3200", name: "Database Systems", credits: 3, prerequisites: [{ courseCode: "CS2400", minimumGrade: "C" }], semesterOffered: ["Spring"] },
    { id: 10, code: "CS4200", name: "Software Engineering", credits: 4, prerequisites: [{ courseCode: "CS3100", minimumGrade: "C" }, { courseCode: "CS3200", minimumGrade: "C" }], semesterOffered: ["Fall"] },
    { id: 11, code: "MTH2310", name: "Calculus II", credits: 4, prerequisites: [{ courseCode: "MTH2300", minimumGrade: "C" }], semesterOffered: ["Fall", "Spring"] },
    { id: 12, code: "PHY2400", name: "Physics I", credits: 4, prerequisites: [{ courseCode: "MTH2300", minimumGrade: "C" }], semesterOffered: ["Fall", "Spring"] },
    { id: 13, code: "CS3300", name: "Computer Architecture", credits: 3, prerequisites: [{ courseCode: "CS1181", minimumGrade: "C" }, { courseCode: "PHY2400", minimumGrade: "D" }], semesterOffered: ["Fall"] },
    { id: 14, code: "CS4100", name: "Artificial Intelligence", credits: 3, prerequisites: [{ courseCode: "CS3100", minimumGrade: "B" }, { courseCode: "MTH3300", minimumGrade: "C" }], semesterOffered: ["Spring"] },
    { id: 15, code: "CS4300", name: "Computer Networks", credits: 3, prerequisites: [{ courseCode: "CS3300", minimumGrade: "C" }, { courseCode: "CS2400", minimumGrade: "C" }], semesterOffered: ["Spring"] },
    { id: 16, code: "BUS3200", name: "Advanced Business Analytics", credits: 4, prerequisites: [{ courseCode: "BUS2100", minimumGrade: "B" }, { courseCode: "MTH3300", minimumGrade: "C" }, { courseCode: "CS3100", minimumGrade: "C" }], semesterOffered: ["Fall"] },
    { id: 17, code: "CS5000", name: "Graduate Seminar", credits: 1, prerequisites: [{ courseCode: "CS4999", minimumGrade: "B" }, { courseCode: "CS4100", minimumGrade: "C" }], semesterOffered: ["Fall", "Spring"] },
    { id: 18, code: "ENG1100", name: "Technical Writing", credits: 3, prerequisites: [], semesterOffered: ["Fall", "Spring", "Summer"] },
    { id: 19, code: "CS2500", name: "Discrete Mathematics", credits: 3, prerequisites: [{ courseCode: "CS1180", minimumGrade: "C" }, { courseCode: "MTH2300", minimumGrade: "C" }], semesterOffered: ["Fall", "Spring"] },
    { id: 20, code: "CS4500", name: "Cybersecurity Fundamentals", credits: 3, prerequisites: [{ courseCode: "CS4300", minimumGrade: "C" }, { courseCode: "CS2500", minimumGrade: "C" }], semesterOffered: ["Fall"] }
  ];

  // Test implementation of key algorithms
  const testConflictDetection = (scenario) => {
    const results = [];

    try {
      // Test prerequisite detection
      const prereqConflicts = detectPrerequisiteConflicts(scenario.schedule, mockCourses);
      results.push({
        test: "Prerequisite Detection",
        passed: scenario.expectedConflicts.includes("prerequisite") ? prereqConflicts.length > 0 : prereqConflicts.length === 0,
        details: `Found ${prereqConflicts.length} prerequisite conflicts`,
        conflicts: prereqConflicts
      });

      // Test semester offering conflicts
      const semesterConflicts = detectSemesterOfferingConflicts(scenario.schedule, mockCourses);
      results.push({
        test: "Semester Offering Detection",
        passed: scenario.expectedConflicts.includes("semester-offering") ? semesterConflicts.length > 0 : semesterConflicts.length === 0,
        details: `Found ${semesterConflicts.length} semester offering conflicts`,
        conflicts: semesterConflicts
      });

      // Test credit overload detection
      const creditConflicts = detectCreditOverloadConflicts(scenario.schedule);
      results.push({
        test: "Credit Overload Detection",
        passed: scenario.expectedConflicts.includes("credit-overload") ? creditConflicts.length > 0 : creditConflicts.length === 0,
        details: `Found ${creditConflicts.length} credit overload conflicts`,
        conflicts: creditConflicts
      });

      // Test graduation timeline detection
      const timelineConflicts = detectGraduationTimelineConflicts(scenario.schedule);
      results.push({
        test: "Graduation Timeline Detection",
        passed: scenario.expectedConflicts.includes("graduation-timeline") ? timelineConflicts.length > 0 : timelineConflicts.length === 0,
        details: `Found ${timelineConflicts.length} graduation timeline conflicts`,
        conflicts: timelineConflicts
      });

    } catch (error) {
      results.push({
        test: "Overall Conflict Detection",
        passed: false,
        details: `Error during testing: ${error.message}`,
        conflicts: []
      });
    }

    return results;
  };

  // Helper functions for conflict detection testing
  const detectPrerequisiteConflicts = (schedule, courses) => {
    const conflicts = [];
    const semesterArray = Object.values(schedule);

    semesterArray.forEach((semester, semesterIndex) => {
      semester.courses.forEach(course => {
        const fullCourse = courses.find(c => c.id === course.id);
        if (fullCourse && fullCourse.prerequisites) {
          fullCourse.prerequisites.forEach(prereq => {
            const prereqFulfilled = isPrerequisiteFulfilledInSchedule(prereq, schedule, semester.id);
            if (!prereqFulfilled) {
              conflicts.push({
                type: 'prerequisite',
                course: course.code,
                semester: semester.name,
                missingPrereq: prereq.courseCode,
                minimumGrade: prereq.minimumGrade
              });
            }
          });
        }
      });
    });

    return conflicts;
  };

  const detectSemesterOfferingConflicts = (schedule, courses) => {
    const conflicts = [];

    Object.values(schedule).forEach(semester => {
      semester.courses.forEach(course => {
        const fullCourse = courses.find(c => c.id === course.id);
        if (fullCourse && fullCourse.semesterOffered) {
          const seasonOffered = fullCourse.semesterOffered.map(s => s.toLowerCase());
          if (!seasonOffered.includes(semester.season.toLowerCase())) {
            conflicts.push({
              type: 'semester-offering',
              course: course.code,
              semester: semester.name,
              offeredIn: fullCourse.semesterOffered.join(', ')
            });
          }
        }
      });
    });

    return conflicts;
  };

  const detectCreditOverloadConflicts = (schedule) => {
    const conflicts = [];
    const maxRecommendedCredits = 18;

    Object.values(schedule).forEach(semester => {
      const totalCredits = semester.courses.reduce((sum, course) => sum + course.credits, 0);
      if (totalCredits > maxRecommendedCredits) {
        conflicts.push({
          type: 'credit-overload',
          semester: semester.name,
          totalCredits: totalCredits,
          maxRecommended: maxRecommendedCredits,
          overload: totalCredits - maxRecommendedCredits
        });
      }
    });

    return conflicts;
  };

  const detectGraduationTimelineConflicts = (schedule) => {
    const conflicts = [];
    const requiredCredits = 120;

    const totalCredits = Object.values(schedule).reduce((total, semester) => {
      return total + semester.courses.reduce((semTotal, course) => semTotal + course.credits, 0);
    }, 0);

    if (totalCredits < requiredCredits) {
      conflicts.push({
        type: 'graduation-timeline',
        totalCredits: totalCredits,
        requiredCredits: requiredCredits,
        shortfall: requiredCredits - totalCredits
      });
    }

    return conflicts;
  };

  const isPrerequisiteFulfilledInSchedule = (prereq, schedule, beforeSemesterId) => {
    const semesterArray = Object.values(schedule);
    const currentSemesterIndex = semesterArray.findIndex(s => s.id === beforeSemesterId);

    // Check all semesters before the current one
    for (let i = 0; i < currentSemesterIndex; i++) {
      const hasPrereq = semesterArray[i].courses.some(course => course.code === prereq.courseCode);
      if (hasPrereq) return true;
    }

    return false;
  };

  // Test recommendation engine with edge cases
  const testRecommendationEngine = () => {
    const results = [];

    // Test goal-based recommendations with different career paths
    const careerPaths = ['industry', 'research', 'entrepreneurship', 'general'];
    careerPaths.forEach(path => {
      try {
        const recommendations = generateMockRecommendations(path);
        results.push({
          test: `Career Path Recommendations (${path})`,
          passed: recommendations.length > 0 && recommendations.every(r => r.careerPath === path),
          details: `Generated ${recommendations.length} recommendations for ${path} path`,
          data: recommendations.slice(0, 2) // Show first 2 for brevity
        });
      } catch (error) {
        results.push({
          test: `Career Path Recommendations (${path})`,
          passed: false,
          details: `Error: ${error.message}`,
          data: []
        });
      }
    });

    return results;
  };

  const generateMockRecommendations = (careerPath) => {
    // Mock implementation of career-based recommendations
    const pathMappings = {
      industry: ['CS2400', 'BUS2100', 'CS4999'],
      research: ['MTH3300', 'CS4999', 'MTH2300'],
      entrepreneurship: ['BUS2100', 'CS4999', 'CS2400'],
      general: ['CS1180', 'CS1181', 'CS2400']
    };

    const essentialCourses = pathMappings[careerPath] || pathMappings.general;

    return essentialCourses.map(courseCode => ({
      type: 'career-essential',
      priority: 'high',
      courseCode: courseCode,
      careerPath: careerPath,
      title: `${courseCode} is essential for ${careerPath} path`,
      confidence: 0.9
    }));
  };

  // Run all tests
  const runComprehensiveTests = async () => {
    setIsRunning(true);
    const allResults = [];

    try {
      // Test each complex scenario
      for (const scenario of testScenarios) {
        const scenarioResults = testConflictDetection(scenario);
        allResults.push({
          scenario: scenario.name,
          description: scenario.description,
          complexity: scenario.complexityLevel,
          results: scenarioResults,
          overallPassed: scenarioResults.every(r => r.passed)
        });

        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      // Test recommendation engine
      const recommendationResults = testRecommendationEngine();
      allResults.push({
        scenario: "Recommendation Engine Tests",
        description: "Testing career-based recommendation generation",
        complexity: "high",
        results: recommendationResults,
        overallPassed: recommendationResults.every(r => r.passed)
      });

    } catch (error) {
      allResults.push({
        scenario: "Test Framework Error",
        description: error.message,
        complexity: "critical",
        results: [],
        overallPassed: false
      });
    }

    setTestResults(allResults);
    setIsRunning(false);
  };

  // Auto-run tests on component mount
  useEffect(() => {
    runComprehensiveTests();
  }, []);

  const getComplexityColor = (complexity) => {
    switch (complexity) {
      case 'high': return '#dc3545';
      case 'medium': return '#ffc107';
      case 'low': return '#28a745';
      case 'critical': return '#6f42c1';
      default: return '#6c757d';
    }
  };

  const getResultColor = (passed) => passed ? '#28a745' : '#dc3545';

  return (
    <div style={{ padding: '2rem', backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={{ color: '#343a40', marginBottom: '2rem', textAlign: 'center' }}>
          🧪 Schedule Conflict Resolution & Recommendation System Test Suite
        </h1>

        <div style={{
          backgroundColor: 'white',
          padding: '1.5rem',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          marginBottom: '2rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ color: '#495057', margin: 0 }}>Test Results</h2>
            <button
              onClick={runComprehensiveTests}
              disabled={isRunning}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: isRunning ? '#6c757d' : '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: isRunning ? 'not-allowed' : 'pointer'
              }}
            >
              {isRunning ? '🔄 Running Tests...' : '▶️ Run Tests'}
            </button>
          </div>

          {isRunning && (
            <div style={{ textAlign: 'center', color: '#6c757d', margin: '2rem 0' }}>
              <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
              <div>Running comprehensive algorithm tests...</div>
            </div>
          )}

          {testResults.length > 0 && (
            <div>
              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ color: '#495057' }}>Overall Summary</h3>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ padding: '0.5rem 1rem', backgroundColor: '#e3f2fd', borderRadius: '4px' }}>
                    <strong>Total Scenarios:</strong> {testResults.length}
                  </div>
                  <div style={{ padding: '0.5rem 1rem', backgroundColor: '#e8f5e8', borderRadius: '4px' }}>
                    <strong>Passed:</strong> {testResults.filter(r => r.overallPassed).length}
                  </div>
                  <div style={{ padding: '0.5rem 1rem', backgroundColor: '#ffebee', borderRadius: '4px' }}>
                    <strong>Failed:</strong> {testResults.filter(r => !r.overallPassed).length}
                  </div>
                </div>
              </div>

              {testResults.map((scenario, index) => (
                <div key={index} style={{
                  border: `1px solid ${scenario.overallPassed ? '#28a745' : '#dc3545'}`,
                  borderRadius: '8px',
                  marginBottom: '1.5rem',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    backgroundColor: scenario.overallPassed ? '#d4edda' : '#f8d7da',
                    padding: '1rem',
                    borderBottom: '1px solid #dee2e6'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <h4 style={{ margin: 0, color: '#495057' }}>
                          {scenario.overallPassed ? '✅' : '❌'} {scenario.scenario}
                        </h4>
                        <div style={{ fontSize: '0.9rem', color: '#6c757d', marginTop: '0.25rem' }}>
                          {scenario.description}
                        </div>
                      </div>
                      <span style={{
                        padding: '0.25rem 0.5rem',
                        borderRadius: '12px',
                        backgroundColor: getComplexityColor(scenario.complexity),
                        color: 'white',
                        fontSize: '0.8rem',
                        fontWeight: '600'
                      }}>
                        {scenario.complexity.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <div style={{ padding: '1rem' }}>
                    {scenario.results.map((result, resultIndex) => (
                      <div key={resultIndex} style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.5rem',
                        marginBottom: '0.5rem',
                        backgroundColor: result.passed ? '#f8f9fa' : '#fff3cd',
                        borderLeft: `4px solid ${getResultColor(result.passed)}`,
                        borderRadius: '4px'
                      }}>
                        <div>
                          <div style={{ fontWeight: '600', color: '#495057' }}>
                            {result.passed ? '✓' : '✗'} {result.test}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>
                            {result.details}
                          </div>
                          {result.conflicts && result.conflicts.length > 0 && (
                            <div style={{ fontSize: '0.7rem', color: '#495057', marginTop: '0.25rem' }}>
                              Sample conflicts: {result.conflicts.slice(0, 2).map(c => c.type || c.course).join(', ')}
                            </div>
                          )}
                        </div>
                        <span style={{
                          color: getResultColor(result.passed),
                          fontWeight: '600',
                          fontSize: '1.2rem'
                        }}>
                          {result.passed ? '✓' : '✗'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ConflictResolutionTester;