const sequelize = require("../config/database");
const { validatePassword } = require("../middleware/auth");

async function checkPasswordLengths() {
  try {
    console.log("Checking password lengths and validation...");

    const [users] = await sequelize.query(`
      SELECT username, password, role FROM users ORDER BY role, username;
    `);

    console.log("\nPassword validation results:");
    users.forEach((user) => {
      const length = user.password.length;
      const validation = validatePassword(user.password);
      console.log(
        `  ${user.username} (${user.role}): "${
          user.password
        }" - Length: ${length} - ${validation.valid ? "✅" : "❌"} ${
          validation.message
        }`
      );
    });

    // Find passwords that need fixing
    const invalidPasswords = users.filter(
      (user) => !validatePassword(user.password).valid
    );

    if (invalidPasswords.length > 0) {
      console.log("\nPasswords needing updates:");
      invalidPasswords.forEach((user) => {
        console.log(
          `  ${user.username}: "${user.password}" (${user.password.length} chars)`
        );
      });
    }
  } catch (error) {
    console.error("Error checking passwords:", error.message);
  } finally {
    await sequelize.close();
  }
}

checkPasswordLengths();
