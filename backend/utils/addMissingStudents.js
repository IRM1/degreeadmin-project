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

async function addMissingStudents() {
  const transaction = await sequelize.transaction();

  try {
    console.log("🔧 Adding Missing Student Accounts...\n");

    // Add schdlman - Student 3: 1 major, 2 minors
    console.log("Adding schdlman (Student 3: 1 major, 2 minors)...");
    const [schdlmanResult] = await sequelize.query(
      `
      INSERT INTO users (username, password, "firstName", "lastName", email, role, "advisorId", "createdAt", "updatedAt")
      VALUES ('schdlman', 'TempPass125!', 'Carol', 'Martinez', 'carol.martinez@wright.edu', 'student', 6, NOW(), NOW())
      RETURNING id;
    `,
      { transaction }
    );

    const schdlmanId = schdlmanResult[0].id;
    console.log(`  ✅ Created schdlman with ID: ${schdlmanId}`);

    // Add futurgrd - Student 5: 2 majors, 2 minors
    console.log("Adding futurgrd (Student 5: 2 majors, 2 minors)...");
    const [futurgrdResult] = await sequelize.query(
      `
      INSERT INTO users (username, password, "firstName", "lastName", email, role, "advisorId", "createdAt", "updatedAt")
      VALUES ('futurgrd', 'TempPass127!', 'Emma', 'Thompson', 'emma.thompson@wright.edu', 'student', 7, NOW(), NOW())
      RETURNING id;
    `,
      { transaction }
    );

    const futurgrdId = futurgrdResult[0].id;
    console.log(`  ✅ Created futurgrd with ID: ${futurgrdId}`);

    // Get program IDs
    const [programs] = await sequelize.query(
      `
      SELECT id, code FROM programs ORDER BY code;
    `,
      { transaction }
    );

    const programMap = {};
    programs.forEach((p) => {
      programMap[p.code] = p.id;
    });
    console.log("\nProgram IDs:", programMap);

    // Add program enrollments for schdlman (1 major, 2 minors)
    console.log("\nEnrolling schdlman in programs...");

    // BSCS major
    await sequelize.query(
      `
      INSERT INTO user_programs ("userId", "programId", status, "enrolledAt", "createdAt", "updatedAt")
      VALUES (${schdlmanId}, ${programMap.BSCS}, 'active', NOW(), NOW(), NOW());
    `,
      { transaction }
    );
    console.log("  ✅ Enrolled in BSCS (major)");

    // MTH minor
    await sequelize.query(
      `
      INSERT INTO user_programs ("userId", "programId", status, "enrolledAt", "createdAt", "updatedAt")
      VALUES (${schdlmanId}, ${programMap.MTH}, 'active', NOW(), NOW(), NOW());
    `,
      { transaction }
    );
    console.log("  ✅ Enrolled in MTH (minor)");

    // BA minor
    await sequelize.query(
      `
      INSERT INTO user_programs ("userId", "programId", status, "enrolledAt", "createdAt", "updatedAt")
      VALUES (${schdlmanId}, ${programMap.BA}, 'active', NOW(), NOW(), NOW());
    `,
      { transaction }
    );
    console.log("  ✅ Enrolled in BA (minor)");

    // Add program enrollments for futurgrd (2 majors, 2 minors)
    console.log("\nEnrolling futurgrd in programs...");

    // BSCS major
    await sequelize.query(
      `
      INSERT INTO user_programs ("userId", "programId", status, "enrolledAt", "createdAt", "updatedAt")
      VALUES (${futurgrdId}, ${programMap.BSCS}, 'active', NOW(), NOW(), NOW());
    `,
      { transaction }
    );
    console.log("  ✅ Enrolled in BSCS (major)");

    // BSITC major
    await sequelize.query(
      `
      INSERT INTO user_programs ("userId", "programId", status, "enrolledAt", "createdAt", "updatedAt")
      VALUES (${futurgrdId}, ${programMap.BSITC}, 'active', NOW(), NOW(), NOW());
    `,
      { transaction }
    );
    console.log("  ✅ Enrolled in BSITC (major)");

    // MTH minor
    await sequelize.query(
      `
      INSERT INTO user_programs ("userId", "programId", status, "enrolledAt", "createdAt", "updatedAt")
      VALUES (${futurgrdId}, ${programMap.MTH}, 'active', NOW(), NOW(), NOW());
    `,
      { transaction }
    );
    console.log("  ✅ Enrolled in MTH (minor)");

    // BA minor
    await sequelize.query(
      `
      INSERT INTO user_programs ("userId", "programId", status, "enrolledAt", "createdAt", "updatedAt")
      VALUES (${futurgrdId}, ${programMap.BA}, 'active', NOW(), NOW(), NOW());
    `,
      { transaction }
    );
    console.log("  ✅ Enrolled in BA (minor)");

    await transaction.commit();
    console.log(
      "\n🎉 Successfully added missing student accounts with proper program enrollments!"
    );

    // Verify the additions
    console.log("\n📋 Verification - All Student Accounts:");
    const [allStudents] = await sequelize.query(`
      SELECT u.username, u."firstName", u."lastName", 
             COUNT(up."programId") as program_count,
             u."advisorId"
      FROM users u
      LEFT JOIN user_programs up ON u.id = up."userId" AND up.status = 'active'
      WHERE u.role = 'student'
      GROUP BY u.id, u.username, u."firstName", u."lastName", u."advisorId"
      ORDER BY u.username;
    `);

    allStudents.forEach((student) => {
      console.log(
        `  ${student.username}: ${student.firstName} ${student.lastName} (${student.program_count} programs, Advisor: ${student.advisorId})`
      );
    });

    await sequelize.close();
  } catch (error) {
    await transaction.rollback();
    console.error("Error adding missing students:", error.message);
    await sequelize.close();
  }
}

addMissingStudents();
