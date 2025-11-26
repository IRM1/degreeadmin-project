--
-- PostgreSQL database dump
--

\restrict TUC1TgYRffILHcAtrFihwbA2TVAOjxRGCISg0KgVARAjwIkKxoGNgh7aSTIk7vB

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
    "updatedAt" timestamp with time zone NOT NULL,
    "semesterRecommended" integer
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
    grade character varying(500),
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
1	30	created	16	\N	\N	\N	{"company": "Test Company", "duration": "6 months", "position": "Software Developer", "requestType": "coop_request", "proposedTiming": "spring 2026"}	::1	curl/8.5.0	\N	2025-09-27 19:58:14.77-04	2025-09-27 19:58:14.77-04
2	31	created	16	\N	\N	\N	{"company": "Tech Corp", "duration": "3 months", "position": "Software Intern", "requestType": "coop_request", "proposedTiming": "fall 2026"}	::1	curl/8.5.0	\N	2025-09-27 20:21:01.326-04	2025-09-27 20:21:01.326-04
3	32	created	16	\N	\N	\N	{"company": "Microsoft", "duration": "6 months", "position": "Data Analyst Intern", "requestType": "coop_request", "proposedTiming": "summer 2026"}	::1	curl/8.5.0	\N	2025-09-27 20:49:33.447-04	2025-09-27 20:49:33.447-04
4	32	approved	6	\N	\N	yep	{"decision": "approve", "ipAddress": "::1", "userAgent": "Mozilla/5.0 (Linux; Android 13; SM-G981B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36"}	\N	\N	\N	2025-09-27 20:50:40.566-04	2025-09-27 20:50:40.566-04
5	32	approved	6	\N	\N	CONDITIONAL APPROVAL: yep	{"decision": "approve", "ipAddress": "::1", "userAgent": "Mozilla/5.0 (Linux; Android 13; SM-G981B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36"}	\N	\N	\N	2025-09-27 20:50:47.956-04	2025-09-27 20:50:47.956-04
6	32	denied	6	\N	\N	nope	{"decision": "deny", "ipAddress": "::1", "userAgent": "Mozilla/5.0 (Linux; Android 13; SM-G981B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36"}	\N	\N	\N	2025-09-27 20:50:58.363-04	2025-09-27 20:50:58.363-04
7	33	created	16	\N	\N	\N	{"company": "Microsoft", "duration": "6 months", "position": "Data Analyst Intern", "requestType": "coop_request", "proposedTiming": "summer 2026"}	::1	curl/8.5.0	\N	2025-09-27 20:55:24.696-04	2025-09-27 20:55:24.696-04
8	33	approved	6	\N	\N	Yep	{"decision": "approve", "ipAddress": "::1", "userAgent": "Mozilla/5.0 (Linux; Android 13; SM-G981B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36"}	\N	\N	\N	2025-09-27 20:55:57.722-04	2025-09-27 20:55:57.722-04
9	33	approved	6	\N	\N	CONDITIONAL APPROVAL: Yep	{"decision": "approve", "ipAddress": "::1", "userAgent": "Mozilla/5.0 (Linux; Android 13; SM-G981B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36"}	\N	\N	\N	2025-09-27 20:56:13.333-04	2025-09-27 20:56:13.333-04
10	33	denied	6	\N	\N	Yep	{"decision": "deny", "ipAddress": "::1", "userAgent": "Mozilla/5.0 (Linux; Android 13; SM-G981B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36"}	\N	\N	\N	2025-09-27 20:56:18.657-04	2025-09-27 20:56:18.657-04
11	34	created	16	\N	\N	\N	{"company": "Microsoft", "duration": "6 months", "position": "Data Analyst Intern", "requestType": "coop_request", "proposedTiming": "summer 2026"}	::1	curl/8.5.0	\N	2025-09-27 20:59:06.396-04	2025-09-27 20:59:06.396-04
12	34	approved	6	\N	\N	yep	{"decision": "approve", "ipAddress": "::1", "userAgent": "Mozilla/5.0 (Linux; Android 13; SM-G981B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36"}	\N	\N	\N	2025-09-27 20:59:34.777-04	2025-09-27 20:59:34.777-04
13	34	processed	6	\N	\N	Co-op request approved and ready for administrative processing	{"coopDetails": {"year": 2026, "duration": "6 months", "position": "Data Analyst Intern", "semester": "summer", "companyName": "Microsoft", "description": "Summer data analytics internship", "submittedAt": "2025-09-28T00:59:06.379Z", "additionalInfo": "", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"recommendation": "Approved for testing"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Test mode", "semesterDelay": 0}}, "courseRelevance": "", "learningObjectives": ""}, "processingRequired": true}	\N	\N	\N	2025-09-27 20:59:34.788-04	2025-09-27 20:59:34.788-04
14	34	approved	6	\N	\N	Yep	{"decision": "approve", "ipAddress": "::1", "userAgent": "Mozilla/5.0 (Linux; Android 13; SM-G981B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36"}	\N	\N	\N	2025-09-27 21:00:51.464-04	2025-09-27 21:00:51.464-04
15	34	processed	6	\N	\N	Co-op request approved and ready for administrative processing	{"coopDetails": {"year": 2026, "duration": "6 months", "position": "Data Analyst Intern", "semester": "summer", "companyName": "Microsoft", "description": "Summer data analytics internship", "submittedAt": "2025-09-28T00:59:06.379Z", "additionalInfo": "", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"recommendation": "Approved for testing"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Test mode", "semesterDelay": 0}}, "courseRelevance": "", "learningObjectives": ""}, "processingRequired": true}	\N	\N	\N	2025-09-27 21:00:51.476-04	2025-09-27 21:00:51.476-04
16	34	approved	6	\N	\N	CONDITIONAL APPROVAL: Yep	{"decision": "approve", "ipAddress": "::1", "userAgent": "Mozilla/5.0 (Linux; Android 13; SM-G981B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36"}	\N	\N	\N	2025-09-27 21:01:08.85-04	2025-09-27 21:01:08.85-04
17	34	processed	6	\N	\N	Co-op request approved and ready for administrative processing	{"coopDetails": {"year": 2026, "duration": "6 months", "position": "Data Analyst Intern", "semester": "summer", "companyName": "Microsoft", "description": "Summer data analytics internship", "submittedAt": "2025-09-28T00:59:06.379Z", "additionalInfo": "", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"recommendation": "Approved for testing"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Test mode", "semesterDelay": 0}}, "courseRelevance": "", "learningObjectives": ""}, "processingRequired": true}	\N	\N	\N	2025-09-27 21:01:08.863-04	2025-09-27 21:01:08.863-04
18	34	denied	6	\N	\N	nah	{"decision": "deny", "ipAddress": "::1", "userAgent": "Mozilla/5.0 (Linux; Android 13; SM-G981B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36"}	\N	\N	\N	2025-09-27 21:04:24.174-04	2025-09-27 21:04:24.174-04
19	35	created	16	\N	\N	\N	{"company": "Test Corp", "duration": "3 months", "position": "Developer", "requestType": "coop_request", "proposedTiming": "fall 2026"}	::1	curl/8.5.0	\N	2025-09-27 21:21:16.055-04	2025-09-27 21:21:16.055-04
20	36	created	16	\N	\N	\N	{"company": "Test Corp", "duration": "3 months", "position": "Developer", "requestType": "coop_request", "proposedTiming": "fall 2026"}	::1	curl/8.5.0	\N	2025-09-27 21:23:41.828-04	2025-09-27 21:23:41.828-04
21	37	created	16	\N	\N	\N	{"company": "Microsoft", "duration": "1 semester", "position": "Software Dev Intern", "requestType": "coop_request", "proposedTiming": "fall 2026"}	::1	Mozilla/5.0 (Linux; Android 13; SM-G981B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36	\N	2025-09-28 06:35:00.663-04	2025-09-28 06:35:00.663-04
22	38	created	16	\N	\N	\N	{"company": "Tech Innovations Inc", "duration": "1 semester", "position": "Software Developer Intern", "requestType": "coop_request", "proposedTiming": "fall 2025"}	::1	Mozilla/5.0 (Linux; Android 13; SM-G981B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36	\N	2025-09-28 18:25:41.533-04	2025-09-28 18:25:41.533-04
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
30	16	6	coop_request	denied	{"year": 2026, "duration": "6 months", "position": "Software Developer", "semester": "spring", "companyName": "Test Company", "description": "Test co-op request", "submittedAt": "2025-09-27T23:58:14.745Z", "additionalInfo": "", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"recommendation": "Approved for testing"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Test mode", "semesterDelay": 0}}, "courseRelevance": "", "learningObjectives": ""}	why?	2025-09-27 20:39:49.482-04	2025-09-27 19:58:14.746-04	2025-09-27 20:39:49.482-04	\N	6	\N	low	{"impactSummary": "Test mode", "recommendation": {"recommendation": "Approved for testing"}, "timelineCalculatedAt": "2025-09-27T23:58:14.745Z", "academicReadinessVerified": true}
31	16	6	coop_request	denied	{"year": 2026, "duration": "3 months", "position": "Software Intern", "semester": "fall", "companyName": "Tech Corp", "description": "Fall internship opportunity", "submittedAt": "2025-09-28T00:21:01.305Z", "additionalInfo": "", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"recommendation": "Approved for testing"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Test mode", "semesterDelay": 0}}, "courseRelevance": "", "learningObjectives": ""}	why?	2025-09-27 20:43:07.624-04	2025-09-27 20:21:01.306-04	2025-09-27 20:43:07.624-04	\N	6	\N	low	{"impactSummary": "Test mode", "recommendation": {"recommendation": "Approved for testing"}, "timelineCalculatedAt": "2025-09-28T00:21:01.305Z", "academicReadinessVerified": true}
34	16	6	coop_request	denied	{"year": 2026, "duration": "6 months", "position": "Data Analyst Intern", "semester": "summer", "companyName": "Microsoft", "description": "Summer data analytics internship", "submittedAt": "2025-09-28T00:59:06.379Z", "additionalInfo": "", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"recommendation": "Approved for testing"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Test mode", "semesterDelay": 0}}, "courseRelevance": "", "learningObjectives": ""}	nah	2025-09-27 21:04:24.166-04	2025-09-27 20:59:06.379-04	2025-09-27 21:04:24.166-04	\N	6	\N	low	{"impactSummary": "Test mode", "recommendation": {"recommendation": "Approved for testing"}, "timelineCalculatedAt": "2025-09-28T00:59:06.379Z", "academicReadinessVerified": true}
32	16	6	coop_request	denied	{"year": 2026, "duration": "6 months", "position": "Data Analyst Intern", "semester": "summer", "companyName": "Microsoft", "description": "Summer data analytics internship", "submittedAt": "2025-09-28T00:49:33.427Z", "additionalInfo": "", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"recommendation": "Approved for testing"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Test mode", "semesterDelay": 0}}, "courseRelevance": "", "learningObjectives": ""}	nope	2025-09-27 20:50:58.359-04	2025-09-27 20:49:33.428-04	2025-09-27 20:50:58.359-04	\N	6	\N	low	{"impactSummary": "Test mode", "recommendation": {"recommendation": "Approved for testing"}, "timelineCalculatedAt": "2025-09-28T00:49:33.427Z", "academicReadinessVerified": true}
33	16	6	coop_request	denied	{"year": 2026, "duration": "6 months", "position": "Data Analyst Intern", "semester": "summer", "companyName": "Microsoft", "description": "Summer data analytics internship", "submittedAt": "2025-09-28T00:55:24.679Z", "additionalInfo": "", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"recommendation": "Approved for testing"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Test mode", "semesterDelay": 0}}, "courseRelevance": "", "learningObjectives": ""}	Yep	2025-09-27 20:56:18.651-04	2025-09-27 20:55:24.68-04	2025-09-27 20:56:18.651-04	\N	6	\N	low	{"impactSummary": "Test mode", "recommendation": {"recommendation": "Approved for testing"}, "timelineCalculatedAt": "2025-09-28T00:55:24.679Z", "academicReadinessVerified": true}
36	16	6	coop_request	pending	{"year": 2026, "duration": "3 months", "position": "Developer", "semester": "fall", "companyName": "Test Corp", "description": "", "submittedAt": "2025-09-28T01:23:41.799Z", "additionalInfo": "", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"recommendation": "Approved for testing"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Test mode", "semesterDelay": 0}}, "courseRelevance": "", "learningObjectives": ""}	\N	\N	2025-09-27 21:23:41.8-04	2025-09-27 21:23:41.8-04	\N	\N	\N	low	{"impactSummary": "Test mode", "recommendation": {"recommendation": "Approved for testing"}, "timelineCalculatedAt": "2025-09-28T01:23:41.799Z", "academicReadinessVerified": true}
37	16	6	coop_request	pending	{"year": 2026, "duration": "1 semester", "position": "Software Dev Intern", "semester": "fall", "companyName": "Microsoft", "description": "Work on coding projects", "submittedAt": "2025-09-28T10:35:00.638Z", "additionalInfo": "", "timelineImpact": {"coopDetails": {"year": 2026, "duration": "1 semester", "semester": "fall", "affectedSemesters": [{"type": "coop-primary", "year": 2026, "semester": "fall"}]}, "alternatives": [{"year": 2026, "impact": "simplified", "reason": "Potentially less course conflicts", "timing": "earlier", "duration": "1 semester", "semester": "summer"}, {"year": 2027, "impact": "simplified", "reason": "Better academic preparation", "timing": "later", "duration": "1 semester", "semester": "spring"}, {"year": 2026, "impact": "simplified", "reason": "No academic semester disruption", "timing": "summer", "duration": "1 semester", "semester": "summer"}], "calculatedAt": "2025-09-28T10:35:00.638Z", "academicImpact": {"currentGPA": 2.5, "coopReadiness": {"factors": {"gpaReady": true, "creditHoursReady": false, "academicStandingGood": true}, "isReady": true, "readinessScore": 2, "recommendations": ["Complete at least 45 credit hours before co-op"]}, "expectedCredits": 120, "recommendations": [{"type": "academic", "message": "Complete more coursework to reach sophomore standing before co-op", "priority": "medium"}], "academicStanding": "satisfactory", "creditsCompleted": 33}, "recommendation": {"reason": "Minimal impact on graduation timeline with good academic preparation", "actions": ["Proceed with co-op application"], "priority": "low", "recommendation": "highly-recommended"}, "courseConflicts": [], "financialImpact": {"coopEarnings": 15000, "breakEvenAnalysis": {"breaksEven": true, "monthsToBreakEven": 0}, "netFinancialImpact": 15000, "additionalTuitionCost": 0}, "graduationImpact": {"criticalPath": [], "impactSummary": "No impact on expected graduation date", "semesterDelay": 0, "delayedCourses": 0, "expectedGraduation": null, "newExpectedGraduation": null}}, "courseRelevance": "Need to build skills", "learningObjectives": ""}	\N	\N	2025-09-28 06:35:00.639-04	2025-09-28 06:35:00.639-04	\N	\N	\N	low	{"impactSummary": "No impact on expected graduation date", "recommendation": {"reason": "Minimal impact on graduation timeline with good academic preparation", "actions": ["Proceed with co-op application"], "priority": "low", "recommendation": "highly-recommended"}, "timelineCalculatedAt": "2025-09-28T10:35:00.638Z", "academicReadinessVerified": true}
38	16	6	coop_request	pending	{"year": 2025, "duration": "1 semester", "position": "Software Developer Intern", "semester": "fall", "companyName": "Tech Innovations Inc", "description": "Full-stack development role focusing on React and Node.js applications", "submittedAt": "2025-09-28T22:25:41.515Z", "additionalInfo": "", "timelineImpact": {"coopDetails": {"year": 2025, "duration": "1 semester", "semester": "fall", "affectedSemesters": [{"type": "coop-primary", "year": 2025, "semester": "fall"}]}, "alternatives": [{"year": 2025, "impact": "simplified", "reason": "Potentially less course conflicts", "timing": "earlier", "duration": "1 semester", "semester": "summer"}, {"year": 2026, "impact": "simplified", "reason": "Better academic preparation", "timing": "later", "duration": "1 semester", "semester": "spring"}, {"year": 2025, "impact": "simplified", "reason": "No academic semester disruption", "timing": "summer", "duration": "1 semester", "semester": "summer"}], "calculatedAt": "2025-09-28T22:25:41.515Z", "academicImpact": {"currentGPA": 2.5, "coopReadiness": {"factors": {"gpaReady": true, "creditHoursReady": false, "academicStandingGood": true}, "isReady": true, "readinessScore": 2, "recommendations": ["Complete at least 45 credit hours before co-op"]}, "expectedCredits": 120, "recommendations": [{"type": "academic", "message": "Complete more coursework to reach sophomore standing before co-op", "priority": "medium"}], "academicStanding": "satisfactory", "creditsCompleted": 15}, "recommendation": {"reason": "Acceptable impact on graduation timeline", "actions": ["Review course scheduling", "Consider alternative timing"], "priority": "medium", "recommendation": "recommended"}, "courseConflicts": [], "financialImpact": {"coopEarnings": 15000, "breakEvenAnalysis": {"breaksEven": true, "monthsToBreakEven": 12}, "netFinancialImpact": 0, "additionalTuitionCost": 15000}, "graduationImpact": {"criticalPath": [], "impactSummary": "Expected graduation delayed by 1 semester due to 2 affected courses", "semesterDelay": 1, "delayedCourses": 2, "expectedGraduation": {"year": 2027, "semester": "fall"}, "newExpectedGraduation": {"year": 2028, "semester": "spring"}}}, "courseRelevance": "Gain practical experience in web development and prepare for career in software engineering", "learningObjectives": ""}	\N	\N	2025-09-28 18:25:41.515-04	2025-09-28 18:25:41.515-04	\N	\N	\N	medium	{"impactSummary": "Expected graduation delayed by 1 semester due to 2 affected courses", "recommendation": {"reason": "Acceptable impact on graduation timeline", "actions": ["Review course scheduling", "Consider alternative timing"], "priority": "medium", "recommendation": "recommended"}, "timelineCalculatedAt": "2025-09-28T22:25:41.515Z", "academicReadinessVerified": true}
35	16	6	coop_request	approved	{"year": 2026, "duration": "3 months", "position": "Developer", "semester": "fall", "companyName": "Test Corp", "description": "", "submittedAt": "2025-09-28T01:21:16.034Z", "additionalInfo": "", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"recommendation": "Approved for testing"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Test mode", "semesterDelay": 0}}, "courseRelevance": "", "learningObjectives": ""}	you got this...	2025-09-28 18:30:34.559-04	2025-09-27 21:21:16.035-04	2025-09-28 18:30:34.559-04	\N	\N	\N	low	{"impactSummary": "Test mode", "recommendation": {"recommendation": "Approved for testing"}, "timelineCalculatedAt": "2025-09-28T01:21:16.034Z", "academicReadinessVerified": true}
39	16	6	coop_request	approved	{"year": 2026, "duration": "3 months", "location": "Remote", "position": "Software Developer Intern", "semester": "fall", "companyName": "Microsoft", "description": "Software engineering skill sets", "submittedAt": "2025-09-29T19:13:14.087Z", "additionalInfo": "Build additional skills too", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Impact assessment pending", "semesterDelay": 0}}, "courseRelevance": "Helps with my database courses", "learningObjectives": "Gains hands on experience on the job"}	Yep, you got this...	2025-09-29 15:16:55.247-04	2025-09-29 15:13:14.088-04	2025-09-29 15:16:55.247-04	\N	6	\N	medium	{"recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "timelineCalculatedAt": "2025-09-29T19:13:14.087Z", "academicReadinessVerified": true}
40	16	6	coop_request	approved	{"year": 2026, "duration": "3 months", "location": "Remote", "position": "Data Analyst ", "semester": "fall", "companyName": "Ericsson", "description": "Software engineering skill sets", "submittedAt": "2025-09-29T20:14:22.489Z", "additionalInfo": "Build additional skills too", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Impact assessment pending", "semesterDelay": 0}}, "courseRelevance": "Helps with my current database courses", "learningObjectives": "Gains hands on experience on the job"}	Oh yea, you can do this.	2025-09-29 16:17:42.197-04	2025-09-29 16:14:22.489-04	2025-09-29 16:17:42.197-04	\N	6	\N	medium	{"recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "timelineCalculatedAt": "2025-09-29T20:14:22.489Z", "academicReadinessVerified": true}
41	16	6	coop_request	denied	{"year": 2026, "duration": "6 months", "location": "Remote", "position": "Data Analyst ", "semester": "fall", "companyName": "Ericsson X", "description": "Skills set", "submittedAt": "2025-09-29T20:21:39.049Z", "additionalInfo": "New skills set", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Impact assessment pending", "semesterDelay": 0}}, "courseRelevance": "Database courses", "learningObjectives": "Hands on experiences"}	You need to take more courses to raise your GPA	2025-09-29 16:24:41.239-04	2025-09-29 16:21:39.049-04	2025-09-29 16:24:41.239-04	\N	6	\N	medium	{"recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "timelineCalculatedAt": "2025-09-29T20:21:39.049Z", "academicReadinessVerified": true}
42	16	6	coop_request	approved	{"year": 2026, "duration": "3 months", "location": "Remote", "position": "Data Analyst ", "semester": "fall", "companyName": "Ericsson XTime", "description": "Skill sets", "submittedAt": "2025-09-29T20:34:37.982Z", "additionalInfo": "built new skills too", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Impact assessment pending", "semesterDelay": 0}}, "courseRelevance": "Database courses", "learningObjectives": "Gains hands on experiences "}	Yep, this is good...you got this...	2025-09-29 16:35:45.105-04	2025-09-29 16:34:37.983-04	2025-09-29 16:35:45.105-04	\N	6	\N	medium	{"recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "timelineCalculatedAt": "2025-09-29T20:34:37.982Z", "academicReadinessVerified": true}
43	16	6	coop_request	approved	{"year": 2026, "duration": "6 months", "location": "Remote", "position": "Data Analyst ", "semester": "fall", "companyName": "Ericsson XBoostG", "description": "Skills set", "submittedAt": "2025-09-29T20:49:21.618Z", "additionalInfo": "Built hands on skills too", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Impact assessment pending", "semesterDelay": 0}}, "courseRelevance": "Database courses", "learningObjectives": "Gains hands on experiences"}	Oh yea, you got this, they got skills you will want to learn.	2025-09-29 16:50:13.045-04	2025-09-29 16:49:21.618-04	2025-09-29 16:50:13.045-04	\N	6	\N	medium	{"recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "timelineCalculatedAt": "2025-09-29T20:49:21.618Z", "academicReadinessVerified": true}
44	16	6	coop_request	denied	{"year": 2026, "duration": "3 months", "location": "Remote", "position": "Data Analyst ", "semester": "fall", "companyName": "Ericsson XStarg", "description": "Skills set", "submittedAt": "2025-09-29T20:53:28.841Z", "additionalInfo": "Built new skills too", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Impact assessment pending", "semesterDelay": 0}}, "courseRelevance": "Database courses", "learningObjectives": "Gains hands on experiences"}	Oh, you need to build a better GPA before you can take a coop.	2025-09-29 16:54:33.487-04	2025-09-29 16:53:28.842-04	2025-09-29 16:54:33.487-04	\N	6	\N	medium	{"recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "timelineCalculatedAt": "2025-09-29T20:53:28.841Z", "academicReadinessVerified": true}
45	16	6	coop_request	approved	{"year": 2026, "duration": "3 months", "location": "Remote", "position": "Data Analyst ", "semester": "fall", "companyName": "Google", "description": "Skill sets", "submittedAt": "2025-09-30T03:22:23.831Z", "additionalInfo": "Build new skills too...", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Impact assessment pending", "semesterDelay": 0}}, "courseRelevance": "Database courses", "learningObjectives": "Gains hands on experiences "}	Heck yea, you got this	2025-09-29 23:22:59.692-04	2025-09-29 23:22:23.832-04	2025-09-29 23:22:59.692-04	\N	6	\N	medium	{"recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "timelineCalculatedAt": "2025-09-30T03:22:23.831Z", "academicReadinessVerified": true}
46	16	6	coop_request	approved	{"year": 2025, "duration": "6 months", "location": "Remote", "position": "Data Analyst ", "semester": "fall", "companyName": "Google XStarg", "description": "Skills sets", "submittedAt": "2025-09-30T03:29:52.334Z", "additionalInfo": "Build new skills", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Impact assessment pending", "semesterDelay": 0}}, "courseRelevance": "Database courses", "learningObjectives": "Gains hands on experiences"}	\N	2025-09-29 23:30:05.908-04	2025-09-29 23:29:52.334-04	2025-09-29 23:30:05.908-04	\N	6	\N	medium	{"recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "timelineCalculatedAt": "2025-09-30T03:29:52.334Z", "academicReadinessVerified": true}
47	16	6	coop_request	approved	{"year": 2025, "duration": "3 months", "location": "Remote", "position": "Software Engineer Intern", "semester": "fall", "companyName": "Microsoft", "description": "Software engineering skill sets", "submittedAt": "2025-09-30T03:47:26.412Z", "additionalInfo": "Built new skills", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Impact assessment pending", "semesterDelay": 0}}, "courseRelevance": "Database courses", "learningObjectives": "Gains hands on experiences"}	\N	2025-09-29 23:47:49.662-04	2025-09-29 23:47:26.413-04	2025-09-29 23:47:49.663-04	\N	6	\N	medium	{"recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "timelineCalculatedAt": "2025-09-30T03:47:26.412Z", "academicReadinessVerified": true}
49	16	6	coop_request	approved	{"year": 2026, "duration": "3 months", "location": "Remote", "position": "Software Engineer Intern", "semester": "fall", "companyName": "Microsoft X2", "description": "Softwares engineers ", "submittedAt": "2025-09-30T03:56:47.620Z", "additionalInfo": "new skills", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Impact assessment pending", "semesterDelay": 0}}, "courseRelevance": "Db courses", "learningObjectives": "Gains hands on experiences"}	Oh yea, this is good coop for you.	2025-09-29 23:57:50.988-04	2025-09-29 23:56:47.62-04	2025-09-29 23:57:50.989-04	\N	6	\N	medium	{"recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "timelineCalculatedAt": "2025-09-30T03:56:47.620Z", "academicReadinessVerified": true}
48	16	6	coop_request	approved	{"year": 2026, "duration": "3 months", "location": "Remote", "position": "Software Engineer Intern", "semester": "fall", "companyName": "Microsoft X", "description": "Software engineering Skill sets", "submittedAt": "2025-09-30T03:54:55.008Z", "additionalInfo": "new skills", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Impact assessment pending", "semesterDelay": 0}}, "courseRelevance": "DB courses", "learningObjectives": "Gains hands on experiences"}	Dang, this is perfect, you got this	2025-09-30 00:01:02.912-04	2025-09-29 23:54:55.008-04	2025-09-30 00:01:02.913-04	\N	6	\N	medium	{"recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "timelineCalculatedAt": "2025-09-30T03:54:55.008Z", "academicReadinessVerified": true}
51	16	6	program_change	approved	{"action": "add", "reason": null, "programId": 3, "programCode": "MTH", "programName": "Mathematics", "programType": "minor"}	Yay, go for it	2025-10-03 01:47:23.16-04	2025-10-03 01:45:32.369-04	2025-10-03 01:47:23.161-04	\N	\N	\N	medium	\N
52	16	6	program_change	approved	{"action": "remove", "reason": null, "programId": 3, "programCode": "MTH", "programName": "Mathematics", "programType": "minor"}	Testing removal of MTH, yay...!	2025-10-03 01:48:17.529-04	2025-10-03 01:47:51.123-04	2025-10-03 01:48:17.53-04	\N	\N	\N	medium	\N
53	16	6	program_change	denied	{"action": "add", "reason": null, "programId": 4, "programCode": "BA", "programName": "Business Analytics", "programType": "minor"}	You are not eligible for this yet	2025-10-07 08:02:42.845-04	2025-10-07 08:01:44.172-04	2025-10-07 08:02:42.845-04	\N	\N	\N	medium	\N
54	16	6	coop_request	approved	{"year": 2026, "duration": "3 months", "location": "Remote", "position": "End User Support Specialist", "semester": "fall", "companyName": "Microsoft", "description": "Software engineering skill sets are needed here with a degree in CS in progress...", "submittedAt": "2025-10-07T12:09:23.442Z", "additionalInfo": "Learned a new skill...", "timelineImpact": {"academicImpact": {"currentGPA": 3, "coopReadiness": {"isReady": true, "recommendations": []}, "academicStanding": "good", "creditsCompleted": 60}, "recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "courseConflicts": [], "financialImpact": {"netFinancialImpact": 0}, "graduationImpact": {"impactSummary": "Impact assessment pending", "semesterDelay": 0}}, "courseRelevance": "Similar to DB courses", "learningObjectives": "Gains hands on experience on the job"}	Sure, go for it...	2025-10-07 08:10:07.252-04	2025-10-07 08:09:23.442-04	2025-10-07 08:10:07.252-04	\N	6	\N	medium	{"recommendation": {"score": 75, "recommendation": "Pending advisor review"}, "timelineCalculatedAt": "2025-10-07T12:09:23.442Z", "academicReadinessVerified": true}
56	16	6	program_change	approved	{"action": "add", "reason": "Want to complement CS with business skills", "programId": 4, "programCode": "BA", "programName": "Business Analytics", "programType": "minor"}	Good academic justification. Approved.	2025-10-12 08:29:47.474-04	2025-10-12 08:29:47.39-04	2025-10-12 08:29:47.474-04	\N	\N	\N	medium	\N
57	16	6	program_change	approved	{"action": "remove", "reason": null, "programId": 4, "programCode": "BA", "programName": "Business Analytics", "programType": "minor"}	Approved by faculty advisor	2025-10-12 08:30:59.314-04	2025-10-12 08:30:38.982-04	2025-10-12 08:30:59.314-04	\N	\N	\N	medium	\N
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
57	COOP-0000	Cooperative Education Experience	0	Cooperative education work experience. This is a placeholder course for co-op semesters.	fall,spring,summer	2025-09-29 22:48:51.589-04	2025-09-29 22:48:51.589-04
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
27	6	New Advisee Assigned	Student Updated TestUser (newusecb) has been assigned to you by administrator Lisa Thompson.	info	f	2025-09-22 22:34:20.486-04	2025-09-22 22:34:20.486-04	medium	academic	\N	\N	\N	\N	\N
29	6	Advisee Unassigned	Student Updated TestUser (newusecb) has been unassigned from you by administrator Lisa Thompson.	info	f	2025-09-22 22:34:20.496-04	2025-09-22 22:34:20.496-04	medium	academic	\N	\N	\N	\N	\N
30	13	Advisor Assigned	You have been assigned to advisor Dr. Michael Garcia by administrator Lisa Thompson.	info	f	2025-09-22 23:26:28.438-04	2025-09-22 23:26:28.438-04	medium	academic	\N	\N	\N	\N	\N
31	8	New Advisee Assigned	Student Test User (newusera) has been assigned to you by administrator Lisa Thompson.	info	f	2025-09-22 23:26:28.442-04	2025-09-22 23:26:28.442-04	medium	academic	\N	\N	\N	\N	\N
36	6	New Advisee Assigned	Student Test User (testuser) has been assigned to you by administrator Lisa Thompson.	info	f	2025-09-24 19:26:48.289-04	2025-09-24 19:26:48.289-04	medium	academic	\N	\N	\N	\N	\N
37	13	Advisor Unassigned	Your advisor assignment has been removed by administrator Lisa Thompson.	info	f	2025-09-24 20:02:15.437-04	2025-09-24 20:02:15.437-04	medium	academic	\N	\N	\N	\N	\N
38	8	Advisee Unassigned	Student Test User (newusera) has been unassigned from you by administrator Lisa Thompson.	info	f	2025-09-24 20:02:15.44-04	2025-09-24 20:02:15.44-04	medium	academic	\N	\N	\N	\N	\N
39	14	Advisor Assigned	You have been assigned to advisor Dr. Michael Garcia by administrator Lisa Thompson.	info	f	2025-09-24 20:02:23.109-04	2025-09-24 20:02:23.109-04	medium	academic	\N	\N	\N	\N	\N
40	8	New Advisee Assigned	Student Updated TestUser (newusech) has been assigned to you by administrator Lisa Thompson.	info	f	2025-09-24 20:02:23.11-04	2025-09-24 20:02:23.11-04	medium	academic	\N	\N	\N	\N	\N
22	16	Request Approved	Your program change request has been approved by Dr. John Anderson. Added to minor: BA Comments: Approved for testing purposes	success	t	2025-09-22 22:34:20.369-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
32	16	Request Approved	Your program change request has been approved by Dr. John Anderson. Added to minor: MTH Comments: Approved - meets requirements	success	t	2025-09-23 19:32:30.854-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
33	16	Request Denied	Your program change request has been denied by Dr. John Anderson. Reason: Missing prerequisites	error	t	2025-09-23 19:33:05.949-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
64	14	Advisor Unassigned	Your advisor assignment has been removed by administrator Lisa Thompson.	info	f	2025-09-25 18:24:47.728-04	2025-09-25 18:24:47.728-04	medium	academic	\N	\N	\N	\N	\N
65	8	Advisee Unassigned	Student Updated TestUser (newusech) has been unassigned from you by administrator Lisa Thompson.	info	f	2025-09-25 18:24:47.736-04	2025-09-25 18:24:47.736-04	medium	academic	\N	\N	\N	\N	\N
68	6	New Approval Request	You have a new Co-op Request approval request from Test Student.	approval_request	f	2025-09-27 19:58:14.764-04	2025-09-27 19:58:14.764-04	high	approval	{"studentId": 16, "approvalId": 30, "requestType": "coop_request", "studentName": "Test Student", "submittedAt": "2025-09-27T23:58:14.746Z"}	\N	/faculty/approvals/30	30	approval
69	6	New Approval Request	You have a new Co-op Request approval request from Test Student.	approval_request	f	2025-09-27 20:21:01.321-04	2025-09-27 20:21:01.321-04	high	approval	{"studentId": 16, "approvalId": 31, "requestType": "coop_request", "studentName": "Test Student", "submittedAt": "2025-09-28T00:21:01.306Z"}	\N	/faculty/approvals/31	31	approval
70	6	New Approval Request	You have a new Co-op Request approval request from Test Student.	approval_request	f	2025-09-27 20:49:33.441-04	2025-09-27 20:49:33.441-04	high	approval	{"studentId": 16, "approvalId": 32, "requestType": "coop_request", "studentName": "Test Student", "submittedAt": "2025-09-28T00:49:33.428Z"}	\N	/faculty/approvals/32	32	approval
74	6	New Approval Request	You have a new Co-op Request approval request from Test Student.	approval_request	f	2025-09-27 20:55:24.69-04	2025-09-27 20:55:24.69-04	high	approval	{"studentId": 16, "approvalId": 33, "requestType": "coop_request", "studentName": "Test Student", "submittedAt": "2025-09-28T00:55:24.680Z"}	\N	/faculty/approvals/33	33	approval
78	6	New Approval Request	You have a new Co-op Request approval request from Test Student.	approval_request	f	2025-09-27 20:59:06.391-04	2025-09-27 20:59:06.391-04	high	approval	{"studentId": 16, "approvalId": 34, "requestType": "coop_request", "studentName": "Test Student", "submittedAt": "2025-09-28T00:59:06.379Z"}	\N	/faculty/approvals/34	34	approval
83	6	New Approval Request	You have a new Co-op Request approval request from Test Student.	approval_request	f	2025-09-27 21:21:16.049-04	2025-09-27 21:21:16.049-04	high	approval	{"studentId": 16, "approvalId": 35, "requestType": "coop_request", "studentName": "Test Student", "submittedAt": "2025-09-28T01:21:16.035Z"}	\N	/faculty/approvals/35	35	approval
84	6	New Approval Request	You have a new Co-op Request approval request from Test Student.	approval_request	f	2025-09-27 21:23:41.822-04	2025-09-27 21:23:41.822-04	high	approval	{"studentId": 16, "approvalId": 36, "requestType": "coop_request", "studentName": "Test Student", "submittedAt": "2025-09-28T01:23:41.800Z"}	\N	/faculty/approvals/36	36	approval
85	6	New Approval Request	You have a new Co-op Request approval request from Test Student.	approval_request	f	2025-09-28 06:35:00.657-04	2025-09-28 06:35:00.657-04	high	approval	{"studentId": 16, "approvalId": 37, "requestType": "coop_request", "studentName": "Test Student", "submittedAt": "2025-09-28T10:35:00.639Z"}	\N	/faculty/approvals/37	37	approval
87	16	Schedule Update	Your schedule has been updated. Please review the changes.	schedule_change	t	2025-09-28 14:35:24.58-04	2025-09-28 15:18:13.675-04	high	academic	\N	\N	\N	\N	\N
91	6	New Approval Request	You have a new Co-op Request approval request from Test Student.	approval_request	t	2025-09-28 18:25:41.527-04	2025-09-28 18:27:37.646-04	high	approval	{"studentId": 16, "approvalId": 38, "requestType": "coop_request", "studentName": "Test Student", "submittedAt": "2025-09-28T22:25:41.515Z"}	\N	/faculty/approvals/38	38	approval
93	6	New Approval Request	You have a new Co-op Request approval request from Test Student.	approval_request	f	2025-09-29 15:13:14.106-04	2025-09-29 15:13:14.106-04	high	approval	{"studentId": 16, "approvalId": 39, "requestType": "coop_request", "studentName": "Test Student", "submittedAt": "2025-09-29T19:13:14.088Z"}	\N	/faculty/approvals/39	39	approval
94	6	New Approval Request	You have a new Co-op Request approval request from Test Student.	approval_request	f	2025-09-29 16:14:22.501-04	2025-09-29 16:14:22.501-04	high	approval	{"studentId": 16, "approvalId": 40, "requestType": "coop_request", "studentName": "Test Student", "submittedAt": "2025-09-29T20:14:22.489Z"}	\N	/faculty/approvals/40	40	approval
95	6	New Approval Request	You have a new Co-op Request approval request from Test Student.	approval_request	f	2025-09-29 16:21:39.057-04	2025-09-29 16:21:39.057-04	high	approval	{"studentId": 16, "approvalId": 41, "requestType": "coop_request", "studentName": "Test Student", "submittedAt": "2025-09-29T20:21:39.049Z"}	\N	/faculty/approvals/41	41	approval
96	6	New Approval Request	You have a new Co-op Request approval request from Test Student.	approval_request	f	2025-09-29 16:34:38.005-04	2025-09-29 16:34:38.005-04	high	approval	{"studentId": 16, "approvalId": 42, "requestType": "coop_request", "studentName": "Test Student", "submittedAt": "2025-09-29T20:34:37.983Z"}	\N	/faculty/approvals/42	42	approval
97	6	New Approval Request	You have a new Co-op Request approval request from Test Student.	approval_request	f	2025-09-29 16:49:21.634-04	2025-09-29 16:49:21.634-04	high	approval	{"studentId": 16, "approvalId": 43, "requestType": "coop_request", "studentName": "Test Student", "submittedAt": "2025-09-29T20:49:21.618Z"}	\N	/faculty/approvals/43	43	approval
99	6	New Approval Request	You have a new Co-op Request approval request from Test Student.	approval_request	f	2025-09-29 16:53:28.86-04	2025-09-29 16:53:28.86-04	high	approval	{"studentId": 16, "approvalId": 44, "requestType": "coop_request", "studentName": "Test Student", "submittedAt": "2025-09-29T20:53:28.842Z"}	\N	/faculty/approvals/44	44	approval
101	6	New Approval Request	You have a new Co-op Request approval request from Test Student.	approval_request	f	2025-09-29 23:22:23.853-04	2025-09-29 23:22:23.853-04	high	approval	{"studentId": 16, "approvalId": 45, "requestType": "coop_request", "studentName": "Test Student", "submittedAt": "2025-09-30T03:22:23.832Z"}	\N	/faculty/approvals/45	45	approval
103	6	New Approval Request	You have a new Co-op Request approval request from Test Student.	approval_request	f	2025-09-29 23:29:52.378-04	2025-09-29 23:29:52.378-04	high	approval	{"studentId": 16, "approvalId": 46, "requestType": "coop_request", "studentName": "Test Student", "submittedAt": "2025-09-30T03:29:52.334Z"}	\N	/faculty/approvals/46	46	approval
105	6	New Approval Request	You have a new Co-op Request approval request from Test Student.	approval_request	f	2025-09-29 23:47:26.429-04	2025-09-29 23:47:26.429-04	high	approval	{"studentId": 16, "approvalId": 47, "requestType": "coop_request", "studentName": "Test Student", "submittedAt": "2025-09-30T03:47:26.413Z"}	\N	/faculty/approvals/47	47	approval
107	6	New Approval Request	You have a new Co-op Request approval request from Test Student.	approval_request	f	2025-09-29 23:54:55.017-04	2025-09-29 23:54:55.017-04	high	approval	{"studentId": 16, "approvalId": 48, "requestType": "coop_request", "studentName": "Test Student", "submittedAt": "2025-09-30T03:54:55.008Z"}	\N	/faculty/approvals/48	48	approval
112	16	Schedule Modified by Advisor	Your advisor Dr. John Anderson has modified your schedule. move this one ahead to fall	info	t	2025-09-30 07:26:18.497-04	2025-10-02 09:46:15.641-04	high	academic	\N	\N	\N	\N	\N
34	16	Request Denied	Your program change request has been denied by Dr. John Anderson. Reason: Insufficient information	error	t	2025-09-24 03:04:47.53-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
44	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	t	2025-09-25 05:52:19.078-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
45	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	t	2025-09-25 05:53:05.091-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
46	16	Request Denied	Your program change request has been denied by Dr. John Anderson. Reason: Get it done...	error	t	2025-09-25 05:54:58.347-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
47	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	t	2025-09-25 05:55:06.484-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
48	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	t	2025-09-25 05:55:11.772-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
49	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	t	2025-09-25 05:55:16.141-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
50	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	t	2025-09-25 05:55:20.355-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
51	16	Request Denied	Your program change request has been denied by Dr. John Anderson. Reason: Get it done...	error	t	2025-09-25 05:55:34.92-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
52	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	t	2025-09-25 05:55:40.19-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
53	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	t	2025-09-25 05:55:49.861-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
54	16	Request Denied	Your program change request has been denied by Dr. John Anderson. Reason: Get it done...	error	t	2025-09-25 05:55:56.849-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
55	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	t	2025-09-25 05:56:08.346-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
98	16	Co-op Request Approved	Your co-op request for undefined undefined at Ericsson XBoostG has been approved by Dr. John Anderson. Comments: Oh yea, you got this, they got skills you will want to learn.	success	t	2025-09-29 16:50:13.051-04	2025-10-02 09:46:26.138-04	high	approval	\N	\N	\N	\N	\N
108	6	New Approval Request	You have a new Co-op Request approval request from Test Student.	approval_request	t	2025-09-29 23:56:47.628-04	2025-10-02 18:40:24.583-04	high	approval	{"studentId": 16, "approvalId": 49, "requestType": "coop_request", "studentName": "Test Student", "submittedAt": "2025-09-30T03:56:47.620Z"}	\N	/faculty/approvals/49	49	approval
56	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	t	2025-09-25 05:56:16.729-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
57	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Yep, good job	success	t	2025-09-25 05:56:23.834-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
58	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Approved by faculty advisor	success	t	2025-09-25 06:59:48.269-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
59	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Approved by faculty advisor	success	t	2025-09-25 06:59:52.473-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
60	16	Request Approved	Your program change request has been approved by Dr. John Anderson.  Comments: Approved by faculty advisor	success	t	2025-09-25 06:59:54.756-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
61	16	Request Approved	Your program change request has been approved by Dr. John Anderson. Removed from minor: MTH Comments: Approved by faculty advisor	success	t	2025-09-25 07:11:21.261-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
62	16	Request Approved	Your program change request has been approved by Dr. John Anderson. Removed from minor: BA Comments: Approved by faculty advisor	success	t	2025-09-25 07:11:25.132-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
63	16	Request Approved	Your program change request has been approved by Dr. John Anderson. Removed from major: BSITC Comments: Approved by faculty advisor	success	t	2025-09-25 07:11:30.099-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
71	16	Co-op Request Approved	Your co-op request for undefined undefined at Microsoft has been approved by Dr. John Anderson. Comments: yep	success	t	2025-09-27 20:50:40.571-04	2025-10-02 09:46:26.138-04	high	approval	\N	\N	\N	\N	\N
72	16	Co-op Request Approved	Your co-op request for undefined undefined at Microsoft has been approved by Dr. John Anderson. Comments: CONDITIONAL APPROVAL: yep	success	t	2025-09-27 20:50:47.961-04	2025-10-02 09:46:26.138-04	high	approval	\N	\N	\N	\N	\N
73	16	Co-op Request Denied	Your co-op request for undefined undefined at Microsoft has been denied by Dr. John Anderson. Reason: nope	error	t	2025-09-27 20:50:58.369-04	2025-10-02 09:46:26.138-04	high	approval	\N	\N	\N	\N	\N
75	16	Co-op Request Approved	Your co-op request for undefined undefined at Microsoft has been approved by Dr. John Anderson. Comments: Yep	success	t	2025-09-27 20:55:57.727-04	2025-10-02 09:46:26.138-04	high	approval	\N	\N	\N	\N	\N
76	16	Co-op Request Approved	Your co-op request for undefined undefined at Microsoft has been approved by Dr. John Anderson. Comments: CONDITIONAL APPROVAL: Yep	success	t	2025-09-27 20:56:13.339-04	2025-10-02 09:46:26.138-04	high	approval	\N	\N	\N	\N	\N
77	16	Co-op Request Denied	Your co-op request for undefined undefined at Microsoft has been denied by Dr. John Anderson. Reason: Yep	error	t	2025-09-27 20:56:18.661-04	2025-10-02 09:46:26.138-04	high	approval	\N	\N	\N	\N	\N
79	16	Co-op Request Approved	Your co-op request for undefined undefined at Microsoft has been approved by Dr. John Anderson. Comments: yep	success	t	2025-09-27 20:59:34.783-04	2025-10-02 09:46:26.138-04	high	approval	\N	\N	\N	\N	\N
80	16	Co-op Request Approved	Your co-op request for undefined undefined at Microsoft has been approved by Dr. John Anderson. Comments: Yep	success	t	2025-09-27 21:00:51.471-04	2025-10-02 09:46:26.138-04	high	approval	\N	\N	\N	\N	\N
81	16	Co-op Request Approved	Your co-op request for undefined undefined at Microsoft has been approved by Dr. John Anderson. Comments: CONDITIONAL APPROVAL: Yep	success	t	2025-09-27 21:01:08.855-04	2025-10-02 09:46:26.138-04	high	approval	\N	\N	\N	\N	\N
82	16	Co-op Request Denied	Your co-op request for undefined undefined at Microsoft has been denied by Dr. John Anderson. Reason: nah	error	t	2025-09-27 21:04:24.18-04	2025-10-02 09:46:26.138-04	high	approval	\N	\N	\N	\N	\N
86	16	Program Change Approved	Your Computer Science major has been approved by your advisor.	approval_approved	t	2025-09-28 14:35:24.58-04	2025-10-02 09:46:26.138-04	medium	approval	\N	\N	\N	\N	\N
88	16	Registration Deadline	Course registration closes in 2 days!	deadline_reminder	t	2025-09-28 14:35:24.58-04	2025-10-02 09:46:26.138-04	urgent	deadline	\N	\N	\N	\N	\N
89	16	System Maintenance	The system will be down for maintenance this weekend.	system_announcement	t	2025-09-28 14:35:24.58-04	2025-10-02 09:46:26.138-04	low	system	\N	\N	\N	\N	\N
92	16	Request Approved	Your coop request request has been approved by Dr. John Anderson. Co-op approved for fall 2026 Comments: you got this...	success	t	2025-09-28 18:30:34.564-04	2025-10-02 09:46:26.138-04	medium	academic	\N	\N	\N	\N	\N
100	16	Co-op Request Denied	Your co-op request for undefined undefined at Ericsson XStarg has been denied by Dr. John Anderson. Reason: Oh, you need to build a better GPA before you can take a coop.	error	t	2025-09-29 16:54:33.498-04	2025-10-02 09:46:26.138-04	high	approval	\N	\N	\N	\N	\N
102	16	Co-op Request Approved	Your co-op request for undefined undefined at Google has been approved by Dr. John Anderson. Comments: Heck yea, you got this	success	t	2025-09-29 23:22:59.711-04	2025-10-02 09:46:26.138-04	high	approval	\N	\N	\N	\N	\N
104	16	Co-op Request Approved	Your co-op request for undefined undefined at Google XStarg has been approved by Dr. John Anderson.	success	t	2025-09-29 23:30:05.922-04	2025-10-02 09:46:26.138-04	high	approval	\N	\N	\N	\N	\N
106	16	Co-op Request Approved	Your co-op request for undefined undefined at Microsoft has been approved by Dr. John Anderson.	success	t	2025-09-29 23:47:49.678-04	2025-10-02 09:46:26.138-04	high	approval	\N	\N	\N	\N	\N
109	16	Co-op Request Approved	Your co-op request for undefined undefined at Microsoft X2 has been approved by Dr. John Anderson. Comments: Oh yea, this is good coop for you.	success	t	2025-09-29 23:57:50.998-04	2025-10-02 09:46:26.138-04	high	approval	\N	\N	\N	\N	\N
110	16	Co-op Request Approved	Your co-op request for undefined undefined at Microsoft X has been approved by Dr. John Anderson. Comments: Dang, this is perfect, you got this	success	t	2025-09-30 00:01:02.93-04	2025-10-02 09:46:26.138-04	high	approval	\N	\N	\N	\N	\N
111	16	Schedule Modified by Advisor	Your advisor Dr. John Anderson has modified your schedule. You need to take this later instead of now...	info	t	2025-09-30 07:23:34.635-04	2025-10-02 09:46:26.138-04	high	academic	\N	\N	\N	\N	\N
114	16	Test Unread Notification	This notification should appear in unreadOnly filter	info	t	2025-10-02 15:26:19.348-04	2025-10-02 16:02:24.2-04	medium	academic	\N	\N	\N	\N	\N
113	16	Test Unread Notification	This notification should appear in unreadOnly filter	info	t	2025-10-02 09:53:17.36-04	2025-10-02 16:02:24.273-04	medium	academic	\N	\N	\N	\N	\N
115	16	Test Unread Notification	This notification should appear in unreadOnly filter	info	t	2025-10-02 16:41:29.044-04	2025-10-02 16:43:12.521-04	medium	academic	\N	\N	\N	\N	\N
116	16	Test Unread Notification	This notification should appear in unreadOnly filter	info	t	2025-10-02 16:53:29.887-04	2025-10-02 16:53:40.715-04	medium	academic	\N	\N	\N	\N	\N
117	6	New Approval Request	You have a new Program Change approval request from Test Student.	approval_request	f	2025-10-03 01:45:32.38-04	2025-10-03 01:45:32.38-04	high	approval	{"studentId": 16, "approvalId": 51, "requestType": "program_change", "studentName": "Test Student", "submittedAt": "2025-10-03T05:45:32.369Z"}	\N	/faculty/approvals/51	51	approval
119	6	New Approval Request	You have a new Program Change approval request from Test Student.	approval_request	t	2025-10-03 01:47:51.129-04	2025-10-03 01:48:52.039-04	high	approval	{"studentId": 16, "approvalId": 52, "requestType": "program_change", "studentName": "Test Student", "submittedAt": "2025-10-03T05:47:51.123Z"}	\N	/faculty/approvals/52	52	approval
118	16	Request Approved	Your program change request has been approved by Dr. John Anderson. Added to minor: MTH Comments: Yay, go for it	success	t	2025-10-03 01:47:23.166-04	2025-10-12 08:24:37.583-04	medium	academic	\N	\N	\N	\N	\N
120	16	Request Approved	Your program change request has been approved by Dr. John Anderson. Removed from minor: MTH Comments: Testing removal of MTH, yay...!	success	t	2025-10-03 01:48:17.534-04	2025-10-03 01:48:47.101-04	medium	academic	\N	\N	\N	\N	\N
122	14	Advisor Assigned	You have been assigned to advisor Dr. Michael Garcia by administrator Lisa Thompson.	info	f	2025-10-03 01:54:43.571-04	2025-10-03 01:54:43.571-04	medium	academic	\N	\N	\N	\N	\N
123	8	New Advisee Assigned	Student Kratosy TestUser (newusech) has been assigned to you by administrator Lisa Thompson.	info	f	2025-10-03 01:54:43.573-04	2025-10-03 01:54:43.573-04	medium	academic	\N	\N	\N	\N	\N
124	14	Advisor Unassigned	Your advisor assignment has been removed by administrator Lisa Thompson.	info	f	2025-10-03 01:55:42.577-04	2025-10-03 01:55:42.577-04	medium	academic	\N	\N	\N	\N	\N
125	8	Advisee Unassigned	Student Kratosy TestUser (newusech) has been unassigned from you by administrator Lisa Thompson.	info	f	2025-10-03 01:55:42.579-04	2025-10-03 01:55:42.579-04	medium	academic	\N	\N	\N	\N	\N
127	13	Advisor Assigned	You have been assigned to advisor Dr. Michael Garcia by administrator Lisa Thompson.	info	f	2025-10-07 05:25:17.454-04	2025-10-07 05:25:17.454-04	medium	academic	\N	\N	\N	\N	\N
128	8	New Advisee Assigned	Student Test User (newusera) has been assigned to you by administrator Lisa Thompson.	info	f	2025-10-07 05:25:17.46-04	2025-10-07 05:25:17.46-04	medium	academic	\N	\N	\N	\N	\N
129	13	Advisor Unassigned	Your advisor assignment has been removed by administrator Lisa Thompson.	info	f	2025-10-07 05:25:41.519-04	2025-10-07 05:25:41.519-04	medium	academic	\N	\N	\N	\N	\N
130	8	Advisee Unassigned	Student Test User (newusera) has been unassigned from you by administrator Lisa Thompson.	info	f	2025-10-07 05:25:41.521-04	2025-10-07 05:25:41.521-04	medium	academic	\N	\N	\N	\N	\N
132	6	New Approval Request	You have a new Program Change approval request from Test Student.	approval_request	f	2025-10-07 08:01:44.189-04	2025-10-07 08:01:44.189-04	high	approval	{"studentId": 16, "approvalId": 53, "requestType": "program_change", "studentName": "Test Student", "submittedAt": "2025-10-07T12:01:44.172Z"}	\N	/faculty/approvals/53	53	approval
135	6	New Approval Request	You have a new Co-op Request approval request from Test Student.	approval_request	f	2025-10-07 08:09:23.45-04	2025-10-07 08:09:23.45-04	high	approval	{"studentId": 16, "approvalId": 54, "requestType": "coop_request", "studentName": "Test Student", "submittedAt": "2025-10-07T12:09:23.442Z"}	\N	/faculty/approvals/54	54	approval
121	16	Schedule Modified by Advisor	Your advisor Dr. John Anderson has modified your schedule. take this course later (testing workflow 2)	info	t	2025-10-03 01:51:35.473-04	2025-10-12 08:24:37.583-04	high	academic	\N	\N	\N	\N	\N
133	16	Request Denied	Your program change request has been denied by Dr. John Anderson. Reason: You are not eligible for this yet	error	t	2025-10-07 08:02:42.852-04	2025-10-12 08:24:37.583-04	medium	academic	\N	\N	\N	\N	\N
134	16	Schedule Modified by Advisor	Your advisor Dr. John Anderson has modified your schedule. Take this course in Spring 2030	info	t	2025-10-07 08:06:04.09-04	2025-10-12 08:24:37.583-04	high	academic	\N	\N	\N	\N	\N
136	16	Co-op Request Approved	Your co-op request for undefined undefined at Microsoft has been approved by Dr. John Anderson. Comments: Sure, go for it...	success	t	2025-10-07 08:10:07.265-04	2025-10-12 08:24:37.583-04	high	approval	\N	\N	\N	\N	\N
137	6	New Approval Request	You have a new Program Change approval request from Lacie Jacelyn.	approval_request	f	2025-10-12 08:29:47.404-04	2025-10-12 08:29:47.404-04	high	approval	{"studentId": 16, "approvalId": 56, "requestType": "program_change", "studentName": "Lacie Jacelyn", "submittedAt": "2025-10-12T12:29:47.390Z"}	\N	/faculty/approvals/56	56	approval
138	16	Request Approved	Your program change request has been approved by Dr. John Anderson. Added to minor: BA Comments: Good academic justification. Approved.	success	t	2025-10-12 08:29:47.479-04	2025-10-12 08:29:48.522-04	medium	academic	\N	\N	\N	\N	\N
139	6	New Approval Request	You have a new Program Change approval request from Lacie Jacelyn.	approval_request	f	2025-10-12 08:30:38.988-04	2025-10-12 08:30:38.988-04	high	approval	{"studentId": 16, "approvalId": 57, "requestType": "program_change", "studentName": "Lacie Jacelyn", "submittedAt": "2025-10-12T12:30:38.982Z"}	\N	/faculty/approvals/57	57	approval
140	16	Request Approved	Your program change request has been approved by Dr. John Anderson. Removed from minor: BA Comments: Approved by faculty advisor	success	f	2025-10-12 08:30:59.318-04	2025-10-12 08:30:59.318-04	medium	academic	\N	\N	\N	\N	\N
141	16	Schedule Modified by Advisor	Your advisor Dr. John Anderson has modified your schedule. Override granted - student has industry experience	info	f	2025-10-12 15:44:05.456-04	2025-10-12 15:44:05.456-04	high	academic	\N	\N	\N	\N	\N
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
12	18	17	D	2025-09-22 03:10:42.968-04	2025-09-22 03:10:42.968-04
13	19	10	C	2025-09-22 03:10:42.968-04	2025-09-22 03:10:42.968-04
14	21	19	D	2025-09-22 03:10:42.968-04	2025-09-22 03:10:42.968-04
20	10	1	C	2025-11-15 17:19:14.093227-05	2025-11-15 17:19:14.093227-05
21	11	3	C	2025-11-15 17:19:14.093227-05	2025-11-15 17:19:14.093227-05
22	20	17	C	2025-11-15 17:19:14.093227-05	2025-11-15 17:19:14.093227-05
24	13	3	C	2025-11-15 17:19:14.093227-05	2025-11-15 17:19:14.093227-05
25	14	13	C	2025-11-15 17:19:14.093227-05	2025-11-15 17:19:14.093227-05
27	30	3	C	2025-11-15 17:19:14.093227-05	2025-11-15 17:19:14.093227-05
28	56	50	C	2025-11-15 17:19:14.093227-05	2025-11-15 17:19:14.093227-05
29	41	31	C	2025-11-15 17:19:14.093227-05	2025-11-15 17:19:14.093227-05
30	42	31	C	2025-11-15 17:19:14.093227-05	2025-11-15 17:19:14.093227-05
31	40	31	D	2025-11-15 18:48:45.620507-05	2025-11-15 18:48:45.620507-05
26	29	10	C	2025-11-15 17:19:14.093227-05	2025-11-15 17:19:14.093227-05
23	22	7	C	2025-11-15 17:19:14.093227-05	2025-11-15 17:19:14.093227-05
32	20	1	D	2025-11-16 14:13:52.11491-05	2025-11-16 14:13:52.11491-05
\.


--
-- Data for Name: program_courses; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.program_courses (id, "programId", "courseId", "isRequired", "createdAt", "updatedAt", "semesterRecommended") FROM stdin;
115	1	3	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
117	1	5	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
119	1	7	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
120	1	8	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
121	1	9	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
122	1	10	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
123	1	11	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
124	1	12	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
125	1	13	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
126	1	14	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
127	2	15	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
128	2	10	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
129	2	17	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
130	2	18	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
131	2	19	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
132	2	20	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
133	2	21	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
134	2	22	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
135	2	13	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
136	2	14	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
137	2	25	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
138	2	26	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
139	2	1	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
140	2	28	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
141	2	29	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
142	2	30	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
143	3	49	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
144	3	50	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
145	3	51	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
146	3	52	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
147	3	53	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
148	3	54	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
149	3	55	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
150	3	56	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
151	4	31	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
152	4	32	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
153	4	33	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
154	4	34	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
155	4	35	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
156	4	36	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
157	4	37	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
158	4	38	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
159	4	39	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
160	4	40	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
161	4	41	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
162	4	42	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
163	4	43	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
164	4	44	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
165	4	45	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
166	4	46	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
167	4	47	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
168	4	48	t	2025-09-21 18:41:47.284-04	2025-09-21 18:41:47.284-04	\N
118	1	6	t	2025-09-21 18:41:47.284-04	2025-09-30 08:29:44.625-04	\N
116	1	4	t	2025-09-21 18:41:47.284-04	2025-09-30 08:29:47.001-04	\N
113	1	1	t	2025-09-21 18:41:47.284-04	2025-10-02 18:40:08.16-04	\N
114	1	2	t	2025-09-21 18:41:47.284-04	2025-10-07 05:23:31.831-04	\N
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
76	16	57	summer	2029	planned	\N	2025-10-05 08:57:40.432-04	2025-10-05 08:57:40.432-04
79	25	28	summer	2026	enrolled	\N	2025-10-06 15:33:15.632-04	2025-10-06 15:33:22.981-04
53	16	14	fall	2029	planned	\N	2025-09-30 06:40:27.46-04	2025-09-30 06:40:27.46-04
80	25	7	fall	2026	enrolled	\N	2025-10-06 15:33:36.554-04	2025-10-06 15:33:39.167-04
86	25	39	spring	2026	planned	\N	2025-10-06 15:38:27.97-04	2025-10-06 15:38:27.97-04
106	16	57	fall	2026	completed	{"company":"Microsoft","position":"End User Support Specialist","approvalId":54}	2025-10-07 08:10:07.259-04	2025-10-09 06:51:13.428-04
96	4	51	fall	2026	enrolled	\N	2025-10-06 16:43:44.376-04	2025-10-06 16:43:54.026-04
68	2	54	spring	2027	enrolled	\N	2025-10-05 08:10:21.529-04	2025-10-05 08:10:37.165-04
74	2	5	spring	2027	enrolled	\N	2025-10-05 08:46:33.485-04	2025-10-05 08:47:02.891-04
75	2	6	spring	2027	enrolled	\N	2025-10-05 08:46:43.477-04	2025-10-05 08:47:04.701-04
43	16	17	summer	2026	completed	B	2025-09-30 06:29:25.946-04	2025-10-05 08:56:55.503-04
44	16	18	spring	2027	completed	B	2025-09-30 06:29:32.497-04	2025-10-05 08:56:56.852-04
45	16	21	spring	2027	completed	B	2025-09-30 06:29:47.668-04	2025-10-05 08:56:58.97-04
46	16	25	summer	2027	completed	B	2025-09-30 06:30:18.53-04	2025-10-05 08:57:01.919-04
104	26	30	spring	2026	completed	B	2025-10-06 16:56:41.607-04	2025-10-06 16:56:43.322-04
49	16	20	summer	2028	completed	B	2025-09-30 06:31:11.36-04	2025-10-05 08:57:04.715-04
50	16	8	spring	2029	completed	B	2025-09-30 06:31:22.333-04	2025-10-05 08:57:06.425-04
47	16	30	fall	2027	completed	B	2025-09-30 06:30:30.865-04	2025-10-05 08:57:08.432-04
105	26	8	spring	2026	completed	B	2025-10-06 16:57:02.701-04	2025-10-06 16:57:06.219-04
41	16	15	fall	2025	completed	B	2025-09-30 06:29:12.114-04	2025-09-30 06:37:11.106-04
51	16	21	spring	2029	completed	B	2025-09-30 06:39:59.695-04	2025-09-30 06:40:03.224-04
48	16	9	spring	2030	completed	B	2025-09-30 06:30:50.296-04	2025-10-07 08:06:04.084-04
42	16	10	spring	2026	completed	B	2025-09-30 06:29:18.979-04	2025-09-30 06:47:42.007-04
81	25	49	fall	2025	completed	B	2025-10-06 15:33:55.925-04	2025-10-06 15:34:14.486-04
82	25	50	spring	2026	completed	B	2025-10-06 15:34:00.628-04	2025-10-06 15:34:16.585-04
83	25	52	summer	2026	completed	B	2025-10-06 15:34:06.364-04	2025-10-06 15:34:18.911-04
84	25	53	fall	2026	completed	B	2025-10-06 15:34:12.242-04	2025-10-06 15:34:20.394-04
77	25	5	spring	2026	completed	B	2025-10-06 15:32:53.709-04	2025-10-06 15:36:34.133-04
78	25	6	spring	2026	completed	B	2025-10-06 15:32:59.945-04	2025-10-06 15:36:35.536-04
85	25	31	fall	2025	completed	B	2025-10-06 15:38:10.726-04	2025-10-06 15:38:13.742-04
87	4	29	spring	2026	completed	B	2025-10-06 16:28:35.519-04	2025-10-06 16:29:21.328-04
24	4	19	fall	2025	completed	B	2025-09-23 17:34:58.845-04	2025-09-23 17:35:03.527-04
107	2	57	summer	2027	completed	B	2025-10-09 07:07:17.512-04	2025-10-09 07:07:19.582-04
90	4	28	fall	2025	completed	B	2025-10-06 16:42:21.12-04	2025-10-06 16:42:23.437-04
26	25	17	fall	2025	completed	B	2025-09-27 18:34:01.258-04	2025-09-27 18:35:57.116-04
91	4	11	summer	2026	completed	B	2025-10-06 16:43:01.8-04	2025-10-06 16:43:15.734-04
92	4	30	fall	2026	completed	B	2025-10-06 16:43:12.692-04	2025-10-06 16:43:17.4-04
64	2	49	fall	2025	completed	B	2025-10-05 08:08:27.581-04	2025-10-05 08:08:31.205-04
65	2	50	spring	2026	completed	B	2025-10-05 08:08:38.253-04	2025-10-05 08:09:11.632-04
66	2	52	summer	2026	completed	B	2025-10-05 08:08:43.814-04	2025-10-05 08:09:13.543-04
67	2	53	fall	2026	completed	B	2025-10-05 08:10:05.145-04	2025-10-05 08:10:08.081-04
93	4	49	fall	2025	completed	B	2025-10-06 16:43:31.674-04	2025-10-06 16:43:48.213-04
94	4	50	spring	2026	completed	B	2025-10-06 16:43:35.323-04	2025-10-06 16:43:50.011-04
95	4	52	summer	2026	completed	B	2025-10-06 16:43:38.856-04	2025-10-06 16:43:52.164-04
97	4	7	spring	2026	completed	B	2025-10-06 16:44:19.517-04	2025-10-06 16:44:21.474-04
98	26	28	fall	2025	completed	B	2025-10-06 16:54:52.705-04	2025-10-06 16:54:55.411-04
99	26	15	spring	2026	completed	B	2025-10-06 16:55:00.884-04	2025-10-06 16:55:03.574-04
100	26	49	summer	2026	completed	B	2025-10-06 16:55:13.653-04	2025-10-06 16:55:17.073-04
102	26	35	fall	2025	completed	B	2025-10-06 16:55:50.886-04	2025-10-06 16:56:01.885-04
69	2	25	fall	2025	completed	B	2025-10-05 08:45:51.925-04	2025-10-05 08:46:49.249-04
70	2	26	spring	2026	completed	B	2025-10-05 08:45:57.628-04	2025-10-05 08:46:51.117-04
71	2	1	summer	2026	completed	B	2025-10-05 08:46:03.344-04	2025-10-05 08:46:54.291-04
72	2	3	fall	2026	completed	B	2025-10-05 08:46:10.552-04	2025-10-05 08:46:56.213-04
73	2	2	fall	2026	completed	B	2025-10-05 08:46:13.759-04	2025-10-05 08:46:58.517-04
101	26	32	fall	2026	completed	B	2025-10-06 16:55:31.576-04	2025-10-06 16:56:11.139-04
103	26	7	fall	2025	completed	B	2025-10-06 16:56:26.059-04	2025-10-06 16:56:28.878-04
108	25	57	spring	2027	completed	B	2025-10-09 07:10:30.984-04	2025-10-09 07:10:34.204-04
109	4	57	spring	2027	completed	B	2025-10-09 07:13:35.621-04	2025-10-09 07:13:37.933-04
110	26	57	spring	2027	completed	B	2025-10-09 07:17:17.662-04	2025-10-09 07:17:20.187-04
115	16	1	fall	2027	planned	\N	2025-10-12 15:38:29.219-04	2025-10-12 15:38:29.219-04
116	16	7	spring	2027	planned	\N	2025-10-12 15:44:05.448-04	2025-10-12 15:44:05.448-04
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
25	schdlman	TempPass125!	student	Updated	Martinez	carol.martinez@wright.edu	6	2025-09-25 05:31:43.47935-04	2025-09-27 18:52:53.943-04
2	planacad	TempPass124!	student	Taylor	Smith	bob.smith@wright.edu	6	2025-09-21 18:40:29.721-04	2025-10-02 18:42:01.154-04
14	newusech	NewPass124!@	student	Kratosy	TestUser	updated1758589657047@test.edu	\N	2025-09-22 21:07:37.03-04	2025-10-03 01:55:42.575-04
4	coursest	TempPass126!	student	David	Wilson	david.wilson@wright.edu	7	2025-09-21 18:40:29.721-04	2025-09-21 18:40:29.721-04
7	advising	FacPass124!@	faculty	Dr. Sarah	Miller	sarah.miller@wright.edu	\N	2025-09-21 18:40:29.721-04	2025-09-21 18:40:29.721-04
8	instruct	FacPass125!@	faculty	Dr. Michael	Garcia	michael.garcia@wright.edu	\N	2025-09-21 18:40:29.721-04	2025-09-21 18:40:29.721-04
9	mainsyst	AdminPass1!@	admin	Lisa	Thompson	lisa.thompson@wright.edu	\N	2025-09-21 18:40:29.721-04	2025-09-21 18:40:29.721-04
10	sysmaint	AdminPass2!@	admin	Mark	Rodriguez	mark.rodriguez@wright.edu	\N	2025-09-21 18:40:29.721-04	2025-09-21 18:40:29.721-04
13	newusera	TempPass128!	student	Test	User	newusera@test.edu	\N	2025-09-22 21:06:56.946-04	2025-10-07 05:25:41.517-04
16	mydegree	TempPass123!	student	Lacie	Jacelyn	mydegree@test.edu	6	2025-09-22 21:51:23.315-04	2025-10-09 08:36:56.54-04
26	futurgrd	TempPass127!	student	Emma	Thompson	emma.thompson@wright.edu	\N	2025-09-25 05:31:43.47935-04	2025-10-10 17:43:53.783-04
12	testusrd	TempPass128!	student	Test	User	testusrd@test.edu	\N	2025-09-22 21:06:43.19-04	2025-09-22 21:06:43.19-04
6	facultad	FacPass123!@	faculty	Dr. John	Anderson	john.anderson@wright.edu	\N	2025-09-21 18:40:29.721-04	2025-10-10 17:43:53.802-04
\.


--
-- Name: approval_history_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.approval_history_id_seq', 23, true);


--
-- Name: approvals_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.approvals_id_seq', 57, true);


--
-- Name: courses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.courses_id_seq', 58, true);


--
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.notifications_id_seq', 141, true);


--
-- Name: prerequisites_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.prerequisites_id_seq', 32, true);


--
-- Name: program_courses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.program_courses_id_seq', 171, true);


--
-- Name: programs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.programs_id_seq', 1, true);


--
-- Name: schedules_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.schedules_id_seq', 116, true);


--
-- Name: user_programs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.user_programs_id_seq', 31, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 31, true);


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

\unrestrict TUC1TgYRffILHcAtrFihwbA2TVAOjxRGCISg0KgVARAjwIkKxoGNgh7aSTIk7vB

