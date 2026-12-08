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
  ExternalLink,
  FilePlus2,
  FolderGit2,
  Loader2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { RoadmapItem, RoadmapPhaseKey } from '../types/skillsync';
import { formatRelativeDate } from '../utils/scoring';

const PHASES: Array<{
  key: RoadmapPhaseKey;
  label: string;
  summary: string;
}> = [
  {
    key: 'Phase 1 – Foundation',
    label: 'Phase 1: Foundation',
    summary: 'Learn essential concepts, understand fundamentals, and complete beginner exercises.',
  },
  {
    key: 'Phase 2 – Skill Development',
    label: 'Phase 2: Skill Development',
    summary: 'Follow structured tutorials, practice technical exercises, and complete intermediate challenges.',
  },
  {
    key: 'Phase 3 – Practical Application',
    label: 'Phase 3: Practical Projects',
    summary: 'Build real projects using identified gap skills with concrete implementation milestones.',
  },
  {
    key: 'Phase 4 – Job Readiness',
    label: 'Phase 4: Job Readiness',
    summary: 'Technical interview preparation, skill assessment exercises, and resume/portfolio proof.',
  },
];

export function LearningRoadmapPage() {
  const {
    analyses,
    activeAnalysis,
    setActiveAnalysisId,
    toggleRoadmapItem,
    regenerateRoadmap,
    navigate,
    loadDemoSampleAnalysis,
    pushToast,
  } = useWorkspace();

  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const attemptedAutoIds = useRef<Set<string>>(new Set());

  const hasSkillGaps = useMemo(() => {
    if (!activeAnalysis) return false;
    return activeAnalysis.skills.some(
      (s) => s.status === 'missing' || s.status === 'partial'
    );
  }, [activeAnalysis]);

  const handleGenerateRoadmap = useCallback(
    async (isRetry = false) => {
      if (!activeAnalysis) return;
      setGenError(null);
      setGenerating(true);
      try {
        const next = await regenerateRoadmap(activeAnalysis.id);
        if (next.length > 0 && isRetry) {
          pushToast('success', 'Learning roadmap generated and saved.');
        }
      } catch (err: unknown) {
        setGenError(
          err instanceof Error ? err.message : 'Could not generate your learning roadmap.'
        );
      } finally {
        setGenerating(false);
      }
    },
    [activeAnalysis, regenerateRoadmap, pushToast]
  );

  // Automatically recover/generate roadmap once if an analysis has skill gaps but an empty roadmap
  useEffect(() => {
    setGenError(null);
    if (!activeAnalysis) return;
    if (
      activeAnalysis.scoring.calculable &&
      hasSkillGaps &&
      activeAnalysis.roadmap.length === 0 &&
      !attemptedAutoIds.current.has(activeAnalysis.id)
    ) {
      attemptedAutoIds.current.add(activeAnalysis.id);
      handleGenerateRoadmap(false);
    }
  }, [activeAnalysis, hasSkillGaps, handleGenerateRoadmap]);

  // Expand the first incomplete task when switching analyses
  useEffect(() => {
    if (!activeAnalysis || activeAnalysis.roadmap.length === 0) return;
    const firstOpen =
      activeAnalysis.roadmap.find((item) => !item.completed) ?? activeAnalysis.roadmap[0];
    setExpandedIds({ [firstOpen.id]: true });
  }, [activeAnalysis?.id, activeAnalysis?.roadmap.length]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (!activeAnalysis) {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-10 text-center max-w-2xl mx-auto">
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">
          No roadmap generated yet
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Complete a skill gap analysis to generate a personalized 4-phase learning roadmap.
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

  const items = activeAnalysis.roadmap;
  const totalHours = items.reduce((acc, item) => acc + (Number(item.estimatedHours) || 0), 0);
  const completedItems = items.filter((i) => i.completed);
  const remainingCount = items.length - completedItems.length;
  const completedHours = completedItems.reduce(
    (acc, item) => acc + (Number(item.estimatedHours) || 0),
    0
  );
  const completionPct =
    items.length > 0 ? Math.round((completedItems.length / items.length) * 100) : 0;

  const missingSkills = activeAnalysis.skills.filter((s) => s.status === 'missing');
  const partialSkills = activeAnalysis.skills.filter((s) => s.status === 'partial');
  const matchedSkills = activeAnalysis.skills.filter((s) => s.status === 'matched');

  const difficultyLabel = (item: RoadmapItem): string => {
    if (item.difficulty) return item.difficulty;
    if (item.phase === 'Phase 1 – Foundation') return 'Beginner';
    if (item.phase === 'Phase 4 – Job Readiness') return 'Advanced';
    return 'Intermediate';
  };

  return (
    <div className="space-y-8">
      {/* Header + Independent Analysis Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#A78BFA]">
            Personalized Learning Path{activeAnalysis.isDemoSample ? ' · Sample Demonstration' : ''}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Roadmap for {activeAnalysis.jobTitle}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Built from {missingSkills.length} missing and {partialSkills.length} partial skill gaps,
            ordered by role importance and dependencies.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {analyses.length > 1 && (
            <select
              value={activeAnalysis.id}
              onChange={(e) => setActiveAnalysisId(e.target.value)}
              aria-label="Select saved analysis roadmap"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[#A78BFA]"
            >
              {analyses.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.jobTitle} ({formatRelativeDate(a.createdAt)})
                </option>
              ))}
            </select>
          )}

          {hasSkillGaps && (
            <button
              type="button"
              onClick={() => handleGenerateRoadmap(true)}
              disabled={generating}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-xs font-medium text-[var(--text-primary)] hover:border-[#A78BFA] transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
              <span>{generating ? 'Generating...' : 'Regenerate Plan'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Summary Metrics Strip */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5 space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div>
            <p className="text-[11px] text-[var(--text-secondary)]">Total Learning Hours</p>
            <p className="mt-1 font-mono-metric text-lg font-semibold text-[var(--text-primary)]">
              {totalHours} hrs
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--text-secondary)]">Total Tasks</p>
            <p className="mt-1 font-mono-metric text-lg font-semibold text-[var(--text-primary)]">
              {items.length}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--text-secondary)]">Completed Tasks</p>
            <p className="mt-1 font-mono-metric text-lg font-semibold text-[#34D399]">
              {completedItems.length}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--text-secondary)]">Remaining Tasks</p>
            <p className="mt-1 font-mono-metric text-lg font-semibold text-[#FBBF24]">
              {remainingCount}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--text-secondary)]">Hours Logged</p>
            <p className="mt-1 font-mono-metric text-lg font-semibold text-[#A78BFA]">
              {completedHours} hrs
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--text-secondary)]">Overall Completion</p>
            <p className="mt-1 font-mono-metric text-lg font-semibold text-[#34D399]">
              {completionPct}%
            </p>
          </div>
        </div>

        <div className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)]">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Roadmap Progress</span>
            <span className="font-mono-metric text-[var(--text-primary)]">
              {completedItems.length} / {items.length} tasks ({completionPct}%)
            </span>
          </div>
          <div className="h-2 w-full rounded-md bg-[var(--bg-main)] border border-[var(--border-subtle)] overflow-hidden">
            <div
              className="h-full bg-[#34D399] transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* State 1: Uncalculable analysis */}
      {!activeAnalysis.scoring.calculable ? (
        <div className="rounded-xl border border-[#FBBF24]/35 bg-[#FBBF24]/10 p-6 space-y-3">
          <div className="flex items-start gap-2.5 text-sm text-[var(--text-primary)]">
            <AlertCircle className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Roadmap unavailable for this analysis</p>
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
      ) : generating && items.length === 0 ? (
        /* State 2: Generating roadmap from saved skill gaps */
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-10 text-center space-y-3">
          <Loader2 className="w-7 h-7 text-[#A78BFA] animate-spin mx-auto" />
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Building your personalized 4-phase learning roadmap
          </h2>
          <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
            Mapping {missingSkills.length} missing and {partialSkills.length} partial skills across
            foundation, skill development, practical projects, and job readiness.
          </p>
        </div>
      ) : genError && items.length === 0 ? (
        /* State 3: Error state with Retry Generation */
        <div className="rounded-xl border border-[#FB7185]/35 bg-[#FB7185]/10 p-6 space-y-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#FB7185] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Roadmap generation failed
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{genError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleGenerateRoadmap(true)}
            disabled={generating}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#A78BFA] text-[#09090D] text-xs font-semibold hover:bg-[#818CF8] transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
            <span>Retry Generation</span>
          </button>
        </div>
      ) : items.length === 0 && hasSkillGaps ? (
        /* State 4: Gaps exist but roadmap hasn't been generated yet */
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-8 text-center space-y-4">
          <AlertCircle className="w-6 h-6 text-[#FBBF24] mx-auto" />
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Skill gaps detected without an active learning plan
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)] max-w-lg mx-auto">
              This analysis identified {missingSkills.length} missing and {partialSkills.length}{' '}
              partial skills. Generate your personalized 4-phase roadmap below.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleGenerateRoadmap(true)}
            disabled={generating}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#A78BFA] text-[#09090D] text-xs font-semibold hover:bg-[#818CF8]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
            <span>Retry Generation</span>
          </button>
        </div>
      ) : items.length === 0 && !hasSkillGaps ? (
        /* State 5: Genuinely aligned (0 missing & 0 partial skills) */
        <div className="space-y-6">
          <div className="rounded-xl border border-[#34D399]/35 bg-[#34D399]/10 p-6 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#34D399] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                You&apos;re already aligned with the identified requirements for this role.
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                All {matchedSkills.length} tracked requirements for {activeAnalysis.jobTitle} are
                already supported by your resume evidence. Focus on senior-depth proof, portfolio
                polish, and interview execution below.
              </p>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Advanced Skill Development Suggestions */}
            <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Sparkles className="w-4 h-4 text-[#A78BFA]" />
                <h3>Advanced Skill Development Suggestions</h3>
              </div>
              <ul className="space-y-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                {(activeAnalysis.insights?.suggestedNextSteps?.length
                  ? activeAnalysis.insights.suggestedNextSteps
                  : matchedSkills.slice(0, 4).map(
                      (s) =>
                        `Deepen ${s.name} with production benchmarks, edge-case testing, and architecture trade-offs.`
                    )
                ).map((tip, i) => (
                  <li key={i}>· {tip}</li>
                ))}
              </ul>
            </section>

            {/* Interview Preparation */}
            <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Briefcase className="w-4 h-4 text-[#34D399]" />
                <h3>Interview Preparation</h3>
              </div>
              <ul className="space-y-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                {matchedSkills.slice(0, 4).map((s) => (
                  <li key={s.id}>
                    · Prepare a concise STAR walkthrough on{' '}
                    <span className="text-[var(--text-primary)] font-medium">{s.name}</span>{' '}
                    referencing {s.associatedContext || s.resumeEvidence}.
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Portfolio Enhancement Projects */}
          {activeAnalysis.projects.length > 0 && (
            <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <FolderGit2 className="w-4 h-4 text-[#A78BFA]" />
                <h3>Portfolio Enhancement Projects</h3>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {activeAnalysis.projects.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] p-4 space-y-2"
                  >
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{p.title}</p>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {p.description}
                    </p>
                    <p className="text-xs text-[#34D399]">{p.expectedOutcome}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Optional Advanced Learning Modules */}
          {activeAnalysis.resources.length > 0 && (
            <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <BookOpen className="w-4 h-4 text-[#818CF8]" />
                <h3>Optional Advanced Learning Modules</h3>
              </div>
              <div className="divide-y divide-[var(--border-subtle)]">
                {activeAnalysis.resources.map((res) => (
                  <div
                    key={res.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-medium text-[var(--text-primary)]">
                        {res.title} ({res.skillName})
                      </p>
                      <p className="text-[var(--text-secondary)]">
                        {res.platform} · {res.difficulty} · {res.estimatedTime}
                      </p>
                    </div>
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#A78BFA] hover:underline whitespace-nowrap"
                    >
                      <span>Open Resource</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        /* State 6: Vertical 4-Phase Learning Timeline */
        <div className="relative pl-6 sm:pl-8 space-y-10 before:content-[''] before:absolute before:left-2.5 sm:before:left-3 before:top-2 before:bottom-2 before:w-px before:bg-[var(--border-subtle)]">
          {genError && (
            <div className="rounded-lg border border-[#FB7185]/35 bg-[#FB7185]/10 p-3.5 text-xs text-[#FB7185] flex items-center justify-between gap-3">
              <span>{genError}</span>
              <button
                type="button"
                onClick={() => handleGenerateRoadmap(true)}
                className="font-semibold underline whitespace-nowrap"
              >
                Retry Generation
              </button>
            </div>
          )}

          {PHASES.map((phase, phaseIdx) => {
            const phaseItems = items.filter((i) => i.phase === phase.key);
            if (phaseItems.length === 0) return null;
            const phaseDone = phaseItems.filter((i) => i.completed).length;
            const phaseHours = phaseItems.reduce(
              (acc, i) => acc + (Number(i.estimatedHours) || 0),
              0
            );
            const phaseComplete = phaseDone === phaseItems.length;

            return (
              <section key={phase.key} className="relative space-y-4">
                {/* Timeline node marker */}
                <span
                  className={`absolute -left-6 sm:-left-8 top-1 w-5 h-5 sm:w-6 sm:h-6 rounded-md border flex items-center justify-center font-mono-metric text-[11px] font-semibold ${
                    phaseComplete
                      ? 'bg-[#34D399] border-[#34D399] text-[#09090D]'
                      : 'bg-[var(--bg-secondary)] border-[#A78BFA]/60 text-[#A78BFA]'
                  }`}
                >
                  {phaseComplete ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : phaseIdx + 1}
                </span>

                {/* Phase header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                  <div>
                    <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                      {phase.label}
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)]">{phase.summary}</p>
                  </div>
                  <div className="flex items-center gap-3 font-mono-metric text-xs whitespace-nowrap">
                    <span className="text-[var(--text-secondary)]">{phaseHours} hrs</span>
                    <span className="text-[#A78BFA]">
                      {phaseDone} / {phaseItems.length} completed
                    </span>
                  </div>
                </div>

                {/* Expandable Skill Modules */}
                <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] overflow-hidden">
                  {phaseItems.map((item) => {
                    const isOpen = Boolean(expandedIds[item.id]);
                    const diff = difficultyLabel(item);
                    const milestones =
                      item.projectMilestones && item.projectMilestones.length > 0
                        ? item.projectMilestones
                        : [];

                    return (
                      <div
                        key={item.id}
                        className={`transition-colors ${
                          item.completed ? 'bg-[var(--bg-secondary)]/60' : ''
                        }`}
                      >
                        <div className="px-5 py-4 flex items-start gap-3.5">
                          <button
                            type="button"
                            onClick={() => toggleRoadmapItem(activeAnalysis.id, item.id)}
                            className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                              item.completed
                                ? 'bg-[#34D399] border-[#34D399] text-[#09090D]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-main)] hover:border-[#A78BFA]'
                            }`}
                            aria-label={`Mark ${item.title || item.skillName} as ${
                              item.completed ? 'incomplete' : 'completed'
                            }`}
                          >
                            {item.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleExpand(item.id)}
                            className="flex-1 min-w-0 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                                <h3
                                  className={`text-sm sm:text-base font-semibold ${
                                    item.completed
                                      ? 'line-through text-[var(--text-secondary)]'
                                      : 'text-[var(--text-primary)]'
                                  }`}
                                >
                                  {item.title || item.skillName}
                                </h3>
                                <span className="text-xs font-medium text-[#A78BFA]">
                                  {item.skillName}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                                {diff} · {item.priority} Priority ·{' '}
                                {item.isMandatory ? 'Mandatory' : 'Preferred'}
                                {item.gapStatus ? ` · Gap: ${item.gapStatus}` : ''}
                              </p>
                            </div>

                            <div className="flex items-center gap-4 shrink-0">
                              <span className="inline-flex items-center gap-1.5 font-mono-metric text-xs text-[var(--text-secondary)]">
                                <Clock className="w-3.5 h-3.5" />
                                <span>{item.estimatedHours} hrs</span>
                              </span>
                              {isOpen ? (
                                <ChevronUp className="w-4 h-4 text-[var(--text-secondary)]" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-[var(--text-secondary)]" />
                              )}
                            </div>
                          </button>
                        </div>

                        {isOpen && (
                          <div className="px-5 pb-5 pt-3 pl-13 bg-[var(--bg-main)]/60 border-t border-[var(--border-subtle)] space-y-4 text-xs">
                            {item.description && (
                              <div>
                                <p className="font-medium text-[var(--text-secondary)]">
                                  Why & Context
                                </p>
                                <p className="mt-1 text-[var(--text-primary)] leading-relaxed">
                                  {item.description}
                                </p>
                              </div>
                            )}

                            <div>
                              <p className="font-medium text-[var(--text-secondary)]">
                                Learning Objective
                              </p>
                              <p className="mt-1 text-sm text-[var(--text-primary)] leading-relaxed">
                                {item.learningObjective}
                              </p>
                            </div>

                            {item.practicalExercises.length > 0 && (
                              <div>
                                <p className="font-medium text-[var(--text-secondary)]">
                                  Practical Exercises
                                </p>
                                <ul className="mt-1.5 space-y-1 text-[var(--text-primary)]">
                                  {item.practicalExercises.map((ex, i) => (
                                    <li key={i}>· {ex}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {milestones.length > 0 && (
                              <div>
                                <p className="font-medium text-[#34D399]">
                                  Project Milestones
                                </p>
                                <ol className="mt-1.5 space-y-1 text-[var(--text-primary)]">
                                  {milestones.map((m, i) => (
                                    <li key={i} className="flex items-start gap-2">
                                      <span className="font-mono-metric text-[#A78BFA]">
                                        0{i + 1}.
                                      </span>
                                      <span>{m}</span>
                                    </li>
                                  ))}
                                </ol>
                              </div>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
                              <div className="text-[var(--text-secondary)]">
                                {item.dependencies.length > 0 ? (
                                  <span>Prerequisites: {item.dependencies.join(', ')}</span>
                                ) : (
                                  <span>No prior prerequisites</span>
                                )}
                              </div>

                              <a
                                href={item.resourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 font-medium text-[#A78BFA] hover:text-[#818CF8] transition-colors"
                              >
                                <span>
                                  {item.resourceTitle || item.resourcePlatform} (
                                  {item.resourcePlatform})
                                </span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}

          {/* Linked Portfolio Projects Summary inside Phase 3 context if present */}
          {activeAnalysis.projects.length > 0 && (
            <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <FolderGit2 className="w-4 h-4 text-[#A78BFA]" />
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    Practical Portfolio Project Blueprints ({activeAnalysis.projects.length})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('recommendations')}
                  className="text-xs font-medium text-[#A78BFA] hover:underline"
                >
                  Open full blueprints →
                </button>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {activeAnalysis.projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] p-4 space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-[var(--text-primary)]">{proj.title}</p>
                      <span className="font-mono-metric text-[var(--text-secondary)] whitespace-nowrap">
                        {proj.estimatedDuration}
                      </span>
                    </div>
                    <p className="text-[var(--text-secondary)] leading-relaxed">
                      {proj.description}
                    </p>
                    {proj.milestones.length > 0 && (
                      <ul className="pt-1 space-y-1 text-[var(--text-secondary)]">
                        {proj.milestones.slice(0, 3).map((m, i) => (
                          <li key={i}>· {m}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
