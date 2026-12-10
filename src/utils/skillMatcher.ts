import type {
  AnalysisInsights,
  AnalyzedSkill,
  ExtractedResume,
  JobInput,
  LearningResource,
  ProjectRecommendation,
  RoadmapItem,
  RoadmapPhaseKey,
  SkillAnalysisRecord,
  SkillImportance,
} from '../types/skillsync';
import { recalculateScoring } from './scoring';
import {
  lookupSkillEntry,
  matchesAliasInText,
  normalizeSkillName,
  SKILL_DICTIONARY,
  type SkillEntry,
} from './skillDictionary';

export interface ExtractedJobRequirement {
  name: string;
  importance: SkillImportance;
  category: AnalyzedSkill['category'];
  entry: SkillEntry | null;
}

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function inferCategoryFromName(name: string): AnalyzedSkill['category'] {
  const entry = lookupSkillEntry(name);
  if (entry) return entry.uiCategory;
  const lower = name.toLowerCase();
  if (/(communication|leadership|team|collab|agile|scrum|management|mentoring)/.test(lower)) {
    return 'Soft Skill';
  }
  if (/(docker|aws|azure|gcp|cloud|git|linux|sql|redis|figma|playwright|ci\/cd)/.test(lower)) {
    return 'Tool & Cloud';
  }
  if (/(react|next|express|django|flask|fastapi|vue|angular|spring|tailwind|graphql)/.test(lower)) {
    return 'Framework';
  }
  if (/(python|java|typescript|javascript|c\+\+|golang|rust|ruby|php|swift|kotlin)/.test(lower)) {
    return 'Language';
  }
  return 'Core Concept';
}

function inferJobTitle(jobInput: JobInput): string {
  if (jobInput.jobTitle.trim() && jobInput.jobTitle.trim().toLowerCase() !== 'target role') {
    return jobInput.jobTitle.trim();
  }
  const lines = jobInput.jobDescriptionText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  for (const line of lines.slice(0, 5)) {
    const titleMatch = line.match(
      /(?:role|position|title|hiring\s+(?:a|an))\s*[:\-]?\s*([A-Z][A-Za-z0-9 /&+\-]{3,55})/i
    );
    if (titleMatch?.[1]) {
      return titleMatch[1].trim();
    }
    if (
      line.length >= 6 &&
      line.length <= 55 &&
      /(engineer|developer|scientist|analyst|architect|manager|designer|intern)/i.test(line)
    ) {
      return line;
    }
  }
  return jobInput.jobTitle.trim() || 'Target Role';
}

/**
 * Extracts mandatory & preferred requirements purely from the job description + manual fields.
 */
export function extractJobRequirements(jobInput: JobInput): ExtractedJobRequirement[] {
  const map = new Map<string, ExtractedJobRequirement>();

  const upsertReq = (rawName: string, importance: SkillImportance) => {
    const entry = lookupSkillEntry(rawName);
    const canonical = entry ? entry.name : rawName.trim();
    if (!canonical) return;
    const key = canonical.toLowerCase();
    const existing = map.get(key);
    if (existing) {
      if (importance === 'mandatory') existing.importance = 'mandatory';
      return;
    }
    map.set(key, {
      name: canonical,
      importance,
      category: entry ? entry.uiCategory : inferCategoryFromName(canonical),
      entry,
    });
  };

  // 1. Add explicit manual mandatory & preferred skills
  for (const s of jobInput.mandatorySkills || []) {
    upsertReq(s, 'mandatory');
  }
  for (const s of jobInput.preferredSkills || []) {
    upsertReq(s, 'preferred');
  }

  // 2. Scan job description text line-by-line tracking mandatory vs preferred headings
  const lines = (jobInput.jobDescriptionText || '').split(/\r?\n/);
  let currentImportance: SkillImportance = 'mandatory';

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (
      /\b(preferred|nice\s+to\s+have|bonus|plus|optional|desired|good\s+to\s+have)\b/i.test(
        trimmed
      ) &&
      trimmed.length < 90
    ) {
      currentImportance = 'preferred';
    } else if (
      /\b(required|mandatory|must\s+have|minimum\s+qualifications|core\s+requirements)\b/i.test(
        trimmed
      ) &&
      trimmed.length < 90
    ) {
      currentImportance = 'mandatory';
    }

    const lineImportance: SkillImportance = /\b(preferred|nice to have|optional|bonus|familiarity)\b/i.test(
      trimmed
    )
      ? 'preferred'
      : currentImportance;

    for (const entry of SKILL_DICTIONARY) {
      if (matchesAliasInText(trimmed, entry.name, entry.aliases).matched) {
        upsertReq(entry.name, lineImportance);
      }
    }
  }

  return Array.from(map.values());
}

function collectResumeSkillSet(resume: ExtractedResume): {
  canonicalMap: Map<string, string>;
  contextLines: string[];
} {
  const canonicalMap = new Map<string, string>();
  const addSkill = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const norm = normalizeSkillName(trimmed);
    canonicalMap.set(norm.toLowerCase(), norm);
    canonicalMap.set(trimmed.toLowerCase(), norm);
  };

  for (const s of resume.programmingLanguages || []) addSkill(s);
  for (const s of resume.frameworks || []) addSkill(s);
  for (const s of resume.technicalSkills || []) addSkill(s);
  for (const s of resume.toolsAndTechnologies || []) addSkill(s);
  for (const s of resume.softSkills || []) addSkill(s);
  for (const p of resume.projects || []) {
    for (const t of p.technologies || []) addSkill(t);
  }

  const contextLines: string[] = [];
  for (const w of resume.workExperience || []) {
    contextLines.push(`${w.role} at ${w.company} (${w.duration})`);
    for (const h of w.highlights || []) {
      contextLines.push(`${w.role} at ${w.company}: ${h}`);
    }
  }
  for (const p of resume.projects || []) {
    contextLines.push(
      `Project "${p.title}": ${p.description} [${(p.technologies || []).join(', ')}]`
    );
  }
  for (const c of resume.certifications || []) {
    contextLines.push(`Certification: ${c}`);
  }
  for (const line of (resume.rawTextPreview || '').split(/\r?\n/)) {
    const clean = line.trim();
    if (clean) contextLines.push(clean);
  }

  return { canonicalMap, contextLines };
}

function findEvidenceInContext(
  skillName: string,
  aliases: string[],
  contextLines: string[],
  resume: ExtractedResume
): { evidence: string; context: string; hasDepth: boolean } {
  // Check structured work experience first
  for (const w of resume.workExperience || []) {
    const workText = `${w.role} ${w.company} ${(w.highlights || []).join(' ')}`;
    if (matchesAliasInText(workText, skillName, aliases).matched) {
      const matchingHighlight = (w.highlights || []).find(
        (h) => matchesAliasInText(h, skillName, aliases).matched
      );
      return {
        evidence: matchingHighlight || `Applied in ${w.role} at ${w.company}.`,
        context: `${w.role} at ${w.company}`,
        hasDepth: true,
      };
    }
  }

  // Check projects next
  for (const p of resume.projects || []) {
    const projText = `${p.title} ${p.description} ${(p.technologies || []).join(' ')}`;
    if (matchesAliasInText(projText, skillName, aliases).matched) {
      return {
        evidence: p.description
          ? `${p.title}: ${p.description}`
          : `Used in project "${p.title}".`,
        context: `Project: ${p.title}`,
        hasDepth: true,
      };
    }
  }

  // Check certifications
  for (const cert of resume.certifications || []) {
    if (matchesAliasInText(cert, skillName, aliases).matched) {
      return {
        evidence: `Verified via certification: ${cert}`,
        context: cert,
        hasDepth: false,
      };
    }
  }

  // Check raw resume text lines
  for (const line of contextLines) {
    if (matchesAliasInText(line, skillName, aliases).matched) {
      return {
        evidence: line.length > 180 ? `${line.slice(0, 177)}...` : line,
        context: 'Listed in resume skills & summary',
        hasDepth: false,
      };
    }
  }

  return {
    evidence: `${skillName} is listed on your extracted resume profile.`,
    context: 'Extracted resume skills list',
    hasDepth: false,
  };
}

/**
 * Returns skills detected on the candidate's resume that are NOT part of the target job's
 * evaluated requirements ("Additional resume skills").
 */
export function getAdditionalResumeSkills(
  resume: ExtractedResume,
  analyzedSkills: AnalyzedSkill[]
): string[] {
  const jobSet = new Set(
    analyzedSkills.flatMap((s) => [s.name.toLowerCase(), s.normalizedName.toLowerCase()])
  );

  const rawAll = [
    ...(resume.programmingLanguages || []),
    ...(resume.frameworks || []),
    ...(resume.technicalSkills || []),
    ...(resume.toolsAndTechnologies || []),
    ...(resume.softSkills || []),
  ];

  const extras: string[] = [];
  const seen = new Set<string>();
  for (const raw of rawAll) {
    const norm = normalizeSkillName(raw);
    const key = norm.toLowerCase();
    if (!seen.has(key) && !jobSet.has(key)) {
      seen.add(key);
      extras.push(norm);
    }
  }
  return extras;
}

/**
 * Deterministic 4-phase Learning Roadmap generator for all missing and partial skills.
 */
export function generateRuleBasedRoadmap(params: {
  jobTitle: string;
  resumeSnapshot: ExtractedResume;
  skills: AnalyzedSkill[];
  projects?: ProjectRecommendation[];
}): RoadmapItem[] {
  const { jobTitle, skills, projects = [] } = params;

  const gaps = skills.filter((s) => s.status === 'missing' || s.status === 'partial');
  if (gaps.length === 0) return [];

  // Rank gaps: missing mandatory -> partial mandatory -> missing preferred -> partial preferred
  const rankWeight = (s: AnalyzedSkill): number => {
    if (s.status === 'missing' && s.importance === 'mandatory') return 0;
    if (s.status === 'partial' && s.importance === 'mandatory') return 1;
    if (s.status === 'missing' && s.importance === 'preferred') return 2;
    return 3;
  };

  const sortedGaps = [...gaps].sort((a, b) => rankWeight(a) - rankWeight(b));
  const roadmap: RoadmapItem[] = [];

  const getResource = (skillName: string) => {
    const entry = lookupSkillEntry(skillName);
    const first = entry?.resources[0];
    if (first) return first;
    return {
      title: `${skillName} — MDN / Official Search Guide`,
      platform: 'Official Docs' as const,
      resourceType: 'Documentation' as const,
      difficulty: 'Beginner' as const,
      estimatedTime: '4 hours',
      description: `Core concepts and structured exercises for ${skillName}.`,
      url: `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(skillName)}`,
    };
  };

  // Phase 1 & Phase 2: Skill acquisition and structured skill development modules
  sortedGaps.forEach((gap, idx) => {
    const entry = lookupSkillEntry(gap.name);
    const res = getResource(gap.name);
    const isMandatory = gap.importance === 'mandatory';
    const priority: RoadmapItem['priority'] =
      gap.status === 'missing' && isMandatory
        ? 'Critical'
        : isMandatory || gap.status === 'missing'
          ? 'High'
          : 'Medium';

    // Core foundational missing skills & early mandatory gaps go into Phase 1;
    // partial depth upgrades & applied stack skills go into Phase 2.
    const isFoundation =
      gap.status === 'missing' &&
      (idx < Math.ceil(sortedGaps.length / 2) || (entry?.dependencies.length ?? 0) === 0);

    const phase: RoadmapPhaseKey = isFoundation
      ? 'Phase 1 – Foundation'
      : 'Phase 2 – Skill Development';

    const difficulty: RoadmapItem['difficulty'] =
      gap.status === 'missing' && isFoundation
        ? 'Beginner'
        : gap.status === 'partial' || !isFoundation
          ? 'Intermediate'
          : 'Beginner';

    const topics = entry?.topics ?? [
      `Core mental models and syntax fundamentals of ${gap.name}`,
      `Hands-on exercises integrating ${gap.name} in ${jobTitle} workflows`,
    ];

    const practiceTasks = entry?.practiceTasks ?? [
      gap.improvementAction ||
        gap.recommendedAcquisition ||
        `Build a focused standalone exercise demonstrating ${gap.name}.`,
    ];

    roadmap.push({
      id: createId('rm'),
      phase,
      title:
        gap.status === 'missing'
          ? `Learn ${gap.name} Foundations`
          : `Deepen ${gap.name} Applied Proficiency`,
      skillName: gap.name,
      description:
        gap.whyItMatters ||
        entry?.whyItMatters ||
        `Required competency for ${jobTitle} with ${gap.status === 'missing' ? 'no current resume coverage' : 'partial transferable exposure'}.`,
      difficulty,
      gapStatus: gap.status,
      priority,
      isMandatory,
      learningObjective: `Cover key topics: ${topics.join('; ')}.`,
      estimatedHours:
        gap.status === 'partial'
          ? Math.max(4, Math.round((entry?.estimatedHours ?? 6) * 0.7))
          : entry?.estimatedHours ?? 6,
      practicalExercises: practiceTasks,
      projectMilestones: [
        `Beginner: Study ${gap.name} core concepts and complete foundational exercises.`,
        `Intermediate: Implement ${gap.name} inside a real feature or automated test suite.`,
        `Advanced: Document edge cases, performance considerations, and trade-offs on GitHub.`,
      ],
      dependencies: entry?.dependencies ?? [],
      resourceTitle: res.title,
      resourcePlatform: res.platform,
      resourceUrl: res.url,
      completed: false,
    });
  });

  // Phase 3 – Practical Application: Portfolio build milestones applying the top missing/partial skills
  const targetBuildProjects =
    projects.length > 0
      ? projects
      : generateRuleBasedRecommendations({
          jobTitle,
          resumeSnapshot: params.resumeSnapshot,
          skills,
        }).projects;

  targetBuildProjects.slice(0, 2).forEach((proj, idx) => {
    const leadSkill = proj.skillsCovered[0] || sortedGaps[0]?.name || jobTitle;
    const res = getResource(leadSkill);
    roadmap.push({
      id: `proj_rm_${proj.id}`,
      phase: 'Phase 3 – Practical Application',
      title: proj.title,
      skillName: proj.skillsCovered.slice(0, 3).join(', ') || leadSkill,
      description: proj.whyRecommended || proj.description,
      difficulty: idx === 0 ? 'Intermediate' : 'Advanced',
      gapStatus: 'missing',
      priority: idx === 0 ? 'Critical' : 'High',
      isMandatory: true,
      learningObjective: proj.expectedOutcome || proj.description,
      estimatedHours: idx === 0 ? 12 : 8,
      practicalExercises: proj.milestones.slice(0, 3),
      projectMilestones: proj.milestones,
      dependencies: sortedGaps.slice(0, 3).map((g) => g.name),
      resourceTitle: `${leadSkill} Reference (${res.platform})`,
      resourcePlatform: res.platform,
      resourceUrl: proj.resourceUrl || res.url,
      completed: false,
    });
  });

  // Phase 4 – Job Readiness: Interview mastery & resume proof verification
  const criticalNames = sortedGaps.slice(0, 4).map((g) => g.name);
  roadmap.push({
    id: createId('rm'),
    phase: 'Phase 4 – Job Readiness',
    title: `${jobTitle} Interview & Resume Verification`,
    skillName: criticalNames[0] || jobTitle,
    description: `Synthesize your newly built evidence across ${criticalNames.join(', ')} into quantified resume bullets and interview stories.`,
    difficulty: 'Advanced',
    gapStatus: sortedGaps[0]?.status || 'missing',
    priority: 'High',
    isMandatory: true,
    learningObjective: `Demonstrate job-ready fluency across ${criticalNames.join(', ')} through mock technical questions, README architecture notes, and updated resume proof.`,
    estimatedHours: 5,
    practicalExercises: [
      `Write 3 quantified resume bullets highlighting your new ${criticalNames.slice(0, 2).join(' and ')} implementations.`,
      `Prepare STAR technical walkthroughs explaining trade-offs and debugging steps for ${criticalNames.join(', ')}.`,
      `Re-run SkillSync AI with your updated resume to verify your match percentage improvement.`,
    ],
    projectMilestones: [
      'Publish clean README with architecture diagram and setup steps.',
      'Complete timed technical Q&A covering your top missing skills.',
    ],
    dependencies: criticalNames,
    resourceTitle: 'Tech Interview Handbook (GitHub)',
    resourcePlatform: 'GitHub',
    resourceUrl: 'https://www.techinterviewhandbook.org/',
    completed: false,
  });

  return roadmap;
}

/**
 * Rule-based free learning resources & tailored portfolio project blueprints.
 */
export function generateRuleBasedRecommendations(params: {
  jobTitle: string;
  resumeSnapshot: ExtractedResume;
  skills: AnalyzedSkill[];
}): { resources: LearningResource[]; projects: ProjectRecommendation[] } {
  const { jobTitle, skills } = params;

  const gaps = skills.filter((s) => s.status === 'missing' || s.status === 'partial');
  const targetSkills = gaps.length > 0 ? gaps : skills.slice(0, 5);

  const rankWeight = (s: AnalyzedSkill): number => {
    if (s.status === 'missing' && s.importance === 'mandatory') return 0;
    if (s.status === 'partial' && s.importance === 'mandatory') return 1;
    if (s.status === 'missing' && s.importance === 'preferred') return 2;
    if (s.status === 'partial' && s.importance === 'preferred') return 3;
    return 4;
  };

  const prioritized = [...targetSkills].sort((a, b) => rankWeight(a) - rankWeight(b));
  const resources: LearningResource[] = [];
  const seenResourceUrls = new Set<string>();

  for (const sk of prioritized) {
    const entry = lookupSkillEntry(sk.name);
    if (entry && entry.resources.length > 0) {
      for (const tpl of entry.resources) {
        const key = `${sk.name.toLowerCase()}::${tpl.url}`;
        if (seenResourceUrls.has(key)) continue;
        seenResourceUrls.add(key);
        resources.push({
          id: createId('res'),
          skillId: sk.id,
          skillName: sk.name,
          title: tpl.title,
          platform: tpl.platform,
          resourceType: tpl.resourceType,
          difficulty: tpl.difficulty,
          estimatedTime: tpl.estimatedTime,
          description: tpl.description,
          reason:
            sk.status === 'missing'
              ? `Closes a ${sk.importance} gap in ${sk.name} for ${jobTitle}.`
              : sk.status === 'partial'
                ? `Expands your partial ${sk.name} background to production depth.`
                : `Deepens mastery of ${sk.name} for senior interview differentiation.`,
          url: tpl.url,
        });
      }
    } else {
      resources.push({
        id: createId('res'),
        skillId: sk.id,
        skillName: sk.name,
        title: `${sk.name} Curriculum & Documentation`,
        platform: 'freeCodeCamp',
        resourceType: 'Tutorial',
        difficulty: sk.status === 'partial' ? 'Intermediate' : 'Beginner',
        estimatedTime: '4 hours',
        description: `Structured learning modules, reference articles, and hands-on examples for ${sk.name}.`,
        reason:
          sk.whyItMatters || `Directly supports ${sk.name} expectations for ${jobTitle}.`,
        url: `https://www.freecodecamp.org/news/search/?query=${encodeURIComponent(sk.name)}`,
      });
    }
  }

  // Generate 2-3 tailored Portfolio Project Blueprints covering the candidate's actual gap clusters
  const projects: ProjectRecommendation[] = [];
  const gapNames = prioritized.map((s) => s.name);

  if (gapNames.length > 0) {
    const primaryCluster = gapNames.slice(0, 4);
    const hasWeb = primaryCluster.some((s) =>
      /(React|Node\.js|Express|TypeScript|JavaScript|REST API|PostgreSQL|MySQL|Supabase|Next\.js|HTML|CSS|Docker)/i.test(
        s
      )
    );
    const hasAiData = primaryCluster.some((s) =>
      /(Python|Machine Learning|Deep Learning|NLP|Computer Vision|PyTorch|TensorFlow|Scikit-learn|Pandas|NumPy|Data Analysis|Power BI|Tableau|SQL)/i.test(
        s
      )
    );

    if (hasAiData && !hasWeb) {
      projects.push({
        id: createId('prj'),
        title: `${jobTitle} End-to-End Analytics & Modeling Pipeline`,
        description: `Design and ship a reproducible Python pipeline addressing ${primaryCluster.join(', ')} with clean validation metrics, error analysis, and documented notebooks.`,
        skillsCovered: primaryCluster,
        technologies: primaryCluster,
        difficulty: 'Intermediate',
        estimatedDuration: '2 weeks',
        whyRecommended: `Directly turns ${primaryCluster.join(', ')} from resume gaps into verifiable quantitative portfolio proof for ${jobTitle}.`,
        expectedOutcome: `Delivers measurable model/data evaluation benchmarks and reproducible GitHub evidence.`,
        milestones: [
          `Beginner: Ingest and clean a real-world dataset using ${primaryCluster.includes('Pandas') ? 'Pandas & SQL' : primaryCluster[0]}.`,
          `Intermediate: Train, evaluate, and compare baseline vs. tuned pipelines tracking key metrics.`,
          `Advanced: Package reproducible scripts, unit checks, and clear README visuals on GitHub.`,
        ],
        resourceUrl: 'https://github.com/explore',
      });
    } else {
      projects.push({
        id: createId('prj'),
        title: `${jobTitle} Production Capstone App`,
        description: `Build a deployable application centered around ${primaryCluster.join(', ')} featuring clean architecture, automated validation, and documented setup.`,
        skillsCovered: primaryCluster,
        technologies: primaryCluster,
        difficulty: 'Intermediate',
        estimatedDuration: '2 weeks',
        whyRecommended: `Simultaneously closes ${primaryCluster.length} high-priority ${jobTitle} requirements (${primaryCluster.join(', ')}) in one portfolio artifact.`,
        expectedOutcome: `Provides a live GitHub repository demonstrating practical production execution across missing skills.`,
        milestones: [
          `Beginner: Scaffold repository structure, environment config, and core data models.`,
          `Intermediate: Implement core workflows using ${primaryCluster.slice(0, 2).join(' + ')} with robust error handling.`,
          `Advanced: Add verification tests, documentation, and deployable build configuration.`,
        ],
        resourceUrl: 'https://github.com/explore',
      });
    }

    const secondaryCluster = gapNames.slice(2, 6);
    if (secondaryCluster.length > 0) {
      projects.push({
        id: createId('prj'),
        title: `${secondaryCluster[0]} Reliability & Workflow Upgrade`,
        description: `Upgrade an existing portfolio project by integrating ${secondaryCluster.join(', ')}, benchmarking before-and-after improvements.`,
        skillsCovered: secondaryCluster,
        technologies: secondaryCluster,
        difficulty: 'Intermediate',
        estimatedDuration: '1 week',
        whyRecommended: `Fastest high-leverage upgrade to add verifiable proof for ${secondaryCluster.join(', ')} without starting from scratch.`,
        expectedOutcome: `Produces concrete metrics (coverage, latency, or automation gates) ready to cite in interviews.`,
        milestones: [
          `Audit an existing repo and define integration checklist for ${secondaryCluster.join(', ')}.`,
          `Implement ${secondaryCluster[0]} workflow with reproducible instructions.`,
          `Document measurable improvements and lessons learned in the README.`,
        ],
        resourceUrl: 'https://github.com/explore',
      });
    }
  }

  return { resources, projects };
}

/**
 * Full rule-based skill gap analysis combining resume data, job input, scoring,
 * insights, 4-phase roadmap, and recommendations.
 */
export function runRuleBasedAnalysis(params: {
  resumeData: ExtractedResume;
  jobInput: JobInput;
  weights?: { mandatoryWeight?: number; preferredWeight?: number };
}): SkillAnalysisRecord {
  const { resumeData, jobInput, weights } = params;
  const mandatoryWeight = Math.max(1, weights?.mandatoryWeight ?? 2);
  const preferredWeight = Math.max(1, weights?.preferredWeight ?? 1);

  const resolvedJobTitle = inferJobTitle(jobInput);
  const requirements = extractJobRequirements(jobInput);

  if (requirements.length === 0) {
    const emptyScoring = recalculateScoring([], mandatoryWeight, preferredWeight);
    emptyScoring.uncalculableReason =
      'No identifiable technical or professional skills were detected in the job description. Add specific required skills via Manual Entry or paste a detailed job posting.';

    return {
      id: createId('analysis'),
      createdAt: new Date().toISOString(),
      jobTitle: resolvedJobTitle,
      companyName: jobInput.companyName.trim(),
      experienceRequired: jobInput.experienceRequired.trim(),
      isDemoSample: false,
      resumeSummary: {
        fileName: resumeData.fileName,
        candidateName: resumeData.candidateName,
        totalExtractedSkills:
          resumeData.programmingLanguages.length +
          resumeData.frameworks.length +
          resumeData.technicalSkills.length +
          resumeData.toolsAndTechnologies.length +
          resumeData.softSkills.length,
      },
      resumeSnapshot: resumeData,
      jobInput: {
        ...jobInput,
        jobTitle: resolvedJobTitle,
      },
      scoring: emptyScoring,
      skills: [],
      insights: {
        overallAssessment:
          'Unable to compute a reliable skill match score because no specific technical or professional skills were identified in the job description.',
        strongestAreas: [],
        importantMissingSkills: [],
        partiallyDemonstratedSkills: [],
        careerReadinessObservations: [
          'Paste a complete job posting listing tools, languages, frameworks, or competencies, or switch to Manual Entry to define skills explicitly.',
        ],
        suggestedNextSteps: [
          'Include specific skills in Step 2 (e.g., Python, React, SQL, Docker) and re-run the analysis.',
        ],
      },
      roadmap: [],
      resources: [],
      projects: [],
    };
  }

  const { canonicalMap, contextLines } = collectResumeSkillSet(resumeData);
  const analyzedSkills: AnalyzedSkill[] = [];

  for (const req of requirements) {
    const keyLower = req.name.toLowerCase();
    const aliases = req.entry ? req.entry.aliases : [req.name.toLowerCase()];

    // Check direct skill match
    const directMatched =
      canonicalMap.has(keyLower) ||
      aliases.some((a) => canonicalMap.has(a.toLowerCase()));

    if (directMatched) {
      const ev = findEvidenceInContext(req.name, aliases, contextLines, resumeData);
      analyzedSkills.push({
        id: createId('sk'),
        name: req.name,
        normalizedName: req.name,
        category: req.category,
        importance: req.importance,
        status: 'matched',
        resumeEvidence: ev.evidence,
        associatedContext: ev.context,
        detectedProficiency: ev.hasDepth
          ? 'Applied project or experience evidence'
          : 'Listed on resume profile',
        gapExplanation: '',
        improvementAction: '',
        whyItMatters:
          req.entry?.whyItMatters ||
          `${req.importance === 'mandatory' ? 'Core requirement' : 'Preferred skill'} for ${resolvedJobTitle}.`,
        recommendedAcquisition: '',
      });
      continue;
    }

    // Check related / transferable skill match -> 'partial'
    const relatedCandidates = req.entry?.relatedSkills || [];
    const matchedRelated = relatedCandidates.find((rel) =>
      canonicalMap.has(rel.toLowerCase())
    );

    if (matchedRelated) {
      const relEntry = lookupSkillEntry(matchedRelated);
      const relEv = findEvidenceInContext(
        matchedRelated,
        relEntry ? relEntry.aliases : [matchedRelated.toLowerCase()],
        contextLines,
        resumeData
      );
      analyzedSkills.push({
        id: createId('sk'),
        name: req.name,
        normalizedName: req.name,
        category: req.category,
        importance: req.importance,
        status: 'partial',
        resumeEvidence: `Transferable background via ${matchedRelated}: ${relEv.evidence}`,
        associatedContext: `${matchedRelated} (${relEv.context})`,
        detectedProficiency: `Transferable exposure via ${matchedRelated}`,
        gapExplanation: `Your resume evidences ${matchedRelated}, which transfers conceptually, but ${req.name} specifically is not yet demonstrated.`,
        improvementAction: `Build a focused feature or migration using ${req.name} directly alongside your ${matchedRelated} experience.`,
        whyItMatters:
          req.entry?.whyItMatters ||
          `Direct hands-on fluency in ${req.name} reduces ramp-up time for ${resolvedJobTitle}.`,
        recommendedAcquisition:
          req.entry?.practiceTasks[0] ||
          `Complete a hands-on exercise demonstrating ${req.name} directly.`,
      });
      continue;
    }

    // Missing skill
    analyzedSkills.push({
      id: createId('sk'),
      name: req.name,
      normalizedName: req.name,
      category: req.category,
      importance: req.importance,
      status: 'missing',
      resumeEvidence: `No mention or supporting evidence of ${req.name} found in your resume.`,
      associatedContext: 'Not evidenced',
      detectedProficiency: null,
      gapExplanation: `${req.name} is ${req.importance === 'mandatory' ? 'a mandatory requirement' : 'a preferred qualification'} for ${resolvedJobTitle} and is absent from your resume.`,
      improvementAction:
        req.entry?.practiceTasks[0] ||
        `Learn ${req.name} fundamentals and add a verifiable project milestone using it.`,
      whyItMatters:
        req.entry?.whyItMatters ||
        `Helps deliver core ${resolvedJobTitle} responsibilities reliably.`,
      recommendedAcquisition:
        req.entry?.topics.slice(0, 2).join('; ') ||
        `Study ${req.name} fundamentals and build a practical mini-project.`,
    });
  }

  const scoring = recalculateScoring(analyzedSkills, mandatoryWeight, preferredWeight);

  const matched = analyzedSkills.filter((s) => s.status === 'matched');
  const partial = analyzedSkills.filter((s) => s.status === 'partial');
  const missing = analyzedSkills.filter((s) => s.status === 'missing');
  const additionalSkills = getAdditionalResumeSkills(resumeData, analyzedSkills);

  const directMatchPct = Math.round((matched.length / analyzedSkills.length) * 100);

  const insights: AnalysisInsights = {
    overallAssessment:
      missing.length === 0 && partial.length === 0
        ? `Strong alignment: your resume matches all ${matched.length} identified requirements (${scoring.matchScore}% weighted readiness) for ${resolvedJobTitle}. Focus on senior-depth impact metrics and interview walkthroughs.`
        : `You matched ${matched.length} of ${analyzedSkills.length} detected job skills (${directMatchPct}% direct skill match, ${scoring.matchScore}% weighted readiness) for ${resolvedJobTitle}${partial.length > 0 ? `, with ${partial.length} transferable partial match${partial.length > 1 ? 'es' : ''}` : ''}. Closing ${missing.length} missing gap${missing.length === 1 ? '' : 's'} will make your profile highly competitive.`,
    strongestAreas:
      matched.length > 0
        ? matched.slice(0, 4).map((s) => `${s.name} — ${s.associatedContext}`)
        : ['Resume includes foundational background that can transfer into core requirements'],
    importantMissingSkills:
      missing.length > 0
        ? missing
            .sort((a, b) => (a.importance === 'mandatory' ? -1 : b.importance === 'mandatory' ? 1 : 0))
            .slice(0, 5)
            .map(
              (s) =>
                `${s.name} (${s.importance === 'mandatory' ? 'Mandatory' : 'Preferred'}) — ${s.whyItMatters}`
            )
        : ['No critical missing job skills detected'],
    partiallyDemonstratedSkills: partial.map(
      (s) => `${s.name} — ${s.gapExplanation}`
    ),
    careerReadinessObservations: [
      `Direct requirement coverage: ${matched.length}/${analyzedSkills.length} matched (${directMatchPct}%), ${partial.length} partial, ${missing.length} missing.`,
      additionalSkills.length > 0
        ? `Additional resume strengths not required in this posting (${additionalSkills.length}): ${additionalSkills.slice(0, 6).join(', ')}.`
        : 'All extracted resume skills directly map to the target job specification.',
    ],
    suggestedNextSteps: [
      ...(missing.slice(0, 2).map(
        (s) => `Prioritize ${s.name}: ${s.improvementAction}`
      )),
      ...(partial.slice(0, 1).map(
        (s) => `Upgrade ${s.name} from transferable exposure: ${s.improvementAction}`
      )),
      missing.length === 0 && partial.length === 0
        ? `Quantify latency, scale, and test metrics across your ${matched.slice(0, 2).map((s) => s.name).join(' and ')} projects.`
        : 'Follow Phase 1–3 of your Learning Roadmap and add portfolio proof to your GitHub and resume.',
    ],
  };

  const { resources, projects } = generateRuleBasedRecommendations({
    jobTitle: resolvedJobTitle,
    resumeSnapshot: resumeData,
    skills: analyzedSkills,
  });

  const roadmap = generateRuleBasedRoadmap({
    jobTitle: resolvedJobTitle,
    resumeSnapshot: resumeData,
    skills: analyzedSkills,
    projects,
  });

  const totalExtractedSkills =
    resumeData.programmingLanguages.length +
    resumeData.frameworks.length +
    resumeData.technicalSkills.length +
    resumeData.toolsAndTechnologies.length +
    resumeData.softSkills.length;

  return {
    id: createId('analysis'),
    createdAt: new Date().toISOString(),
    jobTitle: resolvedJobTitle,
    companyName: jobInput.companyName.trim(),
    experienceRequired: jobInput.experienceRequired.trim(),
    isDemoSample: false,
    resumeSummary: {
      fileName: resumeData.fileName,
      candidateName: resumeData.candidateName,
      totalExtractedSkills,
    },
    resumeSnapshot: resumeData,
    jobInput: {
      ...jobInput,
      jobTitle: resolvedJobTitle,
    },
    scoring,
    skills: analyzedSkills,
    insights,
    roadmap,
    resources,
    projects,
  };
}
