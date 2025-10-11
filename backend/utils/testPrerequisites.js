// backend/utils/testPrerequisites.js
/**
 * Comprehensive Prerequisite Testing Script
 * Tests all 14 prerequisite relationships with various scenarios
 *
 * Usage: node utils/testPrerequisites.js
 */

const { User, Course, Schedule, Prerequisite } = require("../models");
const {
  checkPrerequisites,
  checkGradeRequirement,
} = require("./prerequisiteChecker");

// ANSI color codes for terminal output
const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
};

// Test result tracking
const testResults = {
  passed: 0,
  failed: 0,
  warnings: 0,
  tests: [],
};

/**
 * Print colored output
 */
function print(message, color = "reset") {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

/**
 * Print test header
 */
function printHeader(title) {
  print("\n" + "=".repeat(80), "cyan");
  print(`  ${title}`, "bright");
  print("=".repeat(80), "cyan");
}

/**
 * Print test result
 */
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
 * Setup test data - ensure mydegree has required completed courses
 */
async function setupTestData() {
  printHeader("SETUP: Preparing Test Data");

  try {
    // Get mydegree user
    const student = await User.findOne({ where: { username: "mydegree" } });
    if (!student) {
      throw new Error("Test user mydegree not found");
    }
    print(`✓ Found test user: mydegree (ID: ${student.id})`, "green");

    // Get all prerequisites by querying the join table directly
    const { sequelize } = require("./database");
    const [prerequisites] = await sequelize.query(`
      SELECT 
        p."courseId",
        p."prerequisiteId",
        p."minimumGrade",
        c1.code as course_code,
        c1.name as course_name,
        c2.code as prereq_code,
        c2.name as prereq_name
      FROM prerequisites p
      JOIN courses c1 ON p."courseId" = c1.id
      JOIN courses c2 ON p."prerequisiteId" = c2.id
      ORDER BY c1.code
    `);
    print(
      `✓ Found ${prerequisites.length} prerequisite relationships`,
      "green"
    );

    // Get mydegree's completed courses
    const completedSchedules = await Schedule.findAll({
      where: { studentId: student.id, status: "completed" },
      include: [{ model: Course, attributes: ["id", "code", "name"] }],
    });
    print(
      `✓ mydegree has ${completedSchedules.length} completed courses`,
      "green"
    );

    const completedCodes = completedSchedules.map((s) => s.Course.code);
    print(`  Completed: ${completedCodes.join(", ")}`, "blue");

    return { student, prerequisites, completedSchedules };
  } catch (error) {
    print(`✗ Setup failed: ${error.message}`, "red");
    throw error;
  }
}

/**
 * Test Category 1: Simple Prerequisites (No Chains)
 */
async function testSimplePrerequisites(studentId) {
  printHeader("TEST CATEGORY 1: Simple Prerequisites");

  const tests = [
    {
      name: "CEG2410 requires CEG2400 (grade D)",
      courseCode: "CEG2410",
      prereqCode: "CEG2400",
      minGrade: "D",
      shouldPass: true, // mydegree has CEG2400 completed
    },
    {
      name: "MTH2530 requires MTH2300 (grade D)",
      courseCode: "MTH2530",
      prereqCode: "MTH2300",
      minGrade: "D",
      shouldPass: false, // mydegree doesn't have MTH2300
    },
    {
      name: "MIS3810 requires MIS3000 (grade C)",
      courseCode: "MIS3810",
      prereqCode: "MIS3000",
      minGrade: "C",
      shouldPass: false, // mydegree doesn't have MIS3000
    },
    {
      name: "MIS3820 requires MIS3000 (grade D)",
      courseCode: "MIS3820",
      prereqCode: "MIS3000",
      minGrade: "D",
      shouldPass: false, // mydegree doesn't have MIS3000
    },
    {
      name: "MIS4300 requires MIS3000 (grade D)",
      courseCode: "MIS4300",
      prereqCode: "MIS3000",
      minGrade: "D",
      shouldPass: false, // mydegree doesn't have MIS3000
    },
  ];

  for (const test of tests) {
    try {
      const course = await Course.findOne({ where: { code: test.courseCode } });
      if (!course) {
        printResult(test.name, false, `Course ${test.courseCode} not found`);
        continue;
      }

      const result = await checkPrerequisites(studentId, course.id);
      const passed = result.eligible === test.shouldPass;

      printResult(
        test.name,
        passed,
        test.shouldPass
          ? `Expected ELIGIBLE: ${result.message}`
          : `Expected INELIGIBLE: ${result.message}`,
        { eligible: result.eligible, prerequisites: result.prerequisites }
      );
    } catch (error) {
      printResult(test.name, false, `Error: ${error.message}`);
    }
  }
}

/**
 * Test Category 2: Prerequisite Chains
 */
async function testPrerequisiteChains(studentId) {
  printHeader("TEST CATEGORY 2: Prerequisite Chains");

  print(
    "\n--- Chain 1: Computer Science (CS1180 → CS1181 → CS3100 → CS3180) ---",
    "cyan"
  );

  // Test CS chain
  const csChain = [
    { code: "CS1180", name: "Computer Science I" },
    {
      code: "CS1181",
      name: "Computer Science II",
      prereq: "CS1180",
      minGrade: "C",
    },
    {
      code: "CS3100",
      name: "Data Structures",
      prereq: "CS1181",
      minGrade: "C",
    },
    {
      code: "CS3180",
      name: "Comparative Languages",
      prereq: "CS3100",
      minGrade: "C",
    },
  ];

  for (let i = 1; i < csChain.length; i++) {
    const test = csChain[i];
    const course = await Course.findOne({ where: { code: test.code } });

    if (course) {
      const result = await checkPrerequisites(studentId, course.id);
      const hasPrereq = result.prerequisites.some(
        (p) => p.code === test.prereq
      );

      printResult(
        `${test.code} requires ${test.prereq} (grade ${test.minGrade})`,
        hasPrereq,
        result.message,
        {
          eligible: result.eligible,
          unmetCount: result.unmetPrerequisites?.length || 0,
        }
      );
    }
  }

  print(
    "\n--- Chain 2: Cyber Security (CEG2350 → CEG3400 → CEG4424) ---",
    "cyan"
  );

  const cegChain = [
    { code: "CEG2350", name: "OS Concepts" },
    {
      code: "CEG3400",
      name: "Intro Cyber Security",
      prereq: "CEG2350",
      minGrade: "C",
    },
    {
      code: "CEG4424",
      name: "Security Attacks",
      prereq: "CEG3400",
      minGrade: "D",
    },
  ];

  for (let i = 1; i < cegChain.length; i++) {
    const test = cegChain[i];
    const course = await Course.findOne({ where: { code: test.code } });

    if (course) {
      const result = await checkPrerequisites(studentId, course.id);
      const hasPrereq = result.prerequisites.some(
        (p) => p.code === test.prereq
      );

      printResult(
        `${test.code} requires ${test.prereq} (grade ${test.minGrade})`,
        hasPrereq,
        result.message,
        {
          eligible: result.eligible,
          unmetCount: result.unmetPrerequisites?.length || 0,
        }
      );
    }
  }

  print(
    "\n--- Chain 3: Mathematics (MTH2300 → MTH2310 → MTH2320/MTH2330) ---",
    "cyan"
  );

  const mthChain = [
    { code: "MTH2310", name: "Calculus II", prereq: "MTH2300", minGrade: "D" },
    { code: "MTH2320", name: "Calculus III", prereq: "MTH2310", minGrade: "D" },
    {
      code: "MTH2330",
      name: "Diff Equations",
      prereq: "MTH2310",
      minGrade: "D",
    },
  ];

  for (const test of mthChain) {
    const course = await Course.findOne({ where: { code: test.code } });

    if (course) {
      const result = await checkPrerequisites(studentId, course.id);
      const hasPrereq = result.prerequisites.some(
        (p) => p.code === test.prereq
      );

      printResult(
        `${test.code} requires ${test.prereq} (grade ${test.minGrade})`,
        hasPrereq,
        result.message,
        {
          eligible: result.eligible,
          unmetCount: result.unmetPrerequisites?.length || 0,
        }
      );
    }
  }
}

/**
 * Test Category 3: Minimum Grade Requirements
 */
async function testGradeRequirements() {
  printHeader("TEST CATEGORY 3: Minimum Grade Requirements");

  const gradeTests = [
    {
      actual: "A",
      required: "C",
      shouldPass: true,
      desc: "A meets C requirement",
    },
    {
      actual: "B",
      required: "C",
      shouldPass: true,
      desc: "B meets C requirement",
    },
    {
      actual: "C",
      required: "C",
      shouldPass: true,
      desc: "C meets C requirement",
    },
    {
      actual: "D",
      required: "C",
      shouldPass: false,
      desc: "D does NOT meet C requirement",
    },
    {
      actual: "F",
      required: "C",
      shouldPass: false,
      desc: "F does NOT meet C requirement",
    },
    {
      actual: "D",
      required: "D",
      shouldPass: true,
      desc: "D meets D requirement",
    },
    {
      actual: "C",
      required: "D",
      shouldPass: true,
      desc: "C meets D requirement",
    },
    {
      actual: "F",
      required: "D",
      shouldPass: false,
      desc: "F does NOT meet D requirement",
    },
  ];

  for (const test of gradeTests) {
    const result = checkGradeRequirement(test.actual, test.required);
    const passed = result === test.shouldPass;

    printResult(
      test.desc,
      passed,
      passed
        ? "Grade check correct"
        : `Expected ${test.shouldPass}, got ${result}`,
      { actual: test.actual, required: test.required, result }
    );
  }
}

/**
 * Test Category 4: Edge Cases & Validation
 */
async function testEdgeCases(studentId) {
  printHeader("TEST CATEGORY 4: Edge Cases & Validation");

  // Test 1: Course with no prerequisites
  try {
    const courseWithNoPrereqs = await Course.findOne({
      where: { code: "CS1180" },
    });
    if (courseWithNoPrereqs) {
      const result = await checkPrerequisites(
        studentId,
        courseWithNoPrereqs.id
      );
      printResult(
        "Course with no prerequisites (CS1180)",
        result.eligible && !result.hasPrerequisites,
        result.message,
        { hasPrerequisites: result.hasPrerequisites }
      );
    }
  } catch (error) {
    printResult("Course with no prerequisites", false, error.message);
  }

  // Test 2: Non-existent course
  try {
    const result = await checkPrerequisites(studentId, 99999);
    printResult(
      "Non-existent course ID",
      result.prerequisites.length === 0,
      "Should handle gracefully",
      result
    );
  } catch (error) {
    printResult("Non-existent course ID", true, "Error handled gracefully");
  }

  // Test 3: Check actual bug - CEG4424 without CEG3400
  try {
    const ceg4424 = await Course.findOne({ where: { code: "CEG4424" } });
    const ceg3400 = await Course.findOne({ where: { code: "CEG3400" } });

    if (ceg4424 && ceg3400) {
      const result = await checkPrerequisites(studentId, ceg4424.id);

      // Check if mydegree has CEG3400 completed
      const hasPrereq = await Schedule.findOne({
        where: { studentId, courseId: ceg3400.id, status: "completed" },
      });

      // But mydegree has CEG4424 completed in their schedule!
      const hasCourse = await Schedule.findOne({
        where: { studentId, courseId: ceg4424.id, status: "completed" },
      });

      if (hasCourse && !hasPrereq) {
        printResult(
          "🔴 BUG DETECTED: CEG4424 added without prerequisite CEG3400",
          false,
          "Student has CEG4424 completed but never took CEG3400!",
          {
            eligible: result.eligible,
            hasCourse: !!hasCourse,
            hasPrereq: !!hasPrereq,
          }
        );
      } else {
        printResult(
          "CEG4424 prerequisite validation",
          true,
          "Prerequisites correctly enforced"
        );
      }
    }
  } catch (error) {
    printResult("Bug detection test", false, error.message);
  }
}

/**
 * Test Category 5: System Behavior Tests
 */
async function testSystemBehavior(studentId) {
  printHeader("TEST CATEGORY 5: System Behavior Validation");

  // Test if system correctly identifies all 14 prerequisites
  try {
    const { sequelize } = require("./database");
    const [allPrereqs] = await sequelize.query(`
      SELECT 
        c1.code as course_code,
        c1.name as course_name,
        c2.code as prereq_code,
        c2.name as prereq_name,
        p."minimumGrade"
      FROM prerequisites p
      JOIN courses c1 ON p."courseId" = c1.id
      JOIN courses c2 ON p."prerequisiteId" = c2.id
      ORDER BY c1.code
    `);

    printResult(
      "All prerequisite relationships loaded",
      allPrereqs.length === 14,
      `Found ${allPrereqs.length} of expected 14 relationships`,
      { count: allPrereqs.length, expected: 14 }
    );

    // List all prerequisites
    print("\n  All Prerequisite Relationships:", "blue");
    allPrereqs.forEach((prereq, index) => {
      print(
        `    ${index + 1}. ${prereq.course_code} requires ${
          prereq.prereq_code
        } (min grade: ${prereq.minimumGrade})`,
        "blue"
      );
    });
  } catch (error) {
    printResult("Prerequisite relationship count", false, error.message);
  }

  // Test completed courses vs prerequisites
  try {
    const completed = await Schedule.findAll({
      where: { studentId, status: "completed" },
      include: [{ model: Course, attributes: ["code"] }],
    });

    const completedCodes = completed.map((s) => s.Course.code);

    print(`\n  mydegree's completed courses (${completed.length}):`, "blue");
    completedCodes.forEach((code) => print(`    - ${code}`, "blue"));

    printResult(
      "Completed courses tracked correctly",
      completed.length > 0,
      `Found ${completed.length} completed courses`
    );
  } catch (error) {
    printResult("Completed courses tracking", false, error.message);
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
    print("✓ PREREQUISITE SYSTEM: OPERATIONAL", "green");
  } else {
    print("✗ PREREQUISITE SYSTEM: NEEDS ATTENTION", "red");
  }

  print("=".repeat(80) + "\n", "cyan");
}

/**
 * Main test runner
 */
async function runAllTests() {
  try {
    print("\n" + "█".repeat(80), "bright");
    print(
      "       PREREQUISITE VALIDATION TEST SUITE - Week 11 Wednesday",
      "bright"
    );
    print("█".repeat(80) + "\n", "bright");

    // Setup
    const { student, prerequisites, completedSchedules } =
      await setupTestData();

    // Run all test categories
    await testSimplePrerequisites(student.id);
    await testPrerequisiteChains(student.id);
    await testGradeRequirements();
    await testEdgeCases(student.id);
    await testSystemBehavior(student.id);

    // Print summary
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
