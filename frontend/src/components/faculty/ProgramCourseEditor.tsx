import React, { useState, useEffect } from "react";
import facultyService from "../../services/facultyService";
import "./ProgramCourseEditor.css";

interface Course {
  id: number;
  code: string;
  name: string;
  credits: number;
  description: string;
  isRequired: boolean;
  semesterRecommended: number | null;
}

interface Program {
  id: number;
  code: string;
  name: string;
  type: string;
  totalCredits: number;
  description: string;
  courses: Course[];
  requiredCredits: number;
}

export const ProgramCourseEditor: React.FC = () => {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [selectedCourseToAdd, setSelectedCourseToAdd] = useState<number | null>(
    null
  );

  useEffect(() => {
    loadPrograms();
    loadAllCourses();
  }, []);

  const loadPrograms = async () => {
    try {
      setLoading(true);
      const response = (await facultyService.getPrograms()) as any;
      if (response.success && response.programs) {
        setPrograms(response.programs);
        if (response.programs.length > 0) {
          setSelectedProgram(response.programs[0]);
        }
      }
    } catch (error) {
      console.error("Error loading programs:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadAllCourses = async () => {
    try {
      // You'll need to create this endpoint or use existing course list
      const response = (await facultyService.getPrograms()) as any;
      if (response.success && response.programs) {
        // Extract all unique courses
        const coursesMap = new Map();
        response.programs.forEach((program: Program) => {
          program.courses.forEach((course: Course) => {
            if (!coursesMap.has(course.id)) {
              coursesMap.set(course.id, course);
            }
          });
        });
        setAllCourses(Array.from(coursesMap.values()));
      }
    } catch (error) {
      console.error("Error loading courses:", error);
    }
  };

  const handleRemoveCourse = async (courseId: number) => {
    if (!selectedProgram) return;

    const course = selectedProgram.courses.find((c) => c.id === courseId);
    if (!window.confirm(`Remove ${course?.code} from ${selectedProgram.code}?`))
      return;

    try {
      const response = await facultyService.modifyProgramCourse(
        selectedProgram.id,
        "remove",
        courseId
      );

      if (response.success) {
        alert("Course removed successfully!");
        await loadPrograms();
      }
    } catch (error) {
      alert("Failed to remove course");
      console.error(error);
    }
  };

  const handleAddCourse = async () => {
    if (!selectedProgram || !selectedCourseToAdd) return;

    try {
      const response = await facultyService.modifyProgramCourse(
        selectedProgram.id,
        "add",
        selectedCourseToAdd,
        {
          isRequired: true,
          semesterRecommended: undefined,
        }
      );

      if (response.success) {
        alert("Course added successfully!");
        setShowAddCourseModal(false);
        setSelectedCourseToAdd(null);
        await loadPrograms();
      }
    } catch (error: any) {
      alert(error.message || "Failed to add course");
      console.error(error);
    }
  };

  const handleToggleRequired = async (
    courseId: number,
    currentStatus: boolean
  ) => {
    if (!selectedProgram) return;

    try {
      const response = await facultyService.modifyProgramCourse(
        selectedProgram.id,
        "update",
        courseId,
        {
          isRequired: !currentStatus,
        }
      );

      if (response.success) {
        await loadPrograms();
      }
    } catch (error) {
      alert("Failed to update course");
      console.error(error);
    }
  };

  const availableCoursesToAdd = allCourses.filter(
    (course) => !selectedProgram?.courses.some((c) => c.id === course.id)
  );

  if (loading) {
    return <div className="loading">Loading programs...</div>;
  }

  return (
    <div className="program-course-editor">
      <div className="editor-header">
        <h3>Program Course Management</h3>
        <p>Add or remove required courses from academic programs</p>
      </div>

      <div className="program-selector">
        <label>Select Program:</label>
        <select
          value={selectedProgram?.id || ""}
          onChange={(e) => {
            const program = programs.find(
              (p) => p.id === parseInt(e.target.value)
            );
            setSelectedProgram(program || null);
          }}
        >
          {programs.map((program) => (
            <option key={program.id} value={program.id}>
              {program.code} - {program.name} ({program.type})
            </option>
          ))}
        </select>
      </div>

      {selectedProgram && (
        <>
          <div className="program-info">
            <h4>{selectedProgram.name}</h4>
            <p>{selectedProgram.description}</p>
            <div className="program-stats">
              <span>Total Credits: {selectedProgram.totalCredits}</span>
              <span>Required Credits: {selectedProgram.requiredCredits}</span>
              <span>Courses: {selectedProgram.courses.length}</span>
            </div>
          </div>

          <div className="courses-section">
            <div className="section-header">
              <h4>Required Courses</h4>
              <button
                className="btn-add-course"
                onClick={() => setShowAddCourseModal(true)}
              >
                + Add Course
              </button>
            </div>

            <div className="courses-list">
              {selectedProgram.courses.map((course) => (
                <div key={course.id} className="course-card">
                  <div className="course-info">
                    <div className="course-code">{course.code}</div>
                    <div className="course-name">{course.name}</div>
                    <div className="course-credits">
                      {course.credits} credits
                    </div>
                  </div>

                  <div className="course-actions">
                    <label className="required-toggle">
                      <input
                        type="checkbox"
                        checked={course.isRequired}
                        onChange={() =>
                          handleToggleRequired(course.id, course.isRequired)
                        }
                      />
                      Required
                    </label>
                    <button
                      className="btn-remove"
                      onClick={() => handleRemoveCourse(course.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {showAddCourseModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowAddCourseModal(false)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h4>Add Course to {selectedProgram?.code}</h4>
              <button onClick={() => setShowAddCourseModal(false)}>×</button>
            </div>

            <div className="modal-body">
              <select
                value={selectedCourseToAdd || ""}
                onChange={(e) =>
                  setSelectedCourseToAdd(parseInt(e.target.value))
                }
                className="course-select"
              >
                <option value="">Select a course...</option>
                {availableCoursesToAdd.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.code} - {course.name} ({course.credits} cr)
                  </option>
                ))}
              </select>
            </div>

            <div className="modal-footer">
              <button onClick={() => setShowAddCourseModal(false)}>
                Cancel
              </button>
              <button
                onClick={handleAddCourse}
                disabled={!selectedCourseToAdd}
                className="btn-primary"
              >
                Add Course
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
