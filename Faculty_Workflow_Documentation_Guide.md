# Faculty Workflow Documentation Guide

## Overall Faculty Role in DegreeAdmin System

Faculty members serve as **academic advisors** who oversee student academic planning and approve critical academic decisions. Here's the complete workflow structure:

## 1. Faculty System Architecture

```
                    FACULTY WORKFLOW SYSTEM
                           
Student ──────────┐
    │             │
    │ Creates     │ Reviews
    │ Requests    │ Requests
    │             │
    ▼             ▼
┌─────────────────────────────────────────────────────────────┐
│                APPROVAL WORKFLOW                            │
│                                                             │
│  Program Requests ──► Faculty Review ──► Approve/Deny       │
│  Co-op Requests   ──► Impact Analysis ──► Decision          │
│  Schedule Changes ──► Validation     ──► Amendments         │
│                                                             │
└─────────────────────────────────────────────────────────────┘
    │                         │                      │
    ▼                         ▼                      ▼
Notifications ────────► Database Update ────────► Student Alert
```

## 2. Core Faculty Capabilities Breakdown

### 2.1 Student Oversight Management

```
┌─── MY ADVISEES MANAGEMENT ─────┐
│                                │
│  Student 1 ──► View Profile    │
│             ──► Academic Plan  │
│             ──► Progress Track │
│                                │
│  Student 2 ──► Schedule Review │
│             ──► Grad Timeline  │
│             ──► Notes/Comments │
│                                │
│  Student 3 ──► Problem Areas   │
│             ──► Interventions  │
└────────────────────────────────┘
```

**Database Tables Used:**
- `users` (students with advisorId = facultyId)
- `user_programs` (student program enrollments)
- `schedules` (student course plans)

### 2.2 Approval Workflow System

```
                APPROVAL REQUEST LIFECYCLE
                
┌─ STUDENT ACTION ─┐      ┌─ FACULTY REVIEW ─┐      ┌─ SYSTEM UPDATE ─┐
│                  │      │                  │      │                 │
│ Submit Request   │ ────►│ Review Details   │ ────►│ Update Database │
│   - Program Add  │      │   - Check Impact │      │   - Change Status│
│   - Co-op Term   │      │   - Analyze Risk │      │   - Send Alerts │
│   - Schedule Mod │      │   - Make Decision│      │   - Log History │
│                  │      │                  │      │                 │
└──────────────────┘      └──────────────────┘      └─────────────────┘
         │                         │                         │
         ▼                         ▼                         ▼
    Pending Status          Faculty Decision            Student Notification
```

**Database Tables Used:**
- `approvals` (request tracking)
- `notifications` (alert system)
- `user_programs` (program changes)

### 2.3 Specific Faculty Workflow Types

#### Program Change Requests
```
Student Request ──► Faculty Assessment ──► Decision ──► Implementation

ASSESSMENT CRITERIA:
├── Academic Standing
├── Prerequisite Completion
├── Credit Requirements
├── Timeline Impact
└── Career Alignment
```

#### Co-op Request Reviews
```
Co-op Request ──► Timeline Analysis ──► Feasibility Check ──► Approval Decision

ANALYSIS COMPONENTS:
├── Graduation Impact (+1 semester delay?)
├── Prerequisite Disruption
├── Course Availability
├── Alternative Pathways
└── Professional Development Value
```

#### Schedule Amendments
```
Student Schedule ──► Faculty Review ──► Conflict Detection ──► Recommendations

REVIEW PROCESS:
├── Prerequisite Validation
├── Credit Load Assessment
├── Course Sequence Optimization
├── Graduation Timeline Check
└── Alternative Suggestions
```

## 3. Faculty Dashboard Workflow Map

```
                        FACULTY DASHBOARD STRUCTURE
                        
┌─────────────────┬─────────────────┬─────────────────┬─────────────────┐
│   MY ADVISEES   │ PENDING         │ FACULTY TOOLS   │ SYSTEM STATUS   │
│                 │ APPROVALS       │                 │                 │
├─ Student List   ├─ Program Req.   ├─ Schedule Rev.  ├─ Data Source    │
├─ Progress Track ├─ Co-op Req.     ├─ Approval Hist. ├─ User Type      │
├─ Risk Alerts    ├─ Schedule Mod.  ├─ Progress Rep.  ├─ Session Info   │
├─ Quick Actions  ├─ Bulk Actions   ├─ Meeting Notes  ├─ System Health  │
└─ Contact Info   └─ History View   └─ Bulk Approvals └─ Mock/Live Data │
```

## 4. Database Integration Points for Kiran

### Core Data Relationships
```sql
-- Faculty-Student Assignment
users (faculty) ──┐
                  │ advisorId
                  ▼
users (students) ──► user_programs ──► programs

-- Approval Workflow  
approvals {
    studentId ──► users(student)
    facultyId ──► users(faculty)
    type: 'program_add', 'coop_request', 'schedule_change'
    status: 'pending', 'approved', 'denied'
    requestData: JSON blob with details
}

-- Notification System
notifications {
    userId ──► users (student or faculty)
    type: 'approval_request', 'approval_decision'
    relatedId ──► approvals.id
}
```

## 5. Faculty User Stories for Documentation

### Primary User Stories
1. **As a faculty advisor**, I want to see all my assigned advisees so I can monitor their academic progress
2. **As a faculty member**, I want to review program change requests so I can approve appropriate academic modifications
3. **As an advisor**, I want to analyze co-op impact on graduation timelines so I can make informed approval decisions
4. **As faculty**, I want to provide schedule amendments so I can help students optimize their academic plans

### Secondary User Stories  
5. **As an advisor**, I want to track student progress over time so I can identify struggling students early
6. **As faculty**, I want to maintain meeting notes so I can document advisor-student interactions
7. **As an advisor**, I want to perform bulk approvals so I can efficiently process routine requests

## 6. UI Component Documentation Guide for Kiran

```
FACULTY INTERFACE COMPONENTS TO DOCUMENT:

AdviseeList Component
├── Student cards with program information
├── Progress indicators and risk alerts
├── Quick action buttons (contact, schedule meeting)
└── Filter/search functionality

ApprovalQueue Component  
├── Request type categorization
├── Priority sorting (urgent, routine)
├── Batch approval capabilities
└── Decision history tracking

ScheduleReview Component
├── Semester-by-semester layout
├── Prerequisite violation highlighting
├── Credit load analysis
└── Alternative pathway suggestions

FacultyTools Component
├── Analytics dashboard
├── Reporting tools
├── Communication features
└── Administrative shortcuts
```

## 7. Testing Scenarios for Faculty Workflows

### Core Testing Workflows
```
TEST SCENARIO 1: Program Approval
Student (planacad) ──► Request BA minor ──► Faculty (facultad) ──► Review ──► Approve

TEST SCENARIO 2: Co-op Evaluation  
Student (futurgrd) ──► Request co-op ──► System analysis ──► Faculty review ──► Decision

TEST SCENARIO 3: Schedule Amendment
Student (schdlman) ──► Problematic schedule ──► Faculty detection ──► Amendment suggestion
```
