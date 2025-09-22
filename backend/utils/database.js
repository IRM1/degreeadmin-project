const { Sequelize } = require("sequelize");
const config = require("../config/database");
require("dotenv").config();

// Get the appropriate config based on environment
const env = process.env.NODE_ENV || "development";
const dbConfig = config[env];

// Create Sequelize instance
const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    retry: {
      match: [
        /ConnectionError/,
        /ConnectionRefusedError/,
        /ConnectionTimedOutError/,
        /TimeoutError/,
        /SequelizeConnectionError/,
        /SequelizeConnectionRefusedError/,
        /SequelizeHostNotFoundError/,
        /SequelizeHostNotReachableError/,
        /SequelizeInvalidConnectionError/,
        /SequelizeConnectionTimedOutError/,
      ],
      max: 3,
    },
  }
);

// Test database connection
async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log("Database connection established successfully.");
    return true;
  } catch (error) {
    console.error("Unable to connect to database:", error.message);
    return false;
  }
}

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("\nClosing database connection...");
  await sequelize.close();
  console.log("Database connection closed.");
  process.exit(0);
});

module.exports = {
  sequelize,
  testConnection,
};
