const sequelize = require("../config/database");

async function validateData() {
  try {
    console.log("🔍 Validating data integrity...");

    // Check 1: Verify all prerequisite references point to actual courses
    console.log("\n📚 Checking prerequisite data integrity...");
    const [orphanedPrereqs] = await sequelize.query(`
      SELECT p.id, p."courseId", p."prerequisiteId", p."minimumGrade",
             c1.code as course_code, c2.code as prerequisite_code
      FROM prerequisites p 
      LEFT JOIN courses c1 ON p."courseId" = c1.id
      LEFT JOIN courses c2 ON p."prerequisiteId" = c2.id
      WHERE c1.id IS NULL OR c2.id IS NULL
      ORDER BY p.id;
    `);

    if (orphanedPrereqs.length > 0) {
      console.log("❌ Found orphaned prerequisites:");
      orphanedPrereqs.forEach((prereq) => {
        console.log(
          `  - Prerequisite ID ${prereq.id}: courseId=${prereq.courseId} -> prerequisiteId=${prereq.prerequisiteId}`
        );
      });
    } else {
      console.log("✅ All prerequisites reference valid courses");
    }

    // Check 2: Verify course-program relationships
    console.log("\n🏛️ Checking course-program relationships...");
    const [orphanedCourses] = await sequelize.query(`
      SELECT c.id, c.code, c.name, c."programId"
      FROM courses c 
      LEFT JOIN programs p ON c."programId" = p.id
      WHERE p.id IS NULL
      ORDER BY c.code;
    `);

    if (orphanedCourses.length > 0) {
      console.log("❌ Found courses without valid programs:");
      orphanedCourses.forEach((course) => {
        console.log(
          `  - Course ${course.code}: ${course.name} (programId=${course.programId})`
        );
      });
    } else {
      console.log("✅ All courses reference valid programs");
    }

    // Check 3: Display summary statistics
    console.log("\n📊 Database summary statistics:");

    const [stats] = await sequelize.query(`
      SELECT 
        (SELECT COUNT(*) FROM users WHERE role = 'student') as students,
        (SELECT COUNT(*) FROM users WHERE role = 'faculty') as faculty,
        (SELECT COUNT(*) FROM users WHERE role = 'admin') as administrators,
        (SELECT COUNT(*) FROM programs) as programs,
        (SELECT COUNT(*) FROM courses) as courses,
        (SELECT COUNT(*) FROM prerequisites) as prerequisites,
        (SELECT COUNT(*) FROM user_programs) as user_program_enrollments
    `);

    const summary = stats[0];
    console.log(`  - Students: ${summary.students}`);
    console.log(`  - Faculty: ${summary.faculty}`);
    console.log(`  - Administrators: ${summary.administrators}`);
    console.log(`  - Programs: ${summary.programs}`);
    console.log(`  - Courses: ${summary.courses}`);
    console.log(`  - Prerequisites: ${summary.prerequisites}`);
    console.log(
      `  - User Program Enrollments: ${summary.user_program_enrollments}`
    );

    // Check 4: Verify students have program assignments
    console.log("\n👥 Checking student program assignments...");
    const [studentsWithoutPrograms] = await sequelize.query(`
      SELECT u.id, u.username, u."firstName", u."lastName"
      FROM users u
      LEFT JOIN user_programs up ON u.id = up."userId"
      WHERE u.role = 'student' AND up."userId" IS NULL
      ORDER BY u.username;
    `);

    if (studentsWithoutPrograms.length > 0) {
      console.log("⚠️  Students without program assignments:");
      studentsWithoutPrograms.forEach((student) => {
        console.log(
          `  - ${student.username}: ${student.firstName} ${student.lastName}`
        );
      });
      console.log(
        "🔧 These students need program assignments per project requirements"
      );
    } else {
      console.log("✅ All students have program assignments");
    }

    // Check 5: Display program distribution
    console.log("\n📈 Program enrollment distribution:");
    const [programStats] = await sequelize.query(`
      SELECT p.code, p.name, p.type, COUNT(up."userId") as enrolled_students
      FROM programs p
      LEFT JOIN user_programs up ON p.id = up."programId"
      GROUP BY p.id, p.code, p.name, p.type
      ORDER BY p.type, p.code;
    `);

    programStats.forEach((prog) => {
      console.log(
        `  - ${prog.code} (${prog.type}): ${prog.enrolled_students} students`
      );
    });
  } catch (error) {
    console.error("❌ Data validation failed:", error.message);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Run validation
validateData();
