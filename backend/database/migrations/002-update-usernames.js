const sequelize = require("../../config/database");

async function updateUsernames() {
  try {
    console.log("🔄 Updating usernames to new format...");

    // Define the new username mappings
    const usernameUpdates = [
      // Students
      { oldUsername: "student1", newUsername: "mydegree" },
      { oldUsername: "student2", newUsername: "planacad" },
      { oldUsername: "student3", newUsername: "schdlman" },
      { oldUsername: "student4", newUsername: "coursest" },
      { oldUsername: "student5", newUsername: "futurgrd" },

      // Faculty
      { oldUsername: "faculty1", newUsername: "facultad" },
      { oldUsername: "faculty2", newUsername: "advising" },
      { oldUsername: "faculty3", newUsername: "instruct" },

      // Administrators
      { oldUsername: "admin001", newUsername: "mainsyst" },
      { oldUsername: "admin002", newUsername: "sysmaint" },
    ];

    console.log("\n📝 Username mappings:");
    usernameUpdates.forEach((update) => {
      console.log(`  ${update.oldUsername} -> ${update.newUsername}`);
    });

    // Update each username
    for (const update of usernameUpdates) {
      await sequelize.query(
        `
        UPDATE users 
        SET username = :newUsername, "updatedAt" = NOW()
        WHERE username = :oldUsername;
      `,
        {
          replacements: {
            newUsername: update.newUsername,
            oldUsername: update.oldUsername,
          },
        }
      );
    }

    console.log("\n✅ Usernames updated successfully");

    // Verify the updates
    console.log("\n📋 Verifying updated usernames:");
    const [users] = await sequelize.query(`
      SELECT username, role, "firstName", "lastName"
      FROM users 
      ORDER BY role, username;
    `);

    users.forEach((user) => {
      console.log(
        `  ${user.username} (${user.role}) - ${user.firstName} ${user.lastName}`
      );
    });

    console.log("\n🎯 Username update complete");
  } catch (error) {
    console.error("❌ Username update failed:", error.message);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Run update
updateUsernames();
