const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Prerequisite = sequelize.define(
  "Prerequisite",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    courseId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "courses",
        key: "id",
      },
    },
    prerequisiteId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "courses",
        key: "id",
      },
    },
    minimumGrade: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "D",
      validate: {
        isIn: [["D", "C", "B", "A"]],
      },
    },
  },
  {
    tableName: "prerequisites",
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ["courseId", "prerequisiteId"],
      },
    ],
  }
);

module.exports = Prerequisite;
