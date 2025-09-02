const sequelize = require("./config/database");

async function createTablesSimple() {
  try {
    console.log("Creating tables without foreign key constraints...");

    // Create each table individually without associations
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(8) UNIQUE NOT NULL,
        password VARCHAR(12) NOT NULL,
        role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'faculty', 'admin')),
        "firstName" VARCHAR(255) NOT NULL,
        "lastName" VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        "advisorId" INTEGER,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS programs (
        id SERIAL PRIMARY KEY,
        code VARCHAR(20) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        type VARCHAR(10) NOT NULL CHECK (type IN ('major', 'minor')),
        "totalCredits" INTEGER NOT NULL,
        description TEXT,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS courses (
        id SERIAL PRIMARY KEY,
        code VARCHAR(20) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        credits INTEGER NOT NULL,
        description TEXT,
        "programId" INTEGER NOT NULL,
        "semesterOffered" JSONB DEFAULT '["fall", "spring"]',
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS prerequisites (
        id SERIAL PRIMARY KEY,
        "courseId" INTEGER NOT NULL,
        "prerequisiteId" INTEGER NOT NULL,
        "minimumGrade" VARCHAR(2) DEFAULT 'D' CHECK ("minimumGrade" IN ('D', 'C', 'B', 'A')),
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE("courseId", "prerequisiteId")
      );
    `);

    console.log("✅ Basic tables created successfully");

    // List tables
    const result = await sequelize.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `);

    console.log("Tables created:");
    result[0].forEach((row) => console.log(`  - ${row.table_name}`));

    await sequelize.close();
  } catch (error) {
    console.error("❌ Table creation failed:", error.message);
  }
}

createTablesSimple();
