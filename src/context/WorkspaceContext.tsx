import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { DEMO_ANALYSIS_RECORD } from '../data/samples';
import { supabase } from '../lib/supabase';
import {
  AppRoute,
  ExtractedResume,
  LearningResource,
  ProjectRecommendation,
  RoadmapItem,
  SkillAnalysisRecord,
  UserProfile,
} from '../types/skillsync';

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  createdAt: string;
  read: boolean;
}

interface WorkspaceContextValue {
  route: AppRoute;
  navigate: (r: AppRoute) => void;
  authReady: boolean;
  authToken: string | null;
  user: UserProfile | null;
  aiConfigured: boolean | null;
  loadingWorkspace: boolean;
  needsSchemaSetup: boolean;
  verifySupabaseSchema: () => Promise<void>;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  analyses: SkillAnalysisRecord[];
  activeAnalysisId: string | null;
  activeAnalysis: SkillAnalysisRecord | null;
  setActiveAnalysisId: (id: string | null) => void;
  draftResume: ExtractedResume | null;
  setDraftResume: (resume: ExtractedResume | null) => void;
  toasts: ToastMessage[];
  pushToast: (type: ToastMessage['type'], text: string) => void;
  dismissToast: (id: string) => void;
  notifications: NotificationItem[];
  markNotificationsRead: () => void;
  logout: () => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  addAnalysis: (record: SkillAnalysisRecord) => Promise<void>;
  deleteAnalysis: (id: string) => Promise<void>;
  toggleRoadmapItem: (analysisId: string, itemId: string) => Promise<void>;
  regenerateRoadmap: (analysisId: string) => Promise<RoadmapItem[]>;
  regenerateRecommendations: (
    analysisId: string
  ) => Promise<{ resources: LearningResource[]; projects: ProjectRecommendation[] }>;
  linkProjectToRoadmap: (analysisId: string, projectId: string) => Promise<void>;
  loadDemoSampleAnalysis: () => Promise<void>;
  clearWorkspaceData: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

const THEME_STORAGE_KEY = 'skillsync_theme_v1';

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const code = error.code || '';
  const msg = (error.message || '').toLowerCase();
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    msg.includes('does not exist') ||
    msg.includes('could not find the table')
  );
}

interface ProfileRow {
  id: string;
  email: string;
  full_name: string;
  education: string;
  qualification: string;
  experience_level: string;
  preferred_role: string;
  career_interests: string[];
  onboarding_completed: boolean;
  mandatory_weight: number;
  preferred_weight: number;
  created_at: string;
}

interface AnalysisRow {
  id: string;
  user_id: string;
  job_title: string;
  company_name: string;
  experience_required: string;
  is_demo_sample: boolean;
  calculable: boolean;
  match_score: number | null;
  resume_summary: SkillAnalysisRecord['resumeSummary'];
  resume_snapshot: SkillAnalysisRecord['resumeSnapshot'];
  job_input: SkillAnalysisRecord['jobInput'];
  scoring: SkillAnalysisRecord['scoring'];
  skills: SkillAnalysisRecord['skills'];
  insights: SkillAnalysisRecord['insights'];
  roadmap: SkillAnalysisRecord['roadmap'];
  resources: SkillAnalysisRecord['resources'];
  projects: SkillAnalysisRecord['projects'];
  created_at: string;
}

function mapProfileRow(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    education: row.education,
    qualification: row.qualification,
    experienceLevel: row.experience_level,
    preferredRole: row.preferred_role,
    careerInterests: Array.isArray(row.career_interests) ? row.career_interests : [],
    onboardingCompleted: Boolean(row.onboarding_completed),
    createdAt: row.created_at,
    preferences: {
      mandatoryWeight: row.mandatory_weight || 2,
      preferredWeight: row.preferred_weight || 1,
      reducedMotion: false,
      compactDensity: false,
    },
  };
}

function mapAnalysisRow(row: AnalysisRow): SkillAnalysisRecord {
  return {
    id: row.id,
    createdAt: row.created_at,
    jobTitle: row.job_title,
    companyName: row.company_name,
    experienceRequired: row.experience_required,
    isDemoSample: row.is_demo_sample,
    resumeSummary: row.resume_summary,
    resumeSnapshot: row.resume_snapshot,
    jobInput: row.job_input,
    scoring: row.scoring,
    skills: row.skills,
    insights: row.insights,
    roadmap: row.roadmap,
    resources: row.resources,
    projects: row.projects,
  };
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<AppRoute>('landing');
  const [authReady, setAuthReady] = useState(false);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);
  const [needsSchemaSetup, setNeedsSchemaSetup] = useState(false);
  const [analyses, setAnalyses] = useState<SkillAnalysisRecord[]>([]);
  const [activeAnalysisId, setActiveAnalysisId] = useState<string | null>(null);
  const [draftResume, setDraftResume] = useState<ExtractedResume | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const [theme, setThemeState] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    fetch('/api/status', { credentials: 'same-origin' })
      .then(async (res) => {
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (!res.ok || !ct.includes('application/json')) {
          setAiConfigured(false);
          return;
        }
        const data = (await res.json()) as { aiConfigured?: boolean };
        setAiConfigured(Boolean(data?.aiConfigured));
      })
      .catch(() => setAiConfigured(false));
  }, []);

  const pushToast = useCallback((type: ToastMessage['type'], text: string) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addNotification = useCallback((title: string, detail: string) => {
    setNotifications((prev) => [
      {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title,
        detail,
        createdAt: new Date().toISOString(),
        read: false,
      },
      ...prev.slice(0, 9),
    ]);
  }, []);

  const markNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const bootstrapFromSession = useCallback(
    async (session: Session | null) => {
      if (!session?.user) {
        setAuthToken(null);
        setUser(null);
        setAnalyses([]);
        setActiveAnalysisId(null);
        setNeedsSchemaSetup(false);
        setAuthReady(true);
        return;
      }

      setAuthToken(session.access_token);
      setLoadingWorkspace(true);

      const sbUser = session.user;
      const fallbackName =
        (typeof sbUser.user_metadata?.full_name === 'string' && sbUser.user_metadata.full_name) ||
        sbUser.email?.split('@')[0] ||
        'SkillSync User';

      try {
        const { data: existingProfile, error: profileErr } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', sbUser.id)
          .maybeSingle();

        if (profileErr && isMissingTableError(profileErr)) {
          setNeedsSchemaSetup(true);
          const localProfile: UserProfile = {
            id: sbUser.id,
            email: sbUser.email || '',
            fullName: fallbackName,
            education: '',
            qualification: '',
            experienceLevel: 'Student',
            preferredRole: '',
            careerInterests: [],
            onboardingCompleted: false,
            createdAt: sbUser.created_at || new Date().toISOString(),
            preferences: {
              mandatoryWeight: 2,
              preferredWeight: 1,
              reducedMotion: false,
              compactDensity: false,
            },
          };
          setUser((prev) => prev ?? localProfile);
          setRoute((prev) => (prev === 'auth' || prev === 'landing' ? 'onboarding' : prev));
          return;
        }

        if (profileErr) {
          throw profileErr;
        }

        let resolvedProfile: UserProfile;
        if (!existingProfile) {
          const { data: inserted, error: insertErr } = await supabase
            .from('profiles')
            .insert({
              id: sbUser.id,
              email: sbUser.email || '',
              full_name: fallbackName,
            })
            .select('*')
            .single();

          if (insertErr) {
            if (isMissingTableError(insertErr)) {
              setNeedsSchemaSetup(true);
            }
            throw insertErr;
          }
          resolvedProfile = mapProfileRow(inserted as ProfileRow);
        } else {
          resolvedProfile = mapProfileRow(existingProfile as ProfileRow);
        }

        const { data: analysesRows, error: analysesErr } = await supabase
          .from('analyses')
          .select('*')
          .eq('user_id', sbUser.id)
          .order('created_at', { ascending: false })
          .limit(50);

        if (analysesErr) {
          if (isMissingTableError(analysesErr)) {
            setNeedsSchemaSetup(true);
          } else {
            throw analysesErr;
          }
        }

        const loadedAnalyses = ((analysesRows || []) as AnalysisRow[]).map(mapAnalysisRow);
        setNeedsSchemaSetup(false);
        setUser(resolvedProfile);
        setAnalyses(loadedAnalyses);
        setActiveAnalysisId((prev) => prev ?? loadedAnalyses[0]?.id ?? null);
        setNotifications([
          {
            id: 'welcome_notif',
            title: 'Connected to Supabase workspace',
            detail:
              loadedAnalyses.length > 0
                ? `${loadedAnalyses.length} saved skill analysis record${loadedAnalyses.length > 1 ? 's' : ''} loaded.`
                : 'Upload a resume or load a sample role to begin your first analysis.',
            createdAt: new Date().toISOString(),
            read: false,
          },
        ]);

        setRoute((prev) => {
          if (prev === 'auth' || prev === 'landing') {
            return resolvedProfile.onboardingCompleted ? 'dashboard' : 'onboarding';
          }
          return prev;
        });
      } catch (err: unknown) {
        if (!isMissingTableError(err as { code?: string; message?: string })) {
          pushToast(
            'error',
            err instanceof Error ? err.message : 'Could not load Supabase workspace data.'
          );
        }
      } finally {
        setLoadingWorkspace(false);
        setAuthReady(true);
      }
    },
    [pushToast]
  );

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        bootstrapFromSession(data.session);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      bootstrapFromSession(session);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [bootstrapFromSession]);

  const verifySupabaseSchema = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    await bootstrapFromSession(data.session);
    const { error: pErr } = await supabase.from('profiles').select('id').limit(1);
    const { error: aErr } = await supabase.from('analyses').select('id').limit(1);
    if (!pErr && !aErr) {
      setNeedsSchemaSetup(false);
      pushToast('success', 'Supabase tables verified and active.');
    } else {
      pushToast('error', 'Tables not found yet. Run supabase_schema.sql in your Supabase SQL Editor.');
    }
  }, [bootstrapFromSession, pushToast]);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setAuthToken(null);
    setUser(null);
    setAnalyses([]);
    setActiveAnalysisId(null);
    setDraftResume(null);
    setNeedsSchemaSetup(false);
    setRoute('landing');
    pushToast('info', 'Signed out cleanly.');
  }, [pushToast]);

  const updateProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      let nextUser: UserProfile | null = null;
      setUser((prev) => {
        if (!prev) return prev;
        nextUser = {
          ...prev,
          ...patch,
          preferences: {
            mandatoryWeight: prev.preferences?.mandatoryWeight ?? 2,
            preferredWeight: prev.preferences?.preferredWeight ?? 1,
            reducedMotion: prev.preferences?.reducedMotion ?? false,
            compactDensity: prev.preferences?.compactDensity ?? false,
            ...(patch.preferences ?? {}),
          },
        };
        return nextUser;
      });

      if (!nextUser || needsSchemaSetup) return;

      const u = nextUser as UserProfile;
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: u.id,
          email: u.email,
          full_name: u.fullName,
          education: u.education,
          qualification: u.qualification,
          experience_level: u.experienceLevel,
          preferred_role: u.preferredRole,
          career_interests: u.careerInterests,
          onboarding_completed: u.onboardingCompleted,
          mandatory_weight: u.preferences?.mandatoryWeight ?? 2,
          preferred_weight: u.preferences?.preferredWeight ?? 1,
          updated_at: new Date().toISOString(),
        });

      if (error) {
        if (isMissingTableError(error)) {
          setNeedsSchemaSetup(true);
        } else {
          pushToast('error', `Could not save profile: ${error.message}`);
        }
      }
    },
    [needsSchemaSetup, pushToast]
  );

  const addAnalysis = useCallback(
    async (record: SkillAnalysisRecord) => {
      setAnalyses((prev) => [record, ...prev.filter((a) => a.id !== record.id)]);
      setActiveAnalysisId(record.id);
      addNotification(
        `Analysis completed: ${record.jobTitle}`,
        record.scoring.calculable && record.scoring.matchScore !== null
          ? `Weighted skill match: ${record.scoring.matchScore}%`
          : 'Job description lacked identifiable skills for scoring.'
      );

      if (!user || needsSchemaSetup) return;

      const { error } = await supabase.from('analyses').insert({
        id: record.id,
        user_id: user.id,
        job_title: record.jobTitle,
        company_name: record.companyName,
        experience_required: record.experienceRequired,
        is_demo_sample: record.isDemoSample,
        calculable: record.scoring.calculable,
        match_score: record.scoring.matchScore,
        resume_summary: record.resumeSummary,
        resume_snapshot: record.resumeSnapshot,
        job_input: record.jobInput,
        scoring: record.scoring,
        skills: record.skills,
        insights: record.insights,
        roadmap: record.roadmap,
        resources: record.resources,
        projects: record.projects,
      });

      if (error) {
        if (isMissingTableError(error)) {
          setNeedsSchemaSetup(true);
        } else {
          pushToast('error', `Could not save analysis to Supabase: ${error.message}`);
        }
      }
    },
    [user, needsSchemaSetup, addNotification, pushToast]
  );

  const deleteAnalysis = useCallback(
    async (id: string) => {
      setAnalyses((prev) => {
        const next = prev.filter((a) => a.id !== id);
        if (activeAnalysisId === id) {
          setActiveAnalysisId(next[0]?.id ?? null);
        }
        return next;
      });

      if (!user || needsSchemaSetup) {
        pushToast('info', 'Analysis record removed.');
        return;
      }

      const { error } = await supabase
        .from('analyses')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) {
        pushToast('error', `Could not delete analysis: ${error.message}`);
      } else {
        pushToast('info', 'Analysis record removed from history.');
      }
    },
    [user, activeAnalysisId, needsSchemaSetup, pushToast]
  );

  const toggleRoadmapItem = useCallback(
    async (analysisId: string, itemId: string) => {
      const target = analyses.find((a) => a.id === analysisId);
      if (!target) return;

      const updatedRoadmap = target.roadmap.map((item) =>
        item.id === itemId ? { ...item, completed: !item.completed } : item
      );

      setAnalyses((prev) =>
        prev.map((a) => (a.id === analysisId ? { ...a, roadmap: updatedRoadmap } : a))
      );

      if (!user || needsSchemaSetup) return;

      const { error } = await supabase
        .from('analyses')
        .update({ roadmap: updatedRoadmap })
        .eq('id', analysisId)
        .eq('user_id', user.id);

      if (error) {
        // Revert optimistic update if Supabase update failed
        setAnalyses((prev) =>
          prev.map((a) => (a.id === analysisId ? { ...a, roadmap: target.roadmap } : a))
        );
        pushToast('error', `Could not save roadmap progress: ${error.message}`);
      }
    },
    [analyses, user, needsSchemaSetup, pushToast]
  );

  const regenerateRoadmap = useCallback(
    async (analysisId: string): Promise<RoadmapItem[]> => {
      const target = analyses.find((a) => a.id === analysisId);
      if (!target) {
        throw new Error('Selected analysis could not be found.');
      }

      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token || authToken;
      if (!token) {
        throw new Error('Your session has expired. Please sign in again to generate the roadmap.');
      }

      const res = await fetch('/api/analysis/roadmap', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          jobTitle: target.jobTitle,
          resumeSnapshot: target.resumeSnapshot,
          skills: target.skills,
          projects: target.projects,
        }),
      });

      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      const rawText = await res.text();
      const trimmed = rawText.trimStart().toLowerCase();
      if (
        contentType.includes('text/html') ||
        trimmed.startsWith('<!doctype') ||
        trimmed.startsWith('<html')
      ) {
        throw new Error(
          `Roadmap endpoint returned HTML instead of JSON (HTTP ${res.status}). Refresh your session and retry.`
        );
      }

      let parsed: { roadmap?: RoadmapItem[]; error?: string } = {};
      if (trimmed.length > 0) {
        try {
          parsed = JSON.parse(rawText) as { roadmap?: RoadmapItem[]; error?: string };
        } catch {
          throw new Error(`Invalid response while generating roadmap (HTTP ${res.status}).`);
        }
      }

      if (!res.ok) {
        throw new Error(parsed.error || `Failed to generate roadmap (HTTP ${res.status}).`);
      }

      const nextRoadmap = Array.isArray(parsed.roadmap) ? parsed.roadmap : [];
      setAnalyses((prev) =>
        prev.map((a) => (a.id === analysisId ? { ...a, roadmap: nextRoadmap } : a))
      );

      if (user && !needsSchemaSetup) {
        const { error } = await supabase
          .from('analyses')
          .update({ roadmap: nextRoadmap })
          .eq('id', analysisId)
          .eq('user_id', user.id);

        if (error) {
          pushToast('error', `Roadmap generated, but could not save to Supabase: ${error.message}`);
        }
      }

      return nextRoadmap;
    },
    [analyses, authToken, user, needsSchemaSetup, pushToast]
  );

  const regenerateRecommendations = useCallback(
    async (
      analysisId: string
    ): Promise<{ resources: LearningResource[]; projects: ProjectRecommendation[] }> => {
      const target = analyses.find((a) => a.id === analysisId);
      if (!target) {
        throw new Error('Selected analysis could not be found.');
      }

      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token || authToken;
      if (!token) {
        throw new Error(
          'Your session has expired. Please sign in again to generate recommendations.'
        );
      }

      const res = await fetch('/api/analysis/recommendations', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          jobTitle: target.jobTitle,
          resumeSnapshot: target.resumeSnapshot,
          skills: target.skills,
        }),
      });

      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      const rawText = await res.text();
      const trimmed = rawText.trimStart().toLowerCase();
      if (
        contentType.includes('text/html') ||
        trimmed.startsWith('<!doctype') ||
        trimmed.startsWith('<html')
      ) {
        throw new Error(
          `Recommendations endpoint returned HTML instead of JSON (HTTP ${res.status}). Refresh your session and retry.`
        );
      }

      let parsed: {
        resources?: LearningResource[];
        projects?: ProjectRecommendation[];
        error?: string;
      } = {};
      if (trimmed.length > 0) {
        try {
          parsed = JSON.parse(rawText) as {
            resources?: LearningResource[];
            projects?: ProjectRecommendation[];
            error?: string;
          };
        } catch {
          throw new Error(
            `Invalid response while generating recommendations (HTTP ${res.status}).`
          );
        }
      }

      if (!res.ok) {
        throw new Error(
          parsed.error || `Failed to generate recommendations (HTTP ${res.status}).`
        );
      }

      const nextResources = Array.isArray(parsed.resources) ? parsed.resources : [];
      const nextProjects = Array.isArray(parsed.projects) ? parsed.projects : [];

      // Keep roadmap resource links synced with matching generated resources
      const resBySkill = new Map<string, LearningResource>();
      for (const r of nextResources) {
        const key = r.skillName.toLowerCase();
        if (!resBySkill.has(key)) resBySkill.set(key, r);
      }
      const syncedRoadmap = target.roadmap.map((item) => {
        const match = resBySkill.get(item.skillName.toLowerCase());
        if (!match) return item;
        return {
          ...item,
          resourceTitle: match.title || item.resourceTitle,
          resourcePlatform: match.platform || item.resourcePlatform,
          resourceUrl: match.url || item.resourceUrl,
        };
      });

      setAnalyses((prev) =>
        prev.map((a) =>
          a.id === analysisId
            ? {
                ...a,
                resources: nextResources,
                projects: nextProjects,
                roadmap: syncedRoadmap,
              }
            : a
        )
      );

      if (user && !needsSchemaSetup) {
        const { error } = await supabase
          .from('analyses')
          .update({
            resources: nextResources,
            projects: nextProjects,
            roadmap: syncedRoadmap,
          })
          .eq('id', analysisId)
          .eq('user_id', user.id);

        if (error) {
          pushToast(
            'error',
            `Recommendations generated, but could not save to Supabase: ${error.message}`
          );
        }
      }

      return { resources: nextResources, projects: nextProjects };
    },
    [analyses, authToken, user, needsSchemaSetup, pushToast]
  );

  const linkProjectToRoadmap = useCallback(
    async (analysisId: string, projectId: string) => {
      const target = analyses.find((a) => a.id === analysisId);
      if (!target) return;
      const project = target.projects.find((p) => p.id === projectId);
      if (!project) return;

      const linkedId = `proj_rm_${project.id}`;
      const alreadyLinked = target.roadmap.some(
        (item) =>
          item.id === linkedId ||
          (item.title || '').toLowerCase() === project.title.toLowerCase()
      );
      if (alreadyLinked) {
        pushToast('info', 'This project is already in your Learning Roadmap.');
        return;
      }

      const durationMatch = project.estimatedDuration.match(/(\d+)/);
      const parsedUnit = durationMatch ? Number(durationMatch[1]) : 1;
      const lowerDur = project.estimatedDuration.toLowerCase();
      const estimatedHours = lowerDur.includes('hour')
        ? Math.max(2, parsedUnit)
        : lowerDur.includes('day')
          ? Math.max(4, parsedUnit * 4)
          : Math.max(6, parsedUnit * 6);

      const newItem: RoadmapItem = {
        id: linkedId,
        phase: 'Phase 3 – Practical Application',
        title: project.title,
        skillName: project.skillsCovered[0] || target.jobTitle,
        description: project.whyRecommended || project.description,
        difficulty: project.difficulty,
        gapStatus: 'missing',
        priority: 'High',
        isMandatory: true,
        learningObjective: project.expectedOutcome || project.description,
        estimatedHours,
        practicalExercises: project.milestones.slice(0, 3),
        projectMilestones: project.milestones,
        dependencies: project.skillsCovered,
        resourceTitle: `${project.title} Reference`,
        resourcePlatform: 'GitHub',
        resourceUrl: project.resourceUrl || 'https://github.com/explore',
        completed: false,
      };

      const nextRoadmap = [...target.roadmap, newItem];
      setAnalyses((prev) =>
        prev.map((a) => (a.id === analysisId ? { ...a, roadmap: nextRoadmap } : a))
      );

      if (user && !needsSchemaSetup) {
        const { error } = await supabase
          .from('analyses')
          .update({ roadmap: nextRoadmap })
          .eq('id', analysisId)
          .eq('user_id', user.id);

        if (error) {
          setAnalyses((prev) =>
            prev.map((a) => (a.id === analysisId ? { ...a, roadmap: target.roadmap } : a))
          );
          pushToast('error', `Could not link project to roadmap: ${error.message}`);
          return;
        }
      }

      pushToast('success', 'Project added to Phase 3 of your Learning Roadmap.');
    },
    [analyses, user, needsSchemaSetup, pushToast]
  );

  const loadDemoSampleAnalysis = useCallback(async () => {
    const copy: SkillAnalysisRecord = {
      ...DEMO_ANALYSIS_RECORD,
      id: `demo_${Date.now()}`,
      createdAt: new Date().toISOString(),
      isDemoSample: true,
    };
    await addAnalysis(copy);
    pushToast('info', 'Loaded sample demonstration analysis (clearly marked as demo data).');
  }, [addAnalysis, pushToast]);

  const clearWorkspaceData = useCallback(async () => {
    setAnalyses([]);
    setActiveAnalysisId(null);
    setDraftResume(null);

    if (!user || needsSchemaSetup) {
      pushToast('info', 'Analysis history cleared.');
      return;
    }

    const { error } = await supabase.from('analyses').delete().eq('user_id', user.id);
    if (error) {
      pushToast('error', `Could not clear history: ${error.message}`);
    } else {
      pushToast('info', 'All analysis history has been cleared.');
    }
  }, [user, needsSchemaSetup, pushToast]);

  const navigate = useCallback(
    (nextRoute: AppRoute) => {
      if (!authToken && nextRoute !== 'landing' && nextRoute !== 'auth') {
        setRoute('auth');
        return;
      }
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [authToken]
  );

  const activeAnalysis = useMemo(() => {
    if (!analyses.length) return null;
    return analyses.find((a) => a.id === activeAnalysisId) ?? analyses[0];
  }, [analyses, activeAnalysisId]);

  const value: WorkspaceContextValue = {
    route,
    navigate,
    authReady,
    authToken,
    user,
    aiConfigured,
    loadingWorkspace,
    needsSchemaSetup,
    verifySupabaseSchema,
    theme,
    setTheme: setThemeState,
    analyses,
    activeAnalysisId,
    activeAnalysis,
    setActiveAnalysisId,
    draftResume,
    setDraftResume,
    toasts,
    pushToast,
    dismissToast,
    notifications,
    markNotificationsRead,
    logout,
    updateProfile,
    addAnalysis,
    deleteAnalysis,
    toggleRoadmapItem,
    regenerateRoadmap,
    regenerateRecommendations,
    linkProjectToRoadmap,
    loadDemoSampleAnalysis,
    clearWorkspaceData,
  };

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
}
