// src/services/facultyService.ts
import apiService from './api';
import { ApiResponse } from '../types';

export interface FacultyAdvisee {
    id: number;
    username: string;
    firstName: string;
    lastName: string;
    email: string;
    programs: Array<{
        code: string;
        name: string;
        type: 'major' | 'minor';
    }>;
    academicInfo: {
        totalCredits: number;
        gpa?: number;
        expectedGraduation?: string;
        status: string;
    };
}

export interface PendingApproval {
    id: number;
    type: 'program_change' | 'schedule_change' | 'coop_request';
    student: {
        id: number;
        firstName: string;
        lastName: string;
        username: string;
    };
    requestData: any;
    status: 'pending' | 'approved' | 'denied';
    submittedAt: string;
    metadata?: any;
}

export interface CoopRequest {
    id: number;
    student: {
        id: number;
        firstName: string;
        lastName: string;
        username: string;
    };
    semester: string;
    year: number;
    duration: number;
    company?: string;
    position?: string;
    status: 'pending' | 'approved' | 'denied';
    timelineImpact?: {
        graduationDelay: number;
        affectedSemesters: string[];
    };
}

class FacultyService {
    async getAdvisees(): Promise<ApiResponse<FacultyAdvisee[]>> {
        return apiService.get('/faculty/advisees');
    }

    async getPendingApprovals(): Promise<ApiResponse<PendingApproval[]>> {
        return apiService.get('/faculty/approvals/pending');
    }

    async approveRequest(approvalId: number, comments?: string): Promise<ApiResponse> {
        return apiService.post(`/faculty/approvals/${approvalId}/approve`, {
            comments
        });
    }

    async denyRequest(approvalId: number, reason: string): Promise<ApiResponse> {
        return apiService.post(`/faculty/approvals/${approvalId}/deny`, {
            reason
        });
    }

    async getStudentSchedule(studentId: number): Promise<ApiResponse> {
        return apiService.get(`/faculty/schedules/${studentId}`);
    }

    async getCoopRequests(): Promise<ApiResponse<CoopRequest[]>> {
        return apiService.get('/faculty/coop/pending');
    }

    async processCoopRequest(coopId: number, decision: 'approve' | 'deny', comments?: string): Promise<ApiResponse> {
        return apiService.post(`/faculty/coop/${coopId}/decision`, {
            decision,
            comments
        });
    }

    async getApprovalHistory(): Promise<ApiResponse> {
        return apiService.get('/faculty/approvals/history');
    }
}

export default new FacultyService();