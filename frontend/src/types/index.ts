// src/types/index.ts (update with additional types)
export interface User {
    id: number;
    username: string;
    firstName: string;
    lastName: string;
    email: string;
    role: 'student' | 'faculty' | 'admin';
    advisorId?: number;
    advisor?: {
        id: number;
        firstName: string;
        lastName: string;
    };
}

export interface AuthContextType {
    user: User | null;
    token: string | null;
    login: (username: string, password: string) => Promise<boolean>;
    logout: () => void;
    isAuthenticated: boolean;
    isLoading: boolean;
}

export interface ApiResponse<T = any> {
    success: boolean;
    message?: string;
    error?: boolean;
    data?: T;
    user?: User;
    token?: string;
}

// New authentication-specific types
export interface LoginFormData {
    username: string;
    password: string;
}

export interface LoginResponse extends ApiResponse {
    user?: User;
    token?: string;
}