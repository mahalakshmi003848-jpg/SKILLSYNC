import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEMO_ANALYSIS_RECORD } from '../data/samples';
import {
  AppRoute,
  ExtractedResume,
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
  authToken: string | null;
  user: UserProfile | null;
  aiConfigured: boolean | null;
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
  loginWithToken: (token: string, baseUser: { id: string; email: string; fullName: string; isDemo?: boolean; createdAt: string }) => void;
  logout: () => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => void;
  addAnalysis: (record: SkillAnalysisRecord) => void;
  deleteAnalysis: (id: string) => void;
  toggleRoadmapItem: (analysisId: string, itemId: string) => void;
  loadDemoSampleAnalysis: () => void;
  clearWorkspaceData: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

const PROFILE_STORAGE_PREFIX = 'skillsync_profile_v1_';
const ANALYSES_STORAGE_PREFIX = 'skillsync_analyses_v1_';
const THEME_STORAGE_KEY = 'skillsync_theme_v1';

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<AppRoute>('landing');
  // Auth token strictly in React memory (never persisted to localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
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
    fetch('/api/status')
      .then((res) => res.json())
      .then((data) => setAiConfigured(Boolean(data?.aiConfigured)))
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

  const persistUserProfile = useCallback((profile: UserProfile) => {
    try {
      localStorage.setItem(`${PROFILE_STORAGE_PREFIX}${profile.email}`, JSON.stringify(profile));
    } catch {
      // ignore quota errors
    }
  }, []);

  const persistAnalyses = useCallback((email: string, list: SkillAnalysisRecord[]) => {
    try {
      localStorage.setItem(`${ANALYSES_STORAGE_PREFIX}${email}`, JSON.stringify(list));
    } catch {
      // ignore quota errors
    }
  }, []);

  const loginWithToken = useCallback(
    (
      token: string,
      baseUser: { id: string; email: string; fullName: string; isDemo?: boolean; createdAt: string }
    ) => {
      setAuthToken(token);

      let profile: UserProfile | null = null;
      try {
        const raw = localStorage.getItem(`${PROFILE_STORAGE_PREFIX}${baseUser.email}`);
        if (raw) {
          profile = JSON.parse(raw) as UserProfile;
        }
      } catch {
        profile = null;
      }

      if (!profile) {
        profile = {
          id: baseUser.id,
          email: baseUser.email,
          fullName: baseUser.fullName,
          education: baseUser.isDemo ? 'B.S. in Computer Science' : '',
          qualification: baseUser.isDemo ? 'Bachelor of Science' : '',
          experienceLevel: baseUser.isDemo ? 'Fresh Graduate' : 'Student',
          preferredRole: baseUser.isDemo ? 'Full-Stack Software Engineer' : '',
          careerInterests: baseUser.isDemo ? ['Full-Stack Engineering', 'Applied AI Systems'] : [],
          onboardingCompleted: Boolean(baseUser.isDemo),
          isDemo: baseUser.isDemo,
          createdAt: baseUser.createdAt,
          preferences: {
            mandatoryWeight: 2,
            preferredWeight: 1,
            reducedMotion: false,
            compactDensity: false,
          },
        };
        persistUserProfile(profile);
      }

      let loadedAnalyses: SkillAnalysisRecord[] = [];
      try {
        const rawAnalyses = localStorage.getItem(`${ANALYSES_STORAGE_PREFIX}${baseUser.email}`);
        if (rawAnalyses) {
          loadedAnalyses = JSON.parse(rawAnalyses) as SkillAnalysisRecord[];
        }
      } catch {
        loadedAnalyses = [];
      }

      setUser(profile);
      setAnalyses(loadedAnalyses);
      setActiveAnalysisId(loadedAnalyses[0]?.id ?? null);
      setNotifications([
        {
          id: 'welcome_notif',
          title: baseUser.isDemo ? 'Demo workspace ready' : 'Signed in to SkillSync AI',
          detail:
            loadedAnalyses.length > 0
              ? `${loadedAnalyses.length} saved skill analysis record${loadedAnalyses.length > 1 ? 's' : ''} loaded.`
              : 'Upload a resume or load a sample role to begin your first analysis.',
          createdAt: new Date().toISOString(),
          read: false,
        },
      ]);

      if (!profile.onboardingCompleted) {
        setRoute('onboarding');
      } else {
        setRoute('dashboard');
      }
    },
    [persistUserProfile]
  );

  const logout = useCallback(async () => {
    if (authToken) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${authToken}` },
        });
      } catch {
        // ignore network errors during logout
      }
    }
    setAuthToken(null);
    setUser(null);
    setAnalyses([]);
    setActiveAnalysisId(null);
    setDraftResume(null);
    setRoute('landing');
    pushToast('info', 'Signed out cleanly.');
  }, [authToken, pushToast]);

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setUser((prev) => {
        if (!prev) return prev;
        const next: UserProfile = {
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
        persistUserProfile(next);
        return next;
      });
    },
    [persistUserProfile]
  );

  const addAnalysis = useCallback(
    (record: SkillAnalysisRecord) => {
      if (!user) return;
      setAnalyses((prev) => {
        const next = [record, ...prev.filter((a) => a.id !== record.id)];
        persistAnalyses(user.email, next);
        return next;
      });
      setActiveAnalysisId(record.id);
      addNotification(
        `Analysis completed: ${record.jobTitle}`,
        record.scoring.calculable && record.scoring.matchScore !== null
          ? `Weighted skill match: ${record.scoring.matchScore}%`
          : 'Job description lacked identifiable skills for scoring.'
      );
    },
    [user, persistAnalyses, addNotification]
  );

  const deleteAnalysis = useCallback(
    (id: string) => {
      if (!user) return;
      setAnalyses((prev) => {
        const next = prev.filter((a) => a.id !== id);
        persistAnalyses(user.email, next);
        if (activeAnalysisId === id) {
          setActiveAnalysisId(next[0]?.id ?? null);
        }
        return next;
      });
      pushToast('info', 'Analysis record removed from history.');
    },
    [user, activeAnalysisId, persistAnalyses, pushToast]
  );

  const toggleRoadmapItem = useCallback(
    (analysisId: string, itemId: string) => {
      if (!user) return;
      setAnalyses((prev) => {
        const next = prev.map((a) => {
          if (a.id !== analysisId) return a;
          return {
            ...a,
            roadmap: a.roadmap.map((item) =>
              item.id === itemId ? { ...item, completed: !item.completed } : item
            ),
          };
        });
        persistAnalyses(user.email, next);
        return next;
      });
    },
    [user, persistAnalyses]
  );

  const loadDemoSampleAnalysis = useCallback(() => {
    if (!user) return;
    const copy: SkillAnalysisRecord = {
      ...DEMO_ANALYSIS_RECORD,
      id: `demo_${Date.now()}`,
      createdAt: new Date().toISOString(),
      isDemoSample: true,
    };
    addAnalysis(copy);
    pushToast('info', 'Loaded sample demonstration analysis (clearly marked as demo data).');
  }, [user, addAnalysis, pushToast]);

  const clearWorkspaceData = useCallback(() => {
    if (!user) return;
    setAnalyses([]);
    setActiveAnalysisId(null);
    setDraftResume(null);
    persistAnalyses(user.email, []);
    pushToast('info', 'All local analysis history has been cleared.');
  }, [user, persistAnalyses, pushToast]);

  const navigate = useCallback(
    (nextRoute: AppRoute) => {
      if (
        !authToken &&
        nextRoute !== 'landing' &&
        nextRoute !== 'auth'
      ) {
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
    authToken,
    user,
    aiConfigured,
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
    loginWithToken,
    logout,
    updateProfile,
    addAnalysis,
    deleteAnalysis,
    toggleRoadmapItem,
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
