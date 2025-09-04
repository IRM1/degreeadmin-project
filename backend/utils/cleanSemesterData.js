const { Course } = require("../models");

async function cleanCorruptedSemesterData() {
  console.log("Cleaning corrupted semester data...");

  const courses = await Course.findAll();
  let cleanedCount = 0;

  for (const course of courses) {
    const originalOffered = course.semesterOffered;

    // Clean each semester entry
    const cleanedOffered = originalOffered
      .map((s) => s.trim()) // Remove whitespace
      .filter((s) => s.length > 0) // Remove empty strings
      .map((s) => {
        // Handle specific corrupted cases
        if (s.includes("\n") || s.includes("-")) {
          return s.split(/[\n-]/)[0].trim(); // Take only the first part
        }
        return s;
      })
      .filter((s) => ["Fall", "Spring", "Summer"].includes(s)) // Only valid semesters
      .filter((s, index, arr) => arr.indexOf(s) === index); // Remove duplicates

    // Update if changes were made
    if (JSON.stringify(originalOffered) !== JSON.stringify(cleanedOffered)) {
      await course.update({ semesterOffered: cleanedOffered });
      console.log(
        `Cleaned ${course.code}: ${JSON.stringify(
          originalOffered
        )} → ${JSON.stringify(cleanedOffered)}`
      );
      cleanedCount++;
    }
  }

  console.log(`Cleaned ${cleanedCount} courses`);
  return cleanedCount;
}

// Run if called directly
if (require.main === module) {
  cleanCorruptedSemesterData()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Error:", err);
      process.exit(1);
    });
}

module.exports = { cleanCorruptedSemesterData };
