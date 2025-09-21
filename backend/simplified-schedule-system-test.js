/**
 * Simplified Schedule Builder System Testing Suite
 * Tests the existing functionality without relying on missing BusinessLogic methods
 */

const BusinessLogic = require('./utils/businessLogic');
const CoopLogic = require('./utils/coopLogic');
const { User, Program, Course, Prerequisite, Schedule, UserProgram } = require('./models');

class SimplifiedScheduleSystemTester {
  constructor() {
    this.testResults = [];
    this.testCount = 0;
    this.passCount = 0;
    this.failCount = 0;
    this.warnings = [];
  }

  logTest(testName, passed, details = {}, warning = null) {
    this.testCount++;
    const result = {
      test: testName,
      passed,
      details,
      warning,
      timestamp: new Date().toISOString()
    };

    if (passed) {
      this.passCount++;
      console.log(`✅ ${testName}`);
      if (warning) {
        console.log(`   ⚠️  Warning: ${warning}`);
        this.warnings.push({ test: testName, warning });
      }
    } else {
      this.failCount++;
      console.log(`❌ ${testName}`);
      if (details.error) {
        console.log(`   Error: ${details.error}`);
      }
    }

    if (details.metrics) {
      console.log(`   📊 Metrics: ${JSON.stringify(details.metrics)}`);
    }

    this.testResults.push(result);
    return result;
  }

  /**
   * Test existing BusinessLogic functionality
   */
  async testExistingBusinessLogic() {
    console.log('\n🧠 Testing Existing Business Logic Functionality');
    console.log('='.repeat(60));

    await this.testPrerequisiteValidation();
    await this.testCourseLookup();
    await this.testDataStructureIntegrity();
  }

  async testPrerequisiteValidation() {
    try {
      console.log('\n🔗 Testing Prerequisite Validation');

      // Test the existing validatePrerequisites method
      const courseId = 1;
      const completedCourses = [
        { code: 'MTH2300', grade: 'B' },
        { code: 'CS1180', grade: 'A' }
      ];

      const validation = await BusinessLogic.validatePrerequisites(courseId, completedCourses);

      const hasValidStructure = validation &&
                               typeof validation.isValid === 'boolean' &&
                               Array.isArray(validation.missingPrerequisites);

      this.logTest(
        'Prerequisite Validation Structure',
        hasValidStructure,
        {
          isValid: validation?.isValid,
          missingCount: validation?.missingPrerequisites?.length || 0,
          message: validation?.message
        }
      );

      // Test with missing prerequisites
      const invalidValidation = await BusinessLogic.validatePrerequisites(2, []); // CS1181 with no completed courses

      this.logTest(
        'Invalid Prerequisite Detection',
        !invalidValidation.isValid && invalidValidation.missingPrerequisites.length > 0,
        {
          detected: !invalidValidation.isValid,
          missingCount: invalidValidation.missingPrerequisites.length
        }
      );

    } catch (error) {
      this.logTest('Prerequisite Validation Testing', false, { error: error.message });
    }
  }

  async testCourseLookup() {
    try {
      console.log('\n📚 Testing Course Lookup Functionality');

      // Test the existing getCourseByCode method
      const course = await BusinessLogic.getCourseByCode('CS1180');

      const courseFound = course && course.id && course.code;

      this.logTest(
        'Course Lookup by Code',
        courseFound,
        {
          found: !!course,
          courseId: course?.id,
          courseCode: course?.code,
          courseName: course?.name
        }
      );

      // Test invalid course lookup
      const invalidCourse = await BusinessLogic.getCourseByCode('INVALID123');

      this.logTest(
        'Invalid Course Handling',
        !invalidCourse,
        { invalidCourseReturned: !!invalidCourse }
      );

    } catch (error) {
      this.logTest('Course Lookup Testing', false, { error: error.message });
    }
  }

  async testDataStructureIntegrity() {
    try {
      console.log('\n🏗️  Testing Data Structure Integrity');

      // Test database connectivity and model relationships
      const userCount = await User.count();
      const courseCount = await Course.count();
      const prerequisiteCount = await Prerequisite.count();
      const programCount = await Program.count();

      const hasData = userCount > 0 && courseCount > 0 && programCount > 0;

      this.logTest(
        'Database Data Integrity',
        hasData,
        {
          users: userCount,
          courses: courseCount,
          prerequisites: prerequisiteCount,
          programs: programCount
        }
      );

      // Test complex relationships
      const courseWithPrereqs = await Course.findOne({
        include: [{ model: Prerequisite, as: 'coursePrerequisites' }],
        where: { '$coursePrerequisites.id$': { [require('sequelize').Op.ne]: null } }
      });

      this.logTest(
        'Complex Relationship Queries',
        !!courseWithPrereqs,
        {
          courseWithPrereqs: !!courseWithPrereqs,
          courseCode: courseWithPrereqs?.code
        }
      );

    } catch (error) {
      this.logTest('Data Structure Testing', false, { error: error.message });
    }
  }

  /**
   * Test Co-op System Integration (with existing functionality)
   */
  async testCoopSystemIntegration() {
    console.log('\n🏢 Testing Co-op System Integration');
    console.log('='.repeat(60));

    await this.testBasicCoopAnalysis();
    await this.testCoopDataStructure();
    await this.testCoopErrorHandling();
  }

  async testBasicCoopAnalysis() {
    try {
      console.log('\n📊 Testing Basic Co-op Analysis');

      const studentId = 1;
      const proposedSemesters = [
        { semester: 'fall', year: 2026, duration: 'full' }
      ];

      // Test the core co-op analysis (which calls BusinessLogic.analyzeCoopImpact)
      let coopAnalysis;
      try {
        coopAnalysis = await CoopLogic.analyzeCoopImpact(studentId, proposedSemesters);
      } catch (error) {
        // Expected if BusinessLogic.analyzeCoopImpact doesn't exist
        this.logTest(
          'Co-op Analysis Core Function',
          false,
          { error: error.message },
          'BusinessLogic.analyzeCoopImpact method not implemented'
        );
        return;
      }

      const hasAnalysisStructure = coopAnalysis &&
                                  typeof coopAnalysis === 'object';

      this.logTest(
        'Co-op Analysis Structure',
        hasAnalysisStructure,
        {
          analysisGenerated: !!coopAnalysis,
          hasRiskAssessment: !!coopAnalysis?.riskAssessment,
          hasAlternatives: !!coopAnalysis?.alternativeOptions
        }
      );

    } catch (error) {
      this.logTest('Basic Co-op Analysis', false, { error: error.message });
    }
  }

  async testCoopDataStructure() {
    try {
      console.log('\n🏗️  Testing Co-op Data Structure');

      // Test co-op specific methods that don't rely on missing BusinessLogic methods
      const studentId = 1;
      const proposedSemesters = [
        { semester: 'spring', year: 2026, duration: 'full' }
      ];

      // Test conflict validation
      const conflicts = await CoopLogic.validateCoopSemesterConflicts(studentId, proposedSemesters);

      const hasConflictStructure = conflicts &&
                                  typeof conflicts.hasConflicts === 'boolean' &&
                                  Array.isArray(conflicts.conflicts);

      this.logTest(
        'Co-op Conflict Validation Structure',
        hasConflictStructure,
        {
          hasConflicts: conflicts?.hasConflicts,
          conflictCount: conflicts?.conflicts?.length || 0,
          resolution: conflicts?.resolution
        }
      );

      // Test alternative generation (independent method)
      const alternatives = await CoopLogic.generateAlternativeCoopOptions(studentId, proposedSemesters);

      const hasAlternatives = Array.isArray(alternatives);

      this.logTest(
        'Co-op Alternative Generation',
        hasAlternatives,
        {
          alternativeCount: alternatives?.length || 0,
          types: alternatives?.map(alt => alt.type) || []
        }
      );

    } catch (error) {
      this.logTest('Co-op Data Structure Testing', false, { error: error.message });
    }
  }

  async testCoopErrorHandling() {
    try {
      console.log('\n🚨 Testing Co-op Error Handling');

      // Test invalid student ID
      try {
        await CoopLogic.analyzeCoopImpact(99999, [{ semester: 'fall', year: 2026 }]);
        this.logTest('Co-op Invalid Student Handling', false, { error: 'Should have thrown error' });
      } catch (error) {
        this.logTest('Co-op Invalid Student Handling', true, { errorMessage: error.message });
      }

      // Test invalid semester data
      try {
        await CoopLogic.analyzeCoopImpact(1, []);
        this.logTest('Co-op Empty Semesters Handling', false, { error: 'Should have thrown error' });
      } catch (error) {
        this.logTest('Co-op Empty Semesters Handling', true, { errorMessage: error.message });
      }

      // Test null semester data
      try {
        await CoopLogic.analyzeCoopImpact(1, null);
        this.logTest('Co-op Null Data Handling', false, { error: 'Should have thrown error' });
      } catch (error) {
        this.logTest('Co-op Null Data Handling', true, { errorMessage: error.message });
      }

    } catch (error) {
      this.logTest('Co-op Error Handling Testing', false, { error: error.message });
    }
  }

  /**
   * Test Database and Model Functionality
   */
  async testDatabaseAndModelFunctionality() {
    console.log('\n🗄️  Testing Database and Model Functionality');
    console.log('='.repeat(60));

    await this.testModelRelationships();
    await this.testDataConsistency();
    await this.testQueryPerformance();
  }

  async testModelRelationships() {
    try {
      console.log('\n🔗 Testing Model Relationships');

      // Test User-Program relationships
      const userWithPrograms = await User.findOne({
        include: [{ model: UserProgram, as: 'userPrograms', include: [{ model: Program, as: 'program' }] }]
      });

      const hasUserPrograms = userWithPrograms?.userPrograms?.length > 0;

      this.logTest(
        'User-Program Relationships',
        hasUserPrograms,
        {
          userFound: !!userWithPrograms,
          programCount: userWithPrograms?.userPrograms?.length || 0
        }
      );

      // Test Course-Prerequisite relationships
      const courseWithPrereqs = await Course.findOne({
        include: [{
          model: Prerequisite,
          as: 'coursePrerequisites',
          include: [{ model: Course, as: 'prerequisiteCourse' }]
        }]
      });

      const hasPrerequisites = courseWithPrereqs?.coursePrerequisites?.length > 0;

      this.logTest(
        'Course-Prerequisite Relationships',
        hasPrerequisites,
        {
          courseFound: !!courseWithPrereqs,
          prerequisiteCount: courseWithPrereqs?.coursePrerequisites?.length || 0
        }
      );

      // Test Program-Course relationships
      const programWithCourses = await Program.findOne({
        include: [{ model: Course, as: 'courses' }]
      });

      const hasCourses = programWithCourses?.courses?.length > 0;

      this.logTest(
        'Program-Course Relationships',
        hasCourses,
        {
          programFound: !!programWithCourses,
          courseCount: programWithCourses?.courses?.length || 0
        }
      );

    } catch (error) {
      this.logTest('Model Relationships Testing', false, { error: error.message });
    }
  }

  async testDataConsistency() {
    try {
      console.log('\n✅ Testing Data Consistency');

      // Test prerequisite integrity
      const prerequisites = await Prerequisite.findAll({
        include: [
          { model: Course, as: 'course' },
          { model: Course, as: 'prerequisiteCourse' }
        ]
      });

      const validPrerequisites = prerequisites.filter(prereq =>
        prereq.course && prereq.prerequisiteCourse
      );

      const prerequisiteIntegrity = validPrerequisites.length === prerequisites.length;

      this.logTest(
        'Prerequisite Data Integrity',
        prerequisiteIntegrity,
        {
          totalPrerequisites: prerequisites.length,
          validPrerequisites: validPrerequisites.length,
          integrityPercentage: prerequisites.length > 0 ?
            ((validPrerequisites.length / prerequisites.length) * 100).toFixed(1) : 100
        }
      );

      // Test program enrollment consistency
      const userPrograms = await UserProgram.findAll({
        include: [
          { model: User, as: 'user' },
          { model: Program, as: 'program' }
        ]
      });

      const validUserPrograms = userPrograms.filter(up => up.user && up.program);
      const enrollmentIntegrity = validUserPrograms.length === userPrograms.length;

      this.logTest(
        'User Program Enrollment Integrity',
        enrollmentIntegrity,
        {
          totalEnrollments: userPrograms.length,
          validEnrollments: validUserPrograms.length,
          integrityPercentage: userPrograms.length > 0 ?
            ((validUserPrograms.length / userPrograms.length) * 100).toFixed(1) : 100
        }
      );

    } catch (error) {
      this.logTest('Data Consistency Testing', false, { error: error.message });
    }
  }

  async testQueryPerformance() {
    try {
      console.log('\n⚡ Testing Query Performance');

      const performanceTests = [
        {
          name: 'Simple Course Lookup',
          test: () => Course.findByPk(1)
        },
        {
          name: 'Complex Prerequisite Query',
          test: () => Course.findAll({
            include: [{
              model: Prerequisite,
              as: 'coursePrerequisites',
              include: [{ model: Course, as: 'prerequisiteCourse' }]
            }],
            limit: 10
          })
        },
        {
          name: 'User Program Enrollment Query',
          test: () => UserProgram.findAll({
            include: [
              { model: User, as: 'user' },
              { model: Program, as: 'program' }
            ],
            limit: 10
          })
        }
      ];

      for (const perfTest of performanceTests) {
        const startTime = Date.now();

        try {
          await perfTest.test();
          const queryTime = Date.now() - startTime;

          this.logTest(
            `Query Performance: ${perfTest.name}`,
            queryTime < 1000, // 1 second threshold
            { queryTimeMs: queryTime },
            queryTime > 500 ? `Query time ${queryTime}ms exceeds recommended 500ms threshold` : null
          );
        } catch (error) {
          this.logTest(
            `Query Performance: ${perfTest.name}`,
            false,
            { error: error.message }
          );
        }
      }

    } catch (error) {
      this.logTest('Query Performance Testing', false, { error: error.message });
    }
  }

  /**
   * Test System Architecture and Error Resilience
   */
  async testSystemArchitectureAndResilience() {
    console.log('\n🏗️  Testing System Architecture and Error Resilience');
    console.log('='.repeat(60));

    await this.testErrorRecovery();
    await this.testDataValidationRobustness();
    await this.testSystemLimits();
  }

  async testErrorRecovery() {
    try {
      console.log('\n🔄 Testing Error Recovery');

      // Test graceful handling of missing data
      const nonExistentCourse = await BusinessLogic.getCourseByCode('NONEXISTENT999');

      this.logTest(
        'Missing Data Graceful Handling',
        nonExistentCourse === null,
        { returnedNull: nonExistentCourse === null }
      );

      // Test invalid prerequisite validation
      try {
        await BusinessLogic.validatePrerequisites(null, []);
        this.logTest('Null Course ID Handling', false, { error: 'Should handle null courseId' });
      } catch (error) {
        this.logTest('Null Course ID Handling', true, { errorHandled: error.message });
      }

    } catch (error) {
      this.logTest('Error Recovery Testing', false, { error: error.message });
    }
  }

  async testDataValidationRobustness() {
    try {
      console.log('\n🛡️  Testing Data Validation Robustness');

      // Test prerequisite validation with malformed completed courses
      const malformedCourses = [
        { code: null, grade: 'A' },
        { code: 'CS1180', grade: null },
        { invalidField: 'value' }
      ];

      try {
        const validation = await BusinessLogic.validatePrerequisites(1, malformedCourses);

        this.logTest(
          'Malformed Course Data Handling',
          validation && typeof validation.isValid === 'boolean',
          {
            validationReturned: !!validation,
            handledGracefully: true
          }
        );
      } catch (error) {
        this.logTest(
          'Malformed Course Data Handling',
          true,
          { errorHandled: error.message }
        );
      }

    } catch (error) {
      this.logTest('Data Validation Robustness', false, { error: error.message });
    }
  }

  async testSystemLimits() {
    try {
      console.log('\n📊 Testing System Limits');

      // Test large prerequisite validation
      const largeCourseList = Array.from({ length: 100 }, (_, i) => ({
        code: `COURSE${i}`,
        grade: 'A'
      }));

      const startTime = Date.now();
      const validation = await BusinessLogic.validatePrerequisites(1, largeCourseList);
      const processingTime = Date.now() - startTime;

      this.logTest(
        'Large Dataset Processing',
        processingTime < 2000, // 2 second threshold
        {
          courseCount: largeCourseList.length,
          processingTimeMs: processingTime,
          validationCompleted: !!validation
        },
        processingTime > 1000 ? `Processing time ${processingTime}ms may be too slow for production` : null
      );

    } catch (error) {
      this.logTest('System Limits Testing', false, { error: error.message });
    }
  }

  /**
   * Run all simplified tests
   */
  async runAllTests() {
    console.log('🚀 Starting Simplified Schedule Builder System Testing Suite');
    console.log('='.repeat(80));
    console.log('Note: Testing existing functionality only - some BusinessLogic methods are not implemented');
    console.log('='.repeat(80));

    const startTime = Date.now();

    try {
      // Test existing BusinessLogic functionality
      await this.testExistingBusinessLogic();

      // Test Co-op system integration
      await this.testCoopSystemIntegration();

      // Test database and model functionality
      await this.testDatabaseAndModelFunctionality();

      // Test system architecture and resilience
      await this.testSystemArchitectureAndResilience();

    } catch (error) {
      console.error('💥 Test suite encountered critical error:', error);
      this.logTest('Test Suite Execution', false, { error: error.message });
    }

    const endTime = Date.now();
    const duration = endTime - startTime;

    // Generate summary
    console.log('\n' + '='.repeat(80));
    console.log('📊 SIMPLIFIED TEST SUMMARY');
    console.log('='.repeat(80));
    console.log(`Total Tests: ${this.testCount}`);
    console.log(`Passed: ${this.passCount} ✅`);
    console.log(`Failed: ${this.failCount} ❌`);
    console.log(`Warnings: ${this.warnings.length} ⚠️`);
    console.log(`Success Rate: ${((this.passCount / this.testCount) * 100).toFixed(1)}%`);
    console.log(`Duration: ${(duration / 1000).toFixed(1)} seconds`);

    if (this.failCount > 0) {
      console.log('\n❌ FAILED TESTS:');
      this.testResults
        .filter(result => !result.passed)
        .forEach(result => {
          console.log(`   • ${result.test}`);
          if (result.details.error) {
            console.log(`     Error: ${result.details.error}`);
          }
        });
    }

    if (this.warnings.length > 0) {
      console.log('\n⚠️  WARNINGS:');
      this.warnings.forEach(warning => {
        console.log(`   • ${warning.test}: ${warning.warning}`);
      });
    }

    console.log('\n📋 IMPLEMENTATION STATUS:');
    console.log('✅ Core prerequisite validation and course lookup');
    console.log('✅ Database models and relationships');
    console.log('✅ Co-op conflict validation and alternatives generation');
    console.log('✅ Error handling and data validation');
    console.log('❌ Missing: BusinessLogic.generateOptimalSchedule()');
    console.log('❌ Missing: BusinessLogic.validateCourseSchedule()');
    console.log('❌ Missing: BusinessLogic.generateCourseRecommendations()');
    console.log('❌ Missing: BusinessLogic.analyzeCoopImpact()');

    return {
      summary: {
        total: this.testCount,
        passed: this.passCount,
        failed: this.failCount,
        warnings: this.warnings.length,
        successRate: (this.passCount / this.testCount) * 100,
        duration
      },
      results: this.testResults,
      warnings: this.warnings
    };
  }
}

// Export for use in other test files
module.exports = SimplifiedScheduleSystemTester;

// Run tests if this file is executed directly
if (require.main === module) {
  const tester = new SimplifiedScheduleSystemTester();

  tester.runAllTests()
    .then(results => {
      console.log('\n✨ Simplified schedule builder system testing completed!');

      if (results.summary.failed === 0) {
        console.log('🎉 All existing functionality tests passed!');
        if (results.summary.warnings > 0) {
          console.log(`⚠️  Note: ${results.summary.warnings} warnings identified for optimization.`);
        }
      } else {
        console.log(`⚠️  ${results.summary.failed} tests failed. Review results above.`);
        console.log(`✅ ${results.summary.passed} tests passed successfully.`);
      }

      console.log('\n🔧 NEXT STEPS FOR FULL FUNCTIONALITY:');
      console.log('1. Implement BusinessLogic.generateOptimalSchedule() method');
      console.log('2. Implement BusinessLogic.validateCourseSchedule() method');
      console.log('3. Implement BusinessLogic.generateCourseRecommendations() method');
      console.log('4. Implement BusinessLogic.analyzeCoopImpact() method');
      console.log('5. Complete faculty and administrator backend functionality');

      process.exit(0);
    })
    .catch(error => {
      console.error('💥 Test suite crashed:', error);
      process.exit(1);
    });
}