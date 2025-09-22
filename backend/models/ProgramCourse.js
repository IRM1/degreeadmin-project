const { DataTypes } = require("sequelize");
const { sequelize } = require("../utils/database");

const ProgramCourse = sequelize.define(
  "ProgramCourse",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    programId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "programs",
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
    isRequired: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    tableName: "program_courses",
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ["programId", "courseId"],
      },
    ],
  }
);

module.exports = ProgramCourse;
