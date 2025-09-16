const { sequelize, Program, Course, User, Prerequisite } = require('./models');

async function checkDatabase() {
  try {
    console.log('=== PROGRAMS IN DATABASE ===');
    const programs = await Program.findAll({
      order: [['type', 'ASC'], ['name', 'ASC']]
    });
    console.log('Total programs:', programs.length);
    programs.forEach(p => {
      console.log(`${p.id}: ${p.code} - ${p.name} (${p.type}) - ${p.totalCredits} credits`);
    });

    console.log('\n=== COURSE COUNTS BY PROGRAM ===');
    for (const program of programs) {
      const courseCount = await Course.count({ where: { programId: program.id } });
      console.log(`${program.name} (${program.code}): ${courseCount} courses`);
    }

    console.log('\n=== TOTAL COUNTS ===');
    const totalCourses = await Course.count();
    const totalUsers = await User.count();
    const totalPrereqs = await Prerequisite.count();
    
    console.log(`Total courses: ${totalCourses}`);
    console.log(`Total users: ${totalUsers}`);
    console.log(`Total prerequisites: ${totalPrereqs}`);

    console.log('\n=== USER BREAKDOWN ===');
    const usersByRole = await User.findAll({
      attributes: [
        'role',
        [sequelize.fn('COUNT', sequelize.col('role')), 'count']
      ],
      group: ['role'],
      order: [['role', 'ASC']]
    });
    
    usersByRole.forEach(ur => {
      console.log(`${ur.role}: ${ur.dataValues.count} users`);
    });

    await sequelize.close();
  } catch (error) {
    console.error('Error:', error.message);
    await sequelize.close();
  }
}

checkDatabase();
