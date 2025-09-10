--
-- PostgreSQL database dump
--

\restrict jlUuKAxnjrtXwk3zQ2svGwEyccWDx99aenlAP185GOzf5F8yRvczE1s4i2i0ZkV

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

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: approvals; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.approvals (
    id integer NOT NULL,
    "studentId" integer NOT NULL,
    "facultyId" integer NOT NULL,
    type character varying(30) NOT NULL,
    status character varying(20) DEFAULT 'pending'::character varying,
    "requestData" jsonb NOT NULL,
    comments text,
    "reviewedAt" timestamp with time zone,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT approvals_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'approved'::character varying, 'denied'::character varying])::text[]))),
    CONSTRAINT approvals_type_check CHECK (((type)::text = ANY ((ARRAY['program_change'::character varying, 'coop_request'::character varying, 'schedule_amendment'::character varying])::text[])))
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
    code character varying(20) NOT NULL,
    name character varying(255) NOT NULL,
    credits integer NOT NULL,
    description text,
    "programId" integer NOT NULL,
    "semesterOffered" jsonb DEFAULT '["fall", "spring"]'::jsonb,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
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
    type character varying(20) NOT NULL,
    "isRead" boolean DEFAULT false,
    "relatedId" integer,
    "relatedType" character varying(50),
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT notifications_type_check CHECK (((type)::text = ANY ((ARRAY['approval'::character varying, 'conflict'::character varying, 'reminder'::character varying, 'system'::character varying])::text[])))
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
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT "prerequisites_minimumGrade_check" CHECK ((("minimumGrade")::text = ANY ((ARRAY['D'::character varying, 'C'::character varying, 'B'::character varying, 'A'::character varying])::text[])))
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
-- Name: programs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.programs (
    id integer NOT NULL,
    code character varying(20) NOT NULL,
    name character varying(255) NOT NULL,
    type character varying(10) NOT NULL,
    "totalCredits" integer NOT NULL,
    description text,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT programs_type_check CHECK (((type)::text = ANY ((ARRAY['major'::character varying, 'minor'::character varying])::text[])))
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
    semester character varying(10) NOT NULL,
    year integer NOT NULL,
    status character varying(20) DEFAULT 'planned'::character varying,
    grade character varying(2),
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT schedules_grade_check CHECK (((grade)::text = ANY ((ARRAY['A'::character varying, 'B'::character varying, 'C'::character varying, 'D'::character varying, 'F'::character varying, 'W'::character varying, 'I'::character varying])::text[]))),
    CONSTRAINT schedules_semester_check CHECK (((semester)::text = ANY ((ARRAY['fall'::character varying, 'spring'::character varying, 'summer'::character varying])::text[]))),
    CONSTRAINT schedules_status_check CHECK (((status)::text = ANY ((ARRAY['planned'::character varying, 'enrolled'::character varying, 'completed'::character varying, 'dropped'::character varying])::text[])))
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
    status character varying(20) DEFAULT 'pending'::character varying,
    "enrollmentDate" timestamp with time zone,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT user_programs_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'approved'::character varying, 'denied'::character varying])::text[])))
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
    role character varying(20) NOT NULL,
    "firstName" character varying(255) NOT NULL,
    "lastName" character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    "advisorId" integer,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT users_role_check CHECK (((role)::text = ANY ((ARRAY['student'::character varying, 'faculty'::character varying, 'admin'::character varying])::text[])))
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
-- Data for Name: approvals; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.approvals (id, "studentId", "facultyId", type, status, "requestData", comments, "reviewedAt", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: courses; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.courses (id, code, name, credits, description, "programId", "semesterOffered", "createdAt", "updatedAt") FROM stdin;
2	CS1180L	Computer Science I Laboratory	0	Required laboratory for CS 1180. 	1	["Fall", "Spring"]	2025-09-01 22:16:50.104791-04	2025-09-01 22:16:50.104791-04
3	CS1181	Computer Science II (IW)	4	Advanced programming concepts and data\n        structures. 	1	["Fall", "Spring"]	2025-09-01 22:16:50.108844-04	2025-09-01 22:16:50.108844-04
4	CS1181L	Computer Science II Laboratory	0	Required laboratory for CS 1181. 	1	["Fall", "Spring"]	2025-09-01 22:16:50.114316-04	2025-09-01 22:16:50.114316-04
5	CS2200	Discrete Structures and Their Algorithms	4	Focuses on discrete structures,\n        algorithms, and formal argumentation for computer science. 	1	["Fall", "Spring"]	2025-09-01 22:16:50.11863-04	2025-09-01 22:16:50.11863-04
6	CS2200R	Discrete Structures and Their Algorithms Recitation	0	Required recitation for CS 2200. 	1	["Fall", "Spring"]	2025-09-01 22:16:50.122596-04	2025-09-01 22:16:50.122596-04
7	CS3100	Data Structures and Algorithms	3	Implementation of data and control\n        structures, with an introduction to complexity and analysis. 	1	["Fall", "Spring"]	2025-09-01 22:16:50.126624-04	2025-09-01 22:16:50.126624-04
8	CS3180	Comparative Languages	3	Explores fundamental concepts of modern\n        programming languages. 	1	["Fall", "Spring"]	2025-09-01 22:16:50.130428-04	2025-09-01 22:16:50.130428-04
9	CS3200	Theoretical Foundations of Computing	3	Introduction to formal languages,\n        automata, and computability theory. 	1	["Fall", "Spring"]	2025-09-01 22:16:50.134279-04	2025-09-01 22:16:50.134279-04
10	CEG2350	Operating System Concepts and Usage	4	Introduction to Linux and Windows\n        operating systems, including scripting and networking. 	1	["Fall", "Spring"]	2025-09-01 22:16:50.138298-04	2025-09-01 22:16:50.138298-04
11	CEG3310	Computer Organization	4	Covers the organization and operation of\n        digital computers. 	1	["Fall", "Spring"]	2025-09-01 22:16:50.142033-04	2025-09-01 22:16:50.142033-04
12	CEG4110	Introduction to Software Engineering (IW)	3	Concepts of software engineering,\n        including development life-cycles, design, and project\n        management. 	1	["Fall", "Spring"]	2025-09-01 22:16:50.145703-04	2025-09-01 22:16:50.145703-04
13	CEG4980	Team Projects I (IW)	3	A summative team design project. 	1	["Fall", "Spring"]	2025-09-01 22:16:50.149483-04	2025-09-01 22:16:50.149483-04
14	CEG4981	Team Projects II (IW)	3	Continuation of CEG 4980, where a team\n        implements and tests a system design. 	1	["Fall", "Spring"]	2025-09-01 22:16:50.153172-04	2025-09-01 22:16:50.153172-04
15	CEG2170	Introduction to C Programming for Scientists and Engineers	4	Basic engineering problem solving using the C programming language. Topics include loops, selection, input/output, functions, arrays, pointers, and dynamic memory.	2	["Fall", "Spring"]	2025-09-01 22:16:50.15681-04	2025-09-01 22:16:50.15681-04
17	CEG2400	Introduction to PC Networking	3	Introduction to networking technologies, including infrastructure, protocols, administration, and security.	2	["Fall", "Spring"]	2025-09-01 22:16:50.160695-04	2025-09-01 22:16:50.160695-04
18	CEG2410	System Administration	3	Install, configure, and maintain a modern server-based operating system.	2	["Fall", "Spring"]	2025-09-01 22:16:50.164313-04	2025-09-01 22:16:50.164313-04
19	CEG3400	Introduction to Cyber Security	3	Essential security knowledge in modern cyberspace, covering data, host, infrastructure, human, and economics.	2	["Fall", "Spring"]	2025-09-01 22:16:50.168023-04	2025-09-01 22:16:50.168023-04
20	CEG3410	Introduction to Digital Forensics	3	Digital forensics in computers and networks, including how to collect, interpret, and use digital materials.	2	["Fall", "Spring"]	2025-09-01 22:16:50.173187-04	2025-09-01 22:16:50.173187-04
21	CEG4424	Security Attacks and Defenses (IW)	3	Explores cyber attacks and defenses with hands-on labs in a virtual environment.	2	["Fall", "Spring"]	2025-09-01 22:16:50.176991-04	2025-09-01 22:16:50.176991-04
22	CEG4430	Cyber Network Security	3	Focuses on security vulnerabilities, threats, attacks, and mitigation in cyber networks.	2	["Fall", "Spring"]	2025-09-01 22:16:50.180691-04	2025-09-01 22:16:50.180691-04
25	CS1000	Technology and Society (GI, IW)	3	Examines the consequences of technology on society, exploring social, ethical, and legal topics.	2	["Fall", "Spring"]	2025-09-01 22:16:50.185353-04	2025-09-01 22:16:50.185353-04
26	CS1160	Introduction to Computer Programming	4	Basic concepts of programming in Python, including input/output, data types, and object-oriented design.	2	["Fall", "Spring"]	2025-09-01 22:16:50.188619-04	2025-09-01 22:16:50.188619-04
28	CS2800	Web Development I	3	Introduction to web design using HTML, CSS, and client-side scripting like JavaScript.	2	["Fall", "Spring"]	2025-09-01 22:16:50.192646-04	2025-09-01 22:16:50.192646-04
29	CS3170	Mobile Application Development	3	Project-focused course on developing software for mobile devices, specifically iOS.	2	["Fall", "Spring"]	2025-09-01 22:16:50.196112-04	2025-09-01 22:16:50.196112-04
30	CS3700	Introduction to Databases & Modeling	3	Relational client-server database design and access techniques, including SQL.	2	["Fall", "Spring"]	2025-09-01 22:16:50.200008-04	2025-09-01 22:16:50.200008-04
31	MIS3000	Fundamentals of Information Systems	3	Introduces contemporary information systems and their value in a global organization. Covers key components like people, software, hardware, data, and networks.	3	["Fall", "Spring"]	2025-09-01 22:16:50.203936-04	2025-09-01 22:16:50.203936-04
32	MIS3810	Introduction to Business Data	3	An introduction to identifying, gathering, managing, visualizing, and analyzing data for business decision-making.	3	["Fall", "Spring"]	2025-09-01 22:16:50.207826-04	2025-09-01 22:16:50.207826-04
33	MIS3820	Data Mining for Business	3	Examines data mining tools and techniques for recognizing patterns and making predictions.	3	["Fall", "Spring"]	2025-09-01 22:16:50.2116-04	2025-09-01 22:16:50.2116-04
34	MIS3840	Data Visualization for Business	3	Introduces principles and techniques of data visualization in business.	3	["Fall", "Spring"]	2025-09-01 22:16:50.215172-04	2025-09-01 22:16:50.215172-04
35	EC3170	Intermediate Macroeconomics	3	Analysis of national economic problems including inflation, unemployment, and public policy.	3	["Fall", "Spring"]	2025-09-01 22:16:50.219082-04	2025-09-01 22:16:50.219082-04
36	EC4090	Introduction to Econometrics	3	Use of statistical techniques to manage and analyze data and create econometric models.	3	["Fall", "Spring"]	2025-09-01 22:16:50.22298-04	2025-09-01 22:16:50.22298-04
37	EC4120	Economic Forecasting	3	Techniques and theories used in forecasting.	3	["Fall", "Spring"]	2025-09-01 22:16:50.226678-04	2025-09-01 22:16:50.226678-04
38	EC4440	Problems in Economic Development	3	Explores theories of economic development and their relationship to poverty.	3	["Fall", "Spring"]	2025-09-01 22:16:50.230703-04	2025-09-01 22:16:50.230703-04
39	FIN3220	Financial Data Analytics	3	Introduction to financial data analytics and the application of financial data sets.	3	["Fall", "Spring"]	2025-09-01 22:16:50.234441-04	2025-09-01 22:16:50.234441-04
40	MIS4300	Business Analytics	3	Business intelligence, data visualization, and data warehousing.	3	["Fall", "Spring"]	2025-09-01 22:16:50.238227-04	2025-09-01 22:16:50.238227-04
41	MIS4600	Geographic Information Systems for Business	3	Principles and tools for creating and managing geographic data in business decision-making.	3	["Fall", "Spring"]	2025-09-01 22:16:50.241956-04	2025-09-01 22:16:50.241956-04
42	MIS4700	Data Science for Business Applications	3	Overview of the data analytics pipeline, from collection to modeling and interpretation.	3	["Fall", "Spring"]	2025-09-01 22:16:50.245825-04	2025-09-01 22:16:50.245825-04
43	MKT3500	Marketing Research and Decision Making	3	Provides the process and techniques of marketing research.	3	["Fall", "Spring"]	2025-09-01 22:16:50.249562-04	2025-09-01 22:16:50.249562-04
44	MKT4100	Digital Marketing	3	Basic principles of internet marketing, including search engine optimization and web analytics.	3	["Fall", "Spring"]	2025-09-01 22:16:50.254176-04	2025-09-01 22:16:50.254176-04
45	MKT4650	Marketing Analytics	3	Analysis of online and internal company data with an emphasis on application and recommendations.	3	["Fall", "Spring"]	2025-09-01 22:16:50.259072-04	2025-09-01 22:16:50.259072-04
46	MKT4670	Marketing Analytics: Tools and Insights	3	Hands-on experience with analytical tools for marketing decisions.	3	["Fall", "Spring"]	2025-09-01 22:16:50.262971-04	2025-09-01 22:16:50.262971-04
47	MKT4690	Marketing Analytics: Big Data and Predictions	3	Learn predictive analytics, data mining, and other methods for big data.	3	["Fall", "Spring"]	2025-09-01 22:16:50.266889-04	2025-09-01 22:16:50.266889-04
48	SCM4250	Supply Chain Information Management	3	Practices and technologies for managing supply chain information.	3	["Fall", "Spring"]	2025-09-01 22:16:50.270777-04	2025-09-01 22:16:50.270777-04
49	MTH2300	Calculus I	4	Covers limits, derivatives, applications of the derivative, and the definite integral.	4	["Fall", "Spring", "Summer"]	2025-09-01 22:16:50.274377-04	2025-09-01 22:16:50.274377-04
50	MTH2310	Calculus II	4	Integration techniques, applications of integrals, infinite sequences and series, and Taylor and Maclaurin Series.	4	["Fall", "Spring"]	2025-09-01 22:16:50.278009-04	2025-09-01 22:16:50.278009-04
51	MTH2530	Elementary Linear Algebra	3	Covers matrices, linear systems of equations, determinants, vector spaces, and eigenvalues.	4	["Fall", "Spring"]	2025-09-01 22:16:50.281874-04	2025-09-01 22:16:50.281874-04
52	MTH2320	Calculus III	4	Vector functions, partial derivatives, multiple integrals, and vector fields.	4	["Fall", "Spring"]	2025-09-01 22:16:50.285469-04	2025-09-01 22:16:50.285469-04
53	MTH2330	Differential Equations	3	Elementary first-order equations, linear equations, and Laplace transforms.	4	["Fall", "Spring"]	2025-09-01 22:16:50.290804-04	2025-09-01 22:16:50.290804-04
54	MTH2350	Differential Equations with Matrix Algebra	4	Introduction to differential equations combined with matrix theory.	4	["Fall", "Spring"]	2025-09-01 22:16:50.294717-04	2025-09-01 22:16:50.294717-04
55	MTH2570	Discrete Mathematics for Computing	4	Discrete mathematics with an emphasis on mathematical induction and algorithm analysis.	4	["Fall", "Spring"]	2025-09-01 22:16:50.298405-04	2025-09-01 22:16:50.298405-04
56	MTH2800	Writing Mathematical Proofs	3	Introduction to logic and techniques used in mathematical proofs.	4	["Fall", "Spring"]	2025-09-01 22:16:50.301887-04	2025-09-01 22:16:50.301887-04
1	CS1180	Computer Science I (IW)	4	Introduction to object-oriented\n        programming, variables, data types, control flow, arrays, and\n        methods. 	1	["Fall", "Spring", "Summer"]	2025-09-01 22:16:50.099428-04	2025-09-04 12:24:05.604-04
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notifications (id, "userId", title, message, type, "isRead", "relatedId", "relatedType", "createdAt", "updatedAt") FROM stdin;
1	1	Test Notification	This is a test notification message	system	f	\N	\N	2025-09-04 13:24:51.995-04	2025-09-04 13:24:51.995-04
2	1	Test Notification	This is a test notification message	system	f	\N	\N	2025-09-04 13:26:18.393-04	2025-09-04 13:26:18.393-04
3	6	Student Schedule Modified	Student John Doe has modified their fall 2024 schedule	system	f	1	schedule_change	2025-09-04 13:26:18.408-04	2025-09-04 13:26:18.408-04
4	1	Test Notification	This is a test notification message	system	f	\N	\N	2025-09-04 13:27:35.728-04	2025-09-04 13:27:35.728-04
5	6	Student Schedule Modified	Student John Doe has modified their fall 2024 schedule	system	t	1	schedule_change	2025-09-04 13:27:35.743-04	2025-09-04 13:27:35.75-04
6	1	Test Notification	This is a test notification message	system	f	\N	\N	2025-09-04 13:29:09.536-04	2025-09-04 13:29:09.536-04
7	6	Student Schedule Modified	Student John Doe has modified their fall 2024 schedule	system	t	1	schedule_change	2025-09-04 13:29:09.551-04	2025-09-04 13:29:09.558-04
8	1	Request Approved	Your program change request has been approved by Dr. Alice Anderson	approval	f	\N	approval_decision	2025-09-04 13:29:09.565-04	2025-09-04 13:29:09.565-04
9	1	Schedule Conflict Detected	Prerequisite Missing: MTH2300 required for CS1180	conflict	f	\N	schedule_conflict	2025-09-04 13:29:09.569-04	2025-09-04 13:29:09.569-04
\.


--
-- Data for Name: prerequisites; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.prerequisites (id, "courseId", "prerequisiteId", "minimumGrade", "createdAt", "updatedAt") FROM stdin;
1	1	49	D	2025-09-01 22:16:50.306431-04	2025-09-01 22:16:50.306431-04
2	3	1	C	2025-09-01 22:16:50.311049-04	2025-09-01 22:16:50.311049-04
3	7	3	C	2025-09-01 22:16:50.314655-04	2025-09-01 22:16:50.314655-04
4	7	11	C	2025-09-01 22:16:50.318481-04	2025-09-01 22:16:50.318481-04
5	7	55	D	2025-09-01 22:16:50.322131-04	2025-09-01 22:16:50.322131-04
6	7	5	D	2025-09-01 22:16:50.325783-04	2025-09-01 22:16:50.325783-04
7	8	7	C	2025-09-01 22:16:50.329352-04	2025-09-01 22:16:50.329352-04
8	9	7	C	2025-09-01 22:16:50.332946-04	2025-09-01 22:16:50.332946-04
9	10	26	D	2025-09-01 22:16:50.336612-04	2025-09-01 22:16:50.336612-04
10	10	1	D	2025-09-01 22:16:50.34029-04	2025-09-01 22:16:50.34029-04
11	10	15	D	2025-09-01 22:16:50.344159-04	2025-09-01 22:16:50.344159-04
12	11	3	C	2025-09-01 22:16:50.347941-04	2025-09-01 22:16:50.347941-04
13	11	15	C	2025-09-01 22:16:50.351752-04	2025-09-01 22:16:50.351752-04
14	12	7	C	2025-09-01 22:16:50.355323-04	2025-09-01 22:16:50.355323-04
15	13	7	C	2025-09-01 22:16:50.359217-04	2025-09-01 22:16:50.359217-04
16	13	19	D	2025-09-01 22:16:50.362912-04	2025-09-01 22:16:50.362912-04
17	13	29	D	2025-09-01 22:16:50.366686-04	2025-09-01 22:16:50.366686-04
18	14	13	D	2025-09-01 22:16:50.370308-04	2025-09-01 22:16:50.370308-04
22	17	26	D	2025-09-01 22:16:50.375521-04	2025-09-01 22:16:50.375521-04
23	17	1	D	2025-09-01 22:16:50.379229-04	2025-09-01 22:16:50.379229-04
24	17	15	D	2025-09-01 22:16:50.383099-04	2025-09-01 22:16:50.383099-04
25	18	17	D	2025-09-01 22:16:50.386787-04	2025-09-01 22:16:50.386787-04
26	18	10	D	2025-09-01 22:16:50.390514-04	2025-09-01 22:16:50.390514-04
27	19	10	C	2025-09-01 22:16:50.394172-04	2025-09-01 22:16:50.394172-04
28	20	26	D	2025-09-01 22:16:50.398135-04	2025-09-01 22:16:50.398135-04
29	20	1	D	2025-09-01 22:16:50.402218-04	2025-09-01 22:16:50.402218-04
30	20	15	D	2025-09-01 22:16:50.406157-04	2025-09-01 22:16:50.406157-04
31	20	17	D	2025-09-01 22:16:50.409885-04	2025-09-01 22:16:50.409885-04
32	21	19	D	2025-09-01 22:16:50.41371-04	2025-09-01 22:16:50.41371-04
33	22	7	D	2025-09-01 22:16:50.417435-04	2025-09-01 22:16:50.417435-04
34	22	20	D	2025-09-01 22:16:50.421017-04	2025-09-01 22:16:50.421017-04
39	26	49	D	2025-09-01 22:16:50.426252-04	2025-09-01 22:16:50.426252-04
41	28	26	D	2025-09-01 22:16:50.430711-04	2025-09-01 22:16:50.430711-04
42	28	1	D	2025-09-01 22:16:50.434452-04	2025-09-01 22:16:50.434452-04
43	28	15	D	2025-09-01 22:16:50.437949-04	2025-09-01 22:16:50.437949-04
44	29	10	D	2025-09-01 22:16:50.441747-04	2025-09-01 22:16:50.441747-04
45	30	1	D	2025-09-01 22:16:50.445767-04	2025-09-01 22:16:50.445767-04
46	30	26	D	2025-09-01 22:16:50.449733-04	2025-09-01 22:16:50.449733-04
47	30	15	D	2025-09-01 22:16:50.455014-04	2025-09-01 22:16:50.455014-04
48	32	31	C	2025-09-01 22:16:50.459284-04	2025-09-01 22:16:50.459284-04
49	33	31	D	2025-09-01 22:16:50.463924-04	2025-09-01 22:16:50.463924-04
50	34	31	D	2025-09-01 22:16:50.467505-04	2025-09-01 22:16:50.467505-04
51	40	31	D	2025-09-01 22:16:50.471377-04	2025-09-01 22:16:50.471377-04
52	41	31	D	2025-09-01 22:16:50.475236-04	2025-09-01 22:16:50.475236-04
53	42	31	D	2025-09-01 22:16:50.478893-04	2025-09-01 22:16:50.478893-04
54	50	49	D	2025-09-01 22:16:50.482496-04	2025-09-01 22:16:50.482496-04
55	51	49	D	2025-09-01 22:16:50.486105-04	2025-09-01 22:16:50.486105-04
56	52	50	D	2025-09-01 22:16:50.489454-04	2025-09-01 22:16:50.489454-04
57	53	50	D	2025-09-01 22:16:50.492952-04	2025-09-01 22:16:50.492952-04
58	54	50	D	2025-09-01 22:16:50.496781-04	2025-09-01 22:16:50.496781-04
59	56	50	D	2025-09-01 22:16:50.500492-04	2025-09-01 22:16:50.500492-04
60	56	49	C	2025-09-01 22:16:50.50404-04	2025-09-01 22:16:50.50404-04
\.


--
-- Data for Name: programs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.programs (id, code, name, type, "totalCredits", description, "createdAt", "updatedAt") FROM stdin;
1	BSCS	Computer Science	major	120	Bachelor of Science in Computer Science program	2025-09-01 22:16:50.075751-04	2025-09-01 22:16:50.075751-04
2	BSITC	Information Technology and Cybersecurity	major	120	Bachelor of Science in Information Technology and Cybersecurity program	2025-09-01 22:16:50.086223-04	2025-09-01 22:16:50.086223-04
3	BA	Business Analytics	minor	18	Business Analytics minor program	2025-09-01 22:16:50.090328-04	2025-09-01 22:16:50.090328-04
4	MTH	Mathematics	minor	18	Mathematics minor program	2025-09-01 22:16:50.094203-04	2025-09-01 22:16:50.094203-04
\.


--
-- Data for Name: schedules; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.schedules (id, "studentId", "courseId", semester, year, status, grade, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: user_programs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.user_programs (id, "userId", "programId", status, "enrollmentDate", "createdAt", "updatedAt") FROM stdin;
2	1	1	approved	2025-09-03 20:12:45.250119-04	2025-09-03 20:12:45.250119-04	2025-09-03 20:12:45.250119-04
3	2	2	approved	2025-09-03 20:12:45.259369-04	2025-09-03 20:12:45.259369-04	2025-09-03 20:12:45.259369-04
4	2	3	approved	2025-09-03 20:12:45.263472-04	2025-09-03 20:12:45.263472-04	2025-09-03 20:12:45.263472-04
5	3	1	approved	2025-09-03 20:12:45.267493-04	2025-09-03 20:12:45.267493-04	2025-09-03 20:12:45.267493-04
6	3	3	approved	2025-09-03 20:12:45.271202-04	2025-09-03 20:12:45.271202-04	2025-09-03 20:12:45.271202-04
7	3	4	approved	2025-09-03 20:12:45.275426-04	2025-09-03 20:12:45.275426-04	2025-09-03 20:12:45.275426-04
8	4	1	approved	2025-09-03 20:12:45.279377-04	2025-09-03 20:12:45.279377-04	2025-09-03 20:12:45.279377-04
9	4	2	approved	2025-09-03 20:12:45.283501-04	2025-09-03 20:12:45.283501-04	2025-09-03 20:12:45.283501-04
10	4	3	approved	2025-09-03 20:12:45.28703-04	2025-09-03 20:12:45.28703-04	2025-09-03 20:12:45.28703-04
11	5	1	approved	2025-09-03 20:12:45.290414-04	2025-09-03 20:12:45.290414-04	2025-09-03 20:12:45.290414-04
12	5	2	approved	2025-09-03 20:12:45.293655-04	2025-09-03 20:12:45.293655-04	2025-09-03 20:12:45.293655-04
13	5	3	approved	2025-09-03 20:12:45.296971-04	2025-09-03 20:12:45.296971-04	2025-09-03 20:12:45.296971-04
14	5	4	approved	2025-09-03 20:12:45.300378-04	2025-09-03 20:12:45.300378-04	2025-09-03 20:12:45.300378-04
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, username, password, role, "firstName", "lastName", email, "advisorId", "createdAt", "updatedAt") FROM stdin;
1	mydegree	TempPass123!	student	John	Doe	student1@wright.edu	6	2025-09-01 22:19:43.940305-04	2025-09-04 07:28:37.63569-04
2	planacad	TempPass124!	student	Jane	Smith	student2@wright.edu	6	2025-09-01 22:19:43.94783-04	2025-09-04 07:28:37.65096-04
3	schdlman	TempPass125!	student	Mike	Johnson	student3@wright.edu	6	2025-09-01 22:19:43.951084-04	2025-09-04 07:28:37.654752-04
4	coursest	TempPass126!	student	Sarah	Wilson	student4@wright.edu	7	2025-09-01 22:19:43.954216-04	2025-09-04 07:28:37.658132-04
5	futurgrd	TempPass127!	student	David	Brown	student5@wright.edu	7	2025-09-01 22:19:43.957393-04	2025-09-04 07:28:37.661896-04
9	mainsyst	AdminPass1!@	admin	Admin	One	admin1@wright.edu	\N	2025-09-01 22:19:43.972412-04	2025-09-04 08:02:43.754924-04
10	sysmaint	AdminPass2!@	admin	Admin	Two	admin2@wright.edu	\N	2025-09-01 22:19:43.975726-04	2025-09-04 08:02:43.763163-04
7	advising	FacPass124!@	faculty	Dr. Bob	Baker	faculty2@wright.edu	\N	2025-09-01 22:19:43.96554-04	2025-09-04 08:02:43.766902-04
6	facultad	FacPass123!@	faculty	Dr. Alice	Anderson	faculty1@wright.edu	\N	2025-09-01 22:19:43.960595-04	2025-09-04 08:02:43.770331-04
8	instruct	FacPass125!@	faculty	Dr. Carol	Clark	faculty3@wright.edu	\N	2025-09-01 22:19:43.969064-04	2025-09-04 08:02:43.773917-04
\.


--
-- Name: approvals_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.approvals_id_seq', 1, false);


--
-- Name: courses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.courses_id_seq', 112, true);


--
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.notifications_id_seq', 9, true);


--
-- Name: prerequisites_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.prerequisites_id_seq', 120, true);


--
-- Name: programs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.programs_id_seq', 8, true);


--
-- Name: schedules_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.schedules_id_seq', 1, false);


--
-- Name: user_programs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.user_programs_id_seq', 14, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 10, true);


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
-- Name: prerequisites prerequisites_courseId_prerequisiteId_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prerequisites
    ADD CONSTRAINT "prerequisites_courseId_prerequisiteId_key" UNIQUE ("courseId", "prerequisiteId");


--
-- Name: prerequisites prerequisites_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prerequisites
    ADD CONSTRAINT prerequisites_pkey PRIMARY KEY (id);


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
-- Name: schedules schedules_studentId_courseId_semester_year_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.schedules
    ADD CONSTRAINT "schedules_studentId_courseId_semester_year_key" UNIQUE ("studentId", "courseId", semester, year);


--
-- Name: user_programs user_programs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_programs
    ADD CONSTRAINT user_programs_pkey PRIMARY KEY (id);


--
-- Name: user_programs user_programs_userId_programId_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_programs
    ADD CONSTRAINT "user_programs_userId_programId_key" UNIQUE ("userId", "programId");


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
-- Name: idx_approvals_facultyid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_approvals_facultyid ON public.approvals USING btree ("facultyId");


--
-- Name: idx_approvals_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_approvals_status ON public.approvals USING btree (status);


--
-- Name: idx_approvals_studentid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_approvals_studentid ON public.approvals USING btree ("studentId");


--
-- Name: idx_courses_code; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_courses_code ON public.courses USING btree (code);


--
-- Name: idx_courses_programid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_courses_programid ON public.courses USING btree ("programId");


--
-- Name: idx_notifications_isread; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_notifications_isread ON public.notifications USING btree ("isRead");


--
-- Name: idx_notifications_userid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_notifications_userid ON public.notifications USING btree ("userId");


--
-- Name: idx_prerequisites_courseid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_prerequisites_courseid ON public.prerequisites USING btree ("courseId");


--
-- Name: idx_prerequisites_prerequisiteid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_prerequisites_prerequisiteid ON public.prerequisites USING btree ("prerequisiteId");


--
-- Name: idx_schedules_courseid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_schedules_courseid ON public.schedules USING btree ("courseId");


--
-- Name: idx_schedules_semester_year; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_schedules_semester_year ON public.schedules USING btree (semester, year);


--
-- Name: idx_schedules_studentid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_schedules_studentid ON public.schedules USING btree ("studentId");


--
-- Name: idx_user_programs_programid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_user_programs_programid ON public.user_programs USING btree ("programId");


--
-- Name: idx_user_programs_userid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_user_programs_userid ON public.user_programs USING btree ("userId");


--
-- Name: idx_users_advisorid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_advisorid ON public.users USING btree ("advisorId");


--
-- Name: idx_users_role; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_role ON public.users USING btree (role);


--
-- Name: idx_users_username; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_username ON public.users USING btree (username);


--
-- Name: approvals fk_approvals_faculty; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.approvals
    ADD CONSTRAINT fk_approvals_faculty FOREIGN KEY ("facultyId") REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: approvals fk_approvals_student; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.approvals
    ADD CONSTRAINT fk_approvals_student FOREIGN KEY ("studentId") REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: courses fk_courses_program; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.courses
    ADD CONSTRAINT fk_courses_program FOREIGN KEY ("programId") REFERENCES public.programs(id) ON DELETE CASCADE;


--
-- Name: notifications fk_notifications_user; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT fk_notifications_user FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: prerequisites fk_prerequisites_course; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prerequisites
    ADD CONSTRAINT fk_prerequisites_course FOREIGN KEY ("courseId") REFERENCES public.courses(id) ON DELETE CASCADE;


--
-- Name: prerequisites fk_prerequisites_prereq; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prerequisites
    ADD CONSTRAINT fk_prerequisites_prereq FOREIGN KEY ("prerequisiteId") REFERENCES public.courses(id) ON DELETE CASCADE;


--
-- Name: schedules fk_schedules_course; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.schedules
    ADD CONSTRAINT fk_schedules_course FOREIGN KEY ("courseId") REFERENCES public.courses(id) ON DELETE CASCADE;


--
-- Name: schedules fk_schedules_student; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.schedules
    ADD CONSTRAINT fk_schedules_student FOREIGN KEY ("studentId") REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: user_programs fk_user_programs_program; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_programs
    ADD CONSTRAINT fk_user_programs_program FOREIGN KEY ("programId") REFERENCES public.programs(id) ON DELETE CASCADE;


--
-- Name: user_programs fk_user_programs_user; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_programs
    ADD CONSTRAINT fk_user_programs_user FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: users fk_users_advisor; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT fk_users_advisor FOREIGN KEY ("advisorId") REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: TABLE approvals; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.approvals TO degreeadmin_user;


--
-- Name: SEQUENCE approvals_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON SEQUENCE public.approvals_id_seq TO degreeadmin_user;


--
-- Name: TABLE courses; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.courses TO degreeadmin_user;


--
-- Name: SEQUENCE courses_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON SEQUENCE public.courses_id_seq TO degreeadmin_user;


--
-- Name: TABLE notifications; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.notifications TO degreeadmin_user;


--
-- Name: SEQUENCE notifications_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON SEQUENCE public.notifications_id_seq TO degreeadmin_user;


--
-- Name: TABLE prerequisites; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.prerequisites TO degreeadmin_user;


--
-- Name: SEQUENCE prerequisites_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON SEQUENCE public.prerequisites_id_seq TO degreeadmin_user;


--
-- Name: TABLE programs; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.programs TO degreeadmin_user;


--
-- Name: SEQUENCE programs_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON SEQUENCE public.programs_id_seq TO degreeadmin_user;


--
-- Name: TABLE schedules; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.schedules TO degreeadmin_user;


--
-- Name: SEQUENCE schedules_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON SEQUENCE public.schedules_id_seq TO degreeadmin_user;


--
-- Name: TABLE user_programs; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.user_programs TO degreeadmin_user;


--
-- Name: SEQUENCE user_programs_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON SEQUENCE public.user_programs_id_seq TO degreeadmin_user;


--
-- Name: TABLE users; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.users TO degreeadmin_user;


--
-- Name: SEQUENCE users_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON SEQUENCE public.users_id_seq TO degreeadmin_user;


--
-- PostgreSQL database dump complete
--

\unrestrict jlUuKAxnjrtXwk3zQ2svGwEyccWDx99aenlAP185GOzf5F8yRvczE1s4i2i0ZkV

