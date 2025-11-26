import React, { useState, useEffect, useCallback } from "react";
import facultyService, { FacultyAdvisee } from "../../services/facultyService";
import { ScheduleAmendments } from "./ScheduleAmendments";
import "./ScheduleReview.css";

interface ScheduleItem {
  scheduleId: number;
  courseId: number;
  code: string;
  name: string;
  credits: number;
  status: "planned" | "enrolled" | "completed" | "failed" | "withdrawn";
  grade?: string;
  prerequisites: Array<{
    id: number;
    code: string;
    name: string;
    minimumGrade: string;
  }>;
  addedAt: string;
}

interface SemesterSchedule {
  year: number;
  semester: string;
  courses: ScheduleItem[];
  totalCredits: number;
  courseCount: number;
  statusBreakdown: Record<string, number>;
}

interface StudentSchedule {
  student: {
    id: number;
    firstName: string;
    lastName: string;
    username: string;
    programs: Array<{
      code: string;
      name: string;
      type: "major" | "minor";
      totalCredits: number;
    }>;
  };
  schedule: {
    semesters: SemesterSchedule[];
    summary: {
      totalCourses: number;
      totalCredits: number;
      completedCredits: number;
      statusBreakdown: Record<string, number>;
      academicProgress: {
        totalRequiredCredits: number;
        progressPercentage: number;
      };
    };
  };
}

interface ScheduleConflict {
  type:
    | "prerequisite"
    | "credit_overload"
    | "credit_underload"
    | "duplicate"
    | "graduation_impact";
  severity: "error" | "warning" | "info";
  semester: string;
  year: number;
  message: string;
  courseCode?: string;
  courseId?: number;
  courseName?: string;
  suggestions?: string[];
}

export const ScheduleReview: React.FC = () => {
  const [advisees, setAdvisees] = useState<FacultyAdvisee[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<FacultyAdvisee | null>(
    null
  );
  const [studentSchedule, setStudentSchedule] =
    useState<StudentSchedule | null>(null);
  const [loading, setLoading] = useState(true);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [conflicts, setConflicts] = useState<ScheduleConflict[]>([]);
  const [viewMode, setViewMode] = useState<
    "semester" | "progress" | "conflicts"
  >("semester");
  const [selectedSemester, setSelectedSemester] = useState<string>("all");

  // All useCallback functions moved here, BEFORE the useEffect hooks
  const loadStudentSchedule = useCallback(async (studentId: number) => {
    try {
      setScheduleLoading(true);
      const response = await facultyService.getStudentSchedule(studentId);
      if (response.success) {
        setStudentSchedule(response as unknown as StudentSchedule);
      }
    } catch (error) {
      console.error("Error loading student schedule:", error);
    } finally {
      setScheduleLoading(false);
    }
  }, []);

  const loadAdvisees = useCallback(async () => {
    try {
      setLoading(true);
      const response = await facultyService.getAdvisees();
      if (response.success && response.advisees) {
        setAdvisees(response.advisees);
        if (response.advisees.length > 0) {
          setSelectedStudent(response.advisees[0]);
          loadStudentSchedule(response.advisees[0].id);
        }
      }
    } catch (error) {
      console.error("Error loading advisees:", error);
    } finally {
      setLoading(false);
    }
  }, [loadStudentSchedule]);

  const analyzeScheduleConflicts = useCallback(() => {
    if (!studentSchedule) return;

    const detectedConflicts: ScheduleConflict[] = [];
    const semesters = studentSchedule.schedule.semesters;

    semesters.forEach((semester) => {
      // Check credit load
      if (semester.totalCredits > 18) {
        detectedConflicts.push({
          type: "credit_overload",
          severity: "warning",
          semester: semester.semester,
          year: semester.year,
          message: `${semester.totalCredits} credits exceeds recommended maximum (18)`,
          suggestions: [
            "Consider moving some courses to a different semester",
            "Ensure student can handle the academic load",
          ],
        });
      } else if (semester.totalCredits < 12 && semester.semester !== "summer") {
        detectedConflicts.push({
          type: "credit_underload",
          severity: "warning",
          semester: semester.semester,
          year: semester.year,
          message: `${semester.totalCredits} credits below full-time minimum (12)`,
          suggestions: [
            "Add courses to meet full-time status",
            "Verify if part-time enrollment is intentional",
          ],
        });
      }

      // Check for prerequisite violations
      semester.courses.forEach((course) => {
        if (course.prerequisites.length > 0) {
          const unmetPrereqs = course.prerequisites.filter((prereq) => {
            // Check if prerequisite was completed in a previous semester
            const prereqCompleted = semesters.some((prevSemester) => {
              if (prevSemester.year > semester.year) return false;
              if (
                prevSemester.year === semester.year &&
                getSemesterOrder(prevSemester.semester) >=
                  getSemesterOrder(semester.semester)
              )
                return false;

              return prevSemester.courses.some(
                (prevCourse) =>
                  prevCourse.code === prereq.code &&
                  prevCourse.status === "completed" &&
                  meetsGradeRequirement(prevCourse.grade, prereq.minimumGrade)
              );
            });
            return !prereqCompleted;
          });

          if (unmetPrereqs.length > 0) {
            detectedConflicts.push({
              type: "prerequisite",
              severity: "error",
              semester: semester.semester,
              year: semester.year,
              courseCode: course.code,
              courseId: course.courseId,
              courseName: course.name,
              message: `${course.code} has unmet prerequisites: ${unmetPrereqs
                .map((p) => p.code)
                .join(", ")}`,
              suggestions: [
                "Complete prerequisites first",
                "Move course to a later semester",
                "Check if prerequisites can be waived",
              ],
            });
          }
        }
      });

      // Check for duplicate courses
      const coursesSeen = new Set();
      semester.courses.forEach((course) => {
        if (coursesSeen.has(course.code)) {
          detectedConflicts.push({
            type: "duplicate",
            severity: "error",
            semester: semester.semester,
            year: semester.year,
            courseCode: course.code,
            courseId: course.courseId,
            courseName: course.name,
            message: `Duplicate course ${course.code} in same semester`,
            suggestions: [
              "Remove duplicate enrollment",
              "Verify course selection",
            ],
          });
        }
        coursesSeen.add(course.code);
      });
    });

    // Check graduation timeline impact
    const progressPercentage =
      studentSchedule.schedule.summary.academicProgress.progressPercentage;
    const totalSemesters = semesters.length;

    if (progressPercentage < 25 && totalSemesters > 4) {
      detectedConflicts.push({
        type: "graduation_impact",
        severity: "warning",
        semester: "overall",
        year: 0,
        message: "Current pace may delay graduation beyond 4 years",
        suggestions: [
          "Consider summer courses",
          "Increase credit load in future semesters",
          "Review program requirements",
        ],
      });
    }

    setConflicts(detectedConflicts);
  }, [studentSchedule]);

  const handleStudentSelect = useCallback(
    (student: FacultyAdvisee) => {
      setSelectedStudent(student);
      setStudentSchedule(null);
      setConflicts([]);
      loadStudentSchedule(student.id);
    },
    [loadStudentSchedule]
  );

  const handleSendAmendment = useCallback(
    (amendment: any) => {
      console.log("Sending amendment to student:", amendment);
      // In a real implementation, this would send the amendment via API
      alert(
        `Amendment sent to ${selectedStudent?.firstName}: ${amendment.description}`
      );
    },
    [selectedStudent]
  );

  // NOW the useEffect hooks can reference the functions above
  useEffect(() => {
    loadAdvisees();
  }, [loadAdvisees]);

  useEffect(() => {
    if (selectedStudent && studentSchedule) {
      analyzeScheduleConflicts();
    }
  }, [selectedStudent, studentSchedule, analyzeScheduleConflicts]);

  const getSemesterOrder = (semester: string): number => {
    const order: Record<string, number> = { spring: 1, summer: 2, fall: 3 };
    return order[semester.toLowerCase()] || 0;
  };

  const meetsGradeRequirement = (
    actualGrade?: string,
    requiredGrade?: string
  ): boolean => {
    if (!actualGrade || !requiredGrade) return false;

    const gradePoints: Record<string, number> = {
      "A+": 4.0,
      A: 4.0,
      "A-": 3.7,
      "B+": 3.3,
      B: 3.0,
      "B-": 2.7,
      "C+": 2.3,
      C: 2.0,
      "C-": 1.7,
      "D+": 1.3,
      D: 1.0,
      F: 0.0,
    };

    return (gradePoints[actualGrade] || 0) >= (gradePoints[requiredGrade] || 0);
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      completed: "status-completed",
      enrolled: "status-enrolled",
      planned: "status-planned",
      failed: "status-failed",
      withdrawn: "status-withdrawn",
    };
    return colors[status] || "status-default";
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "error":
        return "🚫";
      case "warning":
        return "⚠️";
      case "info":
        return "ℹ️";
      default:
        return "•";
    }
  };

  const filteredSemesters =
    selectedSemester === "all"
      ? studentSchedule?.schedule.semesters || []
      : studentSchedule?.schedule.semesters.filter(
          (s) => `${s.year}-${s.semester}` === selectedSemester
        ) || [];

  if (loading) {
    return (
      <div className="schedule-review-loading">Loading schedule review...</div>
    );
  }

  if (advisees.length === 0) {
    return (
      <div className="no-advisees">
        No advisees assigned for schedule review.
      </div>
    );
  }

    const progressBarColors = (percentage: number) => {
        if (percentage >= 75) return "#28a745";
        if (percentage >= 50) return "#ffc107";
        if (percentage >= 25) return "#fd7e14";
        return "#dc3545";
    };

  return (
    <div className="schedule-review">
      <div className="schedule-header">
        <div className="header-content-sched">
          <h3>Schedule Review</h3>
          <p>Review and analyze advisee academic schedules</p>
        </div>

        <div className="student-selector">
          <label htmlFor="student-select">Select Student:</label>
          <select
            id="student-select"
            value={selectedStudent?.id || ""}
            onChange={(e) => {
              const student = advisees.find(
                (a) => a.id === parseInt(e.target.value)
              );
              if (student) handleStudentSelect(student);
            }}
          >
            {advisees.map((advisee) => (
              <option key={advisee.id} value={advisee.id}>
                {advisee.firstName} {advisee.lastName} (@{advisee.username})
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedStudent && (
        <div className="student-info-bar">
          <div className="student-basic-info">
            <h4>
              {selectedStudent.firstName} {selectedStudent.lastName}
            </h4>
            <div className="programs">
              {selectedStudent.programs.map((program) => (
                <span
                  key={program.id}
                  className={`program-tag ${program.type}`}
                >
                  {program.code}
                </span>
              ))}
            </div>
          </div>

          {studentSchedule && (
            <div className="progress-summary">
              <div className="progress-item">
                <span className="label">Progress:</span>
                <span className="value">
                  {
                    studentSchedule.schedule.summary.academicProgress
                      .progressPercentage
                  }
                  %
                </span>
              </div>
              <div className="progress-item">
                <span className="label">Credits:</span>
                <span className="value">
                  {studentSchedule.schedule.summary.completedCredits} /{" "}
                  {
                    studentSchedule.schedule.summary.academicProgress
                      .totalRequiredCredits
                  }
                </span>
              </div>
              <div className="progress-item">
                <span className="label">Conflicts:</span>
                <span
                  className={`value ${
                    conflicts.length > 0 ? "has-conflicts" : "no-conflicts"
                  }`}
                >
                  {conflicts.length}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="view-controls">
        <div className="view-modes">
          <button
            className={`view-button ${viewMode === "semester" ? "active" : ""}`}
            onClick={() => setViewMode("semester")}
          >
            Semester View
          </button>
          <button
            className={`view-button ${viewMode === "progress" ? "active" : ""}`}
            onClick={() => setViewMode("progress")}
          >
            Progress Analysis
          </button>
          <button
            className={`view-button ${
              viewMode === "conflicts" ? "active" : ""
            }`}
            onClick={() => setViewMode("conflicts")}
          >
            Conflicts ({conflicts.length})
          </button>
        </div>

        {viewMode === "semester" && studentSchedule && (
          <div className="semester-filter">
            <label htmlFor="semester-select">Filter Semester:</label>
            <select
              id="semester-select"
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
            >
              <option value="all">All Semesters</option>
              {studentSchedule.schedule.semesters.map((semester) => (
                <option
                  key={`${semester.year}-${semester.semester}`}
                  value={`${semester.year}-${semester.semester}`}
                >
                  {semester.semester.charAt(0).toUpperCase() +
                    semester.semester.slice(1)}{" "}
                  {semester.year}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="schedule-content">
        {scheduleLoading ? (
          <div className="schedule-loading">Loading schedule details...</div>
        ) : !studentSchedule ? (
          <div className="no-schedule">
            No schedule data available for this student.
          </div>
        ) : (
          <>
            {viewMode === "semester" && (
              <div className="semester-view">
                {filteredSemesters.map((semester) => (
                  <div
                    key={`${semester.year}-${semester.semester}`}
                    className="semester-card"
                  >
                    <div className="semester-header">
                      <h4>
                        {semester.semester.charAt(0).toUpperCase() +
                          semester.semester.slice(1)}{" "}
                        {semester.year}
                      </h4>
                      <div className="semester-stats">
                        <span className="credit-total">
                          {semester.totalCredits} credits
                        </span>
                        <span className="course-count">
                          {semester.courseCount} courses
                        </span>
                      </div>
                    </div>

                    <div className="courses-list">
                      {semester.courses.map((course) => (
                        <div key={course.scheduleId} className="course-item">
                          <div className="course-header">
                            <span className="course-code">{course.code}</span>
                            <span className="course-name">{course.name}</span>
                            <span className="course-credits">
                              {course.credits} cr
                            </span>
                          </div>

                          <div className="course-details">
                            <span
                              className={`course-status ${getStatusColor(
                                course.status
                              )}`}
                            >
                              {course.status.toUpperCase()}
                            </span>
                            {course.grade && (
                              <span className="course-grade">
                                Grade: {course.grade}
                              </span>
                            )}
                            {course.prerequisites.length > 0 && (
                              <span className="prerequisites">
                                Prereq:{" "}
                                {course.prerequisites
                                  .map((p) => p.code)
                                  .join(", ")}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="semester-summary">
                      <div className="status-breakdown">
                        {Object.entries(semester.statusBreakdown).map(
                          ([status, count]) =>
                            count > 0 && (
                              <span
                                key={status}
                                className={`status-chip ${getStatusColor(
                                  status
                                )}`}
                              >
                                {status}: {count}
                              </span>
                            )
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {viewMode === "progress" && (
              <div className="progress-view">
                <div className="progress-overview">
                  <div className="overall-progress">
                    <h4>Overall Academic Progress</h4>
                    <div className="progress-bar-container">
                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{
                              background: progressBarColors(
                                  studentSchedule.schedule.summary.academicProgress.progressPercentage),
                              width: `${Math.min(
                                studentSchedule.schedule.summary.academicProgress.progressPercentage,
                                100
                            )}%`,
                          }}
                        ></div>
                      </div>
                      <span className="progress-text">
                        {
                          studentSchedule.schedule.summary.academicProgress
                            .progressPercentage
                        }
                        % Complete
                      </span>
                    </div>
                  </div>

                  <div className="progress-stats-grid">
                    <div className="stat-card">
                      <h5>Completed Courses</h5>
                      <div className="stat-value">
                        {studentSchedule.schedule.summary.statusBreakdown
                          .completed || 0}
                      </div>
                    </div>
                    <div className="stat-card">
                      <h5>Current Enrollment</h5>
                      <div className="stat-value">
                        {studentSchedule.schedule.summary.statusBreakdown
                          .enrolled || 0}
                      </div>
                    </div>
                    <div className="stat-card">
                      <h5>Planned Courses</h5>
                      <div className="stat-value">
                        {studentSchedule.schedule.summary.statusBreakdown
                          .planned || 0}
                      </div>
                    </div>
                    <div className="stat-card">
                      <h5>Total Credits</h5>
                      <div className="stat-value">
                        {studentSchedule.schedule.summary.completedCredits} /{" "}
                        {
                          studentSchedule.schedule.summary.academicProgress
                            .totalRequiredCredits
                        }
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {viewMode === "conflicts" && (
              <div className="conflicts-view">
                {conflicts.length === 0 ? (
                  <div className="no-conflicts">
                    <h4>No Schedule Conflicts Detected</h4>
                    <p>
                      The student's academic schedule appears to be well-planned
                      with no major issues.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="conflicts-list">
                      {conflicts.map((conflict, index) => (
                        <div
                          key={index}
                          className={`conflict-item ${conflict.severity}`}
                        >
                          <div className="conflict-header">
                            <span className="conflict-icon">
                              {getSeverityIcon(conflict.severity)}
                            </span>
                            <span className="conflict-type">
                              {conflict.type.replace("_", " ").toUpperCase()}
                            </span>
                            {conflict.courseCode && (
                              <span className="conflict-course">
                                {conflict.courseCode}
                              </span>
                            )}
                            {conflict.semester !== "overall" && (
                              <span className="conflict-semester">
                                {conflict.semester.charAt(0).toUpperCase() +
                                  conflict.semester.slice(1)}{" "}
                                {conflict.year}
                              </span>
                            )}
                          </div>

                          <div className="conflict-message">
                            {conflict.message}
                          </div>

                          {conflict.suggestions &&
                            conflict.suggestions.length > 0 && (
                              <div className="conflict-suggestions">
                                <strong>Suggestions:</strong>
                                <ul>
                                  {conflict.suggestions.map(
                                    (suggestion, idx) => (
                                      <li key={idx}>{suggestion}</li>
                                    )
                                  )}
                                </ul>
                              </div>
                            )}
                        </div>
                      ))}
                    </div>

                    {/* Add the ScheduleAmendments component */}
                    <ScheduleAmendments
                      conflicts={conflicts}
                      studentName={
                        selectedStudent
                          ? `${selectedStudent.firstName} ${selectedStudent.lastName}`
                          : "Student"
                      }
                      studentId={selectedStudent?.id || 0}
                      onSendAmendment={handleSendAmendment}
                      onAmendmentComplete={() => {
                        if (selectedStudent) {
                          loadStudentSchedule(selectedStudent.id);
                        }
                      }}
                    />
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
