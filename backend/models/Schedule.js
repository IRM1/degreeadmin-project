const { DataTypes } = require("sequelize");
const { sequelize } = require("../utils/database");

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
      type: DataTypes.ENUM("fall", "spring", "summer"),
      allowNull: false,
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("planned", "enrolled", "completed", "dropped"),
      allowNull: false,
      defaultValue: "planned",
    },
    grade: {
      type: DataTypes.STRING(2),
      allowNull: true,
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
