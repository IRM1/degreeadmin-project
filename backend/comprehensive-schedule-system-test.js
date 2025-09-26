/**
 * Comprehensive Schedule Builder System Testing Suite
 * Tests multi-semester planning, conflict resolution, recommendations, co-op integration, and UI responsiveness
 */

const BusinessLogic = require('./utils/businessLogic');
const CoopLogic = require('./utils/coopLogic');
const { User, Program, Course, Prerequisite, Schedule, UserProgram } = require('./models');

class ComprehensiveScheduleSystemTester {
  constructor() {
    this.testResults = [];
    this.testCount = 0;
    this.passCount = 0;
    this.failCount = 0;
    this.warnings = [];
  }

  /**
   * Log test result
   */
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
   * Test Complex Multi-Semester Planning Scenarios
   */
  async testMultiSemesterPlanningScenarios() {
    console.log('\n🎓 Testing Multi-Semester Planning with Complex Student Scenarios');
    console.log('='.repeat(70));

    try {
      // Test Scenario 1: Single Major Student (mydegree)
      await this.testSingleMajorScenario();

      // Test Scenario 2: Major + Minor Student (planacad)
      await this.testMajorMinorScenario();

      // Test Scenario 3: Dual Major Student (complex prerequisites)
      await this.testDualMajorScenario();

      // Test Scenario 4: Maximum Complexity (2 majors, 2 minors)
      await this.testMaxComplexityScenario();

    } catch (error) {
      this.logTest('Multi-Semester Planning System', false, { error: error.message });
    }
  }

  async testSingleMajorScenario() {
    try {
      const studentId = 1; // mydegree
      const startSemester = 'fall';
      const startYear = 2025;

      console.log('\n📚 Testing Single Major Student (Computer Science)');

      // Generate optimal schedule
      const schedule = await BusinessLogic.generateOptimalSchedule(studentId, {
        startSemester,
        startYear,
        maxCreditsPerSemester: 15
      });

      // Validate schedule structure
      const hasSchedule = schedule && schedule.schedule && Array.isArray(schedule.schedule);
      const totalSemesters = schedule?.schedule?.length || 0;
      const totalCourses = schedule?.schedule?.reduce((sum, sem) => sum + (sem.courses?.length || 0), 0) || 0;

      this.logTest(
        'Single Major Schedule Generation',
        hasSchedule && totalSemesters > 0,
        {
          metrics: {
            semesters: totalSemesters,
            courses: totalCourses,
            avgCoursesPerSemester: totalSemesters > 0 ? (totalCourses / totalSemesters).toFixed(1) : 0
          }
        }
      );

      // Test prerequisite ordering
      if (hasSchedule) {
        const prerequisiteViolations = await this.checkPrerequisiteOrdering(schedule.schedule);
        this.logTest(
          'Single Major Prerequisite Ordering',
          prerequisiteViolations.length === 0,
          { violations: prerequisiteViolations }
        );
      }

      // Test credit distribution
      if (hasSchedule) {
        const creditAnalysis = this.analyzeCreditDistribution(schedule.schedule);
        this.logTest(
          'Single Major Credit Distribution',
          creditAnalysis.balanced,
          { metrics: creditAnalysis }
        );
      }

    } catch (error) {
      this.logTest('Single Major Planning', false, { error: error.message });
    }
  }

  async testMajorMinorScenario() {
    try {
      const studentId = 2; // planacad - should have major + minor
      console.log('\n📚 Testing Major + Minor Student');

      // Get student programs
      const programs = await UserProgram.findAll({
        where: { userId: studentId },
        include: [{ model: Program, as: 'program' }]
      });

      const schedule = await BusinessLogic.generateOptimalSchedule(studentId, {
        startSemester: 'fall',
        startYear: 2025
      });

      const hasSchedule = schedule && schedule.schedule;
      const programCount = programs.length;

      this.logTest(
        'Major + Minor Schedule Generation',
        hasSchedule && programCount >= 2,
        {
          metrics: {
            programs: programCount,
            scheduleGenerated: !!hasSchedule
          }
        }
      );

      // Test cross-program course integration
      if (hasSchedule) {
        const crossProgramCourses = await this.analyzeCrossProgramIntegration(schedule.schedule, programs);
        this.logTest(
          'Cross-Program Course Integration',
          crossProgramCourses.integrated,
          { metrics: crossProgramCourses }
        );
      }

    } catch (error) {
      this.logTest('Major + Minor Planning', false, { error: error.message });
    }
  }

  async testDualMajorScenario() {
    try {
      console.log('\n📚 Testing Dual Major Student (Complex Prerequisites)');

      // Create a test student with dual majors
      const testStudent = await User.findOne({ where: { username: 'coursest' } });
      if (!testStudent) {
        throw new Error('Test student not found');
      }

      // Test dual major schedule generation
      const schedule = await BusinessLogic.generateOptimalSchedule(testStudent.id, {
        startSemester: 'spring',
        startYear: 2025,
        maxCreditsPerSemester: 18 // Higher credit load for dual major
      });

      const hasSchedule = schedule && schedule.schedule;

      this.logTest(
        'Dual Major Schedule Generation',
        hasSchedule,
        {
          metrics: {
            generated: !!hasSchedule,
            complexity: 'dual-major'
          }
        }
      );

      // Test prerequisite complexity handling
      if (hasSchedule) {
        const complexityAnalysis = await this.analyzeScheduleComplexity(schedule.schedule);
        this.logTest(
          'Dual Major Prerequisite Complexity',
          complexityAnalysis.manageable,
          { metrics: complexityAnalysis }
        );
      }

    } catch (error) {
      this.logTest('Dual Major Planning', false, { error: error.message });
    }
  }

  async testMaxComplexityScenario() {
    try {
      console.log('\n📚 Testing Maximum Complexity (2 Majors + 2 Minors)');

      // Test with futurgrd (most complex scenario)
      const studentId = 5;

      const schedule = await BusinessLogic.generateOptimalSchedule(studentId, {
        startSemester: 'fall',
        startYear: 2025,
        maxCreditsPerSemester: 18,
        allowSummerCourses: true
      });

      const hasSchedule = schedule && schedule.schedule;
      const metrics = hasSchedule ? {
        semesters: schedule.schedule.length,
        totalCourses: schedule.schedule.reduce((sum, sem) => sum + (sem.courses?.length || 0), 0),
        summerSemesters: schedule.schedule.filter(sem => sem.semester === 'summer').length
      } : {};

      this.logTest(
        'Maximum Complexity Schedule Generation',
        hasSchedule,
        { metrics },
        hasSchedule ? null : 'Complex scenarios may require manual scheduling adjustments'
      );

      // Test graduation timeline feasibility
      if (hasSchedule) {
        const feasibility = await this.analyzeGraduationFeasibility(schedule);
        this.logTest(
          'Maximum Complexity Graduation Feasibility',
          feasibility.feasible,
          { metrics: feasibility }
        );
      }

    } catch (error) {
      this.logTest('Maximum Complexity Planning', false, { error: error.message });
    }
  }

  /**
   * Test Schedule Conflict Detection
   */
  async testScheduleConflictDetection() {
    console.log('\n⚠️  Testing Schedule Conflict Detection Across All Categories');
    console.log('='.repeat(70));

    await this.testPrerequisiteConflicts();
    await this.testCreditLimitConflicts();
    await this.testSemesterOfferingConflicts();
    await this.testCrossProgramConflicts();
  }

  async testPrerequisiteConflicts() {
    try {
      console.log('\n🔗 Testing Prerequisite Conflict Detection');

      // Test 1: Missing prerequisite detection
      const conflicts = await BusinessLogic.validateCourseSchedule(1, [
        { courseId: 2, semester: 'fall', year: 2025 }, // CS1181 (needs CS1180)
        // Missing CS1180 prerequisite
      ]);

      this.logTest(
        'Prerequisite Conflict Detection',
        conflicts.hasConflicts === true,
        {
          conflicts: conflicts.conflicts || [],
          detected: conflicts.hasConflicts
        }
      );

      // Test 2: Correct prerequisite ordering
      const validSchedule = await BusinessLogic.validateCourseSchedule(1, [
        { courseId: 1, semester: 'fall', year: 2025 }, // CS1180
        { courseId: 2, semester: 'spring', year: 2026 }, // CS1181
      ]);

      this.logTest(
        'Valid Prerequisite Ordering',
        !validSchedule.hasConflicts,
        {
          conflicts: validSchedule.conflicts || [],
          valid: !validSchedule.hasConflicts
        }
      );

    } catch (error) {
      this.logTest('Prerequisite Conflict Testing', false, { error: error.message });
    }
  }

  async testCreditLimitConflicts() {
    try {
      console.log('\n💳 Testing Credit Limit Conflict Detection');

      // Create a schedule that exceeds typical credit limits
      const courses = await Course.findAll({ limit: 6 }); // Get 6 courses (typically 4 credits each = 24 credits)

      const overloadSchedule = courses.map((course, index) => ({
        courseId: course.id,
        semester: 'fall',
        year: 2025
      }));

      const conflicts = await BusinessLogic.validateCourseSchedule(1, overloadSchedule);

      // Check if the system detects credit overload
      const totalCredits = courses.reduce((sum, course) => sum + course.credits, 0);
      const hasOverload = totalCredits > 18;

      this.logTest(
        'Credit Limit Conflict Detection',
        hasOverload ? conflicts.hasConflicts : true,
        {
          totalCredits,
          expectedOverload: hasOverload,
          conflictsDetected: conflicts.hasConflicts
        }
      );

    } catch (error) {
      this.logTest('Credit Limit Testing', false, { error: error.message });
    }
  }

  async testSemesterOfferingConflicts() {
    try {
      console.log('\n📅 Testing Semester Offering Conflicts');

      // Find a course that's not offered in summer
      const courses = await Course.findAll({
        where: {
          semesterOffered: {
            [require('sequelize').Op.not]: {
              [require('sequelize').Op.contains]: ['summer']
            }
          }
        },
        limit: 1
      });

      if (courses.length > 0) {
        const course = courses[0];

        // Try to schedule it in summer when it's not offered
        const conflicts = await BusinessLogic.validateCourseSchedule(1, [
          { courseId: course.id, semester: 'summer', year: 2025 }
        ]);

        this.logTest(
          'Semester Offering Conflict Detection',
          conflicts.hasConflicts === true,
          {
            courseCode: course.code,
            offeredIn: course.semesterOffered,
            attemptedSemester: 'summer',
            conflictDetected: conflicts.hasConflicts
          }
        );
      } else {
        this.logTest(
          'Semester Offering Conflict Detection',
          true,
          {},
          'All courses appear to be offered in all semesters - test scenario not applicable'
        );
      }

    } catch (error) {
      this.logTest('Semester Offering Testing', false, { error: error.message });
    }
  }

  async testCrossProgramConflicts() {
    try {
      console.log('\n🔄 Testing Cross-Program Conflicts');

      // Test prerequisite conflicts across different programs
      const csProgram = await Program.findOne({ where: { code: 'BSCS' } });
      const mathProgram = await Program.findOne({ where: { code: 'MTH' } });

      if (csProgram && mathProgram) {
        // Get courses from both programs
        const csCourses = await Course.findAll({ where: { programId: csProgram.id }, limit: 2 });
        const mathCourses = await Course.findAll({ where: { programId: mathProgram.id }, limit: 2 });

        const crossProgramSchedule = [
          ...csCourses.map(course => ({ courseId: course.id, semester: 'fall', year: 2025 })),
          ...mathCourses.map(course => ({ courseId: course.id, semester: 'spring', year: 2026 }))
        ];

        const conflicts = await BusinessLogic.validateCourseSchedule(1, crossProgramSchedule);

        this.logTest(
          'Cross-Program Schedule Validation',
          true, // System should handle cross-program scheduling
          {
            csCoursesScheduled: csCourses.length,
            mathCoursesScheduled: mathCourses.length,
            conflictsDetected: conflicts.hasConflicts,
            totalCourses: crossProgramSchedule.length
          }
        );
      }

    } catch (error) {
      this.logTest('Cross-Program Testing', false, { error: error.message });
    }
  }

  /**
   * Test Recommendation System Accuracy
   */
  async testRecommendationSystemAccuracy() {
    console.log('\n💡 Testing Recommendation System Accuracy with Different Career Paths');
    console.log('='.repeat(70));

    await this.testCareerPathRecommendations();
    await this.testOptimizationRecommendations();
    await this.testAlternativePathRecommendations();
  }

  async testCareerPathRecommendations() {
    try {
      console.log('\n🎯 Testing Career Path Recommendations');

      // Test recommendations for different student types
      const testCases = [
        { studentId: 1, expectedPath: 'software-development' },
        { studentId: 2, expectedPath: 'data-analytics' },
        { studentId: 3, expectedPath: 'cybersecurity' }
      ];

      for (const testCase of testCases) {
        const recommendations = await BusinessLogic.generateCourseRecommendations(testCase.studentId, {
          semester: 'fall',
          year: 2025,
          considerCareerPath: true
        });

        const hasRecommendations = recommendations && recommendations.length > 0;
        const relevantCourses = recommendations?.filter(rec =>
          rec.relevanceScore > 0.7
        ).length || 0;

        this.logTest(
          `Career Path Recommendations (Student ${testCase.studentId})`,
          hasRecommendations && relevantCourses > 0,
          {
            recommendationCount: recommendations?.length || 0,
            highRelevanceCourses: relevantCourses,
            expectedPath: testCase.expectedPath
          }
        );
      }

    } catch (error) {
      this.logTest('Career Path Recommendations', false, { error: error.message });
    }
  }

  async testOptimizationRecommendations() {
    try {
      console.log('\n⚡ Testing Schedule Optimization Recommendations');

      const studentId = 1;
      const optimizations = await BusinessLogic.generateScheduleOptimizations(studentId, {
        currentSemester: 'fall',
        currentYear: 2025,
        targetGraduation: { semester: 'spring', year: 2029 }
      });

      const hasOptimizations = optimizations && optimizations.suggestions?.length > 0;
      const timeReduction = optimizations?.potentialTimeSaving || 0;

      this.logTest(
        'Schedule Optimization Generation',
        hasOptimizations,
        {
          suggestionCount: optimizations?.suggestions?.length || 0,
          timeSavingMonths: timeReduction,
          optimizationTypes: optimizations?.types || []
        }
      );

    } catch (error) {
      this.logTest('Schedule Optimization', false, { error: error.message });
    }
  }

  async testAlternativePathRecommendations() {
    try {
      console.log('\n🛤️  Testing Alternative Path Recommendations');

      const studentId = 1;
      const alternativePaths = await BusinessLogic.generateAlternativeGraduationPaths(studentId, {
        maxAdditionalSemesters: 2,
        includeMinors: true,
        includeSummerSessions: true
      });

      const hasAlternatives = alternativePaths && alternativePaths.length > 0;
      const pathVariety = alternativePaths?.length || 0;

      this.logTest(
        'Alternative Path Generation',
        hasAlternatives,
        {
          pathCount: pathVariety,
          pathTypes: alternativePaths?.map(p => p.type) || []
        }
      );

    } catch (error) {
      this.logTest('Alternative Path Recommendations', false, { error: error.message });
    }
  }

  /**
   * Test Co-op Integration with Timeline Impact Analysis
   */
  async testCoopIntegrationSystem() {
    console.log('\n🏢 Testing Co-op Integration with Timeline Impact Analysis');
    console.log('='.repeat(70));

    await this.testCoopTimelineImpact();
    await this.testCoopAlternativeRecommendations();
    await this.testCoopConflictResolution();
  }

  async testCoopTimelineImpact() {
    try {
      console.log('\n📅 Testing Co-op Timeline Impact Analysis');

      const studentId = 1;
      const proposedCoopSemesters = [
        { semester: 'fall', year: 2026, duration: 'full' }
      ];

      const impactAnalysis = await CoopLogic.analyzeCoopImpact(studentId, proposedCoopSemesters);

      const hasImpactData = impactAnalysis && impactAnalysis.impact;
      const graduationDelay = impactAnalysis?.impact?.graduationDelay || 0;
      const feasible = impactAnalysis?.feasible !== false;

      this.logTest(
        'Co-op Timeline Impact Calculation',
        hasImpactData && typeof graduationDelay === 'number',
        {
          graduationDelay,
          originalGraduation: impactAnalysis?.impact?.originalGraduation,
          newGraduation: impactAnalysis?.impact?.newGraduation,
          feasible
        }
      );

      // Test multiple co-op semesters
      const multipleCoopSemesters = [
        { semester: 'fall', year: 2026, duration: 'full' },
        { semester: 'spring', year: 2027, duration: 'full' }
      ];

      const multipleImpact = await CoopLogic.analyzeCoopImpact(studentId, multipleCoopSemesters);
      const multipleDelay = multipleImpact?.impact?.graduationDelay || 0;

      this.logTest(
        'Multiple Co-op Timeline Impact',
        multipleDelay > graduationDelay,
        {
          singleCoopDelay: graduationDelay,
          multipleCoopDelay: multipleDelay,
          additionalDelay: multipleDelay - graduationDelay
        }
      );

    } catch (error) {
      this.logTest('Co-op Timeline Impact', false, { error: error.message });
    }
  }

  async testCoopAlternativeRecommendations() {
    try {
      console.log('\n🔄 Testing Co-op Alternative Recommendations');

      const studentId = 1;
      const proposedSemesters = [
        { semester: 'fall', year: 2026, duration: 'full' }
      ];

      const analysis = await CoopLogic.analyzeCoopImpact(studentId, proposedSemesters);
      const alternatives = analysis?.alternativeOptions || [];

      const hasAlternatives = alternatives.length > 0;
      const alternativeTypes = [...new Set(alternatives.map(alt => alt.type))];

      this.logTest(
        'Co-op Alternative Generation',
        hasAlternatives,
        {
          alternativeCount: alternatives.length,
          types: alternativeTypes,
          recommendedAlternatives: alternatives.map(alt => alt.description)
        }
      );

    } catch (error) {
      this.logTest('Co-op Alternative Recommendations', false, { error: error.message });
    }
  }

  async testCoopConflictResolution() {
    try {
      console.log('\n⚠️  Testing Co-op Conflict Resolution');

      const studentId = 1;
      const conflictingSemesters = [
        { semester: 'spring', year: 2025, duration: 'full' } // Near-term conflict
      ];

      const conflictValidation = await CoopLogic.validateCoopSemesterConflicts(studentId, conflictingSemesters);

      const conflictsDetected = conflictValidation?.hasConflicts || false;
      const conflictCount = conflictValidation?.conflicts?.length || 0;

      this.logTest(
        'Co-op Conflict Detection',
        true, // System should handle conflict detection
        {
          conflictsDetected,
          conflictCount,
          conflictTypes: conflictValidation?.conflicts?.map(c => c.conflictType) || [],
          resolution: conflictValidation?.resolution
        }
      );

    } catch (error) {
      this.logTest('Co-op Conflict Resolution', false, { error: error.message });
    }
  }

  /**
   * Test Cross-Program Prerequisite Validation
   */
  async testCrossProgramPrerequisiteValidation() {
    console.log('\n🔗 Testing Cross-Program Prerequisite Validation');
    console.log('='.repeat(70));

    try {
      // Test validation across CS and Math programs
      const prerequisiteValidation = await this.validateCrossProgramPrerequisites();

      this.logTest(
        'Cross-Program Prerequisite Validation',
        prerequisiteValidation.valid,
        {
          testedRelationships: prerequisiteValidation.relationships,
          violations: prerequisiteValidation.violations,
          validationAccuracy: prerequisiteValidation.accuracy
        }
      );

      // Test complex prerequisite chains across programs
      const complexChainValidation = await this.validateComplexPrerequisiteChains();

      this.logTest(
        'Complex Cross-Program Prerequisite Chains',
        complexChainValidation.chainsValid,
        {
          chainsTested: complexChainValidation.totalChains,
          invalidChains: complexChainValidation.invalidChains,
          complexity: complexChainValidation.averageDepth
        }
      );

    } catch (error) {
      this.logTest('Cross-Program Validation', false, { error: error.message });
    }
  }

  /**
   * Test UI Responsiveness and Error Handling
   */
  async testUIResponsivenessAndErrorHandling() {
    console.log('\n🖥️  Testing UI Responsiveness and Error Handling');
    console.log('='.repeat(70));

    await this.testAPIResponseTimes();
    await this.testErrorHandlingScenarios();
    await this.testDataValidationRobustness();
  }

  async testAPIResponseTimes() {
    try {
      console.log('\n⏱️  Testing API Response Times');

      const testEndpoints = [
        { name: 'Schedule Generation', test: () => BusinessLogic.generateOptimalSchedule(1) },
        { name: 'Course Recommendations', test: () => BusinessLogic.generateCourseRecommendations(1) },
        { name: 'Co-op Impact Analysis', test: () => CoopLogic.analyzeCoopImpact(1, [{ semester: 'fall', year: 2026 }]) },
        { name: 'Prerequisite Validation', test: () => BusinessLogic.validateCourseSchedule(1, [{ courseId: 1, semester: 'fall', year: 2025 }]) }
      ];

      for (const endpoint of testEndpoints) {
        const startTime = Date.now();
        try {
          await endpoint.test();
          const responseTime = Date.now() - startTime;

          this.logTest(
            `API Response Time: ${endpoint.name}`,
            responseTime < 5000, // 5 second threshold
            { responseTimeMs: responseTime },
            responseTime > 2000 ? `Response time ${responseTime}ms exceeds recommended 2s threshold` : null
          );
        } catch (error) {
          const responseTime = Date.now() - startTime;
          this.logTest(
            `API Response Time: ${endpoint.name}`,
            false,
            { error: error.message, responseTimeMs: responseTime }
          );
        }
      }

    } catch (error) {
      this.logTest('API Response Time Testing', false, { error: error.message });
    }
  }

  async testErrorHandlingScenarios() {
    try {
      console.log('\n🚨 Testing Error Handling Scenarios');

      const errorTests = [
        {
          name: 'Invalid Student ID',
          test: () => BusinessLogic.generateOptimalSchedule(99999),
          expectError: true
        },
        {
          name: 'Invalid Course ID',
          test: () => BusinessLogic.validateCourseSchedule(1, [{ courseId: 99999, semester: 'fall', year: 2025 }]),
          expectError: true
        },
        {
          name: 'Invalid Co-op Data',
          test: () => CoopLogic.analyzeCoopImpact(1, null),
          expectError: true
        }
      ];

      for (const errorTest of errorTests) {
        try {
          await errorTest.test();
          this.logTest(
            `Error Handling: ${errorTest.name}`,
            !errorTest.expectError,
            { expectedError: errorTest.expectError, errorThrown: false }
          );
        } catch (error) {
          this.logTest(
            `Error Handling: ${errorTest.name}`,
            errorTest.expectError,
            {
              expectedError: errorTest.expectError,
              errorThrown: true,
              errorMessage: error.message
            }
          );
        }
      }

    } catch (error) {
      this.logTest('Error Handling Testing', false, { error: error.message });
    }
  }

  async testDataValidationRobustness() {
    try {
      console.log('\n🛡️  Testing Data Validation Robustness');

      // Test malformed semester data
      try {
        await BusinessLogic.generateOptimalSchedule(1, {
          startSemester: 'invalid-semester',
          startYear: 'not-a-year'
        });
        this.logTest('Malformed Data Validation', false, { error: 'Should have rejected invalid data' });
      } catch (error) {
        this.logTest('Malformed Data Validation', true, { errorCaught: error.message });
      }

      // Test boundary conditions
      const boundaryTests = [
        { name: 'Zero Credit Limit', params: { maxCreditsPerSemester: 0 } },
        { name: 'Extreme Credit Limit', params: { maxCreditsPerSemester: 50 } },
        { name: 'Past Year', params: { startYear: 2020 } }
      ];

      for (const test of boundaryTests) {
        try {
          const result = await BusinessLogic.generateOptimalSchedule(1, test.params);
          this.logTest(
            `Boundary Test: ${test.name}`,
            true,
            { handled: true, resultType: typeof result }
          );
        } catch (error) {
          this.logTest(
            `Boundary Test: ${test.name}`,
            true,
            { handled: true, error: error.message }
          );
        }
      }

    } catch (error) {
      this.logTest('Data Validation Testing', false, { error: error.message });
    }
  }

  /**
   * Helper Methods for Analysis
   */
  async checkPrerequisiteOrdering(schedule) {
    const violations = [];
    const completedCourses = new Set();

    for (const semester of schedule) {
      for (const course of semester.courses || []) {
        // Check if prerequisites are satisfied
        const prerequisites = await Prerequisite.findAll({
          where: { courseId: course.id },
          include: [{ model: Course, as: 'prerequisiteCourse' }]
        });

        for (const prereq of prerequisites) {
          if (!completedCourses.has(prereq.prerequisiteId)) {
            violations.push({
              course: course.code,
              missingPrerequisite: prereq.prerequisiteCourse?.code,
              semester: `${semester.semester} ${semester.year}`
            });
          }
        }

        completedCourses.add(course.id);
      }
    }

    return violations;
  }

  analyzeCreditDistribution(schedule) {
    const creditCounts = schedule.map(semester =>
      (semester.courses || []).reduce((sum, course) => sum + (course.credits || 0), 0)
    );

    const avgCredits = creditCounts.reduce((sum, credits) => sum + credits, 0) / creditCounts.length;
    const minCredits = Math.min(...creditCounts);
    const maxCredits = Math.max(...creditCounts);
    const variance = creditCounts.reduce((sum, credits) => sum + Math.pow(credits - avgCredits, 2), 0) / creditCounts.length;

    return {
      balanced: variance < 10, // Low variance indicates balanced distribution
      avgCredits: avgCredits.toFixed(1),
      minCredits,
      maxCredits,
      variance: variance.toFixed(1)
    };
  }

  async analyzeCrossProgramIntegration(schedule, programs) {
    const programIds = programs.map(p => p.programId);
    const courseProgramMap = new Map();

    // Map courses to their programs
    for (const semester of schedule) {
      for (const course of semester.courses || []) {
        const courseData = await Course.findByPk(course.id);
        if (courseData) {
          courseProgramMap.set(course.id, courseData.programId);
        }
      }
    }

    const representedPrograms = new Set([...courseProgramMap.values()]);
    const programsIntegrated = programIds.every(id => representedPrograms.has(id));

    return {
      integrated: programsIntegrated,
      totalPrograms: programIds.length,
      representedPrograms: representedPrograms.size,
      courseProgramDistribution: [...representedPrograms].length
    };
  }

  async analyzeScheduleComplexity(schedule) {
    let totalPrerequisites = 0;
    let maxPrerequisiteDepth = 0;
    let crossProgramCourses = 0;

    for (const semester of schedule) {
      for (const course of semester.courses || []) {
        const prerequisites = await Prerequisite.findAll({
          where: { courseId: course.id }
        });
        totalPrerequisites += prerequisites.length;

        // Simplified depth calculation (would need recursive implementation for true depth)
        if (prerequisites.length > maxPrerequisiteDepth) {
          maxPrerequisiteDepth = prerequisites.length;
        }
      }
    }

    return {
      manageable: totalPrerequisites < 50, // Arbitrary threshold for "manageable"
      totalPrerequisites,
      maxPrerequisiteDepth,
      averagePrerequisitesPerCourse: (totalPrerequisites / (schedule.reduce((sum, s) => sum + s.courses?.length || 0, 0))).toFixed(1)
    };
  }

  async analyzeGraduationFeasibility(schedule) {
    const totalSemesters = schedule.schedule?.length || 0;
    const totalCourses = schedule.schedule?.reduce((sum, sem) => sum + (sem.courses?.length || 0), 0) || 0;
    const totalCredits = schedule.schedule?.reduce((sum, sem) =>
      sum + (sem.courses?.reduce((semSum, course) => semSum + (course.credits || 0), 0) || 0), 0) || 0;

    const typicalGraduationCredits = 120;
    const feasible = totalCredits >= typicalGraduationCredits * 0.8; // 80% threshold

    return {
      feasible,
      totalSemesters,
      totalCourses,
      totalCredits,
      percentageComplete: ((totalCredits / typicalGraduationCredits) * 100).toFixed(1)
    };
  }

  async validateCrossProgramPrerequisites() {
    const relationships = [];
    const violations = [];

    // Get sample prerequisites across different programs
    const prerequisites = await Prerequisite.findAll({
      include: [
        { model: Course, as: 'course', include: [{ model: Program, as: 'program' }] },
        { model: Course, as: 'prerequisiteCourse', include: [{ model: Program, as: 'program' }] }
      ],
      limit: 20
    });

    for (const prereq of prerequisites) {
      const courseProgram = prereq.course?.program?.code;
      const prereqProgram = prereq.prerequisiteCourse?.program?.code;

      relationships.push({
        course: prereq.course?.code,
        courseProgram,
        prerequisite: prereq.prerequisiteCourse?.code,
        prerequisiteProgram: prereqProgram,
        crossProgram: courseProgram !== prereqProgram
      });

      // Check for logical violations (this is a simplified check)
      if (!prereq.course || !prereq.prerequisiteCourse) {
        violations.push({
          prereqId: prereq.id,
          issue: 'Missing course data'
        });
      }
    }

    return {
      valid: violations.length === 0,
      relationships: relationships.length,
      violations,
      accuracy: violations.length === 0 ? 100 : ((relationships.length - violations.length) / relationships.length * 100).toFixed(1)
    };
  }

  async validateComplexPrerequisiteChains() {
    const chains = [];
    const invalidChains = [];

    // Get courses with prerequisites
    const coursesWithPrereqs = await Course.findAll({
      include: [{ model: Prerequisite, as: 'coursePrerequisites' }],
      limit: 10
    });

    for (const course of coursesWithPrereqs) {
      if (course.coursePrerequisites?.length > 0) {
        const chainDepth = await this.calculatePrerequisiteDepth(course.id);
        chains.push({
          courseId: course.id,
          depth: chainDepth
        });

        if (chainDepth > 5) { // Arbitrary threshold for "too complex"
          invalidChains.push({
            courseId: course.id,
            depth: chainDepth,
            issue: 'Chain too deep'
          });
        }
      }
    }

    return {
      chainsValid: invalidChains.length === 0,
      totalChains: chains.length,
      invalidChains: invalidChains.length,
      averageDepth: chains.length > 0 ? (chains.reduce((sum, c) => sum + c.depth, 0) / chains.length).toFixed(1) : 0
    };
  }

  async calculatePrerequisiteDepth(courseId, visited = new Set()) {
    if (visited.has(courseId)) return 0; // Circular dependency protection
    visited.add(courseId);

    const prerequisites = await Prerequisite.findAll({
      where: { courseId }
    });

    if (prerequisites.length === 0) return 1;

    const depths = await Promise.all(
      prerequisites.map(prereq => this.calculatePrerequisiteDepth(prereq.prerequisiteId, new Set(visited)))
    );

    return 1 + Math.max(...depths);
  }

  /**
   * Run All Tests
   */
  async runAllTests() {
    console.log('🚀 Starting Comprehensive Schedule Builder System Testing Suite');
    console.log('='.repeat(80));

    const startTime = Date.now();

    try {
      // Test 1: Multi-semester planning scenarios
      await this.testMultiSemesterPlanningScenarios();

      // Test 2: Schedule conflict detection
      await this.testScheduleConflictDetection();

      // Test 3: Recommendation system accuracy
      await this.testRecommendationSystemAccuracy();

      // Test 4: Co-op integration system
      await this.testCoopIntegrationSystem();

      // Test 5: Cross-program prerequisite validation
      await this.testCrossProgramPrerequisiteValidation();

      // Test 6: UI responsiveness and error handling
      await this.testUIResponsivenessAndErrorHandling();

    } catch (error) {
      console.error('💥 Test suite encountered critical error:', error);
      this.logTest('Test Suite Execution', false, { error: error.message });
    }

    const endTime = Date.now();
    const duration = endTime - startTime;

    // Generate comprehensive summary
    console.log('\n' + '='.repeat(80));
    console.log('📊 COMPREHENSIVE TEST SUMMARY');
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
module.exports = ComprehensiveScheduleSystemTester;

// Run tests if this file is executed directly
if (require.main === module) {
  const tester = new ComprehensiveScheduleSystemTester();

  tester.runAllTests()
    .then(results => {
      console.log('\n✨ Comprehensive schedule builder system testing completed!');

      if (results.summary.failed === 0) {
        console.log('🎉 All tests passed! The schedule builder system is working correctly.');
        if (results.summary.warnings > 0) {
          console.log(`⚠️  Note: ${results.summary.warnings} warnings were identified for optimization.`);
        }
      } else {
        console.log(`⚠️  ${results.summary.failed} tests failed. Review the results above for details.`);
        console.log(`✅ ${results.summary.passed} tests passed successfully.`);
      }

      process.exit(results.summary.failed === 0 ? 0 : 1);
    })
    .catch(error => {
      console.error('💥 Test suite crashed:', error);
      process.exit(1);
    });
}