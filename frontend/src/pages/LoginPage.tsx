// src/pages/LoginPage.tsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";
import { validateLoginForm, ValidationError } from "../utils/validation";
import Loading from "../components/common/Loading";
import "./LoginPage.css";

const LoginPage: React.FC = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<string>("");

  const { login, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const from = location.state?.from?.pathname || "/dashboard";
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location.state]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Clear previous errors
    setErrors([]);
    setLoginError("");

    // Validate form
    const validationErrors = validateLoginForm(username, password);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const success = await login(username, password);
      if (!success) {
        setLoginError(
          "Invalid username or password. Please check your credentials and try again."
        );
      }
    } catch (error) {
      setLoginError("An error occurred during login. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFieldError = (fieldName: string): string | undefined => {
    return errors.find((error) => error.field === fieldName)?.message;
  };

  if (isLoading) {
    return <Loading message="Checking authentication..." />;
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <h2 className="login-title">Login to DegreeAdmin</h2>

          <form onSubmit={handleSubmit} className="login-form">
            {loginError && (
              <div className="error-message global-error">{loginError}</div>
            )}

            <div className="form-group">
              <label htmlFor="username" className="form-label">
                Username
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                className={`form-input ${
                  getFieldError("username") ? "error" : ""
                }`}
                placeholder="8 lowercase letters"
                maxLength={8}
                autoComplete="username"
              />
              {getFieldError("username") && (
                <div className="error-message field-error">
                  {getFieldError("username")}
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`form-input ${
                  getFieldError("password") ? "error" : ""
                }`}
                placeholder="12 characters with requirements"
                maxLength={12}
                autoComplete="current-password"
              />
              {getFieldError("password") && (
                <div className="error-message field-error">
                  {getFieldError("password")}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary login-button"
            >
              {isSubmitting ? "Logging in..." : "Login"}
            </button>
          </form>

          <div className="login-help">
            <p className="help-text">
              <strong>Username:</strong> Exactly 8 lowercase letters
              <br />
              <strong>Password:</strong> 12 chars with uppercase, lowercase,
              number & symbol
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
