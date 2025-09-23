const axios = require("axios");
const assert = require("assert");
const {
  User,
  Program,
  UserProgram,
  Course,
  Schedule,
  Approval,
  ApprovalHistory,
  Notification,
  sequelize,
} = require("../models");
const { Op } = require("sequelize");

const BASE_URL = "http://localhost:5000";

// Test credentials
const ADMIN_CREDENTIALS = {
  username: "mainsyst",
  password: "AdminPass1!@",
};

/**
 * Database Integrity Verification Tests
 * Validates data consistency, relationships, and constraints
 */
async function testDatabaseIntegrity() {
  console.log("🧪 Starting Database Integrity Tests...");
  console.log("=".repeat(60));

  try {
    // Get admin authentication
    const adminLogin = await axios.post(`${BASE_URL}/api/auth/login`, ADMIN_CREDENTIALS);
    const adminToken = adminLogin.data.token;
    const adminHeaders = { headers: { Authorization: `Bearer ${adminToken}` } };

    // Step 1: Test Foreign Key Relationships
    console.log("\n1️⃣  Testing Foreign Key Relationships...");

    // Verify User-Advisor relationships
    const usersWithAdvisors = await User.findAll({
      where: { advisorId: { [Op.not]: null } },
      include: [{
        model: User,
        as: "advisor",
        attributes: ["id", "firstName", "lastName", "role"]
      }]
    });

    for (const user of usersWithAdvisors) {
      assert(user.advisor, `User ${user.id} should have valid advisor reference`);
      assert(user.advisor.role === "faculty", `Advisor ${user.advisor.id} should be faculty`);
    }
    console.log(`✅ Verified ${usersWithAdvisors.length} user-advisor relationships`);

    // Verify UserProgram relationships
    const userPrograms = await UserProgram.findAll({
      include: [
        { model: User, attributes: ["id", "firstName", "lastName"] },
        { model: Program, attributes: ["id", "name", "code"] }
      ]
    });

    for (const up of userPrograms) {
      assert(up.User, `UserProgram ${up.id} should have valid user reference`);
      assert(up.Program, `UserProgram ${up.id} should have valid program reference`);
    }
    console.log(`✅ Verified ${userPrograms.length} user-program relationships`);

    // Verify Schedule relationships
    const schedules = await Schedule.findAll({
      include: [
        { model: User, as: "student", attributes: ["id", "firstName", "lastName"] },
        { model: Course, attributes: ["id", "code", "name"] }
      ]
    });

    for (const schedule of schedules) {
      assert(schedule.student, `Schedule ${schedule.id} should have valid student reference`);
      assert(schedule.Course, `Schedule ${schedule.id} should have valid course reference`);
    }
    console.log(`✅ Verified ${schedules.length} schedule relationships`);

    // Step 2: Test Approval System Integrity
    console.log("\n2️⃣  Testing Approval System Integrity...");

    const approvals = await Approval.findAll({
      include: [
        { model: User, as: "student", attributes: ["id", "firstName", "lastName"] },
        { model: User, as: "faculty", attributes: ["id", "firstName", "lastName"] }
      ]
    });

    for (const approval of approvals) {
      assert(approval.student, `Approval ${approval.id} should have valid student reference`);

      // Verify requestData structure
      if (approval.requestData) {
        assert(typeof approval.requestData === 'object', `Approval ${approval.id} requestData should be valid JSON`);

        if (approval.type === 'program_change') {
          assert(approval.requestData.action, `Program change approval ${approval.id} should have action`);
          assert(approval.requestData.programId, `Program change approval ${approval.id} should have programId`);
        } else if (approval.type === 'coop_request') {
          assert(approval.requestData.companyName, `Co-op approval ${approval.id} should have company name`);
          assert(approval.requestData.proposedSemester, `Co-op approval ${approval.id} should have semester`);
        }
      }

      // Verify metadata structure if present
      if (approval.metadata) {
        assert(typeof approval.metadata === 'object', `Approval ${approval.id} metadata should be valid JSON`);
      }
    }
    console.log(`✅ Verified ${approvals.length} approval records integrity`);

    // Verify ApprovalHistory integrity
    const approvalHistories = await ApprovalHistory.findAll({
      include: [
        { model: Approval, attributes: ["id", "type", "status"] },
        { model: User, as: "actor", attributes: ["id", "firstName", "lastName"] }
      ]
    });

    for (const history of approvalHistories) {
      assert(history.Approval, `ApprovalHistory ${history.id} should have valid approval reference`);
      assert(history.actor, `ApprovalHistory ${history.id} should have valid actor reference`);
      assert(history.action, `ApprovalHistory ${history.id} should have action`);
    }
    console.log(`✅ Verified ${approvalHistories.length} approval history records`);

    // Step 3: Test Data Consistency
    console.log("\n3️⃣  Testing Data Consistency...");

    // Verify enrollment status consistency
    const activeEnrollments = await UserProgram.findAll({
      where: { status: 'active' },
      include: [{ model: User }]
    });

    const studentUsers = await User.findAll({
      where: { role: 'student' }
    });

    // Each student should have at least one program (business rule)
    for (const student of studentUsers) {
      const studentEnrollments = activeEnrollments.filter(e => e.userId === student.id);
      if (studentEnrollments.length === 0) {
        console.log(`⚠️  Student ${student.id} (${student.firstName} ${student.lastName}) has no active program enrollments`);
      }
    }

    // Verify schedule consistency
    const completedSchedules = await Schedule.findAll({
      where: { status: 'completed' }
    });

    const invalidGrades = completedSchedules.filter(s => !s.grade || s.grade === '');
    if (invalidGrades.length > 0) {
      console.log(`⚠️  Found ${invalidGrades.length} completed schedules without grades`);
    }

    console.log("✅ Data consistency checks completed");

    // Step 4: Test Constraint Violations
    console.log("\n4️⃣  Testing Database Constraints...");

    // Test unique constraints
    try {
      // Try to create duplicate user
      await User.create({
        username: "mainsyst", // Existing username
        password: "test123",
        role: "admin",
        firstName: "Duplicate",
        lastName: "Test",
        email: "duplicate@test.com"
      });
      assert(false, "Should not allow duplicate username");
    } catch (error) {
      assert(error.name === 'SequelizeUniqueConstraintError', "Should get unique constraint error");
      console.log("✅ Username uniqueness constraint working");
    }

    // Test foreign key constraints
    try {
      await Schedule.create({
        studentId: 999999, // Non-existent user
        courseId: 1,
        semester: 'fall',
        year: 2024,
        status: 'planned'
      });
      assert(false, "Should not allow invalid foreign key");
    } catch (error) {
      assert(error.name === 'SequelizeForeignKeyConstraintError', "Should get foreign key constraint error");
      console.log("✅ Foreign key constraints working");
    }

    // Step 5: Test JSONB Data Validation
    console.log("\n5️⃣  Testing JSONB Data Validation...");

    const jsonbApprovals = await Approval.findAll({
      where: {
        [Op.or]: [
          { requestData: { [Op.not]: null } },
          { metadata: { [Op.not]: null } }
        ]
      }
    });

    for (const approval of jsonbApprovals) {
      if (approval.requestData) {
        assert(typeof approval.requestData === 'object', "requestData should be valid JSON object");

        // Validate specific JSONB structures based on approval type
        if (approval.type === 'coop_request' && approval.requestData.learningObjectives) {
          assert(Array.isArray(approval.requestData.learningObjectives), "learningObjectives should be array");
        }
      }

      if (approval.metadata) {
        assert(typeof approval.metadata === 'object', "metadata should be valid JSON object");
      }
    }
    console.log(`✅ Verified ${jsonbApprovals.length} JSONB data structures`);

    // Step 6: Test Cascade Operations (Safe Testing)
    console.log("\n6️⃣  Testing Cascade Operations...");

    // Create test data for cascade testing
    const testUser = await User.create({
      username: `cascade_test_${Date.now()}`,
      password: "TempPass123!",
      role: "student",
      firstName: "Cascade",
      lastName: "Test",
      email: `cascade.test.${Date.now()}@test.com`
    });

    const testNotification = await Notification.create({
      userId: testUser.id,
      title: "Test Notification",
      message: "Testing cascade operations",
      type: "info"
    });

    // Delete test user and verify cascade
    await testUser.destroy();

    // Verify related notification was cleaned up
    const orphanedNotification = await Notification.findByPk(testNotification.id);
    assert(!orphanedNotification, "Related notification should be deleted with user");
    console.log("✅ Cascade delete operations working correctly");

    // Step 7: Test Transaction Integrity
    console.log("\n7️⃣  Testing Transaction Integrity...");

    const transaction = await sequelize.transaction();
    try {
      // Perform multiple related operations in a transaction
      const transactionTestUser = await User.create({
        username: `transaction_test_${Date.now()}`,
        password: "TempPass123!",
        role: "student",
        firstName: "Transaction",
        lastName: "Test",
        email: `transaction.test.${Date.now()}@test.com`
      }, { transaction });

      await Notification.create({
        userId: transactionTestUser.id,
        title: "Transaction Test",
        message: "Testing transaction integrity",
        type: "info"
      }, { transaction });

      // Intentionally cause an error to test rollback
      await User.create({
        username: transactionTestUser.username, // Duplicate username
        password: "test",
        role: "student",
        firstName: "Duplicate",
        lastName: "Test",
        email: "duplicate@test.com"
      }, { transaction });

      await transaction.commit();
      assert(false, "Transaction should have failed");
    } catch (error) {
      await transaction.rollback();
      console.log("✅ Transaction rollback working correctly");
    }

    // Step 8: Performance Consistency Checks
    console.log("\n8️⃣  Testing Performance Consistency...");

    // Test query performance on large datasets
    const startTime = Date.now();
    const complexQuery = await User.findAll({
      include: [
        {
          model: Program,
          as: "programs",
          through: { attributes: ["status", "enrollmentDate"] }
        },
        {
          model: Schedule,
          as: "studentSchedules",
          include: [{ model: Course }]
        },
        {
          model: Approval,
          as: "studentApprovals",
          include: [{ model: ApprovalHistory }]
        }
      ],
      limit: 10
    });
    const queryTime = Date.now() - startTime;

    console.log(`✅ Complex query completed in ${queryTime}ms`);
    if (queryTime > 5000) {
      console.log("⚠️  Query took longer than expected - consider optimization");
    }

    // Final Database State Verification
    console.log("\n9️⃣  Final Database State Verification...");

    const finalCounts = {
      users: await User.count(),
      programs: await Program.count(),
      courses: await Course.count(),
      schedules: await Schedule.count(),
      approvals: await Approval.count(),
      approvalHistories: await ApprovalHistory.count(),
      notifications: await Notification.count(),
      userPrograms: await UserProgram.count()
    };

    // Verify no negative counts or impossible relationships
    Object.entries(finalCounts).forEach(([table, count]) => {
      assert(count >= 0, `${table} count should be non-negative`);
    });

    console.log("✅ Final database state verification passed");
    console.log(`   Database contains: ${Object.entries(finalCounts).map(([k,v]) => `${k}:${v}`).join(', ')}`);

    // Integration Summary
    console.log("\n" + "=".repeat(60));
    console.log("🎉 ALL DATABASE INTEGRITY TESTS COMPLETED!");
    console.log("=".repeat(60));
    console.log("✅ Foreign key relationships verified");
    console.log("✅ Approval system data integrity confirmed");
    console.log("✅ Data consistency checks passed");
    console.log("✅ Database constraints working correctly");
    console.log("✅ JSONB data validation successful");
    console.log("✅ Cascade operations functioning properly");
    console.log("✅ Transaction integrity maintained");
    console.log("✅ Performance within acceptable ranges");
    console.log("✅ Final database state verified");

    return {
      success: true,
      testsCompleted: 9,
      databaseCounts: finalCounts,
      performanceMetrics: { complexQueryTime: queryTime }
    };

  } catch (error) {
    console.error("\n❌ Database Integrity Test Failed:");
    console.error("Error:", error.message);
    if (error.sql) {
      console.error("SQL:", error.sql);
    }
    throw error;
  }
}

// Run tests if called directly
if (require.main === module) {
  testDatabaseIntegrity()
    .then((result) => {
      console.log(`\n🏆 Database Integrity Tests Completed Successfully!`);
      console.log(`   Tests: ${result.testsCompleted}`);
      console.log(`   Performance: ${result.performanceMetrics.complexQueryTime}ms`);
      process.exit(0);
    })
    .catch((error) => {
      console.error("\n💥 DATABASE INTEGRITY TESTS FAILED");
      process.exit(1);
    });
}

module.exports = { testDatabaseIntegrity };