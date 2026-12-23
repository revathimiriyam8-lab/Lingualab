import { useEffect, useState } from 'react';
import { AnalyticsView } from './components/AnalyticsView';
import { AuthModal } from './components/AuthModal';
import { CoursesView } from './components/CoursesView';
import { DashboardView } from './components/DashboardView';
import { ExercisesView } from './components/ExercisesView';
import { GrammarView } from './components/GrammarView';
import { LandingPage } from './components/LandingPage';
import { ListeningView } from './components/ListeningView';
import { PlannerView } from './components/PlannerView';
import { PronunciationView } from './components/PronunciationView';
import { SettingsView } from './components/SettingsView';
import { VocabularyView } from './components/VocabularyView';
import { WorkspaceShell, type WorkspaceTab } from './components/WorkspaceShell';
import { api, setAuthToken } from './lib/api';
import type { PublicCatalog, WorkspacePayload } from './shared/types';

export default function App() {
  const [catalog, setCatalog] = useState<PublicCatalog | null>(null);
  const [workspace, setWorkspace] = useState<WorkspacePayload | null>(null);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(null);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('dashboard');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

  useEffect(() => {
    api.getPublicCatalog().then(setCatalog).catch(() => {});
  }, []);

  // Sync Tailwind v4 class-based dark mode cleanly with user profile
  useEffect(() => {
    const isDark = workspace?.user.theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
  }, [workspace?.user.theme]);

  async function handleLogout() {
    try {
      await api.logout();
    } catch {
      // Clear local session state even if request already expired
    }
    setAuthToken(null);
    setWorkspace(null);
    setSelectedCourseId(null);
    setActiveTab('dashboard');
