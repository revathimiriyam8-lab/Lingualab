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
    document.documentElement.classList.remove('dark');
  }

  async function handleLogTimerMinutes(minutes: number) {
    if (!workspace) return;
    const ws = await api.logStudy({
      minutes,
      language: workspace.user.preferredLanguage,
      category: 'review',
      detail: 'Focused study timer session',
    });
    setWorkspace(ws);
  }

  if (!workspace) {
    return (
      <>
        <LandingPage catalog={catalog} onOpenAuth={(mode) => setAuthModalMode(mode)} />
        {authModalMode && (
          <AuthModal
            initialMode={authModalMode}
            onClose={() => setAuthModalMode(null)}
            onSuccess={(ws) => {
              setWorkspace(ws);
              setAuthModalMode(null);
              setActiveTab('dashboard');
            }}
          />
        )}
      </>
    );
  }

  return (
    <WorkspaceShell
      user={workspace.user}
      activeTab={activeTab}
      onSelectTab={(tab) => {
        setActiveTab(tab);
        if (tab !== 'courses') setSelectedCourseId(null);
      }}
      onLogout={handleLogout}
      onLogTimerMinutes={handleLogTimerMinutes}
    >
      {activeTab === 'dashboard' && (
        <DashboardView
          workspace={workspace}
          onNavigate={setActiveTab}
          onOpenCourse={(courseId) => {
            setSelectedCourseId(courseId);
            setActiveTab('courses');
          }}
        />
      )}
      {activeTab === 'courses' && (
        <CoursesView
          workspace={workspace}
          selectedCourseId={selectedCourseId}
          onSelectCourse={setSelectedCourseId}
          onUpdateWorkspace={setWorkspace}
        />
      )}
      {activeTab === 'vocabulary' && (
        <VocabularyView workspace={workspace} onUpdateWorkspace={setWorkspace} />
      )}
      {activeTab === 'grammar' && (
        <GrammarView workspace={workspace} onUpdateWorkspace={setWorkspace} />
      )}
      {activeTab === 'exercises' && (
        <ExercisesView workspace={workspace} onUpdateWorkspace={setWorkspace} />
      )}
      {activeTab === 'listening' && (
        <ListeningView workspace={workspace} onUpdateWorkspace={setWorkspace} />
      )}
      {activeTab === 'pronunciation' && (
        <PronunciationView workspace={workspace} onUpdateWorkspace={setWorkspace} />
      )}
      {activeTab === 'planner' && (
        <PlannerView workspace={workspace} onUpdateWorkspace={setWorkspace} />
      )}
      {activeTab === 'analytics' && <AnalyticsView workspace={workspace} />}
      {activeTab === 'settings' && (
        <SettingsView workspace={workspace} onUpdateWorkspace={setWorkspace} />
      )}
    </WorkspaceShell>
  );
}
