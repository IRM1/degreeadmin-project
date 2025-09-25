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

async function fixStudentsComplete() {
  const transaction = await sequelize.transaction();

  try {
    console.log("🔧 Fixing Missing Student Accounts (Complete)...\n");

    // First, check if accounts already exist
    const [existingUsers] = await sequelize.query(
      `
      SELECT username FROM users WHERE username IN ('schdlman', 'futurgrd');
    `,
      { transaction }
    );

    console.log(`Found ${existingUsers.length} existing accounts`);

    let schdlmanId, futurgrdId;

    // Add schdlman if not exists
    if (!existingUsers.find((u) => u.username === "schdlman")) {
      console.log("Adding schdlman (Student 3: 1 major, 2 minors)...");
      const [schdlmanResult] = await sequelize.query(
        `
        INSERT INTO users (username, password, "firstName", "lastName", email, role, "advisorId", "createdAt", "updatedAt")
        VALUES ('schdlman', 'TempPass125!', 'Carol', 'Martinez', 'carol.martinez@wright.edu', 'student', 6, NOW(), NOW())
        RETURNING id;
      `,
        { transaction }
      );

      schdlmanId = schdlmanResult[0].id;
      console.log(`  ✅ Created schdlman with ID: ${schdlmanId}`);
    } else {
      const [userData] = await sequelize.query(
        `
        SELECT id FROM users WHERE username = 'schdlman';
      `,
        { transaction }
      );
      schdlmanId = userData[0].id;
      console.log(`  ✅ schdlman already exists with ID: ${schdlmanId}`);
    }

    // Add futurgrd if not exists
    if (!existingUsers.find((u) => u.username === "futurgrd")) {
      console.log("Adding futurgrd (Student 5: 2 majors, 2 minors)...");
      const [futurgrdResult] = await sequelize.query(
        `
        INSERT INTO users (username, password, "firstName", "lastName", email, role, "advisorId", "createdAt", "updatedAt")
        VALUES ('futurgrd', 'TempPass127!', 'Emma', 'Thompson', 'emma.thompson@wright.edu', 'student', 7, NOW(), NOW())
        RETURNING id;
      `,
        { transaction }
      );

      futurgrdId = futurgrdResult[0].id;
      console.log(`  ✅ Created futurgrd with ID: ${futurgrdId}`);
    } else {
      const [userData] = await sequelize.query(
        `
        SELECT id FROM users WHERE username = 'futurgrd';
      `,
        { transaction }
      );
      futurgrdId = userData[0].id;
      console.log(`  ✅ futurgrd already exists with ID: ${futurgrdId}`);
    }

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

    // Check existing enrollments
    const [existingEnrollments] = await sequelize.query(
      `
      SELECT "userId", "programId" FROM user_programs 
      WHERE "userId" IN (${schdlmanId}, ${futurgrdId});
    `,
      { transaction }
    );

    // Function to enroll if not already enrolled
    const enrollIfNeeded = async (userId, programId, programCode, type) => {
      const exists = existingEnrollments.find(
        (e) => e.userId === userId && e.programId === programId
      );

      if (!exists) {
        await sequelize.query(
          `
          INSERT INTO user_programs ("userId", "programId", status, "enrollmentDate", "createdAt", "updatedAt")
          VALUES (${userId}, ${programId}, 'active', NOW(), NOW(), NOW());
        `,
          { transaction }
        );
        console.log(`  ✅ Enrolled in ${programCode} (${type})`);
      } else {
        console.log(`  ⏭️  Already enrolled in ${programCode} (${type})`);
      }
    };

    // Enroll schdlman (1 major, 2 minors)
    console.log("\nEnrolling schdlman in programs...");
    await enrollIfNeeded(schdlmanId, programMap.BSCS, "BSCS", "major");
    await enrollIfNeeded(schdlmanId, programMap.MTH, "MTH", "minor");
    await enrollIfNeeded(schdlmanId, programMap.BA, "BA", "minor");

    // Enroll futurgrd (2 majors, 2 minors)
    console.log("\nEnrolling futurgrd in programs...");
    await enrollIfNeeded(futurgrdId, programMap.BSCS, "BSCS", "major");
    await enrollIfNeeded(futurgrdId, programMap.BSITC, "BSITC", "major");
    await enrollIfNeeded(futurgrdId, programMap.MTH, "MTH", "minor");
    await enrollIfNeeded(futurgrdId, programMap.BA, "BA", "minor");

    await transaction.commit();
    console.log(
      "\n🎉 Successfully fixed all missing student accounts with proper program enrollments!"
    );

    // Final verification
    console.log("\n📋 Final Verification - All Required Student Accounts:");
    const [finalCheck] = await sequelize.query(`
      SELECT u.username, u."firstName", u."lastName", 
             COUNT(up."programId") as program_count,
             u."advisorId"
      FROM users u
      LEFT JOIN user_programs up ON u.id = up."userId" AND up.status = 'active'
      WHERE u.username IN ('mydegree', 'planacad', 'schdlman', 'coursest', 'futurgrd')
      GROUP BY u.id, u.username, u."firstName", u."lastName", u."advisorId"
      ORDER BY u.username;
    `);

    const requirements = {
      mydegree: { expected: 1, description: "1 major" },
      planacad: { expected: 2, description: "1 major, 1 minor" },
      schdlman: { expected: 3, description: "1 major, 2 minors" },
      coursest: { expected: 3, description: "2 majors, 1 minor" },
      futurgrd: { expected: 4, description: "2 majors, 2 minors" },
    };

    console.log("\nStudent Account Status:");
    finalCheck.forEach((student) => {
      const req = requirements[student.username];
      const status = student.program_count === req.expected ? "✅" : "❌";
      console.log(
        `  ${status} ${student.username}: ${student.firstName} ${student.lastName}`
      );
      console.log(
        `      Programs: ${student.program_count} (Required: ${req.description})`
      );
      console.log(`      Advisor ID: ${student.advisorId}`);
    });

    console.log("\n🔐 Login Test Instructions:");
    console.log("You can now test login with:");
    console.log("  schdlman / TempPass125!");
    console.log("  futurgrd / TempPass127!");

    await sequelize.close();
  } catch (error) {
    await transaction.rollback();
    console.error("Error fixing students:", error.message);
    console.error(error.stack);
    await sequelize.close();
  }
}

fixStudentsComplete();
