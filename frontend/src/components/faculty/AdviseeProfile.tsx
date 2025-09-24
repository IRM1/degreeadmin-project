import React, { useState, useEffect } from "react";
import facultyService, { FacultyAdvisee } from "../../services/facultyService";
import "./AdviseeProfile.css";

interface AdviseeProfileProps {
  advisee: FacultyAdvisee;
  allAdvisees: FacultyAdvisee[];
  onClose: () => void;
  onSelectAdvisee: (advisee: FacultyAdvisee) => void;
}

export const AdviseeProfile: React.FC<AdviseeProfileProps> = ({
  advisee,
  allAdvisees,
  onClose,
  onSelectAdvisee,
}) => {
  const [scheduleData, setScheduleData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showNavigation, setShowNavigation] = useState(false);

  useEffect(() => {
    loadAdviseeSchedule();
  }, [advisee.id]);

  const loadAdviseeSchedule = async () => {
    try {
      setLoading(true);
      const response = await facultyService.getStudentSchedule(advisee.id);
      if (response.success) {
        setScheduleData(response.data || response);
      }
    } catch (error) {
      console.error("Error loading schedule:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateProgress = () => {
    const totalRequired = advisee.programs.reduce((sum, program) => {
      return sum + (program.type === "major" ? 120 : 18);
    }, 0);
    const completed = advisee.academicInfo?.completedCredits || 0;
    return Math.min(Math.round((completed / totalRequired) * 100), 100);
  };

  const getNextAdvisee = () => {
    const currentIndex = allAdvisees.findIndex((a) => a.id === advisee.id);
    return allAdvisees[(currentIndex + 1) % allAdvisees.length];
  };

  const getPreviousAdvisee = () => {
    const currentIndex = allAdvisees.findIndex((a) => a.id === advisee.id);
    return allAdvisees[
      currentIndex === 0 ? allAdvisees.length - 1 : currentIndex - 1
    ];
  };

  return (
    <div className="advisee-profile-overlay">
      <div className="advisee-profile-modal">
        <div className="profile-header">
          <div className="profile-navigation">
            <button
              className="nav-button"
              onClick={() => setShowNavigation(!showNavigation)}
              title="Show all advisees"
            >
              ☰
            </button>
            {allAdvisees.length > 1 && (
              <>
                <button
                  className="nav-button"
                  onClick={() => onSelectAdvisee(getPreviousAdvisee())}
                  title="Previous advisee"
                >
                  ←
                </button>
                <span className="advisee-counter">
                  {allAdvisees.findIndex((a) => a.id === advisee.id) + 1} of{" "}
                  {allAdvisees.length}
                </span>
                <button
                  className="nav-button"
                  onClick={() => onSelectAdvisee(getNextAdvisee())}
                  title="Next advisee"
                >
                  →
                </button>
              </>
            )}
          </div>

          <div className="profile-title">
            <h3>
              {advisee.firstName} {advisee.lastName}
            </h3>
            <span className="profile-username">@{advisee.username}</span>
          </div>

          <button onClick={onClose} className="close-button">
            ×
          </button>
        </div>

        {/* Navigation Sidebar */}
        {showNavigation && (
          <div className="advisee-navigation-sidebar">
            <h4>All Advisees</h4>
            <div className="advisee-nav-list">
              {allAdvisees.map((navAdvisee) => (
                <div
                  key={navAdvisee.id}
                  className={`advisee-nav-item ${
                    navAdvisee.id === advisee.id ? "active" : ""
                  }`}
                  onClick={() => {
                    onSelectAdvisee(navAdvisee);
                    setShowNavigation(false);
                  }}
                >
                  <div className="nav-item-header">
                    <span className="nav-item-name">
                      {navAdvisee.firstName} {navAdvisee.lastName}
                    </span>
                    <span className="nav-item-username">
                      @{navAdvisee.username}
                    </span>
                  </div>
                  <div className="nav-item-programs">
                    {navAdvisee.programs.map((p) => (
                      <span
                        key={p.id}
                        className={`nav-program-badge ${p.type}`}
                      >
                        {p.code}
                      </span>
                    ))}
                  </div>
                  <div className="nav-item-gpa">
                    GPA: {navAdvisee.academicInfo?.gpa?.toFixed(2) || "N/A"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="profile-content">
          <div className="profile-section">
            <h4>Academic Programs</h4>
            <div className="programs-grid">
              {advisee.programs.map((program) => (
                <div key={program.id} className="program-card">
                  <div className="program-header">
                    <span className={`program-type ${program.type}`}>
                      {program.type}
                    </span>
                    <span className="program-code">{program.code}</span>
                  </div>
                  <h5>{program.name}</h5>
                  <p>{program.totalCredits} credits required</p>
                </div>
              ))}
            </div>
          </div>

          <div className="profile-section">
            <h4>Academic Progress</h4>
            <div className="progress-overview">
              <div className="progress-circle">
                <div className="progress-bar-circular">
                  <div
                    className="progress-fill-circular"
                    style={{
                      background: `conic-gradient(#27ae60 ${
                        calculateProgress() * 3.6
                      }deg, #e9ecef 0deg)`,
                    }}
                  ></div>
                  <div className="progress-center">{calculateProgress()}%</div>
                </div>
              </div>
              <div className="progress-stats">
                <div className="stat">
                  <label>Credits Completed:</label>
                  <span>{advisee.academicInfo?.completedCredits || 0}</span>
                </div>
                <div className="stat">
                  <label>Current GPA:</label>
                  <span>{advisee.academicInfo?.gpa?.toFixed(2) || "N/A"}</span>
                </div>
                <div className="stat">
                  <label>Expected Graduation:</label>
                  <span>
                    {advisee.academicInfo?.expectedGraduation || "TBD"}
                  </span>
                </div>
                <div className="stat">
                  <label>Academic Status:</label>
                  <span
                    className={`status ${advisee.academicInfo?.status?.toLowerCase()}`}
                  >
                    {advisee.academicInfo?.status || "Good Standing"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="profile-section">
            <h4>Recent Schedule Activity</h4>
            {loading ? (
              <p>Loading schedule data...</p>
            ) : scheduleData ? (
              <div className="schedule-summary">
                <p>
                  Schedule data loaded (detailed view coming in Wednesday's
                  schedule review tools)
                </p>
                <pre
                  style={{
                    background: "#f8f9fa",
                    padding: "10px",
                    borderRadius: "4px",
                    fontSize: "0.8em",
                  }}
                >
                  {JSON.stringify(scheduleData, null, 2).substring(0, 200)}...
                </pre>
              </div>
            ) : (
              <p>No schedule data available</p>
            )}
          </div>

          <div className="profile-actions">
            <button className="btn btn-primary">Send Message</button>
            <button className="btn btn-outline">View Full Schedule</button>
            <button className="btn btn-outline">Academic History</button>
          </div>
        </div>
      </div>
    </div>
  );
};
