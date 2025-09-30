const { Course } = require("../models");

async function createCoopCourse() {
  try {
    // Check if CO-OP course already exists
    const existingCoop = await Course.findOne({
      where: { code: "COOP-0000" },
    });

    if (existingCoop) {
      console.log("CO-OP course already exists:", existingCoop.id);
      return existingCoop;
    }

    // Create the special CO-OP course
    const coopCourse = await Course.create({
      code: "COOP-0000",
      name: "Cooperative Education Experience",
      credits: 0, // Co-op doesn't count as course credits
      description:
        "Cooperative education work experience. This is a placeholder course for co-op semesters.",
      semesterOffered: "fall,spring,summer",
    });

    console.log("CO-OP course created successfully:", coopCourse.id);
    return coopCourse;
  } catch (error) {
    console.error("Error creating CO-OP course:", error);
    throw error;
  }
}

module.exports = { createCoopCourse };

// Run if called directly
if (require.main === module) {
  createCoopCourse()
    .then(() => {
      console.log("Done");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Failed:", error);
      process.exit(1);
    });
}
