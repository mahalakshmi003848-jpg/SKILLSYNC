import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { supabase } from '../lib/supabase';
import {
  SAMPLE_JOB_DESCRIPTIONS,
  SAMPLE_RESUME,
} from '../data/samples';
import { ExtractedResume, JobInput, SkillAnalysisRecord } from '../types/skillsync';

type ProcessingStage =
  | 'idle'
  | 'uploading'
  | 'extracting'
  | 'identifying'
  | 'analyzing'
  | 'preparing'
  | 'done';

const EXTRACTION_STAGES: Array<{ key: ProcessingStage; label: string }> = [
  { key: 'uploading', label: '1. Uploading resume' },
  { key: 'extracting', label: '2. Extracting text' },
  { key: 'identifying', label: '3. Identifying skills' },
  { key: 'analyzing', label: '4. Analyzing experience' },
  { key: 'preparing', label: '5. Preparing results' },
];

type SkillArrayField =
  | 'technicalSkills'
  | 'programmingLanguages'
  | 'frameworks'
  | 'toolsAndTechnologies'
  | 'softSkills';

async function parseJsonApiResponse<T>(
  response: Response,
  fallbackError: string
): Promise<T> {
  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  const rawText = await response.text();
  const trimmed = rawText.trimStart();
  const looksLikeHtml =
    contentType.includes('text/html') ||
    trimmed.toLowerCase().startsWith('<!doctype') ||
    trimmed.toLowerCase().startsWith('<html');

  if (looksLikeHtml) {
    throw new Error(
      `API endpoint returned HTML instead of JSON (HTTP ${response.status}). Check that the backend API server is active or refresh your session and try again.`
    );
  }

  let parsed: (T & { error?: string }) | null = null;
  if (trimmed.length > 0) {
    try {
      parsed = JSON.parse(rawText) as T & { error?: string };
    } catch {
      if (!response.ok) {
        throw new Error(`${fallbackError} (HTTP ${response.status})`);
      }
      throw new Error('Server returned an invalid non-JSON response.');
    }
  }

  if (!response.ok) {
    throw new Error(parsed?.error || `${fallbackError} (HTTP ${response.status})`);
  }

  if (!parsed) {
    throw new Error('Server returned an empty response.');
  }

  return parsed;
}

export function ResumeAnalysisPage() {
  const {
    authToken,
    user,
    aiConfigured,
    draftResume,
    setDraftResume,
    addAnalysis,
    loadDemoSampleAnalysis,
    navigate,
    pushToast,
  } = useWorkspace();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [inputMode, setInputMode] = useState<'file' | 'paste'>('file');
  const [pastedResumeText, setPastedResumeText] = useState('');
  const [stage, setStage] = useState<ProcessingStage>('idle');
  const [extractError, setExtractError] = useState<string | null>(null);

  // Editable skill add state
  const [newSkillDraft, setNewSkillDraft] = useState<Record<SkillArrayField, string>>({
    technicalSkills: '',
    programmingLanguages: '',
    frameworks: '',
    toolsAndTechnologies: '',
    softSkills: '',
  });

  // Job Input State
  const [jobMode, setJobMode] = useState<'paste' | 'manual'>('paste');
  const [jobTitle, setJobTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [experienceRequired, setExperienceRequired] = useState('');
  const [jobDescriptionText, setJobDescriptionText] = useState('');
  const [mandatorySkillsText, setMandatorySkillsText] = useState('');
  const [preferredSkillsText, setPreferredSkillsText] = useState('');

  const [runningAnalysis, setRunningAnalysis] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const validateAndAcceptFile = (file: File) => {
    setExtractError(null);
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const allowedExt = ['pdf', 'docx', 'txt'];
    if (!allowedExt.includes(ext)) {
      setExtractError(
        `Unsupported file type (.${ext || 'unknown'}). Please upload a PDF, DOCX, or TXT file.`
      );
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setExtractError('File exceeds the 5 MB size limit. Please upload a smaller file.');
      return;
    }
    setSelectedFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) validateAndAcceptFile(file);
  };

  const handleExtractResume = async () => {
    setExtractError(null);
    if (inputMode === 'file' && !selectedFile) {
      setExtractError('Please choose a PDF or DOCX file first.');
      return;
    }
    if (inputMode === 'paste' && pastedResumeText.trim().length < 30) {
      setExtractError('Please paste at least 30 characters of resume content.');
      return;
    }

    try {
      setStage('uploading');
      const formData = new FormData();
      if (inputMode === 'file' && selectedFile) {
        formData.append('file', selectedFile);
      }

      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token || authToken;
      if (!token) {
        throw new Error('Your session has expired. Please sign in again to extract your resume.');
      }
      setStage('extracting');
      let response: Response;
      if (inputMode === 'file' && selectedFile) {
        response = await fetch('/api/resume/extract', {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });
      } else {
        response = await fetch('/api/resume/extract', {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ text: pastedResumeText.trim() }),
        });
      }

      setStage('identifying');
      const data = await parseJsonApiResponse<{ extracted: ExtractedResume }>(
        response,
        'Resume extraction failed.'
      );

      setStage('analyzing');
      setStage('preparing');
      setDraftResume(data.extracted as ExtractedResume);
      setStage('done');
      pushToast('success', 'Resume parsed. Review and adjust extracted skills below.');
    } catch (err: unknown) {
      setStage('idle');
      setExtractError(err instanceof Error ? err.message : 'Unable to parse resume.');
    }
  };

  const loadSampleResume = () => {
    setExtractError(null);
    setDraftResume({ ...SAMPLE_RESUME, extractedAt: new Date().toISOString() });
    setStage('done');
    pushToast('info', 'Sample resume loaded for review.');
  };

  const addSkillToGroup = (field: SkillArrayField) => {
    if (!draftResume) return;
    const val = newSkillDraft[field].trim();
    if (!val) return;
    if (draftResume[field].some((x) => x.toLowerCase() === val.toLowerCase())) {
      setNewSkillDraft((prev) => ({ ...prev, [field]: '' }));
      return;
    }
    setDraftResume({
      ...draftResume,
      [field]: [...draftResume[field], val],
    });
    setNewSkillDraft((prev) => ({ ...prev, [field]: '' }));
  };

  const removeSkillFromGroup = (field: SkillArrayField, skill: string) => {
    if (!draftResume) return;
    setDraftResume({
      ...draftResume,
      [field]: draftResume[field].filter((x) => x !== skill),
    });
  };

  const applySampleJob = (sampleId: string) => {
    const sample = SAMPLE_JOB_DESCRIPTIONS.find((s) => s.id === sampleId);
    if (!sample) return;
    setJobTitle(sample.jobTitle);
    setCompanyName(sample.companyName);
    setExperienceRequired(sample.experienceRequired);
    setJobDescriptionText(sample.description);
    setMandatorySkillsText(sample.mandatorySkills.join(', '));
    setPreferredSkillsText(sample.preferredSkills.join(', '));
    setAnalysisError(null);
    pushToast('info', `Loaded sample job: ${sample.jobTitle}`);
  };

  const parseCommaList = (raw: string): string[] =>
    raw
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

  const handleRunAnalysis = async () => {
    setAnalysisError(null);
    if (!draftResume) {
      setAnalysisError('Please extract or load a resume in Step 1 before running analysis.');
      return;
    }

    const mandatorySkills = parseCommaList(mandatorySkillsText);
    const preferredSkills = parseCommaList(preferredSkillsText);

    if (jobMode === 'paste' && jobDescriptionText.trim().length < 20) {
      setAnalysisError('Please paste a job description (at least 20 characters) or select a sample role.');
      return;
    }
    if (jobMode === 'manual' && (!jobTitle.trim() || (mandatorySkills.length === 0 && !jobDescriptionText.trim()))) {
      setAnalysisError('Enter a job title and at least one required skill or description.');
      return;
    }

    const jobInput: JobInput = {
      mode: jobMode,
      jobTitle: jobTitle.trim() || 'Target Role',
      companyName: companyName.trim(),
      experienceRequired: experienceRequired.trim(),
      jobDescriptionText: jobDescriptionText.trim(),
      mandatorySkills,
      preferredSkills,
    };

    setRunningAnalysis(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token || authToken;
      if (!token) {
        throw new Error('Your session has expired. Please sign in again before running analysis.');
      }
      const res = await fetch('/api/analysis/run', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          resumeData: draftResume,
          jobInput,
          weights: {
            mandatoryWeight: user?.preferences?.mandatoryWeight ?? 2,
            preferredWeight: user?.preferences?.preferredWeight ?? 1,
          },
        }),
      });
      const data = await parseJsonApiResponse<{ analysis: SkillAnalysisRecord }>(
        res,
        'Analysis failed.'
      );

      const record = data.analysis;
      await addAnalysis(record);
      pushToast('success', 'Skill gap analysis and roadmap ready.');
      navigate('skills');
    } catch (err: unknown) {
      setAnalysisError(err instanceof Error ? err.message : 'Unable to complete analysis.');
    } finally {
      setRunningAnalysis(false);
    }
  };

  const handleRunDemoFallback = () => {
    loadDemoSampleAnalysis();
    navigate('skills');
  };

  const stageIndex = EXTRACTION_STAGES.findIndex((s) => s.key === stage);

  const skillGroups: Array<{ field: SkillArrayField; label: string }> = [
    { field: 'programmingLanguages', label: 'Programming Languages' },
    { field: 'frameworks', label: 'Frameworks & Libraries' },
    { field: 'technicalSkills', label: 'Technical Skills' },
    { field: 'toolsAndTechnologies', label: 'Tools & Cloud' },
    { field: 'softSkills', label: 'Professional & Soft Skills' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Resume & Role Analysis
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Extract structured evidence from your resume, refine detected skills, and evaluate against a target job.
          </p>
        </div>

        {aiConfigured === false && (
          <div className="text-xs text-[#FBBF24] border border-[#FBBF24]/30 bg-[#FBBF24]/10 rounded-lg px-3.5 py-2">
            AI key not detected on server — sample demonstration mode available below.
          </div>
        )}
      </div>

      {/* STEP 1: RESUME UPLOAD & EXTRACTION */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#A78BFA]">Step 1</p>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Upload & Review Resume
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setInputMode('file')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  inputMode === 'file'
                    ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Upload PDF / DOCX
              </button>
              <button
                type="button"
                onClick={() => setInputMode('paste')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  inputMode === 'paste'
                    ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Paste Resume Text
              </button>
            </div>

            <button
              type="button"
              onClick={loadSampleResume}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors whitespace-nowrap"
            >
              Load Sample Resume
            </button>
          </div>
        </div>

        {inputMode === 'file' ? (
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) validateAndAcceptFile(file);
              }}
            />

            {!selectedFile ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                className={`rounded-xl border border-dashed p-10 text-center transition-colors ${
                  dragActive
                    ? 'border-[#A78BFA] bg-[#A78BFA]/8'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-main)] hover:border-[#A78BFA]/50'
                }`}
              >
                <UploadCloud className="w-8 h-8 text-[#A78BFA] mx-auto" />
                <p className="mt-4 text-sm font-medium text-[var(--text-primary)]">
                  Drag and drop your resume here, or browse files
                </p>
                <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                  Supports PDF (.pdf), Word (.docx), and plain text (.txt) up to 5 MB
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-5 px-4 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
                >
                  Browse Files
                </button>
              </div>
            ) : (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-[#A78BFA]/15 text-[#A78BFA] flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs font-mono-metric text-[var(--text-secondary)]">
                      {(selectedFile.size / 1024).toFixed(1)} KB · Ready for extraction
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Replace</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      setStage('idle');
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs text-[#FB7185] hover:bg-[#FB7185]/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div>
            <label htmlFor="paste-resume" className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
              Paste Resume Content
            </label>
            <textarea
              id="paste-resume"
              rows={7}
              value={pastedResumeText}
              onChange={(e) => setPastedResumeText(e.target.value)}
              placeholder="Paste your resume text including skills, projects, work experience, and education..."
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] p-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:outline-none focus:border-[#A78BFA]"
            />
          </div>
        )}

        {extractError && (
          <div className="rounded-lg border border-[#FB7185]/35 bg-[#FB7185]/10 px-4 py-3 text-sm text-[#FB7185] flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{extractError}</span>
          </div>
        )}

        {/* Real Processing Status Stages */}
        {stage !== 'idle' && stage !== 'done' && (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#A78BFA]">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Processing resume on server...</span>
            </div>
            <div className="grid sm:grid-cols-5 gap-2">
              {EXTRACTION_STAGES.map((st, idx) => {
                const completed = idx < stageIndex;
                const active = idx === stageIndex;
                return (
                  <div
                    key={st.key}
                    className={`px-3 py-2 rounded-lg border text-xs ${
                      active
                        ? 'border-[#A78BFA] bg-[#A78BFA]/12 text-[var(--text-primary)]'
                        : completed
                          ? 'border-[#34D399]/35 bg-[#34D399]/10 text-[#34D399]'
                          : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {st.label}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={handleExtractResume}
            disabled={stage !== 'idle' && stage !== 'done'}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#A78BFA] text-[#09090D] text-sm font-semibold hover:bg-[#818CF8] transition-colors disabled:opacity-50"
          >
            {stage !== 'idle' && stage !== 'done' ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Extracting Resume...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Extract Skills & Evidence</span>
              </>
            )}
          </button>
        </div>

        {/* Editable Review Interface for Extracted Resume */}
        {draftResume && (
          <div className="border-t border-[var(--border-subtle)] pt-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Extracted Resume Profile — {draftResume.candidateName || draftResume.fileName}
                </h3>
              </div>
              <span className="text-xs text-[var(--text-secondary)]">
                Add or remove skills before running gap comparison
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              {skillGroups.map((grp) => (
                <div
                  key={grp.field}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] p-4 space-y-3"
                >
                  <p className="text-xs font-medium text-[var(--text-secondary)]">{grp.label}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {draftResume[grp.field].length === 0 ? (
                      <span className="text-xs text-[var(--text-secondary)]/60">None detected</span>
                    ) : (
                      draftResume[grp.field].map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-xs text-[var(--text-primary)]"
                        >
                          <span>{skill}</span>
                          <button
                            type="button"
                            onClick={() => removeSkillFromGroup(grp.field, skill)}
                            className="text-[var(--text-secondary)] hover:text-[#FB7185]"
                            aria-label={`Remove ${skill}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))
                    )}
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={newSkillDraft[grp.field]}
                      onChange={(e) =>
                        setNewSkillDraft((prev) => ({ ...prev, [grp.field]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addSkillToGroup(grp.field);
                        }
                      }}
                      placeholder={`Add to ${grp.label.toLowerCase()}...`}
                      className="flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1.5 text-xs focus:outline-none focus:border-[#A78BFA]"
                    />
                    <button
                      type="button"
                      onClick={() => addSkillToGroup(grp.field)}
                      className="p-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      aria-label={`Add skill to ${grp.label}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Projects, Work Experience & Education Summary */}
            <div className="grid md:grid-cols-3 gap-5">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] p-4">
                <p className="text-xs font-medium text-[var(--text-secondary)] mb-2">
                  Work Experience ({draftResume.workExperience.length})
                </p>
                {draftResume.workExperience.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]/60">No work history detected</p>
                ) : (
                  <div className="space-y-3">
                    {draftResume.workExperience.map((w, i) => (
                      <div key={i} className="text-xs">
                        <p className="font-medium text-[var(--text-primary)]">{w.role}</p>
                        <p className="text-[var(--text-secondary)]">
                          {w.company} · {w.duration}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] p-4">
                <p className="text-xs font-medium text-[var(--text-secondary)] mb-2">
                  Projects ({draftResume.projects.length})
                </p>
                {draftResume.projects.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]/60">No projects detected</p>
                ) : (
                  <div className="space-y-3">
                    {draftResume.projects.map((p, i) => (
                      <div key={i} className="text-xs">
                        <p className="font-medium text-[var(--text-primary)]">{p.title}</p>
                        <p className="text-[var(--text-secondary)] line-clamp-2 mt-0.5">
                          {p.description}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] p-4">
                <p className="text-xs font-medium text-[var(--text-secondary)] mb-2">
                  Education & Certifications
                </p>
                <div className="space-y-2 text-xs">
                  {draftResume.education.map((edu, i) => (
                    <div key={i}>
                      <p className="font-medium text-[var(--text-primary)]">{edu.degree}</p>
                      <p className="text-[var(--text-secondary)]">
                        {edu.institution} {edu.year ? `· ${edu.year}` : ''}
                      </p>
                    </div>
                  ))}
                  {draftResume.certifications.map((cert, i) => (
                    <p key={i} className="text-[#A78BFA]">
                      {cert}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* STEP 2: JOB DESCRIPTION INPUT & ANALYSIS */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#A78BFA]">Step 2</p>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Target Job Requirements
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setJobMode('paste')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  jobMode === 'paste'
                    ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Paste Job Description
              </button>
              <button
                type="button"
                onClick={() => setJobMode('manual')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  jobMode === 'manual'
                    ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Manual Entry
              </button>
            </div>
          </div>
        </div>

        {/* Sample Job Description Selector */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs text-[var(--text-secondary)]">
            Try a sample target role for demonstration:
          </span>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_JOB_DESCRIPTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => applySampleJob(s.id)}
                className="px-3 py-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-xs font-medium text-[var(--text-primary)] hover:border-[#A78BFA]/60 transition-colors"
              >
                {s.jobTitle}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="job-title" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Job Title {jobMode === 'manual' ? '*' : '(optional if in text)'}
            </label>
            <input
              id="job-title"
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="e.g. Full-Stack Software Engineer"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A78BFA]"
            />
          </div>
          <div>
            <label htmlFor="job-company" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Company Name <span className="text-[var(--text-secondary)]/60">(optional)</span>
            </label>
            <input
              id="job-company"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Linearity Systems"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A78BFA]"
            />
          </div>
          <div>
            <label htmlFor="job-exp" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Experience Required <span className="text-[var(--text-secondary)]/60">(optional)</span>
            </label>
            <input
              id="job-exp"
              type="text"
              value={experienceRequired}
              onChange={(e) => setExperienceRequired(e.target.value)}
              placeholder="e.g. 1–3 years"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#A78BFA]"
            />
          </div>
        </div>

        {jobMode === 'manual' && (
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="mandatory-skills" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Mandatory Skills * <span className="text-[#A78BFA]">(2x weight · comma-separated)</span>
              </label>
              <textarea
                id="mandatory-skills"
                rows={3}
                value={mandatorySkillsText}
                onChange={(e) => setMandatorySkillsText(e.target.value)}
                placeholder="TypeScript, React, Node.js, PostgreSQL, Automated Testing"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] p-3.5 text-sm focus:outline-none focus:border-[#A78BFA]"
              />
            </div>

            <div>
              <label htmlFor="preferred-skills" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Preferred Skills <span className="text-[var(--text-secondary)]/60">(1x weight · comma-separated)</span>
              </label>
              <textarea
                id="preferred-skills"
                rows={3}
                value={preferredSkillsText}
                onChange={(e) => setPreferredSkillsText(e.target.value)}
                placeholder="Docker, GraphQL, CI/CD, Redis"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] p-3.5 text-sm focus:outline-none focus:border-[#A78BFA]"
              />
            </div>
          </div>
        )}

        <div>
          <label htmlFor="job-description" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
            {jobMode === 'paste' ? 'Full Job Description *' : 'Additional Role Context (optional)'}
          </label>
          <textarea
            id="job-description"
            rows={7}
            value={jobDescriptionText}
            onChange={(e) => setJobDescriptionText(e.target.value)}
            placeholder="Paste the job posting responsibilities, required qualifications, and preferred skills..."
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] p-4 text-sm focus:outline-none focus:border-[#A78BFA]"
          />
        </div>

        {analysisError && (
          <div className="rounded-lg border border-[#FB7185]/35 bg-[#FB7185]/10 p-4 text-sm text-[#FB7185] space-y-3">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{analysisError}</span>
            </div>
            <div>
              <button
                type="button"
                onClick={handleRunDemoFallback}
                className="px-3.5 py-1.5 rounded-md border border-[#FBBF24]/40 bg-[#FBBF24]/15 text-xs font-medium text-[#FBBF24] hover:bg-[#FBBF24]/25 transition-colors"
              >
                Load Sample Demonstration Instead
              </button>
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-[var(--text-secondary)]">
            Scoring formula: (Earned Skill Weight / Total Required Skill Weight) × 100 · Mandatory{' '}
            {user?.preferences?.mandatoryWeight ?? 2}x / Preferred{' '}
            {user?.preferences?.preferredWeight ?? 1}x
          </p>

          <button
            type="button"
            onClick={handleRunAnalysis}
            disabled={runningAnalysis}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#A78BFA] text-[#09090D] text-sm font-semibold hover:bg-[#818CF8] transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            {runningAnalysis ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Running Skill Gap Analysis...</span>
              </>
            ) : (
              <>
                <span>Run Skill Gap Analysis</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
