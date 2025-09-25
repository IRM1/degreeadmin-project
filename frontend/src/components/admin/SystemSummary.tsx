import React from "react";
import "./SystemSummary.css";

const SystemSummary: React.FC = () => {
  const projectMetrics = {
    development: {
      totalWeeks: 8,
      totalHours: "140+ hours",
      linesOfCode: "15,000+",
      components: "50+",
      apiEndpoints: "25+",
    },
    architecture: {
      frontend: "React 18 + TypeScript",
      backend: "Node.js + Express",
      database: "PostgreSQL",
      authentication: "JWT",
      styling: "CSS Modules",
    },
    features: {
      userRoles: 3,
      databaseTables: 9,
      academicPrograms: 4,
      courses: 52,
      prerequisites: 14,
    },
  };

  const weeklyProgress = [
    {
      week: 1,
      title: "Database Foundation",
      achievements: [
        "PostgreSQL database design with 9 tables",
        "52 courses from Wright State catalog",
        "14 prerequisite relationships",
        "Complete data seeding with 10 user accounts",
      ],
    },
    {
      week: 2,
      title: "Backend Foundation",
      achievements: [
        "Express.js server with security middleware",
        "JWT authentication system",
        "Sequelize ORM with model associations",
        "Role-based access control",
      ],
    },
    {
      week: 3,
      title: "Student Backend APIs",
      achievements: [
        "12+ student API endpoints",
        "Prerequisites validation system",
        "Schedule management with conflict detection",
        "Graduation timeline calculator",
      ],
    },
    {
      week: 4,
      title: "Backend Development & Testing",
      achievements: [
        "Approval workflow engine",
        "Co-op timeline calculator",
        "Notification management system",
        "Comprehensive testing suite (90% security score)",
      ],
    },
    {
      week: 5,
      title: "Frontend Development",
      achievements: [
        "React TypeScript application",
        "Authentication components",
        "Role-based dashboards",
        "API integration layer",
      ],
    },
    {
      week: 6,
      title: "Complete Frontend Implementation",
      achievements: [
        "Student interface with 4 major components",
        "Program management and course catalog",
        "Schedule planner with conflict detection",
        "Graduation timeline visualization",
      ],
    },
    {
      week: 7,
      title: "Faculty Dashboard System",
      achievements: [
        "Advisee management interface",
        "Approval queue processing",
        "Schedule review and amendment tools",
        "Communication dashboard",
      ],
    },
    {
      week: 8,
      title: "Admin Dashboard & Testing",
      achievements: [
        "User management with CRUD operations",
        "Advisor assignment tools",
        "System administration interface",
        "Integration testing and demo preparation",
      ],
    },
  ];

  return (
    <div className="system-summary">
      <div className="summary-header">
        <h3>DegreeAdmin System Summary</h3>
        <p>Complete academic planning and management system</p>
      </div>

      <div className="metrics-overview">
        <div className="metrics-grid">
          <div className="metric-section">
            <h4>Development Metrics</h4>
            <div className="metric-list">
              <div className="metric-item">
                <span className="metric-label">Total Development Time:</span>
                <span className="metric-value">
                  {projectMetrics.development.totalHours}
                </span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Development Period:</span>
                <span className="metric-value">
                  {projectMetrics.development.totalWeeks} weeks
                </span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Lines of Code:</span>
                <span className="metric-value">
                  {projectMetrics.development.linesOfCode}
                </span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Components Built:</span>
                <span className="metric-value">
                  {projectMetrics.development.components}
                </span>
              </div>
              <div className="metric-item">
                <span className="metric-label">API Endpoints:</span>
                <span className="metric-value">
                  {projectMetrics.development.apiEndpoints}
                </span>
              </div>
            </div>
          </div>

          <div className="metric-section">
            <h4>Technical Architecture</h4>
            <div className="metric-list">
              <div className="metric-item">
                <span className="metric-label">Frontend:</span>
                <span className="metric-value">
                  {projectMetrics.architecture.frontend}
                </span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Backend:</span>
                <span className="metric-value">
                  {projectMetrics.architecture.backend}
                </span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Database:</span>
                <span className="metric-value">
                  {projectMetrics.architecture.database}
                </span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Authentication:</span>
                <span className="metric-value">
                  {projectMetrics.architecture.authentication}
                </span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Styling:</span>
                <span className="metric-value">
                  {projectMetrics.architecture.styling}
                </span>
              </div>
            </div>
          </div>

          <div className="metric-section">
            <h4>System Capabilities</h4>
            <div className="metric-list">
              <div className="metric-item">
                <span className="metric-label">User Roles:</span>
                <span className="metric-value">
                  {projectMetrics.features.userRoles} (Student, Faculty, Admin)
                </span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Database Tables:</span>
                <span className="metric-value">
                  {projectMetrics.features.databaseTables}
                </span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Academic Programs:</span>
                <span className="metric-value">
                  {projectMetrics.features.academicPrograms} (2 majors, 2
                  minors)
                </span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Course Catalog:</span>
                <span className="metric-value">
                  {projectMetrics.features.courses} courses
                </span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Prerequisites:</span>
                <span className="metric-value">
                  {projectMetrics.features.prerequisites} relationships
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="development-timeline">
        <h4>8-Week Development Timeline</h4>
        <div className="timeline-grid">
          {weeklyProgress.map((week) => (
            <div key={week.week} className="timeline-item">
              <div className="week-header">
                <div className="week-number">Week {week.week}</div>
                <div className="week-title">{week.title}</div>
              </div>
              <div className="week-achievements">
                {week.achievements.map((achievement, index) => (
                  <div key={index} className="achievement-item">
                    {achievement}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="production-readiness">
        <h4>Production Readiness Assessment</h4>
        <div className="readiness-grid">
          <div className="readiness-category">
            <h5>Security & Authentication</h5>
            <div className="status-indicator ready">Production Ready</div>
            <ul>
              <li>JWT-based authentication</li>
              <li>Role-based access control</li>
              <li>Input validation and sanitization</li>
              <li>SQL injection prevention</li>
            </ul>
          </div>

          <div className="readiness-category">
            <h5>Data Integrity & Validation</h5>
            <div className="status-indicator ready">Production Ready</div>
            <ul>
              <li>Foreign key constraints</li>
              <li>Business rule enforcement</li>
              <li>Transaction-based operations</li>
              <li>Comprehensive error handling</li>
            </ul>
          </div>

          <div className="readiness-category">
            <h5>User Experience</h5>
            <div className="status-indicator ready">Production Ready</div>
            <ul>
              <li>Responsive design</li>
              <li>Intuitive navigation</li>
              <li>Real-time validation</li>
              <li>Comprehensive error messages</li>
            </ul>
          </div>

          <div className="readiness-category">
            <h5>System Administration</h5>
            <div className="status-indicator ready">Production Ready</div>
            <ul>
              <li>Complete admin interface</li>
              <li>System health monitoring</li>
              <li>User activity tracking</li>
              <li>Integration testing suite</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemSummary;
