export type AppRoute =
  | 'landing'
  | 'auth'
  | 'onboarding'
  | 'dashboard'
  | 'analyze'
  | 'skills'
  | 'roadmap'
  | 'recommendations'
  | 'history'
  | 'settings';

export type ExperienceLevel =
  | 'Student'
  | 'Fresh Graduate'
  | 'Junior (1-2 yrs)'
  | 'Mid-Level (3-5 yrs)'
  | 'Senior (5+ yrs)';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  education: string;
  qualification: string;
  experienceLevel: ExperienceLevel | string;
  preferredRole: string;
  careerInterests: string[];
  onboardingCompleted: boolean;
  isDemo?: boolean;
  createdAt: string;
  preferences?: {
    mandatoryWeight: number;
    preferredWeight: number;
    reducedMotion: boolean;
    compactDensity: boolean;
  };
}

export interface EducationItem {
  degree: string;
  institution: string;
  year: string;
  field: string;
}

export interface ProjectItem {
  title: string;
  description: string;
  technologies: string[];
}

export interface WorkExperienceItem {
  role: string;
  company: string;
  duration: string;
  highlights: string[];
}

export interface ExtractedResume {
  fileName: string;
  fileType: string;
  extractedAt: string;
  candidateName: string;
  rawTextPreview: string;
  technicalSkills: string[];
  programmingLanguages: string[];
  frameworks: string[];
  toolsAndTechnologies: string[];
  softSkills: string[];
  education: EducationItem[];
  certifications: string[];
  projects: ProjectItem[];
  workExperience: WorkExperienceItem[];
}

export interface JobInput {
  mode: 'paste' | 'manual';
  jobTitle: string;
  companyName: string;
  experienceRequired: string;
  jobDescriptionText: string;
  mandatorySkills: string[];
  preferredSkills: string[];
}

export type SkillMatchStatus = 'matched' | 'partial' | 'missing';
export type SkillImportance = 'mandatory' | 'preferred';

export interface AnalyzedSkill {
  id: string;
  name: string;
  normalizedName: string;
  category: 'Language' | 'Framework' | 'Tool & Cloud' | 'Core Concept' | 'Soft Skill';
  importance: SkillImportance;
  status: SkillMatchStatus;
  resumeEvidence: string;
  associatedContext: string;
  detectedProficiency: string | null;
  gapExplanation: string;
  improvementAction: string;
  whyItMatters: string;
  recommendedAcquisition: string;
}

export interface ScoringBreakdown {
  calculable: boolean;
  uncalculableReason?: string;
  matchScore: number | null;
  mandatoryWeight: number;
  preferredWeight: number;
  earnedWeight: number;
  totalWeight: number;
  mandatoryMatched: number;
  mandatoryPartial: number;
  mandatoryMissing: number;
  preferredMatched: number;
  preferredPartial: number;
  preferredMissing: number;
}

export interface AnalysisInsights {
  overallAssessment: string;
  strongestAreas: string[];
  importantMissingSkills: string[];
  partiallyDemonstratedSkills: string[];
  careerReadinessObservations: string[];
  suggestedNextSteps: string[];
}

export type RoadmapPhaseKey =
  | 'Phase 1 – Foundation'
  | 'Phase 2 – Skill Development'
  | 'Phase 3 – Practical Application'
  | 'Phase 4 – Job Readiness';

export interface RoadmapItem {
  id: string;
  phase: RoadmapPhaseKey;
  title?: string;
  skillName: string;
  description?: string;
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced';
  gapStatus?: SkillMatchStatus;
  priority: 'Critical' | 'High' | 'Medium';
  isMandatory: boolean;
  learningObjective: string;
  estimatedHours: number;
  practicalExercises: string[];
  projectMilestones?: string[];
  dependencies: string[];
  resourceTitle: string;
  resourcePlatform: string;
  resourceUrl: string;
  completed: boolean;
}

export interface LearningResource {
  id: string;
  skillId?: string;
  skillName: string;
  title: string;
  platform:
    | 'freeCodeCamp'
    | 'MDN Web Docs'
    | 'W3Schools'
    | 'Coursera'
    | 'edX'
    | 'Official Docs'
    | 'GitHub'
    | 'GitHub Learning Lab';
  resourceType:
    | 'Documentation'
    | 'Course'
    | 'Tutorial'
    | 'Video'
    | 'Interactive Guide'
    | 'Reference'
    | 'Repository';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedTime: string;
  description?: string;
  reason?: string;
  url: string;
}

export interface ProjectRecommendation {
  id: string;
  title: string;
  description: string;
  skillsCovered: string[];
  technologies?: string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedDuration: string;
  whyRecommended?: string;
  expectedOutcome: string;
  milestones: string[];
  resourceUrl?: string;
}

export interface SkillAnalysisRecord {
  id: string;
  createdAt: string;
  jobTitle: string;
  companyName: string;
  experienceRequired: string;
  isDemoSample: boolean;
  resumeSummary: {
    fileName: string;
    candidateName: string;
    totalExtractedSkills: number;
  };
  resumeSnapshot: ExtractedResume;
  jobInput: JobInput;
  scoring: ScoringBreakdown;
  skills: AnalyzedSkill[];
  insights: AnalysisInsights;
  roadmap: RoadmapItem[];
  resources: LearningResource[];
  projects: ProjectRecommendation[];
}
