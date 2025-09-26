// Save as: backend/verifyStudentPrograms.js (replace existing file)

const { User, Program } = require("./models");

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

    // Get all students with their programs (using the working pattern from earlier)
    const students = await User.findAll({
      where: { role: "student" },
      include: [
        {
          model: Program,
          as: "programs",
          attributes: ["code", "name", "type"],
        },
      ],
      attributes: ["username", "firstName", "lastName"],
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
      const programs = student.programs || [];
      const majors = programs.filter((p) => p.type === "major");
      const minors = programs.filter((p) => p.type === "minor");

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
        console.log(`  Majors: ${majors.map((m) => m.code).join(", ")}`);
      }
      if (minors.length > 0) {
        console.log(`  Minors: ${minors.map((m) => m.code).join(", ")}`);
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
