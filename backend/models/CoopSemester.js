/**
 * Co-op Semester Model
 * Tracks individual co-op semester terms for approved requests
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CoopSemester = sequelize.define('CoopSemester', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  studentId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  coopRequestId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'coop_requests',
      key: 'id',
    },
  },
  semester: {
    type: DataTypes.STRING(50),
    allowNull: false,
    validate: {
      isIn: [['fall', 'spring', 'summer']]
    }
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  duration: {
    type: DataTypes.STRING(50),
    allowNull: false,
    defaultValue: 'full',
    validate: {
      isIn: [['full', 'part-time', 'summer-only']]
    }
  },
  companyName: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  position: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  location: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  supervisor: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  supervisorEmail: {
    type: DataTypes.STRING(255),
    allowNull: true,
    validate: {
      isEmail: true
    }
  },
  credits: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Academic credits earned for co-op'
  },
  grade: {
    type: DataTypes.STRING(10),
    allowNull: true,
    validate: {
      isIn: [['A', 'B', 'C', 'D', 'F', 'P', 'NP', 'I', 'W']]
    }
  },
  status: {
    type: DataTypes.STRING(50),
    allowNull: false,
    defaultValue: 'planned',
    validate: {
      isIn: [['planned', 'active', 'completed', 'cancelled']]
    }
  },
  startDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  endDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  evaluationSubmitted: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
  finalReport: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Student final co-op experience report'
  },
}, {
  tableName: 'coop_semesters',
  timestamps: true,
  indexes: [
    {
      fields: ['studentId']
    },
    {
      fields: ['coopRequestId']
    },
    {
      fields: ['semester', 'year']
    },
    {
      fields: ['status']
    },
    {
      unique: true,
      fields: ['studentId', 'semester', 'year'],
      name: 'unique_student_semester_year'
    }
  ]
});

module.exports = CoopSemester;