const { sequelize } = require("./models");

async function syncDatabase() {
  try {
    console.log("Starting database synchronization...");

    // This will create all tables
    await sequelize.sync({ force: false }); // Set to true to drop and recreate tables

    console.log("✅ Database synchronized successfully");
    console.log("Tables created:");

    // List all tables
    const queryInterface = sequelize.getQueryInterface();
    const tables = await queryInterface.showAllTables();
    tables.forEach((table) => console.log(`  - ${table}`));

    await sequelize.close();
  } catch (error) {
    console.error("❌ Database synchronization failed:", error);
  }
}

syncDatabase();
