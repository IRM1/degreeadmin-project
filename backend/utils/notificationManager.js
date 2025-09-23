const {
  User,
  Program,
  Course,
  Approval,
  Notification,
  sequelize,
} = require("../models");
const { Op } = require("sequelize");

/**
 * NotificationManager - Comprehensive notification system for approval workflows
 * Handles creation, delivery, and management of notifications across all user types
 */
class NotificationManager {

  /**
   * Send approval request notification to faculty advisor
   */
  static async notifyApprovalRequest(approval) {
    const student = await User.findByPk(approval.studentId);
    const faculty = await User.findByPk(approval.facultyId);

    if (!student || !faculty) {
      throw new Error('Student or Faculty not found');
    }

    const template = Notification.getNotificationTemplate('approval_request');
    const requestTypeMap = {
      'program_change': 'Program Change',
      'schedule_change': 'Schedule Change',
      'coop_request': 'Co-op Request'
    };

    const title = template.titleTemplate;
    const message = template.messageTemplate
      .replace('{requestType}', requestTypeMap[approval.type] || approval.type)
      .replace('{studentName}', `${student.firstName} ${student.lastName}`);

    return await Notification.create({
      userId: faculty.id,
      title: title,
      message: message,
      type: 'approval_request',
      category: template.category,
      priority: template.priority,
      actionUrl: `/faculty/approvals/${approval.id}`,
      relatedId: approval.id,
      relatedType: 'approval',
      metadata: {
        approvalId: approval.id,
        studentId: student.id,
        studentName: `${student.firstName} ${student.lastName}`,
        requestType: approval.type,
        submittedAt: approval.createdAt
      }
    });
  }

  /**
   * Send approval decision notification to student
   */
  static async notifyApprovalDecision(approval, decision, reviewerComments = null) {
    const student = await User.findByPk(approval.studentId);
    const faculty = await User.findByPk(approval.reviewedBy);

    if (!student || !faculty) {
      throw new Error('Student or Faculty not found');
    }

    const notificationType = decision === 'approved' ? 'approval_approved' : 'approval_denied';
    const template = Notification.getNotificationTemplate(notificationType);

    const requestTypeMap = {
      'program_change': 'Program Change',
      'schedule_change': 'Schedule Change',
      'coop_request': 'Co-op Request'
    };

    const title = template.titleTemplate;
    let message = template.messageTemplate
      .replace('{requestType}', requestTypeMap[approval.type] || approval.type)
      .replace('{facultyName}', `${faculty.firstName} ${faculty.lastName}`);

    if (reviewerComments) {
      message += `\n\nComments: ${reviewerComments}`;
    }

    return await Notification.create({
      userId: student.id,
      title: title,
      message: message,
      type: notificationType,
      category: template.category,
      priority: template.priority,
      actionUrl: decision === 'approved' ? `/student/requests/${approval.id}` : `/student/requests/new`,
      relatedId: approval.id,
      relatedType: 'approval',
      metadata: {
        approvalId: approval.id,
        decision: decision,
        reviewedBy: `${faculty.firstName} ${faculty.lastName}`,
        reviewedAt: approval.reviewedAt,
        comments: reviewerComments
      }
    });
  }

  /**
   * Send processing completion notification to student
   */
  static async notifyApprovalProcessed(approval, processingResult) {
    const student = await User.findByPk(approval.studentId);
    const processor = await User.findByPk(approval.processedBy);

    if (!student) {
      throw new Error('Student not found');
    }

    const template = Notification.getNotificationTemplate('approval_processed');
    const requestTypeMap = {
      'program_change': 'Program Change',
      'schedule_change': 'Schedule Change',
      'coop_request': 'Co-op Request'
    };

    const title = template.titleTemplate;
    let message = template.messageTemplate
      .replace('{requestType}', requestTypeMap[approval.type] || approval.type);

    if (processingResult.message) {
      message += `\n\nDetails: ${processingResult.message}`;
    }

    return await Notification.create({
      userId: student.id,
      title: title,
      message: message,
      type: 'approval_processed',
      category: template.category,
      priority: template.priority,
      actionUrl: `/student/academic-record`,
      relatedId: approval.id,
      relatedType: 'approval',
      metadata: {
        approvalId: approval.id,
        processedBy: processor ? `${processor.firstName} ${processor.lastName}` : 'System',
        processedAt: approval.processedAt,
        changes: processingResult.changes || [],
        processingResult: processingResult
      }
    });
  }

  /**
   * Send schedule change notification
   */
  static async notifyScheduleChange(userId, changes, semester, year) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const template = Notification.getNotificationTemplate('schedule_change');

    let message = template.messageTemplate;
    if (changes.length > 0) {
      const changeDetails = changes.map(change => {
        if (change.type === 'course_added') {
          return `Added: ${change.courseCode} - ${change.courseName}`;
        } else if (change.type === 'course_dropped') {
          return `Dropped: ${change.courseCode} - ${change.courseName}`;
        } else if (change.type === 'course_moved') {
          return `Moved: ${change.courseCode} from ${change.fromSemester} to ${change.toSemester}`;
        }
        return `Modified: ${change.courseName}`;
      }).join('\n');

      message += `\n\nChanges made:\n${changeDetails}`;
    }

    return await Notification.create({
      userId: userId,
      title: template.titleTemplate,
      message: message,
      type: 'schedule_change',
      category: template.category,
      priority: template.priority,
      actionUrl: `/student/schedule`,
      relatedType: 'schedule',
      metadata: {
        semester: semester,
        year: year,
        changes: changes,
        modifiedAt: new Date()
      }
    });
  }

  /**
   * Send program change notification
   */
  static async notifyProgramChange(userId, programChanges) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const template = Notification.getNotificationTemplate('program_change');

    let message = template.messageTemplate;
    if (programChanges.length > 0) {
      const changeDetails = programChanges.map(change => {
        if (change.type === 'program_added') {
          return `Added: ${change.programName} (${change.programType})`;
        } else if (change.type === 'program_removed') {
          return `Removed: ${change.programName} (${change.programType})`;
        } else if (change.type === 'program_reactivated') {
          return `Reactivated: ${change.programName} (${change.programType})`;
        }
        return `Modified: ${change.programName}`;
      }).join('\n');

      message += `\n\nProgram changes:\n${changeDetails}`;
    }

    return await Notification.create({
      userId: userId,
      title: template.titleTemplate,
      message: message,
      type: 'program_change',
      category: template.category,
      priority: template.priority,
      actionUrl: `/student/programs`,
      relatedType: 'program',
      metadata: {
        changes: programChanges,
        modifiedAt: new Date()
      }
    });
  }

  /**
   * Send co-op update notification
   */
  static async notifyCoopUpdate(userId, coopDetails, updateType = 'approved') {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const template = Notification.getNotificationTemplate('coop_update');

    let message = template.messageTemplate;
    if (updateType === 'approved') {
      message = `Your co-op placement at ${coopDetails.company} for ${coopDetails.semester} has been approved!`;
      message += `\n\nPosition: ${coopDetails.position}`;
      message += `\nDuration: ${coopDetails.duration}`;
    }

    return await Notification.create({
      userId: userId,
      title: template.titleTemplate,
      message: message,
      type: 'coop_update',
      category: template.category,
      priority: template.priority,
      actionUrl: `/student/coop`,
      relatedType: 'schedule',
      metadata: {
        updateType: updateType,
        coopDetails: coopDetails,
        updatedAt: new Date()
      }
    });
  }

  /**
   * Send system announcement to multiple users
   */
  static async sendSystemAnnouncement(userIds, announcement, priority = 'medium', expiresAt = null) {
    const template = Notification.getNotificationTemplate('system_announcement');
    const notifications = [];

    for (const userId of userIds) {
      const notification = {
        userId: userId,
        title: template.titleTemplate,
        message: template.messageTemplate.replace('{announcement}', announcement),
        type: 'system_announcement',
        category: template.category,
        priority: priority,
        expiresAt: expiresAt,
        metadata: {
          announcementText: announcement,
          sentAt: new Date(),
          isSystemGenerated: true
        }
      };
      notifications.push(notification);
    }

    return await Notification.bulkCreate(notifications);
  }

  /**
   * Send deadline reminder
   */
  static async sendDeadlineReminder(userId, deadline, date, actionUrl = null) {
    const template = Notification.getNotificationTemplate('deadline_reminder');

    const message = template.messageTemplate
      .replace('{deadline}', deadline)
      .replace('{date}', date);

    return await Notification.create({
      userId: userId,
      title: template.titleTemplate,
      message: message,
      type: 'deadline_reminder',
      category: template.category,
      priority: template.priority,
      actionUrl: actionUrl,
      expiresAt: new Date(date),
      metadata: {
        deadline: deadline,
        deadlineDate: date,
        reminderSent: new Date()
      }
    });
  }

  /**
   * Send urgent notification
   */
  static async sendUrgentNotification(userId, urgentMessage, actionUrl = null) {
    const template = Notification.getNotificationTemplate('urgent');

    const message = template.messageTemplate.replace('{message}', urgentMessage);

    return await Notification.create({
      userId: userId,
      title: template.titleTemplate,
      message: message,
      type: 'urgent',
      category: template.category,
      priority: template.priority,
      actionUrl: actionUrl,
      metadata: {
        urgentMessage: urgentMessage,
        sentAt: new Date(),
        requiresImmedateAttention: true
      }
    });
  }

  /**
   * Get unread notifications for a user
   */
  static async getUnreadNotifications(userId, limit = 50) {
    return await Notification.findAll({
      where: {
        userId: userId,
        isRead: false,
        [Op.or]: [
          { expiresAt: null },
          { expiresAt: { [Op.gt]: new Date() } }
        ]
      },
      order: [
        ['priority', 'DESC'],
        ['createdAt', 'DESC']
      ],
      limit: limit
    });
  }

  /**
   * Get notification summary for user dashboard
   */
  static async getNotificationSummary(userId) {
    const unreadCount = await Notification.count({
      where: {
        userId: userId,
        isRead: false,
        [Op.or]: [
          { expiresAt: null },
          { expiresAt: { [Op.gt]: new Date() } }
        ]
      }
    });

    const urgentCount = await Notification.count({
      where: {
        userId: userId,
        isRead: false,
        priority: 'urgent',
        [Op.or]: [
          { expiresAt: null },
          { expiresAt: { [Op.gt]: new Date() } }
        ]
      }
    });

    const pendingApprovals = await Notification.count({
      where: {
        userId: userId,
        isRead: false,
        type: 'approval_request',
        [Op.or]: [
          { expiresAt: null },
          { expiresAt: { [Op.gt]: new Date() } }
        ]
      }
    });

    return {
      totalUnread: unreadCount,
      urgent: urgentCount,
      pendingApprovals: pendingApprovals,
      hasActionable: pendingApprovals > 0 || urgentCount > 0
    };
  }

  /**
   * Clean up expired notifications
   */
  static async cleanupExpiredNotifications() {
    const deletedCount = await Notification.destroy({
      where: {
        expiresAt: { [Op.lt]: new Date() },
        isRead: true
      }
    });

    return { deletedCount };
  }

  /**
   * Mark notifications as read
   */
  static async markNotificationsAsRead(userId, notificationIds = null) {
    const whereClause = { userId: userId };

    if (notificationIds && Array.isArray(notificationIds)) {
      whereClause.id = { [Op.in]: notificationIds };
    }

    const [updatedCount] = await Notification.update(
      { isRead: true },
      { where: whereClause }
    );

    return { markedAsRead: updatedCount };
  }

  /**
   * Get notification statistics for admin dashboard
   */
  static async getSystemNotificationStats() {
    const totalNotifications = await Notification.count();
    const unreadNotifications = await Notification.count({
      where: { isRead: false }
    });

    const notificationsByType = await Notification.findAll({
      attributes: [
        'type',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['type'],
      raw: true
    });

    const notificationsByPriority = await Notification.findAll({
      attributes: [
        'priority',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['priority'],
      raw: true
    });

    return {
      total: totalNotifications,
      unread: unreadNotifications,
      byType: notificationsByType.reduce((acc, item) => {
        acc[item.type] = parseInt(item.count);
        return acc;
      }, {}),
      byPriority: notificationsByPriority.reduce((acc, item) => {
        acc[item.priority] = parseInt(item.count);
        return acc;
      }, {})
    };
  }
}

module.exports = NotificationManager;