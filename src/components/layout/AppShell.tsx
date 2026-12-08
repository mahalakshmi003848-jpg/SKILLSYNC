import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Database,
  FilePlus2,
  GitCompare,
  History,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  RefreshCw,
  Settings,
  X,
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import supabaseSchemaSql from '../../../supabase_schema.sql?raw';
import { AppRoute } from '../../types/skillsync';
import { getInitials } from '../../utils/scoring';

const NAV_ITEMS: Array<{ id: AppRoute; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'analyze', label: 'New Analysis', icon: FilePlus2 },
  { id: 'skills', label: 'Skill Insights', icon: GitCompare },
  { id: 'roadmap', label: 'Learning Roadmap', icon: Map },
  { id: 'recommendations', label: 'Recommendations', icon: BookOpen },
  { id: 'history', label: 'Analysis History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    route,
    navigate,
    user,
    logout,
    notifications,
    markNotificationsRead,
    activeAnalysis,
    needsSchemaSetup,
    verifySupabaseSchema,
    pushToast,
  } = useWorkspace();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [verifyingSchema, setVerifyingSchema] = useState(false);

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(supabaseSchemaSql);
      setCopiedSql(true);
      pushToast('success', 'SQL schema copied to clipboard.');
      setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      pushToast('error', 'Unable to copy automatically. Check supabase_schema.sql in project root.');
    }
  };

  const handleVerifySchema = async () => {
    setVerifyingSchema(true);
    await verifySupabaseSchema();
    setVerifyingSchema(false);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;
  const currentTitle = NAV_ITEMS.find((n) => n.id === route)?.label || 'Workspace';

  const handleNavClick = (id: AppRoute) => {
    navigate(id);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)] transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
      >
        <div className="h-16 px-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          {!collapsed && (
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="font-display text-base font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap"
            >
              SkillSync AI
            </button>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors ml-auto"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#A78BFA]/15 text-[#A78BFA]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={logout}
            title={collapsed ? 'Sign Out' : undefined}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[var(--text-secondary)] hover:text-[#FB7185] hover:bg-[#FB7185]/10 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/65"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-[var(--bg-secondary)] border-r border-[var(--border-subtle)] flex flex-col">
            <div className="h-14 px-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <span className="font-display text-base font-bold">SkillSync AI</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                aria-label="Close navigation menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#A78BFA]/15 text-[#A78BFA]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[#FB7185] hover:bg-[#FB7185]/10"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Bar */}
        <header className="h-14 lg:h-16 px-4 sm:px-8 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-[var(--text-secondary)] hidden sm:inline">Workspace</span>
              <span className="text-[var(--text-secondary)] hidden sm:inline">/</span>
              <span className="font-medium text-[var(--text-primary)] truncate">{currentTitle}</span>
              {activeAnalysis && (route === 'skills' || route === 'roadmap' || route === 'recommendations') && (
                <>
                  <span className="text-[var(--text-secondary)] hidden md:inline">/</span>
                  <span className="text-xs text-[var(--text-secondary)] truncate hidden md:inline">
                    {activeAnalysis.jobTitle}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {user?.isDemo && (
              <span className="hidden sm:inline text-xs font-medium text-[#FBBF24] mr-1">
                Demo Workspace
              </span>
            )}

            {/* Notification Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                className="relative p-2 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 px-1 min-w-[16px] h-4 rounded-full bg-[#A78BFA] text-[#09090D] text-[10px] font-mono-metric font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] shadow-xl z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      Workspace Activity
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markNotificationsRead}
                        className="text-xs text-[#A78BFA] hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border-subtle)]">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-xs text-[var(--text-secondary)]">
                        No recent activity yet.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className="p-3.5 text-xs">
                          <p className="font-medium text-[var(--text-primary)]">{n.title}</p>
                          <p className="mt-1 text-[var(--text-secondary)] leading-relaxed">
                            {n.detail}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <span className="w-7 h-7 rounded-md bg-[#A78BFA]/20 text-[#A78BFA] font-mono-metric text-xs font-semibold flex items-center justify-center">
                  {getInitials(user?.fullName || 'SS')}
                </span>
                <span className="hidden sm:block text-left max-w-[140px]">
                  <span className="block text-xs font-medium text-[var(--text-primary)] truncate">
                    {user?.fullName || 'User'}
                  </span>
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] shadow-xl z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[var(--border-subtle)]">
                    <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                      {user?.fullName}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] truncate">{user?.email}</p>
                  </div>
                  <div className="p-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('settings');
                      }}
                      className="w-full text-left px-3 py-2 text-xs rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
                    >
                      Profile & Preferences
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                      }}
                      className="w-full text-left px-3 py-2 text-xs rounded-lg text-[#FB7185] hover:bg-[#FB7185]/10 transition-colors"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 px-4 sm:px-8 py-8 max-w-[1320px] w-full mx-auto space-y-6">
          {needsSchemaSetup && (
            <div className="rounded-xl border border-[#FBBF24]/35 bg-[#FBBF24]/10 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
              <div className="flex items-start gap-3">
                <Database className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">
                    Complete Supabase table setup to persist analyses
                  </p>
                  <p className="mt-1 text-[var(--text-secondary)]">
                    Your Supabase project is connected, and the <span className="font-mono-metric">profiles</span> &amp; <span className="font-mono-metric">analyses</span> tables need to be created once in your Supabase SQL Editor.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopySql}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] font-medium text-[var(--text-primary)] hover:border-[#A78BFA]/60 transition-colors"
                >
                  {copiedSql ? <Check className="w-3.5 h-3.5 text-[#34D399]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSql ? 'Copied SQL' : 'Copy SQL Schema'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleVerifySchema}
                  disabled={verifyingSchema}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#A78BFA] text-[#09090D] font-semibold hover:bg-[#818CF8] transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${verifyingSchema ? 'animate-spin' : ''}`} />
                  <span>{verifyingSchema ? 'Checking...' : 'Verify Tables'}</span>
                </button>
              </div>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
