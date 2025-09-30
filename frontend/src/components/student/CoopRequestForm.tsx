import React, { useState } from "react";
import studentService from "../../services/studentService";
import "./CoopRequestForm.css";

interface CoopFormData {
  companyName: string;
  position: string;
  location: string;
  description: string;
  semester: "fall" | "spring" | "summer";
  year: number;
  duration: number;
  learningObjectives: string;
  courseRelevance: string;
  additionalInfo: string;
}

interface CoopRequestFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export const CoopRequestForm: React.FC<CoopRequestFormProps> = ({
  onSuccess,
  onCancel,
}) => {
  const currentYear = new Date().getFullYear();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<CoopFormData>({
    companyName: "",
    position: "",
    location: "",
    description: "",
    semester: "fall",
    year: currentYear + 1,
    duration: 6,
    learningObjectives: "",
    courseRelevance: "",
    additionalInfo: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Basic validation
    if (!formData.companyName || !formData.position) {
      setError("Company name and position are required");
      return;
    }

    try {
      setLoading(true);

      // Transform data to match backend expectations
      const requestData = {
        companyName: formData.companyName,
        position: formData.position,
        location: formData.location,
        description: formData.description,
        proposedSemester: formData.semester,
        proposedYear: formData.year,
        duration: `${formData.duration} months`, // ✓ Convert to string format
        learningObjectives: formData.learningObjectives,
        courseRelevance: formData.courseRelevance,
        additionalInfo: formData.additionalInfo,
      };

      const response = await studentService.submitCoopRequest(requestData);

      if (response.success) {
        alert(
          "Co-op request submitted successfully! Your advisor will review it."
        );
        onSuccess();
      } else {
        setError(response.message || "Failed to submit co-op request");
      }
    } catch (err: any) {
      setError(err.message || "Error submitting co-op request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="coop-form-container">
      <h3>Submit Co-op Request</h3>
      <p className="form-description">
        Request approval for a cooperative education experience. Your advisor
        will review the timeline impact and academic feasibility.
      </p>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit} className="coop-form">
        <div className="form-section">
          <h4>Position Information</h4>

          <div className="form-group">
            <label htmlFor="companyName">Company Name *</label>
            <input
              type="text"
              id="companyName"
              value={formData.companyName}
              onChange={(e) =>
                setFormData({ ...formData, companyName: e.target.value })
              }
              required
              placeholder="e.g., Microsoft, Google, Local Tech Startup"
            />
          </div>

          <div className="form-group">
            <label htmlFor="position">Position Title *</label>
            <input
              type="text"
              id="position"
              value={formData.position}
              onChange={(e) =>
                setFormData({ ...formData, position: e.target.value })
              }
              required
              placeholder="e.g., Software Developer Intern, Data Analyst Co-op"
            />
          </div>

          <div className="form-group">
            <label htmlFor="location">Location</label>
            <input
              type="text"
              id="location"
              value={formData.location}
              onChange={(e) =>
                setFormData({ ...formData, location: e.target.value })
              }
              placeholder="e.g., Dayton, OH or Remote"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Position Description</label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={3}
              placeholder="Brief description of your responsibilities..."
            />
          </div>
        </div>

        <div className="form-section">
          <h4>Timeline</h4>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="semester">Semester *</label>
              <select
                id="semester"
                value={formData.semester}
                onChange={(e) =>
                  setFormData({ ...formData, semester: e.target.value as any })
                }
                required
              >
                <option value="fall">Fall</option>
                <option value="spring">Spring</option>
                <option value="summer">Summer</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="year">Year *</label>
              <select
                id="year"
                value={formData.year}
                onChange={(e) =>
                  setFormData({ ...formData, year: parseInt(e.target.value) })
                }
                required
              >
                {[0, 1, 2].map((offset) => (
                  <option key={offset} value={currentYear + offset}>
                    {currentYear + offset}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="duration">Duration (months) *</label>
              <select
                id="duration"
                value={formData.duration}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    duration: parseInt(e.target.value),
                  })
                }
                required
              >
                <option value={3}>3 months</option>
                <option value={6}>6 months</option>
                <option value={12}>12 months</option>
              </select>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h4>Academic Relevance</h4>

          <div className="form-group">
            <label htmlFor="learningObjectives">Learning Objectives</label>
            <textarea
              id="learningObjectives"
              value={formData.learningObjectives}
              onChange={(e) =>
                setFormData({ ...formData, learningObjectives: e.target.value })
              }
              rows={3}
              placeholder="What do you hope to learn from this experience?"
            />
          </div>

          <div className="form-group">
            <label htmlFor="courseRelevance">Course Relevance</label>
            <textarea
              id="courseRelevance"
              value={formData.courseRelevance}
              onChange={(e) =>
                setFormData({ ...formData, courseRelevance: e.target.value })
              }
              rows={3}
              placeholder="How does this relate to your coursework?"
            />
          </div>

          <div className="form-group">
            <label htmlFor="additionalInfo">Additional Information</label>
            <textarea
              id="additionalInfo"
              value={formData.additionalInfo}
              onChange={(e) =>
                setFormData({ ...formData, additionalInfo: e.target.value })
              }
              rows={2}
              placeholder="Any other relevant details..."
            />
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={onCancel}
            className="btn-cancel"
            disabled={loading}
          >
            Cancel
          </button>
          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit Request"}
          </button>
        </div>
      </form>
    </div>
  );
};
