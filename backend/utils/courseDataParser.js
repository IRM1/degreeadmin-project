const fs = require("fs");
const path = require("path");

function parsePrerequisite(prereqString) {
  // Handle prerequisites like "CS1180-C" (course with minimum grade)
  // or "MTH1280-D" or special cases like "BUS_TIER_II_7"

  if (
    !prereqString ||
    prereqString.includes("_TIER_") ||
    prereqString.includes("PLACEMENT")
  ) {
    return null; // Skip special prerequisites for now
  }

  const match = prereqString.match(/^([A-Z]+\d+)-([A-D])$/);
  if (match) {
    return {
      courseCode: match[1],
      minimumGrade: match[2],
    };
  }

  // Handle prerequisites without grade requirement
  const codeMatch = prereqString.match(/^[A-Z]+\d+$/);
  if (codeMatch) {
    return {
      courseCode: prereqString,
      minimumGrade: "D", // Default minimum grade
    };
  }

  return null;
}

function parseCourseData(filePath) {
  try {
    const rawData = fs.readFileSync(filePath, "utf8");
    const data = JSON.parse(rawData);

    const program = {
      code: data.program.code,
      name: data.program.name,
      type: data.program.type,
      totalCredits: data.program.totalCredits,
      description: data.program.description,
    };

    const courses = data.courses.map((course) => {
      const prerequisites = course.prerequisites
        .map(parsePrerequisite)
        .filter((p) => p !== null);

      return {
        code: course.code,
        name: course.name,
        credits: course.credits,
        description: course.description,
        prerequisites: prerequisites,
        semesterOffered:
          course.offering.length > 0 ? course.offering : ["Fall", "Spring"],
      };
    });

    return { program, courses };
  } catch (error) {
    console.error(`Error parsing course data from ${filePath}:`, error.message);
    return null;
  }
}

function parseAllCourseFiles() {
  const courseFiles = [
    "../bscs-courses.json",
    "../bsitc-courses.json",
    "../ba-minor-courses.json",
    "../mth-minor-courses.json",
  ];

  const allData = [];

  courseFiles.forEach((file) => {
    const fullPath = path.join(__dirname, file);
    console.log(`Parsing: ${fullPath}`);

    const data = parseCourseData(fullPath);
    if (data) {
      allData.push(data);
      console.log(
        `✅ Parsed ${data.program.name}: ${data.courses.length} courses`
      );
    }
  });

  return allData;
}

module.exports = {
  parsePrerequisite,
  parseCourseData,
  parseAllCourseFiles,
};
