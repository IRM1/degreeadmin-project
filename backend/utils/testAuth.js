const {
  validatePassword,
  validateUsername,
  generateToken,
  verifyToken,
} = require("../middleware/auth");

function testAuthUtilities() {
  console.log("🔒 Testing authentication utilities...");

  // Test password validation
  console.log("\n📝 Testing password validation:");
  const testPasswords = [
    "Abc123!@#def", // Valid: 12 chars, has upper, lower, number, symbol
    "abc123!@#def", // Invalid: no uppercase
    "ABC123!@#DEF", // Invalid: no lowercase
    "Abcdef!@#def", // Invalid: no number
    "Abc123456def", // Invalid: no symbol
    "Abc123!@", // Invalid: too short
    "Abc123!@#defg", // Invalid: too long
  ];

  testPasswords.forEach((pwd) => {
    const result = validatePassword(pwd);
    console.log(
      `  "${pwd}" -> ${result.valid ? "✅" : "❌"} ${result.message}`
    );
  });

  // Test username validation with NEW usernames
  console.log("\n👤 Testing username validation:");
  const testUsernames = [
    "mydegree", // Valid: 8 lowercase letters
    "planacad", // Valid: 8 lowercase letters
    "facultad", // Valid: 8 lowercase letters
    "mainsyst", // Valid: 8 lowercase letters
    "Student1", // Invalid: has uppercase
    "student", // Invalid: too short
    "student12", // Invalid: too long
    "studen1!", // Invalid: has symbol
    "studen12", // Invalid: has number
  ];

  testUsernames.forEach((username) => {
    const result = validateUsername(username);
    console.log(
      `  "${username}" -> ${result.valid ? "✅" : "❌"} ${result.message}`
    );
  });

  // Test JWT token generation and verification
  console.log("\n🔐 Testing JWT token system:");
  const testUser = {
    id: 1,
    username: "mydegree",
    role: "student",
    firstName: "John",
    lastName: "Doe",
  };

  try {
    const token = generateToken(testUser);
    console.log(`  Token generated: ${token.substring(0, 50)}...`);

    const decoded = verifyToken(token);
    console.log(
      `  Token verified: userId=${decoded.userId}, role=${decoded.role}`
    );
    console.log("  ✅ JWT system working correctly");
  } catch (error) {
    console.log(`  ❌ JWT system error: ${error.message}`);
  }

  console.log("\n🎯 Authentication utilities test complete");
}

testAuthUtilities();
