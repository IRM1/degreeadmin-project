const axios = require("axios");

const API_BASE = "http://localhost:3001/api";

async function testAuthRoutes() {
  try {
    console.log("Testing authentication routes...");

    // Test health check
    console.log("\nTesting health check...");
    const health = await axios.get(`${API_BASE}/health`);
    console.log("Health check:", health.data.message);

    // Test login with valid student credentials
    console.log("\nTesting login with student credentials...");
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      username: "mydegree",
      password: "TempPass123!",
    });
    console.log("Student login successful:", loginResponse.data.data.user);
    const studentToken = loginResponse.data.data.token;

    // Test login with faculty credentials (updated password)
    console.log("\nTesting login with faculty credentials...");
    const facultyLogin = await axios.post(`${API_BASE}/auth/login`, {
      username: "facultad",
      password: "FacPass123!@",
    });
    console.log("Faculty login successful:", facultyLogin.data.data.user);
    const facultyToken = facultyLogin.data.data.token;

    // Test login with admin credentials (updated password)
    console.log("\nTesting login with admin credentials...");
    const adminLogin = await axios.post(`${API_BASE}/auth/login`, {
      username: "mainsyst",
      password: "AdminPass1!@",
    });
    console.log("Admin login successful:", adminLogin.data.data.user);
    const adminToken = adminLogin.data.data.token;

    // Test token verification
    console.log("\nTesting token verification...");
    const verifyResponse = await axios.get(`${API_BASE}/auth/verify`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    console.log(
      "Token verified for user:",
      verifyResponse.data.data.user.username
    );

    // Test /me endpoint
    console.log("\nTesting /me endpoint...");
    const meResponse = await axios.get(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${facultyToken}` },
    });
    console.log(
      "User profile retrieved:",
      meResponse.data.data.user.username,
      meResponse.data.data.user.role
    );

    // Test invalid login
    console.log("\nTesting invalid login...");
    try {
      await axios.post(`${API_BASE}/auth/login`, {
        username: "mydegree",
        password: "wrongpassword",
      });
    } catch (error) {
      console.log(
        "Invalid login correctly rejected:",
        error.response.data.message
      );
    }

    // Test access without token
    console.log("\nTesting access without token...");
    try {
      await axios.get(`${API_BASE}/auth/verify`);
    } catch (error) {
      console.log(
        "Unauthorized access correctly blocked:",
        error.response.data.message
      );
    }

    // Test logout
    console.log("\nTesting logout...");
    const logoutResponse = await axios.post(
      `${API_BASE}/auth/logout`,
      {},
      {
        headers: { Authorization: `Bearer ${adminToken}` },
      }
    );
    console.log("Logout successful:", logoutResponse.data.message);

    console.log("\nAuthentication system tests completed successfully!");
  } catch (error) {
    console.error("Test failed:", error.response?.data || error.message);
  }
}

testAuthRoutes();
