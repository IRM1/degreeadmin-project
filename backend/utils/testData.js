const { Sequelize } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: "postgresql",
    logging: false,
  }
);

async function testData() {
  try {
    // Test users
    const [users] = await sequelize.query(
      'SELECT username, role, "firstName", "lastName" FROM users ORDER BY role, id;'
    );
    console.log("👥 USERS:");
    console.log("=========");
    users.forEach((user) => {
      console.log(
        `${user.username} (${user.role}) - ${user.firstName} ${user.lastName}`
      );
    });

    // Test programs
    const [programs] = await sequelize.query(
      'SELECT code, name, type, "totalCredits" FROM programs ORDER BY type, id;'
    );
    console.log("\n📚 PROGRAMS:");
    console.log("============");
    programs.forEach((program) => {
      console.log(
        `${program.code} - ${program.name} (${program.type}, ${program.totalCredits} credits)`
      );
    });

    // Test courses per program using new many-to-many structure
    const [courses] = await sequelize.query(`
      SELECT p.code as program_code, p.name as program_name, COUNT(pc."courseId") as course_count
      FROM programs p 
      LEFT JOIN program_courses pc ON p.id = pc."programId"
      GROUP BY p.id, p.code, p.name 
      ORDER BY p.type, p.id;
    `);
    console.log("\n🎓 COURSES PER PROGRAM:");
    console.log("=======================");
    courses.forEach((course) => {
      console.log(
        `${course.program_code} (${course.program_name}): ${course.course_count} courses`
      );
    });

    // Test advisor assignments
    const [advisorData] = await sequelize.query(`
      SELECT 
        f.username as faculty_username,
        f."firstName" || ' ' || f."lastName" as faculty_name,
        COUNT(s.id) as student_count
      FROM users f
      LEFT JOIN users s ON f.id = s."advisorId"
      WHERE f.role = 'faculty'
      GROUP BY f.id, f.username, f."firstName", f."lastName"
      ORDER BY f.id;
    `);
    console.log("\n👨‍🏫 ADVISOR ASSIGNMENTS:");
    console.log("========================");
    advisorData.forEach((advisor) => {
      console.log(
        `${advisor.faculty_username} (${advisor.faculty_name}): ${advisor.student_count} students`
      );
    });

    // Test prerequisites
    const [prereqData] = await sequelize.query(`
      SELECT 
        c1.code as course_code,
        c1.name as course_name,
        c2.code as prerequisite_code,
        c2.name as prerequisite_name,
        p."minimumGrade"
      FROM prerequisites p
      JOIN courses c1 ON p."courseId" = c1.id
      JOIN courses c2 ON p."prerequisiteId" = c2.id
      ORDER BY c1.code;
    `);
    console.log("\n📋 PREREQUISITES:");
    console.log("==================");
    prereqData.forEach((prereq) => {
      console.log(
        `${prereq.course_code} requires ${prereq.prerequisite_code} (min grade: ${prereq.minimumgrade})`
      );
    });

    console.log("\n✅ Database test complete!");
  } catch (error) {
    console.error("❌ Error testing database:", error);
  } finally {
    await sequelize.close();
  }
}

testData();
