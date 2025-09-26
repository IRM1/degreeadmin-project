/**
 * Co-op Request Model
 * Handles co-op semester requests, timeline impact analysis, and approval workflow
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CoopRequest = sequelize.define('CoopRequest', {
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
  requestedSemesters: {
    type: DataTypes.JSONB,
    allowNull: false,
    comment: 'Array of {semester: string, year: number, duration: string} objects'
  },
  coopType: {
    type: DataTypes.STRING(50),
    allowNull: false,
    defaultValue: 'industry',
    validate: {
      isIn: [['academic', 'industry', 'research', 'government']]
    }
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
  justification: {
    type: DataTypes.TEXT,
    allowNull: false,
    comment: 'Student rationale for co-op request'
  },
  careerGoals: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'How co-op aligns with career objectives'
  },
  academicImpact: {
    type: DataTypes.JSONB,
    allowNull: true,
    comment: 'Timeline impact analysis results'
  },
  prerequisites: {
    type: DataTypes.JSONB,
    allowNull: true,
    comment: 'Prerequisite validation results'
  },
  alternativeSchedule: {
    type: DataTypes.JSONB,
    allowNull: true,
    comment: 'Modified graduation plan with co-op terms'
  },
  status: {
    type: DataTypes.STRING(50),
    allowNull: false,
    defaultValue: 'draft',
    validate: {
      isIn: [['draft', 'submitted', 'under-review', 'approved', 'denied', 'withdrawn']]
    }
  },
  priority: {
    type: DataTypes.STRING(50),
    allowNull: false,
    defaultValue: 'medium',
    validate: {
      isIn: [['low', 'medium', 'high', 'urgent']]
    }
  },
  reviewerId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  reviewNotes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  approvedAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  submittedAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  dueDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  tableName: 'coop_requests',
  timestamps: true,
  indexes: [
    {
      fields: ['studentId']
    },
    {
      fields: ['status']
    },
    {
      fields: ['reviewerId']
    },
    {
      fields: ['submittedAt']
    }
  ]
});

module.exports = CoopRequest;