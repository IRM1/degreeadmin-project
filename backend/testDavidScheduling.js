const BusinessLogic = require('./utils/businessLogic');
const { User } = require('./models');

async function testDavidScheduling() {
  try {
    const student = await User.findOne({ where: { username: 'futurgrd' } });
    
    console.log('=== Testing David Brown (2 majors + 2 minors) ===');
    console.log('Student:', student.firstName, student.lastName);
    console.log('Programs: BSCS + BSITC majors, BA + MTH minors');
    console.log('Expected: Should include MTH2300 to satisfy CS1180 prerequisite');
    
    const schedule = await BusinessLogic.generateCourseSchedule(student.id, {
      startSemester: 'fall',
      startYear: 2024,
      maxCreditsPerSemester: 15,
    });
    
    console.log('\n=== Schedule Summary ===');
    console.log('Total courses remaining:', schedule.summary.totalCoursesRemaining);
    console.log('Total credits remaining:', schedule.summary.totalCreditsRemaining);
    console.log('Estimated semesters:', schedule.summary.estimatedSemesters);
    
    console.log('\n=== First 3 semesters ===');
    schedule.recommendedSchedule.slice(0, 3).forEach(semester => {
      console.log('\n' + semester.semester.toUpperCase() + ' ' + semester.year + ' (' + semester.totalCredits + ' credits):');
      semester.courses.forEach(course => {
        console.log('  - ' + course.code + ': ' + course.name + ' (' + course.credits + ' credits) [' + course.programCode + ']');
      });
    });
    
    console.log('\n=== Program breakdown ===');
    Object.entries(schedule.courseBreakdown.byProgram).forEach(([program, courses]) => {
      console.log(program + ': ' + courses.length + ' courses');
    });
    
    // Check if MTH2300 is scheduled
    const allScheduledCourses = schedule.recommendedSchedule.flatMap(s => s.courses);
    const mth2300 = allScheduledCourses.find(c => c.code === 'MTH2300');
    
    console.log('\n=== Key Check ===');
    if (mth2300) {
      console.log('✅ MTH2300 (Calculus I) IS scheduled - prerequisite issue should be resolved');
    } else {
      console.log('❌ MTH2300 (Calculus I) NOT scheduled - prerequisite issue persists');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

testDavidScheduling();
