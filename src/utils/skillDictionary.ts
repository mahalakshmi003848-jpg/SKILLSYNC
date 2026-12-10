import type { LearningResource } from '../types/skillsync';

export type SkillDomain =
  | 'Programming'
  | 'Web Development'
  | 'AI/ML'
  | 'Data'
  | 'Cloud & Tools'
  | 'Databases'
  | 'Soft Skills';

export type SkillUiCategory =
  | 'Language'
  | 'Framework'
  | 'Tool & Cloud'
  | 'Core Concept'
  | 'Soft Skill';

export type ResumeArrayBucket =
  | 'programmingLanguages'
  | 'frameworks'
  | 'technicalSkills'
  | 'toolsAndTechnologies'
  | 'softSkills';

export interface CuratedResourceTemplate {
  title: string;
  platform: LearningResource['platform'];
  resourceType: LearningResource['resourceType'];
  difficulty: LearningResource['difficulty'];
  estimatedTime: string;
  description: string;
  url: string;
}

export interface SkillEntry {
  name: string;
  domain: SkillDomain;
  uiCategory: SkillUiCategory;
  resumeBucket: ResumeArrayBucket;
  aliases: string[];
  relatedSkills: string[];
  dependencies: string[];
  topics: string[];
  whyItMatters: string;
  practiceTasks: string[];
  estimatedHours: number;
  resources: CuratedResourceTemplate[];
}

export const SKILL_DICTIONARY: SkillEntry[] = [
  // =========================================================================
  // 1. PROGRAMMING
  // =========================================================================
  {
    name: 'Python',
    domain: 'Programming',
    uiCategory: 'Language',
    resumeBucket: 'programmingLanguages',
    aliases: ['python', 'python3', 'python 3'],
    relatedSkills: ['FastAPI', 'Pandas', 'NumPy', 'PyTorch', 'Scikit-learn'],
    dependencies: [],
    topics: [
      'Data structures, comprehensions, and type hints',
      'Virtual environments, packaging, and testing with pytest',
      'Async I/O and clean modular script architecture',
    ],
    whyItMatters:
      'Versatile core programming language across backend automation, data pipelines, and applied AI.',
    practiceTasks: [
      'Write a typed CLI utility with pytest unit tests covering edge cases.',
      'Refactor data transformation scripts using list/dict comprehensions and pathlib.',
    ],
    estimatedHours: 8,
    resources: [
      {
        title: 'The Official Python Tutorial',
        platform: 'Official Docs',
        resourceType: 'Documentation',
        difficulty: 'Beginner',
        estimatedTime: '6 hours',
        description: 'Authoritative walkthrough of Python syntax, standard library, and modules.',
        url: 'https://docs.python.org/3/tutorial/',
      },
      {
        title: 'Scientific Computing with Python',
        platform: 'freeCodeCamp',
        resourceType: 'Course',
        difficulty: 'Intermediate',
        estimatedTime: '8 hours',
        description: 'Hands-on exercises covering Python algorithms, OOP, and data structures.',
        url: 'https://www.freecodecamp.org/learn/scientific-computing-with-python/',
      },
    ],
  },
  {
    name: 'Java',
    domain: 'Programming',
    uiCategory: 'Language',
    resumeBucket: 'programmingLanguages',
    aliases: ['java', 'java se', 'java ee', 'jdk'],
    relatedSkills: ['SQL', 'REST API'],
    dependencies: [],
    topics: [
      'Object-oriented design, interfaces, and generics',
      'Collections Framework, Streams API, and exception handling',
      'Unit testing with JUnit and build tooling with Maven/Gradle',
    ],
    whyItMatters:
      'Strongly typed object-oriented language widely used in enterprise services and backend systems.',
    practiceTasks: [
      'Implement a collection-backed service with JUnit 5 tests.',
      'Use Java Streams and Optional to process structured records safely.',
    ],
    estimatedHours: 10,
    resources: [
      {
        title: 'Oracle Java Tutorials',
        platform: 'Official Docs',
        resourceType: 'Documentation',
        difficulty: 'Beginner',
        estimatedTime: '8 hours',
        description: 'Core Java language, OOP principles, collections, and concurrency fundamentals.',
        url: 'https://docs.oracle.com/javase/tutorial/',
      },
    ],
  },
  {
    name: 'C',
    domain: 'Programming',
    uiCategory: 'Language',
    resumeBucket: 'programmingLanguages',
    aliases: ['c', 'c programming', 'ansi c'],
    relatedSkills: ['C++', 'Linux'],
    dependencies: [],
    topics: [
      'Pointers, stack vs. heap allocation, and memory safety',
      'Structs, file I/O, and modular header compilation',
      'Debugging memory issues with gcc warnings and Valgrind',
    ],
    whyItMatters:
      'Builds foundational mastery over memory layout, system interfaces, and low-level execution.',
    practiceTasks: [
      'Implement a dynamic array and hash table in C with clean memory deallocation.',
      'Compile with -Wall -Wextra and verify zero leaks using Valgrind.',
    ],
    estimatedHours: 10,
    resources: [
      {
        title: 'W3Schools C Programming Tutorial',
        platform: 'W3Schools',
        resourceType: 'Tutorial',
        difficulty: 'Beginner',
        estimatedTime: '5 hours',
        description: 'Interactive step-by-step C syntax, pointers, and memory fundamentals.',
        url: 'https://www.w3schools.com/c/',
      },
    ],
  },
  {
    name: 'C++',
    domain: 'Programming',
    uiCategory: 'Language',
    resumeBucket: 'programmingLanguages',
    aliases: ['c++', 'cpp', 'c/c++'],
    relatedSkills: ['C', 'Data Structures & Algorithms'],
    dependencies: ['C'],
    topics: [
      'STL containers, iterators, and smart pointers (unique_ptr, shared_ptr)',
      'RAII resource management and move semantics',
      'Templates and performance-conscious algorithmic implementation',
    ],
    whyItMatters:
      'Powers high-performance systems, inference runtimes, and latency-critical software.',
    practiceTasks: [
      'Solve 10 algorithmic problems using STL vector, unordered_map, and priority_queue.',
      'Replace raw pointers with unique_ptr and measure runtime complexity.',
    ],
    estimatedHours: 10,
    resources: [
      {
        title: 'LearnCpp Modern C++ Guide',
        platform: 'Official Docs',
        resourceType: 'Tutorial',
        difficulty: 'Intermediate',
        estimatedTime: '8 hours',
        description: 'Structured lessons from C++ basics through modern RAII, STL, and memory safety.',
        url: 'https://www.learncpp.com/',
      },
    ],
  },
  {
    name: 'JavaScript',
    domain: 'Programming',
    uiCategory: 'Language',
    resumeBucket: 'programmingLanguages',
    aliases: ['javascript', 'js', 'es6', 'es6+', 'ecmascript'],
    relatedSkills: ['TypeScript', 'React', 'Node.js'],
    dependencies: [],
    topics: [
      'Closures, prototypes, event loop, and async/await promises',
      'DOM manipulation, Fetch API, and ES module architecture',
      'Error handling and functional array transformations',
    ],
    whyItMatters:
      'Core language of interactive web applications and modern Node.js backend runtimes.',
    practiceTasks: [
      'Build an async API data fetcher with AbortController and retry handling.',
      'Write pure array transformation utilities covered by unit tests.',
    ],
    estimatedHours: 8,
    resources: [
      {
        title: 'JavaScript Guide — MDN Web Docs',
        platform: 'MDN Web Docs',
        resourceType: 'Documentation',
        difficulty: 'Beginner',
        estimatedTime: '6 hours',
        description: 'Comprehensive reference covering closures, async patterns, and browser APIs.',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',
      },
      {
        title: 'JavaScript Algorithms and Data Structures',
        platform: 'freeCodeCamp',
        resourceType: 'Course',
        difficulty: 'Intermediate',
        estimatedTime: '10 hours',
        description: 'Interactive coding projects reinforcing core JS logic and problem solving.',
        url: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures-v8/',
      },
    ],
  },
  {
    name: 'TypeScript',
    domain: 'Programming',
    uiCategory: 'Language',
    resumeBucket: 'programmingLanguages',
    aliases: ['typescript', 'ts', 'tsx'],
    relatedSkills: ['JavaScript', 'React', 'Node.js'],
    dependencies: ['JavaScript'],
    topics: [
      'Strict compiler flags, union narrowing, and type guards',
      'Generics, utility types (Pick, Omit, Record), and discriminated unions',
      'Shared API contracts between frontend UI and backend handlers',
    ],
    whyItMatters:
      'Catches contract mismatches at compile time and keeps complex full-stack codebases maintainable.',
    practiceTasks: [
      'Enable strict mode in tsconfig.json and replace any implicit any annotations.',
      'Model API request/response payloads using discriminated unions and type guards.',
    ],
    estimatedHours: 8,
    resources: [
      {
        title: 'The TypeScript Handbook',
        platform: 'Official Docs',
        resourceType: 'Reference',
        difficulty: 'Intermediate',
        estimatedTime: '6 hours',
        description: 'Official guide to narrowing, generics, interfaces, and strict type safety.',
        url: 'https://www.typescriptlang.org/docs/handbook/intro.html',
      },
    ],
  },
  {
    name: 'SQL',
    domain: 'Programming',
    uiCategory: 'Language',
    resumeBucket: 'technicalSkills',
    aliases: ['sql', 't-sql', 'pl/sql', 'structured query language'],
    relatedSkills: ['PostgreSQL', 'MySQL', 'Supabase', 'Data Analysis'],
    dependencies: [],
    topics: [
      'SELECT filtering, multi-table JOINs, GROUP BY aggregations, and HAVING',
      'Common Table Expressions (CTEs), window functions, and subqueries',
      'Schema normalization and primary/foreign key constraints',
    ],
    whyItMatters:
      'Universal query language for relational databases, analytics reporting, and backend data integrity.',
    practiceTasks: [
      'Write analytical queries using CTEs, RANK(), and LEFT JOINs across 3+ tables.',
      'Normalize a flat CSV dataset into third-normal-form tables with foreign keys.',
    ],
    estimatedHours: 6,
    resources: [
      {
        title: 'SQL Tutorial — W3Schools',
        platform: 'W3Schools',
        resourceType: 'Interactive Guide',
        difficulty: 'Beginner',
        estimatedTime: '4 hours',
        description: 'Hands-on browser exercises for SELECT, JOIN, GROUP BY, and subqueries.',
        url: 'https://www.w3schools.com/sql/',
      },
    ],
  },

  // =========================================================================
  // 2. WEB DEVELOPMENT
  // =========================================================================
  {
    name: 'HTML',
    domain: 'Web Development',
    uiCategory: 'Core Concept',
    resumeBucket: 'technicalSkills',
    aliases: ['html', 'html5', 'html/css', 'semantic html'],
    relatedSkills: ['CSS', 'Web Accessibility (WCAG)', 'React'],
    dependencies: [],
    topics: [
      'Semantic landmarks (header, nav, main, section, article)',
      'Accessible forms, labels, ARIA attributes, and validation',
      'Document metadata and media embedding best practices',
    ],
    whyItMatters:
      'Semantic HTML anchors accessibility, keyboard navigation, and reliable DOM structure.',
    practiceTasks: [
      'Build a multi-section semantic page with accessible form controls and ARIA labels.',
    ],
    estimatedHours: 4,
    resources: [
      {
        title: 'HTML: HyperText Markup Language — MDN',
        platform: 'MDN Web Docs',
        resourceType: 'Documentation',
        difficulty: 'Beginner',
        estimatedTime: '4 hours',
        description: 'Reference and tutorials on semantic elements and accessible forms.',
        url: 'https://developer.mozilla.org/en-US/docs/Web/HTML',
      },
    ],
  },
  {
    name: 'CSS',
    domain: 'Web Development',
    uiCategory: 'Core Concept',
    resumeBucket: 'technicalSkills',
    aliases: ['css', 'css3', 'html/css', 'scss', 'sass', 'responsive design', 'responsive web design'],
    relatedSkills: ['HTML', 'Tailwind CSS'],
    dependencies: ['HTML'],
    topics: [
      'Flexbox and CSS Grid two-dimensional responsive layouts',
      'CSS custom properties, cascade specificity, and media queries',
      'Smooth transitions, focus rings, and dark/light theming',
    ],
    whyItMatters:
      'Controls responsive layout precision, visual hierarchy, and cross-viewport polish.',
    practiceTasks: [
      'Recreate a responsive 3-column dashboard grid using CSS Grid and custom properties.',
    ],
    estimatedHours: 5,
    resources: [
      {
        title: 'Responsive Web Design Certification',
        platform: 'freeCodeCamp',
        resourceType: 'Course',
        difficulty: 'Beginner',
        estimatedTime: '6 hours',
        description: 'Project-based curriculum covering Flexbox, CSS Grid, and responsive layouts.',
        url: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/',
      },
    ],
  },
  {
    name: 'React',
    domain: 'Web Development',
    uiCategory: 'Framework',
    resumeBucket: 'frameworks',
    aliases: ['react', 'reactjs', 'react.js', 'react 18', 'react 19'],
    relatedSkills: ['TypeScript', 'JavaScript', 'Next.js', 'Tailwind CSS'],
    dependencies: ['JavaScript', 'HTML', 'CSS'],
    topics: [
      'Functional components, hooks (useState, useEffect, useMemo, useCallback)',
      'Context state flow, controlled forms, and error boundaries',
      'Rendering performance profiling and component composition',
    ],
    whyItMatters:
      'Dominant UI library for building stateful, modular single-page and full-stack web apps.',
    practiceTasks: [
      'Build a filterable, keyboard-accessible data view using custom React hooks.',
      'Split a complex page into reusable typed components with zero prop-drilling clutter.',
    ],
    estimatedHours: 10,
    resources: [
      {
        title: 'React Official Learn Guide',
        platform: 'Official Docs',
        resourceType: 'Documentation',
        difficulty: 'Intermediate',
        estimatedTime: '8 hours',
        description: 'Interactive official guide on thinking in React, hooks, and state management.',
        url: 'https://react.dev/learn',
      },
    ],
  },
  {
    name: 'Node.js',
    domain: 'Web Development',
    uiCategory: 'Framework',
    resumeBucket: 'frameworks',
    aliases: ['node.js', 'nodejs', 'node js'],
    relatedSkills: ['Express', 'REST API', 'TypeScript', 'JavaScript'],
    dependencies: ['JavaScript'],
    topics: [
      'Event-driven async I/O, streams, buffers, and filesystem APIs',
      'Environment configuration, structured logging, and process health',
      'Building modular backend services with authentication middleware',
    ],
    whyItMatters:
      'Enables scalable backend APIs, worker jobs, and unified TypeScript/JavaScript tooling.',
    practiceTasks: [
      'Create a modular Node.js backend service with async error middleware and env validation.',
      'Write integration tests exercising HTTP routes and JSON error payloads.',
    ],
    estimatedHours: 8,
    resources: [
      {
        title: 'Node.js Introduction & Guides',
        platform: 'Official Docs',
        resourceType: 'Documentation',
        difficulty: 'Intermediate',
        estimatedTime: '6 hours',
        description: 'Core architecture, async execution model, and HTTP server patterns.',
        url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs',
      },
    ],
  },
  {
    name: 'Express',
    domain: 'Web Development',
    uiCategory: 'Framework',
    resumeBucket: 'frameworks',
    aliases: ['express.js', 'expressjs', 'express'],
    relatedSkills: ['Node.js', 'REST API'],
    dependencies: ['Node.js', 'JavaScript'],
    topics: [
      'Modular routers, request validation, and centralized error middleware',
      'Authentication headers, CORS policies, and rate limiting',
      'Multipart file uploads and structured JSON API responses',
    ],
    whyItMatters:
      'Lightweight web framework standard for RESTful Node.js microservices and middleware.',
    practiceTasks: [
      'Build an Express router with Zod/schema validation and centralized error handling.',
    ],
    estimatedHours: 6,
    resources: [
      {
        title: 'Express Web Framework (Node.js/JavaScript)',
        platform: 'MDN Web Docs',
        resourceType: 'Interactive Guide',
        difficulty: 'Intermediate',
        estimatedTime: '5 hours',
        description: 'End-to-end guide to Express routing, middleware, controllers, and security.',
        url: 'https://developer.mozilla.org/en-US/docs/Learn/Server-side/Express_Nodejs',
      },
    ],
  },
  {
    name: 'REST API',
    domain: 'Web Development',
    uiCategory: 'Core Concept',
    resumeBucket: 'technicalSkills',
    aliases: ['rest api', 'rest apis', 'restful', 'restful api', 'restful apis', 'http api'],
    relatedSkills: ['Express', 'Node.js', 'FastAPI', 'GraphQL'],
    dependencies: ['JavaScript'],
    topics: [
      'Resource-oriented URI design, HTTP verbs, and semantic status codes',
      'Pagination, filtering, idempotency, and OpenAPI documentation',
      'Bearer token authentication and structured error contracts',
    ],
    whyItMatters:
      'Foundation for interoperable client-server integration and external service architecture.',
    practiceTasks: [
      'Design and test a CRUD REST API following consistent 2xx/4xx status codes.',
    ],
    estimatedHours: 5,
    resources: [
      {
        title: 'HTTP & REST Request Fundamentals — MDN',
        platform: 'MDN Web Docs',
        resourceType: 'Documentation',
        difficulty: 'Beginner',
        estimatedTime: '4 hours',
        description: 'Covers HTTP methods, status semantics, headers, and caching.',
        url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview',
      },
    ],
  },
  {
    name: 'Tailwind CSS',
    domain: 'Web Development',
    uiCategory: 'Framework',
    resumeBucket: 'frameworks',
    aliases: ['tailwind', 'tailwind css', 'tailwindcss'],
    relatedSkills: ['CSS', 'React'],
    dependencies: ['CSS'],
    topics: [
      'Utility-first spacing, typography, and responsive breakpoints',
      'Design token variables and dark-mode styling architecture',
    ],
    whyItMatters: 'Accelerates consistent responsive UI implementation without CSS bloat.',
    practiceTasks: ['Build a responsive dark-mode card grid with custom CSS variables in Tailwind.'],
    estimatedHours: 4,
    resources: [
      {
        title: 'Tailwind CSS Official Documentation',
        platform: 'Official Docs',
        resourceType: 'Documentation',
        difficulty: 'Beginner',
        estimatedTime: '3 hours',
        description: 'Core utility concepts, responsive design, and theme customization.',
        url: 'https://tailwindcss.com/docs/styling-with-utility-classes',
      },
    ],
  },
  {
    name: 'Next.js',
    domain: 'Web Development',
    uiCategory: 'Framework',
    resumeBucket: 'frameworks',
    aliases: ['next.js', 'nextjs'],
    relatedSkills: ['React', 'TypeScript'],
    dependencies: ['React', 'TypeScript'],
    topics: [
      'App Router layouts, Server vs. Client Components, and data fetching',
      'Static optimization, route handlers, and metadata SEO',
    ],
    whyItMatters: 'Production React meta-framework for SSR, routing, and full-stack performance.',
    practiceTasks: ['Migrate a multi-page React app to Next.js App Router with dynamic metadata.'],
    estimatedHours: 8,
    resources: [
      {
        title: 'Next.js Learn Foundations',
        platform: 'Official Docs',
        resourceType: 'Interactive Guide',
        difficulty: 'Intermediate',
        estimatedTime: '6 hours',
        description: 'Official interactive course building a full-stack Next.js dashboard.',
        url: 'https://nextjs.org/learn',
      },
    ],
  },
  {
    name: 'GraphQL',
    domain: 'Web Development',
    uiCategory: 'Framework',
    resumeBucket: 'frameworks',
    aliases: ['graphql', 'apollo graphql'],
    relatedSkills: ['REST API', 'TypeScript', 'Node.js'],
    dependencies: ['REST API'],
    topics: [
      'SDL schemas, queries, mutations, and typed resolvers',
      'Avoiding N+1 query bottlenecks with DataLoader batching',
    ],
    whyItMatters: 'Enables flexible client-driven queries across complex relational UI views.',
    practiceTasks: ['Implement a typed GraphQL schema with 2 queries, 1 mutation, and DataLoader.'],
    estimatedHours: 6,
    resources: [
      {
        title: 'Introduction to GraphQL',
        platform: 'Official Docs',
        resourceType: 'Documentation',
        difficulty: 'Intermediate',
        estimatedTime: '4 hours',
        description: 'Official guide on schemas, types, queries, mutations, and validation.',
        url: 'https://graphql.org/learn/',
      },
    ],
  },
  {
    name: 'FastAPI',
    domain: 'Web Development',
    uiCategory: 'Framework',
    resumeBucket: 'frameworks',
    aliases: ['fastapi'],
    relatedSkills: ['Python', 'REST API'],
    dependencies: ['Python', 'REST API'],
    topics: [
      'Pydantic request/response validation and automatic OpenAPI docs',
      'Dependency injection, async endpoints, and background tasks',
    ],
    whyItMatters: 'High-performance Python API framework popular for serving ML and data services.',
    practiceTasks: ['Expose a Pydantic-validated prediction endpoint with FastAPI and pytest.'],
    estimatedHours: 6,
    resources: [
      {
        title: 'FastAPI Official Tutorial — User Guide',
        platform: 'Official Docs',
        resourceType: 'Tutorial',
        difficulty: 'Intermediate',
        estimatedTime: '5 hours',
        description: 'Step-by-step official examples for Pydantic models, routing, and dependencies.',
        url: 'https://fastapi.tiangolo.com/tutorial/',
      },
    ],
  },
  {
    name: 'Vite',
    domain: 'Web Development',
    uiCategory: 'Tool & Cloud',
    resumeBucket: 'toolsAndTechnologies',
    aliases: ['vite', 'vitejs'],
    relatedSkills: ['React', 'TypeScript'],
    dependencies: ['JavaScript'],
    topics: ['ESM bundling, worker asset resolution, and environment configuration'],
    whyItMatters: 'Modern frontend build toolchain for fast local development and optimized bundles.',
    practiceTasks: ['Configure Vite env variables and production code-splitting chunks.'],
    estimatedHours: 3,
    resources: [
      {
        title: 'Vite Guide',
        platform: 'Official Docs',
        resourceType: 'Documentation',
        difficulty: 'Beginner',
        estimatedTime: '2 hours',
        description: 'Configuration, static assets, and production build optimization.',
        url: 'https://vite.dev/guide/',
      },
    ],
  },
  {
    name: 'Web Accessibility (WCAG)',
    domain: 'Web Development',
    uiCategory: 'Core Concept',
    resumeBucket: 'technicalSkills',
    aliases: ['wcag', 'accessibility', 'a11y', 'web accessibility'],
    relatedSkills: ['HTML', 'React'],
    dependencies: ['HTML'],
    topics: [
      'Keyboard focus management, contrast ratios, and ARIA landmark roles',
      'Screen-reader announcements and accessible modal dialogs',
    ],
    whyItMatters: 'Ensures inclusive, compliant web experiences usable across assistive technologies.',
    practiceTasks: ['Audit an interactive form with keyboard-only navigation and fix ARIA gaps.'],
    estimatedHours: 5,
    resources: [
      {
        title: 'Accessibility Guide — MDN Web Docs',
        platform: 'MDN Web Docs',
        resourceType: 'Documentation',
        difficulty: 'Beginner',
        estimatedTime: '4 hours',
        description: 'Practical guides on ARIA, keyboard navigation, and WCAG compliance.',
        url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility',
      },
    ],
  },

  // =========================================================================
  // 3. AI / ML
  // =========================================================================
  {
    name: 'Machine Learning',
    domain: 'AI/ML',
    uiCategory: 'Core Concept',
    resumeBucket: 'technicalSkills',
    aliases: ['machine learning', 'ml', 'supervised learning', 'unsupervised learning'],
    relatedSkills: ['Python', 'Scikit-learn', 'Deep Learning', 'Pandas', 'NumPy'],
    dependencies: ['Python', 'Data Analysis'],
    topics: [
      'Train/validation/test splits, cross-validation, and data leakage prevention',
      'Classification & regression metrics (F1, ROC-AUC, RMSE)',
      'Feature engineering, regularization, and hyperparameter tuning',
    ],
    whyItMatters: 'Core methodology for predictive modeling, ranking, and applied intelligence features.',
    practiceTasks: [
      'Train and compare baseline vs. gradient-boosted models on a tabular dataset with CV.',
    ],
    estimatedHours: 12,
    resources: [
      {
        title: 'Machine Learning with Python',
        platform: 'freeCodeCamp',
        resourceType: 'Course',
        difficulty: 'Intermediate',
        estimatedTime: '10 hours',
        description: 'Foundational ML algorithms, evaluation metrics, and practical projects.',
        url: 'https://www.freecodecamp.org/learn/machine-learning-with-python/',
      },
      {
        title: 'Machine Learning Specialization Overview',
        platform: 'Coursera',
        resourceType: 'Course',
        difficulty: 'Beginner',
        estimatedTime: '12 hours',
        description: 'Structured intuition for supervised/unsupervised models and evaluation.',
        url: 'https://www.coursera.org/specializations/machine-learning-introduction',
      },
    ],
  },
  {
    name: 'Deep Learning',
    domain: 'AI/ML',
    uiCategory: 'Core Concept',
    resumeBucket: 'technicalSkills',
    aliases: ['deep learning', 'neural networks', 'neural network', 'cnn', 'rnn', 'transformers'],
    relatedSkills: ['Machine Learning', 'PyTorch', 'TensorFlow', 'NLP', 'Computer Vision'],
    dependencies: ['Python', 'Machine Learning'],
    topics: [
      'Backpropagation, activation functions, normalization, and optimization',
      'Convolutional, recurrent, and Transformer attention architectures',
      'Regularization, learning rate scheduling, and GPU batching',
    ],
    whyItMatters: 'Underpins state-of-the-art vision, language understanding, and representation learning.',
    practiceTasks: [
      'Implement a multi-layer network with dropout and learning rate scheduling from scratch.',
    ],
    estimatedHours: 12,
    resources: [
      {
        title: 'PyTorch Deep Learning Blitz',
        platform: 'Official Docs',
        resourceType: 'Tutorial',
        difficulty: 'Intermediate',
        estimatedTime: '6 hours',
        description: 'Hands-on walkthrough of tensors, autograd, and neural network training.',
        url: 'https://pytorch.org/tutorials/beginner/deep_learning_60min_blitz.html',
      },
    ],
  },
  {
    name: 'NLP',
    domain: 'AI/ML',
    uiCategory: 'Core Concept',
    resumeBucket: 'technicalSkills',
    aliases: ['nlp', 'natural language processing', 'text mining', 'text classification'],
    relatedSkills: ['Python', 'PyTorch', 'Deep Learning', 'Machine Learning'],
    dependencies: ['Python', 'Machine Learning'],
    topics: [
      'Tokenization, TF-IDF vectorization, and sequence embeddings',
      'Named entity recognition, classification, and semantic similarity',
      'Evaluating precision, recall, and ranking quality on noisy text',
    ],
    whyItMatters: 'Powers search, document extraction, classification, and conversational pipelines.',
    practiceTasks: [
      'Build a document classifier comparing TF-IDF + Logistic Regression against a transformer baseline.',
    ],
    estimatedHours: 10,
    resources: [
      {
        title: 'Hugging Face NLP Course',
        platform: 'Official Docs',
        resourceType: 'Course',
        difficulty: 'Intermediate',
        estimatedTime: '10 hours',
        description: 'Free practical course on tokenizers, fine-tuning, and text datasets.',
        url: 'https://huggingface.co/learn/nlp-course/chapter1/1',
      },
    ],
  },
  {
    name: 'Computer Vision',
    domain: 'AI/ML',
    uiCategory: 'Core Concept',
    resumeBucket: 'technicalSkills',
    aliases: ['computer vision', 'opencv', 'image classification', 'object detection'],
    relatedSkills: ['Deep Learning', 'PyTorch', 'TensorFlow', 'Python'],
    dependencies: ['Python', 'Deep Learning'],
    topics: [
      'Image preprocessing, augmentations, and transfer learning with CNNs/ViTs',
      'Object detection, segmentation, and IoU / mAP evaluation',
    ],
    whyItMatters: 'Enables visual inspection, OCR, medical imaging, and spatial understanding.',
    practiceTasks: ['Fine-tune a pretrained image classifier using data augmentation and confusion matrix checks.'],
    estimatedHours: 10,
    resources: [
      {
        title: 'PyTorch Vision Object Detection & Finetuning',
        platform: 'Official Docs',
        resourceType: 'Tutorial',
        difficulty: 'Intermediate',
        estimatedTime: '6 hours',
        description: 'Official computer vision finetuning tutorial with torchvision models.',
        url: 'https://pytorch.org/tutorials/intermediate/torchvision_tutorial.html',
      },
    ],
  },
  {
    name: 'TensorFlow',
    domain: 'AI/ML',
    uiCategory: 'Framework',
    resumeBucket: 'frameworks',
    aliases: ['tensorflow', 'keras', 'tf'],
    relatedSkills: ['Deep Learning', 'Machine Learning', 'Python'],
    dependencies: ['Python', 'Machine Learning'],
    topics: [
      'Keras Sequential & Functional APIs and tf.data input pipelines',
      'Callbacks, SavedModel export, and TensorBoard metrics visualization',
    ],
    whyItMatters: 'Production-hardened deep learning framework for training and model serving.',
    practiceTasks: ['Build and export a Keras classifier using tf.data prefetching and TensorBoard.'],
    estimatedHours: 8,
    resources: [
      {
        title: 'TensorFlow 2 Quickstart & Tutorials',
        platform: 'Official Docs',
        resourceType: 'Documentation',
        difficulty: 'Intermediate',
        estimatedTime: '6 hours',
        description: 'Official Keras model building, training loops, and deployment tutorials.',
        url: 'https://www.tensorflow.org/tutorials',
      },
    ],
  },
  {
    name: 'PyTorch',
    domain: 'AI/ML',
    uiCategory: 'Framework',
    resumeBucket: 'frameworks',
    aliases: ['pytorch', 'torch'],
    relatedSkills: ['Deep Learning', 'NLP', 'Computer Vision', 'Python'],
    dependencies: ['Python', 'Machine Learning'],
    topics: [
      'Tensor operations, Autograd mechanics, and custom Dataset/DataLoader',
      'nn.Module architecture, mixed precision, and checkpointing',
    ],
    whyItMatters: 'Industry-standard framework for research-to-production deep learning workflows.',
    practiceTasks: ['Write a custom PyTorch Dataset, DataLoader, and clean train/eval loop.'],
    estimatedHours: 10,
    resources: [
      {
        title: 'Learn the Basics — PyTorch Official Tutorials',
        platform: 'Official Docs',
        resourceType: 'Tutorial',
        difficulty: 'Intermediate',
        estimatedTime: '6 hours',
        description: 'Official interactive path covering Tensors, DataLoaders, Autograd, and Optimization.',
        url: 'https://pytorch.org/tutorials/beginner/basics/intro.html',
      },
    ],
  },
  {
    name: 'Scikit-learn',
    domain: 'AI/ML',
    uiCategory: 'Framework',
    resumeBucket: 'frameworks',
    aliases: ['scikit-learn', 'sklearn', 'scikit learn'],
    relatedSkills: ['Machine Learning', 'Python', 'Pandas', 'NumPy'],
    dependencies: ['Python', 'Pandas'],
    topics: [
      'Preprocessing Pipelines, ColumnTransformer, and leakage-free scaling',
      'GridSearchCV hyperparameter tuning and cross-validated scoring',
    ],
    whyItMatters: 'Essential Python library for classical machine learning pipelines and baselines.',
    practiceTasks: ['Combine ColumnTransformer and Pipeline to evaluate 3 classifiers cleanly.'],
    estimatedHours: 6,
    resources: [
      {
        title: 'Scikit-learn Getting Started Guide',
        platform: 'Official Docs',
        resourceType: 'Documentation',
        difficulty: 'Beginner',
        estimatedTime: '5 hours',
        description: 'Official tutorials on pipelines, estimators, and model evaluation.',
        url: 'https://scikit-learn.org/stable/getting_started.html',
      },
    ],
  },

  // =========================================================================
  // 4. DATA
  // =========================================================================
  {
    name: 'Data Analysis',
    domain: 'Data',
    uiCategory: 'Core Concept',
    resumeBucket: 'technicalSkills',
    aliases: ['data analysis', 'data analytics', 'exploratory data analysis', 'eda', 'data preprocessing'],
    relatedSkills: ['Python', 'Pandas', 'SQL', 'Excel', 'Matplotlib'],
    dependencies: ['SQL'],
    topics: [
      'Data cleaning, missing-value handling, and outlier detection',
      'Exploratory statistical summaries and cohort segmentation',
      'Translating quantitative metrics into actionable decisions',
    ],
    whyItMatters: 'Transforms raw operational records into trustworthy metrics and insights.',
    practiceTasks: [
      'Perform full EDA on a messy public CSV dataset and document 5 validated insights.',
    ],
    estimatedHours: 7,
    resources: [
      {
        title: 'Data Analysis with Python',
        platform: 'freeCodeCamp',
        resourceType: 'Course',
        difficulty: 'Beginner',
        estimatedTime: '8 hours',
        description: 'Covers NumPy, Pandas, data cleaning, and exploratory visualization.',
        url: 'https://www.freecodecamp.org/learn/data-analysis-with-python/',
      },
    ],
  },
  {
    name: 'Pandas',
    domain: 'Data',
    uiCategory: 'Framework',
    resumeBucket: 'frameworks',
    aliases: ['pandas'],
    relatedSkills: ['Python', 'NumPy', 'Data Analysis', 'Matplotlib'],
    dependencies: ['Python'],
    topics: [
      'DataFrame indexing, groupby aggregations, merges, and pivot tables',
      'Vectorized string/datetime cleanup and memory-safe CSV/Parquet I/O',
    ],
    whyItMatters: 'Primary Python toolkit for structured tabular manipulation and feature prep.',
    practiceTasks: ['Clean, merge, and aggregate multi-file CSV datasets using method chaining.'],
    estimatedHours: 6,
    resources: [
      {
        title: '10 Minutes to Pandas & User Guide',
        platform: 'Official Docs',
        resourceType: 'Documentation',
        difficulty: 'Beginner',
        estimatedTime: '4 hours',
        description: 'Official practical guide to DataFrames, grouping, and reshaping.',
        url: 'https://pandas.pydata.org/docs/user_guide/10min.html',
      },
    ],
  },
  {
    name: 'NumPy',
    domain: 'Data',
    uiCategory: 'Framework',
    resumeBucket: 'frameworks',
    aliases: ['numpy'],
    relatedSkills: ['Python', 'Pandas', 'Machine Learning', 'Scikit-learn'],
    dependencies: ['Python'],
    topics: [
      'N-dimensional array broadcasting, slicing, and boolean masking',
      'Vectorized linear algebra and numerical performance',
    ],
    whyItMatters: 'Foundational numerical array engine powering Pandas, Scikit-learn, and PyTorch.',
    practiceTasks: ['Replace nested Python loops with vectorized NumPy broadcasting operations.'],
    estimatedHours: 5,
    resources: [
      {
        title: 'NumPy: The Absolute Basics for Beginners',
        platform: 'Official Docs',
        resourceType: 'Tutorial',
        difficulty: 'Beginner',
        estimatedTime: '3 hours',
        description: 'Official onboarding covering arrays, broadcasting, indexing, and linear math.',
        url: 'https://numpy.org/doc/stable/user/absolute_beginners.html',
      },
    ],
  },
  {
    name: 'Matplotlib',
    domain: 'Data',
    uiCategory: 'Framework',
    resumeBucket: 'frameworks',
    aliases: ['matplotlib', 'seaborn', 'data visualization'],
    relatedSkills: ['Python', 'Pandas', 'Data Analysis'],
    dependencies: ['Python', 'Pandas'],
    topics: [
      'Subplots, distributions, time-series trends, and annotated charts',
      'Designing publication-clean visual hierarchy and clear legends',
    ],
    whyItMatters: 'Communicates distributions, model diagnostics, and trends clearly to stakeholders.',
    practiceTasks: ['Build a 4-panel diagnostic dashboard summarizing dataset correlations cleanly.'],
    estimatedHours: 4,
    resources: [
      {
        title: 'Matplotlib Quick Start Guide',
        platform: 'Official Docs',
        resourceType: 'Documentation',
        difficulty: 'Beginner',
        estimatedTime: '3 hours',
        description: 'Official tutorial on Figures, Axes, styling, and plot composition.',
        url: 'https://matplotlib.org/stable/users/explain/quick_start.html',
      },
    ],
  },
  {
    name: 'Power BI',
    domain: 'Data',
    uiCategory: 'Tool & Cloud',
    resumeBucket: 'toolsAndTechnologies',
    aliases: ['power bi', 'powerbi', 'dax'],
    relatedSkills: ['SQL', 'Excel', 'Tableau', 'Data Analysis'],
    dependencies: ['Data Analysis'],
    topics: [
      'Power Query ETL transformations and star-schema data modeling',
      'DAX calculated measures and interactive drill-through dashboards',
    ],
    whyItMatters: 'Widely adopted enterprise BI suite for self-serve executive reporting.',
    practiceTasks: ['Model a star-schema sales dataset with 3 DAX KPIs in Power BI Desktop.'],
    estimatedHours: 8,
    resources: [
      {
        title: 'Microsoft Learn: Get Started with Power BI',
        platform: 'Official Docs',
        resourceType: 'Interactive Guide',
        difficulty: 'Beginner',
        estimatedTime: '6 hours',
        description: 'Guided modules covering data modeling, Power Query, DAX, and reports.',
        url: 'https://learn.microsoft.com/en-us/training/powerplatform/power-bi',
      },
    ],
  },
  {
    name: 'Tableau',
    domain: 'Data',
    uiCategory: 'Tool & Cloud',
    resumeBucket: 'toolsAndTechnologies',
    aliases: ['tableau'],
    relatedSkills: ['SQL', 'Power BI', 'Data Analysis'],
    dependencies: ['Data Analysis'],
    topics: [
      'Dimensions vs. measures, calculated fields, and LOD expressions',
      'Interactive dashboard actions, filters, and storytelling',
    ],
    whyItMatters: 'Leading interactive BI tool for exploratory storytelling and KPI tracking.',
    practiceTasks: ['Publish an interactive multi-view Tableau workbook using LOD calculations.'],
    estimatedHours: 7,
    resources: [
      {
        title: 'Tableau Free Training Videos',
        platform: 'Official Docs',
        resourceType: 'Video',
        difficulty: 'Beginner',
        estimatedTime: '5 hours',
        description: 'Official structured lessons covering calculations, dashboards, and sharing.',
        url: 'https://www.tableau.com/learn/training',
      },
    ],
  },
  {
    name: 'Excel',
    domain: 'Data',
    uiCategory: 'Tool & Cloud',
    resumeBucket: 'toolsAndTechnologies',
    aliases: ['excel', 'microsoft excel', 'ms excel', 'spreadsheets', 'pivot tables'],
    relatedSkills: ['Data Analysis', 'SQL', 'Power BI'],
    dependencies: [],
    topics: [
      'XLOOKUP, INDEX/MATCH, conditional formulas, and dynamic arrays',
      'PivotTables, Power Query cleanup, and scenario modeling',
    ],
    whyItMatters: 'Ubiquitous analytical workspace for rapid modeling, auditing, and reporting.',
    practiceTasks: ['Build an automated KPI summary workbook using XLOOKUP and PivotTables.'],
    estimatedHours: 5,
    resources: [
      {
        title: 'W3Schools Excel Tutorial',
        platform: 'W3Schools',
        resourceType: 'Tutorial',
        difficulty: 'Beginner',
        estimatedTime: '4 hours',
        description: 'Interactive reference covering formulas, lookups, formatting, and PivotTables.',
        url: 'https://www.w3schools.com/excel/',
      },
    ],
  },
  {
    name: 'Data Structures & Algorithms',
    domain: 'Data',
    uiCategory: 'Core Concept',
    resumeBucket: 'technicalSkills',
    aliases: ['data structures', 'algorithms', 'data structures & algorithms', 'dsa'],
    relatedSkills: ['Python', 'C++', 'Java', 'TypeScript'],
    dependencies: [],
    topics: [
      'Time/space complexity, hash maps, trees, graphs, and dynamic programming',
      'Sorting, binary search, and sliding-window problem decomposition',
    ],
    whyItMatters: 'Sharpens algorithmic efficiency and technical coding interview readiness.',
    practiceTasks: ['Implement and benchmark BFS/DFS, binary search, and hash-map lookup patterns.'],
    estimatedHours: 10,
    resources: [
      {
        title: 'Algorithms Specialization Audit',
        platform: 'Coursera',
        resourceType: 'Course',
        difficulty: 'Intermediate',
        estimatedTime: '10 hours',
        description: 'Core divide-and-conquer, graph algorithms, and complexity analysis.',
        url: 'https://www.coursera.org/specializations/algorithms',
      },
    ],
  },

  // =========================================================================
  // 5. CLOUD AND TOOLS
  // =========================================================================
  {
    name: 'AWS',
    domain: 'Cloud & Tools',
    uiCategory: 'Tool & Cloud',
    resumeBucket: 'toolsAndTechnologies',
    aliases: ['aws', 'amazon web services', 'ec2', 's3', 'lambda'],
    relatedSkills: ['Docker', 'Linux', 'CI/CD', 'Azure', 'Google Cloud'],
    dependencies: ['Linux'],
    topics: [
      'IAM least-privilege roles, VPC networking, S3 storage, and compute (EC2/Lambda)',
      'Managed RDS databases, CloudWatch monitoring, and cost hygiene',
    ],
    whyItMatters: 'Most widely deployed public cloud infrastructure for production workloads.',
    practiceTasks: ['Deploy a static frontend to S3 and an API service with scoped IAM permissions.'],
    estimatedHours: 10,
    resources: [
      {
        title: 'AWS Cloud Practitioner Essentials',
        platform: 'Official Docs',
        resourceType: 'Course',
        difficulty: 'Beginner',
        estimatedTime: '6 hours',
        description: 'Free official AWS Skill Builder curriculum covering core compute, storage, and IAM.',
        url: 'https://aws.amazon.com/training/digital/aws-cloud-practitioner-essentials/',
      },
    ],
  },
  {
    name: 'Azure',
    domain: 'Cloud & Tools',
    uiCategory: 'Tool & Cloud',
    resumeBucket: 'toolsAndTechnologies',
    aliases: ['azure', 'microsoft azure'],
    relatedSkills: ['AWS', 'Google Cloud', 'Docker', 'CI/CD'],
    dependencies: ['Linux'],
    topics: [
      'Azure App Service, Azure Functions, Blob Storage, and Entra ID',
      'Resource groups, RBAC policies, and DevOps pipeline integration',
    ],
    whyItMatters: 'Core enterprise cloud platform for integrated .NET, data, and container deployments.',
    practiceTasks: ['Provision a managed web app and storage container via Azure CLI.'],
    estimatedHours: 8,
    resources: [
      {
        title: 'Microsoft Learn: Azure Fundamentals',
        platform: 'Official Docs',
        resourceType: 'Interactive Guide',
        difficulty: 'Beginner',
        estimatedTime: '6 hours',
        description: 'Interactive official learning path on Azure architecture and cloud services.',
        url: 'https://learn.microsoft.com/en-us/training/paths/microsoft-azure-fundamentals-describe-cloud-concepts/',
      },
    ],
  },
  {
    name: 'Google Cloud',
    domain: 'Cloud & Tools',
    uiCategory: 'Tool & Cloud',
    resumeBucket: 'toolsAndTechnologies',
    aliases: ['google cloud', 'gcp', 'google cloud platform', 'cloud run'],
    relatedSkills: ['AWS', 'Docker', 'Linux', 'Firebase'],
    dependencies: ['Linux'],
    topics: [
      'Cloud Run containerized serverless deployments, Cloud Storage, and IAM',
      'Cloud SQL, Cloud Logging, and Vertex/AI service integration',
    ],
    whyItMatters: 'Streamlined container and data cloud powering Cloud Run, BigQuery, and AI services.',
    practiceTasks: ['Containerize a web API and deploy it to Google Cloud Run with least-privilege IAM.'],
    estimatedHours: 8,
    resources: [
      {
        title: 'Google Cloud Skills Boost — Cloud Computing Foundations',
        platform: 'Official Docs',
        resourceType: 'Course',
        difficulty: 'Beginner',
        estimatedTime: '6 hours',
        description: 'Official Google Cloud foundations covering compute, containers, IAM, and storage.',
        url: 'https://cloud.google.com/learn/training',
      },
    ],
  },
  {
    name: 'Git',
    domain: 'Cloud & Tools',
    uiCategory: 'Tool & Cloud',
    resumeBucket: 'toolsAndTechnologies',
    aliases: ['git', 'version control'],
    relatedSkills: ['GitHub', 'CI/CD'],
    dependencies: [],
    topics: [
      'Branching, rebasing vs. merging, interactive staging, and conflict resolution',
      'Clean atomic commit hygiene and bisect/revert recovery',
    ],
    whyItMatters: 'Mandatory daily engineering workflow for collaborative code versioning.',
    practiceTasks: ['Practice feature-branching, interactive rebase, and resolving a deliberate merge conflict.'],
    estimatedHours: 4,
    resources: [
      {
        title: 'Pro Git Book (Official)',
        platform: 'Official Docs',
        resourceType: 'Reference',
        difficulty: 'Beginner',
        estimatedTime: '4 hours',
        description: 'Complete free official book on Git internals, branching, and workflows.',
        url: 'https://git-scm.com/book/en/v2',
      },
    ],
  },
  {
    name: 'GitHub',
    domain: 'Cloud & Tools',
    uiCategory: 'Tool & Cloud',
    resumeBucket: 'toolsAndTechnologies',
    aliases: ['github', 'github actions', 'pull requests'],
    relatedSkills: ['Git', 'CI/CD'],
    dependencies: ['Git'],
    topics: [
      'Pull request workflows, code reviews, branch protection, and issues',
      'GitHub Actions workflows for automated lint, test, and deployment checks',
    ],
    whyItMatters: 'Standard collaborative platform for code review, CI automation, and portfolio proof.',
    practiceTasks: ['Configure branch protection and a GitHub Actions workflow on a portfolio repo.'],
    estimatedHours: 4,
    resources: [
      {
        title: 'GitHub Skills — Introduction to GitHub',
        platform: 'GitHub',
        resourceType: 'Interactive Guide',
        difficulty: 'Beginner',
        estimatedTime: '3 hours',
        description: 'Interactive GitHub repositories teaching branches, commits, and pull requests.',
        url: 'https://skills.github.com/',
      },
    ],
  },
  {
    name: 'Docker',
    domain: 'Cloud & Tools',
    uiCategory: 'Tool & Cloud',
    resumeBucket: 'toolsAndTechnologies',
    aliases: ['docker', 'dockerfile', 'docker-compose', 'containerization'],
    relatedSkills: ['Linux', 'CI/CD', 'AWS', 'Google Cloud'],
    dependencies: ['Linux'],
    topics: [
      'Multi-stage Dockerfiles, image layer caching, and non-root container security',
      'Docker Compose multi-service orchestration with healthchecks and volumes',
    ],
    whyItMatters: 'Guarantees reproducible runtime environments across local dev, CI, and cloud hosts.',
    practiceTasks: [
      'Write a multi-stage Dockerfile for an application and wire a Compose stack with a database.',
    ],
    estimatedHours: 6,
    resources: [
      {
        title: 'Docker Official Getting Started Guide',
        platform: 'Official Docs',
        resourceType: 'Interactive Guide',
        difficulty: 'Beginner',
        estimatedTime: '4 hours',
        description: 'Hands-on guide to images, containers, volumes, and Docker Compose.',
        url: 'https://docs.docker.com/get-started/',
      },
    ],
  },
  {
    name: 'Linux',
    domain: 'Cloud & Tools',
    uiCategory: 'Tool & Cloud',
    resumeBucket: 'toolsAndTechnologies',
    aliases: ['linux', 'ubuntu', 'bash', 'shell scripting', 'unix'],
    relatedSkills: ['Docker', 'AWS', 'Google Cloud', 'Git'],
    dependencies: [],
    topics: [
      'Shell navigation, pipes, grep/awk/sed, permissions (chmod/chown), and systemd',
      'Process inspection, networking diagnostics (curl, ss, lsof), and bash scripting',
    ],
    whyItMatters: 'Underlying operating environment for nearly all cloud servers and containers.',
    practiceTasks: ['Write a bash healthcheck and log-filtering script using pipes and grep.'],
    estimatedHours: 6,
    resources: [
      {
        title: 'Introduction to Linux (LFS101)',
        platform: 'edX',
        resourceType: 'Course',
        difficulty: 'Beginner',
        estimatedTime: '8 hours',
        description: 'Free Linux Foundation course covering shell tools, permissions, and processes.',
        url: 'https://www.edx.org/learn/linux/linuxfoundationx-introduction-to-linux',
      },
    ],
  },
  {
    name: 'CI/CD',
    domain: 'Cloud & Tools',
    uiCategory: 'Tool & Cloud',
    resumeBucket: 'toolsAndTechnologies',
    aliases: ['ci/cd', 'cicd', 'continuous integration', 'continuous deployment'],
    relatedSkills: ['GitHub', 'Docker', 'Automated Testing'],
    dependencies: ['Git', 'GitHub'],
    topics: [
      'Automated test/lint pipelines, build caching, and environment secrets',
      'Preview deployments and rollback-safe release gates',
    ],
    whyItMatters: 'Automates quality verification on every commit and reduces production regressions.',
    practiceTasks: ['Set up a CI pipeline that fails PRs on lint, typecheck, or unit-test failures.'],
    estimatedHours: 5,
    resources: [
      {
        title: 'GitHub Actions Quickstart',
        platform: 'GitHub',
        resourceType: 'Documentation',
        difficulty: 'Intermediate',
        estimatedTime: '3 hours',
        description: 'Official workflow syntax, triggers, caching, and deployment runners.',
        url: 'https://docs.github.com/en/actions/quickstart',
      },
    ],
  },
  {
    name: 'Automated Testing',
    domain: 'Cloud & Tools',
    uiCategory: 'Core Concept',
    resumeBucket: 'technicalSkills',
    aliases: ['automated testing', 'unit testing', 'integration testing', 'vitest', 'jest', 'pytest', 'playwright'],
    relatedSkills: ['CI/CD', 'TypeScript', 'React', 'Python'],
    dependencies: ['Git'],
    topics: [
      'Unit vs. integration vs. end-to-end test pyramid design',
      'Mocking network boundaries, deterministic assertions, and coverage thresholds',
    ],
    whyItMatters: 'Prevents silent regressions and validates behavioral correctness before shipping.',
    practiceTasks: ['Add unit and integration test coverage across core business logic and endpoints.'],
    estimatedHours: 7,
    resources: [
      {
        title: 'Vitest Official Getting Started Guide',
        platform: 'Official Docs',
        resourceType: 'Documentation',
        difficulty: 'Beginner',
        estimatedTime: '4 hours',
        description: 'Fast unit and integration testing setup, mocking, and coverage guides.',
        url: 'https://vitest.dev/guide/',
      },
    ],
  },

  // =========================================================================
  // 6. DATABASES
  // =========================================================================
  {
    name: 'MySQL',
    domain: 'Databases',
    uiCategory: 'Tool & Cloud',
    resumeBucket: 'toolsAndTechnologies',
    aliases: ['mysql'],
    relatedSkills: ['SQL', 'PostgreSQL', 'Supabase'],
    dependencies: ['SQL'],
    topics: [
      'InnoDB indexing, foreign-key constraints, and query EXPLAIN tuning',
      'Transactions, isolation levels, and backup/migration workflows',
    ],
    whyItMatters: 'Proven relational database engine widely powering web backends and analytics.',
    practiceTasks: ['Create normalized tables with composite indexes and verify plans using EXPLAIN.'],
    estimatedHours: 6,
    resources: [
      {
        title: 'MySQL Official Tutorial',
        platform: 'Official Docs',
        resourceType: 'Documentation',
        difficulty: 'Beginner',
        estimatedTime: '4 hours',
        description: 'Official MySQL syntax, schema creation, querying, and index basics.',
        url: 'https://dev.mysql.com/doc/refman/8.4/en/tutorial.html',
      },
    ],
  },
  {
    name: 'PostgreSQL',
    domain: 'Databases',
    uiCategory: 'Tool & Cloud',
    resumeBucket: 'toolsAndTechnologies',
    aliases: ['postgresql', 'postgres', 'psql'],
    relatedSkills: ['SQL', 'MySQL', 'Supabase'],
    dependencies: ['SQL'],
    topics: [
      'B-tree / GIN indexing, JSONB querying, and EXPLAIN ANALYZE profiling',
      'Row-Level Security (RLS), transactions, and schema migrations',
    ],
    whyItMatters: 'Industry-favorite relational database for reliability, JSONB, and advanced SQL.',
    practiceTasks: [
      'Design a relational PostgreSQL schema with foreign keys, JSONB columns, and EXPLAIN ANALYZE checks.',
    ],
    estimatedHours: 7,
    resources: [
      {
        title: 'PostgreSQL Official Tutorial',
        platform: 'Official Docs',
        resourceType: 'Documentation',
        difficulty: 'Intermediate',
        estimatedTime: '5 hours',
        description: 'Official introduction to SQL queries, joins, transactions, and indexing.',
        url: 'https://www.postgresql.org/docs/current/tutorial.html',
      },
    ],
  },
  {
    name: 'MongoDB',
    domain: 'Databases',
    uiCategory: 'Tool & Cloud',
    resumeBucket: 'toolsAndTechnologies',
    aliases: ['mongodb', 'mongo', 'nosql'],
    relatedSkills: ['Node.js', 'Express', 'REST API'],
    dependencies: [],
    topics: [
      'Document schema modeling (embedding vs. referencing) and compound indexes',
      'Aggregation pipelines and schema validation',
    ],
    whyItMatters: 'Flexible document datastore suited for hierarchical or rapidly evolving schemas.',
    practiceTasks: ['Build an aggregation pipeline and benchmark query latency before/after indexing.'],
    estimatedHours: 6,
    resources: [
      {
        title: 'MongoDB University — Introduction to MongoDB',
        platform: 'Official Docs',
        resourceType: 'Course',
        difficulty: 'Beginner',
        estimatedTime: '5 hours',
        description: 'Free official lessons on CRUD, indexing, aggregation, and data modeling.',
        url: 'https://learn.mongodb.com/',
      },
    ],
  },
  {
    name: 'Supabase',
    domain: 'Databases',
    uiCategory: 'Tool & Cloud',
    resumeBucket: 'toolsAndTechnologies',
    aliases: ['supabase'],
    relatedSkills: ['PostgreSQL', 'SQL', 'Firebase', 'TypeScript'],
    dependencies: ['PostgreSQL', 'SQL'],
    topics: [
      'Supabase Auth sessions, PostgreSQL tables, and Row-Level Security (RLS) policies',
      'Typed client queries, storage buckets, and edge/realtime subscriptions',
    ],
    whyItMatters: 'Provides instant hosted PostgreSQL, Auth, and RLS security for modern web apps.',
    practiceTasks: ['Implement user-scoped PostgreSQL tables protected by strict RLS policies.'],
    estimatedHours: 5,
    resources: [
      {
        title: 'Supabase Official Documentation & Quickstarts',
        platform: 'Official Docs',
        resourceType: 'Documentation',
        difficulty: 'Beginner',
        estimatedTime: '4 hours',
        description: 'Guides covering Auth, Postgres RLS, client SDKs, and schema design.',
        url: 'https://supabase.com/docs',
      },
    ],
  },
  {
    name: 'Firebase',
    domain: 'Databases',
    uiCategory: 'Tool & Cloud',
    resumeBucket: 'toolsAndTechnologies',
    aliases: ['firebase', 'firestore', 'firebase auth'],
    relatedSkills: ['Supabase', 'Google Cloud', 'MongoDB'],
    dependencies: [],
    topics: [
      'Firestore document/collection modeling, security rules, and composite indexes',
      'Firebase Authentication flows and realtime snapshot listeners',
    ],
    whyItMatters: 'Rapid real-time backend platform for web and mobile client applications.',
    practiceTasks: ['Model a user-owned Firestore collection secured with strict security rules.'],
    estimatedHours: 5,
    resources: [
      {
        title: 'Firebase Fundamentals Documentation',
        platform: 'Official Docs',
        resourceType: 'Documentation',
        difficulty: 'Beginner',
        estimatedTime: '4 hours',
        description: 'Official guides for Firestore modeling, Auth, and Security Rules.',
        url: 'https://firebase.google.com/docs/build',
      },
    ],
  },
  {
    name: 'Redis',
    domain: 'Databases',
    uiCategory: 'Tool & Cloud',
    resumeBucket: 'toolsAndTechnologies',
    aliases: ['redis'],
    relatedSkills: ['Node.js', 'PostgreSQL', 'Docker'],
    dependencies: ['REST API'],
    topics: [
      'Cache-aside TTL invalidation, sorted sets, and sliding-window rate limiting',
    ],
    whyItMatters: 'Sub-millisecond in-memory store for caching, sessions, and distributed locks.',
    practiceTasks: ['Implement cache-aside middleware and rate limiting backed by Redis.'],
    estimatedHours: 4,
    resources: [
      {
        title: 'Redis University & Developer Docs',
        platform: 'Official Docs',
        resourceType: 'Documentation',
        difficulty: 'Intermediate',
        estimatedTime: '4 hours',
        description: 'Data structures, caching patterns, and rate-limiting implementations.',
        url: 'https://redis.io/docs/latest/develop/',
      },
    ],
  },

  // =========================================================================
  // 7. SOFT SKILLS
  // =========================================================================
  {
    name: 'Communication',
    domain: 'Soft Skills',
    uiCategory: 'Soft Skill',
    resumeBucket: 'softSkills',
    aliases: ['communication', 'technical documentation', 'presentation', 'stakeholder communication'],
    relatedSkills: ['Teamwork', 'Leadership'],
    dependencies: [],
    topics: [
      'Clear written architecture decisions (ADRs) and README documentation',
      'Explaining technical trade-offs concisely to engineering and product peers',
    ],
    whyItMatters: 'Multiplies engineering impact across code reviews, specs, and cross-team delivery.',
    practiceTasks: [
      'Author a concise Architecture Decision Record (ADR) and structured README for your top project.',
    ],
    estimatedHours: 3,
    resources: [
      {
        title: 'Google Technical Writing Courses',
        platform: 'Official Docs',
        resourceType: 'Course',
        difficulty: 'Beginner',
        estimatedTime: '3 hours',
        description: 'Free practical exercises for clear, concise engineering writing.',
        url: 'https://developers.google.com/tech-writing',
      },
    ],
  },
  {
    name: 'Leadership',
    domain: 'Soft Skills',
    uiCategory: 'Soft Skill',
    resumeBucket: 'softSkills',
    aliases: ['leadership', 'mentoring', 'mentorship', 'tech lead', 'ownership'],
    relatedSkills: ['Communication', 'Project Management', 'Teamwork'],
    dependencies: ['Communication'],
    topics: [
      'Scoping ambiguous work, mentoring peers, and driving technical alignment',
      'Leading post-mortems and owning end-to-end delivery outcomes',
    ],
    whyItMatters: 'Demonstrates initiative, reliability, and readiness to elevate team execution.',
    practiceTasks: ['Document a STAR story showing initiative, unblocking teammates, and measurable impact.'],
    estimatedHours: 4,
    resources: [
      {
        title: 'GitHub Guide to Maintaining & Leading Open Source',
        platform: 'GitHub',
        resourceType: 'Reference',
        difficulty: 'Intermediate',
        estimatedTime: '3 hours',
        description: 'Best practices for reviewing contributions, scoping issues, and guiding teams.',
        url: 'https://opensource.guide/leadership-and-governance/',
      },
    ],
  },
  {
    name: 'Teamwork',
    domain: 'Soft Skills',
    uiCategory: 'Soft Skill',
    resumeBucket: 'softSkills',
    aliases: ['teamwork', 'collaboration', 'agile collaboration', 'cross-functional', 'code review'],
    relatedSkills: ['Communication', 'GitHub'],
    dependencies: [],
    topics: [
      'Constructive pull-request reviews, pairing, and agile sprint rituals',
      'Shared ownership across frontend, backend, design, and QA',
    ],
    whyItMatters: 'Modern software shipping relies on tight collaboration across engineering teams.',
    practiceTasks: ['Contribute a documented pull request with clear test verification steps.'],
    estimatedHours: 3,
    resources: [
      {
        title: 'Google Engineering Practices — Code Review Guide',
        platform: 'Official Docs',
        resourceType: 'Reference',
        difficulty: 'Beginner',
        estimatedTime: '2 hours',
        description: 'Industry gold standard for constructive, collaborative code reviews.',
        url: 'https://google.github.io/eng-practices/review/',
      },
    ],
  },
  {
    name: 'Problem Solving',
    domain: 'Soft Skills',
    uiCategory: 'Soft Skill',
    resumeBucket: 'softSkills',
    aliases: ['problem solving', 'problem-solving', 'analytical thinking', 'troubleshooting', 'debugging'],
    relatedSkills: ['Data Structures & Algorithms', 'Communication'],
    dependencies: [],
    topics: [
      'Root-cause isolation, hypothesis-driven debugging, and trade-off evaluation',
      'Breaking complex requirements into verifiable milestones',
    ],
    whyItMatters: 'Core competency evaluated in system debugging, case studies, and interviews.',
    practiceTasks: ['Write 3 STAR debugging/problem-solving narratives with quantifiable outcomes.'],
    estimatedHours: 4,
    resources: [
      {
        title: 'Harvard CS50 Problem Solving Foundations',
        platform: 'edX',
        resourceType: 'Course',
        difficulty: 'Beginner',
        estimatedTime: '6 hours',
        description: 'Structured algorithmic thinking and systematic problem decomposition.',
        url: 'https://cs50.harvard.edu/x/',
      },
    ],
  },
  {
    name: 'Project Management',
    domain: 'Soft Skills',
    uiCategory: 'Soft Skill',
    resumeBucket: 'softSkills',
    aliases: ['project management', 'agile', 'scrum', 'kanban', 'sprint planning'],
    relatedSkills: ['Leadership', 'Communication', 'Teamwork'],
    dependencies: ['Teamwork'],
    topics: [
      'Milestone estimation, risk tracking, and Agile/Kanban prioritization',
      'Scope management and clear status reporting',
    ],
    whyItMatters: 'Keeps technical projects on schedule with clear priorities and deliverables.',
    practiceTasks: ['Break a capstone project into 2-week milestones using GitHub Projects.'],
    estimatedHours: 4,
    resources: [
      {
        title: 'GitHub Projects Planning Guide',
        platform: 'GitHub',
        resourceType: 'Documentation',
        difficulty: 'Beginner',
        estimatedTime: '2 hours',
        description: 'How to structure roadmaps, boards, milestones, and issue prioritization.',
        url: 'https://docs.github.com/en/issues/planning-and-tracking-with-projects',
      },
    ],
  },
];

// Fast lookup maps
const BY_NAME_LOWER = new Map<string, SkillEntry>();
const ALIAS_TO_ENTRY = new Map<string, SkillEntry>();

for (const entry of SKILL_DICTIONARY) {
  BY_NAME_LOWER.set(entry.name.toLowerCase(), entry);
  ALIAS_TO_ENTRY.set(entry.name.toLowerCase(), entry);
  for (const alias of entry.aliases) {
    ALIAS_TO_ENTRY.set(alias.toLowerCase(), entry);
  }
}

export function lookupSkillEntry(rawSkill: string): SkillEntry | null {
  const cleaned = rawSkill.trim().toLowerCase();
  if (!cleaned) return null;
  if (ALIAS_TO_ENTRY.has(cleaned)) {
    return ALIAS_TO_ENTRY.get(cleaned) || null;
  }
  // Handle plural/suffix variations cleanly e.g. "React.js", "REST APIs", "MySQL Server"
  const stripped = cleaned.replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();
  if (ALIAS_TO_ENTRY.has(stripped)) {
    return ALIAS_TO_ENTRY.get(stripped) || null;
  }
  // Check if a known multi-word alias appears inside a phrase like "React (hooks)"
  for (const entry of SKILL_DICTIONARY) {
    if (matchesAliasInText(stripped, entry.name, entry.aliases).matched) {
      return entry;
    }
  }
  return null;
}

export function normalizeSkillName(rawSkill: string): string {
  const found = lookupSkillEntry(rawSkill);
  return found ? found.name : rawSkill.trim();
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export interface AliasMatchResult {
  matched: boolean;
  index: number;
  matchedTerm: string;
}

/**
 * Boundary-safe skill matcher that avoids partial word false positives:
 * - "C" must NEVER match "React", "CSS", "C++", "CI/CD", "Computer", or "(c)".
 * - "Java" must NEVER match "JavaScript".
 * - "Git" must NEVER match "GitHub" or "Digital".
 * - "SQL" must NEVER match only inside "MySQL", "PostgreSQL", or "NoSQL".
 * - "Express" requires framework/tech context or capitalized Express/Express.js/ExpressJS.
 */
export function matchesAliasInText(
  text: string,
  canonicalName: string,
  aliases: string[]
): AliasMatchResult {
  if (!text) return { matched: false, index: -1, matchedTerm: '' };

  // Special-case strict matching rules
  if (canonicalName === 'C') {
    // Match standalone uppercase C when used as a programming language token
    // e.g. "C,", "C/", "C++ & C", "C programming", "Skills: C, Python", "Languages: C"
    const cPatterns = [
      /(?:^|[\s,|/;:(])C(?=\s*(?:[,/|;)\n]|programming\b|language\b|and\s+C\+\+))/g,
      /(?:\b(?:C\/C\+\+|C,\s*C\+\+|C\s+and\s+C\+\+|C\s+programming|ANSI\s+C)\b)/gi,
    ];
    for (const pat of cPatterns) {
      const m = pat.exec(text);
      if (m) {
        return { matched: true, index: m.index, matchedTerm: 'C' };
      }
    }
    return { matched: false, index: -1, matchedTerm: '' };
  }

  if (canonicalName === 'C++') {
    const cppRegex = /(?:^|[^A-Za-z0-9_])(C\+\+|cpp)(?=$|[^A-Za-z0-9_+])/gi;
    const m = cppRegex.exec(text);
    if (m) return { matched: true, index: m.index, matchedTerm: m[1] };
    return { matched: false, index: -1, matchedTerm: '' };
  }

  if (canonicalName === 'Express') {
    // Match express.js / expressjs anywhere, or capitalized "Express" near backend/node context
    const explicit = /(?:^|[^A-Za-z0-9_])(express\.js|expressjs)(?=$|[^A-Za-z0-9_])/i.exec(text);
    if (explicit) return { matched: true, index: explicit.index, matchedTerm: explicit[1] };
    const wordRe = /(?:^|[^A-Za-z0-9_])(Express)(?=$|[^A-Za-z0-9_])/g;
    let wm: RegExpExecArray | null;
    while ((wm = wordRe.exec(text)) !== null) {
      const window = text.slice(Math.max(0, wm.index - 50), wm.index + 60).toLowerCase();
      if (
        /(node|api|backend|server|router|middleware|react|mongo|sql|fastify|skills|frameworks|stack)/.test(
          window
        )
      ) {
        return { matched: true, index: wm.index, matchedTerm: wm[1] };
      }
    }
    return { matched: false, index: -1, matchedTerm: '' };
  }

  if (canonicalName === 'SQL') {
    const sqlRegex = /(?:^|[^A-Za-z0-9_])(SQL|Structured Query Language|T-SQL|PL\/SQL)(?=$|[^A-Za-z0-9_])/gi;
    const m = sqlRegex.exec(text);
    if (m) return { matched: true, index: m.index, matchedTerm: m[1] };
    return { matched: false, index: -1, matchedTerm: '' };
  }

  if (canonicalName === 'Java') {
    const javaRegex = /(?:^|[^A-Za-z0-9_])(Java(?:\s+SE|\s+EE)?|JDK)(?=$|[^A-Za-z0-9_]|(?<!Java)Script)/gi;
    let m: RegExpExecArray | null;
    while ((m = javaRegex.exec(text)) !== null) {
      const following = text.slice(m.index, m.index + 12).toLowerCase();
      if (!following.startsWith('javascript')) {
        return { matched: true, index: m.index, matchedTerm: m[1] };
      }
    }
    return { matched: false, index: -1, matchedTerm: '' };
  }

  if (canonicalName === 'Git') {
    const gitRegex = /(?:^|[^A-Za-z0-9_])(Git|Version Control)(?=$|[^A-Za-z0-9_])/gi;
    let m: RegExpExecArray | null;
    while ((m = gitRegex.exec(text)) !== null) {
      const slice = text.slice(m.index, m.index + 10).toLowerCase();
      if (!slice.startsWith('github') && !slice.startsWith('gitlab')) {
        return { matched: true, index: m.index, matchedTerm: m[1] };
      }
    }
    return { matched: false, index: -1, matchedTerm: '' };
  }

  if (canonicalName === 'NLP') {
    const nlpRegex = /(?:^|[^A-Za-z0-9_])(NLP|Natural Language Processing|text mining|text classification)(?=$|[^A-Za-z0-9_])/gi;
    const m = nlpRegex.exec(text);
    if (m) return { matched: true, index: m.index, matchedTerm: m[1] };
    return { matched: false, index: -1, matchedTerm: '' };
  }

  // General boundary-safe matcher for remaining skills & aliases (longest alias first)
  const ordered = Array.from(new Set([canonicalName, ...aliases])).sort(
    (a, b) => b.length - a.length
  );

  for (const alias of ordered) {
    // Avoid matching ultra-short generic tokens without tech punctuation
    if (alias.toLowerCase() === 'ts' || alias.toLowerCase() === 'js' || alias.toLowerCase() === 'tf' || alias.toLowerCase() === 'ml') {
      const shortPattern = new RegExp(
        `(?:^|[\\s,|/;:(])(${escapeRegex(alias)})(?=[\\s,|/;:)\\n]|$)`,
        alias.toLowerCase() === 'ml' ? 'g' : 'gi'
      );
      if (alias.toLowerCase() === 'ml') {
        const mlRe = /(?:^|[\s,|/;:(])(ML)(?=[\s,|/;)\n]|$)/g;
        const m = mlRe.exec(text);
        if (m) return { matched: true, index: m.index, matchedTerm: m[1] };
      } else {
        const m = shortPattern.exec(text);
        if (m) return { matched: true, index: m.index, matchedTerm: m[1] };
      }
      continue;
    }

    const pattern = new RegExp(
      `(?:^|[^A-Za-z0-9_])(${escapeRegex(alias)})(?=$|[^A-Za-z0-9_])`,
      'i'
    );
    const m = pattern.exec(text);
    if (m) {
      return { matched: true, index: m.index, matchedTerm: m[1] };
    }
  }

  return { matched: false, index: -1, matchedTerm: '' };
}

export interface DetectedSkillMatch {
  entry: SkillEntry;
  evidenceLines: string[];
  firstIndex: number;
}

/**
 * Scans arbitrary text line-by-line and returns canonical skill entries along with exact
 * evidence lines quoted from the source document.
 */
export function detectSkillsWithEvidence(rawText: string): DetectedSkillMatch[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const results: DetectedSkillMatch[] = [];

  for (const entry of SKILL_DICTIONARY) {
    const overallMatch = matchesAliasInText(rawText, entry.name, entry.aliases);
    if (!overallMatch.matched) continue;

    const evidenceLines: string[] = [];
    for (const line of lines) {
      if (matchesAliasInText(line, entry.name, entry.aliases).matched) {
        evidenceLines.push(line);
        if (evidenceLines.length >= 2) break;
      }
    }

    results.push({
      entry,
      evidenceLines,
      firstIndex: overallMatch.index,
    });
  }

  return results.sort((a, b) => a.firstIndex - b.firstIndex);
}
