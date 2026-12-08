import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { ExperienceLevel } from '../types/skillsync';

const EXPERIENCE_LEVELS: ExperienceLevel[] = [
  'Student',
  'Fresh Graduate',
  'Junior (1-2 yrs)',
  'Mid-Level (3-5 yrs)',
  'Senior (5+ yrs)',
];

const INTEREST_OPTIONS = [
  'Full-Stack Engineering',
  'Frontend Architecture',
  'Backend & Distributed Systems',
  'Applied AI / Machine Learning',
  'Data Engineering',
  'Cloud & DevOps',
  'Product Design Systems',
  'Mobile Engineering',
];

export function OnboardingPage() {
  const { user, updateProfile, navigate, pushToast } = useWorkspace();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [education, setEducation] = useState(user?.education || '');
  const [qualification, setQualification] = useState(user?.qualification || '');
  const [experienceLevel, setExperienceLevel] = useState<string>(user?.experienceLevel || 'Student');
  const [preferredRole, setPreferredRole] = useState(user?.preferredRole || '');
  const [interests, setInterests] = useState<string[]>(user?.careerInterests || []);
  const [error, setError] = useState<string | null>(null);

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleComplete = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setError('Please provide your full name.');
      return;
    }
    updateProfile({
      fullName: fullName.trim(),
      education: education.trim(),
      qualification: qualification.trim(),
      experienceLevel,
      preferredRole: preferredRole.trim(),
      careerInterests: interests,
      onboardingCompleted: true,
    });
    pushToast('success', 'Profile saved. Welcome to your SkillSync workspace.');
    navigate('dashboard');
  };

  const handleSkip = () => {
    updateProfile({ onboardingCompleted: true });
    navigate('dashboard');
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-8 sm:p-10">
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
          <div>
            <p className="text-xs font-medium text-[#A78BFA]">Workspace Setup</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight">Calibrate your career profile</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              This helps tailor skill gap interpretations and roadmap difficulty. Optional fields can be skipped.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSkip}
            className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap"
          >
            Skip optional setup
          </button>
        </div>

        {error && (
          <div className="mt-5 rounded-lg border border-[#FB7185]/35 bg-[#FB7185]/10 px-4 py-3 text-sm text-[#FB7185]">
            {error}
          </div>
        )}

        <form onSubmit={handleComplete} className="mt-6 space-y-6">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="onb-name" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Full Name *
              </label>
              <input
                id="onb-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Maya Lin"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A78BFA]"
                required
              />
            </div>

            <div>
              <label htmlFor="onb-role" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Preferred Target Role <span className="text-[var(--text-secondary)]/60">(optional)</span>
              </label>
              <input
                id="onb-role"
                type="text"
                value={preferredRole}
                onChange={(e) => setPreferredRole(e.target.value)}
                placeholder="e.g. Full-Stack Engineer"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A78BFA]"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="onb-edu" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Educational Background <span className="text-[var(--text-secondary)]/60">(optional)</span>
              </label>
              <input
                id="onb-edu"
                type="text"
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                placeholder="e.g. Computer Science, University of Washington"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A78BFA]"
              />
            </div>

            <div>
              <label htmlFor="onb-qual" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Current Qualification <span className="text-[var(--text-secondary)]/60">(optional)</span>
              </label>
              <input
                id="onb-qual"
                type="text"
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                placeholder="e.g. B.S. Graduate / Final-Year Student"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A78BFA]"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)] mb-2">Experience Level</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {EXPERIENCE_LEVELS.map((lvl) => {
                const active = experienceLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setExperienceLevel(lvl)}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors ${
                      active
                        ? 'border-[#A78BFA] bg-[#A78BFA]/12 text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)] mb-2">
              Career Interests <span className="text-[var(--text-secondary)]/60">(select any)</span>
            </p>
            <div className="grid sm:grid-cols-2 gap-2">
              {INTEREST_OPTIONS.map((opt) => {
                const selected = interests.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleInterest(opt)}
                    className={`flex items-center justify-between px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors ${
                      selected
                        ? 'border-[#818CF8] bg-[#818CF8]/12 text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span>{opt}</span>
                    {selected && <Check className="w-3.5 h-3.5 text-[#A78BFA]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={handleSkip}
              className="px-4 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              Skip for now
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#A78BFA] text-[#09090D] text-sm font-semibold hover:bg-[#818CF8] transition-colors"
            >
              <span>Continue to Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
