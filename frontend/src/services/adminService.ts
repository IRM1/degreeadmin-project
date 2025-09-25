// src/services/adminService.ts
import apiService from './api';
import { ApiResponse, User } from '../types';

export interface SystemUser extends User {
    createdAt: string;
    updatedAt: string;
    lastLogin?: string;
    status: 'active' | 'inactive';
}

export interface SystemOverview {
    overview: {
        timestamp: string;
        systemHealth: {
            readinessScore: number;
            status: string;
            databaseConnected: boolean;
        };
        userStatistics: {
            total: number;
            students: number;
            faculty: number;
            admins: number;
        };
        systemMetrics: {
            totalPrograms: number;
            totalCourses: number;
            totalApprovals: number;
            pendingApprovals: number;
        };
        recommendations: Array<{
            priority: string;
            message: string;
        }>;
    };
}

export interface AdvisorAssignment {
    facultyId: number;
    facultyName: string;
    department?: string;
    advisees: Array<{
        id: number;
        firstName: string;
        lastName: string;
        username: string;
        programs: string[];
    }>;
    maxAdvisees?: number;
}

export interface AdminUsersResponse {
    success: boolean;
    users: SystemUser[];
    summary: {
        totalUsers: number;
        roleBreakdown: {
            students: number;
            faculty: number;
            admins: number;
        };
        advisorStats: {
            facultyWithAdvisees: number;
            studentsWithAdvisors: number;
            unassignedStudents: number;
        };
        systemHealth: {
            activePrograms: number;
            totalApprovals: number;
        };
    };
    filters: {
        role: string;
        includeDeleted: boolean;
    };
}


class AdminService {
    async getSystemOverview(): Promise<ApiResponse<SystemOverview>> {
        return apiService.get('/admin/overview');
    }

    async getAllUsers(): Promise<AdminUsersResponse> {
        return apiService.get('/admin/users') as Promise<AdminUsersResponse>;
    }


    async createUser(userData: {
        username: string;
        password: string;
        firstName: string;
        lastName: string;
        email: string;
        role: 'student' | 'faculty' | 'admin';
        advisorId?: number;
    }): Promise<ApiResponse> {
        return apiService.post('/admin/users', userData);
    }

    async updateUser(userId: number, userData: Partial<SystemUser>): Promise<ApiResponse> {
        return apiService.put(`/admin/users/${userId}`, userData);
    }

    async deleteUser(userId: number): Promise<ApiResponse> {
        return apiService.delete(`/admin/users/${userId}`);
    }

    async getAdvisorAssignments(): Promise<ApiResponse<AdvisorAssignment[]>> {
        return apiService.get('/admin/assignments');
    }

    async assignStudentToFaculty(studentId: number, facultyId: number): Promise<ApiResponse> {
        return apiService.post('/admin/assignments', {
            studentId,
            facultyId,
            action: 'assign'  // Your backend expects this field
        });
    }


    async removeStudentAssignment(studentId: number): Promise<ApiResponse> {
        return apiService.post('/admin/assignments', {
            studentId,
            facultyId: null,  // Or undefined
            action: 'remove'  // Your backend expects this field
        });
    }


    async getApprovalHistory(): Promise<ApiResponse> {
        return apiService.get('/approvals/history');
    }

    async getSystemMetrics(): Promise<ApiResponse> {
        return apiService.get('/admin/metrics');
    }
}

const adminService = new AdminService();
export default adminService;