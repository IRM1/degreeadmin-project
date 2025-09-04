const sequelize = require("../config/database");

async function inspectDatabase() {
  try {
    console.log("🔍 Inspecting current database structure...");

    // Check what columns exist in each table
    const tables = [
      "users",
      "programs",
      "courses",
      "prerequisites",
      "user_programs",
      "schedules",
      "approvals",
      "notifications",
    ];

    for (const table of tables) {
      try {
        const [results] = await sequelize.query(`
          SELECT column_name, data_type, is_nullable, column_default
          FROM information_schema.columns 
          WHERE table_name = '${table}' 
          ORDER BY ordinal_position;
        `);

        console.log(`\n📋 Table: ${table}`);
        if (results.length > 0) {
          results.forEach((col) => {
            console.log(
              `  - ${col.column_name}: ${col.data_type} ${
                col.is_nullable === "NO" ? "NOT NULL" : "NULL"
              }`
            );
          });
        } else {
          console.log(`  ⚠️  Table '${table}' does not exist`);
        }
      } catch (error) {
        console.log(`  ❌ Error inspecting table '${table}': ${error.message}`);
      }
    }

    console.log("\n🔗 Checking existing indexes...");
    const [indexes] = await sequelize.query(`
      SELECT schemaname, tablename, indexname, indexdef
      FROM pg_indexes 
      WHERE schemaname = 'public'
      ORDER BY tablename, indexname;
    `);

    if (indexes.length > 0) {
      indexes.forEach((idx) => {
        console.log(`  - ${idx.tablename}.${idx.indexname}`);
      });
    } else {
      console.log("  No custom indexes found");
    }
  } catch (error) {
    console.error("❌ Database inspection failed:", error.message);
  } finally {
    await sequelize.close();
  }
}

// Run inspection
inspectDatabase();
