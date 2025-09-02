const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    username: {
      type: DataTypes.STRING(8),
      allowNull: false,
      unique: true,
      validate: {
        len: [8, 8],
        isLowercase: true,
        isAlpha: true,
      },
    },
    password: {
      type: DataTypes.STRING(12),
      allowNull: false,
      validate: {
        len: [12, 12],
        isValidPassword(value) {
          const hasUpper = /[A-Z]/.test(value);
          const hasLower = /[a-z]/.test(value);
          const hasNumber = /\d/.test(value);
          const hasSymbol = /[^A-Za-z0-9]/.test(value);

          if (!hasUpper || !hasLower || !hasNumber || !hasSymbol) {
            throw new Error(
              "Password must contain at least 1 uppercase, 1 lowercase, 1 numeric, and 1 symbol character"
            );
          }
        },
      },
    },
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isIn: [["student", "faculty", "admin"]],
      },
    },
    firstName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    advisorId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: "users",
        key: "id",
      },
    },
  },
  {
    tableName: "users",
    timestamps: true,
  }
);

module.exports = User;
