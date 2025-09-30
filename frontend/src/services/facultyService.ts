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
        id: number;
        code: string;
        name: string;
        type: 'major' | 'minor';
        totalCredits: number;
        status?: string;
        enrollmentDate?: string;
    }>;
    academicInfo?: {
        totalCredits: number;
        completedCredits: number;
        gpa?: number;
        expectedGraduation?: string;
        status: string;
    };
}

export interface PendingApproval {
    id: number;
    type: 'program_change' | 'schedule_change' | 'coop_request';
    status: 'pending' | 'approved' | 'denied';
    student: {
        id: number;
        firstName: string;
        lastName: string;
        username: string;
    };
    requestDetails: any;
    submittedAt: string;
    createdAt?: string;
    metadata?: any;
}

export interface CoopRequest extends PendingApproval {
    semester?: string;
    year?: number;
    duration?: number;
    company?: string;
    position?: string;
    timelineImpact?: {
        graduationDelay: number;
        affectedSemesters: string[];
    };
}

export interface FacultyDashboardData {
    advisees: FacultyAdvisee[];
    pendingApprovals: PendingApproval[];
    coopRequests: CoopRequest[];
    summary: {
        totalAdvisees: number;
        pendingApprovals: number;
        coopRequests: number;
    };
}

class FacultyService {
    /* async getDashboardData(): Promise<{
         advisees: ApiResponse<FacultyAdvisee[]>;
         approvals: ApiResponse<PendingApproval[]>;
         coops: ApiResponse<CoopRequest[]>;
     }> {
         const [advisees, approvals, coops] = await Promise.all([
             this.getAdvisees(),
             this.getPendingApprovals(),
             this.getCoopRequests()
         ]);
 
         return { advisees, approvals, coops };
     }*/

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

    async amendStudentSchedule(
        studentId: number,
        amendment: {
            action: string;
            courseId?: number;
            fromSemester?: string;
            fromYear?: number;
            toSemester?: string;
            toYear?: number;
            comments?: string;
        }
    ): Promise<any> {
        return apiService.post(`/faculty/schedules/${studentId}/amend`, amendment);
    }

    async getPrograms(): Promise<ApiResponse> {
        return apiService.get('/faculty/programs');
    }

    async modifyProgramCourse(
        programId: number,
        action: 'add' | 'remove' | 'update',
        courseId: number,
        options?: {
            isRequired?: boolean;
            semesterRecommended?: number;
        }
    ): Promise<ApiResponse> {
        return apiService.put(`/faculty/programs/${programId}/courses`, {
            action,
            courseId,
            ...options,
        });
    }
}

const facultyService = new FacultyService();
export default facultyService;
