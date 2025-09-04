const sequelize = require("../config/database");

async function checkCurrentUsernames() {
  try {
    console.log("Checking current usernames in database...");

    const [users] = await sequelize.query(`
      SELECT username, role FROM users ORDER BY role, username;
    `);

    console.log("\nCurrent usernames:");
    users.forEach((user) => {
      const length = user.username.length;
      const hasOnlyLetters = /^[a-z]+$/.test(user.username);
      console.log(
        `  ${user.username} (${user.role}) - Length: ${length}, Only lowercase letters: ${hasOnlyLetters}`
      );
    });
  } catch (error) {
    console.error("Error checking usernames:", error.message);
  } finally {
    await sequelize.close();
  }
}

checkCurrentUsernames();
