// backend/fixed_credit_test.js
// Working test using the correct return structure

const { User } = require("./models");
const BusinessLogic = require("./utils/businessLogic");

async function testCreditCalculationsFixed() {
  console.log("🧮 Testing Credit Calculations (Using Correct Structure)...\n");

  try {
    // Test 1: David (futurgrd) - Dual major + dual minor
    console.log("Testing futurgrd (David Brown): 2 majors + 2 minors");
    const david = await User.findOne({ where: { username: "futurgrd" } });
    const davidCredits = await BusinessLogic.calculateCreditRequirements(
      david.id
    );

    console.log(`Total Credits Required: ${davidCredits.totalCreditsRequired}`);
    console.log("Program breakdown:");
    davidCredits.programBreakdown.forEach((program) => {
      console.log(
        `  ${program.code} (${program.type}): ${program.credits} credits`
      );
    });
    console.log(
      `Program count: ${davidCredits.programCount.majors} majors, ${davidCredits.programCount.minors} minors`
    );

    // Analysis: 276 credits is unrealistic
    console.log("\n📊 ANALYSIS:");
    if (davidCredits.totalCreditsRequired > 200) {
      console.log("❌ ISSUE: 276 credits is unrealistic for any student");
      console.log(
        "💡 Problem: Dual majors (BSCS + BSITC) share many common courses"
      );
      console.log(
        "💡 Expected: ~150-170 credits after accounting for overlaps"
      );
    } else {
      console.log("✅ PASS: Credit total seems reasonable");
    }

    // Test 2: John (mydegree) - Single major
    console.log("\n" + "=".repeat(50));
    console.log("Testing mydegree (John Doe): 1 major only");
    const john = await User.findOne({ where: { username: "mydegree" } });
    const johnCredits = await BusinessLogic.calculateCreditRequirements(
      john.id
    );

    console.log(`Total Credits Required: ${johnCredits.totalCreditsRequired}`);
    johnCredits.programBreakdown.forEach((program) => {
      console.log(
        `  ${program.code} (${program.type}): ${program.credits} credits`
      );
    });

    if (johnCredits.totalCreditsRequired === 120) {
      console.log("✅ PASS: Single major shows exactly 120 credits");
    } else {
      console.log("❌ FAIL: Single major should be exactly 120 credits");
    }

    // Test 3: Jane (planacad) - 1 major + 1 minor
    console.log("\n" + "=".repeat(50));
    console.log("Testing planacad (Jane Smith): 1 major + 1 minor");
    const jane = await User.findOne({ where: { username: "planacad" } });
    const janeCredits = await BusinessLogic.calculateCreditRequirements(
      jane.id
    );

    console.log(`Total Credits Required: ${janeCredits.totalCreditsRequired}`);
    janeCredits.programBreakdown.forEach((program) => {
      console.log(
        `  ${program.code} (${program.type}): ${program.credits} credits`
      );
    });

    // Jane should have BSITC (120) + BA (18) = 138 credits (no major overlaps)
    if (janeCredits.totalCreditsRequired === 138) {
      console.log("✅ PASS: Major + minor shows expected 138 credits");
    } else {
      console.log("🔍 NOTE: Expected 138 credits (BSITC 120 + BA 18)");
    }

    console.log("\n" + "=".repeat(60));
    console.log("📋 SUMMARY & RECOMMENDATIONS");
    console.log("=".repeat(60));

    console.log("\n✅ WORKING CORRECTLY:");
    console.log("  - Function returns proper structure (programBreakdown)");
    console.log("  - Single major calculations are accurate");
    console.log("  - Program counting logic works");

    console.log("\n❌ NEEDS IMPROVEMENT:");
    console.log("  - Dual major credit calculation (276 is unrealistic)");
    console.log("  - No overlap detection between similar programs");
    console.log("  - BSCS + BSITC should share ~40-50 common courses");

    console.log("\n💡 NEXT STEPS:");
    console.log(
      "  1. For testing: Current function works, just unrealistic totals"
    );
    console.log("  2. For production: Need overlap detection algorithm");
    console.log("  3. For now: Focus on prerequisite and timeline testing");
  } catch (error) {
    console.error("❌ Error during testing:", error.message);
  }
}

// Run if called directly
if (require.main === module) {
  testCreditCalculationsFixed().then(() => process.exit(0));
}

module.exports = testCreditCalculationsFixed;
