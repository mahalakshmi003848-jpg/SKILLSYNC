import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, Mail, User } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

type AuthMode = 'login' | 'register' | 'reset';

export function AuthPage() {
  const { navigate, loginWithToken, pushToast } = useWorkspace();
  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Password reset state
  const [resetRequested, setResetRequested] = useState(false);
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [previewCodeHint, setPreviewCodeHint] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleDemoAccess = async () => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/auth/demo', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not start demo session.');
      loginWithToken(data.token, data.user);
      pushToast('success', 'Entered Demo Workspace as Maya Lin.');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to start demo workspace.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        if (fullName.trim().length < 2) {
          throw new Error('Please enter your full name (at least 2 characters).');
        }
        if (password.length < 8) {
          throw new Error('Password must be at least 8 characters long.');
        }
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fullName: fullName.trim(), email: trimmedEmail, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Registration failed.');
        loginWithToken(data.token, data.user);
        pushToast('success', 'Account created. Let us tailor your career profile.');
      } else if (mode === 'login') {
        if (!password) {
          throw new Error('Please enter your password.');
        }
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: trimmedEmail, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Invalid credentials.');
        loginWithToken(data.token, data.user);
        pushToast('success', `Welcome back, ${data.user.fullName}.`);
      } else if (mode === 'reset') {
        if (!resetRequested) {
          const res = await fetch('/api/auth/request-reset', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: trimmedEmail }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Could not request password reset.');
          setResetRequested(true);
          setPreviewCodeHint(data.previewVerificationCode || null);
          pushToast('info', 'Verification code generated.');
        } else {
          if (newPassword.length < 8) {
            throw new Error('New password must be at least 8 characters.');
          }
          const res = await fetch('/api/auth/confirm-reset', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: trimmedEmail,
              code: resetCode.trim(),
              newPassword,
            }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Could not update password.');
          pushToast('success', 'Password updated. Sign in with your new password.');
          setMode('login');
          setResetRequested(false);
          setResetCode('');
          setNewPassword('');
          setPreviewCodeHint(null);
        }
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex flex-col">
      <header className="px-6 py-5 border-b border-[var(--border-subtle)] flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to SkillSync AI</span>
        </button>
        <span className="font-display text-base font-bold tracking-tight">SkillSync AI</span>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-4xl grid lg:grid-cols-12 border border-[var(--border-subtle)] rounded-xl bg-[var(--bg-secondary)] overflow-hidden">
          {/* Editorial context column */}
          <div className="lg:col-span-5 p-8 bg-[var(--bg-elevated)] border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)] flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium tracking-wider text-[#A78BFA]">
                Career Intelligence Workspace
              </p>
              <h1 className="mt-3 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                Measure readiness before you apply.
              </h1>
              <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                Upload a PDF or DOCX resume, benchmark against real role descriptions, and follow a structured 4-phase learning path.
              </p>

              <div className="mt-8 space-y-4 border-t border-[var(--border-subtle)] pt-6 text-sm">
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Evidence-backed matching</p>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Distinguishes applied project proof from bare keyword mentions.
                  </p>
                </div>
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Transparent weighted scoring</p>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Mandatory skills carry 2x weight over preferred qualifications.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[var(--border-subtle)]">
              <p className="text-xs text-[var(--text-secondary)] mb-3">
                Want to inspect the workspace immediately without registering?
              </p>
              <button
                type="button"
                onClick={handleDemoAccess}
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-lg border border-[#A78BFA]/40 bg-[#A78BFA]/10 text-sm font-medium text-[#A78BFA] hover:bg-[#A78BFA]/15 transition-colors disabled:opacity-50"
              >
                Explore Demo Workspace
              </button>
            </div>
          </div>

          {/* Auth form column */}
          <div className="lg:col-span-7 p-8 sm:p-10">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] mb-8 w-fit">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                  setResetRequested(false);
                }}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMsg(null);
                  setResetRequested(false);
                }}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Create Account
              </button>
            </div>

            <h2 className="text-xl font-semibold text-[var(--text-primary)]">
              {mode === 'login'
                ? 'Sign in to your account'
                : mode === 'register'
                  ? 'Create your SkillSync account'
                  : 'Reset your password'}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {mode === 'login'
                ? 'Access your saved analyses, skill gaps, and roadmap progress.'
                : mode === 'register'
                  ? 'Start with a clean workspace and personalized role calibration.'
                  : 'Verify your account email to set a new password.'}
            </p>

            {errorMsg && (
              <div className="mt-5 rounded-lg border border-[#FB7185]/35 bg-[#FB7185]/10 px-4 py-3 text-sm text-[#FB7185]">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] pl-10 pr-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:outline-none focus:border-[#A78BFA]"
                      required
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] pl-10 pr-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:outline-none focus:border-[#A78BFA]"
                    required
                  />
                </div>
              </div>

              {mode !== 'reset' && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="auth-password" className="text-xs font-medium text-[var(--text-secondary)]">
                      Password
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode('reset');
                          setErrorMsg(null);
                        }}
                        className="text-xs text-[#A78BFA] hover:text-[#818CF8] transition-colors"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Enter password'}
                      className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] pl-10 pr-11 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:outline-none focus:border-[#A78BFA]"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {mode === 'reset' && resetRequested && (
                <>
                  {previewCodeHint && (
                    <div className="rounded-lg border border-[#60A5FA]/30 bg-[#60A5FA]/10 px-4 py-3 text-xs text-[#60A5FA]">
                      Preview verification code: <span className="font-mono-metric font-semibold">{previewCodeHint}</span>
                    </div>
                  )}
                  <div>
                    <label htmlFor="reset-code" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                      6-Digit Verification Code
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="reset-code"
                        type="text"
                        value={resetCode}
                        onChange={(e) => setResetCode(e.target.value)}
                        placeholder="123456"
                        className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] pl-10 pr-4 py-2.5 text-sm font-mono-metric text-[var(--text-primary)] focus:outline-none focus:border-[#A78BFA]"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="new-password" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                      New Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="new-password"
                        type={showPassword ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Minimum 8 characters"
                        className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] pl-10 pr-11 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#A78BFA]"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-lg bg-[#A78BFA] text-[#09090D] text-sm font-semibold hover:bg-[#818CF8] transition-colors disabled:opacity-50"
              >
                {submitting
                  ? 'Processing...'
                  : mode === 'login'
                    ? 'Sign In'
                    : mode === 'register'
                      ? 'Create Account'
                      : resetRequested
                        ? 'Confirm New Password'
                        : 'Send Verification Code'}
              </button>

              {mode === 'reset' && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setResetRequested(false);
                    setErrorMsg(null);
                  }}
                  className="w-full text-center text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] pt-1"
                >
                  Return to Sign In
                </button>
              )}
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
