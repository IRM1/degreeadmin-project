const { Course, Prerequisite } = require('./models');

// Fixed validatePrerequisites function
async function validatePrerequisites(courseCode, completedCourses) {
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
        const gradeValues = { A: 4, B: 3, C: 2, D: 1, F: 0 };
        if (gradeValues[completedCourse.grade] < gradeValues[minimumGrade]) {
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

// Test the fixed function
async function testFixed() {
  const completedCourses1 = [
    { code: 'MTH2300', grade: 'B' },
    { code: 'CS1180', grade: 'C' }
  ];
  
  const result1 = await validatePrerequisites('CS1181', completedCourses1);
  console.log('CS1181 with CS1180-C completed:', result1);
  
  const completedCourses2 = [{ code: 'MTH2300', grade: 'B' }];
  const result2 = await validatePrerequisites('CS1181', completedCourses2);
  console.log('CS1181 without CS1180:', result2);
  
  process.exit(0);
}

testFixed();
