const sequelize = require("./config/database");
const { parseAllCourseFiles } = require("./utils/courseDataParser");

async function findMissingCourses() {
  try {
    // Get all courses from JSON files
    const allData = parseAllCourseFiles();
    const expectedCourses = [];

    allData.forEach(({ program, courses }) => {
      courses.forEach((course) => {
        expectedCourses.push({
          code: course.code,
          name: course.name,
          program: program.code,
        });
      });
    });

    // Get courses from database
    const [dbCourses] = await sequelize.query(
      "SELECT code, name FROM courses ORDER BY code"
    );
    const dbCodesSet = new Set(dbCourses.map((c) => c.code));

    console.log("Missing courses:");
    expectedCourses.forEach((course) => {
      if (!dbCodesSet.has(course.code)) {
        console.log(
          `- ${course.code}: ${course.name} (from ${course.program})`
        );
      }
    });

    console.log("\nDuplicate codes in JSON (if any):");
    const codeCount = {};
    expectedCourses.forEach((course) => {
      codeCount[course.code] = (codeCount[course.code] || 0) + 1;
    });

    Object.entries(codeCount).forEach(([code, count]) => {
      if (count > 1) {
        console.log(`- ${code} appears ${count} times`);
      }
    });

    await sequelize.close();
  } catch (error) {
    console.error("Error:", error);
  }
}

findMissingCourses();
