const { User, Program, UserProgram } = require("../models");

async function addStudentPrograms() {
  console.log("Adding student program enrollments...");

  try {
    // Get student and program IDs
    const students = await User.findAll({ where: { role: "student" } });
    const programs = await Program.findAll();

    const bscs = programs.find((p) => p.code === "BSCS");
    const bsitc = programs.find((p) => p.code === "BSITC");
    const mth = programs.find((p) => p.code === "MTH");
    const ba = programs.find((p) => p.code === "BA");

    // Create enrollments based on requirements
    const enrollments = [
      // Student 1: 1 major (mydegree = Alice Johnson)
      { userId: students[0].id, programId: bscs.id, status: "active" },

      // Student 2: 1 major, 1 minor (planacad)
      { userId: students[1].id, programId: bscs.id, status: "active" },
      { userId: students[1].id, programId: mth.id, status: "active" },

      // Student 3: 1 major, 2 minors (schdlman)
      { userId: students[2].id, programId: bsitc.id, status: "active" },
      { userId: students[2].id, programId: mth.id, status: "active" },
      { userId: students[2].id, programId: ba.id, status: "active" },

      // Student 4: 2 majors, 1 minor (coursest)
      { userId: students[3].id, programId: bscs.id, status: "active" },
      { userId: students[3].id, programId: bsitc.id, status: "active" },
      { userId: students[3].id, programId: mth.id, status: "active" },

      // Student 5: 2 majors, 2 minors (futurgrd)
      { userId: students[4].id, programId: bscs.id, status: "active" },
      { userId: students[4].id, programId: bsitc.id, status: "active" },
      { userId: students[4].id, programId: mth.id, status: "active" },
      { userId: students[4].id, programId: ba.id, status: "active" },
    ];

    for (const enrollment of enrollments) {
      await UserProgram.create({
        ...enrollment,
        enrollmentDate: new Date(),
      });
    }

    console.log(`✅ Added ${enrollments.length} program enrollments`);

    // Verify the data
    for (const student of students) {
      const count = await UserProgram.count({ where: { userId: student.id } });
      console.log(
        `📚 ${student.firstName} ${student.lastName}: ${count} programs`
      );
    }
  } catch (error) {
    console.error("❌ Failed to add enrollments:", error);
  }
}

module.exports = { addStudentPrograms };
