const { sequelize, Course } = require('./models');
const bsitcData = require('./bsitc-courses.json');

async function checkMissingCourses() {
  try {
    console.log('=== CHECKING MISSING BSITC COURSES ===');
    
    // Get all BSITC courses from database
    const dbCourses = await Course.findAll({
      where: { programId: 2 }, // BSITC program ID
      attributes: ['code', 'name']
    });
    
    const dbCourseCodes = dbCourses.map(c => c.code);
    const jsonCourseCodes = bsitcData.courses.map(c => c.code);
    
    console.log('JSON file has', jsonCourseCodes.length, 'courses');
    console.log('Database has', dbCourseCodes.length, 'courses');
    
    console.log('\nCourses in JSON but NOT in database:');
    const missingFromDb = jsonCourseCodes.filter(code => !dbCourseCodes.includes(code));
    missingFromDb.forEach(code => {
      const course = bsitcData.courses.find(c => c.code === code);
      console.log(`- ${code}: ${course.name}`);
    });
    
    console.log('\nCourses in database but NOT in JSON:');
    const extraInDb = dbCourseCodes.filter(code => !jsonCourseCodes.includes(code));
    extraInDb.forEach(code => {
      const course = dbCourses.find(c => c.code === code);
      console.log(`- ${code}: ${course.name}`);
    });
    
    await sequelize.close();
  } catch (error) {
    console.error('Error:', error.message);
    await sequelize.close();
  }
}

checkMissingCourses();
