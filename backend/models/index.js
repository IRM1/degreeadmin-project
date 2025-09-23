const { sequelize } = require("../utils/database");

// Import all models
const User = require("./User");
const Program = require("./Program");
const Course = require("./Course");
const ProgramCourse = require("./ProgramCourse");
const Prerequisite = require("./Prerequisite");
const UserProgram = require("./UserProgram");
const Schedule = require("./Schedule");
const Approval = require("./Approval");
const Notification = require("./Notification");
const ApprovalHistory = require("./ApprovalHistory");

// Define all associations
function setupAssociations() {
  // User self-referencing associations (already defined in User.js)
  // User.belongsTo(User, { as: 'advisor', foreignKey: 'advisorId' });
  // User.hasMany(User, { as: 'advisees', foreignKey: 'advisorId' });

  // Program-Course many-to-many through ProgramCourse
  Program.belongsToMany(Course, {
    through: ProgramCourse,
    foreignKey: "programId",
    otherKey: "courseId",
    as: "courses",
  });

  Course.belongsToMany(Program, {
    through: ProgramCourse,
    foreignKey: "courseId",
    otherKey: "programId",
    as: "programs",
  });

  // Direct associations for ProgramCourse
  ProgramCourse.belongsTo(Program, { foreignKey: "programId" });
  ProgramCourse.belongsTo(Course, { foreignKey: "courseId" });
  Program.hasMany(ProgramCourse, { foreignKey: "programId" });
  Course.hasMany(ProgramCourse, { foreignKey: "courseId" });

  // Course prerequisites (self-referencing)
  Course.belongsToMany(Course, {
    through: Prerequisite,
    as: "prerequisites",
    foreignKey: "courseId",
    otherKey: "prerequisiteId",
  });

  Course.belongsToMany(Course, {
    through: Prerequisite,
    as: "dependentCourses",
    foreignKey: "prerequisiteId",
    otherKey: "courseId",
  });

  // Direct associations for Prerequisites
  Prerequisite.belongsTo(Course, { as: "course", foreignKey: "courseId" });
  Prerequisite.belongsTo(Course, {
    as: "prerequisiteCourse",
    foreignKey: "prerequisiteId",
  });

  // User-Program many-to-many through UserProgram
  User.belongsToMany(Program, {
    through: UserProgram,
    foreignKey: "userId",
    otherKey: "programId",
    as: "programs",
  });

  Program.belongsToMany(User, {
    through: UserProgram,
    foreignKey: "programId",
    otherKey: "userId",
    as: "students",
  });

  // Direct associations for UserProgram
  UserProgram.belongsTo(User, { foreignKey: "userId" });
  UserProgram.belongsTo(Program, { foreignKey: "programId" });
  User.hasMany(UserProgram, { foreignKey: "userId" });
  Program.hasMany(UserProgram, { foreignKey: "programId" });

  // Schedule associations
  Schedule.belongsTo(User, { as: "student", foreignKey: "studentId" });
  Schedule.belongsTo(Course, { foreignKey: "courseId" });
  User.hasMany(Schedule, { as: "schedules", foreignKey: "studentId" });
  Course.hasMany(Schedule, { foreignKey: "courseId" });

  // Approval associations
  Approval.belongsTo(User, { as: "student", foreignKey: "studentId" });
  Approval.belongsTo(User, { as: "faculty", foreignKey: "facultyId" });
  User.hasMany(Approval, { as: "studentApprovals", foreignKey: "studentId" });
  User.hasMany(Approval, { as: "facultyApprovals", foreignKey: "facultyId" });

  // Notification associations
  Notification.belongsTo(User, { foreignKey: "userId" });
  User.hasMany(Notification, { foreignKey: "userId" });

  // ApprovalHistory associations
  ApprovalHistory.belongsTo(Approval, { foreignKey: "approvalId" });
  ApprovalHistory.belongsTo(User, { as: "actor", foreignKey: "performedBy" });
  Approval.hasMany(ApprovalHistory, { as: "history", foreignKey: "approvalId" });
  User.hasMany(ApprovalHistory, { as: "performedActions", foreignKey: "performedBy" });
}

// Setup associations
setupAssociations();

// Export all models
module.exports = {
  sequelize,
  User,
  Program,
  Course,
  ProgramCourse,
  Prerequisite,
  UserProgram,
  Schedule,
  Approval,
  Notification,
  ApprovalHistory,
};
