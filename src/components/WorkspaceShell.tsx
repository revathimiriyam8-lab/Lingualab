import { useEffect, useState, type ReactNode } from 'react';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Headphones,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  Mic,
  Pause,
  PenTool,
  Play,
  Settings,
  SpellCheck,
  X,
} from 'lucide-react';
import type { UserProfile } from '../shared/types';

export type WorkspaceTab =
  | 'dashboard'
  | 'courses'
  | 'vocabulary'
  | 'grammar'
  | 'exercises'
  | 'listening'
  | 'pronunciation'
  | 'planner'
  | 'analytics'
  | 'settings';

interface WorkspaceShellProps {
  user: UserProfile;
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onLogout: () => void;
  onLogTimerMinutes: (minutes: number) => void;
  children: ReactNode;
}

const NAV_GROUPS: { label: string; items: { id: WorkspaceTab; label: string; icon: typeof LayoutDashboard }[] }[] = [
  {
    label: 'Study',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'courses', label: 'Language Library', icon: Library },
      { id: 'vocabulary', label: 'Vocabulary', icon: BookOpen },
      { id: 'grammar', label: 'Grammar', icon: SpellCheck },
    ],
  },
  {
    label: 'Practice',
    items: [
      { id: 'exercises', label: 'Exercises', icon: PenTool },
      { id: 'listening', label: 'Listening', icon: Headphones },
      { id: 'pronunciation', label: 'Pronunciation', icon: Mic },
    ],
  },
  {
    label: 'Progress',
    items: [
      { id: 'planner', label: 'Study Planner', icon: CalendarDays },
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

const TAB_TITLES: Record<WorkspaceTab, string> = {
  dashboard: 'Learning Dashboard',
  courses: 'Language Library',
  vocabulary: 'Vocabulary Studio',
  grammar: 'Grammar Studio',
  exercises: 'Interactive Exercises',
  listening: 'Listening Practice',
  pronunciation: 'Pronunciation Practice',
  planner: 'Study Planner',
  analytics: 'Progress & Analytics',
  settings: 'Settings',
};

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function WorkspaceShell({
  user,
  activeTab,
  onSelectTab,
  onLogout,
  onLogTimerMinutes,
  children,
}: WorkspaceShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  function handleSaveTimer() {
    const mins = Math.max(1, Math.round(elapsedSec / 60));
    onLogTimerMinutes(mins);
    setTimerRunning(false);
    setElapsedSec(0);
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-[#E4DCD0] px-5 dark:border-[#2B312D]">
          <button
            type="button"
            onClick={() => {
              onSelectTab('dashboard');
              setDrawerOpen(false);
            }}
            className="whitespace-nowrap font-display text-xl font-bold tracking-tight text-[#1F2421] dark:text-[#F2EFE9]"
          >
            LinguaLab
          </button>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-[#58615C] hover:bg-[#F2ECE3] lg:hidden dark:text-[#AEB5B0] dark:hover:bg-[#262B28]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-6 px-3 py-5" aria-label="Workspace navigation">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="px-3 text-xs font-medium text-[#757D78] dark:text-[#8E9691]">{group.label}</p>
              <ul className="mt-1.5 space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectTab(item.id);
                          setDrawerOpen(false);
                        }}
                        className={`flex w-full items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                          active
                            ? 'bg-[#FCECE8] text-[#B83E29] dark:bg-[#38231F] dark:text-[#F7A99A]'
                            : 'text-[#4C544F] hover:bg-[#F2ECE3] hover:text-[#1F2421] dark:text-[#B5BBB7] dark:hover:bg-[#232825] dark:hover:text-white'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="border-t border-[#E4DCD0] p-4 dark:border-[#2B312D]">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#1F2421] dark:text-[#F2EFE9]">{user.name}</p>
            <p className="truncate text-xs text-[#58615C] dark:text-[#98A09B]">{user.preferredLanguage}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Log out"
            aria-label="Log out"
            className="shrink-0 rounded-lg p-2 text-[#58615C] transition-colors hover:bg-[#F2ECE3] hover:text-[#1F2421] dark:text-[#AEB5B0] dark:hover:bg-[#262B28] dark:hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF7F2] text-[#1F2421] dark:bg-[#161917] dark:text-[#F2EFE9]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-[#E4DCD0] bg-[#F7F3EC] lg:block dark:border-[#2B312D] dark:bg-[#1B1F1D]">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#1F2421]/45"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 border-r border-[#E4DCD0] bg-[#F7F3EC] dark:border-[#2B312D] dark:bg-[#1B1F1D]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main viewport */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E4DCD0] bg-[#FAF7F2]/95 px-5 backdrop-blur-sm lg:px-8 dark:border-[#2B312D] dark:bg-[#161917]/95">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-[#58615C] hover:bg-[#F2ECE3] lg:hidden dark:text-[#AEB5B0] dark:hover:bg-[#262B28]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="truncate text-lg font-semibold tracking-tight sm:text-xl">
              {TAB_TITLES[activeTab]}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-lg border border-[#E4DCD0] bg-white px-2.5 py-1.5 dark:border-[#303632] dark:bg-[#1E2220]">
              <span className="font-mono text-xs font-medium tabular-nums text-[#1F2421] dark:text-[#F2EFE9]">
                {formatTimer(elapsedSec)}
              </span>
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                aria-label={timerRunning ? 'Pause study timer' : 'Start study timer'}
                className="rounded p-1 text-[#268D6D] hover:bg-[#E5F4EE] dark:text-[#4BB894] dark:hover:bg-[#21332C]"
              >
                {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>
              {elapsedSec >= 5 && (
                <button
                  type="button"
                  onClick={handleSaveTimer}
                  className="whitespace-nowrap rounded bg-[#E8644C] px-2 py-0.5 text-xs font-medium text-white hover:bg-[#CF523C]"
                >
                  Log
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-7 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
