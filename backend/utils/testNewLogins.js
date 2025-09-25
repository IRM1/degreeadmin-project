const axios = require("axios");
const API_BASE = "http://localhost:5000";

const testLogins = [
  { username: "schdlman", password: "TempPass125!", name: "Carol Martinez" },
  { username: "futurgrd", password: "TempPass127!", name: "Emma Thompson" },
];

async function testLogin(username, password, expectedName) {
  try {
    console.log(`Testing login for ${username}...`);

    const response = await axios.post(`${API_BASE}/api/auth/login`, {
      username,
      password,
    });

    if (response.data.success) {
      const user = response.data.user;
      console.log(`  ✅ Login successful!`);
      console.log(`     Name: ${user.firstName} ${user.lastName}`);
      console.log(`     Role: ${user.role}`);
      console.log(`     Token received: ${response.data.token ? "Yes" : "No"}`);

      // Test accessing student profile
      try {
        const profileResponse = await axios.get(
          `${API_BASE}/api/student/profile`,
          {
            headers: { Authorization: `Bearer ${response.data.token}` },
          }
        );

        if (profileResponse.data.success) {
          const programCount =
            profileResponse.data.student.programs?.length || 0;
          console.log(
            `     Profile access: ✅ (${programCount} programs enrolled)`
          );
        } else {
          console.log(
            `     Profile access: ❌ ${profileResponse.data.message}`
          );
        }
      } catch (profileError) {
        console.log(
          `     Profile access: ❌ ${
            profileError.response?.data?.message || profileError.message
          }`
        );
      }
    } else {
      console.log(`  ❌ Login failed: ${response.data.message}`);
    }

    console.log("");
  } catch (error) {
    console.log(
      `  ❌ Login failed: ${error.response?.data?.message || error.message}`
    );
    console.log("");
  }
}

async function runLoginTests() {
  console.log("🔐 Testing New Student Account Logins\n");

  for (const testCase of testLogins) {
    await testLogin(testCase.username, testCase.password, testCase.name);
  }

  console.log("✅ Login testing complete!");
}

// Run the tests
runLoginTests().catch(console.error);
