// backend/utils/checkUserCredentials.js
const { User } = require("../models");

async function checkUserCredentials() {
  try {
    console.log("=== CHECKING USER CREDENTIALS ===");

    const users = await User.findAll({
      attributes: [
        "id",
        "username",
        "password",
        "role",
        "firstName",
        "lastName",
      ],
      order: [["id", "ASC"]],
    });

    console.log(`Found ${users.length} users in database:\n`);

    users.forEach((user) => {
      console.log(`ID: ${user.id}`);
      console.log(`Username: ${user.username}`);
      console.log(`Password: ${user.password}`);
      console.log(`Role: ${user.role}`);
      console.log(`Name: ${user.firstName} ${user.lastName}`);
      console.log(
        `Password Length: ${user.password ? user.password.length : "undefined"}`
      );
      console.log("---");
    });

    // Test specific user
    const testUser = "planacad";
    const specificUser = await User.findOne({
      where: { username: testUser },
    });

    if (specificUser) {
      console.log(`\n=== SPECIFIC CHECK FOR ${testUser} ===`);
      console.log(`Stored password: "${specificUser.password}"`);
      console.log(`Password length: ${specificUser.password.length}`);
      console.log(`Password you tried: "TempPass124!"`);
      console.log(
        `Passwords match: ${specificUser.password === "TempPass124!"}`
      );

      // Check character by character
      console.log("\nCharacter by character comparison:");
      const stored = specificUser.password;
      const tested = "TempPass124!";
      const maxLen = Math.max(stored.length, tested.length);

      for (let i = 0; i < maxLen; i++) {
        const storedChar = stored[i] || "undefined";
        const testedChar = tested[i] || "undefined";
        const match = storedChar === testedChar ? "✓" : "✗";
        console.log(
          `Position ${i}: "${storedChar}" vs "${testedChar}" ${match}`
        );
      }
    } else {
      console.log(`\n❌ User '${testUser}' not found in database`);
    }
  } catch (error) {
    console.error("Error checking credentials:", error);
  } finally {
    process.exit(0);
  }
}

checkUserCredentials();
