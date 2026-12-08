import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { supabase } from '../lib/supabase';

type AuthMode = 'login' | 'register' | 'reset';

export function AuthPage() {
  const { navigate, loadingWorkspace, pushToast } = useWorkspace();
  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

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

        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: { full_name: fullName.trim() },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;

        if (data.session) {
          pushToast('success', 'Account created. Let us calibrate your profile.');
        } else {
          setInfoMsg(
            'Account created! Check your email inbox to confirm your address, then sign in.'
          );
          setMode('login');
        }
      } else if (mode === 'login') {
        if (!password) {
          throw new Error('Please enter your password.');
        }
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (error) throw error;
        pushToast('success', 'Signed in to SkillSync AI.');
      } else if (mode === 'reset') {
        const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
          redirectTo: window.location.origin,
        });
        if (error) throw error;
        setInfoMsg('Password reset link sent to your email if an account exists.');
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const busy = submitting || loadingWorkspace;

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
                Upload a PDF or DOCX resume, benchmark against real role descriptions, and sync your 4-phase learning roadmap with Supabase.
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

            <div className="mt-8 pt-6 border-t border-[var(--border-subtle)] flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
              <ShieldCheck className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
              <span>
                Authenticated via Supabase Auth with row-level data isolation per user.
              </span>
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
                  setInfoMsg(null);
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
                  setInfoMsg(null);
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
                  ? 'Register with Supabase Auth to store your career intelligence history.'
                  : 'Enter your email address to receive a password reset link.'}
            </p>

            {errorMsg && (
              <div className="mt-5 rounded-lg border border-[#FB7185]/35 bg-[#FB7185]/10 px-4 py-3 text-sm text-[#FB7185]">
                {errorMsg}
              </div>
            )}

            {infoMsg && (
              <div className="mt-5 rounded-lg border border-[#34D399]/35 bg-[#34D399]/10 px-4 py-3 text-sm text-[#34D399]">
                {infoMsg}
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
                          setInfoMsg(null);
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

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#A78BFA] text-[#09090D] text-sm font-semibold hover:bg-[#818CF8] transition-colors disabled:opacity-50"
              >
                {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {busy
                    ? 'Processing...'
                    : mode === 'login'
                      ? 'Sign In'
                      : mode === 'register'
                        ? 'Create Account'
                        : 'Send Password Reset Email'}
                </span>
              </button>

              {mode === 'reset' && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMsg(null);
                    setInfoMsg(null);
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
