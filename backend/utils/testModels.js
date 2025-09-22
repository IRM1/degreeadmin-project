const {
  sequelize,
  User,
  Program,
  Course,
  ProgramCourse,
  Prerequisite,
  UserProgram,
  Schedule,
  Approval,
  Notification,
} = require("../models");

async function testModels() {
  try {
    console.log("Testing database models...\n");

    // Test basic model operations
    console.log("1. Testing User model with relationships...");
    const user = await User.findByPk(1, {
      include: [
        { model: User, as: "advisor" },
        { model: Program, as: "programs" },
      ],
    });
    console.log(`✅ User found: ${user.firstName} ${user.lastName}`);
    console.log(
      `   Advisor: ${
        user.advisor
          ? user.advisor.firstName + " " + user.advisor.lastName
          : "None"
      }`
    );

    console.log("\n2. Testing Program-Course relationships...");
    const program = await Program.findOne({
      where: { code: "BSCS" },
      include: [{ model: Course, as: "courses" }],
    });
    console.log(`✅ Program found: ${program.name}`);
    console.log(`   Courses: ${program.courses.length} courses`);

    console.log("\n3. Testing Course prerequisites...");
    const course = await Course.findOne({
      where: { code: "CS1181" },
      include: [{ model: Course, as: "prerequisites" }],
    });
    console.log(`✅ Course found: ${course.name}`);
    console.log(`   Prerequisites: ${course.prerequisites.length} courses`);

    console.log("\n4. Testing Schedule data...");
    const scheduleCount = await Schedule.count();
    console.log(`✅ Schedules in database: ${scheduleCount}`);

    console.log("\n5. Testing model associations...");
    const associations = Object.keys(User.associations);
    console.log(`✅ User model associations: ${associations.join(", ")}`);

    console.log("\n6. Testing complex query with multiple joins...");
    const studentWithEverything = await User.findByPk(1, {
      include: [
        { model: User, as: "advisor" },
        {
          model: Program,
          as: "programs",
          include: [{ model: Course, as: "courses" }],
        },
        {
          model: Schedule,
          as: "schedules",
          include: [{ model: Course }],
        },
      ],
    });
    console.log(
      `✅ Complex query successful for: ${studentWithEverything.firstName}`
    );

    console.log("\n🎉 All model tests passed!");
    return true;
  } catch (error) {
    console.error("❌ Model test failed:", error.message);
    return false;
  }
}

// Run test if called directly
if (require.main === module) {
  testModels().then(() => process.exit(0));
}

module.exports = { testModels };
