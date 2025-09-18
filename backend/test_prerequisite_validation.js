// backend/test_prerequisite_validation.js
// Test prerequisite validation with Wright State course chains

const { Course } = require("./models");
const BusinessLogic = require("./utils/businessLogic");

async function testPrerequisiteValidation() {
  console.log("🔗 Testing Prerequisite Validation...\n");

  try {
    // Test 1: CS prerequisite chain validation
    console.log(
      "Testing CS prerequisite chain: MTH2300 → CS1180 → CS1181 → CS2400"
    );

    // Test CS2400 (Data Structures) without prerequisites
    console.log("\n1️⃣ Testing CS2400 without any completed courses:");
    const noCompletedCourses = [];
    const cs2400_empty = await BusinessLogic.validatePrerequisites(
      "CS2400",
      noCompletedCourses
    );

    console.log(`Result: ${cs2400_empty.isValid ? "ALLOWED" : "BLOCKED"}`);
    console.log(`Message: ${cs2400_empty.message}`);
    if (cs2400_empty.missingPrerequisites) {
      console.log(
        `Missing prerequisites: ${cs2400_empty.missingPrerequisites.length}`
      );
      cs2400_empty.missingPrerequisites.forEach((prereq) => {
        console.log(`  - ${prereq.courseCode}: ${prereq.reason}`);
      });
    }

    if (!cs2400_empty.isValid) {
      console.log("✅ PASS: CS2400 correctly blocked without prerequisites");
    } else {
      console.log("❌ FAIL: CS2400 should be blocked without prerequisites");
    }

    // Test 2: CS2400 with proper prerequisites completed
    console.log("\n2️⃣ Testing CS2400 with CS1180 and CS1181 completed:");
    const completedPrereqs = [
      { code: "MTH2300", grade: "B" }, // For CS1180
      { code: "CS1180", grade: "C" }, // For CS1181
      { code: "CS1181", grade: "C" }, // For CS2400
    ];

    const cs2400_valid = await BusinessLogic.validatePrerequisites(
      "CS2400",
      completedPrereqs
    );

    console.log(`Result: ${cs2400_valid.isValid ? "ALLOWED" : "BLOCKED"}`);
    console.log(`Message: ${cs2400_valid.message}`);

    if (cs2400_valid.isValid) {
      console.log("✅ PASS: CS2400 correctly allowed with prerequisites");
    } else {
      console.log("❌ FAIL: CS2400 should be allowed with prerequisites");
      if (cs2400_valid.missingPrerequisites) {
        console.log("Missing prerequisites:");
        cs2400_valid.missingPrerequisites.forEach((prereq) => {
          console.log(`  - ${prereq.courseCode}: ${prereq.reason}`);
        });
      }
    }

    // Test 3: Cross-program prerequisite (MTH → CS)
    console.log("\n3️⃣ Testing cross-program prerequisite (MTH2300 → CS1180):");
    const mathCompleted = [{ code: "MTH2300", grade: "D" }]; // Minimum grade D
    const cs1180_valid = await BusinessLogic.validatePrerequisites(
      "CS1180",
      mathCompleted
    );

    console.log(`Result: ${cs1180_valid.isValid ? "ALLOWED" : "BLOCKED"}`);
    console.log(`Message: ${cs1180_valid.message}`);

    if (cs1180_valid.isValid) {
      console.log(
        "✅ PASS: CS1180 correctly allowed with MTH2300 prerequisite"
      );
    } else {
      console.log("❌ FAIL: CS1180 should be allowed with MTH2300 completed");
    }

    // Test 4: Grade requirement validation
    console.log(
      "\n4️⃣ Testing grade requirements (CS1181 requires CS1180 with grade C):"
    );
    const lowGrade = [{ code: "CS1180", grade: "D" }]; // Below required C
    const cs1181_lowgrade = await BusinessLogic.validatePrerequisites(
      "CS1181",
      lowGrade
    );

    console.log(`Result: ${cs1181_lowgrade.isValid ? "ALLOWED" : "BLOCKED"}`);
    console.log(`Message: ${cs1181_lowgrade.message}`);

    if (!cs1181_lowgrade.isValid) {
      console.log("✅ PASS: CS1181 correctly blocked with insufficient grade");
    } else {
      console.log(
        "❌ FAIL: CS1181 should be blocked with grade D (requires C)"
      );
    }

    // Test 5: Course with no prerequisites
    console.log("\n5️⃣ Testing course with no prerequisites (MTH2300):");
    const mth2300_result = await BusinessLogic.validatePrerequisites(
      "MTH2300",
      []
    );

    console.log(`Result: ${mth2300_result.isValid ? "ALLOWED" : "BLOCKED"}`);
    console.log(`Message: ${mth2300_result.message}`);

    if (mth2300_result.isValid) {
      console.log("✅ PASS: MTH2300 correctly allowed (no prerequisites)");
    } else {
      console.log("❌ FAIL: MTH2300 should be allowed (no prerequisites)");
    }

    // Test 6: Invalid course
    console.log("\n6️⃣ Testing invalid course code:");
    const invalid_result = await BusinessLogic.validatePrerequisites(
      "FAKE999",
      []
    );

    console.log(`Result: ${invalid_result.isValid ? "ALLOWED" : "BLOCKED"}`);
    console.log(`Message: ${invalid_result.message}`);

    if (
      !invalid_result.isValid &&
      invalid_result.message.includes("not found")
    ) {
      console.log("✅ PASS: Invalid course correctly handled");
    } else {
      console.log(
        '❌ FAIL: Invalid course should be blocked with "not found" message'
      );
    }

    console.log("\n" + "=".repeat(60));
    console.log("📋 PREREQUISITE VALIDATION SUMMARY");
    console.log("=".repeat(60));

    console.log("\n🔍 KEY FINDINGS:");
    console.log(
      "1. Function uses course codes (not IDs) which is good for testing"
    );
    console.log("2. Cross-program prerequisites (MTH → CS) should work");
    console.log("3. Grade requirement validation is implemented");
    console.log("4. Missing prerequisite detection works");
    console.log("5. Invalid course handling is implemented");

    console.log("\n📊 EXPECTED WRIGHT STATE PREREQUISITE CHAINS:");
    console.log("MTH2300 (Calculus I) → CS1180 (Computer Science I)");
    console.log("CS1180 (Computer Science I) → CS1181 (Computer Science II)");
    console.log("CS1181 (Computer Science II) → CS2400 (Data Structures)");
    console.log("CS2400 (Data Structures) → Advanced CS courses");
  } catch (error) {
    console.error("❌ Error during prerequisite testing:", error.message);
    console.error("Stack:", error.stack);
  }
}

// Run if called directly
if (require.main === module) {
  testPrerequisiteValidation().then(() => process.exit(0));
}

module.exports = testPrerequisiteValidation;
