const NotificationSystem = require("./notificationSystem");
const { User } = require("../models");

async function testBasicNotification() {
  console.log("Testing basic notification creation...");

  try {
    // Get a test user (first student)
    const student = await User.findOne({ where: { role: "student" } });

    if (!student) {
      console.log("No student found for testing");
      return;
    }

    // Create a test notification using a valid type
    const notification = await NotificationSystem.createNotification(
      student.id,
      "system", // Use valid type from model
      "Test Notification",
      "This is a test notification message"
    );

    console.log("Notification created successfully:", {
      id: notification.id,
      title: notification.title,
      message: notification.message,
      type: notification.type,
    });

    // Test getting unread notifications
    const unreadNotifications = await NotificationSystem.getUnreadNotifications(
      student.id
    );
    console.log(`Found ${unreadNotifications.length} unread notifications`);

    return notification;
  } catch (error) {
    console.error("Test error:", error);
  }
}

async function testFacultyNotification() {
  console.log("\nTesting faculty notification...");

  try {
    // Find a student with an advisor
    const student = await User.findOne({
      where: {
        role: "student",
        advisorId: { [require("sequelize").Op.not]: null },
      },
    });

    if (!student) {
      console.log("No student with advisor found");
      return;
    }

    console.log(
      `Testing with student: ${student.firstName} ${student.lastName} (advisor: ${student.advisorId})`
    );

    // Create faculty notification
    const notification = await NotificationSystem.notifyFacultyOfScheduleChange(
      student.id,
      "fall",
      2024
    );

    if (notification) {
      console.log("Faculty notification created:", {
        id: notification.id,
        title: notification.title,
        facultyId: notification.userId,
      });
    }

    return notification;
  } catch (error) {
    console.error("Faculty notification test error:", error);
  }
}

async function testMarkAsRead() {
  console.log("\nTesting mark as read...");

  try {
    // Get user 6 (faculty) who should have unread notifications
    const unreadBefore = await NotificationSystem.getUnreadNotifications(6);
    console.log(`Faculty has ${unreadBefore.length} unread notifications`);

    if (unreadBefore.length > 0) {
      const notificationId = unreadBefore[0].id;

      // Mark first notification as read
      const success = await NotificationSystem.markAsRead(notificationId, 6);
      console.log(`Mark as read success: ${success}`);

      // Check unread count again
      const unreadAfter = await NotificationSystem.getUnreadNotifications(6);
      console.log(`Faculty now has ${unreadAfter.length} unread notifications`);
    }
  } catch (error) {
    console.error("Mark as read test error:", error);
  }
}

async function testNotificationTypes() {
  console.log("\nTesting different notification types...");

  try {
    const student = await User.findOne({ where: { role: "student" } });

    // Test approval notification
    const approvalNotif =
      await NotificationSystem.notifyStudentOfApprovalDecision(
        student.id,
        "Dr. Alice Anderson",
        "program change",
        "approved"
      );
    console.log("Approval notification:", approvalNotif.title);

    // Test conflict notification
    const conflictNotif = await NotificationSystem.notifyStudentOfConflict(
      student.id,
      "Prerequisite Missing",
      "MTH2300 required for CS1180"
    );
    console.log("Conflict notification:", conflictNotif.title);

    return { approvalNotif, conflictNotif };
  } catch (error) {
    console.error("Notification types test error:", error);
  }
}

// Run if called directly
if (require.main === module) {
  Promise.resolve()
    .then(() => testBasicNotification())
    .then(() => testFacultyNotification())
    .then(() => testMarkAsRead())
    .then(() => testNotificationTypes())
    .then(() => {
      console.log("\nAll notification tests complete");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Test failed:", err);
      process.exit(1);
    });
}

module.exports = { testBasicNotification };
