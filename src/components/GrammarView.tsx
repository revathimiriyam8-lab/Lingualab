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
