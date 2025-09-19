/**
 * Create Co-op Request System Database Tables
 * Creates coop_requests and coop_semesters tables with proper relationships
 */

const { sequelize } = require('./models');

async function createCoopTables() {
  try {
    console.log('🗄️  Creating Co-op Request System tables...');

    // Sync the new models to create tables
    await sequelize.sync({ alter: true });

    console.log('✅ Co-op tables created successfully!');

    // Verify tables exist
    const [coopRequestsResult] = await sequelize.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      AND table_name IN ('coop_requests', 'coop_semesters')
    `);

    console.log('📋 Created tables:', coopRequestsResult.map(row => row.table_name));

    process.exit(0);
  } catch (error) {
    console.error('❌ Failed to create co-op tables:', error);
    process.exit(1);
  }
}

createCoopTables();