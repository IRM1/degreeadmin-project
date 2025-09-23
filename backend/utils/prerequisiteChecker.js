const { Course, Schedule, Prerequisite, User } = require("../models");
const { Op } = require("sequelize");

/**
 * Check if a student has completed all prerequisites for a given course
 * @param {number} studentId - Student's user ID
 * @param {number} courseId - Course ID to check prerequisites for
 * @returns {Object} - Result with eligibility status and details
 */
async function checkPrerequisites(studentId, courseId) {
  try {
    // Get all prerequisites for the course
    const prerequisites = await Course.findAll({
      include: [
        {
          model: Course,
          as: "dependentCourses",
          where: { id: courseId },
          through: { attributes: ["minimumGrade"] },
        },
      ],
    });

    if (prerequisites.length === 0) {
      return {
        eligible: true,
        hasPrerequisites: false,
        message: "No prerequisites required",
        prerequisites: [],
      };
    }

    // Check completion status for each prerequisite
    const prerequisiteChecks = await Promise.all(
      prerequisites.map(async (prereq) => {
        const completion = await Schedule.findOne({
          where: {
            studentId,
            courseId: prereq.id,
            status: "completed",
          },
          attributes: ["grade", "semester", "year"],
        });

        const minimumGrade =
          prereq.dependentCourses[0].Prerequisite.minimumGrade || "D";

        return {
          courseId: prereq.id,
          code: prereq.code,
          name: prereq.name,
          minimumGrade,
          completed: !!completion,
          grade: completion ? completion.grade : null,
          gradeMetRequirement: completion
            ? checkGradeRequirement(completion.grade, minimumGrade)
            : false,
          completedSemester: completion
            ? `${completion.semester} ${completion.year}`
            : null,
        };
      })
    );

    const unmetPrerequisites = prerequisiteChecks.filter(
      (check) => !check.completed || !check.gradeMetRequirement
    );
    const eligible = unmetPrerequisites.length === 0;

    return {
      eligible,
      hasPrerequisites: true,
      message: eligible
        ? "All prerequisites met"
        : `${unmetPrerequisites.length} prerequisite(s) not met`,
      prerequisites: prerequisiteChecks,
      unmetPrerequisites,
    };
  } catch (error) {
    console.error("Prerequisite check error:", error);
    return {
      eligible: false,
      hasPrerequisites: false,
      message: "Error checking prerequisites",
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
function checkGradeRequirement(actualGrade, minimumGrade) {
  if (!actualGrade || !minimumGrade) return false;

  const gradeValues = { A: 4, B: 3, C: 2, D: 1, F: 0 };
  const actualValue = gradeValues[actualGrade.toUpperCase()] || 0;
  const minimumValue = gradeValues[minimumGrade.toUpperCase()] || 0;

  return actualValue >= minimumValue;
}

/**
 * Get all courses a student is eligible to take
 * @param {number} studentId - Student's user ID
 * @param {Array} programIds - Array of program IDs student is enrolled in
 * @returns {Object} - Eligible and ineligible courses
 */
async function getEligibleCourses(studentId, programIds = []) {
  try {
    // Get all courses from student's programs
    const { ProgramCourse } = require("../models");

    let courseQuery = {};
    if (programIds.length > 0) {
      const programCourses = await ProgramCourse.findAll({
        where: { programId: { [Op.in]: programIds } },
        attributes: ["courseId"],
      });
      const courseIds = programCourses.map((pc) => pc.courseId);
      courseQuery = { id: { [Op.in]: courseIds } };
    }

    const courses = await Course.findAll({
      where: courseQuery,
      attributes: ["id", "code", "name", "credits"],
    });

    // Check eligibility for each course
    const eligibilityChecks = await Promise.all(
      courses.map(async (course) => {
        const prereqCheck = await checkPrerequisites(studentId, course.id);

        // Check if already completed
        const completed = await Schedule.findOne({
          where: {
            studentId,
            courseId: course.id,
            status: "completed",
          },
        });

        return {
          course: {
            id: course.id,
            code: course.code,
            name: course.name,
            credits: course.credits,
          },
          eligible: prereqCheck.eligible && !completed,
          alreadyCompleted: !!completed,
          prerequisiteStatus: prereqCheck,
        };
      })
    );

    const eligible = eligibilityChecks.filter((check) => check.eligible);
    const ineligible = eligibilityChecks.filter((check) => !check.eligible);

    return {
      eligible,
      ineligible,
      summary: {
        totalCourses: courses.length,
        eligibleCount: eligible.length,
        ineligibleCount: ineligible.length,
        completedCount: eligibilityChecks.filter(
          (check) => check.alreadyCompleted
        ).length,
      },
    };
  } catch (error) {
    console.error("Eligible courses check error:", error);
    return {
      eligible: [],
      ineligible: [],
      error: error.message,
    };
  }
}

module.exports = {
  checkPrerequisites,
  checkGradeRequirement,
  getEligibleCourses,
};
