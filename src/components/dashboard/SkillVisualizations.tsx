import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ScoringBreakdown } from '../../types/skillsync';

export function ReadinessGauge({
  score,
  delta,
  size = 180,
}: {
  score: number | null;
  delta?: number | null;
  size?: number;
}) {
  const prefersReduced = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(0);

  const safeScore = score ?? 0;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progressOffset = circumference - (safeScore / 100) * circumference;

  useEffect(() => {
    if (score === null) {
      setDisplayValue(0);
      return;
    }
    if (prefersReduced) {
      setDisplayValue(score);
      return;
    }
    let frame = 0;
    const duration = 550;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setDisplayValue(Math.round(score * eased));
      if (elapsed < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [score, prefersReduced]);

  const strokeColor =
    score === null
      ? 'rgba(150,149,167,0.3)'
      : score >= 75
        ? '#34D399'
        : score >= 50
          ? '#A78BFA'
          : '#FBBF24';

  const interpretation =
    score === null
      ? 'Insufficient skill signal'
      : score >= 80
        ? 'Strong alignment with role requirements'
        : score >= 60
          ? 'Solid foundation with targeted gaps'
          : score >= 40
            ? 'Developing readiness — focus on core gaps'
            : 'Early alignment — build foundational skills first';

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--border-subtle)"
            strokeWidth={strokeWidth}
          />
          {score !== null && (
            <motion.circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: prefersReduced ? progressOffset : circumference }}
              animate={{ strokeDashoffset: progressOffset }}
              transition={{ duration: prefersReduced ? 0 : 0.7, ease: [0.16, 1, 0.3, 1] }}
            />
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono-metric text-4xl font-semibold tracking-tight text-[var(--text-primary)]">
            {score === null ? '—' : `${displayValue}%`}
          </span>
          <span className="text-xs text-[var(--text-secondary)] mt-1">Match Score</span>
        </div>
      </div>

      <div className="text-center sm:text-left">
        <p className="text-sm font-medium text-[var(--text-primary)]">{interpretation}</p>
        {delta !== undefined && delta !== null && (
          <p className="mt-1.5 text-xs font-mono-metric text-[var(--text-secondary)]">
            {delta > 0 ? (
              <span className="text-[#34D399]">+{delta}% vs. previous analysis</span>
            ) : delta < 0 ? (
              <span className="text-[#FB7185]">{delta}% vs. previous analysis</span>
            ) : (
              <span>No change vs. previous analysis</span>
            )}
          </p>
        )}
      </div>
    </div>
  );
}

export function SkillDistributionChart({ scoring }: { scoring: ScoringBreakdown }) {
  const prefersReduced = useReducedMotion();

  const matched = scoring.mandatoryMatched + scoring.preferredMatched;
  const partial = scoring.mandatoryPartial + scoring.preferredPartial;
  const missing = scoring.mandatoryMissing + scoring.preferredMissing;
  const total = matched + partial + missing;

  if (total === 0) {
    return (
      <div className="py-6 text-sm text-[var(--text-secondary)]">
        No skill classification counts available for this entry.
      </div>
    );
  }

  const rows = [
    {
      label: 'Matched',
      count: matched,
      mandatory: scoring.mandatoryMatched,
      preferred: scoring.preferredMatched,
      color: '#34D399',
      pct: Math.round((matched / total) * 100),
    },
    {
      label: 'Partial',
      count: partial,
      mandatory: scoring.mandatoryPartial,
      preferred: scoring.preferredPartial,
      color: '#FBBF24',
      pct: Math.round((partial / total) * 100),
    },
    {
      label: 'Missing',
      count: missing,
      mandatory: scoring.mandatoryMissing,
      preferred: scoring.preferredMissing,
      color: '#FB7185',
      pct: Math.round((missing / total) * 100),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Stacked proportion bar */}
      <div className="h-3 w-full rounded-md overflow-hidden bg-[var(--bg-elevated)] flex">
        {rows.map((r) =>
          r.count > 0 ? (
            <motion.div
              key={r.label}
              initial={{ scaleX: prefersReduced ? 1 : 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: prefersReduced ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
              style={{
                width: `${(r.count / total) * 100}%`,
                backgroundColor: r.color,
                transformOrigin: 'left center',
              }}
              title={`${r.label}: ${r.count} skills`}
            />
          ) : null
        )}
      </div>

      {/* Breakdown rows */}
      <div className="space-y-3.5">
        {rows.map((r) => (
          <div key={r.label} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-sm"
                  style={{ backgroundColor: r.color }}
                  aria-hidden="true"
                />
                <span className="font-medium text-[var(--text-primary)]">{r.label}</span>
                <span className="text-[var(--text-secondary)]">
                  · {r.mandatory} mandatory / {r.preferred} preferred
                </span>
              </div>
              <span className="font-mono-metric text-[var(--text-primary)]">
                {r.count} ({r.pct}%)
              </span>
            </div>
            <div className="h-1.5 w-full rounded-sm bg-[var(--bg-elevated)] overflow-hidden">
              <motion.div
                initial={{ scaleX: prefersReduced ? 1 : 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: prefersReduced ? 0 : 0.5, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  width: `${r.pct}%`,
                  backgroundColor: r.color,
                  transformOrigin: 'left center',
                }}
                className="h-full rounded-sm"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
