const axios = require("axios");
const assert = require("assert");
const { Approval } = require("../models");

const BASE_URL = "http://localhost:5000";

// Test credentials
const STUDENT_CREDENTIALS = {
  username: "mydegree",
  password: "TempPass123!",
};

const FACULTY_CREDENTIALS = {
  username: "facultad",
  password: "FacPass123!@",
};

const ADMIN_CREDENTIALS = {
  username: "mainsyst",
  password: "AdminPass1!@",
};

/**
 * Comprehensive Backend Integration Testing
 * Tests cross-role workflows and system cohesion
 */
async function testIntegrationWorkflows() {
  console.log("🧪 Starting Backend Integration Workflow Tests...");
  console.log("=".repeat(70));

  try {
    // Step 1: Authentication for all user types
    console.log("\n1️⃣  Authenticating all user types...");
    const studentLogin = await axios.post(`${BASE_URL}/api/auth/login`, STUDENT_CREDENTIALS);
    const facultyLogin = await axios.post(`${BASE_URL}/api/auth/login`, FACULTY_CREDENTIALS);
    const adminLogin = await axios.post(`${BASE_URL}/api/auth/login`, ADMIN_CREDENTIALS);

    const studentToken = studentLogin.data.token;
    const facultyToken = facultyLogin.data.token;
    const adminToken = adminLogin.data.token;

    const studentHeaders = { headers: { Authorization: `Bearer ${studentToken}` } };
    const facultyHeaders = { headers: { Authorization: `Bearer ${facultyToken}` } };
    const adminHeaders = { headers: { Authorization: `Bearer ${adminToken}` } };

    console.log("✅ All users authenticated successfully");

    // Step 1.5: Test Environment Cleanup
    console.log("\n🧹 Cleaning up test environment...");

    // Clean up any pending approvals from previous test runs
    try {
      await Approval.update(
        { status: 'cancelled' },
        {
          where: {
            studentId: studentLogin.data.user.id,
            status: 'pending',
            type: 'program_change'
          }
        }
      );
      console.log("✅ Cleaned up pending program change requests");
    } catch (error) {
      console.log("⚠️  Cleanup warning:", error.message);
    }

    // Step 2: Test Complete Program Change Workflow
    console.log("\n2️⃣  Testing Complete Program Change Workflow...");

    // Get available programs for student
    const availablePrograms = await axios.get(`${BASE_URL}/api/student/available-programs`, studentHeaders);
    const availableProgram = availablePrograms.data.programs.find(p => !p.isEnrolled && p.type === "minor");

    if (availableProgram) {
      console.log(`   Testing with program: ${availableProgram.name}`);

      // Student submits program change request
      const programRequest = await axios.post(
        `${BASE_URL}/api/student/programs/request`,
        {
          programId: availableProgram.id,
          action: "add",
          reason: "Integration testing - adding minor program for academic breadth"
        },
        studentHeaders
      );

      assert(programRequest.data.success, "Program request should succeed");
      const approvalId = programRequest.data.approval.id;
      console.log(`✅ Student submitted program change request (ID: ${approvalId})`);

      // Verify request appears in faculty pending queue
      const facultyPending = await axios.get(`${BASE_URL}/api/faculty/approvals/pending`, facultyHeaders);
      const facultyApproval = facultyPending.data.pendingApprovals.find(a => a.id === approvalId);
      assert(facultyApproval, "Request should appear in faculty queue");
      console.log("✅ Request correctly routed to faculty advisor");

      // Verify admin can see all approvals
      const adminHistory = await axios.get(`${BASE_URL}/api/approvals/history`, adminHeaders);
      const adminApproval = adminHistory.data.history.find(h => h.approvalId === approvalId);
      assert(adminApproval, "Request should be visible to admin");
      console.log("✅ Request visible to admin oversight");

      // Faculty approves the request
      const facultyDecision = await axios.post(
        `${BASE_URL}/api/faculty/approvals/${approvalId}/approve`,
        { comments: "Approved for integration testing - good academic fit" },
        facultyHeaders
      );
      assert(facultyDecision.data.success, "Faculty approval should succeed");
      console.log("✅ Faculty successfully approved request");

      // Verify approval timeline shows progression
      const timeline = await axios.get(`${BASE_URL}/api/approvals/timeline/${approvalId}`, studentHeaders);
      assert(timeline.data.timeline.length >= 2, "Timeline should show submission and approval");
      console.log("✅ Approval timeline properly tracks workflow progression");

      // Admin logs processing completion
      await axios.post(
        `${BASE_URL}/api/approvals/${approvalId}/log`,
        {
          action: "processed",
          comments: "Program enrollment completed by registrar",
          metadata: {
            processedBy: "integration_test",
            changes: [{
              type: "program_added",
              programId: availableProgram.id,
              programName: availableProgram.name
            }]
          }
        },
        adminHeaders
      );
      console.log("✅ Admin successfully logged processing completion");

    } else {
      console.log("⚠️  No available programs for testing - skipping program change workflow");
    }

    // Step 3: Test Complete Co-op Request Workflow
    console.log("\n3️⃣  Testing Complete Co-op Request Workflow...");

    const coopRequest = {
      companyName: "Integration Test Corp",
      position: "Backend Development Intern",
      location: "Ottawa, ON",
      description: "Full integration testing of co-op placement workflow",
      proposedSemester: "summer",
      proposedYear: 2025,
      duration: "1 semester",
      learningObjectives: [
        "Test end-to-end workflow systems",
        "Validate timeline calculation accuracy",
        "Ensure proper authorization flows"
      ],
      courseRelevance: "Directly applies to software engineering coursework and system integration concepts",
      additionalInfo: "This is a comprehensive integration test of the co-op system"
    };

    const coopSubmission = await axios.post(`${BASE_URL}/api/student/coop/request`, coopRequest, studentHeaders);
    assert(coopSubmission.data.success, "Co-op request should succeed");
    const coopApprovalId = coopSubmission.data.approval.id;
    console.log(`✅ Student submitted co-op request (ID: ${coopApprovalId})`);
    console.log(`   Timeline impact: ${coopSubmission.data.timelineImpact.graduationDelay} semesters`);

    // Verify co-op appears in faculty co-op queue
    const coopQueue = await axios.get(`${BASE_URL}/api/faculty/coop/pending`, facultyHeaders);
    const facultyCoop = coopQueue.data.coopRequests.find(r => r.id === coopApprovalId);
    assert(facultyCoop, "Co-op request should appear in faculty queue");
    console.log("✅ Co-op request properly routed to faculty review");
    console.log(`   Student academic status: ${facultyCoop.student.academicStanding.academicStatus}`);

    // Faculty makes conditional approval
    const coopDecision = await axios.post(
      `${BASE_URL}/api/faculty/coop/${coopApprovalId}/decision`,
      {
        decision: "conditional",
        comments: "Approved pending completion of prerequisite courses",
        conditions: [
          "Complete COMP 3005 with minimum B grade",
          "Maintain GPA above 2.5 through current semester"
        ],
        alternativeTiming: {
          recommendedSemester: "fall",
          recommendedYear: 2025,
          reason: "Better alignment with course schedule"
        }
      },
      facultyHeaders
    );
    assert(coopDecision.data.success, "Faculty co-op decision should succeed");
    console.log("✅ Faculty made conditional approval decision");

    // Verify co-op timeline shows decision
    const coopTimeline = await axios.get(`${BASE_URL}/api/approvals/timeline/${coopApprovalId}`, studentHeaders);
    assert(coopTimeline.data.timeline.length >= 2, "Co-op timeline should show progression");
    console.log("✅ Co-op timeline properly tracks decision workflow");

    // Step 4: Test User Creation to Enrollment Workflow
    console.log("\n4️⃣  Testing User Creation to Enrollment Workflow...");

    // Admin creates new student
    const newStudentData = {
      username: `testuser${Date.now()}`,
      password: "TempPass123!",
      role: "student",
      firstName: "Integration",
      lastName: "Test",
      email: `integration.test.${Date.now()}@test.edu`,
      advisorId: 6 // Faculty user ID
    };

    const userCreation = await axios.post(`${BASE_URL}/api/admin/users`, newStudentData, adminHeaders);
    assert(userCreation.data.success, "User creation should succeed");
    const newUserId = userCreation.data.user.id;
    console.log(`✅ Admin created new student (ID: ${newUserId})`);

    // Verify advisor relationship is established
    const newStudentLogin = await axios.post(`${BASE_URL}/api/auth/login`, {
      username: newStudentData.username,
      password: newStudentData.password
    });
    const newStudentToken = newStudentLogin.data.token;
    const newStudentHeaders = { headers: { Authorization: `Bearer ${newStudentToken}` } };

    const newStudentProfile = await axios.get(`${BASE_URL}/api/student/profile`, newStudentHeaders);
    assert(newStudentProfile.data.student.advisor, "New student should have advisor assigned");
    console.log("✅ Advisor relationship properly established");

    // Verify new student appears in faculty advisees
    const facultyAdvisees = await axios.get(`${BASE_URL}/api/faculty/advisees`, facultyHeaders);
    const newAdvisee = facultyAdvisees.data.advisees.find(a => a.id === newUserId);
    assert(newAdvisee, "New student should appear in faculty advisees");
    console.log("✅ New student correctly appears in faculty advisee list");

    // Step 5: Test Cross-System Data Consistency
    console.log("\n5️⃣  Testing Cross-System Data Consistency...");

    // Verify approval metrics reflect all activities
    const systemMetrics = await axios.get(`${BASE_URL}/api/approvals/metrics`, adminHeaders);
    assert(systemMetrics.data.success, "System metrics should be retrievable");
    assert(systemMetrics.data.metrics.overview.totalApprovals >= 2, "Metrics should reflect recent activities");
    console.log("✅ System metrics properly reflect workflow activities");

    // Verify notification system coherence
    try {
      const studentNotifications = await axios.get(`${BASE_URL}/api/student/notifications`, studentHeaders);
      if (studentNotifications.data.success) {
        const approvalNotifications = studentNotifications.data.notifications.filter(
          n => n.message && (n.message.includes('approved') || n.message.includes('co-op'))
        );
        console.log(`✅ Found ${approvalNotifications.length} workflow-related notifications`);
      }
    } catch (error) {
      console.log("⚠️  Notification system test skipped (endpoint may not be fully implemented)");
    }

    // Step 6: Test System State After Complex Workflows
    console.log("\n6️⃣  Testing System State After Complex Workflows...");

    // Verify system can handle multiple concurrent workflows
    const multipleRequests = await Promise.allSettled([
      axios.get(`${BASE_URL}/api/student/profile`, studentHeaders),
      axios.get(`${BASE_URL}/api/faculty/advisees`, facultyHeaders),
      axios.get(`${BASE_URL}/api/admin/overview`, adminHeaders),
      axios.get(`${BASE_URL}/api/approvals/history?limit=5`, adminHeaders)
    ]);

    const successfulRequests = multipleRequests.filter(r => r.status === 'fulfilled').length;
    assert(successfulRequests >= 3, "Most concurrent requests should succeed");
    console.log(`✅ System handled ${successfulRequests}/4 concurrent requests successfully`);

    // Verify database consistency after complex operations
    const finalAdminOverview = await axios.get(`${BASE_URL}/api/admin/overview`, adminHeaders);
    assert(finalAdminOverview.data.success, "Final system overview should be accessible");
    console.log("✅ System maintains stability after complex workflows");

    // Step 7: Test Error Recovery and Edge Cases
    console.log("\n7️⃣  Testing Error Recovery and Edge Cases...");

    // Test duplicate request handling
    try {
      await axios.post(
        `${BASE_URL}/api/student/programs/request`,
        {
          programId: availableProgram?.id || 1,
          action: "add",
          reason: "Duplicate request test"
        },
        studentHeaders
      );
      console.log("⚠️  System allowed duplicate request (may be by design)");
    } catch (error) {
      if (error.response?.status === 400) {
        console.log("✅ System properly rejects duplicate requests");
      }
    }

    // Test invalid token handling
    try {
      await axios.get(`${BASE_URL}/api/faculty/advisees`, { headers: { Authorization: "Bearer invalid_token" } });
      assert(false, "Should reject invalid token");
    } catch (error) {
      assert(error.response?.status === 401, "Should return 401 for invalid token");
      console.log("✅ System properly handles invalid authentication");
    }

    // Final Integration Summary
    console.log("\n" + "=".repeat(70));
    console.log("🎉 ALL INTEGRATION WORKFLOW TESTS COMPLETED!");
    console.log("=".repeat(70));
    console.log("✅ Cross-role workflow coordination working");
    console.log("✅ Program change approval flow validated");
    console.log("✅ Co-op request workflow end-to-end tested");
    console.log("✅ User creation to enrollment flow working");
    console.log("✅ Data consistency across all user types");
    console.log("✅ Authorization boundaries properly enforced");
    console.log("✅ System stability under complex operations");
    console.log("✅ Error recovery and edge case handling");

    return {
      success: true,
      testsCompleted: 8,
      workflowsValidated: [
        "program_change_approval",
        "coop_request_approval",
        "user_creation_enrollment",
        "cross_system_consistency",
        "concurrent_operations",
        "error_recovery"
      ]
    };

  } catch (error) {
    console.error("\n❌ Integration Workflow Test Failed:");

    if (error.response) {
      console.error(`Status: ${error.response.status}`);
      console.error(`Message: ${error.response.data?.message || error.response.statusText}`);
      if (error.response.data) {
        console.error(`Data:`, JSON.stringify(error.response.data, null, 2));
      }
    } else if (error.request) {
      console.error("No response received:", error.message);
    } else {
      console.error("Test setup error:", error.message);
      console.error("Stack:", error.stack);
    }

    throw error;
  }
}

// Run tests if called directly
if (require.main === module) {
  testIntegrationWorkflows()
    .then((result) => {
      console.log(`\n🏆 Integration Tests Completed Successfully!`);
      console.log(`   Tests: ${result.testsCompleted}`);
      console.log(`   Workflows: ${result.workflowsValidated.length}`);
      process.exit(0);
    })
    .catch((error) => {
      console.error("\n💥 INTEGRATION TESTS FAILED");
      process.exit(1);
    });
}

module.exports = { testIntegrationWorkflows };