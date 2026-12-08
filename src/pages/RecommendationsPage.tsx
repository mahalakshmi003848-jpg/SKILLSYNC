import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, FilePlus2, FolderGit2 } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

export function RecommendationsPage() {
  const { activeAnalysis, navigate, loadDemoSampleAnalysis } = useWorkspace();
  const [platformFilter, setPlatformFilter] = useState<string>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All');
  const [expandedProject, setExpandedProject] = useState<Record<string, boolean>>({});

  const platforms = useMemo(() => {
    if (!activeAnalysis) return ['All'];
    const set = new Set(activeAnalysis.resources.map((r) => r.platform));
    return ['All', ...Array.from(set)];
  }, [activeAnalysis]);

  const filteredResources = useMemo(() => {
    if (!activeAnalysis) return [];
    return activeAnalysis.resources.filter((r) => {
      if (platformFilter !== 'All' && r.platform !== platformFilter) return false;
      if (difficultyFilter !== 'All' && r.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [activeAnalysis, platformFilter, difficultyFilter]);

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

  return (
    <div className="space-y-10">
      <div className="border-b border-[var(--border-subtle)] pb-6">
        <p className="text-xs font-medium text-[#A78BFA]">
          Targeted Growth{activeAnalysis.isDemoSample ? ' · Sample Demonstration' : ''}
        </p>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          Resources & Project Recommendations
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Verified documentation, courses, and portfolio projects mapped directly to gaps for{' '}
          {activeAnalysis.jobTitle}.
        </p>
      </div>

      {/* Curated Learning Resources */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            Learning Resources ({filteredResources.length})
          </h2>

          <div className="flex flex-wrap items-center gap-3">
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

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] overflow-hidden divide-y divide-[var(--border-subtle)]">
          {filteredResources.length === 0 ? (
            <p className="p-6 text-sm text-[var(--text-secondary)]">
              No resources match the selected filters.
            </p>
          ) : (
            filteredResources.map((res) => (
              <div
                key={res.id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[var(--bg-elevated)]/40 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#A78BFA]">{res.skillName}</p>
                  <h3 className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
                    {res.title}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {res.platform} · {res.resourceType} · {res.difficulty} · {res.estimatedTime}
                  </p>
                </div>

                <a
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] text-xs font-medium text-[var(--text-primary)] hover:border-[#A78BFA] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Open Resource</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Practical Project Recommendations */}
      <section className="space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            Recommended Portfolio Projects
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Hands-on builds designed to turn missing or partial requirements into verifiable resume evidence.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {activeAnalysis.projects.map((proj) => {
            const isOpen = expandedProject[proj.id] ?? true;
            return (
              <div
                key={proj.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 flex flex-col justify-between space-y-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <FolderGit2 className="w-4 h-4 text-[#A78BFA] shrink-0" />
                      <h3 className="text-base font-semibold text-[var(--text-primary)]">
                        {proj.title}
                      </h3>
                    </div>
                    <span className="text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {proj.difficulty} · {proj.estimatedDuration}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {proj.description}
                  </p>

                  <p className="mt-3 text-xs text-[var(--text-primary)]">
                    <span className="text-[var(--text-secondary)]">Skills covered: </span>
                    {proj.skillsCovered.join(', ')}
                  </p>

                  <div className="mt-4 pt-4 border-t border-[var(--border-subtle)]">
                    <p className="text-xs font-medium text-[#34D399]">Expected Career Outcome</p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                      {proj.expectedOutcome}
                    </p>
                  </div>
                </div>

                <div className="border-t border-[var(--border-subtle)] pt-3">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedProject((prev) => ({ ...prev, [proj.id]: !isOpen }))
                    }
                    className="w-full flex items-center justify-between text-xs font-medium text-[var(--text-primary)] py-1"
                  >
                    <span>Implementation Milestones ({proj.milestones.length})</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[var(--text-secondary)]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[var(--text-secondary)]" />
                    )}
                  </button>

                  {isOpen && (
                    <ol className="mt-2.5 space-y-2 text-xs text-[var(--text-secondary)]">
                      {proj.milestones.map((m, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="font-mono-metric text-[#A78BFA] shrink-0">
                            0{i + 1}.
                          </span>
                          <span className="leading-relaxed">{m}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
