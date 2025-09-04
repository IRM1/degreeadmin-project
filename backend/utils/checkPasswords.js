const sequelize = require("../config/database");

async function checkPasswords() {
  try {
    console.log("Checking current user passwords...");

    const [users] = await sequelize.query(`
      SELECT username, password, role FROM users ORDER BY role, username;
    `);

    console.log("\nCurrent user credentials:");
    users.forEach((user) => {
      console.log(`  ${user.username} (${user.role}): "${user.password}"`);
    });
  } catch (error) {
    console.error("Error checking passwords:", error.message);
  } finally {
    await sequelize.close();
  }
}

checkPasswords();
