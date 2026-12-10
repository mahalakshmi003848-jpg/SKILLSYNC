import 'dotenv/config';
import crypto from 'crypto';
import express, { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import mammoth from 'mammoth';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { AuthRequest, requireAuth } from './src/middleware/auth.js';
import type {
  AnalyzedSkill,
  LearningResource,
  ProjectRecommendation,
  RoadmapItem,
  RoadmapPhaseKey,
  SkillAnalysisRecord,
} from './src/types/skillsync.js';

const __filename =
  typeof import.meta?.url === 'string' ? fileURLToPath(import.meta.url) : '';
const __dirname = __filename ? path.dirname(__filename) : process.cwd();

const PORT = 3000;

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '4mb' }));

// Reject overly large uploads early (5MB cap)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Resolve server-side Gemini API key safely (never exposed to browser)
function resolveGeminiApiKey(): string {
  const raw =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    '';
  const cleaned = raw.trim().replace(/^["']|["']$/g, '').trim();
  if (!cleaned || cleaned === 'MY_GEMINI_API_KEY') {
    return '';
  }
  return cleaned;
}

// Initialize Gemini client strictly on server-side with required User-Agent telemetry header
function getGeminiClient(): GoogleGenAI {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    throw Object.assign(
      new Error(
        'GEMINI_API_KEY is not configured on the server. Set GEMINI_API_KEY in your environment variables and redeploy, or use Demonstration Mode to explore sample analyses.'
      ),
      { statusCode: 503, code: 'MISSING_API_KEY' }
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatGeminiError(
  err: unknown,
  fallbackMessage: string
): { status: number; message: string; code?: string } {
  const rawStatus =
    (err as { statusCode?: number; status?: number })?.statusCode ||
    (err as { status?: number })?.status ||
    500;
  const rawCode = (err as { code?: string })?.code;
  const rawMessage = err instanceof Error ? err.message : fallbackMessage;
  const lower = rawMessage.toLowerCase();

  if (rawCode === 'MISSING_API_KEY') {
    return { status: 503, message: rawMessage, code: 'MISSING_API_KEY' };
  }
  if (
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('invalid api key')
  ) {
    return {
      status: 502,
      message:
        'Gemini rejected GEMINI_API_KEY (API_KEY_INVALID). Verify that the key in your server environment has no extra quotes/spaces and has no browser HTTP-referrer restriction, then redeploy.',
      code: 'API_KEY_INVALID',
    };
  }
  if (rawStatus === 403 || lower.includes('permission_denied')) {
    return {
      status: 502,
      message:
        'Gemini API access was denied for GEMINI_API_KEY. Verify Generative Language API access and key restrictions, then redeploy.',
      code: 'PERMISSION_DENIED',
    };
  }
  if (rawStatus === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return {
      status: 429,
      message: 'Gemini API quota or rate limit exceeded. Please wait a moment and try again.',
      code: 'RESOURCE_EXHAUSTED',
    };
  }
  if (rawStatus === 404 || lower.includes('not_found')) {
    return {
      status: 502,
      message:
        'The configured Gemini model could not be found for your API key. Verify model availability and try again.',
      code: 'MODEL_NOT_FOUND',
    };
  }

  return {
    status: rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500,
    message: rawMessage || fallbackMessage,
    ...(rawCode ? { code: rawCode } : {}),
  };
}

function canonicalUrlForSkill(skillName: string, fallbackPlatform: string): string {
  const s = skillName.toLowerCase();
  const skillDocs: Array<[RegExp, string]> = [
    [/typescript/, 'https://www.typescriptlang.org/docs/'],
    [/react/, 'https://react.dev/learn'],
    [/next\.?js/, 'https://nextjs.org/docs'],
    [/node\.?js|express/, 'https://nodejs.org/en/learn'],
    [/postgres/, 'https://www.postgresql.org/docs/'],
    [/mysql/, 'https://dev.mysql.com/doc/'],
    [/\bsql\b/, 'https://www.w3schools.com/sql/'],
    [/python/, 'https://docs.python.org/3/'],
    [/pytorch/, 'https://pytorch.org/tutorials/'],
    [/fastapi/, 'https://fastapi.tiangolo.com/tutorial/'],
    [/docker/, 'https://docs.docker.com/get-started/'],
    [/kubernetes|k8s/, 'https://kubernetes.io/docs/tutorials/'],
    [/graphql/, 'https://graphql.org/learn/'],
    [/redis/, 'https://redis.io/docs/latest/'],
    [/vitest/, 'https://vitest.dev/guide/'],
    [/jest/, 'https://jestjs.io/docs/getting-started'],
    [/playwright/, 'https://playwright.dev/docs/intro'],
    [/tailwind/, 'https://tailwindcss.com/docs'],
    [/ci\/cd|github actions/, 'https://docs.github.com/en/actions'],
    [/\bgit\b/, 'https://git-scm.com/doc'],
    [/javascript/, 'https://developer.mozilla.org/en-US/docs/Web/JavaScript'],
    [/accessibility|wcag/, 'https://developer.mozilla.org/en-US/docs/Web/Accessibility'],
    [/rest\s*api/, 'https://developer.mozilla.org/en-US/docs/Glossary/REST'],
    [/testing/, 'https://testing-library.com/docs/'],
    [/aws/, 'https://docs.aws.amazon.com/'],
    [/nlp|natural language|machine learning/, 'https://pytorch.org/tutorials/'],
  ];
  for (const [pattern, url] of skillDocs) {
    if (pattern.test(s)) return url;
  }

  const map: Record<string, string> = {
    freeCodeCamp: 'https://www.freecodecamp.org/learn',
    'MDN Web Docs': 'https://developer.mozilla.org/en-US/docs/Web',
    W3Schools: 'https://www.w3schools.com/',
    Coursera: 'https://www.coursera.org/',
    edX: 'https://www.edx.org/',
    GitHub: 'https://github.com/explore',
    'GitHub Learning Lab': 'https://skills.github.com/',
    'Official Docs': 'https://devdocs.io/',
  };
  return map[fallbackPlatform] || 'https://devdocs.io/';
}

function sanitizeHttpsUrl(url: unknown, fallbackPlatform: string, skillName = ''): string {
  if (typeof url === 'string') {
    try {
      const parsed = new URL(url.trim());
      const host = parsed.hostname.toLowerCase();
      const blocked =
        host === 'example.com' ||
        host.endsWith('.example.com') ||
        host === 'localhost' ||
        host === '127.0.0.1';
      if ((parsed.protocol === 'https:' || parsed.protocol === 'http:') && !blocked) {
        return parsed.toString();
      }
    } catch {
      // fall through to curated safe platform URL
    }
  }
  return canonicalUrlForSkill(skillName, fallbackPlatform);
}

function normalizePhase(rawPhase: unknown): RoadmapPhaseKey {
  const val = String(rawPhase || '').toLowerCase();
  if (val.includes('phase 4') || val.includes('readiness') || val.includes('interview')) {
    return 'Phase 4 – Job Readiness';
  }
  if (val.includes('phase 3') || val.includes('practical') || val.includes('project')) {
    return 'Phase 3 – Practical Application';
  }
  if (val.includes('phase 2') || val.includes('development')) {
    return 'Phase 2 – Skill Development';
  }
  return 'Phase 1 – Foundation';
}

const ALLOWED_PLATFORMS: LearningResource['platform'][] = [
  'freeCodeCamp',
  'MDN Web Docs',
  'W3Schools',
  'Coursera',
  'edX',
  'Official Docs',
  'GitHub',
  'GitHub Learning Lab',
];

const ALLOWED_RESOURCE_TYPES: LearningResource['resourceType'][] = [
  'Documentation',
  'Course',
  'Tutorial',
  'Video',
  'Interactive Guide',
  'Reference',
  'Repository',
];

const ALLOWED_DIFFICULTIES: LearningResource['difficulty'][] = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

function normalizeResourcesList(
  rawList: unknown[],
  skills: AnalyzedSkill[]
): LearningResource[] {
  const skillByName = new Map(skills.map((s) => [s.name.toLowerCase(), s]));
  const seen = new Set<string>();
  const out: LearningResource[] = [];

  for (let idx = 0; idx < rawList.length; idx++) {
    const r = (rawList[idx] || {}) as Record<string, unknown>;
    const skillName = String(r.skillName || '').trim();
    const title = String(r.title || '').trim();
    if (!skillName || !title) continue;

    const rawPlatform = String(r.platform || 'Official Docs') as LearningResource['platform'];
    const platform: LearningResource['platform'] = ALLOWED_PLATFORMS.includes(rawPlatform)
      ? rawPlatform
      : 'Official Docs';
    const rawType = String(r.resourceType || 'Documentation') as LearningResource['resourceType'];
    const resourceType: LearningResource['resourceType'] = ALLOWED_RESOURCE_TYPES.includes(rawType)
      ? rawType
      : 'Documentation';
    const rawDiff = String(r.difficulty || 'Intermediate') as LearningResource['difficulty'];
    const difficulty: LearningResource['difficulty'] = ALLOWED_DIFFICULTIES.includes(rawDiff)
      ? rawDiff
      : 'Intermediate';
    const url = sanitizeHttpsUrl(r.url, platform, skillName);

    const dedupeKey = `${skillName.toLowerCase()}::${title.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const matchedSkill = skillByName.get(skillName.toLowerCase());
    out.push({
      id: `res_${idx}_${crypto.randomBytes(3).toString('hex')}`,
      skillId: matchedSkill?.id,
      skillName,
      title,
      platform,
      resourceType,
      difficulty,
      estimatedTime: String(r.estimatedTime || '4-6 hours'),
      description: String(r.description || ''),
      reason: String(
        r.reason ||
          matchedSkill?.whyItMatters ||
          matchedSkill?.gapExplanation ||
          ''
      ),
      url,
    });
  }
  return out;
}

function normalizeProjectsList(
  rawList: unknown[],
  skills: AnalyzedSkill[]
): ProjectRecommendation[] {
  const seen = new Set<string>();
  const gapSkillNames = skills
    .filter((s) => s.status === 'missing' || s.status === 'partial')
    .map((s) => s.name);
  const out: ProjectRecommendation[] = [];

  for (let idx = 0; idx < rawList.length; idx++) {
    const p = (rawList[idx] || {}) as Record<string, unknown>;
    const title = String(p.title || '').trim();
    if (!title) continue;
    const dedupeKey = title.toLowerCase();
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const rawDiff = String(p.difficulty || 'Intermediate') as ProjectRecommendation['difficulty'];
    const difficulty: ProjectRecommendation['difficulty'] = ALLOWED_DIFFICULTIES.includes(rawDiff)
      ? rawDiff
      : 'Intermediate';
    const skillsCovered = Array.isArray(p.skillsCovered)
      ? p.skillsCovered.map(String).filter(Boolean)
      : [];
    const technologies = Array.isArray(p.technologies)
      ? p.technologies.map(String).filter(Boolean)
      : skillsCovered;
    const primarySkill = skillsCovered[0] || gapSkillNames[0] || '';

    out.push({
      id: `prj_${idx}_${crypto.randomBytes(3).toString('hex')}`,
      title,
      description: String(p.description || ''),
      skillsCovered,
      technologies,
      difficulty,
      estimatedDuration: String(p.estimatedDuration || '1-2 weeks'),
      whyRecommended: String(p.whyRecommended || p.expectedOutcome || ''),
      expectedOutcome: String(p.expectedOutcome || ''),
      milestones: Array.isArray(p.milestones) ? p.milestones.map(String).filter(Boolean) : [],
      resourceUrl: p.resourceUrl
        ? sanitizeHttpsUrl(p.resourceUrl, 'GitHub', primarySkill)
        : canonicalUrlForSkill(primarySkill, 'GitHub'),
    });
  }
  return out;
}

function syncRoadmapWithResources(
  roadmap: RoadmapItem[],
  resources: LearningResource[]
): RoadmapItem[] {
  if (!roadmap.length || !resources.length) return roadmap;
  const resBySkill = new Map<string, LearningResource>();
  for (const res of resources) {
    const k = res.skillName.toLowerCase();
    if (!resBySkill.has(k)) resBySkill.set(k, res);
  }
  return roadmap.map((item) => {
    const matched = resBySkill.get(item.skillName.toLowerCase());
    if (!matched) return item;
    return {
      ...item,
      resourceTitle: matched.title || item.resourceTitle,
      resourcePlatform: matched.platform || item.resourcePlatform,
      resourceUrl: matched.url || item.resourceUrl,
    };
  });
}

function parseGeminiJson<T = Record<string, unknown>>(rawText: string | undefined): T {
  const cleaned = (rawText ?? '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  if (!cleaned) {
    throw Object.assign(new Error('AI service returned an empty response. Please try again.'), {
      statusCode: 502,
    });
  }
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw Object.assign(
      new Error('AI service returned an invalid JSON response. Please try again.'),
      { statusCode: 502 }
    );
  }
}

// ============================================================================
// Health / AI Capability Status
// ============================================================================
app.get('/api/status', (_req: Request, res: Response) => {
  const aiConfigured = Boolean(resolveGeminiApiKey());
  res.json({ aiConfigured });
});

// ============================================================================
// Resume Upload & AI Extraction (Protected by Supabase JWT)
// ============================================================================
const resumeExtractionSchema = {
  type: Type.OBJECT,
  properties: {
    candidateName: { type: Type.STRING },
    rawTextPreview: {
      type: Type.STRING,
      description: 'Clean plain-text summary of key resume sections (max 1500 chars)',
    },
    technicalSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
    programmingLanguages: { type: Type.ARRAY, items: { type: Type.STRING } },
    frameworks: { type: Type.ARRAY, items: { type: Type.STRING } },
    toolsAndTechnologies: { type: Type.ARRAY, items: { type: Type.STRING } },
    softSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
    education: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          degree: { type: Type.STRING },
          institution: { type: Type.STRING },
          year: { type: Type.STRING },
          field: { type: Type.STRING },
        },
        required: ['degree', 'institution', 'year', 'field'],
      },
    },
    certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
    projects: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['title', 'description', 'technologies'],
      },
    },
    workExperience: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          role: { type: Type.STRING },
          company: { type: Type.STRING },
          duration: { type: Type.STRING },
          highlights: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['role', 'company', 'duration', 'highlights'],
      },
    },
  },
  required: [
    'candidateName',
    'rawTextPreview',
    'technicalSkills',
    'programmingLanguages',
    'frameworks',
    'toolsAndTechnologies',
    'softSkills',
    'education',
    'certifications',
    'projects',
    'workExperience',
  ],
};

app.post(
  '/api/resume/extract',
  requireAuth,
  (req: Request, res: Response, next: NextFunction) => {
    upload.single('file')(req, res, (err: unknown) => {
      if (err) {
        const message = err instanceof Error ? err.message : 'File upload failed.';
        res.status(400).json({ error: `Upload rejected: ${message}` });
        return;
      }
      next();
    });
  },
  async (req: AuthRequest, res: Response) => {
    try {
      const file = req.file;
      const pastedText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';

      if (!file && !pastedText) {
        res.status(400).json({ error: 'Please upload a PDF/DOCX resume or paste your resume text.' });
        return;
      }

      const ai = getGeminiClient();
      let fileName = 'pasted-resume.txt';
      let fileType = 'text/plain';
      let contents: unknown;

      const extractionPrompt = `You are a rigorous technical resume parser. Extract ONLY skills, experience, projects, certifications, and education explicitly evidenced in the provided resume. Do NOT invent, infer, or embellish qualifications that are not stated. Normalize common abbreviations (e.g., "JS" -> "JavaScript", "TS" -> "TypeScript", "Postgres" -> "PostgreSQL") while preserving exact project/experience details.`;

      if (file) {
        fileName = file.originalname;
        const ext = path.extname(file.originalname).toLowerCase();
        const isPdf = file.mimetype === 'application/pdf' || ext === '.pdf';
        const isDocx =
          file.mimetype ===
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
          ext === '.docx';
        const isTxt = file.mimetype === 'text/plain' || ext === '.txt';

        if (!isPdf && !isDocx && !isTxt) {
          res.status(400).json({
            error:
              'Unsupported file format. Please upload a PDF (.pdf), Word (.docx), or text (.txt) resume.',
          });
          return;
        }

        if (isPdf) {
          fileType = 'application/pdf';
          const header = file.buffer.subarray(0, 5).toString('ascii');
          if (header !== '%PDF-') {
            res
              .status(400)
              .json({ error: 'The uploaded file does not appear to be a valid PDF document.' });
            return;
          }
          contents = {
            parts: [
              {
                inlineData: {
                  mimeType: 'application/pdf',
                  data: file.buffer.toString('base64'),
                },
              },
              { text: extractionPrompt },
            ],
          };
        } else if (isDocx) {
          fileType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
          let docText = '';
          try {
            const result = await mammoth.extractRawText({ buffer: file.buffer });
            docText = result.value?.trim() || '';
          } catch {
            res.status(400).json({
              error:
                'Could not parse this DOCX file. Please ensure it is a valid, unencrypted Word (.docx) document.',
            });
            return;
          }
          if (!docText || docText.length < 20) {
            res.status(400).json({
              error:
                'Could not extract readable text from this DOCX file. Ensure it is not empty or password-protected.',
            });
            return;
          }
          contents = `${extractionPrompt}\n\nRESUME CONTENT:\n${docText.slice(0, 24000)}`;
        } else {
          fileType = 'text/plain';
          const rawTxt = file.buffer.toString('utf8').trim();
          if (rawTxt.length < 20) {
            res.status(400).json({ error: 'Resume text file is too short to analyze.' });
            return;
          }
          contents = `${extractionPrompt}\n\nRESUME CONTENT:\n${rawTxt.slice(0, 24000)}`;
        }
      } else {
        if (pastedText.length < 30) {
          res.status(400).json({ error: 'Please provide at least 30 characters of resume text.' });
          return;
        }
        contents = `${extractionPrompt}\n\nRESUME CONTENT:\n${pastedText.slice(0, 24000)}`;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: contents as Parameters<typeof ai.models.generateContent>[0]['contents'],
        config: {
          systemInstruction:
            'Extract structured career credentials accurately from resumes. Never fabricate skills or experience.',
          responseMimeType: 'application/json',
          responseSchema: resumeExtractionSchema,
        },
      });

      const parsed = parseGeminiJson<Record<string, unknown>>(response.text);
      res.json({
        extracted: {
          ...parsed,
          fileName,
          fileType,
          extractedAt: new Date().toISOString(),
        },
      });
    } catch (err: unknown) {
      const formatted = formatGeminiError(err, 'Failed to extract resume data.');
      res.status(formatted.status).json({
        error: formatted.message,
        ...(formatted.code ? { code: formatted.code } : {}),
      });
    }
  }
);

// ============================================================================
// Skill Gap Analysis Engine + Learning Roadmap Generation
// ============================================================================
const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    resolvedJobTitle: { type: Type.STRING },
    resolvedCompanyName: { type: Type.STRING },
    resolvedExperienceRequired: { type: Type.STRING },
    identifiableSkillsFound: { type: Type.BOOLEAN },
    uncalculableReason: { type: Type.STRING },
    skills: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          normalizedName: { type: Type.STRING },
          category: {
            type: Type.STRING,
            description: "One of: 'Language', 'Framework', 'Tool & Cloud', 'Core Concept', 'Soft Skill'",
          },
          importance: {
            type: Type.STRING,
            description: "One of: 'mandatory', 'preferred'",
          },
          status: {
            type: Type.STRING,
            description: "One of: 'matched', 'partial', 'missing'",
          },
          resumeEvidence: { type: Type.STRING },
          associatedContext: { type: Type.STRING },
          detectedProficiency: { type: Type.STRING },
          gapExplanation: { type: Type.STRING },
          improvementAction: { type: Type.STRING },
          whyItMatters: { type: Type.STRING },
          recommendedAcquisition: { type: Type.STRING },
        },
        required: [
          'name',
          'normalizedName',
          'category',
          'importance',
          'status',
          'resumeEvidence',
          'associatedContext',
          'detectedProficiency',
          'gapExplanation',
          'improvementAction',
          'whyItMatters',
          'recommendedAcquisition',
        ],
      },
    },
    insights: {
      type: Type.OBJECT,
      properties: {
        overallAssessment: { type: Type.STRING },
        strongestAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
        importantMissingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
        partiallyDemonstratedSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
        careerReadinessObservations: { type: Type.ARRAY, items: { type: Type.STRING } },
        suggestedNextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: [
        'overallAssessment',
        'strongestAreas',
        'importantMissingSkills',
        'partiallyDemonstratedSkills',
        'careerReadinessObservations',
        'suggestedNextSteps',
      ],
    },
    roadmap: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          phase: {
            type: Type.STRING,
            description:
              "Must be one of: 'Phase 1 – Foundation', 'Phase 2 – Skill Development', 'Phase 3 – Practical Application', 'Phase 4 – Job Readiness'",
          },
          title: { type: Type.STRING },
          skillName: { type: Type.STRING },
          description: { type: Type.STRING },
          difficulty: {
            type: Type.STRING,
            description: "One of: 'Beginner', 'Intermediate', 'Advanced'",
          },
          gapStatus: {
            type: Type.STRING,
            description: "One of: 'missing', 'partial', 'matched'",
          },
          priority: { type: Type.STRING, description: "One of: 'Critical', 'High', 'Medium'" },
          isMandatory: { type: Type.BOOLEAN },
          learningObjective: { type: Type.STRING },
          estimatedHours: { type: Type.INTEGER },
          practicalExercises: { type: Type.ARRAY, items: { type: Type.STRING } },
          projectMilestones: { type: Type.ARRAY, items: { type: Type.STRING } },
          dependencies: { type: Type.ARRAY, items: { type: Type.STRING } },
          resourceTitle: { type: Type.STRING },
          resourcePlatform: { type: Type.STRING },
          resourceUrl: { type: Type.STRING },
        },
        required: [
          'phase',
          'title',
          'skillName',
          'description',
          'difficulty',
          'gapStatus',
          'priority',
          'isMandatory',
          'learningObjective',
          'estimatedHours',
          'practicalExercises',
          'projectMilestones',
          'dependencies',
          'resourceTitle',
          'resourcePlatform',
          'resourceUrl',
        ],
      },
    },
    resources: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          skillName: { type: Type.STRING },
          title: { type: Type.STRING },
          platform: {
            type: Type.STRING,
            description:
              "One of: 'freeCodeCamp', 'MDN Web Docs', 'W3Schools', 'Coursera', 'edX', 'Official Docs', 'GitHub', 'GitHub Learning Lab'",
          },
          resourceType: {
            type: Type.STRING,
            description:
              "One of: 'Documentation', 'Course', 'Tutorial', 'Video', 'Interactive Guide', 'Reference', 'Repository'",
          },
          difficulty: {
            type: Type.STRING,
            description: "One of: 'Beginner', 'Intermediate', 'Advanced'",
          },
          estimatedTime: { type: Type.STRING },
          description: { type: Type.STRING },
          reason: { type: Type.STRING },
          url: { type: Type.STRING },
        },
        required: [
          'skillName',
          'title',
          'platform',
          'resourceType',
          'difficulty',
          'estimatedTime',
          'description',
          'reason',
          'url',
        ],
      },
    },
    projects: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          skillsCovered: { type: Type.ARRAY, items: { type: Type.STRING } },
          technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
          difficulty: {
            type: Type.STRING,
            description: "One of: 'Beginner', 'Intermediate', 'Advanced'",
          },
          estimatedDuration: { type: Type.STRING },
          whyRecommended: { type: Type.STRING },
          expectedOutcome: { type: Type.STRING },
          milestones: { type: Type.ARRAY, items: { type: Type.STRING } },
          resourceUrl: { type: Type.STRING },
        },
        required: [
          'title',
          'description',
          'skillsCovered',
          'technologies',
          'difficulty',
          'estimatedDuration',
          'whyRecommended',
          'expectedOutcome',
          'milestones',
          'resourceUrl',
        ],
      },
    },
  },
  required: [
    'resolvedJobTitle',
    'resolvedCompanyName',
    'resolvedExperienceRequired',
    'identifiableSkillsFound',
    'uncalculableReason',
    'skills',
    'insights',
    'roadmap',
    'resources',
    'projects',
  ],
};

app.post('/api/analysis/run', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { resumeData, jobInput, weights } = req.body ?? {};
    if (!resumeData || !jobInput) {
      res.status(400).json({ error: 'Both resume data and job requirements are required.' });
      return;
    }

    const mandatoryWeight = Number(weights?.mandatoryWeight) > 0 ? Number(weights.mandatoryWeight) : 2;
    const preferredWeight = Number(weights?.preferredWeight) > 0 ? Number(weights.preferredWeight) : 1;

    const ai = getGeminiClient();

    const prompt = `
Perform a rigorous, evidence-based career skill gap analysis comparing the candidate's resume against the target job requirements.

RULES:
1. Extract and normalize all distinct technical, architectural, tool, and professional skills from the job description AND any manually supplied mandatory/preferred skill lists.
2. If the job description and manual fields contain NO identifiable job skills (e.g. gibberish, empty, or purely unrelated text), set identifiableSkillsFound to false, explain why in uncalculableReason, and return an empty skills array. Do NOT invent skills or a score.
3. Evaluate each skill strictly against the resume evidence:
   - "matched": Resume demonstrates applied usage via projects, work experience, or certifications (not merely listed as a bare keyword without context, unless supported by experience).
   - "partial": Skill appears only as a bare keyword without depth/project context, OR candidate has a closely related technology (e.g. MySQL when PostgreSQL is required, or JavaScript when TypeScript is needed) that transfers partially.
   - "missing": No evidence in the resume.
4. For detectedProficiency: ONLY state a proficiency observation when directly evidenced in projects/experience (otherwise return empty string ""). Never fabricate verified expertise.
5. ROADMAP REQUIREMENT (CRITICAL):
   - If there are ANY "missing" or "partial" skills, you MUST generate a personalized, non-empty 4-phase learning roadmap covering every missing and partial skill, prioritized by job importance (mandatory before preferred), current proficiency, resume evidence, and skill dependencies.
   - Do NOT create beginner-level tasks for already "matched" skills.
   - Phase 1 – Foundation: Essential concepts, fundamentals, and beginner exercises for missing foundational skills.
   - Phase 2 – Skill Development: Structured tutorials, technical exercises, and intermediate challenges for missing/partial skills (especially partial skills needing deeper applied proof).
   - Phase 3 – Practical Application: Real build tasks and portfolio-ready project milestones applying the missing/partial skills.
   - Phase 4 – Job Readiness: Technical interview preparation, skill assessment exercises, and resume/portfolio proof updates tailored to the target role.
   - Never duplicate the same skill in the same phase. Provide realistic positive integer estimatedHours for each task.
   - ONLY if ALL skills are "matched" (zero missing and zero partial), return an empty roadmap array [].
6. RESOURCES REQUIREMENT (CRITICAL):
   - If there are ANY "missing" or "partial" skills, recommend 1–2 reliable learning resources for EVERY missing and partial skill (covering Official Docs, MDN Web Docs, freeCodeCamp, Coursera, edX, W3Schools, GitHub / GitHub Learning Lab) with description, reason, difficulty, estimatedTime, resourceType ('Documentation' | 'Course' | 'Tutorial' | 'Video'), and canonical official URLs. Never invent fake course titles or deep links.
   - If ALL skills are matched, still provide optional advanced learning & interview prep resources.
7. PORTFOLIO PROJECTS REQUIREMENT (CRITICAL):
   - Generate 2–3 high-signal portfolio project recommendations tailored to the target job role and the candidate's missing/partial skills (or advanced stretch projects if already matched).
   - Include technologies required, whyRecommended (explicitly naming the missing/partial skills it demonstrates), concrete implementation milestones, expectedOutcome, and a relevant GitHub or official docs resourceUrl.

CANDIDATE RESUME DATA:
${JSON.stringify(resumeData, null, 2)}

TARGET JOB INPUT:
${JSON.stringify(jobInput, null, 2)}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are a principal technical recruiter and engineering career architect. Be analytical, honest, evidence-driven, and structured.',
        responseMimeType: 'application/json',
        responseSchema: analysisSchema,
      },
    });

    const raw = parseGeminiJson<Record<string, any>>(response.text);
    const skills = Array.isArray(raw.skills) ? raw.skills : [];

    // Deterministic weighted score calculation
    let earnedWeight = 0;
    let totalWeight = 0;
    let mandatoryMatched = 0;
    let mandatoryPartial = 0;
    let mandatoryMissing = 0;
    let preferredMatched = 0;
    let preferredPartial = 0;
    let preferredMissing = 0;

    const normalizedSkills: AnalyzedSkill[] = skills.map((s: Record<string, unknown>, idx: number) => {
      const importance: AnalyzedSkill['importance'] =
        s.importance === 'preferred' ? 'preferred' : 'mandatory';
      const status: AnalyzedSkill['status'] =
        s.status === 'matched' || s.status === 'partial' || s.status === 'missing'
          ? s.status
          : 'missing';
      const weight = importance === 'mandatory' ? mandatoryWeight : preferredWeight;
      totalWeight += weight;

      if (status === 'matched') {
        earnedWeight += weight;
        if (importance === 'mandatory') mandatoryMatched += 1;
        else preferredMatched += 1;
      } else if (status === 'partial') {
        earnedWeight += weight * 0.5;
        if (importance === 'mandatory') mandatoryPartial += 1;
        else preferredPartial += 1;
      } else {
        if (importance === 'mandatory') mandatoryMissing += 1;
        else preferredMissing += 1;
      }

      const validCategories: AnalyzedSkill['category'][] = [
        'Language',
        'Framework',
        'Tool & Cloud',
        'Core Concept',
        'Soft Skill',
      ];
      const rawCategory = String(s.category) as AnalyzedSkill['category'];
      const category: AnalyzedSkill['category'] = validCategories.includes(rawCategory)
        ? rawCategory
        : 'Core Concept';

      return {
        id: `sk_${idx}_${crypto.randomBytes(3).toString('hex')}`,
        name: String(s.name || 'Skill'),
        normalizedName: String(s.normalizedName || s.name || 'Skill'),
        category,
        importance,
        status,
        resumeEvidence: String(s.resumeEvidence || 'No direct evidence found in uploaded resume.'),
        associatedContext: String(s.associatedContext || ''),
        detectedProficiency: s.detectedProficiency ? String(s.detectedProficiency) : null,
        gapExplanation: String(s.gapExplanation || ''),
        improvementAction: String(s.improvementAction || ''),
        whyItMatters: String(s.whyItMatters || ''),
        recommendedAcquisition: String(s.recommendedAcquisition || ''),
      };
    });

    const calculable =
      Boolean(raw.identifiableSkillsFound) && normalizedSkills.length > 0 && totalWeight > 0;
    const matchScore = calculable ? Math.round((earnedWeight / totalWeight) * 100) : null;

    const validPriorities: RoadmapItem['priority'][] = ['Critical', 'High', 'Medium'];
    const allowedDifficulties: LearningResource['difficulty'][] = [
      'Beginner',
      'Intermediate',
      'Advanced',
    ];

    const normalizeRoadmapItems = (rawItems: unknown[]): RoadmapItem[] => {
      const seen = new Set<string>();
      const matchedLower = new Set(
        normalizedSkills
          .filter((s) => s.status === 'matched')
          .map((s) => s.name.toLowerCase())
      );
      const skillLookup = new Map(
        normalizedSkills.map((s) => [s.name.toLowerCase(), s])
      );

      const items: RoadmapItem[] = [];
      for (let idx = 0; idx < rawItems.length; idx++) {
        const item = (rawItems[idx] || {}) as Record<string, unknown>;
        const skillName = String(item.skillName || 'Core Skill').trim();
        const phase = normalizePhase(item.phase);
        const dedupeKey = `${phase}::${skillName.toLowerCase()}`;
        if (seen.has(dedupeKey)) continue;

        const matchedSkill = skillLookup.get(skillName.toLowerCase());
        const rawDiff = String(item.difficulty) as LearningResource['difficulty'];
        const inferredDifficulty: LearningResource['difficulty'] = allowedDifficulties.includes(
          rawDiff
        )
          ? rawDiff
          : phase === 'Phase 1 – Foundation'
            ? 'Beginner'
            : phase === 'Phase 4 – Job Readiness'
              ? 'Advanced'
              : 'Intermediate';

        // Skip unnecessary beginner-level tasks for already matched skills
        if (
          matchedLower.has(skillName.toLowerCase()) &&
          (phase === 'Phase 1 – Foundation' || inferredDifficulty === 'Beginner')
        ) {
          continue;
        }

        seen.add(dedupeKey);
        const platform = String(item.resourcePlatform || 'Official Docs');
        const rawPriority = String(item.priority) as RoadmapItem['priority'];
        const rawGap = String(item.gapStatus || matchedSkill?.status || 'missing');
        const gapStatus: RoadmapItem['gapStatus'] =
          rawGap === 'matched' || rawGap === 'partial' || rawGap === 'missing'
            ? rawGap
            : 'missing';

        const hoursNum = Number(item.estimatedHours);
        const estimatedHours =
          Number.isFinite(hoursNum) && hoursNum > 0 ? Math.round(hoursNum) : 6;

        items.push({
          id: `rm_${idx}_${crypto.randomBytes(3).toString('hex')}`,
          phase,
          title: String(
            item.title ||
              (phase === 'Phase 1 – Foundation'
                ? `${skillName} Fundamentals & Core Concepts`
                : phase === 'Phase 2 – Skill Development'
                  ? `Applied ${skillName} Skill Drills`
                  : phase === 'Phase 3 – Practical Application'
                    ? `${skillName} Practical Project Build`
                    : `${skillName} Interview & Portfolio Readiness`)
          ),
          skillName,
          description: String(
            item.description ||
              matchedSkill?.gapExplanation ||
              matchedSkill?.whyItMatters ||
              ''
          ),
          difficulty: inferredDifficulty,
          gapStatus,
          priority: validPriorities.includes(rawPriority)
            ? rawPriority
            : matchedSkill?.importance === 'mandatory'
              ? 'High'
              : 'Medium',
          isMandatory:
            typeof item.isMandatory === 'boolean'
              ? item.isMandatory
              : matchedSkill?.importance === 'mandatory',
          learningObjective: String(
            item.learningObjective ||
              matchedSkill?.improvementAction ||
              matchedSkill?.recommendedAcquisition ||
              ''
          ),
          estimatedHours,
          practicalExercises: Array.isArray(item.practicalExercises)
            ? item.practicalExercises.map(String).filter(Boolean)
            : [],
          projectMilestones: Array.isArray(item.projectMilestones)
            ? item.projectMilestones.map(String).filter(Boolean)
            : [],
          dependencies: Array.isArray(item.dependencies)
            ? item.dependencies.map(String).filter(Boolean)
            : [],
          resourceTitle: String(item.resourceTitle || `${skillName} Guide`),
          resourcePlatform: platform,
          resourceUrl: sanitizeHttpsUrl(item.resourceUrl, platform, skillName),
          completed: false,
        });
      }
      return items;
    };

    const gapSkills = normalizedSkills.filter(
      (s) => s.status === 'missing' || s.status === 'partial'
    );
    let roadmap: RoadmapItem[] = normalizeRoadmapItems(
      Array.isArray(raw.roadmap) ? raw.roadmap : []
    );

    // If skill gaps exist but Gemini returned an empty roadmap on pass 1, run a focused roadmap pass
    if (calculable && gapSkills.length > 0 && roadmap.length === 0) {
      const focusedRoadmapPrompt = `
Generate a personalized 4-phase learning roadmap for this candidate based strictly on their analyzed skill gaps.

TARGET ROLE: ${String(jobInput.jobTitle || raw.resolvedJobTitle || 'Target Role')}
CANDIDATE RESUME SUMMARY:
${JSON.stringify(resumeData, null, 2)}

MISSING & PARTIAL SKILLS (MUST ALL BE ADDRESSED):
${JSON.stringify(gapSkills, null, 2)}

RULES:
- Cover every missing and partial skill above, ordered by mandatory importance, proficiency, and dependencies.
- Do NOT create beginner tasks for skills not listed as missing/partial.
- Include tasks across all 4 phases:
  1. "Phase 1 – Foundation": Fundamentals & beginner exercises for missing foundational skills.
  2. "Phase 2 – Skill Development": Structured tutorials & intermediate challenges for missing/partial skills.
  3. "Phase 3 – Practical Application": Build practical projects applying the gap skills with concrete projectMilestones.
  4. "Phase 4 – Job Readiness": Technical interview prep, assessments, and resume/portfolio proof updates.
- Never duplicate the same skill in the same phase. Use valid canonical documentation URLs.
`;
      const retryResp = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: focusedRoadmapPrompt,
        config: {
          systemInstruction:
            'You are a principal technical career architect. Output only valid JSON matching the schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              roadmap: analysisSchema.properties.roadmap,
            },
            required: ['roadmap'],
          },
        },
      });
      const retryParsed = parseGeminiJson<{ roadmap?: unknown[] }>(retryResp.text);
      roadmap = normalizeRoadmapItems(
        Array.isArray(retryParsed.roadmap) ? retryParsed.roadmap : []
      );
    }

    let resources: LearningResource[] = normalizeResourcesList(
      Array.isArray(raw.resources) ? raw.resources : [],
      normalizedSkills
    );
    let projects: ProjectRecommendation[] = normalizeProjectsList(
      Array.isArray(raw.projects) ? raw.projects : [],
      normalizedSkills
    );

    // If resources or projects came back empty for a calculable analysis, run a focused recommendations pass
    if (calculable && (resources.length === 0 || projects.length === 0)) {
      const targetRole = String(jobInput.jobTitle || raw.resolvedJobTitle || 'Target Role');
      const focusSkills = gapSkills.length > 0 ? gapSkills : normalizedSkills;
      const recPrompt = `
Generate personalized learning resources and portfolio project recommendations for this candidate.

TARGET ROLE: ${targetRole}
CANDIDATE RESUME DATA:
${JSON.stringify(resumeData, null, 2)}

ANALYZED SKILLS (${gapSkills.length > 0 ? 'FOCUS ON MISSING & PARTIAL GAPS' : 'ALL MATCHED - PROVIDE ADVANCED DEPTH & PORTFOLIO ENHANCEMENT'}):
${JSON.stringify(focusSkills, null, 2)}

RULES:
1. Recommend at least 1-2 reliable resources per missing/partial skill (using Official Docs, MDN Web Docs, freeCodeCamp, Coursera, edX, W3Schools, GitHub, GitHub Learning Lab) with real canonical URLs, short description, reason, difficulty, estimatedTime, and resourceType ('Documentation' | 'Course' | 'Tutorial' | 'Video'). Never fabricate deep links.
2. Recommend 2-3 concrete portfolio projects tailored to ${targetRole} that demonstrate the candidate's missing/partial skills (or advanced enhancement if matched), including technologies, whyRecommended, milestones, expectedOutcome, and resourceUrl.
`;
      const recResp = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: recPrompt,
        config: {
          systemInstruction:
            'You are a principal technical career architect. Output only valid JSON with real canonical learning resources and tailored portfolio projects.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              resources: analysisSchema.properties.resources,
              projects: analysisSchema.properties.projects,
            },
            required: ['resources', 'projects'],
          },
        },
      });
      const recParsed = parseGeminiJson<{ resources?: unknown[]; projects?: unknown[] }>(
        recResp.text
      );
      if (resources.length === 0) {
        resources = normalizeResourcesList(
          Array.isArray(recParsed.resources) ? recParsed.resources : [],
          normalizedSkills
        );
      }
      if (projects.length === 0) {
        projects = normalizeProjectsList(
          Array.isArray(recParsed.projects) ? recParsed.projects : [],
          normalizedSkills
        );
      }
    }

    roadmap = syncRoadmapWithResources(roadmap, resources);

    const totalExtractedSkills =
      (resumeData.technicalSkills?.length || 0) +
      (resumeData.programmingLanguages?.length || 0) +
      (resumeData.frameworks?.length || 0) +
      (resumeData.toolsAndTechnologies?.length || 0);

    const record: SkillAnalysisRecord = {
      id: `anl_${crypto.randomUUID().slice(0, 12)}`,
      createdAt: new Date().toISOString(),
      jobTitle: String(jobInput.jobTitle || raw.resolvedJobTitle || 'Target Role'),
      companyName: String(jobInput.companyName || raw.resolvedCompanyName || ''),
      experienceRequired: String(
        jobInput.experienceRequired || raw.resolvedExperienceRequired || ''
      ),
      isDemoSample: false,
      resumeSummary: {
        fileName: String(resumeData.fileName || 'resume'),
        candidateName: String(resumeData.candidateName || 'Candidate'),
        totalExtractedSkills,
      },
      resumeSnapshot: resumeData,
      jobInput,
      scoring: {
        calculable,
        uncalculableReason: calculable
          ? undefined
          : String(
              raw.uncalculableReason ||
                'No identifiable technical or professional skills were detected in the job description.'
            ),
        matchScore,
        mandatoryWeight,
        preferredWeight,
        earnedWeight,
        totalWeight,
        mandatoryMatched,
        mandatoryPartial,
        mandatoryMissing,
        preferredMatched,
        preferredPartial,
        preferredMissing,
      },
      skills: normalizedSkills,
      insights: {
        overallAssessment: String(raw.insights?.overallAssessment || ''),
        strongestAreas: Array.isArray(raw.insights?.strongestAreas)
          ? raw.insights.strongestAreas.map(String)
          : [],
        importantMissingSkills: Array.isArray(raw.insights?.importantMissingSkills)
          ? raw.insights.importantMissingSkills.map(String)
          : [],
        partiallyDemonstratedSkills: Array.isArray(raw.insights?.partiallyDemonstratedSkills)
          ? raw.insights.partiallyDemonstratedSkills.map(String)
          : [],
        careerReadinessObservations: Array.isArray(raw.insights?.careerReadinessObservations)
          ? raw.insights.careerReadinessObservations.map(String)
          : [],
        suggestedNextSteps: Array.isArray(raw.insights?.suggestedNextSteps)
          ? raw.insights.suggestedNextSteps.map(String)
          : [],
      },
      roadmap,
      resources,
      projects,
    };

    res.json({ analysis: record });
  } catch (err: unknown) {
    const formatted = formatGeminiError(err, 'Failed to run skill gap analysis.');
    res.status(formatted.status).json({
      error: formatted.message,
      ...(formatted.code ? { code: formatted.code } : {}),
    });
  }
});

// ============================================================================
// Dedicated Roadmap Generation / Retry Endpoint (Protected by Supabase JWT)
// ============================================================================
app.post('/api/analysis/roadmap', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { jobTitle, resumeSnapshot, skills, projects } = req.body ?? {};
    if (!Array.isArray(skills) || skills.length === 0) {
      res.status(400).json({ error: 'Analyzed skills are required to generate a roadmap.' });
      return;
    }

    const typedSkills = skills as AnalyzedSkill[];
    const gapSkills = typedSkills.filter(
      (s) => s.status === 'missing' || s.status === 'partial'
    );
    if (gapSkills.length === 0) {
      res.json({ roadmap: [] });
      return;
    }

    const ai = getGeminiClient();
    const prompt = `
Generate a personalized 4-phase learning roadmap for this candidate based strictly on their analyzed skill gaps.

TARGET ROLE: ${String(jobTitle || 'Target Role')}
CANDIDATE RESUME SNAPSHOT:
${JSON.stringify(resumeSnapshot ?? {}, null, 2)}

MISSING & PARTIAL SKILLS:
${JSON.stringify(gapSkills, null, 2)}

RECOMMENDED PROJECTS FOR CONTEXT:
${JSON.stringify(Array.isArray(projects) ? projects : [], null, 2)}

RULES:
1. Cover every missing and partial skill above, ordered by mandatory importance, proficiency gap, resume evidence, and dependencies.
2. Do NOT generate beginner-level tasks for already matched skills.
3. Organize into the 4 phases:
   - "Phase 1 – Foundation": Learn essential concepts, understand fundamentals, complete beginner exercises (missing foundational skills).
   - "Phase 2 – Skill Development": Follow structured tutorials, practice technical exercises, complete intermediate challenges (missing & partial skills).
   - "Phase 3 – Practical Application": Build practical projects using the missing/partial skills with concrete projectMilestones and portfolio outcomes.
   - "Phase 4 – Job Readiness": Technical interview preparation, skill assessment exercises, and resume/portfolio updates.
4. Provide title, skillName, description, difficulty, gapStatus, priority, isMandatory, learningObjective, positive integer estimatedHours, practicalExercises, projectMilestones, dependencies, resourceTitle, resourcePlatform, and real canonical documentation resourceUrl.
5. Never duplicate the same skill in the same phase.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are a principal technical career architect. Generate an actionable, honest 4-phase learning roadmap strictly grounded in the provided skill gaps.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            roadmap: analysisSchema.properties.roadmap,
          },
          required: ['roadmap'],
        },
      },
    });

    const parsed = parseGeminiJson<{ roadmap?: unknown[] }>(response.text);
    const rawItems = Array.isArray(parsed.roadmap) ? parsed.roadmap : [];
    const validPriorities: RoadmapItem['priority'][] = ['Critical', 'High', 'Medium'];
    const validDiffs: NonNullable<RoadmapItem['difficulty']>[] = [
      'Beginner',
      'Intermediate',
      'Advanced',
    ];
    const matchedLower = new Set(
      typedSkills.filter((s) => s.status === 'matched').map((s) => s.name.toLowerCase())
    );
    const skillLookup = new Map(typedSkills.map((s) => [s.name.toLowerCase(), s]));
    const seen = new Set<string>();
    const roadmap: RoadmapItem[] = [];

    for (let idx = 0; idx < rawItems.length; idx++) {
      const item = (rawItems[idx] || {}) as Record<string, unknown>;
      const skillName = String(item.skillName || 'Core Skill').trim();
      const phase = normalizePhase(item.phase);
      const dedupeKey = `${phase}::${skillName.toLowerCase()}`;
      if (seen.has(dedupeKey)) continue;

      const matchedSkill = skillLookup.get(skillName.toLowerCase());
      const rawDiff = String(item.difficulty) as NonNullable<RoadmapItem['difficulty']>;
      const difficulty = validDiffs.includes(rawDiff)
        ? rawDiff
        : phase === 'Phase 1 – Foundation'
          ? 'Beginner'
          : phase === 'Phase 4 – Job Readiness'
            ? 'Advanced'
            : 'Intermediate';

      if (
        matchedLower.has(skillName.toLowerCase()) &&
        (phase === 'Phase 1 – Foundation' || difficulty === 'Beginner')
      ) {
        continue;
      }

      seen.add(dedupeKey);
      const platform = String(item.resourcePlatform || 'Official Docs');
      const rawPriority = String(item.priority) as RoadmapItem['priority'];
      const rawGap = String(item.gapStatus || matchedSkill?.status || 'missing');
      const gapStatus: RoadmapItem['gapStatus'] =
        rawGap === 'matched' || rawGap === 'partial' || rawGap === 'missing'
          ? rawGap
          : 'missing';
      const hoursNum = Number(item.estimatedHours);
      const estimatedHours =
        Number.isFinite(hoursNum) && hoursNum > 0 ? Math.round(hoursNum) : 6;

      roadmap.push({
        id: `rm_${idx}_${crypto.randomBytes(3).toString('hex')}`,
        phase,
        title: String(
          item.title ||
            (phase === 'Phase 1 – Foundation'
              ? `${skillName} Fundamentals & Core Concepts`
              : phase === 'Phase 2 – Skill Development'
                ? `Applied ${skillName} Skill Drills`
                : phase === 'Phase 3 – Practical Application'
                  ? `${skillName} Practical Project Build`
                  : `${skillName} Interview & Portfolio Readiness`)
        ),
        skillName,
        description: String(
          item.description ||
            matchedSkill?.gapExplanation ||
            matchedSkill?.whyItMatters ||
            ''
        ),
        difficulty,
        gapStatus,
        priority: validPriorities.includes(rawPriority)
          ? rawPriority
          : matchedSkill?.importance === 'mandatory'
            ? 'High'
            : 'Medium',
        isMandatory:
          typeof item.isMandatory === 'boolean'
            ? item.isMandatory
            : matchedSkill?.importance === 'mandatory',
        learningObjective: String(
          item.learningObjective ||
            matchedSkill?.improvementAction ||
            matchedSkill?.recommendedAcquisition ||
            ''
        ),
        estimatedHours,
        practicalExercises: Array.isArray(item.practicalExercises)
          ? item.practicalExercises.map(String).filter(Boolean)
          : [],
        projectMilestones: Array.isArray(item.projectMilestones)
          ? item.projectMilestones.map(String).filter(Boolean)
          : [],
        dependencies: Array.isArray(item.dependencies)
          ? item.dependencies.map(String).filter(Boolean)
          : [],
        resourceTitle: String(item.resourceTitle || `${skillName} Guide`),
        resourcePlatform: platform,
        resourceUrl: sanitizeHttpsUrl(item.resourceUrl, platform, skillName),
        completed: false,
      });
    }

    if (roadmap.length === 0) {
      res.status(502).json({
        error: 'Could not generate roadmap modules for the identified skill gaps. Please retry.',
      });
      return;
    }

    res.json({ roadmap });
  } catch (err: unknown) {
    const formatted = formatGeminiError(err, 'Failed to generate learning roadmap.');
    res.status(formatted.status).json({
      error: formatted.message,
      ...(formatted.code ? { code: formatted.code } : {}),
    });
  }
});

// ============================================================================
// Dedicated Recommendations & Portfolio Projects Endpoint (Protected by Supabase JWT)
// ============================================================================
app.post('/api/analysis/recommendations', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { jobTitle, resumeSnapshot, skills } = req.body ?? {};
    if (!Array.isArray(skills) || skills.length === 0) {
      res.status(400).json({
        error: 'Analyzed skills are required to generate learning resources and project recommendations.',
      });
      return;
    }

    const typedSkills = skills as AnalyzedSkill[];
    const gapSkills = typedSkills.filter(
      (s) => s.status === 'missing' || s.status === 'partial'
    );
    const targetRole = String(jobTitle || 'Target Role');
    const focusSkills = gapSkills.length > 0 ? gapSkills : typedSkills;

    const ai = getGeminiClient();
    const prompt = `
Generate personalized learning resources and portfolio project recommendations based strictly on the analyzed skills below.

TARGET ROLE: ${targetRole}
CANDIDATE RESUME SNAPSHOT:
${JSON.stringify(resumeSnapshot ?? {}, null, 2)}

${
  gapSkills.length > 0
    ? 'MISSING & PARTIAL SKILLS TO ADDRESS (PRIORITIZE MANDATORY GAPS FIRST):'
    : 'ALL IDENTIFIED SKILLS MATCHED — PROVIDE OPTIONAL ADVANCED LEARNING RESOURCES, INTERVIEW PREP, AND PORTFOLIO ENHANCEMENT PROJECTS:'
}
${JSON.stringify(focusSkills, null, 2)}

RULES:
1. For every missing or partially matched skill (or top matched skills if aligned), recommend 1–2 reliable learning resources from Official Docs, freeCodeCamp, MDN Web Docs, Coursera, edX, W3Schools, GitHub, or GitHub Learning Lab.
2. Each resource must include title, skillName, platform, resourceType ('Documentation' | 'Course' | 'Tutorial' | 'Video' | 'Interactive Guide' | 'Reference' | 'Repository'), difficulty ('Beginner' | 'Intermediate' | 'Advanced'), estimatedTime, description, reason, and a real canonical URL (never fabricate deep links).
3. Recommend 2–4 portfolio project recommendations tailored to ${targetRole} that help demonstrate the candidate's missing/partial skills (or advanced portfolio enhancement if aligned). Include title, description, skillsCovered, technologies, difficulty, estimatedDuration, whyRecommended, expectedOutcome, concrete implementation milestones, and resourceUrl.
4. Never return duplicate resources or duplicate projects.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are a principal technical career architect. Output only valid JSON containing verified canonical learning resources and tailored portfolio projects.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            resources: analysisSchema.properties.resources,
            projects: analysisSchema.properties.projects,
          },
          required: ['resources', 'projects'],
        },
      },
    });

    const parsed = parseGeminiJson<{ resources?: unknown[]; projects?: unknown[] }>(response.text);
    const resources = normalizeResourcesList(
      Array.isArray(parsed.resources) ? parsed.resources : [],
      typedSkills
    );
    const projects = normalizeProjectsList(
      Array.isArray(parsed.projects) ? parsed.projects : [],
      typedSkills
    );

    if (resources.length === 0 && projects.length === 0) {
      res.status(502).json({
        error: 'Could not generate resources or project recommendations. Please retry.',
      });
      return;
    }

    res.json({ resources, projects });
  } catch (err: unknown) {
    const formatted = formatGeminiError(err, 'Failed to generate recommendations.');
    res.status(formatted.status).json({
      error: formatted.message,
      ...(formatted.code ? { code: formatted.code } : {}),
    });
  }
});

// Ensure unmatched /api/* requests never fall through to SPA HTML fallback
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Ensure Express middleware errors on /api/* (e.g., payload limits, malformed JSON) always return JSON
app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  if (req.path.startsWith('/api')) {
    const status =
      (err as { statusCode?: number; status?: number })?.statusCode ||
      (err as { status?: number })?.status ||
      500;
    const message = err instanceof Error ? err.message : 'Unexpected server error.';
    res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
    return;
  }
  next(err);
});

// ============================================================================
// Vite / Static Frontend Serving
// ============================================================================
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SkillSync AI server running on http://0.0.0.0:${PORT}`);
  });
}

const isServerlessRuntime = Boolean(
  process.env.VERCEL ||
    process.env.VERCEL_ENV ||
    process.env.AWS_LAMBDA_FUNCTION_NAME
);

if (!isServerlessRuntime) {
  startServer();
}

export { app };
export default app;
