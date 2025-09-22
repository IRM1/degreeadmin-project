const { DataTypes } = require("sequelize");
const { sequelize } = require("../utils/database");

const Course = sequelize.define(
  "Course",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    code: {
      type: DataTypes.STRING(10),
      allowNull: false,
      unique: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    credits: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 3,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    semesterOffered: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: "both",
    },
  },
  {
    tableName: "courses",
    timestamps: true,
  }
);

module.exports = Course;
