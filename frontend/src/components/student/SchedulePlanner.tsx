import React, { useState, useEffect } from "react";
import studentService from "../../services/studentService";
import {
  SemesterSchedule,
  ScheduleItem,
  Course,
  ScheduleConflict,
} from "../../types";
import "./SchedulePlanner.css";

const SchedulePlanner: React.FC = () => {
  const [scheduleData, setScheduleData] = useState<SemesterSchedule[]>([]);
  const [availableCourses, setAvailableCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<{
    year: number;
    semester: string;
  } | null>(null);
  const [showCourseSelector, setShowCourseSelector] = useState(false);
  const [conflicts, setConflicts] = useState<ScheduleConflict[]>([]);

  useEffect(() => {
    const loadData = async () => {
      await loadSchedule();
      await loadAvailableCourses();
    };
    loadData();
  }, []); // Remove loadSchedule from dependencies since it's defined inside the component

  const loadSchedule = async () => {
    setLoading(true);
    try {
      const response = await studentService.getSchedule();
      const responseData = response as any;

      console.log("Schedule response:", responseData); // Debug log

      if (responseData.success && responseData.schedule) {
        // Handle the actual backend structure
        const semesters = responseData.schedule.semesters || [];

        // Transform the data to match our component expectations
        const transformedSemesters = semesters.map((sem: any) => ({
          ...sem,
          courses: sem.courses.map((courseItem: any) => ({
            id: courseItem.scheduleId || courseItem.id,
            scheduleId: courseItem.scheduleId || courseItem.id,
            courseId: courseItem.courseId,
            course: {
              id: courseItem.courseId,
              code: courseItem.code,
              name: courseItem.name,
              credits: courseItem.credits,
            },
            semester: sem.semester,
            year: sem.year,
            status: courseItem.status || "planned",
            grade: courseItem.grade,
            prerequisites: courseItem.prerequisites || [],
          })),
        }));

        // Sort semesters chronologically
        const sortedSemesters = transformedSemesters.sort((a: any, b: any) => {
          if (a.year !== b.year) return a.year - b.year;
          const order = { spring: 1, summer: 2, fall: 3 };
          return (
            order[a.semester as keyof typeof order] -
            order[b.semester as keyof typeof order]
          );
        });

        setScheduleData(sortedSemesters);
        checkConflicts(transformedSemesters);
      } else {
        // If no schedule data, start with empty array
        setScheduleData([]);
      }
    } catch (err) {
      console.error("Schedule load error:", err);
      setError("Failed to load schedule");
    }
    setLoading(false);
  };

  const loadAvailableCourses = async () => {
    try {
      const response = await studentService.getAllCourses();
      const responseData = response as any;

      if (responseData.success && responseData.courses) {
        setAvailableCourses(responseData.courses);
      }
    } catch (err) {
      console.error("Failed to load available courses");
    }
  };

  const checkConflicts = (semesters: SemesterSchedule[]) => {
    const detectedConflicts: ScheduleConflict[] = [];

    semesters.forEach((semester) => {
      // Credit load warnings
      if (semester.totalCredits > 18) {
        detectedConflicts.push({
          type: "credit_overload",
          message: `${semester.semester} ${semester.year}: ${semester.totalCredits} credits exceeds recommended maximum (18)`,
          severity: "warning",
        });
      } else if (semester.totalCredits < 12 && semester.totalCredits > 0) {
        detectedConflicts.push({
          type: "credit_underload",
          message: `${semester.semester} ${semester.year}: ${semester.totalCredits} credits below full-time (12)`,
          severity: "warning",
        });
      }

      // Duplicate course check
      const courseIds = semester.courses.map((c) => c.courseId);
      const duplicates = courseIds.filter(
        (id, index) => courseIds.indexOf(id) !== index
      );
      duplicates.forEach((courseId) => {
        const course = semester.courses.find((c) => c.courseId === courseId);
        if (course) {
          detectedConflicts.push({
            type: "duplicate",
            message: `Duplicate course: ${course.course.code}`,
            courseId,
            severity: "error",
          });
        }
      });
    });

    setConflicts(detectedConflicts);
  };

  const addNewSemester = () => {
    const currentYear = new Date().getFullYear();

    if (scheduleData.length === 0) {
      // First semester - default to current fall
      const newSemester: SemesterSchedule = {
        year: currentYear,
        semester: "fall",
        courses: [],
        totalCredits: 0,
        courseCount: 0,
      };
      setScheduleData([newSemester]);
      return;
    }

    // Find the latest semester
    const latestSemester = scheduleData.reduce((latest, current) => {
      if (current.year > latest.year) return current;
      if (current.year === latest.year) {
        const semesterOrder = { spring: 1, summer: 2, fall: 3 };
        const currentOrder =
          semesterOrder[current.semester as keyof typeof semesterOrder];
        const latestOrder =
          semesterOrder[latest.semester as keyof typeof semesterOrder];
        if (currentOrder > latestOrder) return current;
      }
      return latest;
    });

    // Calculate next semester
    const semesterOrder = ["spring", "summer", "fall"];
    const currentIndex = semesterOrder.indexOf(latestSemester.semester);
    const nextIndex = (currentIndex + 1) % 3;
    const nextSemester = semesterOrder[nextIndex];
    const nextYear =
      nextSemester === "spring" && latestSemester.semester === "fall"
        ? latestSemester.year + 1
        : latestSemester.year;

    const newSemester: SemesterSchedule = {
      year: nextYear,
      semester: nextSemester,
      courses: [],
      totalCredits: 0,
      courseCount: 0,
    };

    setScheduleData([...scheduleData, newSemester]);
  };

  const handleAddCourse = (semester: SemesterSchedule) => {
    setSelectedSemester({ year: semester.year, semester: semester.semester });
    setShowCourseSelector(true);
  };

  const addCourseToSemester = async (courseId: number) => {
    if (!selectedSemester) return;

    try {
      const response = await studentService.addCourseToSchedule(
        courseId,
        selectedSemester.semester,
        selectedSemester.year
      );

      if (response.success) {
        await loadSchedule(); // Reload to get updated data
        setShowCourseSelector(false);
        setSelectedSemester(null);
      } else {
        alert(`Failed to add course: ${response.message || "Unknown error"}`);
      }
    } catch (err) {
      alert("Error adding course to schedule");
    }
  };

  const removeCourseFromSemester = async (scheduleId: number) => {
    try {
      const response = await studentService.removeFromSchedule(scheduleId);

      if (response.success) {
        await loadSchedule();
      } else {
        alert("Failed to remove course");
      }
    } catch (err) {
      alert("Error removing course");
    }
  };

  const updateCourseStatus = async (scheduleId: number, newStatus: string) => {
    try {
      const response = await studentService.updateScheduleItem(scheduleId, {
        status: newStatus,
      });

      if (response.success) {
        await loadSchedule();
      }
    } catch (err) {
      alert("Failed to update course status");
    }
  };

  return (
    <div className="schedule-planner">
      <div className="planner-header">
        <h3>Academic Schedule</h3>
        <p>Plan your semester-by-semester course schedule</p>
        <button className="btn btn-primary" onClick={addNewSemester}>
          Add Semester
        </button>
      </div>

      {/* Conflicts Display */}
      {conflicts.length > 0 && (
        <div className="conflicts-section">
          <h4>Schedule Conflicts & Warnings</h4>
          {conflicts.map((conflict, idx) => (
            <div key={idx} className={`conflict-item ${conflict.severity}`}>
              <span className="conflict-type">
                {conflict.type.replace("_", " ").toUpperCase()}
              </span>
              <span className="conflict-message">{conflict.message}</span>
            </div>
          ))}
        </div>
      )}

      {loading && <div className="loading">Loading schedule...</div>}
      {error && <div className="error-message">{error}</div>}

      {/* Schedule Grid */}
      <div className="schedule-grid">
        {scheduleData.map((semester, idx) => (
          <div key={idx} className="semester-card">
            <div className="semester-header">
              <h4>
                {semester.semester.charAt(0).toUpperCase() +
                  semester.semester.slice(1)}{" "}
                {semester.year}
              </h4>
              <div className="semester-stats">
                <span>{semester.courseCount} courses</span>
                <span>{semester.totalCredits} credits</span>
              </div>
            </div>

            <div className="courses-list">
              {semester.courses.map((item) => (
                <div key={item.scheduleId || item.id} className="schedule-item">
                  <div className="item-header">
                    <strong>{item.course?.code || "Unknown Course"}</strong>
                    <span className="credits">
                      {item.course?.credits || 0}cr
                    </span>
                  </div>
                  <div className="item-title">
                    {item.course?.code === "COOP-0000" ? (
                      <>
                        <div
                          style={{
                            fontWeight: "bold",
                            color: "#2c3e50",
                            marginBottom: "4px",
                          }}
                        >
                          {(() => {
                            try {
                              if ((item as any).grade) {
                                const coopInfo = JSON.parse(
                                  (item as any).grade
                                );
                                return `${coopInfo.company} - ${coopInfo.position}`;
                              }
                            } catch (e) {
                              console.error("Error parsing co-op info:", e);
                            }
                            return "Cooperative Education Experience";
                          })()}
                        </div>
                        <div
                          style={{
                            fontSize: "0.85rem",
                            color: "#666",
                            fontStyle: "italic",
                          }}
                        >
                          Co-op Semester - No regular courses
                        </div>
                      </>
                    ) : (
                      item.course?.name || "Course name unavailable"
                    )}
                  </div>
                  <div className="item-controls">
                    <select
                      value={item.status}
                      onChange={(e) =>
                        updateCourseStatus(
                          item.scheduleId || item.id,
                          e.target.value
                        )
                      }
                      className="status-select"
                    >
                      <option value="planned">Planned</option>
                      <option value="enrolled">Enrolled</option>
                      <option value="completed">Completed</option>
                      <option value="failed">Failed</option>
                      <option value="withdrawn">Withdrawn</option>
                    </select>
                    <button
                      onClick={() =>
                        removeCourseFromSemester(item.scheduleId || item.id)
                      }
                      className="remove-btn"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}

              <button
                className="add-course-btn"
                onClick={() => handleAddCourse(semester)}
              >
                + Add Course
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Course Selector Modal */}
      {showCourseSelector && (
        <div className="modal-overlay">
          <div className="course-selector-modal">
            <div className="modal-header">
              <h4>
                Add Course to {selectedSemester?.semester}{" "}
                {selectedSemester?.year}
              </h4>
              <button onClick={() => setShowCourseSelector(false)}>×</button>
            </div>

            <div className="modal-content">
              {availableCourses.map((course) => (
                <div
                  key={course.id}
                  className="course-option"
                  onClick={() => addCourseToSemester(course.id)}
                >
                  <strong>
                    {course.code}: {course.name}
                  </strong>
                  <span>{course.credits} credits</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchedulePlanner;
