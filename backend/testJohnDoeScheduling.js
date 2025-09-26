const BusinessLogic = require("./utils/businessLogic");
const { User } = require("./models");

async function testJohnDoeScheduling() {
  console.log(
    "=== Testing John Doe Course Scheduling with Cross-Program Access ===\n"
  );

  try {
    // Get John Doe
    const johnDoe = await User.findOne({
      where: { username: "mydegree" },
    });

    if (!johnDoe) {
      console.log("❌ John Doe not found");
      return;
    }

    console.log(
      `Testing scheduling for: ${johnDoe.firstName} ${johnDoe.lastName} (${johnDoe.username})\n`
    );

    // Test accessible courses function first
    console.log("=== Step 1: Testing getAccessibleCourses ===");
    const accessibleCourses = await BusinessLogic.getAccessibleCourses(
      johnDoe.id
    );

    console.log(`\nAccessible courses breakdown:`);
    const directCourses = accessibleCourses.filter(
      (c) => c.accessType === "direct"
    );
    const prereqCourses = accessibleCourses.filter(
      (c) => c.accessType === "prerequisite"
    );

    console.log(`Direct access courses (${directCourses.length}):`);
    directCourses.slice(0, 5).forEach((course) => {
      console.log(
        `  - ${course.code}: ${course.name} (${course.credits} credits)`
      );
    });

    console.log(`Prerequisite access courses (${prereqCourses.length}):`);
    prereqCourses.forEach((course) => {
      console.log(
        `  - ${course.code}: ${course.name} (${course.credits} credits) - needed for ${course.requiredFor}`
      );
    });

    // Check if MTH2300 is included
    const mth2300 = accessibleCourses.find((c) => c.code === "MTH2300");
    if (mth2300) {
      console.log(`\n✅ MTH2300 found in accessible courses:`);
      console.log(`   Access type: ${mth2300.accessType}`);
      console.log(`   Required for: ${mth2300.requiredFor || "N/A"}`);
    } else {
      console.log(`\n❌ MTH2300 NOT found in accessible courses`);
    }

    // Test full course scheduling
    console.log("\n=== Step 2: Testing generateCourseSchedule ===");
    const schedule = await BusinessLogic.generateCourseSchedule(johnDoe.id, {
      startSemester: "fall",
      startYear: 2024,
      maxCreditsPerSemester: 15,
    });

    console.log(`\n=== Scheduling Results ===`);
    console.log(
      `Total courses to schedule: ${schedule.summary.totalCoursesRemaining}`
    );
    console.log(`Estimated semesters: ${schedule.summary.estimatedSemesters}`);
    console.log(
      `Estimated graduation: ${schedule.summary.estimatedGraduation?.semester} ${schedule.summary.estimatedGraduation?.year}\n`
    );

    // Show the first few semesters
    console.log("First 3 semesters of recommended schedule:");
    schedule.recommendedSchedule.slice(0, 3).forEach((semester, index) => {
      console.log(
        `\n${semester.semester} ${semester.year} (${semester.totalCredits} credits):`
      );
      semester.courses.forEach((course) => {
        const accessType = course.accessType || "unknown";
        console.log(`  - ${course.code}: ${course.name} [${accessType}]`);
      });
    });

    // Check if MTH2300 appears in the schedule
    const allScheduledCourses = schedule.recommendedSchedule.flatMap(
      (sem) => sem.courses
    );
    const scheduledMth2300 = allScheduledCourses.find(
      (c) => c.code === "MTH2300"
    );

    if (scheduledMth2300) {
      console.log(`\n✅ SUCCESS: MTH2300 is scheduled in the timeline!`);
    } else {
      console.log(`\n❌ ISSUE: MTH2300 not found in generated schedule`);
    }

    // Check if CS1180 appears after MTH2300
    const scheduledCs1180 = allScheduledCourses.find(
      (c) => c.code === "CS1180"
    );
    if (scheduledCs1180) {
      console.log(`✅ CS1180 is also scheduled`);
    }
  } catch (error) {
    console.error("Test error:", error.message);
    console.error("Stack:", error.stack);
  }
}

testJohnDoeScheduling().then(() => {
  process.exit();
});
