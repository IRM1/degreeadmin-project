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

    async getSchedule(): Promise<ApiResponse<StudentSchedule[]>> {
        return apiService.get('/student/schedule');
    }

    async addCourseToSchedule(courseId: number, semester: string, year: number): Promise<ApiResponse> {
        return apiService.post('/student/schedule', {
            courseId,
            semester,
            year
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

    async requestCoop(coopData: {
        semester: string;
        year: number;
        duration: number;
        company?: string;
        position?: string;
        description?: string;
    }): Promise<ApiResponse> {
        return apiService.post('/student/coop/request', coopData);
    }
}

export default new StudentService();