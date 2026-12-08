import React, { useMemo, useState } from 'react';
import { ArrowRight, FilePlus2, GitCompare, Search, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/ui/Feedback';
import { useWorkspace } from '../context/WorkspaceContext';
import { formatRelativeDate } from '../utils/scoring';

export function HistoryPage() {
  const {
    analyses,
    activeAnalysisId,
    setActiveAnalysisId,
    deleteAnalysis,
    navigate,
  } = useWorkspace();

  const [search, setSearch] = useState('');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return analyses;
    return analyses.filter(
      (a) =>
        a.jobTitle.toLowerCase().includes(q) ||
        a.companyName.toLowerCase().includes(q) ||
        a.resumeSummary.fileName.toLowerCase().includes(q)
    );
  }, [analyses, search]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const comparedAnalyses = compareIds
    .map((id) => analyses.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Analysis History
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Track readiness improvements over time or select two roles to compare side-by-side.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('analyze')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#A78BFA] text-[#09090D] text-xs font-semibold hover:bg-[#818CF8] transition-colors whitespace-nowrap shrink-0"
        >
          <FilePlus2 className="w-4 h-4" />
          <span>New Analysis</span>
        </button>
      </div>

      {analyses.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-10 text-center max-w-2xl mx-auto">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            No saved analyses in your history
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Completed resume-to-role evaluations are recorded here so you can track skill progress over time.
          </p>
          <button
            type="button"
            onClick={() => navigate('analyze')}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#A78BFA] text-[#09090D] text-sm font-semibold hover:bg-[#818CF8]"
          >
            <span>Run First Analysis</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <>
          {/* Side-by-Side Role Comparison Drawer */}
          {comparedAnalyses.length === 2 && (
            <section className="rounded-xl border border-[#A78BFA]/35 bg-[var(--bg-secondary)] p-6 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <GitCompare className="w-4 h-4 text-[#A78BFA]" />
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    Role Comparison
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCompareIds([])}
                  className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  Clear comparison
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {comparedAnalyses.map((item) => {
                  const matched =
                    item.scoring.mandatoryMatched + item.scoring.preferredMatched;
                  const partial =
                    item.scoring.mandatoryPartial + item.scoring.preferredPartial;
                  const missing =
                    item.scoring.mandatoryMissing + item.scoring.preferredMissing;
                  return (
                    <div
                      key={item.id}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-[var(--text-primary)]">
                            {item.jobTitle}
                          </p>
                          <p className="text-xs text-[var(--text-secondary)]">
                            {item.companyName || 'Target Role'} · {formatRelativeDate(item.createdAt)}
                          </p>
                        </div>
                        <span className="font-mono-metric text-xl font-semibold text-[#A78BFA]">
                          {item.scoring.calculable && item.scoring.matchScore !== null
                            ? `${item.scoring.matchScore}%`
                            : 'N/A'}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-xs pt-2 border-t border-[var(--border-subtle)]">
                        <div>
                          <span className="text-[var(--text-secondary)] block">Matched</span>
                          <span className="font-mono-metric text-[#34D399] font-medium">
                            {matched}
                          </span>
                        </div>
                        <div>
                          <span className="text-[var(--text-secondary)] block">Partial</span>
                          <span className="font-mono-metric text-[#FBBF24] font-medium">
                            {partial}
                          </span>
                        </div>
                        <div>
                          <span className="text-[var(--text-secondary)] block">Missing</span>
                          <span className="font-mono-metric text-[#FB7185] font-medium">
                            {missing}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Search Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative max-w-md flex-1">
              <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by role, company, or resume filename..."
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[#A78BFA]"
              />
            </div>

            <p className="text-xs text-[var(--text-secondary)]">
              Select up to 2 records to compare ({compareIds.length}/2 selected)
            </p>
          </div>

          {/* History Table */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                  <th className="py-3 pl-5 pr-3 font-medium">Compare</th>
                  <th className="py-3 px-3 font-medium">Target Role</th>
                  <th className="py-3 px-3 font-medium">Resume</th>
                  <th className="py-3 px-3 font-medium">Date</th>
                  <th className="py-3 px-3 font-medium text-right">Score</th>
                  <th className="py-3 px-3 font-medium text-right">Gaps</th>
                  <th className="py-3 pl-3 pr-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
                {filtered.map((item) => {
                  const gaps =
                    item.scoring.mandatoryMissing +
                    item.scoring.preferredMissing +
                    item.scoring.mandatoryPartial +
                    item.scoring.preferredPartial;
                  const isSelected = compareIds.includes(item.id);
                  const isActive = item.id === activeAnalysisId;

                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-[var(--bg-elevated)]/50 transition-colors ${
                        isActive ? 'bg-[var(--bg-elevated)]/30' : ''
                      }`}
                    >
                      <td className="py-3.5 pl-5 pr-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleCompare(item.id)}
                          aria-label={`Select ${item.jobTitle} for comparison`}
                          className="w-4 h-4 accent-[#A78BFA] rounded cursor-pointer"
                        />
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="font-medium text-[var(--text-primary)]">{item.jobTitle}</p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {item.companyName || 'Custom Role'}
                          {item.isDemoSample ? ' · Demo sample' : ''}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[var(--text-secondary)] max-w-[180px] truncate">
                        {item.resumeSummary.fileName}
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[var(--text-secondary)] whitespace-nowrap">
                        {formatRelativeDate(item.createdAt)}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono-metric text-[var(--text-primary)]">
                        {item.scoring.calculable && item.scoring.matchScore !== null
                          ? `${item.scoring.matchScore}%`
                          : 'N/A'}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono-metric text-[#FBBF24]">
                        {gaps}
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveAnalysisId(item.id);
                              navigate('skills');
                            }}
                            className="text-xs font-medium text-[#A78BFA] hover:underline"
                          >
                            Open
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(item.id)}
                            className="p-1.5 rounded-md text-[var(--text-secondary)] hover:text-[#FB7185] hover:bg-[#FB7185]/10 transition-colors"
                            aria-label={`Delete analysis for ${item.jobTitle}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(pendingDeleteId)}
        title="Delete analysis record?"
        description="This removes the selected skill comparison and its associated roadmap progress from your account history."
        confirmLabel="Delete Record"
        danger
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={() => {
          if (pendingDeleteId) {
            deleteAnalysis(pendingDeleteId);
            setCompareIds((prev) => prev.filter((id) => id !== pendingDeleteId));
          }
          setPendingDeleteId(null);
        }}
      />
    </div>
  );
}
