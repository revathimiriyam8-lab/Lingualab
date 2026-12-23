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

  return (
    <div className="max-w-3xl space-y-6">
      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-xl border border-[#E4DCD0] bg-white p-6 dark:border-[#2C322E] dark:bg-[#1E2220]"
      >
        <div>
          <h2 className="text-lg font-semibold">Profile & learning preferences</h2>
          <p className="mt-1 text-sm text-[#58615C] dark:text-[#AEB5B0]">
            Account email: {user.email}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="set-name" className="block text-sm font-medium">Display name</label>
            <input
              id="set-name"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm dark:border-[#373D39] dark:bg-[#161917]"
            />
          </div>
          <div>
            <label htmlFor="set-lang" className="block text-sm font-medium">Preferred language</label>
            <select
              id="set-lang"
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E4DCD0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm dark:border-[#373D39] dark:bg-[#161917]"
            >
              {languages.map((lang) => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="set-goal" className="block text-sm font-medium">
            Daily learning target: <span className="font-mono tabular-nums">{dailyGoalMinutes} min</span>
          </label>
          <input
            id="set-goal"
            type="range"
            min={5}
            max={120}
            step={5}
            value={dailyGoalMinutes}
            onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
            className="audio-scrubber mt-2 w-full"
          />
          <div className="mt-1 flex justify-between font-mono text-xs text-[#757D78] dark:text-[#8E9691]">
            <span>5 min</span>
            <span>60 min</span>
            <span>120 min</span>
          </div>
        </div>

        <div>
          <p className="text-sm font-medium">Appearance</p>
          <div className="mt-2 inline-flex rounded-lg bg-[#F2ECE3] p-1 dark:bg-[#232825]">
            <button
              type="button"
              onClick={async () => {
                setTheme('light');
                const ws = await api.updateSettings({ theme: 'light' });
                onUpdateWorkspace(ws);
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                theme === 'light'
                  ? 'bg-white text-[#1F2421] shadow-sm'
                  : 'text-[#58615C] dark:text-[#AEB5B0]'
              }`}
            >
              <Sun className="h-4 w-4" />
              Warm cream
            </button>
            <button
              type="button"
              onClick={async () => {
                setTheme('dark');
                const ws = await api.updateSettings({ theme: 'dark' });
                onUpdateWorkspace(ws);
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                theme === 'dark'
                  ? 'bg-[#161917] text-[#F2EFE9] shadow-sm'
                  : 'text-[#58615C] dark:text-[#AEB5B0]'
              }`}
            >
              <Moon className="h-4 w-4" />
              Deep charcoal
            </button>
          </div>
        </div>

        {statusMessage && (
          <p className="rounded-lg bg-[#E5F4EE] px-3.5 py-2.5 text-sm text-[#1A5945] dark:bg-[#1D3029] dark:text-[#A8DFCA]">
            {statusMessage}
          </p>
        )}
        {error && (
          <p className="rounded-lg bg-[#FCECE8] px-3.5 py-2.5 text-sm text-[#9D2E1A] dark:bg-[#3A221D] dark:text-[#F8B4A7]">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="rounded-lg bg-[#E8644C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#CF523C]"
        >
          Save preferences
        </button>
      </form>

      {/* Export / Import */}
      <section className="rounded-xl border border-[#E4DCD0] bg-white p-6 dark:border-[#2C322E] dark:bg-[#1E2220]">
        <h2 className="text-lg font-semibold">Import & export progress</h2>
        <p className="mt-1 text-sm text-[#58615C] dark:text-[#AEB5B0]">
          Download a portable JSON snapshot of your enrollments, vocabulary deck, grammar notes, and history, or restore a previous backup.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#1F2421] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#323A35] dark:bg-[#F2EFE9] dark:text-[#1F2421]"
          >
            <Download className="h-4 w-4" />
            Export JSON
          </button>

          <label className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-[#DCD3C6] px-4 py-2.5 text-sm font-medium hover:bg-[#F2ECE3] dark:border-[#3A403C] dark:hover:bg-[#262B28]">
            <Upload className="h-4 w-4" />
            <span>Import JSON</span>
            <input type="file" accept="application/json,.json" onChange={handleImport} className="sr-only" />
          </label>
        </div>
      </section>
    </div>
  );
}
