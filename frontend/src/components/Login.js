import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, loading, error, isAuthenticated, clearError } = useAuth();
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);

  // Clear auth errors when component mounts or credentials change
  useEffect(() => {
    clearError();
  }, [credentials, clearError]);

  const validateForm = () => {
    const newErrors = {};

    // Username validation: exactly 8 characters, lowercase letters only
    if (!credentials.username) {
      newErrors.username = "Username is required";
    } else if (credentials.username.length !== 8) {
      newErrors.username = "Username must be exactly 8 characters";
    } else if (!/^[a-z]+$/.test(credentials.username)) {
      newErrors.username = "Username must contain only lowercase letters";
    }

    // Password validation: exactly 12 characters with complexity requirements
    if (!credentials.password) {
      newErrors.password = "Password is required";
    } else if (credentials.password.length !== 12) {
      newErrors.password = "Password must be exactly 12 characters";
    } else {
      const hasUppercase = /[A-Z]/.test(credentials.password);
      const hasLowercase = /[a-z]/.test(credentials.password);
      const hasNumeric = /[0-9]/.test(credentials.password);
      const hasSymbol = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(
        credentials.password
      );

      if (!hasUppercase || !hasLowercase || !hasNumeric || !hasSymbol) {
        newErrors.password =
          "Password must contain at least 1 uppercase, 1 lowercase, 1 numeric, and 1 symbol character";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCredentials((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear field-specific error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await login(credentials.username, credentials.password);
      // Navigation happens automatically via useEffect when isAuthenticated changes
    } catch (error) {
      // Error is handled by AuthContext and displayed below
      console.error("Login failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getDemoCredentials = () => [
    { label: "Student Demo", username: "mydegree", password: "TempPass123!" },
    { label: "Faculty Demo", username: "facultad", password: "FacPass123!@" },
    { label: "Admin Demo", username: "mainsyst", password: "AdminPass1!@" },
  ];

  const fillDemoCredentials = (username, password) => {
    setCredentials({ username, password });
    setErrors({});
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="container">
        <div
          style={{
            maxWidth: "400px",
            margin: "0 auto",
            padding: "2rem",
            backgroundColor: "white",
            borderRadius: "8px",
            boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: "2rem" }}>
            <h1
              style={{
                fontSize: "2rem",
                fontWeight: "bold",
                color: "#333",
                marginBottom: "0.5rem",
              }}
            >
              DegreeAdmin
            </h1>
            <p style={{ color: "#666" }}>Academic Degree Planning System</p>
          </div>

          {/* Demo Credentials Helper */}
          <div
            style={{
              marginBottom: "1.5rem",
              padding: "1rem",
              backgroundColor: "#f8f9fa",
              borderRadius: "4px",
              border: "1px solid #e9ecef",
            }}
          >
            <h3
              style={{
                fontSize: "0.9rem",
                fontWeight: "600",
                marginBottom: "0.5rem",
                color: "#495057",
              }}
            >
              Demo Accounts:
            </h3>
            {getDemoCredentials().map((demo, index) => (
              <button
                key={index}
                type="button"
                onClick={() =>
                  fillDemoCredentials(demo.username, demo.password)
                }
                style={{
                  display: "block",
                  width: "100%",
                  padding: "0.5rem",
                  margin: "0.25rem 0",
                  backgroundColor: "transparent",
                  border: "1px solid #dee2e6",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "0.85rem",
                  textAlign: "left",
                }}
              >
                <strong>{demo.label}:</strong> {demo.username}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            {/* Auth Error Display */}
            {error && <div className="alert alert-error">{error}</div>}

            {/* Username Field */}
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                name="username"
                value={credentials.username}
                onChange={handleInputChange}
                placeholder="8 lowercase letters"
                maxLength={8}
                autoComplete="username"
                disabled={isSubmitting || loading}
              />
              {errors.username && (
                <div
                  style={{
                    color: "#dc3545",
                    fontSize: "0.875rem",
                    marginTop: "0.25rem",
                  }}
                >
                  {errors.username}
                </div>
              )}
            </div>

            {/* Password Field */}
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={credentials.password}
                onChange={handleInputChange}
                placeholder="12 chars with 1 upper, 1 lower, 1 number, 1 symbol"
                maxLength={12}
                autoComplete="current-password"
                disabled={isSubmitting || loading}
              />
              {errors.password && (
                <div
                  style={{
                    color: "#dc3545",
                    fontSize: "0.875rem",
                    marginTop: "0.25rem",
                  }}
                >
                  {errors.password}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting || loading}
              style={{ width: "100%", marginTop: "1rem" }}
            >
              {isSubmitting || loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          {/* System Status */}
          <div
            style={{
              marginTop: "1.5rem",
              padding: "0.75rem",
              backgroundColor: "#e7f3ff",
              borderRadius: "4px",
              fontSize: "0.85rem",
            }}
          >
            <strong>Status:</strong> Using mock data for frontend development
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
