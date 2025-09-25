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

async function queryMyDegreeData() {
  try {
    console.log("🔍 Querying mydegree Database Data...\n");

    // Get mydegree user ID and basic info
    const [userInfo] = await sequelize.query(`
      SELECT id, username, "firstName", "lastName", email, role, "advisorId"
      FROM users 
      WHERE username = 'mydegree';
    `);

    if (userInfo.length === 0) {
      console.log("❌ mydegree user not found");
      return;
    }

    const userId = userInfo[0].id;
    console.log("👤 User Info:");
    console.log(JSON.stringify(userInfo[0], null, 2));

    // Get advisor info
    console.log("\n👨‍🏫 Advisor Info:");
    const [advisorInfo] = await sequelize.query(`
      SELECT id, username, "firstName", "lastName", email
      FROM users 
      WHERE id = ${userInfo[0].advisorId};
    `);
    console.log(JSON.stringify(advisorInfo[0] || null, null, 2));

    // Get enrolled programs
    console.log("\n📚 Enrolled Programs:");
    const [programs] = await sequelize.query(`
      SELECT 
        p.id, p.code, p.name, p.type, p."totalCredits",
        up.status, up."enrollmentDate"
      FROM user_programs up
      JOIN programs p ON up."programId" = p.id
      WHERE up."userId" = ${userId} AND up.status = 'active'
      ORDER BY p.type DESC, p.code;
    `);
    console.log(JSON.stringify(programs, null, 2));

    // Get schedule data
    console.log("\n📅 Schedule Data:");
    const [schedules] = await sequelize.query(`
      SELECT 
        s.id, s.semester, s.year, s.status, s.grade,
        c.id as course_id, c.code, c.name, c.credits, c."semesterOffered"
      FROM schedules s
      JOIN courses c ON s."courseId" = c.id
      WHERE s."studentId" = ${userId}
      ORDER BY s.year DESC, s.semester, c.code;
    `);
    console.log(JSON.stringify(schedules, null, 2));

    // Get approval requests
    console.log("\n📋 Approval Requests:");
    const [approvals] = await sequelize.query(`
      SELECT 
        id, type, status, "requestData", "createdAt", "updatedAt"
      FROM approvals
      WHERE "studentId" = ${userId}
      ORDER BY "updatedAt" DESC
      LIMIT 5;
    `);
    console.log(JSON.stringify(approvals, null, 2));

    // Get course prerequisites for any scheduled courses
    if (schedules.length > 0) {
      console.log("\n🔗 Course Prerequisites (for scheduled courses):");
      const courseIds = [...new Set(schedules.map((s) => s.course_id))];
      const [prerequisites] = await sequelize.query(`
        SELECT 
          c1.code as course_code,
          c2.code as prerequisite_code,
          c2.name as prerequisite_name,
          pr."minimumGrade"
        FROM prerequisites pr
        JOIN courses c1 ON pr."courseId" = c1.id
        JOIN courses c2 ON pr."prerequisiteId" = c2.id
        WHERE pr."courseId" IN (${courseIds.join(",")})
        ORDER BY c1.code;
      `);
      console.log(JSON.stringify(prerequisites, null, 2));
    }

    // Calculate some useful statistics
    console.log("\n📊 Statistics:");
    const completedCredits = schedules
      .filter((s) => s.status === "completed")
      .reduce((sum, s) => sum + s.credits, 0);

    const totalRequiredCredits = programs.reduce(
      (sum, p) => sum + p.totalCredits,
      0
    );

    const progressPercentage =
      totalRequiredCredits > 0
        ? Math.round((completedCredits / totalRequiredCredits) * 100)
        : 0;

    console.log(`Total Programs: ${programs.length}`);
    console.log(`Majors: ${programs.filter((p) => p.type === "major").length}`);
    console.log(`Minors: ${programs.filter((p) => p.type === "minor").length}`);
    console.log(`Scheduled Courses: ${schedules.length}`);
    console.log(`Completed Credits: ${completedCredits}`);
    console.log(`Total Required Credits: ${totalRequiredCredits}`);
    console.log(`Progress: ${progressPercentage}%`);
    console.log(`Approval Requests: ${approvals.length}`);

    await sequelize.close();
  } catch (error) {
    console.error("Error querying mydegree data:", error.message);
    await sequelize.close();
  }
}

queryMyDegreeData();
