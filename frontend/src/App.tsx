// src/App.tsx (add ErrorBoundary wrapper)
import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import Layout from "./components/layout/Layout";
import ProtectedRoute from "./components/common/ProtectedRoute";
import ErrorBoundary from "./components/common/ErrorBoundary";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import "./App.css";

// Home page component (same as before)
const HomePage = () => (
  <div className="home-page">
    <h2>Welcome to DegreeAdmin</h2>
    <p>
      A comprehensive academic degree planning system for students, faculty, and
      administrators.
    </p>
    <div className="home-features">
      <div className="card">
        <h3>For Students</h3>
        <p>
          Plan your academic journey with dual majors, minors, and co-op
          integration.
        </p>
        <ul>
          <li>Track program requirements and progress</li>
          <li>Plan semester schedules with prerequisite validation</li>
          <li>Request co-op opportunities with timeline analysis</li>
          <li>Submit program change requests</li>
        </ul>
      </div>
      <div className="card">
        <h3>For Faculty</h3>
        <p>
          Advise students and approve program changes with comprehensive
          oversight tools.
        </p>
        <ul>
          <li>Monitor advisee academic progress</li>
          <li>Review and approve program changes</li>
          <li>Evaluate co-op request impacts</li>
          <li>Provide academic guidance</li>
        </ul>
      </div>
      <div className="card">
        <h3>For Administrators</h3>
        <p>
          Manage users, assign advisors, and oversee the entire academic
          planning system.
        </p>
        <ul>
          <li>Manage user accounts and roles</li>
          <li>Assign students to faculty advisors</li>
          <li>Monitor system health and activity</li>
          <li>Generate reports and analytics</li>
        </ul>
      </div>
    </div>
  </div>
);

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/student"
                element={<Navigate to="/dashboard" replace />}
              />
              <Route
                path="/faculty"
                element={<Navigate to="/dashboard" replace />}
              />
              <Route
                path="/admin"
                element={<Navigate to="/dashboard" replace />}
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
