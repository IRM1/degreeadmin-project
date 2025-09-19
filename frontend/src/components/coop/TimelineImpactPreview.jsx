/**
 * Timeline Impact Preview Component
 * Displays detailed analysis of how co-op semesters affect graduation timeline
 */

import React, { useState } from 'react';
import './TimelineImpactPreview.css';

const TimelineImpactPreview = ({ analysis, onClose }) => {
  const [activeTab, setActiveTab] = useState('overview');

  if (!analysis) {
    return (
      <div className="impact-preview">
        <div className="loading">Loading impact analysis...</div>
      </div>
    );
  }

  const {
    impact = {},
    comparison = {},
    recommendations = [],
    riskAssessment = {},
    alternativeOptions = [],
    feasible = false
  } = analysis;

  return (
    <div className="impact-preview">
      <div className="preview-header">
        <div className="header-title">
          <h3>📊 Timeline Impact Analysis</h3>
          <div className="impact-badge">
            <span className={`feasibility-badge ${feasible ? 'feasible' : 'challenging'}`}>
              {feasible ? '✅ Feasible' : '⚠️ Challenging'}
            </span>
            <span className={`risk-badge risk-${riskAssessment.level || 'unknown'}`}>
              {riskAssessment.level || 'Unknown'} Risk
            </span>
          </div>
        </div>
        <button className="close-btn" onClick={onClose}>×</button>
      </div>

      {/* Navigation Tabs */}
      <div className="preview-tabs">
        <button
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📈 Overview
        </button>
        <button
          className={`tab-btn ${activeTab === 'timeline' ? 'active' : ''}`}
          onClick={() => setActiveTab('timeline')}
        >
          📅 Timeline Comparison
        </button>
        <button
          className={`tab-btn ${activeTab === 'risks' ? 'active' : ''}`}
          onClick={() => setActiveTab('risks')}
        >
          ⚠️ Risk Assessment
        </button>
        <button
          className={`tab-btn ${activeTab === 'alternatives' ? 'active' : ''}`}
          onClick={() => setActiveTab('alternatives')}
        >
          💡 Alternatives
        </button>
      </div>

      {/* Tab Content */}
      <div className="preview-content">
        {activeTab === 'overview' && (
          <OverviewTab
            impact={impact}
            comparison={comparison}
            recommendations={recommendations}
            feasible={feasible}
          />
        )}

        {activeTab === 'timeline' && (
          <TimelineTab
            comparison={comparison}
            impact={impact}
          />
        )}

        {activeTab === 'risks' && (
          <RiskAssessmentTab
            riskAssessment={riskAssessment}
            analysis={analysis}
          />
        )}

        {activeTab === 'alternatives' && (
          <AlternativesTab
            alternatives={alternativeOptions}
          />
        )}
      </div>
    </div>
  );
};

// Overview Tab Component
const OverviewTab = ({ impact, comparison, recommendations, feasible }) => {
  const getGraduationDelayText = () => {
    const delay = impact.graduationDelay || 0;
    if (delay === 0) return 'No graduation delay';
    if (delay === 1) return '1 semester delay';
    return `${delay} semesters delay`;
  };

  const getProgressPercentage = () => {
    const baseline = comparison.baseline?.summary?.completionPercentage || 0;
    const withCoop = comparison.withCoop?.summary?.completionPercentage || 0;
    return { baseline, withCoop };
  };

  const progress = getProgressPercentage();

  return (
    <div className="overview-tab">
      {/* Key Metrics */}
      <div className="metrics-grid">
        <div className="metric-card primary">
          <div className="metric-icon">📊</div>
          <div className="metric-content">
            <div className="metric-value">{getGraduationDelayText()}</div>
            <div className="metric-label">Impact on Graduation</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">📅</div>
          <div className="metric-content">
            <div className="metric-value">
              {impact.originalGraduation?.semester || 'Unknown'} {impact.originalGraduation?.year || ''}
            </div>
            <div className="metric-label">Original Graduation</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">🎓</div>
          <div className="metric-content">
            <div className="metric-value">
              {impact.newGraduation?.semester || 'Unknown'} {impact.newGraduation?.year || ''}
            </div>
            <div className="metric-label">New Graduation</div>
          </div>
        </div>

        <div className={`metric-card ${feasible ? 'positive' : 'warning'}`}>
          <div className="metric-icon">{feasible ? '✅' : '⚠️'}</div>
          <div className="metric-content">
            <div className="metric-value">{feasible ? 'Viable' : 'Challenging'}</div>
            <div className="metric-label">Overall Feasibility</div>
          </div>
        </div>
      </div>

      {/* Progress Comparison */}
      <div className="progress-section">
        <h4>Academic Progress Comparison</h4>
        <div className="progress-bars">
          <div className="progress-item">
            <div className="progress-header">
              <span>Without Co-op</span>
              <span>{progress.baseline.toFixed(1)}%</span>
            </div>
            <div className="progress-bar">
              <div
                className="progress-fill baseline"
                style={{ width: `${progress.baseline}%` }}
              ></div>
            </div>
          </div>

          <div className="progress-item">
            <div className="progress-header">
              <span>With Co-op</span>
              <span>{progress.withCoop.toFixed(1)}%</span>
            </div>
            <div className="progress-bar">
              <div
                className="progress-fill coop"
                style={{ width: `${progress.withCoop}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="recommendations-section">
        <h4>💡 Key Recommendations</h4>
        <div className="recommendations-list">
          {recommendations.length === 0 ? (
            <div className="no-recommendations">
              <span>No specific recommendations available</span>
            </div>
          ) : (
            recommendations.slice(0, 5).map((rec, index) => (
              <div key={index} className="recommendation-item">
                <span className="rec-icon">💡</span>
                <span className="rec-text">{rec}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// Timeline Comparison Tab
const TimelineTab = ({ comparison, impact }) => {
  const renderSchedule = (schedule, title, type) => {
    if (!schedule?.schedule) {
      return (
        <div className="schedule-container">
          <h5>{title}</h5>
          <div className="no-data">Schedule data not available</div>
        </div>
      );
    }

    return (
      <div className="schedule-container">
        <h5>{title}</h5>
        <div className="semester-timeline">
          {schedule.schedule.map((semester, index) => (
            <div key={index} className={`semester-block ${type}`}>
              <div className="semester-header">
                <span className="semester-label">
                  {semester.semester} {semester.year}
                </span>
                <span className="course-count">
                  {semester.courses?.length || 0} courses
                </span>
              </div>
              {semester.courses && semester.courses.length > 0 && (
                <div className="course-list">
                  {semester.courses.slice(0, 3).map((course, courseIndex) => (
                    <div key={courseIndex} className="course-item">
                      {course.code || course.name}
                    </div>
                  ))}
                  {semester.courses.length > 3 && (
                    <div className="more-courses">
                      +{semester.courses.length - 3} more
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="schedule-summary">
          <div className="summary-stat">
            <span>Total Semesters:</span>
            <span>{schedule.summary?.estimatedSemesters || 'Unknown'}</span>
          </div>
          <div className="summary-stat">
            <span>Remaining Credits:</span>
            <span>{schedule.summary?.totalCreditsRemaining || 0}</span>
          </div>
          <div className="summary-stat">
            <span>Graduation:</span>
            <span>
              {schedule.summary?.estimatedGraduation?.semester || 'Unknown'}{' '}
              {schedule.summary?.estimatedGraduation?.year || ''}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="timeline-tab">
      <div className="timeline-comparison">
        {renderSchedule(comparison.baseline, '📚 Without Co-op', 'baseline')}
        {renderSchedule(comparison.withCoop, '💼 With Co-op', 'coop')}
      </div>

      <div className="impact-summary-detailed">
        <h4>📊 Detailed Impact Analysis</h4>
        <div className="impact-details">
          <div className="impact-row">
            <span>Graduation Delay:</span>
            <span className={impact.graduationDelay > 0 ? 'warning' : 'positive'}>
              {impact.graduationDelay || 0} semester{impact.graduationDelay !== 1 ? 's' : ''}
            </span>
          </div>
          <div className="impact-row">
            <span>Additional Semester Cost:</span>
            <span>
              {impact.graduationDelay > 0
                ? `~$${(impact.graduationDelay * 15000).toLocaleString()} estimated`
                : '$0'
              }
            </span>
          </div>
          <div className="impact-row">
            <span>Co-op Earnings Potential:</span>
            <span className="positive">
              ~${((comparison.withCoop?.coopAnalysis?.estimatedEarnings) || 40000).toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Risk Assessment Tab
const RiskAssessmentTab = ({ riskAssessment, analysis }) => {
  const getRiskColor = (level) => {
    switch (level) {
      case 'low': return '#28a745';
      case 'medium': return '#ffc107';
      case 'high': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const getRiskIcon = (level) => {
    switch (level) {
      case 'low': return '✅';
      case 'medium': return '⚠️';
      case 'high': return '❌';
      default: return '❓';
    }
  };

  return (
    <div className="risk-tab">
      <div className="risk-overview">
        <div className="risk-level-card">
          <div
            className="risk-indicator"
            style={{ backgroundColor: getRiskColor(riskAssessment.level) }}
          >
            <span className="risk-icon">
              {getRiskIcon(riskAssessment.level)}
            </span>
            <span className="risk-level">
              {(riskAssessment.level || 'Unknown').toUpperCase()} RISK
            </span>
          </div>
        </div>
      </div>

      {/* Risk Factors */}
      <div className="risk-factors">
        <h4>⚠️ Identified Risk Factors</h4>
        {riskAssessment.concerns && riskAssessment.concerns.length > 0 ? (
          <div className="concerns-list">
            {riskAssessment.concerns.map((concern, index) => (
              <div key={index} className="concern-item">
                <span className="concern-icon">⚠️</span>
                <span className="concern-text">{concern}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-concerns">
            <span className="positive-icon">✅</span>
            <span>No major risk factors identified</span>
          </div>
        )}
      </div>

      {/* Detailed Risk Analysis */}
      {riskAssessment.details && (
        <div className="detailed-risks">
          <h4>🔍 Detailed Risk Analysis</h4>

          {riskAssessment.details.prerequisiteRisk && (
            <div className="risk-category">
              <h5>📚 Prerequisite Chain Risk</h5>
              <div className="risk-status">
                <span>Severity:</span>
                <span className={`severity-badge severity-${riskAssessment.details.prerequisiteRisk.severity}`}>
                  {riskAssessment.details.prerequisiteRisk.severity || 'unknown'}
                </span>
              </div>
              {riskAssessment.details.prerequisiteRisk.disruptedChains?.length > 0 && (
                <div className="disrupted-chains">
                  <h6>Affected Semesters:</h6>
                  {riskAssessment.details.prerequisiteRisk.disruptedChains.map((chain, index) => (
                    <div key={index} className="chain-item">
                      <strong>{chain.semester} {chain.year}:</strong>
                      <span> {chain.affectedCourses?.length || 0} courses affected</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {riskAssessment.details.availabilityRisk && (
            <div className="risk-category">
              <h5>📅 Course Availability Risk</h5>
              <div className="risk-status">
                <span>Risk Level:</span>
                <span className={`risk-badge risk-${riskAssessment.details.availabilityRisk.riskLevel}`}>
                  {riskAssessment.details.availabilityRisk.riskLevel || 'unknown'}
                </span>
              </div>
              {riskAssessment.details.availabilityRisk.delayedCourses?.length > 0 && (
                <div className="delayed-courses">
                  <h6>Potentially Delayed Courses:</h6>
                  {riskAssessment.details.availabilityRisk.delayedCourses.map((delayed, index) => (
                    <div key={index} className="delayed-item">
                      <strong>{delayed.semester} {delayed.year}:</strong>
                      <span> {delayed.limitedOfferings?.join(', ') || 'No specific courses identified'}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Mitigation Strategies */}
      <div className="mitigation-strategies">
        <h4>🛡️ Risk Mitigation Strategies</h4>
        <div className="strategies-list">
          <div className="strategy-item">
            <span className="strategy-icon">📋</span>
            <div className="strategy-content">
              <strong>Early Planning:</strong>
              <span> Meet with your academic advisor before submitting your co-op request</span>
            </div>
          </div>
          <div className="strategy-item">
            <span className="strategy-icon">📚</span>
            <div className="strategy-content">
              <strong>Course Load Adjustment:</strong>
              <span> Consider taking additional credits in semesters before/after co-op</span>
            </div>
          </div>
          <div className="strategy-item">
            <span className="strategy-icon">🌞</span>
            <div className="strategy-content">
              <strong>Summer Courses:</strong>
              <span> Use summer sessions to maintain academic progress during co-op</span>
            </div>
          </div>
          <div className="strategy-item">
            <span className="strategy-icon">🔄</span>
            <div className="strategy-content">
              <strong>Alternative Sequencing:</strong>
              <span> Adjust the order of elective courses to work around co-op schedule</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Alternatives Tab
const AlternativesTab = ({ alternatives }) => {
  const getAlternativeIcon = (type) => {
    switch (type) {
      case 'summer_only': return '🌞';
      case 'part_time': return '⏰';
      case 'delayed_timing': return '📅';
      default: return '💡';
    }
  };

  return (
    <div className="alternatives-tab">
      <div className="alternatives-intro">
        <h4>💡 Alternative Co-op Options</h4>
        <p>Consider these alternative approaches to minimize academic impact while gaining valuable experience.</p>
      </div>

      {alternatives && alternatives.length > 0 ? (
        <div className="alternatives-list">
          {alternatives.map((alternative, index) => (
            <div key={index} className="alternative-card">
              <div className="alternative-header">
                <span className="alternative-icon">
                  {getAlternativeIcon(alternative.type)}
                </span>
                <h5>{alternative.description}</h5>
              </div>

              <div className="alternative-details">
                <div className="proposed-semesters">
                  <strong>Proposed Schedule:</strong>
                  <div className="semester-tags">
                    {alternative.semesters?.map((sem, semIndex) => (
                      <span key={semIndex} className="semester-tag">
                        {sem.semester} {sem.year}
                        {sem.duration && <span className="duration">({sem.duration})</span>}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="benefits-tradeoffs">
                  <div className="benefits">
                    <h6>✅ Benefits:</h6>
                    <ul>
                      {alternative.benefits?.map((benefit, benefitIndex) => (
                        <li key={benefitIndex}>{benefit}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="tradeoffs">
                    <h6>⚖️ Trade-offs:</h6>
                    <ul>
                      {alternative.tradeoffs?.map((tradeoff, tradeoffIndex) => (
                        <li key={tradeoffIndex}>{tradeoff}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-alternatives">
          <div className="no-alternatives-content">
            <span className="no-alt-icon">🤷‍♀️</span>
            <h5>No Alternative Options Generated</h5>
            <p>Your current co-op plan appears to be well-optimized, or alternative analysis is not available.</p>
          </div>
        </div>
      )}

      {/* General Recommendations */}
      <div className="general-recommendations">
        <h4>📝 General Recommendations</h4>
        <div className="recommendations-grid">
          <div className="recommendation-card">
            <span className="rec-icon">🎯</span>
            <div className="rec-content">
              <strong>Industry Focus</strong>
              <p>Choose co-op experiences that align with your career goals and academic specialization.</p>
            </div>
          </div>
          <div className="recommendation-card">
            <span className="rec-icon">📈</span>
            <div className="rec-content">
              <strong>Skill Building</strong>
              <p>Look for positions that complement your coursework and fill gaps in your skill set.</p>
            </div>
          </div>
          <div className="recommendation-card">
            <span className="rec-icon">🌐</span>
            <div className="rec-content">
              <strong>Network Expansion</strong>
              <p>Use co-op opportunities to build professional relationships and industry connections.</p>
            </div>
          </div>
          <div className="recommendation-card">
            <span className="rec-icon">📚</span>
            <div className="rec-content">
              <strong>Academic Integration</strong>
              <p>Consider how co-op experience can inform your remaining coursework and projects.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimelineImpactPreview;