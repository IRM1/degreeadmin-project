const sequelize = require("../../config/database");

async function fixPasswordLengths() {
  try {
    console.log("Fixing password lengths to meet 12-character requirement...");

    const passwordUpdates = [
      // Admin passwords (add one character to make 12)
      { username: "mainsyst", newPassword: "AdminPass1!@" }, // 11 -> 12 chars
      { username: "sysmaint", newPassword: "AdminPass2!@" }, // 11 -> 12 chars

      // Faculty passwords (add one character to make 12)
      { username: "advising", newPassword: "FacPass124!@" }, // 11 -> 12 chars
      { username: "facultad", newPassword: "FacPass123!@" }, // 11 -> 12 chars
      { username: "instruct", newPassword: "FacPass125!@" }, // 11 -> 12 chars
    ];

    console.log("\nPassword updates:");
    passwordUpdates.forEach((update) => {
      console.log(
        `  ${update.username}: "${update.newPassword}" (${update.newPassword.length} chars)`
      );
    });

    // Update passwords
    for (const update of passwordUpdates) {
      await sequelize.query(
        `
        UPDATE users 
        SET password = :newPassword, "updatedAt" = NOW()
        WHERE username = :username;
      `,
        {
          replacements: {
            newPassword: update.newPassword,
            username: update.username,
          },
        }
      );
    }

    console.log("\nPassword updates completed successfully");

    // Verify all passwords now meet requirements
    const { validatePassword } = require("../../middleware/auth");
    const [users] = await sequelize.query(`
      SELECT username, password, role FROM users ORDER BY role, username;
    `);

    console.log("\nVerifying updated passwords:");
    let allValid = true;
    users.forEach((user) => {
      const validation = validatePassword(user.password);
      console.log(
        `  ${user.username}: ${validation.valid ? "VALID" : "INVALID"} (${
          user.password.length
        } chars)`
      );
      if (!validation.valid) allValid = false;
    });

    if (allValid) {
      console.log("\nAll passwords now meet the 12-character requirement!");
    } else {
      console.log("\nSome passwords still need fixing");
    }
  } catch (error) {
    console.error("Password update failed:", error.message);
    throw error;
  } finally {
    await sequelize.close();
  }
}

fixPasswordLengths();
