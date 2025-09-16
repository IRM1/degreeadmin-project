import React, { createContext, useState, useContext, useEffect } from "react";
import ApiService from "../services/api";

const AuthContext = createContext();

// Hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize auth state on app load
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");
      const savedUser = localStorage.getItem("user");

      console.log("initializeAuth - token:", token ? "exists" : "missing");
      console.log(
        "initializeAuth - savedUser:",
        savedUser ? "exists" : "missing"
      );

      if (token && savedUser) {
        console.log("Attempting token verification...");
        // Verify token is still valid
        const verifiedUser = await ApiService.verifyToken();
        console.log("Token verification result:", verifiedUser);

        if (verifiedUser) {
          console.log("Token valid, setting user");
          setUser(verifiedUser);
        } else {
          console.log("Token invalid, clearing storage");
          // Token invalid, clear storage
          localStorage.removeItem("authToken");
          localStorage.removeItem("user");
          setUser(null);
        }
      } else {
        console.log("No token or user found in localStorage");
      }
    } catch (error) {
      console.error("Auth initialization error:", error);
      // Clear invalid auth data
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    try {
      setError(null);
      setLoading(true);

      const { token, user: userData } = await ApiService.login(
        username,
        password
      );

      // Store auth data
      localStorage.setItem("authToken", token);
      localStorage.setItem("user", JSON.stringify(userData));

      setUser(userData);
      return userData;
    } catch (error) {
      const errorMessage =
        typeof error === "string" ? error : error.message || "Login failed";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      await ApiService.logout();
    } catch (error) {
      console.error("Logout error:", error);
      // Continue with logout even if API call fails
    } finally {
      // Always clear local state
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      setUser(null);
      setError(null);
      setLoading(false);
    }
  };

  const clearError = () => {
    setError(null);
  };

  const isAuthenticated = !!user;

  const hasRole = (role) => {
    return user && user.role === role;
  };

  const isStudent = () => hasRole("student");
  const isFaculty = () => hasRole("faculty");
  const isAdmin = () => hasRole("admin");

  const value = {
    user,
    loading,
    error,
    isAuthenticated,
    hasRole,
    isStudent,
    isFaculty,
    isAdmin,
    login,
    logout,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
