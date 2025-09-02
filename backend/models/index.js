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
User.belongsToMany(Program, { through: UserProgram, as: "programs" });
Program.belongsToMany(User, { through: UserProgram, as: "users" });

Course.belongsToMany(Course, {
  through: Prerequisite,
  as: "prerequisites",
  foreignKey: "courseId",
  otherKey: "prerequisiteId",
});

User.hasMany(Schedule, { foreignKey: "studentId" });
Schedule.belongsTo(User, { foreignKey: "studentId", as: "student" });
Schedule.belongsTo(Course, { foreignKey: "courseId" });

User.hasMany(Approval, { foreignKey: "studentId", as: "studentApprovals" });
User.hasMany(Approval, { foreignKey: "facultyId", as: "facultyApprovals" });
Approval.belongsTo(User, { foreignKey: "studentId", as: "student" });
Approval.belongsTo(User, { foreignKey: "facultyId", as: "faculty" });

User.hasMany(Notification, { foreignKey: "userId" });
Notification.belongsTo(User, { foreignKey: "userId" });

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
