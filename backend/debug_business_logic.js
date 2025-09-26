// backend/debug_business_logic.js
// Debug the exact return structure of calculateCreditRequirements

const { User } = require("./models");
const BusinessLogic = require("./utils/businessLogic");

async function debugBusinessLogic() {
  console.log("🔍 Debugging BusinessLogic.calculateCreditRequirements...\n");

  try {
    // Test with David (futurgrd)
    const david = await User.findOne({ where: { username: "futurgrd" } });
    console.log(`Found user: ${david.username} (ID: ${david.id})`);

    // Call the function and catch any errors
    let result;
    try {
      result = await BusinessLogic.calculateCreditRequirements(david.id);
      console.log("\n✅ Function executed successfully");
    } catch (error) {
      console.log("\n❌ Function threw error:", error.message);
      return;
    }

    // Examine the exact structure returned
    console.log("\n📋 Complete function result:");
    console.log(JSON.stringify(result, null, 2));

    console.log("\n🔍 Result analysis:");
    console.log(`Type: ${typeof result}`);
    console.log(`Is object: ${typeof result === "object" && result !== null}`);

    if (result) {
      console.log("\nTop-level properties:");
      Object.keys(result).forEach((key) => {
        const value = result[key];
        console.log(
          `  ${key}: ${typeof value} ${
            Array.isArray(value) ? `(array, length: ${value.length})` : ""
          }`
        );
      });

      // Check for the expected properties
      const expectedProps = [
        "totalCreditsRequired",
        "programRequirements",
        "programBreakdown",
      ];
      console.log("\nExpected property check:");
      expectedProps.forEach((prop) => {
        const exists = result.hasOwnProperty(prop);
        console.log(`  ${prop}: ${exists ? "✅" : "❌"}`);
      });
    }

    // Test with a simpler user
    console.log("\n" + "=".repeat(50));
    console.log("Testing with simpler user (mydegree)...");

    const john = await User.findOne({ where: { username: "mydegree" } });
    const johnResult = await BusinessLogic.calculateCreditRequirements(john.id);

    console.log("\n📋 John (mydegree) result:");
    console.log(JSON.stringify(johnResult, null, 2));
  } catch (error) {
    console.error("❌ Debug error:", error.message);
    console.error("Stack:", error.stack);
  }
}

// Run if called directly
if (require.main === module) {
  debugBusinessLogic().then(() => process.exit(0));
}

module.exports = debugBusinessLogic;
