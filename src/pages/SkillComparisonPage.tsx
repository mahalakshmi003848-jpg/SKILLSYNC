import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FilePlus2,
  Info,
  Search,
  XCircle,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { AnalyzedSkill, SkillMatchStatus } from '../types/skillsync';
import { getAdditionalResumeSkills } from '../utils/skillMatcher';

const CATEGORIES = ['All', 'Language', 'Framework', 'Tool & Cloud', 'Core Concept', 'Soft Skill'] as const;

export function SkillComparisonPage() {
  const { activeAnalysis, navigate, loadDemoSampleAnalysis } = useWorkspace();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | SkillMatchStatus>('all');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [showMethodology, setShowMethodology] = useState(false);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredSkills = useMemo(() => {
    if (!activeAnalysis) return [];
    const q = searchQuery.trim().toLowerCase();
    return activeAnalysis.skills.filter((s) => {
      if (categoryFilter !== 'All' && s.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.resumeEvidence.toLowerCase().includes(q) &&
        !s.whyItMatters.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [activeAnalysis, searchQuery, categoryFilter, statusFilter]);

  if (!activeAnalysis) {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-10 text-center max-w-2xl mx-auto">
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">
          No active skill comparison
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Run a resume and job description analysis to inspect matched, partial, and missing skills.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('analyze')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#A78BFA] text-[#09090D] text-sm font-semibold hover:bg-[#818CF8]"
          >
            <FilePlus2 className="w-4 h-4" />
            <span>New Analysis</span>
          </button>
          <button
            type="button"
            onClick={loadDemoSampleAnalysis}
            className="px-5 py-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-sm font-medium text-[var(--text-primary)]"
          >
            Load Sample Demonstration
          </button>
        </div>
      </div>
    );
  }

  const matched = filteredSkills.filter((s) => s.status === 'matched');
  const partial = filteredSkills.filter((s) => s.status === 'partial');
  const missing = filteredSkills.filter((s) => s.status === 'missing');
  const additionalResumeSkills = getAdditionalResumeSkills(
    activeAnalysis.resumeSnapshot,
    activeAnalysis.skills
  );

  const renderSkillGroup = (
    title: string,
    subtitle: string,
    items: AnalyzedSkill[],
    status: SkillMatchStatus
  ) => {
    if (items.length === 0) return null;

    const StatusIcon =
      status === 'matched' ? CheckCircle2 : status === 'partial' ? AlertTriangle : XCircle;
    const accentColor =
      status === 'matched'
        ? 'text-[#34D399]'
        : status === 'partial'
          ? 'text-[#FBBF24]'
          : 'text-[#FB7185]';

    return (
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-2.5">
          <div className="flex items-center gap-2.5">
            <StatusIcon className={`w-4 h-4 ${accentColor}`} />
            <h2 className="text-base font-semibold text-[var(--text-primary)]">{title}</h2>
            <span className="text-xs text-[var(--text-secondary)]">· {subtitle}</span>
          </div>
          <span className="font-mono-metric text-xs text-[var(--text-secondary)]">
            {items.length} skills
          </span>
        </div>

        <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] overflow-hidden">
          {items.map((skill) => {
            const expanded = Boolean(expandedIds[skill.id]);
            return (
              <div key={skill.id} className="transition-colors">
                <button
                  type="button"
                  onClick={() => toggleExpand(skill.id)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[var(--bg-elevated)]/50 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <span className="text-sm font-semibold text-[var(--text-primary)]">
                        {skill.name}
                      </span>
                      <span className="text-xs text-[var(--text-secondary)]">
                        · {skill.category} ·{' '}
                        <span
                          className={
                            skill.importance === 'mandatory'
                              ? 'text-[#A78BFA] font-medium'
                              : 'text-[var(--text-secondary)]'
                          }
                        >
                          {skill.importance === 'mandatory' ? 'Mandatory (2x)' : 'Preferred (1x)'}
                        </span>
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-secondary)] line-clamp-1">
                      {status === 'matched'
                        ? skill.resumeEvidence
                        : status === 'partial'
                          ? skill.gapExplanation || skill.resumeEvidence
                          : skill.whyItMatters}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`text-xs font-medium capitalize ${accentColor}`}>
                      {skill.status}
                    </span>
                    {expanded ? (
                      <ChevronUp className="w-4 h-4 text-[var(--text-secondary)]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[var(--text-secondary)]" />
                    )}
                  </div>
                </button>

                {expanded && (
                  <div className="px-5 pb-5 pt-2 bg-[var(--bg-main)]/60 border-t border-[var(--border-subtle)] grid md:grid-cols-2 gap-4 text-xs">
                    {status === 'matched' && (
                      <>
                        <div>
                          <p className="font-medium text-[var(--text-secondary)]">Resume Evidence</p>
                          <p className="mt-1 text-[var(--text-primary)] leading-relaxed">
                            {skill.resumeEvidence}
                          </p>
                        </div>
                        <div>
                          <p className="font-medium text-[var(--text-secondary)]">
                            Associated Project / Experience
                          </p>
                          <p className="mt-1 text-[var(--text-primary)] leading-relaxed">
                            {skill.associatedContext || 'Evidenced in resume experience'}
                          </p>
                          {skill.detectedProficiency && (
                            <p className="mt-2 text-[#34D399]">
                              Observed depth: {skill.detectedProficiency}
                            </p>
                          )}
                        </div>
                      </>
                    )}

                    {status === 'partial' && (
                      <>
                        <div>
                          <p className="font-medium text-[var(--text-secondary)]">
                            Existing Resume Evidence
                          </p>
                          <p className="mt-1 text-[var(--text-primary)] leading-relaxed">
                            {skill.resumeEvidence}
                          </p>
                          {skill.associatedContext && (
                            <p className="mt-1.5 text-[var(--text-secondary)]">
                              Context: {skill.associatedContext}
                            </p>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-[var(--text-secondary)]">
                            Additional Experience Needed
                          </p>
                          <p className="mt-1 text-[var(--text-primary)] leading-relaxed">
                            {skill.gapExplanation}
                          </p>
                          {skill.improvementAction && (
                            <p className="mt-2 text-[#FBBF24]">
                              Recommended action: {skill.improvementAction}
                            </p>
                          )}
                        </div>
                      </>
                    )}

                    {status === 'missing' && (
                      <>
                        <div>
                          <p className="font-medium text-[var(--text-secondary)]">
                            Why It Matters for {activeAnalysis.jobTitle}
                          </p>
                          <p className="mt-1 text-[var(--text-primary)] leading-relaxed">
                            {skill.whyItMatters}
                          </p>
                        </div>
                        <div>
                          <p className="font-medium text-[var(--text-secondary)]">
                            Recommended Way to Acquire It
                          </p>
                          <p className="mt-1 text-[var(--text-primary)] leading-relaxed">
                            {skill.recommendedAcquisition || skill.improvementAction}
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header + Score Strip */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <p className="text-xs font-medium text-[#A78BFA]">
            Skill Intelligence{activeAnalysis.isDemoSample ? ' · Sample Demonstration' : ''}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            {activeAnalysis.jobTitle}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Compared against {activeAnalysis.resumeSummary.fileName}
            {activeAnalysis.companyName ? ` · ${activeAnalysis.companyName}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 py-2.5 flex items-center gap-4">
            <div>
              <p className="text-[11px] text-[var(--text-secondary)]">Weighted Score</p>
              <p className="font-mono-metric text-xl font-semibold text-[var(--text-primary)]">
                {activeAnalysis.scoring.calculable && activeAnalysis.scoring.matchScore !== null
                  ? `${activeAnalysis.scoring.matchScore}%`
                  : 'N/A'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowMethodology((m) => !m)}
              className="inline-flex items-center gap-1 text-xs text-[#A78BFA] hover:underline"
            >
              <Info className="w-3.5 h-3.5" />
              <span>Scoring formula</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => navigate('roadmap')}
            className="px-4 py-2.5 rounded-lg bg-[#A78BFA] text-[#09090D] text-xs font-semibold hover:bg-[#818CF8] transition-colors whitespace-nowrap"
          >
            View Learning Roadmap
          </button>
        </div>
      </div>

      {/* Scoring Methodology Panel */}
      {showMethodology && (
        <div className="rounded-xl border border-[#A78BFA]/30 bg-[var(--bg-secondary)] p-5 text-xs space-y-2">
          <p className="font-semibold text-[var(--text-primary)]">
            Transparent Weighted Scoring Methodology
          </p>
          <p className="text-[var(--text-secondary)] leading-relaxed">
            Weighted Match Score = (Total Earned Skill Weight / Total Required Skill Weight) × 100.
            Mandatory skills carry a weight of {activeAnalysis.scoring.mandatoryWeight}, and preferred
            skills carry a weight of {activeAnalysis.scoring.preferredWeight}. Matched skills receive
            100% credit, partial matches receive 50% credit, and missing skills receive 0%.
          </p>
          <p className="font-mono-metric text-[var(--text-primary)]">
            Current calculation: {activeAnalysis.scoring.earnedWeight} earned /{' '}
            {activeAnalysis.scoring.totalWeight} total weight ={' '}
            {activeAnalysis.scoring.matchScore !== null ? `${activeAnalysis.scoring.matchScore}%` : 'N/A'}
          </p>
        </div>
      )}

      {/* Uncalculable Warning if no skills identified */}
      {!activeAnalysis.scoring.calculable && (
        <div className="rounded-xl border border-[#FBBF24]/35 bg-[#FBBF24]/10 p-5 text-sm text-[var(--text-primary)]">
          {activeAnalysis.scoring.uncalculableReason ||
            'No identifiable skills were found in the target job description to calculate a reliable score.'}
        </div>
      )}

      {/* AI Career Readiness Insights */}
      {activeAnalysis.insights && (
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Career Readiness Assessment
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
              {activeAnalysis.insights.overallAssessment}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5 border-t border-[var(--border-subtle)] pt-5 text-xs">
            <div>
              <p className="font-semibold text-[#34D399]">Strongest Skill Areas</p>
              <ul className="mt-2 space-y-1.5 text-[var(--text-secondary)]">
                {activeAnalysis.insights.strongestAreas.map((item, i) => (
                  <li key={i} className="leading-relaxed">
                    · {item}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-semibold text-[#FB7185]">Critical Missing Skills</p>
              <ul className="mt-2 space-y-1.5 text-[var(--text-secondary)]">
                {activeAnalysis.insights.importantMissingSkills.map((item, i) => (
                  <li key={i} className="leading-relaxed">
                    · {item}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-semibold text-[#A78BFA]">Suggested Next Steps</p>
              <ul className="mt-2 space-y-1.5 text-[var(--text-secondary)]">
                {activeAnalysis.insights.suggestedNextSteps.map((item, i) => (
                  <li key={i} className="leading-relaxed">
                    · {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter skills by name or evidence..."
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[#A78BFA]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)]">
            {(['all', 'matched', 'partial', 'missing'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 text-xs font-medium rounded-md capitalize transition-colors ${
                  statusFilter === st
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by skill category"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[#A78BFA]"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grouped Skill Matrices */}
      <div className="space-y-8">
        {renderSkillGroup(
          'Matched Skills',
          'Supported by project, internship, or work evidence',
          matched,
          'matched'
        )}
        {renderSkillGroup(
          'Partial Skills',
          'Present in resume, needs deeper applied proficiency',
          partial,
          'partial'
        )}
        {renderSkillGroup(
          'Missing Skills',
          'Required or preferred by role, absent from resume',
          missing,
          'missing'
        )}

        {filteredSkills.length === 0 && (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-8 text-center text-sm text-[var(--text-secondary)]">
            No skills match your current search or filter selection.
          </div>
        )}

        {additionalResumeSkills.length > 0 && (
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 space-y-3">
            <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-2.5">
              <div>
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Additional Resume Skills
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Skills identified in your resume outside the explicit requirements of {activeAnalysis.jobTitle}
                </p>
              </div>
              <span className="font-mono-metric text-xs text-[var(--text-secondary)]">
                {additionalResumeSkills.length} extra skills
              </span>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {additionalResumeSkills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] text-xs text-[var(--text-primary)]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
