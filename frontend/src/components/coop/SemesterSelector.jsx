/**
 * Co-op Semester Selection Component
 * Interactive interface for selecting co-op semesters with conflict validation
 */

import React, { useState, useEffect } from 'react';
import './SemesterSelector.css';

const SemesterSelector = ({ initialSelection = [], onSelect, onClose, studentId }) => {
  const [selectedSemesters, setSelectedSemesters] = useState(initialSelection);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [viewRange, setViewRange] = useState(3); // Show 3 years by default
  const [conflicts, setConflicts] = useState({});
  const [loading, setLoading] = useState(false);
  const [validationMessage, setValidationMessage] = useState('');

  // Generate semester grid for display
  const generateSemesterGrid = () => {
    const semesters = [];
    const startYear = currentYear;
    const endYear = currentYear + viewRange;

    for (let year = startYear; year <= endYear; year++) {
      semesters.push(
        { semester: 'fall', year, label: `Fall ${year}` },
        { semester: 'spring', year: year + 1, label: `Spring ${year + 1}` },
        { semester: 'summer', year: year + 1, label: `Summer ${year + 1}` }
      );
    }

    return semesters.filter(sem => {
      // Filter out past semesters
      const now = new Date();
      const currentSemester = getCurrentSemester();

      if (sem.year < now.getFullYear()) return false;
      if (sem.year === now.getFullYear() && shouldFilterSemester(sem.semester, currentSemester)) {
        return false;
      }

      return true;
    });
  };

  const getCurrentSemester = () => {
    const month = new Date().getMonth() + 1; // 1-based month
    if (month >= 8 && month <= 12) return 'fall';
    if (month >= 1 && month <= 5) return 'spring';
    return 'summer';
  };

  const shouldFilterSemester = (semester, currentSemester) => {
    const semesterOrder = { spring: 1, summer: 2, fall: 3 };
    return semesterOrder[semester] < semesterOrder[currentSemester];
  };

  // Check for conflicts when selection changes
  useEffect(() => {
    if (selectedSemesters.length > 0 && studentId) {
      validateSelectedSemesters();
    }
  }, [selectedSemesters, studentId]);

  const validateSelectedSemesters = async () => {
    if (!studentId || selectedSemesters.length === 0) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/coop/validate-conflicts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          studentId,
          proposedSemesters: selectedSemesters
        })
      });

      const data = await response.json();
      if (data.success) {
        const conflictMap = {};
        if (data.data.conflicts) {
          data.data.conflicts.forEach(conflict => {
            const key = `${conflict.semester}-${conflict.year}`;
            conflictMap[key] = conflict;
          });
        }
        setConflicts(conflictMap);
        setValidationMessage(data.data.resolution || '');
      }
    } catch (error) {
      console.error('Failed to validate conflicts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSemesterToggle = (semester) => {
    const key = `${semester.semester}-${semester.year}`;
    const isSelected = selectedSemesters.some(s =>
      s.semester === semester.semester && s.year === semester.year
    );

    if (isSelected) {
      // Remove semester
      setSelectedSemesters(prev => prev.filter(s =>
        !(s.semester === semester.semester && s.year === semester.year)
      ));
    } else {
      // Add semester with default duration
      setSelectedSemesters(prev => [...prev, {
        semester: semester.semester,
        year: semester.year,
        duration: 'full'
      }]);
    }
  };

  const handleDurationChange = (semester, duration) => {
    setSelectedSemesters(prev => prev.map(s =>
      s.semester === semester.semester && s.year === semester.year
        ? { ...s, duration }
        : s
    ));
  };

  const getSemesterStatus = (semester) => {
    const isSelected = selectedSemesters.some(s =>
      s.semester === semester.semester && s.year === semester.year
    );

    if (!isSelected) return 'available';

    const key = `${semester.semester}-${semester.year}`;
    if (conflicts[key]) return 'conflict';

    return 'selected';
  };

  const getSemesterStatusIcon = (status) => {
    switch (status) {
      case 'selected': return '✅';
      case 'conflict': return '⚠️';
      case 'available': return '📅';
      default: return '📅';
    }
  };

  const getSemesterStatusColor = (status) => {
    switch (status) {
      case 'selected': return '#28a745';
      case 'conflict': return '#ffc107';
      case 'available': return '#6c757d';
      default: return '#6c757d';
    }
  };

  const getSelectedSemesterData = (semester) => {
    return selectedSemesters.find(s =>
      s.semester === semester.semester && s.year === semester.year
    );
  };

  const isSequentiallyOptimal = () => {
    if (selectedSemesters.length <= 1) return true;

    const sorted = [...selectedSemesters].sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      const semesterOrder = { spring: 1, summer: 2, fall: 3 };
      return semesterOrder[a.semester] - semesterOrder[b.semester];
    });

    // Check for gaps
    for (let i = 1; i < sorted.length; i++) {
      const prev = sorted[i - 1];
      const curr = sorted[i];

      // Calculate semester gap
      const prevSemesterNum = getSemesterNumber(prev);
      const currSemesterNum = getSemesterNumber(curr);

      if (currSemesterNum - prevSemesterNum > 3) { // More than 1 year gap
        return false;
      }
    }

    return true;
  };

  const getSemesterNumber = (sem) => {
    const semesterOrder = { spring: 1, summer: 2, fall: 3 };
    return sem.year * 10 + semesterOrder[sem.semester];
  };

  const handleConfirmSelection = () => {
    if (selectedSemesters.length === 0) {
      alert('Please select at least one semester for your co-op.');
      return;
    }

    // Show warning for conflicts
    const hasConflicts = Object.keys(conflicts).length > 0;
    if (hasConflicts) {
      const confirmed = window.confirm(
        'Some selected semesters have conflicts with your current schedule. ' +
        'Proceeding will require adjusting your course schedule. Continue?'
      );
      if (!confirmed) return;
    }

    onSelect(selectedSemesters);
  };

  return (
    <div className="semester-selector">
      <div className="selector-header">
        <div className="header-info">
          <h3>Select Co-op Semesters</h3>
          <p>Choose when you'd like to complete your co-op experience</p>
        </div>

        <div className="view-controls">
          <label>View Years:</label>
          <select
            value={viewRange}
            onChange={(e) => setViewRange(parseInt(e.target.value))}
          >
            <option value={2}>2 Years</option>
            <option value={3}>3 Years</option>
            <option value={4}>4 Years</option>
          </select>
        </div>
      </div>

      <div className="selection-summary">
        <div className="summary-stats">
          <span className="stat-item">
            📅 {selectedSemesters.length} semester{selectedSemesters.length !== 1 ? 's' : ''} selected
          </span>
          {selectedSemesters.length > 0 && (
            <span className={`stat-item ${isSequentiallyOptimal() ? 'optimal' : 'warning'}`}>
              {isSequentiallyOptimal() ? '✅ Sequential' : '⚠️ Has gaps'}
            </span>
          )}
          {Object.keys(conflicts).length > 0 && (
            <span className="stat-item warning">
              ⚠️ {Object.keys(conflicts).length} conflict{Object.keys(conflicts).length !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {validationMessage && (
          <div className="validation-message">
            <span className="message-icon">ℹ️</span>
            <span>{validationMessage}</span>
          </div>
        )}
      </div>

      {/* Semester Grid */}
      <div className="semester-grid">
        {generateSemesterGrid().map((semester, index) => {
          const status = getSemesterStatus(semester);
          const selectedData = getSelectedSemesterData(semester);
          const conflictData = conflicts[`${semester.semester}-${semester.year}`];

          return (
            <div
              key={`${semester.semester}-${semester.year}`}
              className={`semester-card ${status}`}
              onClick={() => handleSemesterToggle(semester)}
            >
              <div className="semester-header">
                <span className="semester-icon">
                  {getSemesterStatusIcon(status)}
                </span>
                <div className="semester-info">
                  <div className="semester-label">{semester.label}</div>
                  <div className="semester-type">
                    {semester.semester === 'summer' ? 'Summer Term' : 'Academic Semester'}
                  </div>
                </div>
              </div>

              {status === 'selected' && selectedData && (
                <div className="semester-options">
                  <label>Duration:</label>
                  <select
                    value={selectedData.duration}
                    onChange={(e) => handleDurationChange(semester, e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <option value="full">Full Time</option>
                    <option value="part-time">Part Time</option>
                    {semester.semester === 'summer' && (
                      <option value="summer-only">Summer Only</option>
                    )}
                  </select>
                </div>
              )}

              {status === 'conflict' && conflictData && (
                <div className="conflict-info">
                  <div className="conflict-label">Scheduling Conflicts:</div>
                  <div className="conflicting-courses">
                    {conflictData.conflictingCourses?.slice(0, 2).map((course, idx) => (
                      <div key={idx} className="conflict-course">
                        {course.code} - {course.name}
                      </div>
                    ))}
                    {conflictData.conflictingCourses?.length > 2 && (
                      <div className="more-conflicts">
                        +{conflictData.conflictingCourses.length - 2} more
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Recommendations */}
      {selectedSemesters.length > 0 && (
        <div className="recommendations">
          <h4>💡 Recommendations</h4>
          <div className="recommendation-list">
            {!isSequentiallyOptimal() && (
              <div className="recommendation warning">
                <span className="rec-icon">⚠️</span>
                <span>Consider selecting consecutive semesters for a more cohesive co-op experience</span>
              </div>
            )}

            {selectedSemesters.some(s => s.semester === 'summer') && (
              <div className="recommendation info">
                <span className="rec-icon">ℹ️</span>
                <span>Summer co-ops are popular but highly competitive. Apply early!</span>
              </div>
            )}

            {selectedSemesters.length === 1 && (
              <div className="recommendation info">
                <span className="rec-icon">💼</span>
                <span>Single-semester co-ops are great for trying different industries</span>
              </div>
            )}

            {selectedSemesters.length > 2 && (
              <div className="recommendation warning">
                <span className="rec-icon">⏰</span>
                <span>Extended co-op programs may delay graduation. Review timeline impact carefully.</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="selector-actions">
        <button className="cancel-btn" onClick={onClose}>
          Cancel
        </button>
        <button
          className="confirm-btn"
          onClick={handleConfirmSelection}
          disabled={selectedSemesters.length === 0 || loading}
        >
          {loading ? (
            <>
              <span className="loading-spinner"></span>
              Validating...
            </>
          ) : (
            <>
              ✅ Confirm Selection ({selectedSemesters.length})
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default SemesterSelector;