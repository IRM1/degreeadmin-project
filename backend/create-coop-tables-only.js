/**
 * Create only Co-op Request System tables
 * Creates only the new coop_requests and coop_semesters tables
 */

const sequelize = require('./config/database');

async function createCoopTablesOnly() {
  try {
    console.log('🗄️  Creating Co-op Request System tables...');

    // Create coop_requests table
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS coop_requests (
        id SERIAL PRIMARY KEY,
        "studentId" INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        "requestedSemesters" JSONB NOT NULL,
        "coopType" VARCHAR(50) DEFAULT 'industry' CHECK ("coopType" IN ('academic', 'industry', 'research', 'government')),
        duration VARCHAR(50) DEFAULT 'full' CHECK (duration IN ('full', 'part-time', 'summer-only')),
        "companyName" VARCHAR(255),
        position VARCHAR(255),
        location VARCHAR(255),
        justification TEXT NOT NULL,
        "careerGoals" TEXT,
        "academicImpact" JSONB,
        prerequisites JSONB,
        "alternativeSchedule" JSONB,
        status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'under-review', 'approved', 'denied', 'withdrawn')),
        priority VARCHAR(50) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
        "reviewerId" INTEGER REFERENCES users(id),
        "reviewNotes" TEXT,
        "approvedAt" TIMESTAMP WITH TIME ZONE,
        "submittedAt" TIMESTAMP WITH TIME ZONE,
        "dueDate" TIMESTAMP WITH TIME ZONE,
        "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    console.log('✅ Created coop_requests table');

    // Create coop_semesters table
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS coop_semesters (
        id SERIAL PRIMARY KEY,
        "studentId" INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        "coopRequestId" INTEGER NOT NULL REFERENCES coop_requests(id) ON DELETE CASCADE,
        semester VARCHAR(50) NOT NULL CHECK (semester IN ('fall', 'spring', 'summer')),
        year INTEGER NOT NULL,
        duration VARCHAR(50) DEFAULT 'full' CHECK (duration IN ('full', 'part-time', 'summer-only')),
        "companyName" VARCHAR(255),
        position VARCHAR(255),
        location VARCHAR(255),
        supervisor VARCHAR(255),
        "supervisorEmail" VARCHAR(255),
        credits INTEGER DEFAULT 0,
        grade VARCHAR(10) CHECK (grade IN ('A', 'B', 'C', 'D', 'F', 'P', 'NP', 'I', 'W')),
        status VARCHAR(50) DEFAULT 'planned' CHECK (status IN ('planned', 'active', 'completed', 'cancelled')),
        "startDate" DATE,
        "endDate" DATE,
        "evaluationSubmitted" BOOLEAN DEFAULT FALSE,
        "finalReport" TEXT,
        "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    console.log('✅ Created coop_semesters table');

    // Create indexes
    await sequelize.query(`
      CREATE INDEX IF NOT EXISTS idx_coop_requests_student ON coop_requests("studentId");
      CREATE INDEX IF NOT EXISTS idx_coop_requests_status ON coop_requests(status);
      CREATE INDEX IF NOT EXISTS idx_coop_requests_reviewer ON coop_requests("reviewerId");
      CREATE INDEX IF NOT EXISTS idx_coop_requests_submitted ON coop_requests("submittedAt");

      CREATE INDEX IF NOT EXISTS idx_coop_semesters_student ON coop_semesters("studentId");
      CREATE INDEX IF NOT EXISTS idx_coop_semesters_request ON coop_semesters("coopRequestId");
      CREATE INDEX IF NOT EXISTS idx_coop_semesters_semester_year ON coop_semesters(semester, year);
      CREATE INDEX IF NOT EXISTS idx_coop_semesters_status ON coop_semesters(status);
    `);

    console.log('✅ Created indexes');

    // Verify tables exist
    const [tablesResult] = await sequelize.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      AND table_name IN ('coop_requests', 'coop_semesters')
      ORDER BY table_name;
    `);

    console.log('📋 Created tables:', tablesResult.map(row => row.table_name));

    console.log('🎉 Co-op Request System tables created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Failed to create co-op tables:', error);
    process.exit(1);
  }
}

createCoopTablesOnly();