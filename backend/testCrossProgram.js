const {
  User,
  Course,
  Program,
  UserProgram,
  Prerequisite,
} = require("./models");

async function testCrossProgramAccess() {
  console.log("=== Testing Cross-Program Prerequisite Access ===\n");

  try {
    // Get John Doe's details
    const johnDoe = await User.findOne({
      where: { username: "mydegree" },
    });

    if (!johnDoe) {
      console.log("❌ John Doe not found");
      return;
    }

    console.log(
      `Student: ${johnDoe.firstName} ${johnDoe.lastName} (${johnDoe.username})`
    );

    // Get John's programs separately
    const johnPrograms = await UserProgram.findAll({
      where: { userId: johnDoe.id },
      include: [
        {
          model: Program,
          as: "program",
        },
      ],
    });

    console.log(
      `Programs enrolled: ${johnPrograms
        .map((up) => up.program.name)
        .join(", ")}\n`
    );

    // Get CS1180 course details
    const cs1180 = await Course.findOne({
      where: { code: "CS1180" },
    });

    console.log(`Target Course: ${cs1180.code} - ${cs1180.name}`);

    // Get CS1180 prerequisites
    const cs1180Prerequisites = await Prerequisite.findAll({
      where: { courseId: cs1180.id },
      include: [
        {
          model: Course,
          as: "prerequisiteCourse",
        },
      ],
    });

    console.log("Prerequisites:");
    cs1180Prerequisites.forEach((prereq) => {
      console.log(
        `  - ${prereq.prerequisiteCourse.code} (${prereq.prerequisiteCourse.name})`
      );
    });

    // Get MTH2300 details - fix the association issue
    const mth2300 = await Course.findOne({
      where: { code: "MTH2300" },
      include: [
        {
          model: Program,
          as: "program", // Use the correct alias
        },
      ],
    });

    if (mth2300) {
      console.log(`\nPrerequisite Course: ${mth2300.code} - ${mth2300.name}`);
      console.log(`Program: ${mth2300.program.name}\n`);

      // Test current access (should fail)
      console.log("=== Current System Test ===");
      console.log("Can John Doe access MTH2300 with current logic?");

      const johnProgramIds = johnPrograms.map((up) => up.programId);
      const hasDirectAccess = johnProgramIds.includes(mth2300.programId);
      console.log(`Direct access to MTH2300: ${hasDirectAccess ? "✅" : "❌"}`);

      if (!hasDirectAccess) {
        console.log(`John's program IDs: [${johnProgramIds.join(", ")}]`);
        console.log(`MTH2300 belongs to program ID: ${mth2300.programId}`);
        console.log(
          "This confirms John needs cross-program access to complete his degree.\n"
        );

        // Show what we need to implement
        console.log("=== What We Need to Implement ===");
        console.log("John should be able to take MTH2300 because:");
        console.log("1. He is enrolled in BSCS");
        console.log("2. CS1180 (required for BSCS) requires MTH2300");
        console.log("3. Cross-program prerequisite access should be allowed\n");
      }
    }
  } catch (error) {
    console.error("Test error:", error.message);
  }
}

testCrossProgramAccess().then(() => {
  process.exit();
});
