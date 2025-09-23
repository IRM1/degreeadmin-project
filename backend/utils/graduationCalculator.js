const {
  User,
  UserProgram,
  Program,
  Course,
  ProgramCourse,
  Schedule,
} = require("../models");
const {
  getEligibleCourses,
  checkPrerequisites,
} = require("./prerequisiteChecker");

/**
 * Calculate graduation timeline for a student
 * @param {number} studentId - Student's user ID
 * @returns {Object} - Graduation timeline analysis
 */
async function calculateGraduationTimeline(studentId) {
  try {
    // Get student's active programs
    const studentPrograms = await UserProgram.findAll({
      where: { userId: studentId, status: "active" },
      include: [
        {
          model: Program,
          include: [
            {
              model: Course,
              through: ProgramCourse,
              as: "courses",
            },
          ],
        },
      ],
    });

    if (studentPrograms.length === 0) {
      return {
        canGraduate: false,
        message: "No active program enrollments found",
        programs: [],
      };
    }

    // Get completed courses
    const completedCourses = await Schedule.findAll({
      where: {
        studentId,
        status: "completed",
      },
      include: [{ model: Course }],
    });

    const completedCourseIds = completedCourses.map((s) => s.courseId);
    const completedCredits = completedCourses.reduce(
      (sum, s) => sum + s.Course.credits,
      0
    );

    // Calculate timeline for each program
    const programTimelines = await Promise.all(
      studentPrograms.map(async (sp) => {
        const program = sp.Program;
        const requiredCourses = program.courses;

        // Separate completed and remaining courses
        const completedProgramCourses = requiredCourses.filter((course) =>
          completedCourseIds.includes(course.id)
        );

        const remainingCourses = requiredCourses.filter(
          (course) => !completedCourseIds.includes(course.id)
        );

        const completedProgramCredits = completedProgramCourses.reduce(
          (sum, course) => sum + course.credits,
          0
        );
        const remainingCredits = remainingCourses.reduce(
          (sum, course) => sum + course.credits,
          0
        );

        // Check eligibility for remaining courses
        const courseEligibility = await Promise.all(
          remainingCourses.map(async (course) => {
            const prereqCheck = await checkPrerequisites(studentId, course.id);
            return {
              course: {
                id: course.id,
                code: course.code,
                name: course.name,
                credits: course.credits,
              },
              eligible: prereqCheck.eligible,
              prerequisitesMet: prereqCheck.eligible,
              prerequisites: prereqCheck.prerequisites || [],
            };
          })
        );

        const eligibleNow = courseEligibility.filter((ce) => ce.eligible);
        const needsPrerequisites = courseEligibility.filter(
          (ce) => !ce.eligible
        );

        // Simple timeline calculation (assumes 15 credits per semester)
        const creditsPerSemester = 15;
        const semestersNeeded = Math.ceil(
          remainingCredits / creditsPerSemester
        );

        // Estimate graduation date (assuming current semester is Fall 2024)
        const currentYear = 2024;
        const currentSemester = "fall";
        const graduationDate = calculateGraduationDate(
          currentYear,
          currentSemester,
          semestersNeeded
        );

        return {
          program: {
            id: program.id,
            code: program.code,
            name: program.name,
            type: program.type,
            totalCredits: program.totalCredits,
          },
          progress: {
            totalCoursesRequired: requiredCourses.length,
            coursesCompleted: completedProgramCourses.length,
            coursesRemaining: remainingCourses.length,
            creditsCompleted: completedProgramCredits,
            creditsRemaining: remainingCredits,
            progressPercentage: Math.round(
              (completedProgramCredits / program.totalCredits) * 100
            ),
          },
          timeline: {
            semestersRemaining: semestersNeeded,
            estimatedGraduation: graduationDate,
            canGraduateOnTime: semestersNeeded <= 8, // Assuming 4-year timeline
            coursesAvailableNow: eligibleNow.length,
            coursesNeedingPrerequisites: needsPrerequisites.length,
          },
          courses: {
            completed: completedProgramCourses.map((c) => ({
              id: c.id,
              code: c.code,
              name: c.name,
              credits: c.credits,
            })),
            eligibleNow: eligibleNow,
            needsPrerequisites: needsPrerequisites,
          },
        };
      })
    );

    // Overall graduation assessment
    const allProgramsComplete = programTimelines.every(
      (pt) => pt.progress.coursesRemaining === 0
    );
    const earliestGraduation = programTimelines.reduce((earliest, pt) => {
      if (!earliest || pt.timeline.semestersRemaining < earliest) {
        return pt.timeline.semestersRemaining;
      }
      return earliest;
    }, null);

    return {
      canGraduate: allProgramsComplete,
      overallProgress: {
        totalCreditsCompleted: completedCredits,
        totalCreditsRequired: programTimelines.reduce(
          (sum, pt) => sum + pt.program.totalCredits,
          0
        ),
        programsCompleted: programTimelines.filter(
          (pt) => pt.progress.coursesRemaining === 0
        ).length,
        totalPrograms: programTimelines.length,
      },
      estimatedGraduation: calculateGraduationDate(
        2024,
        "fall",
        earliestGraduation
      ),
      programs: programTimelines,
      recommendations: generateRecommendations(programTimelines),
    };
  } catch (error) {
    console.error("Graduation timeline calculation error:", error);
    return {
      canGraduate: false,
      error: error.message,
      programs: [],
    };
  }
}

/**
 * Calculate graduation date based on semesters remaining
 */
function calculateGraduationDate(
  currentYear,
  currentSemester,
  semestersRemaining
) {
  if (!semestersRemaining) return null;

  let year = currentYear;
  let semester = currentSemester;

  for (let i = 0; i < semestersRemaining; i++) {
    if (semester === "fall") {
      semester = "spring";
      year++;
    } else if (semester === "spring") {
      semester = "fall";
    }
  }

  return `${semester} ${year}`;
}

/**
 * Generate recommendations based on timeline analysis
 */
function generateRecommendations(programTimelines) {
  const recommendations = [];

  programTimelines.forEach((pt) => {
    if (pt.timeline.coursesAvailableNow > 0) {
      recommendations.push({
        type: "enrollment",
        message: `Enroll in ${pt.timeline.coursesAvailableNow} available courses for ${pt.program.code}`,
        priority: "high",
      });
    }

    if (pt.timeline.semestersRemaining > 8) {
      recommendations.push({
        type: "timeline",
        message: `Consider summer courses or increased credit load for ${pt.program.code}`,
        priority: "medium",
      });
    }

    if (
      pt.timeline.coursesNeedingPrerequisites > pt.timeline.coursesAvailableNow
    ) {
      recommendations.push({
        type: "prerequisites",
        message: `Focus on prerequisite courses for ${pt.program.code} to unlock more options`,
        priority: "high",
      });
    }
  });

  return recommendations;
}

module.exports = {
  calculateGraduationTimeline,
  calculateGraduationDate,
};
