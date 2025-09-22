const { DataTypes } = require("sequelize");
const { sequelize } = require("../utils/database");

const UserProgram = sequelize.define(
  "UserProgram",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
    programId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "programs",
        key: "id",
      },
    },
    status: {
      type: DataTypes.ENUM("active", "completed", "dropped"),
      allowNull: false,
      defaultValue: "active",
    },
    enrollmentDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "user_programs",
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ["userId", "programId"],
      },
    ],
  }
);

module.exports = UserProgram;
