// backend/database/seeds/testApprovals.js
const { Approval, User } = require('../../models');

async function seedTestApprovals() {
    try {
        // Clear existing test approvals (optional)
        await Approval.destroy({ where: {} });

        // Get actual user IDs from your database
        const students = await User.findAll({ where: { role: 'student' } });
        const faculty = await User.findAll({ where: { role: 'faculty' } });

        const testApprovals = [
            {
                studentId: students[0].id, // mydegree
                facultyId: faculty[0].id,  // facultad
                type: 'program_change',
                status: 'pending',
                requestData: {
                    programId: 3,
                    requestType: 'minor',
                    programName: 'Business Analytics',
                    justification: 'Interested in data analytics for CS career'
                }
            },
            {
                studentId: students[1].id, // planacad
                facultyId: faculty[0].id,  // facultad
                type: 'coop_request',
                status: 'pending',
                requestData: {
                    semester: 'fall',
                    year: 2025,
                    company: 'TechCorp Solutions',
                    position: 'Software Engineering Intern'
                }
            },
            {
                studentId: students[2].id, // schdlman
                facultyId: faculty[1].id,  // advising
                type: 'schedule_amendment',
                status: 'pending',
                requestData: {
                    courses: ['CS3100', 'MTH2320'],
                    semester: 'spring 2025',
                    reason: 'Course conflict resolution needed'
                }
            }
        ];

        const created = await Approval.bulkCreate(testApprovals);
        console.log(`Created ${created.length} test approval requests`);

        return created;
    } catch (error) {
        console.error('Error seeding test approvals:', error);
        throw error;
    }
}

module.exports = { seedTestApprovals };