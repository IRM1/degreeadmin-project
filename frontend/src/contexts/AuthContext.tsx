// src/contexts/AuthContext.tsx (updated)
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { AuthContextType, User } from "../types";
import authService from "../services/authService";
import apiService from "../services/api";

const AuthContext = createContext<AuthContextType | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth state on app load
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = authService.getToken();
      const storedUser = authService.getUser();

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(storedUser);

        // Verify backend connectivity
        try {
          const healthCheck = await apiService.healthCheck();
          if (!healthCheck.success) {
            console.warn(
              "Backend health check failed, but continuing with stored credentials"
            );
          }
        } catch (error) {
          console.warn(
            "Backend not reachable, but continuing with stored credentials"
          );
        }

        // Verify token is still valid by fetching current user
        const currentUser = await authService.getCurrentUser();
        if (!currentUser) {
          // Token expired, clear auth
          logout();
        } else {
          // Update user data from backend
          setUser(currentUser);
          authService.setUser(currentUser);
        }
      }

      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (
    username: string,
    password: string
  ): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await authService.login({ username, password });

      if (response.success && response.user && response.token) {
        setUser(response.user);
        setToken(response.token);
        return true;
      }

      return false;
    } catch (error) {
      console.error("Login error:", error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = (): void => {
    authService.logout();
    setUser(null);
    setToken(null);
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    logout,
    isAuthenticated: !!user && !!token,
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
