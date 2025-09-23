// src/pages/DashboardPage.tsx (updated)
import React from "react";
import { useAuth } from "../contexts/AuthContext";
import StudentDashboard from "./student/StudentDashboard";
import FacultyDashboard from "./faculty/FacultyDashboard";
import AdminDashboard from "./admin/AdminDashboard";
import Loading from "../components/common/Loading";

const DashboardPage: React.FC = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <Loading message="Loading dashboard..." />;
  }

  if (!user) {
    return (
      <div className="dashboard-error">
        <h2>Access Error</h2>
        <p>Unable to load user information. Please try logging in again.</p>
      </div>
    );
  }

  // Render appropriate dashboard based on user role
  switch (user.role) {
    case "student":
      return <StudentDashboard />;
    case "faculty":
      return <FacultyDashboard />;
    case "admin":
      return <AdminDashboard />;
    default:
      return (
        <div className="dashboard-error">
          <h2>Invalid Role</h2>
          <p>
            Your account role is not recognized. Please contact an
            administrator.
          </p>
        </div>
      );
  }
};

export default DashboardPage;
