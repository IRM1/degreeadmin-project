const fs = require('fs');

// Read the current file
let content = fs.readFileSync('utils/businessLogic.js', 'utf8');

// Replace the validatePrerequisites function
const oldFunction = /static async validatePrerequisites\(courseId, completedCourses\) {[\s\S]*?^  }/m;

const newFunction = `static async validatePrerequisites(courseCode, completedCourses) {
    try {
      // STEP 1: Find the course by code first
      const course = await Course.findOne({
        where: { code: courseCode },
        attributes: ['id', 'code', 'name']
      });

      if (!course) {
        return {
          isValid: false,
          message: \`Course \${courseCode} not found\`,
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
            : \`Missing \${missingPrerequisites.length} prerequisites\`,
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
  }`;

// Replace the function in the content
content = content.replace(oldFunction, newFunction);

// Write the updated content back
fs.writeFileSync('utils/businessLogic.js', content);

console.log('✅ Updated businessLogic.js with fixed validatePrerequisites function');
