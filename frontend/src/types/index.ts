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
    advisees?: any[];
    pendingApprovals?: any[];
    coopRequests?: any[];
    summary?: any;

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

export interface StudentProgram {
    id: number;
    code: string;
    name: string;
    type: 'major' | 'minor';
    totalCredits: number;
    completedCredits?: number;
    status: 'active' | 'pending' | 'completed';
    enrollmentDate?: string;
    description?: string;
}

export interface Program {
    id: number;
    code: string;
    name: string;
    type: 'major' | 'minor';
    totalCredits: number;
    description?: string;
    isEligible?: boolean;
}

export interface ApprovalRequest {
    id: number;
    type: 'program_change' | 'schedule_change' | 'coop_request';
    status: 'pending' | 'approved' | 'denied';
    requestData: any;
    createdAt: string;
    reviewedAt?: string;
    comments?: string;
    faculty?: {
        id: number;
        firstName: string;
        lastName: string;
    };
}

export interface Course {
    id: number;
    code: string;
    name: string;
    credits: number;
    description?: string;
    semesterOffered: string;
    prerequisites?: Course[];
    programs?: Program[];
}

export interface CourseSearchParams {
    q?: string;
    program?: string;
    credits?: string;
    semester?: string;
    hasPrereq?: string;
}

export interface ScheduleItem {
    id: number;
    scheduleId?: number;
    courseId: number;
    course: {
        id: number;
        code: string;
        name: string;
        credits: number;
    };
    semester: string;
    year: number;
    status: 'planned' | 'enrolled' | 'completed' | 'failed' | 'withdrawn';
    prerequisites?: Course[];
}

export interface SemesterSchedule {
    year: number;
    semester: string;
    courses: ScheduleItem[];
    totalCredits: number;
    courseCount: number;
}

export interface ScheduleConflict {
    type: 'prerequisite' | 'duplicate' | 'credit_overload' | 'credit_underload';
    message: string;
    courseId?: number;
    severity: 'warning' | 'error';
}

export interface GraduationTimeline {
    programs: Array<{
        id: number;
        code: string;
        name: string;
        type: 'major' | 'minor';
        totalCredits: number;
        completedCredits: number;
        remainingCredits: number;
        progress: number;
        estimatedCompletion: string;
        canComplete: boolean;
    }>;
    overallProgress: {
        totalCreditsRequired: number;
        totalCreditsCompleted: number;
        totalCreditsRemaining: number;
        overallProgress: number;
        estimatedGraduation: string;
        canGraduateOnTime: boolean;
    };
    semesterPlan: Array<{
        semester: string;
        year: number;
        plannedCredits: number;
        requiredCourses: Course[];
    }>;
}

export interface AcademicProgress {
    currentGPA: number;
    totalCreditsCompleted: number;
    totalCreditsAttempted: number;
    academicStanding: 'good' | 'warning' | 'probation';
    semesterHistory: Array<{
        semester: string;
        year: number;
        credits: number;
        gpa: number;
        courses: Array<{
            code: string;
            name: string;
            credits: number;
            grade: string;
            status: string;
        }>;
    }>;
}