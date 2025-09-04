const sequelize = require("../../config/database");

async function assignFacultyAdvisors() {
  try {
    console.log("👨‍🏫 Assigning students to faculty advisors...");

    // Get faculty and student IDs
    const [faculty] = await sequelize.query(`
      SELECT id, username, "firstName", "lastName" 
      FROM users WHERE role = 'faculty' 
      ORDER BY username;
    `);

    const [students] = await sequelize.query(`
      SELECT id, username, "firstName", "lastName" 
      FROM users WHERE role = 'student' 
      ORDER BY username;
    `);

    console.log("\n👨‍🏫 Available faculty:");
    faculty.forEach((fac) =>
      console.log(
        `  - ${fac.username}: ${fac.firstName} ${fac.lastName} (ID: ${fac.id})`
      )
    );

    console.log("\n👥 Available students:");
    students.forEach((student) =>
      console.log(
        `  - ${student.username}: ${student.firstName} ${student.lastName} (ID: ${student.id})`
      )
    );

    // Project Requirements:
    // Faculty 1: advises 3 students (student1, student2, student3)
    // Faculty 2: advises 2 students (student4, student5)
    // Faculty 3: no assignments specified

    const advisorAssignments = [
      // Faculty 1 advises first 3 students
      { studentId: students[0].id, facultyId: faculty[0].id }, // student1 -> faculty1
      { studentId: students[1].id, facultyId: faculty[0].id }, // student2 -> faculty1
      { studentId: students[2].id, facultyId: faculty[0].id }, // student3 -> faculty1

      // Faculty 2 advises last 2 students
      { studentId: students[3].id, facultyId: faculty[1].id }, // student4 -> faculty2
      { studentId: students[4].id, facultyId: faculty[1].id }, // student5 -> faculty2
    ];

    console.log("\n🔄 Creating advisor assignments...");

    // Update students with advisor IDs
    for (const assignment of advisorAssignments) {
      await sequelize.query(
        `
        UPDATE users 
        SET "advisorId" = :facultyId, "updatedAt" = NOW()
        WHERE id = :studentId;
      `,
        {
          replacements: assignment,
        }
      );
    }

    console.log("✅ Advisor assignments created");

    // Verify assignments
    console.log("\n📋 Verifying faculty-student advisor assignments:");
    const [verification] = await sequelize.query(`
      SELECT 
        f.username as faculty_username,
        f."firstName" as faculty_first,
        f."lastName" as faculty_last,
        s.username as student_username,
        s."firstName" as student_first,
        s."lastName" as student_last
      FROM users f
      JOIN users s ON f.id = s."advisorId"
      WHERE f.role = 'faculty' AND s.role = 'student'
      ORDER BY f.username, s.username;
    `);

    let currentFaculty = null;
    verification.forEach((assignment) => {
      if (assignment.faculty_username !== currentFaculty) {
        currentFaculty = assignment.faculty_username;
        console.log(
          `  ${assignment.faculty_username} (${assignment.faculty_first} ${assignment.faculty_last}) advises:`
        );
      }
      console.log(
        `    - ${assignment.student_username} (${assignment.student_first} ${assignment.student_last})`
      );
    });

    // Check for unassigned students
    const [unassigned] = await sequelize.query(`
      SELECT username, "firstName", "lastName" 
      FROM users 
      WHERE role = 'student' AND "advisorId" IS NULL
      ORDER BY username;
    `);

    if (unassigned.length > 0) {
      console.log("\n⚠️  Unassigned students:");
      unassigned.forEach((student) =>
        console.log(
          `  - ${student.username}: ${student.firstName} ${student.lastName}`
        )
      );
    } else {
      console.log("\n✅ All students have faculty advisors assigned");
    }

    console.log(
      "\n🎯 Faculty advisor assignments complete per project requirements"
    );
  } catch (error) {
    console.error("❌ Advisor assignment failed:", error.message);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Run assignment
assignFacultyAdvisors();
