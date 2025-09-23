const {
  User,
  Program,
  Course,
  ProgramCourse,
  UserProgram,
  Schedule,
  sequelize,
} = require("../models");
const { Op } = require("sequelize");

/**
 * Co-op Timeline Calculator - Analyzes the impact of co-op placements on academic timelines
 * Provides comprehensive analysis for student planning and faculty decision-making
 */
class CoopTimelineCalculator {

  /**
   * Calculate the complete timeline impact of a proposed co-op placement
   * @param {number} studentId - Student ID
   * @param {string} coopSemester - Proposed co-op semester (fall/spring/summer)
   * @param {number} coopYear - Proposed co-op year
   * @param {string} duration - Co-op duration ('1 semester', '2 semesters', etc.)
   * @returns {Object} Complete timeline impact analysis
   */
  static async calculateTimelineImpact(studentId, coopSemester, coopYear, duration) {
    try {
      // Get student and their current academic plan
      const student = await User.findByPk(studentId, {
        include: [
          {
            model: UserProgram,
            where: { status: 'active' },
            include: [{ model: Program }],
            required: false
          }
        ]
      });

      if (!student) {
        throw new Error('Student not found');
      }

      // Get current schedule and course progress
      const currentSchedule = await Schedule.findAll({
        where: { studentId: studentId },
        include: [{ model: Course }],
        order: [['year', 'ASC'], ['semester', 'ASC']]
      });

      // Validate co-op timing parameters
      const validationResult = this.validateCoopTiming(coopSemester, coopYear, duration);
      if (!validationResult.isValid) {
        return {
          success: false,
          errors: validationResult.errors,
          impact: null
        };
      }

      // Calculate affected semesters based on duration
      const affectedSemesters = this.calculateAffectedSemesters(coopSemester, coopYear, duration);

      // Analyze course conflicts and prerequisites
      const courseConflicts = await this.analyzeCourseConflicts(studentId, affectedSemesters);

      // Calculate graduation delay
      const graduationImpact = await this.calculateGraduationDelay(studentId, affectedSemesters);

      // Analyze financial impact
      const financialImpact = this.calculateFinancialImpact(duration, graduationImpact.semesterDelay);

      // Generate alternative timeline suggestions
      const alternatives = await this.suggestAlternativeTimings(studentId, coopSemester, coopYear, duration);

      // Calculate academic standing impact
      const academicImpact = await this.calculateAcademicImpact(studentId, affectedSemesters);

      return {
        success: true,
        impact: {
          coopDetails: {
            semester: coopSemester,
            year: coopYear,
            duration: duration,
            affectedSemesters: affectedSemesters
          },
          graduationImpact: graduationImpact,
          courseConflicts: courseConflicts,
          academicImpact: academicImpact,
          financialImpact: financialImpact,
          alternatives: alternatives,
          recommendation: this.generateRecommendation(graduationImpact, courseConflicts, academicImpact),
          calculatedAt: new Date()
        }
      };

    } catch (error) {
      return {
        success: false,
        error: error.message,
        impact: null
      };
    }
  }

  /**
   * Calculate graduation delay impact
   */
  static async calculateGraduationDelay(studentId, affectedSemesters) {
    // Get student's active programs and their requirements
    const userPrograms = await UserProgram.findAll({
      where: { userId: studentId, status: "active" },
      include: [
        {
          model: Program,
          include: [{
            model: ProgramCourse,
            include: [{ model: Course }]
          }]
        }
      ]
    });

    if (!userPrograms.length) {
      return {
        semesterDelay: 0,
        expectedGraduation: null,
        newExpectedGraduation: null,
        criticalPath: []
      };
    }

    // Get current schedule and completed courses
    const completedCourses = await Schedule.findAll({
      where: {
        studentId: studentId,
        status: 'completed'
      },
      include: [{ model: Course }]
    });

    const plannedCourses = await Schedule.findAll({
      where: {
        studentId: studentId,
        status: 'enrolled'
      },
      include: [{ model: Course }],
      order: [['year', 'ASC'], ['semester', 'ASC']]
    });

    // Calculate remaining requirements
    const completedCourseIds = completedCourses.map(sc => sc.courseId);
    let remainingCourses = [];

    for (const userProgram of userPrograms) {
      const programCourses = userProgram.Program.ProgramCourses || [];
      const programRemainingCourses = programCourses
        .filter(pc => !completedCourseIds.includes(pc.courseId))
        .map(pc => ({
          courseId: pc.courseId,
          course: pc.Course,
          isRequired: pc.isRequired,
          program: userProgram.Program.name,
          programType: userProgram.Program.type
        }));
      remainingCourses = remainingCourses.concat(programRemainingCourses);
    }

    // Analyze how co-op affects course progression
    const currentExpectedGraduation = this.calculateExpectedGraduation(plannedCourses);

    // Calculate courses that would be delayed due to co-op
    const delayedCourses = plannedCourses.filter(schedule =>
      affectedSemesters.some(affected =>
        affected.semester === schedule.semester && affected.year === schedule.year
      )
    );

    // Calculate minimum additional semesters needed
    const semesterDelay = this.calculateMinimumDelay(delayedCourses, remainingCourses);

    // Calculate new expected graduation
    const newExpectedGraduation = this.addSemestersToDate(currentExpectedGraduation, semesterDelay);

    // Identify critical path courses that cause delays
    const criticalPath = this.identifyCriticalPathCourses(delayedCourses, remainingCourses);

    return {
      semesterDelay: semesterDelay,
      expectedGraduation: currentExpectedGraduation,
      newExpectedGraduation: newExpectedGraduation,
      delayedCourses: delayedCourses.length,
      criticalPath: criticalPath,
      impactSummary: this.generateGraduationImpactSummary(semesterDelay, delayedCourses.length)
    };
  }

  /**
   * Find optimal co-op timing based on program requirements
   */
  static async findOptimalCoopTiming(studentId, programRequirements = null) {
    const student = await User.findByPk(studentId, {
      include: [
        {
          model: UserProgram,
          where: { status: 'active' },
          include: [{ model: Program }],
          required: false
        }
      ]
    });

    if (!student) {
      throw new Error('Student not found');
    }

    // Get current academic progress
    const currentProgress = await this.getAcademicProgress(studentId);

    // Analyze each potential co-op semester for the next 3 years
    const potentialTimings = [];
    const currentYear = new Date().getFullYear();
    const semesters = ['fall', 'spring', 'summer'];

    for (let year = currentYear; year <= currentYear + 3; year++) {
      for (const semester of semesters) {
        for (const duration of ['1 semester', '2 semesters']) {
          const impact = await this.calculateTimelineImpact(studentId, semester, year, duration);

          if (impact.success) {
            potentialTimings.push({
              semester,
              year,
              duration,
              impact: impact.impact,
              score: this.calculateOptimalityScore(impact.impact)
            });
          }
        }
      }
    }

    // Sort by optimality score
    potentialTimings.sort((a, b) => b.score - a.score);

    return {
      optimalTimings: potentialTimings.slice(0, 5), // Top 5 options
      currentProgress: currentProgress,
      recommendations: this.generateTimingRecommendations(potentialTimings.slice(0, 3))
    };
  }

  /**
   * Analyze course availability during and after co-op
   */
  static async analyzeCourseAvailability(coopSemester, year, requiredCourses) {
    // This would typically connect to course scheduling data
    // For now, we'll simulate realistic course availability patterns

    const availabilityAnalysis = {
      duringCoop: {
        available: [],
        unavailable: [],
        onlineOptions: []
      },
      afterCoop: {
        nextSemester: {
          available: [],
          waitlisted: [],
          prerequisites: []
        },
        followingSemester: {
          available: [],
          capacity: 'normal'
        }
      },
      conflicts: [],
      recommendations: []
    };

    // Simulate course availability logic
    for (const courseId of requiredCourses) {
      const course = await Course.findByPk(courseId);
      if (course) {
        // Most courses aren't available during co-op semesters
        if (Math.random() > 0.8) { // 20% chance of being available during co-op
          availabilityAnalysis.duringCoop.available.push({
            courseId: course.id,
            name: course.name,
            code: course.code,
            format: 'online'
          });
        } else {
          availabilityAnalysis.duringCoop.unavailable.push({
            courseId: course.id,
            name: course.name,
            code: course.code
          });
        }

        // Most courses are available after co-op
        availabilityAnalysis.afterCoop.nextSemester.available.push({
          courseId: course.id,
          name: course.name,
          code: course.code,
          capacity: Math.random() > 0.7 ? 'limited' : 'normal'
        });
      }
    }

    return availabilityAnalysis;
  }

  /**
   * Generate timeline visualization data
   */
  static async generateTimelineVisualization(currentPlan, withCoopPlan) {
    const visualization = {
      currentTimeline: this.formatTimelineForVisualization(currentPlan),
      coopTimeline: this.formatTimelineForVisualization(withCoopPlan),
      comparison: {
        semesterShift: withCoopPlan.graduationImpact?.semesterDelay || 0,
        affectedCourses: withCoopPlan.courseConflicts?.length || 0,
        benefits: this.identifyCoopBenefits(withCoopPlan),
        risks: this.identifyCoopRisks(withCoopPlan)
      },
      milestones: this.generateMilestones(currentPlan, withCoopPlan)
    };

    return visualization;
  }

  // Helper methods

  static validateCoopTiming(semester, year, duration) {
    const errors = [];

    if (!['fall', 'spring', 'summer'].includes(semester)) {
      errors.push('Invalid semester. Must be fall, spring, or summer.');
    }

    if (year < new Date().getFullYear()) {
      errors.push('Co-op year cannot be in the past.');
    }

    if (!['1 semester', '2 semesters', '3 months', '6 months', '9 months', '12 months'].includes(duration)) {
      errors.push('Invalid duration. Must be 1-2 semesters or 3-12 months.');
    }

    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  static calculateAffectedSemesters(coopSemester, coopYear, duration) {
    const semesters = [];
    const semesterOrder = ['spring', 'summer', 'fall'];
    let currentSemesterIndex = semesterOrder.indexOf(coopSemester);
    let currentYear = coopYear;

    // Add primary co-op semester
    semesters.push({
      semester: coopSemester,
      year: coopYear,
      type: 'coop-primary'
    });

    // Add additional semesters based on duration
    if (duration === '2 semesters' || duration === '9 months' || duration === '12 months') {
      currentSemesterIndex = (currentSemesterIndex + 1) % 3;
      if (currentSemesterIndex === 0) currentYear++;

      semesters.push({
        semester: semesterOrder[currentSemesterIndex],
        year: currentYear,
        type: 'coop-extended'
      });
    }

    return semesters;
  }

  static async analyzeCourseConflicts(studentId, affectedSemesters) {
    const conflicts = [];

    for (const affectedSemester of affectedSemesters) {
      const scheduledCourses = await Schedule.findAll({
        where: {
          studentId: studentId,
          semester: affectedSemester.semester,
          year: affectedSemester.year,
          status: 'enrolled'
        },
        include: [{ model: Course }]
      });

      for (const scheduledCourse of scheduledCourses) {
        conflicts.push({
          courseId: scheduledCourse.courseId,
          course: scheduledCourse.Course,
          semester: affectedSemester.semester,
          year: affectedSemester.year,
          conflictType: 'schedule-conflict',
          severity: this.assessConflictSeverity(scheduledCourse.Course),
          resolution: this.suggestConflictResolution(scheduledCourse.Course)
        });
      }
    }

    return conflicts;
  }

  static calculateMinimumDelay(delayedCourses, remainingCourses) {
    // Simplified calculation - in reality, this would consider:
    // - Prerequisite chains
    // - Course scheduling patterns
    // - Credit load limitations
    // - Program completion requirements

    if (delayedCourses.length === 0) return 0;
    if (delayedCourses.length <= 2) return 1; // Can probably catch up in 1 semester
    if (delayedCourses.length <= 4) return 2; // Need 2 semesters to catch up
    return Math.ceil(delayedCourses.length / 3); // More complex delays
  }

  static calculateExpectedGraduation(plannedCourses) {
    if (!plannedCourses.length) return null;

    // Find the latest scheduled course
    const latestCourse = plannedCourses.reduce((latest, current) => {
      if (current.year > latest.year ||
          (current.year === latest.year && this.semesterToNumber(current.semester) > this.semesterToNumber(latest.semester))) {
        return current;
      }
      return latest;
    });

    return {
      semester: latestCourse.semester,
      year: latestCourse.year
    };
  }

  static addSemestersToDate(graduationDate, semesterDelay) {
    if (!graduationDate || semesterDelay === 0) return graduationDate;

    let newSemester = graduationDate.semester;
    let newYear = graduationDate.year;

    const semesterOrder = ['spring', 'summer', 'fall'];
    let currentIndex = semesterOrder.indexOf(newSemester);

    for (let i = 0; i < semesterDelay; i++) {
      currentIndex = (currentIndex + 1) % 3;
      if (currentIndex === 0) newYear++;
      newSemester = semesterOrder[currentIndex];
    }

    return {
      semester: newSemester,
      year: newYear
    };
  }

  static semesterToNumber(semester) {
    const mapping = { spring: 1, summer: 2, fall: 3 };
    return mapping[semester] || 0;
  }

  static calculateFinancialImpact(duration, semesterDelay) {
    // Simplified financial calculation
    const tuitionPerSemester = 15000; // Approximate
    const coopEarnings = duration.includes('2') ? 25000 : 15000;
    const additionalTuitionCost = semesterDelay * tuitionPerSemester;

    return {
      coopEarnings: coopEarnings,
      additionalTuitionCost: additionalTuitionCost,
      netFinancialImpact: coopEarnings - additionalTuitionCost,
      breakEvenAnalysis: {
        breaksEven: coopEarnings >= additionalTuitionCost,
        monthsToBreakEven: Math.ceil(additionalTuitionCost / (coopEarnings / 12))
      }
    };
  }

  static async suggestAlternativeTimings(studentId, preferredSemester, preferredYear, duration) {
    const alternatives = [];

    // Suggest 1 semester earlier
    const earlierResult = await this.calculateTimelineImpact(
      studentId,
      this.getPreviousSemester(preferredSemester),
      preferredSemester === 'spring' ? preferredYear - 1 : preferredYear,
      duration
    );
    if (earlierResult.success) {
      alternatives.push({
        timing: 'earlier',
        semester: this.getPreviousSemester(preferredSemester),
        year: preferredSemester === 'spring' ? preferredYear - 1 : preferredYear,
        duration: duration,
        impact: earlierResult.impact,
        reason: 'Potentially less course conflicts'
      });
    }

    // Suggest 1 semester later
    const laterResult = await this.calculateTimelineImpact(
      studentId,
      this.getNextSemester(preferredSemester),
      preferredSemester === 'fall' ? preferredYear + 1 : preferredYear,
      duration
    );
    if (laterResult.success) {
      alternatives.push({
        timing: 'later',
        semester: this.getNextSemester(preferredSemester),
        year: preferredSemester === 'fall' ? preferredYear + 1 : preferredYear,
        duration: duration,
        impact: laterResult.impact,
        reason: 'Better academic preparation'
      });
    }

    return alternatives;
  }

  static getPreviousSemester(semester) {
    const order = ['spring', 'summer', 'fall'];
    const index = order.indexOf(semester);
    return order[(index - 1 + 3) % 3];
  }

  static getNextSemester(semester) {
    const order = ['spring', 'summer', 'fall'];
    const index = order.indexOf(semester);
    return order[(index + 1) % 3];
  }

  static async calculateAcademicImpact(studentId, affectedSemesters) {
    // Get current GPA and academic standing
    const academicProgress = await this.getAcademicProgress(studentId);

    return {
      currentGPA: academicProgress.gpa,
      creditsCompleted: academicProgress.completedCredits,
      expectedCredits: academicProgress.totalCredits,
      academicStanding: this.determineAcademicStanding(academicProgress),
      coopReadiness: this.assessCoopReadiness(academicProgress),
      recommendations: this.generateAcademicRecommendations(academicProgress, affectedSemesters)
    };
  }

  static async getAcademicProgress(studentId) {
    const completedSchedules = await Schedule.findAll({
      where: {
        studentId: studentId,
        status: 'completed'
      },
      include: [{ model: Course }]
    });

    const totalCredits = completedSchedules.reduce((sum, schedule) => {
      return sum + (schedule.Course?.credits || 0);
    }, 0);

    // Calculate GPA (simplified)
    const gradePoints = completedSchedules.reduce((sum, schedule) => {
      const gradeValue = this.convertGradeToPoints(schedule.grade);
      return sum + (gradeValue * (schedule.Course?.credits || 0));
    }, 0);

    const gpa = totalCredits > 0 ? gradePoints / totalCredits : 0;

    return {
      completedCredits: totalCredits,
      totalCredits: 120, // Typical bachelor's degree
      gpa: gpa,
      completedCourses: completedSchedules.length
    };
  }

  static convertGradeToPoints(grade) {
    const gradeMap = {
      'A+': 4.0, 'A': 4.0, 'A-': 3.7,
      'B+': 3.3, 'B': 3.0, 'B-': 2.7,
      'C+': 2.3, 'C': 2.0, 'C-': 1.7,
      'D+': 1.3, 'D': 1.0, 'F': 0.0
    };
    return gradeMap[grade] || 2.5; // Default to C+ if unknown
  }

  static determineAcademicStanding(progress) {
    if (progress.gpa >= 3.5) return 'excellent';
    if (progress.gpa >= 3.0) return 'good';
    if (progress.gpa >= 2.5) return 'satisfactory';
    return 'needs-improvement';
  }

  static assessCoopReadiness(progress) {
    const readinessFactors = {
      gpaReady: progress.gpa >= 2.5,
      creditHoursReady: progress.completedCredits >= 45, // Typically need sophomore status
      academicStandingGood: progress.gpa >= 2.0
    };

    const readinessScore = Object.values(readinessFactors).filter(Boolean).length;

    return {
      isReady: readinessScore >= 2,
      readinessScore: readinessScore,
      factors: readinessFactors,
      recommendations: this.getReadinessRecommendations(readinessFactors)
    };
  }

  static getReadinessRecommendations(factors) {
    const recommendations = [];

    if (!factors.gpaReady) {
      recommendations.push('Improve GPA to at least 2.5 before co-op');
    }
    if (!factors.creditHoursReady) {
      recommendations.push('Complete at least 45 credit hours before co-op');
    }
    if (!factors.academicStandingGood) {
      recommendations.push('Resolve any academic standing issues');
    }

    return recommendations;
  }

  static calculateOptimalityScore(impact) {
    let score = 100; // Start with perfect score

    // Penalize graduation delays
    score -= (impact.graduationImpact?.semesterDelay || 0) * 15;

    // Penalize course conflicts
    score -= (impact.courseConflicts?.length || 0) * 10;

    // Reward financial benefits
    const netFinancial = impact.financialImpact?.netFinancialImpact || 0;
    score += Math.max(0, netFinancial / 1000); // Add points for positive financial impact

    // Penalize if not academically ready
    if (!impact.academicImpact?.coopReadiness?.isReady) {
      score -= 25;
    }

    return Math.max(0, score);
  }

  static generateRecommendation(graduationImpact, courseConflicts, academicImpact) {
    const semesterDelay = graduationImpact?.semesterDelay || 0;
    const conflictCount = courseConflicts?.length || 0;
    const isAcademicallyReady = academicImpact?.coopReadiness?.isReady || false;

    if (!isAcademicallyReady) {
      return {
        recommendation: 'not-recommended',
        reason: 'Student not yet academically ready for co-op',
        priority: 'high',
        actions: ['Improve GPA', 'Complete more coursework', 'Meet with advisor']
      };
    }

    if (semesterDelay === 0 && conflictCount <= 1) {
      return {
        recommendation: 'highly-recommended',
        reason: 'Minimal impact on graduation timeline with good academic preparation',
        priority: 'low',
        actions: ['Proceed with co-op application']
      };
    }

    if (semesterDelay <= 1 && conflictCount <= 3) {
      return {
        recommendation: 'recommended',
        reason: 'Acceptable impact on graduation timeline',
        priority: 'medium',
        actions: ['Review course scheduling', 'Consider alternative timing']
      };
    }

    return {
      recommendation: 'needs-review',
      reason: 'Significant impact on graduation timeline',
      priority: 'high',
      actions: ['Meet with advisor', 'Consider shorter co-op duration', 'Explore summer options']
    };
  }

  static generateGraduationImpactSummary(semesterDelay, delayedCourseCount) {
    if (semesterDelay === 0) {
      return 'No impact on expected graduation date';
    }

    const semesterText = semesterDelay === 1 ? 'semester' : 'semesters';
    const courseText = delayedCourseCount === 1 ? 'course' : 'courses';

    return `Expected graduation delayed by ${semesterDelay} ${semesterText} due to ${delayedCourseCount} affected ${courseText}`;
  }

  static generateTimingRecommendations(topTimings) {
    return topTimings.map((timing, index) => ({
      rank: index + 1,
      semester: timing.semester,
      year: timing.year,
      duration: timing.duration,
      score: timing.score,
      reasons: this.generateTimingReasons(timing.impact)
    }));
  }

  static generateTimingReasons(impact) {
    const reasons = [];

    if (impact.graduationImpact?.semesterDelay === 0) {
      reasons.push('No graduation delay');
    }

    if ((impact.courseConflicts?.length || 0) <= 1) {
      reasons.push('Minimal course conflicts');
    }

    if (impact.financialImpact?.netFinancialImpact > 0) {
      reasons.push('Positive financial impact');
    }

    if (impact.academicImpact?.coopReadiness?.isReady) {
      reasons.push('Student academically prepared');
    }

    return reasons;
  }

  static assessConflictSeverity(course) {
    // This would ideally look at course importance, prerequisite chains, etc.
    if (course.name.toLowerCase().includes('capstone') || course.name.toLowerCase().includes('thesis')) {
      return 'high';
    }
    if (course.credits >= 4) {
      return 'medium';
    }
    return 'low';
  }

  static suggestConflictResolution(course) {
    return [
      'Take course in different semester',
      'Consider online/hybrid options during co-op',
      'Take course the summer before co-op',
      'Discuss with advisor for alternative course'
    ];
  }

  static formatTimelineForVisualization(plan) {
    // Return structured data for frontend visualization
    return {
      semesters: plan.semesters || [],
      milestones: plan.milestones || [],
      graduationDate: plan.expectedGraduation,
      totalDuration: plan.totalSemesters || 8
    };
  }

  static identifyCoopBenefits(coopPlan) {
    return [
      'Gain practical work experience',
      'Build professional network',
      'Earn income during placement',
      'Test career interests',
      'Enhance resume and job prospects'
    ];
  }

  static identifyCoopRisks(coopPlan) {
    const risks = [];

    if (coopPlan.graduationImpact?.semesterDelay > 0) {
      risks.push('Delayed graduation');
    }

    if (coopPlan.courseConflicts?.length > 2) {
      risks.push('Significant course rescheduling required');
    }

    if (coopPlan.financialImpact?.netFinancialImpact < 0) {
      risks.push('Negative net financial impact');
    }

    return risks;
  }

  static generateMilestones(currentPlan, coopPlan) {
    return [
      {
        name: 'Co-op Application Due',
        date: this.calculateApplicationDeadline(coopPlan.coopDetails),
        type: 'deadline'
      },
      {
        name: 'Co-op Start Date',
        date: this.semesterToDate(coopPlan.coopDetails.semester, coopPlan.coopDetails.year),
        type: 'coop-start'
      },
      {
        name: 'Co-op End Date',
        date: this.calculateCoopEndDate(coopPlan.coopDetails),
        type: 'coop-end'
      },
      {
        name: 'Expected Graduation',
        date: coopPlan.graduationImpact?.newExpectedGraduation,
        type: 'graduation'
      }
    ];
  }

  static calculateApplicationDeadline(coopDetails) {
    // Typically 6 months before co-op start
    const startDate = this.semesterToDate(coopDetails.semester, coopDetails.year);
    const deadline = new Date(startDate);
    deadline.setMonth(deadline.getMonth() - 6);
    return deadline;
  }

  static semesterToDate(semester, year) {
    const semesterDates = {
      spring: new Date(year, 0, 15), // January 15
      summer: new Date(year, 4, 15), // May 15
      fall: new Date(year, 7, 15)    // August 15
    };
    return semesterDates[semester];
  }

  static calculateCoopEndDate(coopDetails) {
    const startDate = this.semesterToDate(coopDetails.semester, coopDetails.year);
    const endDate = new Date(startDate);

    if (coopDetails.duration.includes('2') || coopDetails.duration.includes('9') || coopDetails.duration.includes('12')) {
      endDate.setMonth(endDate.getMonth() + 8); // 8 months for extended co-op
    } else {
      endDate.setMonth(endDate.getMonth() + 4); // 4 months for single semester
    }

    return endDate;
  }

  static identifyCriticalPathCourses(delayedCourses, remainingCourses) {
    // Identify courses that are on the critical path to graduation
    // This would involve prerequisite analysis
    return delayedCourses
      .filter(course => course.Course?.name.toLowerCase().includes('required') ||
                       course.Course?.credits >= 4)
      .map(course => ({
        courseId: course.courseId,
        course: course.Course,
        impactLevel: 'high',
        reason: 'Required course or high credit value'
      }));
  }
}

module.exports = CoopTimelineCalculator;