# DegreeAdmin Project

**Web-based Academic Planning System with Multi-User Workflows**

A comprehensive degree planning platform supporting dual majors, minors, prerequisite tracking, and co-op integration with role-based access for students, faculty, and administrators.

## Project Overview

DegreeAdmin enables students to plan academic pathways with multiple majors and minors while providing faculty oversight through approval workflows and administrative tools for system management. The system validates prerequisites, analyzes graduation timelines, and integrates co-op semester planning.

## Team Members
- Lead Person 1 (Moses): Database, Authentication, Business Logic, Core APIs
- Person 2 (Michael): API Implementation, Faculty/Admin Workflows, Integration Testing
- Person 3 (Muhammad): Weekly Reports, User Testing, Demo Preparation, Data Validation
- Person 4 (Kiran): Documentation, Presentation Materials, Course Data Entry, Research Support

### Core Requirements
- **Academic Programs**: 2 majors (BSCS, BSITC) + 2 minors (BA, MTH)
- **User Types**: Students (5), Faculty (3), Administrators (2)
- **Authentication**: 8-character usernames, 12-character complex passwords
- **Features**: Prerequisite validation, co-op impact analysis, approval workflows

## Current System Status

### Implemented Features
- **Authentication System**: JWT-based with role-based access control
- **Student Portal**: Program selection, course planning, schedule building
- **Database Foundation**: 56 courses with prerequisite relationships
- **Frontend Interface**: React-based dashboards for all user types
- **Course Management**: Search, filtering, and prerequisite validation

### In Development
- **API Endpoints**: Student/faculty/admin backend services
- **Approval Workflows**: Faculty oversight and program change approvals
- **Notification System**: Real-time updates for approval status

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Installation

```bash
# Clone repository
git clone <repository-url>
cd DegreeAdmin2

# Backend setup
cd backend
npm install
npm start

# Frontend setup (new terminal)
cd frontend
npm install
npm start
```

### Database Setup

```bash
# From backend directory
node syncDatabase.js
node database/seeds/seedDatabase.js
```

### Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001

## Test Accounts

### Students
- `mydegree` / `TempPass123!` - BSCS major
- `planacad` / `TempPass123!` - BSITC major, BA minor
- `schdlman` / `TempPass123!` - BSCS major, BA + MTH minors

### Faculty
- `facultad` / `FacPass123!@` - Dr. Alice Anderson
- `advising` / `FacPass123!@` - Dr. Bob Baker

### Administrators
- `mainsyst` / `AdminPass1!@` - System Administrator

## Architecture

### Backend Stack
- **Framework**: Express.js with Node.js
- **Database**: PostgreSQL with Sequelize ORM
- **Authentication**: JWT tokens with bcrypt
- **API**: RESTful endpoints with role-based middleware

### Frontend Stack
- **Framework**: React 18 with hooks
- **Routing**: React Router with protected routes
- **State Management**: Context API
- **HTTP Client**: Axios with interceptors

### Database Schema
- 8 normalized tables with foreign key constraints
- Optimized indexing for academic queries
- Complete prerequisite relationship mapping

## API Endpoints

### Authentication
```
POST /api/auth/login     - User authentication
GET  /api/auth/verify    - Token validation
GET  /api/auth/me        - Current user profile
POST /api/auth/logout    - User logout
```

### Student Features (In Development)
```
GET  /api/student/profile        - Student information
GET  /api/student/programs       - Current enrollments
POST /api/student/programs/request - Program additions
GET  /api/courses               - Course catalog
```

## Development Guidelines

### Team Roles
- **Person 1 (Lead)**: Database, authentication, business logic
- **Person 2 (Michael)**: API implementation, integration testing
- **Person 3 (Muhammad)**: Testing, reporting, quality assurance
- **Person 4 (Kiran)**: Documentation, presentation materials

### Git Workflow
```bash
# Daily workflow
git pull origin main
# Make changes
git add .
git commit -m "descriptive message"
git push origin main
```

### Testing
```bash
# Backend tests
cd backend
npm test

# Authentication testing
node utils/testAuth.js
```

## Academic Data

The system includes real Wright State University course data:
- **BSCS Major**: 14 computer science courses
- **BSITC Major**: 16 information technology courses  
- **BA Minor**: 18 business analytics courses
- **MTH Minor**: 8 mathematics courses

All courses include prerequisite relationships and semester availability patterns.

## Project Timeline

- **Week 1-3**: Database foundation and authentication
- **Week 4-5**: Frontend development and integration
- **Week 6-7**: API development and testing
- **Week 8**: Mid-semester demonstration
- **Week 16**: Final project delivery

## Contributing

### Setup for Development
1. Ensure PostgreSQL is running
2. Follow installation steps above
3. Check `backend/utils/testConnection.js` for database connectivity
4. Use provided test accounts for authentication testing

### Code Standards
- Use consistent naming conventions
- Include comprehensive error handling
- Document complex business logic
- Test authentication flows before committing

## Documentation

- **Software Requirements Specification**: Complete system requirements
- **Software Test Plan**: Testing procedures and validation
- **User Manuals**: Role-specific usage instructions
- **API Documentation**: Endpoint specifications and examples

## License

Academic project for software engineering coursework.

## Contact

Team members available for coordination and integration support.