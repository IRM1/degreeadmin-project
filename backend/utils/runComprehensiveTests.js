const fs = require('fs');
const path = require('path');

// Import all test modules
const { testIntegrationWorkflows } = require('./testIntegrationWorkflows');
const { testDatabaseIntegrity } = require('./testDatabaseIntegrity');
const { testNotificationSystem } = require('./testNotificationSystem');
const { testTimelineAccuracy } = require('./testTimelineAccuracy');
const { testSecurityAudit } = require('./testSecurityAudit');
const { testPerformance } = require('./testPerformance');

// Import existing test modules
const { testFacultyAPIs } = require('./testFacultyAPIs');
const { testAdminAPIs } = require('./testAdminAPIs');
const { testApprovalWorkflow } = require('./testApprovalWorkflow');
const { testCoopSystem } = require('./testCoopSystem');

/**
 * Comprehensive Backend Test Suite Runner
 * Executes all test suites and generates a comprehensive report
 */
async function runComprehensiveTests() {
  console.log("🚀 STARTING COMPREHENSIVE BACKEND TEST SUITE");
  console.log("=".repeat(80));
  console.log(`Test run started at: ${new Date().toISOString()}`);
  console.log("=".repeat(80));

  const testResults = {
    startTime: new Date(),
    endTime: null,
    totalTests: 0,
    passedTests: 0,
    failedTests: 0,
    skippedTests: 0,
    testSuites: [],
    summary: {
      overallStatus: 'UNKNOWN',
      criticalIssues: [],
      warnings: [],
      recommendations: [],
      systemReadiness: false
    }
  };

  // Define test suites in execution order
  const testSuites = [
    {
      name: "Database Integrity Verification",
      description: "Validates data consistency, relationships, and constraints",
      testFunction: testDatabaseIntegrity,
      critical: true,
      category: "Infrastructure"
    },
    {
      name: "Authorization Security Audit",
      description: "Validates role-based access controls and security boundaries",
      testFunction: testSecurityAudit,
      critical: true,
      category: "Security"
    },
    {
      name: "Faculty APIs Integration",
      description: "Tests faculty-specific endpoints and functionality",
      testFunction: testFacultyAPIs,
      critical: false,
      category: "API Testing"
    },
    {
      name: "Admin APIs Integration",
      description: "Tests admin-specific endpoints and functionality",
      testFunction: testAdminAPIs,
      critical: false,
      category: "API Testing"
    },
    {
      name: "Approval Workflow System",
      description: "Tests complete approval workflow from submission to completion",
      testFunction: testApprovalWorkflow,
      critical: true,
      category: "Business Logic"
    },
    {
      name: "Co-op Request System",
      description: "Tests co-op placement request and approval workflow",
      testFunction: testCoopSystem,
      critical: true,
      category: "Business Logic"
    },
    {
      name: "Timeline Calculation Accuracy",
      description: "Validates co-op timeline calculations and academic planning",
      testFunction: testTimelineAccuracy,
      critical: true,
      category: "Business Logic"
    },
    {
      name: "Cross-Role Workflow Integration",
      description: "Tests multi-user workflows and system cohesion",
      testFunction: testIntegrationWorkflows,
      critical: true,
      category: "Integration"
    },
    {
      name: "Notification System End-to-End",
      description: "Tests notification creation, delivery, and management",
      testFunction: testNotificationSystem,
      critical: false,
      category: "Communication"
    },
    {
      name: "Performance and Load Testing",
      description: "Validates system performance under various load conditions",
      testFunction: testPerformance,
      critical: false,
      category: "Performance"
    }
  ];

  console.log(`📋 Executing ${testSuites.length} test suites...\n`);

  // Execute each test suite
  for (let i = 0; i < testSuites.length; i++) {
    const suite = testSuites[i];
    const suiteResult = {
      name: suite.name,
      description: suite.description,
      category: suite.category,
      critical: suite.critical,
      startTime: new Date(),
      endTime: null,
      duration: 0,
      status: 'UNKNOWN',
      error: null,
      details: null,
      testsCompleted: 0
    };

    console.log(`\n[${ i + 1}/${testSuites.length}] 🧪 ${suite.name}`);
    console.log(`Category: ${suite.category} | Critical: ${suite.critical ? 'Yes' : 'No'}`);
    console.log(`Description: ${suite.description}`);
    console.log("-".repeat(60));

    try {
      const result = await suite.testFunction();
      suiteResult.endTime = new Date();
      suiteResult.duration = suiteResult.endTime - suiteResult.startTime;
      suiteResult.status = 'PASSED';
      suiteResult.details = result;
      suiteResult.testsCompleted = result.testsCompleted || 1;

      testResults.passedTests++;
      console.log(`✅ PASSED (${suiteResult.duration}ms)`);

      // Extract warnings and recommendations
      if (result.warnings && result.warnings.length > 0) {
        testResults.summary.warnings.push(...result.warnings.map(w => `${suite.name}: ${w}`));
      }
      if (result.recommendationsGenerated && result.recommendationsGenerated.length > 0) {
        testResults.summary.recommendations.push(...result.recommendationsGenerated.map(r => `${suite.name}: ${r}`));
      }

    } catch (error) {
      suiteResult.endTime = new Date();
      suiteResult.duration = suiteResult.endTime - suiteResult.startTime;
      suiteResult.status = 'FAILED';
      suiteResult.error = {
        message: error.message,
        stack: error.stack,
        response: error.response?.data
      };

      testResults.failedTests++;
      console.log(`❌ FAILED (${suiteResult.duration}ms)`);
      console.log(`Error: ${error.message}`);

      // Mark as critical issue if this is a critical test
      if (suite.critical) {
        testResults.summary.criticalIssues.push(`CRITICAL: ${suite.name} failed - ${error.message}`);
      }
    }

    testResults.testSuites.push(suiteResult);
    testResults.totalTests = testResults.passedTests + testResults.failedTests;
  }

  // Finalize results
  testResults.endTime = new Date();
  testResults.totalDuration = testResults.endTime - testResults.startTime;

  // Determine overall status
  const criticalFailures = testResults.testSuites.filter(s => s.critical && s.status === 'FAILED').length;
  const totalFailures = testResults.failedTests;

  if (criticalFailures > 0) {
    testResults.summary.overallStatus = 'CRITICAL_FAILURE';
    testResults.summary.systemReadiness = false;
  } else if (totalFailures > 0) {
    testResults.summary.overallStatus = 'PARTIAL_SUCCESS';
    testResults.summary.systemReadiness = totalFailures <= 2; // Allow up to 2 non-critical failures
  } else {
    testResults.summary.overallStatus = 'SUCCESS';
    testResults.summary.systemReadiness = true;
  }

  // Generate and display comprehensive report
  await generateTestReport(testResults);

  return testResults;
}

/**
 * Generate comprehensive test report
 */
async function generateTestReport(results) {
  console.log("\n" + "=".repeat(80));
  console.log("📊 COMPREHENSIVE TEST REPORT");
  console.log("=".repeat(80));

  // Executive Summary
  console.log("\n🎯 EXECUTIVE SUMMARY");
  console.log("-".repeat(40));
  console.log(`Overall Status: ${getStatusEmoji(results.summary.overallStatus)} ${results.summary.overallStatus}`);
  console.log(`System Ready for Production: ${results.summary.systemReadiness ? '✅ YES' : '❌ NO'}`);
  console.log(`Total Test Suites: ${results.totalTests}`);
  console.log(`Passed: ${results.passedTests} | Failed: ${results.failedTests}`);
  console.log(`Success Rate: ${((results.passedTests / results.totalTests) * 100).toFixed(1)}%`);
  console.log(`Total Duration: ${(results.totalDuration / 1000).toFixed(2)} seconds`);

  // Critical Issues
  if (results.summary.criticalIssues.length > 0) {
    console.log("\n🚨 CRITICAL ISSUES");
    console.log("-".repeat(40));
    results.summary.criticalIssues.forEach((issue, index) => {
      console.log(`${index + 1}. ${issue}`);
    });
  }

  // Test Suite Breakdown
  console.log("\n📋 TEST SUITE BREAKDOWN");
  console.log("-".repeat(40));

  const categories = {};
  results.testSuites.forEach(suite => {
    if (!categories[suite.category]) {
      categories[suite.category] = { passed: 0, failed: 0, total: 0 };
    }
    categories[suite.category].total++;
    if (suite.status === 'PASSED') {
      categories[suite.category].passed++;
    } else {
      categories[suite.category].failed++;
    }
  });

  Object.entries(categories).forEach(([category, stats]) => {
    const successRate = ((stats.passed / stats.total) * 100).toFixed(1);
    console.log(`${category}: ${stats.passed}/${stats.total} (${successRate}%)`);
  });

  console.log("\nDetailed Results:");
  results.testSuites.forEach((suite, index) => {
    const statusIcon = suite.status === 'PASSED' ? '✅' : '❌';
    const criticalIcon = suite.critical ? '🔥' : '  ';
    const duration = (suite.duration / 1000).toFixed(2);

    console.log(`  ${index + 1}. ${statusIcon} ${criticalIcon} ${suite.name} (${duration}s)`);
    if (suite.status === 'FAILED') {
      console.log(`     Error: ${suite.error.message}`);
    }
    if (suite.testsCompleted > 0) {
      console.log(`     Subtests: ${suite.testsCompleted} completed`);
    }
  });

  // Warnings and Recommendations
  if (results.summary.warnings.length > 0) {
    console.log("\n⚠️  WARNINGS");
    console.log("-".repeat(40));
    results.summary.warnings.forEach((warning, index) => {
      console.log(`${index + 1}. ${warning}`);
    });
  }

  if (results.summary.recommendations.length > 0) {
    console.log("\n💡 RECOMMENDATIONS");
    console.log("-".repeat(40));
    results.summary.recommendations.forEach((rec, index) => {
      console.log(`${index + 1}. ${rec}`);
    });
  }

  // System Readiness Assessment
  console.log("\n🏗️  SYSTEM READINESS ASSESSMENT");
  console.log("-".repeat(40));

  const readinessChecks = [
    { name: "Database Integrity", status: getTestStatus(results, "Database Integrity Verification") },
    { name: "Security Controls", status: getTestStatus(results, "Authorization Security Audit") },
    { name: "Core Workflows", status: getTestStatus(results, "Approval Workflow System") },
    { name: "Business Logic", status: getTestStatus(results, "Co-op Request System") },
    { name: "System Integration", status: getTestStatus(results, "Cross-Role Workflow Integration") },
    { name: "Performance", status: getTestStatus(results, "Performance and Load Testing") }
  ];

  readinessChecks.forEach(check => {
    const icon = check.status === 'PASSED' ? '✅' : check.status === 'FAILED' ? '❌' : '⚠️';
    console.log(`  ${icon} ${check.name}: ${check.status}`);
  });

  // Final Recommendations
  console.log("\n🎯 FINAL RECOMMENDATIONS");
  console.log("-".repeat(40));

  if (results.summary.overallStatus === 'SUCCESS') {
    console.log("✅ System is ready for frontend integration and production deployment");
    console.log("✅ All critical systems are functioning correctly");
    console.log("✅ Security controls are properly implemented");
    console.log("✅ Performance is within acceptable ranges");
  } else if (results.summary.overallStatus === 'PARTIAL_SUCCESS') {
    console.log("⚠️  System has minor issues but is suitable for development");
    console.log("⚠️  Address non-critical failures before production deployment");
    console.log("✅ Core functionality is working correctly");
  } else {
    console.log("❌ System has critical issues that must be resolved");
    console.log("❌ Not ready for production deployment");
    console.log("❌ Address all critical issues before proceeding");
  }

  // Save detailed report to file
  const reportData = {
    ...results,
    generatedAt: new Date().toISOString(),
    reportVersion: "1.0.0"
  };

  const reportPath = path.join(__dirname, '../test-reports');
  const reportFile = path.join(reportPath, `comprehensive-test-report-${Date.now()}.json`);

  try {
    if (!fs.existsSync(reportPath)) {
      fs.mkdirSync(reportPath, { recursive: true });
    }
    fs.writeFileSync(reportFile, JSON.stringify(reportData, null, 2));
    console.log(`\n📄 Detailed report saved to: ${reportFile}`);
  } catch (error) {
    console.log(`⚠️  Could not save report file: ${error.message}`);
  }

  console.log("\n" + "=".repeat(80));
}

function getStatusEmoji(status) {
  switch (status) {
    case 'SUCCESS': return '🎉';
    case 'PARTIAL_SUCCESS': return '⚠️';
    case 'CRITICAL_FAILURE': return '🚨';
    default: return '❓';
  }
}

function getTestStatus(results, testName) {
  const suite = results.testSuites.find(s => s.name === testName);
  return suite ? suite.status : 'NOT_RUN';
}

// Run comprehensive tests if called directly
if (require.main === module) {
  runComprehensiveTests()
    .then((results) => {
      const exitCode = results.summary.overallStatus === 'CRITICAL_FAILURE' ? 1 : 0;
      console.log(`\n🏁 Test suite completed with exit code: ${exitCode}`);
      process.exit(exitCode);
    })
    .catch((error) => {
      console.error("\n💥 COMPREHENSIVE TEST SUITE FAILED");
      console.error("Error:", error.message);
      process.exit(1);
    });
}

module.exports = {
  runComprehensiveTests,
  generateTestReport
};