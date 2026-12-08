import { AnalyzedSkill, ScoringBreakdown } from '../types/skillsync';

export function recalculateScoring(
  skills: AnalyzedSkill[],
  mandatoryWeight: number,
  preferredWeight: number
): ScoringBreakdown {
  if (!skills.length) {
    return {
      calculable: false,
      uncalculableReason: 'No identifiable skills were available to calculate a readiness score.',
      matchScore: null,
      mandatoryWeight,
      preferredWeight,
      earnedWeight: 0,
      totalWeight: 0,
      mandatoryMatched: 0,
      mandatoryPartial: 0,
      mandatoryMissing: 0,
      preferredMatched: 0,
      preferredPartial: 0,
      preferredMissing: 0,
    };
  }

  let earnedWeight = 0;
  let totalWeight = 0;
  let mandatoryMatched = 0;
  let mandatoryPartial = 0;
  let mandatoryMissing = 0;
  let preferredMatched = 0;
  let preferredPartial = 0;
  let preferredMissing = 0;

  for (const s of skills) {
    const w = s.importance === 'mandatory' ? mandatoryWeight : preferredWeight;
    totalWeight += w;
    if (s.status === 'matched') {
      earnedWeight += w;
      if (s.importance === 'mandatory') mandatoryMatched++;
      else preferredMatched++;
    } else if (s.status === 'partial') {
      earnedWeight += w * 0.5;
      if (s.importance === 'mandatory') mandatoryPartial++;
      else preferredPartial++;
    } else {
      if (s.importance === 'mandatory') mandatoryMissing++;
      else preferredMissing++;
    }
  }

  const calculable = totalWeight > 0;
  return {
    calculable,
    matchScore: calculable ? Math.round((earnedWeight / totalWeight) * 100) : null,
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
  };
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
