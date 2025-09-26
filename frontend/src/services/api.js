import axios from "axios";

// Smart environment detection
const detectApiUrl = () => {
  const hostname = window.location.hostname;
  const port = window.location.port;
  const isDevelopment = process.env.NODE_ENV === "development";

  console.log(
    `Environment detection: ${hostname}:${port}, NODE_ENV: ${process.env.NODE_ENV}`
  );

  // Docker container (nginx serving React build)
  if (port === "3000" && !isDevelopment) {
    console.log("Detected: Docker environment - using nginx proxy");
    return "/api";
  }

  // Local React development server
  if (port === "3000" && isDevelopment) {
    console.log("Detected: Local development - connecting directly to backend");
    return "http://localhost:3001/api";
  }

  // Fallback to environment variable
  return process.env.REACT_APP_API_URL || "http://localhost:3001/api";
};

// Configuration from environment detection
const API_BASE_URL = detectApiUrl();
const USE_MOCK_DATA = process.env.REACT_APP_USE_MOCK === "false";
const DEBUG_MODE = process.env.REACT_APP_DEBUG_MODE === "true" || true;
const ENVIRONMENT = process.env.REACT_APP_ENVIRONMENT || "development";

// Debug logging utility
const debugLog = (message, data = null) => {
  if (DEBUG_MODE) {
    console.log(`[API Service] ${message}`, data);
  }
};

// Log current configuration
debugLog("API Service Configuration", {
  API_BASE_URL,
  USE_MOCK_DATA,
  DEBUG_MODE,
  ENVIRONMENT,
  hostname: window.location.hostname,
  port: window.location.port,
  NODE_ENV: process.env.NODE_ENV,
});

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token and logging
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    debugLog(`Making ${config.method.toUpperCase()} request to ${config.url}`, {
      headers: config.headers,
      data: config.data,
    });

    return config;
  },
  (error) => {
    debugLog("Request interceptor error", error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling and logging
apiClient.interceptors.response.use(
  (response) => {
    debugLog(`Response received from ${response.config.url}`, {
      status: response.status,
      data: response.data,
    });
    return response;
  },
  (error) => {
    debugLog("Response error", {
      url: error.config?.url,
      status: error.response?.status,
      message: error.message,
    });

    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Connection testing utility
const testConnection = async () => {
  try {
    const response = await apiClient.get("/health");
    debugLog("Backend connection test successful", response.data);
    return { connected: true, data: response.data };
  } catch (error) {
    debugLog("Backend connection test failed", error.message);
    return { connected: false, error: error.message };
  }
};

// Mock data for development
const MOCK_DATA = {
  users: {
    student: {
      id: 1,
      username: "mydegree",
      role: "student",
      firstName: "John",
      lastName: "Doe",
      email: "john.doe@wright.edu",
      programs: [
        {
          id: 1,
          code: "BSCS",
          name: "Bachelor of Science in Computer Science",
          type: "major",
        },
      ],
    },
    faculty: {
      id: 6,
      username: "facultad",
      role: "faculty",
      firstName: "Dr. Alice",
      lastName: "Anderson",
      email: "alice.anderson@wright.edu",
      advisees: [
        { id: 1, name: "John Doe", programs: ["BSCS"] },
        { id: 2, name: "Jane Smith", programs: ["BSITC", "BA Minor"] },
        {
          id: 3,
          name: "Mike Johnson",
          programs: ["BSCS", "BA Minor", "MTH Minor"],
        },
      ],
    },
    admin: {
      id: 9,
      username: "mainsyst",
      role: "admin",
      firstName: "Admin",
      lastName: "One",
      email: "admin.one@wright.edu",
    },
  },
  courses: [
    {
      id: 1,
      code: "CS1180",
      name: "Computer Science I",
      credits: 4,
      description: "Introduction to programming using a high-level language",
      prerequisites: [
        { courseId: 3, courseCode: "MTH2300", minimumGrade: "D" },
      ],
      semesterOffered: ["Fall", "Spring"],
      programId: 1,
    },
    {
      id: 2,
      code: "CS1181",
      name: "Computer Science II",
      credits: 4,
      description: "Advanced programming concepts including data structures",
      prerequisites: [{ courseId: 1, courseCode: "CS1180", minimumGrade: "C" }],
      semesterOffered: ["Fall", "Spring"],
      programId: 1,
    },
    {
      id: 3,
      code: "MTH2300",
      name: "Calculus I",
      credits: 4,
      description: "Differential calculus with applications",
      prerequisites: [],
      semesterOffered: ["Fall", "Spring", "Summer"],
      programId: 4,
    },
    {
      id: 4,
      code: "CS2400",
      name: "Computer Science III",
      credits: 4,
      description: "Object-oriented programming and software design",
      prerequisites: [{ courseId: 2, courseCode: "CS1181", minimumGrade: "C" }],
      semesterOffered: ["Fall", "Spring"],
      programId: 1,
    },
    {
      id: 5,
      code: "BUS2100",
      name: "Business Analytics Fundamentals",
      credits: 3,
      description:
        "Introduction to business analytics and data-driven decision making",
      prerequisites: [
        { courseId: 3, courseCode: "MTH2300", minimumGrade: "C" },
      ],
      semesterOffered: ["Fall", "Spring"],
      programId: 3,
    },
    {
      id: 6,
      code: "CS4999",
      name: "Senior Capstone Project",
      credits: 3,
      description: "Final project demonstrating mastery of computer science concepts",
      prerequisites: [
        { courseId: 4, courseCode: "CS2400", minimumGrade: "C" },
      ],
      semesterOffered: ["Fall"],
      programId: 1,
    },
    {
      id: 7,
      code: "MTH3300",
      name: "Statistics",
      credits: 3,
      description: "Introduction to statistical analysis and probability",
      prerequisites: [
        { courseId: 3, courseCode: "MTH2300", minimumGrade: "C" },
      ],
      semesterOffered: ["Spring"],
      programId: 4,
    },
  ],
  programs: [
    {
      id: 1,
      code: "BSCS",
      name: "Bachelor of Science in Computer Science",
      type: "major",
      totalCredits: 120,
    },
    {
      id: 2,
      code: "BSITC",
      name: "Bachelor of Science in IT & Cybersecurity",
      type: "major",
      totalCredits: 120,
    },
    {
      id: 3,
      code: "BA",
      name: "Business Analytics Minor",
      type: "minor",
      totalCredits: 18,
    },
    {
      id: 4,
      code: "MTH",
      name: "Mathematics Minor",
      type: "minor",
      totalCredits: 20,
    },
  ],
};

// API functions
class ApiService {
  // Authentication
  static async login(username, password) {
    debugLog("ApiService.login called with:", username);

    if (USE_MOCK_DATA) {
      debugLog("Using mock data for login");
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Mock login logic with correct passwords
      debugLog("Checking credentials...");
      if (username === "mydegree" && password === "TempPass123!") {
        const token = "mock-jwt-token-student";
        const user = MOCK_DATA.users.student;
        debugLog("Student login successful");
        return { token, user };
      } else if (username === "facultad" && password === "FacPass123!@") {
        const token = "mock-jwt-token-faculty";
        const user = MOCK_DATA.users.faculty;
        debugLog("Faculty login successful");
        return { token, user };
      } else if (username === "mainsyst" && password === "AdminPass1!@") {
        const token = "mock-jwt-token-admin";
        const user = MOCK_DATA.users.admin;
        debugLog("Admin login successful");
        return { token, user };
      } else {
        debugLog("Invalid credentials provided");
        throw new Error("Invalid username or password");
      }
    }

    try {
      const response = await apiClient.post("/auth/login", {
        username,
        password,
      });
      return response.data.data; // Return the nested data object that contains token and user
    } catch (error) {
      throw error.response?.data?.message || "Login failed";
    }
  }

  static async logout() {
    if (USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return { message: "Logged out successfully" };
    }

    try {
      const response = await apiClient.post("/auth/logout");
      return response.data;
    } catch (error) {
      // Even if logout fails on server, clear local storage
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      throw error.response?.data?.error || "Logout failed";
    }
  }

  static async verifyToken() {
    if (USE_MOCK_DATA) {
      const token = localStorage.getItem("authToken");
      if (token && token.startsWith("mock-jwt-token")) {
        const userType = token.split("-")[3]; // Extract user type from token
        return MOCK_DATA.users[userType] || null;
      }
      return null;
    }

    try {
      const response = await apiClient.get("/auth/verify");
      return response.data.data.user;
    } catch (error) {
      return null;
    }
  }

  static async getCurrentUser() {
    if (USE_MOCK_DATA) {
      const token = localStorage.getItem("authToken");
      if (token && token.startsWith("mock-jwt-token")) {
        const userType = token.split("-")[3]; // Extract user type from token
        return MOCK_DATA.users[userType] || null;
      }
      return null;
    }

    try {
      const response = await apiClient.get("/auth/verify");
      return response.data.data.user;
    } catch (error) {
      throw error.response?.data?.message || "Failed to get current user";
    }
  }

  // Student API methods
  static async getStudentProfile() {
    if (USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return MOCK_DATA.users.student;
    }

    try {
      const response = await apiClient.get("/student/profile");
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to fetch profile";
    }
  }

  static async getStudentPrograms() {
    if (USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return MOCK_DATA.users.student.programs;
    }

    try {
      const response = await apiClient.get("/student/programs");
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to fetch programs";
    }
  }

  static async getCourses(filters = {}) {
    if (USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return MOCK_DATA.courses;
    }

    try {
      const response = await apiClient.get("/student/courses", {
        params: filters,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to fetch courses";
    }
  }

  static async getPrograms() {
    if (USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return MOCK_DATA.programs;
    }

    try {
      const response = await apiClient.get("/student/available-programs");
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to fetch programs";
    }
  }

  // Add this method to ApiService class
  static async requestProgramAddition(programId, requestType) {
    if (USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 800)); // Simulate API delay
      debugLog("Mock program addition request", { programId, requestType });

      // Simulate occasional failure for testing
      if (Math.random() < 0.1) {
        // 10% chance of failure
        throw new Error("Faculty advisor not available");
      }

      return {
        success: true,
        message: "Program request submitted successfully",
        requestId: Math.floor(Math.random() * 1000) + 1,
      };
    }

    try {
      const response = await apiClient.post("/student/programs/request", {
        programId,
        requestType,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to submit program request";
    }
  }

  // Faculty API methods
  static async getFacultyDashboard() {
    if (USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return MOCK_DATA.users.faculty;
    }

    try {
      const response = await apiClient.get("/faculty/dashboard");
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to fetch faculty dashboard";
    }
  }

  // Admin API methods
  static async getAdminDashboard() {
    if (USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return MOCK_DATA.users.admin;
    }

    try {
      const response = await apiClient.get("/admin/dashboard");
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to fetch admin dashboard";
    }
  }

  // Co-op API methods
  static async getCoopRequests(filters = {}) {
    if (USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return {
        requests: [],
        pagination: { total: 0, page: 1, limit: 10, totalPages: 0 }
      };
    }

    try {
      const response = await apiClient.get("/coop/requests", {
        params: filters,
      });
      return response.data.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to fetch co-op requests";
    }
  }

  static async analyzeCoopImpact(studentId, proposedSemesters, options = {}) {
    if (USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 800));
      return {
        impact: { graduationDelay: 1 },
        feasible: false,
        riskAssessment: { level: 'medium' }
      };
    }

    try {
      const response = await apiClient.post("/coop/analyze-impact", {
        studentId,
        proposedSemesters,
        options
      });
      return response.data.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to analyze co-op impact";
    }
  }

  static async createCoopRequest(requestData) {
    if (USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return {
        request: { id: 1, ...requestData, status: 'draft' },
        impactAnalysis: { impact: { graduationDelay: 1 }, feasible: false }
      };
    }

    try {
      const response = await apiClient.post("/coop/requests", requestData);
      return response.data.data;
    } catch (error) {
      throw error.response?.data?.error || "Failed to create co-op request";
    }
  }

  // Utility methods for testing and debugging
  static async testConnection() {
    return await testConnection();
  }

  static getConfiguration() {
    return {
      API_BASE_URL,
      USE_MOCK_DATA,
      DEBUG_MODE,
      ENVIRONMENT,
      isUsingMockData: USE_MOCK_DATA,
    };
  }

  static async switchToRealAPI() {
    debugLog("Attempting to switch to real API...");
    const connectionTest = await testConnection();
    if (connectionTest.connected) {
      debugLog("Backend connection successful, ready to switch to real API");
      return { success: true, message: "Backend is available" };
    } else {
      debugLog("Backend connection failed, staying with mock data");
      return {
        success: false,
        message: "Backend not available: " + connectionTest.error,
      };
    }
  }

  static async validateMockData() {
    debugLog("Validating mock data structure...");
    const issues = [];

    // Check user data
    if (!MOCK_DATA.users.student) issues.push("Missing student user data");
    if (!MOCK_DATA.users.faculty) issues.push("Missing faculty user data");
    if (!MOCK_DATA.users.admin) issues.push("Missing admin user data");

    // Check courses data
    if (!Array.isArray(MOCK_DATA.courses) || MOCK_DATA.courses.length === 0) {
      issues.push("Invalid or empty courses data");
    }

    // Check programs data
    if (!Array.isArray(MOCK_DATA.programs) || MOCK_DATA.programs.length === 0) {
      issues.push("Invalid or empty programs data");
    }

    const isValid = issues.length === 0;
    debugLog("Mock data validation result", { isValid, issues });

    return { isValid, issues };
  }
}

export default ApiService;
