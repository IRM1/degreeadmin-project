/**
 * Co-op Request Dashboard
 * Main interface for managing co-op requests with semester selection and timeline impact
 */

import React, { useState, useEffect } from 'react';
import './CoopRequestDashboard.css';
import ApiService from '../../services/api';

const CoopRequestDashboard = ({ user, onClose }) => {
  const [activeTab, setActiveTab] = useState('new-request');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentRequest, setCurrentRequest] = useState(null);

  // Load existing requests
  useEffect(() => {
    loadCoopRequests();
  }, []);

  const loadCoopRequests = async () => {
    setLoading(true);
    try {
      const data = await ApiService.getCoopRequests();
      setRequests(data.requests || []);
    } catch (error) {
      console.error('Failed to load co-op requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestCreated = (newRequest) => {
    setRequests(prev => [newRequest, ...prev]);
    setActiveTab('my-requests');
  };

  const handleRequestUpdated = (updatedRequest) => {
    setRequests(prev => prev.map(req =>
      req.id === updatedRequest.id ? updatedRequest : req
    ));
  };

  const getStatusColor = (status) => {
    const colors = {
      'draft': '#6c757d',
      'submitted': '#007bff',
      'under-review': '#ffc107',
      'approved': '#28a745',
      'denied': '#dc3545',
      'withdrawn': '#6c757d'
    };
    return colors[status] || '#6c757d';
  };

  const getStatusIcon = (status) => {
    const icons = {
      'draft': '📝',
      'submitted': '📋',
      'under-review': '⏳',
      'approved': '✅',
      'denied': '❌',
      'withdrawn': '⏹️'
    };
    return icons[status] || '📄';
  };

  return (
    <div className="coop-dashboard">
      <div className="dashboard-header">
        <div className="header-title">
          <h2>Co-op Request Center</h2>
          <p>Plan your co-op semesters and analyze timeline impact</p>
        </div>
        <button className="close-button" onClick={onClose}>×</button>
      </div>

      {/* Navigation Tabs */}
      <div className="dashboard-tabs">
        <button
          className={`tab-button ${activeTab === 'new-request' ? 'active' : ''}`}
          onClick={() => setActiveTab('new-request')}
        >
          📝 New Request
        </button>
        <button
          className={`tab-button ${activeTab === 'my-requests' ? 'active' : ''}`}
          onClick={() => setActiveTab('my-requests')}
        >
          📋 My Requests ({requests.length})
        </button>
        {user.role !== 'student' && (
          <button
            className={`tab-button ${activeTab === 'review-queue' ? 'active' : ''}`}
            onClick={() => setActiveTab('review-queue')}
          >
            ⏳ Review Queue
          </button>
        )}
        <button
          className={`tab-button ${activeTab === 'timeline-analyzer' ? 'active' : ''}`}
          onClick={() => setActiveTab('timeline-analyzer')}
        >
          📊 Timeline Analyzer
        </button>
      </div>

      {/* Tab Content */}
      <div className="dashboard-content">
        {activeTab === 'new-request' && (
          <NewCoopRequestForm
            user={user}
            onRequestCreated={handleRequestCreated}
          />
        )}

        {activeTab === 'my-requests' && (
          <MyCoopRequests
            requests={requests}
            loading={loading}
            onRequestSelect={setCurrentRequest}
            onRequestUpdate={handleRequestUpdated}
            onRefresh={loadCoopRequests}
          />
        )}

        {activeTab === 'review-queue' && user.role !== 'student' && (
          <CoopReviewQueue
            user={user}
            onRequestUpdate={handleRequestUpdated}
          />
        )}

        {activeTab === 'timeline-analyzer' && (
          <TimelineAnalyzer
            user={user}
          />
        )}
      </div>

      {/* Request Details Modal */}
      {currentRequest && (
        <CoopRequestModal
          request={currentRequest}
          user={user}
          onClose={() => setCurrentRequest(null)}
          onUpdate={handleRequestUpdated}
        />
      )}
    </div>
  );
};

// New Co-op Request Form Component
const NewCoopRequestForm = ({ user, onRequestCreated }) => {
  const [formData, setFormData] = useState({
    requestedSemesters: [],
    coopType: 'industry',
    duration: 'full',
    companyName: '',
    position: '',
    location: '',
    justification: '',
    careerGoals: ''
  });

  const [impactAnalysis, setImpactAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [showSemesterSelector, setShowSemesterSelector] = useState(false);
  const [showImpactPreview, setShowImpactPreview] = useState(false);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSemesterSelect = (semesters) => {
    setFormData(prev => ({ ...prev, requestedSemesters: semesters }));
    setShowSemesterSelector(false);

    // Auto-analyze impact when semesters are selected
    if (semesters.length > 0) {
      analyzeImpact(semesters);
    }
  };

  const analyzeImpact = async (semesters = formData.requestedSemesters, autoShowPreview = false) => {
    if (semesters.length === 0) return;

    setAnalyzing(true);
    try {
      const data = await ApiService.analyzeCoopImpact(user.id, semesters);
      setImpactAnalysis(data);
      if (autoShowPreview) {
        setShowImpactPreview(true);
      }
    } catch (error) {
      console.error('Failed to analyze impact:', error);
    } finally {
      setAnalyzing(false);
    }
  };

  const submitRequest = async () => {
    if (!formData.justification.trim()) {
      alert('Justification is required');
      return;
    }

    try {
      const data = await ApiService.createCoopRequest(formData);
      onRequestCreated(data.request);
      alert('Co-op request created successfully!');
      // Reset form
      setFormData({
        requestedSemesters: [],
        coopType: 'industry',
        duration: 'full',
        companyName: '',
        position: '',
        location: '',
        justification: '',
        careerGoals: ''
      });
      setImpactAnalysis(null);
      setShowImpactPreview(false);
    } catch (error) {
      console.error('Failed to submit request:', error);
      alert('Failed to submit request: ' + error);
    }
  };

  return (
    <div className="new-request-form">
      <h3>Create New Co-op Request</h3>

      {/* Step 1: Semester Selection */}
      <div className="form-section">
        <div className="section-header">
          <h4>1. Select Co-op Semesters</h4>
          <span className="required">*</span>
        </div>

        <div className="semester-selection">
          <button
            className="select-semesters-btn"
            onClick={() => setShowSemesterSelector(true)}
          >
            📅 Select Co-op Semesters
            {formData.requestedSemesters.length > 0 &&
              ` (${formData.requestedSemesters.length} selected)`
            }
          </button>

          {formData.requestedSemesters.length > 0 && (
            <div className="selected-semesters">
              <h5>Selected Semesters:</h5>
              <div className="semester-list">
                {formData.requestedSemesters.map((sem, index) => (
                  <div key={index} className="semester-item">
                    <span className="semester-badge">
                      {sem.semester} {sem.year}
                      <span className="duration-badge">{sem.duration}</span>
                    </span>
                    <button
                      className="remove-semester"
                      onClick={() => {
                        const updated = formData.requestedSemesters.filter((_, i) => i !== index);
                        handleSemesterSelect(updated);
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Timeline Impact Preview */}
        {analyzing && (
          <div className="analyzing-impact">
            <div className="spinner"></div>
            <span>Analyzing timeline impact...</span>
          </div>
        )}

        {impactAnalysis && (
          <div className="impact-summary">
            <h5>📊 Timeline Impact Summary</h5>
            <div className="impact-cards">
              <div className="impact-card">
                <div className="impact-value">
                  {impactAnalysis.impact.graduationDelay || 0}
                </div>
                <div className="impact-label">Semester Delay</div>
              </div>
              <div className="impact-card">
                <div className="impact-value">
                  {impactAnalysis.feasible ? '✅' : '⚠️'}
                </div>
                <div className="impact-label">Feasible</div>
              </div>
              <div className="impact-card">
                <div className="impact-value">
                  {impactAnalysis.riskAssessment?.level || 'unknown'}
                </div>
                <div className="impact-label">Risk Level</div>
              </div>
            </div>
            <button
              className="view-details-btn"
              onClick={() => setShowImpactPreview(true)}
            >
              📈 View Detailed Analysis
            </button>
          </div>
        )}
      </div>

      {/* Step 2: Co-op Details */}
      <div className="form-section">
        <h4>2. Co-op Details</h4>

        <div className="form-row">
          <div className="form-group">
            <label>Co-op Type</label>
            <select
              value={formData.coopType}
              onChange={(e) => handleInputChange('coopType', e.target.value)}
            >
              <option value="industry">Industry</option>
              <option value="research">Research</option>
              <option value="academic">Academic</option>
              <option value="government">Government</option>
            </select>
          </div>

          <div className="form-group">
            <label>Duration</label>
            <select
              value={formData.duration}
              onChange={(e) => handleInputChange('duration', e.target.value)}
            >
              <option value="full">Full Semester</option>
              <option value="part-time">Part Time</option>
              <option value="summer-only">Summer Only</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Company/Organization (Optional)</label>
            <input
              type="text"
              value={formData.companyName}
              onChange={(e) => handleInputChange('companyName', e.target.value)}
              placeholder="e.g., Microsoft, MIT Research Lab"
            />
          </div>

          <div className="form-group">
            <label>Position (Optional)</label>
            <input
              type="text"
              value={formData.position}
              onChange={(e) => handleInputChange('position', e.target.value)}
              placeholder="e.g., Software Engineer Intern"
            />
          </div>
        </div>

        <div className="form-group">
          <label>Location (Optional)</label>
          <input
            type="text"
            value={formData.location}
            onChange={(e) => handleInputChange('location', e.target.value)}
            placeholder="e.g., Seattle, WA or Remote"
          />
        </div>
      </div>

      {/* Step 3: Justification */}
      <div className="form-section">
        <div className="section-header">
          <h4>3. Request Justification</h4>
          <span className="required">*</span>
        </div>

        <div className="form-group">
          <label>
            Why are you requesting this co-op? How does it align with your academic goals?
          </label>
          <textarea
            value={formData.justification}
            onChange={(e) => handleInputChange('justification', e.target.value)}
            placeholder="Explain your rationale for this co-op request, including how it supports your academic and career objectives..."
            rows={4}
            className="large-textarea"
          />
        </div>

        <div className="form-group">
          <label>Career Goals (Optional)</label>
          <textarea
            value={formData.careerGoals}
            onChange={(e) => handleInputChange('careerGoals', e.target.value)}
            placeholder="Describe how this co-op experience fits into your broader career plans..."
            rows={3}
          />
        </div>
      </div>

      {/* Submit Button */}
      <div className="form-actions">
        <button
          className="submit-request-btn"
          onClick={submitRequest}
          disabled={formData.requestedSemesters.length === 0 || !formData.justification.trim()}
        >
          📝 Create Co-op Request
        </button>
      </div>

      {/* Modals */}
      {showSemesterSelector && (
        <SemesterSelector
          initialSelection={formData.requestedSemesters}
          onSelect={handleSemesterSelect}
          onClose={() => setShowSemesterSelector(false)}
        />
      )}

      {showImpactPreview && impactAnalysis && (
        <TimelineImpactPreview
          analysis={impactAnalysis}
          onClose={() => setShowImpactPreview(false)}
        />
      )}
    </div>
  );
};

// Placeholder components (to be implemented)
const MyCoopRequests = ({ requests, loading, onRequestSelect }) => (
  <div className="my-requests">
    <h3>My Co-op Requests</h3>
    {loading ? (
      <div className="loading">Loading requests...</div>
    ) : requests.length === 0 ? (
      <div className="no-requests">
        <p>No co-op requests yet. Create your first request!</p>
      </div>
    ) : (
      <div className="requests-list">
        {requests.map(request => (
          <div
            key={request.id}
            className="request-card"
            onClick={() => onRequestSelect(request)}
          >
            <div className="request-header">
              <span className="request-status" style={{ color: getStatusColor(request.status) }}>
                {getStatusIcon(request.status)} {request.status.toUpperCase()}
              </span>
              <span className="request-date">
                {new Date(request.createdAt).toLocaleDateString()}
              </span>
            </div>
            <div className="request-details">
              <h4>{request.coopType} Co-op</h4>
              <p>{request.requestedSemesters?.length || 0} semesters</p>
              {request.companyName && <p>📍 {request.companyName}</p>}
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

const CoopReviewQueue = ({ user }) => (
  <div className="review-queue">
    <h3>Co-op Review Queue</h3>
    <p>Faculty and admin review interface coming soon...</p>
  </div>
);

const TimelineAnalyzer = ({ user }) => (
  <div className="timeline-analyzer">
    <h3>Timeline Impact Analyzer</h3>
    <p>Standalone timeline analysis tool coming soon...</p>
  </div>
);

const CoopRequestModal = ({ request, onClose }) => (
  <div className="modal-overlay" onClick={onClose}>
    <div className="modal-content" onClick={e => e.stopPropagation()}>
      <div className="modal-header">
        <h3>Co-op Request Details</h3>
        <button className="close-button" onClick={onClose}>×</button>
      </div>
      <div className="modal-body">
        <p>Detailed view coming soon...</p>
        <pre>{JSON.stringify(request, null, 2)}</pre>
      </div>
    </div>
  </div>
);

// Placeholder for SemesterSelector - will implement next
const SemesterSelector = ({ initialSelection, onSelect, onClose }) => (
  <div className="modal-overlay" onClick={onClose}>
    <div className="modal-content semester-selector-modal" onClick={e => e.stopPropagation()}>
      <div className="modal-header">
        <h3>Select Co-op Semesters</h3>
        <button className="close-button" onClick={onClose}>×</button>
      </div>
      <div className="modal-body">
        <p>Semester selection interface coming next...</p>
        <button onClick={() => onSelect([{ semester: 'fall', year: 2025, duration: 'full' }])}>
          Mock Select Fall 2025
        </button>
      </div>
    </div>
  </div>
);

// Placeholder for TimelineImpactPreview - will implement next
const TimelineImpactPreview = ({ analysis, onClose }) => (
  <div className="modal-overlay" onClick={onClose}>
    <div className="modal-content impact-preview-modal" onClick={e => e.stopPropagation()}>
      <div className="modal-header">
        <h3>Timeline Impact Analysis</h3>
        <button className="close-button" onClick={onClose}>×</button>
      </div>
      <div className="modal-body">
        <p>Timeline impact visualization coming next...</p>
        <pre>{JSON.stringify(analysis, null, 2)}</pre>
      </div>
    </div>
  </div>
);

// Helper functions (moved outside component)
const getStatusColor = (status) => {
  const colors = {
    'draft': '#6c757d',
    'submitted': '#007bff',
    'under-review': '#ffc107',
    'approved': '#28a745',
    'denied': '#dc3545',
    'withdrawn': '#6c757d'
  };
  return colors[status] || '#6c757d';
};

const getStatusIcon = (status) => {
  const icons = {
    'draft': '📝',
    'submitted': '📋',
    'under-review': '⏳',
    'approved': '✅',
    'denied': '❌',
    'withdrawn': '⏹️'
  };
  return icons[status] || '📄';
};

export default CoopRequestDashboard;