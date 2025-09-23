const { Schedule, Course } = require("../models");
const { Op } = require("sequelize");

/**
 * Detect scheduling conflicts for a student
 * @param {number} studentId - Student's user ID
 * @param {number} courseId - Course to check conflicts for
 * @param {string} semester - Semester (fall, spring, summer)
 * @param {number} year - Year
 * @returns {Object} - Conflict analysis
 */
async function detectScheduleConflicts(studentId, courseId, semester, year) {
  try {
    // Get all courses scheduled for the same semester/year
    const semesterSchedule = await Schedule.findAll({
      where: {
        studentId,
        semester,
        year,
        status: { [Op.not]: "withdrawn" },
      },
      include: [
        {
          model: Course,
          attributes: ["id", "code", "name", "credits"],
        },
      ],
    });

    // Get the course we're trying to add
    const newCourse = await Course.findByPk(courseId);
    if (!newCourse) {
      return {
        hasConflicts: false,
        error: "Course not found",
      };
    }

    // Check for direct duplicate
    const duplicateCourse = semesterSchedule.find(
      (s) => s.courseId === courseId
    );
    if (duplicateCourse) {
      return {
        hasConflicts: true,
        conflicts: [
          {
            type: "duplicate",
            message: `${newCourse.code} is already scheduled for ${semester} ${year}`,
            conflictingCourse: {
              id: duplicateCourse.Course.id,
              code: duplicateCourse.Course.code,
              name: duplicateCourse.Course.name,
              status: duplicateCourse.status,
            },
          },
        ],
      };
    }

    // Calculate credit load
    const currentCredits = semesterSchedule.reduce(
      (sum, schedule) => sum + schedule.Course.credits,
      0
    );
    const newTotalCredits = currentCredits + newCourse.credits;

    const conflicts = [];

    // Credit overload warning (>18 credits)
    if (newTotalCredits > 18) {
      conflicts.push({
        type: "credit_overload",
        message: `Adding ${newCourse.code} would result in ${newTotalCredits} credits (recommended max: 18)`,
        severity: newTotalCredits > 21 ? "high" : "medium",
      });
    }

    // Credit underload warning (<12 credits for full-time)
    if (newTotalCredits < 12 && semester !== "summer") {
      conflicts.push({
        type: "credit_underload",
        message: `Total credits would be ${newTotalCredits} (full-time minimum: 12)`,
        severity: "low",
      });
    }

    // Check for prerequisite conflicts (courses that should be taken before this one)
    const prerequisiteConflicts = await checkPrerequisiteOrder(
      studentId,
      courseId,
      semester,
      year
    );
    conflicts.push(...prerequisiteConflicts);

    return {
      hasConflicts: conflicts.length > 0,
      conflicts,
      creditAnalysis: {
        currentCredits,
        newCourseCredits: newCourse.credits,
        totalCredits: newTotalCredits,
        isOverload: newTotalCredits > 18,
        isUnderload: newTotalCredits < 12 && semester !== "summer",
      },
      semesterSchedule: semesterSchedule.map((s) => ({
        id: s.id,
        course: {
          id: s.Course.id,
          code: s.Course.code,
          name: s.Course.name,
          credits: s.Course.credits,
        },
        status: s.status,
      })),
    };
  } catch (error) {
    console.error("Conflict detection error:", error);
    return {
      hasConflicts: false,
      error: error.message,
    };
  }
}

/**
 * Check for prerequisite ordering conflicts
 */
async function checkPrerequisiteOrder(studentId, courseId, semester, year) {
  try {
    const { checkPrerequisites } = require("./prerequisiteChecker");

    // Check if prerequisites are scheduled for later semesters
    const prereqCheck = await checkPrerequisites(studentId, courseId);
    const conflicts = [];

    if (prereqCheck.hasPrerequisites && prereqCheck.unmetPrerequisites) {
      for (const unmetPrereq of prereqCheck.unmetPrerequisites) {
        // Check if this prerequisite is scheduled for a later semester
        const prereqSchedule = await Schedule.findOne({
          where: {
            studentId,
            courseId: unmetPrereq.courseId,
            status: { [Op.not]: ["completed", "withdrawn"] },
          },
        });

        if (prereqSchedule) {
          const isLaterSemester = compareSchedulingOrder(
            semester,
            year,
            prereqSchedule.semester,
            prereqSchedule.year
          );

          if (isLaterSemester) {
            conflicts.push({
              type: "prerequisite_order",
              message: `${unmetPrereq.code} (prerequisite) is scheduled for ${prereqSchedule.semester} ${prereqSchedule.year}, after this course`,
              severity: "high",
              suggestion: `Move ${unmetPrereq.code} to an earlier semester`,
            });
          }
        }
      }
    }

    return conflicts;
  } catch (error) {
    console.error("Prerequisite order check error:", error);
    return [];
  }
}

/**
 * Compare two semester/year combinations to determine order
 * @returns {boolean} - true if first semester is later than second
 */
function compareSchedulingOrder(sem1, year1, sem2, year2) {
  if (year1 !== year2) {
    return year1 > year2;
  }

  const semesterOrder = { spring: 1, summer: 2, fall: 3 };
  return semesterOrder[sem1] > semesterOrder[sem2];
}

/**
 * Analyze overall schedule health for a student
 */
async function analyzeScheduleHealth(studentId) {
  try {
    const allSchedules = await Schedule.findAll({
      where: {
        studentId,
        status: { [Op.not]: "withdrawn" },
      },
      include: [{ model: Course }],
      order: [
        ["year", "ASC"],
        ["semester", "ASC"],
      ],
    });

    // Group by semester
    const semesterGroups = {};
    allSchedules.forEach((schedule) => {
      const key = `${schedule.semester}-${schedule.year}`;
      if (!semesterGroups[key]) {
        semesterGroups[key] = {
          semester: schedule.semester,
          year: schedule.year,
          courses: [],
          totalCredits: 0,
        };
      }
      semesterGroups[key].courses.push(schedule);
      semesterGroups[key].totalCredits += schedule.Course.credits;
    });

    // Analyze each semester
    const analysis = Object.values(semesterGroups).map((group) => {
      const issues = [];

      if (group.totalCredits > 18) {
        issues.push({
          type: "overload",
          message: `${group.totalCredits} credits may be too heavy`,
          severity: group.totalCredits > 21 ? "high" : "medium",
        });
      }

      if (group.totalCredits < 12 && group.semester !== "summer") {
        issues.push({
          type: "underload",
          message: `${group.totalCredits} credits below full-time minimum`,
          severity: "low",
        });
      }

      return {
        semester: group.semester,
        year: group.year,
        courseCount: group.courses.length,
        totalCredits: group.totalCredits,
        issues,
        isHealthy: issues.length === 0,
      };
    });

    return {
      semesters: analysis,
      overallHealth: analysis.every((sem) => sem.isHealthy),
      totalIssues: analysis.reduce((sum, sem) => sum + sem.issues.length, 0),
    };
  } catch (error) {
    console.error("Schedule health analysis error:", error);
    return {
      semesters: [],
      overallHealth: false,
      error: error.message,
    };
  }
}

module.exports = {
  detectScheduleConflicts,
  analyzeScheduleHealth,
  compareSchedulingOrder,
};
