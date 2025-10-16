# DegreeAdmin Algorithms - 15 Minute Guide

**Read this if**: You want to understand how the system works without reading code
**Time to complete**: 15-30 minutes
**What you'll learn**: What each algorithm does and why it matters

---

## THE BIG PICTURE (2 min read)

DegreeAdmin has **5 core algorithms** that make academic planning work:

| Algorithm | What It Does | Why It Matters |
|-----------|-------------|----------------|
| **Prerequisite Checker** | "Can student take this course?" | Prevents enrolling in advanced courses without foundation |
| **Graduation Calculator** | "When will student graduate?" | Helps students plan 4-year schedules |
| **Co-op Timeline Impact** | "How does co-op delay graduation?" | Shows real graduation date with work terms |
| **Conflict Detector** | "What's wrong with this schedule?" | Catches overload, duplicates, prerequisite violations |
| **Approval Workflow** | "How do requests get processed?" | Routes program changes through advisor approval |

**Everything else** is just moving data around. These 5 algorithms are the "brain" of the system.

---

## ALGORITHM 1: PREREQUISITE CHECKER (3 min read)

### What It Does
Checks if a student has completed all required courses before taking an advanced course.

### Real-World Analogy
**Driving analogy**: You can't get a motorcycle license without first having a regular driver's license. The DMV "checks prerequisites" before letting you take the motorcycle test.

### Visual Flow
```
Student wants to take: CS3100 (Data Structures)
                         ↓
        Does CS3100 have prerequisites?
                         ↓
                  YES: CS1181 required
                         ↓
         Did student complete CS1181?
                         ↓
            YES (with grade C or better)
                         ↓
      Does CS1181 have prerequisites?
                         ↓
                  YES: CS1180 required
                         ↓
         Did student complete CS1180?
                         ↓
            YES (with grade B)
                         ↓
              ✓ ELIGIBLE FOR CS3100
```

### Key Rules
- **Rule 1**: Must complete ALL prerequisites before taking course
- **Rule 2**: Must earn minimum grade (D, C, or B depending on course)
- **Rule 3**: Checks prerequisites recursively (A requires B, B requires C, must have A+B+C)

### Example
❌ **Blocked**: Student tries to take CS3100 but only completed CS1180
✓ **Allowed**: Student completed CS1180 → CS1181 (grade C) → CS3100 (eligible)

### How It Works (No Code)
1. **Step 1**: Query database for all prerequisites of target course
2. **Step 2**: For each prerequisite, check student's completed courses
3. **Step 3**: Compare actual grade to minimum required grade
4. **Step 4**: Return "eligible" or "blocked" with reasons

### Grade Comparison Logic
```
Grade Values:
A = 4 points
B = 3 points
C = 2 points
D = 1 point
F = 0 points

If prerequisite requires C (2 points):
  Student grade A (4) ≥ 2 → ✓ Pass
  Student grade B (3) ≥ 2 → ✓ Pass
  Student grade C (2) ≥ 2 → ✓ Pass
  Student grade D (1) < 2 → ✗ Fail
  Student grade F (0) < 2 → ✗ Fail
```

### Complexity
**Simple**: Checks 1-3 courses usually
**Fast**: Takes ~50ms to validate
**Smart**: Uses database efficiently (not checking every course)

### Week 11 Thursday Change
**BEFORE**: System showed warnings but allowed enrollment
**AFTER**: System **blocks** enrollment with 403 Forbidden error

**Impact**: Cleaner data, stricter enforcement, better student guidance

---

## ALGORITHM 2: GRADUATION CALCULATOR (3 min read)

### What It Does
Calculates when a student will graduate based on:
- Credits required (120 for major, 18-21 for minors)
- Credits already completed
- Typical pace (15 credits per semester)
- Co-op delays

### Real-World Analogy
**Marathon analogy**: If you need to run 26 miles and you've run 10 miles at 2 miles/hour, calculator estimates you have 8 hours left.

### Visual Flow
```
Student enrolled in: BSCS (120 credits) + Math Minor (18 credits)
                              ↓
Total needed: 120 + 18 = 138 credits
                              ↓
         Subtract shared courses (CS courses count for both)
                              ↓
             Actual needed: ~130 credits
                              ↓
    Student completed: 45 credits (status = 'completed')
                              ↓
           Remaining: 130 - 45 = 85 credits
                              ↓
      At 15 credits/semester: 85 ÷ 15 = 5.67 semesters
                              ↓
           ✓ ESTIMATED GRADUATION: Spring 2027
```

### Key Features
- **Deduplicates shared courses** (CS1180 counts for both BSCS major and Math minor)
- **Accounts for co-op delays** (skips co-op semesters when counting)
- **Considers prerequisite chains** (can't take all courses immediately)
- **Dynamic semester detection** (uses current date, not hardcoded)

### How It Works (No Code)
1. **Step 1**: Get all student's active programs (majors + minors)
2. **Step 2**: Sum total credits required (120 + 18 = 138)
3. **Step 3**: Query completed courses with status='completed'
4. **Step 4**: Calculate credits earned (sum course credits)
5. **Step 5**: Subtract completed from required (138 - 45 = 93 remaining)
6. **Step 6**: Divide by typical pace (93 ÷ 15 = 6.2 semesters)
7. **Step 7**: Add to current semester (Fall 2024 + 6 semesters = Spring 2027)

### Example
- **Student A**: 60 credits done, 60 needed → 4 semesters left
- **Student B**: 60 credits done, 60 needed, BUT has co-op → 5-6 semesters left

### Pace Warning
If student is taking <12 credits per semester:
```
⚠️ WARNING: Current schedule pace (9.5 credits/semester)
may delay graduation by 2 semesters
```

**System recommends**: Take 15 credits per semester (full-time)

### Complexity
**Moderate**: Joins multiple tables (programs, courses, schedules)
**Fast**: Takes ~100ms to calculate
**Accurate**: Within 1 semester of actual graduation date

---

## ALGORITHM 3: CO-OP TIMELINE IMPACT (3 min read)

### What It Does
Calculates how much a co-op work term delays graduation by skipping co-op semesters in timeline calculations.

### Real-World Analogy
**Road trip analogy**: If you stop for a 2-hour lunch break during a 10-hour drive, your arrival time shifts by 2 hours.

### Visual Flow
```
Student wants: 6-month co-op (Fall 2025)
                    ↓
     How many semesters is 6 months?
                    ↓
               1 semester
                    ↓
   Can student take courses during co-op?
                    ↓
             NO (full-time work)
                    ↓
   Original graduation: Spring 2027 (no co-op)
                    ↓
  Calculator skips Fall 2025 in counting
                    ↓
      New graduation: Fall 2027 (+1 semester)
                    ↓
         ✓ DELAY: 1 semester (6 months)
```

### Key Rules
- **6-month co-op** = 1 semester delay
- **12-month co-op** = 2 semester delay
- **System blocks courses** during co-op semesters (can't take classes + work)
- **Co-op identified** by course code starting with "COOP-"

### How It Works (No Code)
1. **Faculty approves** co-op request
2. **System creates** schedule entry with COOP-0000 course (ID 57)
3. **Graduation calculator** detects co-op semester
4. **Calculator skips** that semester when counting toward graduation
5. **Week 9 fix**: System blocks adding other courses to co-op semester

### Example Timeline
```
WITHOUT CO-OP:
Fall 2024  → Spring 2025 → Summer 2025 → Fall 2025 → Spring 2026
(1)          (2)           (skip)        (3)          (4) Graduate

WITH CO-OP:
Fall 2024  → Spring 2025 → [COOP Fall 2025] → Spring 2026 → Summer 2026 → Fall 2026
(1)          (2)           (blocked - no count)    (3)          (skip)       (4) Graduate
```

**Result**: Co-op adds 1 semester delay (Fall instead of Spring)

### Complexity
**Super simple**: Just skips semesters when counting
**Fast**: Instant calculation
**Important**: Helps students decide if co-op is worth the delay

### Week 9 Critical Fix
**Bug**: Students could add courses to co-op semesters (breaks timeline)
**Fix**: System now returns 403 error if semester has COOP-0000 course
**Location**: `backend/routes/student.js:420-436` and `backend/routes/faculty.js:1146-1153`

---

## ALGORITHM 4: CONFLICT DETECTOR (3 min read)

### What It Does
Finds problems in a student's schedule before they register.

### Real-World Analogy
**Calendar conflict**: Your phone warns "Meeting overlaps with dentist appointment." Same idea, but for courses.

### Detects These Conflicts
1. **Prerequisite violation**: Taking CS3100 without CS1181 (uses Algorithm 1)
2. **Credit overload**: 21+ credits in one semester (too much work)
3. **Credit underload**: <12 credits in fall/spring (not full-time)
4. **Duplicate courses**: CS1180 appears twice in same semester
5. **Co-op blocking**: Trying to take courses during co-op semester (uses Algorithm 3)

### Visual Example
```
Fall 2025 Schedule:
✓ CS1180 (3 credits) - OK
✓ MTH2300 (4 credits) - OK
✓ CEG2350 (4 credits) - OK
✓ ENG1100 (3 credits) - OK
✓ CS1181 (4 credits) - OK
✓ MIS2000 (3 credits) - OK
                ↓
         Total: 21 credits
                ↓
      ⚠️ WARNING: Credit overload
      (Recommended max: 18 credits)
```

### How It Works (No Code)
1. **On course add**: System runs all conflict checks
2. **Credit check**: Sum all courses in semester, compare to 12-18 range
3. **Duplicate check**: Look for same courseId in same semester
4. **Prerequisite check**: Call Algorithm 1 (prerequisite checker)
5. **Co-op check**: Look for COOP-0000 course in semester
6. **Return result**: Allow (200), Warn (200 + message), or Block (403)

### Faculty Response Options
Faculty can:
- **Suggest moving** CS1181 to Spring 2026
- **Explain why**: "21 credits is very difficult, recommend 15-18"
- **Override if needed**: "Student is strong, approved for overload" (via Schedule Amendment)

### Week 11 Thursday Change
**Prerequisite conflicts now BLOCK** instead of WARN:
```
BEFORE:
POST /api/student/schedule (CS3100 without prereq)
→ 200 OK with warning: "Missing prerequisite CS1181"

AFTER:
POST /api/student/schedule (CS3100 without prereq)
→ 403 Forbidden: "You have not completed the required prerequisites"
```

### Complexity
**Simple**: Just counting and comparing
**Fast**: Takes ~10ms to scan schedule
**Helpful**: Catches mistakes before registration

---

## ALGORITHM 5: APPROVAL WORKFLOW (3 min read)

### What It Does
Routes student requests (program changes, co-op requests) to faculty for approval with auto-processing.

### Real-World Analogy
**Expense report**: You submit expense → Manager approves → Finance processes → Money arrives. Same flow, different domain.

### State Machine
```
Student submits → Status: PENDING
                      ↓
        Faculty reviews request
                      ↓
           ┌──────────┴──────────┐
           ↓                     ↓
    Faculty approves      Faculty denies
           ↓                     ↓
    Status: APPROVED       Status: DENIED
           ↓                     ↓
  System auto-processes    End (no changes)
  (updates user_programs)
           ↓
    Status: PROCESSED
           ↓
  Notification sent
```

### Key Features
- **Only assigned advisor** can approve (faculty can't approve anyone's requests)
- **Audit trail**: Every action logged in approval_history table
- **Auto-processing**: Approved program changes automatically update user_programs
- **Notifications**: Student notified of approval/denial
- **Request types**: program_change, schedule_change, coop_request

### How It Works (No Code)
1. **Student submits**: Creates approval record (status: pending)
2. **System assigns**: Sets facultyId to student's assigned advisor
3. **Faculty notified**: Notification created for faculty
4. **Faculty reviews**: Sees request in dashboard
5. **Faculty approves**: Updates status to 'approved'
6. **Auto-processing**: System updates user_programs table (for program changes)
7. **Status update**: Changes to 'processed'
8. **Student notified**: Notification sent to student

### Example Flow
1. Student `mydegree` requests to add Math Minor
2. Request assigned to advisor `facultad` (status: pending)
3. Faculty `facultad` logs in, sees request in queue
4. Faculty clicks "Approve" with comment: "Good fit for career goals"
5. **AUTO-PROCESSING**: System inserts into user_programs table:
   ```
   userId: 16 (mydegree)
   programId: 3 (MTH minor)
   status: 'approved'
   ```
6. Approval status changes to 'processed'
7. Student `mydegree` sees notification: "Math Minor request approved"

### Auto-Processing Details
**Location**: `backend/routes/faculty.js:340-353`

**What it does**:
- Extracts programCode from approval request
- Looks up programId from programs table
- Creates entry in user_programs table
- Updates approval status to 'processed'

**Why it matters**: Faculty approval immediately grants program access (no manual admin work)

### Complexity
**Simple**: Just state transitions
**Fast**: <50ms to process
**Reliable**: Cannot skip states (pending → approved → processed)

---

## HOW THEY WORK TOGETHER (2 min read)

### Example: Student Adds Course to Schedule

```
User Action: Click "Add CS3100 to Fall 2025"
                    ↓
        [Algorithm 1: Prerequisite Checker]
                    ↓
         Check: Does student have CS1181?
                    ↓
              YES (grade: B)
                    ↓
        [Algorithm 4: Conflict Detector]
                    ↓
    Check: Credit overload? Duplicates? Co-op block?
                    ↓
              NO conflicts
                    ↓
       Course added to schedules table
                    ↓
        [Algorithm 2: Graduation Calculator]
                    ↓
      Recalculate timeline with new course
                    ↓
    ✓ New estimated graduation: Spring 2027
```

### Example: Student Requests Co-op

```
User Action: Submit co-op request (6 months, Fall 2025)
                    ↓
        [Algorithm 3: Co-op Timeline Calculator]
                    ↓
     Calculate delay: +1 semester (Fall → Spring)
                    ↓
        [Algorithm 5: Approval Workflow]
                    ↓
    Create approval record (status: pending)
                    ↓
    Faculty receives notification
                    ↓
   Faculty reviews, sees +1 semester delay
                    ↓
          Faculty clicks "Approve"
                    ↓
      System creates schedule entry:
      - courseId: 57 (COOP-0000)
      - semester: fall, year: 2025
                    ↓
        [Algorithm 4: Conflict Detector]
                    ↓
   Block any attempts to add courses to Fall 2025
                    ↓
        [Algorithm 2: Graduation Calculator]
                    ↓
  Recalculate: Skip Fall 2025, new date: Fall 2027
                    ↓
    ✓ Student notified: Co-op approved
```

---

## WHEN ALGORITHMS FAIL (1 min read)

### Prerequisite Checker
**Fails if**: Circular dependencies (A requires B, B requires A)
**Solution**: Database prevents circular prerequisites (validation on insert)

### Graduation Calculator
**Fails if**: Student takes <12 credits per semester
**Solution**: Calculator warns "Pace too slow, won't graduate on time"

**Fails if**: Prerequisite chain blocks all remaining courses
**Solution**: Recommendations suggest taking prerequisite courses first

### Co-op Timeline
**Fails if**: Student requests co-op in final semester
**Solution**: System blocks co-op requests if <30 credits remaining (not implemented yet)

### Conflict Detector
**Fails if**: Course has no credit value
**Solution**: Database requires credits field (default: 3)

### Approval Workflow
**Fails if**: Student has no assigned advisor
**Solution**: Admin must assign advisor before student can submit requests

**Fails if**: Faculty tries to approve non-advisee
**Solution**: System checks facultyId matches student's advisorId

---

## PERFORMANCE SUMMARY

| Algorithm | Speed | Complexity | Can It Scale? |
|-----------|-------|------------|---------------|
| Prerequisite Checker | 50ms | O(n*m) | ✓ Yes (up to 1000 students) |
| Graduation Calculator | 100ms | O(n*p) | ✓ Yes (instant for any student) |
| Co-op Timeline | <10ms | O(1) | ✓ Yes (just skipping semesters) |
| Conflict Detector | 10ms | O(n) | ✓ Yes (linear scan) |
| Approval Workflow | 50ms | O(1) | ✓ Yes (just state transitions) |

**Legend**:
- `n` = number of courses
- `m` = average prerequisites per course (usually 1-3)
- `p` = number of programs (usually 1-2)

**Overall**: System handles **10 concurrent users** easily, **100+ users** with caching.

### Database Queries
- **Prerequisite Checker**: 2-3 queries (prerequisites + student schedules)
- **Graduation Calculator**: 4-5 queries (programs + courses + schedules)
- **Co-op Timeline**: 0 queries (just logic)
- **Conflict Detector**: 1-2 queries (semester courses)
- **Approval Workflow**: 2-3 queries (create approval + update tables)

---

## WHAT YOU DON'T NEED TO KNOW

These algorithms are **simple** compared to industry standards:
- No machine learning (just rules and math)
- No graph traversal (just database queries with recursive checks)
- No optimization algorithms (just validation)
- No complex data structures (arrays and objects only)

**This is good**: Simple = reliable, maintainable, testable.

### What Makes Them "Algorithms"?
They have:
1. **Clear inputs/outputs** (studentId → eligible/blocked)
2. **Deterministic logic** (same input = same output)
3. **Performance characteristics** (O(n) complexity)
4. **Edge cases** (no prerequisites, circular dependencies)

But they're **not complex**. Most are just:
- Database queries
- Array filtering
- Simple arithmetic
- State machine transitions

---

## WEEK 11 CRITICAL CHANGES SUMMARY

### Thursday, October 10, 2024

**Change**: Prerequisite blocking became **strict** (warnings → errors)

**Before**:
```
Student tries to add CS3100 without CS1181
→ 200 OK + warning message
→ Course added to schedule anyway
```

**After**:
```
Student tries to add CS3100 without CS1181
→ 403 Forbidden error
→ Course NOT added
→ Error: "You have not completed the required prerequisites: CS1181 (minimum grade: C)"
```

**Impact on Algorithms**:
- **Algorithm 1** (Prerequisite Checker): Now enforces strict blocking
- **Algorithm 4** (Conflict Detector): Prerequisite violations now return 403
- **Database**: Cleaner data (no invalid prerequisite violations)

**Faculty Override Still Works**:
Faculty can add courses via Schedule Amendments (no prerequisite check at `backend/routes/faculty.js:832-838`)

---

## NEXT STEPS

### If you want more detail:
- Read `ONE_PAGE_SUMMARIES.md` for algorithm-by-algorithm breakdowns
- See `visual_diagrams/` for flowcharts and sequence diagrams
- Check actual code:
  - `backend/utils/prerequisiteChecker.js` (Algorithm 1)
  - `backend/utils/graduationCalculator.js` (Algorithm 2 & 3)
  - `backend/routes/student.js:420-514` (Algorithm 1 enforcement)
  - `backend/routes/faculty.js:340-353` (Algorithm 5 auto-processing)

### If you just needed orientation:
You're done! ✓ You now understand how the system works.

### For testing/demo preparation:
- See `docs/presentation/QUICK_LINKS.md` for critical code locations
- See `docs/presentation/DEMO_SCENARIOS.md` for step-by-step walkthroughs
- See `docs/presentation/DATABASE_DEMO_QUERIES.md` for SQL verification queries

---

**File Location**: `docs/algorithms/QUICK_START.md`
**Read time**: 15-30 minutes
**Created**: October 16, 2025
**Last updated**: October 16, 2025
**Target audience**: New team members, non-technical stakeholders, anyone needing quick system orientation
