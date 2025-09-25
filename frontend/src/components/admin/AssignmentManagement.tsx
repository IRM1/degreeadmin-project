import React, { useState, useEffect, useCallback } from "react";
import adminService, { SystemUser } from "../../services/adminService";
import "./AssignmentManagement.css";

interface FacultyAssignment {
  faculty: SystemUser;
  advisees: SystemUser[];
  capacity: number;
  availableSlots: number;
}

interface AssignmentManagementProps {}

const AssignmentManagement: React.FC<AssignmentManagementProps> = () => {
  const [facultyAssignments, setFacultyAssignments] = useState<
    FacultyAssignment[]
  >([]);
  const [unassignedStudents, setUnassignedStudents] = useState<SystemUser[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedFaculty, setSelectedFaculty] = useState<SystemUser | null>(
    null
  );
  const [selectedStudent, setSelectedStudent] = useState<SystemUser | null>(
    null
  );

  const loadAssignments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminService.getAllUsers();
      if (response.success && response.users) {
        const users = response.users;
        const faculty = users.filter((u) => u.role === "faculty");
        const students = users.filter((u) => u.role === "student");

        // Create faculty assignments structure
        const assignments: FacultyAssignment[] = faculty.map((f) => {
          const advisees = students.filter((s) => s.advisor?.id === f.id);
          return {
            faculty: f,
            advisees: advisees,
            capacity: 10, // Default capacity
            availableSlots: Math.max(0, 10 - advisees.length),
          };
        });

        // Find unassigned students
        const unassigned = students.filter((s) => !s.advisor);

        setFacultyAssignments(assignments);
        setUnassignedStudents(unassigned);
      } else {
        setError("Failed to load assignment data");
      }
    } catch (err) {
      setError("Error loading assignments");
      console.error("Error loading assignments:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  const handleAssignStudent = async (studentId: number, facultyId: number) => {
    try {
      const response = await adminService.assignStudentToFaculty(
        studentId,
        facultyId
      );
      if (response.success) {
        await loadAssignments(); // Refresh data
        setShowAssignModal(false);
        setSelectedStudent(null);
        setSelectedFaculty(null);
      } else {
        setError(response.message || "Failed to assign student");
      }
    } catch (err) {
      setError("Error assigning student");
      console.error("Error assigning student:", err);
    }
  };

  const handleRemoveStudent = async (studentId: number) => {
    if (
      !window.confirm(
        "Are you sure you want to remove this advisor assignment?"
      )
    ) {
      return;
    }

    try {
      const response = await adminService.removeStudentAssignment(studentId);
      if (response.success) {
        await loadAssignments(); // Refresh data
      } else {
        setError(response.message || "Failed to remove assignment");
      }
    } catch (err) {
      setError("Error removing assignment");
      console.error("Error removing assignment:", err);
    }
  };

  const openAssignModal = (faculty: SystemUser) => {
    setSelectedFaculty(faculty);
    setShowAssignModal(true);
  };

  if (loading) {
    return (
      <div className="assignment-management">
        <div className="loading">Loading advisor assignments...</div>
      </div>
    );
  }

  return (
    <div className="assignment-management">
      <div className="assignment-header">
        <h3>Advisor Assignments</h3>
        <div className="assignment-summary">
          <span className="summary-item">
            <strong>{facultyAssignments.length}</strong> Faculty Members
          </span>
          <span className="summary-item">
            <strong>
              {facultyAssignments.reduce(
                (sum, f) => sum + f.advisees.length,
                0
              )}
            </strong>{" "}
            Assigned Students
          </span>
          <span className="summary-item">
            <strong>{unassignedStudents.length}</strong> Unassigned Students
          </span>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="assignments-container">
        <div className="faculty-assignments">
          <h4>Faculty Advisor Assignments</h4>
          <div className="assignments-grid">
            {facultyAssignments.map((assignment) => (
              <div key={assignment.faculty.id} className="assignment-card">
                <div className="assignment-header">
                  <div className="faculty-info">
                    <h5>
                      {assignment.faculty.firstName}{" "}
                      {assignment.faculty.lastName}
                    </h5>
                    <span className="faculty-username">
                      {assignment.faculty.username}
                    </span>
                  </div>
                  <div className="capacity-indicator">
                    <span
                      className={`capacity ${
                        assignment.availableSlots === 0 ? "full" : "available"
                      }`}
                    >
                      {assignment.advisees.length}/{assignment.capacity}
                    </span>
                  </div>
                </div>

                <div className="advisees-section">
                  <div className="advisees-header">
                    <span>
                      Assigned Students ({assignment.advisees.length})
                    </span>
                  </div>

                  {assignment.advisees.length > 0 ? (
                    <div className="advisees-list">
                      {assignment.advisees.map((advisee) => (
                        <div key={advisee.id} className="advisee-item">
                          <div className="advisee-info">
                            <span className="advisee-name">
                              {advisee.firstName} {advisee.lastName}
                            </span>
                            <span className="advisee-username">
                              ({advisee.username})
                            </span>
                          </div>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleRemoveStudent(advisee.id)}
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="no-advisees">No students assigned</div>
                  )}
                </div>

                <div className="assignment-actions">
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => openAssignModal(assignment.faculty)}
                    disabled={assignment.availableSlots === 0}
                  >
                    {assignment.availableSlots === 0
                      ? "At Capacity"
                      : `Assign Student (${assignment.availableSlots} slots)`}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="unassigned-students">
          <h4>Unassigned Students ({unassignedStudents.length})</h4>
          {unassignedStudents.length > 0 ? (
            <div className="unassigned-list">
              {unassignedStudents.map((student) => (
                <div key={student.id} className="unassigned-item">
                  <div className="student-info">
                    <span className="student-name">
                      {student.firstName} {student.lastName}
                    </span>
                    <span className="student-username">
                      ({student.username})
                    </span>
                    <span className="student-email">{student.email}</span>
                  </div>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => setSelectedStudent(student)}
                  >
                    Assign Advisor
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              All students have been assigned to faculty advisors
            </div>
          )}
        </div>
      </div>

      {/* Assignment Modal */}
      {showAssignModal && selectedFaculty && (
        <div
          className="modal-overlay"
          onClick={() => setShowAssignModal(false)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h4>
              Assign Student to {selectedFaculty.firstName}{" "}
              {selectedFaculty.lastName}
            </h4>

            {unassignedStudents.length > 0 ? (
              <div className="student-selection">
                <p>Select a student to assign:</p>
                {unassignedStudents.map((student) => (
                  <div key={student.id} className="selectable-student">
                    <span>
                      {student.firstName} {student.lastName} ({student.username}
                      )
                    </span>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        handleAssignStudent(student.id, selectedFaculty.id)
                      }
                    >
                      Assign
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p>No unassigned students available</p>
            )}

            <div className="modal-actions">
              <button
                onClick={() => setShowAssignModal(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Assign Modal for Unassigned Students */}
      {selectedStudent && (
        <div className="modal-overlay" onClick={() => setSelectedStudent(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h4>
              Assign Advisor for {selectedStudent.firstName}{" "}
              {selectedStudent.lastName}
            </h4>

            <div className="faculty-selection">
              <p>Select a faculty advisor:</p>
              {facultyAssignments
                .filter((f) => f.availableSlots > 0)
                .map((assignment) => (
                  <div
                    key={assignment.faculty.id}
                    className="selectable-faculty"
                  >
                    <div className="faculty-option">
                      <span>
                        {assignment.faculty.firstName}{" "}
                        {assignment.faculty.lastName}
                      </span>
                      <span className="capacity-info">
                        ({assignment.advisees.length}/{assignment.capacity}{" "}
                        students)
                      </span>
                    </div>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        handleAssignStudent(
                          selectedStudent.id,
                          assignment.faculty.id
                        )
                      }
                    >
                      Assign
                    </button>
                  </div>
                ))}

              {facultyAssignments.filter((f) => f.availableSlots > 0).length ===
                0 && <p>No faculty members have available capacity</p>}
            </div>

            <div className="modal-actions">
              <button
                onClick={() => setSelectedStudent(null)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignmentManagement;
