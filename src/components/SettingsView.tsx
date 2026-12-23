import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Download, Moon, Sun, Upload } from 'lucide-react';
import { api } from '../lib/api';
import type { ThemeMode, WorkspacePayload } from '../shared/types';

interface SettingsViewProps {
  workspace: WorkspacePayload;
  onUpdateWorkspace: (ws: WorkspacePayload) => void;
}

export function SettingsView({ workspace, onUpdateWorkspace }: SettingsViewProps) {
  const { user } = workspace;
  const [name, setName] = useState(user.name);
  const [preferredLanguage, setPreferredLanguage] = useState(user.preferredLanguage);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(user.dailyGoalMinutes);
  const [theme, setTheme] = useState<ThemeMode>(user.theme);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const languages = Array.from(new Set(workspace.courses.map((c) => c.language)));

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);
    try {
      const ws = await api.updateSettings({ name: name.trim(), preferredLanguage, dailyGoalMinutes, theme });
      onUpdateWorkspace(ws);
      setStatusMessage('Settings saved to local JSON storage.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save settings.');
    }
  }

  async function handleExport() {
    setError(null);
    try {
      const data = await api.exportProgress();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'lingualab-progress.json';
      a.click();
      URL.revokeObjectURL(url);
      setStatusMessage('Exported lingualab-progress.json.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed.');
    }
  }

  async function handleImport(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setStatusMessage(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const ws = await api.importProgress(parsed);
      onUpdateWorkspace(ws);
      setPreferredLanguage(ws.user.preferredLanguage);
      setDailyGoalMinutes(ws.user.dailyGoalMinutes);
      setTheme(ws.user.theme);
      setStatusMessage('Progress imported and validated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed. Please choose a valid LinguaLab JSON backup.');
    } finally {
      e.target.value = '';
    }
  }

