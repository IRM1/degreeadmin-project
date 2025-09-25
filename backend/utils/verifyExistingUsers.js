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

async function verifyExistingUsers() {
  try {
    console.log("🔍 Verifying Existing User Data...\n");

    // Check detailed program enrollments for all required students
    const [studentPrograms] = await sequelize.query(`
      SELECT 
        u.username, 
        u."firstName", 
        u."lastName",
        u."advisorId",
        p.code as program_code,
        p.name as program_name,
        p.type as program_type,
        up.status,
        up."enrollmentDate"
      FROM users u
      JOIN user_programs up ON u.id = up."userId"
      JOIN programs p ON up."programId" = p.id
      WHERE u.username IN ('mydegree', 'planacad', 'coursest', 'schdlman', 'futurgrd')
        AND up.status = 'active'
      ORDER BY u.username, p.type DESC, p.code;
    `);

    // Group by student
    const studentData = {};
    studentPrograms.forEach((row) => {
      if (!studentData[row.username]) {
        studentData[row.username] = {
          name: `${row.firstName} ${row.lastName}`,
          advisorId: row.advisorId,
          programs: [],
        };
      }
      studentData[row.username].programs.push({
        code: row.program_code,
        name: row.program_name,
        type: row.program_type,
        enrollmentDate: row.enrollmentDate,
      });
    });

    // Display results with requirements check
    const requirements = {
      mydegree: { majors: 1, minors: 0, description: "1 major" },
      planacad: { majors: 1, minors: 1, description: "1 major, 1 minor" },
      schdlman: { majors: 1, minors: 2, description: "1 major, 2 minors" },
      coursest: { majors: 2, minors: 1, description: "2 majors, 1 minor" },
      futurgrd: { majors: 2, minors: 2, description: "2 majors, 2 minors" },
    };

    console.log("📋 Detailed Student Program Analysis:\n");

    Object.keys(requirements).forEach((username) => {
      const student = studentData[username];
      const req = requirements[username];

      if (!student) {
        console.log(`❌ ${username}: MISSING FROM DATABASE`);
        return;
      }

      const majors = student.programs.filter((p) => p.type === "major");
      const minors = student.programs.filter((p) => p.type === "minor");

      const majorMatch = majors.length === req.majors;
      const minorMatch = minors.length === req.minors;
      const status = majorMatch && minorMatch ? "✅" : "⚠️";

      console.log(
        `${status} ${username}: ${student.name} (Advisor: ${student.advisorId})`
      );
      console.log(`   Required: ${req.description}`);
      console.log(
        `   Actual: ${majors.length} major(s), ${minors.length} minor(s)`
      );

      if (majors.length > 0) {
        console.log(`   Majors: ${majors.map((m) => m.code).join(", ")}`);
      }
      if (minors.length > 0) {
        console.log(`   Minors: ${minors.map((m) => m.code).join(", ")}`);
      }

      if (!majorMatch || !minorMatch) {
        console.log(`   ⚠️  Program count mismatch detected`);
      }
      console.log("");
    });

    // Check if the newly added accounts have recent enrollment dates
    console.log("🕐 Recent Enrollment Check:");
    const recentEnrollments = studentPrograms.filter((row) => {
      const enrollDate = new Date(row.enrollmentDate);
      const today = new Date();
      const diffHours = (today - enrollDate) / (1000 * 60 * 60);
      return diffHours < 24; // Within last 24 hours
    });

    if (recentEnrollments.length > 0) {
      console.log("Recent enrollments (last 24 hours):");
      recentEnrollments.forEach((enrollment) => {
        console.log(
          `  ${enrollment.username}: ${enrollment.program_code} (${enrollment.enrollmentDate})`
        );
      });
    } else {
      console.log("No recent enrollments found.");
    }

    await sequelize.close();
  } catch (error) {
    console.error("Error verifying users:", error.message);
    await sequelize.close();
  }
}

verifyExistingUsers();
