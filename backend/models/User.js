const { DataTypes } = require("sequelize");
const { sequelize } = require("../utils/database");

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
      },
    },
    role: {
      type: DataTypes.ENUM("student", "faculty", "admin"),
      allowNull: false,
    },
    firstName: {
      type: DataTypes.STRING,
      allowNull: false,
      field: "firstName",
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: false,
      field: "lastName",
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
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
      field: "advisorId",
    },
  },
  {
    tableName: "users",
    timestamps: true,
    createdAt: "createdAt",
    updatedAt: "updatedAt",
  }
);

// Define associations
User.belongsTo(User, {
  as: "advisor",
  foreignKey: "advisorId",
  constraints: false,
});

User.hasMany(User, {
  as: "advisees",
  foreignKey: "advisorId",
  constraints: false,
});

// Instance methods
User.prototype.toJSON = function () {
  const values = Object.assign({}, this.get());
  // Don't include password in JSON responses
  delete values.password;
  return values;
};

// Class methods
User.findByUsername = function (username) {
  return this.findOne({ where: { username } });
};

User.findByRole = function (role) {
  return this.findAll({ where: { role } });
};

module.exports = User;
