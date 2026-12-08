import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FileSearch,
  FolderGit2,
  Layers,
  Route,
  Sparkles,
  Target,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

export function LandingPage() {
  const { navigate, authToken } = useWorkspace();
  const [previewTab, setPreviewTab] = useState<'overview' | 'roadmap'>('overview');

  const handlePrimaryCta = () => {
    if (authToken) {
      navigate('analyze');
    } else {
      navigate('auth');
    }
  };

  return (
    <div id="home" className="min-h-screen bg-[#09090D] text-[#F5F3FF]">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#09090D]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#home"
            className="font-display text-lg font-bold tracking-tight text-[#F5F3FF] whitespace-nowrap shrink-0"
          >
            SkillSync AI
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#9695A7]">
            <a href="#home" className="hover:text-[#F5F3FF] transition-colors whitespace-nowrap shrink-0">
              Home
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[#F5F3FF] transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#features"
              className="hover:text-[#F5F3FF] transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#about"
              className="hover:text-[#F5F3FF] transition-colors whitespace-nowrap shrink-0"
            >
              About
            </a>
          </nav>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => navigate(authToken ? 'dashboard' : 'auth')}
              className="text-sm font-medium text-[#9695A7] hover:text-[#F5F3FF] transition-colors whitespace-nowrap shrink-0"
            >
              {authToken ? 'Dashboard' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={handlePrimaryCta}
              className="px-4 py-2 rounded-lg bg-[#A78BFA] text-[#09090D] text-sm font-semibold hover:bg-[#818CF8] transition-colors whitespace-nowrap shrink-0"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-16 pb-24 lg:pt-24 lg:pb-28">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium tracking-widest uppercase text-[#A78BFA]">
              AI-Powered Career Intelligence
            </p>
            <h1
              className="mt-4 font-display font-bold tracking-tight text-[#F5F3FF] leading-[1.08]"
              style={{ fontSize: 'clamp(2.35rem, 4.2vw, 3.75rem)', textWrap: 'balance' }}
            >
              Know Your Skills.
              <br />
              Own Your Future.
            </h1>
            <p className="mt-6 text-base sm:text-lg text-[#9695A7] leading-relaxed max-w-xl">
              Discover how your skills align with your dream career. Analyze your resume, uncover skill gaps, and get an intelligent roadmap to become job-ready.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handlePrimaryCta}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#A78BFA] text-[#09090D] text-sm font-semibold hover:bg-[#818CF8] transition-colors whitespace-nowrap"
              >
                <span>Start Free Analysis</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/[0.12] bg-[#101016] text-sm font-medium text-[#F5F3FF] hover:bg-[#15151E] transition-colors whitespace-nowrap"
              >
                <span>Explore Platform</span>
              </a>
            </div>

            <div className="mt-10 pt-6 border-t border-white/[0.08] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#9695A7]">
              <span>PDF & DOCX Resume Parsing</span>
              <span aria-hidden="true">·</span>
              <span>Weighted Mandatory vs. Preferred Scoring</span>
              <span aria-hidden="true">·</span>
              <span>4-Phase Learning Roadmaps</span>
            </div>
          </div>

          {/* Product Preview resembling live SkillSync AI workspace */}
          <div className="lg:col-span-6">
            <div className="rounded-xl border border-white/[0.1] bg-[#101016] overflow-hidden">
              {/* Preview Window Bar */}
              <div className="px-5 py-3.5 border-b border-white/[0.08] bg-[#15151E] flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#F5F3FF] truncate">
                    Full-Stack Software Engineer — Readiness Report
                  </p>
                  <p className="text-[11px] text-[#9695A7] truncate">
                    Sample Workspace Preview · Evidence-weighted comparison
                  </p>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-md bg-[#09090D] border border-white/[0.08] shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewTab('overview')}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                      previewTab === 'overview'
                        ? 'bg-[#15151E] text-[#F5F3FF]'
                        : 'text-[#9695A7] hover:text-[#F5F3FF]'
                    }`}
                  >
                    Skill Match
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab('roadmap')}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                      previewTab === 'roadmap'
                        ? 'bg-[#15151E] text-[#F5F3FF]'
                        : 'text-[#9695A7] hover:text-[#F5F3FF]'
                    }`}
                  >
                    Roadmap
                  </button>
                </div>
              </div>

              {previewTab === 'overview' ? (
                <div className="p-6 space-y-6">
                  {/* Match Score + Comparison Strip */}
                  <div className="grid sm:grid-cols-12 gap-6 items-center">
                    <div className="sm:col-span-5 flex items-center gap-4">
                      <div className="relative w-24 h-24 shrink-0">
                        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                          <circle
                            cx="50"
                            cy="50"
                            r="42"
                            fill="none"
                            stroke="rgba(255,255,255,0.08)"
                            strokeWidth="8"
                          />
                          <circle
                            cx="50"
                            cy="50"
                            r="42"
                            fill="none"
                            stroke="#A78BFA"
                            strokeWidth="8"
                            strokeLinecap="round"
                            strokeDasharray={263.89}
                            strokeDashoffset={263.89 * (1 - 0.72)}
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="font-mono-metric text-xl font-semibold text-[#F5F3FF]">
                            72%
                          </span>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-[#9695A7]">Weighted Score</p>
                        <p className="text-sm font-semibold text-[#F5F3FF] mt-0.5">
                          Competitive Fit
                        </p>
                        <p className="text-xs font-mono-metric text-[#34D399] mt-1">
                          +14% vs. prior run
                        </p>
                      </div>
                    </div>

                    <div className="sm:col-span-7 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#9695A7]">Skill Alignment Distribution</span>
                        <span className="font-mono-metric text-[#F5F3FF]">11 requirements</span>
                      </div>
                      <div className="h-2.5 w-full rounded-sm overflow-hidden flex bg-[#15151E]">
                        <div className="h-full bg-[#34D399]" style={{ width: '55%' }} />
                        <div className="h-full bg-[#FBBF24]" style={{ width: '27%' }} />
                        <div className="h-full bg-[#FB7185]" style={{ width: '18%' }} />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-[#9695A7]">
                        <span className="text-[#34D399]">6 Matched</span>
                        <span className="text-[#FBBF24]">3 Partial</span>
                        <span className="text-[#FB7185]">2 Missing</span>
                      </div>
                    </div>
                  </div>

                  {/* Skill Comparison Table */}
                  <div className="border-t border-white/[0.08] pt-5 space-y-2.5">
                    <div className="grid grid-cols-12 text-[11px] font-medium text-[#9695A7] pb-1">
                      <span className="col-span-4">Skill</span>
                      <span className="col-span-5">Resume Evidence</span>
                      <span className="col-span-3 text-right">Status</span>
                    </div>

                    <div className="grid grid-cols-12 items-center py-2 border-t border-white/[0.05] text-xs">
                      <span className="col-span-4 font-medium text-[#F5F3FF]">TypeScript & React</span>
                      <span className="col-span-5 text-[#9695A7] truncate">
                        Internship + 2 production SPAs
                      </span>
                      <span className="col-span-3 text-right font-medium text-[#34D399]">
                        Matched
                      </span>
                    </div>

                    <div className="grid grid-cols-12 items-center py-2 border-t border-white/[0.05] text-xs">
                      <span className="col-span-4 font-medium text-[#F5F3FF]">PostgreSQL</span>
                      <span className="col-span-5 text-[#9695A7] truncate">
                        MySQL only · needs indexing
                      </span>
                      <span className="col-span-3 text-right font-medium text-[#FBBF24]">
                        Partial
                      </span>
                    </div>

                    <div className="grid grid-cols-12 items-center py-2 border-t border-white/[0.05] text-xs">
                      <span className="col-span-4 font-medium text-[#F5F3FF]">Automated Testing</span>
                      <span className="col-span-5 text-[#9695A7] truncate">
                        No Vitest/Jest evidence found
                      </span>
                      <span className="col-span-3 text-right font-medium text-[#FB7185]">
                        Missing
                      </span>
                    </div>

                    <div className="grid grid-cols-12 items-center py-2 border-t border-white/[0.05] text-xs">
                      <span className="col-span-4 font-medium text-[#F5F3FF]">Docker</span>
                      <span className="col-span-5 text-[#9695A7] truncate">
                        Preferred · no container setup
                      </span>
                      <span className="col-span-3 text-right font-medium text-[#FB7185]">
                        Missing
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between text-xs border-b border-white/[0.08] pb-3">
                    <span className="font-medium text-[#F5F3FF]">4-Phase Closure Plan</span>
                    <span className="font-mono-metric text-[#A78BFA]">Est. 26 hrs total</span>
                  </div>

                  {[
                    {
                      phase: 'Phase 1 – Foundation',
                      title: 'Automated Testing with Vitest',
                      meta: 'Critical · Mandatory gap · 8h',
                      done: true,
                    },
                    {
                      phase: 'Phase 2 – Skill Development',
                      title: 'PostgreSQL Indexing & Query Plans',
                      meta: 'High · Partial gap · 6h',
                      done: false,
                    },
                    {
                      phase: 'Phase 3 – Practical Application',
                      title: 'Containerize API + Postgres with Docker',
                      meta: 'Medium · Preferred gap · 6h',
                      done: false,
                    },
                    {
                      phase: 'Phase 4 – Job Readiness',
                      title: 'CI/CD Pipeline & Architecture Case Study',
                      meta: 'Portfolio & Interview · 6h',
                      done: false,
                    },
                  ].map((step) => (
                    <div
                      key={step.phase}
                      className="flex items-start justify-between gap-4 py-2.5 border-b border-white/[0.05] last:border-b-0"
                    >
                      <div className="flex items-start gap-3">
                        <CheckCircle2
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            step.done ? 'text-[#34D399]' : 'text-[#9695A7]/40'
                          }`}
                        />
                        <div>
                          <p className="text-[11px] text-[#A78BFA]">{step.phase}</p>
                          <p className="text-sm font-medium text-[#F5F3FF]">{step.title}</p>
                        </div>
                      </div>
                      <span className="text-xs text-[#9695A7] whitespace-nowrap">{step.meta}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-t border-white/[0.08] bg-[#101016]">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-widest uppercase text-[#818CF8]">
              How It Works
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F3FF]">
              From unstructured resume to measurable readiness in three steps.
            </h2>
          </div>

          <div className="mt-14 grid md:grid-cols-3 gap-10 border-t border-white/[0.08] pt-10">
            <div>
              <p className="font-mono-metric text-sm text-[#A78BFA]">01.</p>
              <h3 className="mt-3 text-lg font-semibold text-[#F5F3FF]">Upload your resume</h3>
              <p className="mt-2 text-sm text-[#9695A7] leading-relaxed">
                Drop a PDF or DOCX resume. SkillSync extracts technical skills, frameworks, education, projects, and work experience into an editable review view.
              </p>
            </div>

            <div>
              <p className="font-mono-metric text-sm text-[#A78BFA]">02.</p>
              <h3 className="mt-3 text-lg font-semibold text-[#F5F3FF]">
                Add your target job description
              </h3>
              <p className="mt-2 text-sm text-[#9695A7] leading-relaxed">
                Paste any job posting or enter mandatory and preferred skills manually. Clear weighting separates must-have requirements from bonus qualifications.
              </p>
            </div>

            <div>
              <p className="font-mono-metric text-sm text-[#A78BFA]">03.</p>
              <h3 className="mt-3 text-lg font-semibold text-[#F5F3FF]">
                Discover your career readiness
              </h3>
              <p className="mt-2 text-sm text-[#9695A7] leading-relaxed">
                Inspect your weighted match score, examine exact evidence gaps, and follow a prioritized 4-phase learning roadmap with targeted portfolio projects.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features (Asymmetric Bento Layout) */}
      <section id="features" className="border-t border-white/[0.08] bg-[#09090D]">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-widest uppercase text-[#60A5FA]">
                Platform Capabilities
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F3FF]">
                Built for honest evaluation, not keyword vanity.
              </h2>
            </div>
            <p className="text-sm text-[#9695A7] max-w-sm">
              Every score is derived transparently from your evidence and the role&apos;s weighted skill matrix.
            </p>
          </div>

          <div className="mt-12 grid md:grid-cols-12 gap-5">
            <div className="md:col-span-7 rounded-xl border border-white/[0.08] bg-[#101016] p-7">
              <FileSearch className="w-5 h-5 text-[#A78BFA]" />
              <h3 className="mt-4 text-lg font-semibold text-[#F5F3FF]">
                Intelligent Resume Parsing & Editable Extraction
              </h3>
              <p className="mt-2 text-sm text-[#9695A7] leading-relaxed">
                Parses PDF and DOCX resumes into structured programming languages, frameworks, tools, certifications, projects, and work highlights—then lets you verify and refine every extracted skill before analysis.
              </p>
            </div>

            <div className="md:col-span-5 rounded-xl border border-white/[0.08] bg-[#101016] p-7">
              <Sparkles className="w-5 h-5 text-[#818CF8]" />
              <h3 className="mt-4 text-lg font-semibold text-[#F5F3FF]">AI Skill Extraction</h3>
              <p className="mt-2 text-sm text-[#9695A7] leading-relaxed">
                Normalizes synonymous technologies and extracts both explicit and implicit technical competencies from raw job descriptions.
              </p>
            </div>

            <div className="md:col-span-4 rounded-xl border border-white/[0.08] bg-[#101016] p-7">
              <Target className="w-5 h-5 text-[#34D399]" />
              <h3 className="mt-4 text-lg font-semibold text-[#F5F3FF]">Job Requirement Matching</h3>
              <p className="mt-2 text-sm text-[#9695A7] leading-relaxed">
                Distinguishes mandatory requirements (2x weight) from preferred skills (1x weight) using a transparent, auditable scoring formula.
              </p>
            </div>

            <div className="md:col-span-4 rounded-xl border border-white/[0.08] bg-[#101016] p-7">
              <Layers className="w-5 h-5 text-[#FBBF24]" />
              <h3 className="mt-4 text-lg font-semibold text-[#F5F3FF]">Skill Gap Detection</h3>
              <p className="mt-2 text-sm text-[#9695A7] leading-relaxed">
                Categorizes each requirement as Matched, Partial, or Missing based on actual project and internship proof—never bare keyword stuffing.
              </p>
            </div>

            <div className="md:col-span-4 rounded-xl border border-white/[0.08] bg-[#101016] p-7">
              <Route className="w-5 h-5 text-[#60A5FA]" />
              <h3 className="mt-4 text-lg font-semibold text-[#F5F3FF]">
                Personalized Learning Roadmaps
              </h3>
              <p className="mt-2 text-sm text-[#9695A7] leading-relaxed">
                Sequences missing and partial skills across Foundation, Development, Application, and Job Readiness phases with progress tracking.
              </p>
            </div>

            <div className="md:col-span-12 rounded-xl border border-white/[0.08] bg-[#15151E] p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2.5">
                  <FolderGit2 className="w-5 h-5 text-[#A78BFA]" />
                  <h3 className="text-lg font-semibold text-[#F5F3FF]">
                    Practical Project Recommendations
                  </h3>
                </div>
                <p className="mt-2 text-sm text-[#9695A7] leading-relaxed">
                  Instead of generic course lists, SkillSync proposes buildable portfolio projects mapped directly to your missing skills—complete with milestones and expected hiring outcomes.
                </p>
              </div>
              <button
                type="button"
                onClick={handlePrimaryCta}
                className="px-5 py-2.5 rounded-lg border border-white/[0.12] bg-[#09090D] text-sm font-medium text-[#F5F3FF] hover:border-[#A78BFA]/60 transition-colors whitespace-nowrap shrink-0"
              >
                Try Skill Analysis
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Why SkillSync AI */}
      <section id="about" className="border-t border-white/[0.08] bg-[#101016]">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-24 grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-widest uppercase text-[#A78BFA]">
              Why SkillSync AI
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F3FF]">
              Replace guesswork with structured career preparation.
            </h2>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-8">
            <div className="border-t border-white/[0.08] pt-5">
              <p className="text-xs font-medium text-[#FB7185]">Without structure</p>
              <h3 className="mt-2 text-base font-semibold text-[#F5F3FF]">
                Blind applications and scattered tutorials
              </h3>
              <p className="mt-2 text-sm text-[#9695A7] leading-relaxed">
                Students and job seekers often apply without knowing which mandatory requirements are missing or spend weeks watching unrelated courses that do not close real hiring gaps.
              </p>
            </div>

            <div className="border-t border-white/[0.08] pt-5">
              <p className="text-xs font-medium text-[#34D399]">With SkillSync AI</p>
              <h3 className="mt-2 text-base font-semibold text-[#F5F3FF]">
                Measurable readiness and deliberate practice
              </h3>
              <p className="mt-2 text-sm text-[#9695A7] leading-relaxed">
                Benchmark your exact project and work experience against target roles, see why each gap matters, and complete focused exercises and portfolio builds that close them.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-white/[0.08] bg-[#09090D]">
        <div className="max-w-5xl mx-auto px-6 py-20 text-center">
          <Compass className="w-6 h-6 text-[#A78BFA] mx-auto" />
          <h2
            className="mt-5 font-display font-bold tracking-tight text-[#F5F3FF] mx-auto max-w-2xl"
            style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
          >
            Your next opportunity starts with knowing where you stand.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#9695A7] max-w-xl mx-auto">
            Upload your resume, test against a real role description, and turn skill gaps into an actionable engineering roadmap.
          </p>
          <div className="mt-8">
            <button
              type="button"
              onClick={handlePrimaryCta}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#A78BFA] text-[#09090D] text-sm font-semibold hover:bg-[#818CF8] transition-colors"
            >
              <span>Analyze My Skills</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-white/[0.08] bg-[#09090D]">
        <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-[#9695A7]">
          <div>
            <span className="font-display font-semibold text-[#F5F3FF]">SkillSync AI</span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span>Your Skills. Your Future. One Smart Analysis.</span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <a href="#how-it-works" className="hover:text-[#F5F3FF] transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-[#F5F3FF] transition-colors">
              Features
            </a>
            <a href="#about" className="hover:text-[#F5F3FF] transition-colors">
              About
            </a>
            <a href="mailto:hello@skillsync.ai" className="hover:text-[#F5F3FF] transition-colors">
              hello@skillsync.ai
            </a>
            <span>© {new Date().getFullYear()} SkillSync AI</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
