const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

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
      type: DataTypes.ENUM("pending", "approved", "denied"),
      allowNull: false,
      defaultValue: "pending",
    },
    enrollmentDate: {
      type: DataTypes.DATE,
      allowNull: true,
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
