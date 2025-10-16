# DegreeAdmin Algorithms - One Page Summaries

**Purpose**: Slightly more detailed breakdowns of each algorithm (one page per algorithm)
**Target Audience**: Developers who need to understand implementation without reading code
**Read Time**: 5-10 minutes per algorithm

**Note**: This is the "middle ground" between QUICK_START.md (15-min overview) and actual source code.

---

# TABLE OF CONTENTS

1. [Algorithm 1: Prerequisite Checker](#algorithm-1-prerequisite-checker)
2. [Algorithm 2: Graduation Calculator](#algorithm-2-graduation-calculator)
3. [Algorithm 3: Co-op Timeline Impact](#algorithm-3-co-op-timeline-impact)
4. [Algorithm 4: Conflict Detector](#algorithm-4-conflict-detector)
5. [Algorithm 5: Approval Workflow](#algorithm-5-approval-workflow)

---

# ALGORITHM 1: PREREQUISITE CHECKER

## Purpose
Validates whether a student has completed all required prerequisite courses (with minimum grades) before allowing enrollment in an advanced course.

## Location
- **Primary**: `backend/utils/prerequisiteChecker.js`
- **Enforcement**: `backend/routes/student.js:456-514` (strict blocking)
- **Faculty Override**: `backend/routes/faculty.js:832-838` (no prerequisite check)

## Inputs
- `studentId` (number): Student's user ID
- `courseId` (number): Target course ID to validate

## Outputs
```javascript
{
  eligible: boolean,                    // Can student take this course?
  hasPrerequisites: boolean,            // Does course have prerequisites?
  message: string,                      // Human-readable result
  prerequisites: Array<{                // Details for each prerequisite
    courseId: number,
    code: string,                       // e.g., "CS1181"
    name: string,                       // e.g., "Computer Science II"
    minimumGrade: string,               // Required grade (A, B, C, or D)
    completed: boolean,                 // Did student complete it?
    grade: string,                      // Actual grade received
    gradeMetRequirement: boolean,       // Grade ≥ minimum?
    completedSemester: string           // "fall 2024"
  }>,
  unmetPrerequisites: Array             // Filtered list of unmet prereqs
}
```

## Algorithm Steps

### Step 1: Query Prerequisites
```sql
SELECT courses.*
FROM courses
JOIN prerequisites ON courses.id = prerequisites.prerequisiteId
WHERE prerequisites.courseId = {targetCourseId}
```

**Result**: List of prerequisite courses with minimum grade requirements

### Step 2: Check Student Completion
For each prerequisite course:
```sql
SELECT grade, semester, year
FROM schedules
WHERE studentId = {studentId}
  AND courseId = {prerequisiteId}
  AND status = 'completed'
```

**Result**: Student's completion record (or null if not completed)

### Step 3: Grade Comparison
```javascript
gradeValues = { A: 4, B: 3, C: 2, D: 1, F: 0 }
actualValue = gradeValues[actualGrade]      // e.g., B = 3
minimumValue = gradeValues[minimumGrade]    // e.g., C = 2
meetsRequirement = actualValue >= minimumValue   // 3 >= 2 → true
```

### Step 4: Recursive Check
If student met all prerequisites for target course, check if those prerequisites have their own prerequisites (recursively).

**Example**:
- CS3100 requires CS1181 (grade C)
- CS1181 requires CS1180 (grade C)
- Must check: Did student complete CS1180 with C? Then CS1181 with C?

### Step 5: Return Result
```javascript
unmetPrerequisites = prerequisites.filter(p => !p.completed || !p.gradeMetRequirement)
eligible = unmetPrerequisites.length === 0
```

## Performance Characteristics

### Time Complexity
- **Best case**: O(1) - No prerequisites
- **Average case**: O(n*m) where n = prerequisite count, m = depth of chain
- **Worst case**: O(n²) - Complex prerequisite trees (rare)

### Database Queries
- **Query 1**: Get prerequisites (1 query)
- **Query 2**: Check student completion (1 query per prerequisite)
- **Total**: 1 + n queries (n = number of prerequisites, usually 1-3)

### Typical Performance
- **No prerequisites**: <10ms
- **1-2 prerequisites**: ~30ms
- **Complex chains (3+ levels)**: ~50ms

## Edge Cases

| Case | Behavior | Example |
|------|----------|---------|
| No prerequisites | Return eligible immediately | ENG1100 has no prerequisites |
| Circular dependencies | Database prevents on insert | A→B→A is invalid |
| Failed prerequisite (grade F) | Return ineligible | Student failed CS1180 with F |
| Insufficient grade (D when C required) | Return ineligible | Student got D in CS1181, but CS3100 requires C |
| Missing completion record | Return ineligible | Student never took CS1180 |
| Multiple prerequisites | ALL must be met | CS3200 requires both CS3100 AND MTH2300 |

## Week 11 Thursday Change

### Before (Warning Mode)
```javascript
// POST /api/student/schedule (add course without prerequisite)
Response: 200 OK
Body: {
  success: true,
  message: "Course added",
  warnings: ["Missing prerequisite: CS1181 (minimum grade: C)"]
}
```
**Problem**: Course added to database despite missing prerequisite

### After (Strict Mode)
```javascript
// POST /api/student/schedule (add course without prerequisite)
Response: 403 Forbidden
Body: {
  error: "Prerequisites not met",
  message: "You have not completed the required prerequisites: CS1181 (minimum grade: C)",
  details: { /* prerequisite check results */ }
}
```
**Benefit**: Cleaner data, clearer error messages, stricter enforcement

### Faculty Override
Faculty can still add courses without prerequisite checks via:
```javascript
POST /api/faculty/schedule-amendment
// No prerequisite validation at backend/routes/faculty.js:832-838
```

**Reasoning**: Faculty may approve advanced students to skip prerequisites

## Related Functions

### `checkGradeRequirement(actualGrade, minimumGrade)`
Compares two letter grades using numeric values.

### `getEligibleCourses(studentId, programIds)`
Returns all courses student is eligible to take (uses prerequisite checker for each course).

## Testing Scenarios

### Scenario 1: Simple Prerequisite Chain
```
Student wants: CS3100
Prerequisites: CS1181 (C required)
Student record: CS1181 completed with grade B
Expected: ✓ Eligible
```

### Scenario 2: Multi-Level Chain
```
Student wants: CS3100
Chain: CS3100 ← CS1181 ← CS1180
Student record:
  - CS1180 completed with grade B
  - CS1181 completed with grade C
Expected: ✓ Eligible
```

### Scenario 3: Insufficient Grade
```
Student wants: CS3100
Prerequisites: CS1181 (C required)
Student record: CS1181 completed with grade D
Expected: ✗ Blocked (grade D < C)
```

### Scenario 4: Missing Prerequisite
```
Student wants: CS3100
Prerequisites: CS1181 (C required)
Student record: CS1181 not completed
Expected: ✗ Blocked (prerequisite not taken)
```

---

# ALGORITHM 2: GRADUATION CALCULATOR

## Purpose
Calculates estimated graduation date based on program requirements, completed courses, planned courses, and co-op delays.

## Location
- **Primary**: `backend/utils/graduationCalculator.js`
- **Helper**: `calculateGraduationDate()` function
- **Helper**: `filterRelevantPlannedCourses()` function

## Inputs
- `studentId` (number): Student's user ID

## Outputs
```javascript
{
  canGraduate: boolean,                        // Can student graduate now?
  overallProgress: {
    totalCreditsCompleted: number,             // Sum across all programs
    totalCreditsRequired: number,              // Sum of program requirements
    programsCompleted: number,                 // How many programs done
    totalPrograms: number                      // How many programs enrolled
  },
  estimatedGraduation: string,                 // "spring 2027"
  programs: Array<{
    program: {
      id, code, name, type, totalCredits
    },
    progress: {
      totalCoursesRequired: number,
      coursesCompleted: number,
      coursesRemaining: number,
      creditsCompleted: number,
      creditsRemaining: number,
      progressPercentage: number               // 0-100
    },
    timeline: {
      semestersRemaining: number,
      estimatedGraduation: string,
      canGraduateOnTime: boolean,              // ≤8 semesters?
      coursesAvailableNow: number,             // Eligible courses
      coursesNeedingPrerequisites: number,
      paceWarning: object or null,             // If pace < 12 credits
      scheduledSemesters: number,              // Semesters with plans
      averageScheduledPace: number             // Avg credits per semester
    },
    courses: {
      completed: Array,
      eligibleNow: Array,
      needsPrerequisites: Array
    }
  }>,
  recommendations: Array<{
    type: string,                              // "enrollment", "timeline", "prerequisites"
    message: string,
    priority: string                           // "high", "medium", "low"
  }>
}
```

## Algorithm Steps

### Step 1: Get Active Programs
```sql
SELECT programs.*
FROM user_programs
JOIN programs ON user_programs.programId = programs.id
WHERE userId = {studentId}
  AND status = 'active'
```

**Result**: Student's majors and minors (e.g., BSCS + Math Minor)

### Step 2: Get Completed Courses
```sql
SELECT schedules.*, courses.*
FROM schedules
JOIN courses ON schedules.courseId = courses.id
WHERE studentId = {studentId}
  AND status = 'completed'
```

**Result**: List of completed courses with credits

### Step 3: Calculate Completed Credits
```javascript
completedCredits = completedCourses.reduce((sum, course) => {
  return sum + course.credits
}, 0)
```

**Example**: CS1180 (3) + MTH2300 (4) + ENG1100 (3) = 10 credits

### Step 4: Identify Co-op Semesters
```javascript
coopSemesters = completedCourses.filter(course => {
  return course.code.startsWith("COOP-")
}).map(course => ({
  semester: course.semester,
  year: course.year
}))
```

**Result**: List of semesters blocked for co-op (e.g., [{ semester: "fall", year: 2025 }])

### Step 5: Get Planned Courses
```sql
SELECT schedules.*, courses.*
FROM schedules
JOIN courses ON schedules.courseId = courses.id
WHERE studentId = {studentId}
  AND status IN ('planned', 'enrolled')
```

**Result**: Future courses student has already scheduled

### Step 6: Filter Relevant Planned Courses
Only include planned courses that are:
- Within next 4 semesters, OR
- Full-time load (≥12 credits)

**Reasoning**: Ignore vague far-future plans, but keep committed full-time semesters

### Step 7: Calculate Per-Program Progress
For each program (major/minor):

1. Get required courses from `program_courses` table
2. Filter completed courses to those in program
3. Calculate `creditsCompleted` (sum of completed program courses)
4. Calculate `creditsRemaining` (totalCredits - creditsCompleted)
5. Check prerequisite eligibility for remaining courses

### Step 8: Calculate Timeline
```javascript
// Account for planned semesters first
remainingCredits -= (plannedSemesters.totalCredits)

// Calculate additional semesters needed
creditsPerSemester = 15  // Standard pace
additionalSemesters = Math.ceil(remainingCredits / creditsPerSemester)

totalSemesters = plannedSemesters.count + additionalSemesters
```

### Step 9: Project Graduation Date
```javascript
// Start from current semester
semester = getCurrentSemester()  // "fall", "spring", or "summer"
year = getCurrentYear()          // 2024

// Advance through semesters
for (i = 0; i < totalSemesters; i++) {
  // Progress: fall → spring → summer → fall
  if (semester === "fall") {
    semester = "spring"
    year++
  } else if (semester === "spring") {
    semester = "summer"
  } else {
    semester = "fall"
  }

  // IMPORTANT: Skip co-op semesters (don't count toward graduation)
  if (isCoopSemester(semester, year)) {
    i--  // Don't count this semester
  }
}

return `${semester} ${year}`
```

### Step 10: Generate Pace Warning (if needed)
```javascript
if (averagePace < 12 && remainingCredits > 0) {
  optimalSemesters = Math.ceil(remainingCredits / 15)
  actualSemesters = Math.ceil(remainingCredits / averagePace)
  delay = actualSemesters - optimalSemesters

  paceWarning = {
    message: `Current pace (${averagePace} credits/semester) may delay graduation by ${delay} semesters`,
    currentPace: averagePace,
    recommendedPace: 15,
    semesterDelay: delay
  }
}
```

## Performance Characteristics

### Time Complexity
- O(n*p) where n = courses, p = programs
- Typical: O(50 * 2) = O(100) iterations

### Database Queries
- Query 1: Get active programs (1 query)
- Query 2: Get completed courses (1 query)
- Query 3: Get planned courses (1 query)
- Query 4: Get program courses (1 query per program)
- Query 5: Check prerequisites (1 query per remaining course)
- **Total**: 3 + p + r queries (p = programs, r = remaining courses)

### Typical Performance
- **1 program, 10 remaining courses**: ~100ms
- **2 programs, 20 remaining courses**: ~200ms
- **Complex scenario**: ~300ms max

## Edge Cases

| Case | Behavior | Example |
|------|----------|---------|
| No active programs | Return "cannot graduate" | Student not enrolled |
| All requirements complete | `canGraduate = true` | Ready to graduate |
| Co-op semester | Skip in counting | Fall 2025 co-op doesn't count |
| Slow pace (<12 credits) | Generate warning | Taking 9 credits/semester |
| Prerequisite bottleneck | Recommend prerequisite courses | Can't take most courses without CS1181 |
| Shared courses | Deduplicate credits | CS1180 counts for both BSCS and Math Minor |

## Co-op Integration
The graduation calculator **skips co-op semesters** when counting toward graduation:

```javascript
// WITHOUT CO-OP:
Fall 2024 (1) → Spring 2025 (2) → Fall 2025 (3) → Spring 2026 (4)
= 4 semesters = Graduate Spring 2026

// WITH CO-OP (Fall 2025):
Fall 2024 (1) → Spring 2025 (2) → [COOP Fall 2025] → Spring 2026 (3) → Fall 2026 (4)
= 4 productive semesters + 1 co-op = Graduate Fall 2026
```

**Implementation**: Check if semester contains course with `code.startsWith("COOP-")`

## Current Semester Detection
Uses server date to determine current semester:

```javascript
month = new Date().getMonth()  // 0-11

if (month >= 0 && month <= 4)       // Jan-May
  semester = "spring"
else if (month >= 5 && month <= 6)  // Jun-Jul
  semester = "summer"
else                                 // Aug-Dec
  semester = "fall"
```

**Benefit**: No hardcoded dates, always accurate

## Recommendations Generated

### Enrollment Recommendation
```javascript
if (coursesAvailableNow > 0) {
  recommendations.push({
    type: "enrollment",
    message: `Enroll in ${coursesAvailableNow} available courses for ${programCode}`,
    priority: "high"
  })
}
```

### Timeline Recommendation
```javascript
if (semestersRemaining > 8) {
  recommendations.push({
    type: "timeline",
    message: `Consider summer courses or increased credit load for ${programCode}`,
    priority: "medium"
  })
}
```

### Prerequisite Recommendation
```javascript
if (coursesNeedingPrerequisites > coursesAvailableNow) {
  recommendations.push({
    type: "prerequisites",
    message: `Focus on prerequisite courses for ${programCode} to unlock more options`,
    priority: "high"
  })
}
```

---

# ALGORITHM 3: CO-OP TIMELINE IMPACT

## Purpose
Calculates graduation delay caused by co-op work terms and blocks course enrollment during co-op semesters.

## Location
- **Timeline Calculation**: `backend/utils/graduationCalculator.js` (integrated)
- **Semester Blocking**: `backend/routes/student.js:420-436`
- **Faculty Schedule Creation**: `backend/routes/faculty.js:1146-1153`

## Inputs
- Co-op semester (e.g., "fall 2025")
- Co-op duration (6 months = 1 semester, 12 months = 2 semesters)

## Outputs
- Number of semesters delayed
- Updated graduation date
- Blocked semester (no courses can be added)

## Algorithm Steps

### Step 1: Identify Co-op Semester
Co-op semesters are identified by the presence of course `COOP-0000` (ID 57):

```sql
SELECT semester, year
FROM schedules
WHERE studentId = {studentId}
  AND courseId = 57  -- COOP-0000 course
```

### Step 2: Block Course Enrollment
When student tries to add a course:

```javascript
// Check if semester has co-op course
const coopInSemester = await Schedule.findOne({
  where: {
    studentId: req.user.id,
    semester: req.body.semester,
    year: req.body.year,
    courseId: 57  // COOP-0000
  }
})

if (coopInSemester) {
  return res.status(403).json({
    error: "Cannot add courses to co-op semester",
    message: "This semester is reserved for co-op work experience"
  })
}
```

**Result**: 403 error prevents course addition

### Step 3: Calculate Delay in Graduation Calculator
The graduation calculator skips co-op semesters when counting:

```javascript
// While counting semesters toward graduation
while (counted < semestersRemaining) {
  // Advance semester (fall → spring → summer → fall)
  advanceSemester()

  // Check if this is a co-op semester
  const isCoopSemester = coopSemesters.some(cs =>
    cs.semester === semester && cs.year === year
  )

  // Only count non-co-op semesters
  if (!isCoopSemester) {
    counted++
  }
  // Co-op semesters: skip counting but continue loop
}
```

**Result**: Each co-op semester adds 1 semester to total timeline

### Step 4: Display Timeline with Delay
```javascript
// Original timeline (no co-op): 4 semesters
estimatedGraduation = "spring 2026"

// With 1 co-op semester: 4 + 1 = 5 total semesters
estimatedGraduation = "fall 2026"  // +6 months

// With 2 co-op semesters: 4 + 2 = 6 total semesters
estimatedGraduation = "spring 2027"  // +12 months
```

## Performance Characteristics

### Time Complexity
- O(1) - Just date arithmetic

### Database Queries
- 1 query to check for co-op course in semester (on course add)
- 1 query to get all co-op semesters (in graduation calculator)

### Typical Performance
- **Semester blocking check**: <10ms
- **Timeline calculation with co-op**: <20ms

## Co-op Course Details

### Database Structure
```sql
-- Co-op course entry
INSERT INTO courses VALUES (
  id: 57,
  code: "COOP-0000",
  title: "Co-op Work Experience",
  credits: 0,  -- No academic credits
  department: "COOP"
)

-- Student's co-op schedule entry
INSERT INTO schedules VALUES (
  studentId: 16,  -- mydegree
  courseId: 57,   -- COOP-0000
  semester: "fall",
  year: 2025,
  status: "enrolled",
  grade: JSON.stringify({ company: "Amazon", position: "SWE Intern" })
)
```

**Note**: The `grade` field stores JSON with co-op details (company, position, etc.)

## Week 9 Critical Fix

### Bug
Students could add regular courses to co-op semesters:
```
Fall 2025 schedule:
- COOP-0000 (co-op)
- CS3100 (regular course)  ← SHOULD BE BLOCKED
```

**Problem**: Breaks timeline calculation, students can't work + study simultaneously

### Fix
Added blocking in two places:

**1. Student Route** (`backend/routes/student.js:420-436`):
```javascript
// Before adding course, check for co-op
const coopCourse = await Schedule.findOne({
  where: {
    studentId: req.user.id,
    semester, year,
    courseId: 57  // COOP-0000
  }
})

if (coopCourse) {
  return res.status(403).json({
    error: "Cannot add courses to co-op semester"
  })
}
```

**2. Faculty Route** (`backend/routes/faculty.js:1146-1153`):
Faculty can create co-op schedule entries, but system warns if non-co-op courses exist:
```javascript
// When faculty creates co-op schedule entry
if (courseId === 57) {  // COOP-0000
  const otherCourses = await Schedule.findAll({
    where: { studentId, semester, year, courseId: { [Op.ne]: 57 } }
  })

  if (otherCourses.length > 0) {
    // Warn but allow (faculty override)
    warning = "Student has other courses in co-op semester"
  }
}
```

## Example Scenarios

### Scenario 1: 6-Month Co-op (1 Semester)
```
Baseline (no co-op):
Fall 2024 → Spring 2025 → Fall 2025 → Spring 2026 [GRADUATE]
4 semesters

With co-op (Fall 2025):
Fall 2024 → Spring 2025 → [COOP Fall 2025] → Spring 2026 → Fall 2026 [GRADUATE]
4 productive semesters + 1 co-op = 5 total semesters
Delay: +1 semester (+6 months)
```

### Scenario 2: 12-Month Co-op (2 Semesters)
```
Baseline (no co-op):
Fall 2024 → Spring 2025 → Fall 2025 → Spring 2026 [GRADUATE]
4 semesters

With co-op (Fall 2025 + Spring 2026):
Fall 2024 → Spring 2025 → [COOP Fall 2025] → [COOP Spring 2026] → Fall 2026 → Spring 2027 [GRADUATE]
4 productive semesters + 2 co-op = 6 total semesters
Delay: +2 semesters (+12 months)
```

### Scenario 3: Student Tries to Add Course to Co-op Semester
```
Current schedule (Fall 2025):
- COOP-0000 (co-op work at Amazon)

Student action:
POST /api/student/schedule
Body: { courseId: 25 (CS3100), semester: "fall", year: 2025 }

Response:
403 Forbidden
{
  error: "Cannot add courses to co-op semester",
  message: "This semester is reserved for co-op work experience"
}
```

---

# ALGORITHM 4: CONFLICT DETECTOR

## Purpose
Validates student schedules to detect conflicts before enrollment (credit overload, duplicates, prerequisites, co-op blocking).

## Location
- **Student Route**: `backend/routes/student.js:456-514`
- **Prerequisite Check**: Uses Algorithm 1
- **Co-op Check**: Uses Algorithm 3

## Inputs
- `studentId`: Student user ID
- `courseId`: Course to add
- `semester`: Semester (fall/spring/summer)
- `year`: Year (2024, 2025, etc.)

## Outputs
```javascript
// Success (no conflicts)
200 OK
{
  success: true,
  message: "Course added successfully"
}

// Warning (conflict but allowed)
200 OK
{
  success: true,
  message: "Course added",
  warnings: ["Credit overload: 21 credits (recommend max 18)"]
}

// Blocked (strict conflict)
403 Forbidden
{
  error: "Conflict detected",
  message: "Cannot add course: reason",
  details: { /* conflict information */ }
}
```

## Checks Performed

### Check 1: Duplicate Course
```sql
SELECT id
FROM schedules
WHERE studentId = {studentId}
  AND courseId = {courseId}
  AND semester = {semester}
  AND year = {year}
```

**If exists**: 403 error "Course already in schedule"

### Check 2: Co-op Semester Blocking
```sql
SELECT id
FROM schedules
WHERE studentId = {studentId}
  AND semester = {semester}
  AND year = {year}
  AND courseId = 57  -- COOP-0000
```

**If exists**: 403 error "Cannot add courses to co-op semester"

### Check 3: Prerequisites (Week 11 Thursday: STRICT)
```javascript
const prereqCheck = await checkPrerequisites(studentId, courseId)

if (!prereqCheck.eligible) {
  return res.status(403).json({
    error: "Prerequisites not met",
    message: `You have not completed the required prerequisites: ${unmetList}`,
    details: prereqCheck
  })
}
```

**If unmet**: 403 error with prerequisite details

### Check 4: Credit Overload
```sql
SELECT SUM(courses.credits) as totalCredits
FROM schedules
JOIN courses ON schedules.courseId = courses.id
WHERE studentId = {studentId}
  AND semester = {semester}
  AND year = {year}
```

**If totalCredits + newCourseCredits >= 21**: Warning (still allowed, but flagged)

### Check 5: Credit Underload (future feature)
**If totalCredits < 12 in fall/spring**: Warning (not full-time)

**Note**: Currently not blocking, just informational

## Algorithm Flow

```
Student: POST /api/student/schedule
                ↓
1. Check Duplicate
   └─→ EXISTS? → 403 Error
   └─→ OK → Continue
                ↓
2. Check Co-op Block
   └─→ CO-OP EXISTS? → 403 Error
   └─→ OK → Continue
                ↓
3. Check Prerequisites
   └─→ NOT MET? → 403 Error (Week 11+)
   └─→ MET → Continue
                ↓
4. Calculate Credit Total
   └─→ ≥21? → Warning (allow)
   └─→ <21 → Continue
                ↓
5. Add Course to Schedule
   └─→ 200 OK (success)
```

## Performance Characteristics

### Time Complexity
- O(n) where n = courses in semester
- Typical: O(5-6) courses per semester

### Database Queries
- Query 1: Check duplicate (1 query)
- Query 2: Check co-op block (1 query)
- Query 3: Check prerequisites (2-4 queries via Algorithm 1)
- Query 4: Calculate credit total (1 query)
- **Total**: 5-7 queries

### Typical Performance
- **No conflicts**: ~50ms (fast path)
- **With prerequisite chain**: ~80ms
- **Complex scenario**: ~100ms

## Edge Cases

| Case | Behavior | Example |
|------|----------|---------|
| Adding same course twice | 403 duplicate | CS1180 already in Fall 2024 |
| Adding course to co-op semester | 403 blocked | Cannot add to semester with COOP-0000 |
| Missing prerequisite | 403 blocked (Week 11+) | CS3100 without CS1181 |
| 21+ credits | 200 warning | "Overload detected" |
| Course with 0 credits | No credit limit check | COOP-0000 doesn't count |

## Faculty Override

Faculty can bypass conflict detection via **Schedule Amendment**:

```javascript
// POST /api/faculty/schedule-amendment
// backend/routes/faculty.js:832-838

// NO PREREQUISITE CHECK
// NO CREDIT LIMIT CHECK
// Only checks:
// - Student is advisee
// - Course exists
// - Semester is valid
```

**Reasoning**: Faculty judgment overrides automated rules

## Week 11 Thursday Impact

### Before: Prerequisite Warnings
```javascript
if (!prereqCheck.eligible) {
  // Still allow, but warn
  return res.status(200).json({
    success: true,
    message: "Course added",
    warnings: [`Missing prerequisite: ${prereqCheck.unmetPrerequisites}`]
  })
}
```

### After: Prerequisite Blocking
```javascript
if (!prereqCheck.eligible) {
  // Block with 403 error
  return res.status(403).json({
    error: "Prerequisites not met",
    message: `You have not completed the required prerequisites: ${prereqCheck.unmetPrerequisites.map(p => `${p.code} (minimum grade: ${p.minimumGrade})`).join(", ")}`
  })
}
```

**Impact**:
- ✅ Cleaner database (no invalid entries)
- ✅ Clear error messages
- ✅ Stricter validation
- ⚠️ Faculty must use Schedule Amendment for overrides

---

# ALGORITHM 5: APPROVAL WORKFLOW

## Purpose
Manages student requests (program changes, co-op requests) through faculty approval with automatic processing.

## Location
- **Student Submit**: `backend/routes/student.js` (create approval)
- **Faculty Approve**: `backend/routes/faculty.js:310-395`
- **Auto-Processing**: `backend/routes/faculty.js:340-353`

## State Machine

```
┌─────────┐
│ PENDING │  (Student submits request)
└────┬────┘
     │
     ├──→ APPROVED  (Faculty approves)
     │       │
     │       └──→ PROCESSED  (System auto-processes)
     │               │
     │               └──→ [END] (Student notified)
     │
     ├──→ DENIED  (Faculty denies)
     │       │
     │       └──→ [END] (Student notified)
     │
     └──→ CANCELLED  (Student withdraws)
             │
             └──→ [END]
```

## Request Types

### 1. Program Change
```javascript
{
  requestType: "program_change",
  requestData: {
    programCode: "MTH",        // Math Minor
    changeType: "add",         // or "remove"
    reason: "Career goals"
  }
}
```

**Auto-processing**: Creates entry in `user_programs` table

### 2. Schedule Change
```javascript
{
  requestType: "schedule_change",
  requestData: {
    courses: [
      { courseId: 25, semester: "fall", year: 2025, action: "add" }
    ],
    reason: "Prerequisite conflict"
  }
}
```

**Auto-processing**: None (faculty manually handles via Schedule Amendment)

### 3. Co-op Request
```javascript
{
  requestType: "coop_request",
  requestData: {
    company: "Amazon",
    position: "SWE Intern",
    semester: "fall",
    year: 2025,
    duration: 6  // months
  }
}
```

**Auto-processing**: Creates schedule entry with COOP-0000 course

## Auto-Processing Logic

### Program Change Auto-Processing
```javascript
// backend/routes/faculty.js:340-353
if (approval.requestType === "program_change" && approval.status === "approved") {
  // Extract program code from request data
  const { programCode } = approval.requestData

  // Lookup program ID
  const program = await Program.findOne({
    where: { code: programCode }
  })

  if (program) {
    // Create user_programs entry
    await UserProgram.create({
      userId: approval.studentId,
      programId: program.id,
      status: "approved",
      enrolledAt: new Date()
    })

    // Update approval status
    approval.status = "processed"
    await approval.save()
  }
}
```

**Result**: Student immediately enrolled in program (no manual admin work)

## Algorithm Steps

### Step 1: Student Submits Request
```javascript
// POST /api/student/request
const approval = await Approval.create({
  studentId: req.user.id,
  facultyId: req.user.advisorId,  // Assigned advisor
  requestType: "program_change",
  requestData: {
    programCode: "MTH",
    changeType: "add",
    reason: "Want to pursue data science"
  },
  status: "pending",
  submittedAt: new Date()
})
```

### Step 2: Notify Faculty
```javascript
// Create notification for faculty
await Notification.create({
  userId: req.user.advisorId,
  type: "approval_request",
  title: "New approval request",
  message: `${studentName} has submitted a ${requestType} request`,
  relatedType: "approval",
  relatedId: approval.id,
  isRead: false
})
```

### Step 3: Faculty Reviews
Faculty sees request in dashboard:
```
Pending Approvals:
┌─────────────────────────────────────────────────┐
│ Student: mydegree                               │
│ Request: Add Math Minor (MTH)                   │
│ Reason: Want to pursue data science             │
│ Submitted: Oct 15, 2024                         │
│                                                 │
│ [Approve] [Deny] [View Details]                │
└─────────────────────────────────────────────────┘
```

### Step 4: Faculty Approves/Denies
```javascript
// PATCH /api/faculty/approvals/:id/approve
await approval.update({
  status: "approved",
  respondedAt: new Date(),
  facultyComments: "Good fit for career goals. Approved."
})
```

### Step 5: Auto-Processing (if program change)
```javascript
if (approval.requestType === "program_change") {
  // System automatically processes
  const program = await Program.findOne({
    where: { code: approval.requestData.programCode }
  })

  await UserProgram.create({
    userId: approval.studentId,
    programId: program.id,
    status: "approved",
    enrolledAt: new Date()
  })

  approval.status = "processed"
  await approval.save()
}
```

### Step 6: Notify Student
```javascript
await Notification.create({
  userId: approval.studentId,
  type: "approval_approved",
  title: "Request approved",
  message: `Your ${requestType} request has been approved by ${facultyName}`,
  relatedType: "approval",
  relatedId: approval.id
})
```

## Performance Characteristics

### Time Complexity
- O(1) - Simple state transitions

### Database Queries
- **Submit**: 2 queries (create approval + notification)
- **Approve**: 3-4 queries (update approval + auto-process + notification)
- **Deny**: 2 queries (update approval + notification)

### Typical Performance
- **Submit request**: ~30ms
- **Approve request**: ~50ms (includes auto-processing)
- **Deny request**: ~20ms

## Audit Trail

Every action is logged in `approval_history` table:

```javascript
await ApprovalHistory.create({
  approvalId: approval.id,
  performedBy: req.user.id,
  action: "approved",         // "created", "submitted", "approved", "denied"
  previousStatus: "pending",
  newStatus: "approved",
  notes: "Faculty comment: Good fit for career goals",
  changedAt: new Date()
})
```

**Result**: Complete audit trail of who did what and when

## Security

### Only Assigned Advisor Can Approve
```javascript
// Check if faculty is student's advisor
const student = await User.findOne({
  where: { id: approval.studentId }
})

if (student.advisorId !== req.user.id) {
  return res.status(403).json({
    error: "Not authorized to approve this request"
  })
}
```

### Students Cannot Approve Their Own Requests
```javascript
if (req.user.role !== "faculty") {
  return res.status(403).json({
    error: "Only faculty can approve requests"
  })
}
```

## Edge Cases

| Case | Behavior | Example |
|------|----------|---------|
| Student has no advisor | Error on submit | "No advisor assigned" |
| Faculty approves non-advisee | 403 error | "Not authorized" |
| Invalid program code | Auto-processing fails | Logs error, status stays "approved" |
| Student withdraws while pending | Status → cancelled | No processing |
| Duplicate request | Allowed (new approval) | Student can request Math Minor twice |

## Example Scenario

### Complete Flow: Add Math Minor
1. **Student submits**:
   ```
   POST /api/student/request
   { requestType: "program_change", requestData: { programCode: "MTH", changeType: "add" } }
   → Approval created (status: pending)
   → Faculty notified
   ```

2. **Faculty reviews**:
   ```
   GET /api/faculty/approvals
   → Sees "mydegree requests Math Minor"
   → Clicks "View Details"
   → Reviews student's reason and progress
   ```

3. **Faculty approves**:
   ```
   PATCH /api/faculty/approvals/123/approve
   { facultyComments: "Approved. Good fit for data science career." }
   → Status → approved
   → Auto-processing starts
   ```

4. **System auto-processes**:
   ```
   Program.findOne({ code: "MTH" })  → programId: 3
   UserProgram.create({ userId: 16, programId: 3, status: "approved" })
   Approval.update({ status: "processed" })
   → Math Minor now appears in mydegree's programs
   ```

5. **Student notified**:
   ```
   Notification created: "Your program change request has been approved"
   Student sees notification on next login
   ```

---

## FILE INDEX

- **QUICK_START.md**: 15-30 minute overview (you just read this)
- **visual_diagrams/DIAGRAMS.md**: Mermaid flowcharts for all algorithms
- **ONE_PAGE_SUMMARIES.md**: This file (detailed breakdowns)

## SOURCE CODE REFERENCES

- `backend/utils/prerequisiteChecker.js` - Algorithm 1
- `backend/utils/graduationCalculator.js` - Algorithm 2 & 3
- `backend/routes/student.js:420-514` - Algorithm 1 & 3 enforcement
- `backend/routes/faculty.js:310-395` - Algorithm 5 implementation
- `backend/routes/faculty.js:340-353` - Auto-processing logic

---

**File Location**: `docs/algorithms/ONE_PAGE_SUMMARIES.md`
**Created**: October 16, 2025
**Target Audience**: Developers who need implementation details without reading code
**Read Time**: 5-10 minutes per algorithm (50 minutes total)
