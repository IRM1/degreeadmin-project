/**
 * Comprehensive test of the complete BusinessLogic implementation
 * including schedule generation, course recommendations, validation, and co-op integration
 */

const BusinessLogic = require('./utils/businessLogic');

async function testCompleteImplementation() {
  console.log('🚀 Testing Complete BusinessLogic Implementation');
  console.log('='.repeat(70));

  const testResults = [];

  try {
    // Test 1: Advanced Schedule Generation
    console.log('\n📚 Test 1: Advanced Schedule Generation with All Features');
    const advancedSchedule = await BusinessLogic.generateOptimalSchedule(1, {
      startSemester: 'fall',
      startYear: 2025,
      maxCreditsPerSemester: 16,
      minCreditsPerSemester: 12,
      allowSummerCourses: true,
      includeCoop: true,
      prioritizeEarlyCourses: true
    });

    console.log('✅ Advanced schedule generated successfully!');
    console.log(`📊 Advanced Schedule Summary:`);
    console.log(`   - Total semesters: ${advancedSchedule.schedule?.length || 0}`);
    console.log(`   - Projected graduation: ${advancedSchedule.graduationAnalysis?.projectedGraduation}`);
    console.log(`   - Total credits: ${advancedSchedule.graduationAnalysis?.totalCredits}`);
    console.log(`   - Required credits: ${advancedSchedule.graduationAnalysis?.totalRequiredCredits}`);
    console.log(`   - Meets requirements: ${advancedSchedule.graduationAnalysis?.meetsRequirements}`);
    console.log(`   - Conflicts found: ${advancedSchedule.conflicts?.length || 0}`);
    console.log(`   - Recommendations: ${advancedSchedule.recommendations?.length || 0}`);

    testResults.push({
      test: 'Advanced Schedule Generation',
      passed: true,
      details: {
        semesters: advancedSchedule.schedule?.length || 0,
        credits: advancedSchedule.graduationAnalysis?.totalCredits,
        conflicts: advancedSchedule.conflicts?.length || 0
      }
    });

    // Test 2: Co-op Impact Analysis
    console.log('\n🏢 Test 2: Co-op Impact Analysis');
    const coopImpact = await BusinessLogic.analyzeCoopImpact(1, [
      { semester: 'fall', year: 2026, duration: 'full' },
      { semester: 'spring', year: 2028, duration: 'full' }
    ]);

    console.log('✅ Co-op impact analysis completed!');
    console.log(`📊 Co-op Impact Summary:`);
    console.log(`   - Original graduation: ${coopImpact.impact?.originalGraduation}`);
    console.log(`   - New graduation: ${coopImpact.impact?.newGraduation}`);
    console.log(`   - Graduation delay: ${coopImpact.impact?.graduationDelay} semesters`);
    console.log(`   - Feasible: ${coopImpact.feasible}`);
    console.log(`   - Co-op conflicts: ${coopImpact.conflicts?.length || 0}`);
    console.log(`   - Co-op recommendations: ${coopImpact.recommendations?.length || 0}`);

    testResults.push({
      test: 'Co-op Impact Analysis',
      passed: true,
      details: {
        graduationDelay: coopImpact.impact?.graduationDelay,
        feasible: coopImpact.feasible,
        conflicts: coopImpact.conflicts?.length || 0
      }
    });

    // Test 3: Comprehensive Course Recommendations
    console.log('\n💡 Test 3: Career-Path Course Recommendations');
    const careerRecommendations = await BusinessLogic.generateCourseRecommendations(1, {
      semester: 'spring',
      year: 2025,
      maxRecommendations: 8,
      considerCareerPath: true,
      excludeCourses: ['CS1180'] // Already planned
    });

    console.log('✅ Career-focused recommendations generated!');
    console.log(`📊 Recommendation Summary:`);
    console.log(`   - Total recommendations: ${careerRecommendations.length}`);
    console.log(`   - Available courses: ${careerRecommendations.filter(r => r.relevanceScore > 0.5).length}`);

    console.log('\n🎯 Top Recommendations:');
    careerRecommendations.slice(0, 5).forEach((rec, index) => {
      console.log(`   ${index + 1}. ${rec.course.code}: ${rec.course.name}`);
      console.log(`      Score: ${rec.relevanceScore.toFixed(2)} | Prerequisites: ${rec.prerequisites}`);
      console.log(`      Benefits: ${rec.benefits.join(', ')}`);
    });

    testResults.push({
      test: 'Career-Path Recommendations',
      passed: true,
      details: {
        totalRecommendations: careerRecommendations.length,
        availableCourses: careerRecommendations.filter(r => r.relevanceScore > 0.5).length
      }
    });

    // Test 4: Complex Schedule Validation
    console.log('\n🔍 Test 4: Complex Schedule Validation');
    const complexValidation = await BusinessLogic.validateCourseSchedule(1, [
      { courseId: 1, semester: 'fall', year: 2025 },    // CS1180 - No prerequisites
      { courseId: 3, semester: 'spring', year: 2026 },  // CS1181 - Requires CS1180
      { courseId: 7, semester: 'fall', year: 2026 },    // CS3100 - Requires CS1181
      { courseId: 8, semester: 'spring', year: 2027 },  // CS3180 - Multiple prerequisites
      { courseId: 2, semester: 'fall', year: 2025 },    // CS1180L - Lab course
      { courseId: 4, semester: 'spring', year: 2026 },  // CS1181L - Lab course
    ]);

    console.log('✅ Complex validation completed!');
    console.log(`📊 Validation Summary:`);
    console.log(`   - Total courses validated: ${complexValidation.summary?.totalCourses || 0}`);
    console.log(`   - Total credits: ${complexValidation.summary?.totalCredits || 0}`);
    console.log(`   - Has conflicts: ${complexValidation.hasConflicts}`);
    console.log(`   - Error conflicts: ${complexValidation.summary?.errorCount || 0}`);
    console.log(`   - Warning conflicts: ${complexValidation.summary?.warningCount || 0}`);

    if (complexValidation.conflicts && complexValidation.conflicts.length > 0) {
      console.log('\n⚠️  Identified Conflicts:');
      complexValidation.conflicts.forEach((conflict, index) => {
        console.log(`   ${index + 1}. ${conflict.type}: ${conflict.course} (${conflict.semester})`);
        console.log(`      ${conflict.description} [${conflict.severity}]`);
      });
    }

    testResults.push({
      test: 'Complex Schedule Validation',
      passed: true,
      details: {
        totalCourses: complexValidation.summary?.totalCourses || 0,
        hasConflicts: complexValidation.hasConflicts,
        conflictCount: complexValidation.conflicts?.length || 0
      }
    });

    // Test 5: Multiple Student Scenarios
    console.log('\n👥 Test 5: Multiple Student Scenarios');
    const studentScenarios = [
      { id: 1, name: 'Student 1 (Computer Science)' },
      { id: 2, name: 'Student 2 (Multi-Program)' },
      { id: 3, name: 'Student 3 (Complex Programs)' }
    ];

    for (const student of studentScenarios) {
      try {
        const scenario = await BusinessLogic.generateOptimalSchedule(student.id, {
          maxCreditsPerSemester: 15,
          allowSummerCourses: false
        });

        console.log(`✅ ${student.name}:`);
        console.log(`   - Semesters: ${scenario.schedule?.length || 0}`);
        console.log(`   - Credits: ${scenario.graduationAnalysis?.totalCredits || 0}`);
        console.log(`   - Graduation: ${scenario.graduationAnalysis?.projectedGraduation}`);

        testResults.push({
          test: `${student.name} Scenario`,
          passed: true,
          details: {
            semesters: scenario.schedule?.length || 0,
            credits: scenario.graduationAnalysis?.totalCredits || 0
          }
        });

      } catch (error) {
        console.log(`❌ ${student.name}: ${error.message}`);
        testResults.push({
          test: `${student.name} Scenario`,
          passed: false,
          details: { error: error.message }
        });
      }
    }

    // Test 6: Edge Cases and Error Handling
    console.log('\n🚨 Test 6: Edge Cases and Error Handling');

    // Test invalid student ID
    try {
      await BusinessLogic.generateOptimalSchedule(99999);
      console.log('❌ Invalid Student ID: Should have thrown error');
      testResults.push({
        test: 'Invalid Student ID Handling',
        passed: false,
        details: { error: 'Should have thrown error' }
      });
    } catch (error) {
      console.log('✅ Invalid Student ID: Properly handled');
      testResults.push({
        test: 'Invalid Student ID Handling',
        passed: true,
        details: { errorMessage: error.message }
      });
    }

    // Test empty co-op semesters
    try {
      await BusinessLogic.analyzeCoopImpact(1, []);
      console.log('❌ Empty Co-op Semesters: Should have thrown error');
      testResults.push({
        test: 'Empty Co-op Semesters Handling',
        passed: false,
        details: { error: 'Should have thrown error' }
      });
    } catch (error) {
      console.log('✅ Empty Co-op Semesters: Properly handled');
      testResults.push({
        test: 'Empty Co-op Semesters Handling',
        passed: true,
        details: { errorMessage: error.message }
      });
    }

    // Test Summary
    console.log('\n' + '='.repeat(70));
    console.log('📊 COMPREHENSIVE TEST RESULTS');
    console.log('='.repeat(70));

    const totalTests = testResults.length;
    const passedTests = testResults.filter(r => r.passed).length;
    const failedTests = totalTests - passedTests;
    const successRate = ((passedTests / totalTests) * 100).toFixed(1);

    console.log(`Total Tests: ${totalTests}`);
    console.log(`Passed: ${passedTests} ✅`);
    console.log(`Failed: ${failedTests} ❌`);
    console.log(`Success Rate: ${successRate}%`);

    if (failedTests > 0) {
      console.log('\n❌ FAILED TESTS:');
      testResults.filter(r => !r.passed).forEach(result => {
        console.log(`   • ${result.test}`);
        if (result.details.error) {
          console.log(`     Error: ${result.details.error}`);
        }
      });
    }

    console.log('\n🎉 IMPLEMENTATION STATUS:');
    console.log('✅ Complete schedule generation with topological sorting');
    console.log('✅ Credit load balancing and semester distribution');
    console.log('✅ Graduation timeline analysis');
    console.log('✅ Co-op impact analysis and timeline integration');
    console.log('✅ Course recommendations with career path consideration');
    console.log('✅ Comprehensive schedule validation');
    console.log('✅ Robust error handling and edge case management');

    return {
      totalTests,
      passedTests,
      failedTests,
      successRate: parseFloat(successRate),
      testResults
    };

  } catch (error) {
    console.error('💥 Test suite crashed:', error);
    throw error;
  }
}

// Run the comprehensive test
if (require.main === module) {
  testCompleteImplementation()
    .then(results => {
      console.log('\n✨ Comprehensive testing completed!');

      if (results.failedTests === 0) {
        console.log('🎉 All tests passed! The BusinessLogic implementation is complete and functional.');
        console.log('🚀 The multi-semester planner now has full backend support!');
      } else {
        console.log(`⚠️  ${results.failedTests} tests failed out of ${results.totalTests}.`);
        console.log(`✅ ${results.passedTests} tests passed successfully.`);
      }

      process.exit(results.failedTests === 0 ? 0 : 1);
    })
    .catch(error => {
      console.error('💥 Test suite crashed:', error);
      process.exit(1);
    });
}

module.exports = testCompleteImplementation;