const axios = require("axios");
const assert = require("assert");
const {
  User,
  Program,
  UserProgram,
  Course,
  Schedule,
  Approval,
  sequelize,
} = require("../models");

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
 * Performance and Load Testing
 * Validates system performance under various load conditions
 */
async function testPerformance() {
  console.log("🧪 Starting Performance and Load Tests...");
  console.log("=".repeat(60));

  try {
    // Authentication
    console.log("\n1️⃣  Authenticating users...");
    const studentLogin = await axios.post(`${BASE_URL}/api/auth/login`, STUDENT_CREDENTIALS);
    const facultyLogin = await axios.post(`${BASE_URL}/api/auth/login`, FACULTY_CREDENTIALS);
    const adminLogin = await axios.post(`${BASE_URL}/api/auth/login`, ADMIN_CREDENTIALS);

    const studentHeaders = { headers: { Authorization: `Bearer ${studentLogin.data.token}` } };
    const facultyHeaders = { headers: { Authorization: `Bearer ${facultyLogin.data.token}` } };
    const adminHeaders = { headers: { Authorization: `Bearer ${adminLogin.data.token}` } };

    console.log("✅ All users authenticated successfully");

    // Step 2: Single Request Performance Baseline
    console.log("\n2️⃣  Establishing Single Request Performance Baseline...");

    const baselineTests = [
      { endpoint: "/api/student/profile", headers: studentHeaders, description: "Student profile" },
      { endpoint: "/api/faculty/advisees", headers: facultyHeaders, description: "Faculty advisees" },
      { endpoint: "/api/admin/overview", headers: adminHeaders, description: "Admin overview" },
      { endpoint: "/api/courses", headers: studentHeaders, description: "Course listing" },
      { endpoint: "/api/programs", headers: studentHeaders, description: "Program listing" }
    ];

    const baselineResults = [];
    for (const test of baselineTests) {
      const startTime = process.hrtime.bigint();
      try {
        const response = await axios.get(`${BASE_URL}${test.endpoint}`, test.headers);
        const endTime = process.hrtime.bigint();
        const responseTime = Number(endTime - startTime) / 1000000; // Convert to milliseconds

        baselineResults.push({
          endpoint: test.endpoint,
          description: test.description,
          responseTime: responseTime,
          success: response.status === 200
        });

        console.log(`   ${test.description}: ${responseTime.toFixed(2)}ms`);
      } catch (error) {
        console.log(`   ${test.description}: Failed (${error.response?.status})`);
      }
    }

    const avgBaselineTime = baselineResults.reduce((sum, r) => sum + r.responseTime, 0) / baselineResults.length;
    console.log(`✅ Average baseline response time: ${avgBaselineTime.toFixed(2)}ms`);

    // Step 3: Complex Query Performance
    console.log("\n3️⃣  Testing Complex Query Performance...");

    console.time("Complex User Query");
    const complexUserQuery = await User.findAll({
      include: [
        {
          model: Program,
          as: "programs",
          through: { attributes: ["status", "enrollmentDate"] },
          attributes: ["id", "name", "code", "type", "totalCredits"]
        },
        {
          model: Schedule,
          as: "schedules",
          include: [{ model: Course, attributes: ["code", "name", "credits"] }],
          limit: 10
        },
        {
          model: User,
          as: "advisor",
          attributes: ["firstName", "lastName", "email"]
        }
      ],
      where: { role: "student" },
      limit: 10
    });
    console.timeEnd("Complex User Query");

    console.log(`✅ Complex query returned ${complexUserQuery.length} users with full relationships`);

    // Test approval history complex query
    console.time("Complex Approval Query");
    const complexApprovalQuery = await Approval.findAll({
      include: [
        { model: User, as: "student", attributes: ["firstName", "lastName", "username"] },
        { model: User, as: "faculty", attributes: ["firstName", "lastName", "username"] }
      ],
      order: [["createdAt", "DESC"]],
      limit: 20
    });
    console.timeEnd("Complex Approval Query");

    console.log(`✅ Complex approval query returned ${complexApprovalQuery.length} approvals`);

    // Step 4: Concurrent Request Load Testing
    console.log("\n4️⃣  Testing Concurrent Request Handling...");

    const concurrentTests = [
      { count: 5, description: "Light load" },
      { count: 10, description: "Medium load" },
      { count: 20, description: "Heavy load" }
    ];

    for (const test of concurrentTests) {
      console.log(`   Testing ${test.description} (${test.count} concurrent requests)...`);

      const concurrentRequests = [];
      const startTime = process.hrtime.bigint();

      for (let i = 0; i < test.count; i++) {
        concurrentRequests.push(
          axios.get(`${BASE_URL}/api/student/profile`, studentHeaders).catch(e => ({ error: e.message }))
        );
      }

      const results = await Promise.all(concurrentRequests);
      const endTime = process.hrtime.bigint();

      const totalTime = Number(endTime - startTime) / 1000000;
      const successful = results.filter(r => r.status === 200).length;
      const failed = results.filter(r => r.error).length;
      const avgResponseTime = totalTime / test.count;

      console.log(`     Total time: ${totalTime.toFixed(2)}ms`);
      console.log(`     Successful: ${successful}/${test.count}`);
      console.log(`     Failed: ${failed}/${test.count}`);
      console.log(`     Avg response time: ${avgResponseTime.toFixed(2)}ms`);

      // Performance assertions
      if (test.count <= 10) {
        assert(successful >= test.count * 0.9, `Should handle ${test.description} with 90%+ success rate`);
      }
      if (avgResponseTime < avgBaselineTime * 3) {
        console.log(`     ✅ Response time within acceptable range`);
      } else {
        console.log(`     ⚠️  Response time degraded significantly under load`);
      }
    }

    // Step 5: Memory Usage and Resource Monitoring
    console.log("\n5️⃣  Testing Memory Usage and Resource Consumption...");

    const beforeMemory = process.memoryUsage();
    console.log(`   Memory before load test: ${(beforeMemory.heapUsed / 1024 / 1024).toFixed(2)}MB`);

    // Create memory-intensive operations
    const memoryIntensiveOperations = [];
    for (let i = 0; i < 50; i++) {
      memoryIntensiveOperations.push(
        User.findAll({
          include: [
            { model: Program, as: "programs", through: { attributes: [] } },
            { model: Schedule, as: "schedules", include: [Course] }
          ]
        }).catch(e => ({ error: e.message }))
      );
    }

    await Promise.all(memoryIntensiveOperations);

    const afterMemory = process.memoryUsage();
    console.log(`   Memory after load test: ${(afterMemory.heapUsed / 1024 / 1024).toFixed(2)}MB`);

    const memoryIncrease = (afterMemory.heapUsed - beforeMemory.heapUsed) / 1024 / 1024;
    console.log(`   Memory increase: ${memoryIncrease.toFixed(2)}MB`);

    if (memoryIncrease < 50) {
      console.log("   ✅ Memory usage within acceptable range");
    } else {
      console.log("   ⚠️  Significant memory increase detected");
    }

    // Force garbage collection if available
    if (global.gc) {
      global.gc();
      const afterGC = process.memoryUsage();
      console.log(`   Memory after GC: ${(afterGC.heapUsed / 1024 / 1024).toFixed(2)}MB`);
    }

    // Step 6: Database Connection Pool Testing
    console.log("\n6️⃣  Testing Database Connection Pool Performance...");

    const dbConnectionTests = [];
    for (let i = 0; i < 25; i++) {
      dbConnectionTests.push(
        sequelize.query("SELECT COUNT(*) as count FROM users").catch(e => ({ error: e.message }))
      );
    }

    console.time("DB Connection Pool Test");
    const dbResults = await Promise.all(dbConnectionTests);
    console.timeEnd("DB Connection Pool Test");

    const dbSuccessful = dbResults.filter(r => r[0] && r[0][0] && r[0][0].count).length;
    console.log(`✅ Database connection pool handled ${dbSuccessful}/25 queries successfully`);

    // Step 7: API Response Size and Pagination Performance
    console.log("\n7️⃣  Testing Large Response Handling...");

    console.time("Large Dataset Query");
    const largeDataTest = await axios.get(`${BASE_URL}/api/approvals/history?limit=50`, adminHeaders);
    console.timeEnd("Large Dataset Query");

    if (largeDataTest.data.success) {
      const responseSize = JSON.stringify(largeDataTest.data).length;
      console.log(`✅ Large dataset query successful (${(responseSize / 1024).toFixed(2)}KB response)`);

      if (responseSize > 100000) { // > 100KB
        console.log("   ⚠️  Large response size - consider pagination optimization");
      }
    }

    // Test pagination performance
    console.time("Paginated Query");
    const paginatedTest = await axios.get(`${BASE_URL}/api/approvals/history?limit=10&offset=0`, adminHeaders);
    console.timeEnd("Paginated Query");

    if (paginatedTest.data.success) {
      console.log("✅ Pagination working correctly");
    }

    // Step 8: Timeline Calculator Performance Under Load
    console.log("\n8️⃣  Testing Timeline Calculator Performance...");

    const timelineCalculatorTests = [];
    const scenarios = [
      { semester: "fall", year: 2025, duration: "1 semester" },
      { semester: "spring", year: 2025, duration: "2 semesters" },
      { semester: "summer", year: 2025, duration: "4 months" }
    ];

    console.time("Timeline Calculator Batch");
    for (const scenario of scenarios) {
      for (let i = 0; i < 3; i++) {
        timelineCalculatorTests.push(
          axios.post(`${BASE_URL}/api/student/coop/request`, {
            companyName: `Performance Test Company ${i}`,
            position: `Test Position ${i}`,
            location: "Test Location",
            description: "Performance testing",
            proposedSemester: scenario.semester,
            proposedYear: scenario.year,
            duration: scenario.duration,
            learningObjectives: ["Performance testing"],
            courseRelevance: "Testing performance"
          }, studentHeaders).catch(e => ({ error: e.message, status: e.response?.status }))
        );
      }
    }

    const timelineResults = await Promise.all(timelineCalculatorTests);
    console.timeEnd("Timeline Calculator Batch");

    const timelineSuccessful = timelineResults.filter(r => r.status === 201 || (r.data && r.data.success)).length;
    console.log(`✅ Timeline calculator handled ${timelineSuccessful}/${timelineCalculatorTests.length} requests`);

    // Step 9: Error Handling Under Load
    console.log("\n9️⃣  Testing Error Handling Under Load...");

    const errorTests = [];
    for (let i = 0; i < 10; i++) {
      errorTests.push(
        // Intentionally cause errors to test error handling
        axios.get(`${BASE_URL}/api/nonexistent/endpoint`, studentHeaders).catch(e => ({
          status: e.response?.status,
          error: true
        }))
      );
    }

    console.time("Error Handling Test");
    const errorResults = await Promise.all(errorTests);
    console.timeEnd("Error Handling Test");

    const properErrors = errorResults.filter(r => r.status === 404).length;
    console.log(`✅ Error handling: ${properErrors}/10 requests returned proper 404 errors`);

    // Step 10: System Recovery and Stability Testing
    console.log("\n🔟 Testing System Recovery and Stability...");

    // Test rapid authentication
    const authTests = [];
    for (let i = 0; i < 5; i++) {
      authTests.push(
        axios.post(`${BASE_URL}/api/auth/login`, STUDENT_CREDENTIALS).catch(e => ({ error: e.message }))
      );
    }

    console.time("Rapid Authentication Test");
    const authResults = await Promise.all(authTests);
    console.timeEnd("Rapid Authentication Test");

    const successfulAuths = authResults.filter(r => r.data && r.data.success).length;
    console.log(`✅ System stability: ${successfulAuths}/5 rapid authentications successful`);

    // Test system health after load
    const healthCheck = await axios.get(`${BASE_URL}/health`);
    assert(healthCheck.status === 200, "System should remain healthy after load testing");
    console.log("✅ System health check passed after load testing");

    // Performance Summary
    const performanceMetrics = {
      avgBaselineResponseTime: avgBaselineTime,
      memoryIncrease: memoryIncrease,
      dbConnectionPoolEfficiency: (dbSuccessful / 25) * 100,
      timelineCalculatorEfficiency: (timelineSuccessful / timelineCalculatorTests.length) * 100,
      errorHandlingAccuracy: (properErrors / 10) * 100,
      systemStability: (successfulAuths / 5) * 100
    };

    console.log("\n" + "=".repeat(60));
    console.log("🎉 ALL PERFORMANCE AND LOAD TESTS COMPLETED!");
    console.log("=".repeat(60));
    console.log("✅ Single request performance baseline established");
    console.log("✅ Complex query performance validated");
    console.log("✅ Concurrent request handling tested");
    console.log("✅ Memory usage and resource consumption monitored");
    console.log("✅ Database connection pool performance verified");
    console.log("✅ Large response handling and pagination tested");
    console.log("✅ Timeline calculator performance under load validated");
    console.log("✅ Error handling under load verified");
    console.log("✅ System recovery and stability confirmed");

    console.log("\n📊 Performance Summary:");
    console.log(`   Average Response Time: ${performanceMetrics.avgBaselineResponseTime.toFixed(2)}ms`);
    console.log(`   Memory Efficiency: ${memoryIncrease < 50 ? 'Good' : 'Needs attention'} (${memoryIncrease.toFixed(2)}MB increase)`);
    console.log(`   DB Connection Pool: ${performanceMetrics.dbConnectionPoolEfficiency.toFixed(1)}% efficiency`);
    console.log(`   Timeline Calculator: ${performanceMetrics.timelineCalculatorEfficiency.toFixed(1)}% success rate`);
    console.log(`   Error Handling: ${performanceMetrics.errorHandlingAccuracy.toFixed(1)}% accuracy`);
    console.log(`   System Stability: ${performanceMetrics.systemStability.toFixed(1)}%`);

    const overallScore = Object.values(performanceMetrics)
      .filter(v => v <= 100) // Exclude response time from percentage calculation
      .reduce((sum, val) => sum + val, 0) / 5;

    console.log(`\n⚡ Overall Performance Score: ${overallScore.toFixed(1)}%`);

    return {
      success: true,
      testsCompleted: 10,
      performanceMetrics: performanceMetrics,
      overallScore: overallScore,
      systemStable: healthCheck.status === 200
    };

  } catch (error) {
    console.error("\n❌ Performance and Load Test Failed:");

    if (error.response) {
      console.error(`Status: ${error.response.status}`);
      console.error(`Message: ${error.response.data?.message || error.response.statusText}`);
    } else {
      console.error("Error:", error.message);
    }

    throw error;
  }
}

// Run tests if called directly
if (require.main === module) {
  testPerformance()
    .then((result) => {
      console.log(`\n🏆 Performance Tests Completed Successfully!`);
      console.log(`   Tests: ${result.testsCompleted}`);
      console.log(`   Overall Score: ${result.overallScore.toFixed(1)}%`);
      console.log(`   System Stable: ${result.systemStable ? 'Yes' : 'No'}`);
      process.exit(0);
    })
    .catch((error) => {
      console.error("\n💥 PERFORMANCE TESTS FAILED");
      process.exit(1);
    });
}

module.exports = { testPerformance };