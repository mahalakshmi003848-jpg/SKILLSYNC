import React from 'react';
import { ArrowRight, Compass, FilePlus2, GitCompare, Map, Sparkles } from 'lucide-react';
import {
  ReadinessGauge,
  SkillDistributionChart,
} from '../components/dashboard/SkillVisualizations';
import { useWorkspace } from '../context/WorkspaceContext';
import { formatRelativeDate } from '../utils/scoring';

export function DashboardPage() {
  const {
    user,
    analyses,
    activeAnalysis,
    setActiveAnalysisId,
    navigate,
    loadDemoSampleAnalysis,
  } = useWorkspace();

  const firstName = user?.fullName?.split(' ')[0] || 'there';

  // Calculate delta against previous analysis if available
  const previousAnalysis =
    activeAnalysis && analyses.length > 1
      ? analyses.find((a) => a.id !== activeAnalysis.id && a.scoring.calculable)
      : null;

  const scoreDelta =
    activeAnalysis?.scoring.calculable &&
    activeAnalysis.scoring.matchScore !== null &&
    previousAnalysis?.scoring.calculable &&
    previousAnalysis.scoring.matchScore !== null
      ? activeAnalysis.scoring.matchScore - previousAnalysis.scoring.matchScore
      : null;

  const matchedCount = activeAnalysis
    ? activeAnalysis.scoring.mandatoryMatched + activeAnalysis.scoring.preferredMatched
    : 0;
  const partialCount = activeAnalysis
    ? activeAnalysis.scoring.mandatoryPartial + activeAnalysis.scoring.preferredPartial
    : 0;
  const missingCount = activeAnalysis
    ? activeAnalysis.scoring.mandatoryMissing + activeAnalysis.scoring.preferredMissing
    : 0;

  // Highest-priority recommended next skill
  const nextPrioritySkill = activeAnalysis
    ? activeAnalysis.skills.find((s) => s.status === 'missing' && s.importance === 'mandatory') ||
      activeAnalysis.skills.find((s) => s.status === 'partial' && s.importance === 'mandatory') ||
      activeAnalysis.skills.find((s) => s.status !== 'matched')
    : null;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Welcome back, {firstName}.
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Your next career milestone starts with a clear picture of your skills.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('analyze')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#A78BFA] text-[#09090D] text-sm font-semibold hover:bg-[#818CF8] transition-colors whitespace-nowrap shrink-0"
        >
          <FilePlus2 className="w-4 h-4" />
          <span>New Analysis</span>
        </button>
      </div>

      {/* Empty State when no analyses exist yet */}
      {!activeAnalysis ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-10 text-center max-w-2xl mx-auto">
          <Compass className="w-8 h-8 text-[#A78BFA] mx-auto" />
          <h2 className="mt-4 text-xl font-semibold text-[var(--text-primary)]">
            No skill analyses recorded yet
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed max-w-lg mx-auto">
            Upload your PDF or DOCX resume and compare it against a target job description to calculate your readiness score, uncover skill gaps, and build your learning roadmap.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('analyze')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#A78BFA] text-[#09090D] text-sm font-semibold hover:bg-[#818CF8] transition-colors"
            >
              <span>Start First Analysis</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={loadDemoSampleAnalysis}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-sm font-medium text-[var(--text-primary)] hover:border-[#A78BFA]/50 transition-colors"
            >
              <Sparkles className="w-4 h-4 text-[#A78BFA]" />
              <span>Load Sample Demonstration</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Sample Disclosure if viewing demo sample */}
          {activeAnalysis.isDemoSample && (
            <div className="rounded-lg border border-[#FBBF24]/30 bg-[#FBBF24]/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <p className="text-[var(--text-primary)]">
                Viewing <span className="font-semibold text-[#FBBF24]">Sample Demonstration Data</span> for{' '}
                {activeAnalysis.jobTitle}. Upload your own resume to generate a personalized evaluation.
              </p>
              <button
                type="button"
                onClick={() => navigate('analyze')}
                className="font-medium text-[#A78BFA] hover:underline whitespace-nowrap"
              >
                Analyze your resume →
              </button>
            </div>
          )}

          {/* Top 4 KPI Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5">
              <p className="text-xs text-[var(--text-secondary)]">Overall Skill Match</p>
              <p className="mt-2 font-mono-metric text-2xl font-semibold text-[var(--text-primary)]">
                {activeAnalysis.scoring.calculable && activeAnalysis.scoring.matchScore !== null
                  ? `${activeAnalysis.scoring.matchScore}%`
                  : 'N/A'}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)] truncate">
                {activeAnalysis.jobTitle}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5">
              <p className="text-xs text-[var(--text-secondary)]">Matched Skills</p>
              <p className="mt-2 font-mono-metric text-2xl font-semibold text-[#34D399]">
                {matchedCount}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Evidenced in experience
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5">
              <p className="text-xs text-[var(--text-secondary)]">Needs Improvement</p>
              <p className="mt-2 font-mono-metric text-2xl font-semibold text-[#FBBF24]">
                {partialCount}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Partial or shallow proof
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5">
              <p className="text-xs text-[var(--text-secondary)]">Missing Skills</p>
              <p className="mt-2 font-mono-metric text-2xl font-semibold text-[#FB7185]">
                {missingCount}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Target gaps to close
              </p>
            </div>
          </div>

          {/* Primary Asymmetric Visualization Row */}
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">
                    Career Readiness
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    {activeAnalysis.jobTitle}
                    {activeAnalysis.companyName ? ` · ${activeAnalysis.companyName}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('skills')}
                  className="text-xs font-medium text-[#A78BFA] hover:underline whitespace-nowrap"
                >
                  Inspect matrix →
                </button>
              </div>

              {activeAnalysis.scoring.calculable ? (
                <ReadinessGauge score={activeAnalysis.scoring.matchScore} delta={scoreDelta} />
              ) : (
                <div className="rounded-lg border border-[#FBBF24]/30 bg-[#FBBF24]/10 p-4 text-sm text-[var(--text-primary)]">
                  {activeAnalysis.scoring.uncalculableReason ||
                    'Match percentage could not be calculated reliably because no identifiable skills were found.'}
                </div>
              )}

              <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] flex flex-wrap items-center justify-between gap-2">
                <span>
                  Weighting: Mandatory {activeAnalysis.scoring.mandatoryWeight}x · Preferred{' '}
                  {activeAnalysis.scoring.preferredWeight}x
                </span>
                <span className="font-mono-metric">
                  {activeAnalysis.scoring.earnedWeight} / {activeAnalysis.scoring.totalWeight} pts
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6">
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">
                    Skill Distribution
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Breakdown across mandatory and preferred requirements
                  </p>
                </div>
                <span className="font-mono-metric text-xs text-[var(--text-secondary)]">
                  {activeAnalysis.skills.length} total
                </span>
              </div>

              <SkillDistributionChart scoring={activeAnalysis.scoring} />
            </div>
          </div>

          {/* Recommended Next Step + Recent Analysis Table */}
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-[#A78BFA]">Recommended Next Step</p>
                {nextPrioritySkill ? (
                  <>
                    <h2 className="mt-2 text-xl font-semibold text-[var(--text-primary)]">
                      Focus on {nextPrioritySkill.name}
                    </h2>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {nextPrioritySkill.importance === 'mandatory'
                        ? 'Mandatory requirement'
                        : 'Preferred skill'}{' '}
                      · Currently {nextPrioritySkill.status}
                    </p>
                    <p className="mt-4 text-sm text-[var(--text-secondary)] leading-relaxed">
                      {nextPrioritySkill.whyItMatters ||
                        nextPrioritySkill.gapExplanation ||
                        'Closing this gap strengthens your readiness for the target role.'}
                    </p>
                    {(nextPrioritySkill.improvementAction ||
                      nextPrioritySkill.recommendedAcquisition) && (
                      <div className="mt-4 pt-4 border-t border-[var(--border-subtle)]">
                        <p className="text-xs font-medium text-[var(--text-primary)]">
                          Suggested action
                        </p>
                        <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                          {nextPrioritySkill.improvementAction ||
                            nextPrioritySkill.recommendedAcquisition}
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <h2 className="mt-2 text-xl font-semibold text-[var(--text-primary)]">
                      All tracked skills matched
                    </h2>
                    <p className="mt-2 text-sm text-[var(--text-secondary)]">
                      Review interview preparation steps in your learning roadmap or benchmark against a stretch role.
                    </p>
                  </>
                )}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('roadmap')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#A78BFA] text-[#09090D] text-xs font-semibold hover:bg-[#818CF8] transition-colors"
                >
                  <Map className="w-3.5 h-3.5" />
                  <span>Open Learning Roadmap</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('skills')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
                >
                  <GitCompare className="w-3.5 h-3.5" />
                  <span>Compare Skills</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">
                    Recent Analyses
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Select any run to inspect its skill matrix and roadmap
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('history')}
                  className="text-xs font-medium text-[#A78BFA] hover:underline whitespace-nowrap"
                >
                  View all history →
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                      <th className="py-2.5 pr-4 font-medium">Job Role</th>
                      <th className="py-2.5 px-3 font-medium">Date</th>
                      <th className="py-2.5 px-3 font-medium text-right">Match</th>
                      <th className="py-2.5 px-3 font-medium text-right">Missing</th>
                      <th className="py-2.5 pl-3 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
                    {analyses.slice(0, 5).map((item) => {
                      const itemMissing =
                        item.scoring.mandatoryMissing + item.scoring.preferredMissing;
                      const isActive = item.id === activeAnalysis.id;
                      return (
                        <tr
                          key={item.id}
                          className={`hover:bg-[var(--bg-elevated)]/60 transition-colors ${
                            isActive ? 'bg-[var(--bg-elevated)]/40' : ''
                          }`}
                        >
                          <td className="py-3 pr-4">
                            <p className="font-medium text-[var(--text-primary)]">
                              {item.jobTitle}
                            </p>
                            <p className="text-xs text-[var(--text-secondary)]">
                              {item.companyName || item.resumeSummary.fileName}
                              {item.isDemoSample ? ' · Demo sample' : ''}
                            </p>
                          </td>
                          <td className="py-3 px-3 text-xs text-[var(--text-secondary)] whitespace-nowrap">
                            {formatRelativeDate(item.createdAt)}
                          </td>
                          <td className="py-3 px-3 text-right font-mono-metric text-[var(--text-primary)]">
                            {item.scoring.calculable && item.scoring.matchScore !== null
                              ? `${item.scoring.matchScore}%`
                              : '—'}
                          </td>
                          <td className="py-3 px-3 text-right font-mono-metric text-[#FB7185]">
                            {itemMissing}
                          </td>
                          <td className="py-3 pl-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveAnalysisId(item.id);
                                navigate('skills');
                              }}
                              className="text-xs font-medium text-[#A78BFA] hover:underline"
                            >
                              View analysis
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
