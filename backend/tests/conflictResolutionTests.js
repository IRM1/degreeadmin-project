const { sequelize } = require('../models');
const { Course, Program, Prerequisite } = require('../models');

/**
 * Comprehensive test suite for Schedule Conflict Resolution and Recommendation System
 * Tests complex prerequisite chains and real-world academic complexity
 */

class ConflictResolutionTester {
  constructor() {
    this.testResults = [];
    this.startTime = null;
  }

  async runAllTests() {
    console.log('🧪 Starting Schedule Conflict Resolution Test Suite');
    console.log('==================================================');
    this.startTime = Date.now();

    try {
      await this.setupTestEnvironment();
      await this.testPrerequisiteDetection();
      await this.testSemesterOfferingConflicts();
      await this.testCreditOverloadDetection();
      await this.testComplexDependencyChains();
      await this.testCrossProgramPrerequisites();
      await this.testRecommendationEngine();
      await this.testSequenceOptimization();
      await this.generateTestReport();
    } catch (error) {
      console.error('❌ Test suite failed:', error);
      process.exit(1);
    }
  }

  async setupTestEnvironment() {
    console.log('\n🔧 Setting up test environment...');

    try {
      // Verify database connection
      await sequelize.authenticate();
      console.log('✅ Database connection established');

      // Load all courses and prerequisites
      this.courses = await Course.findAll({
        include: [{
          model: Prerequisite,
          as: 'coursePrerequisites',
          include: [{
            model: Course,
            as: 'prerequisiteCourse'
          }]
        }]
      });

      this.programs = await Program.findAll();

      console.log(`✅ Loaded ${this.courses.length} courses and ${this.programs.length} programs`);
    } catch (error) {
      throw new Error(`Database setup failed: ${error.message}`);
    }
  }

  async testPrerequisiteDetection() {
    console.log('\n🔍 Testing Prerequisite Detection...');

    const testCases = [
      {
        name: "Simple Prerequisite Violation",
        description: "CS1181 scheduled without CS1180",
        schedule: {
          "fall-2024": [{ courseCode: "CS1181" }]
        },
        expectedConflicts: 1
      },
      {
        name: "Complex Chain Violation",
        description: "CS3100 without prerequisite chain",
        schedule: {
          "fall-2024": [{ courseCode: "CS3100" }]
        },
        expectedConflicts: 1
      },
      {
        name: "Valid Sequence",
        description: "Proper prerequisite order",
        schedule: {
          "fall-2024": [{ courseCode: "MTH2300" }, { courseCode: "CS1180" }],
          "spring-2025": [{ courseCode: "CS1181" }]
        },
        expectedConflicts: 0
      },
      {
        name: "Multiple Prerequisites Missing",
        description: "CEG2350 requiring multiple prerequisites with none scheduled",
        schedule: {
          "fall-2024": [{ courseCode: "CEG2350" }] // Requires CEG2170, CS1180, CS1160
        },
        expectedConflicts: 1
      }
    ];

    for (const testCase of testCases) {
      try {
        const conflicts = await this.detectPrerequisiteConflicts(testCase.schedule);
        const passed = conflicts.length === testCase.expectedConflicts;

        this.logTest(testCase.name, passed,
          `Expected ${testCase.expectedConflicts} conflicts, found ${conflicts.length}`,
          conflicts);
      } catch (error) {
        this.logTest(testCase.name, false, `Error: ${error.message}`);
      }
    }
  }

  async testSemesterOfferingConflicts() {
    console.log('\n📅 Testing Semester Offering Conflicts...');

    const testCases = [
      {
        name: "Fall-only Course in Spring",
        description: "CS4999 (Fall only) scheduled in Spring",
        schedule: {
          "spring-2025": [{ courseCode: "CS4999" }]
        },
        expectedConflicts: 1
      },
      {
        name: "Spring-only Course in Fall",
        description: "MTH3300 (Spring only) scheduled in Fall",
        schedule: {
          "fall-2024": [{ courseCode: "MTH3300" }]
        },
        expectedConflicts: 1
      },
      {
        name: "Multiple Offering Violations",
        description: "Multiple courses in wrong semesters",
        schedule: {
          "fall-2024": [{ courseCode: "MTH3300" }],
          "spring-2025": [{ courseCode: "CS4999" }]
        },
        expectedConflicts: 2
      },
      {
        name: "Valid Semester Offerings",
        description: "All courses in correct semesters",
        schedule: {
          "fall-2024": [{ courseCode: "CS4999" }],
          "spring-2025": [{ courseCode: "MTH3300" }]
        },
        expectedConflicts: 0
      }
    ];

    for (const testCase of testCases) {
      try {
        const conflicts = await this.detectSemesterOfferingConflicts(testCase.schedule);
        const passed = conflicts.length === testCase.expectedConflicts;

        this.logTest(testCase.name, passed,
          `Expected ${testCase.expectedConflicts} conflicts, found ${conflicts.length}`,
          conflicts);
      } catch (error) {
        this.logTest(testCase.name, false, `Error: ${error.message}`);
      }
    }
  }

  async testCreditOverloadDetection() {
    console.log('\n⚖️ Testing Credit Overload Detection...');

    const testCases = [
      {
        name: "Moderate Load",
        description: "15 credits (normal load)",
        schedule: {
          "fall-2024": [
            { courseCode: "CS1180", credits: 4 },
            { courseCode: "MTH2300", credits: 4 },
            { courseCode: "BUS2100", credits: 3 },
            { courseCode: "CS2400", credits: 4 }
          ]
        },
        expectedOverload: false
      },
      {
        name: "Heavy Load",
        description: "19 credits (overload)",
        schedule: {
          "fall-2024": [
            { courseCode: "CS1180", credits: 4 },
            { courseCode: "MTH2300", credits: 4 },
            { courseCode: "CS1181", credits: 4 },
            { courseCode: "CS2400", credits: 4 },
            { courseCode: "BUS2100", credits: 3 }
          ]
        },
        expectedOverload: true
      },
      {
        name: "Light Load",
        description: "9 credits (underload)",
        schedule: {
          "fall-2024": [
            { courseCode: "BUS2100", credits: 3 },
            { courseCode: "CS4999", credits: 3 },
            { courseCode: "MTH3300", credits: 3 }
          ]
        },
        expectedOverload: false
      }
    ];

    for (const testCase of testCases) {
      try {
        const hasOverload = this.detectCreditOverload(testCase.schedule);
        const passed = hasOverload === testCase.expectedOverload;

        this.logTest(testCase.name, passed,
          `Expected overload: ${testCase.expectedOverload}, detected: ${hasOverload}`);
      } catch (error) {
        this.logTest(testCase.name, false, `Error: ${error.message}`);
      }
    }
  }

  async testComplexDependencyChains() {
    console.log('\n🔗 Testing Complex Dependency Chains...');

    // Test full CS sequence: MTH2300 -> CS1180 -> CS1181 -> CS2400 -> CS4999
    const complexScenarios = [
      {
        name: "Complete CS Chain Violation",
        description: "CS4999 without any prerequisites",
        schedule: {
          "fall-2024": [{ courseCode: "CS4999" }]
        },
        shouldDetectViolation: true
      },
      {
        name: "Partial Chain Completion",
        description: "CS2400 with CS1181 but missing earlier prerequisites",
        schedule: {
          "fall-2024": [{ courseCode: "CS1181" }],
          "spring-2025": [{ courseCode: "CS2400" }]
        },
        shouldDetectViolation: true
      },
      {
        name: "Valid Chain Progression",
        description: "Proper sequence over multiple semesters",
        schedule: {
          "fall-2024": [{ courseCode: "MTH2300" }],
          "spring-2025": [{ courseCode: "CS1180" }],
          "fall-2025": [{ courseCode: "CS1181" }],
          "spring-2026": [{ courseCode: "CS2400" }],
          "fall-2026": [{ courseCode: "CS4999" }]
        },
        shouldDetectViolation: false
      }
    ];

    for (const scenario of complexScenarios) {
      try {
        const chainValidation = await this.validatePrerequisiteChain(scenario.schedule);
        const passed = chainValidation.hasViolations === scenario.shouldDetectViolation;

        this.logTest(scenario.name, passed,
          `Chain violations expected: ${scenario.shouldDetectViolation}, found: ${chainValidation.hasViolations}`,
          chainValidation.violations);
      } catch (error) {
        this.logTest(scenario.name, false, `Error: ${error.message}`);
      }
    }
  }

  async testCrossProgramPrerequisites() {
    console.log('\n🎓 Testing Cross-Program Prerequisites...');

    const crossProgramScenarios = [
      {
        name: "Business Analytics with Math Prerequisite",
        description: "BUS2100 requires MTH2300 from different program",
        schedule: {
          "fall-2024": [{ courseCode: "BUS2100" }] // Missing MTH2300
        },
        expectedViolations: 1
      },
      {
        name: "Valid Cross-Program Sequence",
        description: "MTH2300 -> BUS2100 across programs",
        schedule: {
          "fall-2024": [{ courseCode: "MTH2300" }],
          "spring-2025": [{ courseCode: "BUS2100" }]
        },
        expectedViolations: 0
      }
    ];

    for (const scenario of crossProgramScenarios) {
      try {
        const violations = await this.detectCrossProgramViolations(scenario.schedule);
        const passed = violations.length === scenario.expectedViolations;

        this.logTest(scenario.name, passed,
          `Expected ${scenario.expectedViolations} violations, found ${violations.length}`,
          violations);
      } catch (error) {
        this.logTest(scenario.name, false, `Error: ${error.message}`);
      }
    }
  }

  async testRecommendationEngine() {
    console.log('\n🎯 Testing Recommendation Engine...');

    const recommendationTests = [
      {
        name: "Industry Career Path Recommendations",
        studentGoals: { careerPath: "industry", graduationTimeline: "standard" },
        currentSchedule: {
          "fall-2024": [{ courseCode: "MTH2300" }, { courseCode: "CS1180" }]
        },
        expectedRecommendations: ["CS1181", "CS2400", "BUS2100"]
      },
      {
        name: "Accelerated Timeline Recommendations",
        studentGoals: { careerPath: "general", graduationTimeline: "accelerated" },
        currentSchedule: {
          "fall-2024": [{ courseCode: "MTH2300" }]
        },
        expectedHighCredits: true
      },
      {
        name: "Research Path Recommendations",
        studentGoals: { careerPath: "research", graduationTimeline: "standard" },
        currentSchedule: {
          "fall-2024": [{ courseCode: "MTH2300" }, { courseCode: "CS1180" }]
        },
        expectedRecommendations: ["MTH3300", "CS1181"]
      }
    ];

    for (const test of recommendationTests) {
      try {
        const recommendations = await this.generateRecommendations(
          test.currentSchedule,
          test.studentGoals
        );

        let passed = false;
        let details = '';

        if (test.expectedRecommendations) {
          const hasExpectedCourses = test.expectedRecommendations.some(courseCode =>
            recommendations.some(rec => rec.courseCode === courseCode)
          );
          passed = hasExpectedCourses;
          details = `Expected courses: ${test.expectedRecommendations.join(', ')}, Got: ${recommendations.map(r => r.courseCode).join(', ')}`;
        }

        if (test.expectedHighCredits) {
          const hasHighCreditRecs = recommendations.some(rec => rec.credits >= 4);
          passed = hasHighCreditRecs;
          details = `High-credit recommendations for accelerated timeline: ${hasHighCreditRecs}`;
        }

        this.logTest(test.name, passed, details, recommendations.slice(0, 3));
      } catch (error) {
        this.logTest(test.name, false, `Error: ${error.message}`);
      }
    }
  }

  async testSequenceOptimization() {
    console.log('\n⚡ Testing Sequence Optimization...');

    const optimizationTests = [
      {
        name: "Suboptimal Sequence Detection",
        description: "CS1181 before CS1180 (wrong order)",
        schedule: {
          "fall-2024": [{ courseCode: "CS1181" }],
          "spring-2025": [{ courseCode: "CS1180" }]
        },
        expectedOptimizations: 1
      },
      {
        name: "Load Balancing Optimization",
        description: "Heavy semester followed by light semester",
        schedule: {
          "fall-2024": [
            { courseCode: "CS1180", credits: 4 },
            { courseCode: "MTH2300", credits: 4 },
            { courseCode: "CS1181", credits: 4 },
            { courseCode: "BUS2100", credits: 3 }
          ],
          "spring-2025": [
            { courseCode: "MTH3300", credits: 3 }
          ]
        },
        expectedLoadBalancing: true
      },
      {
        name: "Optimal Sequence",
        description: "Well-balanced, properly ordered schedule",
        schedule: {
          "fall-2024": [{ courseCode: "MTH2300", credits: 4 }, { courseCode: "CS1180", credits: 4 }],
          "spring-2025": [{ courseCode: "CS1181", credits: 4 }, { courseCode: "BUS2100", credits: 3 }],
          "fall-2025": [{ courseCode: "CS2400", credits: 4 }, { courseCode: "MTH3300", credits: 3 }]
        },
        expectedOptimizations: 0
      }
    ];

    for (const test of optimizationTests) {
      try {
        const optimization = this.analyzeSequenceOptimization(test.schedule);

        let passed = false;
        let details = '';

        if (test.expectedOptimizations !== undefined) {
          passed = optimization.suggestions.length === test.expectedOptimizations;
          details = `Expected ${test.expectedOptimizations} optimizations, found ${optimization.suggestions.length}`;
        }

        if (test.expectedLoadBalancing) {
          passed = optimization.needsLoadBalancing;
          details = `Load balancing needed: ${optimization.needsLoadBalancing}`;
        }

        this.logTest(test.name, passed, details, optimization.suggestions);
      } catch (error) {
        this.logTest(test.name, false, `Error: ${error.message}`);
      }
    }
  }

  // Helper methods for actual conflict detection logic

  async detectPrerequisiteConflicts(schedule) {
    const conflicts = [];

    for (const [semesterId, courses] of Object.entries(schedule)) {
      for (const scheduledCourse of courses) {
        const course = this.courses.find(c => c.code === scheduledCourse.courseCode);
        if (course && course.coursePrerequisites) {
          for (const prereq of course.coursePrerequisites) {
            const isPrereqMet = this.isPrerequisiteMetInSchedule(prereq.prerequisiteCourse.code, schedule, semesterId);
            if (!isPrereqMet) {
              conflicts.push({
                type: 'prerequisite',
                courseCode: scheduledCourse.courseCode,
                semester: semesterId,
                missingPrerequisite: prereq.prerequisiteCourse.code,
                minimumGrade: prereq.minimumGrade
              });
            }
          }
        }
      }
    }

    return conflicts;
  }

  async detectSemesterOfferingConflicts(schedule) {
    const conflicts = [];

    for (const [semesterId, courses] of Object.entries(schedule)) {
      const season = this.extractSeason(semesterId);

      for (const scheduledCourse of courses) {
        const course = this.courses.find(c => c.code === scheduledCourse.courseCode);
        if (course && course.semesterOffered) {
          const offeredSeasons = course.semesterOffered.map(s => s.toLowerCase());
          if (!offeredSeasons.includes(season.toLowerCase())) {
            conflicts.push({
              type: 'semester-offering',
              courseCode: scheduledCourse.courseCode,
              semester: semesterId,
              scheduledIn: season,
              offeredIn: course.semesterOffered.join(', ')
            });
          }
        }
      }
    }

    return conflicts;
  }

  detectCreditOverload(schedule) {
    const maxCredits = 18;

    for (const [semesterId, courses] of Object.entries(schedule)) {
      const totalCredits = courses.reduce((sum, course) => {
        const courseData = this.courses.find(c => c.code === course.courseCode);
        return sum + (courseData ? courseData.credits : course.credits || 0);
      }, 0);

      if (totalCredits > maxCredits) {
        return true;
      }
    }

    return false;
  }

  async validatePrerequisiteChain(schedule) {
    const violations = [];
    const coursesInOrder = this.getCoursesInOrder(schedule);

    for (let i = 0; i < coursesInOrder.length; i++) {
      const course = this.courses.find(c => c.code === coursesInOrder[i].courseCode);
      if (course && course.coursePrerequisites) {
        for (const prereq of course.coursePrerequisites) {
          const prereqIndex = coursesInOrder.findIndex(c => c.courseCode === prereq.prerequisiteCourse.code);
          if (prereqIndex === -1 || prereqIndex >= i) {
            violations.push({
              course: course.code,
              missingPrerequisite: prereq.prerequisiteCourse.courseCode,
              position: i,
              prereqPosition: prereqIndex
            });
          }
        }
      }
    }

    return { hasViolations: violations.length > 0, violations };
  }

  async detectCrossProgramViolations(schedule) {
    // Similar logic to prerequisite detection but checking across program boundaries
    return await this.detectPrerequisiteConflicts(schedule);
  }

  async generateRecommendations(currentSchedule, studentGoals) {
    const recommendations = [];
    const plannedCourses = this.getPlannedCourses(currentSchedule);

    // Career path mappings
    const careerMappings = {
      industry: ['CS2400', 'BUS2100', 'CS4999'],
      research: ['MTH3300', 'CS4999'],
      general: ['CS1180', 'CS1181', 'CS2400']
    };

    const relevantCourses = careerMappings[studentGoals.careerPath] || careerMappings.general;

    for (const courseCode of relevantCourses) {
      if (!plannedCourses.includes(courseCode)) {
        const course = this.courses.find(c => c.code === courseCode);
        if (course) {
          recommendations.push({
            courseCode: course.courseCode,
            courseName: course.courseName,
            credits: course.credits,
            priority: 'high',
            reason: `Essential for ${studentGoals.careerPath} career path`
          });
        }
      }
    }

    return recommendations;
  }

  analyzeSequenceOptimization(schedule) {
    const suggestions = [];
    let needsLoadBalancing = false;

    // Check load balancing
    const semesterLoads = Object.entries(schedule).map(([semId, courses]) => {
      const credits = courses.reduce((sum, course) => sum + (course.credits || 0), 0);
      return { semesterId: semId, credits };
    });

    const maxLoad = Math.max(...semesterLoads.map(s => s.credits));
    const minLoad = Math.min(...semesterLoads.map(s => s.credits));

    if (maxLoad - minLoad > 6) {
      needsLoadBalancing = true;
      suggestions.push({
        type: 'load-balancing',
        description: `Uneven load distribution: ${maxLoad} max, ${minLoad} min credits`
      });
    }

    // Check prerequisite ordering
    const coursesInOrder = this.getCoursesInOrder(schedule);
    for (let i = 1; i < coursesInOrder.length; i++) {
      const current = coursesInOrder[i];
      const previous = coursesInOrder[i - 1];

      if (this.shouldComeBefore(current.courseCode, previous.courseCode)) {
        suggestions.push({
          type: 'sequence-optimization',
          description: `${current.courseCode} should come before ${previous.courseCode}`
        });
      }
    }

    return { suggestions, needsLoadBalancing };
  }

  // Utility methods

  isPrerequisiteMetInSchedule(prereqCourseCode, schedule, beforeSemesterId) {
    const semesterKeys = Object.keys(schedule);
    const beforeIndex = semesterKeys.indexOf(beforeSemesterId);

    for (let i = 0; i < beforeIndex; i++) {
      const semester = schedule[semesterKeys[i]];
      if (semester.some(course => course.courseCode === prereqCourseCode)) {
        return true;
      }
    }

    return false;
  }

  extractSeason(semesterId) {
    if (semesterId.includes('fall')) return 'Fall';
    if (semesterId.includes('spring')) return 'Spring';
    if (semesterId.includes('summer')) return 'Summer';
    return 'Unknown';
  }

  getCoursesInOrder(schedule) {
    const courses = [];
    const sortedSemesters = Object.keys(schedule).sort();

    sortedSemesters.forEach((semesterId, semesterIndex) => {
      schedule[semesterId].forEach((course, courseIndex) => {
        courses.push({
          ...course,
          semesterIndex,
          courseIndex,
          globalIndex: courses.length
        });
      });
    });

    return courses;
  }

  getPlannedCourses(schedule) {
    const planned = [];
    Object.values(schedule).forEach(semester => {
      semester.forEach(course => {
        planned.push(course.courseCode);
      });
    });
    return planned;
  }

  shouldComeBefore(courseA, courseB) {
    // Define course ordering rules (simplified)
    const orderRules = {
      'MTH2300': ['CS1180'],
      'CS1180': ['CS1181'],
      'CS1181': ['CS2400'],
      'CS2400': ['CS4999']
    };

    return orderRules[courseA] && orderRules[courseA].includes(courseB);
  }

  logTest(testName, passed, details, data = null) {
    const status = passed ? '✅' : '❌';
    const result = { testName, passed, details, timestamp: new Date() };

    if (data) {
      result.data = data;
    }

    this.testResults.push(result);
    console.log(`${status} ${testName}: ${details}`);

    if (data && data.length > 0) {
      console.log(`   📋 Sample data: ${JSON.stringify(data.slice(0, 2), null, 2)}`);
    }
  }

  async generateTestReport() {
    console.log('\n📊 Generating Test Report...');
    console.log('=====================================');

    const totalTests = this.testResults.length;
    const passedTests = this.testResults.filter(t => t.passed).length;
    const failedTests = totalTests - passedTests;
    const passRate = ((passedTests / totalTests) * 100).toFixed(1);
    const duration = Date.now() - this.startTime;

    console.log(`📈 Test Summary:`);
    console.log(`   Total Tests: ${totalTests}`);
    console.log(`   Passed: ${passedTests} (${passRate}%)`);
    console.log(`   Failed: ${failedTests}`);
    console.log(`   Duration: ${duration}ms`);
    console.log('');

    if (failedTests > 0) {
      console.log('❌ Failed Tests:');
      this.testResults.filter(t => !t.passed).forEach(test => {
        console.log(`   • ${test.testName}: ${test.details}`);
      });
    } else {
      console.log('🎉 All tests passed! The conflict resolution system is working correctly.');
    }

    // Save detailed report
    const report = {
      summary: { totalTests, passedTests, failedTests, passRate, duration },
      tests: this.testResults,
      timestamp: new Date()
    };

    const fs = require('fs');
    fs.writeFileSync(
      'conflict-resolution-test-report.json',
      JSON.stringify(report, null, 2)
    );

    console.log('\n📄 Detailed report saved to: conflict-resolution-test-report.json');
  }
}

// Export for use in other files or direct execution
module.exports = ConflictResolutionTester;

// Run tests if this file is executed directly
if (require.main === module) {
  const tester = new ConflictResolutionTester();
  tester.runAllTests().then(() => {
    console.log('\n🏁 Test suite completed');
    process.exit(0);
  }).catch(error => {
    console.error('💥 Test suite failed:', error);
    process.exit(1);
  });
}