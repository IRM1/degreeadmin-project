// src/services/authService.ts
import axios, { AxiosInstance } from 'axios';
import { LoginFormData, LoginResponse, User } from '../types';

class AuthService {
    private api: AxiosInstance;
    private baseURL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

    constructor() {
        this.api = axios.create({
            baseURL: this.baseURL,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        // Add token to requests if available
        this.api.interceptors.request.use((config) => {
            const token = this.getToken();
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        });
    }

    async login(credentials: LoginFormData): Promise<LoginResponse> {
        try {
            const response = await this.api.post('/auth/login', credentials);

            if (response.data.success && response.data.token) {
                this.setToken(response.data.token);
                this.setUser(response.data.user);
            }

            return response.data;
        } catch (error: any) {
            return {
                success: false,
                error: true,
                message: error.response?.data?.message || 'Login failed'
            };
        }
    }

    logout(): void {
        this.removeToken();
        this.removeUser();
    }

    async getCurrentUser(): Promise<User | null> {
        try {
            const response = await this.api.get('/auth/profile');
            if (response.data.success) {
                return response.data.user;
            }
            return null;
        } catch (error) {
            return null;
        }
    }

    // Token management
    getToken(): string | null {
        return localStorage.getItem('degreeAdmin_token');
    }

    setToken(token: string): void {
        localStorage.setItem('degreeAdmin_token', token);
    }

    removeToken(): void {
        localStorage.removeItem('degreeAdmin_token');
    }

    // User management
    getUser(): User | null {
        const userStr = localStorage.getItem('degreeAdmin_user');
        try {
            return userStr ? JSON.parse(userStr) : null;
        } catch {
            return null;
        }
    }

    setUser(user: User): void {
        localStorage.setItem('degreeAdmin_user', JSON.stringify(user));
    }

    removeUser(): void {
        localStorage.removeItem('degreeAdmin_user');
    }

    isAuthenticated(): boolean {
        return !!this.getToken();
    }
}

export default new AuthService();