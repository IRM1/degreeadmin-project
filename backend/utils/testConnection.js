const { testConnection } = require("./database");

async function runTest() {
  console.log("Testing database connection...");
  const isConnected = await testConnection();

  if (isConnected) {
    console.log("✅ Database connection test passed!");
  } else {
    console.log("❌ Database connection test failed!");
  }

  process.exit(0);
}

runTest();
