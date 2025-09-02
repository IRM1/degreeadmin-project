const { parseAllCourseFiles } = require("./utils/courseDataParser");

function testCourseParser() {
  console.log("Testing course data parser...\n");

  const allData = parseAllCourseFiles();

  let totalCourses = 0;
  allData.forEach(({ program, courses }) => {
    console.log(`\n📚 ${program.name} (${program.code})`);
    console.log(`   Type: ${program.type}`);
    console.log(`   Credits: ${program.totalCredits}`);
    console.log(`   Courses: ${courses.length}`);

    // Show a few sample courses
    courses.slice(0, 3).forEach((course) => {
      console.log(
        `   - ${course.code}: ${course.name} (${course.credits} credits)`
      );
      if (course.prerequisites.length > 0) {
        console.log(
          `     Prerequisites: ${course.prerequisites
            .map((p) => `${p.courseCode}(${p.minimumGrade})`)
            .join(", ")}`
        );
      }
    });

    totalCourses += courses.length;
  });

  console.log(`\n📊 Summary:`);
  console.log(`   Total Programs: ${allData.length}`);
  console.log(`   Total Courses: ${totalCourses}`);
}

testCourseParser();
