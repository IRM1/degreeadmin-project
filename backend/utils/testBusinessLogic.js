const BusinessLogic = require("./businessLogic");
const {
  User,
  Course,
  Prerequisite,
  Program,
  UserProgram,
} = require("../models");

async function testPrerequisiteValidation() {
  console.log("\n=== Testing Prerequisite Validation ===");

  try {
    // Find any course that has prerequisites
    const prerequisite = await Prerequisite.findOne();

    if (!prerequisite) {
      console.log("No prerequisites found in database");
      return;
    }

    const courseId = prerequisite.courseId;
    const course = await Course.findByPk(courseId);

    console.log(`Testing prerequisites for: ${course.code} - ${course.name}`);

    // Test with empty completed courses (should show missing prerequisites)
    const emptyResult = await BusinessLogic.validatePrerequisites(
      course.code,
      []
    );
    console.log("Empty completed courses:", emptyResult);

    // Test with mock completed courses that include the prerequisite
    const completedCourses = [
      { code: "MTH2300", grade: "B" }, // Use actual course codes
      { code: "CS1180", grade: "A" },
    ];

    const mockResult = await BusinessLogic.validatePrerequisites(
      course.code,
      completedCourses
    );

    console.log("With mock completed courses:", mockResult);
  } catch (error) {
    console.error("Test error:", error);
  }
}

async function testCreditCalculation() {
  console.log("\n=== Testing Credit Calculation ===");

  try {
    // Test with first student
    const student = await User.findOne({ where: { role: "student" } });

    if (!student) {
      console.log("No students found");
      return;
    }

    console.log(
      `Testing credit calculation for: ${student.firstName} ${student.lastName}`
    );

    const creditRequirements = await BusinessLogic.calculateCreditRequirements(
      student.id
    );
    console.log(
      "Credit requirements:",
      JSON.stringify(creditRequirements, null, 2)
    );
  } catch (error) {
    console.error("Test error:", error);
  }
}

async function testGraduationTimeline() {
  console.log("\n=== Testing Graduation Timeline ===");

  try {
    const student = await User.findOne({ where: { role: "student" } });

    if (!student) {
      console.log("No students found");
      return;
    }

    console.log(
      `Testing graduation timeline for: ${student.firstName} ${student.lastName}`
    );

    // Test with default options
    const timeline = await BusinessLogic.calculateGraduationTimeline(
      student.id,
      {
        currentSemester: "fall",
        currentYear: 2024,
        maxCreditsPerSemester: 15,
        coopSemesters: [],
      }
    );

    console.log("Graduation timeline:", JSON.stringify(timeline, null, 2));
  } catch (error) {
    console.error("Test error:", error);
  }
}

async function testCoopImpact() {
  console.log("\n=== Testing Co-op Impact Analysis ===");

  try {
    const student = await User.findOne({ where: { role: "student" } });

    if (!student) {
      console.log("No students found");
      return;
    }

    console.log(
      `Testing co-op impact for: ${student.firstName} ${student.lastName}`
    );

    // Test with one co-op semester
    const coopImpact = await BusinessLogic.analyzeCoopImpact(
      student.id,
      ["fall2025"], // One co-op semester
      {
        currentSemester: "fall",
        currentYear: 2024,
        maxCreditsPerSemester: 15,
      }
    );

    console.log("Co-op impact analysis:", JSON.stringify(coopImpact, null, 2));
  } catch (error) {
    console.error("Test error:", error);
  }
}

async function testCourseScheduling() {
  console.log("\n=== Testing Course Scheduling ===");

  try {
    const student = await User.findOne({ where: { role: "student" } });

    if (!student) {
      console.log("No students found");
      return;
    }

    console.log(
      `Testing course scheduling for: ${student.firstName} ${student.lastName}`
    );

    // Test schedule generation
    const schedule = await BusinessLogic.generateCourseSchedule(student.id, {
      startSemester: "fall",
      startYear: 2024,
      maxCreditsPerSemester: 15,
    });

    console.log(
      "Generated schedule summary:",
      JSON.stringify(schedule.summary, null, 2)
    );
    console.log(
      "First two semesters:",
      JSON.stringify(schedule.recommendedSchedule.slice(0, 2), null, 2)
    );
  } catch (error) {
    console.error("Test error:", error);
  }
}

async function runTests() {
  console.log("Starting Business Logic Tests...");

  await testPrerequisiteValidation();
  await testCreditCalculation();
  await testGraduationTimeline();
  await testCoopImpact();
  await testCourseScheduling();

  console.log("\nBusiness Logic Tests Complete");
  process.exit(0);
}

// Run if called directly
if (require.main === module) {
  runTests();
}

module.exports = { testPrerequisiteValidation, testCreditCalculation };
