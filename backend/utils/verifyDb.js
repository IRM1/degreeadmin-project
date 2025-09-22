const { Sequelize } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: "postgresql",
    logging: false, // Turn off logging for cleaner output
  }
);

async function verifySchema() {
  try {
    // Get all tables
    const [tables] = await sequelize.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `);

    console.log("Database Tables:");
    console.log("================");
    tables.forEach((table) => {
      console.log(`- ${table.table_name}`);
    });

    // Get all ENUM types
    const [enums] = await sequelize.query(`
      SELECT typname 
      FROM pg_type 
      WHERE typname LIKE 'enum_%'
      ORDER BY typname;
    `);

    console.log("\nENUM Types:");
    console.log("===========");
    enums.forEach((enumType) => {
      console.log(`- ${enumType.typname}`);
    });

    console.log("\n✅ Database schema verification complete!");
    console.log(`Connected to: ${process.env.DB_NAME}`);
  } catch (error) {
    console.error("❌ Error verifying database schema:", error);
  } finally {
    await sequelize.close();
  }
}

verifySchema();
