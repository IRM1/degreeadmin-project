const { DataTypes } = require("sequelize");
const { sequelize } = require("../utils/database");

const Program = sequelize.define(
  "Program",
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
    type: {
      type: DataTypes.ENUM("major", "minor"),
      allowNull: false,
    },
    totalCredits: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: "programs",
    timestamps: true,
  }
);

module.exports = Program;
