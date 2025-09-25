import React, { useState } from "react";
import "./DemoPreparation.css";

interface DemoScenario {
  id: string;
  title: string;
  description: string;
  steps: string[];
  userRole: "student" | "faculty" | "admin";
  duration: string;
  highlights: string[];
}

const DemoPreparation: React.FC = () => {
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null);

  const demoScenarios: DemoScenario[] = [
    {
      id: "complete-workflow",
      title: "Complete Academic Planning Workflow",
      description:
        "Demonstrate the full student-faculty-admin interaction cycle from initial enrollment to graduation planning",
      userRole: "admin",
      duration: "8-10 minutes",
      steps: [
        "Login as Admin (mainsyst/AdminPass1!@)",
        "Show system overview dashboard with health metrics",
        "Navigate to User Management - demonstrate user creation",
        "Create a new student account with validation",
        "Assign the student to a faculty advisor",
        "Switch to Student login (mydegree/TempPass123!)",
        "Navigate student dashboard - show program enrollment",
        "Add courses to schedule with prerequisite validation",
        "Submit a program change request (add minor)",
        "Check graduation timeline and progress",
        "Switch to Faculty login (facultad/FacPass123!@)",
        "Review advisee list and pending approvals",
        "Process the student's program change request",
        "Review student schedule and provide feedback",
        "Return to Admin to show approval workflow completion",
      ],
      highlights: [
        "Role-based authentication and authorization",
        "Real-time data updates across user types",
        "Complex business logic (prerequisites, graduation timeline)",
        "Complete approval workflow with notifications",
        "Comprehensive admin oversight capabilities",
      ],
    },
    {
      id: "student-experience",
      title: "Student Academic Planning Experience",
      description:
        "Focus on student-facing features and academic planning tools",
      userRole: "student",
      duration: "5-6 minutes",
      steps: [
        "Login as Student (planacad/TempPass124!)",
        "Dashboard overview - show current programs and progress",
        "Navigate to Program Management tab",
        "Browse available programs (majors/minors)",
        "Request to add a new minor with advisor approval",
        "Switch to Course Catalog tab",
        "Search and filter courses by program and semester",
        "View detailed course information with prerequisites",
        "Navigate to Schedule Planner tab",
        "Add courses for upcoming semesters",
        "Demonstrate conflict detection (credit overload)",
        "Show prerequisite warnings for advanced courses",
        "Navigate to Graduation Timeline",
        "Review progress toward degree completion",
        "Show estimated graduation date and requirements",
      ],
      highlights: [
        "Intuitive student interface design",
        "Smart course recommendation system",
        "Real-time conflict detection and warnings",
        "Visual progress tracking and timeline",
        "Comprehensive degree planning tools",
      ],
    },
    {
      id: "faculty-advising",
      title: "Faculty Advising and Oversight",
      description:
        "Showcase faculty tools for student advisement and academic oversight",
      userRole: "faculty",
      duration: "4-5 minutes",
      steps: [
        "Login as Faculty (facultad/FacPass123!@)",
        "Dashboard overview showing advisee summary",
        "Navigate to Advisee Profile tab",
        "Review individual student progress and programs",
        "Check academic standing and course completion",
        "Navigate to Approval Queue",
        "Review pending student requests",
        "Process a program change approval with comments",
        "Navigate to Schedule Review",
        "Analyze student schedule for conflicts",
        "Provide schedule amendments and recommendations",
        "Navigate to Co-op Management (if applicable)",
        "Review co-op requests and timeline impact",
        "Navigate to Communication Dashboard",
        "Send message to advisee using templates",
      ],
      highlights: [
        "Comprehensive advisee management",
        "Intelligent approval workflow system",
        "Advanced schedule analysis tools",
        "Effective student communication features",
        "Academic progress monitoring",
      ],
    },
    {
      id: "admin-management",
      title: "System Administration and Management",
      description: "Demonstrate complete system administration capabilities",
      userRole: "admin",
      duration: "6-7 minutes",
      steps: [
        "Login as Admin (mainsyst/AdminPass1!@)",
        "System tab - Health monitoring dashboard",
        "Show real-time system metrics and status",
        "Navigate to User Activity monitoring",
        "Filter and analyze user activities",
        "Navigate to Integration Testing",
        "Run comprehensive system tests",
        "Review test results and system health",
        "Navigate to User Management",
        "Demonstrate user CRUD operations",
        "Show role-based access controls",
        "Navigate to Assignment Management",
        "Review faculty-student assignments",
        "Modify advisor assignments",
        "Show capacity management",
        "Demonstrate system configuration options",
      ],
      highlights: [
        "Complete system oversight and monitoring",
        "Real-time health and performance metrics",
        "Comprehensive user management",
        "Automated testing and validation",
        "Professional administration interface",
      ],
    },
    {
      id: "technical-showcase",
      title: "Technical Architecture Demonstration",
      description: "Highlight technical implementation and system capabilities",
      userRole: "admin",
      duration: "3-4 minutes",
      steps: [
        "Open browser developer tools to show API calls",
        "Login and demonstrate JWT authentication",
        "Show real-time API requests in network tab",
        "Navigate between different user roles",
        "Demonstrate role-based route protection",
        "Show database integration and relationships",
        "Demonstrate error handling and validation",
        "Show responsive design on different screen sizes",
        "Highlight TypeScript implementation",
        "Show comprehensive testing coverage",
        "Demonstrate data consistency validation",
        "Show security features and access controls",
      ],
      highlights: [
        "Modern React TypeScript architecture",
        "Robust backend API with Node.js/Express",
        "PostgreSQL database with complex relationships",
        "JWT-based authentication and authorization",
        "Comprehensive error handling and validation",
        "Production-ready security implementation",
      ],
    },
  ];

  const testData = {
    users: [
      {
        username: "mydegree",
        password: "TempPass123!",
        role: "student",
        name: "Alice Johnson",
        programs: "1 major (BSCS)",
      },
      {
        username: "planacad",
        password: "TempPass124!",
        role: "student",
        name: "Bob Smith",
        programs: "1 major, 1 minor (BSCS + MTH)",
      },
      {
        username: "coursest",
        password: "TempPass126!",
        role: "student",
        name: "David Wilson",
        programs: "2 majors, 1 minor",
      },
      {
        username: "facultad",
        password: "FacPass123!@",
        role: "faculty",
        name: "Dr. John Anderson",
        advisees: "3 students",
      },
      {
        username: "advising",
        password: "FacPass124!@",
        role: "faculty",
        name: "Dr. Sarah Miller",
        advisees: "2 students",
      },
      {
        username: "mainsyst",
        password: "AdminPass1!@",
        role: "admin",
        name: "Lisa Thompson",
        permissions: "Full system access",
      },
    ],
    programs: [
      {
        code: "BSCS",
        name: "Computer Science",
        type: "Major",
        credits: "120 credits",
        courses: "14 courses",
      },
      {
        code: "BSITC",
        name: "Information Technology and Cybersecurity",
        type: "Major",
        credits: "120 credits",
        courses: "16 courses",
      },
      {
        code: "MTH",
        name: "Mathematics",
        type: "Minor",
        credits: "18 credits",
        courses: "8 courses",
      },
      {
        code: "BA",
        name: "Business Analytics",
        type: "Minor",
        credits: "18 credits",
        courses: "18 courses",
      },
    ],
    systemStats: [
      {
        metric: "Total Users",
        value: "11 accounts",
        detail: "5 students, 3 faculty, 2 admins",
      },
      {
        metric: "Academic Programs",
        value: "4 programs",
        detail: "2 majors, 2 minors",
      },
      {
        metric: "Course Catalog",
        value: "52 courses",
        detail: "14 prerequisite relationships",
      },
      {
        metric: "System Health",
        value: "100% operational",
        detail: "All services running",
      },
    ],
  };

  const selectedDemo = demoScenarios.find((s) => s.id === selectedScenario);

  return (
    <div className="demo-preparation">
      <div className="demo-header">
        <h3>Demo Preparation & Scenarios</h3>
        <p>Comprehensive demonstration scenarios for the DegreeAdmin system</p>
      </div>

      <div className="demo-content">
        <div className="scenarios-sidebar">
          <h4>Demo Scenarios</h4>
          <div className="scenario-list">
            {demoScenarios.map((scenario) => (
              <div
                key={scenario.id}
                className={`scenario-card ${
                  selectedScenario === scenario.id ? "selected" : ""
                }`}
                onClick={() => setSelectedScenario(scenario.id)}
              >
                <div className="scenario-title">{scenario.title}</div>
                <div className="scenario-meta">
                  <span className="scenario-duration">{scenario.duration}</span>
                  <span className={`scenario-role ${scenario.userRole}`}>
                    {scenario.userRole}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="scenario-details">
          {selectedDemo ? (
            <div className="selected-scenario">
              <div className="scenario-header">
                <h4>{selectedDemo.title}</h4>
                <div className="scenario-badges">
                  <span className="duration-badge">
                    {selectedDemo.duration}
                  </span>
                  <span className={`role-badge ${selectedDemo.userRole}`}>
                    {selectedDemo.userRole.charAt(0).toUpperCase() +
                      selectedDemo.userRole.slice(1)}
                  </span>
                </div>
              </div>

              <div className="scenario-description">
                <p>{selectedDemo.description}</p>
              </div>

              <div className="demo-steps">
                <h5>Demonstration Steps</h5>
                <ol className="steps-list">
                  {selectedDemo.steps.map((step, index) => (
                    <li key={index} className="step-item">
                      {step}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="demo-highlights">
                <h5>Key Highlights</h5>
                <ul className="highlights-list">
                  {selectedDemo.highlights.map((highlight, index) => (
                    <li key={index} className="highlight-item">
                      {highlight}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="no-selection">
              <p>
                Select a demo scenario from the sidebar to view detailed steps
                and highlights
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="test-data-section">
        <h4>Test Data Reference</h4>

        <div className="data-grid">
          <div className="data-card">
            <h5>User Accounts</h5>
            <div className="data-table">
              {testData.users.map((user, index) => (
                <div key={index} className="data-row">
                  <div className="user-info">
                    <strong>{user.name}</strong>
                    <code>{user.username}</code>
                  </div>
                  <div className="user-details">
                    <span className={`role-indicator ${user.role}`}>
                      {user.role}
                    </span>
                    <span className="user-meta">
                      {user.programs || user.advisees || user.permissions}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="data-card">
            <h5>Academic Programs</h5>
            <div className="data-table">
              {testData.programs.map((program, index) => (
                <div key={index} className="data-row">
                  <div className="program-info">
                    <strong>{program.code}</strong>
                    <span>{program.name}</span>
                  </div>
                  <div className="program-details">
                    <span
                      className={`type-indicator ${program.type.toLowerCase()}`}
                    >
                      {program.type}
                    </span>
                    <span className="program-meta">{program.credits}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="data-card">
            <h5>System Statistics</h5>
            <div className="data-table">
              {testData.systemStats.map((stat, index) => (
                <div key={index} className="data-row">
                  <div className="stat-info">
                    <strong>{stat.metric}</strong>
                    <span>{stat.value}</span>
                  </div>
                  <div className="stat-details">
                    <span className="stat-detail">{stat.detail}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DemoPreparation;
