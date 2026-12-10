import type {
  EducationItem,
  ExtractedResume,
  ProjectItem,
  WorkExperienceItem,
} from '../types/skillsync';
import { detectSkillsWithEvidence, SKILL_DICTIONARY } from './skillDictionary';

type SectionKey =
  | 'header'
  | 'summary'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'education'
  | 'certifications';

const SECTION_PATTERNS: Array<{ key: SectionKey; pattern: RegExp }> = [
  {
    key: 'experience',
    pattern: /^(?:work\s+experience|professional\s+experience|experience|employment|internships?)\b[:\-]?$/i,
  },
  {
    key: 'projects',
    pattern: /^(?:projects?|personal\s+projects|academic\s+projects|selected\s+projects|portfolio)\b[:\-]?$/i,
  },
  {
    key: 'education',
    pattern: /^(?:education|academic\s+background|qualifications?)\b[:\-]?$/i,
  },
  {
    key: 'skills',
    pattern: /^(?:skills|technical\s+skills|core\s+competencies|technologies|tech\s+stack)\b[:\-]?$/i,
  },
  {
    key: 'certifications',
    pattern: /^(?:certifications?|licenses?\s*(?:&|and)\s*certifications?|courses?|achievements?)\b[:\-]?$/i,
  },
  {
    key: 'summary',
    pattern: /^(?:summary|professional\s+summary|profile|objective|about\s+me)\b[:\-]?$/i,
  },
];

function classifyHeading(line: string): SectionKey | null {
  const cleaned = line.replace(/[•\-–—|*_]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned || cleaned.length > 48) return null;
  for (const { key, pattern } of SECTION_PATTERNS) {
    if (pattern.test(cleaned)) return key;
  }
  return null;
}

function extractCandidateName(lines: string[], fileName: string): string {
  const skipRegex =
    /(@|http|www\.|linkedin|github|\+?\d[\d\s\-()]{6,}|resume|curriculum\s+vitae|\bcv\b|page\s+\d)/i;

  for (const raw of lines.slice(0, 8)) {
    const line = raw.replace(/[|•]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!line || skipRegex.test(line)) continue;
    if (classifyHeading(line)) continue;
    const words = line.split(/\s+/);
    if (words.length >= 2 && words.length <= 4 && /^[A-Za-z.'\- ]+$/.test(line)) {
      return line;
    }
  }

  const baseName = fileName
    .replace(/\.(pdf|docx|txt)$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b(resume|cv|final|updated)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  return baseName || 'Candidate';
}

function extractTechMentions(text: string): string[] {
  const found: string[] = [];
  const matches = detectSkillsWithEvidence(text);
  for (const m of matches) {
    if (!found.includes(m.entry.name)) {
      found.push(m.entry.name);
    }
  }
  return found;
}

function parseEducationLines(lines: string[]): EducationItem[] {
  const items: EducationItem[] = [];
  const degreePattern =
    /\b(B\.?S\.?|B\.?Sc\.?|B\.?Tech\.?|B\.?E\.?|B\.?A\.?|M\.?S\.?|M\.?Sc\.?|M\.?Tech\.?|MBA|Ph\.?D\.?|Bachelor(?:'s)?|Master(?:'s)?|Associate|Diploma)\b/i;
  const yearPattern = /\b(19\d{2}|20\d{2})\b/;

  let current: EducationItem | null = null;
  for (const line of lines) {
    const clean = line.replace(/^[•\-*]\s*/, '').trim();
    if (!clean) continue;

    if (degreePattern.test(clean)) {
      if (current) items.push(current);
      const yearMatch = clean.match(yearPattern);
      const parts = clean.split(/\s*[|–—]\s*|,\s+(?=[A-Z])/);
      current = {
        degree: parts[0]?.trim() || clean,
        institution: parts[1]?.trim() || '',
        year: yearMatch ? yearMatch[1] : '',
        field: '',
      };
    } else if (current) {
      const yearMatch = clean.match(yearPattern);
      if (yearMatch && !current.year) {
        current.year = yearMatch[1];
      }
      if (!current.institution && !/^\d{4}/.test(clean)) {
        current.institution = clean.replace(yearPattern, '').replace(/[,\-–|]+$/, '').trim();
      } else if (!current.field && clean.length < 70) {
        current.field = clean;
      }
    } else if (
      /(university|college|institute|school|academy)/i.test(clean)
    ) {
      const yearMatch = clean.match(yearPattern);
      items.push({
        degree: 'Degree / Coursework',
        institution: clean.replace(yearPattern, '').trim(),
        year: yearMatch ? yearMatch[1] : '',
        field: '',
      });
    }
  }
  if (current) items.push(current);
  return items.slice(0, 4);
}

function parseWorkExperienceLines(lines: string[]): WorkExperienceItem[] {
  const items: WorkExperienceItem[] = [];
  const durationPattern =
    /\b((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{4})\s*[-–—to]+\s*(Present|Current|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{4})\b/i;

  let current: WorkExperienceItem | null = null;

  for (const raw of lines) {
    const clean = raw.trim();
    if (!clean) continue;
    const isBullet = /^[•\-*▪◦]/.test(clean);

    if (!isBullet && (durationPattern.test(clean) || clean.includes(' | ') || clean.includes(' — ') || clean.includes(' – '))) {
      if (current) items.push(current);
      const durMatch = clean.match(durationPattern);
      const duration = durMatch ? durMatch[0] : '';
      const withoutDur = duration ? clean.replace(duration, '').replace(/[|()]+$/, '').trim() : clean;
      const splitParts = withoutDur.split(/\s*[|–—@]\s*|\s+at\s+/i).map((p) => p.trim()).filter(Boolean);
      current = {
        role: splitParts[0] || clean,
        company: splitParts[1] || 'Organization',
        duration: duration || 'Experience',
        highlights: [],
      };
    } else if (isBullet) {
      const bulletText = clean.replace(/^[•\-*▪◦]\s*/, '').trim();
      if (!current) {
        current = {
          role: 'Role & Experience',
          company: 'Organization',
          duration: 'Recorded',
          highlights: [],
        };
      }
      if (bulletText && current.highlights.length < 5) {
        current.highlights.push(bulletText);
      }
    } else if (!current) {
      current = {
        role: clean,
        company: 'Organization',
        duration: 'Experience',
        highlights: [],
      };
    } else if (current.highlights.length === 0 && clean.length > 20) {
      current.highlights.push(clean);
    } else if (clean.length <= 70 && !current.company) {
      current.company = clean;
    }
  }

  if (current) items.push(current);
  return items.slice(0, 6);
}

function parseProjectLines(lines: string[]): ProjectItem[] {
  const items: ProjectItem[] = [];
  let current: ProjectItem | null = null;

  for (const raw of lines) {
    const clean = raw.trim();
    if (!clean) continue;
    const isBullet = /^[•\-*▪◦]/.test(clean);

    if (!isBullet && clean.length <= 90 && (!current || current.description.length > 0)) {
      if (current) items.push(current);
      const [titlePart, ...rest] = clean.split(/\s*[:|–—]\s*/);
      const initialDesc = rest.join(' — ').trim();
      const techs = extractTechMentions(clean);
      current = {
        title: titlePart.trim() || clean,
        description: initialDesc,
        technologies: techs,
      };
    } else {
      const text = clean.replace(/^[•\-*▪◦]\s*/, '').trim();
      if (!current) {
        current = {
          title: text.slice(0, 60),
          description: text,
          technologies: extractTechMentions(text),
        };
      } else {
        current.description = current.description
          ? `${current.description} ${text}`
          : text;
        for (const tech of extractTechMentions(text)) {
          if (!current.technologies.includes(tech)) {
            current.technologies.push(tech);
          }
        }
      }
    }
  }

  if (current) items.push(current);
  return items.slice(0, 6);
}

function parseCertificationLines(lines: string[], fullText: string): string[] {
  const found = new Set<string>();
  for (const line of lines) {
    const clean = line.replace(/^[•\-*▪◦]\s*/, '').trim();
    if (clean.length >= 4 && clean.length <= 140) {
      found.add(clean);
    }
  }
  if (found.size === 0) {
    const certLineRe = /(?:certified|certification|certificate)\s*[:\-–]?\s*([^\n]{4,100})/gi;
    let m: RegExpExecArray | null;
    while ((m = certLineRe.exec(fullText)) !== null) {
      const candidate = m[0].trim();
      if (candidate.length <= 120) found.add(candidate);
      if (found.size >= 5) break;
    }
  }
  return Array.from(found).slice(0, 6);
}

/**
 * Rule-based resume parser converting raw resume text (PDF/DOCX/TXT/paste) into structured
 * ExtractedResume data without touching external AI APIs or bleeding job description context.
 */
export function parseResumeTextToStructured(params: {
  text: string;
  fileName?: string;
  fileType?: string;
}): ExtractedResume {
  const rawText = params.text.trim();
  const fileName = params.fileName || 'Pasted_Resume.txt';
  const fileType = params.fileType || 'text/plain';

  const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const candidateName = extractCandidateName(lines, fileName);

  // Split document into logical sections
  const sections: Record<SectionKey, string[]> = {
    header: [],
    summary: [],
    skills: [],
    experience: [],
    projects: [],
    education: [],
    certifications: [],
  };

  let activeSection: SectionKey = 'header';
  for (const line of lines) {
    const heading = classifyHeading(line);
    if (heading) {
      activeSection = heading;
      continue;
    }
    sections[activeSection].push(line);
  }

  // Detect skills purely from the resume text using boundary-safe dictionary matching
  const matches = detectSkillsWithEvidence(rawText);

  const buckets: Record<
    'programmingLanguages' | 'frameworks' | 'technicalSkills' | 'toolsAndTechnologies' | 'softSkills',
    string[]
  > = {
    programmingLanguages: [],
    frameworks: [],
    technicalSkills: [],
    toolsAndTechnologies: [],
    softSkills: [],
  };

  for (const m of matches) {
    const bucket = buckets[m.entry.resumeBucket];
    if (!bucket.includes(m.entry.name)) {
      bucket.push(m.entry.name);
    }
  }

  // Also capture explicit comma-separated skills listed in a "Skills:" section line
  // if they aren't already represented via canonical names
  const knownLower = new Set(
    Object.values(buckets)
      .flat()
      .map((s) => s.toLowerCase())
  );
  const aliasSetLower = new Set(
    SKILL_DICTIONARY.flatMap((entry) => [entry.name.toLowerCase(), ...entry.aliases.map((a) => a.toLowerCase())])
  );

  for (const line of sections.skills) {
    const strippedPrefix = line.replace(/^[A-Za-z &/]+:\s*/, '');
    if (strippedPrefix.includes(',') || strippedPrefix.includes('|') || strippedPrefix.includes('•')) {
      const tokens = strippedPrefix
        .split(/[,|•;]+/)
        .map((t) => t.trim())
        .filter((t) => t.length >= 2 && t.length <= 36);
      for (const tok of tokens) {
        const lower = tok.toLowerCase();
        if (!knownLower.has(lower) && !aliasSetLower.has(lower) && !/\s{2,}/.test(tok) && tok.split(/\s+/).length <= 4) {
          knownLower.add(lower);
          buckets.technicalSkills.push(tok);
        }
      }
    }
  }

  const education = parseEducationLines(sections.education);
  const workExperience = parseWorkExperienceLines(sections.experience);
  const projects = parseProjectLines(sections.projects);
  const certifications = parseCertificationLines(sections.certifications, rawText);

  const summarySource =
    sections.summary.length > 0
      ? sections.summary.join(' ')
      : rawText.slice(0, 420);

  return {
    fileName,
    fileType,
    extractedAt: new Date().toISOString(),
    candidateName,
    rawTextPreview: rawText.length > 3500 ? rawText.slice(0, 3500) : summarySource,
    technicalSkills: buckets.technicalSkills,
    programmingLanguages: buckets.programmingLanguages,
    frameworks: buckets.frameworks,
    toolsAndTechnologies: buckets.toolsAndTechnologies,
    softSkills: buckets.softSkills,
    education,
    certifications,
    projects,
    workExperience,
  };
}
