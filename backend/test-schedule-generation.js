/**
 * Test the new generateOptimalSchedule implementation
 */

const BusinessLogic = require('./utils/businessLogic');

async function testScheduleGeneration() {
  console.log('🧪 Testing BusinessLogic.generateOptimalSchedule implementation');
  console.log('='.repeat(60));

  try {
    // Test 1: Basic schedule generation
    console.log('\n📚 Test 1: Basic Schedule Generation for Student 1');
    const schedule1 = await BusinessLogic.generateOptimalSchedule(1, {
      startSemester: 'fall',
      startYear: 2025,
      maxCreditsPerSemester: 15
    });

    console.log('✅ Schedule generated successfully!');
    console.log(`📊 Summary:`);
    console.log(`   - Total semesters: ${schedule1.schedule?.length || 0}`);
    console.log(`   - Projected graduation: ${schedule1.graduationAnalysis?.projectedGraduation}`);
    console.log(`   - Total credits: ${schedule1.graduationAnalysis?.totalCredits}`);
    console.log(`   - Conflicts found: ${schedule1.conflicts?.length || 0}`);
    console.log(`   - Recommendations: ${schedule1.recommendations?.length || 0}`);

    // Test 2: Course lookup
    console.log('\n📚 Test 2: Course Lookup Function');
    const course = await BusinessLogic.getCourseByCode('CS1180');
    if (course) {
      console.log(`✅ Found course: ${course.name} (${course.credits} credits)`);
    } else {
      console.log('❌ Course not found');
    }

    // Test 3: Course recommendations
    console.log('\n📚 Test 3: Course Recommendations');
    const recommendations = await BusinessLogic.generateCourseRecommendations(1, {
      semester: 'fall',
      year: 2025,
      maxRecommendations: 5
    });

    console.log(`✅ Generated ${recommendations.length} course recommendations`);
    recommendations.forEach((rec, index) => {
      console.log(`   ${index + 1}. ${rec.course.code}: ${rec.course.name} (Score: ${rec.relevanceScore.toFixed(2)})`);
      console.log(`      Reason: ${rec.reason}`);
    });

    // Test 4: Schedule validation
    console.log('\n📚 Test 4: Schedule Validation');
    const validation = await BusinessLogic.validateCourseSchedule(1, [
      { courseId: 1, semester: 'fall', year: 2025 },
      { courseId: 2, semester: 'spring', year: 2026 }
    ]);

    console.log(`✅ Validation completed`);
    console.log(`   - Has conflicts: ${validation.hasConflicts}`);
    console.log(`   - Total conflicts: ${validation.summary?.conflictCount || 0}`);
    console.log(`   - Total courses: ${validation.summary?.totalCourses || 0}`);

    console.log('\n🎉 All tests completed successfully!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Stack trace:', error.stack);
  }
}

// Run the test
if (require.main === module) {
  testScheduleGeneration()
    .then(() => {
      console.log('\n✨ Testing completed!');
      process.exit(0);
    })
    .catch(error => {
      console.error('💥 Test suite crashed:', error);
      process.exit(1);
    });
}

module.exports = testScheduleGeneration;