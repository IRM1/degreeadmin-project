# DegreeAdmin Algorithm Diagrams

This file contains all Mermaid diagrams for the 5 core algorithms. These can be viewed directly in GitHub or exported to PNG for presentations.

---

## DIAGRAM 1: Prerequisite Checker Flow

```mermaid
flowchart TD
    Start([Student wants to add CS3100]) --> CheckPrereq{Does CS3100<br/>have prerequisites?}

    CheckPrereq -->|No| Success1[✓ Eligible<br/>No prerequisites required]
    CheckPrereq -->|Yes| GetPrereqs[Get prerequisites:<br/>CS1181 required C]

    GetPrereqs --> CheckCompletion{Did student<br/>complete CS1181?}

    CheckCompletion -->|No| Blocked1[✗ BLOCKED<br/>Missing CS1181]
    CheckCompletion -->|Yes| CheckGrade{Grade ≥ C?}

    CheckGrade -->|No D or F| Blocked2[✗ BLOCKED<br/>Insufficient grade]
    CheckGrade -->|Yes A, B, or C| CheckRecursive{Does CS1181<br/>have prerequisites?}

    CheckRecursive -->|No| Success2[✓ Eligible<br/>All prerequisites met]
    CheckRecursive -->|Yes| GetPrereqs2[Get CS1181 prerequisites:<br/>CS1180 required C]

    GetPrereqs2 --> CheckCompletion2{Did student<br/>complete CS1180?}

    CheckCompletion2 -->|No| Blocked3[✗ BLOCKED<br/>Missing CS1180]
    CheckCompletion2 -->|Yes| CheckGrade2{Grade ≥ C?}

    CheckGrade2 -->|No| Blocked4[✗ BLOCKED<br/>Insufficient grade in CS1180]
    CheckGrade2 -->|Yes| Success3[✓ ELIGIBLE FOR CS3100<br/>All chain complete]

    style Success1 fill:#90EE90
    style Success2 fill:#90EE90
    style Success3 fill:#90EE90
    style Blocked1 fill:#FFB6C1
    style Blocked2 fill:#FFB6C1
    style Blocked3 fill:#FFB6C1
    style Blocked4 fill:#FFB6C1
```

**Complexity**: O(n*m) where n = courses, m = prerequisites per course
**Performance**: ~50ms for typical 2-3 level chain
**Week 11 Change**: Blocked states now return 403 Forbidden (before: warnings)

---

## DIAGRAM 2: Graduation Calculator Flow

```mermaid
flowchart TD
    Start([Calculate Graduation Timeline]) --> GetPrograms[Get student's active programs<br/>BSCS 120 credits + MTH Minor 18 credits]

    GetPrograms --> SumRequired[Total required: 138 credits]

    SumRequired --> DedupeShared{Do programs share courses?}
    DedupeShared -->|Yes| Dedupe[Deduplicate shared courses<br/>CS1180 counts for both<br/>Actual needed: ~130 credits]
    DedupeShared -->|No| Dedupe

    Dedupe --> GetCompleted[Query completed courses<br/>status = 'completed'<br/>Sum credits: 45 credits]

    GetCompleted --> CalcRemaining[Remaining: 130 - 45 = 85 credits]

    CalcRemaining --> CheckPlanned{Student has<br/>planned courses?}

    CheckPlanned -->|Yes| AccountPlanned[Account for planned semesters<br/>3 semesters with avg 12 credits = 36<br/>Remaining: 85 - 36 = 49]
    CheckPlanned -->|No| AccountPlanned

    AccountPlanned --> CheckCoop{Student has<br/>co-op semesters?}

    CheckCoop -->|Yes| SkipCoop[Skip co-op semesters in count<br/>Fall 2025 has COOP-0000<br/>Don't count toward graduation]
    CheckCoop -->|No| SkipCoop

    SkipCoop --> DivideByPace[Remaining semesters:<br/>49 ÷ 15 credits/sem = 3.27<br/>Round up: 4 semesters]

    DivideByPace --> AddToDate[Current: Fall 2024<br/>Add 4 semesters:<br/>Fall → Spring → Summer → Fall]

    AddToDate --> CheckPace{Average pace<br/>< 12 credits?}

    CheckPace -->|Yes| Warning[⚠️ Pace Warning<br/>9.5 credits/sem may delay<br/>graduation by 2 semesters]
    CheckPace -->|No| NoWarning[✓ On track]

    Warning --> Result[📅 Estimated Graduation:<br/>Spring 2027 or later]
    NoWarning --> Result[📅 Estimated Graduation:<br/>Spring 2027]

    style Result fill:#87CEEB
    style Warning fill:#FFD700
    style NoWarning fill:#90EE90
```

**Complexity**: O(n*p) where n = courses, p = programs
**Performance**: ~100ms including database queries
**Key Feature**: Automatically skips co-op semesters when counting

---

## DIAGRAM 3: Co-op Timeline Impact

```mermaid
flowchart TD
    Start([Student requests 6-month co-op<br/>Fall 2025]) --> CalcDuration{How many<br/>semesters?}

    CalcDuration -->|6 months| OneSem[1 semester delay]
    CalcDuration -->|12 months| TwoSem[2 semester delay]

    OneSem --> CheckBlock{Can student take<br/>courses during co-op?}
    TwoSem --> CheckBlock

    CheckBlock -->|No| Block[System blocks Fall 2025<br/>Creates schedule entry:<br/>courseId: 57 COOP-0000]

    Block --> Timeline1[Original timeline NO co-op]
    Timeline1 --> T1Fall24[Fall 2024: Sem 1]
    T1Fall24 --> T1Spr25[Spring 2025: Sem 2]
    T1Spr25 --> T1Fall25[Fall 2025: Sem 3]
    T1Fall25 --> T1Spr26[Spring 2026: Sem 4]
    T1Spr26 --> Grad1[✓ Graduate Spring 2026]

    Block --> Timeline2[New timeline WITH co-op]
    Timeline2 --> T2Fall24[Fall 2024: Sem 1]
    T2Fall24 --> T2Spr25[Spring 2025: Sem 2]
    T2Spr25 --> T2CoopFall25[🚫 COOP Fall 2025<br/>Blocked - no courses]
    T2CoopFall25 --> T2Spr26[Spring 2026: Sem 3]
    T2Spr26 --> T2Fall26[Fall 2026: Sem 4]
    T2Fall26 --> Grad2[✓ Graduate Fall 2026]

    Grad1 --> Compare[Delay: +1 semester<br/>6 months later]
    Grad2 --> Compare

    Compare --> Detector[Algorithm 4: Conflict Detector<br/>Blocks adding courses to Fall 2025]

    Detector --> GradCalc[Algorithm 2: Graduation Calculator<br/>Skips Fall 2025 when counting]

    style T2CoopFall25 fill:#FFB6C1
    style Grad1 fill:#90EE90
    style Grad2 fill:#FFD700
    style Compare fill:#87CEEB
```

**Complexity**: O(1) - just date arithmetic
**Performance**: <10ms
**Week 9 Fix**: System now blocks adding courses to co-op semesters (403 error)

---

## DIAGRAM 4: Conflict Detector

```mermaid
flowchart TD
    Start([Student adds course<br/>to Fall 2025]) --> GetSemester[Get all courses in Fall 2025]

    GetSemester --> Check1{Check 1:<br/>Duplicate course?}

    Check1 -->|Yes| Block1[✗ BLOCKED<br/>CS1180 already in schedule]
    Check1 -->|No| Check2{Check 2:<br/>Co-op semester?}

    Check2 -->|Yes COOP-0000 exists| Block2[✗ BLOCKED<br/>Cannot add courses to<br/>co-op semester]
    Check2 -->|No| Check3{Check 3:<br/>Prerequisites met?}

    Check3 -->|No| Block3[✗ BLOCKED<br/>Missing CS1181<br/>Required grade: C]
    Check3 -->|Yes| Check4{Check 4:<br/>Credit count}

    Check4 --> CountCredits[Sum all course credits<br/>CS1180 3 + MTH2300 4 +<br/>CEG2350 4 + ENG1100 3 +<br/>CS1181 4 + MIS2000 3 = 21]

    CountCredits --> CheckOverload{Total ≥ 21<br/>credits?}

    CheckOverload -->|Yes| Warn1[⚠️ WARNING<br/>Credit overload<br/>Recommend max 18]
    CheckOverload -->|No| CheckUnderload{Total < 12<br/>credits?}

    CheckUnderload -->|Yes| Warn2[⚠️ WARNING<br/>Credit underload<br/>Not full-time]
    CheckUnderload -->|No| Success[✓ ALLOWED<br/>No conflicts detected]

    Warn1 --> FacultyReview[Faculty can override<br/>via Schedule Amendment]
    Warn2 --> FacultyReview

    style Block1 fill:#FFB6C1
    style Block2 fill:#FFB6C1
    style Block3 fill:#FFB6C1
    style Warn1 fill:#FFD700
    style Warn2 fill:#FFD700
    style Success fill:#90EE90
    style FacultyReview fill:#87CEEB
```

**Complexity**: O(n) where n = courses in semester
**Performance**: ~10ms
**Checks**: Duplicates, Co-op block, Prerequisites, Credit limits

---

## DIAGRAM 5: Approval Workflow State Machine

```mermaid
stateDiagram-v2
    [*] --> Pending: Student submits request<br/>(program change, co-op, etc.)

    Pending --> Approved: Faculty clicks Approve<br/>✓ Comment: "Good fit"
    Pending --> Denied: Faculty clicks Deny<br/>✗ Comment: "Not aligned with major"
    Pending --> Cancelled: Student withdraws request

    Approved --> Processed: System auto-processes<br/>Updates user_programs table

    Denied --> [*]: End - no changes
    Cancelled --> [*]: End - no changes
    Processed --> [*]: ✓ Complete<br/>Student notified

    note right of Pending
        Only assigned advisor can approve
        All actions logged in audit trail
        Student receives notifications
    end note

    note right of Processed
        Auto-processing for program changes:
        - Extract programCode
        - Lookup programId
        - Insert user_programs entry
        - Status: 'approved'
    end note
```

### Approval Workflow Detailed Flow

```mermaid
flowchart TD
    Start([Student mydegree submits<br/>Add Math Minor]) --> Create[Create approval record<br/>studentId: 16<br/>requestType: program_change<br/>requestData: programCode MTH<br/>status: pending]

    Create --> Assign[System assigns to advisor<br/>facultyId: 6 facultad]

    Assign --> Notify1[Create notification for faculty<br/>type: approval_request<br/>userId: 6]

    Notify1 --> Wait[Request appears in<br/>faculty dashboard queue]

    Wait --> FacultyLogin[Faculty facultad logs in<br/>Sees pending request]

    FacultyLogin --> Review{Faculty<br/>decision?}

    Review -->|Approve| UpdateApproved[Update approval<br/>status: approved<br/>respondedAt: now<br/>facultyComments: Good fit]

    Review -->|Deny| UpdateDenied[Update approval<br/>status: denied<br/>respondedAt: now<br/>facultyComments: Not aligned]

    UpdateDenied --> NotifyDenied[Notify student<br/>Request denied]
    NotifyDenied --> End1([End])

    UpdateApproved --> AutoProcess[🤖 AUTO-PROCESSING<br/>backend/routes/faculty.js:340-353]

    AutoProcess --> Extract[Extract programCode: MTH]
    Extract --> Lookup[Lookup programId: 3]
    Lookup --> Insert[INSERT INTO user_programs<br/>userId: 16<br/>programId: 3<br/>status: approved<br/>enrolledAt: now]

    Insert --> UpdateProcessed[Update approval<br/>status: processed]

    UpdateProcessed --> NotifyApproved[Notify student<br/>Math Minor request approved]

    NotifyApproved --> Success[✓ mydegree now enrolled<br/>in Math Minor]

    Success --> End2([End])

    style AutoProcess fill:#87CEEB
    style Insert fill:#90EE90
    style Success fill:#90EE90
    style NotifyDenied fill:#FFB6C1
```

**Complexity**: O(1) - simple state transitions
**Performance**: ~50ms
**Key Feature**: Auto-processing eliminates manual admin work

---

## DIAGRAM 6: Full System Integration

```mermaid
flowchart TD
    subgraph "User Actions"
        A1[Student: Add Course]
        A2[Student: Request Co-op]
        A3[Faculty: Approve Request]
    end

    subgraph "Algorithm 1: Prerequisite Checker"
        P1[Check prerequisites]
        P2{Met?}
        P3[✓ Eligible]
        P4[✗ Blocked]
    end

    subgraph "Algorithm 4: Conflict Detector"
        C1[Check conflicts]
        C2{Credit overload?<br/>Duplicates?<br/>Co-op block?}
        C3[✓ No conflicts]
        C4[⚠️ Warning]
    end

    subgraph "Algorithm 3: Co-op Timeline"
        T1[Detect co-op semester]
        T2[Block course adds]
        T3[Calculate delay]
    end

    subgraph "Algorithm 5: Approval Workflow"
        W1[Create approval]
        W2[Faculty review]
        W3[Auto-process]
    end

    subgraph "Algorithm 2: Graduation Calculator"
        G1[Recalculate timeline]
        G2[Skip co-op semesters]
        G3[Update graduation date]
    end

    subgraph "Database"
        DB[(PostgreSQL)]
    end

    A1 --> P1
    P1 --> P2
    P2 -->|Yes| P3
    P2 -->|No| P4

    P3 --> C1
    C1 --> C2
    C2 -->|No| C3
    C2 -->|Yes| C4

    C3 --> DB
    DB --> G1
    G1 --> G2
    G2 --> G3

    A2 --> W1
    W1 --> W2
    W2 --> W3
    W3 --> T1
    T1 --> T2
    T2 --> T3
    T3 --> G1

    A3 --> W3

    style P3 fill:#90EE90
    style P4 fill:#FFB6C1
    style C3 fill:#90EE90
    style C4 fill:#FFD700
    style G3 fill:#87CEEB
    style DB fill:#E6E6FA
```

**This diagram shows how all 5 algorithms work together to process user actions.**

---

## DIAGRAM 7: Week 11 Thursday Change Impact

```mermaid
flowchart LR
    subgraph "BEFORE Week 11 Thursday"
        B1[Student: Add CS3100<br/>without CS1181]
        B2[Prerequisite Checker<br/>Prerequisites NOT met]
        B3[⚠️ Return 200 OK<br/>with warning message]
        B4[Course added to schedule<br/>Invalid data in DB]
    end

    subgraph "AFTER Week 11 Thursday"
        A1[Student: Add CS3100<br/>without CS1181]
        A2[Prerequisite Checker<br/>Prerequisites NOT met]
        A3[✗ Return 403 Forbidden<br/>Clear error message]
        A4[Course NOT added<br/>Clean data in DB]
    end

    B1 --> B2
    B2 --> B3
    B3 --> B4

    A1 --> A2
    A2 --> A3
    A3 --> A4

    style B3 fill:#FFD700
    style B4 fill:#FFB6C1
    style A3 fill:#FFB6C1
    style A4 fill:#90EE90

    subgraph "Faculty Override Still Works"
        F1[Faculty: Schedule Amendment]
        F2[No prerequisite check<br/>backend/routes/faculty.js:832-838]
        F3[✓ Course added<br/>with faculty approval]
    end

    F1 --> F2
    F2 --> F3

    style F3 fill:#87CEEB
```

**Key Change**: Student API now strictly enforces prerequisites (403 error)
**Faculty Exception**: Faculty can still override via Schedule Amendments
**Impact**: Cleaner database, better error messages, stricter validation

---

## Diagram Export Instructions

To export these diagrams as PNG files:

### Option 1: Using Mermaid CLI
```bash
npm install -g @mermaid-js/mermaid-cli
mmdc -i DIAGRAMS.md -o prerequisite_flow.png -s 1
```

### Option 2: Using GitHub
1. Push this file to GitHub
2. GitHub will automatically render Mermaid diagrams
3. Take screenshots of rendered diagrams

### Option 3: Using Mermaid Live Editor
1. Visit https://mermaid.live/
2. Copy diagram code
3. Click "Download PNG"

### Option 4: Using VS Code Extension
1. Install "Markdown Preview Mermaid Support" extension
2. Open this file in VS Code
3. Preview and export

---

**File Location**: `docs/algorithms/visual_diagrams/DIAGRAMS.md`
**Created**: October 16, 2025
**Diagrams**: 7 total (5 algorithms + 2 integration views)
**Format**: Mermaid (compatible with GitHub, VS Code, GitLab, etc.)
