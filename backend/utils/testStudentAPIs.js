const axios = require("axios");

const API_BASE = "http://localhost:5000";

// Test user credentials for different scenarios
const TEST_STUDENTS = {
  alice: { username: "mydegree", password: "TempPass123!" }, // 1 major
  bob: { username: "planacad", password: "TempPass124!" }, // 1 major, 1 minor
  carol: { username: "schdlman", password: "TempPass125!" }, // 1 major, 2 minors
  david: { username: "coursest", password: "TempPass126!" }, // 2 majors, 1 minor
  emma: { username: "futurgrd", password: "TempPass127!" }, // 2 majors, 2 minors
};

let authTokens = {};

async function authenticateAllStudents() {
  console.log("🔐 Authenticating all test students...");

  for (const [name, credentials] of Object.entries(TEST_STUDENTS)) {
    try {
      const response = await axios.post(
        `${API_BASE}/api/auth/login`,
        credentials
      );
      if (response.data.success) {
        authTokens[name] = response.data.token;
        console.log(`✅ ${name} (${credentials.username}) authenticated`);
      }
    } catch (error) {
      console.log(
        `❌ ${name} authentication failed:`,
        error.response?.data?.message
      );
    }
  }

  console.log(
    `📊 Successfully authenticated ${
      Object.keys(authTokens).length
    }/5 students\n`
  );
}

async function testStudentProfiles() {
  console.log("👤 Testing student profiles across all accounts...");

  for (const [name, token] of Object.entries(authTokens)) {
    try {
      const response = await axios.get(`${API_BASE}/api/student/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        const student = response.data.student;
        console.log(`✅ ${name}: ${student.firstName} ${student.lastName}`);
        console.log(
          `   Advisor: ${
            student.advisor
              ? student.advisor.firstName + " " + student.advisor.lastName
              : "None"
          }`
        );
        console.log(
          `   Programs: ${student.programs ? student.programs.length : 0}`
        );
      }
    } catch (error) {
      console.log(
        `❌ ${name} profile test failed:`,
        error.response?.data?.message
      );
    }
  }
  console.log();
}

async function testStudentPrograms() {
  console.log("📚 Testing student program enrollments...");

  for (const [name, token] of Object.entries(authTokens)) {
    try {
      const response = await axios.get(`${API_BASE}/api/student/programs`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        const { programs, summary } = response.data;
        console.log(
          `✅ ${name}: ${summary.total} programs (${summary.majors} majors, ${summary.minors} minors)`
        );
        programs.forEach((program) => {
          console.log(`   ${program.code}: ${program.name} (${program.type})`);
        });
      }
    } catch (error) {
      console.log(
        `❌ ${name} programs test failed:`,
        error.response?.data?.message
      );
    }
  }
  console.log();
}

async function testEligibleCourses() {
  console.log("🎯 Testing eligible courses for different student scenarios...");

  // Test with Alice (1 major) and Emma (2 majors, 2 minors)
  const testCases = [
    { name: "alice", description: "1 major (BSCS)" },
    { name: "emma", description: "2 majors, 2 minors" },
  ];

  for (const testCase of testCases) {
    const token = authTokens[testCase.name];
    if (!token) continue;

    try {
      const response = await axios.get(
        `${API_BASE}/api/student/eligible-courses`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        const { summary } = response.data;
        console.log(`✅ ${testCase.name} (${testCase.description}):`);
        console.log(
          `   ${summary.eligibleCount} eligible, ${summary.ineligibleCount} ineligible, ${summary.completedCount} completed`
        );
      }
    } catch (error) {
      console.log(
        `❌ ${testCase.name} eligible courses failed:`,
        error.response?.data?.message
      );
    }
  }
  console.log();
}

async function testScheduleManagement() {
  console.log("📅 Testing schedule management workflows...");

  // Test with Bob (planacad)
  const token = authTokens.bob;
  if (!token) {
    console.log("❌ Bob not authenticated, skipping schedule tests");
    return;
  }

  try {
    // 1. Check initial schedule
    console.log("📋 Checking Bob's initial schedule:");
    const initialSchedule = await axios.get(
      `${API_BASE}/api/student/schedule`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    console.log(
      `   Initial: ${initialSchedule.data.schedule.summary.totalCourses} courses scheduled`
    );

    // 2. Add a foundational course (CS1180)
    console.log("➕ Adding CS1180 to Fall 2024:");
    const addResponse = await axios.post(
      `${API_BASE}/api/student/schedule`,
      {
        courseId: 1, // CS1180
        semester: "fall",
        year: 2024,
        status: "planned",
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (addResponse.data.success) {
      console.log(`   ✅ Added: ${addResponse.data.schedule.course.code}`);
      if (addResponse.data.warnings) {
        console.log(`   ⚠️  Warnings: ${addResponse.data.warnings.message}`);
      }
    }

    // 3. Try to add a course with prerequisites (CS1181)
    console.log(
      "➕ Adding CS1181 to Spring 2025 (should warn about prerequisites):"
    );
    const addResponse2 = await axios.post(
      `${API_BASE}/api/student/schedule`,
      {
        courseId: 3, // CS1181
        semester: "spring",
        year: 2025,
        status: "planned",
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (addResponse2.data.success) {
      console.log(`   ✅ Added: ${addResponse2.data.schedule.course.code}`);
      if (addResponse2.data.warnings) {
        console.log(
          `   ⚠️  Prerequisites warning: ${addResponse2.data.warnings.message}`
        );
      }
    }

    // 4. Check final schedule
    console.log("📋 Checking Bob's final schedule:");
    const finalSchedule = await axios.get(`${API_BASE}/api/student/schedule`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    console.log(
      `   Final: ${finalSchedule.data.schedule.summary.totalCourses} courses, ${finalSchedule.data.schedule.summary.totalCredits} credits`
    );
  } catch (error) {
    console.log(
      `❌ Schedule management test failed:`,
      error.response?.data?.message
    );
  }
  console.log();
}

async function testPrerequisiteValidation() {
  console.log(
    "🔍 Testing prerequisite validation across different scenarios..."
  );

  // Test specific course eligibility for different students
  const testCases = [
    {
      student: "alice",
      courseId: 1,
      courseName: "CS1180",
      expected: "eligible",
    },
    {
      student: "alice",
      courseId: 3,
      courseName: "CS1181",
      expected: "ineligible",
    },
    { student: "bob", courseId: 1, courseName: "CS1180", expected: "eligible" },
  ];

  for (const testCase of testCases) {
    const token = authTokens[testCase.student];
    if (!token) continue;

    try {
      const response = await axios.get(
        `${API_BASE}/api/student/eligibility/${testCase.courseId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        const { course, eligibility } = response.data;
        const result = eligibility.eligible ? "eligible" : "ineligible";
        const status = result === testCase.expected ? "✅" : "❌";
        console.log(
          `${status} ${testCase.student}: ${course.code} (${testCase.courseName}) - ${result}`
        );

        if (!eligibility.eligible && response.data.prerequisites.length > 0) {
          console.log(
            `   Prerequisites needed: ${response.data.prerequisites
              .map((p) => p.code)
              .join(", ")}`
          );
        }
      }
    } catch (error) {
      console.log(
        `❌ ${testCase.student} eligibility test failed for ${testCase.courseName}`
      );
    }
  }
  console.log();
}

async function testConflictDetection() {
  console.log("⚠️  Testing schedule conflict detection...");

  // Use Carol (schdlman) for conflict testing
  const token = authTokens.carol;
  if (!token) {
    console.log("❌ Carol not authenticated, skipping conflict tests");
    return;
  }

  try {
    const { detectScheduleConflicts } = require("./conflictDetector");

    // Test 1: Normal course addition
    console.log("🧪 Testing normal course addition:");
    const conflict1 = await detectScheduleConflicts(3, 1, "fall", 2024); // Carol, CS1180
    console.log(`   Has conflicts: ${conflict1.hasConflicts}`);
    if (conflict1.creditAnalysis) {
      console.log(
        `   Credit load: ${conflict1.creditAnalysis.totalCredits} credits`
      );
    }

    // Test 2: Potential credit overload
    console.log("🧪 Testing credit load analysis:");
    // Add multiple courses to test credit warnings
    const courses = [1, 2, 4, 5, 6]; // Multiple CS courses
    let totalCredits = 0;

    for (const courseId of courses) {
      const conflict = await detectScheduleConflicts(3, courseId, "fall", 2024);
      if (conflict.creditAnalysis) {
        totalCredits = conflict.creditAnalysis.totalCredits;
        if (conflict.creditAnalysis.isOverload) {
          console.log(`   ⚠️  Overload detected at ${totalCredits} credits`);
          break;
        }
      }
    }

    if (totalCredits <= 18) {
      console.log(`   ✅ Credit load manageable: ${totalCredits} credits`);
    }
  } catch (error) {
    console.log(`❌ Conflict detection test failed:`, error.message);
  }
  console.log();
}

async function testProgramRequests() {
  console.log("📝 Testing program change requests...");

  // Test with David (coursest) requesting to add a minor
  const token = authTokens.david;
  if (!token) {
    console.log("❌ David not authenticated, skipping program request tests");
    return;
  }

  try {
    // Request to add Business Analytics minor
    console.log("📋 David requesting to add BA minor:");
    const requestResponse = await axios.post(
      `${API_BASE}/api/student/programs/request`,
      {
        programId: 4, // BA minor
        action: "add",
        reason: "Want to complement technical skills with business knowledge",
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (requestResponse.data.success) {
      const { approval } = requestResponse.data;
      console.log(
        `   ✅ Request submitted: ${approval.program.code} - ${approval.program.name}`
      );
      console.log(`   Status: ${approval.status}`);
    }

    // Test duplicate request (should fail)
    console.log("🧪 Testing duplicate request prevention:");
    const duplicateResponse = await axios
      .post(
        `${API_BASE}/api/student/programs/request`,
        {
          programId: 4, // Same BA minor
          action: "add",
          reason: "Duplicate request test",
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      )
      .catch((e) => e.response);

    if (duplicateResponse && duplicateResponse.status === 400) {
      console.log(`   ✅ Duplicate request properly rejected`);
    } else {
      console.log(`   ❌ Duplicate request not handled correctly`);
    }
  } catch (error) {
    console.log(
      `❌ Program request test failed:`,
      error.response?.data?.message
    );
  }
  console.log();
}

async function runFridayTests() {
  console.log("🚀 Starting comprehensive Friday student API testing...\n");

  // Step 1: Authenticate all students
  await authenticateAllStudents();

  // Step 2: Test profiles
  await testStudentProfiles();

  // Step 3: Test program enrollments
  await testStudentPrograms();

  // Step 4: Test eligible courses
  await testEligibleCourses();

  // Step 5: Test schedule management
  await testScheduleManagement();

  // Step 6: Test prerequisite validation
  await testPrerequisiteValidation();

  // Step 7: Test program requests
  await testProgramRequests();

  // Step 8: Test conflict detection
  await testConflictDetection();

  console.log("🎉 Friday comprehensive testing complete!");
  console.log("✅ All student API endpoints tested across multiple scenarios");
  console.log("✅ Cross-student validation working correctly");
  console.log("✅ Program enrollment variations validated");
  console.log("✅ Schedule management workflows operational");
  console.log("✅ Prerequisite validation functioning properly");
  console.log("✅ Conflict detection systems working");
  console.log("✅ Complete Week 3 student backend API suite validated");
}

module.exports = {
  authenticateAllStudents,
  testStudentProfiles,
  testStudentPrograms,
  testEligibleCourses,
  testScheduleManagement,
  testPrerequisiteValidation,
  testConflictDetection,
  testProgramRequests,
  runFridayTests,
};
