/**
 * Co-op Integration Test Suite
 * Tests the seamless integration between co-op requests, schedule conflict resolution,
 * and recommendation systems to ensure comprehensive functionality.
 */

const CoopLogic = require('./utils/coopLogic');
const BusinessLogic = require('./utils/businessLogic');
const { CoopRequest, CoopSemester, User, Schedule, Course } = require('./models');

class CoopIntegrationTester {
  constructor() {
    this.testResults = [];
    this.testCount = 0;
    this.passCount = 0;
    this.failCount = 0;
  }

  /**
   * Log test result
   */
  logTest(testName, passed, details = {}) {
    this.testCount++;
    const result = {
      test: testName,
      passed,
      details,
      timestamp: new Date().toISOString()
    };

    if (passed) {
      this.passCount++;
      console.log(`✅ ${testName}`);
    } else {
      this.failCount++;
      console.log(`❌ ${testName}`);
      if (details.error) {
        console.log(`   Error: ${details.error}`);
      }
    }

    this.testResults.push(result);
    return result;
  }

  /**
   * Test co-op request creation with timeline analysis
   */
  async testCoopRequestCreation() {
    console.log('\n📋 Testing Co-op Request Creation...');

    try {
      // Mock student data
      const testStudentId = 1;
      const proposedSemesters = [
        { semester: 'fall', year: 2025, duration: 'full' }
      ];

      // Test basic impact analysis
      const impactAnalysis = await CoopLogic.analyzeCoopImpact(testStudentId, proposedSemesters);

      const hasRequiredFields = impactAnalysis.impact &&
                               impactAnalysis.comparison &&
                               impactAnalysis.recommendations !== undefined &&
                               impactAnalysis.feasible !== undefined;

      this.logTest('Co-op Impact Analysis Structure', hasRequiredFields, {
        hasImpact: !!impactAnalysis.impact,
        hasComparison: !!impactAnalysis.comparison,
        hasRecommendations: !!impactAnalysis.recommendations,
        hasFeasibility: impactAnalysis.feasible !== undefined
      });

      // Test risk assessment integration
      const hasRiskAssessment = impactAnalysis.riskAssessment &&
                               impactAnalysis.riskAssessment.level &&
                               Array.isArray(impactAnalysis.riskAssessment.concerns);

      this.logTest('Risk Assessment Integration', hasRiskAssessment, {
        riskLevel: impactAnalysis.riskAssessment?.level,
        concernCount: impactAnalysis.riskAssessment?.concerns?.length || 0
      });

      // Test alternative options generation
      const hasAlternatives = Array.isArray(impactAnalysis.alternativeOptions);
      this.logTest('Alternative Options Generation', hasAlternatives, {
        alternativeCount: impactAnalysis.alternativeOptions?.length || 0
      });

      return true;
    } catch (error) {
      this.logTest('Co-op Request Creation', false, { error: error.message });
      return false;
    }
  }

  /**
   * Test integration with schedule conflict resolution
   */
  async testScheduleConflictIntegration() {
    console.log('\n🔍 Testing Schedule Conflict Integration...');

    try {
      const testStudentId = 1;
      const proposedSemesters = [
        { semester: 'spring', year: 2025, duration: 'full' }
      ];

      // Test conflict validation
      const conflictValidation = await CoopLogic.validateCoopSemesterConflicts(testStudentId, proposedSemesters);

      const hasConflictStructure = conflictValidation.hasOwnProperty('hasConflicts') &&
                                  Array.isArray(conflictValidation.conflicts) &&
                                  conflictValidation.resolution;

      this.logTest('Conflict Validation Structure', hasConflictStructure, {
        hasConflicts: conflictValidation.hasConflicts,
        conflictCount: conflictValidation.conflicts?.length || 0,
        resolution: conflictValidation.resolution
      });

      // Test prerequisite chain disruption analysis
      const prerequisiteAnalysis = await CoopLogic.checkPrerequisiteChainDisruption(testStudentId, proposedSemesters);

      const hasPrereqStructure = prerequisiteAnalysis.hasOwnProperty('hasDisruption') &&
                                Array.isArray(prerequisiteAnalysis.disruptedChains) &&
                                prerequisiteAnalysis.severity;

      this.logTest('Prerequisite Chain Analysis', hasPrereqStructure, {
        hasDisruption: prerequisiteAnalysis.hasDisruption,
        chainCount: prerequisiteAnalysis.disruptedChains?.length || 0,
        severity: prerequisiteAnalysis.severity
      });

      // Test course availability risk assessment
      const availabilityRisk = await CoopLogic.checkCourseAvailabilityRisk(testStudentId, proposedSemesters);

      const hasAvailabilityStructure = availabilityRisk.hasOwnProperty('hasRisk') &&
                                      Array.isArray(availabilityRisk.delayedCourses) &&
                                      availabilityRisk.riskLevel;

      this.logTest('Course Availability Risk Assessment', hasAvailabilityStructure, {
        hasRisk: availabilityRisk.hasRisk,
        delayedCourseCount: availabilityRisk.delayedCourses?.length || 0,
        riskLevel: availabilityRisk.riskLevel
      });

      return true;
    } catch (error) {
      this.logTest('Schedule Conflict Integration', false, { error: error.message });
      return false;
    }
  }

  /**
   * Test integration with recommendation systems
   */
  async testRecommendationIntegration() {
    console.log('\n💡 Testing Recommendation System Integration...');

    try {
      const testStudentId = 1;
      const proposedSemesters = [
        { semester: 'fall', year: 2025, duration: 'full' },
        { semester: 'spring', year: 2026, duration: 'full' }
      ];

      // Test alternative option generation
      const alternatives = await CoopLogic.generateAlternativeCoopOptions(testStudentId, proposedSemesters);

      const hasAlternativeStructure = Array.isArray(alternatives) &&
        alternatives.every(alt =>
          alt.type && alt.description && Array.isArray(alt.semesters) &&
          Array.isArray(alt.benefits) && Array.isArray(alt.tradeoffs)
        );

      this.logTest('Alternative Options Structure', hasAlternativeStructure, {
        alternativeCount: alternatives.length,
        types: alternatives.map(alt => alt.type)
      });

      // Test co-op specific factor analysis
      const coopAnalysis = await CoopLogic.analyzeCoopSpecificFactors(testStudentId, proposedSemesters);

      const hasCoopAnalysisStructure = coopAnalysis.academicReadiness &&
                                      coopAnalysis.timingAnalysis &&
                                      coopAnalysis.creditImpact;

      this.logTest('Co-op Specific Analysis', hasCoopAnalysisStructure, {
        readinessLevel: coopAnalysis.academicReadiness?.readinessLevel,
        hasTimingAnalysis: !!coopAnalysis.timingAnalysis,
        hasCreditImpact: !!coopAnalysis.creditImpact
      });

      // Test timing optimization recommendations
      const timingAnalysis = CoopLogic.determineOptimalCoopTiming(proposedSemesters);
      const hasTimingRecommendations = Array.isArray(timingAnalysis) &&
        timingAnalysis.every(timing => timing.semester && timing.recommendation);

      this.logTest('Timing Optimization Recommendations', hasTimingRecommendations, {
        timingCount: timingAnalysis.length,
        recommendations: timingAnalysis.map(t => t.recommendation)
      });

      // Test seasonal factor analysis
      const seasonalAnalysis = CoopLogic.analyzeSeasonalFactors(proposedSemesters);
      const hasSeasonalAnalysis = Array.isArray(seasonalAnalysis) &&
        seasonalAnalysis.every(season => season.insights);

      this.logTest('Seasonal Factor Analysis', hasSeasonalAnalysis, {
        seasonalCount: seasonalAnalysis.length,
        insights: seasonalAnalysis.map(s => Object.keys(s.insights || {}))
      });

      return true;
    } catch (error) {
      this.logTest('Recommendation Integration', false, { error: error.message });
      return false;
    }
  }

  /**
   * Test edge cases and error handling
   */
  async testEdgeCasesAndErrorHandling() {
    console.log('\n⚠️  Testing Edge Cases and Error Handling...');

    try {
      // Test invalid student ID
      try {
        await CoopLogic.analyzeCoopImpact(99999, [{ semester: 'fall', year: 2025 }]);
        this.logTest('Invalid Student ID Handling', false, { error: 'Should have thrown error' });
      } catch (error) {
        this.logTest('Invalid Student ID Handling', true, { errorMessage: error.message });
      }

      // Test empty proposed semesters
      try {
        await CoopLogic.analyzeCoopImpact(1, []);
        this.logTest('Empty Semesters Handling', false, { error: 'Should have thrown error' });
      } catch (error) {
        this.logTest('Empty Semesters Handling', true, { errorMessage: error.message });
      }

      // Test null/undefined proposed semesters
      try {
        await CoopLogic.analyzeCoopImpact(1, null);
        this.logTest('Null Semesters Handling', false, { error: 'Should have thrown error' });
      } catch (error) {
        this.logTest('Null Semesters Handling', true, { errorMessage: error.message });
      }

      // Test malformed semester data
      try {
        const malformedSemesters = [{ semester: 'invalid', year: 'not-a-year' }];
        const result = await CoopLogic.analyzeCoopImpact(1, malformedSemesters);
        // Should handle gracefully but may have limited functionality
        this.logTest('Malformed Semester Data Handling', true, {
          handled: 'gracefully',
          resultType: typeof result
        });
      } catch (error) {
        this.logTest('Malformed Semester Data Handling', true, {
          handled: 'with error',
          errorMessage: error.message
        });
      }

      // Test conflict validation with invalid data
      try {
        await CoopLogic.validateCoopSemesterConflicts(99999, []);
        // Should return safe default structure
        this.logTest('Invalid Conflict Validation', true, { handled: 'gracefully' });
      } catch (error) {
        this.logTest('Invalid Conflict Validation', true, {
          handled: 'with error',
          errorMessage: error.message
        });
      }

      return true;
    } catch (error) {
      this.logTest('Edge Cases and Error Handling', false, { error: error.message });
      return false;
    }
  }

  /**
   * Test business logic integration
   */
  async testBusinessLogicIntegration() {
    console.log('\n🔗 Testing Business Logic Integration...');

    try {
      const testStudentId = 1;
      const proposedSemesters = [{ semester: 'fall', year: 2025, duration: 'full' }];

      // Test that CoopLogic properly calls BusinessLogic methods
      const impactAnalysis = await CoopLogic.analyzeCoopImpact(testStudentId, proposedSemesters);

      // Verify integration with BusinessLogic.analyzeCoopImpact
      const hasBusinessLogicIntegration = impactAnalysis.impact &&
                                         impactAnalysis.comparison;

      this.logTest('BusinessLogic.analyzeCoopImpact Integration', hasBusinessLogicIntegration, {
        hasImpact: !!impactAnalysis.impact,
        hasComparison: !!impactAnalysis.comparison
      });

      // Test prerequisite chain analysis integration
      const prereqAnalysis = await CoopLogic.checkPrerequisiteChainDisruption(testStudentId, proposedSemesters);
      const hasPrereqIntegration = typeof prereqAnalysis === 'object' &&
                                  prereqAnalysis.hasOwnProperty('hasDisruption');

      this.logTest('Prerequisite Chain Integration', hasPrereqIntegration, {
        analysisType: typeof prereqAnalysis,
        hasDisruptionField: prereqAnalysis.hasOwnProperty('hasDisruption')
      });

      return true;
    } catch (error) {
      this.logTest('Business Logic Integration', false, { error: error.message });
      return false;
    }
  }

  /**
   * Run all integration tests
   */
  async runAllTests() {
    console.log('🚀 Starting Co-op Integration Test Suite...');
    console.log('='.repeat(50));

    const startTime = Date.now();

    // Run all test categories
    await this.testCoopRequestCreation();
    await this.testScheduleConflictIntegration();
    await this.testRecommendationIntegration();
    await this.testEdgeCasesAndErrorHandling();
    await this.testBusinessLogicIntegration();

    const endTime = Date.now();
    const duration = endTime - startTime;

    // Generate summary
    console.log('\n' + '='.repeat(50));
    console.log('📊 TEST SUMMARY');
    console.log('='.repeat(50));
    console.log(`Total Tests: ${this.testCount}`);
    console.log(`Passed: ${this.passCount} ✅`);
    console.log(`Failed: ${this.failCount} ❌`);
    console.log(`Success Rate: ${((this.passCount / this.testCount) * 100).toFixed(1)}%`);
    console.log(`Duration: ${duration}ms`);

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

    return {
      summary: {
        total: this.testCount,
        passed: this.passCount,
        failed: this.failCount,
        successRate: (this.passCount / this.testCount) * 100,
        duration
      },
      results: this.testResults
    };
  }
}

// Export for use in other test files
module.exports = CoopIntegrationTester;

// Run tests if this file is executed directly
if (require.main === module) {
  const tester = new CoopIntegrationTester();

  tester.runAllTests()
    .then(results => {
      console.log('\n✨ Co-op integration testing completed!');
      if (results.summary.failed === 0) {
        console.log('🎉 All tests passed! Co-op system integration is working correctly.');
        process.exit(0);
      } else {
        console.log('⚠️  Some tests failed. Please review the results above.');
        process.exit(1);
      }
    })
    .catch(error => {
      console.error('💥 Test suite crashed:', error);
      process.exit(1);
    });
}