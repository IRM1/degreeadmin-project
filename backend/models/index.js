const sequelize = require("../config/database");
const User = require("./User");
const Program = require("./Program");
const Course = require("./Course");
const Prerequisite = require("./Prerequisite");
const UserProgram = require("./UserProgram");
const Schedule = require("./Schedule");
const Approval = require("./Approval");
const Notification = require("./Notification");

// Define associations

// User-Program many-to-many through UserProgram
User.belongsToMany(Program, {
  through: UserProgram,
  as: "programs",
  foreignKey: "userId",
  otherKey: "programId",
});
Program.belongsToMany(User, {
  through: UserProgram,
  as: "users",
  foreignKey: "programId",
  otherKey: "userId",
});

// UserProgram direct associations (needed for includes)
UserProgram.belongsTo(User, { foreignKey: "userId", as: "user" });
UserProgram.belongsTo(Program, { foreignKey: "programId", as: "program" });
User.hasMany(UserProgram, { foreignKey: "userId", as: "userPrograms" });
Program.hasMany(UserProgram, { foreignKey: "programId", as: "programUsers" });

// Course-Program association
Course.belongsTo(Program, { foreignKey: "programId", as: "program" });
Program.hasMany(Course, { foreignKey: "programId", as: "courses" });

// Prerequisite associations
Prerequisite.belongsTo(Course, { foreignKey: "courseId", as: "course" });
Prerequisite.belongsTo(Course, {
  foreignKey: "prerequisiteId",
  as: "prerequisiteCourse",
});
Course.hasMany(Prerequisite, {
  foreignKey: "courseId",
  as: "coursePrerequisites",
});
Course.hasMany(Prerequisite, {
  foreignKey: "prerequisiteId",
  as: "prerequisiteFor",
});

// Schedule associations
User.hasMany(Schedule, { foreignKey: "studentId", as: "schedules" });
Schedule.belongsTo(User, { foreignKey: "studentId", as: "student" });
Schedule.belongsTo(Course, { foreignKey: "courseId", as: "course" });
Course.hasMany(Schedule, { foreignKey: "courseId", as: "schedules" });

// Approval associations
User.hasMany(Approval, { foreignKey: "studentId", as: "studentApprovals" });
User.hasMany(Approval, { foreignKey: "facultyId", as: "facultyApprovals" });
Approval.belongsTo(User, { foreignKey: "studentId", as: "student" });
Approval.belongsTo(User, { foreignKey: "facultyId", as: "faculty" });

// Notification associations
User.hasMany(Notification, { foreignKey: "userId", as: "notifications" });
Notification.belongsTo(User, { foreignKey: "userId", as: "user" });

module.exports = {
  sequelize,
  User,
  Program,
  Course,
  Prerequisite,
  UserProgram,
  Schedule,
  Approval,
  Notification,
};
