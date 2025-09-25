const { Sequelize } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.DB_NAME || "degreeadmin1",
  process.env.DB_USER || "postgres",
  process.env.DB_PASSWORD || "",
  {
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 5432,
    dialect: "postgresql",
    logging: false,
  }
);

async function verifyStudentAccounts() {
  try {
    console.log("🔍 Verifying Student Accounts in Database...\n");

    // Get all student accounts
    const [students] = await sequelize.query(`
      SELECT username, "firstName", "lastName", role, "advisorId"
      FROM users 
      WHERE role = 'student' 
      ORDER BY username
    `);

    console.log("📋 Current Student Accounts:");
    students.forEach((student) => {
      console.log(
        `  ${student.username}: ${student.firstName} ${student.lastName} (Advisor ID: ${student.advisorId})`
      );
    });

    console.log("\n✅ Required Accounts:");
    const required = [
      "mydegree",
      "planacad",
      "schdlman",
      "coursest",
      "futurgrd",
    ];
    const existing = students.map((s) => s.username);

    required.forEach((username) => {
      const status = existing.includes(username) ? "✅ EXISTS" : "❌ MISSING";
      console.log(`  ${username}: ${status}`);
    });

    console.log("\n🔧 Extra Accounts (not in requirements):");
    existing.forEach((username) => {
      if (!required.includes(username)) {
        console.log(`  ${username}: Should be removed or renamed`);
      }
    });

    await sequelize.close();
  } catch (error) {
    console.error("Error verifying accounts:", error.message);
  }
}

verifyStudentAccounts();
