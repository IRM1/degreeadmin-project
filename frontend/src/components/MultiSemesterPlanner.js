import React, { useState, useEffect } from "react";
import ApiService from "../services/api";
import CoopRequestDashboard from './coop/CoopRequestDashboard';

const MultiSemesterPlanner = ({ persistentData, onDataChange }) => {
  const [semesters, setSemesters] = useState({});
  const [availableCourses, setAvailableCourses] = useState([]);
  const [selectedCourseToAdd, setSelectedCourseToAdd] = useState(null);
  const [selectedCourseToMove, setSelectedCourseToMove] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showCourseDetails, setShowCourseDetails] = useState(false);
  const [loading, setLoading] = useState(true);
  const [graduationAnalysis, setGraduationAnalysis] = useState(null);
  const [courseFilter, setCourseFilter] = useState("");
  const [optimizationSuggestions, setOptimizationSuggestions] = useState([]);
  const [validationResults, setValidationResults] = useState({
    isValid: true,
    errors: [],
    warnings: []
  });
  const [timelineData, setTimelineData] = useState({
    overallProgress: 0,
    programProgress: {},
    projectedGraduation: null,
    semesterBreakdown: [],
    milestones: []
  });
  const [whatIfScenarios, setWhatIfScenarios] = useState([]);
  const [activeScenario, setActiveScenario] = useState(null);
  const [showWhatIfPanel, setShowWhatIfPanel] = useState(false);
  const [conflictResolution, setConflictResolution] = useState({
    conflicts: [],
    suggestions: [],
    optimizedSequence: null
  });
  const [showConflictPanel, setShowConflictPanel] = useState(false);
  const [proactiveRecommendations, setProactiveRecommendations] = useState({
    goalBasedSuggestions: [],
    semesterPlanning: [],
    careerPathAlignment: [],
    optimalSequencing: []
  });
  const [studentGoals, setStudentGoals] = useState({
    graduationTimeline: 'standard', // standard, accelerated, extended
    careerPath: 'general', // general, industry, research, entrepreneurship
    courseLoad: 'balanced', // light, balanced, intensive
    priorities: ['graduation', 'gpa'], // graduation, gpa, internships, research, electives
    specializations: [], // specific areas of focus within the major
    minorPreferences: [], // preferred minors
    coopPlans: false // planning for co-op semesters
  });
  const [showRecommendationPanel, setShowRecommendationPanel] = useState(false);
  const [showCoopDashboard, setShowCoopDashboard] = useState(false);
  const [user, setUser] = useState(null);

  // Generate 8 semesters (4 years) starting from Fall 2024
  const generateSemesters = () => {
    const semesterList = [];
    const currentYear = 2024;

    for (let year = 0; year < 4; year++) {
      semesterList.push({
        id: `fall-${currentYear + year}`,
        name: `Fall ${currentYear + year}`,
        season: "fall",
        year: currentYear + year,
        courses: []
      });
      semesterList.push({
        id: `spring-${currentYear + year + 1}`,
        name: `Spring ${currentYear + year + 1}`,
        season: "spring",
        year: currentYear + year + 1,
        courses: []
      });
    }

    return semesterList;
  };

  const [semesterList] = useState(generateSemesters());

  useEffect(() => {
    loadInitialData();
  }, []);

  // Save courseFilter changes to persistent data
  useEffect(() => {
    if (semesters && Object.keys(semesters).length > 0) {
      savePersistentData(semesters);
    }
  }, [courseFilter]);

  // Handle validation and analysis when semesters change
  useEffect(() => {
    if (semesters && Object.keys(semesters).length > 0 && availableCourses.length > 0) {
      // Use setTimeout to ensure this runs after state updates are complete
      const timeoutId = setTimeout(() => {
        calculateGraduationAnalysis(semesters);
      }, 0);

      return () => clearTimeout(timeoutId);
    }
  }, [semesters, availableCourses]);

  const loadInitialData = async () => {
    try {
      setLoading(true);

      let initialSemesters;

      // Check if we have persistent data to restore
      if (persistentData && persistentData.semesters) {
        console.log("Restoring persistent data:", persistentData);
        initialSemesters = persistentData.semesters;
        if (persistentData.graduationAnalysis) {
          setGraduationAnalysis(persistentData.graduationAnalysis);
        }
        if (persistentData.courseFilter) {
          setCourseFilter(persistentData.courseFilter);
        }
        if (persistentData.optimizationSuggestions) {
          setOptimizationSuggestions(persistentData.optimizationSuggestions);
        }
        if (persistentData.validationResults) {
          setValidationResults(persistentData.validationResults);
        }
        if (persistentData.timelineData) {
          setTimelineData(persistentData.timelineData);
        }
        if (persistentData.conflictResolution) {
          setConflictResolution(persistentData.conflictResolution);
        }
        if (persistentData.proactiveRecommendations) {
          setProactiveRecommendations(persistentData.proactiveRecommendations);
        }
        if (persistentData.studentGoals) {
          setStudentGoals(persistentData.studentGoals);
        }
      } else {
        // Initialize empty semesters
        initialSemesters = {};
        semesterList.forEach(semester => {
          initialSemesters[semester.id] = {
            ...semester,
            courses: []
          };
        });

        // Load some sample planned courses with validation test scenarios
        initialSemesters['fall-2024'].courses = [
          {
            id: 1,
            code: "CS1180",
            name: "Computer Science I",
            credits: 4,
            description: "Introduction to programming using a high-level language",
            prerequisites: [{ courseCode: "MTH2300", minimumGrade: "D" }],
            status: "enrolled"
          },
          {
            id: 2,
            code: "MTH2300",
            name: "Calculus I",
            credits: 4,
            description: "Differential calculus with applications",
            prerequisites: [],
            status: "enrolled"
          },
          {
            id: 4,
            code: "CS2400",
            name: "Computer Science III",
            credits: 4,
            description: "Object-oriented programming and software design",
            prerequisites: [{ courseCode: "CS1181", minimumGrade: "C" }],
            status: "planned"
          }
        ];

        initialSemesters['spring-2025'].courses = [
          {
            id: 3,
            code: "CS1181",
            name: "Computer Science II",
            credits: 4,
            description: "Advanced programming concepts including data structures",
            prerequisites: [{ courseCode: "CS1180", minimumGrade: "C" }],
            status: "planned"
          },
          {
            id: 6,
            code: "CS4999",
            name: "Senior Capstone Project",
            credits: 3,
            description: "Final project demonstrating mastery of computer science concepts",
            prerequisites: [{ courseCode: "CS2400", minimumGrade: "C" }],
            semesterOffered: ["Fall"],
            status: "planned"
          }
        ];

        calculateGraduationAnalysis(initialSemesters);
      }

      setSemesters(initialSemesters);

      // Load available courses
      const courses = await ApiService.getCourses();
      setAvailableCourses(courses);

      // Load user data for co-op functionality
      try {
        const userData = await ApiService.getCurrentUser();
        setUser(userData);
      } catch (userError) {
        console.error("Failed to load user data:", userError);
      }

    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to save persistent data
  const savePersistentData = (newSemesters, newGraduationAnalysis = null) => {
    if (onDataChange) {
      const dataToSave = {
        semesters: newSemesters,
        graduationAnalysis: newGraduationAnalysis || graduationAnalysis,
        courseFilter,
        optimizationSuggestions,
        validationResults,
        timelineData,
        conflictResolution,
        proactiveRecommendations,
        studentGoals
      };
      onDataChange(dataToSave);
    }
  };

  const calculateGraduationAnalysis = (currentSemesters) => {
    const totalCredits = Object.values(currentSemesters).reduce(
      (total, semester) => total + getSemesterCredits(semester),
      0
    );

    const requiredCredits = 120; // Typical bachelor's degree
    const creditsRemaining = requiredCredits - totalCredits;

    // Find last semester with courses
    const lastSemesterWithCourses = Object.values(currentSemesters)
      .reverse()
      .find(semester => semester.courses.length > 0);

    const projectedGraduation = lastSemesterWithCourses
      ? `${lastSemesterWithCourses.season} ${lastSemesterWithCourses.year}`
      : "Not determined";

    const newGraduationAnalysis = {
      totalCredits,
      requiredCredits,
      creditsRemaining,
      projectedGraduation,
      onTrack: creditsRemaining <= 0
    };

    setGraduationAnalysis(newGraduationAnalysis);

    // Generate optimization suggestions
    if (availableCourses.length > 0) {
      const suggestions = analyzeScheduleOptimization(currentSemesters, availableCourses);
      setOptimizationSuggestions(suggestions);
    }

    // Run comprehensive validation
    const validation = validateSchedule(currentSemesters, availableCourses);
    setValidationResults(validation);

    // Calculate timeline data
    const timeline = calculateTimelineData(currentSemesters, availableCourses);
    setTimelineData(timeline);

    // Generate what-if scenarios
    const scenarios = generateWhatIfScenarios(currentSemesters, availableCourses);
    setWhatIfScenarios(scenarios);

    // Run conflict resolution analysis
    const conflictAnalysis = analyzeScheduleConflicts(currentSemesters, availableCourses);
    setConflictResolution(conflictAnalysis);

    // Generate proactive recommendations
    const recommendations = generateProactiveRecommendations(currentSemesters, availableCourses, studentGoals);
    setProactiveRecommendations(recommendations);

    // Save to persistent data
    savePersistentData(currentSemesters, newGraduationAnalysis);
  };

  const getSemesterCredits = (semester) => {
    return semester.courses.reduce((total, course) => total + course.credits, 0);
  };

  // Helper function to get semester season from semester ID
  const getSemesterSeason = (semesterId) => {
    if (semesterId.includes('fall')) return 'Fall';
    if (semesterId.includes('spring')) return 'Spring';
    if (semesterId.includes('summer')) return 'Summer';
    return 'Fall'; // Default fallback
  };

  // Helper function to get default semester offerings for courses missing the data
  const getDefaultSemesterOffering = (courseCode) => {
    // Math courses typically offered every semester
    if (courseCode.startsWith('MTH')) {
      return ['Fall', 'Spring', 'Summer'];
    }
    // CS core courses typically offered Fall and Spring
    if (courseCode.startsWith('CS') && courseCode.match(/^CS[12]/)) {
      return ['Fall', 'Spring'];
    }
    // Advanced CS courses might be Fall only
    if (courseCode.startsWith('CS')) {
      return ['Fall', 'Spring'];
    }
    // Business courses typically Fall and Spring
    if (courseCode.startsWith('BUS')) {
      return ['Fall', 'Spring'];
    }
    // Default for unknown courses
    return ['Fall', 'Spring'];
  };

  // Check if a course is offered in a given semester
  const isCourseOfferedInSemester = (course, semesterId) => {
    const semesterSeason = getSemesterSeason(semesterId);

    // Use existing semesterOffered data if available
    if (course.semesterOffered && Array.isArray(course.semesterOffered) && course.semesterOffered.length > 0) {
      return course.semesterOffered.includes(semesterSeason);
    }

    // Use defaults for courses missing offering data
    const defaultOfferings = getDefaultSemesterOffering(course.code);
    return defaultOfferings.includes(semesterSeason);
  };

  // Schedule optimization functions
  const analyzeScheduleOptimization = (currentSemesters, allCourses) => {
    const suggestions = [];
    const plannedCourses = getAllPlannedCourses(currentSemesters);
    const availableUnplannedCourses = allCourses.filter(course =>
      !plannedCourses.some(planned => planned.id === course.id)
    );

    // Check for prerequisite chain optimization
    suggestions.push(...findPrerequisiteChainSuggestions(currentSemesters, allCourses));

    // Check for credit load balancing
    suggestions.push(...findCreditLoadSuggestions(currentSemesters));

    // Check for early graduation opportunities
    suggestions.push(...findEarlyGraduationSuggestions(currentSemesters, availableUnplannedCourses));

    // Check for semester availability optimization
    suggestions.push(...findSemesterAvailabilitySuggestions(currentSemesters, availableUnplannedCourses));

    return suggestions.slice(0, 8); // Limit to top 8 suggestions
  };

  const getAllPlannedCourses = (currentSemesters) => {
    const allCourses = [];
    Object.values(currentSemesters).forEach(semester => {
      allCourses.push(...semester.courses);
    });
    return allCourses;
  };

  const findPrerequisiteChainSuggestions = (currentSemesters, allCourses) => {
    const suggestions = [];

    // Find courses that could be moved earlier to enable other courses sooner
    Object.entries(currentSemesters).forEach(([semesterId, semester], semesterIndex) => {
      semester.courses.forEach(course => {
        // Check if this course could be moved to an earlier semester
        for (let i = 0; i < semesterIndex; i++) {
          const earlierSemesterId = semesterList[i].id;
          const canMoveEarlier = checkPrerequisites(course, earlierSemesterId).canAdd &&
                                isCourseOfferedInSemester(course, earlierSemesterId);

          if (canMoveEarlier) {
            // Check if moving it earlier would enable other courses
            const enabledCourses = findCoursesEnabledBy(course, allCourses, currentSemesters);
            if (enabledCourses.length > 0) {
              suggestions.push({
                type: 'prerequisite-optimization',
                priority: 'high',
                title: `Move ${course.code} earlier`,
                description: `Moving ${course.code} to ${semesterList[i].name} would enable ${enabledCourses.length} additional course(s) sooner`,
                action: {
                  type: 'move',
                  courseId: course.id,
                  fromSemester: semesterId,
                  toSemester: earlierSemesterId
                }
              });
              break;
            }
          }
        }
      });
    });

    return suggestions;
  };

  const findCoursesEnabledBy = (prerequisiteCourse, allCourses, currentSemesters) => {
    return allCourses.filter(course => {
      if (course.prerequisites && course.prerequisites.length > 0) {
        return course.prerequisites.some(prereq => prereq.courseCode === prerequisiteCourse.code);
      }
      return false;
    });
  };

  const findCreditLoadSuggestions = (currentSemesters) => {
    const suggestions = [];

    // Find semesters with unbalanced credit loads
    const semesterLoads = Object.entries(currentSemesters).map(([id, semester]) => ({
      id,
      semester,
      credits: getSemesterCredits(semester)
    }));

    // Find overloaded semesters (>18 credits)
    const overloadedSemesters = semesterLoads.filter(s => s.credits > 18);
    const lightSemesters = semesterLoads.filter(s => s.credits < 12 && s.credits > 0);

    overloadedSemesters.forEach(overloaded => {
      const movableCourses = overloaded.semester.courses.filter(course => {
        // Find courses that could be moved to lighter semesters
        return lightSemesters.some(light => {
          const canMove = checkPrerequisites(course, light.id).canAdd &&
                         isCourseOfferedInSemester(course, light.id) &&
                         (light.credits + course.credits) <= 18;
          return canMove;
        });
      });

      if (movableCourses.length > 0) {
        const targetSemester = lightSemesters.find(light =>
          (light.credits + movableCourses[0].credits) <= 18
        );

        if (targetSemester) {
          suggestions.push({
            type: 'credit-balancing',
            priority: 'medium',
            title: `Balance credit load`,
            description: `Move ${movableCourses[0].code} from ${overloaded.semester.name} (${overloaded.credits} credits) to ${targetSemester.semester.name} (${targetSemester.credits} credits)`,
            action: {
              type: 'move',
              courseId: movableCourses[0].id,
              fromSemester: overloaded.id,
              toSemester: targetSemester.id
            }
          });
        }
      }
    });

    return suggestions;
  };

  const findEarlyGraduationSuggestions = (currentSemesters, availableCourses) => {
    const suggestions = [];
    const currentCredits = Object.values(currentSemesters).reduce(
      (total, semester) => total + getSemesterCredits(semester), 0
    );

    if (currentCredits >= 120) {
      // Check if graduation could happen earlier
      let earlyGradSemester = null;
      let cumulativeCredits = 0;

      for (const semester of semesterList) {
        const semesterData = currentSemesters[semester.id];
        cumulativeCredits += getSemesterCredits(semesterData);

        if (cumulativeCredits >= 120) {
          earlyGradSemester = semester;
          break;
        }
      }

      if (earlyGradSemester) {
        const semesterIndex = semesterList.findIndex(s => s.id === earlyGradSemester.id);
        if (semesterIndex < semesterList.length - 1) {
          suggestions.push({
            type: 'early-graduation',
            priority: 'high',
            title: `Early graduation possible`,
            description: `You could graduate by ${earlyGradSemester.name} instead of waiting until the end`,
            action: {
              type: 'info',
              message: 'Consider removing courses from later semesters'
            }
          });
        }
      }
    }

    return suggestions;
  };

  const findSemesterAvailabilitySuggestions = (currentSemesters, availableCourses) => {
    const suggestions = [];

    // Find courses that are only offered in specific semesters
    availableCourses.forEach(course => {
      const offerings = course.semesterOffered || getDefaultSemesterOffering(course.code);

      if (offerings.length === 1) {
        // Course only offered in one semester type
        const requiredSemesterType = offerings[0];
        const availableSemesters = semesterList.filter(s =>
          getSemesterSeason(s.id) === requiredSemesterType &&
          getSemesterCredits(currentSemesters[s.id] || s) < 18
        );

        if (availableSemesters.length > 0 &&
            checkPrerequisites(course, availableSemesters[0].id).canAdd) {
          suggestions.push({
            type: 'semester-availability',
            priority: 'medium',
            title: `Schedule ${course.code} soon`,
            description: `${course.code} is only offered in ${requiredSemesterType} semesters. Next available: ${availableSemesters[0].name}`,
            action: {
              type: 'add',
              courseId: course.id,
              toSemester: availableSemesters[0].id
            }
          });
        }
      }
    });

    return suggestions;
  };

  // Comprehensive schedule validation system
  const validateSchedule = (currentSemesters, allCourses) => {
    const errors = [];
    const warnings = [];

    // 1. Prerequisite validation
    const prereqValidation = validatePrerequisites(currentSemesters);
    errors.push(...prereqValidation.errors);
    warnings.push(...prereqValidation.warnings);

    // 2. Credit limit validation
    const creditValidation = validateCreditLimits(currentSemesters);
    errors.push(...creditValidation.errors);
    warnings.push(...creditValidation.warnings);

    // 3. Graduation requirements validation
    const gradValidation = validateGraduationRequirements(currentSemesters);
    errors.push(...gradValidation.errors);
    warnings.push(...gradValidation.warnings);

    // 4. Semester offering validation
    const offeringValidation = validateSemesterOfferings(currentSemesters);
    errors.push(...offeringValidation.errors);
    warnings.push(...offeringValidation.warnings);

    // 5. Course conflict validation
    const conflictValidation = validateCourseConflicts(currentSemesters);
    errors.push(...conflictValidation.errors);
    warnings.push(...conflictValidation.warnings);

    // 6. Course sequencing validation
    const sequenceValidation = validateCourseSequencing(currentSemesters);
    errors.push(...sequenceValidation.errors);
    warnings.push(...sequenceValidation.warnings);

    return {
      isValid: errors.length === 0,
      errors: errors.slice(0, 10), // Limit to prevent UI overflow
      warnings: warnings.slice(0, 8)
    };
  };

  const validatePrerequisites = (currentSemesters) => {
    const errors = [];
    const warnings = [];

    Object.entries(currentSemesters).forEach(([semesterId, semester], semesterIndex) => {
      semester.courses.forEach(course => {
        if (course.prerequisites && course.prerequisites.length > 0) {
          const prereqCheck = checkPrerequisites(course, semesterId);

          if (!prereqCheck.canAdd) {
            errors.push({
              type: 'prerequisite',
              severity: 'error',
              semester: semester.name,
              course: course.code,
              message: `${course.code} in ${semester.name}: ${prereqCheck.reason}`,
              suggestion: `Move ${course.code} to a later semester or ensure prerequisites are completed first`
            });
          }
        }
      });
    });

    return { errors, warnings };
  };

  const validateCreditLimits = (currentSemesters) => {
    const errors = [];
    const warnings = [];

    Object.values(currentSemesters).forEach(semester => {
      const credits = getSemesterCredits(semester);

      if (credits > 21) {
        errors.push({
          type: 'credit-limit',
          severity: 'error',
          semester: semester.name,
          message: `${semester.name} has ${credits} credits (maximum 21 allowed)`,
          suggestion: `Remove ${credits - 18} credits from ${semester.name} or redistribute to other semesters`
        });
      } else if (credits > 18) {
        warnings.push({
          type: 'credit-overload',
          severity: 'warning',
          semester: semester.name,
          message: `${semester.name} has ${credits} credits (overload - requires approval)`,
          suggestion: `Consider redistributing some courses to maintain a balanced workload`
        });
      } else if (credits > 0 && credits < 12) {
        warnings.push({
          type: 'part-time',
          severity: 'warning',
          semester: semester.name,
          message: `${semester.name} has only ${credits} credits (part-time status)`,
          suggestion: `Consider adding more courses to maintain full-time status (12+ credits)`
        });
      }
    });

    return { errors, warnings };
  };

  const validateGraduationRequirements = (currentSemesters) => {
    const errors = [];
    const warnings = [];
    const totalCredits = Object.values(currentSemesters).reduce(
      (total, semester) => total + getSemesterCredits(semester), 0
    );

    const requiredCredits = 120; // Standard bachelor's degree
    const minimumCS = 40; // Minimum CS credits for CS degree
    const minimumMath = 12; // Minimum math credits

    // Check total credit requirement
    if (totalCredits < requiredCredits) {
      const remaining = requiredCredits - totalCredits;
      warnings.push({
        type: 'graduation-credits',
        severity: 'warning',
        message: `Need ${remaining} more credits to meet graduation requirement (${totalCredits}/${requiredCredits})`,
        suggestion: `Add ${Math.ceil(remaining / 3)} more 3-credit courses or ${Math.ceil(remaining / 4)} more 4-credit courses`
      });
    }

    // Check CS course requirements
    const csCourses = getAllPlannedCourses(currentSemesters).filter(c => c.code.startsWith('CS'));
    const csCredits = csCourses.reduce((sum, course) => sum + course.credits, 0);

    if (csCredits < minimumCS) {
      warnings.push({
        type: 'major-requirements',
        severity: 'warning',
        message: `Need ${minimumCS - csCredits} more CS credits for CS major (${csCredits}/${minimumCS})`,
        suggestion: `Add more Computer Science courses to meet major requirements`
      });
    }

    // Check math requirements
    const mathCourses = getAllPlannedCourses(currentSemesters).filter(c => c.code.startsWith('MTH'));
    const mathCredits = mathCourses.reduce((sum, course) => sum + course.credits, 0);

    if (mathCredits < minimumMath) {
      warnings.push({
        type: 'math-requirements',
        severity: 'warning',
        message: `Need ${minimumMath - mathCredits} more Math credits (${mathCredits}/${minimumMath})`,
        suggestion: `Add more Mathematics courses to meet degree requirements`
      });
    }

    return { errors, warnings };
  };

  const validateSemesterOfferings = (currentSemesters) => {
    const errors = [];
    const warnings = [];

    Object.entries(currentSemesters).forEach(([semesterId, semester]) => {
      semester.courses.forEach(course => {
        if (!isCourseOfferedInSemester(course, semesterId)) {
          const semesterSeason = getSemesterSeason(semesterId);
          const offeredIn = course.semesterOffered || getDefaultSemesterOffering(course.code);

          errors.push({
            type: 'semester-offering',
            severity: 'error',
            semester: semester.name,
            course: course.code,
            message: `${course.code} is not offered in ${semesterSeason}`,
            suggestion: `Move ${course.code} to a ${offeredIn.join(' or ')} semester`
          });
        }
      });
    });

    return { errors, warnings };
  };

  const validateCourseConflicts = (currentSemesters) => {
    const errors = [];
    const warnings = [];

    // Check for duplicate courses
    const allPlannedCourses = getAllPlannedCourses(currentSemesters);
    const courseIds = allPlannedCourses.map(c => c.id);
    const duplicateIds = courseIds.filter((id, index) => courseIds.indexOf(id) !== index);

    duplicateIds.forEach(duplicateId => {
      const course = allPlannedCourses.find(c => c.id === duplicateId);
      const semesters = Object.values(currentSemesters)
        .filter(sem => sem.courses.some(c => c.id === duplicateId))
        .map(sem => sem.name);

      errors.push({
        type: 'duplicate-course',
        severity: 'error',
        course: course.code,
        message: `${course.code} is scheduled in multiple semesters: ${semesters.join(', ')}`,
        suggestion: `Remove duplicate instances of ${course.code} and keep only one`
      });
    });

    return { errors, warnings };
  };

  const validateCourseSequencing = (currentSemesters) => {
    const errors = [];
    const warnings = [];

    // Check for courses taken out of typical sequence
    const allCourses = getAllPlannedCourses(currentSemesters);

    // Check CS course progression
    const csCourses = allCourses.filter(c => c.code.startsWith('CS')).sort((a, b) => a.code.localeCompare(b.code));

    if (csCourses.length > 1) {
      const firstCourse = csCourses[0];
      const lastCourse = csCourses[csCourses.length - 1];

      // Find semesters for first and last CS courses
      const firstSemester = Object.values(currentSemesters).find(sem =>
        sem.courses.some(c => c.id === firstCourse.id)
      );
      const lastSemester = Object.values(currentSemesters).find(sem =>
        sem.courses.some(c => c.id === lastCourse.id)
      );

      if (firstSemester && lastSemester) {
        const firstIndex = semesterList.findIndex(s => s.name === firstSemester.name);
        const lastIndex = semesterList.findIndex(s => s.name === lastSemester.name);

        if (firstIndex > lastIndex) {
          warnings.push({
            type: 'course-sequence',
            severity: 'warning',
            message: `CS course sequence may be suboptimal`,
            suggestion: `Consider scheduling foundational CS courses earlier in your program`
          });
        }
      }
    }

    return { errors, warnings };
  };

  // Graduation timeline analysis functions
  const calculateTimelineData = (currentSemesters, allCourses) => {
    const timeline = {
      overallProgress: 0,
      programProgress: {},
      projectedGraduation: null,
      semesterBreakdown: [],
      milestones: []
    };

    // Calculate overall progress
    const totalCredits = Object.values(currentSemesters).reduce(
      (sum, semester) => sum + getSemesterCredits(semester), 0
    );
    const requiredCredits = 120;
    timeline.overallProgress = Math.min(100, (totalCredits / requiredCredits) * 100);

    // Calculate program-specific progress
    timeline.programProgress = calculateProgramProgress(currentSemesters);

    // Calculate projected graduation
    timeline.projectedGraduation = calculateProjectedGraduation(currentSemesters);

    // Generate semester breakdown
    timeline.semesterBreakdown = generateSemesterBreakdown(currentSemesters);

    // Generate milestones
    timeline.milestones = generateMilestones(currentSemesters, timeline.programProgress);

    return timeline;
  };

  const calculateProgramProgress = (currentSemesters) => {
    const allPlannedCourses = getAllPlannedCourses(currentSemesters);

    const programs = {
      'Computer Science': {
        required: 40,
        completed: 0,
        courses: [],
        color: '#007bff'
      },
      'Mathematics': {
        required: 12,
        completed: 0,
        courses: [],
        color: '#28a745'
      },
      'General Education': {
        required: 30,
        completed: 0,
        courses: [],
        color: '#6c757d'
      },
      'Electives': {
        required: 38,
        completed: 0,
        courses: [],
        color: '#ffc107'
      }
    };

    allPlannedCourses.forEach(course => {
      if (course.code.startsWith('CS')) {
        programs['Computer Science'].completed += course.credits;
        programs['Computer Science'].courses.push(course);
      } else if (course.code.startsWith('MTH')) {
        programs['Mathematics'].completed += course.credits;
        programs['Mathematics'].courses.push(course);
      } else if (course.code.startsWith('BUS')) {
        programs['General Education'].completed += course.credits;
        programs['General Education'].courses.push(course);
      } else {
        programs['Electives'].completed += course.credits;
        programs['Electives'].courses.push(course);
      }
    });

    // Calculate percentages
    Object.keys(programs).forEach(key => {
      const program = programs[key];
      program.percentage = Math.min(100, (program.completed / program.required) * 100);
      program.remaining = Math.max(0, program.required - program.completed);
    });

    return programs;
  };

  const calculateProjectedGraduation = (currentSemesters) => {
    let cumulativeCredits = 0;
    let graduationSemester = null;

    for (const semester of semesterList) {
      const semesterData = currentSemesters[semester.id];
      if (semesterData && semesterData.courses.length > 0) {
        cumulativeCredits += getSemesterCredits(semesterData);

        if (cumulativeCredits >= 120 && !graduationSemester) {
          graduationSemester = semester;
          break;
        }
      }
    }

    if (!graduationSemester && cumulativeCredits > 0) {
      // Project future semesters needed
      const remainingCredits = 120 - cumulativeCredits;
      const averageCreditsPerSemester = 15;
      const additionalSemesters = Math.ceil(remainingCredits / averageCreditsPerSemester);

      // Find the last semester with courses and project from there
      let lastSemesterIndex = -1;
      for (let i = semesterList.length - 1; i >= 0; i--) {
        const semesterData = currentSemesters[semesterList[i].id];
        if (semesterData && semesterData.courses.length > 0) {
          lastSemesterIndex = i;
          break;
        }
      }

      if (lastSemesterIndex >= 0 && lastSemesterIndex + additionalSemesters < semesterList.length) {
        graduationSemester = semesterList[lastSemesterIndex + additionalSemesters];
      }
    }

    return {
      semester: graduationSemester,
      onTrack: graduationSemester && semesterList.indexOf(graduationSemester) <= 7, // Within 4 years
      creditsCompleted: cumulativeCredits,
      creditsRemaining: Math.max(0, 120 - cumulativeCredits),
      estimatedDate: graduationSemester ? `${graduationSemester.season} ${graduationSemester.year}` : 'TBD'
    };
  };

  const generateSemesterBreakdown = (currentSemesters) => {
    let cumulativeCredits = 0;

    return semesterList.map((semester, index) => {
      const semesterData = currentSemesters[semester.id] || { courses: [] };
      const semesterCredits = getSemesterCredits(semesterData);
      cumulativeCredits += semesterCredits;

      // Determine semester status
      let status = 'future';
      if (semesterData.courses.some(c => c.status === 'completed')) {
        status = 'completed';
      } else if (semesterData.courses.some(c => c.status === 'enrolled')) {
        status = 'current';
      } else if (semesterData.courses.length > 0) {
        status = 'planned';
      }

      // Calculate progress for this semester
      const progressAtEnd = Math.min(100, (cumulativeCredits / 120) * 100);

      return {
        ...semester,
        credits: semesterCredits,
        cumulativeCredits,
        courses: semesterData.courses,
        status,
        progressAtEnd,
        isGraduationSemester: cumulativeCredits >= 120 && (cumulativeCredits - semesterCredits) < 120
      };
    });
  };

  const generateMilestones = (currentSemesters, programProgress) => {
    const milestones = [];
    const totalCredits = Object.values(currentSemesters).reduce(
      (sum, semester) => sum + getSemesterCredits(semester), 0
    );

    // Credit milestones
    const creditMilestones = [30, 60, 90, 120];
    creditMilestones.forEach(target => {
      const achieved = totalCredits >= target;
      const percentage = target <= totalCredits ? 100 : (totalCredits / target) * 100;

      milestones.push({
        id: `credits-${target}`,
        title: `${target} Credits`,
        description: `${target === 30 ? 'Freshman' : target === 60 ? 'Sophomore' : target === 90 ? 'Junior' : 'Senior'} Level (${percentage.toFixed(0)}%)`,
        achieved,
        percentage,
        type: 'credit',
        icon: achieved ? '✅' : '⏳'
      });
    });

    // Program-specific milestones
    Object.entries(programProgress).forEach(([program, data]) => {
      milestones.push({
        id: `program-${program.toLowerCase().replace(' ', '-')}`,
        title: `${program} Requirements`,
        description: `${data.completed}/${data.required} credits (${data.percentage.toFixed(0)}%)`,
        achieved: data.percentage >= 100,
        percentage: data.percentage,
        type: 'program',
        icon: data.percentage >= 100 ? '🎯' : '📚',
        color: data.color
      });
    });

    return milestones.sort((a, b) => b.percentage - a.percentage);
  };

  // What-if scenario analysis functions
  const generateWhatIfScenarios = (currentSemesters, allCourses) => {
    const scenarios = [];

    // Scenario 1: Light Load (12 credits per semester)
    scenarios.push(createScenario('light-load', 'Light Load (12 credits/semester)', currentSemesters, 12));

    // Scenario 2: Standard Load (15 credits per semester)
    scenarios.push(createScenario('standard-load', 'Standard Load (15 credits/semester)', currentSemesters, 15));

    // Scenario 3: Heavy Load (18 credits per semester)
    scenarios.push(createScenario('heavy-load', 'Heavy Load (18 credits/semester)', currentSemesters, 18));

    // Scenario 4: Accelerated (21 credits per semester)
    scenarios.push(createScenario('accelerated', 'Accelerated (21 credits/semester)', currentSemesters, 21));

    // Scenario 5: Summer Courses
    scenarios.push(createSummerCoursesScenario('summer-courses', 'Include Summer Courses', currentSemesters));

    // Scenario 6: Co-op/Internship Delays
    scenarios.push(createCoopScenario('coop-delay', 'Co-op/Internship Delays', currentSemesters));

    return scenarios;
  };

  // Schedule Conflict Resolution System
  const analyzeScheduleConflicts = (currentSemesters, allCourses) => {
    const conflicts = detectConflicts(currentSemesters, allCourses);
    const suggestions = generateAlternativeSuggestions(conflicts, currentSemesters, allCourses);
    const optimizedSequence = optimizeCourseSequencing(currentSemesters, allCourses);

    return {
      conflicts,
      suggestions,
      optimizedSequence,
      hasConflicts: conflicts.length > 0
    };
  };

  // 1. Conflict Detection System
  const detectConflicts = (currentSemesters, allCourses) => {
    const conflicts = [];
    const semesterArray = Object.values(currentSemesters);

    // Type 1: Prerequisite Conflicts
    semesterArray.forEach((semester, semesterIndex) => {
      semester.courses.forEach(course => {
        course.prerequisites?.forEach(prereq => {
          const prereqFulfilled = isPrerequisiteFulfilled(prereq, currentSemesters, semester.id);
          if (!prereqFulfilled) {
            const prereqCourse = allCourses.find(c => c.code === prereq.courseCode);
            const prereqPlacement = findCourseInSchedule(prereq.courseCode, currentSemesters);

            conflicts.push({
              type: 'prerequisite',
              severity: 'high',
              course: course,
              semester: semester,
              description: `${course.code} requires ${prereq.courseCode} (minimum grade: ${prereq.minimumGrade})`,
              issue: prereqPlacement
                ? `${prereq.courseCode} is scheduled after ${course.code}`
                : `${prereq.courseCode} is not scheduled`,
              resolution: prereqPlacement
                ? `Move ${prereq.courseCode} to an earlier semester`
                : `Add ${prereq.courseCode} to an earlier semester`
            });
          }
        });
      });
    });

    // Type 2: Semester Offering Conflicts
    semesterArray.forEach(semester => {
      semester.courses.forEach(course => {
        const isOffered = isCourseOfferedInSemester(course, semester.season);
        if (!isOffered) {
          const availableSeasons = course.semesterOffered?.length > 0
            ? course.semesterOffered.join(', ')
            : getIntelligentSemesterDefaults(course.code).join(', ');

          conflicts.push({
            type: 'semester-offering',
            severity: 'medium',
            course: course,
            semester: semester,
            description: `${course.code} is not typically offered in ${semester.season}`,
            issue: `Scheduled in ${semester.season} but offered in: ${availableSeasons}`,
            resolution: `Move to a semester when ${course.code} is offered`
          });
        }
      });
    });

    // Type 3: Credit Overload Conflicts
    semesterArray.forEach(semester => {
      const credits = getSemesterCredits(semester);
      if (credits > 18) {
        conflicts.push({
          type: 'credit-overload',
          severity: 'medium',
          course: null,
          semester: semester,
          description: `${semester.name} has ${credits} credits (maximum recommended: 18)`,
          issue: `Overloaded semester may affect academic performance`,
          resolution: `Distribute some courses to other semesters`
        });
      }
    });

    // Type 4: Graduation Timeline Conflicts
    const lastSemesterWithCourses = semesterArray
      .reverse()
      .find(semester => semester.courses.length > 0);

    if (lastSemesterWithCourses) {
      const totalCredits = semesterArray.reduce((total, sem) => total + getSemesterCredits(sem), 0);
      const requiredCredits = 120;

      if (totalCredits < requiredCredits) {
        const missingCredits = requiredCredits - totalCredits;
        conflicts.push({
          type: 'graduation-timeline',
          severity: 'high',
          course: null,
          semester: lastSemesterWithCourses,
          description: `Missing ${missingCredits} credits for graduation`,
          issue: `Current plan falls short of graduation requirements`,
          resolution: `Add ${missingCredits} more credits worth of courses`
        });
      }
    }

    // Type 5: Course Sequencing Issues
    const coreSequences = [
      ['CS1180', 'CS1181', 'CS2400'],
      ['MTH2300', 'MTH3300'],
      ['BUS2100'] // Business Analytics
    ];

    coreSequences.forEach(sequence => {
      const coursePositions = sequence.map(courseCode => {
        const position = findCourseInSchedule(courseCode, currentSemesters);
        return position ? { courseCode, semester: position.semester, index: position.index } : null;
      }).filter(Boolean);

      if (coursePositions.length > 1) {
        for (let i = 1; i < coursePositions.length; i++) {
          const current = coursePositions[i];
          const previous = coursePositions[i - 1];

          if (current.index <= previous.index) {
            conflicts.push({
              type: 'sequence',
              severity: 'medium',
              course: allCourses.find(c => c.code === current.courseCode),
              semester: current.semester,
              description: `${current.courseCode} should be taken after ${previous.courseCode}`,
              issue: `Course sequence is not optimal for learning progression`,
              resolution: `Reorder courses to follow recommended sequence`
            });
          }
        }
      }
    });

    return conflicts.sort((a, b) => {
      const severityOrder = { high: 3, medium: 2, low: 1 };
      return severityOrder[b.severity] - severityOrder[a.severity];
    });
  };

  // 2. Alternative Course Suggestion System
  const generateAlternativeSuggestions = (conflicts, currentSemesters, allCourses) => {
    const suggestions = [];
    const usedCourseIds = getAllPlannedCourses(currentSemesters).map(c => c.id);

    conflicts.forEach(conflict => {
      switch (conflict.type) {
        case 'semester-offering':
          // Suggest moving to appropriate semester
          const course = conflict.course;
          const availableSeasons = course.semesterOffered?.length > 0
            ? course.semesterOffered
            : getIntelligentSemesterDefaults(course.code);

          const appropriateSemesters = Object.values(currentSemesters).filter(sem =>
            availableSeasons.map(s => s.toLowerCase()).includes(sem.season) &&
            sem.id !== conflict.semester.id
          );

          appropriateSemesters.forEach(sem => {
            suggestions.push({
              type: 'move-course',
              priority: 'high',
              title: `Move ${course.code} to ${sem.name}`,
              description: `${course.code} is typically offered in ${availableSeasons.join('/')}, not ${conflict.semester.season}`,
              action: {
                type: 'move',
                courseId: course.id,
                fromSemester: conflict.semester.id,
                toSemester: sem.id
              },
              impact: 'Resolves semester offering conflict'
            });
          });
          break;

        case 'prerequisite':
          // Suggest prerequisite placement
          const prereqCode = conflict.description.match(/requires (\w+\d+)/)?.[1];
          if (prereqCode) {
            const prereqCourse = allCourses.find(c => c.code === prereqCode);
            if (prereqCourse && !usedCourseIds.includes(prereqCourse.id)) {
              // Find appropriate earlier semesters
              const semesterArray = Object.values(currentSemesters);
              const currentIndex = semesterArray.findIndex(s => s.id === conflict.semester.id);
              const earlierSemesters = semesterArray.slice(0, currentIndex);

              earlierSemesters.forEach(sem => {
                const isOffered = isCourseOfferedInSemester(prereqCourse, sem.season);
                if (isOffered && getSemesterCredits(sem) <= 15) {
                  suggestions.push({
                    type: 'add-prerequisite',
                    priority: 'high',
                    title: `Add ${prereqCode} to ${sem.name}`,
                    description: `Required prerequisite for ${conflict.course.code}`,
                    action: {
                      type: 'add',
                      course: prereqCourse,
                      toSemester: sem.id
                    },
                    impact: 'Resolves prerequisite requirement'
                  });
                }
              });
            }
          }
          break;

        case 'credit-overload':
          // Suggest redistributing courses
          const overloadedSemester = conflict.semester;
          const movableCourses = overloadedSemester.courses.filter(course => {
            // Don't move courses with strict prerequisites
            return !course.prerequisites || course.prerequisites.length === 0;
          });

          movableCourses.slice(0, 2).forEach(course => {
            const alternativeSemesters = Object.values(currentSemesters).filter(sem =>
              sem.id !== overloadedSemester.id &&
              getSemesterCredits(sem) <= 15 &&
              isCourseOfferedInSemester(course, sem.season)
            );

            alternativeSemesters.forEach(sem => {
              suggestions.push({
                type: 'redistribute-load',
                priority: 'medium',
                title: `Move ${course.code} to ${sem.name}`,
                description: `Reduce ${overloadedSemester.name} from ${getSemesterCredits(overloadedSemester)} to ${getSemesterCredits(overloadedSemester) - course.credits} credits`,
                action: {
                  type: 'move',
                  courseId: course.id,
                  fromSemester: overloadedSemester.id,
                  toSemester: sem.id
                },
                impact: 'Balances semester workload'
              });
            });
          });
          break;

        case 'graduation-timeline':
          // Suggest additional courses
          const availableCourses = allCourses.filter(course =>
            !usedCourseIds.includes(course.id) &&
            (course.programId === 1 || course.programId === 3 || course.programId === 4) // BSCS, BA Minor, MTH Minor
          );

          const lightSemesters = Object.values(currentSemesters).filter(sem =>
            getSemesterCredits(sem) <= 12
          );

          lightSemesters.forEach(sem => {
            const compatibleCourses = availableCourses.filter(course =>
              isCourseOfferedInSemester(course, sem.season) &&
              arePrerequisitesMet(course, currentSemesters, sem.id)
            ).slice(0, 3);

            compatibleCourses.forEach(course => {
              suggestions.push({
                type: 'add-course',
                priority: 'high',
                title: `Add ${course.code} to ${sem.name}`,
                description: `${course.name} (${course.credits} credits)`,
                action: {
                  type: 'add',
                  course: course,
                  toSemester: sem.id
                },
                impact: `Adds ${course.credits} credits toward graduation`
              });
            });
          });
          break;
      }
    });

    // Remove duplicate suggestions
    const uniqueSuggestions = suggestions.filter((suggestion, index, self) =>
      index === self.findIndex(s =>
        s.title === suggestion.title && s.type === suggestion.type
      )
    );

    return uniqueSuggestions.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    }).slice(0, 10); // Limit to top 10 suggestions
  };

  // 3. Course Sequencing Optimization
  const optimizeCourseSequencing = (currentSemesters, allCourses) => {
    const allPlannedCourses = getAllPlannedCourses(currentSemesters);

    // Create dependency graph
    const dependencyGraph = buildDependencyGraph(allPlannedCourses);

    // Perform topological sort to get optimal sequence
    const optimalSequence = topologicalSort(dependencyGraph);

    // Map back to semesters with optimization
    const optimizedSemesters = distributeCoursesOptimally(optimalSequence, allCourses);

    // Calculate improvement metrics
    const currentConflicts = detectConflicts(currentSemesters, allCourses).length;
    const optimizedConflicts = detectConflicts(optimizedSemesters, allCourses).length;

    return {
      semesters: optimizedSemesters,
      improvements: {
        conflictsReduced: currentConflicts - optimizedConflicts,
        betterSequencing: optimalSequence.length > 0,
        balancedLoad: calculateLoadBalance(optimizedSemesters) > calculateLoadBalance(currentSemesters)
      },
      feasible: optimizedConflicts < currentConflicts
    };
  };

  // Helper Functions for Conflict Resolution
  const findCourseInSchedule = (courseCode, currentSemesters) => {
    const semesterArray = Object.values(currentSemesters);
    for (let i = 0; i < semesterArray.length; i++) {
      const courseIndex = semesterArray[i].courses.findIndex(c => c.code === courseCode);
      if (courseIndex !== -1) {
        return {
          semester: semesterArray[i],
          index: i,
          courseIndex
        };
      }
    }
    return null;
  };

  const isPrerequisiteFulfilled = (prereq, currentSemesters, currentSemesterId) => {
    // Check if a specific prerequisite is fulfilled before the current semester
    const semesterArray = Object.values(currentSemesters);
    const currentIndex = semesterArray.findIndex(s => s.id === currentSemesterId);

    // Check all semesters before the current one
    for (let i = 0; i < currentIndex; i++) {
      const hasPrereq = semesterArray[i].courses.some(c => c.code === prereq.courseCode);
      if (hasPrereq) return true;
    }
    return false;
  };

  const arePrerequisitesMet = (course, currentSemesters, beforeSemesterId) => {
    if (!course.prerequisites || course.prerequisites.length === 0) return true;

    const semesterArray = Object.values(currentSemesters);
    const semesterIndex = semesterArray.findIndex(s => s.id === beforeSemesterId);

    return course.prerequisites.every(prereq => {
      for (let i = 0; i < semesterIndex; i++) {
        const hasPrereq = semesterArray[i].courses.some(c => c.code === prereq.courseCode);
        if (hasPrereq) return true;
      }
      return false;
    });
  };

  const buildDependencyGraph = (courses) => {
    const graph = new Map();

    courses.forEach(course => {
      graph.set(course.code, {
        course,
        dependencies: course.prerequisites?.map(p => p.courseCode) || [],
        dependents: []
      });
    });

    // Build reverse dependencies
    graph.forEach((node, courseCode) => {
      node.dependencies.forEach(depCode => {
        if (graph.has(depCode)) {
          graph.get(depCode).dependents.push(courseCode);
        }
      });
    });

    return graph;
  };

  const topologicalSort = (dependencyGraph) => {
    const visited = new Set();
    const temp = new Set();
    const result = [];

    const visit = (courseCode) => {
      if (temp.has(courseCode)) return; // Cycle detected, skip
      if (visited.has(courseCode)) return;

      temp.add(courseCode);
      const node = dependencyGraph.get(courseCode);

      if (node) {
        node.dependencies.forEach(depCode => {
          if (dependencyGraph.has(depCode)) {
            visit(depCode);
          }
        });
      }

      temp.delete(courseCode);
      visited.add(courseCode);
      result.push(courseCode);
    };

    dependencyGraph.forEach((_, courseCode) => {
      if (!visited.has(courseCode)) {
        visit(courseCode);
      }
    });

    return result;
  };

  const distributeCoursesOptimally = (courseSequence, allCourses) => {
    const optimizedSemesters = {};
    const semesterTargetCredits = 15;

    // Initialize semesters
    const semesterList = generateSemesters();
    semesterList.forEach(sem => {
      optimizedSemesters[sem.id] = { ...sem, courses: [] };
    });

    const courseMap = new Map();
    allCourses.forEach(course => courseMap.set(course.code, course));

    courseSequence.forEach(courseCode => {
      const course = courseMap.get(courseCode);
      if (!course) return;

      // Find best semester for this course
      const availableSemesters = Object.values(optimizedSemesters).filter(sem => {
        const currentCredits = getSemesterCredits(sem);
        return currentCredits + course.credits <= semesterTargetCredits + 3 &&
               isCourseOfferedInSemester(course, sem.season) &&
               arePrerequisitesMet(course, optimizedSemesters, sem.id);
      });

      if (availableSemesters.length > 0) {
        // Choose semester with least credits
        const bestSemester = availableSemesters.reduce((best, current) =>
          getSemesterCredits(current) < getSemesterCredits(best) ? current : best
        );

        bestSemester.courses.push(course);
      }
    });

    return optimizedSemesters;
  };

  const calculateLoadBalance = (semesters) => {
    const credits = Object.values(semesters).map(sem => getSemesterCredits(sem));
    const average = credits.reduce((sum, c) => sum + c, 0) / credits.length;
    const variance = credits.reduce((sum, c) => sum + Math.pow(c - average, 2), 0) / credits.length;
    return 1 / (1 + variance); // Higher score = more balanced
  };

  // Conflict Resolution Action Handlers
  const applyConflictSuggestion = (suggestion) => {
    const newSemesters = { ...semesters };

    switch (suggestion.action.type) {
      case 'move':
        // Remove from source semester
        const fromSemester = newSemesters[suggestion.action.fromSemester];
        const courseToMove = fromSemester.courses.find(c => c.id === suggestion.action.courseId);
        fromSemester.courses = fromSemester.courses.filter(c => c.id !== suggestion.action.courseId);

        // Add to target semester
        const toSemester = newSemesters[suggestion.action.toSemester];
        toSemester.courses.push(courseToMove);
        break;

      case 'add':
        // Add course to target semester
        const targetSemester = newSemesters[suggestion.action.toSemester];
        targetSemester.courses.push(suggestion.action.course);
        break;
    }

    setSemesters(newSemesters);
    setShowConflictPanel(false);
  };

  const applyOptimizedSequence = () => {
    if (conflictResolution.optimizedSequence && conflictResolution.optimizedSequence.feasible) {
      setSemesters(conflictResolution.optimizedSequence.semesters);
      setShowConflictPanel(false);
    }
  };

  // PROACTIVE SCHEDULE RECOMMENDATION SYSTEM
  const generateProactiveRecommendations = (currentSemesters, allCourses, goals) => {
    const plannedCourses = getAllPlannedCourses(currentSemesters);
    const plannedCourseIds = plannedCourses.map(c => c.id);
    const availableForPlanning = allCourses.filter(course => !plannedCourseIds.includes(course.id));

    return {
      goalBasedSuggestions: generateGoalBasedSuggestions(currentSemesters, availableForPlanning, goals),
      semesterPlanning: generateIntelligentSemesterPlan(currentSemesters, availableForPlanning, goals),
      careerPathAlignment: generateCareerPathRecommendations(plannedCourses, availableForPlanning, goals),
      optimalSequencing: generateOptimalCourseSequencing(currentSemesters, availableForPlanning, goals)
    };
  };

  // 1. Goal-Based Course Suggestions
  const generateGoalBasedSuggestions = (currentSemesters, availableCourses, goals) => {
    const suggestions = [];
    const plannedCourses = getAllPlannedCourses(currentSemesters);
    const totalPlannedCredits = plannedCourses.reduce((sum, course) => sum + course.credits, 0);

    // Graduation Timeline Recommendations
    if (goals.graduationTimeline === 'accelerated') {
      // Suggest high-credit, foundational courses early
      const foundationalCourses = availableCourses.filter(course =>
        course.credits >= 4 &&
        (!course.prerequisites || course.prerequisites.length <= 1) &&
        (course.code.includes('1180') || course.code.includes('2300') || course.code.includes('CS1181'))
      );

      foundationalCourses.slice(0, 3).forEach(course => {
        suggestions.push({
          type: 'graduation-acceleration',
          priority: 'high',
          course: course,
          title: `Add ${course.code} for accelerated timeline`,
          description: `${course.name} is foundational and helps meet requirements faster`,
          reasoning: 'High-credit foundational course that enables prerequisite chains',
          impact: `+${course.credits} credits toward graduation`,
          confidence: 0.9
        });
      });
    } else if (goals.graduationTimeline === 'standard') {
      // Suggest balanced course distribution
      const balancedSuggestions = availableCourses.filter(course =>
        course.credits === 3 || course.credits === 4
      ).slice(0, 4);

      balancedSuggestions.forEach(course => {
        suggestions.push({
          type: 'standard-progression',
          priority: 'medium',
          course: course,
          title: `Consider ${course.code} for balanced progress`,
          description: `${course.name} fits well in a standard timeline`,
          reasoning: 'Maintains steady progress toward degree requirements',
          impact: `+${course.credits} credits, maintains balance`,
          confidence: 0.8
        });
      });
    }

    // Career Path Alignment
    if (goals.careerPath === 'industry') {
      const industryCourses = availableCourses.filter(course =>
        course.code.includes('CS2400') ||
        course.code.includes('CS4999') ||
        course.code.includes('BUS2100')
      );

      industryCourses.forEach(course => {
        suggestions.push({
          type: 'career-alignment',
          priority: 'high',
          course: course,
          title: `${course.code} aligns with industry career path`,
          description: `${course.name} provides industry-relevant skills`,
          reasoning: 'Directly applicable to industry positions and practical experience',
          impact: 'Enhanced industry readiness and job prospects',
          confidence: 0.95
        });
      });
    } else if (goals.careerPath === 'research') {
      const researchCourses = availableCourses.filter(course =>
        course.code.includes('MTH3300') ||
        course.code.includes('CS4999')
      );

      researchCourses.forEach(course => {
        suggestions.push({
          type: 'career-alignment',
          priority: 'high',
          course: course,
          title: `${course.code} supports research career path`,
          description: `${course.name} builds research and analytical skills`,
          reasoning: 'Essential for graduate studies and research positions',
          impact: 'Stronger foundation for research and advanced studies',
          confidence: 0.9
        });
      });
    }

    // Course Load Optimization
    const currentSemesterCredits = Object.values(currentSemesters).map(sem => getSemesterCredits(sem));
    const averageLoad = currentSemesterCredits.reduce((sum, credits) => sum + credits, 0) / currentSemesterCredits.length;

    if (goals.courseLoad === 'intensive' && averageLoad < 16) {
      const additionalCourses = availableCourses.filter(course =>
        course.credits <= 4 && arePrerequisitesMet(course, currentSemesters, 'spring-2025')
      ).slice(0, 2);

      additionalCourses.forEach(course => {
        suggestions.push({
          type: 'load-optimization',
          priority: 'medium',
          course: course,
          title: `Add ${course.code} to increase course load`,
          description: `${course.name} helps achieve intensive study goal`,
          reasoning: 'Current average load is below intensive target',
          impact: 'Faster degree completion, more challenging academic experience',
          confidence: 0.75
        });
      });
    } else if (goals.courseLoad === 'light' && averageLoad > 14) {
      suggestions.push({
        type: 'load-optimization',
        priority: 'medium',
        course: null,
        title: 'Consider redistributing courses for lighter load',
        description: 'Current schedule may be too intensive for light load preference',
        reasoning: 'Average semester load exceeds light load target',
        impact: 'Better work-life balance, potentially higher GPA',
        confidence: 0.8
      });
    }

    // Priority-based recommendations
    if (goals.priorities.includes('gpa')) {
      const easierCourses = availableCourses.filter(course =>
        course.credits <= 3 &&
        (!course.prerequisites || course.prerequisites.length === 0)
      ).slice(0, 2);

      easierCourses.forEach(course => {
        suggestions.push({
          type: 'gpa-optimization',
          priority: 'medium',
          course: course,
          title: `${course.code} may help maintain high GPA`,
          description: `${course.name} is manageable and can boost overall GPA`,
          reasoning: 'Lower prerequisite requirements suggest more accessible content',
          impact: 'Potential GPA boost while fulfilling requirements',
          confidence: 0.7
        });
      });
    }

    return suggestions.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    }).slice(0, 8); // Limit to top 8 suggestions
  };

  // 2. Intelligent Semester Planning Algorithm
  const generateIntelligentSemesterPlan = (currentSemesters, availableCourses, goals) => {
    const semesterPlans = [];
    const currentLoad = Object.entries(currentSemesters).map(([semId, sem]) => ({
      semesterId: semId,
      semester: sem,
      currentCredits: getSemesterCredits(sem),
      availableSpace: getTargetCreditsForGoals(goals) - getSemesterCredits(sem)
    }));

    // Target credits per semester based on goals
    const targetCredits = getTargetCreditsForGoals(goals);

    currentLoad.forEach(({ semesterId, semester, currentCredits, availableSpace }) => {
      if (availableSpace > 0) {
        const suitableCourses = availableCourses.filter(course => {
          return course.credits <= availableSpace &&
                 isCourseOfferedInSemester(course, semester.season) &&
                 arePrerequisitesMet(course, currentSemesters, semesterId) &&
                 course.credits >= 2; // Minimum meaningful credit value
        }).sort((a, b) => {
          // Prioritize by strategic value
          const aScore = calculateCourseStrategicValue(a, goals, currentSemesters);
          const bScore = calculateCourseStrategicValue(b, goals, currentSemesters);
          return bScore - aScore;
        });

        if (suitableCourses.length > 0) {
          const bestCourse = suitableCourses[0];
          semesterPlans.push({
            type: 'semester-optimization',
            semesterId: semesterId,
            semesterName: semester.name,
            currentCredits: currentCredits,
            targetCredits: targetCredits,
            recommendedCourse: bestCourse,
            title: `Add ${bestCourse.code} to ${semester.name}`,
            description: `Optimize ${semester.name} with ${bestCourse.name}`,
            reasoning: `Perfect fit for ${semester.season} semester with ${availableSpace} credits available`,
            impact: `Reaches ${currentCredits + bestCourse.credits}/${targetCredits} target credits`,
            confidence: 0.85,
            priority: availableSpace >= bestCourse.credits + 2 ? 'high' : 'medium'
          });
        }
      }
    });

    return semesterPlans.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  };

  // 3. Career Path Alignment Recommendations
  const generateCareerPathRecommendations = (plannedCourses, availableCourses, goals) => {
    const recommendations = [];
    const careerPathMappings = {
      industry: {
        essential: ['CS2400', 'BUS2100', 'CS4999'],
        beneficial: ['CS1181', 'MTH2300'],
        description: 'Industry-focused technical and business skills'
      },
      research: {
        essential: ['MTH3300', 'CS4999', 'MTH2300'],
        beneficial: ['CS2400', 'CS1181'],
        description: 'Research methodology and analytical foundations'
      },
      entrepreneurship: {
        essential: ['BUS2100', 'CS4999', 'CS2400'],
        beneficial: ['MTH2300', 'CS1181'],
        description: 'Business acumen and technical leadership'
      },
      general: {
        essential: ['CS1180', 'CS1181', 'CS2400'],
        beneficial: ['MTH2300', 'BUS2100'],
        description: 'Well-rounded computer science foundation'
      }
    };

    const pathConfig = careerPathMappings[goals.careerPath] || careerPathMappings.general;
    const plannedCodes = plannedCourses.map(c => c.code);

    // Essential courses not yet planned
    pathConfig.essential.forEach(courseCode => {
      if (!plannedCodes.includes(courseCode)) {
        const course = availableCourses.find(c => c.code === courseCode);
        if (course) {
          recommendations.push({
            type: 'career-essential',
            priority: 'high',
            course: course,
            careerPath: goals.careerPath,
            title: `${courseCode} is essential for ${goals.careerPath} path`,
            description: `${course.name} - critical for ${pathConfig.description}`,
            reasoning: `Core requirement for ${goals.careerPath} career success`,
            impact: 'Directly advances career goals and market competitiveness',
            confidence: 0.95
          });
        }
      }
    });

    // Beneficial courses not yet planned
    pathConfig.beneficial.forEach(courseCode => {
      if (!plannedCodes.includes(courseCode)) {
        const course = availableCourses.find(c => c.code === courseCode);
        if (course) {
          recommendations.push({
            type: 'career-beneficial',
            priority: 'medium',
            course: course,
            careerPath: goals.careerPath,
            title: `${courseCode} enhances ${goals.careerPath} preparation`,
            description: `${course.name} - valuable for ${pathConfig.description}`,
            reasoning: `Supports ${goals.careerPath} goals with additional relevant skills`,
            impact: 'Strengthens career preparation and provides competitive advantage',
            confidence: 0.8
          });
        }
      }
    });

    // Gap analysis - identify missing skills
    const missingEssential = pathConfig.essential.filter(code => !plannedCodes.includes(code));
    if (missingEssential.length > 0) {
      recommendations.push({
        type: 'career-gap-analysis',
        priority: 'high',
        course: null,
        careerPath: goals.careerPath,
        title: `Address ${missingEssential.length} essential course gaps`,
        description: `Missing: ${missingEssential.join(', ')} for ${goals.careerPath} path`,
        reasoning: 'Essential courses missing from current plan',
        impact: 'Critical for achieving career path objectives',
        confidence: 0.9
      });
    }

    return recommendations;
  };

  // 4. Optimal Course Sequencing
  const generateOptimalCourseSequencing = (currentSemesters, availableCourses, goals) => {
    const sequenceRecommendations = [];
    const plannedCourses = getAllPlannedCourses(currentSemesters);

    // Identify prerequisite chain opportunities
    const prerequisiteChains = analyzePrerequisiteChains(availableCourses);

    prerequisiteChains.forEach(chain => {
      const chainInPlan = chain.filter(courseCode =>
        plannedCourses.some(pc => pc.code === courseCode)
      );

      if (chainInPlan.length > 0 && chainInPlan.length < chain.length) {
        const nextInChain = chain[chainInPlan.length];
        const nextCourse = availableCourses.find(c => c.code === nextInChain);

        if (nextCourse) {
          sequenceRecommendations.push({
            type: 'sequence-completion',
            priority: 'high',
            course: nextCourse,
            chain: chain,
            title: `Continue ${chain[0]} sequence with ${nextInChain}`,
            description: `${nextCourse.name} - next in prerequisite chain`,
            reasoning: `You have ${chainInPlan.join(' → ')}, continue with ${nextInChain}`,
            impact: 'Maintains learning momentum and opens advanced courses',
            confidence: 0.9
          });
        }
      }
    });

    // Identify optimal semester placement
    const semesterArray = Object.values(currentSemesters);
    availableCourses.slice(0, 5).forEach(course => {
      const optimalSemesters = semesterArray.filter(sem =>
        isCourseOfferedInSemester(course, sem.season) &&
        arePrerequisitesMet(course, currentSemesters, sem.id) &&
        getSemesterCredits(sem) + course.credits <= getTargetCreditsForGoals(goals)
      );

      if (optimalSemesters.length > 0) {
        const bestSemester = optimalSemesters.reduce((best, current) => {
          const bestScore = calculateSemesterFitScore(best, course, goals);
          const currentScore = calculateSemesterFitScore(current, course, goals);
          return currentScore > bestScore ? current : best;
        });

        sequenceRecommendations.push({
          type: 'optimal-placement',
          priority: 'medium',
          course: course,
          semester: bestSemester,
          title: `Optimal placement: ${course.code} in ${bestSemester.name}`,
          description: `${course.name} fits perfectly in ${bestSemester.name}`,
          reasoning: 'Best semester considering prerequisites, offerings, and load balance',
          impact: 'Optimized learning sequence and semester balance',
          confidence: 0.8
        });
      }
    });

    return sequenceRecommendations.slice(0, 6); // Limit results
  };

  // Helper Functions for Recommendation System
  const getTargetCreditsForGoals = (goals) => {
    switch (goals.courseLoad) {
      case 'light': return 12;
      case 'balanced': return 15;
      case 'intensive': return 18;
      default: return 15;
    }
  };

  const calculateCourseStrategicValue = (course, goals, currentSemesters) => {
    let score = 0;

    // Base credit value
    score += course.credits * 2;

    // Career path alignment
    const careerCourses = {
      industry: ['CS2400', 'BUS2100', 'CS4999'],
      research: ['MTH3300', 'CS4999', 'MTH2300'],
      entrepreneurship: ['BUS2100', 'CS4999']
    };

    if (careerCourses[goals.careerPath]?.includes(course.code)) {
      score += 20;
    }

    // Prerequisite enabler (opens other courses)
    if (course.code === 'CS1180') score += 15; // Enables CS sequence
    if (course.code === 'MTH2300') score += 12; // Enables math sequence
    if (course.code === 'CS1181') score += 10; // Enables advanced CS

    // Timeline adjustment
    if (goals.graduationTimeline === 'accelerated' && course.credits >= 4) {
      score += 8;
    }

    return score;
  };

  const analyzePrerequisiteChains = (availableCourses) => {
    return [
      ['CS1180', 'CS1181', 'CS2400', 'CS4999'],
      ['MTH2300', 'MTH3300'],
      ['BUS2100'] // Single course chains
    ];
  };

  const calculateSemesterFitScore = (semester, course, goals) => {
    let score = 0;

    // Credit fit
    const currentCredits = getSemesterCredits(semester);
    const targetCredits = getTargetCreditsForGoals(goals);
    const afterAddition = currentCredits + course.credits;

    if (afterAddition === targetCredits) score += 20; // Perfect fit
    else if (afterAddition < targetCredits) score += 15; // Good fit
    else if (afterAddition > targetCredits + 2) score -= 10; // Poor fit

    // Seasonal preference (Fall better for foundational, Spring for advanced)
    if (semester.season === 'fall' && course.code.includes('1180')) score += 10;
    if (semester.season === 'spring' && course.code.includes('4999')) score += 10;

    // Load balancing
    if (currentCredits < 12) score += 8; // Needs more courses
    if (currentCredits > 15) score -= 5; // Already full

    return score;
  };

  // Recommendation Application Handlers
  const applyRecommendation = (recommendation) => {
    if (!recommendation.course) return;

    const newSemesters = { ...semesters };

    if (recommendation.type.includes('semester') && recommendation.semesterId) {
      // Add to specific semester
      newSemesters[recommendation.semesterId].courses.push(recommendation.course);
    } else {
      // Find best available semester
      const availableSemesters = Object.values(newSemesters).filter(sem =>
        isCourseOfferedInSemester(recommendation.course, sem.season) &&
        arePrerequisitesMet(recommendation.course, newSemesters, sem.id) &&
        getSemesterCredits(sem) + recommendation.course.credits <= 18
      );

      if (availableSemesters.length > 0) {
        const bestSem = availableSemesters[0];
        bestSem.courses.push(recommendation.course);
      }
    }

    setSemesters(newSemesters);
    setShowRecommendationPanel(false);
  };

  // Goal Management Functions
  const updateStudentGoals = (newGoals) => {
    setStudentGoals(prev => ({ ...prev, ...newGoals }));
  };

  const resetRecommendations = () => {
    const recommendations = generateProactiveRecommendations(semesters, availableCourses, studentGoals);
    setProactiveRecommendations(recommendations);
  };

  const createScenario = (id, name, currentSemesters, targetCreditsPerSemester) => {
    const scenarioSemesters = JSON.parse(JSON.stringify(currentSemesters)); // Deep copy
    const allPlannedCourses = getAllPlannedCourses(currentSemesters);
    const totalCurrentCredits = allPlannedCourses.reduce((sum, course) => sum + course.credits, 0);
    const remainingCredits = Math.max(0, 120 - totalCurrentCredits);

    // Calculate additional courses needed
    const additionalCoursesNeeded = Math.ceil(remainingCredits / 3); // Assuming 3-credit courses

    // Distribute additional courses across semesters
    let creditsToDistribute = remainingCredits;
    let semesterIndex = 0;

    while (creditsToDistribute > 0 && semesterIndex < semesterList.length) {
      const semester = semesterList[semesterIndex];
      const currentSemesterCredits = getSemesterCredits(scenarioSemesters[semester.id] || { courses: [] });

      if (currentSemesterCredits < targetCreditsPerSemester) {
        const availableSpace = targetCreditsPerSemester - currentSemesterCredits;
        const creditsToAdd = Math.min(availableSpace, creditsToDistribute);

        if (creditsToAdd >= 3) {
          // Add placeholder courses
          if (!scenarioSemesters[semester.id]) {
            scenarioSemesters[semester.id] = {
              ...semester,
              courses: []
            };
          }

          const coursesToAdd = Math.floor(creditsToAdd / 3);
          for (let i = 0; i < coursesToAdd; i++) {
            scenarioSemesters[semester.id].courses.push({
              id: `placeholder-${semester.id}-${i}`,
              code: `ELEC${3000 + i}`,
              name: 'Additional Course',
              credits: 3,
              description: 'Additional course for scenario analysis',
              status: 'scenario',
              isPlaceholder: true
            });
          }

          creditsToDistribute -= coursesToAdd * 3;
        }
      }

      semesterIndex++;
    }

    // Calculate scenario timeline
    const scenarioTimeline = calculateTimelineData(scenarioSemesters, availableCourses);

    return {
      id,
      name,
      description: getScenarioDescription(id, targetCreditsPerSemester),
      semesters: scenarioSemesters,
      timeline: scenarioTimeline,
      comparison: compareToBaseline(scenarioTimeline, timelineData),
      projectedGraduation: scenarioTimeline.projectedGraduation?.estimatedDate || 'TBD',
      targetCreditsPerSemester,
      additionalCoursesNeeded,
      feasibilityScore: calculateFeasibilityScore(scenarioSemesters, targetCreditsPerSemester),
      challenges: getScenarioChallenges(id, targetCreditsPerSemester),
      benefits: getScenarioBenefits(id, targetCreditsPerSemester)
    };
  };

  const createSummerCoursesScenario = (id, name, currentSemesters) => {
    const scenarioSemesters = JSON.parse(JSON.stringify(currentSemesters));

    // Add summer semesters
    const summerSemesters = [
      { id: 'summer-2025', name: 'Summer 2025', season: 'Summer', year: 2025 },
      { id: 'summer-2026', name: 'Summer 2026', season: 'Summer', year: 2026 },
      { id: 'summer-2027', name: 'Summer 2027', season: 'Summer', year: 2027 }
    ];

    // Add 6 credits per summer (2 courses)
    summerSemesters.forEach(summer => {
      scenarioSemesters[summer.id] = {
        ...summer,
        courses: [
          {
            id: `summer-course-${summer.year}-1`,
            code: `SUM${summer.year}A`,
            name: 'Summer Course A',
            credits: 3,
            description: 'Summer course for accelerated graduation',
            status: 'scenario',
            isPlaceholder: true
          },
          {
            id: `summer-course-${summer.year}-2`,
            code: `SUM${summer.year}B`,
            name: 'Summer Course B',
            credits: 3,
            description: 'Summer course for accelerated graduation',
            status: 'scenario',
            isPlaceholder: true
          }
        ]
      };
    });

    const scenarioTimeline = calculateTimelineData(scenarioSemesters, availableCourses);

    return {
      id,
      name,
      description: 'Take 6 credits each summer to accelerate graduation',
      semesters: scenarioSemesters,
      timeline: scenarioTimeline,
      comparison: compareToBaseline(scenarioTimeline, timelineData),
      projectedGraduation: scenarioTimeline.projectedGraduation?.estimatedDate || 'TBD',
      additionalCoursesNeeded: 6, // 2 courses per summer * 3 summers
      feasibilityScore: 75, // Summer courses are moderately challenging
      challenges: getScenarioChallenges('summer-courses'),
      benefits: getScenarioBenefits('summer-courses')
    };
  };

  const createCoopScenario = (id, name, currentSemesters) => {
    const scenarioSemesters = JSON.parse(JSON.stringify(currentSemesters));

    // Remove courses from co-op semesters (assume Fall 2025 and Fall 2026)
    const coopSemesters = ['fall-2025', 'fall-2026'];

    coopSemesters.forEach(semesterId => {
      if (scenarioSemesters[semesterId]) {
        // Keep only 1-2 courses during co-op (part-time study)
        const currentCourses = scenarioSemesters[semesterId].courses;
        scenarioSemesters[semesterId].courses = currentCourses.slice(0, 1);

        // Add co-op placeholder
        scenarioSemesters[semesterId].courses.push({
          id: `coop-${semesterId}`,
          code: 'COOP',
          name: 'Co-op/Internship',
          credits: 0,
          description: 'Professional co-op experience',
          status: 'scenario',
          isPlaceholder: true,
          isCoop: true
        });
      }
    });

    const scenarioTimeline = calculateTimelineData(scenarioSemesters, availableCourses);

    return {
      id,
      name,
      description: 'Include co-op semesters with reduced course loads',
      semesters: scenarioSemesters,
      timeline: scenarioTimeline,
      comparison: compareToBaseline(scenarioTimeline, timelineData),
      projectedGraduation: scenarioTimeline.projectedGraduation?.estimatedDate || 'TBD',
      additionalCoursesNeeded: 0,
      feasibilityScore: 90, // Co-op is very feasible but extends timeline
      challenges: getScenarioChallenges('coop-delay'),
      benefits: getScenarioBenefits('coop-delay')
    };
  };

  const getScenarioDescription = (id, credits) => {
    const descriptions = {
      'light-load': `Maintain ${credits} credits per semester for a manageable workload`,
      'standard-load': `Standard full-time load of ${credits} credits per semester`,
      'heavy-load': `Intensive ${credits} credits per semester for faster graduation`,
      'accelerated': `Maximum ${credits} credits per semester (requires approval)`
    };
    return descriptions[id] || `${credits} credits per semester`;
  };

  const getScenarioChallenges = (id, credits) => {
    const challenges = {
      'light-load': ['May delay graduation', 'Lower credit efficiency'],
      'standard-load': ['Standard time commitment', 'Moderate course load'],
      'heavy-load': ['High workload stress', 'Less time for work/activities'],
      'accelerated': ['Very intense schedule', 'Requires academic approval'],
      'summer-courses': ['Limited course availability', 'Reduced break time'],
      'coop-delay': ['Extended timeline', 'Gap in academic progression']
    };
    return challenges[id] || [];
  };

  const getScenarioBenefits = (id, credits) => {
    const benefits = {
      'light-load': ['Better work-life balance', 'More time for deep learning'],
      'standard-load': ['Balanced approach', 'Proven graduation path'],
      'heavy-load': ['Faster graduation', 'Lower total cost'],
      'accelerated': ['Earliest graduation', 'Maximum efficiency'],
      'summer-courses': ['Faster graduation', 'Flexible scheduling'],
      'coop-delay': ['Valuable work experience', 'Industry connections']
    };
    return benefits[id] || [];
  };

  const compareToBaseline = (scenarioTimeline, baselineTimeline) => {
    if (!scenarioTimeline || !baselineTimeline) {
      return {
        semesterDifference: 0,
        description: 'Unable to compare',
        graduationChange: 0,
        avgCreditsChange: 0,
        semesterCountChange: 0
      };
    }

    // Calculate graduation semester difference
    let graduationChange = 0;
    if (scenarioTimeline.projectedGraduation && baselineTimeline.projectedGraduation) {
      const scenarioIndex = semesterList.findIndex(s => s.name === scenarioTimeline.projectedGraduation.estimatedDate);
      const baselineIndex = semesterList.findIndex(s => s.name === baselineTimeline.projectedGraduation.estimatedDate);
      graduationChange = scenarioIndex - baselineIndex;
    }

    // Calculate average credits per semester change
    const scenarioAvgCredits = scenarioTimeline.semesterBreakdown?.length > 0 ?
      scenarioTimeline.semesterBreakdown.reduce((sum, sem) => sum + sem.credits, 0) / scenarioTimeline.semesterBreakdown.filter(sem => sem.credits > 0).length : 0;
    const baselineAvgCredits = baselineTimeline.semesterBreakdown?.length > 0 ?
      baselineTimeline.semesterBreakdown.reduce((sum, sem) => sum + sem.credits, 0) / baselineTimeline.semesterBreakdown.filter(sem => sem.credits > 0).length : 0;
    const avgCreditsChange = scenarioAvgCredits - baselineAvgCredits;

    // Calculate total active semesters change
    const scenarioActiveSemesters = scenarioTimeline.semesterBreakdown?.filter(sem => sem.credits > 0).length || 0;
    const baselineActiveSemesters = baselineTimeline.semesterBreakdown?.filter(sem => sem.credits > 0).length || 0;
    const semesterCountChange = scenarioActiveSemesters - baselineActiveSemesters;

    let description;
    if (graduationChange < 0) {
      description = `Graduate ${Math.abs(graduationChange)} semester${Math.abs(graduationChange) !== 1 ? 's' : ''} earlier`;
    } else if (graduationChange > 0) {
      description = `Graduate ${graduationChange} semester${graduationChange !== 1 ? 's' : ''} later`;
    } else {
      description = 'Same graduation timeline';
    }

    return {
      semesterDifference: graduationChange, // For backward compatibility
      graduationChange,
      avgCreditsChange,
      semesterCountChange,
      description,
      isImprovement: graduationChange < 0,
      isNeutral: graduationChange === 0,
      isDelay: graduationChange > 0
    };
  };

  const calculateFeasibilityScore = (scenarioSemesters, targetCredits) => {
    let totalScore = 100;

    Object.values(scenarioSemesters).forEach(semester => {
      const credits = getSemesterCredits(semester);

      // Penalize overloads
      if (credits > 18) {
        totalScore -= (credits - 18) * 5; // -5 points per credit over 18
      }

      // Penalize extreme overloads
      if (credits > 21) {
        totalScore -= 25; // Additional penalty for extreme overloads
      }

      // Penalize underloads in non-final semesters
      if (credits > 0 && credits < 12) {
        totalScore -= 10;
      }
    });

    return Math.max(0, Math.min(100, totalScore));
  };

  const applyScenario = (scenario) => {
    if (confirm(`Apply "${scenario.name}" scenario? This will modify your current schedule.`)) {
      setSemesters(scenario.semesters);
      setActiveScenario(scenario);
    }
  };

  const resetToBaseline = () => {
    if (activeScenario && confirm('Reset to original schedule? This will undo scenario changes.')) {
      // This would require storing the original schedule - for now, just clear active scenario
      setActiveScenario(null);
      // In a real implementation, you'd restore from a saved baseline
    }
  };

  // Function to apply optimization suggestions
  const applySuggestion = (suggestion) => {
    const { action } = suggestion;

    if (action.type === 'move') {
      // Find the course to move
      const sourceSemester = semesters[action.fromSemester];
      const courseToMove = sourceSemester.courses.find(c => c.id === action.courseId);

      if (courseToMove) {
        handleCourseMove(courseToMove, action.fromSemester, action.toSemester);

        // Remove this suggestion after applying
        setOptimizationSuggestions(prev =>
          prev.filter(s => s !== suggestion)
        );
      }
    } else if (action.type === 'add') {
      // Find the course to add
      const courseToAdd = availableCourses.find(c => c.id === action.courseId);

      if (courseToAdd) {
        // Set up for adding
        setSelectedCourseToAdd(courseToAdd);

        // Automatically add to suggested semester
        setTimeout(() => {
          handleSemesterClick(action.toSemester);
        }, 100);

        // Remove this suggestion after applying
        setOptimizationSuggestions(prev =>
          prev.filter(s => s !== suggestion)
        );
      }
    }
  };

  const dismissSuggestion = (suggestion) => {
    setOptimizationSuggestions(prev =>
      prev.filter(s => s !== suggestion)
    );
  };

  const handleCourseSelection = (course) => {
    console.log('Course selected:', course.code);
    setSelectedCourseToAdd(course);
  };

  const handleSemesterClick = (targetSemesterId) => {
    // Handle moving existing course
    if (selectedCourseToMove) {
      const { course, sourceSemesterId } = selectedCourseToMove;

      console.log('Moving course from', sourceSemesterId, 'to', targetSemesterId, ':', course.code);

      if (sourceSemesterId === targetSemesterId) {
        alert('Course is already in this semester');
        return;
      }

      handleCourseMove(course, sourceSemesterId, targetSemesterId);
      setSelectedCourseToMove(null);
      return;
    }

    // Handle adding new course from library
    if (selectedCourseToAdd) {
      console.log('Adding course to semester:', selectedCourseToAdd.code, targetSemesterId);

      // Check semester offering restrictions
      if (!isCourseOfferedInSemester(selectedCourseToAdd, targetSemesterId)) {
        const semesterSeason = getSemesterSeason(targetSemesterId);
        const offeredIn = selectedCourseToAdd.semesterOffered || getDefaultSemesterOffering(selectedCourseToAdd.code);
        alert(`Cannot add ${selectedCourseToAdd.code}: This course is not offered in ${semesterSeason}. Available in: ${offeredIn.join(', ')}`);
        return;
      }

      // Check prerequisites
      const prereqCheck = checkPrerequisites(selectedCourseToAdd, targetSemesterId);
      if (!prereqCheck.canAdd) {
        alert(`Cannot add ${selectedCourseToAdd.code}: ${prereqCheck.reason}`);
        return;
      }

      // Check for duplicates
      if (semesters[targetSemesterId].courses.some(c => c.id === selectedCourseToAdd.id || c.code === selectedCourseToAdd.code)) {
        alert(`${selectedCourseToAdd.code} is already planned for this semester`);
        return;
      }

      // Add course to semester
      setSemesters(prev => {
        const updated = { ...prev };

        updated[targetSemesterId] = {
          ...updated[targetSemesterId],
          courses: [...updated[targetSemesterId].courses, { ...selectedCourseToAdd, status: "planned" }]
        };

        return updated;
      });

      // Clear selection after adding
      setSelectedCourseToAdd(null);
      return;
    }

    // No course selected
    alert('Please select a course to add or move first');
  };

  const handleCourseMove = (course, sourceSemesterId, targetSemesterId) => {
    if (sourceSemesterId === targetSemesterId) return;

    // Check semester offering restrictions
    if (!isCourseOfferedInSemester(course, targetSemesterId)) {
      const semesterSeason = getSemesterSeason(targetSemesterId);
      const offeredIn = course.semesterOffered || getDefaultSemesterOffering(course.code);
      alert(`Cannot move ${course.code}: This course is not offered in ${semesterSeason}. Available in: ${offeredIn.join(', ')}`);
      return;
    }

    // Check prerequisites
    const prereqCheck = checkPrerequisites(course, targetSemesterId);
    if (!prereqCheck.canAdd) {
      alert(`Cannot move ${course.code}: ${prereqCheck.reason}`);
      return;
    }

    // Check for duplicates
    if (semesters[targetSemesterId].courses.some(c => c.id === course.id || c.code === course.code)) {
      alert(`${course.code} is already planned for this semester`);
      return;
    }

    setSemesters(prev => {
      const updated = { ...prev };

      // Remove from source
      updated[sourceSemesterId] = {
        ...updated[sourceSemesterId],
        courses: updated[sourceSemesterId].courses.filter(c => c.id !== course.id)
      };

      // Add to target
      updated[targetSemesterId] = {
        ...updated[targetSemesterId],
        courses: [...updated[targetSemesterId].courses, { ...course, status: "planned" }]
      };

      return updated;
    });
  };

  const checkPrerequisites = (course, targetSemesterId) => {
    if (!course.prerequisites || course.prerequisites.length === 0) {
      return { canAdd: true };
    }

    const targetSemesterIndex = semesterList.findIndex(s => s.id === targetSemesterId);

    // Get all courses planned before the target semester
    const previousCourses = [];
    for (let i = 0; i < targetSemesterIndex; i++) {
      const semesterId = semesterList[i].id;
      if (semesters[semesterId]) {
        previousCourses.push(...semesters[semesterId].courses);
      }
    }

    // Check each prerequisite
    for (const prereq of course.prerequisites) {
      const hasPrereq = previousCourses.some(c => c.code === prereq.courseCode);
      if (!hasPrereq) {
        return {
          canAdd: false,
          reason: `Missing prerequisite: ${prereq.courseCode}`
        };
      }
    }

    return { canAdd: true };
  };

  const removeCourse = (semesterId, courseId) => {
    setSemesters(prev => {
      const updated = {
        ...prev,
        [semesterId]: {
          ...prev[semesterId],
          courses: prev[semesterId].courses.filter(c => c.id !== courseId)
        }
      };
      return updated;
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed": return "#28a745";
      case "enrolled": return "#007bff";
      case "planned": return "#6c757d";
      default: return "#6c757d";
    }
  };

  const getSemesterLoadColor = (credits) => {
    if (credits === 0) return "#f8f9fa";
    if (credits < 12) return "#fff3cd";
    if (credits <= 18) return "#d4edda";
    return "#f8d7da";
  };

  const CourseCard = ({ course, semesterId, isSelectable = false, targetSemesterId = null }) => {
    const isSelected = selectedCourseToAdd && selectedCourseToAdd.id === course.id;
    const isSelectedForMove = selectedCourseToMove && selectedCourseToMove.course.id === course.id;

    // Check if course is available for a target semester (used for visual feedback)
    const isAvailableForTarget = targetSemesterId ? isCourseOfferedInSemester(course, targetSemesterId) : true;

    return (
    <div
      onClick={(e) => {
        e.stopPropagation(); // Prevent event bubbling to semester container
        if (isSelectable) {
          handleCourseSelection(course);
        } else {
          setSelectedCourse(course);
          setShowCourseDetails(true);
        }
      }}
      style={{
        backgroundColor: isSelectedForMove ? "#fff3e0" : isSelected ? "#e3f2fd" : "white",
        padding: "0.5rem",
        marginBottom: "0.5rem",
        borderRadius: "4px",
        border: isSelectedForMove ? "2px solid #ff9800" : isSelected ? "2px solid #2196f3" : "1px solid #e9ecef",
        cursor: "pointer",
        boxShadow: isSelectedForMove ? "0 4px 8px rgba(255, 152, 0, 0.3)" : isSelected ? "0 4px 8px rgba(33, 150, 243, 0.3)" : "0 1px 2px rgba(0,0,0,0.1)",
        position: "relative",
        userSelect: "none",
        transition: "all 0.2s ease",
        transform: isSelectedForMove || isSelected ? "scale(1.02)" : "scale(1)"
      }}
    >
      <div style={{
        fontWeight: "600",
        fontSize: "0.9rem",
        color: getStatusColor(course.status),
        marginBottom: "0.25rem"
      }}>
        {course.code}
      </div>
      <div style={{ fontSize: "0.8rem", marginBottom: "0.25rem" }}>
        {course.name}
      </div>
      <div style={{
        fontSize: "0.7rem",
        color: "#666",
        marginBottom: "0.25rem"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>{course.credits} credits</span>
        </div>
        <div style={{ fontSize: "0.65rem", color: "#888", marginTop: "0.25rem" }}>
          {(() => {
            const offerings = course.semesterOffered || getDefaultSemesterOffering(course.code);
            return `Offered: ${offerings.join(', ')}`;
          })()}
        </div>
      </div>
      <div style={{
        fontSize: "0.7rem",
        color: "#666",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}>
        {semesterId && (
          <div style={{ display: "flex", gap: "0.25rem" }}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedCourseToMove({
                  course: course,
                  sourceSemesterId: semesterId
                });
                setSelectedCourseToAdd(null); // Clear any add selection
              }}
              style={{
                background: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "4px",
                padding: "2px 6px",
                fontSize: "10px",
                cursor: "pointer"
              }}
            >
              Move
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                removeCourse(semesterId, course.id);
              }}
              style={{
                background: "#dc3545",
                color: "white",
                border: "none",
                borderRadius: "50%",
                width: "16px",
                height: "16px",
                fontSize: "10px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              ×
            </button>
          </div>
        )}
      </div>
    </div>
    );
  };

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "2rem" }}>
        <div style={{ fontSize: "1.1rem", marginBottom: "1rem" }}>
          Loading multi-semester planner...
        </div>
        <div style={{
          width: "40px",
          height: "40px",
          border: "4px solid #f3f3f3",
          borderTop: "4px solid #007bff",
          borderRadius: "50%",
          animation: "spin 1s linear infinite",
          margin: "0 auto"
        }}></div>
      </div>
    );
  }

  return (
    <div style={{ padding: "1rem" }}>
      {/* Header with Graduation Analysis */}
      <div style={{
        backgroundColor: "white",
        padding: "1.5rem",
        borderRadius: "8px",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
        marginBottom: "1.5rem"
      }}>
        <h2 style={{
          fontSize: "1.5rem",
          fontWeight: "600",
          marginBottom: "1rem",
          color: "#007bff"
        }}>
          Multi-Semester Course Planner
        </h2>

        {graduationAnalysis && (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: "1rem",
            marginBottom: "1rem"
          }}>
            <div style={{ textAlign: "center", padding: "0.75rem", backgroundColor: "#f8f9fa", borderRadius: "4px" }}>
              <div style={{ fontSize: "1.2rem", fontWeight: "bold", color: "#007bff" }}>
                {graduationAnalysis.totalCredits}
              </div>
              <div style={{ fontSize: "0.8rem", color: "#666" }}>Total Credits</div>
            </div>
            <div style={{ textAlign: "center", padding: "0.75rem", backgroundColor: "#f8f9fa", borderRadius: "4px" }}>
              <div style={{ fontSize: "1.2rem", fontWeight: "bold", color: "#28a745" }}>
                {graduationAnalysis.creditsRemaining}
              </div>
              <div style={{ fontSize: "0.8rem", color: "#666" }}>Remaining</div>
            </div>
            <div style={{ textAlign: "center", padding: "0.75rem", backgroundColor: "#f8f9fa", borderRadius: "4px" }}>
              <div style={{ fontSize: "1rem", fontWeight: "bold", color: "#ffc107" }}>
                {graduationAnalysis.projectedGraduation}
              </div>
              <div style={{ fontSize: "0.8rem", color: "#666" }}>Projected Graduation</div>
            </div>
            <div style={{ textAlign: "center", padding: "0.75rem", backgroundColor: "#f8f9fa", borderRadius: "4px" }}>
              <div style={{ fontSize: "1rem", fontWeight: "bold", color: graduationAnalysis.onTrack ? "#28a745" : "#dc3545" }}>
                {graduationAnalysis.onTrack ? "On Track" : "Behind"}
              </div>
              <div style={{ fontSize: "0.8rem", color: "#666" }}>Status</div>
            </div>
          </div>
        )}

        <div className="alert alert-info" style={{ fontSize: "0.9rem" }}>
          📚 <strong>How to use:</strong> Click a course in the Course Library to select it, then click a semester to add it there.
          Use the "Move" button on planned courses to move them between semesters.
          <strong>Semester restrictions apply</strong> - courses can only be added to semesters when they're offered.
          Colors indicate semester load: <strong>Green (12-18 credits)</strong>,
          <strong>Yellow (&lt;12 credits)</strong>, <strong>Red (&gt;18 credits)</strong>
          {selectedCourseToAdd && (
            <div style={{ marginTop: "0.5rem", color: "#28a745", fontWeight: "bold" }}>
              🎯 Selected: {selectedCourseToAdd.code} - Click any semester to add it!
              <button
                onClick={() => setSelectedCourseToAdd(null)}
                style={{
                  marginLeft: "1rem",
                  background: "#6c757d",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  padding: "2px 8px",
                  fontSize: "0.8rem",
                  cursor: "pointer"
                }}
              >
                Cancel
              </button>
            </div>
          )}
          {selectedCourseToMove && (
            <div style={{ marginTop: "0.5rem", color: "#ff9800", fontWeight: "bold" }}>
              📋 Moving: {selectedCourseToMove.course.code} - Click a semester to move it there!
              <button
                onClick={() => setSelectedCourseToMove(null)}
                style={{
                  marginLeft: "1rem",
                  background: "#6c757d",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  padding: "2px 8px",
                  fontSize: "0.8rem",
                  cursor: "pointer"
                }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Optimization Suggestions */}
      {optimizationSuggestions.length > 0 && (
        <div style={{
          backgroundColor: "white",
          padding: "1.5rem",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          marginBottom: "1.5rem",
          border: "1px solid #ffc107"
        }}>
          <h3 style={{
            fontSize: "1.2rem",
            fontWeight: "600",
            marginBottom: "1rem",
            color: "#ff8f00",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem"
          }}>
            💡 Schedule Optimization Suggestions
            <span style={{
              fontSize: "0.8rem",
              fontWeight: "normal",
              backgroundColor: "#fff3e0",
              color: "#e65100",
              padding: "0.25rem 0.5rem",
              borderRadius: "12px"
            }}>
              {optimizationSuggestions.length} suggestion{optimizationSuggestions.length !== 1 ? 's' : ''}
            </span>
          </h3>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            gap: "1rem"
          }}>
            {optimizationSuggestions.map((suggestion, index) => (
              <div
                key={index}
                style={{
                  backgroundColor: suggestion.priority === 'high' ? "#fff3e0" : "#f8f9fa",
                  border: `1px solid ${suggestion.priority === 'high' ? "#ffb74d" : "#dee2e6"}`,
                  borderRadius: "8px",
                  padding: "1rem",
                  position: "relative"
                }}
              >
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: "0.5rem"
                }}>
                  <div style={{
                    fontSize: "0.8rem",
                    fontWeight: "600",
                    color: suggestion.priority === 'high' ? "#e65100" : "#495057",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em"
                  }}>
                    {suggestion.priority} Priority
                  </div>
                  <button
                    onClick={() => dismissSuggestion(suggestion)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#6c757d",
                      cursor: "pointer",
                      fontSize: "1.2rem",
                      lineHeight: "1",
                      padding: "0"
                    }}
                  >
                    ×
                  </button>
                </div>

                <h4 style={{
                  fontSize: "1rem",
                  fontWeight: "600",
                  marginBottom: "0.5rem",
                  color: "#333"
                }}>
                  {suggestion.title}
                </h4>

                <p style={{
                  fontSize: "0.9rem",
                  color: "#666",
                  marginBottom: "1rem",
                  lineHeight: "1.4"
                }}>
                  {suggestion.description}
                </p>

                <div style={{ display: "flex", gap: "0.5rem" }}>
                  {suggestion.action.type !== 'info' && (
                    <button
                      onClick={() => applySuggestion(suggestion)}
                      style={{
                        backgroundColor: suggestion.priority === 'high' ? "#ff8f00" : "#007bff",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        padding: "0.5rem 1rem",
                        fontSize: "0.8rem",
                        fontWeight: "600",
                        cursor: "pointer",
                        transition: "all 0.2s ease"
                      }}
                    >
                      Apply Suggestion
                    </button>
                  )}

                  <button
                    onClick={() => dismissSuggestion(suggestion)}
                    style={{
                      backgroundColor: "transparent",
                      color: "#6c757d",
                      border: "1px solid #dee2e6",
                      borderRadius: "4px",
                      padding: "0.5rem 1rem",
                      fontSize: "0.8rem",
                      cursor: "pointer",
                      transition: "all 0.2s ease"
                    }}
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Validation Results */}
      {(validationResults.errors.length > 0 || validationResults.warnings.length > 0) && (
        <div style={{
          backgroundColor: "white",
          padding: "1.5rem",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          marginBottom: "1.5rem",
          border: validationResults.errors.length > 0 ? "1px solid #dc3545" : "1px solid #ffc107"
        }}>
          <h3 style={{
            fontSize: "1.2rem",
            fontWeight: "600",
            marginBottom: "1rem",
            color: validationResults.errors.length > 0 ? "#dc3545" : "#e65100",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem"
          }}>
            {validationResults.errors.length > 0 ? "🚨" : "⚠️"} Schedule Validation
            <span style={{
              fontSize: "0.8rem",
              fontWeight: "normal",
              backgroundColor: validationResults.errors.length > 0 ? "#f8d7da" : "#fff3e0",
              color: validationResults.errors.length > 0 ? "#721c24" : "#e65100",
              padding: "0.25rem 0.5rem",
              borderRadius: "12px"
            }}>
              {validationResults.errors.length} error{validationResults.errors.length !== 1 ? 's' : ''}, {validationResults.warnings.length} warning{validationResults.warnings.length !== 1 ? 's' : ''}
            </span>
          </h3>

          {/* Errors Section */}
          {validationResults.errors.length > 0 && (
            <div style={{ marginBottom: validationResults.warnings.length > 0 ? "1.5rem" : "0" }}>
              <h4 style={{
                fontSize: "1rem",
                fontWeight: "600",
                color: "#dc3545",
                marginBottom: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem"
              }}>
                🚫 Errors (Must Fix)
              </h4>

              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
                gap: "0.75rem"
              }}>
                {validationResults.errors.map((error, index) => (
                  <div
                    key={index}
                    style={{
                      backgroundColor: "#f8d7da",
                      border: "1px solid #f5c6cb",
                      borderRadius: "6px",
                      padding: "1rem",
                      borderLeft: "4px solid #dc3545"
                    }}
                  >
                    <div style={{
                      fontSize: "0.8rem",
                      fontWeight: "600",
                      color: "#721c24",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      marginBottom: "0.5rem"
                    }}>
                      {error.type.replace('-', ' ')}
                    </div>

                    <div style={{
                      fontSize: "0.9rem",
                      color: "#721c24",
                      marginBottom: "0.5rem",
                      fontWeight: "500"
                    }}>
                      {error.message}
                    </div>

                    {error.suggestion && (
                      <div style={{
                        fontSize: "0.8rem",
                        color: "#856404",
                        backgroundColor: "#fff3cd",
                        padding: "0.5rem",
                        borderRadius: "4px",
                        border: "1px solid #ffeaa7"
                      }}>
                        💡 <strong>Suggestion:</strong> {error.suggestion}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Warnings Section */}
          {validationResults.warnings.length > 0 && (
            <div>
              <h4 style={{
                fontSize: "1rem",
                fontWeight: "600",
                color: "#e65100",
                marginBottom: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem"
              }}>
                ⚠️ Warnings (Recommended)
              </h4>

              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
                gap: "0.75rem"
              }}>
                {validationResults.warnings.map((warning, index) => (
                  <div
                    key={index}
                    style={{
                      backgroundColor: "#fff3e0",
                      border: "1px solid #ffcc02",
                      borderRadius: "6px",
                      padding: "1rem",
                      borderLeft: "4px solid #ff8f00"
                    }}
                  >
                    <div style={{
                      fontSize: "0.8rem",
                      fontWeight: "600",
                      color: "#e65100",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      marginBottom: "0.5rem"
                    }}>
                      {warning.type.replace('-', ' ')}
                    </div>

                    <div style={{
                      fontSize: "0.9rem",
                      color: "#e65100",
                      marginBottom: "0.5rem",
                      fontWeight: "500"
                    }}>
                      {warning.message}
                    </div>

                    {warning.suggestion && (
                      <div style={{
                        fontSize: "0.8rem",
                        color: "#004085",
                        backgroundColor: "#cce5ff",
                        padding: "0.5rem",
                        borderRadius: "4px",
                        border: "1px solid #99d6ff"
                      }}>
                        💡 <strong>Suggestion:</strong> {warning.suggestion}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Conflict Resolution Button */}
          {(validationResults.errors.length > 0 || validationResults.warnings.length > 0) && conflictResolution.hasConflicts && (
            <div style={{
              marginTop: "1rem",
              display: "flex",
              gap: "0.5rem",
              alignItems: "center"
            }}>
              <button
                onClick={() => setShowConflictPanel(!showConflictPanel)}
                className="btn btn-primary"
                style={{
                  backgroundColor: "#28a745",
                  borderColor: "#28a745",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem"
                }}
              >
                🔧 Resolve Conflicts
                <span style={{
                  fontSize: "0.8rem",
                  backgroundColor: "rgba(255,255,255,0.3)",
                  padding: "0.2rem 0.4rem",
                  borderRadius: "10px"
                }}>
                  {conflictResolution.conflicts.length}
                </span>
              </button>

              {conflictResolution.optimizedSequence?.feasible && (
                <button
                  onClick={applyOptimizedSequence}
                  className="btn btn-outline-primary"
                  style={{
                    borderColor: "#007bff",
                    color: "#007bff",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem"
                  }}
                >
                  ⚡ Auto-Optimize
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Conflict Resolution Panel */}
      {showConflictPanel && conflictResolution.hasConflicts && (
        <div style={{
          backgroundColor: "white",
          padding: "1.5rem",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          marginBottom: "1.5rem",
          border: "1px solid #28a745"
        }}>
          <h3 style={{
            fontSize: "1.2rem",
            fontWeight: "600",
            marginBottom: "1.5rem",
            color: "#28a745",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem"
          }}>
            🔧 Schedule Conflict Resolution
            <span style={{
              fontSize: "0.8rem",
              fontWeight: "normal",
              backgroundColor: "#d4edda",
              color: "#155724",
              padding: "0.25rem 0.5rem",
              borderRadius: "12px"
            }}>
              {conflictResolution.conflicts.length} conflicts detected
            </span>
          </h3>

          {/* Detected Conflicts */}
          <div style={{ marginBottom: "2rem" }}>
            <h4 style={{
              fontSize: "1rem",
              fontWeight: "600",
              color: "#dc3545",
              marginBottom: "1rem",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem"
            }}>
              🚨 Detected Conflicts
            </h4>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))",
              gap: "1rem"
            }}>
              {conflictResolution.conflicts.map((conflict, index) => (
                <div key={index} style={{
                  padding: "1rem",
                  border: "1px solid #dc3545",
                  borderRadius: "8px",
                  backgroundColor: "#f8f9fa"
                }}>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    marginBottom: "0.5rem"
                  }}>
                    <span style={{
                      fontSize: "0.7rem",
                      padding: "0.2rem 0.5rem",
                      borderRadius: "12px",
                      fontWeight: "600",
                      textTransform: "uppercase",
                      backgroundColor: conflict.severity === 'high' ? '#dc3545' :
                                      conflict.severity === 'medium' ? '#ffc107' : '#28a745',
                      color: conflict.severity === 'high' ? 'white' :
                             conflict.severity === 'medium' ? '#212529' : 'white'
                    }}>
                      {conflict.severity}
                    </span>
                    <span style={{
                      fontSize: "0.7rem",
                      padding: "0.2rem 0.5rem",
                      borderRadius: "12px",
                      backgroundColor: "#e9ecef",
                      color: "#495057",
                      textTransform: "capitalize"
                    }}>
                      {conflict.type.replace('-', ' ')}
                    </span>
                  </div>

                  <div style={{
                    fontSize: "0.9rem",
                    fontWeight: "600",
                    marginBottom: "0.5rem",
                    color: "#495057"
                  }}>
                    {conflict.description}
                  </div>

                  <div style={{
                    fontSize: "0.8rem",
                    color: "#6c757d",
                    marginBottom: "0.5rem"
                  }}>
                    Issue: {conflict.issue}
                  </div>

                  <div style={{
                    fontSize: "0.8rem",
                    color: "#28a745",
                    fontWeight: "500"
                  }}>
                    💡 {conflict.resolution}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Resolution Suggestions */}
          {conflictResolution.suggestions.length > 0 && (
            <div style={{ marginBottom: "2rem" }}>
              <h4 style={{
                fontSize: "1rem",
                fontWeight: "600",
                color: "#28a745",
                marginBottom: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem"
              }}>
                💡 Suggested Solutions
              </h4>

              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
                gap: "1rem"
              }}>
                {conflictResolution.suggestions.slice(0, 6).map((suggestion, index) => (
                  <div key={index} style={{
                    padding: "1rem",
                    border: "1px solid #28a745",
                    borderRadius: "8px",
                    backgroundColor: "#f8f9fa",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.5rem"
                  }}>
                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: "0.5rem"
                    }}>
                      <span style={{
                        fontSize: "0.7rem",
                        padding: "0.2rem 0.5rem",
                        borderRadius: "12px",
                        fontWeight: "600",
                        textTransform: "uppercase",
                        backgroundColor: suggestion.priority === 'high' ? '#28a745' :
                                        suggestion.priority === 'medium' ? '#ffc107' : '#6c757d',
                        color: suggestion.priority === 'high' ? 'white' :
                               suggestion.priority === 'medium' ? '#212529' : 'white'
                      }}>
                        {suggestion.priority}
                      </span>

                      <button
                        onClick={() => applyConflictSuggestion(suggestion)}
                        style={{
                          fontSize: "0.7rem",
                          padding: "0.3rem 0.6rem",
                          border: "1px solid #28a745",
                          borderRadius: "16px",
                          backgroundColor: "#28a745",
                          color: "white",
                          cursor: "pointer",
                          fontWeight: "500"
                        }}
                      >
                        Apply Fix
                      </button>
                    </div>

                    <div style={{
                      fontSize: "0.9rem",
                      fontWeight: "600",
                      color: "#495057",
                      marginBottom: "0.3rem"
                    }}>
                      {suggestion.title}
                    </div>

                    <div style={{
                      fontSize: "0.8rem",
                      color: "#6c757d",
                      marginBottom: "0.3rem"
                    }}>
                      {suggestion.description}
                    </div>

                    <div style={{
                      fontSize: "0.8rem",
                      color: "#28a745",
                      fontWeight: "500"
                    }}>
                      Impact: {suggestion.impact}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Optimized Sequence Preview */}
          {conflictResolution.optimizedSequence?.feasible && (
            <div>
              <h4 style={{
                fontSize: "1rem",
                fontWeight: "600",
                color: "#007bff",
                marginBottom: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem"
              }}>
                ⚡ Automated Optimization Available
              </h4>

              <div style={{
                padding: "1rem",
                border: "1px solid #007bff",
                borderRadius: "8px",
                backgroundColor: "#f8f9fa"
              }}>
                <div style={{
                  display: "flex",
                  gap: "2rem",
                  marginBottom: "1rem"
                }}>
                  <div>
                    <span style={{ fontSize: "0.8rem", color: "#6c757d" }}>Conflicts Reduced:</span>
                    <div style={{ fontSize: "1.2rem", fontWeight: "600", color: "#28a745" }}>
                      -{conflictResolution.optimizedSequence.improvements.conflictsReduced}
                    </div>
                  </div>

                  <div>
                    <span style={{ fontSize: "0.8rem", color: "#6c757d" }}>Better Sequencing:</span>
                    <div style={{ fontSize: "1.2rem", fontWeight: "600", color: conflictResolution.optimizedSequence.improvements.betterSequencing ? "#28a745" : "#6c757d" }}>
                      {conflictResolution.optimizedSequence.improvements.betterSequencing ? "✓" : "✗"}
                    </div>
                  </div>

                  <div>
                    <span style={{ fontSize: "0.8rem", color: "#6c757d" }}>Balanced Load:</span>
                    <div style={{ fontSize: "1.2rem", fontWeight: "600", color: conflictResolution.optimizedSequence.improvements.balancedLoad ? "#28a745" : "#6c757d" }}>
                      {conflictResolution.optimizedSequence.improvements.balancedLoad ? "✓" : "✗"}
                    </div>
                  </div>
                </div>

                <button
                  onClick={applyOptimizedSequence}
                  style={{
                    padding: "0.5rem 1rem",
                    border: "1px solid #007bff",
                    borderRadius: "6px",
                    backgroundColor: "#007bff",
                    color: "white",
                    cursor: "pointer",
                    fontWeight: "500",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem"
                  }}
                >
                  ⚡ Apply Automatic Optimization
                </button>
              </div>
            </div>
          )}

          {/* Close Button */}
          <div style={{
            marginTop: "1.5rem",
            display: "flex",
            justifyContent: "flex-end"
          }}>
            <button
              onClick={() => setShowConflictPanel(false)}
              className="btn btn-secondary"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Proactive Recommendations System */}
      {(proactiveRecommendations.goalBasedSuggestions.length > 0 ||
        proactiveRecommendations.semesterPlanning.length > 0 ||
        proactiveRecommendations.careerPathAlignment.length > 0) && (
        <div style={{
          backgroundColor: "white",
          padding: "1.5rem",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          marginBottom: "1.5rem",
          border: "1px solid #007bff"
        }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "1.5rem"
          }}>
            <h3 style={{
              fontSize: "1.2rem",
              fontWeight: "600",
              color: "#007bff",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              margin: "0"
            }}>
              🎯 Smart Course Recommendations
              <span style={{
                fontSize: "0.8rem",
                fontWeight: "normal",
                backgroundColor: "#e3f2fd",
                color: "#1976d2",
                padding: "0.25rem 0.5rem",
                borderRadius: "12px"
              }}>
                AI-Powered
              </span>
            </h3>

            <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <button
                onClick={() => setShowRecommendationPanel(!showRecommendationPanel)}
                className="btn btn-primary"
                style={{
                  backgroundColor: "#007bff",
                  borderColor: "#007bff",
                  fontSize: "0.9rem",
                  padding: "0.5rem 1rem"
                }}
              >
                {showRecommendationPanel ? "Hide Details" : "View All Recommendations"}
              </button>

              <button
                onClick={resetRecommendations}
                className="btn btn-outline-primary"
                style={{
                  borderColor: "#007bff",
                  color: "#007bff",
                  fontSize: "0.9rem",
                  padding: "0.5rem 1rem"
                }}
              >
                🔄 Refresh
              </button>

              <button
                className="coop-button"
                onClick={() => setShowCoopDashboard(true)}
                style={{
                  backgroundColor: "#6f42c1",
                  borderColor: "#6f42c1",
                  color: "white",
                  border: "none",
                  fontSize: "0.9rem",
                  padding: "0.5rem 1rem",
                  borderRadius: "4px",
                  cursor: "pointer"
                }}
              >
                💼 Co-op Requests
              </button>
            </div>
          </div>

          {/* Quick Overview */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "1rem",
            marginBottom: "1.5rem"
          }}>
            {proactiveRecommendations.goalBasedSuggestions.length > 0 && (
              <div style={{
                padding: "1rem",
                border: "1px solid #28a745",
                borderRadius: "8px",
                backgroundColor: "#f8f9fa"
              }}>
                <h4 style={{
                  fontSize: "0.9rem",
                  fontWeight: "600",
                  color: "#28a745",
                  marginBottom: "0.5rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem"
                }}>
                  🎯 Goal-Based Suggestions
                </h4>
                <div style={{ fontSize: "0.8rem", color: "#6c757d" }}>
                  {proactiveRecommendations.goalBasedSuggestions.length} personalized recommendations
                </div>
                <div style={{ fontSize: "0.8rem", color: "#28a745", fontWeight: "500", marginTop: "0.3rem" }}>
                  Top: {proactiveRecommendations.goalBasedSuggestions[0]?.title}
                </div>
              </div>
            )}

            {proactiveRecommendations.semesterPlanning.length > 0 && (
              <div style={{
                padding: "1rem",
                border: "1px solid #ffc107",
                borderRadius: "8px",
                backgroundColor: "#f8f9fa"
              }}>
                <h4 style={{
                  fontSize: "0.9rem",
                  fontWeight: "600",
                  color: "#e65100",
                  marginBottom: "0.5rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem"
                }}>
                  📅 Semester Optimization
                </h4>
                <div style={{ fontSize: "0.8rem", color: "#6c757d" }}>
                  {proactiveRecommendations.semesterPlanning.length} semester improvements available
                </div>
                <div style={{ fontSize: "0.8rem", color: "#e65100", fontWeight: "500", marginTop: "0.3rem" }}>
                  Next: {proactiveRecommendations.semesterPlanning[0]?.title}
                </div>
              </div>
            )}

            {proactiveRecommendations.careerPathAlignment.length > 0 && (
              <div style={{
                padding: "1rem",
                border: "1px solid #6f42c1",
                borderRadius: "8px",
                backgroundColor: "#f8f9fa"
              }}>
                <h4 style={{
                  fontSize: "0.9rem",
                  fontWeight: "600",
                  color: "#6f42c1",
                  marginBottom: "0.5rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem"
                }}>
                  🚀 Career Path Alignment
                </h4>
                <div style={{ fontSize: "0.8rem", color: "#6c757d" }}>
                  {proactiveRecommendations.careerPathAlignment.length} career-focused suggestions
                </div>
                <div style={{ fontSize: "0.8rem", color: "#6f42c1", fontWeight: "500", marginTop: "0.3rem" }}>
                  Path: {studentGoals.careerPath}
                </div>
              </div>
            )}
          </div>

          {/* Student Goals Configuration */}
          <div style={{
            padding: "1rem",
            border: "1px solid #e9ecef",
            borderRadius: "8px",
            backgroundColor: "#f8f9fa",
            marginBottom: "1rem"
          }}>
            <h4 style={{
              fontSize: "1rem",
              fontWeight: "600",
              color: "#495057",
              marginBottom: "1rem",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem"
            }}>
              ⚙️ Your Academic Goals & Preferences
            </h4>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "1rem"
            }}>
              <div>
                <label style={{ fontSize: "0.8rem", fontWeight: "500", color: "#495057", marginBottom: "0.3rem", display: "block" }}>
                  Graduation Timeline
                </label>
                <select
                  value={studentGoals.graduationTimeline}
                  onChange={(e) => updateStudentGoals({ graduationTimeline: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "0.4rem",
                    border: "1px solid #ced4da",
                    borderRadius: "4px",
                    fontSize: "0.8rem"
                  }}
                >
                  <option value="accelerated">Accelerated (3-3.5 years)</option>
                  <option value="standard">Standard (4 years)</option>
                  <option value="extended">Extended (4.5+ years)</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: "0.8rem", fontWeight: "500", color: "#495057", marginBottom: "0.3rem", display: "block" }}>
                  Career Path
                </label>
                <select
                  value={studentGoals.careerPath}
                  onChange={(e) => updateStudentGoals({ careerPath: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "0.4rem",
                    border: "1px solid #ced4da",
                    borderRadius: "4px",
                    fontSize: "0.8rem"
                  }}
                >
                  <option value="general">General CS</option>
                  <option value="industry">Industry/Software Dev</option>
                  <option value="research">Research/Graduate School</option>
                  <option value="entrepreneurship">Entrepreneurship</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: "0.8rem", fontWeight: "500", color: "#495057", marginBottom: "0.3rem", display: "block" }}>
                  Preferred Course Load
                </label>
                <select
                  value={studentGoals.courseLoad}
                  onChange={(e) => updateStudentGoals({ courseLoad: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "0.4rem",
                    border: "1px solid #ced4da",
                    borderRadius: "4px",
                    fontSize: "0.8rem"
                  }}
                >
                  <option value="light">Light (12 credits/sem)</option>
                  <option value="balanced">Balanced (15 credits/sem)</option>
                  <option value="intensive">Intensive (18 credits/sem)</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: "0.8rem", fontWeight: "500", color: "#495057", marginBottom: "0.3rem", display: "block" }}>
                  Co-op Plans
                </label>
                <select
                  value={studentGoals.coopPlans.toString()}
                  onChange={(e) => updateStudentGoals({ coopPlans: e.target.value === 'true' })}
                  style={{
                    width: "100%",
                    padding: "0.4rem",
                    border: "1px solid #ced4da",
                    borderRadius: "4px",
                    fontSize: "0.8rem"
                  }}
                >
                  <option value="false">No Co-op Planned</option>
                  <option value="true">Planning Co-op</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Recommendation Panel */}
      {showRecommendationPanel && (
        <div style={{
          backgroundColor: "white",
          padding: "1.5rem",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          marginBottom: "1.5rem",
          border: "1px solid #007bff"
        }}>
          <h3 style={{
            fontSize: "1.2rem",
            fontWeight: "600",
            marginBottom: "1.5rem",
            color: "#007bff",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem"
          }}>
            🎯 Detailed Recommendations
          </h3>

          {/* Goal-Based Suggestions */}
          {proactiveRecommendations.goalBasedSuggestions.length > 0 && (
            <div style={{ marginBottom: "2rem" }}>
              <h4 style={{
                fontSize: "1rem",
                fontWeight: "600",
                color: "#28a745",
                marginBottom: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem"
              }}>
                🎯 Goal-Based Course Suggestions
              </h4>

              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))",
                gap: "1rem"
              }}>
                {proactiveRecommendations.goalBasedSuggestions.slice(0, 6).map((suggestion, index) => (
                  <div key={index} style={{
                    padding: "1rem",
                    border: "1px solid #28a745",
                    borderRadius: "8px",
                    backgroundColor: "#f8f9fa",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.5rem"
                  }}>
                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: "0.5rem"
                    }}>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <span style={{
                          fontSize: "0.7rem",
                          padding: "0.2rem 0.5rem",
                          borderRadius: "12px",
                          fontWeight: "600",
                          textTransform: "uppercase",
                          backgroundColor: suggestion.priority === 'high' ? '#28a745' :
                                          suggestion.priority === 'medium' ? '#ffc107' : '#6c757d',
                          color: suggestion.priority === 'high' ? 'white' :
                                 suggestion.priority === 'medium' ? '#212529' : 'white'
                        }}>
                          {suggestion.priority}
                        </span>

                        <span style={{
                          fontSize: "0.7rem",
                          padding: "0.2rem 0.5rem",
                          borderRadius: "12px",
                          backgroundColor: "#e9ecef",
                          color: "#495057"
                        }}>
                          {Math.round(suggestion.confidence * 100)}% confident
                        </span>
                      </div>

                      {suggestion.course && (
                        <button
                          onClick={() => applyRecommendation(suggestion)}
                          style={{
                            fontSize: "0.7rem",
                            padding: "0.3rem 0.6rem",
                            border: "1px solid #28a745",
                            borderRadius: "16px",
                            backgroundColor: "#28a745",
                            color: "white",
                            cursor: "pointer",
                            fontWeight: "500"
                          }}
                        >
                          Add Course
                        </button>
                      )}
                    </div>

                    <div style={{
                      fontSize: "0.9rem",
                      fontWeight: "600",
                      color: "#495057",
                      marginBottom: "0.3rem"
                    }}>
                      {suggestion.title}
                    </div>

                    <div style={{
                      fontSize: "0.8rem",
                      color: "#6c757d",
                      marginBottom: "0.3rem"
                    }}>
                      {suggestion.description}
                    </div>

                    <div style={{
                      fontSize: "0.8rem",
                      color: "#28a745",
                      fontWeight: "500",
                      marginBottom: "0.3rem"
                    }}>
                      💡 {suggestion.reasoning}
                    </div>

                    <div style={{
                      fontSize: "0.8rem",
                      color: "#007bff",
                      fontWeight: "500"
                    }}>
                      Impact: {suggestion.impact}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Semester Planning Suggestions */}
          {proactiveRecommendations.semesterPlanning.length > 0 && (
            <div style={{ marginBottom: "2rem" }}>
              <h4 style={{
                fontSize: "1rem",
                fontWeight: "600",
                color: "#e65100",
                marginBottom: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem"
              }}>
                📅 Intelligent Semester Planning
              </h4>

              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
                gap: "1rem"
              }}>
                {proactiveRecommendations.semesterPlanning.map((plan, index) => (
                  <div key={index} style={{
                    padding: "1rem",
                    border: "1px solid #ffc107",
                    borderRadius: "8px",
                    backgroundColor: "#f8f9fa",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.5rem"
                  }}>
                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: "0.5rem"
                    }}>
                      <span style={{
                        fontSize: "0.7rem",
                        padding: "0.2rem 0.5rem",
                        borderRadius: "12px",
                        fontWeight: "600",
                        textTransform: "uppercase",
                        backgroundColor: plan.priority === 'high' ? '#28a745' :
                                        plan.priority === 'medium' ? '#ffc107' : '#6c757d',
                        color: plan.priority === 'high' ? 'white' :
                               plan.priority === 'medium' ? '#212529' : 'white'
                      }}>
                        {plan.priority}
                      </span>

                      <button
                        onClick={() => applyRecommendation(plan)}
                        style={{
                          fontSize: "0.7rem",
                          padding: "0.3rem 0.6rem",
                          border: "1px solid #ffc107",
                          borderRadius: "16px",
                          backgroundColor: "#ffc107",
                          color: "#212529",
                          cursor: "pointer",
                          fontWeight: "500"
                        }}
                      >
                        Apply
                      </button>
                    </div>

                    <div style={{
                      fontSize: "0.9rem",
                      fontWeight: "600",
                      color: "#495057",
                      marginBottom: "0.3rem"
                    }}>
                      {plan.title}
                    </div>

                    <div style={{
                      fontSize: "0.8rem",
                      color: "#6c757d",
                      marginBottom: "0.3rem"
                    }}>
                      {plan.description}
                    </div>

                    <div style={{
                      fontSize: "0.8rem",
                      color: "#e65100",
                      fontWeight: "500"
                    }}>
                      📊 {plan.impact}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Career Path Alignment */}
          {proactiveRecommendations.careerPathAlignment.length > 0 && (
            <div style={{ marginBottom: "2rem" }}>
              <h4 style={{
                fontSize: "1rem",
                fontWeight: "600",
                color: "#6f42c1",
                marginBottom: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem"
              }}>
                🚀 Career Path Alignment
              </h4>

              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))",
                gap: "1rem"
              }}>
                {proactiveRecommendations.careerPathAlignment.map((recommendation, index) => (
                  <div key={index} style={{
                    padding: "1rem",
                    border: "1px solid #6f42c1",
                    borderRadius: "8px",
                    backgroundColor: "#f8f9fa",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.5rem"
                  }}>
                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: "0.5rem"
                    }}>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <span style={{
                          fontSize: "0.7rem",
                          padding: "0.2rem 0.5rem",
                          borderRadius: "12px",
                          fontWeight: "600",
                          textTransform: "uppercase",
                          backgroundColor: recommendation.priority === 'high' ? '#6f42c1' :
                                          recommendation.priority === 'medium' ? '#ffc107' : '#6c757d',
                          color: recommendation.priority === 'high' ? 'white' :
                                 recommendation.priority === 'medium' ? '#212529' : 'white'
                        }}>
                          {recommendation.priority}
                        </span>

                        <span style={{
                          fontSize: "0.7rem",
                          padding: "0.2rem 0.5rem",
                          borderRadius: "12px",
                          backgroundColor: "#e9ecef",
                          color: "#495057",
                          textTransform: "capitalize"
                        }}>
                          {recommendation.careerPath}
                        </span>
                      </div>

                      {recommendation.course && (
                        <button
                          onClick={() => applyRecommendation(recommendation)}
                          style={{
                            fontSize: "0.7rem",
                            padding: "0.3rem 0.6rem",
                            border: "1px solid #6f42c1",
                            borderRadius: "16px",
                            backgroundColor: "#6f42c1",
                            color: "white",
                            cursor: "pointer",
                            fontWeight: "500"
                          }}
                        >
                          Add Course
                        </button>
                      )}
                    </div>

                    <div style={{
                      fontSize: "0.9rem",
                      fontWeight: "600",
                      color: "#495057",
                      marginBottom: "0.3rem"
                    }}>
                      {recommendation.title}
                    </div>

                    <div style={{
                      fontSize: "0.8rem",
                      color: "#6c757d",
                      marginBottom: "0.3rem"
                    }}>
                      {recommendation.description}
                    </div>

                    <div style={{
                      fontSize: "0.8rem",
                      color: "#6f42c1",
                      fontWeight: "500"
                    }}>
                      🎯 {recommendation.impact}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Close Button */}
          <div style={{
            display: "flex",
            justifyContent: "flex-end",
            marginTop: "1.5rem"
          }}>
            <button
              onClick={() => setShowRecommendationPanel(false)}
              className="btn btn-secondary"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Graduation Timeline Visualization */}
      {timelineData.semesterBreakdown.length > 0 && (
        <div style={{
          backgroundColor: "white",
          padding: "1.5rem",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          marginBottom: "1.5rem",
          border: "1px solid #e9ecef"
        }}>
          <h3 style={{
            fontSize: "1.2rem",
            fontWeight: "600",
            marginBottom: "1.5rem",
            color: "#333",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem"
          }}>
            📊 Graduation Timeline & Progress
          </h3>

          {/* Overall Progress Bar */}
          <div style={{ marginBottom: "2rem" }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "0.5rem"
            }}>
              <h4 style={{ fontSize: "1rem", fontWeight: "600", color: "#333", margin: 0 }}>
                Overall Progress
              </h4>
              <span style={{
                fontSize: "1rem",
                fontWeight: "600",
                color: timelineData.projectedGraduation?.onTrack ? "#28a745" : "#dc3545"
              }}>
                {timelineData.overallProgress.toFixed(1)}% Complete
              </span>
            </div>

            <div style={{
              width: "100%",
              height: "24px",
              backgroundColor: "#e9ecef",
              borderRadius: "12px",
              overflow: "hidden",
              position: "relative"
            }}>
              <div style={{
                width: `${timelineData.overallProgress}%`,
                height: "100%",
                background: `linear-gradient(90deg, ${timelineData.overallProgress < 50 ? '#ffc107' : timelineData.overallProgress < 80 ? '#007bff' : '#28a745'} 0%, ${timelineData.overallProgress < 50 ? '#ffb300' : timelineData.overallProgress < 80 ? '#0056b3' : '#1e7e34'} 100%)`,
                transition: "all 0.3s ease",
                borderRadius: "12px"
              }} />

              {/* Progress markers */}
              {[25, 50, 75].map(marker => (
                <div
                  key={marker}
                  style={{
                    position: "absolute",
                    left: `${marker}%`,
                    top: "0",
                    bottom: "0",
                    width: "2px",
                    backgroundColor: "rgba(255,255,255,0.5)"
                  }}
                />
              ))}
            </div>

            {timelineData.projectedGraduation && (
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: "0.5rem",
                fontSize: "0.9rem",
                color: "#666"
              }}>
                <span>
                  💳 {timelineData.projectedGraduation.creditsCompleted} credits completed
                </span>
                <span>
                  🎓 Projected graduation: <strong style={{
                    color: timelineData.projectedGraduation.onTrack ? "#28a745" : "#dc3545"
                  }}>
                    {timelineData.projectedGraduation.estimatedDate}
                  </strong>
                </span>
                <span>
                  📋 {timelineData.projectedGraduation.creditsRemaining} credits remaining
                </span>
              </div>
            )}
          </div>

          {/* Program Progress */}
          <div style={{ marginBottom: "2rem" }}>
            <h4 style={{ fontSize: "1rem", fontWeight: "600", color: "#333", marginBottom: "1rem" }}>
              Program Requirements
            </h4>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: "1rem"
            }}>
              {Object.entries(timelineData.programProgress).map(([program, data]) => (
                <div
                  key={program}
                  style={{
                    padding: "1rem",
                    backgroundColor: "#f8f9fa",
                    borderRadius: "8px",
                    border: "1px solid #e9ecef"
                  }}
                >
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "0.5rem"
                  }}>
                    <span style={{ fontWeight: "600", color: "#333" }}>{program}</span>
                    <span style={{
                      fontSize: "0.8rem",
                      fontWeight: "600",
                      color: data.percentage >= 100 ? "#28a745" : "#666"
                    }}>
                      {data.percentage.toFixed(0)}%
                    </span>
                  </div>

                  <div style={{
                    width: "100%",
                    height: "8px",
                    backgroundColor: "#e9ecef",
                    borderRadius: "4px",
                    overflow: "hidden",
                    marginBottom: "0.5rem"
                  }}>
                    <div style={{
                      width: `${data.percentage}%`,
                      height: "100%",
                      backgroundColor: data.color,
                      transition: "all 0.3s ease"
                    }} />
                  </div>

                  <div style={{
                    fontSize: "0.8rem",
                    color: "#666",
                    display: "flex",
                    justifyContent: "space-between"
                  }}>
                    <span>{data.completed}/{data.required} credits</span>
                    <span>{data.remaining} remaining</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Semester Timeline */}
          <div style={{ marginBottom: "2rem" }}>
            <h4 style={{ fontSize: "1rem", fontWeight: "600", color: "#333", marginBottom: "1rem" }}>
              Semester Timeline
            </h4>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: "0.5rem"
            }}>
              {timelineData.semesterBreakdown.map((semester, index) => {
                const getStatusColor = () => {
                  switch (semester.status) {
                    case 'completed': return '#28a745';
                    case 'current': return '#007bff';
                    case 'planned': return '#6c757d';
                    default: return '#e9ecef';
                  }
                };

                const getStatusIcon = () => {
                  switch (semester.status) {
                    case 'completed': return '✅';
                    case 'current': return '📚';
                    case 'planned': return '📝';
                    default: return '⭕';
                  }
                };

                return (
                  <div
                    key={semester.id}
                    style={{
                      padding: "0.75rem",
                      backgroundColor: semester.status === 'future' ? "#f8f9fa" : "white",
                      border: `2px solid ${getStatusColor()}`,
                      borderRadius: "8px",
                      textAlign: "center",
                      position: "relative",
                      opacity: semester.status === 'future' ? 0.6 : 1
                    }}
                  >
                    {semester.isGraduationSemester && (
                      <div style={{
                        position: "absolute",
                        top: "-8px",
                        right: "-8px",
                        backgroundColor: "#ffc107",
                        borderRadius: "50%",
                        width: "24px",
                        height: "24px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "0.8rem"
                      }}>
                        🎓
                      </div>
                    )}

                    <div style={{
                      fontSize: "0.8rem",
                      fontWeight: "600",
                      color: "#333",
                      marginBottom: "0.25rem"
                    }}>
                      {semester.season} {semester.year}
                    </div>

                    <div style={{
                      fontSize: "1.2rem",
                      marginBottom: "0.25rem"
                    }}>
                      {getStatusIcon()}
                    </div>

                    <div style={{
                      fontSize: "0.7rem",
                      color: "#666",
                      marginBottom: "0.5rem"
                    }}>
                      {semester.credits} credits
                    </div>

                    {semester.credits > 0 && (
                      <div style={{
                        width: "100%",
                        height: "4px",
                        backgroundColor: "#e9ecef",
                        borderRadius: "2px",
                        overflow: "hidden"
                      }}>
                        <div style={{
                          width: `${(semester.credits / 18) * 100}%`,
                          height: "100%",
                          backgroundColor: getStatusColor(),
                          borderRadius: "2px"
                        }} />
                      </div>
                    )}

                    <div style={{
                      fontSize: "0.6rem",
                      color: "#666",
                      marginTop: "0.25rem"
                    }}>
                      {semester.cumulativeCredits} total
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Milestones */}
          <div>
            <h4 style={{ fontSize: "1rem", fontWeight: "600", color: "#333", marginBottom: "1rem" }}>
              Academic Milestones
            </h4>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "0.75rem"
            }}>
              {timelineData.milestones.map((milestone) => (
                <div
                  key={milestone.id}
                  style={{
                    padding: "0.75rem",
                    backgroundColor: milestone.achieved ? "#d4edda" : "#f8f9fa",
                    border: `1px solid ${milestone.achieved ? "#c3e6cb" : "#e9ecef"}`,
                    borderRadius: "6px",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem"
                  }}
                >
                  <div style={{ fontSize: "1.2rem" }}>{milestone.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: "0.8rem",
                      fontWeight: "600",
                      color: "#333",
                      marginBottom: "0.25rem"
                    }}>
                      {milestone.title}
                    </div>
                    <div style={{
                      fontSize: "0.7rem",
                      color: "#666"
                    }}>
                      {milestone.description}
                    </div>
                  </div>
                  {milestone.color && (
                    <div style={{
                      width: "12px",
                      height: "12px",
                      backgroundColor: milestone.color,
                      borderRadius: "50%"
                    }} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* What-If Scenario Analysis */}
      {whatIfScenarios.length > 0 && (
        <div style={{
          backgroundColor: "white",
          padding: "1.5rem",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          marginBottom: "1.5rem",
          border: "1px solid #e9ecef"
        }}>
          <h3 style={{
            fontSize: "1.2rem",
            fontWeight: "600",
            marginBottom: "1rem",
            color: "#333",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem"
          }}>
            🔮 What-If Scenario Analysis
            <span style={{
              fontSize: "0.8rem",
              fontWeight: "normal",
              backgroundColor: "#e3f2fd",
              color: "#1976d2",
              padding: "0.25rem 0.5rem",
              borderRadius: "12px"
            }}>
              {whatIfScenarios.length} scenarios
            </span>
          </h3>

          <div style={{
            fontSize: "0.9rem",
            color: "#666",
            marginBottom: "1.5rem",
            padding: "1rem",
            backgroundColor: "#f8f9fa",
            borderRadius: "6px",
            border: "1px solid #e9ecef"
          }}>
            💡 <strong>Explore different approaches:</strong> Compare how different course loads, summer courses, and co-op experiences affect your graduation timeline. Each scenario shows projected graduation dates and feasibility scores.
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
            gap: "1rem"
          }}>
            {whatIfScenarios.map((scenario) => {
              const comparison = scenario.comparison;
              const isRecommended = scenario.feasibilityScore > 7;
              const isChallenging = scenario.feasibilityScore < 5;

              return (
                <div
                  key={scenario.id}
                  style={{
                    border: `2px solid ${isRecommended ? "#28a745" : isChallenging ? "#dc3545" : "#6c757d"}`,
                    borderRadius: "8px",
                    padding: "1rem",
                    backgroundColor: isRecommended ? "#f8fff9" : isChallenging ? "#fff8f8" : "#f8f9fa",
                    position: "relative",
                    transition: "all 0.2s ease"
                  }}
                >
                  {/* Scenario Header */}
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: "1rem"
                  }}>
                    <div>
                      <h4 style={{
                        fontSize: "1rem",
                        fontWeight: "600",
                        color: "#333",
                        marginBottom: "0.25rem"
                      }}>
                        {scenario.name}
                      </h4>
                      <div style={{
                        fontSize: "0.8rem",
                        color: "#666"
                      }}>
                        Feasibility Score: {scenario.feasibilityScore}/10
                      </div>
                    </div>

                    <div style={{
                      backgroundColor: isRecommended ? "#28a745" : isChallenging ? "#dc3545" : "#6c757d",
                      color: "white",
                      padding: "0.25rem 0.5rem",
                      borderRadius: "12px",
                      fontSize: "0.7rem",
                      fontWeight: "600",
                      textTransform: "uppercase"
                    }}>
                      {isRecommended ? "Recommended" : isChallenging ? "Challenging" : "Moderate"}
                    </div>
                  </div>

                  {/* Graduation Timeline Comparison */}
                  <div style={{
                    marginBottom: "1rem",
                    padding: "0.75rem",
                    backgroundColor: "white",
                    borderRadius: "6px",
                    border: "1px solid #e9ecef"
                  }}>
                    <div style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "0.5rem"
                    }}>
                      <span style={{ fontSize: "0.8rem", fontWeight: "600", color: "#333" }}>
                        Projected Graduation
                      </span>
                      <span style={{
                        fontSize: "0.9rem",
                        fontWeight: "600",
                        color: (comparison.graduationChange || 0) === 0 ? "#333" :
                               (comparison.graduationChange || 0) > 0 ? "#dc3545" : "#28a745"
                      }}>
                        {scenario.projectedGraduation}
                      </span>
                    </div>

                    {(comparison.graduationChange || 0) !== 0 && (
                      <div style={{
                        fontSize: "0.8rem",
                        color: (comparison.graduationChange || 0) > 0 ? "#dc3545" : "#28a745",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.25rem"
                      }}>
                        {(comparison.graduationChange || 0) > 0 ? "⬆️" : "⬇️"}
                        {Math.abs(comparison.graduationChange || 0)} semester{Math.abs(comparison.graduationChange || 0) !== 1 ? 's' : ''} {(comparison.graduationChange || 0) > 0 ? 'later' : 'earlier'}
                      </div>
                    )}
                  </div>

                  {/* Key Changes */}
                  <div style={{ marginBottom: "1rem" }}>
                    <div style={{
                      fontSize: "0.8rem",
                      fontWeight: "600",
                      color: "#333",
                      marginBottom: "0.5rem"
                    }}>
                      Key Changes:
                    </div>
                    <div style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "0.5rem",
                      fontSize: "0.8rem"
                    }}>
                      <div>
                        <span style={{ color: "#666" }}>Credits/Semester:</span>
                        <span style={{ fontWeight: "600", marginLeft: "0.25rem" }}>
                          {(comparison.avgCreditsChange || 0) > 0 ? '+' : ''}{(comparison.avgCreditsChange || 0).toFixed(1)}
                        </span>
                      </div>
                      <div>
                        <span style={{ color: "#666" }}>Total Semesters:</span>
                        <span style={{ fontWeight: "600", marginLeft: "0.25rem" }}>
                          {(comparison.semesterCountChange || 0) > 0 ? '+' : ''}{comparison.semesterCountChange || 0}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Challenges and Benefits */}
                  {((scenario.challenges && scenario.challenges.length > 0) || (scenario.benefits && scenario.benefits.length > 0)) && (
                    <div style={{
                      display: "grid",
                      gridTemplateColumns: (scenario.challenges && scenario.challenges.length > 0) && (scenario.benefits && scenario.benefits.length > 0) ? "1fr 1fr" : "1fr",
                      gap: "0.75rem",
                      marginBottom: "1rem"
                    }}>
                      {scenario.challenges && scenario.challenges.length > 0 && (
                        <div>
                          <div style={{
                            fontSize: "0.8rem",
                            fontWeight: "600",
                            color: "#dc3545",
                            marginBottom: "0.5rem",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.25rem"
                          }}>
                            ⚠️ Challenges
                          </div>
                          <div style={{
                            fontSize: "0.7rem",
                            color: "#666"
                          }}>
                            {scenario.challenges.slice(0, 2).map((challenge, idx) => (
                              <div key={idx} style={{ marginBottom: "0.25rem" }}>
                                • {challenge}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {scenario.benefits && scenario.benefits.length > 0 && (
                        <div>
                          <div style={{
                            fontSize: "0.8rem",
                            fontWeight: "600",
                            color: "#28a745",
                            marginBottom: "0.5rem",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.25rem"
                          }}>
                            ✅ Benefits
                          </div>
                          <div style={{
                            fontSize: "0.7rem",
                            color: "#666"
                          }}>
                            {scenario.benefits.slice(0, 2).map((benefit, idx) => (
                              <div key={idx} style={{ marginBottom: "0.25rem" }}>
                                • {benefit}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Action Button */}
                  <button
                    onClick={() => {
                      if (window.confirm(`Apply the "${scenario.name}" scenario to your current schedule? This will modify your current semester plan.`)) {
                        setSemesters(scenario.semesters);
                      }
                    }}
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      backgroundColor: isRecommended ? "#28a745" : "#007bff",
                      color: "white",
                      border: "none",
                      borderRadius: "6px",
                      fontSize: "0.8rem",
                      fontWeight: "600",
                      cursor: "pointer",
                      transition: "all 0.2s ease"
                    }}
                    onMouseOver={(e) => {
                      e.target.style.backgroundColor = isRecommended ? "#218838" : "#0056b3";
                    }}
                    onMouseOut={(e) => {
                      e.target.style.backgroundColor = isRecommended ? "#28a745" : "#007bff";
                    }}
                  >
                    Apply This Scenario
                  </button>
                </div>
              );
            })}
          </div>

          {/* Scenario Comparison Summary */}
          <div style={{
            marginTop: "1.5rem",
            padding: "1rem",
            backgroundColor: "#f8f9fa",
            borderRadius: "6px",
            border: "1px solid #e9ecef"
          }}>
            <h4 style={{
              fontSize: "0.9rem",
              fontWeight: "600",
              color: "#333",
              marginBottom: "0.75rem"
            }}>
              📈 Quick Comparison
            </h4>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
              gap: "0.75rem",
              fontSize: "0.8rem"
            }}>
              {[
                { label: "Fastest", value: whatIfScenarios.reduce((fastest, scenario) => scenario.comparison.graduationChange < fastest.comparison.graduationChange ? scenario : fastest).name },
                { label: "Most Balanced", value: whatIfScenarios.reduce((balanced, scenario) => scenario.feasibilityScore > balanced.feasibilityScore ? scenario : balanced).name },
                { label: "Lightest Load", value: whatIfScenarios.reduce((lightest, scenario) => scenario.comparison.avgCreditsChange < lightest.comparison.avgCreditsChange ? scenario : lightest).name }
              ].map((stat) => (
                <div key={stat.label} style={{
                  textAlign: "center",
                  padding: "0.5rem",
                  backgroundColor: "white",
                  borderRadius: "4px",
                  border: "1px solid #e9ecef"
                }}>
                  <div style={{ fontWeight: "600", color: "#333", marginBottom: "0.25rem" }}>
                    {stat.label}
                  </div>
                  <div style={{ color: "#666", fontSize: "0.7rem" }}>
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Semester Grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
        gap: "1rem",
        marginBottom: "2rem"
      }}>
        {semesterList.map(semester => {
          const semesterData = semesters[semester.id] || semester;
          const credits = getSemesterCredits(semesterData);
          const loadColor = getSemesterLoadColor(credits);

          return (
            <div
              key={semester.id}
              onClick={() => handleSemesterClick(semester.id)}
              style={{
                backgroundColor: selectedCourseToMove ? "#fff3e0" : selectedCourseToAdd ? "#f8f9fa" : loadColor,
                padding: "1rem",
                borderRadius: "8px",
                border: selectedCourseToMove
                  ? "2px solid #ff9800"
                  : selectedCourseToAdd
                  ? "2px solid #28a745"
                  : "2px dashed #ccc",
                minHeight: "200px",
                transition: "all 0.3s ease",
                cursor: selectedCourseToMove || selectedCourseToAdd ? "pointer" : "default"
              }}
            >
              <h3 style={{
                fontSize: "1.1rem",
                fontWeight: "600",
                marginBottom: "0.5rem",
                color: "#333"
              }}>
                {semester.name}
              </h3>

              <div style={{
                fontSize: "0.9rem",
                marginBottom: "1rem",
                color: "#666",
                fontWeight: "500"
              }}>
                {credits} credits • {credits === 0 ? "Empty" : credits < 12 ? "Part-time" : credits <= 18 ? "Full-time" : "Overload"}
              </div>

              <div style={{ minHeight: "120px" }}>
                {semesterData.courses.map(course => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    semesterId={semester.id}
                  />
                ))}

                {semesterData.courses.length === 0 && (
                  <div style={{
                    textAlign: "center",
                    color: selectedCourseToMove ? "#ff9800" : selectedCourseToAdd ? "#28a745" : "#999",
                    fontStyle: "italic",
                    padding: "2rem 0",
                    fontSize: "0.9rem",
                    border: selectedCourseToMove
                      ? "2px dashed #ff9800"
                      : selectedCourseToAdd
                      ? "2px dashed #28a745"
                      : "none",
                    borderRadius: "4px",
                    backgroundColor: selectedCourseToMove
                      ? "rgba(255, 152, 0, 0.1)"
                      : selectedCourseToAdd
                      ? "rgba(40, 167, 69, 0.1)"
                      : "transparent",
                    transition: "all 0.3s ease"
                  }}>
                    {selectedCourseToMove
                      ? `Click to move ${selectedCourseToMove.course.code} here`
                      : selectedCourseToAdd
                      ? `Click to add ${selectedCourseToAdd.code}`
                      : "Select a course to add here"}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Course Library */}
      <div style={{
        backgroundColor: "white",
        padding: "1.5rem",
        borderRadius: "8px",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
      }}>
        <h3 style={{
          fontSize: "1.2rem",
          fontWeight: "600",
          marginBottom: "1rem",
          borderBottom: "2px solid #17a2b8",
          paddingBottom: "0.5rem"
        }}>
          Course Library
        </h3>

        {/* Course Search */}
        <div style={{ marginBottom: "1rem" }}>
          <input
            type="text"
            placeholder="Search courses (e.g., CS1180, Calculus, etc.)..."
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            style={{
              width: "100%",
              padding: "0.5rem",
              border: "1px solid #ccc",
              borderRadius: "4px",
              fontSize: "0.9rem"
            }}
          />
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
          gap: "0.5rem",
          maxHeight: "300px",
          overflowY: "auto",
          padding: "0.5rem"
        }}>
          {availableCourses
            .filter(course => {
              // Filter by search term
              if (courseFilter) {
                const searchTerm = courseFilter.toLowerCase();
                if (!(course.code.toLowerCase().includes(searchTerm) ||
                      course.name.toLowerCase().includes(searchTerm))) {
                  return false;
                }
              }

              // Filter out already planned courses to prevent duplicates
              const isPlanned = Object.values(semesters).some(semester =>
                semester.courses.some(c => c.id === course.id || c.code === course.code)
              );

              return !isPlanned;
            })
            .map(course => (
              <CourseCard
                key={course.id}
                course={course}
                isSelectable={true}
              />
            ))}
        </div>
      </div>

      {/* Course Details Modal */}
      {showCourseDetails && selectedCourse && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: "white",
            padding: "2rem",
            borderRadius: "8px",
            maxWidth: "500px",
            width: "90%",
            maxHeight: "80vh",
            overflowY: "auto"
          }}>
            <h3 style={{ marginBottom: "1rem" }}>
              {selectedCourse.code} - {selectedCourse.name}
            </h3>

            <div style={{ marginBottom: "1rem" }}>
              <strong>Credits:</strong> {selectedCourse.credits}
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <strong>Description:</strong> {selectedCourse.description}
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <strong>Semester Availability:</strong> {
                (() => {
                  const offerings = selectedCourse.semesterOffered || getDefaultSemesterOffering(selectedCourse.code);
                  return offerings.join(', ');
                })()
              }
            </div>

            {selectedCourse.prerequisites && selectedCourse.prerequisites.length > 0 && (
              <div style={{ marginBottom: "1rem" }}>
                <strong>Prerequisites:</strong>
                <ul style={{ marginLeft: "1rem", marginTop: "0.5rem" }}>
                  {selectedCourse.prerequisites.map((prereq, index) => (
                    <li key={index}>
                      {prereq.courseCode} (minimum grade: {prereq.minimumGrade})
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div style={{ display: "flex", gap: "1rem", justifyContent: "flex-end" }}>
              <button
                onClick={() => setShowCourseDetails(false)}
                className="btn btn-secondary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Render co-op dashboard as modal */}
      {showCoopDashboard && (
        <div className="modal-overlay" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '10px',
          overflow: 'auto'
        }}>
          <div style={{
            width: '100%',
            maxWidth: '1200px',
            maxHeight: '95vh',
            margin: 'auto',
            overflowY: 'auto'
          }}>
            <CoopRequestDashboard
              user={user}
              onClose={() => setShowCoopDashboard(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default MultiSemesterPlanner;