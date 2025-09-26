const { User, UserProgram, Program } = require('./models');

async function checkStudentPrograms() {
  try {
    const student = await User.findOne({
      where: { username: 'futurgrd' },
      include: [
        {
          model: UserProgram,
          as: 'userPrograms',
          include: [
            {
              model: Program,
              as: 'program',
              attributes: ['id', 'code', 'name', 'type', 'totalCredits']
            }
          ]
        }
      ]
    });
    
    if (student === null) {
      console.log('Student futurgrd not found');
      return;
    }
    
    console.log('Student:', student.firstName, student.lastName, '(' + student.username + ')');
    console.log('Enrolled Programs:');
    student.userPrograms.forEach(up => {
      const program = up.program;
      console.log('- Program ' + program.id + ': ' + program.code + ' - ' + program.name + ' (' + program.type + ') ' + program.totalCredits + ' credits');
    });
    
    const totalCredits = student.userPrograms.reduce((sum, up) => sum + up.program.totalCredits, 0);
    console.log('Total credit requirements:', totalCredits);
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkStudentPrograms();
