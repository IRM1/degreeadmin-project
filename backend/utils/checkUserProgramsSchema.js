const { Sequelize } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.DB_NAME || "degreeadmin1",
  process.env.DB_USER || "postgres",
  process.env.DB_PASSWORD || "",
  {
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 5432,
    dialect: "postgresql",
    logging: false,
  }
);

async function checkSchema() {
  try {
    console.log("Checking user_programs table schema...\n");

    const [columns] = await sequelize.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'user_programs' 
      ORDER BY ordinal_position;
    `);

    console.log("user_programs table columns:");
    columns.forEach((col) => {
      console.log(
        `  ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`
      );
    });

    console.log("\nSample data:");
    const [sampleData] = await sequelize.query(`
      SELECT * FROM user_programs LIMIT 3;
    `);

    if (sampleData.length > 0) {
      console.log("Sample row:", sampleData[0]);
    } else {
      console.log("No data in user_programs table");
    }

    await sequelize.close();
  } catch (error) {
    console.error("Error checking schema:", error.message);
    await sequelize.close();
  }
}

checkSchema();
