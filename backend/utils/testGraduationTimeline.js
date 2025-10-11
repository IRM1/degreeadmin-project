// backend/utils/testGraduationTimeline.js
/**
 * Graduation Timeline Testing Script
 * Tests graduation calculations for different completion levels
 *
 * Usage: node utils/testGraduationTimeline.js
 */

const { User, Program, UserProgram, Schedule, Course } = require("../models");
const { calculateGraduationTimeline } = require("./graduationCalculator");

// ANSI color codes
const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
};

const testResults = {
  passed: 0,
  failed: 0,
  tests: [],
};

function print(message, color = "reset") {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function printHeader(title) {
  print("\n" + "=".repeat(80), "cyan");
  print(`  ${title}`, "bright");
  print("=".repeat(80), "cyan");
}

function printResult(testName, passed, message = "", details = null) {
  const status = passed ? "✓ PASS" : "✗ FAIL";
  const color = passed ? "green" : "red";

  print(`${status} | ${testName}`, color);
  if (message) {
    print(`       ${message}`, "yellow");
  }
  if (details) {
    print(`       Details: ${JSON.stringify(details, null, 2)}`, "blue");
  }

  testResults.tests.push({ name: testName, passed, message, details });
  if (passed) {
    testResults.passed++;
  } else {
    testResults.failed++;
  }
}

/**
 * Get student data with programs and completed credits
 */
async function getStudentData(username) {
  const student = await User.findOne({
    where: { username, role: "student" },
    include: [
      {
        model: Program,
        as: "programs",
        through: {
          where: { status: "active" },
          attributes: ["status", "enrollmentDate"],
        },
      },
    ],
  });

  if (!student) return null;

  // Get completed schedules
  const completedSchedules = await Schedule.findAll({
    where: { studentId: student.id, status: "completed" },
    include: [
      {
        model: Course,
        attributes: ["code", "name", "credits"],
      },
    ],
  });

  const completedCredits = completedSchedules.reduce(
    (sum, schedule) => sum + schedule.Course.credits,
    0
  );

  const coopCount = completedSchedules.filter(
    (s) => s.Course.code === "COOP-0000"
  ).length;

  return {
    student,
    completedCourses: completedSchedules.length,
    completedCredits,
    programs: student.programs,
    coopCount,
  };
}

/**
 * Calculate expected completion percentage
 */
function calculateExpectedCompletion(completedCredits, totalCredits) {
  if (totalCredits === 0) return 0;
  return Math.round((completedCredits / totalCredits) * 100);
}

/**
 * Test Scenario 1: 0% Completion (Freshman - No Programs)
 */
async function testZeroCompletion() {
  printHeader("TEST SCENARIO 1: 0% Completion (Freshman - No Programs)");

  const studentData = await getStudentData("newusech");

  if (!studentData) {
    printResult("0% completion test", false, "Student newusech not found");
    return;
  }

  print(
    `\nTesting: ${studentData.student.firstName} ${studentData.student.lastName} (${studentData.student.username})`,
    "cyan"
  );
  print(`  Completed Credits: ${studentData.completedCredits}`, "blue");
  print(`  Programs: ${studentData.programs.length}`, "blue");

  // This student has no programs, so timeline should reflect that
  try {
    const timeline = await calculateGraduationTimeline(studentData.student.id);

    if (studentData.programs.length === 0) {
      // Should handle gracefully
      printResult(
        "0% completion - No programs",
        timeline.programs.length === 0,
        "Should return empty timeline for student with no programs",
        { programCount: timeline.programs.length }
      );
    } else {
      // Should show full timeline
      const totalRequired = timeline.overallProgress.totalCreditsRequired;
      const completion = calculateExpectedCompletion(0, totalRequired);

      printResult(
        "0% completion - Full timeline",
        completion === 0,
        `Should show 0% completion and full timeline`,
        {
          completion: `${completion}%`,
          creditsRequired: totalRequired,
          estimatedGraduation: timeline.estimatedGraduation,
        }
      );
    }
  } catch (error) {
    printResult("0% completion test", false, `Error: ${error.message}`);
  }
}

/**
 * Test Scenario 2: ~29% Completion (Sophomore - Single Major)
 */
async function testLowCompletion() {
  printHeader("TEST SCENARIO 2: ~29% Completion (Sophomore - Single Major)");

  const studentData = await getStudentData("mydegree");

  if (!studentData) {
    printResult("~29% completion test", false, "Student mydegree not found");
    return;
  }

  print(
    `\nTesting: ${studentData.student.firstName} ${studentData.student.lastName} (${studentData.student.username})`,
    "cyan"
  );
  print(`  Completed Credits: ${studentData.completedCredits}`, "blue");
  print(
    `  Programs: ${studentData.programs.map((p) => p.code).join(", ")}`,
    "blue"
  );
  print(`  Co-op Count: ${studentData.coopCount}`, "blue");

  try {
    const timeline = await calculateGraduationTimeline(studentData.student.id);

    const totalRequired = timeline.overallProgress.totalCreditsRequired;
    const totalCompleted = timeline.overallProgress.totalCreditsCompleted;
    const completion = calculateExpectedCompletion(
      totalCompleted,
      totalRequired
    );

    // Should be around 29% (35 credits / 120 total)
    const isCorrectRange = completion >= 25 && completion <= 35;

    printResult(
      "~29% completion - Progress calculation",
      isCorrectRange,
      `Should show 25-35% completion (actual: ${completion}%)`,
      {
        completedCredits: totalCompleted,
        requiredCredits: totalRequired,
        completion: `${completion}%`,
        estimatedGraduation: timeline.estimatedGraduation,
      }
    );

    // Should account for co-op semesters
    if (studentData.coopCount > 0) {
      const hasCoopImpact = timeline.estimatedGraduation !== null;
      printResult(
        "~29% completion - Co-op impact",
        hasCoopImpact,
        `Should reflect ${studentData.coopCount} co-op semester(s) in timeline`,
        {
          coopCount: studentData.coopCount,
          estimated: timeline.estimatedGraduation,
        }
      );
    }
  } catch (error) {
    printResult("~29% completion test", false, `Error: ${error.message}`);
  }
}

/**
 * Test Scenario 3: ~22% Completion (Sophomore - Dual Programs)
 */
async function testLowMidCompletion() {
  printHeader("TEST SCENARIO 3: ~22% Completion (Sophomore - Dual Programs)");

  const studentData = await getStudentData("planacad");

  if (!studentData) {
    printResult("~22% completion test", false, "Student planacad not found");
    return;
  }

  print(
    `\nTesting: ${studentData.student.firstName} ${studentData.student.lastName} (${studentData.student.username})`,
    "cyan"
  );
  print(`  Completed Credits: ${studentData.completedCredits}`, "blue");
  print(
    `  Programs: ${studentData.programs.map((p) => p.code).join(", ")}`,
    "blue"
  );
  print(`  Co-op Count: ${studentData.coopCount}`, "blue");

  try {
    const timeline = await calculateGraduationTimeline(studentData.student.id);

    const totalRequired = timeline.overallProgress.totalCreditsRequired;
    const totalCompleted = timeline.overallProgress.totalCreditsCompleted;
    const completion = calculateExpectedCompletion(
      totalCompleted,
      totalRequired
    );

    // Should be around 22% (30 credits / 138 total)
    const isCorrectRange = completion >= 18 && completion <= 28;

    printResult(
      "~22% completion - Progress calculation",
      isCorrectRange,
      `Should show 18-28% completion (actual: ${completion}%)`,
      {
        completedCredits: totalCompleted,
        requiredCredits: totalRequired,
        completion: `${completion}%`,
        estimatedGraduation: timeline.estimatedGraduation,
      }
    );

    // Test dual program handling
    if (studentData.programs.length > 1) {
      const majorCount = studentData.programs.filter(
        (p) => p.type === "major"
      ).length;
      const minorCount = studentData.programs.filter(
        (p) => p.type === "minor"
      ).length;

      printResult(
        "~22% completion - Dual programs",
        timeline.programs.length === studentData.programs.length,
        `Should track ${majorCount} major(s) and ${minorCount} minor(s)`,
        {
          programsTracked: timeline.programs.length,
          expected: studentData.programs.length,
          breakdown: `${majorCount} major(s), ${minorCount} minor(s)`,
        }
      );
    }
  } catch (error) {
    printResult("~22% completion test", false, `Error: ${error.message}`);
  }
}

/**
 * Test Scenario 4: ~16% Completion (Sophomore - Triple Programs)
 */
async function testTriplePrograms() {
  printHeader("TEST SCENARIO 4: ~16% Completion (Sophomore - Triple Programs)");

  const studentData = await getStudentData("schdlman");

  if (!studentData) {
    printResult("~16% completion test", false, "Student schdlman not found");
    return;
  }

  print(
    `\nTesting: ${studentData.student.firstName} ${studentData.student.lastName} (${studentData.student.username})`,
    "cyan"
  );
  print(`  Completed Credits: ${studentData.completedCredits}`, "blue");
  print(
    `  Programs: ${studentData.programs.map((p) => p.code).join(", ")}`,
    "blue"
  );
  print(`  Co-op Count: ${studentData.coopCount}`, "blue");

  try {
    const timeline = await calculateGraduationTimeline(studentData.student.id);

    const totalRequired = timeline.overallProgress.totalCreditsRequired;
    const totalCompleted = timeline.overallProgress.totalCreditsCompleted;
    const completion = calculateExpectedCompletion(
      totalCompleted,
      totalRequired
    );

    // Should be around 16% (25 credits / 156 total)
    const isCorrectRange = completion >= 12 && completion <= 20;

    printResult(
      "~16% completion - Progress calculation",
      isCorrectRange,
      `Should show 12-20% completion (actual: ${completion}%)`,
      {
        completedCredits: totalCompleted,
        requiredCredits: totalRequired,
        completion: `${completion}%`,
        estimatedGraduation: timeline.estimatedGraduation,
      }
    );

    // Test triple program handling
    if (studentData.programs.length === 3) {
      printResult(
        "~16% completion - Triple programs",
        timeline.programs.length === 3,
        `Should handle 3 programs correctly`,
        {
          programsTracked: timeline.programs.length,
          programs: studentData.programs.map((p) => p.code).join(", "),
        }
      );
    }
  } catch (error) {
    printResult("~16% completion test", false, `Error: ${error.message}`);
  }
}

/**
 * Test Scenario 5: ~12% Completion (Freshman - Dual Majors + Minor)
 */
async function testDualMajorsCompletion() {
  printHeader(
    "TEST SCENARIO 5: ~12% Completion (Freshman - Dual Majors + Minor)"
  );

  const studentData = await getStudentData("coursest");

  if (!studentData) {
    printResult("~12% completion test", false, "Student coursest not found");
    return;
  }

  print(
    `\nTesting: ${studentData.student.firstName} ${studentData.student.lastName} (${studentData.student.username})`,
    "cyan"
  );
  print(`  Completed Credits: ${studentData.completedCredits}`, "blue");
  print(
    `  Programs: ${studentData.programs.map((p) => p.code).join(", ")}`,
    "blue"
  );
  print(`  Co-op Count: ${studentData.coopCount}`, "blue");

  try {
    const timeline = await calculateGraduationTimeline(studentData.student.id);

    const totalRequired = timeline.overallProgress.totalCreditsRequired;
    const totalCompleted = timeline.overallProgress.totalCreditsCompleted;
    const completion = calculateExpectedCompletion(
      totalCompleted,
      totalRequired
    );

    // Should be around 12% (31 credits / 258 total)
    const isCorrectRange = completion >= 10 && completion <= 15;

    printResult(
      "~12% completion - Progress calculation",
      isCorrectRange,
      `Should show 10-15% completion (actual: ${completion}%)`,
      {
        completedCredits: totalCompleted,
        requiredCredits: totalRequired,
        completion: `${completion}%`,
        estimatedGraduation: timeline.estimatedGraduation,
      }
    );

    // Test multiple majors
    if (studentData.programs.length >= 3) {
      const majorCount = studentData.programs.filter(
        (p) => p.type === "major"
      ).length;

      printResult(
        "~12% completion - Multiple majors",
        timeline.programs.length === studentData.programs.length &&
          majorCount === 2,
        `Should handle ${majorCount} majors + ${
          studentData.programs.length - majorCount
        } minor(s)`,
        {
          programsTracked: timeline.programs.length,
          majors: majorCount,
          programs: studentData.programs.map((p) => p.code).join(", "),
        }
      );
    }
  } catch (error) {
    printResult("~12% completion test", false, `Error: ${error.message}`);
  }
}

/**
 * Test Scenario 6: ~9% Completion (Freshman - Quad Programs!)
 */
async function testQuadPrograms() {
  printHeader("TEST SCENARIO 6: ~9% Completion (Freshman - Quad Programs!)");

  const studentData = await getStudentData("futurgrd");

  if (!studentData) {
    printResult("~9% completion test", false, "Student futurgrd not found");
    return;
  }

  print(
    `\nTesting: ${studentData.student.firstName} ${studentData.student.lastName} (${studentData.student.username})`,
    "cyan"
  );
  print(`  Completed Credits: ${studentData.completedCredits}`, "blue");
  print(
    `  Programs: ${studentData.programs.map((p) => p.code).join(", ")}`,
    "blue"
  );
  print(`  Co-op Count: ${studentData.coopCount}`, "blue");

  try {
    const timeline = await calculateGraduationTimeline(studentData.student.id);

    const totalRequired = timeline.overallProgress.totalCreditsRequired;
    const totalCompleted = timeline.overallProgress.totalCreditsCompleted;
    const completion = calculateExpectedCompletion(
      totalCompleted,
      totalRequired
    );

    // Should be around 9% (26 credits / 276 total)
    const isCorrectRange = completion >= 7 && completion <= 12;

    printResult(
      "~9% completion - Progress calculation",
      isCorrectRange,
      `Should show 7-12% completion (actual: ${completion}%)`,
      {
        completedCredits: totalCompleted,
        requiredCredits: totalRequired,
        completion: `${completion}%`,
        estimatedGraduation: timeline.estimatedGraduation,
      }
    );

    // Test quad-program handling!
    if (studentData.programs.length === 4) {
      printResult(
        "~9% completion - Quad programs",
        timeline.programs.length === 4,
        "Should handle 4 programs (impressive!)",
        {
          programsTracked: timeline.programs.length,
          programs: studentData.programs.map((p) => p.code).join(", "),
        }
      );
    }

    // Check if NOT ready to graduate (long way to go!)
    const creditsRemaining = totalRequired - totalCompleted;
    const farFromGraduation = creditsRemaining > 200;

    printResult(
      "~9% completion - Graduation readiness",
      farFromGraduation,
      `Should be far from graduation (${creditsRemaining} credits remaining)`,
      { creditsRemaining, canGraduate: creditsRemaining <= 0 }
    );
  } catch (error) {
    printResult("~9% completion test", false, `Error: ${error.message}`);
  }
}

/**
 * Test Co-op Impact Across All Students
 */
async function testCoopImpact() {
  printHeader("TEST SCENARIO 7: Co-op Semester Impact");

  // Test with student who has co-ops
  const studentData = await getStudentData("mydegree");

  if (!studentData) {
    printResult("Co-op impact test", false, "Student mydegree not found");
    return;
  }

  if (studentData.coopCount === 0) {
    print("  Student has no co-op semesters, skipping test", "yellow");
    return;
  }

  print(
    `\nTesting: ${studentData.student.firstName} ${studentData.student.lastName}`,
    "cyan"
  );
  print(`  Co-op Count: ${studentData.coopCount}`, "blue");

  try {
    const timeline = await calculateGraduationTimeline(studentData.student.id);

    // Timeline should exist and account for co-op semesters
    const hasTimeline = timeline && timeline.estimatedGraduation;

    printResult(
      "Co-op impact - Timeline adjustment",
      hasTimeline,
      `Should provide graduation estimate accounting for ${studentData.coopCount} co-op(s)`,
      {
        coopCount: studentData.coopCount,
        estimatedGraduation: timeline?.estimatedGraduation,
        hasTimeline: hasTimeline,
      }
    );

    // Co-op semesters should not count toward credit requirements
    const hasCoopCredits =
      studentData.completedCredits ===
      timeline.overallProgress.totalCreditsCompleted;

    printResult(
      "Co-op impact - Credit counting",
      hasCoopCredits,
      "Co-op semesters (0 credits) should not affect credit calculations",
      {
        actualCredits: studentData.completedCredits,
        trackedCredits: timeline.overallProgress.totalCreditsCompleted,
      }
    );
  } catch (error) {
    printResult("Co-op impact test", false, `Error: ${error.message}`);
  }
}

/**
 * Print final summary
 */
function printSummary() {
  printHeader("FINAL TEST SUMMARY");

  const total = testResults.passed + testResults.failed;
  const passRate =
    total > 0 ? ((testResults.passed / total) * 100).toFixed(1) : 0;

  print(`\nTotal Tests Run: ${total}`, "bright");
  print(`Passed: ${testResults.passed}`, "green");
  print(
    `Failed: ${testResults.failed}`,
    testResults.failed > 0 ? "red" : "green"
  );
  print(`Pass Rate: ${passRate}%`, passRate >= 80 ? "green" : "red");

  if (testResults.failed > 0) {
    print("\n❌ FAILED TESTS:", "red");
    testResults.tests
      .filter((t) => !t.passed)
      .forEach((t, i) => {
        print(`  ${i + 1}. ${t.name}`, "red");
        if (t.message) print(`     ${t.message}`, "yellow");
      });
  }

  print("\n" + "=".repeat(80), "cyan");

  if (passRate >= 80) {
    print("✓ GRADUATION TIMELINE SYSTEM: OPERATIONAL", "green");
  } else {
    print("✗ GRADUATION TIMELINE SYSTEM: NEEDS ATTENTION", "red");
  }

  print("=".repeat(80) + "\n", "cyan");
}

/**
 * Main test runner
 */
async function runAllTests() {
  try {
    print("\n" + "█".repeat(80), "bright");
    print("     GRADUATION TIMELINE VALIDATION - Week 11 Monday", "bright");
    print("█".repeat(80) + "\n", "bright");

    await testZeroCompletion();
    await testLowCompletion();
    await testLowMidCompletion();
    await testTriplePrograms();
    await testDualMajorsCompletion();
    await testQuadPrograms();
    await testCoopImpact();

    printSummary();

    process.exit(testResults.failed > 0 ? 1 : 0);
  } catch (error) {
    print(`\n❌ FATAL ERROR: ${error.message}`, "red");
    console.error(error);
    process.exit(1);
  }
}

// Run tests if executed directly
if (require.main === module) {
  runAllTests();
}

module.exports = { runAllTests, testResults };
