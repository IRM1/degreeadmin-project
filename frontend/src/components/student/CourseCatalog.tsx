import React, { useState, useEffect } from "react";
import studentService from "../../services/studentService";
import { Course, CourseSearchParams } from "../../types";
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

      {/* Results */}
      <div className="catalog-content">
        {loading && <div className="loading">Loading courses...</div>}
        {error && <div className="error-message">{error}</div>}

        {!loading && !error && (
          <div className="courses-grid">
            <div className="courses-list">
              <div className="results-header">
                <h4>Courses ({filteredCourses.length})</h4>
              </div>

              {filteredCourses.map((course) => (
                <div
                  key={course.id}
                  className="course-item"
                  onClick={() => handleCourseClick(course)}
                >
                  {/* Add back the course header */}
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

            {/* Course Details Panel */}
            {selectedCourse && (
              <div className="course-details">
                <div className="details-header">
                  <h4>
                    {selectedCourse.code}: {selectedCourse.name}
                  </h4>
                  <button
                    onClick={() => setSelectedCourse(null)}
                    className="close-btn"
                  >
                    ×
                  </button>
                </div>

                <div className="details-content">
                  <p>
                    <strong>Credits:</strong> {selectedCourse.credits}
                  </p>
                  <p>
                    <strong>Offered:</strong>{" "}
                    {selectedCourse.semesterOffered || "TBD"}
                  </p>

                  {selectedCourse.description && (
                    <div className="description">
                      <strong>Description:</strong>
                      <p>{selectedCourse.description}</p>
                    </div>
                  )}

                  {selectedCourse.prerequisites &&
                    selectedCourse.prerequisites.length > 0 && (
                      <div className="prerequisites">
                        <strong>Prerequisites:</strong>
                        <ul>
                          {selectedCourse.prerequisites.map((prereq) => (
                            <li key={prereq.id}>
                              {prereq.code}: {prereq.name}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseCatalog;
