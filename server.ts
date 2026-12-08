import 'dotenv/config';
import crypto from 'crypto';
import express, { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import mammoth from 'mammoth';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const AUTH_SECRET = process.env.AUTH_SECRET || crypto.randomBytes(32).toString('hex');

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '4mb' }));

// Reject overly large uploads early (5MB cap)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Initialize Gemini client strictly on server-side with required User-Agent telemetry header
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    throw Object.assign(
      new Error(
        'GEMINI_API_KEY is not configured. Add your Gemini API key in Settings > Secrets or use Demonstration Mode to explore sample analyses.'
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

// ============================================================================
// Server-Side Auth Store (scrypt password hashing + HMAC Bearer tokens)
// ============================================================================
interface StoredUser {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
}

interface ResetTokenRecord {
  code: string;
  expiresAt: number;
}

const usersByEmail = new Map<string, StoredUser>();
const resetCodesByEmail = new Map<string, ResetTokenRecord>();
const revokedTokens = new Set<string>();

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, usedSalt, 64).toString('hex');
  return { hash: derived, salt: usedSalt };
}

function verifyPassword(password: string, storedHash: string, salt: string): boolean {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(storedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

interface SessionPayload {
  sub: string;
  email: string;
  fullName: string;
  isDemo?: boolean;
  exp: number;
  jti: string;
}

function signToken(payload: Omit<SessionPayload, 'exp' | 'jti'>): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    jti: crypto.randomBytes(12).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): SessionPayload | null {
  if (!token || revokedTokens.has(token)) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', AUTH_SECRET).update(encoded).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

interface AuthedRequest extends Request {
  authUser?: SessionPayload;
  rawToken?: string;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in to continue.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const verified = verifyToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.authUser = verified;
  req.rawToken = token;
  next();
}

function isValidEmail(email: unknown): email is string {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && email.length <= 160;
}

function sanitizeHttpsUrl(url: unknown, fallbackPlatform: string): string {
  if (typeof url === 'string') {
    try {
      const parsed = new URL(url.trim());
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.toString();
      }
    } catch {
      // fall through to curated safe platform URL
    }
  }
  const map: Record<string, string> = {
    freeCodeCamp: 'https://www.freecodecamp.org/learn',
    'MDN Web Docs': 'https://developer.mozilla.org/en-US/docs/Web',
    W3Schools: 'https://www.w3schools.com/',
    Coursera: 'https://www.coursera.org/',
    edX: 'https://www.edx.org/',
    GitHub: 'https://github.com/explore',
    'Official Docs': 'https://devdocs.io/',
  };
  return map[fallbackPlatform] || 'https://devdocs.io/';
}

// Auth Endpoints
app.post('/api/auth/register', (req: Request, res: Response) => {
  const { email, password, fullName } = req.body ?? {};
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
    return;
  }
  if (typeof fullName !== 'string' || fullName.trim().length < 2 || fullName.trim().length > 100) {
    res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (usersByEmail.has(normalizedEmail)) {
    res.status(409).json({ error: 'An account with this email already exists. Please sign in instead.' });
    return;
  }

  const { hash, salt } = hashPassword(password);
  const user: StoredUser = {
    id: `usr_${crypto.randomUUID().slice(0, 12)}`,
    email: normalizedEmail,
    fullName: fullName.trim(),
    passwordHash: hash,
    salt,
    createdAt: new Date().toISOString(),
  };
  usersByEmail.set(normalizedEmail, user);

  const token = signToken({ sub: user.id, email: user.email, fullName: user.fullName });
  res.status(201).json({
    token,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      createdAt: user.createdAt,
    },
  });
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  const { email, password } = req.body ?? {};
  if (!isValidEmail(email) || typeof password !== 'string' || !password) {
    res.status(400).json({ error: 'Valid email and password are required.' });
    return;
  }
  const normalizedEmail = email.trim().toLowerCase();
  const user = usersByEmail.get(normalizedEmail);
  if (!user || !verifyPassword(password, user.passwordHash, user.salt)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }
  const token = signToken({ sub: user.id, email: user.email, fullName: user.fullName });
  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      createdAt: user.createdAt,
    },
  });
});

app.post('/api/auth/demo', (_req: Request, res: Response) => {
  const demoId = 'usr_demo_workspace';
  const demoEmail = 'maya.lin@skillsync.demo';
  const demoName = 'Maya Lin';
  const token = signToken({ sub: demoId, email: demoEmail, fullName: demoName, isDemo: true });
  res.json({
    token,
    user: {
      id: demoId,
      email: demoEmail,
      fullName: demoName,
      isDemo: true,
      createdAt: new Date().toISOString(),
    },
  });
});

app.post('/api/auth/request-reset', (req: Request, res: Response) => {
  const { email } = req.body ?? {};
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }
  const normalizedEmail = email.trim().toLowerCase();
  const user = usersByEmail.get(normalizedEmail);
  if (!user) {
    res.status(404).json({ error: 'No account found with that email address in this session.' });
    return;
  }
  const code = String(crypto.randomInt(100000, 999999));
  resetCodesByEmail.set(normalizedEmail, {
    code,
    expiresAt: Date.now() + 10 * 60 * 1000,
  });
  res.json({
    message: 'Verification code generated. Enter the 6-digit code below to set a new password.',
    previewVerificationCode: code,
  });
});

app.post('/api/auth/confirm-reset', (req: Request, res: Response) => {
  const { email, code, newPassword } = req.body ?? {};
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Valid email is required.' });
    return;
  }
  if (typeof code !== 'string' || code.trim().length !== 6) {
    res.status(400).json({ error: 'Enter the 6-digit verification code.' });
    return;
  }
  if (typeof newPassword !== 'string' || newPassword.length < 8 || newPassword.length > 128) {
    res.status(400).json({ error: 'New password must be 8–128 characters.' });
    return;
  }
  const normalizedEmail = email.trim().toLowerCase();
  const record = resetCodesByEmail.get(normalizedEmail);
  const user = usersByEmail.get(normalizedEmail);
  if (!record || !user || record.expiresAt < Date.now() || record.code !== code.trim()) {
    res.status(400).json({ error: 'Invalid or expired verification code.' });
    return;
  }
  const { hash, salt } = hashPassword(newPassword);
  user.passwordHash = hash;
  user.salt = salt;
  resetCodesByEmail.delete(normalizedEmail);
  res.json({ message: 'Password updated successfully. You can now sign in.' });
});

app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
  res.json({ user: req.authUser });
});

app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res: Response) => {
  if (req.rawToken) {
    revokedTokens.add(req.rawToken);
  }
  res.json({ ok: true });
});

// ============================================================================
// Health / AI Capability Status
// ============================================================================
app.get('/api/status', (_req: Request, res: Response) => {
  const key = process.env.GEMINI_API_KEY;
  const aiConfigured = Boolean(key && key !== 'MY_GEMINI_API_KEY' && key.trim().length > 10);
  res.json({ aiConfigured });
});

// ============================================================================
// Resume Upload & AI Extraction
// ============================================================================
const resumeExtractionSchema = {
  type: Type.OBJECT,
  properties: {
    candidateName: { type: Type.STRING },
    rawTextPreview: { type: Type.STRING, description: 'Clean plain-text summary of key resume sections (max 1500 chars)' },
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
  async (req: AuthedRequest, res: Response) => {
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
          file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
          ext === '.docx';
        const isTxt = file.mimetype === 'text/plain' || ext === '.txt';

        if (!isPdf && !isDocx && !isTxt) {
          res.status(400).json({
            error: 'Unsupported file format. Please upload a PDF (.pdf), Word (.docx), or text (.txt) resume.',
          });
          return;
        }

        if (isPdf) {
          fileType = 'application/pdf';
          const header = file.buffer.subarray(0, 5).toString('ascii');
          if (header !== '%PDF-') {
            res.status(400).json({ error: 'The uploaded file does not appear to be a valid PDF document.' });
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
          const result = await mammoth.extractRawText({ buffer: file.buffer });
          const docText = result.value?.trim();
          if (!docText || docText.length < 20) {
            res.status(400).json({
              error: 'Could not extract readable text from this DOCX file. Ensure it is not empty or password-protected.',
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

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({
        extracted: {
          ...parsed,
          fileName,
          fileType,
          extractedAt: new Date().toISOString(),
        },
      });
    } catch (err: unknown) {
      const status = (err as { statusCode?: number; status?: number })?.statusCode || (err as { status?: number })?.status || 500;
      const message = err instanceof Error ? err.message : 'Failed to extract resume data.';
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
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
          skillName: { type: Type.STRING },
          priority: { type: Type.STRING, description: "One of: 'Critical', 'High', 'Medium'" },
          isMandatory: { type: Type.BOOLEAN },
          learningObjective: { type: Type.STRING },
          estimatedHours: { type: Type.INTEGER },
          practicalExercises: { type: Type.ARRAY, items: { type: Type.STRING } },
          dependencies: { type: Type.ARRAY, items: { type: Type.STRING } },
          resourceTitle: { type: Type.STRING },
          resourcePlatform: { type: Type.STRING },
          resourceUrl: { type: Type.STRING },
        },
        required: [
          'phase',
          'skillName',
          'priority',
          'isMandatory',
          'learningObjective',
          'estimatedHours',
          'practicalExercises',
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
              "One of: 'freeCodeCamp', 'MDN Web Docs', 'W3Schools', 'Coursera', 'edX', 'Official Docs', 'GitHub'",
          },
          resourceType: {
            type: Type.STRING,
            description: "One of: 'Documentation', 'Course', 'Interactive Guide', 'Reference', 'Repository'",
          },
          difficulty: { type: Type.STRING, description: "One of: 'Beginner', 'Intermediate', 'Advanced'" },
          estimatedTime: { type: Type.STRING },
          url: { type: Type.STRING },
        },
        required: ['skillName', 'title', 'platform', 'resourceType', 'difficulty', 'estimatedTime', 'url'],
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
          difficulty: { type: Type.STRING, description: "One of: 'Beginner', 'Intermediate', 'Advanced'" },
          estimatedDuration: { type: Type.STRING },
          expectedOutcome: { type: Type.STRING },
          milestones: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: [
          'title',
          'description',
          'skillsCovered',
          'difficulty',
          'estimatedDuration',
          'expectedOutcome',
          'milestones',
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

app.post('/api/analysis/run', requireAuth, async (req: AuthedRequest, res: Response) => {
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
5. Generate a 4-phase personalized learning roadmap prioritizing mandatory missing/partial skills first, considering dependencies (e.g. TypeScript before Next.js App Router).
6. For resources, use ONLY real, canonical official documentation or well-known platform landing URLs (e.g., https://react.dev/learn, https://www.typescriptlang.org/docs/, https://developer.mozilla.org/en-US/docs/Web/JavaScript, https://www.freecodecamp.org/learn, https://docs.python.org/3/, https://www.coursera.org/, https://www.edx.org/, https://github.com/topics/...). Never invent fake deep-links.
7. Generate 2-3 high-signal portfolio project recommendations that directly close the candidate's missing/partial skill gaps, each with concrete implementation milestones.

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

    const raw = JSON.parse((response.text ?? '{}').trim());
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

    const normalizedSkills = skills.map((s: Record<string, unknown>, idx: number) => {
      const importance = s.importance === 'preferred' ? 'preferred' : 'mandatory';
      const status =
        s.status === 'matched' || s.status === 'partial' || s.status === 'missing' ? s.status : 'missing';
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

      const validCategories = ['Language', 'Framework', 'Tool & Cloud', 'Core Concept', 'Soft Skill'];
      const category = validCategories.includes(String(s.category)) ? s.category : 'Core Concept';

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

    const calculable = Boolean(raw.identifiableSkillsFound) && normalizedSkills.length > 0 && totalWeight > 0;
    const matchScore = calculable ? Math.round((earnedWeight / totalWeight) * 100) : null;

    const validPhases = [
      'Phase 1 – Foundation',
      'Phase 2 – Skill Development',
      'Phase 3 – Practical Application',
      'Phase 4 – Job Readiness',
    ];

    const roadmap = (Array.isArray(raw.roadmap) ? raw.roadmap : []).map((item: Record<string, unknown>, idx: number) => {
      const platform = String(item.resourcePlatform || 'Official Docs');
      return {
        id: `rm_${idx}_${crypto.randomBytes(3).toString('hex')}`,
        phase: validPhases.includes(String(item.phase)) ? item.phase : 'Phase 1 – Foundation',
        skillName: String(item.skillName || 'Core Skill'),
        priority: ['Critical', 'High', 'Medium'].includes(String(item.priority)) ? item.priority : 'High',
        isMandatory: Boolean(item.isMandatory),
        learningObjective: String(item.learningObjective || ''),
        estimatedHours: Math.max(1, Number(item.estimatedHours) || 6),
        practicalExercises: Array.isArray(item.practicalExercises) ? item.practicalExercises.map(String) : [],
        dependencies: Array.isArray(item.dependencies) ? item.dependencies.map(String) : [],
        resourceTitle: String(item.resourceTitle || `${item.skillName} Official Guide`),
        resourcePlatform: platform,
        resourceUrl: sanitizeHttpsUrl(item.resourceUrl, platform),
        completed: false,
      };
    });

    const allowedPlatforms = ['freeCodeCamp', 'MDN Web Docs', 'W3Schools', 'Coursera', 'edX', 'Official Docs', 'GitHub'];
    const resources = (Array.isArray(raw.resources) ? raw.resources : []).map(
      (r: Record<string, unknown>, idx: number) => {
        const platform = allowedPlatforms.includes(String(r.platform)) ? String(r.platform) : 'Official Docs';
        return {
          id: `res_${idx}_${crypto.randomBytes(3).toString('hex')}`,
          skillName: String(r.skillName || ''),
          title: String(r.title || 'Learning Resource'),
          platform,
          resourceType: ['Documentation', 'Course', 'Interactive Guide', 'Reference', 'Repository'].includes(
            String(r.resourceType)
          )
            ? r.resourceType
            : 'Documentation',
          difficulty: ['Beginner', 'Intermediate', 'Advanced'].includes(String(r.difficulty))
            ? r.difficulty
            : 'Intermediate',
          estimatedTime: String(r.estimatedTime || '4-6 hours'),
          url: sanitizeHttpsUrl(r.url, platform),
        };
      }
    );

    const projects = (Array.isArray(raw.projects) ? raw.projects : []).map(
      (p: Record<string, unknown>, idx: number) => ({
        id: `prj_${idx}_${crypto.randomBytes(3).toString('hex')}`,
        title: String(p.title || 'Applied Skill Project'),
        description: String(p.description || ''),
        skillsCovered: Array.isArray(p.skillsCovered) ? p.skillsCovered.map(String) : [],
        difficulty: ['Beginner', 'Intermediate', 'Advanced'].includes(String(p.difficulty))
          ? p.difficulty
          : 'Intermediate',
        estimatedDuration: String(p.estimatedDuration || '1-2 weeks'),
        expectedOutcome: String(p.expectedOutcome || ''),
        milestones: Array.isArray(p.milestones) ? p.milestones.map(String) : [],
      })
    );

    const totalExtractedSkills =
      (resumeData.technicalSkills?.length || 0) +
      (resumeData.programmingLanguages?.length || 0) +
      (resumeData.frameworks?.length || 0) +
      (resumeData.toolsAndTechnologies?.length || 0);

    const record = {
      id: `anl_${crypto.randomUUID().slice(0, 12)}`,
      createdAt: new Date().toISOString(),
      jobTitle: String(jobInput.jobTitle || raw.resolvedJobTitle || 'Target Role'),
      companyName: String(jobInput.companyName || raw.resolvedCompanyName || ''),
      experienceRequired: String(jobInput.experienceRequired || raw.resolvedExperienceRequired || ''),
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
      insights: raw.insights,
      roadmap,
      resources,
      projects,
    };

    res.json({ analysis: record });
  } catch (err: unknown) {
    const status = (err as { statusCode?: number; status?: number })?.statusCode || (err as { status?: number })?.status || 500;
    const message = err instanceof Error ? err.message : 'Failed to run skill gap analysis.';
    res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
  }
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

startServer();
