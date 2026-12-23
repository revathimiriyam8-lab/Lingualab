import { useEffect, useState } from 'react';
import { Bookmark, CheckCircle2, XCircle } from 'lucide-react';
import { api } from '../lib/api';
import type { WorkspacePayload } from '../shared/types';

interface GrammarViewProps {
  workspace: WorkspacePayload;
  onUpdateWorkspace: (ws: WorkspacePayload) => void;
}

export function GrammarView({ workspace, onUpdateWorkspace }: GrammarViewProps) {
  const [langFilter, setLangFilter] = useState('All');
  const [selectedId, setSelectedId] = useState<string>(workspace.grammarTopics[0]?.id ?? '');
  const [noteDraft, setNoteDraft] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);
  const [practiceFeedback, setPracticeFeedback] = useState<Record<string, { correct: boolean; explanation: string; selected: number }>>({});

  const languages = ['All', ...Array.from(new Set(workspace.grammarTopics.map((g) => g.language)))];
  const filtered = workspace.grammarTopics.filter((g) => langFilter === 'All' || g.language === langFilter);
  const activeTopic = filtered.find((g) => g.id === selectedId) ?? filtered[0] ?? null;
  const activeState = activeTopic
    ? workspace.grammarStates[activeTopic.id] ?? { bookmarked: false, note: '', practiceCorrect: 0, practiceTotal: 0 }
    : null;

  useEffect(() => {
    setNoteDraft(activeState?.note ?? '');
    setNoteSaved(false);
  }, [activeTopic?.id]);

  async function handleSaveNote() {
    if (!activeTopic) return;
    const ws = await api.saveGrammarNote(activeTopic.id, noteDraft);
    onUpdateWorkspace(ws);
    setNoteSaved(true);
    window.setTimeout(() => setNoteSaved(false), 1800);
  }

  async function handleAnswer(practiceId: string, selectedIndex: number) {
    if (!activeTopic) return;
    const res = await api.submitGrammarPractice(activeTopic.id, practiceId, selectedIndex);
    setPracticeFeedback((prev) => ({
      ...prev,
      [practiceId]: { correct: res.correct, explanation: res.explanation, selected: selectedIndex },
    }));
    onUpdateWorkspace(res.workspace);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F2ECE3] p-1 w-fit dark:bg-[#232825]">
        {languages.map((lang) => (
          <button
            key={lang}
            type="button"
            onClick={() => setLangFilter(lang)}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              langFilter === lang
                ? 'bg-white text-[#1F2421] shadow-sm dark:bg-[#161917] dark:text-[#F2EFE9]'
                : 'text-[#58615C] hover:text-[#1F2421] dark:text-[#AEB5B0]'
            }`}
          >
            {lang}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Topic selector list */}
        <div className="space-y-2.5 lg:col-span-4">
          {filtered.map((topic) => {
            const st = workspace.grammarStates[topic.id];
            const isActive = activeTopic?.id === topic.id;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => setSelectedId(topic.id)}
                className={`block w-full rounded-xl border p-4 text-left transition-colors ${
                  isActive
                    ? 'border-[#E8644C] bg-white dark:border-[#E8644C] dark:bg-[#1E2220]'
                    : 'border-[#E4DCD0] bg-white hover:border-[#CFC4B5] dark:border-[#2C322E] dark:bg-[#1E2220]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#58615C] dark:text-[#98A09B]">
                  <span>{topic.language} · {topic.level}</span>
                  {st?.bookmarked && <Bookmark className="h-3.5 w-3.5 fill-current text-[#E8644C]" />}
                </div>
                <p className="mt-1 font-display text-base font-semibold">{topic.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#58615C] dark:text-[#AEB5B0]">{topic.summary}</p>
              </button>
            );
          })}
        </div>

        {/* Active grammar guide */}
        <div className="space-y-6 rounded-xl border border-[#E4DCD0] bg-white p-6 lg:col-span-8 dark:border-[#2C322E] dark:bg-[#1E2220]">
          {activeTopic && activeState ? (
