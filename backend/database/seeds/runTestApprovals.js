// backend/database/seeds/runTestApprovals.js
const { seedTestApprovals } = require('./testApprovals');

seedTestApprovals()
    .then(() => {
        console.log('Test approvals seeded successfully');
        process.exit(0);
    })
    .catch(error => {
        console.error('Failed to seed test approvals:', error);
        process.exit(1);
    });