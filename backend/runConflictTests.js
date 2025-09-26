#!/usr/bin/env node

/**
 * Test Runner for Schedule Conflict Resolution System
 * Executes comprehensive tests against real database
 */

const path = require('path');
const fs = require('fs');

// Set up environment
require('dotenv').config({ path: path.join(__dirname, '.env') });

console.log('🚀 Schedule Conflict Resolution Test Runner');
console.log('==========================================');
console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
console.log(`🗄️  Database: ${process.env.DB_NAME || 'degreeadmin'}`);
console.log(`📡 Host: ${process.env.DB_HOST || 'localhost'}`);
console.log('');

// Import test suite
let ConflictResolutionTester;
try {
  ConflictResolutionTester = require('./tests/conflictResolutionTests');
} catch (error) {
  console.error('❌ Failed to load test suite:', error.message);
  process.exit(1);
}

// Main execution
async function runTests() {
  const tester = new ConflictResolutionTester();

  try {
    console.log('⏱️  Starting test execution...\n');
    const startTime = Date.now();

    await tester.runAllTests();

    const duration = Date.now() - startTime;
    console.log(`\n✅ Test suite completed in ${duration}ms`);

    // Check if report was generated
    const reportPath = path.join(__dirname, 'conflict-resolution-test-report.json');
    if (fs.existsSync(reportPath)) {
      console.log(`📄 Test report saved: ${reportPath}`);

      // Display quick summary
      try {
        const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
        console.log('\n📈 Quick Summary:');
        console.log(`   Pass Rate: ${report.summary.passRate}%`);
        console.log(`   Total Tests: ${report.summary.totalTests}`);
        console.log(`   Duration: ${report.summary.duration}ms`);
      } catch (e) {
        console.log('   (Could not parse report summary)');
      }
    }

    process.exit(0);

  } catch (error) {
    console.error('\n💥 Test execution failed:', error.message);
    console.error('Stack trace:', error.stack);
    process.exit(1);
  }
}

// Handle process signals
process.on('SIGINT', () => {
  console.log('\n⚠️  Test execution interrupted by user');
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  console.error('\n💥 Uncaught exception:', error.message);
  process.exit(1);
});

// Run the tests
runTests();