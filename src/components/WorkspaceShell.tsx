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
