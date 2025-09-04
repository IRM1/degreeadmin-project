/**
 * Standard API Response Formats for Michael's Integration
 * Based on implemented business logic functions
 */

/**
 * Helper functions for consistent API responses
 */
const ResponseHelpers = {
  success: (data, message = "Operation completed successfully") => ({
    success: true,
    data,
    message,
    timestamp: new Date().toISOString(),
  }),

  error: (code, message, details = null) => ({
    success: false,
    error: {
      code,
      message,
      details,
    },
    timestamp: new Date().toISOString(),
  }),
};

/**
 * Business Logic API Response Formats
 */
const API_FORMATS = {
  // From BusinessLogic.validatePrerequisites()
  PREREQUISITE_VALIDATION: {
    success: true,
    data: {
      isValid: false,
      message: "Missing 1 prerequisites",
      missingPrerequisites: [
        {
          courseId: 49,
          courseName: "Calculus I",
          courseCode: "MTH2300",
          minimumGrade: "D",
          reason: "Course not completed",
        },
      ],
    },
  },

  // From BusinessLogic.calculateCreditRequirements()
  CREDIT_REQUIREMENTS: {
    success: true,
    data: {
      totalCreditsRequired: 120,
      programBreakdown: [
        {
          programId: 1,
          code: "BSCS",
          name: "Computer Science",
          type: "major",
          credits: 120,
        },
      ],
      programCount: {
        majors: 1,
        minors: 0,
      },
    },
  },

  // From BusinessLogic.calculateGraduationTimeline()
  GRADUATION_TIMELINE: {
    success: true,
    data: {
      currentStatus: {
        completedCredits: 0,
        remainingCredits: 120,
        progressPercentage: 0,
      },
      timeline: {
        semestersRemaining: 8,
        coopSemesters: 0,
        totalSemestersToGraduation: 8,
        projectedGraduation: {
          semester: "fall",
          year: 2028,
        },
      },
      feasibilityAnalysis: {
        onTrack: true,
        recommendedCreditsPerSemester: 15,
        canGraduateOnTime: true,
      },
    },
  },

  // From NotificationSystem.getUnreadNotifications()
  NOTIFICATIONS: {
    success: true,
    data: {
      unreadCount: 2,
      notifications: [
        {
          id: 7,
          userId: 6,
          title: "Student Schedule Modified",
          message: "Student John Doe has modified their fall 2024 schedule",
          type: "system",
          isRead: false,
          relatedId: 1,
          relatedType: "schedule_change",
          createdAt: "2024-09-04T12:00:00Z",
        },
      ],
    },
  },
};

module.exports = {
  ResponseHelpers,
  API_FORMATS,
};
