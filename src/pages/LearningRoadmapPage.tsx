import React from 'react';
import { Check, Clock, ExternalLink, FilePlus2 } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { RoadmapPhaseKey } from '../types/skillsync';

const PHASES: Array<{ key: RoadmapPhaseKey; summary: string }> = [
  { key: 'Phase 1 – Foundation', summary: 'Learn essential missing concepts and fundamentals.' },
  {
    key: 'Phase 2 – Skill Development',
    summary: 'Develop practical proficiency through focused exercises and tutorials.',
  },
  {
    key: 'Phase 3 – Practical Application',
    summary: 'Build real features and projects that demonstrate applied competence.',
  },
  {
    key: 'Phase 4 – Job Readiness',
    summary: 'Prepare technical interview stories and portfolio proof.',
  },
];

export function LearningRoadmapPage() {
  const { activeAnalysis, toggleRoadmapItem, navigate, loadDemoSampleAnalysis } = useWorkspace();

  if (!activeAnalysis) {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-10 text-center max-w-2xl mx-auto">
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">No roadmap generated yet</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Complete a skill gap analysis to generate a prioritized 4-phase learning roadmap.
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
  const totalHours = items.reduce((acc, item) => acc + item.estimatedHours, 0);
  const completedItems = items.filter((i) => i.completed);
  const completedHours = completedItems.reduce((acc, item) => acc + item.estimatedHours, 0);
  const completionPct = items.length > 0 ? Math.round((completedItems.length / items.length) * 100) : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <p className="text-xs font-medium text-[#A78BFA]">
            Personalized Learning Path{activeAnalysis.isDemoSample ? ' · Sample Demonstration' : ''}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Roadmap for {activeAnalysis.jobTitle}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Ordered by job criticality, skill dependencies, and current resume gap depth.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-5 py-3">
          <div>
            <p className="text-[11px] text-[var(--text-secondary)]">Total Learning Time</p>
            <p className="font-mono-metric text-lg font-semibold text-[var(--text-primary)]">
              {totalHours} hrs
            </p>
          </div>
          <div className="h-8 w-px bg-[var(--border-subtle)]" />
          <div>
            <p className="text-[11px] text-[var(--text-secondary)]">Completed</p>
            <p className="font-mono-metric text-lg font-semibold text-[#34D399]">
              {completedItems.length} / {items.length} ({completionPct}%)
            </p>
          </div>
          <div className="h-8 w-px bg-[var(--border-subtle)]" />
          <div>
            <p className="text-[11px] text-[var(--text-secondary)]">Hours Logged</p>
            <p className="font-mono-metric text-lg font-semibold text-[#A78BFA]">
              {completedHours} hrs
            </p>
          </div>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
          <span>Overall Roadmap Completion</span>
          <span className="font-mono-metric text-[var(--text-primary)]">{completionPct}%</span>
        </div>
        <div className="h-2 w-full rounded-md bg-[var(--bg-secondary)] border border-[var(--border-subtle)] overflow-hidden">
          <div
            className="h-full bg-[#34D399] transition-all duration-300"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </div>

      {/* 4 Structured Phases */}
      {items.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-8 text-center text-sm text-[var(--text-secondary)]">
          No missing or partial skills require remediation for this role.
        </div>
      ) : (
        <div className="space-y-8">
          {PHASES.map((phase) => {
            const phaseItems = items.filter((i) => i.phase === phase.key);
            if (phaseItems.length === 0) return null;
            const phaseDone = phaseItems.filter((i) => i.completed).length;

            return (
              <section key={phase.key} className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                  <div>
                    <h2 className="text-lg font-semibold text-[var(--text-primary)]">{phase.key}</h2>
                    <p className="text-xs text-[var(--text-secondary)]">{phase.summary}</p>
                  </div>
                  <span className="font-mono-metric text-xs text-[#A78BFA] whitespace-nowrap">
                    {phaseDone} / {phaseItems.length} completed
                  </span>
                </div>

                <div className="space-y-3">
                  {phaseItems.map((item) => (
                    <div
                      key={item.id}
                      className={`rounded-xl border p-5 transition-colors ${
                        item.completed
                          ? 'border-[#34D399]/30 bg-[var(--bg-secondary)]/70'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)]'
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="flex items-start gap-3.5">
                          <button
                            type="button"
                            onClick={() => toggleRoadmapItem(activeAnalysis.id, item.id)}
                            className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                              item.completed
                                ? 'bg-[#34D399] border-[#34D399] text-[#09090D]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-main)] hover:border-[#A78BFA]'
                            }`}
                            aria-label={`Mark ${item.skillName} as ${item.completed ? 'incomplete' : 'completed'}`}
                          >
                            {item.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </button>

                          <div>
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                              <h3
                                className={`text-base font-semibold ${
                                  item.completed
                                    ? 'line-through text-[var(--text-secondary)]'
                                    : 'text-[var(--text-primary)]'
                                }`}
                              >
                                {item.skillName}
                              </h3>
                              <span className="text-xs text-[var(--text-secondary)]">
                                · {item.priority} Priority ·{' '}
                                {item.isMandatory ? 'Mandatory' : 'Preferred'}
                              </span>
                            </div>
                            <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                              {item.learningObjective}
                            </p>

                            {item.practicalExercises.length > 0 && (
                              <div className="mt-3 space-y-1">
                                <p className="text-xs font-medium text-[var(--text-primary)]">
                                  Practical exercises
                                </p>
                                <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
                                  {item.practicalExercises.map((ex, i) => (
                                    <li key={i}>· {ex}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {item.dependencies.length > 0 && (
                              <p className="mt-2.5 text-xs text-[var(--text-secondary)]">
                                Prerequisites: {item.dependencies.join(', ')}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex sm:flex-row md:flex-col items-start md:items-end justify-between gap-2 shrink-0 pl-8 md:pl-0">
                          <span className="inline-flex items-center gap-1.5 font-mono-metric text-xs text-[var(--text-secondary)]">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{item.estimatedHours} hrs</span>
                          </span>

                          <a
                            href={item.resourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A78BFA] hover:text-[#818CF8] transition-colors"
                          >
                            <span>{item.resourcePlatform}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
