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

    // Identify completed co-op semesters
    const completedCoopSemesters = completedCourses
      .filter((s) => s.Course.code && s.Course.code.startsWith("COOP-"))
      .map((s) => ({
        semester: s.semester,
        year: s.year,
        courses: [{ code: s.Course.code }],
      }));

    // Get planned/enrolled future courses
    const plannedCourses = await Schedule.findAll({
      where: {
        studentId,
        status: ["planned", "enrolled"],
      },
      include: [{ model: Course }],
    });

    // Group planned courses by semester
    const plannedBySemester = {};
    plannedCourses.forEach((schedule) => {
      const key = `${schedule.semester}-${schedule.year}`;
      if (!plannedBySemester[key]) {
        plannedBySemester[key] = {
          semester: schedule.semester,
          year: schedule.year,
          credits: 0,
          courses: [],
        };
      }
      plannedBySemester[key].credits += schedule.Course.credits;
      plannedBySemester[key].courses.push(schedule.Course);
    });

    // Convert to sorted array
    const plannedSemesters = Object.values(plannedBySemester).sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      const semOrder = { fall: 1, spring: 2, summer: 3 };
      return semOrder[a.semester] - semOrder[b.semester];
    });

    // Filter to only near-term or full-time planned courses
    const { year: currentYear, semester: currentSemester } =
      getCurrentSemester();
    const relevantPlannedSemesters = filterRelevantPlannedCourses(
      plannedSemesters,
      currentYear,
      currentSemester
    );

    // ✅ ADD THIS: Combine planned and completed co-op semesters
    const allCoopSemesters = [
      ...relevantPlannedSemesters,
      ...completedCoopSemesters,
    ];

    // Calculate timeline for each program
    const programTimelines = await Promise.all(
      studentPrograms.map(async (sp) => {
        const program = sp.Program;
        const requiredCourses = program.courses;

        // DEBUG LOGGING (inside the loop where requiredCourses exists)
        console.log("=== GRADUATION CALCULATOR DEBUG ===");
        console.log("Program:", program.code, program.name);
        console.log("Completed course IDs:", completedCourseIds);
        console.log(
          "Required course IDs:",
          requiredCourses.map((c) => c.id)
        );

        // Separate completed and remaining courses
        const completedProgramCourses = requiredCourses.filter((course) =>
          completedCourseIds.includes(course.id)
        );

        console.log(
          "Matched courses with credits:",
          completedProgramCourses.map((c) => ({
            id: c.id,
            code: c.code,
            credits: c.credits, // ADD THIS - see what credits value exists
          }))
        );

        // ADD THIS NEW LOG:
        const completedProgramCredits = completedProgramCourses.reduce(
          (sum, course) => {
            console.log(
              `Adding course ${course.code}: ${course.credits} credits`
            );
            return sum + course.credits;
          },
          0
        );
        console.log("Total completed credits:", completedProgramCredits);
        console.log("===================================");

        const remainingCourses = requiredCourses.filter(
          (course) => !completedCourseIds.includes(course.id)
        );

        const remainingCredits = program.totalCredits - completedProgramCredits;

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

        // Calculate realistic timeline considering actual scheduled courses
        let remainingCreditsToSchedule = remainingCredits;
        let semestersWithPlans = 0;
        let totalCreditsInPlans = 0;

        // Account for already scheduled semesters
        relevantPlannedSemesters.forEach((sem) => {
          // Check if this semester contains a co-op course
          const hasCoopCourse = sem.courses.some(
            (course) => course.code && course.code.startsWith("COOP-")
          );

          // Skip co-op semesters - they don't count as productive academic semesters
          if (hasCoopCourse) {
            return; // Don't count this semester toward graduation progress
          }
          // Only count courses that are part of this program
          const programCoursesInSemester = sem.courses.filter((course) =>
            requiredCourses.some((req) => req.id === course.id)
          );
          const programCreditsInSemester = programCoursesInSemester.reduce(
            (sum, c) => sum + c.credits,
            0
          );

          if (programCreditsInSemester > 0) {
            remainingCreditsToSchedule -= programCreditsInSemester;
            totalCreditsInPlans += programCreditsInSemester;
            semestersWithPlans++;
          }
        });

        // Calculate remaining semesters needed after scheduled ones
        const creditsPerSemester = 15;
        const additionalSemestersNeeded = Math.ceil(
          Math.max(0, remainingCreditsToSchedule) / creditsPerSemester
        );
        const totalSemestersNeeded =
          semestersWithPlans + additionalSemestersNeeded;

        // Calculate average pace
        const averagePaceOfScheduled =
          semestersWithPlans > 0
            ? totalCreditsInPlans / semestersWithPlans
            : 15;

        // Generate warning if pace is too slow
        let paceWarning = null;
        if (averagePaceOfScheduled < 12 && remainingCreditsToSchedule > 0) {
          const optimalSemesters = Math.ceil(remainingCredits / 15);
          const actualSemesters = Math.ceil(
            remainingCredits / averagePaceOfScheduled
          );
          const delay = actualSemesters - optimalSemesters;

          paceWarning = {
            message: `Current schedule pace (${averagePaceOfScheduled.toFixed(
              1
            )} credits/semester) may delay graduation by ${delay} semesters`,
            currentPace: averagePaceOfScheduled,
            recommendedPace: 15,
            semesterDelay: delay,
          };
        }

        console.log(`Remaining credits: ${remainingCredits}`);
        console.log(`Total semesters needed: ${totalSemestersNeeded}`);

        // Estimate graduation date (use current date, not hardcoded)
        const graduationDate = calculateGraduationDate(
          currentYear,
          currentSemester,
          totalSemestersNeeded,
          allCoopSemesters
        );

        console.log(`Calculated graduation date: ${graduationDate}`);
        console.log("===================================");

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
            semestersRemaining: totalSemestersNeeded,
            estimatedGraduation: graduationDate,
            canGraduateOnTime: totalSemestersNeeded <= 8, // Assuming 4-year timeline
            coursesAvailableNow: eligibleNow.length,
            coursesNeedingPrerequisites: needsPrerequisites.length,
            paceWarning: paceWarning,
            scheduledSemesters: semestersWithPlans,
            averageScheduledPace: averagePaceOfScheduled,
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
    const latestGraduation = programTimelines.reduce((latest, pt) => {
      if (!latest || pt.timeline.semestersRemaining > latest) {
        return pt.timeline.semestersRemaining;
      }
      return latest;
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
        currentYear,
        currentSemester,
        latestGraduation,
        allCoopSemesters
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
 * Get current semester based on month
 */
function getCurrentSemester() {
  const now = new Date();
  const month = now.getMonth(); // 0-11
  const year = now.getFullYear();

  // Spring: Jan-May (months 0-4)
  // Summer: Jun-Jul (months 5-6)
  // Fall: Aug-Dec (months 7-11)
  let semester;
  if (month >= 0 && month <= 4) {
    semester = "spring";
  } else if (month >= 5 && month <= 6) {
    semester = "summer";
  } else {
    semester = "fall";
  }

  return { year, semester };
}

/**
 * Filter planned courses to only include near-term or full-time semesters
 * @param {Array} plannedSemesters - Sorted array of planned semesters
 * @param {number} currentYear - Current year
 * @param {string} currentSemester - Current semester
 * @returns {Array} - Filtered planned semesters
 */
function filterRelevantPlannedCourses(
  plannedSemesters,
  currentYear,
  currentSemester
) {
  const semesterOrder = { fall: 1, spring: 2, summer: 3 };

  return plannedSemesters.filter((sem) => {
    // Calculate how many semesters away this is
    let semestersAway = 0;
    let year = currentYear;
    let semester = currentSemester;

    while (
      year < sem.year ||
      (year === sem.year &&
        semesterOrder[semester] < semesterOrder[sem.semester])
    ) {
      semestersAway++;

      if (semester === "fall") {
        semester = "spring";
        year++;
      } else if (semester === "spring") {
        semester = "summer";
      } else if (semester === "summer") {
        semester = "fall";
      }

      // Stop counting after 4 semesters
      if (semestersAway > 4) break;
    }

    // Include if within 4 semesters OR has full-time credits (≥12)
    return semestersAway <= 4 || sem.credits >= 12;
  });
}

/**
 * Calculate graduation date based on semesters remaining
 */
function calculateGraduationDate(
  currentYear,
  currentSemester,
  semestersRemaining,
  plannedSemesters = []
) {
  if (!semestersRemaining) return null;

  let year = currentYear;
  let semester = currentSemester;
  let counted = 0; // ✅ Declare the counter

  // Use while loop instead of for loop
  while (counted < semestersRemaining) {
    // Progression: fall → spring → summer → fall
    if (semester === "fall") {
      semester = "spring";
      year++;
    } else if (semester === "spring") {
      semester = "summer";
    } else if (semester === "summer") {
      semester = "fall";
    }

    // Check if this semester is a co-op semester
    const isCoopSemester = plannedSemesters?.some(
      (ps) =>
        ps.year === year &&
        ps.semester === semester &&
        ps.courses.some((c) => c.code?.startsWith("COOP-"))
    );

    // Only count non-co-op semesters
    if (!isCoopSemester) {
      counted++;
    }
    // If it IS a co-op semester, we skip counting but continue the loop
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
  getCurrentSemester,
  filterRelevantPlannedCourses,
};
