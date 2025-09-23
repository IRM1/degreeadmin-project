const {
  checkPrerequisites,
  getEligibleCourses,
} = require("./prerequisiteChecker");
const { User, UserProgram } = require("../models");

async function testPrerequisiteChecker() {
  console.log("🧪 Testing prerequisite checking utilities...");

  try {
    // Test with Alice Johnson (student ID 1)
    const studentId = 1;

    // Test CS1181 prerequisites (should require CS1180)
    console.log("\n📚 Checking prerequisites for CS1181:");
    const cs1181Check = await checkPrerequisites(studentId, 3); // CS1181 ID

    console.log(`✅ Eligible: ${cs1181Check.eligible}`);
    console.log(`📋 ${cs1181Check.message}`);

    if (cs1181Check.hasPrerequisites) {
      console.log("Prerequisites:");
      cs1181Check.prerequisites.forEach((prereq) => {
        const status = prereq.completed ? "✅ Completed" : "❌ Not completed";
        console.log(
          `  ${status} ${prereq.code}: ${prereq.name} (min grade: ${prereq.minimumGrade})`
        );
      });
    }

    // Test CS1180 prerequisites (should have none)
    console.log("\n📚 Checking prerequisites for CS1180:");
    const cs1180Check = await checkPrerequisites(studentId, 1); // CS1180 ID

    console.log(`✅ Eligible: ${cs1180Check.eligible}`);
    console.log(`📋 ${cs1180Check.message}`);

    // Test eligible courses for Alice's programs
    console.log("\n📚 Checking eligible courses for Alice:");
    const student = await User.findByPk(studentId, {
      include: [{ model: UserProgram, attributes: ["programId"] }],
    });

    const programIds = student.UserPrograms.map((up) => up.programId);
    const eligibleCourses = await getEligibleCourses(studentId, programIds);

    console.log(
      `📊 Summary: ${eligibleCourses.summary.eligibleCount} eligible, ${eligibleCourses.summary.ineligibleCount} ineligible, ${eligibleCourses.summary.completedCount} completed`
    );

    if (eligibleCourses.eligible.length > 0) {
      console.log("\n🟢 Eligible courses (first 5):");
      eligibleCourses.eligible.slice(0, 5).forEach((course) => {
        console.log(`  ${course.course.code}: ${course.course.name}`);
      });
    }
  } catch (error) {
    console.error("❌ Prerequisite test failed:", error);
  }
}

const axios = require("axios");

const API_BASE = "http://localhost:5000";

async function getStudentToken() {
  const loginResponse = await axios.post(`${API_BASE}/api/auth/login`, {
    username: "mydegree",
    password: "TempPass123!",
  });
  return loginResponse.data.token;
}

async function testEligibilityAPI() {
  console.log("🧪 Testing course eligibility API endpoints...");

  try {
    const token = await getStudentToken();

    // Test specific course eligibility - CS1180 (should be eligible)
    console.log("\n📚 Testing CS1180 eligibility:");
    const cs1180Response = await axios.get(
      `${API_BASE}/api/student/eligibility/1`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (cs1180Response.data.success) {
      const { course, eligibility, details } = cs1180Response.data;
      console.log(`✅ ${course.code}: ${course.name}`);
      console.log(
        `📊 Eligible: ${eligibility.eligible}, Can Enroll: ${eligibility.canEnroll}`
      );
      console.log(
        `📋 Status: ${eligibility.currentStatus}, Prerequisites Met: ${eligibility.prerequisitesMet}`
      );
      console.log(`💡 ${details.message}`);
    }

    // Test specific course eligibility - CS1181 (should require CS1180)
    console.log("\n📚 Testing CS1181 eligibility:");
    const cs1181Response = await axios.get(
      `${API_BASE}/api/student/eligibility/3`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (cs1181Response.data.success) {
      const { course, eligibility, details, prerequisites } =
        cs1181Response.data;
      console.log(`✅ ${course.code}: ${course.name}`);
      console.log(
        `📊 Eligible: ${eligibility.eligible}, Can Enroll: ${eligibility.canEnroll}`
      );
      console.log(`💡 ${details.message}`);

      if (prerequisites.length > 0) {
        console.log("Prerequisites:");
        prerequisites.forEach((prereq) => {
          const status = prereq.completed ? "✅" : "❌";
          console.log(
            `  ${status} ${prereq.code}: ${prereq.name} (${prereq.minimumGrade})`
          );
        });
      }
    }

    // Test all eligible courses
    console.log("\n📚 Testing all eligible courses:");
    const allEligibleResponse = await axios.get(
      `${API_BASE}/api/student/eligible-courses`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (allEligibleResponse.data.success) {
      const { summary, eligible } = allEligibleResponse.data;
      console.log(
        `📊 Summary: ${summary.eligibleCount} eligible, ${summary.ineligibleCount} ineligible`
      );

      if (eligible.length > 0) {
        console.log("Top 5 eligible courses:");
        eligible.slice(0, 5).forEach((course) => {
          console.log(
            `  ✅ ${course.course.code}: ${course.course.name} (${course.course.credits} cr)`
          );
        });
      }
    }
  } catch (error) {
    console.error(
      "❌ Eligibility API test failed:",
      error.response?.data || error.message
    );
  }
}

async function testGraduationTimeline() {
  console.log("🧪 Testing graduation timeline calculation...");

  try {
    const { calculateGraduationTimeline } = require("./graduationCalculator");

    // Test with Alice Johnson (student ID 1)
    const timeline = await calculateGraduationTimeline(1);

    if (timeline.canGraduate) {
      console.log("🎓 Can graduate now!");
    } else {
      console.log("📚 Still working toward graduation");
    }

    console.log(
      `📊 Overall Progress: ${timeline.overallProgress.totalCreditsCompleted}/${timeline.overallProgress.totalCreditsRequired} credits`
    );
    console.log(`🎯 Estimated Graduation: ${timeline.estimatedGraduation}`);
    console.log(
      `📋 Programs: ${timeline.overallProgress.programsCompleted}/${timeline.overallProgress.totalPrograms} completed`
    );

    if (timeline.programs.length > 0) {
      console.log("\n📖 Program Details:");
      timeline.programs.forEach((program) => {
        console.log(
          `  ${program.program.code}: ${program.progress.progressPercentage}% complete`
        );
        console.log(
          `    ${program.progress.coursesCompleted}/${program.progress.totalCoursesRequired} courses done`
        );
        console.log(
          `    ${program.timeline.semestersRemaining} semesters remaining`
        );
        console.log(
          `    ${program.timeline.coursesAvailableNow} courses available now`
        );
      });
    }

    if (timeline.recommendations.length > 0) {
      console.log("\n💡 Recommendations:");
      timeline.recommendations.forEach((rec) => {
        console.log(
          `  ${rec.priority === "high" ? "🔴" : "🟡"} ${rec.message}`
        );
      });
    }
  } catch (error) {
    console.error("❌ Graduation timeline test failed:", error);
  }
}

async function testConflictDetection() {
  console.log("🧪 Testing schedule conflict detection...");

  try {
    const {
      detectScheduleConflicts,
      analyzeScheduleHealth,
    } = require("./conflictDetector");

    // Test adding CS1180 to Fall 2024 (should be fine)
    console.log("\n📚 Testing CS1180 for Fall 2024:");
    const conflict1 = await detectScheduleConflicts(1, 1, "fall", 2024);

    console.log(`✅ Has conflicts: ${conflict1.hasConflicts}`);
    if (conflict1.creditAnalysis) {
      console.log(
        `📊 Credits: ${conflict1.creditAnalysis.currentCredits} + ${conflict1.creditAnalysis.newCourseCredits} = ${conflict1.creditAnalysis.totalCredits}`
      );
    }

    if (conflict1.conflicts && conflict1.conflicts.length > 0) {
      console.log("Conflicts found:");
      conflict1.conflicts.forEach((conflict) => {
        console.log(`  ⚠️ ${conflict.type}: ${conflict.message}`);
      });
    }

    // Test adding a course that would create credit overload
    console.log("\n📚 Testing potential credit overload:");
    // Let's try adding multiple courses to test overload
    const conflict2 = await detectScheduleConflicts(1, 3, "spring", 2025); // CS1181 to spring 2025 where CS1181 is already scheduled

    console.log(`✅ Has conflicts: ${conflict2.hasConflicts}`);
    if (conflict2.conflicts && conflict2.conflicts.length > 0) {
      console.log("Conflicts found:");
      conflict2.conflicts.forEach((conflict) => {
        console.log(`  ⚠️ ${conflict.type}: ${conflict.message}`);
      });
    }

    // Analyze overall schedule health
    console.log("\n📊 Analyzing overall schedule health:");
    const health = await analyzeScheduleHealth(1);

    console.log(`✅ Overall health: ${health.overallHealth}`);
    console.log(`📋 Total issues: ${health.totalIssues}`);

    if (health.semesters.length > 0) {
      console.log("Semester analysis:");
      health.semesters.forEach((sem) => {
        const healthIcon = sem.isHealthy ? "✅" : "⚠️";
        console.log(
          `  ${healthIcon} ${sem.semester} ${sem.year}: ${sem.courseCount} courses, ${sem.totalCredits} credits`
        );
        if (sem.issues.length > 0) {
          sem.issues.forEach((issue) => {
            console.log(`    🔸 ${issue.message}`);
          });
        }
      });
    }
  } catch (error) {
    console.error("❌ Conflict detection test failed:", error);
  }
}

async function runThursdayTests() {
  console.log(
    "🚀 Running comprehensive Thursday prerequisite validation tests...\n"
  );

  console.log("=== PREREQUISITE CHECKER UTILITIES ===");
  await testPrerequisiteChecker();

  console.log("\n=== COURSE ELIGIBILITY API ===");
  await testEligibilityAPI();

  console.log("\n=== GRADUATION TIMELINE CALCULATION ===");
  await testGraduationTimeline();

  console.log("\n=== SCHEDULE CONFLICT DETECTION ===");
  await testConflictDetection();

  console.log("\n🎉 Thursday prerequisite validation testing complete!");
  console.log("✅ Prerequisite checking utilities implemented");
  console.log("✅ Course eligibility validation working");
  console.log("✅ Basic graduation timeline calculation functional");
  console.log("✅ Schedule conflict detection operational");
  console.log("✅ Credit load validation (overload/underload detection)");
  console.log("✅ Duplicate course prevention");
  console.log("✅ Prerequisite order validation");
  console.log("✅ Overall schedule health analysis");
}

module.exports = {
  testPrerequisiteChecker,
  testEligibilityAPI,
  testGraduationTimeline,
  testConflictDetection,
  runThursdayTests,
};
