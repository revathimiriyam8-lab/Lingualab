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
