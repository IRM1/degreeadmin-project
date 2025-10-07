import React, { useState, useEffect } from "react";
import studentService from "../../services/studentService";
import { Course, CourseSearchParams } from "../../types";
import Modal from "../common/Modal";
import "./CourseCatalog.css";

interface CourseWithDetails {
  id: number;
  code: string;
  name: string;
  credits: number;
  description?: string;
  semesterOffered: string;
  prerequisites?: Course[];
  programs?: Array<{
    id: number;
    code: string;
    name: string;
    type: string;
    totalCredits: number;
  }>;
}

const CourseCatalog: React.FC = () => {
  const [courses, setCourses] = useState<CourseWithDetails[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<CourseWithDetails[]>(
    []
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useState<CourseSearchParams>({});
  const [selectedCourse, setSelectedCourse] =
    useState<CourseWithDetails | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadAllCourses();
  }, []);

  const loadAllCourses = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await studentService.getAllCourses();
      const responseData = response as any;

      if (responseData.success && responseData.courses) {
        setCourses(responseData.courses);
        setFilteredCourses(responseData.courses);
      } else {
        setError("Failed to load courses");
      }
    } catch (err) {
      setError("Failed to load courses");
      console.error("Error loading courses:", err);
    }
    setLoading(false);
  };

  const handleSearch = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await studentService.searchCourses(searchParams);
      const responseData = response as any;

      if (responseData.success && responseData.courses) {
        setFilteredCourses(responseData.courses);
      } else {
        setFilteredCourses([]);
      }
    } catch (err) {
      setError("Search failed");
      console.error("Error searching courses:", err);
    }
    setLoading(false);
  };

  const clearSearch = () => {
    setSearchParams({});
    setFilteredCourses(courses);
  };

  const handleCourseClick = async (course: CourseWithDetails) => {
    try {
      const response = await studentService.getCourseDetails(course.id);
      const responseData = response as any;

      if (responseData.success && responseData.course) {
        setSelectedCourse(responseData.course);
      } else {
        setSelectedCourse(course);
      }
    } catch (err) {
      setSelectedCourse(course);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    // Wait for animation to complete before clearing
    setTimeout(() => setSelectedCourse(null), 300);
  };

  return (
    <div className="course-catalog">
      <div className="catalog-header">
        <h3>Course Catalog</h3>
        <p>Browse and search available courses</p>
      </div>

      {/* Search Interface */}
      <div className="search-section">
        <div className="search-form">
          <div className="search-row">
            <input
              type="text"
              placeholder="Search courses..."
              value={searchParams.q || ""}
              onChange={(e) =>
                setSearchParams({ ...searchParams, q: e.target.value })
              }
              className="search-input"
            />
            <select
              value={searchParams.program || ""}
              onChange={(e) =>
                setSearchParams({ ...searchParams, program: e.target.value })
              }
              className="search-select"
            >
              <option value="">All Programs</option>
              <option value="BSCS">Computer Science</option>
              <option value="BSITC">IT & Cybersecurity</option>
              <option value="MTH">Mathematics</option>
              <option value="BA">Business Analytics</option>
            </select>
          </div>

          <div className="search-row">
            <select
              value={searchParams.credits || ""}
              onChange={(e) =>
                setSearchParams({ ...searchParams, credits: e.target.value })
              }
              className="search-select"
            >
              <option value="">Any Credits</option>
              <option value="1">1 Credit</option>
              <option value="3">3 Credits</option>
              <option value="4">4 Credits</option>
            </select>

            <select
              value={searchParams.semester || ""}
              onChange={(e) =>
                setSearchParams({ ...searchParams, semester: e.target.value })
              }
              className="search-select"
            >
              <option value="">Any Semester</option>
              <option value="fall">Fall</option>
              <option value="spring">Spring</option>
              <option value="both">Fall & Spring</option>
            </select>
          </div>

          <div className="search-actions">
            <button onClick={handleSearch} className="btn btn-primary">
              Search
            </button>
            <button onClick={clearSearch} className="btn btn-secondary">
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* Results - Full Width Now */}
      <div className="catalog-content">
        {loading && <div className="loading">Loading courses...</div>}
        {error && <div className="error-message">{error}</div>}

        {!loading && !error && (
          <div className="courses-list-full">
            <div className="results-header">
              <h4>Courses ({filteredCourses.length})</h4>
            </div>

            <div className="courses-grid-list">
              {filteredCourses.map((course) => (
                <div
                  key={course.id}
                  className="course-item"
                  onClick={() => handleCourseClick(course)}
                >
                  <div className="course-header">
                    <h5>
                      {course.code}: {course.name}
                    </h5>
                    <span className="credits">{course.credits} credits</span>
                  </div>

                  <div className="course-meta">
                    <span className="semester">
                      <strong>Offered:</strong>
                      <span
                        className={`semester-tag ${course.semesterOffered?.toLowerCase()}`}
                      >
                        {course.semesterOffered === "both"
                          ? "Fall & Spring"
                          : course.semesterOffered
                          ? course.semesterOffered.charAt(0).toUpperCase() +
                            course.semesterOffered.slice(1)
                          : "TBD"}
                      </span>
                    </span>
                    {course.prerequisites &&
                      course.prerequisites.length > 0 && (
                        <span className="prerequisites">
                          <strong>Prerequisites:</strong>{" "}
                          {course.prerequisites.length} required
                        </span>
                      )}
                  </div>

                  {course.programs && course.programs.length > 0 && (
                    <div className="course-programs">
                      {course.programs.map((program, idx) => (
                        <span
                          key={idx}
                          className={`program-tag ${program.type}`}
                        >
                          {program.code}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Course Details Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={
          selectedCourse
            ? `${selectedCourse.code}: ${selectedCourse.name}`
            : "Course Details"
        }
        size="large"
      >
        {selectedCourse && (
          <div className="course-modal-details">
            <div className="course-modal-header-info">
              <div className="course-modal-meta">
                <span className="course-modal-badge course-credits">
                  {selectedCourse.credits} Credits
                </span>
                <span className="course-modal-badge course-semester">
                  Offered:{" "}
                  {selectedCourse.semesterOffered === "both"
                    ? "Fall & Spring"
                    : selectedCourse.semesterOffered
                    ? selectedCourse.semesterOffered.charAt(0).toUpperCase() +
                      selectedCourse.semesterOffered.slice(1)
                    : "TBD"}
                </span>
              </div>
            </div>

            {selectedCourse.description && (
              <div className="course-modal-section">
                <h4>Description</h4>
                <p>{selectedCourse.description}</p>
              </div>
            )}

            {selectedCourse.prerequisites &&
              selectedCourse.prerequisites.length > 0 && (
                <div className="course-modal-section">
                  <h4>Prerequisites</h4>
                  <ul className="prerequisites-list">
                    {selectedCourse.prerequisites.map((prereq) => (
                      <li key={prereq.id} className="prerequisite-item">
                        <span className="course-code">{prereq.code}</span>
                        <span className="course-name">{prereq.name}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            {(!selectedCourse.prerequisites ||
              selectedCourse.prerequisites.length === 0) && (
              <div className="course-modal-section">
                <h4>Prerequisites</h4>
                <p className="no-prerequisites">No prerequisites required</p>
              </div>
            )}

            {selectedCourse.programs && selectedCourse.programs.length > 0 && (
              <div className="course-modal-section">
                <h4>Programs</h4>
                <div className="course-programs">
                  {selectedCourse.programs.map((program, idx) => (
                    <span key={idx} className={`program-tag ${program.type}`}>
                      {program.code} - {program.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CourseCatalog;
