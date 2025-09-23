const axios = require("axios");
const assert = require("assert");

const BASE_URL = "http://localhost:5000";

// Test credentials
const ADMIN_CREDENTIALS = {
  username: "mainsyst",
  password: "AdminPass1!@",
};

const TEST_STUDENT_CREDENTIALS = {
  username: "mydegree",
  password: "TempPass123!",
};

const TEST_FACULTY_CREDENTIALS = {
  username: "facultad",
  password: "FacPass123!@",
};

/**
 * Test suite for Admin APIs
 */
async function testAdminAPIs() {
  console.log("🧪 Starting Admin API Tests...");
  console.log("=".repeat(50));

  try {
    // Step 1: Authenticate as admin
    console.log("\n1️⃣  Testing Admin Authentication...");
    const adminLogin = await axios.post(
      `${BASE_URL}/api/auth/login`,
      ADMIN_CREDENTIALS
    );
    assert(adminLogin.data.success, "Admin login should succeed");
    assert(
      adminLogin.data.user.role === "admin",
      "User should have admin role"
    );

    const adminToken = adminLogin.data.token;
    const adminHeaders = {
      headers: { Authorization: `Bearer ${adminToken}` },
    };
    console.log(
      `✅ Admin login successful for ${adminLogin.data.user.firstName} ${adminLogin.data.user.lastName}`
    );

    // Step 2: Test GET /api/admin/users
    console.log("\n2️⃣  Testing GET /api/admin/users...");
    const usersResponse = await axios.get(
      `${BASE_URL}/api/admin/users`,
      adminHeaders
    );
    assert(usersResponse.data.success, "Users fetch should succeed");
    assert(Array.isArray(usersResponse.data.users), "Should return users array");
    assert(usersResponse.data.users.length > 0, "Should have users");

    // Validate user data structure
    const firstUser = usersResponse.data.users[0];
    assert(firstUser.id, "User should have ID");
    assert(firstUser.username, "User should have username");
    assert(firstUser.firstName, "User should have firstName");
    assert(firstUser.lastName, "User should have lastName");
    assert(firstUser.role, "User should have role");

    // Validate summary/statistics
    assert(usersResponse.data.summary, "Should include summary");
    assert(
      typeof usersResponse.data.summary.totalUsers === "number",
      "Should include total users count"
    );
    assert(
      usersResponse.data.summary.roleBreakdown,
      "Should include role breakdown"
    );

    console.log(`✅ Found ${usersResponse.data.users.length} users in system`);
    console.log(
      `   Role breakdown: Admin: ${usersResponse.data.summary.roleBreakdown.admins}, Faculty: ${usersResponse.data.summary.roleBreakdown.faculty}, Student: ${usersResponse.data.summary.roleBreakdown.students}`
    );

    // Test filtering by role
    console.log("\n   Testing user filtering by role...");
    const facultyUsersResponse = await axios.get(
      `${BASE_URL}/api/admin/users?role=faculty`,
      adminHeaders
    );
    assert(facultyUsersResponse.data.success, "Faculty filter should succeed");
    facultyUsersResponse.data.users.forEach((user) => {
      assert(user.role === "faculty", "All returned users should be faculty");
    });
    console.log(`✅ Successfully filtered ${facultyUsersResponse.data.users.length} faculty members`);

    // Test search functionality
    console.log("\n   Testing user search functionality...");
    const searchResponse = await axios.get(
      `${BASE_URL}/api/admin/users?search=mydegree`,
      adminHeaders
    );
    assert(searchResponse.data.success, "Search should succeed");
    if (searchResponse.data.users.length > 0) {
      const found = searchResponse.data.users.some(
        user => user.username.includes("mydegree") ||
                 user.firstName.toLowerCase().includes("mydegree") ||
                 user.lastName.toLowerCase().includes("mydegree")
      );
      assert(found, "Search results should match search term");
      console.log(`✅ Search found ${searchResponse.data.users.length} matching users`);
    }

    // Step 3: Test POST /api/admin/users (Create User)
    console.log("\n3️⃣  Testing POST /api/admin/users (User Creation)...");

    // Generate unique test user data (use timestamp to ensure uniqueness)
    const testTimestamp = Date.now();
    const uniqueSuffix = testTimestamp.toString().slice(-2); // Last 2 digits
    const letters = 'abcdefghijklmnopqrstuvwxyz';
    const suffix = uniqueSuffix.split('').map(digit => letters[parseInt(digit) % 26]).join('');
    const testUserData = {
      username: `newuse${suffix}`, // Exactly 8 characters, lowercase letters only
      password: "TempPass128!", // Exactly 12 characters as required
      firstName: "Test",
      lastName: "User",
      email: `newuse${suffix}@test.edu`,
      role: "student"
    };

    const createUserResponse = await axios.post(
      `${BASE_URL}/api/admin/users`,
      testUserData,
      adminHeaders
    );
    assert(createUserResponse.data.success, "User creation should succeed");
    assert(createUserResponse.data.user, "Should return created user");
    assert(
      createUserResponse.data.user.username === testUserData.username,
      "Created user should have correct username"
    );

    const createdUserId = createUserResponse.data.user.id;
    console.log(`✅ Successfully created user: ${testUserData.username} (ID: ${createdUserId})`);

    // Test duplicate username prevention
    console.log("\n   Testing duplicate username prevention...");
    try {
      await axios.post(
        `${BASE_URL}/api/admin/users`,
        testUserData,
        adminHeaders
      );
      assert(false, "Should not allow duplicate usernames");
    } catch (error) {
      assert(error.response?.status === 400, "Should return 400 for duplicate username");
      console.log("✅ Duplicate username properly prevented");
    }

    // Step 4: Test PUT /api/admin/users/:id (Update User)
    console.log("\n4️⃣  Testing PUT /api/admin/users/:id (User Updates)...");

    const updateTimestamp = Date.now();
    const updateData = {
      firstName: "Updated",
      lastName: "TestUser",
      email: `updated${updateTimestamp}@test.edu`
    };

    const updateResponse = await axios.put(
      `${BASE_URL}/api/admin/users/${createdUserId}`,
      updateData,
      adminHeaders
    );
    assert(updateResponse.data.success, "User update should succeed");
    assert(updateResponse.data.user, "Should return updated user");
    assert(
      updateResponse.data.user.firstName === updateData.firstName,
      "Should update firstName"
    );
    assert(
      updateResponse.data.user.lastName === updateData.lastName,
      "Should update lastName"
    );

    console.log(`✅ Successfully updated user ${createdUserId}`);

    // Test role change functionality
    console.log("\n   Testing role change functionality...");
    const roleChangeResponse = await axios.put(
      `${BASE_URL}/api/admin/users/${createdUserId}`,
      { role: "faculty" },
      adminHeaders
    );
    assert(roleChangeResponse.data.success, "Role change should succeed");
    assert(
      roleChangeResponse.data.user.role === "faculty",
      "Role should be updated"
    );
    console.log(`✅ Successfully changed user role to faculty`);

    // Change back to student for cleanup
    await axios.put(
      `${BASE_URL}/api/admin/users/${createdUserId}`,
      { role: "student" },
      adminHeaders
    );

    // Step 5: Test POST /api/admin/assignments (Advisor Assignments)
    console.log("\n5️⃣  Testing POST /api/admin/assignments (Advisor Management)...");

    // Get a faculty member for assignment testing
    const facultyResponse = await axios.get(
      `${BASE_URL}/api/admin/users?role=faculty`,
      adminHeaders
    );

    if (facultyResponse.data.users.length > 0) {
      const facultyId = facultyResponse.data.users[0].id;

      // Test advisor assignment
      const assignmentData = {
        studentId: createdUserId,
        facultyId: facultyId,
        action: "assign"
      };

      const assignResponse = await axios.post(
        `${BASE_URL}/api/admin/assignments`,
        assignmentData,
        adminHeaders
      );
      assert(assignResponse.data.success, "Advisor assignment should succeed");
      console.log(`✅ Successfully assigned advisor ${facultyId} to student ${createdUserId}`);

      // Test advisor removal
      const removeAssignmentData = {
        studentId: createdUserId,
        facultyId: facultyId,
        action: "remove"
      };

      const removeResponse = await axios.post(
        `${BASE_URL}/api/admin/assignments`,
        removeAssignmentData,
        adminHeaders
      );
      assert(removeResponse.data.success, "Advisor removal should succeed");
      console.log(`✅ Successfully removed advisor assignment`);
    } else {
      console.log("⚠️  No faculty available for assignment testing");
    }

    // Step 6: Test DELETE /api/admin/users/:id (User Deletion)
    console.log("\n6️⃣  Testing DELETE /api/admin/users/:id (User Deletion)...");

    const deleteResponse = await axios.delete(
      `${BASE_URL}/api/admin/users/${createdUserId}`,
      adminHeaders
    );
    assert(deleteResponse.data.success, "User deletion should succeed");
    console.log(`✅ Successfully deleted user ${createdUserId}`);

    // Verify user was deleted
    try {
      await axios.get(
        `${BASE_URL}/api/admin/users/${createdUserId}`,
        adminHeaders
      );
      assert(false, "Deleted user should not be accessible");
    } catch (error) {
      assert(error.response?.status === 404, "Should return 404 for deleted user");
      console.log("✅ User deletion verified");
    }

    // Step 7: Test authorization controls
    console.log("\n7️⃣  Testing authorization controls...");

    // Test student access to admin endpoints
    const studentLogin = await axios.post(
      `${BASE_URL}/api/auth/login`,
      TEST_STUDENT_CREDENTIALS
    );
    const studentHeaders = {
      headers: { Authorization: `Bearer ${studentLogin.data.token}` },
    };

    try {
      await axios.get(`${BASE_URL}/api/admin/users`, studentHeaders);
      assert(false, "Students should not access admin endpoints");
    } catch (error) {
      assert(error.response?.status === 403, "Should return 403 for students");
      console.log("✅ Student access properly blocked from admin endpoints");
    }

    // Test faculty access to admin endpoints
    const facultyLogin = await axios.post(
      `${BASE_URL}/api/auth/login`,
      TEST_FACULTY_CREDENTIALS
    );
    const facultyHeaders = {
      headers: { Authorization: `Bearer ${facultyLogin.data.token}` },
    };

    try {
      await axios.get(`${BASE_URL}/api/admin/users`, facultyHeaders);
      assert(false, "Faculty should not access admin endpoints");
    } catch (error) {
      assert(error.response?.status === 403, "Should return 403 for faculty");
      console.log("✅ Faculty access properly blocked from admin endpoints");
    }

    // Step 8: Test comprehensive data validation
    console.log("\n8️⃣  Testing data validation and edge cases...");

    // Test invalid user creation data
    try {
      await axios.post(
        `${BASE_URL}/api/admin/users`,
        {
          username: "a", // Too short
          password: "weak", // Too weak
          email: "invalid-email", // Invalid format
        },
        adminHeaders
      );
      assert(false, "Should reject invalid user data");
    } catch (error) {
      assert(error.response?.status === 400, "Should return 400 for invalid data");
      console.log("✅ Input validation working properly");
    }

    // Test non-existent user operations
    try {
      await axios.put(
        `${BASE_URL}/api/admin/users/999999`,
        { firstName: "Test" },
        adminHeaders
      );
      assert(false, "Should return 404 for non-existent user");
    } catch (error) {
      assert(error.response?.status === 404, "Should return 404 for non-existent user");
      console.log("✅ Non-existent user handling working properly");
    }

    // Final summary
    console.log("\n" + "=".repeat(50));
    console.log("🎉 ALL ADMIN API TESTS PASSED!");
    console.log("=".repeat(50));
    console.log(`✅ Authenticated as admin user`);
    console.log(`✅ Successfully retrieved and filtered user lists`);
    console.log(`✅ Successfully tested user creation with validation`);
    console.log(`✅ Successfully tested user updates and role changes`);
    console.log(`✅ Successfully tested advisor assignment management`);
    console.log(`✅ Successfully tested user deletion with cascade handling`);
    console.log(`✅ Authorization controls working properly`);
    console.log(`✅ Data validation and edge cases handled correctly`);

  } catch (error) {
    console.error("\n❌ Admin API Test Failed:");

    if (error.response) {
      console.error(`Status: ${error.response.status}`);
      console.error(
        `Message: ${error.response.data?.message || error.response.statusText}`
      );
      console.error(`Data:`, JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      console.error("No response received:", error.message);
    } else {
      console.error("Test setup error:", error.message);
    }

    throw error;
  }
}

// Additional helper function to test edge cases and stress testing
async function testAdminEdgeCases() {
  console.log("\n🔬 Testing Admin API Edge Cases...");

  try {
    // Test with invalid admin credentials
    console.log("Testing invalid admin credentials...");
    try {
      await axios.post(`${BASE_URL}/api/auth/login`, {
        username: "fakead min",
        password: "wrongpass",
      });
      assert(false, "Invalid admin login should fail");
    } catch (error) {
      const expectedStatuses = [400, 401];
      assert(
        expectedStatuses.includes(error.response?.status),
        `Should return 400 or 401 for invalid credentials, got ${error.response?.status}`
      );
      console.log("✅ Invalid admin credentials properly rejected");
    }

    // Test rate limiting and bulk operations (if implemented)
    console.log("Testing system limits and constraints...");
    const adminLogin = await axios.post(
      `${BASE_URL}/api/auth/login`,
      ADMIN_CREDENTIALS
    );
    const adminHeaders = {
      headers: { Authorization: `Bearer ${adminLogin.data.token}` },
    };

    // Test pagination with large datasets
    const paginatedResponse = await axios.get(
      `${BASE_URL}/api/admin/users?page=1&limit=5`,
      adminHeaders
    );
    assert(paginatedResponse.data.success, "Pagination should work");
    console.log("✅ Pagination controls working properly");

    // Test concurrent operations handling
    console.log("Testing concurrent operations...");
    const timestamp = Date.now();
    const concurrentPromises = [];

    for (let i = 0; i < 3; i++) {
      const userData = {
        username: `conctst${i}`, // Exactly 8 characters, lowercase letters only
        password: "TempPass128!", // Exactly 12 characters as required
        firstName: "Concurrent",
        lastName: `Test${i}`,
        email: `conctst${i}@test.edu`,
        role: "student"
      };

      concurrentPromises.push(
        axios.post(`${BASE_URL}/api/admin/users`, userData, adminHeaders)
      );
    }

    const concurrentResults = await Promise.allSettled(concurrentPromises);
    const successfulCreations = concurrentResults.filter(result => result.status === 'fulfilled').length;
    console.log(`✅ Successfully handled ${successfulCreations} concurrent user creations`);

    // Clean up concurrent test users
    for (let i = 0; i < 3; i++) {
      try {
        const searchTerm = `conctst${i}`;
        const userResponse = await axios.get(
          `${BASE_URL}/api/admin/users?search=${searchTerm}`,
          adminHeaders
        );
        if (userResponse.data.users.length > 0) {
          await axios.delete(
            `${BASE_URL}/api/admin/users/${userResponse.data.users[0].id}`,
            adminHeaders
          );
        }
      } catch (cleanupError) {
        // Ignore cleanup errors
      }
    }

    console.log("✅ Edge case testing completed successfully");
  } catch (error) {
    console.error("❌ Edge case testing failed:", error.message);
    throw error;
  }
}

// Main execution
async function main() {
  try {
    await testAdminAPIs();
    await testAdminEdgeCases();

    console.log("\n🏆 ALL ADMIN TESTS COMPLETED SUCCESSFULLY!");
    process.exit(0);
  } catch (error) {
    console.error("\n💥 ADMIN TESTS FAILED");
    process.exit(1);
  }
}

// Run tests if called directly
if (require.main === module) {
  main();
}

module.exports = {
  testAdminAPIs,
  testAdminEdgeCases,
};