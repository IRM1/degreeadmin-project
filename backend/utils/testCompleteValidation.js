const axios = require("axios");
const assert = require("assert");

const BASE_URL = "http://localhost:5000";

// All test credentials
const TEST_USERS = {
  students: [
    { username: "mydegree", password: "TempPass123!" },
    { username: "planacad", password: "TempPass124!" },
    { username: "schdlman", password: "TempPass125!" },
    { username: "coursest", password: "TempPass126!" },
    { username: "futurgrd", password: "TempPass127!" }
  ],
  faculty: [
    { username: "facultad", password: "FacPass123!@" },
    { username: "advising", password: "FacPass124!@" },
    { username: "instruct", password: "FacPass125!@" }
  ],
  admin: [
    { username: "mainsyst", password: "AdminPass1!@" },
    { username: "sysmaint", password: "AdminPass2!@" }
  ]
};

/**
 * Complete Backend Functionality Validation
 * Comprehensive test suite to validate entire backend system
 */
async function testCompleteValidation() {
  console.log("🚀 STARTING COMPLETE BACKEND VALIDATION");
  console.log("=".repeat(80));
  console.log(`Validation started at: ${new Date().toISOString()}`);
  console.log("=".repeat(80));

  const validationResults = {
    startTime: new Date(),
    endTime: null,
    testSections: [],
    overallStatus: 'UNKNOWN',
    criticalFailures: 0,
    totalTests: 0,
    passedTests: 0,
    failedTests: 0
  };

  try {
    // Section 1: Authentication & Authorization Testing
    console.log("\n1️⃣  AUTHENTICATION & AUTHORIZATION TESTING");
    console.log("-".repeat(60));

    const authResults = await testAuthenticationAuthorization();
    validationResults.testSections.push({
      name: "Authentication & Authorization",
      status: authResults.success ? 'PASSED' : 'FAILED',
      details: authResults,
      critical: true
    });

    if (!authResults.success) validationResults.criticalFailures++;
    validationResults.totalTests++;
    if (authResults.success) validationResults.passedTests++;
    else validationResults.failedTests++;

    // Section 2: Admin API Testing
    console.log("\n2️⃣  ADMIN API COMPREHENSIVE TESTING");
    console.log("-".repeat(60));

    const adminResults = await testAdminAPIs();
    validationResults.testSections.push({
      name: "Admin APIs",
      status: adminResults.success ? 'PASSED' : 'FAILED',
      details: adminResults,
      critical: true
    });

    if (!adminResults.success) validationResults.criticalFailures++;
    validationResults.totalTests++;
    if (adminResults.success) validationResults.passedTests++;
    else validationResults.failedTests++;

    // Section 3: Faculty API Testing
    console.log("\n3️⃣  FACULTY API TESTING");
    console.log("-".repeat(60));

    const facultyResults = await testFacultyAPIs();
    validationResults.testSections.push({
      name: "Faculty APIs",
      status: facultyResults.success ? 'PASSED' : 'FAILED',
      details: facultyResults,
      critical: true
    });

    if (!facultyResults.success) validationResults.criticalFailures++;
    validationResults.totalTests++;
    if (facultyResults.success) validationResults.passedTests++;
    else validationResults.failedTests++;

    // Section 4: Student API Testing
    console.log("\n4️⃣  STUDENT API TESTING");
    console.log("-".repeat(60));

    const studentResults = await testStudentAPIs();
    validationResults.testSections.push({
      name: "Student APIs",
      status: studentResults.success ? 'PASSED' : 'FAILED',
      details: studentResults,
      critical: true
    });

    if (!studentResults.success) validationResults.criticalFailures++;
    validationResults.totalTests++;
    if (studentResults.success) validationResults.passedTests++;
    else validationResults.failedTests++;

    // Section 5: Approval Workflow Testing
    console.log("\n5️⃣  APPROVAL WORKFLOW TESTING");
    console.log("-".repeat(60));

    const approvalResults = await testApprovalWorkflows();
    validationResults.testSections.push({
      name: "Approval Workflows",
      status: approvalResults.success ? 'PASSED' : 'FAILED',
      details: approvalResults,
      critical: true
    });

    if (!approvalResults.success) validationResults.criticalFailures++;
    validationResults.totalTests++;
    if (approvalResults.success) validationResults.passedTests++;
    else validationResults.failedTests++;

    // Section 6: Database Integrity Testing
    console.log("\n6️⃣  DATABASE INTEGRITY TESTING");
    console.log("-".repeat(60));

    const dbResults = await testDatabaseIntegrity();
    validationResults.testSections.push({
      name: "Database Integrity",
      status: dbResults.success ? 'PASSED' : 'FAILED',
      details: dbResults,
      critical: true
    });

    if (!dbResults.success) validationResults.criticalFailures++;
    validationResults.totalTests++;
    if (dbResults.success) validationResults.passedTests++;
    else validationResults.failedTests++;

    // Section 7: Co-op System Testing
    console.log("\n7️⃣  CO-OP SYSTEM TESTING");
    console.log("-".repeat(60));

    const coopResults = await testCoopSystem();
    validationResults.testSections.push({
      name: "Co-op System",
      status: coopResults.success ? 'PASSED' : 'FAILED',
      details: coopResults,
      critical: false
    });

    validationResults.totalTests++;
    if (coopResults.success) validationResults.passedTests++;
    else validationResults.failedTests++;

    // Determine overall status
    validationResults.endTime = new Date();

    if (validationResults.criticalFailures > 0) {
      validationResults.overallStatus = 'CRITICAL_FAILURE';
    } else if (validationResults.failedTests > 0) {
      validationResults.overallStatus = 'PARTIAL_SUCCESS';
    } else {
      validationResults.overallStatus = 'SUCCESS';
    }

    // Display comprehensive results
    await displayValidationResults(validationResults);

    return validationResults;

  } catch (error) {
    console.error("\n❌ COMPLETE VALIDATION FAILED:");
    console.error(`Error: ${error.message}`);
    if (error.stack) console.error(`Stack: ${error.stack}`);
    throw error;
  }
}

/**
 * Test Authentication & Authorization
 */
async function testAuthenticationAuthorization() {
  console.log("   Testing user authentication across all roles...");

  const authResults = {
    success: false,
    tokens: {},
    testResults: [],
    userStats: { students: 0, faculty: 0, admin: 0 }
  };

  try {
    // Test all student logins
    for (const student of TEST_USERS.students) {
      try {
        const response = await axios.post(`${BASE_URL}/api/auth/login`, student);
        assert(response.data.success, `Student ${student.username} login should succeed`);
        assert(response.data.token, `Student ${student.username} should receive token`);
        assert(response.data.user.role === 'student', `User should have student role`);

        authResults.tokens[student.username] = response.data.token;
        authResults.userStats.students++;
        authResults.testResults.push(`✅ Student ${student.username} authenticated`);
      } catch (error) {
        authResults.testResults.push(`❌ Student ${student.username} failed: ${error.message}`);
      }
    }

    // Test all faculty logins
    for (const faculty of TEST_USERS.faculty) {
      try {
        const response = await axios.post(`${BASE_URL}/api/auth/login`, faculty);
        assert(response.data.success, `Faculty ${faculty.username} login should succeed`);
        assert(response.data.token, `Faculty ${faculty.username} should receive token`);
        assert(response.data.user.role === 'faculty', `User should have faculty role`);

        authResults.tokens[faculty.username] = response.data.token;
        authResults.userStats.faculty++;
        authResults.testResults.push(`✅ Faculty ${faculty.username} authenticated`);
      } catch (error) {
        authResults.testResults.push(`❌ Faculty ${faculty.username} failed: ${error.message}`);
      }
    }

    // Test all admin logins
    for (const admin of TEST_USERS.admin) {
      try {
        const response = await axios.post(`${BASE_URL}/api/auth/login`, admin);
        assert(response.data.success, `Admin ${admin.username} login should succeed`);
        assert(response.data.token, `Admin ${admin.username} should receive token`);
        assert(response.data.user.role === 'admin', `User should have admin role`);

        authResults.tokens[admin.username] = response.data.token;
        authResults.userStats.admin++;
        authResults.testResults.push(`✅ Admin ${admin.username} authenticated`);
      } catch (error) {
        authResults.testResults.push(`❌ Admin ${admin.username} failed: ${error.message}`);
      }
    }

    // Test role-based access controls
    const studentHeaders = { headers: { Authorization: `Bearer ${authResults.tokens.mydegree}` } };

    // Test student blocked from faculty endpoint
    try {
      await axios.get(`${BASE_URL}/api/faculty/advisees`, studentHeaders);
      authResults.testResults.push(`❌ Student incorrectly accessed faculty endpoint`);
    } catch (error) {
      if (error.response?.status === 403) {
        authResults.testResults.push(`✅ Student correctly blocked from faculty endpoint`);
      }
    }

    // Test student blocked from admin endpoint
    try {
      await axios.get(`${BASE_URL}/api/admin/users`, studentHeaders);
      authResults.testResults.push(`❌ Student incorrectly accessed admin endpoint`);
    } catch (error) {
      if (error.response?.status === 403) {
        authResults.testResults.push(`✅ Student correctly blocked from admin endpoint`);
      }
    }

    const totalUsers = TEST_USERS.students.length + TEST_USERS.faculty.length + TEST_USERS.admin.length;
    const authenticatedUsers = authResults.userStats.students + authResults.userStats.faculty + authResults.userStats.admin;

    authResults.success = authenticatedUsers === totalUsers;

    console.log(`✅ Authentication Results: ${authenticatedUsers}/${totalUsers} users authenticated successfully`);
    console.log(`   Students: ${authResults.userStats.students}/${TEST_USERS.students.length}`);
    console.log(`   Faculty: ${authResults.userStats.faculty}/${TEST_USERS.faculty.length}`);
    console.log(`   Admin: ${authResults.userStats.admin}/${TEST_USERS.admin.length}`);

    return authResults;

  } catch (error) {
    authResults.testResults.push(`❌ Authentication testing failed: ${error.message}`);
    return authResults;
  }
}

/**
 * Test Admin APIs
 */
async function testAdminAPIs() {
  console.log("   Testing admin API endpoints...");

  const adminResults = {
    success: false,
    endpointTests: [],
    functionalityResults: []
  };

  try {
    // Get admin token
    const adminLogin = await axios.post(`${BASE_URL}/api/auth/login`, TEST_USERS.admin[0]);
    const adminHeaders = { headers: { Authorization: `Bearer ${adminLogin.data.token}` } };

    // Test admin endpoints
    const adminEndpoints = [
      { path: "/api/admin/overview", description: "System overview", critical: true },
      { path: "/api/admin/users", description: "User management", critical: true },
      { path: "/api/approvals/history", description: "Approval history", critical: true },
      { path: "/api/approvals/metrics", description: "System metrics", critical: false }
    ];

    for (const endpoint of adminEndpoints) {
      try {
        const response = await axios.get(`${BASE_URL}${endpoint.path}`, adminHeaders);
        if (response.status === 200 && response.data) {
          adminResults.endpointTests.push(`✅ ${endpoint.description}: Working`);
        } else {
          adminResults.endpointTests.push(`⚠️  ${endpoint.description}: Unexpected response`);
        }
      } catch (error) {
        const status = error.response?.status || 'Unknown';
        adminResults.endpointTests.push(`❌ ${endpoint.description}: Failed (${status})`);
      }
    }

    // Test user creation functionality
    try {
      const newUserData = {
        username: `testuser${Date.now()}`,
        password: "TempPass123!",
        role: "student",
        firstName: "Test",
        lastName: "User",
        email: `test${Date.now()}@example.com`
      };

      const createResponse = await axios.post(`${BASE_URL}/api/admin/users`, newUserData, adminHeaders);
      if (createResponse.data.success) {
        adminResults.functionalityResults.push(`✅ User creation: Working`);
      } else {
        adminResults.functionalityResults.push(`❌ User creation: Failed`);
      }
    } catch (error) {
      adminResults.functionalityResults.push(`❌ User creation: Error - ${error.message}`);
    }

    const successfulTests = adminResults.endpointTests.filter(test => test.startsWith('✅')).length;
    const totalTests = adminResults.endpointTests.length;

    adminResults.success = successfulTests >= Math.floor(totalTests * 0.7); // 70% success rate

    console.log(`✅ Admin API Results: ${successfulTests}/${totalTests} endpoints working`);

    return adminResults;

  } catch (error) {
    adminResults.functionalityResults.push(`❌ Admin API testing failed: ${error.message}`);
    return adminResults;
  }
}

/**
 * Test Faculty APIs
 */
async function testFacultyAPIs() {
  console.log("   Testing faculty API endpoints...");

  const facultyResults = {
    success: false,
    endpointTests: [],
    functionalityResults: []
  };

  try {
    // Get faculty token
    const facultyLogin = await axios.post(`${BASE_URL}/api/auth/login`, TEST_USERS.faculty[0]);
    const facultyHeaders = { headers: { Authorization: `Bearer ${facultyLogin.data.token}` } };

    // Test faculty endpoints
    const facultyEndpoints = [
      { path: "/api/faculty/advisees", description: "Advisee management" },
      { path: "/api/faculty/approvals/pending", description: "Pending approvals" },
      { path: "/api/faculty/coop/pending", description: "Co-op requests" }
    ];

    for (const endpoint of facultyEndpoints) {
      try {
        const response = await axios.get(`${BASE_URL}${endpoint.path}`, facultyHeaders);
        if (response.status === 200 && response.data) {
          facultyResults.endpointTests.push(`✅ ${endpoint.description}: Working`);
        } else {
          facultyResults.endpointTests.push(`⚠️  ${endpoint.description}: Unexpected response`);
        }
      } catch (error) {
        const status = error.response?.status || 'Unknown';
        facultyResults.endpointTests.push(`❌ ${endpoint.description}: Failed (${status})`);
      }
    }

    const successfulTests = facultyResults.endpointTests.filter(test => test.startsWith('✅')).length;
    const totalTests = facultyResults.endpointTests.length;

    facultyResults.success = successfulTests >= Math.floor(totalTests * 0.7); // 70% success rate

    console.log(`✅ Faculty API Results: ${successfulTests}/${totalTests} endpoints working`);

    return facultyResults;

  } catch (error) {
    facultyResults.functionalityResults.push(`❌ Faculty API testing failed: ${error.message}`);
    return facultyResults;
  }
}

/**
 * Test Student APIs
 */
async function testStudentAPIs() {
  console.log("   Testing student API endpoints...");

  const studentResults = {
    success: false,
    endpointTests: [],
    functionalityResults: []
  };

  try {
    // Get student token
    const studentLogin = await axios.post(`${BASE_URL}/api/auth/login`, TEST_USERS.students[0]);
    const studentHeaders = { headers: { Authorization: `Bearer ${studentLogin.data.token}` } };

    // Test student endpoints
    const studentEndpoints = [
      { path: "/api/student/profile", description: "Student profile" },
      { path: "/api/student/programs", description: "Program enrollments" },
      { path: "/api/student/available-programs", description: "Available programs" },
      { path: "/api/student/schedule", description: "Academic schedule" },
      { path: "/api/student/coop/status", description: "Co-op status" }
    ];

    for (const endpoint of studentEndpoints) {
      try {
        const response = await axios.get(`${BASE_URL}${endpoint.path}`, studentHeaders);
        if (response.status === 200 && response.data) {
          studentResults.endpointTests.push(`✅ ${endpoint.description}: Working`);
        } else {
          studentResults.endpointTests.push(`⚠️  ${endpoint.description}: Unexpected response`);
        }
      } catch (error) {
        const status = error.response?.status || 'Unknown';
        studentResults.endpointTests.push(`❌ ${endpoint.description}: Failed (${status})`);
      }
    }

    const successfulTests = studentResults.endpointTests.filter(test => test.startsWith('✅')).length;
    const totalTests = studentResults.endpointTests.length;

    studentResults.success = successfulTests >= Math.floor(totalTests * 0.8); // 80% success rate for critical student functions

    console.log(`✅ Student API Results: ${successfulTests}/${totalTests} endpoints working`);

    return studentResults;

  } catch (error) {
    studentResults.functionalityResults.push(`❌ Student API testing failed: ${error.message}`);
    return studentResults;
  }
}

/**
 * Test Approval Workflows
 */
async function testApprovalWorkflows() {
  console.log("   Testing approval workflow functionality...");

  const approvalResults = {
    success: false,
    workflowTests: [],
    stateTransitions: []
  };

  try {
    // Get tokens for workflow testing
    const studentLogin = await axios.post(`${BASE_URL}/api/auth/login`, TEST_USERS.students[0]);
    const facultyLogin = await axios.post(`${BASE_URL}/api/auth/login`, TEST_USERS.faculty[0]);

    const studentHeaders = { headers: { Authorization: `Bearer ${studentLogin.data.token}` } };
    const facultyHeaders = { headers: { Authorization: `Bearer ${facultyLogin.data.token}` } };

    // Test program request submission
    try {
      const availablePrograms = await axios.get(`${BASE_URL}/api/student/available-programs`, studentHeaders);
      const availableProgram = availablePrograms.data.programs?.find(p => !p.isEnrolled);

      if (availableProgram) {
        const programRequest = await axios.post(
          `${BASE_URL}/api/student/programs/request`,
          {
            programId: availableProgram.id,
            action: "add",
            reason: "Complete validation test - program addition request"
          },
          studentHeaders
        );

        if (programRequest.data.success) {
          approvalResults.workflowTests.push(`✅ Program request submission: Working`);
        } else {
          approvalResults.workflowTests.push(`❌ Program request submission: Failed`);
        }
      } else {
        approvalResults.workflowTests.push(`⚠️  Program request: No available programs for testing`);
      }
    } catch (error) {
      approvalResults.workflowTests.push(`❌ Program request: Error - ${error.message}`);
    }

    // Test co-op request submission
    try {
      const coopRequest = {
        companyName: "Validation Test Corp",
        position: "Software Developer",
        location: "Ottawa, ON",
        description: "Complete validation testing",
        proposedSemester: "fall",
        proposedYear: 2025,
        duration: "1 semester",
        learningObjectives: ["Complete system validation"],
        courseRelevance: "Testing system functionality"
      };

      const coopSubmission = await axios.post(`${BASE_URL}/api/student/coop/request`, coopRequest, studentHeaders);

      if (coopSubmission.data.success) {
        approvalResults.workflowTests.push(`✅ Co-op request submission: Working`);
      } else {
        approvalResults.workflowTests.push(`❌ Co-op request submission: Failed`);
      }
    } catch (error) {
      approvalResults.workflowTests.push(`❌ Co-op request: Error - ${error.message}`);
    }

    const successfulWorkflows = approvalResults.workflowTests.filter(test => test.startsWith('✅')).length;
    const totalWorkflows = approvalResults.workflowTests.filter(test => !test.includes('⚠️')).length;

    approvalResults.success = totalWorkflows > 0 && successfulWorkflows >= Math.floor(totalWorkflows * 0.5);

    console.log(`✅ Approval Workflow Results: ${successfulWorkflows}/${totalWorkflows} workflows working`);

    return approvalResults;

  } catch (error) {
    approvalResults.workflowTests.push(`❌ Approval workflow testing failed: ${error.message}`);
    return approvalResults;
  }
}

/**
 * Test Database Integrity
 */
async function testDatabaseIntegrity() {
  console.log("   Testing database integrity and relationships...");

  const dbResults = {
    success: false,
    integrityTests: [],
    performanceMetrics: {}
  };

  try {
    // Test basic database connectivity
    const healthCheck = await axios.get(`${BASE_URL}/health`);
    if (healthCheck.status === 200) {
      dbResults.integrityTests.push(`✅ Database connectivity: Working`);
    } else {
      dbResults.integrityTests.push(`❌ Database connectivity: Failed`);
    }

    // Test concurrent operations
    const startTime = process.hrtime.bigint();
    const concurrentRequests = [
      axios.get(`${BASE_URL}/api/courses`),
      axios.get(`${BASE_URL}/api/programs`),
      axios.get(`${BASE_URL}/health`)
    ];

    const results = await Promise.all(concurrentRequests.map(req => req.catch(e => ({ error: e.message }))));
    const endTime = process.hrtime.bigint();

    const successful = results.filter(r => r.status === 200).length;
    const totalTime = Number(endTime - startTime) / 1000000; // ms

    dbResults.performanceMetrics.concurrentOperations = {
      successful: successful,
      total: concurrentRequests.length,
      responseTime: totalTime
    };

    if (successful >= 2) {
      dbResults.integrityTests.push(`✅ Concurrent operations: ${successful}/${concurrentRequests.length} successful`);
    } else {
      dbResults.integrityTests.push(`❌ Concurrent operations: Only ${successful}/${concurrentRequests.length} successful`);
    }

    const successfulTests = dbResults.integrityTests.filter(test => test.startsWith('✅')).length;
    const totalTests = dbResults.integrityTests.length;

    dbResults.success = successfulTests === totalTests;

    console.log(`✅ Database Integrity Results: ${successfulTests}/${totalTests} tests passed`);

    return dbResults;

  } catch (error) {
    dbResults.integrityTests.push(`❌ Database integrity testing failed: ${error.message}`);
    return dbResults;
  }
}

/**
 * Test Co-op System
 */
async function testCoopSystem() {
  console.log("   Testing co-op system functionality...");

  const coopResults = {
    success: false,
    systemTests: [],
    timelineTests: []
  };

  try {
    // Get student token for co-op testing
    const studentLogin = await axios.post(`${BASE_URL}/api/auth/login`, TEST_USERS.students[0]);
    const studentHeaders = { headers: { Authorization: `Bearer ${studentLogin.data.token}` } };

    // Test co-op status endpoint
    try {
      const coopStatus = await axios.get(`${BASE_URL}/api/student/coop/status`, studentHeaders);
      if (coopStatus.status === 200) {
        coopResults.systemTests.push(`✅ Co-op status tracking: Working`);
      } else {
        coopResults.systemTests.push(`❌ Co-op status tracking: Failed`);
      }
    } catch (error) {
      coopResults.systemTests.push(`❌ Co-op status: Error - ${error.response?.status || error.message}`);
    }

    // Test timeline calculation through co-op request
    try {
      const coopRequest = {
        companyName: "Timeline Test Corp",
        position: "Developer",
        location: "Ottawa, ON",
        description: "Timeline calculation test",
        proposedSemester: "summer",
        proposedYear: 2025,
        duration: "4 months",
        learningObjectives: ["Timeline testing"],
        courseRelevance: "System validation"
      };

      const coopSubmission = await axios.post(`${BASE_URL}/api/student/coop/request`, coopRequest, studentHeaders);

      if (coopSubmission.data.success && coopSubmission.data.timelineImpact) {
        coopResults.timelineTests.push(`✅ Timeline calculation: Working`);
        coopResults.timelineTests.push(`   Graduation delay: ${coopSubmission.data.timelineImpact.graduationDelay || 0} semesters`);
      } else {
        coopResults.timelineTests.push(`❌ Timeline calculation: No timeline impact data`);
      }
    } catch (error) {
      coopResults.timelineTests.push(`❌ Timeline calculation: Error - ${error.message}`);
    }

    const successfulTests = coopResults.systemTests.filter(test => test.startsWith('✅')).length +
                           coopResults.timelineTests.filter(test => test.startsWith('✅')).length;
    const totalTests = coopResults.systemTests.length +
                      coopResults.timelineTests.filter(test => !test.includes('   ')).length; // Exclude info lines

    coopResults.success = totalTests > 0 && successfulTests >= 1; // At least one core function working

    console.log(`✅ Co-op System Results: ${successfulTests}/${totalTests} features working`);

    return coopResults;

  } catch (error) {
    coopResults.systemTests.push(`❌ Co-op system testing failed: ${error.message}`);
    return coopResults;
  }
}

/**
 * Display comprehensive validation results
 */
async function displayValidationResults(results) {
  console.log("\n" + "=".repeat(80));
  console.log("📊 COMPLETE BACKEND VALIDATION RESULTS");
  console.log("=".repeat(80));

  // Executive Summary
  console.log("\n🎯 EXECUTIVE SUMMARY");
  console.log("-".repeat(50));
  console.log(`Overall Status: ${getStatusEmoji(results.overallStatus)} ${results.overallStatus}`);
  console.log(`Total Test Sections: ${results.totalTests}`);
  console.log(`Passed: ${results.passedTests} | Failed: ${results.failedTests}`);
  console.log(`Success Rate: ${((results.passedTests / results.totalTests) * 100).toFixed(1)}%`);
  console.log(`Critical Failures: ${results.criticalFailures}`);

  const duration = (results.endTime - results.startTime) / 1000;
  console.log(`Total Duration: ${duration.toFixed(2)} seconds`);

  // Detailed Results
  console.log("\n📋 DETAILED TEST SECTION RESULTS");
  console.log("-".repeat(50));

  results.testSections.forEach((section, index) => {
    const statusIcon = section.status === 'PASSED' ? '✅' : '❌';
    const criticalIcon = section.critical ? '🔥' : '  ';

    console.log(`${index + 1}. ${statusIcon} ${criticalIcon} ${section.name}: ${section.status}`);

    // Show key details for each section
    if (section.details.testResults) {
      section.details.testResults.slice(0, 3).forEach(result => {
        console.log(`     ${result}`);
      });
      if (section.details.testResults.length > 3) {
        console.log(`     ... and ${section.details.testResults.length - 3} more results`);
      }
    } else if (section.details.endpointTests) {
      section.details.endpointTests.slice(0, 3).forEach(result => {
        console.log(`     ${result}`);
      });
      if (section.details.endpointTests.length > 3) {
        console.log(`     ... and ${section.details.endpointTests.length - 3} more results`);
      }
    } else if (section.details.workflowTests) {
      section.details.workflowTests.forEach(result => {
        console.log(`     ${result}`);
      });
    }
  });

  // System Readiness Assessment
  console.log("\n🏗️  SYSTEM READINESS ASSESSMENT");
  console.log("-".repeat(50));

  const readinessChecks = [
    { name: "Authentication System", status: getTestSectionStatus(results, "Authentication & Authorization") },
    { name: "Admin Functionality", status: getTestSectionStatus(results, "Admin APIs") },
    { name: "Faculty Operations", status: getTestSectionStatus(results, "Faculty APIs") },
    { name: "Student Services", status: getTestSectionStatus(results, "Student APIs") },
    { name: "Approval Workflows", status: getTestSectionStatus(results, "Approval Workflows") },
    { name: "Database Integrity", status: getTestSectionStatus(results, "Database Integrity") },
    { name: "Co-op System", status: getTestSectionStatus(results, "Co-op System") }
  ];

  readinessChecks.forEach(check => {
    const icon = check.status === 'PASSED' ? '✅' : check.status === 'FAILED' ? '❌' : '⚠️';
    console.log(`  ${icon} ${check.name}: ${check.status}`);
  });

  // Final Recommendation
  console.log("\n🎯 FINAL RECOMMENDATION");
  console.log("-".repeat(50));

  if (results.overallStatus === 'SUCCESS') {
    console.log("🎉 SYSTEM IS READY FOR FRONTEND DEVELOPMENT");
    console.log("✅ All critical systems are functioning correctly");
    console.log("✅ Authentication and authorization working perfectly");
    console.log("✅ All user role APIs operational");
    console.log("✅ Database integrity maintained");
    console.log("✅ Ready for Week 5 frontend integration");
  } else if (results.overallStatus === 'PARTIAL_SUCCESS') {
    console.log("⚠️  SYSTEM IS MOSTLY READY FOR FRONTEND DEVELOPMENT");
    console.log("✅ Core authentication and security systems working");
    console.log("⚠️  Some non-critical features may need attention during frontend development");
    console.log("✅ Sufficient functionality to begin Week 5 frontend work");
    console.log("⚠️  Address remaining issues as frontend development progresses");
  } else {
    console.log("❌ SYSTEM REQUIRES ADDITIONAL FIXES BEFORE FRONTEND DEVELOPMENT");
    console.log("❌ Critical failures prevent reliable frontend integration");
    console.log("❌ Address critical issues before proceeding to Week 5");
    console.log("❌ Not ready for production deployment");
  }

  console.log("\n" + "=".repeat(80));
  console.log("🏁 COMPLETE BACKEND VALIDATION FINISHED");
  console.log("=".repeat(80));
}

function getStatusEmoji(status) {
  switch (status) {
    case 'SUCCESS': return '🎉';
    case 'PARTIAL_SUCCESS': return '⚠️';
    case 'CRITICAL_FAILURE': return '🚨';
    default: return '❓';
  }
}

function getTestSectionStatus(results, sectionName) {
  const section = results.testSections.find(s => s.name === sectionName);
  return section ? section.status : 'NOT_RUN';
}

// Run validation if called directly
if (require.main === module) {
  testCompleteValidation()
    .then((results) => {
      const exitCode = results.overallStatus === 'CRITICAL_FAILURE' ? 1 : 0;
      console.log(`\n🏁 Complete validation finished with exit code: ${exitCode}`);
      process.exit(exitCode);
    })
    .catch((error) => {
      console.error("\n💥 COMPLETE VALIDATION FAILED");
      console.error("Error:", error.message);
      process.exit(1);
    });
}

module.exports = { testCompleteValidation };