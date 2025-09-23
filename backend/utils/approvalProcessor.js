const {
  User,
  Program,
  UserProgram,
  Course,
  Schedule,
  Approval,
  Notification,
  sequelize,
} = require("../models");
const { Op, Transaction } = require("sequelize");

/**
 * ApprovalProcessor - Handles processing of different approval types
 * Implements the business logic for applying approved changes to the system
 */
class ApprovalProcessor {

  /**
   * Process an approved request based on its type
   * @param {Object} approval - The approval object to process
   * @param {Object} processorUser - The user processing the approval (admin/system)
   * @returns {Object} Processing result with success status and details
   */
  static async processApproval(approval, processorUser) {
    if (approval.status !== 'approved') {
      throw new Error('Only approved requests can be processed');
    }

    const transaction = await sequelize.transaction();

    try {
      let result;

      switch (approval.type) {
        case 'program_change':
          result = await this.processProgramChange(approval, processorUser, transaction);
          break;
        case 'schedule_change':
          result = await this.processScheduleChange(approval, processorUser, transaction);
          break;
        case 'coop_request':
          result = await this.processCoopRequest(approval, processorUser, transaction);
          break;
        default:
          throw new Error(`Unknown approval type: ${approval.type}`);
      }

      // Mark approval as processed
      await approval.process(processorUser.id, {
        processingResult: result,
        processedAt: new Date(),
        systemChanges: result.changes || []
      });

      await transaction.commit();
      return result;

    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * Process program change requests (add/remove majors/minors)
   */
  static async processProgramChange(approval, processorUser, transaction) {
    const { action, programId, reason } = approval.requestData;
    const studentId = approval.studentId;

    const student = await User.findByPk(studentId, { transaction });
    const program = await Program.findByPk(programId, { transaction });

    if (!student || !program) {
      throw new Error('Student or Program not found');
    }

    const changes = [];
    let resultMessage;

    if (action === 'add') {
      // Check if student is already enrolled in this program
      const existingEnrollment = await UserProgram.findOne({
        where: { userId: studentId, programId: programId },
        transaction
      });

      if (existingEnrollment) {
        if (existingEnrollment.status === 'active') {
          throw new Error(`Student is already enrolled in ${program.name}`);
        } else {
          // Reactivate dropped program
          existingEnrollment.status = 'active';
          existingEnrollment.enrollmentDate = new Date();
          await existingEnrollment.save({ transaction });

          changes.push({
            type: 'program_reactivated',
            programId: program.id,
            programName: program.name,
            programType: program.type
          });
          resultMessage = `Reactivated enrollment in ${program.name} (${program.type})`;
        }
      } else {
        // Add new program enrollment
        await UserProgram.create({
          userId: studentId,
          programId: programId,
          enrollmentDate: new Date(),
          status: 'active'
        }, { transaction });

        changes.push({
          type: 'program_added',
          programId: program.id,
          programName: program.name,
          programType: program.type
        });
        resultMessage = `Added ${program.name} (${program.type}) to student's programs`;
      }

    } else if (action === 'remove') {
      const enrollment = await UserProgram.findOne({
        where: { userId: studentId, programId: programId, status: 'active' },
        transaction
      });

      if (!enrollment) {
        throw new Error(`Student is not enrolled in ${program.name}`);
      }

      // Don't actually delete - mark as dropped for audit trail
      enrollment.status = 'dropped';
      enrollment.dropDate = new Date();
      enrollment.dropReason = reason || 'Approved program change request';
      await enrollment.save({ transaction });

      changes.push({
        type: 'program_removed',
        programId: program.id,
        programName: program.name,
        programType: program.type
      });
      resultMessage = `Removed ${program.name} (${program.type}) from student's programs`;
    }

    return {
      success: true,
      message: resultMessage,
      changes: changes,
      affectedStudent: {
        id: student.id,
        name: `${student.firstName} ${student.lastName}`,
        username: student.username
      },
      affectedProgram: {
        id: program.id,
        name: program.name,
        type: program.type,
        code: program.code
      }
    };
  }

  /**
   * Process schedule change requests (modify course schedules)
   */
  static async processScheduleChange(approval, processorUser, transaction) {
    const { action, courseId, semester, year, reason } = approval.requestData;
    const studentId = approval.studentId;

    const student = await User.findByPk(studentId, { transaction });
    if (!student) {
      throw new Error('Student not found');
    }

    const changes = [];
    let resultMessage;

    if (action === 'add_course') {
      const course = await Course.findByPk(courseId, { transaction });
      if (!course) {
        throw new Error('Course not found');
      }

      // Check if student is already scheduled for this course in this semester
      const existingSchedule = await Schedule.findOne({
        where: {
          userId: studentId,
          courseId: courseId,
          semester: semester,
          year: year,
          status: { [Op.in]: ['enrolled', 'completed'] }
        },
        transaction
      });

      if (existingSchedule) {
        throw new Error(`Student is already scheduled for ${course.name} in ${semester} ${year}`);
      }

      // Add course to schedule
      await Schedule.create({
        userId: studentId,
        courseId: courseId,
        semester: semester,
        year: year,
        status: 'enrolled',
        enrollmentDate: new Date()
      }, { transaction });

      changes.push({
        type: 'course_added',
        courseId: course.id,
        courseName: course.name,
        courseCode: course.code,
        semester: semester,
        year: year
      });
      resultMessage = `Added ${course.code} - ${course.name} to ${semester} ${year} schedule`;

    } else if (action === 'drop_course') {
      const course = await Course.findByPk(courseId, { transaction });
      if (!course) {
        throw new Error('Course not found');
      }

      const scheduleEntry = await Schedule.findOne({
        where: {
          userId: studentId,
          courseId: courseId,
          semester: semester,
          year: year,
          status: 'enrolled'
        },
        transaction
      });

      if (!scheduleEntry) {
        throw new Error(`Student is not enrolled in ${course.name} for ${semester} ${year}`);
      }

      // Mark as dropped
      scheduleEntry.status = 'dropped';
      scheduleEntry.dropDate = new Date();
      scheduleEntry.dropReason = reason || 'Approved schedule change request';
      await scheduleEntry.save({ transaction });

      changes.push({
        type: 'course_dropped',
        courseId: course.id,
        courseName: course.name,
        courseCode: course.code,
        semester: semester,
        year: year
      });
      resultMessage = `Dropped ${course.code} - ${course.name} from ${semester} ${year} schedule`;

    } else if (action === 'modify_semester') {
      const { newSemester, newYear } = approval.requestData;
      const course = await Course.findByPk(courseId, { transaction });
      if (!course) {
        throw new Error('Course not found');
      }

      const scheduleEntry = await Schedule.findOne({
        where: {
          userId: studentId,
          courseId: courseId,
          semester: semester,
          year: year,
          status: 'enrolled'
        },
        transaction
      });

      if (!scheduleEntry) {
        throw new Error(`Student is not enrolled in ${course.name} for ${semester} ${year}`);
      }

      // Check for conflicts in target semester
      const conflictingSchedule = await Schedule.findOne({
        where: {
          userId: studentId,
          courseId: courseId,
          semester: newSemester,
          year: newYear,
          status: { [Op.in]: ['enrolled', 'completed'] }
        },
        transaction
      });

      if (conflictingSchedule) {
        throw new Error(`Student is already scheduled for ${course.name} in ${newSemester} ${newYear}`);
      }

      // Update schedule entry
      scheduleEntry.semester = newSemester;
      scheduleEntry.year = newYear;
      scheduleEntry.modifiedDate = new Date();
      scheduleEntry.modificationReason = reason || 'Approved schedule change request';
      await scheduleEntry.save({ transaction });

      changes.push({
        type: 'course_moved',
        courseId: course.id,
        courseName: course.name,
        courseCode: course.code,
        fromSemester: `${semester} ${year}`,
        toSemester: `${newSemester} ${newYear}`
      });
      resultMessage = `Moved ${course.code} from ${semester} ${year} to ${newSemester} ${newYear}`;
    }

    return {
      success: true,
      message: resultMessage,
      changes: changes,
      affectedStudent: {
        id: student.id,
        name: `${student.firstName} ${student.lastName}`,
        username: student.username
      }
    };
  }

  /**
   * Process co-op request approvals
   */
  static async processCoopRequest(approval, processorUser, transaction) {
    const { semester, year, company, position, duration, reason } = approval.requestData;
    const studentId = approval.studentId;

    const student = await User.findByPk(studentId, { transaction });
    if (!student) {
      throw new Error('Student not found');
    }

    // Create a special "co-op" course entry in the schedule
    // This helps track the co-op semester in the student's academic timeline
    await Schedule.create({
      userId: studentId,
      courseId: null, // Special case for co-op
      semester: semester,
      year: year,
      status: 'enrolled',
      enrollmentDate: new Date(),
      courseType: 'coop',
      coopDetails: {
        company: company,
        position: position,
        duration: duration,
        approvedBy: processorUser.id,
        approvedAt: new Date()
      }
    }, { transaction });

    const changes = [{
      type: 'coop_approved',
      semester: semester,
      year: year,
      company: company,
      position: position,
      duration: duration
    }];

    return {
      success: true,
      message: `Approved co-op at ${company} for ${semester} ${year}`,
      changes: changes,
      affectedStudent: {
        id: student.id,
        name: `${student.firstName} ${student.lastName}`,
        username: student.username
      },
      coopDetails: {
        company: company,
        position: position,
        semester: `${semester} ${year}`,
        duration: duration
      }
    };
  }

  /**
   * Validate approval request data based on type
   */
  static validateRequestData(type, requestData) {
    const errors = [];

    switch (type) {
      case 'program_change':
        if (!requestData.action || !['add', 'remove'].includes(requestData.action)) {
          errors.push('Action must be "add" or "remove"');
        }
        if (!requestData.programId || typeof requestData.programId !== 'number') {
          errors.push('Program ID is required and must be a number');
        }
        break;

      case 'schedule_change':
        if (!requestData.action || !['add_course', 'drop_course', 'modify_semester'].includes(requestData.action)) {
          errors.push('Action must be "add_course", "drop_course", or "modify_semester"');
        }
        if (!requestData.courseId || typeof requestData.courseId !== 'number') {
          errors.push('Course ID is required and must be a number');
        }
        if (!requestData.semester || !['fall', 'spring', 'summer'].includes(requestData.semester)) {
          errors.push('Semester must be "fall", "spring", or "summer"');
        }
        if (!requestData.year || typeof requestData.year !== 'number') {
          errors.push('Year is required and must be a number');
        }
        if (requestData.action === 'modify_semester') {
          if (!requestData.newSemester || !['fall', 'spring', 'summer'].includes(requestData.newSemester)) {
            errors.push('New semester must be "fall", "spring", or "summer"');
          }
          if (!requestData.newYear || typeof requestData.newYear !== 'number') {
            errors.push('New year is required and must be a number');
          }
        }
        break;

      case 'coop_request':
        if (!requestData.semester || !['fall', 'spring', 'summer'].includes(requestData.semester)) {
          errors.push('Semester must be "fall", "spring", or "summer"');
        }
        if (!requestData.year || typeof requestData.year !== 'number') {
          errors.push('Year is required and must be a number');
        }
        if (!requestData.company || typeof requestData.company !== 'string') {
          errors.push('Company name is required');
        }
        if (!requestData.position || typeof requestData.position !== 'string') {
          errors.push('Position title is required');
        }
        if (!requestData.duration || !['3 months', '6 months', '9 months', '12 months'].includes(requestData.duration)) {
          errors.push('Duration must be 3, 6, 9, or 12 months');
        }
        break;

      default:
        errors.push(`Unknown approval type: ${type}`);
    }

    return errors;
  }

  /**
   * Get processing requirements for an approval type
   */
  static getProcessingRequirements(type) {
    const requirements = {
      program_change: {
        description: 'Modify student program enrollment',
        requiredPermissions: ['student_management'],
        estimatedTime: '5-10 minutes',
        affectedSystems: ['user_programs', 'notifications'],
        reversible: true
      },
      schedule_change: {
        description: 'Modify student course schedule',
        requiredPermissions: ['schedule_management'],
        estimatedTime: '3-7 minutes',
        affectedSystems: ['schedules', 'notifications'],
        reversible: true
      },
      coop_request: {
        description: 'Approve co-op work placement',
        requiredPermissions: ['coop_management'],
        estimatedTime: '10-15 minutes',
        affectedSystems: ['schedules', 'coop_records', 'notifications'],
        reversible: false
      }
    };

    return requirements[type] || null;
  }
}

module.exports = ApprovalProcessor;