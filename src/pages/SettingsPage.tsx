import React, { useState } from 'react';
import { LogOut, Moon, Save, Sun, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/ui/Feedback';
import { useWorkspace } from '../context/WorkspaceContext';

const EXPERIENCE_LEVELS = [
  'Student',
  'Fresh Graduate',
  'Junior (1-2 yrs)',
  'Mid-Level (3-5 yrs)',
  'Senior (5+ yrs)',
];

export function SettingsPage() {
  const {
    user,
    updateProfile,
    theme,
    setTheme,
    clearWorkspaceData,
    logout,
    pushToast,
    analyses,
  } = useWorkspace();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [education, setEducation] = useState(user?.education || '');
  const [qualification, setQualification] = useState(user?.qualification || '');
  const [experienceLevel, setExperienceLevel] = useState(user?.experienceLevel || 'Student');
  const [preferredRole, setPreferredRole] = useState(user?.preferredRole || '');
  const [interestsText, setInterestsText] = useState((user?.careerInterests || []).join(', '));

  const [mandatoryWeight, setMandatoryWeight] = useState(
    user?.preferences?.mandatoryWeight ?? 2
  );
  const [preferredWeight, setPreferredWeight] = useState(
    user?.preferences?.preferredWeight ?? 1
  );

  const [confirmClear, setConfirmClear] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      pushToast('error', 'Full name must be at least 2 characters.');
      return;
    }
    const careerInterests = interestsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    updateProfile({
      fullName: fullName.trim(),
      education: education.trim(),
      qualification: qualification.trim(),
      experienceLevel,
      preferredRole: preferredRole.trim(),
      careerInterests,
      preferences: {
        mandatoryWeight: Math.max(1, Number(mandatoryWeight) || 2),
        preferredWeight: Math.max(1, Number(preferredWeight) || 1),
        reducedMotion: false,
        compactDensity: false,
      },
    });
    pushToast('success', 'Profile and scoring preferences updated.');
  };

  return (
    <div className="max-w-3xl space-y-8">
      <div className="border-b border-[var(--border-subtle)] pb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          Account & Preferences
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Manage your career profile, scoring weights, appearance theme, and local workspace records.
        </p>
      </div>

      {/* Profile & Education Form */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 sm:p-8 space-y-6"
      >
        <h2 className="text-base font-semibold text-[var(--text-primary)]">
          Profile & Career Preferences
        </h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="set-name" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Full Name
            </label>
            <input
              id="set-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A78BFA]"
              required
            />
          </div>

          <div>
            <label htmlFor="set-email" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Account Email
            </label>
            <input
              id="set-email"
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-secondary)] cursor-not-allowed"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="set-edu" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Educational Background
            </label>
            <input
              id="set-edu"
              type="text"
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              placeholder="e.g. Computer Science"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A78BFA]"
            />
          </div>

          <div>
            <label htmlFor="set-qual" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Current Qualification
            </label>
            <input
              id="set-qual"
              type="text"
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              placeholder="e.g. Bachelor of Science"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A78BFA]"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="set-role" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Preferred Job Role
            </label>
            <input
              id="set-role"
              type="text"
              value={preferredRole}
              onChange={(e) => setPreferredRole(e.target.value)}
              placeholder="e.g. Full-Stack Software Engineer"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A78BFA]"
            />
          </div>

          <div>
            <label htmlFor="set-exp" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Experience Level
            </label>
            <select
              id="set-exp"
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A78BFA]"
            >
              {EXPERIENCE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="set-interests" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
            Career Interests (comma-separated)
          </label>
          <input
            id="set-interests"
            type="text"
            value={interestsText}
            onChange={(e) => setInterestsText(e.target.value)}
            placeholder="Full-Stack Engineering, Applied AI Systems"
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A78BFA]"
          />
        </div>

        {/* Scoring Weight Configuration */}
        <div className="border-t border-[var(--border-subtle)] pt-5">
          <p className="text-xs font-semibold text-[var(--text-primary)] mb-3">
            Scoring Weight Configuration (Applied to Future Analyses)
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="w-mandatory" className="block text-xs text-[var(--text-secondary)] mb-1.5">
                Mandatory Skill Weight
              </label>
              <input
                id="w-mandatory"
                type="number"
                min={1}
                max={5}
                value={mandatoryWeight}
                onChange={(e) => setMandatoryWeight(Number(e.target.value))}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2 text-sm font-mono-metric focus:outline-none focus:border-[#A78BFA]"
              />
            </div>
            <div>
              <label htmlFor="w-preferred" className="block text-xs text-[var(--text-secondary)] mb-1.5">
                Preferred Skill Weight
              </label>
              <input
                id="w-preferred"
                type="number"
                min={1}
                max={5}
                value={preferredWeight}
                onChange={(e) => setPreferredWeight(Number(e.target.value))}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2 text-sm font-mono-metric focus:outline-none focus:border-[#A78BFA]"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#A78BFA] text-[#09090D] text-sm font-semibold hover:bg-[#818CF8] transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>Save Changes</span>
          </button>
        </div>
      </form>

      {/* Theme Preferences */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">Theme Preference</h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Switch between the Obsidian dark studio palette and light editorial surface.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] shrink-0">
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              theme === 'dark'
                ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>Obsidian Dark</span>
          </button>
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              theme === 'light'
                ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span>Light</span>
          </button>
        </div>
      </section>

      {/* Data Management & Session */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 sm:p-8 space-y-5">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">
          Data Management & Account Session
        </h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-5">
          <div>
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Clear saved analysis history
            </p>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Currently storing {analyses.length} analysis record{analyses.length === 1 ? '' : 's'} on this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            disabled={analyses.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#FB7185]/40 text-xs font-medium text-[#FB7185] hover:bg-[#FB7185]/10 transition-colors disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-5">
          <div>
            <p className="text-sm font-medium text-[var(--text-primary)]">Sign out of SkillSync AI</p>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Ends your active workspace session.
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] text-xs font-medium text-[var(--text-primary)] hover:border-[#FB7185]/50 transition-colors whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={confirmClear}
        title="Clear all saved analyses?"
        description="This permanently deletes all analysis reports and roadmap progress stored in this browser for your account."
        confirmLabel="Clear All Data"
        danger
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          clearWorkspaceData();
          setConfirmClear(false);
        }}
      />
    </div>
  );
}
