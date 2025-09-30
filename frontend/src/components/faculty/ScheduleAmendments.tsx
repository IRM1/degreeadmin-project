import React, { useState } from "react";
import facultyService from "../../services/facultyService";
import "./ScheduleAmendments.css";

interface ScheduleConflict {
  type: string;
  severity: string;
  semester: string;
  year: number;
  message: string;
  courseCode?: string;
  courseId?: number;
  courseName?: string;
  suggestions?: string[];
}

interface Amendment {
  id: string;
  type:
    | "move_course"
    | "add_course"
    | "remove_course"
    | "reduce_load"
    | "increase_load";
  description: string;
  impact: string;
  confidence: "high" | "medium" | "low";
  implementation: {
    courseId?: number;
    fromSemester?: string;
    fromYear?: number;
    toSemester?: string;
    toYear?: number;
    courseCode?: string;
    courseName?: string;
    credits?: number;
  };
}

interface ScheduleAmendmentsProps {
  conflicts: ScheduleConflict[];
  studentName: string;
  studentId: number;
  onSendAmendment: (amendment: Amendment) => void;
  onAmendmentComplete?: () => void;
}

export const ScheduleAmendments: React.FC<ScheduleAmendmentsProps> = ({
  conflicts,
  studentName,
  studentId,
  onSendAmendment,
  onAmendmentComplete,
}) => {
  const [selectedAmendments, setSelectedAmendments] = useState<Set<string>>(
    new Set()
  );
  const [customNote, setCustomNote] = useState("");

  const generateAmendments = (): Amendment[] => {
    const amendments: Amendment[] = [];
    let amendmentId = 1;

    conflicts.forEach((conflict) => {
      switch (conflict.type) {
        case "credit_overload":
          // For overload, we can't automatically pick which course to move
          // So we just provide a generic suggestion
          amendments.push({
            id: `amend_${amendmentId++}`,
            type: "reduce_load",
            description: `Reduce course load in ${conflict.semester} ${conflict.year}`,
            impact:
              "Move 1-2 courses to a different semester to achieve balanced credit distribution",
            confidence: "medium",
            implementation: {
              fromSemester: conflict.semester,
              fromYear: conflict.year,
              toSemester: conflict.semester === "fall" ? "spring" : "fall",
              toYear:
                conflict.semester === "fall"
                  ? conflict.year + 1
                  : conflict.year,
              credits: 6,
            },
          });
          break;

        case "credit_underload":
          amendments.push({
            id: `amend_${amendmentId++}`,
            type: "increase_load",
            description: `Add courses to ${conflict.semester} ${conflict.year}`,
            impact: "Add 6-9 credits to meet full-time enrollment requirements",
            confidence: "low",
            implementation: {
              toSemester: conflict.semester,
              toYear: conflict.year,
              credits: 9,
            },
          });
          break;

        case "prerequisite":
          if (conflict.courseCode && conflict.courseId) {
            amendments.push({
              id: `amend_${amendmentId++}`,
              type: "move_course",
              description: `Move ${conflict.courseCode} (${conflict.courseName}) to later semester`,
              impact: "Allows time to complete prerequisite requirements first",
              confidence: "high",
              implementation: {
                courseId: conflict.courseId, // NOW WE HAVE THE ID
                courseCode: conflict.courseCode,
                courseName: conflict.courseName,
                fromSemester: conflict.semester,
                fromYear: conflict.year,
                toSemester: conflict.semester === "fall" ? "spring" : "fall",
                toYear:
                  conflict.semester === "fall"
                    ? conflict.year + 1
                    : conflict.year + 1,
              },
            });
          }
          break;

        case "duplicate":
          if (conflict.courseCode && conflict.courseId) {
            amendments.push({
              id: `amend_${amendmentId++}`,
              type: "remove_course",
              description: `Remove duplicate ${conflict.courseCode} (${conflict.courseName}) enrollment`,
              impact: "Eliminates duplicate course registration",
              confidence: "high",
              implementation: {
                courseId: conflict.courseId, // NOW WE HAVE THE ID
                courseCode: conflict.courseCode,
                courseName: conflict.courseName,
                fromSemester: conflict.semester,
                fromYear: conflict.year,
              },
            });
          }
          break;

        case "graduation_impact":
          amendments.push({
            id: `amend_${amendmentId++}`,
            type: "add_course",
            description: "Consider summer course enrollment",
            impact:
              "Accelerate degree progress and maintain 4-year graduation timeline",
            confidence: "medium",
            implementation: {
              toSemester: "summer",
              toYear: new Date().getFullYear(),
              credits: 6,
            },
          });
          break;
      }
    });

    return amendments;
  };

  const amendments = generateAmendments();

  const handleAmendmentToggle = (amendmentId: string) => {
    const newSelection = new Set(selectedAmendments);
    if (newSelection.has(amendmentId)) {
      newSelection.delete(amendmentId);
    } else {
      newSelection.add(amendmentId);
    }
    setSelectedAmendments(newSelection);
  };

  const handleSendAmendments = async () => {
    const selectedAmendmentsList = amendments.filter((a) =>
      selectedAmendments.has(a.id)
    );

    try {
      for (const amendment of selectedAmendmentsList) {
        const impl = amendment.implementation;

        // Skip amendments that don't have enough info
        if (
          amendment.type === "move_course" &&
          (!impl.courseId || !impl.fromSemester || !impl.toSemester)
        ) {
          console.warn("Skipping amendment - missing course info:", amendment);
          continue;
        }

        if (
          amendment.type === "remove_course" &&
          (!impl.courseId || !impl.fromSemester)
        ) {
          console.warn("Skipping amendment - missing course info:", amendment);
          continue;
        }

        await facultyService.amendStudentSchedule(studentId, {
          action: amendment.type,
          courseId: impl.courseId,
          fromSemester: impl.fromSemester,
          fromYear: impl.fromYear,
          toSemester: impl.toSemester,
          toYear: impl.toYear,
          comments: customNote,
        });
      }

      alert(
        `${selectedAmendmentsList.length} amendment(s) applied successfully!`
      );
      setSelectedAmendments(new Set());
      setCustomNote("");

      if (onAmendmentComplete) {
        onAmendmentComplete();
      }
    } catch (error) {
      alert("Failed to apply amendments");
      console.error(error);
    }
  };

  const getConfidenceColor = (confidence: string) => {
    switch (confidence) {
      case "high":
        return "confidence-high";
      case "medium":
        return "confidence-medium";
      case "low":
        return "confidence-low";
      default:
        return "confidence-medium";
    }
  };

  const getAmendmentIcon = (type: string) => {
    switch (type) {
      case "move_course":
        return "🔄";
      case "add_course":
        return "➕";
      case "remove_course":
        return "➖";
      case "reduce_load":
        return "⬇️";
      case "increase_load":
        return "⬆️";
      default:
        return "📝";
    }
  };

  if (conflicts.length === 0) {
    return (
      <div className="schedule-amendments">
        <div className="no-amendments">
          <h4>No Schedule Amendments Needed</h4>
          <p>
            {studentName}'s schedule appears to be well-structured with no
            conflicts requiring amendments.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="schedule-amendments">
      <div className="amendments-header">
        <h4>Suggested Schedule Amendments</h4>
        <p>
          Recommendations to resolve {conflicts.length} detected conflicts for{" "}
          {studentName}
        </p>
      </div>

      <div className="amendments-list">
        {amendments.map((amendment) => (
          <div key={amendment.id} className="amendment-item">
            <div className="amendment-header">
              <div className="amendment-select">
                <input
                  type="checkbox"
                  id={`amendment-${amendment.id}`}
                  checked={selectedAmendments.has(amendment.id)}
                  onChange={() => handleAmendmentToggle(amendment.id)}
                />
                <label htmlFor={`amendment-${amendment.id}`}>
                  <span className="amendment-icon">
                    {getAmendmentIcon(amendment.type)}
                  </span>
                  <span className="amendment-title">
                    {amendment.description}
                  </span>
                </label>
              </div>
              <span
                className={`confidence-badge ${getConfidenceColor(
                  amendment.confidence
                )}`}
              >
                {amendment.confidence.toUpperCase()} CONFIDENCE
              </span>
            </div>

            <div className="amendment-details">
              <div className="amendment-impact">
                <strong>Impact:</strong> {amendment.impact}
              </div>

              {amendment.implementation && (
                <div className="amendment-implementation">
                  <strong>Implementation:</strong>
                  <ul>
                    {amendment.implementation.courseCode && (
                      <li>Course: {amendment.implementation.courseCode}</li>
                    )}
                    {amendment.implementation.fromSemester && (
                      <li>
                        From:{" "}
                        {amendment.implementation.fromSemester
                          .charAt(0)
                          .toUpperCase() +
                          amendment.implementation.fromSemester.slice(1)}{" "}
                        {amendment.implementation.fromYear}
                      </li>
                    )}
                    {amendment.implementation.toSemester && (
                      <li>
                        To:{" "}
                        {amendment.implementation.toSemester
                          .charAt(0)
                          .toUpperCase() +
                          amendment.implementation.toSemester.slice(1)}{" "}
                        {amendment.implementation.toYear}
                      </li>
                    )}
                    {amendment.implementation.credits && (
                      <li>
                        Credits affected: {amendment.implementation.credits}
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="custom-note-section">
        <label htmlFor="custom-note">Additional Comments:</label>
        <textarea
          id="custom-note"
          value={customNote}
          onChange={(e) => setCustomNote(e.target.value)}
          placeholder="Add any additional guidance or context for the student..."
          rows={3}
        />
      </div>

      <div className="amendments-actions">
        <div className="selection-summary">
          {selectedAmendments.size > 0 ? (
            <span>{selectedAmendments.size} amendment(s) selected</span>
          ) : (
            <span>Select amendments to send to student</span>
          )}
        </div>

        <button
          className="send-amendments-button"
          onClick={handleSendAmendments}
          disabled={selectedAmendments.size === 0}
        >
          Send Amendment Suggestions
        </button>
      </div>

      {selectedAmendments.size > 0 && (
        <div className="amendments-preview">
          <h5>Preview - Selected Amendments:</h5>
          <ul>
            {amendments
              .filter((a) => selectedAmendments.has(a.id))
              .map((a) => (
                <li key={a.id}>{a.description}</li>
              ))}
          </ul>
          {customNote && (
            <div className="preview-note">
              <strong>Additional Comments:</strong> {customNote}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
