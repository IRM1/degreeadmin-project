const sequelize = require("../config/database");

async function checkConstraints() {
  try {
    console.log("🔍 Checking table constraints...");

    // Check constraints on user_programs table
    const [constraints] = await sequelize.query(`
      SELECT 
        tc.constraint_name,
        tc.constraint_type,
        cc.check_clause
      FROM information_schema.table_constraints tc
      LEFT JOIN information_schema.check_constraints cc 
        ON tc.constraint_name = cc.constraint_name
      WHERE tc.table_name = 'user_programs'
      ORDER BY tc.constraint_type, tc.constraint_name;
    `);

    console.log("\nuser_programs table constraints:");
    constraints.forEach((constraint) => {
      console.log(
        `  - ${constraint.constraint_name} (${constraint.constraint_type})`
      );
      if (constraint.check_clause) {
        console.log(`    Check: ${constraint.check_clause}`);
      }
    });

    // Also check what values might be valid by looking at the model definition
    console.log(
      "\nLet me also check if there are any existing user_programs records to see valid status values..."
    );

    const [existing] = await sequelize.query(`
      SELECT DISTINCT status FROM user_programs;
    `);

    if (existing.length > 0) {
      console.log("Existing status values:");
      existing.forEach((row) => console.log(`  - "${row.status}"`));
    } else {
      console.log("No existing user_programs records found");
    }
  } catch (error) {
    console.error("❌ Constraint check failed:", error.message);
  } finally {
    await sequelize.close();
  }
}

checkConstraints();
