// src/services/studentService.ts
import apiService from './api';
import { ApiResponse } from '../types';

export interface StudentProfile {
    id: number;
    username: string;
    firstName: string;
    lastName: string;
    email: string;
    advisor?: {
        id: number;
        firstName: string;
        lastName: string;
    };
    programs: Array<{
        id: number;
        code: string;
        name: string;
        type: 'major' | 'minor';
        status: string;
    }>;
}

export interface StudentProgram {
    id: number;
    code: string;
    name: string;
    type: 'major' | 'minor';
    totalCredits: number;
    description?: string;
}

export interface StudentSchedule {
    semester: string;
    year: number;
    courses: Array<{
        id: number;
        code: string;
        name: string;
        credits: number;
        status: string;
        prerequisites?: Array<{
            code: string;
            name: string;
        }>;
    }>;
    totalCredits: number;
}

class StudentService {
    async getProfile(): Promise<ApiResponse<StudentProfile>> {
        return apiService.get('/student/profile');
    }

    async getPrograms(): Promise<ApiResponse<StudentProgram[]>> {
        return apiService.get('/student/programs');
    }

    async getAvailablePrograms(): Promise<ApiResponse<StudentProgram[]>> {
        return apiService.get('/student/available-programs');
    }

    async getSchedule(year?: number, semester?: string): Promise<ApiResponse> {
        const params = new URLSearchParams();
        if (year) params.append('year', year.toString());
        if (semester) params.append('semester', semester);

        const queryString = params.toString();
        return apiService.get(`/student/schedule${queryString ? `?${queryString}` : ''}`);
    }


    async addCourseToSchedule(courseId: number, semester: string, year: number): Promise<ApiResponse> {
        return apiService.post('/student/schedule', {
            courseId,
            semester,
            year,
            status: 'planned'
        });
    }


    async removeCourseFromSchedule(scheduleId: number): Promise<ApiResponse> {
        return apiService.delete(`/student/schedule/${scheduleId}`);
    }

    async requestProgramChange(programId: number, action: 'add' | 'remove'): Promise<ApiResponse> {
        return apiService.post('/student/programs/request', {
            programId,
            action
        });
    }

    async getCoopStatus(): Promise<ApiResponse> {
        return apiService.get('/student/coop/status');
    }


    async submitCoopRequest(coopData: {
        companyName: string;
        position: string;
        location: string;
        description: string;
        proposedSemester: string;
        proposedYear: number;
        duration: string;  // ✓ Changed to string
        learningObjectives: string;
        courseRelevance: string;
        additionalInfo: string;
    }): Promise<ApiResponse> {
        return apiService.post('/student/coop/request', coopData);
    }

    async getApprovalRequests(): Promise<ApiResponse> {
        return apiService.get('/student/approvals');
    }

    async getAllCourses(): Promise<ApiResponse> {
        return apiService.get('/courses');
    }

    async searchCourses(params: {
        q?: string;
        program?: string;
        credits?: string;
        semester?: string;
        hasPrereq?: string;
    }): Promise<ApiResponse> {
        const queryParams = new URLSearchParams();

        Object.entries(params).forEach(([key, value]) => {
            if (value) queryParams.append(key, value);
        });

        const queryString = queryParams.toString();
        return apiService.get(`/courses/search${queryString ? `?${queryString}` : ''}`);
    }

    async getCourseDetails(courseId: number): Promise<ApiResponse> {
        return apiService.get(`/courses/${courseId}`);
    }

    async getProgramCourses(programId: number): Promise<ApiResponse> {
        return apiService.get(`/programs/${programId}/courses`);
    }

    async updateScheduleItem(scheduleId: number, updates: {
        semester?: string;
        year?: number;
        status?: string;
    }): Promise<ApiResponse> {
        return apiService.put(`/student/schedule/${scheduleId}`, updates);
    }

    async removeFromSchedule(scheduleId: number): Promise<ApiResponse> {
        return apiService.delete(`/student/schedule/${scheduleId}`);
    }

    async getGraduationTimeline(): Promise<ApiResponse> {
        return apiService.get('/student/graduation-timeline');
    }

    async getAcademicProgress(): Promise<ApiResponse> {
        return apiService.get('/student/academic-progress');
    }

    async checkGraduationFeasibility(targetGraduationDate: string): Promise<ApiResponse> {
        return apiService.post('/student/graduation-feasibility', {
            targetGraduationDate
        });
    }


}

const studentService = new StudentService();
export default studentService;