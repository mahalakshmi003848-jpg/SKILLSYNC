import { ExtractedResume, JobInput, SkillAnalysisRecord } from '../types/skillsync';

export const SAMPLE_JOB_DESCRIPTIONS: Array<{
  id: string;
  label: string;
  jobTitle: string;
  companyName: string;
  experienceRequired: string;
  mandatorySkills: string[];
  preferredSkills: string[];
  description: string;
}> = [
  {
    id: 'fullstack-ts',
    label: 'Full-Stack Software Engineer (TypeScript & React)',
    jobTitle: 'Full-Stack Software Engineer',
    companyName: 'Linearity Systems',
    experienceRequired: '1–3 years',
    mandatorySkills: [
      'TypeScript',
      'React',
      'Node.js',
      'PostgreSQL',
      'REST APIs',
      'Git',
      'Automated Testing',
    ],
    preferredSkills: ['Docker', 'GraphQL', 'CI/CD', 'Redis'],
    description: `We are hiring a Full-Stack Software Engineer to build high-craft developer collaboration interfaces and resilient backend APIs.

Required Qualifications:
- Strong proficiency in TypeScript and modern React (hooks, state management, performance optimization).
- Production experience building backend services with Node.js and Express or Fastify.
- Solid relational database design and SQL query optimization using PostgreSQL.
- Experience designing clean REST APIs and writing automated unit/integration tests (Vitest or Jest).
- Proficient with Git workflows and code reviews.

Preferred Qualifications:
- Experience containerizing services with Docker and configuring CI/CD pipelines.
- Familiarity with Redis caching or GraphQL schemas.`,
  },
  {
    id: 'ml-engineer',
    label: 'Applied AI / ML Engineer (Python & NLP)',
    jobTitle: 'Applied Machine Learning Engineer',
    companyName: 'Veridian Labs',
    experienceRequired: '0–2 years',
    mandatorySkills: [
      'Python',
      'Natural Language Processing',
      'PyTorch',
      'SQL',
      'FastAPI',
      'Data Preprocessing',
    ],
    preferredSkills: ['Docker', 'Vector Databases', 'MLOps', 'React'],
    description: `Join our applied intelligence team to build document understanding and retrieval pipelines.

Mandatory Requirements:
- Fluency in Python for data processing and model evaluation.
- Hands-on experience with Natural Language Processing (NLP), embeddings, and transformer fine-tuning using PyTorch.
- Ability to expose ML models behind fast API endpoints using FastAPI.
- Strong SQL fundamentals and experience cleaning noisy datasets.

Preferred Skills:
- Working knowledge of vector databases, Docker deployments, and MLOps experiment tracking.`,
  },
  {
    id: 'frontend-ui',
    label: 'Product Frontend Engineer (Design Systems)',
    jobTitle: 'Product Frontend Engineer',
    companyName: 'Arcadia Cloud',
    experienceRequired: '1–2 years',
    mandatorySkills: [
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Web Accessibility (WCAG)',
      'State Management',
      'Performance Profiling',
    ],
    preferredSkills: ['Next.js', 'Motion / Animations', 'Figma', 'Playwright'],
    description: `We are looking for a Product Frontend Engineer obsessed with interface precision, accessibility, and fluid interactions.

Required Skills:
- Deep command of React, TypeScript, and semantic HTML/CSS (Tailwind CSS).
- Practical understanding of WCAG accessibility, keyboard navigation, and responsive design.
- Experience debugging rendering performance and managing complex client state.

Preferred Skills:
- Familiarity with Next.js, Playwright end-to-end testing, and Figma design handoff.`,
  },
];

export const SAMPLE_RESUME: ExtractedResume = {
  fileName: 'Maya_Lin_Resume_Sample.pdf',
  fileType: 'application/pdf',
  extractedAt: new Date().toISOString(),
  candidateName: 'Maya Lin',
  rawTextPreview:
    'Computer Science graduate with full-stack internship experience building React web applications, Express APIs, and academic data pipelines. Seeking software engineering roles focused on TypeScript, cloud-native systems, and AI-enabled products.',
  technicalSkills: ['REST APIs', 'Data Structures & Algorithms', 'Responsive Web Design', 'SQL'],
  programmingLanguages: ['JavaScript', 'Python', 'TypeScript', 'HTML/CSS'],
  frameworks: ['React', 'Express.js', 'Tailwind CSS'],
  toolsAndTechnologies: ['Git', 'GitHub', 'MySQL', 'Vite'],
  softSkills: ['Technical Documentation', 'Agile Collaboration', 'Code Review'],
  education: [
    {
      degree: 'B.S. in Computer Science',
      institution: 'University of Washington',
      year: '2025',
      field: 'Computer Science & Software Systems',
    },
  ],
  certifications: ['Responsive Web Design — freeCodeCamp'],
  projects: [
    {
      title: 'Campus Course Planner',
      description:
        'Built an interactive degree-planning web app with React and Express.js backed by a MySQL database serving 300+ student schedules.',
      technologies: ['React', 'JavaScript', 'Express.js', 'MySQL', 'Tailwind CSS'],
    },
    {
      title: 'Markdown Notes Workspace',
      description:
        'Created a keyboard-first note-taking SPA with TypeScript and local indexing for instant full-text search.',
      technologies: ['TypeScript', 'React', 'Vite', 'Git'],
    },
  ],
  workExperience: [
    {
      role: 'Software Engineering Intern',
      company: 'Northstar Civic Tech',
      duration: 'Jun 2024 – Sep 2024',
      highlights: [
        'Developed reusable React dashboard views and connected 6 Express REST API endpoints.',
        'Collaborated via Git pull requests and resolved 14 UI responsiveness defects.',
      ],
    },
  ],
};

export const DEMO_ANALYSIS_RECORD: SkillAnalysisRecord = {
  id: 'demo_sample_fullstack_ts',
  createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
  jobTitle: 'Full-Stack Software Engineer',
  companyName: 'Linearity Systems',
  experienceRequired: '1–3 years',
  isDemoSample: true,
  resumeSummary: {
    fileName: SAMPLE_RESUME.fileName,
    candidateName: SAMPLE_RESUME.candidateName,
    totalExtractedSkills: 15,
  },
  resumeSnapshot: SAMPLE_RESUME,
  jobInput: {
    mode: 'paste',
    jobTitle: SAMPLE_JOB_DESCRIPTIONS[0].jobTitle,
    companyName: SAMPLE_JOB_DESCRIPTIONS[0].companyName,
    experienceRequired: SAMPLE_JOB_DESCRIPTIONS[0].experienceRequired,
    jobDescriptionText: SAMPLE_JOB_DESCRIPTIONS[0].description,
    mandatorySkills: SAMPLE_JOB_DESCRIPTIONS[0].mandatorySkills,
    preferredSkills: SAMPLE_JOB_DESCRIPTIONS[0].preferredSkills,
  },
  scoring: {
    calculable: true,
    matchScore: 58,
    mandatoryWeight: 2,
    preferredWeight: 1,
    earnedWeight: 10.5,
    totalWeight: 18,
    mandatoryMatched: 3,
    mandatoryPartial: 3,
    mandatoryMissing: 1,
    preferredMatched: 0,
    preferredPartial: 0,
    preferredMissing: 4,
  },
  skills: [
    {
      id: 'demo_sk_1',
      name: 'React',
      normalizedName: 'React',
      category: 'Framework',
      importance: 'mandatory',
      status: 'matched',
      resumeEvidence: 'Used across both Campus Course Planner and Northstar Civic Tech internship.',
      associatedContext: 'Software Engineering Intern at Northstar Civic Tech · Campus Course Planner',
      detectedProficiency: 'Applied project and internship experience',
      gapExplanation: '',
      improvementAction: '',
      whyItMatters: 'Primary frontend framework for building modular product interfaces.',
      recommendedAcquisition: '',
    },
    {
      id: 'demo_sk_2',
      name: 'REST APIs',
      normalizedName: 'REST APIs',
      category: 'Core Concept',
      importance: 'mandatory',
      status: 'matched',
      resumeEvidence: 'Connected 6 Express REST API endpoints during summer internship.',
      associatedContext: 'Northstar Civic Tech Internship · Express.js backend work',
      detectedProficiency: 'Applied integration and endpoint experience',
      gapExplanation: '',
      improvementAction: '',
      whyItMatters: 'Core communication layer between frontend clients and backend services.',
      recommendedAcquisition: '',
    },
    {
      id: 'demo_sk_3',
      name: 'Git',
      normalizedName: 'Git',
      category: 'Tool & Cloud',
      importance: 'mandatory',
      status: 'matched',
      resumeEvidence: 'Used Git pull request workflows in team internship and personal projects.',
      associatedContext: 'Northstar Civic Tech · Markdown Notes Workspace',
      detectedProficiency: 'Collaborative branching & PR workflow',
      gapExplanation: '',
      improvementAction: '',
      whyItMatters: 'Essential version control for engineering collaboration and CI reviews.',
      recommendedAcquisition: '',
    },
    {
      id: 'demo_sk_4',
      name: 'TypeScript',
      normalizedName: 'TypeScript',
      category: 'Language',
      importance: 'mandatory',
      status: 'partial',
      resumeEvidence: 'Listed in skills and used in Markdown Notes Workspace SPA, but not yet shown in backend APIs.',
      associatedContext: 'Markdown Notes Workspace (Frontend SPA)',
      detectedProficiency: 'Introductory / frontend-only usage',
      gapExplanation: 'Role requires strong TypeScript across both React state and Node.js backend services.',
      improvementAction: 'Refactor an Express API to strict TypeScript with typed request/response schemas.',
      whyItMatters: 'Prevents runtime type bugs across full-stack data boundaries.',
      recommendedAcquisition: 'Build a full-stack TypeScript API + React client using Zod validation.',
    },
    {
      id: 'demo_sk_5',
      name: 'Node.js',
      normalizedName: 'Node.js',
      category: 'Framework',
      importance: 'mandatory',
      status: 'partial',
      resumeEvidence: 'Used Express.js in academic project, but lacks production error handling, auth, or scaling evidence.',
      associatedContext: 'Campus Course Planner (Express.js)',
      detectedProficiency: 'Academic project exposure',
      gapExplanation: 'Production Node.js requires structured middleware, async error boundaries, and service architecture.',
      improvementAction: 'Implement structured Node.js middleware, rate limiting, and typed error handlers.',
      whyItMatters: 'Powers reliable server-side APIs and background jobs.',
      recommendedAcquisition: 'Complete a Node.js + Express backend architecture project with authentication.',
    },
    {
      id: 'demo_sk_6',
      name: 'PostgreSQL',
      normalizedName: 'PostgreSQL',
      category: 'Tool & Cloud',
      importance: 'mandatory',
      status: 'partial',
      resumeEvidence: 'Used MySQL in Campus Course Planner; relational SQL transfers, but PostgreSQL-specific indexing/JSONB is absent.',
      associatedContext: 'Campus Course Planner (MySQL)',
      detectedProficiency: 'Transferable SQL via MySQL',
      gapExplanation: 'Target stack relies specifically on PostgreSQL query optimization, migrations, and indexing.',
      improvementAction: 'Migrate a relational schema to PostgreSQL and practice EXPLAIN ANALYZE indexing.',
      whyItMatters: 'Primary relational datastore for transactional integrity and analytical queries.',
      recommendedAcquisition: 'Learn PostgreSQL indexing, transactions, and schema migrations.',
    },
    {
      id: 'demo_sk_7',
      name: 'Automated Testing',
      normalizedName: 'Automated Testing',
      category: 'Core Concept',
      importance: 'mandatory',
      status: 'missing',
      resumeEvidence: 'No unit, integration, or end-to-end testing frameworks evidenced in resume.',
      associatedContext: 'Not evidenced',
      detectedProficiency: null,
      gapExplanation: 'Testing with Vitest or Jest is mandatory for safe production deployments.',
      improvementAction: 'Add Vitest unit tests and Supertest API integration tests to an existing project.',
      whyItMatters: 'Ensures regressions are caught before code reaches production.',
      recommendedAcquisition: 'Write a comprehensive test suite covering API routes and React components.',
    },
    {
      id: 'demo_sk_8',
      name: 'Docker',
      normalizedName: 'Docker',
      category: 'Tool & Cloud',
      importance: 'preferred',
      status: 'missing',
      resumeEvidence: 'No containerization or Dockerfile experience found in resume.',
      associatedContext: 'Not evidenced',
      detectedProficiency: null,
      gapExplanation: 'Preferred for consistent local-to-production runtime environments.',
      improvementAction: 'Containerize a Node.js + PostgreSQL stack using Dockerfile and docker-compose.',
      whyItMatters: 'Standardizes deployment environments across engineering teams.',
      recommendedAcquisition: 'Containerize an existing full-stack app with multi-stage Docker builds.',
    },
    {
      id: 'demo_sk_9',
      name: 'CI/CD',
      normalizedName: 'CI/CD',
      category: 'Tool & Cloud',
      importance: 'preferred',
      status: 'missing',
      resumeEvidence: 'No automated build or deployment pipeline workflows listed.',
      associatedContext: 'Not evidenced',
      detectedProficiency: null,
      gapExplanation: 'Automated test and lint checks on pull requests are expected in modern teams.',
      improvementAction: 'Set up GitHub Actions to run TypeScript checks and Vitest on every push.',
      whyItMatters: 'Automates quality gates and accelerates safe releases.',
      recommendedAcquisition: 'Author a GitHub Actions CI workflow for linting, testing, and building.',
    },
    {
      id: 'demo_sk_10',
      name: 'GraphQL',
      normalizedName: 'GraphQL',
      category: 'Framework',
      importance: 'preferred',
      status: 'missing',
      resumeEvidence: 'Only REST APIs evidenced.',
      associatedContext: 'Not evidenced',
      detectedProficiency: null,
      gapExplanation: 'Preferred skill for flexible client-driven data querying.',
      improvementAction: 'Build a small typed GraphQL query/mutation endpoint.',
      whyItMatters: 'Reduces over-fetching in complex multi-view frontend applications.',
      recommendedAcquisition: 'Review GraphQL schema design and typed resolvers.',
    },
    {
      id: 'demo_sk_11',
      name: 'Redis',
      normalizedName: 'Redis',
      category: 'Tool & Cloud',
      importance: 'preferred',
      status: 'missing',
      resumeEvidence: 'No in-memory caching or key-value store evidenced.',
      associatedContext: 'Not evidenced',
      detectedProficiency: null,
      gapExplanation: 'Preferred for session caching and rate-limiting workloads.',
      improvementAction: 'Add Redis response caching to a read-heavy API route.',
      whyItMatters: 'Improves p95 API latency under concurrent user traffic.',
      recommendedAcquisition: 'Implement a cache-aside pattern with Redis in Node.js.',
    },
  ],
  insights: {
    overallAssessment:
      'You have a solid frontend foundation in React and Git collaboration from your internship, placing you at 58% weighted readiness. Closing the Automated Testing gap and deepening backend TypeScript + PostgreSQL evidence will make your profile competitive for this role.',
    strongestAreas: [
      'React component architecture demonstrated in both internship and project work',
      'Hands-on REST API integration and collaborative Git pull request workflows',
    ],
    importantMissingSkills: [
      'Automated Testing (Vitest / Jest) — mandatory requirement with zero current resume evidence',
      'Docker containerization and CI/CD automation (preferred cloud workflow gaps)',
    ],
    partiallyDemonstratedSkills: [
      'TypeScript — evidenced in frontend SPA, needs full-stack API validation coverage',
      'PostgreSQL — transferable MySQL background needs PostgreSQL migration and indexing proof',
      'Node.js — academic Express usage needs production error-handling and auth patterns',
    ],
    careerReadinessObservations: [
      'Mandatory skills account for 67% of total score weight; resolving Automated Testing alone lifts readiness meaningfully.',
      'Your existing MySQL project makes transitioning to PostgreSQL fast (estimated 6–8 hours).',
    ],
    suggestedNextSteps: [
      'Add Vitest + React Testing Library coverage to your Markdown Notes Workspace.',
      'Migrate Campus Course Planner from MySQL to PostgreSQL with typed TypeScript API routes.',
      'Add a GitHub Actions CI workflow and Dockerfile so recruiters see production habits.',
    ],
  },
  roadmap: [
    {
      id: 'demo_rm_1',
      phase: 'Phase 1 – Foundation',
      skillName: 'Automated Testing',
      priority: 'Critical',
      isMandatory: true,
      learningObjective: 'Write deterministic unit and integration tests for React components and API handlers.',
      estimatedHours: 8,
      practicalExercises: [
        'Write 10 Vitest unit tests covering pure utility and scoring logic.',
        'Add React Testing Library interaction tests for form validation states.',
      ],
      dependencies: ['JavaScript', 'React'],
      resourceTitle: 'JavaScript Algorithms & Testing Fundamentals',
      resourcePlatform: 'freeCodeCamp',
      resourceUrl: 'https://www.freecodecamp.org/learn',
      completed: false,
    },
    {
      id: 'demo_rm_2',
      phase: 'Phase 1 – Foundation',
      skillName: 'PostgreSQL',
      priority: 'High',
      isMandatory: true,
      learningObjective: 'Transition relational SQL skills from MySQL to PostgreSQL indexes, CTEs, and EXPLAIN plans.',
      estimatedHours: 6,
      practicalExercises: [
        'Design a normalized 3-table schema with foreign key constraints and composite indexes.',
        'Analyze slow queries using EXPLAIN ANALYZE.',
      ],
      dependencies: ['SQL'],
      resourceTitle: 'PostgreSQL Official Documentation',
      resourcePlatform: 'Official Docs',
      resourceUrl: 'https://www.postgresql.org/docs/',
      completed: false,
    },
    {
      id: 'demo_rm_3',
      phase: 'Phase 2 – Skill Development',
      skillName: 'TypeScript',
      priority: 'High',
      isMandatory: true,
      learningObjective: 'Enforce end-to-end strict TypeScript across Node.js Express routes and React hooks.',
      estimatedHours: 8,
      practicalExercises: [
        'Enable strict mode in tsconfig and eliminate all implicit any types.',
        'Share request/response TypeScript interfaces between server and client.',
      ],
      dependencies: ['JavaScript'],
      resourceTitle: 'TypeScript Handbook',
      resourcePlatform: 'Official Docs',
      resourceUrl: 'https://www.typescriptlang.org/docs/',
      completed: false,
    },
    {
      id: 'demo_rm_4',
      phase: 'Phase 2 – Skill Development',
      skillName: 'Node.js',
      priority: 'High',
      isMandatory: true,
      learningObjective: 'Architect production-ready Express APIs with validation, auth middleware, and error handling.',
      estimatedHours: 8,
      practicalExercises: [
        'Build modular Express routers with centralized error handling middleware.',
        'Add integration tests against an isolated test database.',
      ],
      dependencies: ['TypeScript', 'PostgreSQL'],
      resourceTitle: 'Express & Node Web Framework Guide',
      resourcePlatform: 'MDN Web Docs',
      resourceUrl: 'https://developer.mozilla.org/en-US/docs/Learn/Server-side/Express_Nodejs',
      completed: false,
    },
    {
      id: 'demo_rm_5',
      phase: 'Phase 3 – Practical Application',
      skillName: 'Docker',
      priority: 'Medium',
      isMandatory: false,
      learningObjective: 'Package Node.js API and PostgreSQL database into reproducible multi-container environments.',
      estimatedHours: 6,
      practicalExercises: [
        'Author a multi-stage Dockerfile for a TypeScript Node service.',
        'Orchestrate API + PostgreSQL locally using Compose.',
      ],
      dependencies: ['Node.js', 'PostgreSQL'],
      resourceTitle: 'Docker Getting Started Guide',
      resourcePlatform: 'Official Docs',
      resourceUrl: 'https://docs.docker.com/get-started/',
      completed: false,
    },
    {
      id: 'demo_rm_6',
      phase: 'Phase 4 – Job Readiness',
      skillName: 'CI/CD',
      priority: 'Medium',
      isMandatory: false,
      learningObjective: 'Demonstrate automated test execution and production build checks in public repositories.',
      estimatedHours: 4,
      practicalExercises: [
        'Configure GitHub Actions to run typecheck, lint, and tests on pull requests.',
        'Document architecture trade-offs and test coverage in repository READMEs.',
      ],
      dependencies: ['Git', 'Automated Testing'],
      resourceTitle: 'GitHub Actions Documentation',
      resourcePlatform: 'GitHub',
      resourceUrl: 'https://docs.github.com/en/actions',
      completed: false,
    },
  ],
  resources: [
    {
      id: 'demo_res_1',
      skillName: 'Automated Testing',
      title: 'Vitest & Modern Testing Guide',
      platform: 'Official Docs',
      resourceType: 'Documentation',
      difficulty: 'Beginner',
      estimatedTime: '4 hours',
      url: 'https://vitest.dev/guide/',
    },
    {
      id: 'demo_res_2',
      skillName: 'TypeScript',
      title: 'The TypeScript Handbook',
      platform: 'Official Docs',
      resourceType: 'Reference',
      difficulty: 'Intermediate',
      estimatedTime: '6 hours',
      url: 'https://www.typescriptlang.org/docs/handbook/intro.html',
    },
    {
      id: 'demo_res_3',
      skillName: 'PostgreSQL',
      title: 'PostgreSQL Tutorial & Indexing Reference',
      platform: 'Official Docs',
      resourceType: 'Documentation',
      difficulty: 'Intermediate',
      estimatedTime: '5 hours',
      url: 'https://www.postgresql.org/docs/current/tutorial.html',
    },
    {
      id: 'demo_res_4',
      skillName: 'Node.js',
      title: 'Express Web Framework (Node.js/JavaScript)',
      platform: 'MDN Web Docs',
      resourceType: 'Interactive Guide',
      difficulty: 'Intermediate',
      estimatedTime: '6 hours',
      url: 'https://developer.mozilla.org/en-US/docs/Learn/Server-side/Express_Nodejs',
    },
    {
      id: 'demo_res_5',
      skillName: 'Docker',
      title: 'Containerize an Application',
      platform: 'Official Docs',
      resourceType: 'Interactive Guide',
      difficulty: 'Beginner',
      estimatedTime: '4 hours',
      url: 'https://docs.docker.com/get-started/',
    },
  ],
  projects: [
    {
      id: 'demo_prj_1',
      title: 'Issue & Sprint Tracker API + React Board',
      description:
        'Build a full-stack TypeScript issue tracker backed by PostgreSQL, featuring tested REST endpoints, Dockerized local setup, and CI checks.',
      skillsCovered: ['TypeScript', 'Node.js', 'PostgreSQL', 'Automated Testing', 'Docker', 'CI/CD'],
      difficulty: 'Intermediate',
      estimatedDuration: '2 weeks',
      expectedOutcome:
        'Directly closes 1 missing mandatory skill and 3 partial mandatory skills with verifiable GitHub CI test badges.',
      milestones: [
        'Define PostgreSQL schema and indexed queries for projects and issues.',
        'Build strict TypeScript Express REST endpoints with input validation.',
        'Write 20+ Vitest unit & integration tests covering auth and issue transitions.',
        'Add Dockerfile and GitHub Actions workflow running tests on every commit.',
      ],
    },
    {
      id: 'demo_prj_2',
      title: 'Redis-Cached Analytics Gateway',
      description:
        'Extend an existing REST API with Redis rate limiting and query caching, measuring p95 latency improvements with automated benchmarks.',
      skillsCovered: ['Redis', 'Node.js', 'Automated Testing', 'PostgreSQL'],
      difficulty: 'Intermediate',
      estimatedDuration: '1 week',
      expectedOutcome:
        'Adds concrete backend performance optimization metrics you can cite in technical interviews.',
      milestones: [
        'Implement cache-aside middleware using Redis TTL invalidation.',
        'Add sliding-window rate limiter middleware.',
        'Write automated integration tests simulating cache hits and misses.',
      ],
    },
  ],
};
