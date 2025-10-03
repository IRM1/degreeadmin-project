// src/services/api.ts
import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import { ApiResponse } from '../types';
import authService from './authService';

export class ApiService {
    private api: AxiosInstance;
    private baseURL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

    constructor() {
        this.api = axios.create({
            baseURL: this.baseURL,
            headers: {
                'Content-Type': 'application/json',
            },
            timeout: 10000, // 10 second timeout
        });

        this.setupInterceptors();
    }

    private setupInterceptors() {
        // Request interceptor - add auth token
        this.api.interceptors.request.use(
            (config) => {
                const token = authService.getToken();
                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                }

                // Log requests in development
                if (process.env.NODE_ENV === 'development') {
                    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
                }

                return config;
            },
            (error) => {
                console.error('Request interceptor error:', error);
                return Promise.reject(error);
            }
        );

        // Response interceptor - handle auth errors and format responses
        this.api.interceptors.response.use(
            (response: AxiosResponse) => {
                // Log successful responses in development
                if (process.env.NODE_ENV === 'development') {
                    console.log(`API Response: ${response.status} ${response.config.url}`);
                }
                return response;
            },
            (error: AxiosError) => {
                if (error.response?.status === 401) {
                    // Token expired or invalid - clear auth and redirect
                    authService.logout();
                    window.location.href = '/';  // Redirect to home instead of login
                }

                // Log errors in development
                if (process.env.NODE_ENV === 'development') {
                    console.error(`API Error: ${error.response?.status} ${error.config?.url}`, error.response?.data);
                }

                return Promise.reject(error);
            }
        );
    }

    // Generic API methods
    async get<T = any>(endpoint: string): Promise<ApiResponse<T>> {
        try {
            const response = await this.api.get(endpoint);
            return response.data;
        } catch (error) {
            return this.handleError(error);
        }
    }

    async post<T = any>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
        try {
            const response = await this.api.post(endpoint, data);
            return response.data;
        } catch (error) {
            return this.handleError(error);
        }
    }

    async put<T = any>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
        try {
            const response = await this.api.put(endpoint, data);
            return response.data;
        } catch (error) {
            return this.handleError(error);
        }
    }

    async delete<T = any>(endpoint: string): Promise<ApiResponse<T>> {
        try {
            const response = await this.api.delete(endpoint);
            return response.data;
        } catch (error) {
            return this.handleError(error);
        }
    }

    private handleError(error: any): ApiResponse {
        if (axios.isAxiosError(error)) {
            const axiosError = error as AxiosError;

            if (axiosError.response) {
                // Server responded with error status
                return {
                    success: false,
                    error: true,
                    message: (axiosError.response.data as any)?.message || 'Server error occurred',
                };
            } else if (axiosError.request) {
                // Request made but no response received
                return {
                    success: false,
                    error: true,
                    message: 'Network error - please check your connection',
                };
            }
        }

        // Generic error
        return {
            success: false,
            error: true,
            message: 'An unexpected error occurred',
        };
    }

    // Health check endpoint
    async healthCheck(): Promise<ApiResponse> {
        return this.get('/health');
    }

    // Notification methods
    async getNotifications(params?: {
        unreadOnly?: boolean;
        limit?: number;
        offset?: number;
        category?: string;
        priority?: string;
        type?: string;
    }): Promise<ApiResponse> {
        const queryParams = new URLSearchParams();
        if (params?.unreadOnly) queryParams.append('unreadOnly', 'true');
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.offset) queryParams.append('offset', params.offset.toString());
        if (params?.category) queryParams.append('category', params.category);
        if (params?.priority) queryParams.append('priority', params.priority);
        if (params?.type) queryParams.append('type', params.type);

        const query = queryParams.toString();
        return this.get(`/notifications${query ? `?${query}` : ''}`);
    }

    async markNotificationAsRead(notificationId: number): Promise<ApiResponse> {
        return this.put(`/notifications/${notificationId}/read`);
    }

    async markAllNotificationsAsRead(): Promise<ApiResponse> {
        return this.put('/notifications/read-all');
    }
}

const apiServiceInstance = new ApiService();
export default apiServiceInstance;
