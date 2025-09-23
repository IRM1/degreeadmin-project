const { User, Program, UserProgram, sequelize } = require("../models");

/**
 * Setup test users for the co-op system testing
 */
async function setupTestUsers() {
  try {
    console.log("🔧 Setting up test users...");

    // Check if users already exist
    const existingStudent = await User.findOne({ where: { username: "mydegree" } });
    const existingFaculty = await User.findOne({ where: { username: "facultad" } });
    const existingAdmin = await User.findOne({ where: { username: "mainsyst" } });

    let createdUsers = [];

    // Create test student
    if (!existingStudent) {
      const student = await User.create({
        username: "mydegree",
        password: "TempPass123!",
        role: "student",
        firstName: "Test",
        lastName: "Student",
        email: "mydegree@test.edu",
        advisorId: null // Will set after creating faculty
      });
      createdUsers.push({ type: "student", user: student });
      console.log("✅ Created test student: mydegree");
    } else {
      console.log("✅ Test student already exists: mydegree");
    }

    // Create test faculty
    if (!existingFaculty) {
      const faculty = await User.create({
        username: "facultad",
        password: "FacPass123!@",
        role: "faculty",
        firstName: "Test",
        lastName: "Faculty",
        email: "facultad@test.edu",
        advisorId: null
      });
      createdUsers.push({ type: "faculty", user: faculty });
      console.log("✅ Created test faculty: facultad");
    } else {
      console.log("✅ Test faculty already exists: facultad");
    }

    // Create test admin
    if (!existingAdmin) {
      const admin = await User.create({
        username: "mainsyst",
        password: "AdminPass1!@",
        role: "admin",
        firstName: "Test",
        lastName: "Admin",
        email: "mainsyst@test.edu",
        advisorId: null
      });
      createdUsers.push({ type: "admin", user: admin });
      console.log("✅ Created test admin: mainsyst");
    } else {
      console.log("✅ Test admin already exists: mainsyst");
    }

    // Set up advisor relationship
    if (!existingStudent || !existingFaculty) {
      const student = existingStudent || createdUsers.find(u => u.type === "student")?.user;
      const faculty = existingFaculty || createdUsers.find(u => u.type === "faculty")?.user;

      if (student && faculty && !student.advisorId) {
        await student.update({ advisorId: faculty.id });
        console.log("✅ Set faculty as advisor for student");
      }
    }

    // Get available programs for the student
    const programs = await Program.findAll({ limit: 2 });
    if (programs.length > 0) {
      const student = existingStudent || createdUsers.find(u => u.type === "student")?.user;

      if (student) {
        // Check if student already has programs
        const existingPrograms = await UserProgram.findAll({ where: { userId: student.id } });

        if (existingPrograms.length === 0) {
          // Enroll student in first program (major)
          await UserProgram.create({
            userId: student.id,
            programId: programs[0].id,
            status: "active",
            enrollmentDate: new Date()
          });
          console.log(`✅ Enrolled student in program: ${programs[0].name}`);

          // If there's a second program, enroll in it as well (minor)
          if (programs.length > 1) {
            await UserProgram.create({
              userId: student.id,
              programId: programs[1].id,
              status: "active",
              enrollmentDate: new Date()
            });
            console.log(`✅ Enrolled student in second program: ${programs[1].name}`);
          }
        } else {
          console.log("✅ Student already has program enrollments");
        }
      }
    }

    console.log("✅ Test user setup completed!");

    return {
      success: true,
      users: {
        student: existingStudent || createdUsers.find(u => u.type === "student")?.user,
        faculty: existingFaculty || createdUsers.find(u => u.type === "faculty")?.user,
        admin: existingAdmin || createdUsers.find(u => u.type === "admin")?.user
      }
    };

  } catch (error) {
    console.error("❌ Error setting up test users:", error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Run if called directly
if (require.main === module) {
  setupTestUsers()
    .then((result) => {
      if (result.success) {
        console.log("🎉 Test user setup completed successfully!");
        process.exit(0);
      } else {
        console.error("💥 Test user setup failed:", result.error);
        process.exit(1);
      }
    })
    .catch((error) => {
      console.error("💥 Unexpected error:", error);
      process.exit(1);
    });
}

module.exports = { setupTestUsers };