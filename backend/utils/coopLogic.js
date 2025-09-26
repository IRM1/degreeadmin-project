/**
 * Co-op Request Business Logic
 * Handles co-op semester analysis, timeline impact, and integration with academic planning
 */

const BusinessLogic = require('./businessLogic');
const { CoopRequest, CoopSemester, User, Schedule, Course } = require('../models');

/**
 * Co-op Request Business Logic Handler
 * Integrates with existing BusinessLogic for comprehensive timeline impact analysis
 */
class CoopLogic {
  /**
   * Analyze timeline impact of proposed co-op semesters
   *
   * @description Performs comprehensive timeline impact analysis for proposed co-op terms,
   * including graduation delay calculations, prerequisite validation, credit distribution,
   * and alternative scheduling recommendations. Integrates with existing BusinessLogic
   * for accurate academic progression analysis.
   *
   * @param {number} studentId - Student's user ID
   * @param {Array} proposedSemesters - Array of proposed co-op semester objects
   * @param {string} proposedSemesters[].semester - Semester name ('fall'|'spring'|'summer')
   * @param {number} proposedSemesters[].year - Academic year (e.g., 2025)
   * @param {string} [proposedSemesters[].duration] - Co-op duration ('full'|'part-time'|'summer-only')
   * @param {Object} [options] - Analysis configuration options
   * @param {number} [options.maxCreditsPerSemester=15] - Maximum credits per academic semester
   * @param {boolean} [options.allowSummerCourses=true] - Whether summer courses are allowed
   * @param {string} [options.currentSemester='fall'] - Current academic semester
   * @param {number} [options.currentYear] - Current academic year (defaults to current year)
   *
   * @returns {Promise<Object>} Comprehensive co-op impact analysis
   * @returns {Object} returns.impact - Timeline impact summary
   * @returns {number} returns.impact.graduationDelay - Semesters of graduation delay
   * @returns {Object} returns.impact.originalGraduation - Baseline graduation timeline
   * @returns {string} returns.impact.originalGraduation.semester - Original graduation semester
   * @returns {number} returns.impact.originalGraduation.year - Original graduation year
   * @returns {Object} returns.impact.newGraduation - Graduation timeline with co-op
   * @returns {string} returns.impact.newGraduation.semester - New graduation semester
   * @returns {number} returns.impact.newGraduation.year - New graduation year
   * @returns {Object} returns.comparison - Detailed timeline comparison
   * @returns {Object} returns.comparison.baseline - Academic plan without co-op
   * @returns {Object} returns.comparison.withCoop - Academic plan with co-op terms
   * @returns {Array<string>} returns.recommendations - Strategic recommendations
   * @returns {boolean} returns.feasible - Whether co-op plan is academically viable
   * @returns {Object} returns.riskAssessment - Risk analysis for proposed plan
   * @returns {string} returns.riskAssessment.level - Risk level ('low'|'medium'|'high')
   * @returns {Array<string>} returns.riskAssessment.concerns - Identified risk factors
   * @returns {Array} returns.alternativeOptions - Alternative co-op scheduling suggestions
   *
   * @throws {Error} When student not found or timeline analysis fails
   *
   * @example
   * // Analyze single semester co-op impact
   * const analysis = await CoopLogic.analyzeCoopImpact(123, [
   *   { semester: 'spring', year: 2025, duration: 'full' }
   * ]);
   *
   * @example
   * // Analyze multi-semester co-op with custom options
   * const analysis = await CoopLogic.analyzeCoopImpact(123, [
   *   { semester: 'fall', year: 2025, duration: 'full' },
   *   { semester: 'spring', year: 2026, duration: 'full' }
   * ], {
   *   maxCreditsPerSemester: 18,
   *   allowSummerCourses: false
   * });
   */
  static async analyzeCoopImpact(studentId, proposedSemesters, options = {}) {
    try {
      const {
        maxCreditsPerSemester = 15,
        allowSummerCourses = true,
        currentSemester = 'fall',
        currentYear = new Date().getFullYear()
      } = options;

      // Validate student exists
      const student = await User.findByPk(studentId);
      if (!student) {
        throw new Error(`Student with ID ${studentId} not found`);
      }

      // Validate proposed semesters
      if (!proposedSemesters || !Array.isArray(proposedSemesters) || proposedSemesters.length === 0) {
        throw new Error('At least one proposed co-op semester is required');
      }

      // Use existing BusinessLogic for comprehensive timeline analysis
      const impactAnalysis = await BusinessLogic.analyzeCoopImpact(studentId, proposedSemesters, {
        currentSemester,
        currentYear,
        maxCreditsPerSemester,
      });

      // Enhanced risk assessment
      const riskAssessment = await this.assessCoopRisk(studentId, proposedSemesters, impactAnalysis);

      // Generate alternative options
      const alternativeOptions = await this.generateAlternativeCoopOptions(studentId, proposedSemesters);

      // Additional co-op specific analysis
      const coopSpecificAnalysis = await this.analyzeCoopSpecificFactors(studentId, proposedSemesters);

      return {
        ...impactAnalysis,
        riskAssessment,
        alternativeOptions,
        coopAnalysis: coopSpecificAnalysis,
        timestamp: new Date().toISOString(),
        studentId,
        proposedSemesters
      };

    } catch (error) {
      console.error('Error analyzing co-op impact:', error);
      throw new Error(`Co-op impact analysis failed: ${error.message}`);
    }
  }

  /**
   * Assess risk factors for proposed co-op plan
   * @param {number} studentId - Student ID
   * @param {Array} proposedSemesters - Proposed co-op semesters
   * @param {Object} impactAnalysis - Timeline impact analysis
   * @returns {Object} Risk assessment
   */
  static async assessCoopRisk(studentId, proposedSemesters, impactAnalysis) {
    const concerns = [];
    let riskLevel = 'low';

    // Check graduation delay risk
    if (impactAnalysis.impact.graduationDelay > 2) {
      concerns.push('Significant graduation delay (>2 semesters)');
      riskLevel = 'high';
    } else if (impactAnalysis.impact.graduationDelay > 0) {
      concerns.push('Minor graduation delay');
      riskLevel = 'medium';
    }

    // Check academic progress risk
    if (!impactAnalysis.comparison.withCoop.feasibilityAnalysis.canGraduateOnTime) {
      concerns.push('May not be able to complete degree requirements on time');
      riskLevel = 'high';
    }

    // Check prerequisite chain disruption
    const prerequisiteRisk = await this.checkPrerequisiteChainDisruption(studentId, proposedSemesters);
    if (prerequisiteRisk.hasDisruption) {
      concerns.push('Co-op may disrupt critical prerequisite sequences');
      if (riskLevel !== 'high') riskLevel = 'medium';
    }

    // Check course availability risk
    const availabilityRisk = await this.checkCourseAvailabilityRisk(studentId, proposedSemesters);
    if (availabilityRisk.hasRisk) {
      concerns.push('Limited course offerings may affect post-co-op scheduling');
      if (riskLevel === 'low') riskLevel = 'medium';
    }

    return {
      level: riskLevel,
      concerns,
      details: {
        prerequisiteRisk,
        availabilityRisk
      }
    };
  }

  /**
   * Check if co-op timing disrupts prerequisite chains
   * @param {number} studentId - Student ID
   * @param {Array} proposedSemesters - Proposed co-op semesters
   * @returns {Object} Prerequisite disruption analysis
   */
  static async checkPrerequisiteChainDisruption(studentId, proposedSemesters) {
    try {
      // Get student's remaining courses and prerequisites
      const studentSchedule = await BusinessLogic.generateOptimalSchedule(studentId, {
        includeCoop: false
      });

      const remainingCourses = studentSchedule.schedule.filter(
        semesterPlan => semesterPlan.courses.length > 0
      );

      let hasDisruption = false;
      const disruptedChains = [];

      // Check each proposed co-op semester
      for (const coopSemester of proposedSemesters) {
        const coopSemesterKey = `${coopSemester.semester}-${coopSemester.year}`;

        // Find courses that were planned for this semester
        const affectedSemester = remainingCourses.find(
          sem => `${sem.semester}-${sem.year}` === coopSemesterKey
        );

        if (affectedSemester && affectedSemester.courses.length > 0) {
          hasDisruption = true;
          disruptedChains.push({
            semester: coopSemester.semester,
            year: coopSemester.year,
            affectedCourses: affectedSemester.courses.map(course => ({
              code: course.code,
              name: course.name,
              isPrerequisite: affectedSemester.courses.some(
                c => c.prerequisites && c.prerequisites.includes(course.id)
              )
            }))
          });
        }
      }

      return {
        hasDisruption,
        disruptedChains,
        severity: hasDisruption ? (disruptedChains.length > 1 ? 'high' : 'medium') : 'low'
      };

    } catch (error) {
      console.error('Error checking prerequisite chain disruption:', error);
      return { hasDisruption: false, disruptedChains: [], severity: 'unknown' };
    }
  }

  /**
   * Check course availability risks after co-op
   * @param {number} studentId - Student ID
   * @param {Array} proposedSemesters - Proposed co-op semesters
   * @returns {Object} Course availability risk analysis
   */
  static async checkCourseAvailabilityRisk(studentId, proposedSemesters) {
    try {
      // Get courses that will be delayed by co-op
      const delayedCourses = [];
      let hasRisk = false;

      // Simple heuristic: courses typically offered in specific semesters
      // In a real system, you'd have course offering data
      const semesterOnlyOfferings = {
        fall: ['Senior Capstone', 'Advanced Systems'],
        spring: ['Thesis Defense', 'Internship Prep'],
        summer: ['Research Methods']
      };

      for (const coopSemester of proposedSemesters) {
        const semesterOfferings = semesterOnlyOfferings[coopSemester.semester] || [];
        if (semesterOfferings.length > 0) {
          hasRisk = true;
          delayedCourses.push({
            semester: coopSemester.semester,
            year: coopSemester.year,
            limitedOfferings: semesterOfferings
          });
        }
      }

      return {
        hasRisk,
        delayedCourses,
        riskLevel: hasRisk ? 'medium' : 'low'
      };

    } catch (error) {
      console.error('Error checking course availability risk:', error);
      return { hasRisk: false, delayedCourses: [], riskLevel: 'unknown' };
    }
  }

  /**
   * Generate alternative co-op scheduling options
   * @param {number} studentId - Student ID
   * @param {Array} proposedSemesters - Original proposed semesters
   * @returns {Array} Alternative co-op options
   */
  static async generateAlternativeCoopOptions(studentId, proposedSemesters) {
    try {
      const alternatives = [];

      // Option 1: Summer-only co-op (if not already proposed)
      if (!proposedSemesters.some(s => s.semester === 'summer')) {
        const currentYear = new Date().getFullYear();
        alternatives.push({
          type: 'summer_only',
          description: 'Summer co-op to minimize academic disruption',
          semesters: [{
            semester: 'summer',
            year: currentYear + 1,
            duration: 'summer-only'
          }],
          benefits: ['No graduation delay', 'Minimal prerequisite disruption'],
          tradeoffs: ['Shorter co-op experience', 'Limited summer course options']
        });
      }

      // Option 2: Part-time co-op during academic semester
      if (proposedSemesters.some(s => s.duration === 'full')) {
        const partTimeOption = proposedSemesters.map(s => ({
          ...s,
          duration: 'part-time'
        }));

        alternatives.push({
          type: 'part_time',
          description: 'Part-time co-op while taking courses',
          semesters: partTimeOption,
          benefits: ['Reduced graduation delay', 'Continuous academic progress'],
          tradeoffs: ['Less intensive co-op experience', 'Higher workload']
        });
      }

      // Option 3: Delayed co-op timing
      if (proposedSemesters.length === 1) {
        const delayedOption = [{
          semester: proposedSemesters[0].semester,
          year: proposedSemesters[0].year + 1,
          duration: proposedSemesters[0].duration
        }];

        alternatives.push({
          type: 'delayed_timing',
          description: 'Delay co-op by one year for better academic alignment',
          semesters: delayedOption,
          benefits: ['More academic preparation', 'Better prerequisite completion'],
          tradeoffs: ['Later industry experience', 'Extended time to graduation']
        });
      }

      return alternatives;

    } catch (error) {
      console.error('Error generating alternative co-op options:', error);
      return [];
    }
  }

  /**
   * Analyze co-op specific factors
   * @param {number} studentId - Student ID
   * @param {Array} proposedSemesters - Proposed co-op semesters
   * @returns {Object} Co-op specific analysis
   */
  static async analyzeCoopSpecificFactors(studentId, proposedSemesters) {
    try {
      // Get student's academic progress
      const completedCourses = await Schedule.findAll({
        where: {
          studentId,
          status: 'completed'
        },
        include: [{ model: Course, as: 'course' }]
      });

      const totalCompletedCredits = completedCourses.reduce(
        (sum, schedule) => sum + (schedule.course?.credits || 0), 0
      );

      // Academic readiness assessment
      const academicReadiness = {
        totalCreditsCompleted: totalCompletedCredits,
        readinessLevel: totalCompletedCredits >= 60 ? 'ready' :
                       totalCompletedCredits >= 30 ? 'partially_ready' : 'not_ready',
        recommendations: []
      };

      if (academicReadiness.readinessLevel === 'not_ready') {
        academicReadiness.recommendations.push(
          'Consider completing more foundational courses before co-op'
        );
      }

      // Co-op timing analysis
      const timingAnalysis = {
        optimalTiming: this.determineOptimalCoopTiming(proposedSemesters),
        seasonalFactors: this.analyzeSeasonalFactors(proposedSemesters),
        industryAlignment: this.analyzeIndustryAlignment(proposedSemesters)
      };

      return {
        academicReadiness,
        timingAnalysis,
        creditImpact: {
          potentialCredits: proposedSemesters.length * 3, // Typical co-op credits
          graduationCreditsRemaining: Math.max(0, 120 - totalCompletedCredits)
        }
      };

    } catch (error) {
      console.error('Error analyzing co-op specific factors:', error);
      return {
        academicReadiness: { readinessLevel: 'unknown', recommendations: [] },
        timingAnalysis: {},
        creditImpact: {}
      };
    }
  }

  /**
   * Determine optimal co-op timing
   * @param {Array} proposedSemesters - Proposed co-op semesters
   * @returns {Object} Timing analysis
   */
  static determineOptimalCoopTiming(proposedSemesters) {
    const timingFactors = {
      fall: { industryActivity: 'high', competitionLevel: 'high' },
      spring: { industryActivity: 'medium', competitionLevel: 'medium' },
      summer: { industryActivity: 'high', competitionLevel: 'very_high' }
    };

    return proposedSemesters.map(semester => ({
      semester: semester.semester,
      year: semester.year,
      factors: timingFactors[semester.semester] || {},
      recommendation: semester.semester === 'fall' ?
        'Good timing for industry co-op opportunities' :
        semester.semester === 'summer' ?
        'Competitive but many opportunities available' :
        'Moderate competition, good for specialized positions'
    }));
  }

  /**
   * Analyze seasonal factors for co-op timing
   * @param {Array} proposedSemesters - Proposed co-op semesters
   * @returns {Object} Seasonal analysis
   */
  static analyzeSeasonalFactors(proposedSemesters) {
    const seasonalInsights = {
      fall: {
        advantages: ['New fiscal year hiring', 'Full semester experience'],
        disadvantages: ['High competition', 'Academic calendar alignment']
      },
      spring: {
        advantages: ['Mid-year projects', 'Less competition'],
        disadvantages: ['Shorter semester', 'Weather considerations']
      },
      summer: {
        advantages: ['Traditional internship season', 'No academic conflicts'],
        disadvantages: ['Very high competition', 'Limited duration']
      }
    };

    return proposedSemesters.map(semester => ({
      semester: semester.semester,
      year: semester.year,
      insights: seasonalInsights[semester.semester] || {}
    }));
  }

  /**
   * Analyze industry alignment for co-op timing
   * @param {Array} proposedSemesters - Proposed co-op semesters
   * @returns {Object} Industry alignment analysis
   */
  static analyzeIndustryAlignment(proposedSemesters) {
    // In a real system, this would be more sophisticated based on industry data
    const industryPatterns = {
      technology: { preferredSeasons: ['fall', 'summer'], cyclical: false },
      finance: { preferredSeasons: ['fall', 'spring'], cyclical: true },
      consulting: { preferredSeasons: ['summer'], cyclical: false },
      research: { preferredSeasons: ['summer', 'spring'], cyclical: false }
    };

    return {
      generalRecommendations: proposedSemesters.map(semester => ({
        semester: semester.semester,
        year: semester.year,
        industryActivity: semester.semester === 'summer' ? 'peak' : 'moderate',
        recommendedFor: ['technology', 'research', 'government']
      })),
      industryPatterns
    };
  }

  /**
   * Validate co-op semester conflicts with academic requirements
   * @param {number} studentId - Student ID
   * @param {Array} proposedSemesters - Proposed co-op semesters
   * @returns {Object} Conflict validation results
   */
  static async validateCoopSemesterConflicts(studentId, proposedSemesters) {
    try {
      const conflicts = [];

      // Check for existing schedule conflicts
      for (const coopSemester of proposedSemesters) {
        const existingSchedule = await Schedule.findAll({
          where: {
            studentId,
            semester: coopSemester.semester,
            year: coopSemester.year,
            status: ['planned', 'enrolled']
          },
          include: [{ model: Course, as: 'course' }]
        });

        if (existingSchedule.length > 0) {
          conflicts.push({
            semester: coopSemester.semester,
            year: coopSemester.year,
            conflictType: 'existing_courses',
            conflictingCourses: existingSchedule.map(s => ({
              code: s.course?.code,
              name: s.course?.name,
              status: s.status
            }))
          });
        }
      }

      return {
        hasConflicts: conflicts.length > 0,
        conflicts,
        resolution: conflicts.length > 0 ?
          'Existing course schedules must be modified to accommodate co-op' :
          'No scheduling conflicts detected'
      };

    } catch (error) {
      console.error('Error validating co-op semester conflicts:', error);
      return {
        hasConflicts: false,
        conflicts: [],
        resolution: 'Unable to validate conflicts'
      };
    }
  }
}

module.exports = CoopLogic;