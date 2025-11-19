import React, { useState, useEffect } from "react";
import studentService from "../../services/studentService";
import { GraduationTimeline as Timeline, AcademicProgress } from "../../types";
import "./GraduationTimeline.css";

const GraduationTimeline: React.FC = () => {
  const [timeline, setTimeline] = useState<Timeline | null>(null);
  const [progress, setProgress] = useState<AcademicProgress | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [targetDate, setTargetDate] = useState<string>("");
  const [feasibilityResult, setFeasibilityResult] = useState<any>(null);

  useEffect(() => {
    loadGraduationData();
  }, []);

  const loadGraduationData = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await studentService.getGraduationTimeline();
      const responseData = response as any;

      if (responseData.success && responseData.timeline) {
        setTimeline(responseData.timeline);

        // Set progress data from response
        const progressData: AcademicProgress = {
          currentGPA: responseData.currentGPA || 3.2,
          totalCreditsCompleted:
            responseData.timeline.overallProgress.totalCreditsCompleted,
          totalCreditsAttempted:
            responseData.timeline.overallProgress.totalCreditsCompleted,
          academicStanding: responseData.academicStanding || "good",
          semesterHistory: [], // This would need another endpoint for detailed history
        };
        setProgress(progressData);
      }
    } catch (err) {
      console.error("Failed to load graduation data:", err);
      setError("Failed to load graduation data");
    }
    setLoading(false);
  };

  const checkFeasibility = async () => {
    if (!targetDate) return;

    try {
      // Mock feasibility check
      const result = {
        feasible: targetDate >= "2027-05-01",
        requiredCreditsPerSemester: 15,
        additionalSemestersNeeded: targetDate < "2027-05-01" ? 1 : 0,
        recommendations: [
          "Consider taking summer courses to accelerate progress",
          "Focus on completing core requirements first",
          "Meet with advisor to discuss course sequencing",
        ],
      };

      setFeasibilityResult(result);
    } catch (err) {
      console.error("Feasibility check failed");
    }
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 75) return "#28a745";
    if (percentage >= 50) return "#ffc107";
    if (percentage >= 25) return "#fd7e14";
    return "#dc3545";
  };

  const getStandingColor = (standing: string) => {
    switch (standing) {
      case "good":
        return "#28a745";
      case "warning":
        return "#ffc107";
      case "probation":
        return "#dc3545";
      default:
        return "#6c757d";
    }
  };

  return (
    <div className="graduation-timeline">
      <div className="timeline-header">
        <h3>Graduation Timeline</h3>
        <p>Track your progress toward degree completion</p>
      </div>

      {loading && <div className="loading">Loading graduation data...</div>}
      {error && <div className="error-message">{error}</div>}

      {timeline && progress && (
        <div className="timeline-content">
          {/* Overall Progress Card */}
          <div className="progress-overview">
            <div className="overview-card">
              <h4>Overall Progress</h4>
              <div className="progress-circle-grad">
                <div
                  className="circle-progress-grad"
                  style={{
                    background: `conic-gradient(${getProgressColor(
                      timeline.overallProgress.overallProgress
                    )} ${
                      timeline.overallProgress.overallProgress * 3.6
                    }deg, #e9ecef 0deg)`,
                  }}
                >
                  <span className="progress-text">
                    {timeline.overallProgress.overallProgress.toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="progress-details">
                <p>
                  <strong>Credits:</strong>{" "}
                  {timeline.overallProgress.totalCreditsCompleted} /{" "}
                  {timeline.overallProgress.totalCreditsRequired}
                </p>
                <p>
                  <strong>Estimated Graduation:</strong>{" "}
                  {timeline.overallProgress.estimatedGraduation}
                </p>
                <p>
                  <strong>Current GPA:</strong>{" "}
                  <span
                    style={{
                      color: getStandingColor(progress.academicStanding),
                    }}
                  >
                    {progress.currentGPA}
                  </span>
                </p>
                <p>
                  <strong>Academic Standing:</strong>
                  <span className={`standing ${progress.academicStanding}`}>
                    {progress.academicStanding.toUpperCase()}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Program Progress */}
          <div className="programs-progress">
            <h4>Program Progress</h4>
            <div className="programs-grid">
              {timeline.programs.map((program) => (
                <div
                  key={program.id}
                  className={`program-progress-card ${program.type}`}
                >
                  <div className="program-header">
                    <h5>
                      {program.code}: {program.name}
                    </h5>
                    <span className={`program-type ${program.type}`}>
                      {program.type.toUpperCase()}
                    </span>
                  </div>

                  <div className="progress-bar-container-grad">
                    <div className="progress-bar-grad">
                      <div
                        className="progress-fill-grad"
                        style={{
                          width: `${program.progress}%`,
                          backgroundColor: getProgressColor(program.progress),
                        }}
                      ></div>
                    </div>
                    <span className="progress-percentage">
                      {program.progress.toFixed(1)}%
                    </span>
                  </div>

                  <div className="program-details">
                    <p>
                      <strong>Completed:</strong> {program.completedCredits} /{" "}
                      {program.totalCredits} credits
                    </p>
                    <p>
                      <strong>Remaining:</strong> {program.remainingCredits}{" "}
                      credits
                    </p>
                    <p>
                      <strong>Est. Completion:</strong>{" "}
                      {program.estimatedCompletion}
                    </p>
                    <div
                      className={`completion-status ${
                        program.canComplete ? "feasible" : "challenging"
                      }`}
                    >
                      {program.canComplete ? "✓ On Track" : "⚠ Behind Schedule"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Semester Timeline */}
          <div className="semester-timeline">
            <h4>Graduation Path</h4>
            <div className="timeline-path">
              {timeline.semesterPlan.map((semester, idx) => (
                <div key={idx} className="timeline-semester">
                  <div className="semester-marker">
                    <div className="marker-dot"></div>
                    <div className="semester-info">
                      <strong>
                        {semester.semester} {semester.year}
                      </strong>
                      <span>{semester.plannedCredits} credits planned</span>
                    </div>
                  </div>
                  {idx < timeline.semesterPlan.length - 1 && (
                    <div className="timeline-connector"></div>
                  )}
                </div>
              ))}
              <div className="graduation-marker">
                <div className="graduation-dot"></div>
                <div className="graduation-info">
                  <strong>🎓 Graduation</strong>
                  <span>{timeline.overallProgress.estimatedGraduation}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Feasibility Checker */}
          <div className="feasibility-checker">
            <h4>Graduation Feasibility Check</h4>
            <div className="feasibility-form">
              <label>Target Graduation Date:</label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
              />
              <button onClick={checkFeasibility} className="btn btn-primary">
                Check Feasibility
              </button>
            </div>

            {feasibilityResult && (
              <div
                className={`feasibility-result ${
                  feasibilityResult.feasible ? "feasible" : "challenging"
                }`}
              >
                <h5>
                  {feasibilityResult.feasible ? "✓ Feasible" : "⚠ Challenging"}
                </h5>
                {!feasibilityResult.feasible && (
                  <p>
                    Additional {feasibilityResult.additionalSemestersNeeded}{" "}
                    semester(s) needed
                  </p>
                )}
                <p>
                  Required: {feasibilityResult.requiredCreditsPerSemester}{" "}
                  credits per semester
                </p>

                <div className="recommendations">
                  <strong>Recommendations:</strong>
                  <ul>
                    {feasibilityResult.recommendations.map(
                      (rec: string, idx: number) => (
                        <li key={idx}>{rec}</li>
                      )
                    )}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GraduationTimeline;
