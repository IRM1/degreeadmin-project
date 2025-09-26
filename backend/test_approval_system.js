const { User, Approval } = require('./models');
const NotificationSystem = require('./utils/notificationSystem');

async function testFullApprovalWorkflow() {
  try {
    console.log('=== Testing Complete REQ-7: Faculty Approval System ===');
    
    // Find the approval we just created
    const pendingRequest = await Approval.findOne({
      where: { status: 'pending', type: 'coop_request' },
      include: [
        { model: User, as: 'student', attributes: ['firstName', 'lastName'] },
        { model: User, as: 'faculty', attributes: ['firstName', 'lastName'] }
      ]
    });
    
    if (!pendingRequest) {
      console.log('No pending approval found');
      process.exit(1);
    }
    
    console.log('\nT023: Found pending request:', pendingRequest.id);
    console.log('Student:', pendingRequest.student.firstName);
    console.log('Faculty:', pendingRequest.faculty.firstName);
    console.log('Request data:', JSON.stringify(pendingRequest.requestData));
    
    // T024: Faculty can review and approve
    console.log('\nT024: Testing faculty approval process...');
    
    const updated = await Approval.update({
      status: 'approved',
      comments: 'Co-op request approved - good choice of company',
      reviewedAt: new Date()
    }, {
      where: { id: pendingRequest.id }
    });
    
    console.log('Approval updated:', updated[0] > 0 ? 'Success' : 'Failed');
    
    // T026: Notification integration
    console.log('\nT026: Testing notification integration...');
    
    const notification = await NotificationSystem.notifyStudentOfApprovalDecision(
      pendingRequest.studentId,
      pendingRequest.faculty.firstName + ' ' + pendingRequest.faculty.lastName,
      'co-op request',
      'approved'
    );
    
    console.log('Student notification sent:', notification ? 'Success' : 'Failed');
    if (notification) {
      console.log('Message:', notification.message);
    }
    
    console.log('\n=== Faculty Approval System Test Complete ===');
    process.exit(0);
    
  } catch (error) {
    console.error('Test failed:', error.message);
    process.exit(1);
  }
}

testFullApprovalWorkflow();
