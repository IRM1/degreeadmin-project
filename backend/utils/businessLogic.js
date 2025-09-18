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
}

module.exports = BusinessLogic;