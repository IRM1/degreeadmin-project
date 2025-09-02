const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Schedule = sequelize.define(
  "Schedule",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    studentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
    courseId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "courses",
        key: "id",
      },
    },
    semester: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isIn: [["fall", "spring", "summer"]],
      },
    },

    year: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "planned",
      validate: {
        isIn: [["planned", "enrolled", "completed", "dropped"]],
      },
    },

    grade: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        isIn: [["A", "B", "C", "D", "F", "W", "I"]],
      },
    },
  },
  {
    tableName: "schedules",
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ["studentId", "courseId", "semester", "year"],
      },
    ],
  }
);

module.exports = Schedule;
