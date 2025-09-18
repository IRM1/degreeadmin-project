import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import ApiService from "../services/api";
import ApiTester from "../components/ApiTester";
import MultiSemesterPlanner from "../components/MultiSemesterPlanner";

const StudentDashboard = () => {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [programs, setPrograms] = useState([]);
  const [availablePrograms, setAvailablePrograms] = useState([]);
  const [currentSchedule, setCurrentSchedule] = useState([]);
  const [approvalStatus, setApprovalStatus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  // Multi-semester planner state - lifted to persist across tab switches
  const [multiSemesterPlannerData, setMultiSemesterPlannerData] = useState(null);

  useEffect(() => {
    loadStudentData();
  }, []);

  const loadStudentData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load all student data
      const [profileData, programsData, availableProgramsData, coursesData] =
        await Promise.all([
          ApiService.getStudentProfile(),
          ApiService.getStudentPrograms(),
          ApiService.getPrograms(),
          ApiService.getCourses(),
        ]);

      setProfile(profileData);
      setPrograms(programsData);
      setAvailablePrograms(availableProgramsData);

      // Mock current schedule data
      setCurrentSchedule([
        {
          id: 1,
          course: "CS1180",
          name: "Computer Science I",
          credits: 4,
          semester: "Fall 2024",
          status: "Enrolled",
        },
        {
          id: 2,
          course: "MTH2300",
          name: "Calculus I",
          credits: 4,
          semester: "Fall 2024",
          status: "Enrolled",
        },
        {
          id: 3,
          course: "CS1181",
          name: "Computer Science II",
          credits: 4,
          semester: "Spring 2025",
          status: "Planned",
        },
      ]);

      // Mock approval status data
      setApprovalStatus([
        {
          id: 1,
          type: "Program Change",
          description: "Add Business Analytics Minor",
          status: "Pending",
          date: "2024-09-01",
        },
        {
          id: 2,
          type: "Co-op Request",
          description: "Summer 2025 Co-op Semester",
          status: "Approved",
          date: "2024-08-15",
        },
      ]);
    } catch (error) {
      console.error("Failed to load student data:", error);
      setError("Failed to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case "approved":
        return "#28a745";
      case "pending":
        return "#ffc107";
      case "denied":
        return "#dc3545";
      case "enrolled":
        return "#007bff";
      case "planned":
        return "#6c757d";
      default:
        return "#6c757d";
    }
  };

  // Add this component function after getStatusColor function
  const ProgramManagementSection = ({
    availablePrograms,
    currentPrograms,
    onProgramRequest,
  }) => {
    const [selectedProgram, setSelectedProgram] = useState("");
    const [requestType, setRequestType] = useState("major");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [requestStatus, setRequestStatus] = useState(null);

    const handleProgramRequest = async () => {
      if (!selectedProgram) {
        setRequestStatus({ type: "error", message: "Please select a program" });
        return;
      }

      setIsSubmitting(true);
      setRequestStatus(null);

      try {
        const result = await ApiService.requestProgramAddition(
          selectedProgram,
          requestType
        );
        setRequestStatus({
          type: "success",
          message: `Program request submitted successfully! Request ID: ${
            result.requestId || "N/A"
          }. Awaiting faculty approval.`,
        });
        setSelectedProgram("");

        // Don't reload immediately - let user see the success message
        setTimeout(() => {
          if (onProgramRequest) onProgramRequest();
        }, 3000); // Reload after 3 seconds to show the message
      } catch (error) {
        setRequestStatus({
          type: "error",
          message: "Error submitting request: " + error.message,
        });
      } finally {
        setIsSubmitting(false);
      }
    };

    const getEligiblePrograms = () => {
      if (!availablePrograms) return [];

      // Filter out programs already enrolled in
      const currentProgramIds = currentPrograms?.map((p) => p.id) || [];
      return availablePrograms.filter(
        (program) =>
          !currentProgramIds.includes(program.id) &&
          program.type === requestType
      );
    };

    const eligiblePrograms = getEligiblePrograms();

    return (
      <div
        style={{
          backgroundColor: "white",
          padding: "1.5rem",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
        }}
      >
        <h2
          style={{
            fontSize: "1.25rem",
            fontWeight: "600",
            marginBottom: "1rem",
            borderBottom: "2px solid #007bff",
            paddingBottom: "0.5rem",
          }}
        >
          Request New Program
        </h2>

        {requestStatus && (
          <div
            style={{
              padding: "1rem",
              borderRadius: "4px",
              marginBottom: "1rem",
              backgroundColor:
                requestStatus.type === "success" ? "#d4edda" : "#f8d7da",
              color: requestStatus.type === "success" ? "#155724" : "#721c24",
              border: `1px solid ${
                requestStatus.type === "success" ? "#c3e6cb" : "#f5c6cb"
              }`,
              fontSize: "0.9rem",
            }}
          >
            <strong>
              {requestStatus.type === "success" ? "✓ Success!" : "✗ Error:"}
            </strong>{" "}
            {requestStatus.message}
          </div>
        )}

        <div className="alert alert-info" style={{ marginBottom: "1rem" }}>
          Submit requests for additional majors or minors. All requests require
          faculty approval.
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <label
            style={{
              display: "block",
              marginBottom: "0.5rem",
              fontWeight: "600",
            }}
          >
            Request Type:
          </label>
          <select
            value={requestType}
            onChange={(e) => {
              setRequestType(e.target.value);
              setSelectedProgram(""); // Reset selection when type changes
            }}
            style={{
              width: "100%",
              padding: "0.5rem",
              border: "1px solid #ccc",
              borderRadius: "4px",
              fontSize: "1rem",
            }}
          >
            <option value="major">Major</option>
            <option value="minor">Minor</option>
          </select>
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <label
            style={{
              display: "block",
              marginBottom: "0.5rem",
              fontWeight: "600",
            }}
          >
            Available {requestType}s:
          </label>
          <select
            value={selectedProgram}
            onChange={(e) => setSelectedProgram(e.target.value)}
            style={{
              width: "100%",
              padding: "0.5rem",
              border: "1px solid #ccc",
              borderRadius: "4px",
              fontSize: "1rem",
            }}
          >
            <option value="">Select a {requestType}...</option>
            {eligiblePrograms.map((program) => (
              <option key={program.id} value={program.id}>
                {program.name} ({program.code}) - {program.totalCredits} credits
              </option>
            ))}
          </select>
          {eligiblePrograms.length === 0 && (
            <p
              style={{ fontSize: "0.9rem", color: "#666", marginTop: "0.5rem" }}
            >
              No additional {requestType}s available for request.
            </p>
          )}
        </div>

        <button
          type="button" // Add this to prevent form submission
          onClick={handleProgramRequest}
          disabled={
            !selectedProgram || isSubmitting || eligiblePrograms.length === 0
          }
          className="btn btn-primary"
          style={{ width: "100%" }}
        >
          {isSubmitting
            ? "Submitting Request..."
            : `Request ${
                requestType.charAt(0).toUpperCase() + requestType.slice(1)
              }`}
        </button>
      </div>
    );
  };

  // Replace the CourseBrowserSection component
  const CourseBrowserSection = () => {
    const [allCourses, setAllCourses] = useState([]);
    const [filteredCourses, setFilteredCourses] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [programFilter, setProgramFilter] = useState("all");
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
      loadCourses();
    }, []);

    useEffect(() => {
      filterCourses();
    }, [searchTerm, programFilter, allCourses]);

    const loadCourses = async () => {
      setLoading(true);
      try {
        const courses = await ApiService.getCourses();
        setAllCourses(courses);
        setFilteredCourses(courses);
      } catch (error) {
        console.error("Error loading courses:", error);
      } finally {
        setLoading(false);
      }
    };

    const filterCourses = () => {
      let filtered = [...allCourses];

      // Filter by search term (course code or name)
      if (searchTerm) {
        filtered = filtered.filter(
          (course) =>
            course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
            course.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      // Filter by program
      if (programFilter !== "all") {
        filtered = filtered.filter((course) => {
          switch (programFilter) {
            case "cs":
              return course.code.startsWith("CS");
            case "mth":
              return course.code.startsWith("MTH");
            case "bus":
              return course.code.startsWith("BUS");
            default:
              return true;
          }
        });
      }

      setFilteredCourses(filtered);
    };

    const getPrerequisiteStatus = (course) => {
      if (!course.prerequisites || course.prerequisites.length === 0) {
        return { canTake: true, message: "No prerequisites required" };
      }

      // Mock student completed courses (in real app, this would come from API)
      const completedCourses = [
        { code: "MTH2300", grade: "B" },
        { code: "CS1180", grade: "C" },
      ];

      const unmetPrereqs = course.prerequisites.filter((prereq) => {
        const completed = completedCourses.find(
          (c) => c.code === prereq.courseCode
        );
        if (!completed) return true;

        // Check if grade meets minimum requirement
        const gradeValues = { A: 4, B: 3, C: 2, D: 1, F: 0 };
        return gradeValues[completed.grade] < gradeValues[prereq.minimumGrade];
      });

      if (unmetPrereqs.length === 0) {
        return { canTake: true, message: "Prerequisites met" };
      } else {
        return {
          canTake: false,
          message: `Missing: ${unmetPrereqs
            .map((p) => `${p.courseCode} (min ${p.minimumGrade})`)
            .join(", ")}`,
        };
      }
    };

    return (
      <div
        style={{
          backgroundColor: "white",
          padding: "1.5rem",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
        }}
      >
        <h2
          style={{
            fontSize: "1.25rem",
            fontWeight: "600",
            marginBottom: "1rem",
            borderBottom: "2px solid #17a2b8",
            paddingBottom: "0.5rem",
          }}
        >
          Course Browser
        </h2>

        {/* Search Controls */}
        <div style={{ marginBottom: "1rem" }}>
          <div style={{ marginBottom: "0.75rem" }}>
            <input
              type="text"
              placeholder="Search by course code or name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: "100%",
                padding: "0.5rem",
                border: "1px solid #ccc",
                borderRadius: "4px",
                fontSize: "0.9rem",
              }}
            />
          </div>
          <div>
            <select
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
              style={{
                width: "100%",
                padding: "0.5rem",
                border: "1px solid #ccc",
                borderRadius: "4px",
                fontSize: "0.9rem",
              }}
            >
              <option value="all">All Programs</option>
              <option value="cs">Computer Science</option>
              <option value="mth">Mathematics</option>
              <option value="bus">Business</option>
            </select>
          </div>
        </div>

        {/* Course Results */}
        <div style={{ maxHeight: "400px", overflowY: "auto" }}>
          {loading ? (
            <p style={{ textAlign: "center", color: "#666" }}>
              Loading courses...
            </p>
          ) : filteredCourses.length > 0 ? (
            <div>
              {filteredCourses.map((course, index) => {
                const prereqStatus = getPrerequisiteStatus(course);
                return (
                  <div
                    key={index}
                    style={{
                      marginBottom: "0.75rem",
                      padding: "0.75rem",
                      backgroundColor:
                        selectedCourse?.id === course.id
                          ? "#e3f2fd"
                          : "#f8f9fa",
                      borderRadius: "4px",
                      border: `1px solid ${
                        selectedCourse?.id === course.id ? "#2196f3" : "#e9ecef"
                      }`,
                      fontSize: "0.9rem",
                      cursor: "pointer",
                    }}
                    onClick={() =>
                      setSelectedCourse(
                        selectedCourse?.id === course.id ? null : course
                      )
                    }
                  >
                    <div
                      style={{
                        fontWeight: "600",
                        marginBottom: "0.25rem",
                        color: "#007bff",
                      }}
                    >
                      {course.code}
                    </div>
                    <div style={{ marginBottom: "0.25rem" }}>{course.name}</div>
                    <div
                      style={{
                        fontSize: "0.8rem",
                        color: "#666",
                        marginBottom: "0.5rem",
                      }}
                    >
                      {course.credits} credits •{" "}
                      {course.semesterOffered?.join(", ") || "TBD"}
                    </div>

                    {/* Prerequisite Status Indicator */}
                    <div
                      style={{
                        fontSize: "0.8rem",
                        padding: "0.25rem 0.5rem",
                        borderRadius: "12px",
                        backgroundColor: prereqStatus.canTake
                          ? "#d4edda"
                          : "#f8d7da",
                        color: prereqStatus.canTake ? "#155724" : "#721c24",
                        border: `1px solid ${
                          prereqStatus.canTake ? "#c3e6cb" : "#f5c6cb"
                        }`,
                        marginBottom: "0.5rem",
                        display: "inline-block",
                      }}
                    >
                      {prereqStatus.canTake ? "✓" : "⚠"} {prereqStatus.message}
                    </div>

                    {/* Expanded Details */}
                    {selectedCourse?.id === course.id && (
                      <div
                        style={{
                          marginTop: "0.75rem",
                          paddingTop: "0.75rem",
                          borderTop: "1px solid #dee2e6",
                        }}
                      >
                        <div style={{ marginBottom: "0.5rem" }}>
                          <strong>Description:</strong> {course.description}
                        </div>
                        {course.prerequisites &&
                          course.prerequisites.length > 0 && (
                            <div style={{ marginBottom: "0.5rem" }}>
                              <strong>Prerequisites:</strong>
                              <ul
                                style={{
                                  margin: "0.25rem 0 0 1rem",
                                  fontSize: "0.8rem",
                                }}
                              >
                                {course.prerequisites.map((prereq, i) => (
                                  <li key={i}>
                                    {prereq.courseCode} (minimum grade:{" "}
                                    {prereq.minimumGrade})
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        <button
                          className="btn btn-primary"
                          style={{
                            fontSize: "0.8rem",
                            padding: "0.25rem 0.5rem",
                          }}
                        >
                          Add to Schedule
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p style={{ color: "#666", textAlign: "center" }}>
              {searchTerm || programFilter !== "all"
                ? "No courses match your search."
                : "No courses available."}
            </p>
          )}
        </div>

        <div
          style={{
            fontSize: "0.8rem",
            color: "#666",
            marginTop: "0.5rem",
            textAlign: "center",
          }}
        >
          Showing {filteredCourses.length} of {allCourses.length} courses •
          Click courses for details
        </div>
      </div>
    );
  };

  // Add this component after CourseBrowserSection
  const SchedulePlanningSection = () => {
    const [selectedSemester, setSelectedSemester] = useState("Fall 2025");
    const [availableCourses, setAvailableCourses] = useState([]);
    const [plannedCourses, setPlannedCourses] = useState({
      "Fall 2025": [],
      "Spring 2026": [],
      "Fall 2026": [],
      "Spring 2027": [],
    });

    useEffect(() => {
      loadAvailableCourses();
    }, []);

    const loadAvailableCourses = async () => {
      try {
        const courses = await ApiService.getCourses();
        setAvailableCourses(courses);
      } catch (error) {
        console.error("Error loading courses:", error);
      }
    };

    const addCourseToSemester = (course) => {
      // Check for prerequisite conflicts
      const conflicts = checkPrerequisiteConflicts(course, selectedSemester);

      if (conflicts.length > 0) {
        alert(
          `Cannot add ${course.code}: Missing prerequisites - ${conflicts.join(
            ", "
          )}`
        );
        return;
      }

      // Check credit limit
      const currentCredits = getTotalCredits(selectedSemester);
      if (currentCredits + course.credits > 18) {
        if (
          !window.confirm(
            `This will put you at ${
              currentCredits + course.credits
            } credits (above 18). Continue?`
          )
        ) {
          return;
        }
      }

      setPlannedCourses((prev) => ({
        ...prev,
        [selectedSemester]: [...(prev[selectedSemester] || []), course],
      }));
    };

    const checkPrerequisiteConflicts = (course, targetSemester) => {
      if (!course.prerequisites || course.prerequisites.length === 0) {
        return [];
      }

      const conflicts = [];
      const semesterOrder = [
        "Fall 2024",
        "Spring 2025",
        "Fall 2025",
        "Spring 2026",
        "Fall 2026",
        "Spring 2027",
      ];
      const targetIndex = semesterOrder.indexOf(targetSemester);

      // Mock completed courses (in real app, this would come from API)
      const completedCourses = ["MTH2300", "CS1180"];

      // Get all courses planned before target semester
      const plannedBefore = [];
      for (let i = 0; i < targetIndex; i++) {
        const semester = semesterOrder[i];
        if (plannedCourses[semester]) {
          plannedBefore.push(...plannedCourses[semester].map((c) => c.code));
        }
      }

      // Check each prerequisite
      course.prerequisites.forEach((prereq) => {
        const isCompleted = completedCourses.includes(prereq.courseCode);
        const isPlannedBefore = plannedBefore.includes(prereq.courseCode);

        if (!isCompleted && !isPlannedBefore) {
          conflicts.push(`${prereq.courseCode} (min ${prereq.minimumGrade})`);
        }
      });

      return conflicts;
    };

    const removeCourseFromSemester = (courseId, semester) => {
      setPlannedCourses((prev) => ({
        ...prev,
        [semester]: prev[semester].filter((course) => course.id !== courseId),
      }));
    };

    const getTotalCredits = (semester) => {
      return (
        plannedCourses[semester]?.reduce(
          (total, course) => total + course.credits,
          0
        ) || 0
      );
    };

    const getEligibleCourses = () => {
      const alreadyPlanned =
        plannedCourses[selectedSemester]?.map((c) => c.id) || [];
      return availableCourses.filter(
        (course) => !alreadyPlanned.includes(course.id)
      );
    };

    return (
      <div
        style={{
          backgroundColor: "white",
          padding: "1.5rem",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
        }}
      >
        <h2
          style={{
            fontSize: "1.25rem",
            fontWeight: "600",
            marginBottom: "1rem",
            borderBottom: "2px solid #28a745",
            paddingBottom: "0.5rem",
          }}
        >
          Schedule Planner
        </h2>

        <div style={{ marginBottom: "1rem" }}>
          <label
            style={{
              display: "block",
              marginBottom: "0.5rem",
              fontWeight: "600",
            }}
          >
            Planning for:
          </label>
          <select
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
            style={{
              width: "100%",
              padding: "0.5rem",
              border: "1px solid #ccc",
              borderRadius: "4px",
              fontSize: "1rem",
            }}
          >
            <option value="Fall 2025">Fall 2025</option>
            <option value="Spring 2026">Spring 2026</option>
            <option value="Fall 2026">Fall 2026</option>
            <option value="Spring 2027">Spring 2027</option>
          </select>
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <h3
            style={{
              fontSize: "1rem",
              fontWeight: "600",
              marginBottom: "0.5rem",
            }}
          >
            {selectedSemester} Plan ({getTotalCredits(selectedSemester)}{" "}
            credits)
          </h3>
          <div
            style={{
              minHeight: "100px",
              border: "2px dashed #ccc",
              borderRadius: "4px",
              padding: "0.5rem",
              backgroundColor: "#f8f9fa",
            }}
          >
            {plannedCourses[selectedSemester]?.length > 0 ? (
              plannedCourses[selectedSemester].map((course, index) => (
                <div
                  key={index}
                  style={{
                    backgroundColor: "white",
                    padding: "0.5rem",
                    marginBottom: "0.5rem",
                    borderRadius: "4px",
                    border: "1px solid #e9ecef",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: "600", fontSize: "0.9rem" }}>
                      {course.code} - {course.name}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "#666" }}>
                      {course.credits} credits
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      removeCourseFromSemester(course.id, selectedSemester)
                    }
                    style={{
                      background: "#dc3545",
                      color: "white",
                      border: "none",
                      borderRadius: "50%",
                      width: "24px",
                      height: "24px",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    ×
                  </button>
                </div>
              ))
            ) : (
              <p
                style={{ color: "#666", textAlign: "center", margin: "2rem 0" }}
              >
                No courses planned for {selectedSemester}
              </p>
            )}
          </div>
        </div>

        <div>
          <h3
            style={{
              fontSize: "1rem",
              fontWeight: "600",
              marginBottom: "0.5rem",
            }}
          >
            Available Courses
          </h3>
          <div style={{ maxHeight: "200px", overflowY: "auto" }}>
            {getEligibleCourses().map((course, index) => {
              const conflicts = checkPrerequisiteConflicts(
                course,
                selectedSemester
              );
              const hasConflicts = conflicts.length > 0;

              return (
                <div
                  key={index}
                  style={{
                    backgroundColor: hasConflicts ? "#fff3cd" : "#f8f9fa",
                    padding: "0.5rem",
                    marginBottom: "0.5rem",
                    borderRadius: "4px",
                    border: `1px solid ${hasConflicts ? "#ffeaa7" : "#e9ecef"}`,
                    cursor: "pointer",
                    opacity: hasConflicts ? 0.7 : 1,
                  }}
                  onClick={() => addCourseToSemester(course)}
                  title={
                    hasConflicts
                      ? `Conflicts: ${conflicts.join(", ")}`
                      : "Click to add to schedule"
                  }
                >
                  <div
                    style={{
                      fontWeight: "600",
                      fontSize: "0.9rem",
                      color: hasConflicts ? "#856404" : "#007bff",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    {hasConflicts && "⚠️"} {course.code}
                  </div>
                  <div style={{ fontSize: "0.8rem" }}>
                    {course.name} ({course.credits} credits)
                  </div>
                  {hasConflicts && (
                    <div
                      style={{
                        fontSize: "0.7rem",
                        color: "#856404",
                        marginTop: "0.25rem",
                      }}
                    >
                      Missing: {conflicts.join(", ")}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div
          className="alert alert-info"
          style={{ marginTop: "1rem", fontSize: "0.9rem" }}
        >
          Click courses above to add them to {selectedSemester}. Maximum
          recommended: 18 credits per semester.
        </div>
      </div>
    );
  };

  // Add this component after SchedulePlanningSection
  const SemesterTimelineSection = () => {
    const [plannedCourses] = useState({
      "Fall 2024": [
        {
          code: "CS1180",
          name: "Computer Science I",
          credits: 4,
          status: "enrolled",
        },
        { code: "MTH2300", name: "Calculus I", credits: 4, status: "enrolled" },
      ],
      "Spring 2025": [
        {
          code: "CS1181",
          name: "Computer Science II",
          credits: 4,
          status: "planned",
        },
      ],
      "Fall 2025": [],
      "Spring 2026": [],
      "Fall 2026": [],
      "Spring 2027": [],
    });

    const getSemesterStatus = (semester) => {
      const courses = plannedCourses[semester] || [];
      const totalCredits = courses.reduce(
        (sum, course) => sum + course.credits,
        0
      );

      if (totalCredits === 0) return { color: "#f8f9fa", status: "Empty" };
      if (totalCredits < 12) return { color: "#fff3cd", status: "Part-time" };
      if (totalCredits <= 18) return { color: "#d4edda", status: "Full-time" };
      return { color: "#f8d7da", status: "Overload" };
    };

    return (
      <div
        style={{
          backgroundColor: "white",
          padding: "1.5rem",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          marginTop: "2rem",
        }}
      >
        <h2
          style={{
            fontSize: "1.25rem",
            fontWeight: "600",
            marginBottom: "1rem",
            borderBottom: "2px solid #ffc107",
            paddingBottom: "0.5rem",
          }}
        >
          4-Year Timeline View
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "1rem",
          }}
        >
          {Object.entries(plannedCourses).map(([semester, courses]) => {
            const semesterInfo = getSemesterStatus(semester);
            const totalCredits = courses.reduce(
              (sum, course) => sum + course.credits,
              0
            );

            return (
              <div
                key={semester}
                style={{
                  backgroundColor: semesterInfo.color,
                  padding: "1rem",
                  borderRadius: "8px",
                  border: "1px solid #e9ecef",
                }}
              >
                <h3
                  style={{
                    fontSize: "1rem",
                    fontWeight: "600",
                    marginBottom: "0.5rem",
                  }}
                >
                  {semester}
                </h3>
                <div
                  style={{
                    fontSize: "0.8rem",
                    marginBottom: "0.5rem",
                    color: "#666",
                  }}
                >
                  {totalCredits} credits • {semesterInfo.status}
                </div>

                {courses.length > 0 ? (
                  <div>
                    {courses.map((course, index) => (
                      <div
                        key={index}
                        style={{
                          fontSize: "0.8rem",
                          marginBottom: "0.25rem",
                          padding: "0.25rem",
                          backgroundColor: "rgba(255,255,255,0.7)",
                          borderRadius: "4px",
                        }}
                      >
                        <div style={{ fontWeight: "600" }}>{course.code}</div>
                        <div>{course.name}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "#666",
                      fontStyle: "italic",
                    }}
                  >
                    No courses planned
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="alert alert-info" style={{ marginTop: "1rem" }}>
          Timeline shows your planned course progression. Colors indicate
          semester load: Green (12-18 credits), Yellow (&lt;12 credits), Red
          (&gt;18 credits).
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              border: "4px solid #f3f3f3",
              borderTop: "4px solid #007bff",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              margin: "0 auto 1rem",
            }}
          ></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#f8f9fa" }}>
      {/* Header */}
      <header
        style={{
          backgroundColor: "white",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          padding: "1rem 0",
        }}
      >
        <div
          className="container flex"
          style={{ justifyContent: "space-between", alignItems: "center" }}
        >
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: "bold", margin: 0 }}>
              DegreeAdmin
            </h1>
            <p style={{ margin: 0, color: "#666", fontSize: "0.9rem" }}>
              Student Portal
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <span style={{ fontSize: "0.9rem" }}>
              Welcome,{" "}
              <strong>
                {user?.firstName} {user?.lastName}
              </strong>
            </span>
            <button onClick={handleLogout} className="btn btn-secondary">
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav
        style={{ backgroundColor: "white", borderBottom: "1px solid #dee2e6" }}
      >
        <div className="container">
          <div style={{ display: "flex", gap: "2rem", padding: "1rem 0" }}>
            {[
              { id: "overview", label: "Overview" },
              { id: "programs", label: "My Programs" },
              { id: "schedule", label: "Schedule" },
              { id: "multisemester", label: "Multi-Semester Planner" },
              { id: "approvals", label: "Approvals" },
              { id: "planning", label: "Degree Planning" },
              { id: "testing", label: "API Testing" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: "0.5rem 1rem",
                  border: "none",
                  backgroundColor: "transparent",
                  borderBottom:
                    activeTab === tab.id
                      ? "2px solid #007bff"
                      : "2px solid transparent",
                  color: activeTab === tab.id ? "#007bff" : "#666",
                  fontWeight: activeTab === tab.id ? "600" : "normal",
                  cursor: "pointer",
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container" style={{ padding: "2rem 0" }}>
        {error && (
          <div className="alert alert-error" style={{ marginBottom: "2rem" }}>
            {error}
            <button
              onClick={loadStudentData}
              style={{
                marginLeft: "1rem",
                padding: "0.25rem 0.5rem",
                fontSize: "0.8rem",
              }}
              className="btn btn-primary"
            >
              Retry
            </button>
          </div>
        )}

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "2rem",
            }}
          >
            {/* Profile Card */}
            <div
              style={{
                backgroundColor: "white",
                padding: "1.5rem",
                borderRadius: "8px",
                boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
              }}
            >
              <h2
                style={{
                  fontSize: "1.25rem",
                  fontWeight: "600",
                  marginBottom: "1rem",
                  borderBottom: "2px solid #007bff",
                  paddingBottom: "0.5rem",
                }}
              >
                Profile Information
              </h2>
              {profile ? (
                <div>
                  <div style={{ marginBottom: "0.75rem" }}>
                    <strong>Name:</strong> {profile.firstName}{" "}
                    {profile.lastName}
                  </div>
                  <div style={{ marginBottom: "0.75rem" }}>
                    <strong>Username:</strong> {profile.username}
                  </div>
                  <div style={{ marginBottom: "0.75rem" }}>
                    <strong>Email:</strong> {profile.email}
                  </div>
                  <div style={{ marginBottom: "0.75rem" }}>
                    <strong>Role:</strong>{" "}
                    <span style={{ textTransform: "capitalize" }}>
                      {profile.role}
                    </span>
                  </div>
                </div>
              ) : (
                <p style={{ color: "#666" }}>
                  Profile information not available
                </p>
              )}
            </div>

            {/* Quick Stats Card */}
            <div
              style={{
                backgroundColor: "white",
                padding: "1.5rem",
                borderRadius: "8px",
                boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
              }}
            >
              <h2
                style={{
                  fontSize: "1.25rem",
                  fontWeight: "600",
                  marginBottom: "1rem",
                  borderBottom: "2px solid #28a745",
                  paddingBottom: "0.5rem",
                }}
              >
                Academic Summary
              </h2>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "1rem",
                }}
              >
                <div
                  style={{
                    textAlign: "center",
                    padding: "1rem",
                    backgroundColor: "#f8f9fa",
                    borderRadius: "4px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "1.5rem",
                      fontWeight: "bold",
                      color: "#007bff",
                    }}
                  >
                    {programs?.length || 0}
                  </div>
                  <div style={{ fontSize: "0.9rem", color: "#666" }}>
                    Programs
                  </div>
                </div>
                <div
                  style={{
                    textAlign: "center",
                    padding: "1rem",
                    backgroundColor: "#f8f9fa",
                    borderRadius: "4px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "1.5rem",
                      fontWeight: "bold",
                      color: "#28a745",
                    }}
                  >
                    {currentSchedule?.length || 0}
                  </div>
                  <div style={{ fontSize: "0.9rem", color: "#666" }}>
                    Courses
                  </div>
                </div>
                <div
                  style={{
                    textAlign: "center",
                    padding: "1rem",
                    backgroundColor: "#f8f9fa",
                    borderRadius: "4px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "1.5rem",
                      fontWeight: "bold",
                      color: "#ffc107",
                    }}
                  >
                    {approvalStatus?.filter((a) => a.status === "Pending")
                      .length || 0}
                  </div>
                  <div style={{ fontSize: "0.9rem", color: "#666" }}>
                    Pending
                  </div>
                </div>
                <div
                  style={{
                    textAlign: "center",
                    padding: "1rem",
                    backgroundColor: "#f8f9fa",
                    borderRadius: "4px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "1.5rem",
                      fontWeight: "bold",
                      color: "#17a2b8",
                    }}
                  >
                    8
                  </div>
                  <div style={{ fontSize: "0.9rem", color: "#666" }}>
                    Semesters
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions Card */}
            <div
              style={{
                backgroundColor: "white",
                padding: "1.5rem",
                borderRadius: "8px",
                boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
              }}
            >
              <h2
                style={{
                  fontSize: "1.25rem",
                  fontWeight: "600",
                  marginBottom: "1rem",
                  borderBottom: "2px solid #ffc107",
                  paddingBottom: "0.5rem",
                }}
              >
                Quick Actions
              </h2>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.75rem",
                }}
              >
                <button
                  className="btn btn-primary"
                  style={{ textAlign: "left" }}
                  onClick={() => setActiveTab("programs")}
                >
                  Manage Programs
                </button>
                <button
                  className="btn btn-primary"
                  style={{ textAlign: "left" }}
                  onClick={() => setActiveTab("schedule")}
                >
                  View Schedule
                </button>
                <button
                  className="btn btn-primary"
                  style={{ textAlign: "left" }}
                  onClick={() => setActiveTab("planning")}
                >
                  Plan Graduation
                </button>
                <button
                  className="btn btn-primary"
                  style={{ textAlign: "left" }}
                  onClick={() => setActiveTab("approvals")}
                >
                  Check Approvals
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Programs Tab */}
        {activeTab === "programs" && (
          <div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr", // Changed to 3 columns
                gap: "1.5rem", // Reduced gap for 3 columns
                marginBottom: "2rem",
              }}
            >
              {/* Current Programs */}
              <div
                style={{
                  backgroundColor: "white",
                  padding: "1.5rem",
                  borderRadius: "8px",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                }}
              >
                <h2
                  style={{
                    fontSize: "1.25rem",
                    fontWeight: "600",
                    marginBottom: "1rem",
                    borderBottom: "2px solid #28a745",
                    paddingBottom: "0.5rem",
                  }}
                >
                  My Programs
                </h2>
                {programs && programs.length > 0 ? (
                  <div>
                    {programs.map((program, index) => (
                      <div
                        key={index}
                        style={{
                          marginBottom: "1rem",
                          padding: "1rem",
                          backgroundColor: "#f8f9fa",
                          borderRadius: "4px",
                          border: "1px solid #e9ecef",
                        }}
                      >
                        <div
                          style={{ fontWeight: "600", marginBottom: "0.5rem" }}
                        >
                          {program.code} - {program.name}
                        </div>
                        <div
                          style={{
                            fontSize: "0.9rem",
                            color: "#666",
                            textTransform: "capitalize",
                            marginBottom: "0.5rem",
                          }}
                        >
                          Type: {program.type}
                        </div>
                        <button
                          className="btn btn-primary"
                          style={{
                            fontSize: "0.8rem",
                            padding: "0.25rem 0.5rem",
                          }}
                        >
                          View Requirements
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: "#666" }}>No programs enrolled</p>
                )}
              </div>

              {/* Program Request Form */}
              <ProgramManagementSection
                availablePrograms={availablePrograms}
                currentPrograms={programs}
                onProgramRequest={loadStudentData}
              />

              {/* Course Browser - NEW */}
              <CourseBrowserSection />
            </div>
          </div>
        )}

        {/* Schedule Tab */}
        {activeTab === "schedule" && (
          <div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "2fr 1fr",
                gap: "2rem",
                marginBottom: "2rem",
              }}
            >
              {/* Current Schedule */}
              <div
                style={{
                  backgroundColor: "white",
                  padding: "1.5rem",
                  borderRadius: "8px",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                }}
              >
                <h2
                  style={{
                    fontSize: "1.25rem",
                    fontWeight: "600",
                    marginBottom: "1rem",
                    borderBottom: "2px solid #007bff",
                    paddingBottom: "0.5rem",
                  }}
                >
                  Current Schedule
                </h2>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ backgroundColor: "#f8f9fa" }}>
                        <th
                          style={{
                            padding: "0.75rem",
                            textAlign: "left",
                            borderBottom: "2px solid #dee2e6",
                          }}
                        >
                          Course
                        </th>
                        <th
                          style={{
                            padding: "0.75rem",
                            textAlign: "left",
                            borderBottom: "2px solid #dee2e6",
                          }}
                        >
                          Name
                        </th>
                        <th
                          style={{
                            padding: "0.75rem",
                            textAlign: "left",
                            borderBottom: "2px solid #dee2e6",
                          }}
                        >
                          Credits
                        </th>
                        <th
                          style={{
                            padding: "0.75rem",
                            textAlign: "left",
                            borderBottom: "2px solid #dee2e6",
                          }}
                        >
                          Semester
                        </th>
                        <th
                          style={{
                            padding: "0.75rem",
                            textAlign: "left",
                            borderBottom: "2px solid #dee2e6",
                          }}
                        >
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentSchedule?.map((course, index) => (
                        <tr key={index}>
                          <td
                            style={{
                              padding: "0.75rem",
                              borderBottom: "1px solid #dee2e6",
                            }}
                          >
                            {course.course}
                          </td>
                          <td
                            style={{
                              padding: "0.75rem",
                              borderBottom: "1px solid #dee2e6",
                            }}
                          >
                            {course.name}
                          </td>
                          <td
                            style={{
                              padding: "0.75rem",
                              borderBottom: "1px solid #dee2e6",
                            }}
                          >
                            {course.credits}
                          </td>
                          <td
                            style={{
                              padding: "0.75rem",
                              borderBottom: "1px solid #dee2e6",
                            }}
                          >
                            {course.semester}
                          </td>
                          <td
                            style={{
                              padding: "0.75rem",
                              borderBottom: "1px solid #dee2e6",
                            }}
                          >
                            <span
                              style={{
                                padding: "0.25rem 0.5rem",
                                borderRadius: "12px",
                                fontSize: "0.8rem",
                                backgroundColor:
                                  getStatusColor(course.status) + "20",
                                color: getStatusColor(course.status),
                                border: `1px solid ${getStatusColor(
                                  course.status
                                )}`,
                              }}
                            >
                              {course.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Schedule Planning Tool */}
              <SchedulePlanningSection />
            </div>

            {/* Semester Timeline View */}
            <SemesterTimelineSection />
          </div>
        )}

        {/* Multi-Semester Planner Tab */}
        {activeTab === "multisemester" && (
          <div style={{ margin: "-2rem", marginTop: "0" }}>
            <MultiSemesterPlanner
              persistentData={multiSemesterPlannerData}
              onDataChange={setMultiSemesterPlannerData}
            />
          </div>
        )}

        {/* Approvals Tab */}
        {activeTab === "approvals" && (
          <div
            style={{
              backgroundColor: "white",
              padding: "1.5rem",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            <h2
              style={{
                fontSize: "1.25rem",
                fontWeight: "600",
                marginBottom: "1rem",
                borderBottom: "2px solid #ffc107",
                paddingBottom: "0.5rem",
              }}
            >
              Approval Status
            </h2>
            {approvalStatus?.length > 0 ? (
              <div>
                {approvalStatus.map((approval, index) => (
                  <div
                    key={index}
                    style={{
                      marginBottom: "1rem",
                      padding: "1rem",
                      backgroundColor: "#f8f9fa",
                      borderRadius: "4px",
                      border: "1px solid #e9ecef",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        marginBottom: "0.5rem",
                      }}
                    >
                      <div style={{ fontWeight: "600" }}>{approval.type}</div>
                      <span
                        style={{
                          padding: "0.25rem 0.5rem",
                          borderRadius: "12px",
                          fontSize: "0.8rem",
                          backgroundColor:
                            getStatusColor(approval.status) + "20",
                          color: getStatusColor(approval.status),
                          border: `1px solid ${getStatusColor(
                            approval.status
                          )}`,
                        }}
                      >
                        {approval.status}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: "0.9rem",
                        color: "#666",
                        marginBottom: "0.5rem",
                      }}
                    >
                      {approval.description}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "#999" }}>
                      Submitted: {approval.date}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: "#666" }}>No approval requests found</p>
            )}
          </div>
        )}

        {/* Planning Tab */}
        {activeTab === "planning" && (
          <div
            style={{
              backgroundColor: "white",
              padding: "1.5rem",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            <h2
              style={{
                fontSize: "1.25rem",
                fontWeight: "600",
                marginBottom: "1rem",
                borderBottom: "2px solid #17a2b8",
                paddingBottom: "0.5rem",
              }}
            >
              Degree Planning Tools
            </h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                gap: "1rem",
              }}
            >
              <button
                className="btn btn-primary"
                style={{ padding: "1rem", textAlign: "left", height: "auto" }}
              >
                <div style={{ fontWeight: "600", marginBottom: "0.5rem" }}>
                  Graduation Timeline
                </div>
                <div style={{ fontSize: "0.9rem", opacity: 0.8 }}>
                  View projected graduation date
                </div>
              </button>
              <button
                className="btn btn-primary"
                style={{ padding: "1rem", textAlign: "left", height: "auto" }}
              >
                <div style={{ fontWeight: "600", marginBottom: "0.5rem" }}>
                  Course Planner
                </div>
                <div style={{ fontSize: "0.9rem", opacity: 0.8 }}>
                  Plan future semesters
                </div>
              </button>
              <button
                className="btn btn-primary"
                style={{ padding: "1rem", textAlign: "left", height: "auto" }}
              >
                <div style={{ fontWeight: "600", marginBottom: "0.5rem" }}>
                  Prerequisites Check
                </div>
                <div style={{ fontSize: "0.9rem", opacity: 0.8 }}>
                  Validate course requirements
                </div>
              </button>
              <button
                className="btn btn-primary"
                style={{ padding: "1rem", textAlign: "left", height: "auto" }}
              >
                <div style={{ fontWeight: "600", marginBottom: "0.5rem" }}>
                  Co-op Planning
                </div>
                <div style={{ fontSize: "0.9rem", opacity: 0.8 }}>
                  Plan co-op semesters
                </div>
              </button>
            </div>
          </div>
        )}

        {/* API Testing Tab */}
        {activeTab === "testing" && (
          <div>
            <ApiTester />
          </div>
        )}

        {/* Development Status */}
        <div
          style={{
            backgroundColor: "white",
            padding: "1rem",
            borderRadius: "8px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            marginTop: "2rem",
          }}
        >
          <div className="alert alert-info">
            <strong>Development Mode:</strong> Enhanced student interface with
            tabbed navigation. Mock data used for demonstration. API integration
            ready for backend endpoints.
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
