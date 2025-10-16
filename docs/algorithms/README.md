# DegreeAdmin Algorithms Documentation

**Purpose**: Comprehensive documentation of DegreeAdmin's 5 core algorithms
**Target Audience**: New team members, developers, stakeholders, anyone wanting to understand system behavior
**Documentation Type**: Quick reference (no code required)

---

## 📚 DOCUMENTATION STRUCTURE

```
docs/algorithms/
├── README.md                           ← You are here (start here for navigation)
├── QUICK_START.md                      ← 15-30 min overview (best for orientation)
├── ONE_PAGE_SUMMARIES.md               ← Detailed breakdowns (5-10 min per algorithm)
└── visual_diagrams/
    └── DIAGRAMS.md                     ← Mermaid flowcharts (all 7 diagrams)
```

---

## 🚀 QUICK NAVIGATION

### "I want to understand the system in 15 minutes"
→ Read **[QUICK_START.md](./QUICK_START.md)**

### "I want to see visual diagrams"
→ See **[visual_diagrams/DIAGRAMS.md](./visual_diagrams/DIAGRAMS.md)**

### "I need implementation details (without reading code)"
→ Read **[ONE_PAGE_SUMMARIES.md](./ONE_PAGE_SUMMARIES.md)**

### "I need actual source code"
→ See **Source Code References** section below

### "I'm preparing for a demo/presentation"
→ See **[docs/presentation/](../presentation/)** folder

---

## 🧠 THE 5 CORE ALGORITHMS

| # | Algorithm | What It Does | Read Time | Critical? |
|---|-----------|-------------|-----------|-----------|
| 1 | **Prerequisite Checker** | Validates course eligibility | 3 min | ⭐ Yes (Week 11 change) |
| 2 | **Graduation Calculator** | Estimates graduation date | 3 min | ⭐ Yes |
| 3 | **Co-op Timeline Impact** | Calculates co-op delays | 3 min | ⭐ Yes (Week 9 fix) |
| 4 | **Conflict Detector** | Finds schedule problems | 3 min | Yes |
| 5 | **Approval Workflow** | Processes faculty approvals | 3 min | ⭐ Yes (auto-processing) |

**Total Read Time**: 15-30 minutes (QUICK_START.md)

---

## 📖 READING GUIDE

### For New Team Members (Onboarding)
**Time Available**: 15-30 minutes
**Goal**: Understand "what" and "why" without implementation details

**Path**:
1. Read [QUICK_START.md](./QUICK_START.md) (15-30 min)
2. Browse [visual_diagrams/DIAGRAMS.md](./visual_diagrams/DIAGRAMS.md) (5 min)
3. ✅ Done! You now understand how the system works.

**Optional**: Read [ONE_PAGE_SUMMARIES.md](./ONE_PAGE_SUMMARIES.md) for specific algorithms you'll be working on.

---

### For Developers (Need to Modify Code)
**Time Available**: 1-2 hours
**Goal**: Deep understanding of implementation logic

**Path**:
1. Read [QUICK_START.md](./QUICK_START.md) (15-30 min) - Get overview
2. Read relevant section in [ONE_PAGE_SUMMARIES.md](./ONE_PAGE_SUMMARIES.md) (5-10 min per algorithm)
3. Review [visual_diagrams/DIAGRAMS.md](./visual_diagrams/DIAGRAMS.md) (10 min)
4. Read actual source code (see references below)
5. Run tests to see algorithms in action

**Example**: If modifying prerequisite checker:
- Read "Algorithm 1" in QUICK_START.md (3 min)
- Read "Algorithm 1" in ONE_PAGE_SUMMARIES.md (10 min)
- View Diagram 1 in visual_diagrams/DIAGRAMS.md (2 min)
- Read `backend/utils/prerequisiteChecker.js` (20 min)
- Run prerequisite checker tests (10 min)

---

### For Stakeholders (Non-Technical)
**Time Available**: 15 minutes
**Goal**: Understand system capabilities and constraints

**Path**:
1. Read [QUICK_START.md](./QUICK_START.md) - Focus on "The Big Picture" section (2 min)
2. Skim algorithm summaries (3 min each = 15 min total)
3. Review [visual_diagrams/DIAGRAMS.md](./visual_diagrams/DIAGRAMS.md) - Just look at diagrams (5 min)
4. ✅ Done! You can now discuss system behavior intelligently.

**Focus Areas**:
- What each algorithm does (not how)
- Why algorithms matter (business impact)
- When algorithms fail (edge cases)

---

### For QA/Testing Team
**Time Available**: 30-45 minutes
**Goal**: Understand test scenarios and edge cases

**Path**:
1. Read [QUICK_START.md](./QUICK_START.md) (20 min)
2. Read "Edge Cases" and "Testing Scenarios" in [ONE_PAGE_SUMMARIES.md](./ONE_PAGE_SUMMARIES.md) (15 min)
3. See [docs/presentation/DATABASE_DEMO_QUERIES.md](../presentation/DATABASE_DEMO_QUERIES.md) for SQL verification queries

**Key Sections**:
- "When Algorithms Fail" (QUICK_START.md)
- "Edge Cases" tables (ONE_PAGE_SUMMARIES.md)
- "Testing Scenarios" (ONE_PAGE_SUMMARIES.md)

---

## 🔗 SOURCE CODE REFERENCES

### Algorithm 1: Prerequisite Checker
- **Primary Logic**: `backend/utils/prerequisiteChecker.js`
- **Enforcement (Students)**: `backend/routes/student.js:456-514`
- **Override (Faculty)**: `backend/routes/faculty.js:832-838`
- **Grade Comparison**: `backend/utils/prerequisiteChecker.js:96-104`

### Algorithm 2: Graduation Calculator
- **Primary Logic**: `backend/utils/graduationCalculator.js`
- **Timeline Calculation**: `backend/utils/graduationCalculator.js:423-463`
- **Pace Warning**: `backend/utils/graduationCalculator.js:234-251`
- **Current Semester Detection**: `backend/utils/graduationCalculator.js:355-373`

### Algorithm 3: Co-op Timeline Impact
- **Semester Blocking (Students)**: `backend/routes/student.js:420-436`
- **Faculty Schedule Creation**: `backend/routes/faculty.js:1146-1153`
- **Timeline Integration**: `backend/utils/graduationCalculator.js:448-460`
- **Co-op Detection**: `backend/utils/graduationCalculator.js:62-68`

### Algorithm 4: Conflict Detector
- **All Checks**: `backend/routes/student.js:456-514`
- **Credit Calculation**: Integrated in route handler
- **Duplicate Check**: Database query in route
- **Uses**: Algorithm 1 (prerequisites) + Algorithm 3 (co-op blocking)

### Algorithm 5: Approval Workflow
- **Faculty Approval**: `backend/routes/faculty.js:310-395`
- **Auto-Processing**: `backend/routes/faculty.js:340-353`
- **Student Submit**: `backend/routes/student.js` (approval creation)
- **State Machine**: Database status field + audit trail

---

## ⚡ PERFORMANCE SUMMARY

| Algorithm | Typical Time | Complexity | Database Queries |
|-----------|-------------|------------|------------------|
| Prerequisite Checker | 50ms | O(n*m) | 2-4 queries |
| Graduation Calculator | 100ms | O(n*p) | 5-10 queries |
| Co-op Timeline | <10ms | O(1) | 1 query |
| Conflict Detector | 10ms | O(n) | 5-7 queries |
| Approval Workflow | 50ms | O(1) | 2-4 queries |

**Overall System**: Handles 10+ concurrent users easily, 100+ with caching

---

## 🔥 CRITICAL CHANGES HISTORY

### Week 11 Thursday (October 10, 2024) - Prerequisite Blocking
**What Changed**: Prerequisite violations now return 403 error (before: warnings)
**Impact**: Cleaner database, stricter validation, better UX
**Location**: `backend/routes/student.js:456-514`
**Documentation**: See QUICK_START.md "Week 11 Critical Changes" section

### Week 9 (September 2024) - Co-op Semester Blocking
**What Changed**: System blocks adding courses to co-op semesters
**Impact**: Fixes timeline calculation, prevents student confusion
**Location**: `backend/routes/student.js:420-436` and `backend/routes/faculty.js:1146-1153`
**Documentation**: See QUICK_START.md "Algorithm 3" section

---

## 📊 VISUAL DIAGRAMS

All diagrams available in **[visual_diagrams/DIAGRAMS.md](./visual_diagrams/DIAGRAMS.md)**:

1. **Prerequisite Checker Flow** - Shows recursive prerequisite validation
2. **Graduation Calculator Flow** - Shows timeline calculation with co-op
3. **Co-op Timeline Impact** - Compares timelines with/without co-op
4. **Conflict Detector** - Shows all validation checks
5. **Approval Workflow State Machine** - Shows state transitions
6. **Full System Integration** - Shows how all algorithms work together
7. **Week 11 Change Impact** - Before/after comparison

**Format**: Mermaid (renders automatically in GitHub, VS Code, GitLab)

---

## 🎯 ALGORITHM INTERACTION MAP

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER ACTIONS                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ Add Course   │  │ Request Co-op│  │ Faculty      │          │
│  │              │  │              │  │ Approve      │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
└─────────┼──────────────────┼──────────────────┼─────────────────┘
          │                  │                  │
          ↓                  ↓                  ↓
┌─────────────────────────────────────────────────────────────────┐
│                    ALGORITHM LAYER                              │
│                                                                 │
│  ┌────────────┐   ┌────────────┐   ┌────────────┐             │
│  │ Algorithm 1│   │ Algorithm 3│   │ Algorithm 5│             │
│  │ Prerequisite   │ Co-op      │   │ Approval   │             │
│  │ Checker    │   │ Timeline   │   │ Workflow   │             │
│  └─────┬──────┘   └─────┬──────┘   └─────┬──────┘             │
│        │                 │                 │                    │
│        ↓                 ↓                 ↓                    │
│  ┌────────────┐                                                │
│  │ Algorithm 4│   ← Uses 1 & 3                                 │
│  │ Conflict   │                                                │
│  │ Detector   │                                                │
│  └─────┬──────┘                                                │
│        │                                                        │
│        ↓                                                        │
│  ┌────────────┐   ← Uses all above                             │
│  │ Algorithm 2│                                                │
│  │ Graduation │                                                │
│  │ Calculator │                                                │
│  └─────┬──────┘                                                │
└────────┼────────────────────────────────────────────────────────┘
         │
         ↓
┌─────────────────────────────────────────────────────────────────┐
│                      DATABASE LAYER                             │
│  users | programs | courses | schedules | user_programs        │
│  approvals | prerequisites | notifications                      │
└─────────────────────────────────────────────────────────────────┘
```

**Key Points**:
- Algorithm 4 depends on Algorithms 1 & 3
- Algorithm 2 uses results from all other algorithms
- Algorithm 5 is independent (just state machine)

---

## 🧪 TESTING RESOURCES

### Unit Tests
```bash
# Run all algorithm tests
npm test

# Run specific algorithm tests
npm test prerequisiteChecker
npm test graduationCalculator
npm test approvalWorkflow
```

### Integration Tests
See `verification/` folder for comprehensive test scripts:
- `verification/scripts/test_prerequisite_blocking.sh` - Algorithm 1
- `verification/scripts/test_graduation_timeline.sh` - Algorithm 2
- `verification/scripts/test_coop_blocking.sh` - Algorithm 3

### Database Verification
See [docs/presentation/DATABASE_DEMO_QUERIES.md](../presentation/DATABASE_DEMO_QUERIES.md) for SQL queries:
- Query 13: Prerequisite relationships
- Query 27: Prerequisite violations (should be zero after Week 11)
- Query 43: Co-op semester blocking verification
- Query 45: Auto-processing verification

---

## 📝 CONTRIBUTING TO DOCUMENTATION

### Adding New Algorithms
If you add a new core algorithm:

1. **Update QUICK_START.md**:
   - Add to "Big Picture" table
   - Add 3-minute section with flow, rules, examples
   - Update "How They Work Together" if needed

2. **Update ONE_PAGE_SUMMARIES.md**:
   - Add full-page breakdown with inputs/outputs
   - Document all edge cases
   - Add testing scenarios

3. **Create Mermaid Diagram**:
   - Add flowchart to visual_diagrams/DIAGRAMS.md
   - Keep it simple (5-10 nodes max)
   - Use colors for states (green=success, red=blocked, yellow=warning)

4. **Update This README**:
   - Add to "5 Core Algorithms" table
   - Add source code references
   - Update performance summary

### Updating Existing Documentation
- Keep QUICK_START.md under 30 min read time
- Keep diagrams simple and visual
- Add real examples (not hypotheticals)
- Update "Critical Changes History" for major changes

---

## 🔍 RELATED DOCUMENTATION

### Presentation/Demo Materials
- **[docs/presentation/QUICK_LINKS.md](../presentation/QUICK_LINKS.md)** - Fast navigation for live demos
- **[docs/presentation/PRESENTATION_REFERENCE.md](../presentation/PRESENTATION_REFERENCE.md)** - Comprehensive reference with code snippets
- **[docs/presentation/DEMO_SCENARIOS.md](../presentation/DEMO_SCENARIOS.md)** - Step-by-step demo scripts
- **[docs/presentation/DATABASE_DEMO_QUERIES.md](../presentation/DATABASE_DEMO_QUERIES.md)** - SQL verification queries

### Verification/Testing
- **[verification/README.md](../../verification/README.md)** - Verification framework overview
- **[verification/FINDINGS.md](../../verification/FINDINGS.md)** - Test results and compliance
- **[verification/HOW_TO_USE_VERIFICATION.md](../../verification/HOW_TO_USE_VERIFICATION.md)** - Testing guide

### Requirements
- **[DegreeAdmin_Requirements.md](../../DegreeAdmin_Requirements.md)** - Original requirements (76 items)
- **[PROJECT_SUMMARY.md](../../PROJECT_SUMMARY.md)** - High-level project overview

---

## 📞 SUPPORT

### Questions About Algorithms?
1. Check if answered in QUICK_START.md or ONE_PAGE_SUMMARIES.md
2. Review relevant diagram in visual_diagrams/DIAGRAMS.md
3. Read source code (see "Source Code References" above)
4. Ask team member or create GitHub issue

### Found a Bug in Algorithm?
1. Check "Edge Cases" section in ONE_PAGE_SUMMARIES.md
2. Verify with database queries (DATABASE_DEMO_QUERIES.md)
3. Run relevant tests (`npm test <algorithm>`)
4. Create GitHub issue with reproduction steps

### Need Algorithm Modified?
1. Understand current behavior (read documentation)
2. Check performance implications (see "Performance Summary")
3. Consider edge cases (see ONE_PAGE_SUMMARIES.md)
4. Update all documentation when changing code

---

## 📅 MAINTENANCE

**Documentation Owner**: Development Team
**Last Updated**: October 16, 2025
**Next Review**: When algorithms change significantly
**Format**: Markdown (GitHub-compatible)

### When to Update Documentation
- ✅ New algorithm added
- ✅ Existing algorithm logic changes
- ✅ Performance characteristics change
- ✅ New edge cases discovered
- ✅ Week-specific critical changes (like Week 11)

### Documentation Quality Standards
- ✅ No code in QUICK_START.md (keep high-level)
- ✅ Real examples (use actual test accounts: mydegree, planacad, facultad)
- ✅ Clear diagrams (use Mermaid, keep simple)
- ✅ Performance metrics (include typical timings)
- ✅ Edge cases documented (what breaks, what doesn't)

---

## 🎓 LEARNING PATH

### Beginner (0-1 weeks on project)
**Goal**: Understand what the system does

1. Read QUICK_START.md (30 min)
2. Browse visual_diagrams/DIAGRAMS.md (10 min)
3. Run the app and try user actions (30 min)
4. ✅ You can now explain the system to others

### Intermediate (1-4 weeks on project)
**Goal**: Understand how the system works

1. Review QUICK_START.md (refresh)
2. Read ONE_PAGE_SUMMARIES.md (50 min)
3. Read source code for algorithms you'll modify (1-2 hours)
4. Run tests and verify behavior (30 min)
5. ✅ You can now modify algorithms safely

### Advanced (1+ months on project)
**Goal**: Optimize and extend the system

1. Deep dive into specific algorithms (read code, tests, edge cases)
2. Understand database schema and queries (DATABASE_DEMO_QUERIES.md)
3. Review performance characteristics and bottlenecks
4. Consider architectural improvements
5. ✅ You can now design new features and optimize performance

---

**Welcome to DegreeAdmin! 🎉**

Start with [QUICK_START.md](./QUICK_START.md) to understand the system in 15 minutes.
