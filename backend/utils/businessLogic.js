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
     * Parse prerequisite string and validate course completion
     * @param {number} courseId - Course ID to check prerequisites for
     * @param {Array} completedCourses - Array of completed course objects
     * @returns {Object} - Validation result with status and details
     */
    static async validatePrerequisites(courseCode, completedCourses) {
        try {
            // STEP 1: Find the course by code first
            const course = await Course.findOne({
                where: { code: courseCode },
                attributes: ['id', 'code', 'name']
            });

            if (!course) {
                return {
                    isValid: false,
                    message: `Course ${courseCode} not found`,
                    missingPrerequisites: []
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
                    if (!this.meetsGradeRequirement(completedCourse.grade, minimumGrade)) {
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
     * @param {number} userId - Student user ID
     * @param {Object} options - Scheduling options
     * @returns {Object} - Suggested course schedule
     */
    static async generateCourseSchedule(userId, options = {}) {
        try {
            const {
                startSemester = "fall",
                startYear = 2024,
                maxCreditsPerSemester = 15,
                preferredCourseLoad = "normal",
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

            // Get all required courses that haven't been completed
            const allRequiredCourses = [];
            for (const userProgram of userPrograms) {
                for (const course of userProgram.program.courses) {
                    if (!completedCourseIds.includes(course.id)) {
                        allRequiredCourses.push({
                            id: course.id,
                            code: course.code,
                            name: course.name,
                            credits: course.credits,
                            semesterOffered: course.semesterOffered,
                            programCode: userProgram.program.code,
                            programType: userProgram.program.type,
                        });
                    }
                }
            }

            console.log(
                `Found ${allRequiredCourses.length} required courses to schedule`
            );
            console.log(
                "Sample courses:",
                allRequiredCourses
                    .slice(0, 3)
                    .map((c) => `${c.code} (${c.credits} credits)`)
            );

            // Sort courses by prerequisites (simplified)
            const sortedCourses = await this.sortCoursesByPrerequisitesSimple(
                allRequiredCourses
            );

            // Generate semester-by-semester schedule
            const schedule = await this.createSemesterScheduleFixed(
                sortedCourses,
                completedCourseIds,
                startSemester,
                startYear,
                maxCreditsPerSemester
            );

            // Calculate remaining courses AFTER scheduling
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
                    totalCoursesRemaining: remainingCourses.length, // FIXED: Use remaining after scheduling
                    totalCreditsRemaining: remainingCourses.reduce(
                        (sum, course) => sum + course.credits,
                        0
                    ), // FIXED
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
    static async sortCoursesByPrerequisitesSimple(courses) {
        const coursesWithPrereqCount = [];

        for (const course of courses) {
            const prereqCount = await Prerequisite.count({
                where: { courseId: course.id },
            });

            coursesWithPrereqCount.push({
                ...course,
                prerequisiteCount: prereqCount,
            });
        }

        // Sort by prerequisite count (ascending), then by course level
        return coursesWithPrereqCount.sort((a, b) => {
            if (a.prerequisiteCount !== b.prerequisiteCount) {
                return a.prerequisiteCount - b.prerequisiteCount;
            }
            // Extract course number for level sorting
            const aLevel = parseInt(a.code.replace(/[A-Z]+/, "")) || 0;
            const bLevel = parseInt(b.code.replace(/[A-Z]+/, "")) || 0;
            return aLevel - bLevel;
        });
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
     * FIXED semester schedule creation with correct year progression and data cleaning
     */
    static async createSemesterScheduleFixed(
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

            // Try to fill this semester
            for (let i = remainingCourses.length - 1; i >= 0; i--) {
                const course = remainingCourses[i];

                // Check credit limit
                if (semesterCredits + course.credits > maxCreditsPerSemester) {
                    continue;
                }

                // FIXED: Clean semester offered data and check availability
                const semesterOfferedClean = course.semesterOffered
                    .map((s) => s.trim().toLowerCase()) // Remove whitespace and lowercase
                    .filter((s) => ["fall", "spring", "summer"].includes(s)); // Only valid semesters

                const currentSemesterLower = currentSemester.toLowerCase();

                if (!semesterOfferedClean.includes(currentSemesterLower)) {
                    continue; // Skip courses not offered this semester
                }

                // Simplified prerequisite check
                if (course.prerequisiteCount === 0 || scheduledCourseIds.length > 3) {
                    // Add course to this semester
                    semesterCourses.push(course);
                    semesterCredits += course.credits;
                    scheduledCourseIds.push(course.id);
                    remainingCourses.splice(i, 1);
                    console.log(`  Added ${course.code} (${course.credits} credits)`);
                }
            }

            // Add this semester to schedule
            schedule.push({
                semester: currentSemester,
                year: currentYear,
                courses: semesterCourses,
                totalCredits: semesterCredits,
            });

            console.log(
                `  Semester total: ${semesterCredits} credits, ${semesterCourses.length} courses`
            );

            // FIXED: Correct semester and year progression
            if (currentSemester === "fall") {
                currentSemester = "spring";
                currentYear++; // Increment year when moving from fall to spring
            } else {
                currentSemester = "fall";
                // Year already incremented, don't change it
            }

            semesterCount++;

            // If no courses were scheduled, force add one to prevent infinite loop
            if (semesterCourses.length === 0 && remainingCourses.length > 0) {
                console.log("  Warning: Force scheduling a course to avoid deadlock");
                const forcedCourse = remainingCourses.shift();
                schedule[schedule.length - 1].courses.push(forcedCourse);
                schedule[schedule.length - 1].totalCredits += forcedCourse.credits;
                scheduledCourseIds.push(forcedCourse.id);
                console.log(
                    `  Force added ${forcedCourse.code} (${forcedCourse.credits} credits)`
                );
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
     * Validate a proposed course schedule for conflicts
     * @param {number} userId - Student user ID
     * @param {Object} proposedSchedule - Proposed schedule object
     * @returns {Object} - Validation result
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
}

module.exports = BusinessLogic;