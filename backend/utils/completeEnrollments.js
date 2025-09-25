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

async function completeEnrollments() {
  const transaction = await sequelize.transaction();

  try {
    console.log("🔧 Completing Program Enrollments...\n");

    // Get the user IDs for the accounts we just created
    const [users] = await sequelize.query(
      `
      SELECT id, username FROM users 
      WHERE username IN ('schdlman', 'futurgrd')
      ORDER BY username;
    `,
      { transaction }
    );

    if (users.length !== 2) {
      throw new Error(`Expected 2 users, found ${users.length}`);
    }

    const schdlmanId = users.find((u) => u.username === "schdlman")?.id;
    const futurgrdId = users.find((u) => u.username === "futurgrd")?.id;

    console.log(`schdlman ID: ${schdlmanId}`);
    console.log(`futurgrd ID: ${futurgrdId}`);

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

    // Check if enrollments already exist (in case of re-run)
    const [existingEnrollments] = await sequelize.query(
      `
      SELECT "userId", "programId" FROM user_programs 
      WHERE "userId" IN (${schdlmanId}, ${futurgrdId});
    `,
      { transaction }
    );

    console.log(`\nExisting enrollments: ${existingEnrollments.length}`);

    // Add program enrollments for schdlman (1 major, 2 minors)
    console.log("\nEnrolling schdlman in programs...");

    const schdlmanEnrollments = [
      { programId: programMap.BSCS, type: "major" },
      { programId: programMap.MTH, type: "minor" },
      { programId: programMap.BA, type: "minor" },
    ];

    for (const enrollment of schdlmanEnrollments) {
      // Check if already enrolled
      const exists = existingEnrollments.find(
        (e) => e.userId === schdlmanId && e.programId === enrollment.programId
      );

      if (!exists) {
        await sequelize.query(
          `
          INSERT INTO user_programs ("userId", "programId", status, "enrollmentDate", "createdAt", "updatedAt")
          VALUES (${schdlmanId}, ${enrollment.programId}, 'active', NOW(), NOW(), NOW());
        `,
          { transaction }
        );
        console.log(
          `  ✅ Enrolled in ${Object.keys(programMap).find(
            (k) => programMap[k] === enrollment.programId
          )} (${enrollment.type})`
        );
      } else {
        console.log(
          `  ⏭️  Already enrolled in ${Object.keys(programMap).find(
            (k) => programMap[k] === enrollment.programId
          )}`
        );
      }
    }

    // Add program enrollments for futurgrd (2 majors, 2 minors)
    console.log("\nEnrolling futurgrd in programs...");

    const futurgrdEnrollments = [
      { programId: programMap.BSCS, type: "major" },
      { programId: programMap.BSITC, type: "major" },
      { programId: programMap.MTH, type: "minor" },
      { programId: programMap.BA, type: "minor" },
    ];

    for (const enrollment of futurgrdEnrollments) {
      // Check if already enrolled
      const exists = existingEnrollments.find(
        (e) => e.userId === futurgrdId && e.programId === enrollment.programId
      );

      if (!exists) {
        await sequelize.query(
          `
          INSERT INTO user_programs ("userId", "programId", status, "enrollmentDate", "createdAt", "updatedAt")
          VALUES (${futurgrdId}, ${enrollment.programId}, 'active', NOW(), NOW(), NOW());
        `,
          { transaction }
        );
        console.log(
          `  ✅ Enrolled in ${Object.keys(programMap).find(
            (k) => programMap[k] === enrollment.programId
          )} (${enrollment.type})`
        );
      } else {
        console.log(
          `  ⏭️  Already enrolled in ${Object.keys(programMap).find(
            (k) => programMap[k] === enrollment.programId
          )}`
        );
      }
    }

    await transaction.commit();
    console.log("\n🎉 Successfully completed program enrollments!");

    // Final verification
    console.log("\n📋 Final Verification - Required Student Accounts:");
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
      mydegree: "1 major",
      planacad: "1 major, 1 minor",
      schdlman: "1 major, 2 minors",
      coursest: "2 majors, 1 minor",
      futurgrd: "2 majors, 2 minors",
    };

    finalCheck.forEach((student) => {
      const requirement = requirements[student.username] || "unknown";
      console.log(
        `  ${student.username}: ${student.firstName} ${student.lastName} (${student.program_count} programs) - Required: ${requirement}`
      );
    });

    await sequelize.close();
  } catch (error) {
    await transaction.rollback();
    console.error("Error completing enrollments:", error.message);
    await sequelize.close();
  }
}

completeEnrollments();
