const { User, Course } = require("./models");
const BusinessLogic = require("./utils/businessLogic");

async function testCrossProgramAccess() {
  console.log("=== Testing Cross-Program Access Function ===\n");

  try {
    // Get John Doe
    const johnDoe = await User.findOne({
      where: { username: "mydegree" },
    });

    // Get MTH2300 course
    const mth2300 = await Course.findOne({
      where: { code: "MTH2300" },
    });

    if (!johnDoe || !mth2300) {
      console.log("❌ Required data not found");
      return;
    }

    console.log(`Testing access for: ${johnDoe.firstName} ${johnDoe.lastName}`);
    console.log(`Target course: ${mth2300.code} - ${mth2300.name}\n`);

    // Test the new function
    const accessResult = await BusinessLogic.canStudentAccessCourse(
      johnDoe.id,
      mth2300.id
    );

    console.log("=== Access Result ===");
    console.log(`Can access: ${accessResult.canAccess ? "✅" : "❌"}`);
    console.log(`Access type: ${accessResult.accessType}`);
    console.log(`Reason: ${accessResult.reason}`);

    if (accessResult.requiredFor) {
      console.log(
        `Required for: ${accessResult.requiredFor.code} - ${accessResult.requiredFor.name}`
      );
    }

    // Also test CS1180 for comparison
    console.log("\n=== Testing CS1180 (should have direct access) ===");
    const cs1180 = await Course.findOne({ where: { code: "CS1180" } });

    if (cs1180) {
      const cs1180Access = await BusinessLogic.canStudentAccessCourse(
        johnDoe.id,
        cs1180.id
      );
      console.log(`Can access CS1180: ${cs1180Access.canAccess ? "✅" : "❌"}`);
      console.log(`Access type: ${cs1180Access.accessType}`);
      console.log(`Reason: ${cs1180Access.reason}`);
    }
  } catch (error) {
    console.error("Test error:", error.message);
    console.error("Stack:", error.stack);
  }
}

testCrossProgramAccess().then(() => {
  process.exit();
});
