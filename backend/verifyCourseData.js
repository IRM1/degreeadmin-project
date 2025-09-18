// Save as: backend/verifyCourseData.js

const { Program, Course, Prerequisite } = require("./models");
const fs = require("fs");
const path = require("path");

async function verifyCourseDataCoverage() {
  try {
    console.log("=== WRIGHT STATE COURSE DATA VERIFICATION ===\n");

    // Load JSON files
    const jsonFiles = [
      { file: "bscs-courses.json", program: "BSCS" },
      { file: "bsitc-courses.json", program: "BSITC" },
      { file: "ba-minor-courses.json", program: "BA" },
      { file: "mth-minor-courses.json", program: "MTH" },
    ];

    let totalJsonCourses = 0;
    let coursesByProgram = {};

    // Parse JSON files
    for (const { file, program } of jsonFiles) {
      try {
        const filePath = path.join(__dirname, file);
        const data = JSON.parse(fs.readFileSync(filePath, "utf8"));

        coursesByProgram[program] = {
          programInfo: data.program,
          courses: data.courses,
          count: data.courses.length,
        };

        totalJsonCourses += data.courses.length;

        console.log(`${program} (${data.program.name}):`);
        console.log(`  Type: ${data.program.type}`);
        console.log(`  Total Credits: ${data.program.totalCredits}`);
        console.log(`  Courses in JSON: ${data.courses.length}`);

        // Show first few courses as examples
        console.log(`  Sample courses:`);
        data.courses.slice(0, 3).forEach((course) => {
          console.log(
            `    - ${course.code}: ${course.name} (${course.credits} cr)`
          );
        });
        console.log();
      } catch (error) {
        console.log(`❌ Error reading ${file}: ${error.message}\n`);
      }
    }

    console.log(`Total courses in JSON files: ${totalJsonCourses}\n`);

    // Check database
    const dbPrograms = await Program.findAll({
      include: [
        {
          model: Course,
          as: "courses",
        },
      ],
    });

    console.log("=== DATABASE COMPARISON ===\n");

    let totalDbCourses = 0;
    let complianceIssues = [];

    for (const dbProgram of dbPrograms) {
      const programCode = dbProgram.code;
      const jsonData = coursesByProgram[programCode];
      const dbCourseCount = dbProgram.courses ? dbProgram.courses.length : 0;

      totalDbCourses += dbCourseCount;

      console.log(`${programCode} in Database:`);
      console.log(`  Name: ${dbProgram.name}`);
      console.log(`  Type: ${dbProgram.type}`);
      console.log(`  Total Credits: ${dbProgram.totalCredits}`);
      console.log(`  Courses in DB: ${dbCourseCount}`);

      if (jsonData) {
        const jsonCourseCount = jsonData.count;
        console.log(`  Courses in JSON: ${jsonCourseCount}`);

        if (dbCourseCount === jsonCourseCount) {
          console.log(`  ✅ Course count matches`);
        } else {
          console.log(`  ❌ Course count mismatch`);
          complianceIssues.push({
            program: programCode,
            issue: "course_count_mismatch",
            expected: jsonCourseCount,
            actual: dbCourseCount,
          });
        }

        // Check if DB has any courses from this program
        if (dbCourseCount === 0 && jsonCourseCount > 0) {
          console.log(`  ⚠️  No courses loaded in database for this program`);
          complianceIssues.push({
            program: programCode,
            issue: "no_courses_loaded",
            expected: jsonCourseCount,
            actual: 0,
          });
        }
      } else {
        console.log(`  ⚠️  No JSON data found for this program`);
      }
      console.log();
    }

    // Check prerequisites
    console.log("=== PREREQUISITE ANALYSIS ===\n");

    const prerequisiteCount = await Prerequisite.count();
    console.log(`Total prerequisites in database: ${prerequisiteCount}`);

    // Count prerequisites in JSON files
    let totalJsonPrereqs = 0;
    for (const [program, data] of Object.entries(coursesByProgram)) {
      const prereqCount = data.courses.reduce((sum, course) => {
        return sum + (course.prerequisites ? course.prerequisites.length : 0);
      }, 0);
      totalJsonPrereqs += prereqCount;
      console.log(`${program} prerequisites in JSON: ${prereqCount}`);
    }

    console.log(`Total prerequisites in JSON files: ${totalJsonPrereqs}\n`);

    // Check semester offerings
    console.log("=== SEMESTER OFFERING ANALYSIS ===\n");

    let coursesWithOfferings = 0;
    let coursesWithoutOfferings = 0;

    for (const [program, data] of Object.entries(coursesByProgram)) {
      const withOfferings = data.courses.filter(
        (c) => c.offering && c.offering.length > 0
      ).length;
      const withoutOfferings = data.courses.filter(
        (c) => !c.offering || c.offering.length === 0
      ).length;

      coursesWithOfferings += withOfferings;
      coursesWithoutOfferings += withoutOfferings;

      console.log(`${program}:`);
      console.log(`  Courses with semester offerings: ${withOfferings}`);
      console.log(`  Courses without semester offerings: ${withoutOfferings}`);
    }

    console.log(`\nOverall:`);
    console.log(`  Courses with offerings: ${coursesWithOfferings}`);
    console.log(`  Courses without offerings: ${coursesWithoutOfferings}`);
    console.log(
      `  Offering coverage: ${(
        (coursesWithOfferings / totalJsonCourses) *
        100
      ).toFixed(1)}%\n`
    );

    // Summary
    console.log("=== COMPLIANCE SUMMARY ===");

    if (complianceIssues.length === 0 && totalDbCourses === totalJsonCourses) {
      console.log(
        "✅ Course data is FULLY COMPLIANT with Wright State catalog"
      );
    } else {
      console.log(`❌ Found ${complianceIssues.length} compliance issue(s):`);
      complianceIssues.forEach((issue) => {
        console.log(
          `  - ${issue.program}: ${issue.issue} (expected: ${issue.expected}, actual: ${issue.actual})`
        );
      });
    }

    console.log(`\nData completeness:`);
    console.log(
      `  Programs: ${dbPrograms.length}/4 (${
        dbPrograms.length === 4 ? "✅" : "❌"
      })`
    );
    console.log(
      `  Courses: ${totalDbCourses}/${totalJsonCourses} (${
        totalDbCourses === totalJsonCourses ? "✅" : "❌"
      })`
    );
    console.log(
      `  Prerequisites: ${prerequisiteCount}/${totalJsonPrereqs} (${
        prerequisiteCount > 0 ? "✅" : "❌"
      })`
    );
    console.log(
      `  Semester offerings: ${(
        (coursesWithOfferings / totalJsonCourses) *
        100
      ).toFixed(1)}% coverage`
    );

    // Recommendations
    console.log("\n=== RECOMMENDATIONS ===");

    if (totalDbCourses < totalJsonCourses) {
      console.log("1. Run database seeding script to load missing courses");
      console.log("   Command: node backend/database/seeds/seedDatabase.js");
    }

    if (prerequisiteCount < totalJsonPrereqs) {
      console.log("2. Import prerequisite relationships from JSON files");
      console.log("   Command: node backend/importPrerequisites.js");
    }

    if (coursesWithoutOfferings > 0) {
      console.log(
        "3. Add semester offering data to courses without scheduling info"
      );
      console.log("   Note: This may require additional Wright State research");
    }

    return {
      compliant:
        complianceIssues.length === 0 && totalDbCourses === totalJsonCourses,
      issues: complianceIssues,
      stats: {
        totalJsonCourses,
        totalDbCourses,
        prerequisiteCount,
        totalJsonPrereqs,
        offeringCoverage: (coursesWithOfferings / totalJsonCourses) * 100,
      },
    };
  } catch (error) {
    console.error("Error verifying course data:", error);
    return { compliant: false, error: error.message };
  }
}

// Run verification if called directly
if (require.main === module) {
  verifyCourseDataCoverage()
    .then((result) => {
      process.exit(result.compliant ? 0 : 1);
    })
    .catch((error) => {
      console.error("Verification failed:", error);
      process.exit(1);
    });
}

module.exports = { verifyCourseDataCoverage };
