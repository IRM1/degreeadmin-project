--
-- PostgreSQL database dump
--

\restrict wvkKeLRgX3H1aogXjpK3RzlvWQ5KpBP9RfqcFKDI2vY5lX48CewRqcleYxyF3wV

-- Dumped from database version 16.10 (Ubuntu 16.10-0ubuntu0.24.04.1)
-- Dumped by pg_dump version 16.10 (Ubuntu 16.10-0ubuntu0.24.04.1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS "users_advisorId_fkey";
ALTER TABLE IF EXISTS ONLY public.user_programs DROP CONSTRAINT IF EXISTS "user_programs_userId_fkey";
ALTER TABLE IF EXISTS ONLY public.user_programs DROP CONSTRAINT IF EXISTS "user_programs_programId_fkey";
ALTER TABLE IF EXISTS ONLY public.schedules DROP CONSTRAINT IF EXISTS "schedules_studentId_fkey";
ALTER TABLE IF EXISTS ONLY public.schedules DROP CONSTRAINT IF EXISTS "schedules_courseId_fkey";
ALTER TABLE IF EXISTS ONLY public.program_courses DROP CONSTRAINT IF EXISTS "program_courses_programId_fkey";
ALTER TABLE IF EXISTS ONLY public.program_courses DROP CONSTRAINT IF EXISTS "program_courses_courseId_fkey";
ALTER TABLE IF EXISTS ONLY public.prerequisites DROP CONSTRAINT IF EXISTS "prerequisites_prerequisiteId_fkey";
ALTER TABLE IF EXISTS ONLY public.prerequisites DROP CONSTRAINT IF EXISTS "prerequisites_courseId_fkey";
ALTER TABLE IF EXISTS ONLY public.notifications DROP CONSTRAINT IF EXISTS "notifications_userId_fkey";
ALTER TABLE IF EXISTS ONLY public.approvals DROP CONSTRAINT IF EXISTS "approvals_studentId_fkey";
ALTER TABLE IF EXISTS ONLY public.approvals DROP CONSTRAINT IF EXISTS "approvals_reviewedBy_fkey";
ALTER TABLE IF EXISTS ONLY public.approvals DROP CONSTRAINT IF EXISTS "approvals_processedBy_fkey";
ALTER TABLE IF EXISTS ONLY public.approvals DROP CONSTRAINT IF EXISTS "approvals_facultyId_fkey";
ALTER TABLE IF EXISTS ONLY public.approval_history DROP CONSTRAINT IF EXISTS "approval_history_performedBy_fkey";
ALTER TABLE IF EXISTS ONLY public.approval_history DROP CONSTRAINT IF EXISTS "approval_history_approvalId_fkey";
DROP INDEX IF EXISTS public.approval_history_performed_by;
DROP INDEX IF EXISTS public.approval_history_created_at;
DROP INDEX IF EXISTS public.approval_history_approval_id;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_username_key;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_email_key;
ALTER TABLE IF EXISTS ONLY public.user_programs DROP CONSTRAINT IF EXISTS user_programs_pkey;
ALTER TABLE IF EXISTS ONLY public.schedules DROP CONSTRAINT IF EXISTS unique_student_course_semester;
ALTER TABLE IF EXISTS ONLY public.program_courses DROP CONSTRAINT IF EXISTS unique_program_course;
ALTER TABLE IF EXISTS ONLY public.prerequisites DROP CONSTRAINT IF EXISTS unique_course_prerequisite;
ALTER TABLE IF EXISTS ONLY public.schedules DROP CONSTRAINT IF EXISTS schedules_pkey;
ALTER TABLE IF EXISTS ONLY public.programs DROP CONSTRAINT IF EXISTS programs_pkey;
ALTER TABLE IF EXISTS ONLY public.programs DROP CONSTRAINT IF EXISTS programs_code_key;
ALTER TABLE IF EXISTS ONLY public.program_courses DROP CONSTRAINT IF EXISTS program_courses_pkey;
ALTER TABLE IF EXISTS ONLY public.prerequisites DROP CONSTRAINT IF EXISTS prerequisites_pkey;
ALTER TABLE IF EXISTS ONLY public.notifications DROP CONSTRAINT IF EXISTS notifications_pkey;
ALTER TABLE IF EXISTS ONLY public.courses DROP CONSTRAINT IF EXISTS courses_pkey;
ALTER TABLE IF EXISTS ONLY public.courses DROP CONSTRAINT IF EXISTS courses_code_key;
ALTER TABLE IF EXISTS ONLY public.approvals DROP CONSTRAINT IF EXISTS approvals_pkey;
ALTER TABLE IF EXISTS ONLY public.approval_history DROP CONSTRAINT IF EXISTS approval_history_pkey;
ALTER TABLE IF EXISTS ONLY public."SequelizeMeta" DROP CONSTRAINT IF EXISTS "SequelizeMeta_pkey";
ALTER TABLE IF EXISTS public.users ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.user_programs ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.schedules ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.programs ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.program_courses ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.prerequisites ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.notifications ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.courses ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.approvals ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.approval_history ALTER COLUMN id DROP DEFAULT;
DROP SEQUENCE IF EXISTS public.users_id_seq;
DROP TABLE IF EXISTS public.users;
DROP SEQUENCE IF EXISTS public.user_programs_id_seq;
DROP TABLE IF EXISTS public.user_programs;
DROP SEQUENCE IF EXISTS public.schedules_id_seq;
DROP TABLE IF EXISTS public.schedules;
DROP SEQUENCE IF EXISTS public.programs_id_seq;
DROP TABLE IF EXISTS public.programs;
DROP SEQUENCE IF EXISTS public.program_courses_id_seq;
DROP TABLE IF EXISTS public.program_courses;
DROP SEQUENCE IF EXISTS public.prerequisites_id_seq;
DROP TABLE IF EXISTS public.prerequisites;
DROP SEQUENCE IF EXISTS public.notifications_id_seq;
DROP TABLE IF EXISTS public.notifications;
DROP SEQUENCE IF EXISTS public.courses_id_seq;
DROP TABLE IF EXISTS public.courses;
DROP SEQUENCE IF EXISTS public.approvals_id_seq;
DROP TABLE IF EXISTS public.approvals;
DROP SEQUENCE IF EXISTS public.approval_history_id_seq;
DROP TABLE IF EXISTS public.approval_history;
DROP TABLE IF EXISTS public."SequelizeMeta";
DROP TYPE IF EXISTS public.enum_users_role;
DROP TYPE IF EXISTS public.enum_user_programs_status;
DROP TYPE IF EXISTS public.enum_schedules_status;
DROP TYPE IF EXISTS public.enum_schedules_semester;
DROP TYPE IF EXISTS public.enum_programs_type;
DROP TYPE IF EXISTS public.enum_notifications_type;
DROP TYPE IF EXISTS public.enum_notifications_related_type;
DROP TYPE IF EXISTS public."enum_notifications_relatedType";
DROP TYPE IF EXISTS public.enum_notifications_priority;
DROP TYPE IF EXISTS public.enum_notifications_category;
DROP TYPE IF EXISTS public.enum_approvals_type;
DROP TYPE IF EXISTS public.enum_approvals_status_new;
DROP TYPE IF EXISTS public.enum_approvals_status;
DROP TYPE IF EXISTS public.enum_approvals_priority;
DROP TYPE IF EXISTS public."enum_approval_history_previousStatus";
DROP TYPE IF EXISTS public."enum_approval_history_newStatus";
DROP TYPE IF EXISTS public.enum_approval_history_action;
--
-- Name: enum_approval_history_action; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_approval_history_action AS ENUM (
    'created',
    'submitted',
    'reviewed',
    'approved',
    'denied',
    'processed',
    'cancelled',
    'modified',
    'reassigned'
);


ALTER TYPE public.enum_approval_history_action OWNER TO postgres;

--
-- Name: enum_approval_history_newStatus; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_approval_history_newStatus" AS ENUM (
    'pending',
    'approved',
    'denied',
    'processed',
    'cancelled'
);


ALTER TYPE public."enum_approval_history_newStatus" OWNER TO postgres;

--
-- Name: enum_approval_history_previousStatus; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_approval_history_previousStatus" AS ENUM (
    'pending',
    'approved',
    'denied',
    'processed',
    'cancelled'
);


ALTER TYPE public."enum_approval_history_previousStatus" OWNER TO postgres;

--
-- Name: enum_approvals_priority; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_approvals_priority AS ENUM (
    'low',
    'medium',
    'high',
    'urgent'
);


ALTER TYPE public.enum_approvals_priority OWNER TO postgres;

--
-- Name: enum_approvals_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_approvals_status AS ENUM (
    'pending',
    'approved',
    'denied',
    'processed',
    'cancelled'
);


ALTER TYPE public.enum_approvals_status OWNER TO postgres;

--
-- Name: enum_approvals_status_new; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_approvals_status_new AS ENUM (
    'pending',
    'approved',
    'denied',
    'processed',
    'cancelled'
);


ALTER TYPE public.enum_approvals_status_new OWNER TO postgres;

--
-- Name: enum_approvals_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_approvals_type AS ENUM (
    'program_change',
    'schedule_change',
    'coop_request'
);


ALTER TYPE public.enum_approvals_type OWNER TO postgres;

--
-- Name: enum_notifications_category; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_notifications_category AS ENUM (
    'academic',
    'administrative',
    'approval',
    'system',
    'deadline',
    'personal',
    'emergency'
);


ALTER TYPE public.enum_notifications_category OWNER TO postgres;

--
-- Name: enum_notifications_priority; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_notifications_priority AS ENUM (
    'low',
    'medium',
    'high',
    'urgent'
);


ALTER TYPE public.enum_notifications_priority OWNER TO postgres;

--
-- Name: enum_notifications_relatedType; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_notifications_relatedType" AS ENUM (
    'approval',
    'schedule',
    'program',
    'course',
    'user'
);


ALTER TYPE public."enum_notifications_relatedType" OWNER TO postgres;

--
-- Name: enum_notifications_related_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_notifications_related_type AS ENUM (
    'approval',
    'schedule',
    'program',
    'course',
    'user'
);


ALTER TYPE public.enum_notifications_related_type OWNER TO postgres;

--
-- Name: enum_notifications_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_notifications_type AS ENUM (
    'info',
    'warning',
    'success',
    'error',
    'approval_request',
    'approval_approved',
    'approval_denied',
    'approval_processed',
    'schedule_change',
    'program_change',
    'coop_update',
    'system_announcement',
    'deadline_reminder',
    'urgent'
);


ALTER TYPE public.enum_notifications_type OWNER TO postgres;

--
-- Name: enum_programs_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_programs_type AS ENUM (
    'major',
    'minor'
);


ALTER TYPE public.enum_programs_type OWNER TO postgres;

--
-- Name: enum_schedules_semester; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_schedules_semester AS ENUM (
    'fall',
    'spring',
    'summer'
);


ALTER TYPE public.enum_schedules_semester OWNER TO postgres;

--
-- Name: enum_schedules_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_schedules_status AS ENUM (
    'planned',
    'enrolled',
    'completed',
    'failed',
    'withdrawn'
);


ALTER TYPE public.enum_schedules_status OWNER TO postgres;

--
-- Name: enum_user_programs_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_user_programs_status AS ENUM (
    'pending',
    'approved',
    'active',
    'completed'
);


ALTER TYPE public.enum_user_programs_status OWNER TO postgres;

--
-- Name: enum_users_role; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_users_role AS ENUM (
    'student',
    'faculty',
    'admin'
);


ALTER TYPE public.enum_users_role OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: SequelizeMeta; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."SequelizeMeta" (
    name character varying(255) NOT NULL
);


ALTER TABLE public."SequelizeMeta" OWNER TO postgres;

--
-- Name: approval_history; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.approval_history (
    id integer NOT NULL,
    "approvalId" integer NOT NULL,
    action public.enum_approval_history_action NOT NULL,
    "performedBy" integer NOT NULL,
    "previousStatus" public."enum_approval_history_previousStatus",
    "newStatus" public."enum_approval_history_newStatus",
    comments text,
    metadata jsonb,
    "ipAddress" inet,
    "userAgent" character varying(255),
    "processingTime" integer,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public.approval_history OWNER TO postgres;

--
-- Name: approval_history_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.approval_history_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.approval_history_id_seq OWNER TO postgres;

--
-- Name: approval_history_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.approval_history_id_seq OWNED BY public.approval_history.id;


--
-- Name: approvals; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.approvals (
    id integer NOT NULL,
    "studentId" integer NOT NULL,
    "facultyId" integer NOT NULL,
    type public.enum_approvals_type NOT NULL,
    status public.enum_approvals_status DEFAULT 'pending'::public.enum_approvals_status NOT NULL,
    "requestData" jsonb NOT NULL,
    comments text,
    "reviewedAt" timestamp with time zone,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    "processedAt" timestamp with time zone,
    "reviewedBy" integer,
    "processedBy" integer,
    priority public.enum_approvals_priority DEFAULT 'medium'::public.enum_approvals_priority NOT NULL,
    metadata jsonb
);


ALTER TABLE public.approvals OWNER TO postgres;

--
-- Name: approvals_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.approvals_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.approvals_id_seq OWNER TO postgres;

--
-- Name: approvals_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.approvals_id_seq OWNED BY public.approvals.id;


--
-- Name: courses; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.courses (
    id integer NOT NULL,
    code character varying(10) NOT NULL,
    name character varying(255) NOT NULL,
    credits integer DEFAULT 3 NOT NULL,
    description text,
    "semesterOffered" character varying(255) DEFAULT 'both'::character varying,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public.courses OWNER TO postgres;

--
-- Name: courses_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.courses_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.courses_id_seq OWNER TO postgres;

--
-- Name: courses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.courses_id_seq OWNED BY public.courses.id;


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notifications (
    id integer NOT NULL,
    "userId" integer NOT NULL,
    title character varying(255) NOT NULL,
    message text NOT NULL,
    type public.enum_notifications_type DEFAULT 'info'::public.enum_notifications_type NOT NULL,
    "isRead" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    priority public.enum_notifications_priority DEFAULT 'medium'::public.enum_notifications_priority NOT NULL,
    category public.enum_notifications_category DEFAULT 'academic'::public.enum_notifications_category NOT NULL,
    metadata jsonb,
    "expiresAt" timestamp with time zone,
    "actionUrl" character varying(255),
    "relatedId" integer,
    "relatedType" public."enum_notifications_relatedType"
);


ALTER TABLE public.notifications OWNER TO postgres;

--
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.notifications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.notifications_id_seq OWNER TO postgres;

--
-- Name: notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.notifications_id_seq OWNED BY public.notifications.id;


--
-- Name: prerequisites; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.prerequisites (
    id integer NOT NULL,
    "courseId" integer NOT NULL,
    "prerequisiteId" integer NOT NULL,
    "minimumGrade" character varying(2) DEFAULT 'D'::character varying,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public.prerequisites OWNER TO postgres;

--
-- Name: prerequisites_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.prerequisites_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.prerequisites_id_seq OWNER TO postgres;

--
-- Name: prerequisites_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.prerequisites_id_seq OWNED BY public.prerequisites.id;


--
-- Name: program_courses; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.program_courses (
    id integer NOT NULL,
    "programId" integer NOT NULL,
    "courseId" integer NOT NULL,
    "isRequired" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public.program_courses OWNER TO postgres;

--
-- Name: program_courses_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.program_courses_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.program_courses_id_seq OWNER TO postgres;

--
-- Name: program_courses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.program_courses_id_seq OWNED BY public.program_courses.id;


--
-- Name: programs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.programs (
    id integer NOT NULL,
    code character varying(10) NOT NULL,
    name character varying(255) NOT NULL,
    type public.enum_programs_type NOT NULL,
    "totalCredits" integer NOT NULL,
    description text,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public.programs OWNER TO postgres;

--
-- Name: programs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.programs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.programs_id_seq OWNER TO postgres;

--
-- Name: programs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.programs_id_seq OWNED BY public.programs.id;


--
-- Name: schedules; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.schedules (
    id integer NOT NULL,
    "studentId" integer NOT NULL,
    "courseId" integer NOT NULL,
    semester public.enum_schedules_semester NOT NULL,
    year integer NOT NULL,
    status public.enum_schedules_status DEFAULT 'planned'::public.enum_schedules_status NOT NULL,
    grade character varying(2),
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public.schedules OWNER TO postgres;

--
-- Name: schedules_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.schedules_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.schedules_id_seq OWNER TO postgres;

--
-- Name: schedules_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.schedules_id_seq OWNED BY public.schedules.id;


--
-- Name: user_programs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_programs (
    id integer NOT NULL,
    "userId" integer NOT NULL,
    "programId" integer NOT NULL,
    status public.enum_user_programs_status DEFAULT 'pending'::public.enum_user_programs_status NOT NULL,
    "enrollmentDate" timestamp with time zone,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public.user_programs OWNER TO postgres;

--
-- Name: user_programs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.user_programs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.user_programs_id_seq OWNER TO postgres;

--
-- Name: user_programs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.user_programs_id_seq OWNED BY public.user_programs.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username character varying(8) NOT NULL,
    password character varying(12) NOT NULL,
    role public.enum_users_role NOT NULL,
    "firstName" character varying(255) NOT NULL,
    "lastName" character varying(255) NOT NULL,
    email character varying(255),
    "advisorId" integer,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: approval_history id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.approval_history ALTER COLUMN id SET DEFAULT nextval('public.approval_history_id_seq'::regclass);


--
-- Name: approvals id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.approvals ALTER COLUMN id SET DEFAULT nextval('public.approvals_id_seq'::regclass);


--
-- Name: courses id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.courses ALTER COLUMN id SET DEFAULT nextval('public.courses_id_seq'::regclass);


--
-- Name: notifications id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications ALTER COLUMN id SET DEFAULT nextval('public.notifications_id_seq'::regclass);


--
-- Name: prerequisites id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prerequisites ALTER COLUMN id SET DEFAULT nextval('public.prerequisites_id_seq'::regclass);


--
-- Name: program_courses id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.program_courses ALTER COLUMN id SET DEFAULT nextval('public.program_courses_id_seq'::regclass);


--
-- Name: programs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.programs ALTER COLUMN id SET DEFAULT nextval('public.programs_id_seq'::regclass);


--
-- Name: schedules id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.schedules ALTER COLUMN id SET DEFAULT nextval('public.schedules_id_seq'::regclass);


--
-- Name: user_programs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_programs ALTER COLUMN id SET DEFAULT nextval('public.user_programs_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: SequelizeMeta; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."SequelizeMeta" (name) FROM stdin;
20250921214337-create-users-table.js
20250921214409-create-programs-table.js
20250921214446-create-courses-table.js
20250921214527-create-prerequisites-table.js
20250921214541-create-user-programs-table.js
20250921214611-create-schedules-table.js
20250921214636-create-approvals-table.js
20250921214649-create-notifications-table.js
20250921221949-create-program-courses-table.js
20250921222015-remove-program-id-from-courses.js
20250923013649-add-missing-fields-to-approvals.js
20250923013753-add-missing-fields-to-notifications.js
20250923013848-create-approval-history-table.js
\.


--
-- Data for Name: approval_history; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.approval_history (id, "approvalId", action, "performedBy", "previousStatus", "newStatus", comments, metadata, "ipAddress", "userAgent", "processingTime", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: approvals; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.approvals (id, "studentId", "facultyId", type, status, "requestData", comments, "reviewedAt", "createdAt", "updatedAt", "processedAt", "reviewedBy", "processedBy", priority, metadata) FROM stdin;
2	4	7	program_change	pending	{"action": "add", "reason": "Want to complement technical skills with business knowledge", "programId": 4, "programCode": "BA", "programName": "Business Analytics", "programType": "minor"}	\N	\N	2025-09-22 19:53:47.31-04	2025-09-22 19:53:47.31-04	\N	\N	\N	medium	\N
4	16	6	program_change	approved	{"action": "add", "reason": "Testing faculty approval workflow", "programId": 4, "programCode": "BA", "programName": "Business Analytics", "programType": "minor"}	Approved for testing purposes	2025-09-22 22:34:20.363-04	2025-09-22 22:09:36.608-04	2025-09-22 22:34:20.363-04	\N	\N	\N	medium	\N
5	16	6	program_change	cancelled	{"action": "add", "reason": "Testing comprehensive approval workflow system", "programId": 3, "programCode": "MTH", "programName": "Mathematics", "programType": "minor"}	\N	\N	2025-09-22 22:34:20.55-04	2025-09-22 22:36:46.916-04	\N	\N	\N	medium	\N
6	16	6	program_change	approved	{"action": "add", "reason": "Integration testing - adding minor program for academic breadth", "programId": 3, "programCode": "MTH", "programName": "Mathematics", "programType": "minor"}	Approved - meets requirements	2025-09-23 19:32:30.847-04	2025-09-22 22:36:46.965-04	2025-09-23 19:32:30.848-04	\N	\N	\N	medium	\N
7	16	6	program_change	denied	{"action": "remove", "reason": null, "programId": 4, "programCode": "BA", "programName": "Business Analytics", "programType": "minor"}	Missing prerequisites	2025-09-23 19:33:05.944-04	2025-09-23 08:21:12.937-04	2025-09-23 19:33:05.944-04	\N	\N	\N	medium	\N
8	16	6	program_change	denied	{"action": "remove", "reason": null, "programId": 4, "programCode": "BA", "programName": "Business Analytics", "programType": "minor"}	Insufficient information	2025-09-24 03:04:47.518-04	2025-09-23 08:24:45.246-04	2025-09-24 03:04:47.519-04	\N	\N	\N	medium	\N
10	16	6	program_change	approved	{"action": "remove", "reason": null, "programId": 4, "programCode": "BA", "programName": "Business Analytics", "programType": "minor"}	Yep, good job	2025-09-25 05:52:19.073-04	2025-09-23 08:35:33.678-04	2025-09-25 05:52:19.073-04	\N	\N	\N	medium	\N
18	16	6	program_change	approved	{"action": "remove", "reason": null, "programId": 2, "programCode": "BSITC", "programName": "Information Technology and Cybersecurity", "programType": "major"}	Yep, good job	2025-09-25 05:53:05.087-04	2025-09-25 05:50:57.066-04	2025-09-25 05:53:05.087-04	\N	\N	\N	medium	\N
9	16	6	program_change	denied	{"action": "remove", "reason": null, "programId": 1, "programCode": "BSCS", "programName": "Computer Science", "programType": "major"}	Get it done...	2025-09-25 05:54:58.342-04	2025-09-23 08:24:59.313-04	2025-09-25 05:54:58.342-04	\N	\N	\N	medium	\N
11	16	6	program_change	approved	{"action": "remove", "reason": null, "programId": 4, "programCode": "BA", "programName": "Business Analytics", "programType": "minor"}	Yep, good job	2025-09-25 05:55:06.48-04	2025-09-23 08:35:53.653-04	2025-09-25 05:55:06.48-04	\N	\N	\N	medium	\N
12	16	6	program_change	approved	{"action": "remove", "reason": null, "programId": 4, "programCode": "BA", "programName": "Business Analytics", "programType": "minor"}	Yep, good job	2025-09-25 05:55:11.769-04	2025-09-23 08:37:00.563-04	2025-09-25 05:55:11.769-04	\N	\N	\N	medium	\N
13	16	6	program_change	approved	{"action": "remove", "reason": null, "programId": 4, "programCode": "BA", "programName": "Business Analytics", "programType": "minor"}	Yep, good job	2025-09-25 05:55:16.133-04	2025-09-23 08:43:01.903-04	2025-09-25 05:55:16.133-04	\N	\N	\N	medium	\N
14	16	6	program_change	approved	{"action": "remove", "reason": null, "programId": 4, "programCode": "BA", "programName": "Business Analytics", "programType": "minor"}	Yep, good job	2025-09-25 05:55:20.351-04	2025-09-23 08:43:32.762-04	2025-09-25 05:55:20.351-04	\N	\N	\N	medium	\N
15	16	6	program_change	denied	{"action": "remove", "reason": null, "programId": 1, "programCode": "BSCS", "programName": "Computer Science", "programType": "major"}	Get it done...	2025-09-25 05:55:34.913-04	2025-09-23 08:53:07.833-04	2025-09-25 05:55:34.913-04	\N	\N	\N	medium	\N
16	16	6	program_change	approved	{"action": "remove", "reason": null, "programId": 3, "programCode": "MTH", "programName": "Mathematics", "programType": "minor"}	Yep, good job	2025-09-25 05:55:40.186-04	2025-09-25 05:50:51.935-04	2025-09-25 05:55:40.186-04	\N	\N	\N	medium	\N
17	16	6	program_change	approved	{"action": "remove", "reason": null, "programId": 4, "programCode": "BA", "programName": "Business Analytics", "programType": "minor"}	Yep, good job	2025-09-25 05:55:49.854-04	2025-09-25 05:50:54.23-04	2025-09-25 05:55:49.854-04	\N	\N	\N	medium	\N
19	16	6	program_change	denied	{"action": "remove", "reason": null, "programId": 1, "programCode": "BSCS", "programName": "Computer Science", "programType": "major"}	Get it done...	2025-09-25 05:55:56.845-04	2025-09-25 05:54:11.585-04	2025-09-25 05:55:56.845-04	\N	\N	\N	medium	\N
20	16	6	program_change	approved	{"action": "remove", "reason": null, "programId": 3, "programCode": "MTH", "programName": "Mathematics", "programType": "minor"}	Yep, good job	2025-09-25 05:56:08.342-04	2025-09-25 05:54:22.179-04	2025-09-25 05:56:08.342-04	\N	\N	\N	medium	\N
21	16	6	program_change	approved	{"action": "remove", "reason": null, "programId": 4, "programCode": "BA", "programName": "Business Analytics", "programType": "minor"}	Yep, good job	2025-09-25 05:56:16.725-04	2025-09-25 05:54:25.121-04	2025-09-25 05:56:16.725-04	\N	\N	\N	medium	\N
22	16	6	program_change	approved	{"action": "remove", "reason": null, "programId": 2, "programCode": "BSITC", "programName": "Information Technology and Cybersecurity", "programType": "major"}	Yep, good job	2025-09-25 05:56:23.83-04	2025-09-25 05:54:27.319-04	2025-09-25 05:56:23.83-04	\N	\N	\N	medium	\N
23	16	6	program_change	approved	{"action": "remove", "reason": null, "programId": 3, "programCode": "MTH", "programName": "Mathematics", "programType": "minor"}	Approved by faculty advisor	2025-09-25 06:59:48.263-04	2025-09-25 06:59:00.612-04	2025-09-25 06:59:48.264-04	\N	\N	\N	medium	\N
24	16	6	program_change	approved	{"action": "remove", "reason": null, "programId": 4, "programCode": "BA", "programName": "Business Analytics", "programType": "minor"}	Approved by faculty advisor	2025-09-25 06:59:52.469-04	2025-09-25 06:59:02.991-04	2025-09-25 06:59:52.469-04	\N	\N	\N	medium	\N
25	16	6	program_change	approved	{"action": "remove", "reason": null, "programId": 2, "programCode": "BSITC", "programName": "Information Technology and Cybersecurity", "programType": "major"}	Approved by faculty advisor	2025-09-25 06:59:54.752-04	2025-09-25 06:59:06.446-04	2025-09-25 06:59:54.752-04	\N	\N	\N	medium	\N
26	16	6	program_change	approved	{"action": "remove", "reason": null, "programId": 3, "programCode": "MTH", "programName": "Mathematics", "programType": "minor"}	Approved by faculty advisor	2025-09-25 07:11:21.255-04	2025-09-25 07:10:40.369-04	2025-09-25 07:11:21.255-04	\N	\N	\N	medium	\N
27	16	6	program_change	approved	{"action": "remove", "reason": null, "programId": 4, "programCode": "BA", "programName": "Business Analytics", "programType": "minor"}	Approved by faculty advisor	2025-09-25 07:11:25.127-04	2025-09-25 07:10:43.615-04	2025-09-25 07:11:25.127-04	\N	\N	\N	medium	\N
28	16	6	program_change	approved	{"action": "remove", "reason": null, "programId": 2, "programCode": "BSITC", "programName": "Information Technology and Cybersecurity", "programType": "major"}	Approved by faculty advisor	2025-09-25 07:11:30.094-04	2025-09-25 07:10:45.366-04	2025-09-25 07:11:30.094-04	\N	\N	\N	medium	\N
29	2	6	program_change	pending	{"action": "add", "reason": null, "programId": 2, "programCode": "BSITC", "programName": "Information Technology and Cybersecurity", "programType": "major"}	\N	\N	2025-09-25 13:40:31.428-04	2025-09-25 13:40:31.428-04	\N	\N	\N	medium	\N
\.


--
-- Data for Name: courses; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.courses (id, code, name, credits, description, "semesterOffered", "createdAt", "updatedAt") FROM stdin;
1	CS1180	Computer Science I (IW)	4	Introduction to object-oriented programming, variables, data types, control flow, arrays, and methods.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
2	CS1180L	Computer Science I Laboratory	0	Required laboratory for CS 1180.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
3	CS1181	Computer Science II (IW)	4	Advanced programming concepts and data structures.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
4	CS1181L	Computer Science II Laboratory	0	Required laboratory for CS 1181.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
5	CS2200	Discrete Structures and Their Algorithms	4	Focuses on discrete structures, algorithms, and formal argumentation for computer science.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
6	CS2200R	Discrete Structures and Their Algorithms Recitation	0	Required recitation for CS 2200.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
7	CS3100	Data Structures and Algorithms	3	Implementation of data and control structures, with an introduction to complexity and analysis.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
8	CS3180	Comparative Languages	3	Explores fundamental concepts of modern programming languages.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
9	CS3200	Theoretical Foundations of Computing	3	Introduction to formal languages, automata, and computability theory.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
10	CEG2350	Operating System Concepts and Usage	4	Introduction to Linux and Windows operating systems, including scripting and networking.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
11	CEG3310	Computer Organization	4	Covers the organization and operation of digital computers.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
12	CEG4110	Introduction to Software Engineering (IW)	3	Concepts of software engineering, including development life-cycles, design, and project management.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
13	CEG4980	Team Projects I (IW)	3	A summative team design project.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
14	CEG4981	Team Projects II (IW)	3	Continuation of CEG 4980, where a team implements and tests a system design.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
15	CEG2170	Introduction to C Programming for Scientists and Engineers	4	Basic engineering problem solving using the C programming language. Topics include loops, selection, input/output, functions, arrays, pointers, and dynamic memory.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
17	CEG2400	Introduction to PC Networking	3	Introduction to networking technologies, including infrastructure, protocols, administration, and security.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
18	CEG2410	System Administration	3	Install, configure, and maintain a modern server-based operating system.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
19	CEG3400	Introduction to Cyber Security	3	Essential security knowledge in modern cyberspace, covering data, host, infrastructure, human, and economics.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
20	CEG3410	Introduction to Digital Forensics	3	Digital forensics in computers and networks, including how to collect, interpret, and use digital materials.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
21	CEG4424	Security Attacks and Defenses (IW)	3	Explores cyber attacks and defenses with hands-on labs in a virtual environment.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
22	CEG4430	Cyber Network Security	3	Focuses on security vulnerabilities, threats, attacks, and mitigation in cyber networks.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
25	CS1000	Technology and Society (GI, IW)	3	Examines the consequences of technology on society, exploring social, ethical, and legal topics.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
26	CS1160	Introduction to Computer Programming	4	Basic concepts of programming in Python, including input/output, data types, and object-oriented design.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
28	CS2800	Web Development I	3	Introduction to web design using HTML, CSS, and client-side scripting like JavaScript.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
29	CS3170	Mobile Application Development	3	Project-focused course on developing software for mobile devices, specifically iOS.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
30	CS3700	Introduction to Databases & Modeling	3	Relational client-server database design and access techniques, including SQL.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
31	MIS3000	Fundamentals of Information Systems	3	Introduces contemporary information systems and their value in a global organization. Covers key components like people, software, hardware, data, and networks.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
32	MIS3810	Introduction to Business Data	3	An introduction to identifying, gathering, managing, visualizing, and analyzing data for business decision-making.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
33	MIS3820	Data Mining for Business	3	Examines data mining tools and techniques for recognizing patterns and making predictions.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
34	MIS3840	Data Visualization for Business	3	Introduces principles and techniques of data visualization in business.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
35	EC3170	Intermediate Macroeconomics	3	Analysis of national economic problems including inflation, unemployment, and public policy.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
36	EC4090	Introduction to Econometrics	3	Use of statistical techniques to manage and analyze data and create econometric models.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
37	EC4120	Economic Forecasting	3	Techniques and theories used in forecasting.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
38	EC4440	Problems in Economic Development	3	Explores theories of economic development and their relationship to poverty.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
39	FIN3220	Financial Data Analytics	3	Introduction to financial data analytics and the application of financial data sets.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
40	MIS4300	Business Analytics	3	Business intelligence, data visualization, and data warehousing.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
41	MIS4600	Geographic Information Systems for Business	3	Principles and tools for creating and managing geographic data in business decision-making.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
42	MIS4700	Data Science for Business Applications	3	Overview of the data analytics pipeline, from collection to modeling and interpretation.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
43	MKT3500	Marketing Research and Decision Making	3	Provides the process and techniques of marketing research.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
44	MKT4100	Digital Marketing	3	Basic principles of internet marketing, including search engine optimization and web analytics.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
45	MKT4650	Marketing Analytics	3	Analysis of online and internal company data with an emphasis on application and recommendations.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
46	MKT4670	Marketing Analytics: Tools and Insights	3	Hands-on experience with analytical tools for marketing decisions.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
47	MKT4690	Marketing Analytics: Big Data and Predictions	3	Learn predictive analytics, data mining, and other methods for big data.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
48	SCM4250	Supply Chain Information Management	3	Practices and technologies for managing supply chain information.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
49	MTH2300	Calculus I	4	Covers limits, derivatives, applications of the derivative, and the definite integral.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
50	MTH2310	Calculus II	4	Integration techniques, applications of integrals, infinite sequences and series, and Taylor and Maclaurin Series.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
51	MTH2530	Elementary Linear Algebra	3	Covers matrices, linear systems of equations, determinants, vector spaces, and eigenvalues.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
52	MTH2320	Calculus III	4	Vector functions, partial derivatives, multiple integrals, and vector fields.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
53	MTH2330	Differential Equations	3	Elementary first-order equations, linear equations, and Laplace transforms.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
54	MTH2350	Differential Equations with Matrix Algebra	4	Introduction to differential equations combined with matrix theory.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
55	MTH2570	Discrete Mathematics for Computing	4	Discrete mathematics with an emphasis on mathematical induction and algorithm analysis.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
56	MTH2800	Writing Mathematical Proofs	3	Introduction to logic and techniques used in mathematical proofs.	both	2025-09-21 18:40:42.018-04	2025-09-21 18:40:42.018-04
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notifications (id, "userId", title, message, type, "isRead", "createdAt", "updatedAt", priority, category, metadata, "expiresAt", "actionUrl", "relatedId", "relatedType") FROM stdin;
3	12	Welcome to DegreeAdmin	Your account has been created by system administrator Lisa Thompson. Your role is: student.	info	f	2025-09-22 21:06:43.203-04	2025-09-22 21:06:43.203-04	medium	academic	\N	\N	\N	\N	\N
4	13	Welcome to DegreeAdmin	Your account has been created by system administrator Lisa Thompson. Your role is: student.	info	f	2025-09-22 21:06:56.956-04	2025-09-22 21:06:56.956-04	medium	academic	\N	\N	\N	\N	\N
5	14	Welcome to DegreeAdmin	Your account has been created by system administrator Lisa Thompson. Your role is: student.	info	f	2025-09-22 21:07:37.037-04	2025-09-22 21:07:37.037-04	medium	academic	\N	\N	\N	\N	\N
6	14	Role Updated	Your role has been changed from student to faculty by administrator Lisa Thompson.	info	f	2025-09-22 21:07:37.064-04	2025-09-22 21:07:37.064-04	medium	academic	\N	\N	\N	\N	\N
7	14	Role Updated	Your role has been changed from faculty to student by administrator Lisa Thompson.	info	f	2025-09-22 21:07:37.077-04	2025-09-22 21:07:37.077-04	medium	academic	\N	\N	\N	\N	\N
12	6	New Advisee Assigned	Student Updated TestUser (newuseec) has been assigned to you by administrator Lisa Thompson.	info	f	2025-09-22 21:08:11.507-04	2025-09-22 21:08:11.507-04	medium	academic	\N	\N	\N	\N	\N
14	6	Advisee Unassigned	Student Updated TestUser (newuseec) has been unassigned from you by administrator Lisa Thompson.	info	f	2025-09-22 21:08:11.518-04	2025-09-22 21:08:11.518-04	medium	academic	\N	\N	\N	\N	\N
19	6	New Advisee Assigned	Student Updated TestUser (newuseha) has been assigned to you by administrator Lisa Thompson.	info	f	2025-09-22 22:09:36.736-04	2025-09-22 22:09:36.736-04	medium	academic	\N	\N	\N	\N	\N
21	6	Advisee Unassigned	Student Updated TestUser (newuseha) has been unassigned from you by administrator Lisa Thompson.	info	f	2025-09-22 22:09:36.746-04	2025-09-22 22:09:36.746-04	medium	academic	\N	\N	\N	\N	\N
22	16	Request Approved	Your program change request has been approved by Dr. John Anderson. Added to minor: BA Comments: Approved for testing purposes	success	f	2025-09-22 22:34:20.369-04	2025-09-22 22:34:20.369-04	medium	academic	\N	\N	\N	\N	\N
27	6	New Advisee Assigned	Student Updated TestUser (newusecb) has been assigned to you by administrator Lisa Thompson.	info	f	2025-09-22 22:34:20.486-04	2025-09-22 22:34:20.486-04	medium	academic	\N	\N	\N	\N	\N
29	6	Advisee Unassigned	Student Updated TestUser (newusecb) has been unassigned from you by administrator Lisa Thompson.	info	f	2025-09-22 22:34:20.496-04	2025-09-22 22:34:20.496-04	medium	academic	\N	\N	\N	\N	\N
30	13	Advisor Assigned	You have been assigned to advisor Dr. Michael Garcia by administrator Lisa Thompson.	info	f	2025-09-22 23:26:28.438-04	2025-09-22 23:26:28.438-04	medium	academic	\N	\N	\N	\N	\N
31	8	New Advisee Assigned	Student Test User (newusera) has been assigned to you by administrator Lisa Thompson.	info	f	2025-09-22 23:26:28.442-04	2025-09-22 23:26:28.442-04	medium	academic	\N	\N	\N	\N	\N
32	16	Request Approved	Your program change request has been approved by Dr. John Anderson. Added to minor: MTH Comments: Approved - meets requirements	success	f	2025-09-23 19:32:30.854-04	2025-09-23 19:32:30.854-04	medium	academic	\N	\N	\N	\N	\N
33	16	Request Denied	Your program change request has been denied by Dr. John Anderson. Reason: Missing prerequisites	error	f	2025-09-23 19:33:05.949-04	2025-09-23 19:33:05.949-04	medium	academic	\N	\N	\N	\N	\N
34	16	Request Denied	Your program change request has been denied by Dr. John Anderson. Reason: Insufficient information	error	f	2025-09-24 03:04:47.53-04	2025-09-24 03:04:47.53-04	medium	academic	\N	\N	\N	\N	\N
36	6	New Advisee Assigned	Student Test User (testuser) has been assigned to you by administrator Lisa Thompson.	info	f	2025-09-24 19:26:48.289-04	2025-09-24 19:26:48.289-04	medium	academic	\N	\N	\N	\N	\N
37	13	Advisor Unassigned	Your advisor assignment has been removed by administrator Lisa Thompson.	info	f	2025-09-24 20:02:15.437-04	2025-09-24 20:02:15.437-04	medium	academic	\N	\N	\N	\N	\N
38	8	Advisee Unassigned	Student Test User (newusera) has been unassigned from you by administrator Lisa Thompson.	info	f	2025-09-24 20:02:15.44-04	2025-09-24 20:02:15.44-04	medium	academic	\N	\N	\N	\N	\N
39	14	Advisor Assigned	You have been assigned to advisor Dr. Michael Garcia by administrator Lisa Thompson.	info	f	2025-09-24 20:02:23.109-04	2025-09-24 20:02:23.109-04	medium	academic	\N	\N	\N	\N	\N
40	8	New Advisee Assigned	Student Updated TestUser (newusech) has been assigned to you by administrator Lisa Thompson.	info	f	2025-09-24 20:02:23.11-04	2025-09-24 20:02:23.11-04	medium	academic	\N	\N	\N	\N	\N
44	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	f	2025-09-25 05:52:19.078-04	2025-09-25 05:52:19.078-04	medium	academic	\N	\N	\N	\N	\N
45	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	f	2025-09-25 05:53:05.091-04	2025-09-25 05:53:05.091-04	medium	academic	\N	\N	\N	\N	\N
46	16	Request Denied	Your program change request has been denied by Dr. John Anderson. Reason: Get it done...	error	f	2025-09-25 05:54:58.347-04	2025-09-25 05:54:58.347-04	medium	academic	\N	\N	\N	\N	\N
47	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	f	2025-09-25 05:55:06.484-04	2025-09-25 05:55:06.484-04	medium	academic	\N	\N	\N	\N	\N
48	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	f	2025-09-25 05:55:11.772-04	2025-09-25 05:55:11.772-04	medium	academic	\N	\N	\N	\N	\N
49	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	f	2025-09-25 05:55:16.141-04	2025-09-25 05:55:16.141-04	medium	academic	\N	\N	\N	\N	\N
50	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	f	2025-09-25 05:55:20.355-04	2025-09-25 05:55:20.355-04	medium	academic	\N	\N	\N	\N	\N
51	16	Request Denied	Your program change request has been denied by Dr. John Anderson. Reason: Get it done...	error	f	2025-09-25 05:55:34.92-04	2025-09-25 05:55:34.92-04	medium	academic	\N	\N	\N	\N	\N
52	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	f	2025-09-25 05:55:40.19-04	2025-09-25 05:55:40.19-04	medium	academic	\N	\N	\N	\N	\N
53	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	f	2025-09-25 05:55:49.861-04	2025-09-25 05:55:49.861-04	medium	academic	\N	\N	\N	\N	\N
54	16	Request Denied	Your program change request has been denied by Dr. John Anderson. Reason: Get it done...	error	f	2025-09-25 05:55:56.849-04	2025-09-25 05:55:56.849-04	medium	academic	\N	\N	\N	\N	\N
55	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	f	2025-09-25 05:56:08.346-04	2025-09-25 05:56:08.346-04	medium	academic	\N	\N	\N	\N	\N
56	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	f	2025-09-25 05:56:16.729-04	2025-09-25 05:56:16.729-04	medium	academic	\N	\N	\N	\N	\N
57	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	f	2025-09-25 05:56:23.834-04	2025-09-25 05:56:23.834-04	medium	academic	\N	\N	\N	\N	\N
58	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Approved by faculty advisor	success	f	2025-09-25 06:59:48.269-04	2025-09-25 06:59:48.269-04	medium	academic	\N	\N	\N	\N	\N
59	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Approved by faculty advisor	success	f	2025-09-25 06:59:52.473-04	2025-09-25 06:59:52.473-04	medium	academic	\N	\N	\N	\N	\N
60	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Approved by faculty advisor	success	f	2025-09-25 06:59:54.756-04	2025-09-25 06:59:54.756-04	medium	academic	\N	\N	\N	\N	\N
61	16	Request Approved	Your program change request has been approved by Dr. John Anderson. Removed from minor: MTH Comments: Approved by faculty advisor	success	f	2025-09-25 07:11:21.261-04	2025-09-25 07:11:21.261-04	medium	academic	\N	\N	\N	\N	\N
62	16	Request Approved	Your program change request has been approved by Dr. John Anderson. Removed from minor: BA Comments: Approved by faculty advisor	success	f	2025-09-25 07:11:25.132-04	2025-09-25 07:11:25.132-04	medium	academic	\N	\N	\N	\N	\N
63	16	Request Approved	Your program change request has been approved by Dr. John Anderson. Removed from major: BSITC Comments: Approved by faculty advisor	success	f	2025-09-25 07:11:30.099-04	2025-09-25 07:11:30.099-04	medium	academic	\N	\N	\N	\N	\N
\.


--
-- Data for Name: prerequisites; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.prerequisites (id, "courseId", "prerequisiteId", "minimumGrade", "createdAt", "updatedAt") FROM stdin;
1	3	1	C	2025-09-22 03:10:42.968-04	2025-09-22 03:10:42.968-04
2	7	3	C	2025-09-22 03:10:42.968-04	2025-09-22 03:10:42.968-04
3	8	7	C	2025-09-22 03:10:42.968-04	2025-09-22 03:10:42.968-04
4	9	7	C	2025-09-22 03:10:42.968-04	2025-09-22 03:10:42.968-04
5	50	49	D	2025-09-22 03:10:42.968-04	2025-09-22 03:10:42.968-04
6	52	50	D	2025-09-22 03:10:42.968-04	2025-09-22 03:10:42.968-04
7	53	50	D	2025-09-22 03:10:42.968-04	2025-09-22 03:10:42.968-04
8	51	49	D	2025-09-22 03:10:42.968-04	2025-09-22 03:10:42.968-04
9	32	31	C	2025-09-22 03:10:42.968-04	2025-09-22 03:10:42.968-04
10	33	31	D	2025-09-22 03:10:42.968-04	2025-09-22 03:10:42.968-04
11	40	31	D	2025-09-22 03:10:42.968-04	2025-09-22 03:10:42.968-04
12	18	17	D	2025-09-22 03:10:42.968-04	2025-09-22 03:10:42.968-04
13	19	10	C	2025-09-22 03:10:42.968-04	2025-09-22 03:10:42.968-04
14	21	19	D	2025-09-22 03:10:42.968-04	2025-09-22 03:10:42.968-04
\.


--
-- Data for Name: program_courses; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.program_courses (id, "programId", "courseId", "isRequired", "createdAt", "updatedAt") FROM stdin;
113	1	1	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
114	1	2	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
115	1	3	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
116	1	4	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
117	1	5	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
118	1	6	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
119	1	7	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
120	1	8	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
121	1	9	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
122	1	10	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
123	1	11	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
124	1	12	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
125	1	13	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
126	1	14	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
127	2	15	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
128	2	10	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
129	2	17	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
130	2	18	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
131	2	19	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
132	2	20	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
133	2	21	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
134	2	22	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
135	2	13	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
136	2	14	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
137	2	25	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
138	2	26	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
139	2	1	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
140	2	28	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
141	2	29	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
142	2	30	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
143	3	49	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
144	3	50	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
145	3	51	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
146	3	52	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
147	3	53	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
148	3	54	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
149	3	55	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
150	3	56	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
151	4	31	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
152	4	32	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
153	4	33	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
154	4	34	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
155	4	35	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
156	4	36	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
157	4	37	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
158	4	38	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
159	4	39	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
160	4	40	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
161	4	41	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
162	4	42	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
163	4	43	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
164	4	44	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
165	4	45	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
166	4	46	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
167	4	47	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
168	4	48	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04
\.


--
-- Data for Name: programs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.programs (id, code, name, type, "totalCredits", description, "createdAt", "updatedAt") FROM stdin;
1	BSCS	Computer Science	major	120	Bachelor of Science in Computer Science program	2025-09-21 18:40:36.195-04	2025-09-21 18:40:36.195-04
2	BSITC	Information Technology and Cybersecurity	major	120	Bachelor of Science in Information Technology and Cybersecurity program	2025-09-21 18:40:36.195-04	2025-09-21 18:40:36.195-04
3	MTH	Mathematics	minor	18	Mathematics minor program	2025-09-21 18:40:36.195-04	2025-09-21 18:40:36.195-04
4	BA	Business Analytics	minor	18	Business Analytics minor program	2025-09-21 18:40:36.195-04	2025-09-21 18:40:36.195-04
\.


--
-- Data for Name: schedules; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.schedules (id, "studentId", "courseId", semester, year, status, grade, "createdAt", "updatedAt") FROM stdin;
5	2	3	spring	2025	planned	\N	2025-09-22 19:53:47.28-04	2025-09-22 19:53:47.28-04
15	16	12	fall	2025	completed	\N	2025-09-23 13:19:20.578-04	2025-09-23 13:51:01.906-04
16	16	3	fall	2025	completed	\N	2025-09-23 13:19:25.616-04	2025-09-23 13:51:03.707-04
17	16	49	fall	2025	completed	\N	2025-09-23 13:19:33.23-04	2025-09-23 13:51:05.732-04
18	16	30	fall	2025	completed	\N	2025-09-23 13:20:47.557-04	2025-09-23 13:51:07.276-04
22	16	36	fall	2027	completed	\N	2025-09-23 13:48:03.104-04	2025-09-23 13:51:11.968-04
20	16	19	fall	2026	completed	\N	2025-09-23 13:22:30.642-04	2025-09-23 13:51:14.161-04
21	16	12	fall	2026	completed	\N	2025-09-23 13:22:42.457-04	2025-09-23 13:51:15.734-04
4	2	1	fall	2024	completed	\N	2025-09-22 19:53:47.265-04	2025-09-23 14:22:57.278-04
23	16	25	fall	2027	completed	\N	2025-09-23 17:31:14.368-04	2025-09-23 17:31:45.588-04
24	4	19	fall	2025	completed	\N	2025-09-23 17:34:58.845-04	2025-09-23 17:35:03.527-04
25	16	9	fall	2025	completed	\N	2025-09-25 13:22:53.516-04	2025-09-25 13:23:03.752-04
14	16	15	fall	2025	completed	\N	2025-09-23 13:18:50.309-04	2025-09-25 13:23:19.841-04
\.


--
-- Data for Name: user_programs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.user_programs (id, "userId", "programId", status, "enrollmentDate", "createdAt", "updatedAt") FROM stdin;
2	2	1	active	2025-09-22 18:46:12.865-04	2025-09-22 18:46:12.865-04	2025-09-22 18:46:12.865-04
3	2	3	active	2025-09-22 18:46:12.87-04	2025-09-22 18:46:12.87-04	2025-09-22 18:46:12.87-04
7	4	1	active	2025-09-22 18:46:12.888-04	2025-09-22 18:46:12.888-04	2025-09-22 18:46:12.888-04
8	4	2	active	2025-09-22 18:46:12.893-04	2025-09-22 18:46:12.893-04	2025-09-22 18:46:12.893-04
9	4	3	active	2025-09-22 18:46:12.897-04	2025-09-22 18:46:12.897-04	2025-09-22 18:46:12.897-04
16	16	1	active	2025-09-22 21:51:23.334-04	2025-09-22 21:51:23.334-04	2025-09-22 21:51:23.334-04
20	25	1	active	2025-09-25 05:31:43.47935-04	2025-09-25 05:31:43.47935-04	2025-09-25 05:31:43.47935-04
21	25	3	active	2025-09-25 05:31:43.47935-04	2025-09-25 05:31:43.47935-04	2025-09-25 05:31:43.47935-04
22	25	4	active	2025-09-25 05:31:43.47935-04	2025-09-25 05:31:43.47935-04	2025-09-25 05:31:43.47935-04
23	26	1	active	2025-09-25 05:31:43.47935-04	2025-09-25 05:31:43.47935-04	2025-09-25 05:31:43.47935-04
24	26	2	active	2025-09-25 05:31:43.47935-04	2025-09-25 05:31:43.47935-04	2025-09-25 05:31:43.47935-04
25	26	3	active	2025-09-25 05:31:43.47935-04	2025-09-25 05:31:43.47935-04	2025-09-25 05:31:43.47935-04
26	26	4	active	2025-09-25 05:31:43.47935-04	2025-09-25 05:31:43.47935-04	2025-09-25 05:31:43.47935-04
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, username, password, role, "firstName", "lastName", email, "advisorId", "createdAt", "updatedAt") FROM stdin;
16	mydegree	TempPass123!	student	Test	Student	mydegree@test.edu	6	2025-09-22 21:51:23.315-04	2025-09-22 21:51:23.325-04
13	newusera	TempPass128!	student	Test	User	newusera@test.edu	\N	2025-09-22 21:06:56.946-04	2025-09-24 20:02:15.431-04
14	newusech	TempPass128!	student	Updated	TestUser	updated1758589657047@test.edu	8	2025-09-22 21:07:37.03-04	2025-09-24 20:02:23.108-04
2	planacad	TempPass124!	student	Updated	Smith	bob.smith@wright.edu	6	2025-09-21 18:40:29.721-04	2025-09-24 23:20:55.855-04
25	schdlman	TempPass125!	student	Carol	Martinez	carol.martinez@wright.edu	6	2025-09-25 05:31:43.47935-04	2025-09-25 05:31:43.47935-04
26	futurgrd	TempPass127!	student	Emma	Thompson	emma.thompson@wright.edu	7	2025-09-25 05:31:43.47935-04	2025-09-25 05:31:43.47935-04
4	coursest	TempPass126!	student	David	Wilson	david.wilson@wright.edu	7	2025-09-21 18:40:29.721-04	2025-09-21 18:40:29.721-04
6	facultad	FacPass123!@	faculty	Dr. John	Anderson	john.anderson@wright.edu	\N	2025-09-21 18:40:29.721-04	2025-09-21 18:40:29.721-04
7	advising	FacPass124!@	faculty	Dr. Sarah	Miller	sarah.miller@wright.edu	\N	2025-09-21 18:40:29.721-04	2025-09-21 18:40:29.721-04
8	instruct	FacPass125!@	faculty	Dr. Michael	Garcia	michael.garcia@wright.edu	\N	2025-09-21 18:40:29.721-04	2025-09-21 18:40:29.721-04
9	mainsyst	AdminPass1!@	admin	Lisa	Thompson	lisa.thompson@wright.edu	\N	2025-09-21 18:40:29.721-04	2025-09-21 18:40:29.721-04
10	sysmaint	AdminPass2!@	admin	Mark	Rodriguez	mark.rodriguez@wright.edu	\N	2025-09-21 18:40:29.721-04	2025-09-21 18:40:29.721-04
12	testusrd	TempPass128!	student	Test	User	testusrd@test.edu	\N	2025-09-22 21:06:43.19-04	2025-09-22 21:06:43.19-04
\.


--
-- Name: approval_history_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.approval_history_id_seq', 1, false);


--
-- Name: approvals_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.approvals_id_seq', 29, true);


--
-- Name: courses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.courses_id_seq', 1, false);


--
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.notifications_id_seq', 63, true);


--
-- Name: prerequisites_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.prerequisites_id_seq', 14, true);


--
-- Name: program_courses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.program_courses_id_seq', 168, true);


--
-- Name: programs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.programs_id_seq', 1, false);


--
-- Name: schedules_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.schedules_id_seq', 25, true);


--
-- Name: user_programs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.user_programs_id_seq', 26, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 26, true);


--
-- Name: SequelizeMeta SequelizeMeta_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."SequelizeMeta"
    ADD CONSTRAINT "SequelizeMeta_pkey" PRIMARY KEY (name);


--
-- Name: approval_history approval_history_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.approval_history
    ADD CONSTRAINT approval_history_pkey PRIMARY KEY (id);


--
-- Name: approvals approvals_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.approvals
    ADD CONSTRAINT approvals_pkey PRIMARY KEY (id);


--
-- Name: courses courses_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.courses
    ADD CONSTRAINT courses_code_key UNIQUE (code);


--
-- Name: courses courses_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.courses
    ADD CONSTRAINT courses_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: prerequisites prerequisites_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prerequisites
    ADD CONSTRAINT prerequisites_pkey PRIMARY KEY (id);


--
-- Name: program_courses program_courses_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.program_courses
    ADD CONSTRAINT program_courses_pkey PRIMARY KEY (id);


--
-- Name: programs programs_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.programs
    ADD CONSTRAINT programs_code_key UNIQUE (code);


--
-- Name: programs programs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.programs
    ADD CONSTRAINT programs_pkey PRIMARY KEY (id);


--
-- Name: schedules schedules_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.schedules
    ADD CONSTRAINT schedules_pkey PRIMARY KEY (id);


--
-- Name: prerequisites unique_course_prerequisite; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prerequisites
    ADD CONSTRAINT unique_course_prerequisite UNIQUE ("courseId", "prerequisiteId");


--
-- Name: program_courses unique_program_course; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.program_courses
    ADD CONSTRAINT unique_program_course UNIQUE ("programId", "courseId");


--
-- Name: schedules unique_student_course_semester; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.schedules
    ADD CONSTRAINT unique_student_course_semester UNIQUE ("studentId", "courseId", semester, year);


--
-- Name: user_programs user_programs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_programs
    ADD CONSTRAINT user_programs_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- Name: approval_history_approval_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX approval_history_approval_id ON public.approval_history USING btree ("approvalId");


--
-- Name: approval_history_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX approval_history_created_at ON public.approval_history USING btree ("createdAt");


--
-- Name: approval_history_performed_by; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX approval_history_performed_by ON public.approval_history USING btree ("performedBy");


--
-- Name: approval_history approval_history_approvalId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.approval_history
    ADD CONSTRAINT "approval_history_approvalId_fkey" FOREIGN KEY ("approvalId") REFERENCES public.approvals(id) ON DELETE CASCADE;


--
-- Name: approval_history approval_history_performedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.approval_history
    ADD CONSTRAINT "approval_history_performedBy_fkey" FOREIGN KEY ("performedBy") REFERENCES public.users(id);


--
-- Name: approvals approvals_facultyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.approvals
    ADD CONSTRAINT "approvals_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES public.users(id);


--
-- Name: approvals approvals_processedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.approvals
    ADD CONSTRAINT "approvals_processedBy_fkey" FOREIGN KEY ("processedBy") REFERENCES public.users(id);


--
-- Name: approvals approvals_reviewedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.approvals
    ADD CONSTRAINT "approvals_reviewedBy_fkey" FOREIGN KEY ("reviewedBy") REFERENCES public.users(id);


--
-- Name: approvals approvals_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.approvals
    ADD CONSTRAINT "approvals_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public.users(id);


--
-- Name: notifications notifications_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id);


--
-- Name: prerequisites prerequisites_courseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prerequisites
    ADD CONSTRAINT "prerequisites_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES public.courses(id);


--
-- Name: prerequisites prerequisites_prerequisiteId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prerequisites
    ADD CONSTRAINT "prerequisites_prerequisiteId_fkey" FOREIGN KEY ("prerequisiteId") REFERENCES public.courses(id);


--
-- Name: program_courses program_courses_courseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.program_courses
    ADD CONSTRAINT "program_courses_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES public.courses(id);


--
-- Name: program_courses program_courses_programId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.program_courses
    ADD CONSTRAINT "program_courses_programId_fkey" FOREIGN KEY ("programId") REFERENCES public.programs(id);


--
-- Name: schedules schedules_courseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.schedules
    ADD CONSTRAINT "schedules_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES public.courses(id);


--
-- Name: schedules schedules_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.schedules
    ADD CONSTRAINT "schedules_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public.users(id);


--
-- Name: user_programs user_programs_programId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_programs
    ADD CONSTRAINT "user_programs_programId_fkey" FOREIGN KEY ("programId") REFERENCES public.programs(id);


--
-- Name: user_programs user_programs_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_programs
    ADD CONSTRAINT "user_programs_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id);


--
-- Name: users users_advisorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "users_advisorId_fkey" FOREIGN KEY ("advisorId") REFERENCES public.users(id);


--
-- PostgreSQL database dump complete
--

\unrestrict wvkKeLRgX3H1aogXjpK3RzlvWQ5KpBP9RfqcFKDI2vY5lX48CewRqcleYxyF3wV

