/**
 * Comprehensive Validation Test Suite for DegreeAdmin
 * Created: ${new Date().toISOString()}
 * Purpose: Read-only validation tests for all major system components
 */

const { sequelize } = require('./models');
const BusinessLogic = require('./utils/businessLogic');
const { validatePassword, validateUsername } = require('./middleware/auth');

// Test tracking
const testResults = {
  total: 0,
  passed: 0,
  failed: 0,
  categories: {}
};

// Helper function for test execution
function runTest(category, testName, testFunc) {
  testResults.total++;
  if (!testResults.categories[category]) {
    testResults.categories[category] = { passed: 0, failed: 0, tests: [] };
  }

  try {
    const result = testFunc();
    if (result === true) {
      testResults.passed++;
      testResults.categories[category].passed++;
      testResults.categories[category].tests.push({
        name: testName,
        status: 'PASSED',
        time: new Date().toISOString()
      });
      console.log(`✅ [${category}] ${testName}: PASSED`);
    } else {
      throw new Error(result || 'Test returned false');
    }
  } catch (error) {
    testResults.failed++;
    testResults.categories[category].failed++;
    testResults.categories[category].tests.push({
      name: testName,
      status: 'FAILED',
      error: error.message,
      time: new Date().toISOString()
    });
    console.log(`❌ [${category}] ${testName}: FAILED - ${error.message}`);
  }
}

// Async helper
async function runAsyncTest(category, testName, testFunc) {
  testResults.total++;
  if (!testResults.categories[category]) {
    testResults.categories[category] = { passed: 0, failed: 0, tests: [] };
  }

  try {
    const result = await testFunc();
    testResults.passed++;
    testResults.categories[category].passed++;
    testResults.categories[category].tests.push({
      name: testName,
      status: 'PASSED',
      result: result,
      time: new Date().toISOString()
    });
    console.log(`✅ [${category}] ${testName}: PASSED`);
    return result;
  } catch (error) {
    testResults.failed++;
    testResults.categories[category].failed++;
    testResults.categories[category].tests.push({
      name: testName,
      status: 'FAILED',
      error: error.message,
      time: new Date().toISOString()
    });
    console.log(`❌ [${category}] ${testName}: FAILED - ${error.message}`);
  }
}

async function runValidationTests() {
  console.log('');
  console.log('=====================================');
  console.log('DegreeAdmin Comprehensive Validation');
  console.log('=====================================');
  console.log('Starting validation tests...');
  console.log('');

  // 1. DATABASE CONNECTION TESTS
  console.log('--- DATABASE CONNECTION TESTS ---');
  await runAsyncTest('Database', 'Connection Test', async () => {
    await sequelize.authenticate();
    return true;
  });

  await runAsyncTest('Database', 'Table Count Verification', async () => {
    const [tables] = await sequelize.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
    `);
    if (tables.length !== 8) {
      throw new Error(`Expected 8 tables, found ${tables.length}`);
    }
    return true;
  });

  // 2. AUTHENTICATION VALIDATION TESTS
  console.log('\n--- AUTHENTICATION VALIDATION TESTS ---');

  // Valid credentials
  runTest('Auth', 'Valid Username Format', () => {
    const result = validateUsername('johndoee');
    return result.valid === true;
  });

  runTest('Auth', 'Valid Password Format', () => {
    const result = validatePassword('Password123!');
    return result.valid === true;
  });

  // Invalid credentials
  runTest('Auth', 'Invalid Username - Too Short', () => {
    const result = validateUsername('john');
    return result.valid === false;
  });

  runTest('Auth', 'Invalid Username - Contains Numbers', () => {
    const result = validateUsername('john1234');
    return result.valid === false;
  });

  runTest('Auth', 'Invalid Password - No Uppercase', () => {
    const result = validatePassword('password123!');
    return result.valid === false;
  });

  runTest('Auth', 'Invalid Password - No Symbol', () => {
    const result = validatePassword('Password1234');
    return result.valid === false;
  });

  // 3. DATABASE SCHEMA TESTS
  console.log('\n--- DATABASE SCHEMA TESTS ---');

  await runAsyncTest('Schema', 'Users Table Structure', async () => {
    const [columns] = await sequelize.query(`
      SELECT column_name, data_type, character_maximum_length, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'users'
      ORDER BY ordinal_position
    `);

    const requiredColumns = ['id', 'username', 'password', 'role', 'firstName', 'lastName'];
    for (const col of requiredColumns) {
      if (!columns.find(c => c.column_name === col || c.column_name === `"${col}"`)) {
        throw new Error(`Missing required column: ${col}`);
      }
    }
    return true;
  });

  await runAsyncTest('Schema', 'Courses Table Structure', async () => {
    const [columns] = await sequelize.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'courses'
    `);

    const requiredColumns = ['id', 'code', 'name', 'credits'];
    for (const col of requiredColumns) {
      if (!columns.find(c => c.column_name === col || c.column_name === `"${col}"`)) {
        throw new Error(`Missing required column: ${col}`);
      }
    }
    return true;
  });

  // 4. DATA INTEGRITY TESTS
  console.log('\n--- DATA INTEGRITY TESTS ---');

  await runAsyncTest('Data', 'User Role Validation', async () => {
    const [users] = await sequelize.query(`
      SELECT DISTINCT role FROM users
    `);

    const validRoles = ['student', 'faculty', 'administrator'];
    for (const user of users) {
      if (!validRoles.includes(user.role)) {
        throw new Error(`Invalid role found: ${user.role}`);
      }
    }
    return true;
  });

  await runAsyncTest('Data', 'Program Type Validation', async () => {
    const [programs] = await sequelize.query(`
      SELECT DISTINCT type FROM programs
    `);

    const validTypes = ['major', 'minor'];
    for (const program of programs) {
      if (!validTypes.includes(program.type)) {
        throw new Error(`Invalid program type: ${program.type}`);
      }
    }
    return true;
  });

  await runAsyncTest('Data', 'Course Credit Range', async () => {
    const [courses] = await sequelize.query(`
      SELECT MIN(credits) as min_credits, MAX(credits) as max_credits
      FROM courses
    `);

    if (courses[0].min_credits < 0 || courses[0].max_credits > 6) {
      throw new Error(`Invalid credit range: ${courses[0].min_credits}-${courses[0].max_credits}`);
    }
    return true;
  });

  // 5. RELATIONSHIP INTEGRITY TESTS
  console.log('\n--- RELATIONSHIP INTEGRITY TESTS ---');

  await runAsyncTest('Relations', 'Prerequisites Reference Valid Courses', async () => {
    const [orphans] = await sequelize.query(`
      SELECT COUNT(*) as count
      FROM prerequisites p
      WHERE NOT EXISTS (SELECT 1 FROM courses c WHERE c.id = p."courseId")
        OR NOT EXISTS (SELECT 1 FROM courses c WHERE c.id = p."prerequisiteId")
    `);

    if (orphans[0].count > 0) {
      throw new Error(`Found ${orphans[0].count} orphaned prerequisite records`);
    }
    return true;
  });

  await runAsyncTest('Relations', 'Schedules Reference Valid Students', async () => {
    const [orphans] = await sequelize.query(`
      SELECT COUNT(*) as count
      FROM schedules s
      WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.id = s."studentId" AND u.role = 'student')
    `);

    if (orphans[0].count > 0) {
      throw new Error(`Found ${orphans[0].count} schedules with invalid students`);
    }
    return true;
  });

  // 6. BUSINESS LOGIC TESTS
  console.log('\n--- BUSINESS LOGIC TESTS ---');

  await runAsyncTest('BusinessLogic', 'Prerequisite Validation - No Prerequisites', async () => {
    const result = await BusinessLogic.validatePrerequisites('CS101', []);
    if (!result || result.isValid === undefined) {
      throw new Error('Invalid response structure');
    }
    return true;
  });

  await runAsyncTest('BusinessLogic', 'Grade Comparison Logic', () => {
    // Test grade hierarchy
    const gradeTests = [
      { grade: 'A', minimum: 'B', expected: true },
      { grade: 'B', minimum: 'B', expected: true },
      { grade: 'C', minimum: 'B', expected: false },
      { grade: 'A', minimum: 'C', expected: true },
      { grade: 'F', minimum: 'D', expected: false }
    ];

    for (const test of gradeTests) {
      const result = BusinessLogic.meetsGradeRequirement(test.grade, test.minimum);
      if (result !== test.expected) {
        throw new Error(`Grade ${test.grade} vs minimum ${test.minimum}: expected ${test.expected}, got ${result}`);
      }
    }
    return true;
  });

  // 7. PERFORMANCE TESTS
  console.log('\n--- PERFORMANCE TESTS ---');

  await runAsyncTest('Performance', 'Database Query Response Time', async () => {
    const start = Date.now();
    await sequelize.query('SELECT 1');
    const elapsed = Date.now() - start;

    if (elapsed > 100) {
      console.warn(`  ⚠️  Query took ${elapsed}ms (warning threshold: 100ms)`);
    }
    return { elapsed: `${elapsed}ms` };
  });

  await runAsyncTest('Performance', 'Complex Join Query', async () => {
    const start = Date.now();
    await sequelize.query(`
      SELECT u.username, p.name as program, COUNT(s.id) as course_count
      FROM users u
      LEFT JOIN "userPrograms" up ON u.id = up."userId"
      LEFT JOIN programs p ON up."programId" = p.id
      LEFT JOIN schedules s ON u.id = s."studentId"
      WHERE u.role = 'student'
      GROUP BY u.username, p.name
      LIMIT 10
    `);
    const elapsed = Date.now() - start;

    if (elapsed > 500) {
      console.warn(`  ⚠️  Complex query took ${elapsed}ms (warning threshold: 500ms)`);
    }
    return { elapsed: `${elapsed}ms` };
  });

  // 8. DATA STATISTICS
  console.log('\n--- DATA STATISTICS ---');

  await runAsyncTest('Statistics', 'System Data Summary', async () => {
    const [[users]] = await sequelize.query('SELECT COUNT(*) as count FROM users');
    const [[courses]] = await sequelize.query('SELECT COUNT(*) as count FROM courses');
    const [[programs]] = await sequelize.query('SELECT COUNT(*) as count FROM programs');
    const [[schedules]] = await sequelize.query('SELECT COUNT(*) as count FROM schedules');
    const [[prerequisites]] = await sequelize.query('SELECT COUNT(*) as count FROM prerequisites');

    return {
      users: users.count,
      courses: courses.count,
      programs: programs.count,
      schedules: schedules.count,
      prerequisites: prerequisites.count
    };
  });

  // Print final results
  console.log('\n=====================================');
  console.log('VALIDATION TEST RESULTS');
  console.log('=====================================');
  console.log(`Total Tests: ${testResults.total}`);
  console.log(`Passed: ${testResults.passed} (${Math.round(testResults.passed/testResults.total*100)}%)`);
  console.log(`Failed: ${testResults.failed} (${Math.round(testResults.failed/testResults.total*100)}%)`);
  console.log('\nCategory Breakdown:');

  for (const [category, results] of Object.entries(testResults.categories)) {
    console.log(`  ${category}: ${results.passed}/${results.passed + results.failed} passed`);
  }

  console.log('\n=====================================');
  console.log('Validation Complete!');
  console.log('=====================================\n');

  // Return results for documentation
  return testResults;
}

// Execute tests
runValidationTests()
  .then((results) => {
    // Save results to file
    const fs = require('fs');
    fs.writeFileSync(
      'validation_results.json',
      JSON.stringify(results, null, 2)
    );
    console.log('Results saved to validation_results.json');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Fatal error during validation:', error);
    process.exit(1);
  });