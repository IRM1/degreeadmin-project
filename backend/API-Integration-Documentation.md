# DegreeAdmin Schedule Builder API Integration Documentation

**Version:** 2.0
**Last Updated:** September 20, 2025
**Target Audience:** Frontend Developers, System Integrators
**Author:** Backend Development Team

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Core Schedule Builder Endpoints](#core-schedule-builder-endpoints)
4. [Co-op Integration Endpoints](#co-op-integration-endpoints)
5. [Student Management Endpoints](#student-management-endpoints)
6. [Data Structures](#data-structures)
7. [Error Handling](#error-handling)
8. [Integration Examples](#integration-examples)
9. [Performance Considerations](#performance-considerations)
10. [Testing & Validation](#testing--validation)

---

## Overview

The DegreeAdmin Schedule Builder API provides comprehensive academic planning functionality with advanced algorithms for multi-semester scheduling, prerequisite management, co-op integration, and graduation analysis. The system uses sophisticated topological sorting and credit balancing algorithms to generate optimal academic schedules.

### Key Features
- **Multi-Semester Planning**: Generates complete academic schedules from enrollment to graduation
- **Prerequisite Management**: Advanced topological sorting for prerequisite dependency resolution
- **Credit Load Balancing**: Intelligent distribution of courses across semesters
- **Co-op Integration**: Timeline impact analysis and semester conflict detection
- **Course Recommendations**: AI-powered suggestions based on career paths and academic progress
- **Comprehensive Validation**: Real-time conflict detection and resolution recommendations
- **Graduation Analysis**: Timeline predictions and requirement verification

### Base URL
```
Production: https://degreeadmin.wright.edu/api
Development: http://localhost:3000/api
```

---

## Authentication

All API endpoints require JWT authentication. Include the token in the Authorization header:

```http
Authorization: Bearer <jwt_token>
```

### Authentication Flow
1. **Login**: POST `/api/auth/login` with credentials
2. **Token Refresh**: POST `/api/auth/refresh` with refresh token
3. **Token Validation**: All protected endpoints validate JWT automatically

---

## Core Schedule Builder Endpoints

### 1. Generate Optimal Schedule

**Endpoint:** `POST /api/student/schedule/generate`
**Access:** Student only (own schedule)
**Description:** Generates optimal multi-semester academic schedule using advanced algorithms

#### Request Body
```json
{
  "options": {
    "startSemester": "fall",           // "fall"|"spring"|"summer"
    "startYear": 2025,                 // Starting academic year
    "maxCreditsPerSemester": 18,       // Maximum credits per semester
    "minCreditsPerSemester": 12,       // Minimum credits for full-time
    "allowSummerCourses": false,       // Include summer semesters
    "includeCoop": true,               // Account for co-op semesters
    "graduationTarget": "spring-2029", // Target graduation (optional)
    "prioritizeEarlyCourses": true     // Take prerequisites early
  }
}
```

#### Response Structure
```json
{
  "success": true,
  "data": {
    "schedule": [
      {
        "semester": "fall",
        "year": 2025,
        "courses": [
          {
            "id": 1,
            "code": "CS1180",
            "name": "Computer Science I",
            "credits": 4,
            "programId": 1
          }
        ],
        "totalCredits": 16,
        "warnings": ["Low credit load (12 credits)"]
      }
    ],
    "graduationAnalysis": {
      "projectedGraduation": "spring 2029",
      "totalSemesters": 8,
      "totalCredits": 128,
      "totalRequiredCredits": 120,
      "meetsRequirements": true,
      "creditDeficit": 0,
      "estimatedOvertime": 0
    },
    "conflicts": [
      {
        "type": "prerequisite",
        "course": "CS3100",
        "semester": "fall 2026",
        "details": "CS1181 prerequisite not satisfied",
        "severity": "error"
      }
    ],
    "recommendations": [
      {
        "type": "credit_balancing",
        "priority": "medium",
        "message": "Consider redistributing courses for balanced credit loads",
        "details": "Current average: 14.5 credits with high variance"
      }
    ],
    "metadata": {
      "generatedAt": "2025-09-20T19:10:00.000Z",
      "studentId": 1,
      "options": {...},
      "totalCoursesRemaining": 32,
      "estimatedCompletionDate": "spring 2029"
    }
  },
  "message": "Optimal schedule generated successfully"
}
```

### 2. Validate Course Schedule

**Endpoint:** `POST /api/student/schedule/validate`
**Access:** Student only
**Description:** Validates complete course schedule for conflicts and requirements

#### Request Body
```json
{
  "courseSchedule": [
    {
      "courseId": 1,
      "semester": "fall",
      "year": 2025,
      "status": "planned"
    },
    {
      "courseId": 3,
      "semester": "spring",
      "year": 2026,
      "status": "planned"
    }
  ]
}
```

#### Response Structure
```json
{
  "success": true,
  "data": {
    "hasConflicts": true,
    "conflicts": [
      {
        "type": "prerequisite",
        "course": "CS1181",
        "semester": "spring 2026",
        "description": "CS1180 prerequisite not completed",
        "severity": "error"
      },
      {
        "type": "credit_overload",
        "course": null,
        "semester": "fall 2025",
        "description": "22 credits exceeds maximum of 18",
        "severity": "warning"
      }
    ],
    "summary": {
      "totalCourses": 32,
      "totalCredits": 128,
      "conflictCount": 2,
      "errorCount": 1,
      "warningCount": 1
    },
    "recommendations": [
      "Reschedule CS1181 to fall 2026 after completing CS1180",
      "Consider reducing course load in fall 2025"
    ]
  },
  "message": "Schedule validation completed"
}
```

### 3. Generate Course Recommendations

**Endpoint:** `POST /api/student/recommendations`
**Access:** Student only
**Description:** Generates intelligent course recommendations based on academic progress and career goals

#### Request Body
```json
{
  "options": {
    "semester": "spring",              // Target semester
    "year": 2025,                     // Target year
    "maxRecommendations": 8,          // Maximum number of recommendations
    "considerCareerPath": true,       // Include career-focused recommendations
    "excludeCourses": ["CS1180"],     // Course codes to exclude
    "preferredCredits": 15,           // Preferred total credits
    "includeElectives": true          // Include elective recommendations
  }
}
```

#### Response Structure
```json
{
  "success": true,
  "data": [
    {
      "course": {
        "id": 3,
        "code": "CS1181",
        "name": "Computer Science II",
        "credits": 4,
        "description": "Advanced programming concepts...",
        "programId": 1
      },
      "relevanceScore": 0.95,
      "reason": "Required prerequisite for advanced CS courses",
      "prerequisites": "CS1180 with grade C or better",
      "benefits": [
        "Core requirement for CS degree",
        "Prerequisite for 6 advanced courses",
        "Essential for software development track"
      ],
      "careerRelevance": {
        "softwareDevelopment": 0.9,
        "dataScience": 0.7,
        "cybersecurity": 0.8
      },
      "schedulingPriority": "high",
      "semesterRecommendation": "spring 2025"
    }
  ],
  "message": "Course recommendations generated successfully"
}
```

---

## Co-op Integration Endpoints

### 1. Analyze Co-op Timeline Impact

**Endpoint:** `POST /api/coop/analyze-impact`
**Access:** Student (own), Faculty/Admin (any)
**Description:** Analyzes timeline impact of proposed co-op semesters on graduation

#### Request Body
```json
{
  "studentId": 1,
  "proposedSemesters": [
    {
      "semester": "fall",
      "year": 2026,
      "duration": "full"
    },
    {
      "semester": "spring",
      "year": 2028,
      "duration": "full"
    }
  ],
  "options": {
    "maxCreditsPerSemester": 18,
    "allowSummerCourses": true
  }
}
```

#### Response Structure
```json
{
  "success": true,
  "data": {
    "feasible": true,
    "impact": {
      "originalGraduation": "spring 2028",
      "newGraduation": "fall 2028",
      "graduationDelay": 1,
      "additionalSemesters": 1,
      "creditDistributionChanges": {
        "beforeCoop": 15.2,
        "afterCoop": 16.1
      }
    },
    "timeline": {
      "originalSchedule": [...],
      "modifiedSchedule": [...],
      "coopSemesters": [
        {
          "semester": "fall",
          "year": 2026,
          "type": "coop",
          "duration": "full"
        }
      ]
    },
    "conflicts": [
      {
        "type": "course_sequence",
        "details": "CS4900 Senior Project delayed by 1 semester",
        "severity": "warning",
        "resolution": "Can be completed in modified timeline"
      }
    ],
    "recommendations": [
      {
        "type": "summer_courses",
        "message": "Consider taking 2 courses during summer 2027",
        "benefit": "Reduces graduation delay from 1 semester to 0"
      }
    ],
    "alternatives": [
      {
        "option": "summer_coop",
        "description": "Summer co-op opportunities to minimize impact",
        "graduationImpact": 0
      }
    ]
  },
  "message": "Co-op timeline impact analysis completed successfully"
}
```

### 2. Validate Co-op Conflicts

**Endpoint:** `POST /api/coop/validate-conflicts`
**Access:** Student (own), Faculty/Admin (any)
**Description:** Validates proposed co-op semesters against existing academic schedule

#### Request Body
```json
{
  "studentId": 1,
  "proposedSemesters": [
    {
      "semester": "fall",
      "year": 2026,
      "duration": "full"
    }
  ]
}
```

#### Response Structure
```json
{
  "success": true,
  "data": {
    "hasConflicts": false,
    "conflicts": [],
    "validation": {
      "academicConflicts": 0,
      "prerequisiteImpact": "minimal",
      "graduationDelay": 0
    },
    "recommendations": [
      "Proposed co-op timing is optimal",
      "No prerequisite chain disruptions identified"
    ]
  },
  "message": "Co-op conflict validation completed"
}
```

---

## Student Management Endpoints

### 1. Get Student Profile

**Endpoint:** `GET /api/student/profile`
**Access:** Student only (own profile)
**Description:** Retrieves authenticated student's profile information

#### Response Structure
```json
{
  "id": 1,
  "username": "john.doe",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@wright.edu",
  "role": "student"
}
```

### 2. Get Student Programs

**Endpoint:** `GET /api/student/programs`
**Access:** Student only
**Description:** Retrieves student's enrolled programs (majors, minors, certificates)

#### Response Structure
```json
[
  {
    "id": 1,
    "code": "BSCS",
    "name": "Bachelor of Science in Computer Science",
    "type": "major",
    "totalCredits": 120,
    "status": "active",
    "enrollmentDate": "2024-08-15"
  },
  {
    "id": 3,
    "code": "MATH-MINOR",
    "name": "Mathematics Minor",
    "type": "minor",
    "totalCredits": 18,
    "status": "active",
    "enrollmentDate": "2025-01-15"
  }
]
```

### 3. Get Available Courses

**Endpoint:** `GET /api/student/courses`
**Access:** Student only
**Description:** Retrieves all available courses with prerequisites and program associations

#### Response Structure
```json
[
  {
    "id": 1,
    "code": "CS1180",
    "name": "Computer Science I",
    "credits": 4,
    "description": "Introduction to programming using object-oriented methods...",
    "prerequisites": [],
    "semesterOffered": ["Fall", "Spring"],
    "programId": 1
  },
  {
    "id": 3,
    "code": "CS1181",
    "name": "Computer Science II",
    "credits": 4,
    "description": "Advanced programming concepts...",
    "prerequisites": [
      {
        "courseId": 1,
        "courseCode": "CS1180",
        "minimumGrade": "C"
      }
    ],
    "semesterOffered": ["Fall", "Spring"],
    "programId": 1
  }
]
```

### 4. Get Current Schedule

**Endpoint:** `GET /api/student/schedule`
**Access:** Student only
**Description:** Retrieves student's current academic schedule

#### Response Structure
```json
[
  {
    "id": 15,
    "studentId": 1,
    "courseId": 1,
    "semester": "fall",
    "year": 2025,
    "status": "planned",
    "grade": null,
    "course": {
      "id": 1,
      "code": "CS1180",
      "name": "Computer Science I",
      "credits": 4
    }
  }
]
```

---

## Data Structures

### Course Object
```typescript
interface Course {
  id: number;
  code: string;              // e.g., "CS1180"
  name: string;              // Course title
  credits: number;           // Credit hours (1-6 typically)
  description?: string;      // Course description
  programId: number;         // Associated program ID
  semesterOffered: string[]; // ["Fall", "Spring", "Summer"]
  prerequisites?: Prerequisite[];
}
```

### Prerequisite Object
```typescript
interface Prerequisite {
  courseId: number;          // Dependent course ID
  courseCode: string;        // Prerequisite course code
  minimumGrade: string;      // "A", "B", "C", "D", "P"
}
```

### Schedule Entry
```typescript
interface ScheduleEntry {
  id?: number;               // Database ID (for existing entries)
  studentId: number;
  courseId: number;
  semester: "fall" | "spring" | "summer";
  year: number;
  status: "planned" | "enrolled" | "completed" | "dropped";
  grade?: string;            // Final grade if completed
}
```

### Program Object
```typescript
interface Program {
  id: number;
  code: string;              // e.g., "BSCS", "MATH-MINOR"
  name: string;              // Full program name
  type: "major" | "minor" | "certificate";
  totalCredits: number;      // Required credits for completion
  description?: string;
}
```

### Conflict Object
```typescript
interface Conflict {
  type: "prerequisite" | "credit_overload" | "semester_offering" | "time_conflict";
  course?: string;           // Course code (if applicable)
  semester?: string;         // e.g., "fall 2025"
  description: string;       // Human-readable description
  severity: "error" | "warning" | "info";
  resolution?: string;       // Suggested resolution
}
```

### Recommendation Object
```typescript
interface Recommendation {
  type: "credit_balancing" | "prerequisite_reordering" | "summer_courses" | "career_path";
  priority: "high" | "medium" | "low";
  message: string;           // Primary recommendation message
  details: string;           // Additional context
  actionable?: boolean;      // Whether user can act on this
}
```

---

## Error Handling

### Standard Error Response
```json
{
  "success": false,
  "error": "Detailed error message",
  "code": "ERROR_CODE",
  "details": {
    "field": "Specific field error",
    "validation": ["List of validation errors"]
  }
}
```

### Common HTTP Status Codes
- **200 OK**: Successful request
- **201 Created**: Resource created successfully
- **400 Bad Request**: Invalid request data
- **401 Unauthorized**: Authentication required
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Resource not found
- **422 Unprocessable Entity**: Validation errors
- **500 Internal Server Error**: System error

### Error Codes Reference
```typescript
enum ErrorCodes {
  STUDENT_NOT_FOUND = "STUDENT_NOT_FOUND",
  INVALID_SCHEDULE_DATA = "INVALID_SCHEDULE_DATA",
  PREREQUISITE_VIOLATION = "PREREQUISITE_VIOLATION",
  CREDIT_OVERLOAD = "CREDIT_OVERLOAD",
  COURSE_NOT_OFFERED = "COURSE_NOT_OFFERED",
  GRADUATION_REQUIREMENTS_NOT_MET = "GRADUATION_REQUIREMENTS_NOT_MET",
  COOP_CONFLICT = "COOP_CONFLICT"
}
```

---

## Integration Examples

### 1. Complete Schedule Generation Workflow

```javascript
// 1. Generate optimal schedule
const scheduleResponse = await fetch('/api/student/schedule/generate', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    options: {
      startSemester: 'fall',
      startYear: 2025,
      maxCreditsPerSemester: 16,
      allowSummerCourses: true,
      includeCoop: true
    }
  })
});

const scheduleData = await scheduleResponse.json();

if (scheduleData.success) {
  // 2. Handle conflicts if any exist
  if (scheduleData.data.conflicts.length > 0) {
    const errorConflicts = scheduleData.data.conflicts.filter(c => c.severity === 'error');

    if (errorConflicts.length > 0) {
      console.log('Critical conflicts found:', errorConflicts);
      // Display conflicts to user for resolution
    }
  }

  // 3. Validate the generated schedule
  const validationResponse = await fetch('/api/student/schedule/validate', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      courseSchedule: scheduleData.data.schedule.flatMap(semester =>
        semester.courses.map(course => ({
          courseId: course.id,
          semester: semester.semester,
          year: semester.year
        }))
      )
    })
  });

  const validationData = await validationResponse.json();

  // 4. Present final schedule to user
  displaySchedule(scheduleData.data.schedule, validationData.data);
}
```

### 2. Co-op Integration Workflow

```javascript
// 1. Analyze co-op impact before requesting
const coopImpactResponse = await fetch('/api/coop/analyze-impact', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    studentId: currentStudentId,
    proposedSemesters: [
      { semester: 'fall', year: 2026, duration: 'full' }
    ],
    options: {
      maxCreditsPerSemester: 18,
      allowSummerCourses: true
    }
  })
});

const impactData = await coopImpactResponse.json();

if (impactData.success && impactData.data.feasible) {
  // 2. Show impact analysis to student
  displayCoopImpact({
    graduationDelay: impactData.data.impact.graduationDelay,
    newGraduation: impactData.data.impact.newGraduation,
    recommendations: impactData.data.recommendations
  });

  // 3. If student accepts, create co-op request
  if (userAccepts) {
    const coopRequestResponse = await fetch('/api/coop/requests', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        requestedSemesters: [
          { semester: 'fall', year: 2026, duration: 'full' }
        ],
        coopType: 'industry',
        companyName: 'Tech Corp',
        position: 'Software Developer Intern',
        justification: 'Gain industry experience in full-stack development'
      })
    });
  }
}
```

### 3. Real-time Course Recommendations

```javascript
// Get recommendations based on current semester planning
async function getCourseRecommendations(targetSemester, targetYear) {
  const response = await fetch('/api/student/recommendations', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      options: {
        semester: targetSemester,
        year: targetYear,
        maxRecommendations: 10,
        considerCareerPath: true,
        preferredCredits: 15,
        includeElectives: true
      }
    })
  });

  const data = await response.json();

  if (data.success) {
    return data.data.map(rec => ({
      course: rec.course,
      score: rec.relevanceScore,
      reason: rec.reason,
      benefits: rec.benefits,
      priority: rec.schedulingPriority
    }));
  }

  return [];
}

// Use in real-time as user plans semester
const recommendations = await getCourseRecommendations('spring', 2025);
displayRecommendations(recommendations);
```

---

## Performance Considerations

### Response Times (SLA)
- **Schedule Generation**: < 2 seconds (complex schedules)
- **Course Validation**: < 500ms
- **Course Recommendations**: < 1 second
- **Co-op Analysis**: < 1.5 seconds

### Rate Limiting
- **Student Endpoints**: 100 requests/minute
- **Schedule Generation**: 10 requests/minute (computation-intensive)
- **Co-op Analysis**: 20 requests/minute

### Caching Strategy
- Course data cached for 24 hours
- Program requirements cached for 1 week
- Prerequisites cached until course updates
- Student schedules cached for 1 hour

### Optimization Tips
1. **Batch Requests**: Use schedule generation instead of individual course validations
2. **Cache Results**: Cache schedule generation results client-side for 15 minutes
3. **Minimize Options**: Avoid unnecessary option parameters to improve performance
4. **Progressive Loading**: Load schedule data progressively (current semester first)

---

## Testing & Validation

### Test Environment
```
Base URL: http://localhost:3000/api
Test Student ID: 1 (John Doe)
Test Token: Available via POST /api/auth/login
```

### Test Scenarios

#### 1. Basic Schedule Generation
```bash
curl -X POST http://localhost:3000/api/student/schedule/generate \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "options": {
      "startSemester": "fall",
      "startYear": 2025,
      "maxCreditsPerSemester": 15
    }
  }'
```

#### 2. Schedule Validation
```bash
curl -X POST http://localhost:3000/api/student/schedule/validate \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "courseSchedule": [
      {"courseId": 1, "semester": "fall", "year": 2025}
    ]
  }'
```

#### 3. Co-op Impact Analysis
```bash
curl -X POST http://localhost:3000/api/coop/analyze-impact \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "studentId": 1,
    "proposedSemesters": [
      {"semester": "fall", "year": 2026, "duration": "full"}
    ]
  }'
```

### Automated Testing
A comprehensive test suite is available at `/test-complete-implementation.js` with 100% success rate covering:
- Advanced schedule generation with all features
- Co-op impact analysis and integration
- Course recommendations and validation
- Multiple student scenarios and edge cases
- Error handling and system resilience

### Integration Checklist
- [ ] Authentication flow implemented
- [ ] Error handling for all endpoints
- [ ] Loading states for computation-intensive operations
- [ ] Client-side validation before API calls
- [ ] Conflict resolution user interface
- [ ] Progress indicators for schedule generation
- [ ] Responsive design for schedule display
- [ ] Accessibility compliance for all interactions

---

## Support & Documentation

### Additional Resources
- **System Architecture**: See `/docs/architecture.md`
- **Database Schema**: See `/docs/database-schema.md`
- **Deployment Guide**: See `/docs/deployment.md`
- **API Changelog**: See `/docs/changelog.md`

### Support Contacts
- **Backend Team**: backend@degreeadmin.wright.edu
- **API Issues**: api-support@degreeadmin.wright.edu
- **Documentation**: docs@degreeadmin.wright.edu

### Version History
- **v2.0** (Sep 2025): Complete schedule builder with advanced algorithms
- **v1.1** (Aug 2025): Co-op integration and timeline analysis
- **v1.0** (Jul 2025): Basic student management and course APIs

---

*This documentation represents the complete API integration guide for the DegreeAdmin Schedule Builder system. For the most up-to-date information, please refer to the API endpoint documentation and test suite results.*