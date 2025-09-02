const sequelize = require("./config/database");

async function addRemainingTables() {
  try {
    console.log("Adding remaining tables...");

    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS user_programs (
        id SERIAL PRIMARY KEY,
        "userId" INTEGER NOT NULL,
        "programId" INTEGER NOT NULL,
        status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'denied')),
        "enrollmentDate" TIMESTAMPTZ,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE("userId", "programId")
      );
    `);

    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS schedules (
        id SERIAL PRIMARY KEY,
        "studentId" INTEGER NOT NULL,
        "courseId" INTEGER NOT NULL,
        semester VARCHAR(10) NOT NULL CHECK (semester IN ('fall', 'spring', 'summer')),
        year INTEGER NOT NULL,
        status VARCHAR(20) DEFAULT 'planned' CHECK (status IN ('planned', 'enrolled', 'completed', 'dropped')),
        grade VARCHAR(2) CHECK (grade IN ('A', 'B', 'C', 'D', 'F', 'W', 'I')),
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE("studentId", "courseId", semester, year)
      );
    `);

    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS approvals (
        id SERIAL PRIMARY KEY,
        "studentId" INTEGER NOT NULL,
        "facultyId" INTEGER NOT NULL,
        type VARCHAR(30) NOT NULL CHECK (type IN ('program_change', 'coop_request', 'schedule_amendment')),
        status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'denied')),
        "requestData" JSONB NOT NULL,
        comments TEXT,
        "reviewedAt" TIMESTAMPTZ,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        "userId" INTEGER NOT NULL,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        type VARCHAR(20) NOT NULL CHECK (type IN ('approval', 'conflict', 'reminder', 'system')),
        "isRead" BOOLEAN DEFAULT FALSE,
        "relatedId" INTEGER,
        "relatedType" VARCHAR(50),
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    console.log("✅ All tables created successfully");

    // List all tables
    const result = await sequelize.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `);

    console.log("All tables:");
    result[0].forEach((row) => console.log(`  - ${row.table_name}`));

    await sequelize.close();
  } catch (error) {
    console.error("❌ Failed to add remaining tables:", error.message);
  }
}

addRemainingTables();
