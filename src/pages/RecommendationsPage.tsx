import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  ExternalLink,
  FilePlus2,
  FolderGit2,
  GraduationCap,
  Loader2,
  Map,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Terminal,
  Video,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { AnalyzedSkill, LearningResource } from '../types/skillsync';
import { formatRelativeDate } from '../utils/scoring';

type TypeFilterKey = 'All' | 'Documentation' | 'Courses' | 'Tutorials' | 'Videos';

const TYPE_FILTERS: TypeFilterKey[] = ['All', 'Documentation', 'Courses', 'Tutorials', 'Videos'];

function matchesTypeFilter(res: LearningResource, filter: TypeFilterKey): boolean {
  if (filter === 'All') return true;
  if (filter === 'Documentation') {
    return res.resourceType === 'Documentation' || res.resourceType === 'Reference';
  }
  if (filter === 'Courses') {
    return res.resourceType === 'Course';
  }
  if (filter === 'Tutorials') {
    return (
      res.resourceType === 'Tutorial' ||
      res.resourceType === 'Interactive Guide' ||
      res.resourceType === 'Repository'
    );
  }
  if (filter === 'Videos') {
    return res.resourceType === 'Video';
  }
  return true;
}

function PlatformIcon({ platform, type }: { platform: string; type: string }) {
  if (type === 'Video') return <Video className="w-4 h-4 text-[#A78BFA]" />;
  if (type === 'Course') return <GraduationCap className="w-4 h-4 text-[#818CF8]" />;
  if (platform.toLowerCase().includes('github')) {
    return <Code2 className="w-4 h-4 text-[#34D399]" />;
  }
  if (type === 'Tutorial' || type === 'Interactive Guide') {
    return <Terminal className="w-4 h-4 text-[#60A5FA]" />;
  }
  return <BookOpen className="w-4 h-4 text-[#A78BFA]" />;
}

export function RecommendationsPage() {
  const {
    analyses,
    activeAnalysis,
    setActiveAnalysisId,
    regenerateRecommendations,
    linkProjectToRoadmap,
    navigate,
    loadDemoSampleAnalysis,
    pushToast,
  } = useWorkspace();

  const [searchQuery, setSearchQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<TypeFilterKey>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All');
  const [expandedProject, setExpandedProject] = useState<Record<string, boolean>>({});
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const attemptedAutoIds = useRef<Set<string>>(new Set());

  const hasSkillGaps = useMemo(() => {
    if (!activeAnalysis) return false;
    return activeAnalysis.skills.some(
      (s) => s.status === 'missing' || s.status === 'partial'
    );
  }, [activeAnalysis]);

  const handleGenerate = useCallback(
    async (isManual = false) => {
      if (!activeAnalysis) return;
      setGenError(null);
      setGenerating(true);
      try {
        const result = await regenerateRecommendations(activeAnalysis.id);
        if (isManual && (result.resources.length > 0 || result.projects.length > 0)) {
          pushToast('success', 'Recommendations and portfolio projects updated.');
        }
      } catch (err: unknown) {
        setGenError(
          err instanceof Error ? err.message : 'Unable to generate recommendations.'
        );
      } finally {
        setGenerating(false);
      }
    },
    [activeAnalysis, regenerateRecommendations, pushToast]
  );

  // Reset filters when switching analyses and auto-generate once if gaps exist with empty recommendations
  useEffect(() => {
    setSearchQuery('');
    setPlatformFilter('All');
    setTypeFilter('All');
    setDifficultyFilter('All');
    setGenError(null);

    if (!activeAnalysis) return;
    if (
      activeAnalysis.scoring.calculable &&
      activeAnalysis.skills.length > 0 &&
      (activeAnalysis.resources.length === 0 || activeAnalysis.projects.length === 0) &&
      !attemptedAutoIds.current.has(activeAnalysis.id)
    ) {
      attemptedAutoIds.current.add(activeAnalysis.id);
      handleGenerate(false);
    }
  }, [activeAnalysis?.id]);

  // Priority Skills ranking: missing mandatory -> partial mandatory -> missing preferred -> partial preferred
  const prioritySkills = useMemo(() => {
    if (!activeAnalysis) return [];
    const rankWeight = (s: AnalyzedSkill): number => {
      if (s.status === 'missing' && s.importance === 'mandatory') return 0;
      if (s.status === 'partial' && s.importance === 'mandatory') return 1;
      if (s.status === 'missing' && s.importance === 'preferred') return 2;
      if (s.status === 'partial' && s.importance === 'preferred') return 3;
      return 4;
    };
    return activeAnalysis.skills
      .filter((s) => s.status === 'missing' || s.status === 'partial')
      .sort((a, b) => rankWeight(a) - rankWeight(b))
      .slice(0, 6);
  }, [activeAnalysis]);

  const platforms = useMemo(() => {
    if (!activeAnalysis) return ['All'];
    const set = new Set(activeAnalysis.resources.map((r) => r.platform).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [activeAnalysis]);

  const filteredResources = useMemo(() => {
    if (!activeAnalysis) return [];
    const q = searchQuery.trim().toLowerCase();
    return activeAnalysis.resources.filter((r) => {
      if (platformFilter !== 'All' && r.platform !== platformFilter) return false;
      if (!matchesTypeFilter(r, typeFilter)) return false;
      if (difficultyFilter !== 'All' && r.difficulty !== difficultyFilter) return false;
      if (
        q &&
        !r.skillName.toLowerCase().includes(q) &&
        !r.title.toLowerCase().includes(q) &&
        !(r.description || '').toLowerCase().includes(q) &&
        !r.platform.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [activeAnalysis, searchQuery, platformFilter, typeFilter, difficultyFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    platformFilter !== 'All' ||
    typeFilter !== 'All' ||
    difficultyFilter !== 'All';

  const resetFilters = () => {
    setSearchQuery('');
    setPlatformFilter('All');
    setTypeFilter('All');
    setDifficultyFilter('All');
  };

  if (!activeAnalysis) {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-10 text-center max-w-2xl mx-auto">
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">
          No recommendations available yet
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Run an analysis to receive curated learning resources and portfolio project blueprints.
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

  const matchedSkills = activeAnalysis.skills.filter((s) => s.status === 'matched');
  const isEmptyData =
    activeAnalysis.resources.length === 0 && activeAnalysis.projects.length === 0;

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <p className="text-xs font-medium text-[#A78BFA]">
            Targeted Growth · {activeAnalysis.jobTitle}
            {activeAnalysis.isDemoSample ? ' · Sample Demonstration' : ''}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Resources &amp; Project Recommendations
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Your personalized collection of learning resources and practical projects to close your skill gaps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {analyses.length > 1 && (
            <select
              value={activeAnalysis.id}
              onChange={(e) => setActiveAnalysisId(e.target.value)}
              aria-label="Select saved analysis recommendations"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[#A78BFA]"
            >
              {analyses.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.jobTitle} ({formatRelativeDate(a.createdAt)})
                </option>
              ))}
            </select>
          )}

          {activeAnalysis.scoring.calculable && (
            <button
              type="button"
              onClick={() => handleGenerate(true)}
              disabled={generating}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-xs font-medium text-[var(--text-primary)] hover:border-[#A78BFA] transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
              <span>{generating ? 'Generating...' : 'Refresh Recommendations'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Uncalculable Warning */}
      {!activeAnalysis.scoring.calculable ? (
        <div className="rounded-xl border border-[#FBBF24]/35 bg-[#FBBF24]/10 p-6 space-y-3">
          <div className="flex items-start gap-2.5 text-sm text-[var(--text-primary)]">
            <AlertCircle className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Recommendations unavailable for this analysis</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {activeAnalysis.scoring.uncalculableReason ||
                  'No identifiable job skills were found in the submitted job description.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('analyze')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#A78BFA] text-[#09090D] text-xs font-semibold hover:bg-[#818CF8]"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            <span>Run New Analysis</span>
          </button>
        </div>
      ) : generating && isEmptyData ? (
        /* Generating state */
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-10 text-center space-y-3">
          <Loader2 className="w-7 h-7 text-[#A78BFA] animate-spin mx-auto" />
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Curating personalized resources &amp; portfolio projects
          </h2>
          <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
            Matching verified documentation, courses, and hands-on build blueprints to your skill
            gaps for {activeAnalysis.jobTitle}.
          </p>
        </div>
      ) : genError && isEmptyData ? (
        /* Case C: Generation failed error with Retry Generation */
        <div className="rounded-xl border border-[#FB7185]/35 bg-[#FB7185]/10 p-6 space-y-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#FB7185] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Recommendation generation failed
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{genError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleGenerate(true)}
            disabled={generating}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#A78BFA] text-[#09090D] text-xs font-semibold hover:bg-[#818CF8]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
            <span>Retry Generation</span>
          </button>
        </div>
      ) : (
        <>
          {/* Inline error banner if refresh failed while existing items are shown */}
          {genError && (
            <div className="rounded-lg border border-[#FB7185]/35 bg-[#FB7185]/10 p-3.5 text-xs text-[#FB7185] flex items-center justify-between gap-3">
              <span>{genError}</span>
              <button
                type="button"
                onClick={() => handleGenerate(true)}
                className="font-semibold underline whitespace-nowrap"
              >
                Retry Generation
              </button>
            </div>
          )}

          {/* Case B: No missing or partial skills exist */}
          {!hasSkillGaps && (
            <div className="space-y-6">
              <div className="rounded-xl border border-[#34D399]/35 bg-[#34D399]/10 p-6 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#34D399] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">
                    Your skills currently align with the identified requirements for this role.
                  </h2>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    Explore optional advanced learning modules, portfolio enhancement projects,
                    interview preparation, and technical challenges below.
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                    <Briefcase className="w-4 h-4 text-[#34D399]" />
                    <h3>Interview Preparation Resources</h3>
                  </div>
                  <ul className="space-y-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                    {matchedSkills.slice(0, 4).map((s) => (
                      <li key={s.id}>
                        · Prepare system design &amp; STAR stories for{' '}
                        <span className="text-[var(--text-primary)] font-medium">{s.name}</span>{' '}
                        using {s.associatedContext || s.resumeEvidence}.
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                    <Sparkles className="w-4 h-4 text-[#A78BFA]" />
                    <h3>Advanced Technical Challenges</h3>
                  </div>
                  <ul className="space-y-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                    {(activeAnalysis.insights?.suggestedNextSteps?.length
                      ? activeAnalysis.insights.suggestedNextSteps
                      : [
                          `Benchmark latency, test coverage, and observability on a ${activeAnalysis.jobTitle} workload.`,
                          'Publish architecture decision records (ADRs) for your strongest repositories.',
                        ]
                    ).map((step, i) => (
                      <li key={i}>· {step}</li>
                    ))}
                  </ul>
                </section>
              </div>
            </div>
          )}

          {/* Priority Skills Section (when skill gaps exist) */}
          {prioritySkills.length > 0 && (
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                <div>
                  <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                    Your Priority Skills
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Ranked by mandatory requirement weight, missing vs. partial proof, and skill dependencies. Click a skill to filter resources.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('roadmap')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A78BFA] hover:underline whitespace-nowrap"
                >
                  <Map className="w-3.5 h-3.5" />
                  <span>Open Learning Roadmap →</span>
                </button>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {prioritySkills.map((sk, idx) => (
                  <button
                    key={sk.id}
                    type="button"
                    onClick={() => setSearchQuery(sk.name)}
                    className="text-left rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 hover:border-[#A78BFA]/60 transition-colors space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-metric text-xs text-[#A78BFA]">
                        #0{idx + 1} · {sk.importance === 'mandatory' ? 'Mandatory' : 'Preferred'}
                      </span>
                      <span
                        className={`text-xs font-medium capitalize ${
                          sk.status === 'missing' ? 'text-[#FB7185]' : 'text-[#FBBF24]'
                        }`}
                      >
                        {sk.status}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{sk.name}</p>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                      {sk.whyItMatters || sk.gapExplanation || sk.improvementAction}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Learning Resources Section */}
          <section className="space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                  Learning Resources ({filteredResources.length})
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Verified documentation, courses, tutorials, and guides mapped to your gaps and roadmap tasks.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search skill or resource..."
                    aria-label="Search learning resources"
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-[#A78BFA]"
                  />
                </div>

                <select
                  value={platformFilter}
                  onChange={(e) => setPlatformFilter(e.target.value)}
                  aria-label="Filter resources by platform"
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1.5 text-xs focus:outline-none focus:border-[#A78BFA]"
                >
                  {platforms.map((p) => (
                    <option key={p} value={p}>
                      {p === 'All' ? 'All Platforms' : p}
                    </option>
                  ))}
                </select>

                <select
                  value={difficultyFilter}
                  onChange={(e) => setDifficultyFilter(e.target.value)}
                  aria-label="Filter resources by difficulty"
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1.5 text-xs focus:outline-none focus:border-[#A78BFA]"
                >
                  {['All', 'Beginner', 'Intermediate', 'Advanced'].map((d) => (
                    <option key={d} value={d}>
                      {d === 'All' ? 'All Levels' : d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Type filter bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)]">
                {TYPE_FILTERS.map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTypeFilter(tf)}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                      typeFilter === tf
                        ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-medium text-[#A78BFA] hover:underline"
                >
                  Reset filters
                </button>
              )}
            </div>

            {activeAnalysis.resources.length === 0 ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-8 text-center space-y-3">
                <p className="text-sm text-[var(--text-secondary)]">
                  No learning resources were stored on this analysis yet.
                </p>
                <button
                  type="button"
                  onClick={() => handleGenerate(true)}
                  disabled={generating}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#A78BFA] text-[#09090D] text-xs font-semibold hover:bg-[#818CF8]"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
                  <span>Generate Learning Resources</span>
                </button>
              </div>
            ) : filteredResources.length === 0 ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--text-secondary)]">
                <span>No resources match the selected search or filters.</span>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-medium text-[#A78BFA] hover:underline"
                >
                  Clear active filters
                </button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {filteredResources.map((res) => (
                  <div
                    key={res.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5 flex flex-col justify-between gap-4 hover:border-[#A78BFA]/45 transition-colors"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] flex items-center justify-center shrink-0">
                            <PlatformIcon platform={res.platform} type={res.resourceType} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-[#A78BFA] truncate">
                              {res.skillName} · {res.platform}
                            </p>
                            <p className="text-[11px] text-[var(--text-secondary)]">
                              {res.resourceType} · {res.difficulty}
                            </p>
                          </div>
                        </div>

                        <span className="inline-flex items-center gap-1 font-mono-metric text-xs text-[var(--text-secondary)] whitespace-nowrap shrink-0">
                          <Clock className="w-3 h-3" />
                          <span>{res.estimatedTime}</span>
                        </span>
                      </div>

                      <h3 className="text-sm font-semibold text-[var(--text-primary)] leading-snug">
                        {res.title}
                      </h3>

                      {res.description && (
                        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                          {res.description}
                        </p>
                      )}

                      {res.reason && (
                        <p className="text-xs text-[var(--text-primary)]/90 border-l-2 border-[#A78BFA]/50 pl-2.5 leading-relaxed">
                          {res.reason}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
                      <span className="text-[11px] text-[var(--text-secondary)]">
                        Synced with Roadmap
                      </span>
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] text-xs font-medium text-[var(--text-primary)] hover:border-[#A78BFA] transition-colors whitespace-nowrap"
                      >
                        <span>Open Resource</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recommended Portfolio Projects Section */}
          <section className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Recommended Portfolio Projects ({activeAnalysis.projects.length})
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Hands-on builds tailored to {activeAnalysis.jobTitle} that turn missing or partial skills into verifiable evidence.
              </p>
            </div>

            {activeAnalysis.projects.length === 0 ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-8 text-center space-y-3">
                <p className="text-sm text-[var(--text-secondary)]">
                  No portfolio project blueprints were stored on this analysis yet.
                </p>
                <button
                  type="button"
                  onClick={() => handleGenerate(true)}
                  disabled={generating}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#A78BFA] text-[#09090D] text-xs font-semibold hover:bg-[#818CF8]"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
                  <span>Generate Project Blueprints</span>
                </button>
              </div>
            ) : (
              <div className="grid lg:grid-cols-2 gap-6">
                {activeAnalysis.projects.map((proj) => {
                  const isOpen = expandedProject[proj.id] ?? false;
                  const alreadyInRoadmap = activeAnalysis.roadmap.some(
                    (r) =>
                      r.id === `proj_rm_${proj.id}` ||
                      (r.title || '').toLowerCase() === proj.title.toLowerCase()
                  );
                  const techs =
                    proj.technologies && proj.technologies.length > 0
                      ? proj.technologies
                      : proj.skillsCovered;

                  return (
                    <div
                      key={proj.id}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 flex flex-col justify-between space-y-5"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <FolderGit2 className="w-4 h-4 text-[#A78BFA] shrink-0" />
                            <h3 className="text-base font-semibold text-[var(--text-primary)]">
                              {proj.title}
                            </h3>
                          </div>
                          <span className="font-mono-metric text-xs text-[var(--text-secondary)] whitespace-nowrap">
                            {proj.difficulty} · {proj.estimatedDuration}
                          </span>
                        </div>

                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                          {proj.description}
                        </p>

                        <div className="space-y-1 text-xs">
                          <p className="text-[var(--text-primary)]">
                            <span className="text-[var(--text-secondary)]">Skills covered: </span>
                            {proj.skillsCovered.join(', ')}
                          </p>
                          {techs.length > 0 && (
                            <p className="text-[var(--text-primary)]">
                              <span className="text-[var(--text-secondary)]">Technologies: </span>
                              {techs.join(', ')}
                            </p>
                          )}
                        </div>

                        <div className="pt-3 border-t border-[var(--border-subtle)]">
                          <p className="text-xs font-medium text-[#34D399]">
                            Why This Project Is Recommended
                          </p>
                          <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                            {proj.whyRecommended || proj.expectedOutcome}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3 border-t border-[var(--border-subtle)] pt-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedProject((prev) => ({
                                ...prev,
                                [proj.id]: !isOpen,
                              }))
                            }
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)] hover:text-[#A78BFA] transition-colors"
                          >
                            <span>View Project Details ({proj.milestones.length} milestones)</span>
                            {isOpen ? (
                              <ChevronUp className="w-4 h-4 text-[var(--text-secondary)]" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-[var(--text-secondary)]" />
                            )}
                          </button>

                          {alreadyInRoadmap ? (
                            <button
                              type="button"
                              onClick={() => navigate('roadmap')}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#34D399]/35 bg-[#34D399]/10 text-xs font-medium text-[#34D399]"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>In Learning Roadmap</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => linkProjectToRoadmap(activeAnalysis.id, proj.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] text-xs font-medium text-[var(--text-primary)] hover:border-[#A78BFA] transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5 text-[#A78BFA]" />
                              <span>Add to Roadmap</span>
                            </button>
                          )}
                        </div>

                        {isOpen && (
                          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] p-4 space-y-3 text-xs">
                            <div>
                              <p className="font-medium text-[var(--text-primary)]">
                                Expected Deliverables &amp; Career Outcome
                              </p>
                              <p className="mt-1 text-[var(--text-secondary)] leading-relaxed">
                                {proj.expectedOutcome}
                              </p>
                            </div>

                            {proj.milestones.length > 0 && (
                              <div>
                                <p className="font-medium text-[var(--text-primary)]">
                                  Implementation Milestones
                                </p>
                                <ol className="mt-2 space-y-1.5 text-[var(--text-secondary)]">
                                  {proj.milestones.map((m, i) => (
                                    <li key={i} className="flex items-start gap-2.5">
                                      <span className="font-mono-metric text-[#A78BFA] shrink-0">
                                        0{i + 1}.
                                      </span>
                                      <span className="leading-relaxed">{m}</span>
                                    </li>
                                  ))}
                                </ol>
                              </div>
                            )}

                            {proj.resourceUrl && (
                              <div className="pt-2 border-t border-[var(--border-subtle)] flex justify-end">
                                <a
                                  href={proj.resourceUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 font-medium text-[#A78BFA] hover:underline"
                                >
                                  <span>Reference Documentation / GitHub</span>
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
