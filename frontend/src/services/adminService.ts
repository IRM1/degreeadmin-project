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
    userCount: {
        total: number;
        students: number;
        faculty: number;
        admins: number;
    };
    programCount: number;
    courseCount: number;
    pendingApprovals: number;
    recentActivity: Array<{
        type: string;
        description: string;
        timestamp: string;
        user?: string;
    }>;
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

class AdminService {
    async getSystemOverview(): Promise<ApiResponse<SystemOverview>> {
        return apiService.get('/admin/overview');
    }

    async getAllUsers(): Promise<ApiResponse<SystemUser[]>> {
        return apiService.get('/admin/users');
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
            facultyId
        });
    }

    async removeStudentAssignment(studentId: number): Promise<ApiResponse> {
        return apiService.delete(`/admin/assignments/${studentId}`);
    }

    async getApprovalHistory(): Promise<ApiResponse> {
        return apiService.get('/approvals/history');
    }

    async getSystemMetrics(): Promise<ApiResponse> {
        return apiService.get('/admin/metrics');
    }
}

export default new AdminService();