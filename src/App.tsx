/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AppShell } from './components/layout/AppShell';
import { ToastStack } from './components/ui/Feedback';
import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { HistoryPage } from './pages/HistoryPage';
import { LandingPage } from './pages/LandingPage';
import { LearningRoadmapPage } from './pages/LearningRoadmapPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { ResumeAnalysisPage } from './pages/ResumeAnalysisPage';
import { SettingsPage } from './pages/SettingsPage';
import { SkillComparisonPage } from './pages/SkillComparisonPage';

function RouteView() {
  const { route } = useWorkspace();
  const prefersReduced = useReducedMotion();

  if (route === 'landing') {
    return <LandingPage />;
  }
  if (route === 'auth') {
    return <AuthPage />;
  }
  if (route === 'onboarding') {
    return <OnboardingPage />;
  }

  let page: React.ReactNode = <DashboardPage />;
  switch (route) {
    case 'dashboard':
      page = <DashboardPage />;
      break;
    case 'analyze':
      page = <ResumeAnalysisPage />;
      break;
    case 'skills':
      page = <SkillComparisonPage />;
      break;
    case 'roadmap':
      page = <LearningRoadmapPage />;
      break;
    case 'recommendations':
      page = <RecommendationsPage />;
      break;
    case 'history':
      page = <HistoryPage />;
      break;
    case 'settings':
      page = <SettingsPage />;
      break;
  }

  return (
    <AppShell>
      <AnimatePresence mode="wait">
        <motion.div
          key={route}
          initial={prefersReduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: prefersReduced ? 0 : 0.16, ease: [0.16, 1, 0.3, 1] }}
        >
          {page}
        </motion.div>
      </AnimatePresence>
    </AppShell>
  );
}

export default function App() {
  return (
    <WorkspaceProvider>
      <RouteView />
      <ToastStack />
    </WorkspaceProvider>
  );
}
