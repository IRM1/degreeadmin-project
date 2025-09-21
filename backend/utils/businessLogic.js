const {
  Course,
  Prerequisite,
  Program,
  UserProgram,
  Schedule,
} = require("../models");
const { Op } = require("sequelize");

/**
 * Business Logic Core for DegreeAdmin
 * Handles prerequisite validation, graduation analysis, and co-op impact
 */
class BusinessLogic {
  /**
   * Validate prerequisite requirements for a specific course
   *
   * @description Validates whether a student has completed all prerequisite courses
   * with the required minimum grades for a given course. Handles complex prerequisite
   * chains and grade requirements. Critical for course registration validation in APIs.
   *
   * @param {string} courseCode - Course code to validate prerequisites for (e.g., 'CS201')
   * @param {Object[]} completedCourses - Array of student's completed course records
   * @param {string} completedCourses[].code - Course code of completed course
   * @param {string} [completedCourses[].grade] - Letter grade received ('A'|'B'|'C'|'D'|'F')
   * @param {number} [completedCourses[].courseId] - Optional course ID for internal tracking
   *
   * @returns {Promise<Object>} Prerequisite validation result for API response
   * @returns {boolean} returns.isValid - Whether all prerequisites are satisfied
   * @returns {string} returns.message - Human-readable validation summary
   * @returns {Object[]} returns.missingPrerequisites - Array of unmet prerequisites
   * @returns {string} returns.missingPrerequisites[].courseCode - Required prerequisite course code
   * @returns {string} returns.missingPrerequisites[].courseName - Required prerequisite course name
   * @returns {string} [returns.missingPrerequisites[].minimumGrade] - Minimum grade required
   * @returns {string} [returns.missingPrerequisites[].actualGrade] - Grade received (if applicable)
   * @returns {string} returns.missingPrerequisites[].reason - Reason for failure ('Course not completed'|'Insufficient grade')
   * @returns {string} [returns.error] - Error message if validation fails due to system issues
   *
   * @throws {Error} When database queries fail or course lookup fails
   *
   * @example
   * // Basic prerequisite validation for course registration
   * const completedCourses = [
   *   { code: 'CS101', grade: 'B' },
   *   { code: 'MATH201', grade: 'A' }
   * ];
   * const validation = await BusinessLogic.validatePrerequisites('CS201', completedCourses);
   *
   * @example
   * // Successful validation API response:
   * // {
   * //   isValid: true,
   * //   message: "All prerequisites met",
   * //   missingPrerequisites: []
   * // }
   *
   * @example
   * // Failed validation API response:
   * // {
   * //   isValid: false,
   * //   message: "Missing 2 prerequisites",
   * //   missingPrerequisites: [
   * //     {
   * //       courseCode: 'CS101',
   * //       courseName: 'Introduction to Programming',
   * //       minimumGrade: 'C',
   * //       reason: 'Course not completed'
   * //     },
   * //     {
   * //       courseCode: 'MATH201',
   * //       courseName: 'Calculus I',
   * //       minimumGrade: 'B',
   * //       actualGrade: 'C',
   * //       reason: 'Insufficient grade'
   * //     }
   * //   ]
   * // }
   *
   * @example
   * // API endpoint integration for course registration
   * app.post('/api/courses/validate-prerequisites', async (req, res) => {
   *   try {
   *     const { courseCode, studentId } = req.body;
   *
   *     // Get student's completed courses from schedule
   *     const completedCourses = await Schedule.findAll({
   *       where: { studentId, status: 'completed' },
   *       include: [{ model: Course, attributes: ['code'] }]
   *     });
   *
   *     const courseData = completedCourses.map(s => ({
   *       code: s.course.code,
   *       grade: s.grade
   *     }));
   *
   *     const validation = await BusinessLogic.validatePrerequisites(courseCode, courseData);
   *
   *     res.json({
   *       success: validation.isValid,
   *       data: validation,
   *       canRegister: validation.isValid
   *     });
   *   } catch (error) {
   *     res.status(500).json({
   *       success: false,
   *       error: 'Prerequisite validation failed',
   *       details: error.message
   *     });
   *   }
   * });
   *
   * @since 1.0.0
   * @memberof BusinessLogic
   */
  static async validatePrerequisites(courseCode, completedCourses) {
    try {
      // STEP 1: Find the course by code first
      const course = await Course.findOne({
        where: { code: courseCode },
        attributes: ["id", "code", "name"],
      });

      if (!course) {
        return {
          isValid: false,
          message: `Course ${courseCode} not found`,
          missingPrerequisites: [],
        };
      }

      // STEP 2: Now use the course ID to find prerequisites
      const prerequisites = await Prerequisite.findAll({
        where: { courseId: course.id }, // Use the integer ID, not the code
        include: [
          {
            model: Course,
            as: "prerequisiteCourse",
            attributes: ["id", "code", "name"],
          },
        ],
      });

      if (prerequisites.length === 0) {
        return {
          isValid: true,
          message: "No prerequisites required",
          missingPrerequisites: [],
        };
      }

      const missingPrerequisites = [];

      for (const prereq of prerequisites) {
        const prereqCode = prereq.prerequisiteCourse.code;
        const minimumGrade = prereq.minimumGrade;

        // Check if prerequisite course is completed (by code)
        const completedCourse = completedCourses.find(
          (course) => course.code === prereqCode
        );

        if (!completedCourse) {
          missingPrerequisites.push({
            courseCode: prereqCode,
            courseName: prereq.prerequisiteCourse.name,
            minimumGrade,
            reason: "Course not completed",
          });
        } else if (minimumGrade && completedCourse.grade) {
          // Check grade requirement
          if (
            !this.meetsGradeRequirement(completedCourse.grade, minimumGrade)
          ) {
            missingPrerequisites.push({
              courseCode: prereqCode,
              courseName: prereq.prerequisiteCourse.name,
              minimumGrade,
              actualGrade: completedCourse.grade,
              reason: "Insufficient grade",
            });
          }
        }
      }

      return {
        isValid: missingPrerequisites.length === 0,
        message:
          missingPrerequisites.length === 0
            ? "All prerequisites met"
            : `Missing ${missingPrerequisites.length} prerequisites`,
        missingPrerequisites,
      };
    } catch (error) {
      console.error("Error validating prerequisites:", error);
      return {
        isValid: false,
        message: "Error validating prerequisites",
        error: error.message,
      };
    }
  }

  /**
   * Check if a grade meets the minimum requirement
   * @param {string} actualGrade - Grade received (A, B, C, D, F)
   * @param {string} minimumGrade - Minimum required grade
   * @returns {boolean}
   */
  static meetsGradeRequirement(actualGrade, minimumGrade) {
    const gradeValues = { A: 4, B: 3, C: 2, D: 1, F: 0 };
    return gradeValues[actualGrade] >= gradeValues[minimumGrade];
  }

  /**
   * Check if a student can access a course through cross-program prerequisites
   * @param {number} userId - Student user ID
   * @param {number} courseId - Course ID to check access for
   * @returns {Object} - Access result with reasoning
   */
  static async canStudentAccessCourse(userId, courseId) {
    try {
      // Get student's enrolled programs
      const userPrograms = await UserProgram.findAll({
        where: { userId },
        include: [
          {
            model: Program,
            as: "program",
            attributes: ["id", "code", "name", "type"],
          },
        ],
      });

      const enrolledProgramIds = userPrograms.map((up) => up.programId);

      // Get the target course
      const targetCourse = await Course.findOne({
        where: { id: courseId },
        attributes: ["id", "code", "name", "programId"],
      });

      if (!targetCourse) {
        return { canAccess: false, reason: "Course not found" };
      }

      // Direct access: course belongs to student's enrolled programs
      if (enrolledProgramIds.includes(targetCourse.programId)) {
        return {
          canAccess: true,
          reason: "Direct access through enrolled program",
          accessType: "direct",
        };
      }

      // Indirect access: check if course is prerequisite for student's enrolled courses
      const enrolledCourses = await Course.findAll({
        where: { programId: { [Op.in]: enrolledProgramIds } },
        include: [
          {
            model: Prerequisite,
            as: "coursePrerequisites",
            include: [
              {
                model: Course,
                as: "prerequisiteCourse",
                attributes: ["id", "code", "name"],
              },
            ],
          },
        ],
      });

      // Check if the target course is a prerequisite for any enrolled course
      for (const enrolledCourse of enrolledCourses) {
        for (const prereq of enrolledCourse.coursePrerequisites) {
          if (prereq.prerequisiteId === courseId) {
            return {
              canAccess: true,
              reason: `Required as prerequisite for ${enrolledCourse.code} (${enrolledCourse.name})`,
              accessType: "prerequisite",
              requiredFor: {
                code: enrolledCourse.code,
                name: enrolledCourse.name,
              },
            };
          }
        }
      }

      return {
        canAccess: false,
        reason:
          "Course not accessible through enrolled programs or prerequisites",
        accessType: "none",
      };
    } catch (error) {
      console.error("Error checking course access:", error);
      return {
        canAccess: false,
        reason: "Error checking course access: " + error.message,
      };
    }
  }

  /**
   * Get all courses a student can access (direct + cross-program)
   * @param {number} userId - Student user ID
   * @returns {Array} - All accessible courses
   */
  static async getAccessibleCourses(userId) {
    try {
      // Get student's enrolled programs
      const userPrograms = await UserProgram.findAll({
        where: { userId },
        include: [
          {
            model: Program,
            as: "program",
            include: [
              {
                model: Course,
                as: "courses",
                attributes: [
                  "id",
                  "code",
                  "name",
                  "credits",
                  "semesterOffered",
                ],
              },
            ],
          },
        ],
      });

      // Get completed courses
      const completedSchedules = await Schedule.findAll({
        where: {
          studentId: userId,
          status: "completed",
        },
      });

      const completedCourseIds = completedSchedules.map((s) => s.courseId);

      // Collect all directly accessible courses (from enrolled programs)
      const accessibleCourses = [];
      const directCourseIds = new Set();

      for (const userProgram of userPrograms) {
        for (const course of userProgram.program.courses) {
          if (!completedCourseIds.includes(course.id)) {
            accessibleCourses.push({
              id: course.id,
              code: course.code,
              name: course.name,
              credits: course.credits,
              semesterOffered: course.semesterOffered,
              programCode: userProgram.program.code,
              programType: userProgram.program.type,
              accessType: "direct",
            });
            directCourseIds.add(course.id);
          }
        }
      }

      // Find courses needed as prerequisites for direct courses
      const prerequisiteCourses = new Set();

      for (const course of accessibleCourses) {
        const prerequisites = await Prerequisite.findAll({
          where: { courseId: course.id },
          include: [
            {
              model: Course,
              as: "prerequisiteCourse",
              attributes: [
                "id",
                "code",
                "name",
                "credits",
                "semesterOffered",
                "programId",
              ],
            },
          ],
        });

        for (const prereq of prerequisites) {
          const prereqCourse = prereq.prerequisiteCourse;

          // If prerequisite is not directly accessible and not completed
          if (
            !directCourseIds.has(prereqCourse.id) &&
            !completedCourseIds.includes(prereqCourse.id)
          ) {
            // Get the prerequisite's program info
            const prereqProgram = await Program.findOne({
              where: { id: prereqCourse.programId },
              attributes: ["code", "type"],
            });

            prerequisiteCourses.add({
              id: prereqCourse.id,
              code: prereqCourse.code,
              name: prereqCourse.name,
              credits: prereqCourse.credits,
              semesterOffered: prereqCourse.semesterOffered,
              programCode: prereqProgram.code,
              programType: prereqProgram.type,
              accessType: "prerequisite",
              requiredFor: course.code,
            });
          }
        }
      }

      // Add prerequisite courses to accessible courses
      for (const prereqCourse of prerequisiteCourses) {
        accessibleCourses.push(prereqCourse);
      }

      console.log(
        `Found ${accessibleCourses.length} total accessible courses:`
      );
      console.log(
        `- ${
          accessibleCourses.filter((c) => c.accessType === "direct").length
        } direct access`
      );
      console.log(
        `- ${
          accessibleCourses.filter((c) => c.accessType === "prerequisite")
            .length
        } prerequisite access`
      );

      return accessibleCourses;
    } catch (error) {
      console.error("Error getting accessible courses:", error);
      throw error;
    }
  }

  /**
   * Calculate total credits needed for a student's programs
   * @param {number} userId - Student user ID
   * @returns {Object} - Credit requirements breakdown
   */
  static async calculateCreditRequirements(userId) {
    try {
      const userPrograms = await UserProgram.findAll({
        where: { userId },
        include: [
          {
            model: Program,
            as: "program", // Changed from 'Program' to 'program'
            attributes: ["id", "code", "name", "type", "totalCredits"],
          },
        ],
      });

      let totalCreditsRequired = 0;
      const programBreakdown = [];

      for (const userProgram of userPrograms) {
        const program = userProgram.program; // Changed from .Program to .program
        totalCreditsRequired += program.totalCredits;

        programBreakdown.push({
          programId: program.id,
          code: program.code,
          name: program.name,
          type: program.type,
          credits: program.totalCredits,
        });
      }

      return {
        totalCreditsRequired,
        programBreakdown,
        programCount: {
          majors: programBreakdown.filter((p) => p.type === "major").length,
          minors: programBreakdown.filter((p) => p.type === "minor").length,
        },
      };
    } catch (error) {
      console.error("Error calculating credit requirements:", error);
      throw error;
    }
  }

  /**
   * Calculate graduation timeline for a student
   * @param {number} userId - Student user ID
   * @param {Object} options - Timeline calculation options
   * @returns {Object} - Graduation timeline analysis
   */
  static async calculateGraduationTimeline(userId, options = {}) {
    try {
      const {
        currentSemester = "fall",
        currentYear = 2024,
        maxCreditsPerSemester = 15,
        coopSemesters = [],
      } = options;

      // Get student's program requirements
      const creditRequirements = await this.calculateCreditRequirements(userId);

      // Get completed courses from schedule
      const completedCourses = await Schedule.findAll({
        where: {
          studentId: userId,
          status: "completed",
        },
        include: [
          {
            model: Course,
            as: "course",
            attributes: ["credits", "code", "name"],
          },
        ],
      });

      // Calculate completed credits
      let completedCredits = 0;
      const completedCourseData = [];

      for (const schedule of completedCourses) {
        completedCredits += schedule.course.credits;
        completedCourseData.push({
          courseId: schedule.courseId,
          credits: schedule.course.credits,
          grade: schedule.grade,
          semester: schedule.semester,
          year: schedule.year,
        });
      }

      // Calculate remaining requirements
      const remainingCredits =
        creditRequirements.totalCreditsRequired - completedCredits;
      const remainingSemesters = Math.ceil(
        remainingCredits / maxCreditsPerSemester
      );

      // Account for co-op semesters (they don't count toward academic progression)
      const coopDelay = coopSemesters.length;
      const totalSemestersNeeded = remainingSemesters + coopDelay;

      // Calculate projected graduation
      let projectedGraduation = this.calculateSemesterFromCurrent(
        currentSemester,
        currentYear,
        totalSemestersNeeded
      );

      return {
        currentStatus: {
          completedCredits,
          remainingCredits,
          progressPercentage: Math.round(
            (completedCredits / creditRequirements.totalCreditsRequired) * 100
          ),
        },
        timeline: {
          semestersRemaining: remainingSemesters,
          coopSemesters: coopSemesters.length,
          totalSemestersToGraduation: totalSemestersNeeded,
          projectedGraduation,
        },
        requirements: creditRequirements,
        completedCourses: completedCourseData,
        feasibilityAnalysis: {
          onTrack:
            remainingCredits <= remainingSemesters * maxCreditsPerSemester,
          recommendedCreditsPerSemester: Math.ceil(
            remainingCredits / Math.max(remainingSemesters, 1)
          ),
          canGraduateOnTime: totalSemestersNeeded <= 8, // Assuming 4-year degree = 8 semesters
        },
      };
    } catch (error) {
      console.error("Error calculating graduation timeline:", error);
      throw error;
    }
  }

  /**
   * Analyze co-op impact on graduation timeline
   * @param {number} userId - Student user ID
   * @param {Array} proposedCoopSemesters - Array of proposed co-op semesters
   * @param {Object} options - Analysis options
   * @returns {Object} - Co-op impact analysis
   */
  static async analyzeCoopImpact(userId, proposedCoopSemesters, options = {}) {
    try {
      const {
        currentSemester = "fall",
        currentYear = 2024,
        maxCreditsPerSemester = 15,
      } = options;

      // Calculate baseline timeline (without co-ops)
      const baselineTimeline = await this.calculateGraduationTimeline(userId, {
        currentSemester,
        currentYear,
        maxCreditsPerSemester,
        coopSemesters: [],
      });

      // Calculate timeline with proposed co-ops
      const withCoopTimeline = await this.calculateGraduationTimeline(userId, {
        currentSemester,
        currentYear,
        maxCreditsPerSemester,
        coopSemesters: proposedCoopSemesters,
      });

      // Calculate impact
      const graduationDelay =
        withCoopTimeline.timeline.totalSemestersToGraduation -
        baselineTimeline.timeline.totalSemestersToGraduation;

      // Generate recommendations
      const recommendations = [];

      if (graduationDelay > 0) {
        recommendations.push(
          `Co-op will delay graduation by ${graduationDelay} semester(s)`
        );

        if (graduationDelay > 2) {
          recommendations.push(
            "Consider reducing co-op duration or taking summer courses"
          );
        }

        if (
          withCoopTimeline.feasibilityAnalysis.recommendedCreditsPerSemester >
          18
        ) {
          recommendations.push(
            "May require overloading courses (>18 credits/semester)"
          );
        }
      } else {
        recommendations.push(
          "Co-op can be completed without delaying graduation"
        );
      }

      return {
        impact: {
          graduationDelay,
          originalGraduation: baselineTimeline.timeline.projectedGraduation,
          newGraduation: withCoopTimeline.timeline.projectedGraduation,
        },
        comparison: {
          baseline: baselineTimeline,
          withCoop: withCoopTimeline,
        },
        recommendations,
        feasible:
          graduationDelay <= 2 &&
          withCoopTimeline.feasibilityAnalysis.canGraduateOnTime,
      };
    } catch (error) {
      console.error("Error analyzing co-op impact:", error);
      throw error;
    }
  }

  /**
   * Helper function to calculate future semester/year
   * @param {string} currentSemester - Current semester (fall/spring)
   * @param {number} currentYear - Current year
   * @param {number} semestersAhead - Number of semesters to calculate ahead
   * @returns {Object} - Future semester and year
   */
  static calculateSemesterFromCurrent(
    currentSemester,
    currentYear,
    semestersAhead
  ) {
    const semesters = ["spring", "fall"];
    let semesterIndex = semesters.indexOf(currentSemester);
    let year = currentYear;

    for (let i = 0; i < semestersAhead; i++) {
      semesterIndex = (semesterIndex + 1) % 2;
      if (semesterIndex === 0) {
        // Moved to spring = new year
        year++;
      }
    }

    return {
      semester: semesters[semesterIndex],
      year,
    };
  }

  /**
   * Generate optimal course schedule for remaining semesters
   *
   * @description Generates a comprehensive, semester-by-semester course schedule for a student
   * based on their enrolled programs, completed courses, and prerequisite requirements.
   * Handles cross-program prerequisites and optimizes course sequencing.
   *
   * @param {number} userId - Student user ID from the Users table
   * @param {Object} [options={}] - Scheduling configuration options
   * @param {string} [options.startSemester='fall'] - Starting semester ('fall' or 'spring')
   * @param {number} [options.startYear=2024] - Starting year (4-digit year)
   * @param {number} [options.maxCreditsPerSemester=15] - Maximum credits allowed per semester
   *
   * @returns {Promise<Object>} Complete schedule object for API response
   * @returns {Object} returns.recommendedSchedule - Array of semester objects
   * @returns {Object[]} returns.recommendedSchedule[] - Individual semester schedule
   * @returns {string} returns.recommendedSchedule[].semester - Semester name ('fall'|'spring')
   * @returns {number} returns.recommendedSchedule[].year - Academic year
   * @returns {Object[]} returns.recommendedSchedule[].courses - Courses for this semester
   * @returns {number} returns.recommendedSchedule[].courses[].id - Course ID
   * @returns {string} returns.recommendedSchedule[].courses[].code - Course code (e.g., 'CS101')
   * @returns {string} returns.recommendedSchedule[].courses[].name - Course name
   * @returns {number} returns.recommendedSchedule[].courses[].credits - Credit hours
   * @returns {string[]} returns.recommendedSchedule[].courses[].semesterOffered - Available semesters
   * @returns {string} returns.recommendedSchedule[].courses[].programCode - Owning program code
   * @returns {string} returns.recommendedSchedule[].courses[].programType - Program type ('major'|'minor')
   * @returns {string} returns.recommendedSchedule[].courses[].accessType - Access type ('direct'|'prerequisite')
   * @returns {number} returns.recommendedSchedule[].totalCredits - Total semester credits
   * @returns {Object} returns.summary - Schedule summary metrics
   * @returns {number} returns.summary.totalCoursesRemaining - Unscheduled courses count
   * @returns {number} returns.summary.totalCreditsRemaining - Unscheduled credits total
   * @returns {number} returns.summary.estimatedSemesters - Total semesters in schedule
   * @returns {Object|null} returns.summary.estimatedGraduation - Projected graduation
   * @returns {string} returns.summary.estimatedGraduation.semester - Graduation semester
   * @returns {number} returns.summary.estimatedGraduation.year - Graduation year
   * @returns {Object} returns.courseBreakdown - Course organization data
   * @returns {Object} returns.courseBreakdown.byProgram - Courses grouped by program
   *
   * @throws {Error} When database queries fail or user has no enrolled programs
   *
   * @example
   * // Basic usage for POST /schedule endpoint
   * const schedule = await BusinessLogic.generateCourseSchedule(userId, {
   *   startSemester: 'spring',
   *   startYear: 2025,
   *   maxCreditsPerSemester: 16
   * });
   *
   * // API Response structure for frontend:
   * // {
   * //   success: true,
   * //   data: schedule,
   * //   message: "Schedule generated successfully"
   * // }
   *
   * @example
   * // Error handling for API endpoints
   * try {
   *   const schedule = await BusinessLogic.generateCourseSchedule(userId);
   *   res.json({ success: true, data: schedule });
   * } catch (error) {
   *   res.status(500).json({
   *     success: false,
   *     error: 'Failed to generate schedule',
   *     details: error.message
   *   });
   * }
   *
   * @since 1.0.0
   * @memberof BusinessLogic
   */
  static async generateCourseSchedule(userId, options = {}) {
    try {
      const {
        startSemester = "fall",
        startYear = 2024,
        maxCreditsPerSemester = 15,
      } = options;

      // Get student's programs and requirements
      const userPrograms = await UserProgram.findAll({
        where: { userId },
        include: [
          {
            model: Program,
            as: "program",
            include: [
              {
                model: Course,
                as: "courses",
                attributes: [
                  "id",
                  "code",
                  "name",
                  "credits",
                  "semesterOffered",
                ],
              },
            ],
          },
        ],
      });

      // Get completed courses
      const completedSchedules = await Schedule.findAll({
        where: {
          studentId: userId,
          status: "completed",
        },
      });

      const completedCourseIds = completedSchedules.map((s) => s.courseId);

      // Get all accessible courses (direct + cross-program prerequisites)
      const allRequiredCourses = await this.getAccessibleCourses(userId);

      console.log(
        `Found ${allRequiredCourses.length} required courses to schedule`
      );

      // Use improved topological sorting
      const sortedCourses = await this.sortCoursesByPrerequisitesTopological(
        allRequiredCourses
      );

      // Generate optimal schedule
      const schedule = await this.createOptimalSemesterSchedule(
        sortedCourses,
        completedCourseIds,
        startSemester,
        startYear,
        maxCreditsPerSemester
      );

      // Calculate summary
      const scheduledCourseIds = [];
      schedule.forEach((semester) => {
        semester.courses.forEach((course) => {
          scheduledCourseIds.push(course.id);
        });
      });

      const remainingCourses = allRequiredCourses.filter(
        (course) => !scheduledCourseIds.includes(course.id)
      );

      return {
        recommendedSchedule: schedule,
        summary: {
          totalCoursesRemaining: remainingCourses.length,
          totalCreditsRemaining: remainingCourses.reduce(
            (sum, course) => sum + course.credits,
            0
          ),
          estimatedSemesters: schedule.length,
          estimatedGraduation:
            schedule.length > 0
              ? {
                  semester: schedule[schedule.length - 1].semester,
                  year: schedule[schedule.length - 1].year,
                }
              : null,
        },
        courseBreakdown: {
          byProgram: this.groupCoursesByProgram(allRequiredCourses),
        },
      };
    } catch (error) {
      console.error("Error generating course schedule:", error);
      throw error;
    }
  }

  /**
   * Simplified sorting by prerequisite count
   * @param {Array} courses - Array of course objects
   * @returns {Array} - Sorted courses
   */
  /**
   * FIXED: Better topological sorting for prerequisite chains
   */
  static async sortCoursesByPrerequisitesTopological(courses) {
    const courseMap = new Map();
    const inDegree = new Map();
    const adjList = new Map();

    // Initialize maps
    for (const course of courses) {
      courseMap.set(course.id, course);
      inDegree.set(course.id, 0);
      adjList.set(course.id, []);
    }

    // Build dependency graph
    for (const course of courses) {
      const prerequisites = await Prerequisite.findAll({
        where: { courseId: course.id },
        include: [
          {
            model: Course,
            as: "prerequisiteCourse",
            attributes: ["id", "code"],
          },
        ],
      });

      for (const prereq of prerequisites) {
        const prereqId = prereq.prerequisiteId;

        // Only consider prerequisites that are in our course list
        if (courseMap.has(prereqId)) {
          adjList.get(prereqId).push(course.id);
          inDegree.set(course.id, inDegree.get(course.id) + 1);
        }
      }
    }

    // Topological sort using Kahn's algorithm
    const queue = [];
    const result = [];

    // Find courses with no prerequisites
    for (const [courseId, degree] of inDegree) {
      if (degree === 0) {
        queue.push(courseId);
      }
    }

    while (queue.length > 0) {
      const courseId = queue.shift();
      const course = courseMap.get(courseId);
      result.push({
        ...course,
        schedulingPriority: result.length,
      });

      // Update dependent courses
      for (const dependentId of adjList.get(courseId)) {
        inDegree.set(dependentId, inDegree.get(dependentId) - 1);
        if (inDegree.get(dependentId) === 0) {
          queue.push(dependentId);
        }
      }
    }

    // If we haven't scheduled all courses, there might be circular dependencies
    // Add remaining courses sorted by course level
    const remaining = courses.filter((c) => !result.find((r) => r.id === c.id));
    const remainingSorted = remaining.sort((a, b) => {
      const aLevel = parseInt(a.code.replace(/[A-Z]+/, "")) || 0;
      const bLevel = parseInt(b.code.replace(/[A-Z]+/, "")) || 0;
      return aLevel - bLevel;
    });

    return [
      ...result,
      ...remainingSorted.map((c, i) => ({
        ...c,
        schedulingPriority: result.length + i,
      })),
    ];
  }

  /**
   * Simplified semester schedule creation
   * @param {Array} sortedCourses - Courses sorted by prerequisite complexity
   * @param {Array} completedCourseIds - Already completed course IDs
   * @param {string} startSemester - Starting semester
   * @param {number} startYear - Starting year
   * @param {number} maxCreditsPerSemester - Maximum credits per semester
   * @returns {Array} - Semester schedule
   */
  /**
   * FIXED: Improved semester scheduling with proper prerequisite checking
   */
  static async createOptimalSemesterSchedule(
    sortedCourses,
    completedCourseIds,
    startSemester,
    startYear,
    maxCreditsPerSemester
  ) {
    const schedule = [];
    let currentSemester = startSemester;
    let currentYear = startYear;
    const remainingCourses = [...sortedCourses];
    const scheduledCourseIds = [...completedCourseIds];

    let semesterCount = 0;
    const maxSemesters = 10;

    while (remainingCourses.length > 0 && semesterCount < maxSemesters) {
      const semesterCourses = [];
      let semesterCredits = 0;

      console.log(`\nPlanning ${currentSemester} ${currentYear}:`);
      console.log(`Remaining courses: ${remainingCourses.length}`);

      // Try to schedule courses in priority order
      for (let i = remainingCourses.length - 1; i >= 0; i--) {
        const course = remainingCourses[i];

        // Check credit limit
        if (semesterCredits + course.credits > maxCreditsPerSemester) {
          continue;
        }

        // Check semester availability
        const semesterOfferedClean = course.semesterOffered
          .map((s) => s.trim().toLowerCase())
          .filter((s) => ["fall", "spring", "summer"].includes(s));

        if (!semesterOfferedClean.includes(currentSemester.toLowerCase())) {
          continue;
        }

        // Check prerequisites are met
        const prerequisitesMet = await this.checkPrerequisitesMet(
          course.id,
          scheduledCourseIds
        );

        if (prerequisitesMet) {
          semesterCourses.push(course);
          semesterCredits += course.credits;
          scheduledCourseIds.push(course.id);
          remainingCourses.splice(i, 1);
          console.log(`  Added ${course.code} (${course.credits} credits)`);
        } else {
          console.log(`  Skipped ${course.code} - prerequisites not met`);
        }
      }

      // Add semester to schedule
      schedule.push({
        semester: currentSemester,
        year: currentYear,
        courses: semesterCourses,
        totalCredits: semesterCredits,
      });

      console.log(
        `  Semester total: ${semesterCredits} credits, ${semesterCourses.length} courses`
      );

      // Progress to next semester
      if (currentSemester === "fall") {
        currentSemester = "spring";
        currentYear++;
      } else {
        currentSemester = "fall";
      }

      semesterCount++;

      // Break if no progress made
      if (semesterCourses.length === 0 && remainingCourses.length > 0) {
        console.log(
          `  Warning: Cannot schedule remaining ${remainingCourses.length} courses due to prerequisites`
        );
        break;
      }
    }

    return schedule;
  }

  /**
   * Group courses by program
   * @param {Array} courses - Array of course objects
   * @returns {Object} - Courses grouped by program
   */
  static groupCoursesByProgram(courses) {
    const grouped = {};

    for (const course of courses) {
      const key = `${course.programCode} (${course.programType})`;
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push({
        code: course.code,
        name: course.name,
        credits: course.credits,
      });
    }

    return grouped;
  }

  /**
   * Validate a proposed course schedule for conflicts and issues
   *
   * @description Comprehensive validation of a student's proposed course schedule.
   * Checks for prerequisite conflicts, course availability by semester, credit overloads,
   * and enrollment requirements. Essential for POST /schedule validation and GET /schedule verification.
   *
   * @param {number} userId - Student user ID from the Users table
   * @param {Object[]} proposedSchedule - Array of semester schedule objects to validate
   * @param {string} proposedSchedule[].semester - Semester name ('fall'|'spring'|'summer')
   * @param {number} proposedSchedule[].year - Academic year (4-digit)
   * @param {Object[]} proposedSchedule[].courses - Array of course objects for the semester
   * @param {number} proposedSchedule[].courses[].id - Course ID from Courses table
   * @param {string} proposedSchedule[].courses[].code - Course code (e.g., 'CS101')
   * @param {string} proposedSchedule[].courses[].name - Course name
   * @param {number} proposedSchedule[].courses[].credits - Credit hours for the course
   * @param {string[]} proposedSchedule[].courses[].semesterOffered - Semesters when course is available
   *
   * @returns {Promise<Object>} Comprehensive validation result for API response
   * @returns {boolean} returns.isValid - Overall schedule validity (true if no conflicts)
   * @returns {Object[]} returns.conflicts - Array of blocking conflicts that prevent schedule
   * @returns {string} returns.conflicts[].type - Conflict type ('prerequisite'|'availability')
   * @returns {string} returns.conflicts[].course - Course code with conflict
   * @returns {string} returns.conflicts[].semester - Semester where conflict occurs
   * @returns {Object[]|string} returns.conflicts[].details - Detailed conflict information
   * @returns {Object[]} returns.warnings - Array of non-blocking warnings
   * @returns {string} returns.warnings[].type - Warning type ('overload'|'underload')
   * @returns {string} returns.warnings[].semester - Semester with warning
   * @returns {number} returns.warnings[].credits - Credit count causing warning
   * @returns {string} returns.warnings[].details - Warning description
   * @returns {Object} returns.summary - Validation summary metrics
   * @returns {number} returns.summary.totalConflicts - Count of blocking conflicts
   * @returns {number} returns.summary.totalWarnings - Count of warnings
   *
   * @throws {Error} When database queries fail or invalid schedule format provided
   *
   * @example
   * // API endpoint validation for POST /schedule
   * const validationResult = await BusinessLogic.validateScheduleConflicts(userId, [
   *   {
   *     semester: 'fall',
   *     year: 2025,
   *     courses: [
   *       { id: 1, code: 'CS101', name: 'Intro Programming', credits: 3, semesterOffered: ['fall', 'spring'] },
   *       { id: 2, code: 'MATH201', name: 'Calculus I', credits: 4, semesterOffered: ['fall', 'spring'] }
   *     ]
   *   }
   * ]);
   *
   * @example
   * // API Response for successful validation:
   * // {
   * //   success: true,
   * //   data: {
   * //     isValid: true,
   * //     conflicts: [],
   * //     warnings: [
   * //       {
   * //         type: 'underload',
   * //         semester: 'fall 2025',
   * //         credits: 7,
   * //         details: 'May not meet full-time enrollment requirements'
   * //       }
   * //     ],
   * //     summary: { totalConflicts: 0, totalWarnings: 1 }
   * //   }
   * // }
   *
   * @example
   * // API Response for schedule with conflicts:
   * // {
   * //   success: false,
   * //   data: {
   * //     isValid: false,
   * //     conflicts: [
   * //       {
   * //         type: 'prerequisite',
   * //         course: 'CS201',
   * //         semester: 'fall 2025',
   * //         details: [
   * //           {
   * //             courseCode: 'CS101',
   * //             courseName: 'Intro Programming',
   * //             minimumGrade: 'C',
   * //             reason: 'Course not completed'
   * //           }
   * //         ]
   * //       }
   * //     ],
   * //     warnings: [],
   * //     summary: { totalConflicts: 1, totalWarnings: 0 }
   * //   },
   * //   message: "Schedule validation failed"
   * // }
   *
   * @example
   * // Error handling in API endpoint
   * try {
   *   const validation = await BusinessLogic.validateScheduleConflicts(userId, schedule);
   *   if (validation.isValid) {
   *     res.json({ success: true, data: validation });
   *   } else {
   *     res.status(400).json({ success: false, data: validation, message: 'Schedule has conflicts' });
   *   }
   * } catch (error) {
   *   res.status(500).json({ success: false, error: 'Validation failed', details: error.message });
   * }
   *
   * @since 1.0.0
   * @memberof BusinessLogic
   */
  static async validateScheduleConflicts(userId, proposedSchedule) {
    try {
      const conflicts = [];
      const warnings = [];

      // Check each semester in the proposed schedule
      for (const semester of proposedSchedule) {
        let semesterCredits = 0;
        const semesterCourseIds = [];

        for (const course of semester.courses) {
          semesterCredits += course.credits;
          semesterCourseIds.push(course.id);

          // Check prerequisites for each course
          const completedCourses = await this.getCompletedCoursesBeforeSemester(
            userId,
            semester.semester,
            semester.year
          );

          const prereqValidation = await this.validatePrerequisites(
            course.id,
            completedCourses
          );

          if (!prereqValidation.isValid) {
            conflicts.push({
              type: "prerequisite",
              course: course.code,
              semester: `${semester.semester} ${semester.year}`,
              details: prereqValidation.missingPrerequisites,
            });
          }

          // Check if course is offered in this semester
          if (!course.semesterOffered.includes(semester.semester)) {
            conflicts.push({
              type: "availability",
              course: course.code,
              semester: `${semester.semester} ${semester.year}`,
              details: `Course not offered in ${semester.semester}`,
            });
          }
        }

        // Check credit overload
        if (semesterCredits > 18) {
          warnings.push({
            type: "overload",
            semester: `${semester.semester} ${semester.year}`,
            credits: semesterCredits,
            details: "Credit overload may require approval",
          });
        }

        // Check light load
        if (semesterCredits < 12) {
          warnings.push({
            type: "underload",
            semester: `${semester.semester} ${semester.year}`,
            credits: semesterCredits,
            details: "May not meet full-time enrollment requirements",
          });
        }
      }

      return {
        isValid: conflicts.length === 0,
        conflicts,
        warnings,
        summary: {
          totalConflicts: conflicts.length,
          totalWarnings: warnings.length,
        },
      };
    } catch (error) {
      console.error("Error validating schedule conflicts:", error);
      throw error;
    }
  }

  /**
   * Helper to get completed courses before a specific semester
   * @param {number} userId - Student user ID
   * @param {string} beforeSemester - Semester to check before
   * @param {number} beforeYear - Year to check before
   * @returns {Array} - Completed courses
   */
  static async getCompletedCoursesBeforeSemester(
    userId,
    beforeSemester,
    beforeYear
  ) {
    const completedSchedules = await Schedule.findAll({
      where: {
        studentId: userId,
        status: "completed",
        [Op.or]: [
          { year: { [Op.lt]: beforeYear } },
          {
            year: beforeYear,
            semester:
              beforeSemester === "spring" ? "fall" : { [Op.ne]: "spring" },
          },
        ],
      },
    });

    return completedSchedules.map((schedule) => ({
      courseId: schedule.courseId,
      grade: schedule.grade || "B",
    }));
  }

  /**
   * FIXED: Helper to check if course prerequisites are met
   */
  static async checkPrerequisitesMet(courseId, completedCourseIds) {
    const prerequisites = await Prerequisite.findAll({
      where: { courseId },
      include: [
        { model: Course, as: "prerequisiteCourse", attributes: ["id"] },
      ],
    });

    for (const prereq of prerequisites) {
      if (!completedCourseIds.includes(prereq.prerequisiteId)) {
        return false;
      }
    }

    return true;
  }

  /**
   * Generate optimal course schedule for a student across multiple semesters
   *
   * @description Creates a comprehensive academic schedule that optimizes course sequencing
   * based on prerequisite chains, credit load balancing, and graduation requirements.
   * Uses topological sorting for prerequisite ordering and intelligent semester planning.
   *
   * @param {number} studentId - Student ID to generate schedule for
   * @param {Object} options - Configuration options for schedule generation
   * @param {string} [options.startSemester='fall'] - Starting semester ('fall'|'spring'|'summer')
   * @param {number} [options.startYear] - Starting year (defaults to current year)
   * @param {number} [options.maxCreditsPerSemester=18] - Maximum credits per semester
   * @param {number} [options.minCreditsPerSemester=12] - Minimum credits per semester for full-time
   * @param {boolean} [options.allowSummerCourses=false] - Include summer semesters
   * @param {boolean} [options.includeCoop=true] - Account for co-op semesters
   * @param {string} [options.graduationTarget] - Target graduation semester/year
   * @param {boolean} [options.prioritizeEarlyCourses=true] - Take prerequisites as early as possible
   *
   * @returns {Promise<Object>} Complete schedule with timeline and analysis
   * @returns {Object[]} returns.schedule - Semester-by-semester course plan
   * @returns {string} returns.schedule[].semester - Semester name ('fall'|'spring'|'summer')
   * @returns {number} returns.schedule[].year - Academic year
   * @returns {Object[]} returns.schedule[].courses - Courses planned for semester
   * @returns {number} returns.schedule[].totalCredits - Total credits for semester
   * @returns {string[]} returns.schedule[].warnings - Any scheduling warnings
   * @returns {Object} returns.graduationAnalysis - Graduation timeline analysis
   * @returns {string} returns.graduationAnalysis.projectedGraduation - Projected graduation date
   * @returns {number} returns.graduationAnalysis.totalSemesters - Total semesters required
   * @returns {number} returns.graduationAnalysis.totalCredits - Total credits in schedule
   * @returns {boolean} returns.graduationAnalysis.meetsRequirements - Whether requirements are met
   * @returns {Object[]} returns.conflicts - Any scheduling conflicts identified
   * @returns {string[]} returns.recommendations - Optimization recommendations
   * @returns {Object} returns.metadata - Additional scheduling metadata
   *
   * @throws {Error} When student not found or invalid parameters provided
   *
   * @example
   * // Basic schedule generation
   * const schedule = await BusinessLogic.generateOptimalSchedule(1, {
   *   startSemester: 'fall',
   *   startYear: 2025,
   *   maxCreditsPerSemester: 15
   * });
   *
   * @example
   * // Advanced schedule with co-op integration
   * const schedule = await BusinessLogic.generateOptimalSchedule(1, {
   *   allowSummerCourses: true,
   *   includeCoop: true,
   *   graduationTarget: 'spring-2029',
   *   maxCreditsPerSemester: 18
   * });
   *
   * @since 1.1.0
   * @memberof BusinessLogic
   */
  static async generateOptimalSchedule(studentId, options = {}) {
    try {
      // STEP 1: Validate parameters and set defaults
      const {
        startSemester = 'fall',
        startYear = new Date().getFullYear(),
        maxCreditsPerSemester = 18,
        minCreditsPerSemester = 12,
        allowSummerCourses = false,
        includeCoop = true,
        graduationTarget = null,
        prioritizeEarlyCourses = true
      } = options;

      // STEP 2: Get student information and current progress
      const studentData = await this.getStudentScheduleData(studentId);
      if (!studentData.student) {
        throw new Error(`Student with ID ${studentId} not found`);
      }

      // STEP 3: Get all required courses for student's programs
      const requiredCourses = await this.getAllRequiredCourses(studentId);

      // STEP 4: Filter out completed courses
      const remainingCourses = await this.filterRemainingCourses(requiredCourses, studentData.completedCourses);

      // STEP 5: Build prerequisite dependency graph
      const dependencyGraph = await this.buildPrerequisiteDependencyGraph(remainingCourses);

      // STEP 6: Generate optimal course ordering using topological sort
      const orderedCourses = await this.topologicalSortCourses(dependencyGraph, studentData.completedCourses);

      // STEP 7: Distribute courses across semesters with credit balancing
      const semesterPlan = await this.distributeCoursesBySemester(
        orderedCourses,
        {
          startSemester,
          startYear,
          maxCreditsPerSemester,
          minCreditsPerSemester,
          allowSummerCourses,
          prioritizeEarlyCourses
        }
      );

      // STEP 8: Integrate co-op semesters if requested
      let finalSchedule = semesterPlan;
      if (includeCoop) {
        finalSchedule = await this.integrateCoopSemesters(semesterPlan, studentId);
      }

      // STEP 9: Perform graduation analysis
      const graduationAnalysis = await this.analyzeGraduationTimeline(finalSchedule, studentId);

      // STEP 10: Identify conflicts and generate recommendations
      const conflicts = await this.identifyScheduleConflicts(finalSchedule, studentId);
      const recommendations = await this.generateScheduleRecommendations(finalSchedule, conflicts);

      return {
        schedule: finalSchedule,
        graduationAnalysis,
        conflicts,
        recommendations,
        metadata: {
          generatedAt: new Date().toISOString(),
          studentId,
          options,
          totalCoursesRemaining: remainingCourses.length,
          estimatedCompletionDate: graduationAnalysis.projectedGraduation
        }
      };

    } catch (error) {
      console.error('Error generating optimal schedule:', error);
      throw new Error(`Schedule generation failed: ${error.message}`);
    }
  }

  /**
   * Get comprehensive student schedule data including completed courses and programs
   * @private
   */
  static async getStudentScheduleData(studentId) {
    const student = await require("../models").User.findByPk(studentId);
    if (!student) return { student: null };

    const completedCourses = await Schedule.findAll({
      where: { studentId, status: 'completed' },
      include: [{
        model: Course,
        as: 'course',
        attributes: ['id', 'code', 'name', 'credits', 'programId']
      }]
    });

    const enrolledPrograms = await UserProgram.findAll({
      where: { userId: studentId },
      include: [{ model: Program, as: 'program' }]
    });

    return {
      student,
      completedCourses: completedCourses.map(sc => ({
        id: sc.course.id,
        code: sc.course.code,
        name: sc.course.name,
        credits: sc.course.credits,
        grade: sc.grade,
        programId: sc.course.programId
      })),
      enrolledPrograms: enrolledPrograms.map(ep => ep.program)
    };
  }

  /**
   * Get all required courses for student's enrolled programs
   * @private
   */
  static async getAllRequiredCourses(studentId) {
    const userPrograms = await UserProgram.findAll({
      where: { userId: studentId },
      include: [{
        model: Program,
        as: 'program',
        include: [{
          model: Course,
          as: 'courses',
          attributes: ['id', 'code', 'name', 'credits', 'description', 'programId', 'semesterOffered']
        }]
      }]
    });

    const allCourses = [];
    for (const userProgram of userPrograms) {
      if (userProgram.program && userProgram.program.courses) {
        allCourses.push(...userProgram.program.courses);
      }
    }

    // Remove duplicates (courses that appear in multiple programs)
    const uniqueCourses = allCourses.filter((course, index, array) =>
      array.findIndex(c => c.id === course.id) === index
    );

    return uniqueCourses;
  }

  /**
   * Filter out completed courses from required courses list
   * @private
   */
  static async filterRemainingCourses(requiredCourses, completedCourses) {
    const completedCourseIds = new Set(completedCourses.map(cc => cc.id));
    return requiredCourses.filter(course => !completedCourseIds.has(course.id));
  }

  /**
   * Build prerequisite dependency graph for topological sorting
   * @private
   */
  static async buildPrerequisiteDependencyGraph(courses) {
    const graph = new Map();
    const inDegree = new Map();

    // Initialize graph
    for (const course of courses) {
      graph.set(course.id, []);
      inDegree.set(course.id, 0);
    }

    // Build dependency edges
    for (const course of courses) {
      const prerequisites = await Prerequisite.findAll({
        where: { courseId: course.id },
        attributes: ['prerequisiteId']
      });

      for (const prereq of prerequisites) {
        if (graph.has(prereq.prerequisiteId)) {
          graph.get(prereq.prerequisiteId).push(course.id);
          inDegree.set(course.id, inDegree.get(course.id) + 1);
        }
      }
    }

    return { graph, inDegree, courses: new Map(courses.map(c => [c.id, c])) };
  }

  /**
   * Perform topological sort to determine optimal course ordering
   * @private
   */
  static async topologicalSortCourses(dependencyData, completedCourses) {
    const { graph, inDegree, courses } = dependencyData;
    const result = [];
    const queue = [];

    // Add courses with no prerequisites to queue
    for (const [courseId, degree] of inDegree.entries()) {
      if (degree === 0) {
        queue.push(courseId);
      }
    }

    // Process courses in prerequisite order
    while (queue.length > 0) {
      const courseId = queue.shift();
      const course = courses.get(courseId);

      if (course) {
        result.push(course);

        // Update in-degrees for dependent courses
        for (const dependentCourseId of graph.get(courseId)) {
          const newDegree = inDegree.get(dependentCourseId) - 1;
          inDegree.set(dependentCourseId, newDegree);

          if (newDegree === 0) {
            queue.push(dependentCourseId);
          }
        }
      }
    }

    // Check for circular dependencies
    if (result.length < courses.size) {
      console.warn('Circular dependencies detected in prerequisite chain');
      // Add remaining courses (those with circular dependencies) at the end
      for (const [courseId, course] of courses.entries()) {
        if (!result.find(c => c.id === courseId)) {
          result.push(course);
        }
      }
    }

    return result;
  }

  /**
   * Distribute courses across semesters with credit load balancing
   * @private
   */
  static async distributeCoursesBySemester(orderedCourses, options) {
    const {
      startSemester,
      startYear,
      maxCreditsPerSemester,
      minCreditsPerSemester,
      allowSummerCourses,
      prioritizeEarlyCourses
    } = options;

    const schedule = [];
    let currentSemester = startSemester;
    let currentYear = startYear;
    let courseIndex = 0;

    while (courseIndex < orderedCourses.length) {
      const semesterPlan = {
        semester: currentSemester,
        year: currentYear,
        courses: [],
        totalCredits: 0,
        warnings: []
      };

      // Add courses to current semester until credit limit reached
      while (courseIndex < orderedCourses.length &&
             semesterPlan.totalCredits < maxCreditsPerSemester) {

        const course = orderedCourses[courseIndex];
        const wouldExceedLimit = semesterPlan.totalCredits + course.credits > maxCreditsPerSemester;

        // Check if course is offered in current semester
        const isOffered = this.isCourseOfferedInSemester(course, currentSemester);

        if (!isOffered) {
          // Skip course for now, will be scheduled in appropriate semester
          courseIndex++;
          continue;
        }

        if (wouldExceedLimit) {
          // Try to fit smaller courses first
          let foundSmallerCourse = false;
          for (let i = courseIndex + 1; i < orderedCourses.length; i++) {
            const laterCourse = orderedCourses[i];
            if (semesterPlan.totalCredits + laterCourse.credits <= maxCreditsPerSemester &&
                this.isCourseOfferedInSemester(laterCourse, currentSemester)) {

              // Move smaller course to current position
              orderedCourses.splice(i, 1);
              orderedCourses.splice(courseIndex, 0, laterCourse);
              foundSmallerCourse = true;
              break;
            }
          }

          if (!foundSmallerCourse) {
            break; // Move to next semester
          }
        }

        // Add course to semester
        semesterPlan.courses.push({
          id: course.id,
          code: course.code,
          name: course.name,
          credits: course.credits,
          programId: course.programId
        });
        semesterPlan.totalCredits += course.credits;
        courseIndex++;
      }

      // Add warnings for unusual credit loads
      if (semesterPlan.totalCredits < minCreditsPerSemester && semesterPlan.courses.length > 0) {
        semesterPlan.warnings.push(`Low credit load (${semesterPlan.totalCredits} credits)`);
      }
      if (semesterPlan.totalCredits > maxCreditsPerSemester) {
        semesterPlan.warnings.push(`Credit overload (${semesterPlan.totalCredits} credits)`);
      }

      // Only add semester if it has courses
      if (semesterPlan.courses.length > 0) {
        schedule.push(semesterPlan);
      }

      // Advance to next semester
      const nextSemester = this.getNextSemester(currentSemester, allowSummerCourses);
      currentSemester = nextSemester.semester;
      currentYear = nextSemester.year === currentYear ? currentYear : nextSemester.year;
    }

    return schedule;
  }

  /**
   * Check if a course is offered in a specific semester
   * @private
   */
  static isCourseOfferedInSemester(course, semester) {
    if (!course.semesterOffered || !Array.isArray(course.semesterOffered)) {
      return true; // Assume available if not specified
    }

    const normalizedSemester = semester.toLowerCase();
    return course.semesterOffered.some(offered =>
      offered.toLowerCase() === normalizedSemester
    );
  }

  /**
   * Get the next semester in sequence
   * @private
   */
  static getNextSemester(currentSemester, allowSummer = false) {
    const currentYear = new Date().getFullYear();

    switch (currentSemester.toLowerCase()) {
      case 'fall':
        return { semester: 'spring', year: currentYear + 1 };
      case 'spring':
        if (allowSummer) {
          return { semester: 'summer', year: currentYear };
        } else {
          return { semester: 'fall', year: currentYear };
        }
      case 'summer':
        return { semester: 'fall', year: currentYear };
      default:
        return { semester: 'fall', year: currentYear };
    }
  }

  /**
   * Integrate co-op semesters into the academic schedule
   * @private
   */
  static async integrateCoopSemesters(schedule, studentId) {
    // For now, return schedule as-is
    // This would be expanded to work with the CoopLogic integration
    return schedule;
  }

  /**
   * Analyze graduation timeline and requirements
   * @private
   */
  static async analyzeGraduationTimeline(schedule, studentId) {
    const totalCredits = schedule.reduce((sum, semester) => sum + semester.totalCredits, 0);
    const totalSemesters = schedule.length;

    let projectedGraduation = 'Unknown';
    if (schedule.length > 0) {
      const lastSemester = schedule[schedule.length - 1];
      projectedGraduation = `${lastSemester.semester} ${lastSemester.year}`;
    }

    // Get degree requirements
    const userPrograms = await UserProgram.findAll({
      where: { userId: studentId },
      include: [{ model: Program, as: 'program' }]
    });

    const totalRequiredCredits = userPrograms.reduce((sum, up) =>
      sum + (up.program?.totalCredits || 0), 0
    );

    return {
      projectedGraduation,
      totalSemesters,
      totalCredits,
      totalRequiredCredits,
      meetsRequirements: totalCredits >= totalRequiredCredits,
      creditDeficit: Math.max(0, totalRequiredCredits - totalCredits),
      estimatedOvertime: totalSemesters > 8 ? totalSemesters - 8 : 0
    };
  }

  /**
   * Identify potential scheduling conflicts
   * @private
   */
  static async identifyScheduleConflicts(schedule, studentId) {
    const conflicts = [];

    for (const semesterPlan of schedule) {
      // Check for credit overloads
      if (semesterPlan.totalCredits > 18) {
        conflicts.push({
          type: 'credit_overload',
          semester: `${semesterPlan.semester} ${semesterPlan.year}`,
          details: `${semesterPlan.totalCredits} credits exceeds recommended maximum of 18`,
          severity: 'warning'
        });
      }

      // Check for prerequisite issues (courses taken without prerequisites)
      for (const course of semesterPlan.courses) {
        const prereqValidation = await this.validatePrerequisites(
          course.code,
          this.getCompletedCoursesBeforeSemester(schedule, semesterPlan)
        );

        if (!prereqValidation.isValid) {
          conflicts.push({
            type: 'prerequisite',
            course: course.code,
            semester: `${semesterPlan.semester} ${semesterPlan.year}`,
            details: prereqValidation.message,
            severity: 'error'
          });
        }
      }
    }

    return conflicts;
  }

  /**
   * Get completed courses before a specific semester in the schedule
   * @private
   */
  static getCompletedCoursesBeforeSemester(schedule, targetSemester) {
    const completedCourses = [];

    for (const semesterPlan of schedule) {
      if (semesterPlan.semester === targetSemester.semester &&
          semesterPlan.year === targetSemester.year) {
        break;
      }

      for (const course of semesterPlan.courses) {
        completedCourses.push({
          code: course.code,
          grade: 'A' // Assume successful completion for planning purposes
        });
      }
    }

    return completedCourses;
  }

  /**
   * Generate optimization recommendations for the schedule
   * @private
   */
  static async generateScheduleRecommendations(schedule, conflicts) {
    const recommendations = [];

    // Credit load balancing recommendations
    const creditCounts = schedule.map(s => s.totalCredits);
    const avgCredits = creditCounts.reduce((sum, c) => sum + c, 0) / creditCounts.length;
    const variance = creditCounts.reduce((sum, c) => sum + Math.pow(c - avgCredits, 2), 0) / creditCounts.length;

    if (variance > 25) { // High variance in credit distribution
      recommendations.push({
        type: 'credit_balancing',
        priority: 'medium',
        message: 'Consider redistributing courses for more balanced semester credit loads',
        details: `Current average: ${avgCredits.toFixed(1)} credits with high variance`
      });
    }

    // Summer course recommendations
    const hasLightSemesters = creditCounts.some(c => c < 12);
    if (hasLightSemesters) {
      recommendations.push({
        type: 'summer_courses',
        priority: 'low',
        message: 'Consider adding summer courses to balance lighter semesters',
        details: 'Some semesters have low credit loads that could be supplemented'
      });
    }

    // Conflict-based recommendations
    const errorConflicts = conflicts.filter(c => c.severity === 'error');
    if (errorConflicts.length > 0) {
      recommendations.push({
        type: 'prerequisite_reordering',
        priority: 'high',
        message: 'Schedule requires prerequisite reordering to resolve conflicts',
        details: `${errorConflicts.length} prerequisite conflicts identified`
      });
    }

    return recommendations;
  }

  /**
   * Get course by course code
   *
   * @description Retrieves a course from the database by its course code.
   * This is a utility method used throughout the system for course lookups.
   *
   * @param {string} courseCode - The course code to look up (e.g., 'CS1180')
   * @returns {Promise<Object|null>} Course object or null if not found
   * @returns {number} returns.id - Course database ID
   * @returns {string} returns.code - Course code
   * @returns {string} returns.name - Course name
   * @returns {number} returns.credits - Credit hours
   * @returns {string} returns.description - Course description
   * @returns {number} returns.programId - Associated program ID
   * @returns {string[]} returns.semesterOffered - Semesters when course is offered
   *
   * @throws {Error} When database query fails
   *
   * @example
   * const course = await BusinessLogic.getCourseByCode('CS1180');
   * if (course) {
   *   console.log(`Found course: ${course.name} (${course.credits} credits)`);
   * }
   *
   * @since 1.1.0
   * @memberof BusinessLogic
   */
  static async getCourseByCode(courseCode) {
    try {
      const course = await Course.findOne({
        where: { code: courseCode },
        attributes: ['id', 'code', 'name', 'credits', 'description', 'programId', 'semesterOffered']
      });

      return course;
    } catch (error) {
      console.error('Error getting course by code:', error);
      throw new Error(`Failed to retrieve course ${courseCode}: ${error.message}`);
    }
  }

  /**
   * Validate a complete course schedule for conflicts and requirements
   *
   * @description Validates an entire course schedule against prerequisites, credit limits,
   * semester offerings, and other academic constraints. Used for comprehensive schedule
   * validation before finalization.
   *
   * @param {number} studentId - Student ID to validate schedule for
   * @param {Object[]} courseSchedule - Array of courses with semester assignments
   * @param {number} courseSchedule[].courseId - Course ID
   * @param {string} courseSchedule[].semester - Semester ('fall'|'spring'|'summer')
   * @param {number} courseSchedule[].year - Academic year
   * @param {string} [courseSchedule[].status='planned'] - Course status
   *
   * @returns {Promise<Object>} Validation result with conflicts and recommendations
   * @returns {boolean} returns.hasConflicts - Whether any conflicts were found
   * @returns {Object[]} returns.conflicts - Array of identified conflicts
   * @returns {string} returns.conflicts[].type - Conflict type ('prerequisite'|'credit_overload'|'semester_offering')
   * @returns {string} returns.conflicts[].course - Course code involved in conflict
   * @returns {string} returns.conflicts[].semester - Affected semester
   * @returns {string} returns.conflicts[].description - Human-readable conflict description
   * @returns {string} returns.conflicts[].severity - Severity level ('error'|'warning')
   * @returns {Object} returns.summary - Schedule validation summary
   * @returns {number} returns.summary.totalCourses - Total courses in schedule
   * @returns {number} returns.summary.totalCredits - Total credits in schedule
   * @returns {number} returns.summary.conflictCount - Number of conflicts found
   * @returns {string[]} returns.recommendations - Suggestions for resolving conflicts
   *
   * @throws {Error} When validation fails due to system issues
   *
   * @example
   * const validation = await BusinessLogic.validateCourseSchedule(1, [
   *   { courseId: 1, semester: 'fall', year: 2025 },
   *   { courseId: 2, semester: 'spring', year: 2026 }
   * ]);
   *
   * @since 1.1.0
   * @memberof BusinessLogic
   */
  static async validateCourseSchedule(studentId, courseSchedule) {
    try {
      const conflicts = [];
      const semesterCreditCounts = new Map();

      // Group courses by semester for credit counting
      for (const scheduledCourse of courseSchedule) {
        const semesterKey = `${scheduledCourse.semester}-${scheduledCourse.year}`;
        if (!semesterCreditCounts.has(semesterKey)) {
          semesterCreditCounts.set(semesterKey, { courses: [], totalCredits: 0 });
        }

        // Get course details
        const course = await Course.findByPk(scheduledCourse.courseId);
        if (course) {
          const semesterData = semesterCreditCounts.get(semesterKey);
          semesterData.courses.push({ ...scheduledCourse, course });
          semesterData.totalCredits += course.credits;
        } else {
          conflicts.push({
            type: 'invalid_course',
            course: `Course ID ${scheduledCourse.courseId}`,
            semester: `${scheduledCourse.semester} ${scheduledCourse.year}`,
            description: 'Course not found in database',
            severity: 'error'
          });
        }
      }

      // Check credit overloads
      for (const [semesterKey, semesterData] of semesterCreditCounts.entries()) {
        if (semesterData.totalCredits > 18) {
          conflicts.push({
            type: 'credit_overload',
            course: 'Multiple courses',
            semester: semesterKey.replace('-', ' '),
            description: `${semesterData.totalCredits} credits exceeds recommended maximum of 18`,
            severity: 'warning'
          });
        }
      }

      // Check semester offerings
      for (const scheduledCourse of courseSchedule) {
        const course = await Course.findByPk(scheduledCourse.courseId);
        if (course && !this.isCourseOfferedInSemester(course, scheduledCourse.semester)) {
          conflicts.push({
            type: 'semester_offering',
            course: course.code,
            semester: `${scheduledCourse.semester} ${scheduledCourse.year}`,
            description: `${course.code} is not typically offered in ${scheduledCourse.semester}`,
            severity: 'warning'
          });
        }
      }

      // Check prerequisites
      const sortedSchedule = courseSchedule.sort((a, b) => {
        if (a.year !== b.year) return a.year - b.year;
        const semesterOrder = { fall: 1, spring: 2, summer: 3 };
        return semesterOrder[a.semester] - semesterOrder[b.semester];
      });

      const completedCourses = [];
      for (const scheduledCourse of sortedSchedule) {
        const course = await Course.findByPk(scheduledCourse.courseId);
        if (course) {
          // Validate prerequisites against previously scheduled courses
          const prereqValidation = await this.validatePrerequisites(course.code, completedCourses);

          if (!prereqValidation.isValid) {
            conflicts.push({
              type: 'prerequisite',
              course: course.code,
              semester: `${scheduledCourse.semester} ${scheduledCourse.year}`,
              description: prereqValidation.message,
              severity: 'error'
            });
          }

          // Add to completed courses for subsequent prerequisite checks
          completedCourses.push({
            code: course.code,
            grade: 'A' // Assume successful completion for planning
          });
        }
      }

      // Generate recommendations
      const recommendations = [];
      const errorConflicts = conflicts.filter(c => c.severity === 'error');
      const warningConflicts = conflicts.filter(c => c.severity === 'warning');

      if (errorConflicts.length > 0) {
        recommendations.push('Resolve prerequisite conflicts before finalizing schedule');
      }
      if (warningConflicts.length > 0) {
        recommendations.push('Review credit loads and semester offerings for optimal planning');
      }

      const totalCourses = courseSchedule.length;
      const totalCredits = Array.from(semesterCreditCounts.values())
        .reduce((sum, semester) => sum + semester.totalCredits, 0);

      return {
        hasConflicts: conflicts.length > 0,
        conflicts,
        summary: {
          totalCourses,
          totalCredits,
          conflictCount: conflicts.length,
          errorCount: errorConflicts.length,
          warningCount: warningConflicts.length
        },
        recommendations
      };

    } catch (error) {
      console.error('Error validating course schedule:', error);
      throw new Error(`Schedule validation failed: ${error.message}`);
    }
  }

  /**
   * Generate course recommendations for a student
   *
   * @description Provides intelligent course recommendations based on student's current
   * progress, prerequisite completion, and degree requirements. Uses academic data
   * to suggest optimal next courses.
   *
   * @param {number} studentId - Student ID to generate recommendations for
   * @param {Object} options - Recommendation options
   * @param {string} [options.semester='fall'] - Target semester for recommendations
   * @param {number} [options.year] - Target year (defaults to current year)
   * @param {number} [options.maxRecommendations=10] - Maximum number of recommendations
   * @param {boolean} [options.considerCareerPath=false] - Include career-focused recommendations
   * @param {string[]} [options.excludeCourses=[]] - Course codes to exclude from recommendations
   *
   * @returns {Promise<Object[]>} Array of course recommendations
   * @returns {Object} returns[].course - Recommended course information
   * @returns {string} returns[].course.code - Course code
   * @returns {string} returns[].course.name - Course name
   * @returns {number} returns[].course.credits - Credit hours
   * @returns {string} returns[].reason - Reason for recommendation
   * @returns {number} returns[].relevanceScore - Relevance score (0.0 to 1.0)
   * @returns {string} returns[].prerequisites - Prerequisite status
   * @returns {string[]} returns[].benefits - Benefits of taking this course
   *
   * @throws {Error} When student not found or recommendation generation fails
   *
   * @example
   * const recommendations = await BusinessLogic.generateCourseRecommendations(1, {
   *   semester: 'spring',
   *   year: 2025,
   *   maxRecommendations: 5
   * });
   *
   * @since 1.1.0
   * @memberof BusinessLogic
   */
  static async generateCourseRecommendations(studentId, options = {}) {
    try {
      const {
        semester = 'fall',
        year = new Date().getFullYear(),
        maxRecommendations = 10,
        considerCareerPath = false,
        excludeCourses = []
      } = options;

      // Get student data
      const studentData = await this.getStudentScheduleData(studentId);
      if (!studentData.student) {
        throw new Error(`Student with ID ${studentId} not found`);
      }

      // Get all required courses
      const requiredCourses = await this.getAllRequiredCourses(studentId);

      // Filter remaining courses
      const remainingCourses = await this.filterRemainingCourses(requiredCourses, studentData.completedCourses);

      // Exclude specified courses
      const availableCourses = remainingCourses.filter(course =>
        !excludeCourses.includes(course.code)
      );

      const recommendations = [];

      for (const course of availableCourses) {
        // Check prerequisites
        const completedCourseCodes = studentData.completedCourses.map(cc => ({
          code: cc.code,
          grade: cc.grade || 'A'
        }));

        const prereqValidation = await this.validatePrerequisites(course.code, completedCourseCodes);

        if (prereqValidation.isValid) {
          // Check if offered in target semester
          const isOffered = this.isCourseOfferedInSemester(course, semester);

          let relevanceScore = 0.5; // Base score
          let reason = 'Available for enrollment';
          const benefits = [];

          // Increase score for courses offered in target semester
          if (isOffered) {
            relevanceScore += 0.3;
            benefits.push(`Offered in ${semester} semester`);
          }

          // Increase score for prerequisite courses (courses that unlock others)
          const dependentCourses = await Prerequisite.findAll({
            where: { prerequisiteId: course.id }
          });

          if (dependentCourses.length > 0) {
            relevanceScore += 0.2;
            benefits.push(`Unlocks ${dependentCourses.length} additional courses`);
            reason = `Prerequisite for ${dependentCourses.length} courses`;
          }

          // Career path considerations (simplified)
          if (considerCareerPath) {
            if (course.code.startsWith('CS3') || course.code.startsWith('CS4')) {
              relevanceScore += 0.1;
              benefits.push('Advanced course for career preparation');
            }
          }

          recommendations.push({
            course: {
              id: course.id,
              code: course.code,
              name: course.name,
              credits: course.credits,
              description: course.description
            },
            reason,
            relevanceScore: Math.min(relevanceScore, 1.0),
            prerequisites: 'Met',
            benefits,
            semesterOffered: course.semesterOffered || ['fall', 'spring']
          });
        } else {
          // Course not ready yet, but show why
          recommendations.push({
            course: {
              id: course.id,
              code: course.code,
              name: course.name,
              credits: course.credits,
              description: course.description
            },
            reason: 'Prerequisites not met',
            relevanceScore: 0.1,
            prerequisites: `Missing: ${prereqValidation.missingPrerequisites.map(p => p.courseCode).join(', ')}`,
            benefits: ['Future course option'],
            semesterOffered: course.semesterOffered || ['fall', 'spring']
          });
        }
      }

      // Sort by relevance score and limit results
      const sortedRecommendations = recommendations
        .sort((a, b) => b.relevanceScore - a.relevanceScore)
        .slice(0, maxRecommendations);

      return sortedRecommendations;

    } catch (error) {
      console.error('Error generating course recommendations:', error);
      throw new Error(`Course recommendation generation failed: ${error.message}`);
    }
  }

  /**
   * Analyze the impact of co-op semesters on graduation timeline
   *
   * @description Evaluates how proposed co-op semesters affect a student's academic
   * schedule and graduation timeline. Provides detailed analysis of delays, prerequisite
   * disruptions, and alternative recommendations.
   *
   * @param {number} studentId - Student ID to analyze co-op impact for
   * @param {Object[]} coopSemesters - Array of proposed co-op semesters
   * @param {string} coopSemesters[].semester - Semester for co-op ('fall'|'spring'|'summer')
   * @param {number} coopSemesters[].year - Year for co-op semester
   * @param {string} [coopSemesters[].duration='full'] - Co-op duration ('full'|'part-time')
   *
   * @returns {Promise<Object>} Detailed co-op impact analysis
   * @returns {Object} returns.impact - Timeline impact analysis
   * @returns {string} returns.impact.originalGraduation - Original projected graduation
   * @returns {string} returns.impact.newGraduation - New projected graduation with co-op
   * @returns {number} returns.impact.graduationDelay - Delay in semesters
   * @returns {Object} returns.comparison - Before/after comparison
   * @returns {Object} returns.comparison.withoutCoop - Schedule without co-op
   * @returns {Object} returns.comparison.withCoop - Schedule with co-op integrated
   * @returns {boolean} returns.feasible - Whether co-op plan is feasible
   * @returns {Object[]} returns.conflicts - Any conflicts created by co-op timing
   * @returns {string[]} returns.recommendations - Recommendations for optimization
   *
   * @throws {Error} When student not found or analysis fails
   *
   * @example
   * const impact = await BusinessLogic.analyzeCoopImpact(1, [
   *   { semester: 'fall', year: 2026, duration: 'full' }
   * ]);
   *
   * @since 1.1.0
   * @memberof BusinessLogic
   */
  static async analyzeCoopImpact(studentId, coopSemesters) {
    try {
      if (!coopSemesters || coopSemesters.length === 0) {
        throw new Error('At least one co-op semester is required');
      }

      // Generate original schedule without co-op
      const originalSchedule = await this.generateOptimalSchedule(studentId, {
        includeCoop: false,
        startSemester: 'fall',
        startYear: new Date().getFullYear()
      });

      // Calculate schedule with co-op integration
      const coopIntegratedSchedule = await this.integrateCoopIntoSchedule(
        originalSchedule.schedule,
        coopSemesters,
        studentId
      );

      // Analyze the differences
      const impact = this.calculateGraduationImpact(originalSchedule, coopIntegratedSchedule);
      const conflicts = await this.identifyCoopConflicts(coopIntegratedSchedule, coopSemesters, studentId);
      const recommendations = this.generateCoopRecommendations(impact, conflicts, coopSemesters);

      return {
        impact: {
          originalGraduation: originalSchedule.graduationAnalysis.projectedGraduation,
          newGraduation: impact.newGraduation,
          graduationDelay: impact.semesterDelay,
          additionalSemesters: impact.additionalSemesters
        },
        comparison: {
          withoutCoop: {
            semesters: originalSchedule.schedule.length,
            totalCredits: originalSchedule.graduationAnalysis.totalCredits,
            graduation: originalSchedule.graduationAnalysis.projectedGraduation
          },
          withCoop: {
            semesters: coopIntegratedSchedule.length,
            totalCredits: coopIntegratedSchedule.reduce((sum, sem) => sum + sem.totalCredits, 0),
            graduation: impact.newGraduation
          }
        },
        feasible: impact.semesterDelay <= 2, // Assume feasible if delay is 2 semesters or less
        conflicts,
        recommendations,
        coopSemesters: coopSemesters.length
      };

    } catch (error) {
      console.error('Error analyzing co-op impact:', error);
      throw new Error(`Co-op impact analysis failed: ${error.message}`);
    }
  }

  /**
   * Integrate co-op semesters into an existing academic schedule
   * @private
   */
  static async integrateCoopIntoSchedule(originalSchedule, coopSemesters, studentId) {
    const integratedSchedule = [...originalSchedule];

    // Sort co-op semesters chronologically
    const sortedCoopSemesters = coopSemesters.sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      const semesterOrder = { fall: 1, spring: 2, summer: 3 };
      return semesterOrder[a.semester] - semesterOrder[b.semester];
    });

    // Insert co-op semesters and adjust subsequent academic semesters
    for (const coopSemester of sortedCoopSemesters) {
      const coopIndex = this.findInsertionPoint(integratedSchedule, coopSemester);

      // Insert co-op semester
      integratedSchedule.splice(coopIndex, 0, {
        semester: coopSemester.semester,
        year: coopSemester.year,
        courses: [],
        totalCredits: 0,
        isCoop: true,
        duration: coopSemester.duration || 'full',
        warnings: []
      });

      // Shift subsequent semesters
      this.adjustSemesterTimeline(integratedSchedule, coopIndex + 1);
    }

    return integratedSchedule;
  }

  /**
   * Find the correct insertion point for a co-op semester
   * @private
   */
  static findInsertionPoint(schedule, coopSemester) {
    const semesterOrder = { fall: 1, spring: 2, summer: 3 };

    for (let i = 0; i < schedule.length; i++) {
      const current = schedule[i];

      if (current.year > coopSemester.year) {
        return i;
      }

      if (current.year === coopSemester.year &&
          semesterOrder[current.semester] > semesterOrder[coopSemester.semester]) {
        return i;
      }
    }

    return schedule.length; // Insert at end if no suitable position found
  }

  /**
   * Adjust semester timeline after co-op insertion
   * @private
   */
  static adjustSemesterTimeline(schedule, startIndex) {
    for (let i = startIndex; i < schedule.length; i++) {
      if (!schedule[i].isCoop) {
        // Push academic semesters forward by one semester
        const nextSemester = this.getNextSemester(schedule[i].semester, true);
        schedule[i].semester = nextSemester.semester;
        schedule[i].year = schedule[i].year + (nextSemester.year > new Date().getFullYear() ? 1 : 0);
      }
    }
  }

  /**
   * Calculate graduation timeline impact
   * @private
   */
  static calculateGraduationImpact(originalSchedule, coopIntegratedSchedule) {
    const originalSemesters = originalSchedule.schedule.length;
    const newSemesters = coopIntegratedSchedule.filter(sem => !sem.isCoop).length;
    const coopCount = coopIntegratedSchedule.filter(sem => sem.isCoop).length;

    const semesterDelay = coopCount; // Each co-op semester typically delays graduation by one semester
    const additionalSemesters = Math.max(0, newSemesters - originalSemesters);

    let newGraduation = 'Unknown';
    const academicSemesters = coopIntegratedSchedule.filter(sem => !sem.isCoop);
    if (academicSemesters.length > 0) {
      const lastAcademicSemester = academicSemesters[academicSemesters.length - 1];
      newGraduation = `${lastAcademicSemester.semester} ${lastAcademicSemester.year}`;
    }

    return {
      semesterDelay,
      additionalSemesters,
      newGraduation,
      originalSemesters,
      newTotalSemesters: coopIntegratedSchedule.length
    };
  }

  /**
   * Identify conflicts created by co-op timing
   * @private
   */
  static async identifyCoopConflicts(integratedSchedule, coopSemesters, studentId) {
    const conflicts = [];

    for (const coopSem of coopSemesters) {
      // Check for prerequisite chain disruptions
      const affectedCourses = await this.findCoursesAffectedByCoopTiming(integratedSchedule, coopSem);

      if (affectedCourses.length > 0) {
        conflicts.push({
          type: 'prerequisite_disruption',
          coopSemester: `${coopSem.semester} ${coopSem.year}`,
          affectedCourses: affectedCourses.map(c => c.code),
          severity: 'warning',
          description: `Co-op timing may disrupt prerequisite sequences for ${affectedCourses.length} courses`
        });
      }

      // Check for graduation timeline extension
      const semesterDelay = this.calculateGraduationImpact({ schedule: [] }, integratedSchedule).semesterDelay;
      if (semesterDelay > 1) {
        conflicts.push({
          type: 'graduation_delay',
          coopSemester: `${coopSem.semester} ${coopSem.year}`,
          delay: semesterDelay,
          severity: semesterDelay > 2 ? 'error' : 'warning',
          description: `Co-op extends graduation by ${semesterDelay} semester(s)`
        });
      }
    }

    return conflicts;
  }

  /**
   * Find courses affected by co-op timing
   * @private
   */
  static async findCoursesAffectedByCoopTiming(schedule, coopSemester) {
    const affectedCourses = [];

    // Look for courses scheduled immediately after co-op that might be affected
    const coopIndex = schedule.findIndex(sem =>
      sem.semester === coopSemester.semester &&
      sem.year === coopSemester.year &&
      sem.isCoop
    );

    if (coopIndex >= 0 && coopIndex < schedule.length - 1) {
      const nextSemester = schedule[coopIndex + 1];
      if (nextSemester && nextSemester.courses) {
        affectedCourses.push(...nextSemester.courses);
      }
    }

    return affectedCourses;
  }

  /**
   * Generate co-op optimization recommendations
   * @private
   */
  static generateCoopRecommendations(impact, conflicts, coopSemesters) {
    const recommendations = [];

    // Graduation delay recommendations
    if (impact.semesterDelay > 1) {
      recommendations.push({
        type: 'timeline_optimization',
        priority: 'medium',
        message: `Consider summer courses to reduce ${impact.semesterDelay}-semester graduation delay`,
        details: 'Taking summer courses can help offset co-op timeline impact'
      });
    }

    // Conflict-based recommendations
    const errorConflicts = conflicts.filter(c => c.severity === 'error');
    if (errorConflicts.length > 0) {
      recommendations.push({
        type: 'conflict_resolution',
        priority: 'high',
        message: 'Critical conflicts detected with co-op timing',
        details: `${errorConflicts.length} critical issues require schedule adjustments`
      });
    }

    // Multiple co-op recommendations
    if (coopSemesters.length > 1) {
      recommendations.push({
        type: 'multiple_coop_planning',
        priority: 'medium',
        message: 'Consider spreading co-op semesters to minimize impact',
        details: 'Multiple co-op terms work best when separated by academic semesters'
      });
    }

    // Alternative timing recommendations
    const fallCoops = coopSemesters.filter(c => c.semester === 'fall').length;
    if (fallCoops > 0) {
      recommendations.push({
        type: 'seasonal_optimization',
        priority: 'low',
        message: 'Spring/summer co-ops may have less academic impact',
        details: 'Fall co-ops can disrupt the typical academic year flow'
      });
    }

    return recommendations;
  }
}

module.exports = BusinessLogic;
