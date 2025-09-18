// Save as: backend/verifyStudentPrograms.js

const { User, Program, UserProgram } = require("./models");

async function verifyStudentProgramCombinations() {
  try {
    console.log("=== STUDENT PROGRAM COMBINATION VERIFICATION ===\n");

    // Required combinations per project requirements
    const requirements = {
      "Student 1": { majors: 1, minors: 0 },
      "Student 2": { majors: 1, minors: 1 },
      "Student 3": { majors: 1, minors: 2 },
      "Student 4": { majors: 2, minors: 1 },
      "Student 5": { majors: 2, minors: 2 },
    };

    // Get all students with their programs
    const students = await User.findAll({
      where: { role: "student" },
      include: [
        {
          model: UserProgram,
          include: [
            {
              model: Program,
              attributes: ["code", "name", "type"],
            },
          ],
        },
      ],
      order: ["id"],
    });

    console.log(`Found ${students.length} students in database\n`);

    let complianceIssues = [];

    for (let i = 0; i < students.length; i++) {
      const student = students[i];
      const studentLabel = `Student ${i + 1}`;
      const required = requirements[studentLabel];

      if (!required) {
        console.log(
          `⚠️  Extra student found: ${student.username} (${student.firstName} ${student.lastName})`
        );
        continue;
      }

      // Count majors and minors
      const programs = student.UserPrograms || [];
      const majors = programs.filter(
        (up) => up.Program && up.Program.type === "major"
      );
      const minors = programs.filter(
        (up) => up.Program && up.Program.type === "minor"
      );

      console.log(
        `${studentLabel}: ${student.username} (${student.firstName} ${student.lastName})`
      );
      console.log(
        `  Required: ${required.majors} major(s), ${required.minors} minor(s)`
      );
      console.log(
        `  Current:  ${majors.length} major(s), ${minors.length} minor(s)`
      );

      if (majors.length > 0) {
        console.log(
          `  Majors: ${majors.map((m) => m.Program.code).join(", ")}`
        );
      }
      if (minors.length > 0) {
        console.log(
          `  Minors: ${minors.map((m) => m.Program.code).join(", ")}`
        );
      }

      // Check compliance
      const majorCompliant = majors.length === required.majors;
      const minorCompliant = minors.length === required.minors;

      if (majorCompliant && minorCompliant) {
        console.log(`  ✅ COMPLIANT\n`);
      } else {
        console.log(`  ❌ NON-COMPLIANT`);
        if (!majorCompliant) {
          console.log(
            `     - Major count: expected ${required.majors}, got ${majors.length}`
          );
        }
        if (!minorCompliant) {
          console.log(
            `     - Minor count: expected ${required.minors}, got ${minors.length}`
          );
        }
        console.log();

        complianceIssues.push({
          student: studentLabel,
          username: student.username,
          expected: required,
          actual: { majors: majors.length, minors: minors.length },
        });
      }
    }

    // Summary
    console.log("=== COMPLIANCE SUMMARY ===");
    if (complianceIssues.length === 0) {
      console.log(
        "✅ All student program combinations are COMPLIANT with requirements"
      );
    } else {
      console.log(`❌ Found ${complianceIssues.length} compliance issue(s):`);
      complianceIssues.forEach((issue) => {
        console.log(
          `  - ${issue.student} (${issue.username}): Expected ${issue.expected.majors}M/${issue.expected.minors}m, Got ${issue.actual.majors}M/${issue.actual.minors}m`
        );
      });

      console.log("\n=== RECOMMENDED FIXES ===");
      console.log("Run the following script to fix program assignments:");
      console.log("node backend/fixStudentPrograms.js");
    }

    // Check if we have enough students
    if (students.length < 5) {
      console.log(
        `\n⚠️  WARNING: Only ${students.length} students found, need 5 per requirements`
      );
    }

    return complianceIssues.length === 0;
  } catch (error) {
    console.error("Error verifying student programs:", error);
    return false;
  }
}

// Run verification if called directly
if (require.main === module) {
  verifyStudentProgramCombinations()
    .then((compliant) => {
      process.exit(compliant ? 0 : 1);
    })
    .catch((error) => {
      console.error("Verification failed:", error);
      process.exit(1);
    });
}

module.exports = { verifyStudentProgramCombinations };
