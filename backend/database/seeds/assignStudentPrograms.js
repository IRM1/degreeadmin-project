const sequelize = require("../../config/database");

async function assignStudentPrograms() {
  try {
    console.log(
      "🎓 Assigning students to programs per project requirements..."
    );

    // Get user and program IDs first
    const [users] = await sequelize.query(`
      SELECT id, username FROM users WHERE role = 'student' ORDER BY username;
    `);

    const [programs] = await sequelize.query(`
      SELECT id, code, type FROM programs ORDER BY code;
    `);

    console.log("\n👥 Available students:");
    users.forEach((user) =>
      console.log(`  - ${user.username} (ID: ${user.id})`)
    );

    console.log("\n📚 Available programs:");
    programs.forEach((prog) =>
      console.log(`  - ${prog.code} (${prog.type}) (ID: ${prog.id})`)
    );

    // Find program IDs by code
    const bscs = programs.find((p) => p.code === "BSCS");
    const bsitc = programs.find((p) => p.code === "BSITC");
    const ba = programs.find((p) => p.code === "BA");
    const mth = programs.find((p) => p.code === "MTH");

    if (!bscs || !bsitc || !ba || !mth) {
      throw new Error("Missing required programs in database");
    }

    // Project Requirements (using 'approved' status since these are established enrollments):
    // Student 1: 1 major
    // Student 2: 1 major, 1 minor
    // Student 3: 1 major, 2 minors
    // Student 4: 2 majors, 1 minor
    // Student 5: 2 majors, 2 minors

    const assignments = [
      // Student 1: 1 major (BSCS)
      { userId: users[0].id, programId: bscs.id, status: "approved" },

      // Student 2: 1 major (BSITC), 1 minor (BA)
      { userId: users[1].id, programId: bsitc.id, status: "approved" },
      { userId: users[1].id, programId: ba.id, status: "approved" },

      // Student 3: 1 major (BSCS), 2 minors (BA, MTH)
      { userId: users[2].id, programId: bscs.id, status: "approved" },
      { userId: users[2].id, programId: ba.id, status: "approved" },
      { userId: users[2].id, programId: mth.id, status: "approved" },

      // Student 4: 2 majors (BSCS, BSITC), 1 minor (BA)
      { userId: users[3].id, programId: bscs.id, status: "approved" },
      { userId: users[3].id, programId: bsitc.id, status: "approved" },
      { userId: users[3].id, programId: ba.id, status: "approved" },

      // Student 5: 2 majors (BSCS, BSITC), 2 minors (BA, MTH)
      { userId: users[4].id, programId: bscs.id, status: "approved" },
      { userId: users[4].id, programId: bsitc.id, status: "approved" },
      { userId: users[4].id, programId: ba.id, status: "approved" },
      { userId: users[4].id, programId: mth.id, status: "approved" },
    ];

    console.log("\n🔄 Creating program assignments...");

    // Insert assignments
    for (const assignment of assignments) {
      await sequelize.query(
        `
        INSERT INTO user_programs ("userId", "programId", status, "enrollmentDate", "createdAt", "updatedAt")
        VALUES (:userId, :programId, :status, NOW(), NOW(), NOW())
        ON CONFLICT ("userId", "programId") DO NOTHING;
      `,
        {
          replacements: assignment,
        }
      );
    }

    console.log("✅ Program assignments created");

    // Verify assignments
    console.log("\n📋 Verifying student program assignments:");
    const [verification] = await sequelize.query(`
      SELECT u.username, p.code, p.type, up.status
      FROM user_programs up
      JOIN users u ON up."userId" = u.id
      JOIN programs p ON up."programId" = p.id
      ORDER BY u.username, p.type DESC, p.code;
    `);

    let currentStudent = null;
    verification.forEach((assignment) => {
      if (assignment.username !== currentStudent) {
        currentStudent = assignment.username;
        console.log(`  ${assignment.username}:`);
      }
      console.log(
        `    - ${assignment.code} (${assignment.type}) - ${assignment.status}`
      );
    });

    console.log(
      "\n✅ All student program assignments completed per project requirements"
    );
  } catch (error) {
    console.error("❌ Program assignment failed:", error.message);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Run assignment
assignStudentPrograms();
