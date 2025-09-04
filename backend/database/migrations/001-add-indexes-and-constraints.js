const sequelize = require("../../config/database");

async function addIndexesAndConstraints() {
  try {
    console.log("🔧 Adding database indexes and constraints...");

    // Add indexes for frequently queried fields (using correct camelCase column names)
    await sequelize.query(`
      -- User lookup indexes
      CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
      CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
      CREATE INDEX IF NOT EXISTS idx_users_advisorId ON users("advisorId");
      
      -- Course lookup indexes  
      CREATE INDEX IF NOT EXISTS idx_courses_code ON courses(code);
      CREATE INDEX IF NOT EXISTS idx_courses_programId ON courses("programId");
      
      -- Prerequisite join indexes
      CREATE INDEX IF NOT EXISTS idx_prerequisites_courseId ON prerequisites("courseId");
      CREATE INDEX IF NOT EXISTS idx_prerequisites_prerequisiteId ON prerequisites("prerequisiteId");
      
      -- Schedule query indexes
      CREATE INDEX IF NOT EXISTS idx_schedules_studentId ON schedules("studentId");
      CREATE INDEX IF NOT EXISTS idx_schedules_courseId ON schedules("courseId");
      CREATE INDEX IF NOT EXISTS idx_schedules_semester_year ON schedules(semester, year);
      
      -- User program indexes
      CREATE INDEX IF NOT EXISTS idx_user_programs_userId ON user_programs("userId");
      CREATE INDEX IF NOT EXISTS idx_user_programs_programId ON user_programs("programId");
      
      -- Approval workflow indexes
      CREATE INDEX IF NOT EXISTS idx_approvals_studentId ON approvals("studentId");
      CREATE INDEX IF NOT EXISTS idx_approvals_facultyId ON approvals("facultyId");
      CREATE INDEX IF NOT EXISTS idx_approvals_status ON approvals(status);
      
      -- Notification indexes
      CREATE INDEX IF NOT EXISTS idx_notifications_userId ON notifications("userId");
      CREATE INDEX IF NOT EXISTS idx_notifications_isRead ON notifications("isRead");
    `);

    console.log("✅ Database indexes added successfully");

    // Add proper foreign key constraints (using correct camelCase column names)
    await sequelize.query(`
      -- Add foreign key constraints
      DO $$ 
      BEGIN
        -- Users advisor relationship (advisorId -> users.id)
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints 
          WHERE constraint_name = 'fk_users_advisor'
        ) THEN
          ALTER TABLE users ADD CONSTRAINT fk_users_advisor 
          FOREIGN KEY ("advisorId") REFERENCES users(id) ON DELETE SET NULL;
        END IF;

        -- Courses to programs (programId -> programs.id)
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints 
          WHERE constraint_name = 'fk_courses_program'
        ) THEN
          ALTER TABLE courses ADD CONSTRAINT fk_courses_program 
          FOREIGN KEY ("programId") REFERENCES programs(id) ON DELETE CASCADE;
        END IF;

        -- Prerequisites relationships
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints 
          WHERE constraint_name = 'fk_prerequisites_course'
        ) THEN
          ALTER TABLE prerequisites ADD CONSTRAINT fk_prerequisites_course 
          FOREIGN KEY ("courseId") REFERENCES courses(id) ON DELETE CASCADE;
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints 
          WHERE constraint_name = 'fk_prerequisites_prereq'
        ) THEN
          ALTER TABLE prerequisites ADD CONSTRAINT fk_prerequisites_prereq 
          FOREIGN KEY ("prerequisiteId") REFERENCES courses(id) ON DELETE CASCADE;
        END IF;

        -- User programs relationships
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints 
          WHERE constraint_name = 'fk_user_programs_user'
        ) THEN
          ALTER TABLE user_programs ADD CONSTRAINT fk_user_programs_user 
          FOREIGN KEY ("userId") REFERENCES users(id) ON DELETE CASCADE;
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints 
          WHERE constraint_name = 'fk_user_programs_program'
        ) THEN
          ALTER TABLE user_programs ADD CONSTRAINT fk_user_programs_program 
          FOREIGN KEY ("programId") REFERENCES programs(id) ON DELETE CASCADE;
        END IF;

        -- Schedules relationships
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints 
          WHERE constraint_name = 'fk_schedules_student'
        ) THEN
          ALTER TABLE schedules ADD CONSTRAINT fk_schedules_student 
          FOREIGN KEY ("studentId") REFERENCES users(id) ON DELETE CASCADE;
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints 
          WHERE constraint_name = 'fk_schedules_course'
        ) THEN
          ALTER TABLE schedules ADD CONSTRAINT fk_schedules_course 
          FOREIGN KEY ("courseId") REFERENCES courses(id) ON DELETE CASCADE;
        END IF;

        -- Approvals relationships
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints 
          WHERE constraint_name = 'fk_approvals_student'
        ) THEN
          ALTER TABLE approvals ADD CONSTRAINT fk_approvals_student 
          FOREIGN KEY ("studentId") REFERENCES users(id) ON DELETE CASCADE;
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints 
          WHERE constraint_name = 'fk_approvals_faculty'
        ) THEN
          ALTER TABLE approvals ADD CONSTRAINT fk_approvals_faculty 
          FOREIGN KEY ("facultyId") REFERENCES users(id) ON DELETE CASCADE;
        END IF;

        -- Notifications relationships
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints 
          WHERE constraint_name = 'fk_notifications_user'
        ) THEN
          ALTER TABLE notifications ADD CONSTRAINT fk_notifications_user 
          FOREIGN KEY ("userId") REFERENCES users(id) ON DELETE CASCADE;
        END IF;

      END $$;
    `);

    console.log("✅ Foreign key constraints added successfully");
    console.log("🎯 Database optimization complete");
  } catch (error) {
    console.error("❌ Error adding indexes and constraints:", error.message);
    throw error;
  }
}

module.exports = { addIndexesAndConstraints };

// Run if called directly
if (require.main === module) {
  addIndexesAndConstraints()
    .then(() => {
      console.log("🏁 Migration completed successfully");
      process.exit(0);
    })
    .catch((error) => {
      console.error("💥 Migration failed:", error);
      process.exit(1);
    });
}
