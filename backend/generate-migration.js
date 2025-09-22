const fs = require("fs");
const path = require("path");

// Read and parse JSON files
function readCourseData() {
  const files = [
    { file: "bscs-courses.json", programId: 1 },
    { file: "bsitc-courses.json", programId: 2 },
    { file: "ba-minor-courses.json", programId: 4 },
    { file: "mth-minor-courses.json", programId: 3 },
  ];

  let allCourses = [];
  let currentId = 1;

  files.forEach(({ file, programId }) => {
    try {
      const data = JSON.parse(fs.readFileSync(file, "utf8"));

      data.courses.forEach((course) => {
        // Determine semester offering based on actual data analysis
        let semesterOffered = "both"; // Default to 'both' for most courses

        if (course.offering && course.offering.length > 0) {
          const offerings = course.offering.map((s) => s.toLowerCase().trim());
          if (offerings.includes("fall") && offerings.includes("spring")) {
            semesterOffered = "both";
          } else if (offerings.includes("fall")) {
            semesterOffered = "fall";
          } else if (offerings.includes("spring")) {
            semesterOffered = "spring";
          } else if (offerings.includes("summer")) {
            semesterOffered = "summer";
          }
        }
        // For courses with empty offering arrays, keep default 'both'

        // Clean up description - remove extra whitespace and newlines
        const cleanDescription = course.description
          .replace(/\s+/g, " ")
          .replace(/\n/g, " ")
          .trim();

        allCourses.push({
          id: currentId++,
          code: course.code,
          name: course.name,
          credits: course.credits,
          description: cleanDescription,
          semesterOffered: semesterOffered,
          createdAt: "now",
          updatedAt: "now",
        });
      });
    } catch (error) {
      console.error(`Error reading ${file}:`, error.message);
    }
  });

  return allCourses;
}

// Generate the migration format
function generateMigration() {
  const courses = readCourseData();

  let migrationContent = `'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();
    
    await queryInterface.bulkInsert('courses', [`;

  // Add course entries
  courses.forEach((course, index) => {
    const isLast = index === courses.length - 1;
    const semesterValue =
      course.semesterOffered === null ? "null" : `'${course.semesterOffered}'`;
    migrationContent += `
      {
        id: ${course.id}, code: '${course.code}', name: '${
      course.name
    }', credits: ${course.credits},
        description: '${course.description.replace(/'/g, "\\'")}',
        semesterOffered: ${semesterValue}, createdAt: now, updatedAt: now
      }${isLast ? "" : ","}`;
  });

  migrationContent += `
    ], {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('courses', null, {});
  }
};`;

  return migrationContent;
}

// Generate summary report
function generateSummary() {
  const courses = readCourseData();

  console.log("\n=== COURSE MIGRATION SUMMARY ===");
  console.log(`Total courses: ${courses.length}`);

  // Group by program
  const byProgram = courses.reduce((acc, course) => {
    if (!acc[course.programId]) acc[course.programId] = [];
    acc[course.programId].push(course);
    return acc;
  }, {});

  const programNames = {
    1: "BSCS (Computer Science)",
    2: "BSITC (Information Technology and Cybersecurity)",
    3: "MTH (Mathematics Minor)",
    4: "BA (Business Analytics Minor)",
  };

  Object.keys(byProgram).forEach((programId) => {
    console.log(
      `\nProgram ${programId} - ${programNames[programId]}: ${byProgram[programId].length} courses`
    );
    byProgram[programId].forEach((course) => {
      console.log(
        `  - ${course.code}: ${course.name} (${course.credits} credits)`
      );
    });
  });

  // Semester offering summary
  const semesterCounts = courses.reduce((acc, course) => {
    acc[course.semesterOffered] = (acc[course.semesterOffered] || 0) + 1;
    return acc;
  }, {});

  console.log("\n=== SEMESTER OFFERINGS ===");
  Object.keys(semesterCounts).forEach((semester) => {
    console.log(`${semester}: ${semesterCounts[semester]} courses`);
  });
}

// Main execution
function main() {
  try {
    console.log("Reading course data from JSON files...");

    // Generate the migration
    const migration = generateMigration();

    // Write to file
    fs.writeFileSync("generated-course-migration.js", migration);
    console.log("✅ Migration file generated: generated-course-migration.js");

    // Generate summary
    generateSummary();

    console.log("\n✅ Script completed successfully!");
    console.log(
      "📁 Check the generated-course-migration.js file for your migration data."
    );
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

// Run the script
main();
